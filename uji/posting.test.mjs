import { test } from "node:test";
import assert from "node:assert/strict";
import {
  albumPixiv,
  halamanPixiv,
  bacaSematan,
  sematan,
} from "../web/posting.mjs";

test("Album Pixiv mencocokkan ID, nomor halaman, jenis dan batas akses", () => {
  const url = "https://www.pixiv.net/en/artworks/123";
  const karya = { illustId: "123", pageCount: 2, xRestrict: 0, illustType: 0 };
  const daftar = {
    body: [0, 1].map((i) => ({
      urls: {
        original:
          "https://i.pximg.net/img-original/img/2026/123_p" + i + ".jpg",
      },
    })),
  };
  assert.equal(halamanPixiv(url), "https://www.pixiv.net/ajax/illust/123");
  assert.equal(albumPixiv(url, { body: karya }, daftar).halaman.length, 2);
  for (const ubah of [
    { illustId: "12" },
    { pageCount: 1 },
    { xRestrict: 1 },
    { isMasked: true },
    { illustType: 2 },
  ])
    assert.throws(() =>
      albumPixiv(url, { body: { ...karya, ...ubah } }, daftar),
    );
  daftar.body.reverse();
  assert.throws(() => albumPixiv(url, { body: karya }, daftar));
});
test("Sematan Reddit dibatasi ke gambar posting yang diminta", () => {
  const url = "https://www.reddit.com/r/space/comments/abc123/judul/";
  const gambar = "https://i.redd.it/bulan.jpg";
  const html =
    '<shreddit-screenview-data data="' +
    JSON.stringify({
      post: { id: "t3_abc123", type: "image", nsfw: false, url: gambar },
    }).replaceAll('"', "&quot;") +
    '">';
  assert.equal(
    sematan(url),
    "https://embed.reddit.com/r/space/comments/abc123/",
  );
  assert.equal(bacaSematan(url, html).sumber, gambar);
  assert.throws(() => bacaSematan(url, html.replace("abc123", "ccc")));
  assert.throws(() => bacaSematan(url, html.replace("false", "true")));
  assert.throws(() =>
    bacaSematan(url, html.replace("i.redd.it", "lain.example")),
  );
});
test("Daftar putar Reddit harus sesuai dengan ID video", () => {
  const url = "https://redd.it/abc";
  const video = "https://cf.v.redd.it/uji/HLSPlaylist.m3u8?a=1&amp;b=2";
  const html =
    '<shreddit-screenview-data data="' +
    JSON.stringify({
      post: {
        id: "t3_abc",
        type: "video",
        nsfw: false,
        url: "https://v.redd.it/uji",
      },
    }).replaceAll('"', "&quot;") +
    '"><shreddit-player src="' +
    video +
    '">';
  assert.equal(bacaSematan(url, html).sumber, video.replace("&amp;", "&"));
  assert.throws(() => bacaSematan(url, html.replace("uji/HLS", "lain/HLS")));
});
