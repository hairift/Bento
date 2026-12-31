import test from "node:test";
import assert from "node:assert/strict";
import { bacaRilis, rilis } from "../web/penyedia.mjs";

const asal = "https://github.com/hairift/Bento/releases/download/v0.5.1/";
function aset(name) {
  return { name, browser_download_url: asal + name, state: "uploaded", size: 123,
    digest: "sha256:" + "a".repeat(64) };
}
const data = {
  tag_name: "v0.5.1",
  prerelease: true,
  assets: ["lengkap", "ringan"].map((v) => aset("Bento-0.5.1-" + v + "-debug.apk")),
};

test("Pemeriksaan manual menemukan prarilis ketika belum ada rilis stabil", async () => {
  const urutan = [];
  const hasil = await rilis(async (url) => {
    urutan.push(url);
    return url.endsWith("/latest") ? new Response(null, { status: 404 }) :
      Response.json([{...data, draft:true}, {...data, assets:[]}, data]);
  });
  assert.equal(urutan.length, 2);
  assert.equal(hasil.prarilis, true);
  assert.deepEqual(hasil.apk.map((a) => a.varian), ["lengkap", "ringan"]);
  assert.equal(hasil.apk[0].sha256, "a".repeat(64));
});

test("Rilis stabil didahulukan dan APK debug tidak disajikan di sana", async () => {
  let jumlah = 0;
  const hasil = await rilis(async () => {
    jumlah++;
    return Response.json({...data, prerelease:false,
      assets:[...data.assets, aset("Bento-0.5.1-ringan.apk")]});
  });
  assert.equal(jumlah, 1);
  assert.equal(hasil.apk.length, 1);
  assert.equal(hasil.apk[0].debug, false);
});

test("Hanya APK yang selesai diunggah untuk tag dan repositori yang tepat", () => {
  const asli = data.assets[0];
  const hasil = bacaRilis({...data, assets:[
    {...asli, browser_download_url: asal + "../../asing.apk"},
    {...asli, state:"starter"}, {...asli, size:0},
    aset("Bento-0.5.0-ringan.apk"), aset("Bento-0.5.1-asing.apk"),
    {...asli, browser_download_url:"https://example.org/" + asli.name},
  ]});
  assert.deepEqual(hasil.apk, []);
  assert.throws(() => bacaRilis({...data, draft:true}));
  assert.throws(() => bacaRilis({...data, tag_name:"v1/../2"}));
});

test("Batas GitHub tidak disamarkan sebagai belum ada rilis", async () => {
  await assert.rejects(rilis(async () => new Response(null,{status:429})), /429/);
});
