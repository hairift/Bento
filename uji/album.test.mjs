import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createServer } from "node:http";
import { setTimeout as jeda } from "node:timers/promises";
import { PDFDocument } from "pdf-lib";
test("Dua foto dari server lokal menjadi PDF dua halaman", async () => {
  let lokasi = mkdtempSync(join(tmpdir(), "foto-bento-"));
  process.env.BENTO_DIR = lokasi;
  const { tambah, tutup } = await import("../src/mesin.mjs");
  const { gabung } = await import("../src/album.mjs");
  let foto = readFileSync("android/src/main/res/drawable/bento.png");
  let server = createServer((req, res) => {
    res.setHeader("Content-Type", "image/png");
    res.end(foto);
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  try {
    let antrean = [1, 2].map((n) =>
      tambah({
        url: "http://127.0.0.1:" + server.address().port + "/" + n + ".png",
        judul: "Foto " + n,
      }),
    );
    for (
      let i = 0;
      i < 100 && antrean.some((x) => x.status === "Mengunduh");
      i++
    )
      await jeda(50);
    assert.deepEqual(
      antrean.map((x) => x.status),
      ["Selesai", "Selesai"],
    );
    const hasil = await Promise.all([gabung(antrean), gabung(antrean)]);
    assert.notEqual(hasil[0], hasil[1]);
    for (const nama of hasil) {
      const pdf = await PDFDocument.load(readFileSync(nama));
      assert.equal(pdf.getPageCount(), 2);
    }
    const { readdirSync } = await import("node:fs");
    assert.equal(
      readdirSync(lokasi, { recursive: true }).some((n) => n.endsWith(".part")),
      false,
    );
  } finally {
    server.close();
    tutup();
    rmSync(lokasi, { recursive: true, force: true });
  }
});
