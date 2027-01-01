import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { setTimeout as jeda } from "node:timers/promises";
test("Berkas selesai identik dan nomor tidak dipakai ulang", async () => {
  const direktori = mkdtempSync(join(tmpdir(), "uji-bento-"));
  process.env.BENTO_DIR = direktori;
  const { tambah, aksi, berkas, folder, tutup, baca } =
    await import("../src/mesin.mjs");
  const asli = Buffer.alloc(64000, 7);
  let server = createServer((req, res) => {
    res.writeHead(200, {
      "Content-Type": "video/mp4",
      "Content-Length": asli.length,
    });
    res.end(asli);
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  try {
    let data = {
      judul: "film.part2",
      url: "http://127.0.0.1:" + server.address().port + "/film.mp4",
    };
    for (let nomor of [1, 2]) {
      let item = tambah(data);
      assert.equal(item.nomor, nomor);
      if (nomor === 1) {
        aksi(item.id, "batal");
        assert.equal(item.status, "Dibatalkan");
        await jeda(1000);
        aksi(item.id, "lanjut");
        item = baca().find((x) => x.id === item.id);
        assert.ok(["Menunggu", "Mengunduh"].includes(item.status));
      }
      for (
        let i = 0;
        i < 300 && ["Menunggu", "Mengunduh"].includes(item.status);
        i++
      )
        await jeda(200);
      assert.equal(item.status, "Selesai", item.pesan);
      assert.deepEqual(
        readFileSync(join(folder, item.id, berkas(item)[0].nama)),
        asli,
      );
      aksi(item.id, "hapus");
      assert.equal(baca().length, 0);
    }
  } finally {
    server.close();
    tutup();
    rmSync(direktori, { recursive: true, force: true });
  }
});
