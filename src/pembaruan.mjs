import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, writeFile, rm, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";

const jalankan = promisify(execFile);
const asal = "https://github.com/hairift/Bento/releases/download/";
export function lebihBaru(versi, lokal) {
  for (const v of [versi, lokal])
    if (!/^\d+\.\d+\.\d+$/.test(v)) throw Error("Nomor versi tidak valid.");
  const lama = lokal.split(".").map(Number);
  for (const [i, n] of versi.split(".").map(Number).entries()) {
    if (n !== lama[i]) return n > lama[i];
  }
  return false;
}
export function pilihPaket({ tag_name, assets }) {
  if (!/^v?\d+\.\d+\.\d+$/.test(tag_name)) throw Error("Tag tidak valid.");
  const nama = "hairift-bento-" + tag_name.replace(/^v/, "") + ".tgz";
  const paket = assets?.find(
    (x) =>
      x.name === nama &&
      x.browser_download_url === asal + tag_name + "/" + nama,
  );
  if (!paket || !/^sha256:[a-f0-9]{64}$/.test(paket.digest))
    throw Error("Paket CLI dengan SHA-256 belum tersedia di rilis ini.");
  return paket;
}
export async function pasangPaket(paket, isi, pasang) {
  if (
    "sha256:" + createHash("sha256").update(isi).digest("hex") !==
    paket.digest
  )
    throw Error("SHA-256 paket tidak cocok.");
  const direktori = await mkdtemp(join(tmpdir(), "bento-"));
  try {
    const lokasi = join(direktori, "bento.tgz");
    await writeFile(lokasi, isi, { flag: "wx" });
    await pasang(lokasi);
  } finally {
    await rm(direktori, { recursive: true, force: true });
  }
}
export async function perbarui() {
  const { version } = JSON.parse(
    await readFile(new URL("../package.json", import.meta.url), "utf8"),
  );
  const r = await fetch(
    "https://api.github.com/repos/hairift/Bento/releases/latest",
    { signal: AbortSignal.timeout(15000) },
  );
  if (r.status === 404) throw Error("Belum ada rilis stabil. Periksa prarilis dengan /update.");
  if (!r.ok) throw Error("GitHub menjawab HTTP " + r.status);
  const data = await r.json(),
    versi = data.tag_name.replace(/^v/, "");
  if (data.draft || data.prerelease) throw Error("Pemasangan otomatis hanya untuk rilis stabil.");
  if (!lebihBaru(versi, version)) return "CLI sudah mutakhir.";
  const paket = pilihPaket(data);
  if (
    !Number.isSafeInteger(paket.size) ||
    paket.size < 1 ||
    paket.size > 50 * 1024 * 1024
  )
    throw Error("Ukuran paket tidak valid.");
  const hasil = await fetch(paket.browser_download_url, {
    signal: AbortSignal.timeout(90000),
  });
  if (!hasil.ok) throw Error("Paket tidak dapat diambil.");
  const isi = new Uint8Array(await hasil.arrayBuffer());
  if (isi.length !== paket.size) throw Error("Ukuran paket berbeda.");
  await pasangPaket(paket, isi, async (lokasi) => {
    const opsi = [
      "install",
      "--global",
      "--ignore-scripts",
      "--no-fund",
      "--no-audit",
      lokasi,
    ];
    if (process.platform === "win32")
      await jalankan(process.execPath, [
        join(dirname(process.execPath), "node_modules/npm/bin/npm-cli.js"),
        ...opsi,
      ]);
    else await jalankan("npm", opsi);
  });
  return "CLI " + versi + " terpasang. Jalankan kembali bento.";
}
