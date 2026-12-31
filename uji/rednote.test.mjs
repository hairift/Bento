import test from "node:test";
import assert from "node:assert/strict";
import { susunFoto, galeriRedNote } from "../rednote.mjs";

test("RedNote mengurutkan galeri dan menghapus salinan pada ujung karusel", () => {
  const halaman = [0, 1, 2].map((nomor) => ({
    nomor: String(nomor),
    url: "https://sns-web-i10.rednotecdn.com/foto-" + nomor,
  }));
  const [a, b, c] = halaman;
  assert.deepEqual(
    susunFoto({ foto: [c, a, b, c, a] }),
    halaman.map((f) => f.url),
  );
  assert.throws(() => susunFoto({ foto: [a, c] }));
  assert.throws(() => susunFoto({ foto: [a, { ...b, nomor: "0" }] }));
  assert.throws(() =>
    susunFoto({
      foto: [{ ...a, url: "https://sns-web-i10.rednotecdn.com.example/foto" }],
    }),
  );
  assert.throws(() =>
    susunFoto({
      foto: [{ ...a, url: "https://fe-s10.rednotecdn.com/logo.png" }],
    }),
  );
});
test("Pembaca RedNote hanya membuka halaman posting yang sesuai", async () => {
  for (const url of [
    "https://www.rednote.com/",
    "https://www.rednote.com.example/explore/012345678901234567890123",
    "http://www.rednote.com/explore/012345678901234567890123",
  ]) {
    await assert.rejects(galeriRedNote(url, "python"), /alamat lengkap/);
  }
});
