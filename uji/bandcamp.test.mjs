import test from "node:test";
import assert from "node:assert/strict";
import { daftarLagu } from "../src/bandcamp.mjs";
test("Bandcamp hanya menyertakan lagu yang dibagikan lewat CDN resmi", () => {
  const lagu = [
    "https://t4.bcbits.com/lagu",
    "https://bcbits.com.situs.example/lagu",
    null,
    "https://t1.bcbits.com/dua",
  ];
  const data = JSON.stringify({
    current: { title: "Satu & dua" },
    trackinfo: lagu.map((url, i) => ({
      title: "Lagu " + i,
      file: { "mp3-128": url },
    })),
  })
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;");
  const hasil = daftarLagu('<script data-tralbum="' + data + '">');
  assert.equal(hasil.total, 4);
  assert.equal(hasil.jumlah, 2);
  assert.equal(hasil.judul, "Satu & dua");
  assert.deepEqual(
    hasil.lagu.map((x) => x.judul),
    ["Lagu 0", "Lagu 3"],
  );
  assert.throws(() => daftarLagu("<html>"));
});

import { albumBandcamp } from "../web/bandcamp.mjs";

test("Album Android mempertahankan urutan MP3 dan menyaring sumber asing", () => {
  const url = "https://contoh.bandcamp.com/album/karya";
  const daftar = ["https://t4.bcbits.com/stream/a", "https://t4.bcbits.com/stream/b"];
  const html = (alamat) => "<script data-tralbum='" + JSON.stringify({
    current:{title:"Karya"}, trackinfo:alamat.map(x=>({file:{"mp3-128":x}}))
  }) + "'></script>";
  const album = albumBandcamp(url,html([...daftar,"https://example.org/stream/a"]));
  assert.deepEqual(album.audioBandcamp,daftar);
  assert.equal(album.total,3);
  assert.equal(album.jumlah,2);
  assert.throws(()=>albumBandcamp(url,html(["https://t4.bcbits.com/file"])));
  assert.throws(()=>albumBandcamp("https://example.org/album/karya",html(daftar)));
});
