import test from "node:test";
import assert from "node:assert/strict";
import { cekProfil, cekSemua, statusProfil } from "../web/profil.mjs";

test("Nama profil hanya boleh dikirim ke tujuan yang terdaftar", async () => {
  let jumlah = 0;
  const kirim = async (url, opsi) => {
    jumlah++;
    assert.equal(url, "https://github.com/bento");
    assert.equal(opsi.method, "HEAD");
    assert.equal(opsi.redirect, "manual");
    assert.equal(opsi.credentials, "omit");
    return { status: 200 };
  };
  for (const situs of ["__proto__", "http://localhost", "constructor"])
    await assert.rejects(cekProfil("bento", situs, kirim));
  await assert.rejects(cekProfil("a/b", "GitHub", kirim));
  assert.deepEqual(await cekProfil("@bento", "GitHub", kirim), { kode: 200 });
  assert.equal(jumlah, 1);
});

test("Empat pekerja menangani 22 situs termasuk saat sebagian gagal", async () => {
  let aktif = 0, puncak = 0;
  const hasil = new Map();
  await cekSemua("bento", async (_, { situs }) => {
    puncak = Math.max(++aktif, puncak);
    await new Promise((lanjut) => setTimeout(lanjut, 4));
    aktif--;
    if (situs === "GitLab") throw Error();
    return { kode: 404 };
  }, (situs, status) => hasil.set(situs, status), () => true);
  assert.equal(puncak, 4);
  assert.equal(hasil.size, 22);
  assert.equal(hasil.get("GitLab"), "Belum diketahui");
  assert.equal(hasil.get("GitHub"), "Tidak ditemukan");
  assert.equal(statusProfil(403), "Akses dibatasi");
  assert.equal(statusProfil(301), "Dialihkan");
  assert.equal(statusProfil(429), "Batas permintaan");
});

test("Menutup dialog menghentikan antrean dan pembaruan tampilan", async () => {
  let jumlah = 0, terbuka = true;
  await cekSemua("bento", async () => {
    jumlah++;
    await Promise.resolve();
    terbuka = false;
    return { kode: 200 };
  }, () => assert.fail(), () => terbuka);
  assert.equal(jumlah, 4);
});
