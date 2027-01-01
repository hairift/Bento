import test from "node:test";
import assert from "node:assert/strict";
import { albumTikTok, cekTikTok } from "../web/tiktok.mjs";
import { keterangan } from "../web/galat.mjs";

const url = "https://www.tiktok.com/@contoh/photo/123";
const gambar = "https://p16-common-sign.tiktokcdn.com/foto.jpeg?contoh=1";
function contoh(alamat, seluler) {
  const itemStruct = { id:"123", imagePost: { images: [
    { imageURL: { urlList: [alamat] } }, { imageURL: { urlList: [gambar] } }
  ]}};
  const detail = {itemInfo:{itemStruct}};
  const isi = seluler ? {videoDetail:detail} :
    {__DEFAULT_SCOPE__:{"webapp.reflow.video.detail":detail}};
  return '<script id="' + (seluler ? "api-data" : "__UNIVERSAL_DATA_FOR_REHYDRATION__") +
    '" type="application/json">' + JSON.stringify(isi) + '</script>';
}
test("Kedua bentuk halaman TikTok mempertahankan urutan album", () => {
  for (const seluler of [true,false]) {
    const html = contoh(gambar.replace("foto","awal"),seluler);
    const album = albumTikTok({url,html});
    assert.deepEqual(album.halaman,[gambar.replace("foto","awal"),gambar]);
    assert.equal(albumTikTok({url:url+"4",html}),null);
  }
});
test("Album menolak domain lain dan pengalihan di luar TikTok", () => {
  assert.equal(cekTikTok("https://vt.tiktok.com.example.org/"),false);
  assert.throws(()=>albumTikTok({url,html:contoh("https://example.org/foto.jpeg",true)}));
});
test("Pesan gagal tidak menampilkan argumen mesin atau URL", () => {
  for (const alasan of ["HTTP 401","WARNING: Unsupported URL","ERROR: login required"]) {
    assert.doesNotMatch(keterangan(alasan+" --cookies https://example.org"),/cookies|example|ERROR|WARNING/);
  }
});
