import { test } from "node:test";
import assert from "node:assert/strict";
import { sumberPublik } from "../web/penyedia.mjs";
import { rincianProfil } from "../web/profil.mjs";

for (const [halaman, domain] of Object.entries({
  "www.reddit.com": "i.redd.it",
  "www.xiaohongshu.com": "sns-webpic.xhscdn.com",
  "www.douyin.com": "v.douyinvod.com",
  "www.pixiv.net": "i.pximg.net",
  "weibo.com": "wx1.sinaimg.cn",
  "www.terabox.com": "cdn.terabox.com",
})) {
  test(
    halaman + " hanya menerima berkas yang ditautkan dari domain media terkait",
    () => {
      const alamat = "https://" + halaman + "/uji";
      const url = "https://" + domain + "/foto.jpg";
      const buat = (tujuan) =>
        '<script type="application/ld+json">' +
        JSON.stringify({
          "@graph": [{ "@type": "ImageObject", contentUrl: tujuan }],
        }) +
        "</script>";
      assert.equal(sumberPublik(buat(url), alamat).sumber, url);
      assert.throws(() =>
        sumberPublik(buat(url.replace(domain, domain + ".example")), alamat),
      );
      assert.throws(() => sumberPublik(buat(url) + buat(url + "?dua"), alamat));
      assert.throws(() =>
        sumberPublik(buat(url).replace("contentUrl", "thumbnailUrl"), alamat),
      );
    },
  );
}
test("Foto profil hanya berasal dari CDN TikTok", async () => {
  const profil = (thumbnail_url) =>
    rincianProfil("contoh", async () => ({
      author_name: "Contoh",
      thumbnail_url,
    }));
  const alamat = "https://s.tiktokcdn.com/foto.jpg";
  assert.equal((await profil(alamat)).avatar, alamat);
  assert.equal(
    (await profil("https://s.tiktokcdn.com.example/foto.jpg")).avatar,
    null,
  );
});
