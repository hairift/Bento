import test from "node:test";
import assert from "node:assert/strict";
import {
  penyedia,
  layanan,
  penyimpanan,
  informasi,
  katalog,
  sumberPublik,
} from "../web/penyedia.mjs";
import { ringkas } from "../web/inti.mjs";
test("Pengenalan 18 layanan dan pemisahan domain serupa", () => {
  assert.equal(Object.keys(layanan).length, 18);
  for (let [nama, daftar] of Object.entries(layanan))
    for (let domain of daftar.split(" ")) {
      assert.equal(penyedia("https://www." + domain + "/abc"), nama);
      assert.equal(penyedia("https://" + domain + ".example.org/"), null);
    }
});
test("Tautan penyimpanan awan dan kode tetap berdampingan", () => {
  assert.deepEqual(
    penyimpanan("文件 https://pan.baidu.com/s/abc 提取码：42aa"),
    { alamat: "https://pan.baidu.com/s/abc", kode: "42aa" },
  );
  assert.equal(penyimpanan("https://example.org/?pwd=3333"), null);
});
test("Katalog musik tidak diklaim sebagai URL media", () => {
  let a = "https://music.apple.com/id/album/test/100?i=456";
  assert.ok(katalog(a).includes("id=456&country=id"));
  assert.equal(
    informasi(a, {
      results: [{ artistName: "A", trackName: "B", wrapperType: "track" }],
    }).katalog,
    true,
  );
  assert.equal(
    informasi("https://open.spotify.com/track/404", { title: "B" }).katalog,
    true,
  );
});
test("Tautan publik hanya diterima dari host media yang dikenal", () => {
  const tag =
    '<meta content="https://stream.cdninstagram.com/audio.mp4" property="og:video">';
  assert.equal(
    sumberPublik(tag, "https://threads.net/@contoh/post/abc").sumber,
    "https://stream.cdninstagram.com/audio.mp4",
  );
  assert.throws(() =>
    sumberPublik(
      tag.replace("cdninstagram.com", "example.org"),
      "https://threads.net",
    ),
  );
  assert.throws(() => sumberPublik("<html></html>", "https://terabox.com/s/1"));
});
test("Estimasi menyertakan audio bila aliran terpisah", () => {
  assert.equal(
    ringkas({
      formats: [
        { vcodec: "none", acodec: "aac", filesize: 45 },
        { height: 720, vcodec: "h264", acodec: "none", filesize: 100 },
      ],
    }).opsi[720],
    145,
  );
});

test("Sembilan penyedia awan mempertahankan alamat dan kode dari teks", () => {
  for (const domain of [
    "pan.quark.cn",
    "drive.uc.cn",
    "pan.baidu.com",
    "pan.xunlei.com",
    "115.com",
    "www.123pan.com",
    "contoh.lanzou.com",
    "www.aliyundrive.com",
    "www.alipan.com",
  ]) {
    const alamat = "https://" + domain + "/s/abc";
    assert.deepEqual(penyimpanan("Album " + alamat + " kode: t7Xa"), {
      alamat,
      kode: "t7Xa",
    });
    assert.equal(
      penyimpanan("https://" + domain + ".example.net/s/abc kode: t7Xa"),
      null,
    );
  }
});
