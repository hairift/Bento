import { batasWaktu } from "./kompatibilitas.mjs";
import { layanan } from "./penyedia.mjs";

// Gunakan alamat tetap dan jangan mengikuti pengalihan ke host lain.
export const tujuanUji = Object.freeze(
  Object.fromEntries(
    Object.entries(layanan).map(([nama, domain]) => [
      nama,
      "https://" + domain.split(" ")[0] + "/",
    ]),
  ),
);

export async function ukur(nama, minta = fetch) {
  if (typeof nama !== "string" || !Object.prototype.hasOwnProperty.call(tujuanUji, nama))
    throw Error("Layanan tidak dikenal.");
  const mulai = performance.now();
  const respons = await minta(tujuanUji[nama], {
    method: "HEAD",
    redirect: "manual",
    credentials: "omit",
    cache: "no-store",
    signal: batasWaktu(10000),
  });
  return { kode: respons.status, waktu: Math.round(performance.now() - mulai) };
}
export function arti(kode) {
  if (kode === 401 || kode === 403) return "akses dibatasi";
  if (kode === 405) return "HEAD tidak didukung";
  if (kode === 429) return "batas permintaan";
  if (kode >= 500) return "gangguan server";
  if (kode >= 400) return "permintaan ditolak";
  if (kode >= 300) return "pengalihan";
  if (kode >= 200) return "terhubung";
  return "tidak terjangkau";
}

export async function diagnostik(api, tampilkan, aktif) {
  let urutan = 0;
  const nama = Object.keys(tujuanUji);
  const hasil = Array(nama.length).fill("");
  async function lanjut() {
    while (aktif() && urutan < nama.length) {
      const i = urutan++,
        situs = nama[i];
      try {
        const { kode, waktu } = await api("diagnostik", { nama: situs });
        if (!Number.isInteger(kode) || kode < 100 || kode > 599) throw Error();
        hasil[i] =
          situs +
          " · HTTP " +
          kode +
          " · " +
          arti(kode) +
          " · " +
          waktu +
          " ms";
      } catch {
        hasil[i] = situs + " · tidak terjangkau";
      }
      if (aktif()) tampilkan(hasil.filter(Boolean).join("\n"));
    }
  }
  await Promise.all([lanjut(), lanjut(), lanjut()]);
}
