import test from "node:test";
import assert from "node:assert/strict";
import { susunFoto, galeriRedNote } from "../src/rednote.mjs";

test("RedNote mengurutkan galeri dan menghapus salinan pada ujung karusel", () => {
  const halaman = [0, 1, 2].map((nomor) => ({
    nomor: String(nomor),
    url: "https://sns-web-i10.rednotecdn.com/foto-" + nomor,
  }));
  const [a, b, c] = halaman;
  assert.deepEqual(
    susunFoto({ foto: [c, a, b, c, a] }),
    halaman.map((f) => f.url),
  );
  assert.throws(() => susunFoto({ foto: [a, c] }));
  assert.throws(() => susunFoto({ foto: [a, { ...b, nomor: "0" }] }));
  assert.throws(() =>
    susunFoto({
      foto: [{ ...a, url: "https://sns-web-i10.rednotecdn.com.example/foto" }],
    }),
  );
  assert.throws(() =>
    susunFoto({
      foto: [{ ...a, url: "https://fe-s10.rednotecdn.com/logo.png" }],
    }),
  );
});
test("Pembaca RedNote hanya membuka halaman posting yang sesuai", async () => {
  for (const url of [
    "https://www.rednote.com/",
    "https://www.rednote.com.example/explore/012345678901234567890123",
    "http://www.rednote.com/explore/012345678901234567890123",
  ]) {
    await assert.rejects(galeriRedNote(url, "python"), /alamat lengkap/);
  }
});

import { bacaRedNote } from "../web/rednote.mjs";

test("Album seluler membaca semua foto dan menolak posting berbeda", () => {
  const noteId = "1234567890abcdef12345678";
  const alamat = "https://www.rednote.com/discovery/item/" + noteId;
  const catatan = { noteId, title:"undefined", type:"normal", imageList: [
    {url:"http://sns-abc.rednotecdn.com/satu"},
    {infoList:[{imageScene:"H5_DTL",url:"https://sns-abc.rednotecdn.com/dua"}]},
  ] };
  const html = '<script>window.__INITIAL_STATE__={"kosong":undefined,"noteData":{"data":{"noteData":'+
    JSON.stringify(catatan)+'}}}</script>';
  const hasil = bacaRedNote(alamat,{url:alamat,html});
  assert.equal(hasil.jumlah,2);
  assert.equal(hasil.judul,"undefined");
  assert.equal(hasil.halaman[0],"https://sns-abc.rednotecdn.com/satu");
  assert.equal(bacaRedNote(alamat,{url:alamat+"9",html}),null);
});
