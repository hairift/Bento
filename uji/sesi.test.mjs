import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { denganSesi } from "../src/sesi.mjs";
test("Sesi tidak digunakan pada domain lain atau tanpa pilihan eksplisit", async () => {
  for (const url of [
    "https://reddit.com.example.org",
    "https://www.youtube.com",
    "https://example.org",
  ]) {
    await denganSesi(url, (opsi) => assert.deepEqual(opsi, []), {
      BENTO_SESI_REDDIT: "contoh",
    });
  }
  await denganSesi(
    "https://reddit.com",
    (opsi) => assert.deepEqual(opsi, []),
    {},
  );
  await assert.rejects(
    denganSesi("https://reddit.com", () => {}, {
      BENTO_SESI_REDDIT: "relatif.txt",
    }),
    /absolut/,
  );
});
test("Salinan sesi dibersihkan setelah galat dan sumber tidak ditimpa", async () => {
  const folder = await mkdtemp(join(tmpdir(), "contoh-"));
  try {
    const lokasi = join(folder, "contoh");
    await writeFile(lokasi, "data sintetis");
    let sementara;
    await assert.rejects(
      denganSesi(
        "https://www.douyin.com/video/1",
        async ([opsi, salinan]) => {
          assert.equal(opsi, "--cookies");
          sementara = salinan;
          await writeFile(salinan, "diganti");
          throw Error("uji gagal");
        },
        { BENTO_SESI_DOUYIN: lokasi },
      ),
      /uji gagal/,
    );
    assert.equal(await readFile(lokasi, "utf8"), "data sintetis");
    await assert.rejects(readFile(sementara), { code: "ENOENT" });
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
});
