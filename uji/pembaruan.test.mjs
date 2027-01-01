import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { lebihBaru, pilihPaket, pasangPaket } from "../src/pembaruan.mjs";
test("Pembaruan CLI menolak versi lebih lama dan alamat di luar rilis", () => {
  assert.equal(lebihBaru("0.10.0", "0.9.9"), true);
  assert.equal(lebihBaru("0.2.9", "0.3.0"), false);
  assert.equal(lebihBaru("0.3.0", "0.3.0"), false);
  const data = {
    tag_name: "v0.4.0",
    assets: [
      {
        name: "hairift-bento-0.4.0.tgz",
        browser_download_url: "https://example.org/paket",
        digest: "sha256:" + "a".repeat(64),
      },
    ],
  };
  assert.throws(() => pilihPaket(data));
  data.assets[0].browser_download_url =
    "https://github.com/hairift/Bento/releases/download/v0.4.0/hairift-bento-0.4.0.tgz";
  assert.equal(pilihPaket(data), data.assets[0]);
});
test("Pemeriksaan SHA-256 mendahului pemasangan dan berkas sementara dibersihkan", async () => {
  const isi = Buffer.from("contoh");
  const paket = {
    digest: "sha256:" + createHash("sha256").update(isi).digest("hex"),
  };
  let jalur;
  const pasang = async (lokasi) => {
    jalur = lokasi;
    assert.deepEqual(await readFile(lokasi), isi);
  };
  await assert.rejects(
    pasangPaket(paket, Buffer.from("rusak"), pasang),
    /SHA-256/,
  );
  assert.equal(jalur, undefined);
  await pasangPaket(paket, isi, pasang);
  await assert.rejects(readFile(jalur), { code: "ENOENT" });
});
