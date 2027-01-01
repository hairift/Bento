import test from "node:test";
import assert from "node:assert/strict";
import { halamanDouyin, videoDouyin } from "../web/douyin.mjs";

const id = "6961737553342991651";
const url = "https://www.douyin.com/video/" + id;
const sumber = "https://aweme.snssdk.com/aweme/v1/playwm/?video_id=contoh";
function halaman(ganti = {}, alamat = sumber) {
  const item = {aweme_id: id, video: {play_addr: {uri: "contoh", url_list: [alamat]}}, ...ganti};
  const data = {loaderData: {"video_(id)/page": {videoInfoRes: {item_list: [item]}}}};
  return "<script>window._ROUTER_DATA = " + JSON.stringify(data) + ";</script>";
}

test("Douyin mempertahankan tautan asli bertanda air", () => {
  assert.equal(halamanDouyin(url + "?x=1"), "https://www.iesdouyin.com/share/video/" + id + "/");
  assert.equal(videoDouyin(url, halaman()).sumber, sumber);
});
test("Douyin menolak video lain, pembatasan dan alamat asing", () => {
  assert.equal(halamanDouyin(url.replace(".com", ".com.example")), null);
  for (const data of [{aweme_id: "lain"}, {status: {is_private: true}}, {prevent_download: true}, {images: [{}]}])
    assert.equal(videoDouyin(url, halaman(data)), null);
  for (const alamat of [sumber+"lain", sumber.replace(".com", ".com.example"), sumber.replace("https", "http")])
    assert.equal(videoDouyin(url, halaman({}, alamat)), null);
});
