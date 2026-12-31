import { createWriteStream, renameSync } from "node:fs";
import { join } from "node:path";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";

export function langsung(url) {
  return /\.(png|jpe?g|webp|pdf)$/i.test(new URL(url).pathname);
}
export async function salin(item, lokasi, aktif) {
  const pengendali = new AbortController();
  aktif.set(item.id, { kill: () => pengendali.abort() });
  const data = await fetch(item.url, {
    signal: AbortSignal.any([pengendali.signal, AbortSignal.timeout(180000)]),
  });
  const tipe = data.headers.get("content-type")?.split(";")[0];
  const ekstensi = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
    "application/pdf": "pdf",
  }[tipe];
  if (!data.ok || !ekstensi) {
    await data.body?.cancel();
    throw Error("Tautan tidak menghasilkan gambar atau PDF.");
  }
  const nama = join(lokasi, item.nama + "." + ekstensi);
  let jumlah = 0,
    ukuran = Number(data.headers.get("content-length"));
  const sumber = Readable.fromWeb(data.body);
  sumber.on("data", (bagian) => {
    jumlah += bagian.length;
    if (ukuran) item.persen = Math.min(99, (jumlah / ukuran) * 100);
    item.pesan = jumlah + " byte";
  });
  await pipeline(sumber, createWriteStream(nama + ".part"));
  if (!jumlah) throw Error("Berkas kosong");
  renameSync(nama + ".part", nama);
}
