import { salin } from "./langsung.mjs";
import { namaBerkas } from "../web/inti.mjs";
import { stat } from "node:fs/promises";
import { join } from "node:path";
import { createHash } from "node:crypto";

const domainFoto =
  /(^|\.)(cdninstagram\.com|fbcdn\.net|twimg\.com|pinimg\.com|sinaimg\.cn|redd\.it|redditmedia\.com|tiktokcdn\.com|tiktokcdn-us\.com)$/;
export function fotoPublik(daftar) {
  return (
    daftar.length > 1 &&
    daftar.every((alamat) => {
      try {
        const u = new URL(alamat);
        return (
          u.protocol === "https:" &&
          !u.username &&
          !u.password &&
          !u.port &&
          domainFoto.test(u.hostname) &&
          /\.(jpe?g|png|webp)$/i.test(u.pathname)
        );
      } catch {
        return false;
      }
    })
  );
}

// Setiap kumpulan memakai satu slot milik antrean. Slot tambahan dibagi antarkumpulan.
export async function unduhKumpulan(
  item,
  entri,
  lokasi,
  aktif,
  jenis,
  catat = () => {},
) {
  if (!entri.length) throw Error("Kumpulan kosong.");
  const proses = new Map(),
    persentase = entri.map(() => 0);
  const batas = Math.min(20, Math.max(1, item.batas || 1));
  let nomor = 0,
    selesai = 0,
    galat;
  const berhenti = () => {
    for (const tugas of proses.values()) tugas.kill();
  };
  aktif.set(item.id, { kill: berhenti });
  item.hasilBagian ??= {};
  async function pekerja() {
    while (!galat && item.status === "Mengunduh" && nomor < entri.length) {
      const indeks = nomor++;
      const data = entri[indeks],
        u = new URL(data.url);
      const nama =
        entri.length === 1
          ? item.nama
          : namaBerkas(
              "{num}-{title}",
              data.judul || item.nama,
              item.url,
              jenis,
              indeks + 1,
            );
      const kunci = createHash("sha256")
        .update(u.href + "|" + nama)
        .digest("hex");
      const lama = item.hasilBagian[kunci];
      if (
        lama &&
        lama.ukuran > 0 &&
        (await stat(join(lokasi, lama.nama)).catch(() => null))?.size ===
          lama.ukuran
      ) {
        persentase[indeks] = 100;
        selesai++;
        continue;
      }
      if (galat || item.status !== "Mengunduh") return;
      const bagian = {
        id: indeks,
        nama,
        sumber: data.url,
        asal: data.asal,
        set gerak(w) {
          item.gerak = w;
        },
        set pesan(teks) {
          item.pesan = selesai + 1 + "/" + entri.length + " · " + teks;
        },
        set persen(n) {
          persentase[indeks] = n;
          item.persen = persentase.reduce((a, b) => a + b, 0) / entri.length;
        },
      };
      try {
        const file = await salin(bagian, lokasi, proses);
        if (file) {
          const info = await stat(join(lokasi, file));
          item.hasilBagian[kunci] = { nama: file, ukuran: info.size };
          catat(item);
        }
        bagian.persen = 100;
        selesai++;
      } catch (e) {
        if (!galat) {
          galat = e;
          berhenti();
        }
      } finally {
        proses.delete(indeks);
      }
    }
  }
  const slot = [];
  try {
    while (aktif.size < batas && slot.length + 1 < entri.length) {
      const kunci = Symbol("pekerja");
      slot.push(kunci);
      aktif.set(kunci, { kill: berhenti });
    }
    await Promise.all(Array.from({ length: slot.length + 1 }, pekerja));
    if (galat) throw galat;
    if (item.status === "Mengunduh") item.persen = 100;
  } finally {
    for (const kunci of slot) aktif.delete(kunci);
  }
}
