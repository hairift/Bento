import test from "node:test";
import assert from "node:assert/strict";
import { daftarLagu } from "../bandcamp.mjs";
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
