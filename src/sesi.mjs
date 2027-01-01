import { copyFile, chmod, mkdtemp, rm } from "node:fs/promises";
import { isAbsolute, join } from "node:path";
import { tmpdir } from "node:os";
import { penyedia } from "../web/penyedia.mjs";

// Gunakan berkas sesi yang disediakan pemilik untuk satu layanan saja.
// Mesin dapat menulis ulang cookie sehingga berkas sumber perlu dipisahkan.
export async function denganSesi(url, pekerjaan, lingkungan = process.env) {
  const layanan = penyedia(url);
  if (
    ![
      "Reddit",
      "Douyin",
      "RedNote",
      "Instagram",
      "Twitter",
      "TikTok",
      "Bilibili",
      "YouTube",
      "Facebook",
      "Weibo",
      "Pinterest",
      "SoundCloud",
    ].includes(layanan)
  )
    return pekerjaan([]);
  const asal = lingkungan["BENTO_SESI_" + layanan.toUpperCase()];
  if (!asal) return pekerjaan([]);
  if (!isAbsolute(asal))
    throw Error("Gunakan lokasi absolut untuk sesi " + layanan + ".");
  const direktori = await mkdtemp(join(tmpdir(), "bento-sesi-"));
  try {
    const lokasi = join(direktori, "sesi.txt");
    try {
      await copyFile(asal, lokasi);
      await chmod(lokasi, 0o600);
    } catch {
      throw Error("Berkas sesi " + layanan + " tidak dapat dibaca.");
    }
    return await pekerjaan(["--cookies", lokasi]);
  } finally {
    await rm(direktori, { recursive: true, force: true, maxRetries: 3 });
  }
}
