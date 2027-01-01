import { existsSync } from "node:fs";
// Pengujian integrasi dengan dua arsip asli dan respons GitHub simulasi.
// Semua pemasangan memakai prefix npm sementara. Tidak menyentuh CLI global pengguna.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, join, dirname } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const [lama, baru] = process.argv.slice(2);
if (!lama || !baru) throw Error("Berikan arsip CLI lama dan baru.");
const sementara = await mkdtemp(join(tmpdir(), "bento-naik-"));
const win = process.platform === "win32",
  jalankan = promisify(execFile);
const npm = win
  ? [
      process.execPath,
      [join(dirname(process.execPath), "node_modules/npm/bin/npm-cli.js")],
    ]
  : ["npm", []];
const paket = join(sementara, win ? "" : "lib", "node_modules/@hairift/bento");
const versi = async () =>
  JSON.parse(await readFile(join(paket, "package.json"), "utf8")).version;
try {
  process.env.npm_config_prefix = sementara;
  process.env.npm_config_offline = "true";
  process.env.BENTO_DIR = join(sementara, "data");
  const perintah = (...opsi) =>
    jalankan(npm[0], [...npm[1], ...opsi], { windowsHide: true });
  assert.equal(
    resolve((await perintah("prefix", "--global")).stdout.trim()),
    resolve(sementara),
  );
  await perintah(
    "install",
    "--global",
    "--ignore-scripts",
    "--no-fund",
    "--no-audit",
    resolve(lama),
  );
  const awal = await versi();
  const { perbarui } = await import(
    pathToFileURL(join(paket, existsSync(join(paket, "src/pembaruan.mjs")) ? "src/pembaruan.mjs" : "pembaruan.mjs"))
  );
  const target = JSON.parse(
    await readFile(new URL("../package.json", import.meta.url), "utf8"),
  ).version;
  const isi = await readFile(baru);
  const nama = "hairift-bento-" + target + ".tgz";
  const alamat =
    "https://github.com/hairift/Bento/releases/download/v" +
    target +
    "/" +
    nama;
  const data = {
    tag_name: "v" + target,
    assets: [
      {
        name: nama,
        browser_download_url: alamat,
        size: isi.length,
        digest: "sha256:" + createHash("sha256").update(isi).digest("hex"),
      },
    ],
  };
  globalThis.fetch = async (url) => {
    if (url === alamat) return new Response(isi);
    assert.equal(
      url,
      "https://api.github.com/repos/hairift/Bento/releases/latest",
    );
    return Response.json(data);
  };
  assert.notEqual(awal, target);
  await perbarui();
  assert.equal(await versi(), target);
  const hasil = await jalankan(
    process.execPath,
    [join(paket, "src/cli.mjs"), "/stats"],
    { windowsHide: true },
  );
  assert.match(hasil.stdout, /0 entri, 0 selesai/);
  assert.equal(await perbarui(), "CLI sudah mutakhir.");
  console.log(awal, "ke", target, "lulus");
} finally {
  await rm(sementara, { recursive: true, force: true, maxRetries: 5 });
}
