import test from "node:test";
import assert from "node:assert/strict";
import { bahasa, kamus, arah } from "../web/bahasa.mjs";

test("Kosakata utama terisi untuk sebelas bahasa", () => {
  assert.equal(Object.keys(bahasa).length, 11);
  for (const kode of Object.keys(bahasa)) {
    const daftar = kamus(kode);
    assert.equal(daftar.size, 77);
    for (const [kunci, nilai] of daftar)
      assert.ok(nilai?.trim(), kode + ": " + kunci);
    assert.equal(arah(kode), ["ar", "ckb"].includes(kode) ? "rtl" : "ltr");
  }
  assert.equal(kamus("tidak-dikenal").get("Beranda"), "Beranda");
});
