import test from "node:test";
import assert from "node:assert/strict";
import { tautan, namaBerkas, ukuran, format, ringkas } from "../web/inti.mjs";
test("Kondisi awal belum memuat media", () => assert.deepEqual(tautan(""), []));
test("Tautan ganda hanya masuk sekali", () =>
  assert.deepEqual(
    tautan("https://a.test/1 https://a.test/1 https://b.test/2"),
    ["https://a.test/1", "https://b.test/2"],
  ));
test("Masukan tanpa HTTP dan kredensial ditolak", () =>
  assert.deepEqual(tautan("file:///tmp ftp://media https://a:b@c.test"), []));
test("Nama memuat nomor dan kualitas", () =>
  assert.equal(
    namaBerkas(
      "{platform}-{num}-{title}-{quality}",
      "judul",
      "https://www.a.test/",
      "720",
      4,
    ),
    "a.test-004-judul-720",
  ));
test("Nama tidak bisa menulis keluar direktori", () => {
  for (let i = 0; i < 140; i++) {
    let n = namaBerkas(
      "{title}",
      "../%/a\\b".repeat(i),
      "https://a.test/",
      0,
      1,
    );
    assert.ok(n.length > 0 && n.length <= 80 && !/[\\/%]/.test(n));
  }
});
test("Opsi tetap tersedia saat ukuran kosong", () => {
  assert.equal(ukuran(0), "");
  assert.equal(ukuran(1024), "1.0 KB");
  assert.equal(ringkas({ formats: [{ height: 720 }] }).opsi[720], 0);
  assert.deepEqual(format("mp3"), ["-x", "--audio-format", "mp3"]);
});
test("Pengganti karakter, nama bawaan, dan penyaringan audio", () => {
  assert.equal(namaBerkas("{title}", "a/b", "https://a.test/", 0, 1), "a_b");
  assert.equal(namaBerkas("{title}", "", "https://a.test/", 0, 1), "Bento");
  assert.deepEqual(
    ringkas({ formats: [{ height: 1080, vcodec: "none" }] }).opsi,
    {},
  );
});
