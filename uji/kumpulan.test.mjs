import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, readdir } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { createServer } from "node:http";
import { unduhKumpulan, fotoPublik } from "../src/kumpulan.mjs";
test("Foto dari domain lain tidak dialihkan ke pengunduh paralel", () => {
  const foto = "https://pbs.twimg.com/gambar.jpg";
  assert.ok(fotoPublik([foto, "https://i.pinimg.com/contoh.png"]));
  for (const lokasi of [
    "https://pbs.twimg.com.lain.example/uji.png",
    "https://i.pinimg.com/teks.html",
    "http://i.pinimg.com/gambar.png",
    "https://user@i.pinimg.com/gambar.png",
  ])
    assert.equal(fotoPublik([foto, lokasi]), false);
});
test("Album 24 berkas memakai paling banyak 20 slot bersama dan melanjutkan bagian yang hilang", async () => {
  const folder = await mkdtemp(join(tmpdir(), "bento-kumpulan-"));
  let berjalan = 0,
    puncak = 0;
  const ambil = [];
  const server = createServer((req, res) => {
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Content-Length", 4);
    if (req.method === "HEAD") return res.end();
    ambil.push(req.url);
    puncak = Math.max(puncak, ++berjalan);
    setTimeout(() => {
      berjalan--;
      res.end("foto");
    }, 250);
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  try {
    const url = "http://127.0.0.1:" + server.address().port;
    const item = {
      id: "album",
      nama: "Album",
      url,
      status: "Mengunduh",
      batas: 20,
    };
    const aktif = new Map([["lain", {}]]);
    const entri = Array.from({ length: 24 }, (_, i) => ({
      url: url + "/" + i + ".png",
    }));
    await unduhKumpulan(item, entri, folder, aktif, "foto");
    assert.ok(puncak > 1 && puncak <= 19);
    assert.equal(ambil.length, 24);
    assert.equal(aktif.size, 2);
    assert.equal(item.persen, 100);
    assert.equal((await readdir(folder)).length, 24);
    await rm(join(folder, "009-Album.png"));
    await unduhKumpulan(
      JSON.parse(JSON.stringify(item)),
      entri,
      folder,
      aktif,
      "foto",
    );
    assert.equal(ambil.length, 25);
    assert.equal(ambil.at(-1), "/8.png");
    assert.equal(await readFile(join(folder, "009-Album.png"), "utf8"), "foto");
  } finally {
    server.close();
    server.closeAllConnections();
    await rm(folder, { recursive: true, force: true, maxRetries: 5 });
  }
});
