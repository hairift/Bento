import test from "node:test";
import assert from "node:assert/strict";
import { alamatProfil, bacaProfil } from "../web/profil.mjs";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

test("Direktori profil membatasi domain dan menolak alamat sisipan", () => {
  const daftar = alamatProfil("@contoh");
  assert.equal(daftar.length, 22);
  assert.ok(daftar.every(([, url]) => new URL(url).protocol === "https:"));
  for (const teks of [
    "..",
    "https://contoh.com",
    "a#test",
    "contoh/../a",
    "@a?x",
  ])
    assert.throws(() => alamatProfil(teks));
});
test("Statistik profil hanya berasal dari pengguna yang diminta", async () => {
  const data = {
    __DEFAULT_SCOPE__: {
      "webapp.user-detail": {
        userInfo: {
          user: { uniqueId: "contoh", nickname: "Nama contoh" },
          stats: { followerCount: 22, heartCount: 0 },
        },
      },
    },
  };
  const baca = async (url) =>
    url.includes("/oembed?")
      ? { author_name: "Nama publik" }
      : {
          html:
            '<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__">' +
            JSON.stringify(data) +
            "</script>",
        };
  const profil = await bacaProfil("@contoh", baca);
  assert.match(profil, /Pengikut 22/);
  assert.match(profil, /Suka 0/);
  assert.match(
    await bacaProfil("lain", baca),
    /^Nama publik\nStatistik tidak tersedia/,
  );
});
test("Konfigurasi CLI bertahan dan batas yang salah ditolak", () => {
  const folder = mkdtempSync(join(tmpdir(), "bento-cli-"));
  const jalankan = (...opsi) =>
    spawnSync(process.execPath, ["src/cli.mjs", "/config", ...opsi], {
      encoding: "utf8",
      env: { ...process.env, BENTO_DIR: folder },
    });
  try {
    assert.equal(jalankan("batas", "20").status, 0);
    assert.equal(jalankan("batas", "21").status, 1);
    assert.equal(jalankan("pola", "{title} {num}").status, 0);
    assert.equal(jalankan("kualitas", "mp3").status, 0);
    const hasil = jalankan();
    for (const nilai of ["20", "{title} {num}", "mp3"])
      assert.ok(hasil.stdout.includes(nilai));
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
