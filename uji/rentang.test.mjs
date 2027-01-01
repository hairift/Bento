import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { transfer, bagian } from "../src/rentang.mjs";
const ukuran = 10 * 1024 * 1024;
test("Ambang 10 MiB dan pembagian tiga bagian tanpa celah", () => {
  assert.deepEqual(bagian(ukuran), [[0, ukuran - 1]]);
  for (let i = 1; i < 30; i++) {
    let p = bagian(ukuran + i);
    assert.equal(p.length, 3);
    assert.equal(p[0][0], 0);
    assert.equal(p[1][0], p[0][1] + 1);
    assert.equal(p[2][0], p[1][1] + 1);
    assert.equal(p[2][1], ukuran + i - 1);
  }
});
for (const mode of ["normal", "abaikan", "terputus"])
  test("Transfer besar dengan server " + mode, async () => {
    const isi = Buffer.alloc(ukuran + 2345);
    for (let i = 0; i < isi.length; i++) isi[i] = i % 251;
    let permintaan = [],
      putus = false;
    const server = createServer((req, res) => {
      let header = {
        "Content-Type": "video/mp4",
        "Accept-Ranges": "bytes",
        "Content-Length": isi.length,
        ETag: '"tes"',
      };
      let rentang = req.headers.range;
      if (!rentang || mode === "abaikan") {
        res.writeHead(200, header);
        res.end(isi);
        return;
      }
      let [awal, akhir] = rentang.slice(6).split("-").map(Number);
      permintaan.push(awal);
      res.writeHead(206, {
        ...header,
        "Content-Length": akhir - awal + 1,
        "Content-Range": "bytes " + awal + "-" + akhir + "/" + isi.length,
      });
      if (mode === "terputus" && !putus) {
        putus = true;
        res.write(isi.subarray(awal, awal + 4096));
        setTimeout(() => res.destroy(), 100);
        return;
      }
      res.end(isi.subarray(awal, akhir + 1));
    });
    await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
    const folder = await mkdtemp(join(tmpdir(), "bento-rentang-"));
    try {
      await transfer(
        {
          id: "uji",
          nama: "contoh",
          url: "http://127.0.0.1:" + server.address().port + "/video.mp4",
        },
        folder,
        new Map(),
      );
      assert.ok((await readFile(join(folder, "contoh.mp4"))).equals(isi));
      if (mode === "normal") assert.equal(permintaan.length, 3);
      if (mode === "terputus") assert.equal(permintaan.length, 4);
    } finally {
      server.closeAllConnections();
      server.close();
      await rm(folder, { recursive: true, force: true });
    }
  });
