import test from "node:test";
import assert from "node:assert/strict";
import { diagnostik, ukur, tujuanUji } from "../web/diagnostik.mjs";
import { kandidat, cariAdegan } from "../web/adegan.mjs";

test("Diagnostik hanya menghubungi 18 tujuan tetap tanpa meneruskan pengalihan", async () => {
  assert.equal(Object.keys(tujuanUji).length, 18);
  for (const nama of [
    "constructor",
    "__proto__",
    "http://localhost",
    "TikTok/..",
    ["Pixiv"],
  ]) {
    await assert.rejects(
      ukur(nama, () => assert.fail()),
      /tidak dikenal/,
    );
  }
  const hasil = await ukur("Reddit", async (url, opsi) => {
    assert.equal(url, "https://reddit.com/");
    assert.equal(opsi.redirect, "manual");
    assert.equal(opsi.method, "HEAD");
    assert.equal(opsi.credentials, "omit");
    return { status: 403 };
  });
  assert.equal(hasil.kode, 403);
});
test("Laporan mempertahankan urutan, kegagalan terisolasi, maksimal tiga pemeriksaan", async () => {
  let aktif = 0,
    puncak = 0,
    teks = "";
  await diagnostik(
    async (jalur, { nama }) => {
      assert.equal(jalur, "diagnostik");
      puncak = Math.max(++aktif, puncak);
      await new Promise((r) => setTimeout(r, nama === "TikTok" ? 10 : 1));
      aktif--;
      if (nama === "Apple") throw Error("luring");
      return {
        kode:
          { Spotify: 429, Reddit: 403, Instagram: 503, Weibo: 302 }[nama] ||
          200,
        waktu: 121,
      };
    },
    (x) => (teks = x),
    () => true,
  );
  assert.equal(puncak, 3);
  assert.deepEqual(
    teks.split("\n").map((s) => s.split(" ")[0]),
    Object.keys(tujuanUji),
  );
  for (const label of [
    "akses dibatasi",
    "gangguan server",
    "pengalihan",
    "tidak terjangkau",
    "batas permintaan",
  ])
    assert.ok(teks.includes(label));
});
test("Pencarian menyajikan lima adegan terdekat beserta waktu dan episode", async () => {
  const hasil = kandidat({
    result: Array.from({ length: 8 }, (_, i) => ({
      anilist: { title: { romaji: "Anime " + i } },
      episode: [1, 2],
      from: 62,
      to: 3650,
      similarity: i / 10,
    })),
  });
  assert.equal(hasil.length, 5);
  assert.equal(hasil[0].judul, "Anime 7");
  assert.match(hasil[0].detail, /00:01:02–01:00:50/);
  assert.match(hasil[0].detail, /70%/);
  assert.deepEqual(kandidat({ result: [] }), []);
});
test("Pencarian membedakan kuota, batas ukuran, dan respons kosong", async () => {
  const foto = new Blob(["uji"], { type: "image/png" });
  await assert.rejects(
    cariAdegan(foto, async () => ({ status: 429 })),
    /Batas pencarian/,
  );
  await assert.rejects(
    cariAdegan({ size: 26000000, type: "image/png" }, () => assert.fail()),
    /25 MB/,
  );
  assert.deepEqual(
    await cariAdegan(foto, async () => Response.json({ result: [] })),
    [],
  );
});
