import test from "node:test";
import assert from "node:assert/strict";
import { bacaThreads, sematanThreads, fotoThreads, fotoWeibo, berkasTeraBox } from "../web/sematan.mjs";

const post = "https://www.threads.com/@contoh/post/ABCDEFG";
const gambar = "https://scontent.cdninstagram.com/a.jpg?x=1&amp;y=2";
const kotak = '<div class="SoloMediaContainer"><div class="SingleInnerMediaContainer"><img src="' + gambar + '"/></div></div>';
const isi = '<a href="/&#064;contoh/post/ABCDEFG/embed">Buka</a>' + kotak;

test("Sematan Threads hanya memilih foto tunggal unggahan yang diminta", async () => {
  assert.equal(sematanThreads(post + "?x=1"), post + "/embed");
  assert.equal(sematanThreads(post.replace(".com", ".com.example")), null);
  assert.equal((await bacaThreads(post, async () => isi)).sumber, gambar.replace("&amp;", "&"));
  assert.equal(await bacaThreads(post, async () => {throw Error("luring");}), null);
  for (const contoh of [isi + kotak, isi + "<video>", isi.replace("ABCDEFG","ABCDEFGH"),
      isi.replace("SoloMediaContainer","Avatar"), isi.replace(".com/",".com.example/")])
    assert.equal(fotoThreads(post, contoh), null);
});

test("Weibo memeriksa ID dan ukuran asli serta menolak sampul video", () => {
  const url = "https://m.weibo.cn/detail/123456";
  const sumber = "https://wx1.sinaimg.cn/large/a.jpg";
  const data = {idstr:"123456",pic_ids:["a"],pic_infos:{a:{large:{url:sumber}}}};
  assert.equal(fotoWeibo(url,data).sumber,sumber);
  for (const ganti of [{idstr:"123"}, {pic_ids:["a","b"]}, {page_info:{type:"video"}}, {retweeted_status:{}}])
    assert.equal(fotoWeibo(url,{...data,...ganti}),null);
});

test("TeraBox tidak mengganti unduhan kosong dengan cuplikan", () => {
  const dlink = "https://data.teraboxcdn.com/file.mp4";
  function halaman(ganti) {
    const fileInfo = {dlink, size:"1432", isdir:"0", server_filename:"film.mp4", ...ganti};
    const data = {share:{shareInfo:{filesTotal:1, fileInfo}}};
    return "<script>window.__INITIAL_STATE__=" + JSON.stringify(data) + ";(function(){})();</script>";
  }
  assert.equal(berkasTeraBox(halaman()).sumber,dlink);
  for (const ganti of [{isdir:"1"}, {dlink:""}, {size:0}, {dlink:"https://example.org/video.mp4"}, {server_filename:"program.exe"}])
    assert.equal(berkasTeraBox(halaman(ganti)), null);
});
