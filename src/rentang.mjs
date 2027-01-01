import { agenSeluler } from "../web/douyin.mjs";
import { open, stat, rename, rm } from "node:fs/promises";
import { createReadStream, createWriteStream } from "node:fs";
import { join, basename } from "node:path";
import { pipeline } from "node:stream/promises";
import { createHash } from "node:crypto";
import { ukuran } from "../web/inti.mjs";

const ekstensi = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "application/pdf": "pdf",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
  "audio/mpeg": "mp3",
  "audio/mp4": "m4a",
  "audio/ogg": "ogg",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/flac": "flac",
};
export function bagian(total) {
  const n = total > 10 * 1024 * 1024 ? 3 : 1;
  return Array.from({ length: n }, (_, i) => [
    Math.floor((i * total) / n),
    Math.floor(((i + 1) * total) / n) - 1,
  ]);
}
function jenis(r) {
  const tipe = r.headers.get("content-type")?.split(";")[0].toLowerCase();
  if (!Object.hasOwn(ekstensi, tipe))
    throw Error("Respons bukan berkas media yang didukung.");
  return ekstensi[tipe];
}
export async function transfer(item, folder, aktif) {
  const kendali = new AbortController();
  aktif.set(item.id, { kill: () => kendali.abort() });
  const url = item.sumber || item.url;
  const mulai = Date.now();
  let diterima = 0,
    awal = 0;
  const ambil = (method, headers = {}) =>
    fetch(url, {
      method,
      headers: {
        "Accept-Encoding": "identity",
        ...(new URL(url).hostname === "aweme.snssdk.com" ?
          {Referer:"https://www.iesdouyin.com/","User-Agent":agenSeluler} : {}),
        ...(item.asal ? { Referer: item.asal } : {}),
        ...headers,
      },
      signal: AbortSignal.any([kendali.signal, AbortSignal.timeout(300000)]),
    });
  function catat(n, total) {
    diterima += n;
    item.gerak = Date.now();
    if (total) item.persen = Math.min(99, (100 * diterima) / total);
    const laju = ((diterima - awal) * 1000) / Math.max(1, Date.now() - mulai);
    item.pesan = [
      ukuran(diterima),
      total && ukuran(total),
      laju && ukuran(Math.max(1, laju)) + "/dtk",
    ]
      .filter(Boolean)
      .join(" · ");
  }
  async function utuh() {
    const r = await ambil("GET");
    if (r.status !== 200) {
      await r.body?.cancel();
      throw Error("HTTP " + r.status);
    }
    const tujuan = join(folder, item.nama + "." + jenis(r));
    const total = Number(r.headers.get("content-length"));
    diterima = awal = 0;
    await pipeline(
      r.body,
      async function* (sumber) {
        for await (const blok of sumber) {
          catat(blok.length, total);
          yield blok;
        }
      },
      createWriteStream(tujuan + ".part"),
      { signal: kendali.signal },
    );
    if (!diterima || (total && diterima !== total))
      throw Error("Berkas tidak lengkap.");
    await rename(tujuan + ".part", tujuan);
    return basename(tujuan);
  }
  try {
    const cek = await ambil("HEAD").catch(() => null);
    const panjang = Number(cek?.headers.get("content-length"));
    const etag = cek?.headers.get("etag"),
      penanda =
        etag && !etag.startsWith("W/")
          ? etag
          : cek?.headers.get("last-modified");
    if (
      !cek?.ok ||
      !Number.isSafeInteger(panjang) ||
      panjang <= 0 ||
      !penanda ||
      cek.headers.get("accept-ranges") !== "bytes" ||
      !cek.headers.get("content-type")
    )
      return await utuh();
    const tujuan = join(folder, item.nama + "." + jenis(cek));
    const versi = createHash("sha256")
      .update(url + "|" + penanda + "|" + panjang)
      .digest("hex")
      .slice(0, 18);
    const potongan = bagian(panjang).map(([dari, sampai], i) => ({
      dari,
      sampai,
      lokasi: join(folder, versi + "-" + i + ".part"),
    }));
    for (const p of potongan) {
      p.ada = await stat(p.lokasi)
        .then((x) => x.size)
        .catch(() => 0);
      if (p.ada > p.sampai - p.dari + 1) {
        await rm(p.lokasi);
        p.ada = 0;
      }
      awal += p.ada;
    }
    diterima = awal;
    async function isi(p) {
      const target = p.sampai - p.dari + 1;
      for (let uji = 0; uji < 3 && p.ada < target; uji++) {
        kendali.signal.throwIfAborted();
        const posisi = p.dari + p.ada;
        try {
          const r = await ambil("GET", {
            Range: "bytes=" + posisi + "-" + p.sampai,
            "If-Range": penanda,
          });
          if (
            r.status !== 206 ||
            r.headers.get("content-range") !==
              "bytes " + posisi + "-" + p.sampai + "/" + panjang ||
            (etag && r.headers.get("etag") !== etag)
          ) {
            await r.body?.cancel();
            return false;
          }
          const file = await open(p.lokasi, "a");
          try {
            for await (const blok of r.body) {
              if (p.ada + blok.length > target)
                throw Error("Server mengirim rentang berlebih.");
              await file.writeFile(blok);
              p.ada += blok.length;
              catat(blok.length, panjang);
            }
          } finally {
            await file.close();
          }
        } catch (e) {
          if (uji === 2 || kendali.signal.aborted) throw e;
        }
      }
      if (p.ada !== target) throw Error("Rentang belum lengkap.");
      return true;
    }
    const hasil = await Promise.allSettled(potongan.map(isi));
    const gagal = hasil.find((x) => x.status === "rejected");
    if (gagal) throw gagal.reason;
    if (hasil.some((x) => !x.value)) return await utuh();
    async function* gabung() {
      for (const p of potongan) yield* createReadStream(p.lokasi);
    }
    await pipeline(gabung(), createWriteStream(tujuan + ".part"), {
      signal: kendali.signal,
    });
    if ((await stat(tujuan + ".part")).size !== panjang)
      throw Error("Ukuran berkas tidak cocok.");
    await rename(tujuan + ".part", tujuan);
    await Promise.all(potongan.map((x) => rm(x.lokasi, { force: true })));
    return basename(tujuan);
  } finally {
    kendali.abort();
  }
}
