import { bacaThreads } from "../web/sematan.mjs";
import { agenSeluler, halamanDouyin, videoDouyin } from "../web/douyin.mjs";
import { albumTikTok, cekTikTok } from "../web/tiktok.mjs";

const albumSementara = new Map();
async function bacaTikTok(url) {
  const asal = url;
  const sebelumnya = albumSementara.get(asal);
  if (sebelumnya?.hingga > Date.now()) return sebelumnya.album;
  const signal = AbortSignal.timeout(15000);
  for (let i = 0; i <= 5 && cekTikTok(url); i++) {
    const r = await fetch(url, { signal, redirect: "manual", headers: {
      "User-Agent": "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
    }});
    if (r.status >= 300 && r.status < 400 && r.headers.has("location")) {
      await r.body?.cancel();
      url = new URL(r.headers.get("location"), url).href;
      continue;
    }
    if (!r.ok) throw Error("HTTP " + r.status);
    const blok = [];
    let ukuran = 0;
    for await (const bagian of r.body) {
      ukuran += bagian.length;
      if (ukuran > 4000000) throw Error("Halaman terlalu besar.");
      blok.push(bagian);
    }
    const album = albumTikTok({url, html: Buffer.concat(blok).toString()});
    if (album) {
      if (albumSementara.size >= 32) albumSementara.delete(albumSementara.keys().next().value);
      albumSementara.set(asal,{album, hingga: Date.now() + 60000});
    }
    return album;
  }
}
import { galeriRedNote } from "./rednote.mjs";
import {
  sematan,
  bacaSematan,
  albumPixiv,
  halamanPixiv,
} from "../web/posting.mjs";
import { berkasPublik } from "../web/media-publik.mjs";
import { fotoPublik, unduhKumpulan } from "./kumpulan.mjs";
import { DatabaseSync } from "node:sqlite";
import { langsung, salin } from "./langsung.mjs";
import { spawn } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import { mkdirSync, existsSync, readdirSync, statSync, readFileSync } from "node:fs";
import { randomUUID, createHash } from "node:crypto";
import { tautan, format, namaBerkas, ringkas } from "../web/inti.mjs";
import { denganSesi } from "./sesi.mjs";
import { bandcamp, unduhAlbum } from "./bandcamp.mjs";
import { penyedia, katalog, informasi, sumberPublik } from "../web/penyedia.mjs";
function programLokal(nama) {
  const lokasi = join(
    import.meta.dirname,
    "..",
    ".venv",
    process.platform === "win32" ? "Scripts" : "bin",
    nama + (process.platform === "win32" ? ".exe" : ""),
  );
  return existsSync(lokasi) ? lokasi : nama;
}
const galeri = process.env.BENTO_GALERI || programLokal("gallery-dl");
const pengunduh = process.env.BENTO_YTDLP || programLokal("yt-dlp");
const rednote = (url) =>
  galeriRedNote(url, process.env.BENTO_PYTHON || programLokal("python"));
const fotoBaru = new Set([
  "RedNote",
  "TikTok",
  "Twitter",
  "Instagram",
  "Pinterest",
  "Pixiv",
  "Weibo",
  "Reddit",
]);
const argFoto = [
  "--config-ignore",
  ...(process.env.BENTO_GALERI_KONFIG
    ? ["--config", process.env.BENTO_GALERI_KONFIG]
    : []),
  "--no-input",
  "--retries",
  "1",
  "--http-timeout",
  "15",
];
async function bacaSumber(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw Error("Sumber menjawab HTTP " + r.status);
  return r;
}
export const folder = join(
  process.env.BENTO_DIR || join(homedir(), "Downloads"),
  "Bento",
);
mkdirSync(folder, { recursive: true });
const db = new DatabaseSync(join(folder, ".bento.sqlite"));
db.exec(
  "PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS media(id TEXT PRIMARY KEY, data TEXT, pemilik INTEGER); CREATE TABLE IF NOT EXISTS urutan(situs TEXT PRIMARY KEY, nomor INTEGER)",
);
const aktif = new Map();
export const daftar = [];
const milik = new Set();
export function baca() {
  const lama = new Map(daftar.map((i) => [i.id, i]));
  daftar.length = 0;
  for (let baris of db
    .prepare("SELECT * FROM media ORDER BY rowid DESC")
    .all()) {
    let item = JSON.parse(baris.data);
    if (milik.has(item.id) && lama.has(item.id)) item = lama.get(item.id);
    else if (["Menunggu", "Mengunduh"].includes(item.status)) {
      try {
        process.kill(baris.pemilik, 0);
      } catch {
        item.status = "Dijeda";
      }
    }
    daftar.push(item);
  }
  return daftar;
}
baca();
function simpan() {
  const tulis = db.prepare(
    "INSERT INTO media VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data,pemilik=excluded.pemilik",
  );
  for (let i of daftar)
    if (milik.has(i.id)) {
      tulis.run(i.id, JSON.stringify(i), process.pid);
      if (!["Mengunduh", "Menunggu"].includes(i.status)) milik.delete(i.id);
    }
}
function cek(url) {
  if (tautan(url)[0] !== url)
    throw Error("Masukkan tautan HTTP atau HTTPS yang valid.");
}
async function bacaPixiv(url) {
  const alamat = halamanPixiv(url);
  const [info, halaman] = await Promise.all(
    [alamat, alamat + "/pages"].map(async (u) => (await bacaSumber(u)).json()),
  );
  return albumPixiv(url, info, halaman);
}
export async function analisis(url, foto = false) {
  cek(url);
  const situs = penyedia(url);
  if (situs === "TikTok" && !url.includes("/video/")) {
    const album = await bacaTikTok(url).catch(() => null);
    if (album) return album;
  }
  if (!foto && situs === "Douyin" && halamanDouyin(url)) {
    try {
      const halaman = await fetch(halamanDouyin(url), { redirect: "error",
        headers: {"User-Agent": agenSeluler}, signal: AbortSignal.timeout(20000) });
      if (halaman.ok) {
        const video = videoDouyin(url, await halaman.text());
        if (video) return video;
      }
    } catch {}
  }
  const halamanRedNote =
    situs === "RedNote" &&
    (foto || /^(www\.)?rednote\.com$/.test(new URL(url).hostname));
  if (halamanRedNote) {
    try {
      return await rednote(url);
    } catch (e) {
      if (foto) throw e;
    }
  }
  if (situs === "Pixiv") {
    try {
      return await bacaPixiv(url);
    } catch {}
  }
  if (sematan(url)) {
    try {
      const media = bacaSematan(
        url,
        await (await bacaSumber(sematan(url))).text(),
      );
      if (!foto || media.langsung) return media;
    } catch {}
  }
  try {
    return await ekstrak(url, foto);
  } catch (galat) {
    if (situs === "RedNote" && !halamanRedNote) {
      try {
        return await rednote(url);
      } catch {}
    }
    if (!["Pixiv", "Reddit", "RedNote", "Douyin", "Weibo"].includes(situs))
      throw galat;
    try {
      const r = await bacaSumber(url);
      if (penyedia(r.url) !== situs) throw galat;
      const info = sumberPublik(await r.text(), url);
      if (foto && !/\.(png|webp|jpe?g|gif)(\?|$)/i.test(info.sumber))
        throw galat;
      return info;
    } catch {
      throw galat;
    }
  }
}
async function ekstrak(url, foto) {
  cek(url);
  const situs = penyedia(url),
    info = katalog(url);
  if (
    situs === "Bandcamp" &&
    /^\/(album|track)\//.test(new URL(url).pathname)
  ) {
    const { judul, jumlah, total, opsi } = await bandcamp(
      url,
      AbortSignal.timeout(20000),
    );
    return { judul, jumlah, total, opsi, langsung: true };
  }
  if (info) return informasi(url, await (await bacaSumber(info)).json());
  if (["Threads", "TeraBox"].includes(situs)) {
    const r = await bacaSumber(url);
    if (/^(video|image|audio)\//.test(r.headers.get("content-type") || "")) {
      await r.body.cancel();
      if (!berkasPublik(situs, r.url))
        throw Error("Alamat berkas belum didukung.");
      return {
        judul: situs,
        opsi: {},
        jumlah: 1,
        sumber: r.url,
        langsung: true,
      };
    }
    if (situs === "Threads") {
      const foto = await bacaThreads(r.url, async u => (await bacaSumber(u)).text());
      if (foto) {
        await r.body.cancel();
        return foto;
      }
    }
    return sumberPublik(await r.text(), url);
  }
  if (situs === "Pixiv" || (foto && fotoBaru.has(situs)))
    return analisisFoto(url);
  try {
    return await video(url);
  } catch (e) {
    if (fotoBaru.has(situs))
      try {
        return await analisisFoto(url);
      } catch (g) {
        throw Error(e.message + " / " + g.message);
      }
    throw e;
  }
}
async function alamatFoto(url) {
  let data = await denganSesi(url, (sesi) =>
    jalankan(galeri, [
      ...sesi,
      ...argFoto,
      "--range",
      "1-100",
      "-g",
      "--",
      url,
    ]),
  );
  let daftar = data.split(/\r?\n/).filter((x) => /^https?:/.test(x));
  if (!daftar.length) throw Error("Tidak ada foto publik.");
  return daftar;
}
async function analisisFoto(url) {
  const daftar = await alamatFoto(url);
  return {
    judul:
      penyedia(url) +
      " " +
      new URL(url).pathname.split("/").filter(Boolean).at(-1),
    opsi: {},
    jumlah: daftar.length,
    langsung: true,
    foto: true,
  };
}
async function video(url) {
  if (langsung(url))
    return {
      judul: new URL(url).pathname
        .split("/")
        .pop()
        .replace(/\.[^.]+$/, ""),
      opsi: {},
      jumlah: 1,
      langsung: true,
    };
  const hasil = await denganSesi(url, (sesi) =>
    jalankan(pengunduh, [
      ...sesi,
      "--ignore-config",
      "--socket-timeout",
      "15",
      "--retries",
      "1",
      "-J",
      "--flat-playlist",
      "--",
      url,
    ]),
  );
  return ringkas(JSON.parse(hasil));
}
function jalankan(program, arg, item) {
  return new Promise((selesai, gagal) => {
    if (item && item.status !== "Mengunduh") return selesai("");
    const proses = spawn(program, arg, {
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
    });
    if (item) aktif.set(item.id, proses);
    let keluaran = "",
      galat = "";
    proses.stdout.on("data", (blok) => {
      keluaran += blok;
      if (item) {
        let baris = keluaran
          .trim()
          .split(/[\r\n]/)
          .at(-1);
        item.pesan = baris.slice(-110);
        item.gerak = Date.now();
        item.persen = Number(baris.match(/([\d.]+)%/)?.[1] || item.persen || 0);
        keluaran = keluaran.slice(-2048);
      }
    });
    proses.stderr.on("data", (b) => (galat = (galat + b).slice(-800)));
    proses.on("error", gagal);
    proses.on("close", (kode) =>
      kode === 0
        ? selesai(keluaran)
        : gagal(
            Error(galat.trim().split("\n").at(-1) || "Gagal memproses berkas"),
          ),
    );
  });
}
export function tambah({
  url,
  judul,
  kualitas = "auto",
  pola = "{title}",
  batas = 3,
  foto = false,
  sumber,
}) {
  cek(url);
  let nomor = db
    .prepare(
      "INSERT INTO urutan VALUES(?,1) ON CONFLICT(situs) DO UPDATE SET nomor=nomor+1 RETURNING nomor",
    )
    .get(new URL(url).hostname).nomor;
  let item = {
    id: randomUUID(),
    url,
    nomor,
    foto: !!foto && fotoBaru.has(penyedia(url)),
    sumber:
      typeof sumber === "string" &&
      /^https:\/\//.test(sumber) &&
      berkasPublik(penyedia(url), sumber)
        ? sumber
        : undefined,
    judul: judul || new URL(url).hostname,
    kualitas,
    batas: Math.max(1, Math.min(20, Math.trunc(+batas || 3))),
    status: "Menunggu",
    waktu: Date.now(),
  };
  item.nama = namaBerkas(pola, item.judul, url, kualitas, nomor);
  milik.add(item.id);
  daftar.unshift(item);
  antre();
  return item;
}
function catatBagian(item) {
  if (milik.has(item.id) && item.status === "Mengunduh")
    db.prepare("UPDATE media SET data=? WHERE id=? AND pemilik=?").run(
      JSON.stringify(item),
      item.id,
      process.pid,
    );
}
function antre() {
  for (let item of [...daftar].reverse())
    if (
      milik.has(item.id) &&
      item.status === "Menunggu" &&
      aktif.size < item.batas &&
      !aktif.has(item.id)
    )
      unduh(item);
  simpan();
}
async function unduh(item) {
  item.status = "Mengunduh";
  item.gerak = Date.now();
  // Pesan slot sebelum menyalin konfigurasi sesi yang berjalan asinkron.
  aktif.set(item.id, { kill() {} });
  item.pesan = "";
  let lokasi = join(folder, item.id);
  try {
    mkdirSync(lokasi, { recursive: true });
    if (
      penyedia(item.url) === "Bandcamp" &&
      /^\/(album|track)\//.test(new URL(item.url).pathname)
    )
      await unduhAlbum(item, lokasi, aktif, catatBagian);
    else if (item.foto && (penyedia(item.url) === "RedNote" || albumSementara.has(item.url))) {
      const album = await (penyedia(item.url) === "TikTok" ? bacaTikTok : rednote)(item.url);
      if (!album) throw Error("Album tidak tersedia.");
      const { halaman } = album;
      if (item.status !== "Mengunduh") return;
      await unduhKumpulan(
        item,
        halaman.map((url) => ({ url })),
        lokasi,
        aktif,
        "foto",
        catatBagian,
      );
    } else if (item.foto) {
      const pixiv = penyedia(item.url) === "Pixiv";
      const sumber = pixiv
        ? await bacaPixiv(item.url)
            .then((x) => x.halaman)
            .catch(() => [])
        : await alamatFoto(item.url);
      if (item.status !== "Mengunduh") return;
      if (
        (pixiv && sumber.length) ||
        (sumber.length < 100 && fotoPublik(sumber))
      ) {
        await unduhKumpulan(
          item,
          sumber.map((url) => ({
            url,
            asal: pixiv
              ? halamanPixiv(item.url).replace("/ajax/illust/", "/artworks/")
              : undefined,
          })),
          lokasi,
          aktif,
          "foto",
          catatBagian,
        );
      } else
        await denganSesi(item.url, (sesi) =>
          jalankan(
            galeri,
            [
              ...sesi,
              ...argFoto,
              "--windows-filenames",
              ...(penyedia(item.url) === "Pixiv" ? ["--ugoira", "mp4"] : []),
              "-D",
              lokasi,
              "-f",
              item.nama.replace(/[{}]/g, "_") +
                "-{filename:[0:70]}-{num|id|page|index|filename!s:[0:18]}.{extension}",
              "--",
              item.url,
            ],
            item,
          ),
        );
    } else if (
      langsung(item.url) ||
      (item.sumber && !new URL(item.sumber).pathname.endsWith(".m3u8")) ||
      (item.kualitas === "auto" &&
        /\.(mp4|webm|mp3|m4a|mov|wav|flac|ogg)$/i.test(
          new URL(item.url).pathname,
        ))
    )
      await salin(item, lokasi, aktif);
    else
      await denganSesi(item.url, (sesi) =>
        jalankan(
          pengunduh,
          [
            ...sesi,
            "--ignore-config",
            "--continue",
            "--newline",
            "--restrict-filenames",
            "--windows-filenames",
            "--socket-timeout",
            "20",
            "-N",
            "3",
            "--progress-template",
            "%(progress._percent_str)s • %(progress._total_bytes_estimate_str)s • %(progress._speed_str)s",
            "-P",
            lokasi,
            "-o",
            item.nama + "-%(autonumber)03d.%(ext)s",
            ...format(item.kualitas),
            "--",
            item.sumber || item.url,
          ],
          item,
        ),
      );
    if (item.status === "Mengunduh") {
      const daftarHasil = berkas(item);
      if (!daftarHasil.length) throw Error("Berkas tidak ditemukan");
      if (penyedia(item.url) === "Weibo") {
        for (const hasil of daftarHasil) {
          // Weibo juga mengembalikan HTTP 200 untuk ikon media yang hilang.
          if (hasil.ukuran !== 8308) continue;
          const isi = readFileSync(join(folder, item.id, hasil.nama));
          if (createHash("sha256").update(isi).digest("hex") ===
              "5ce9d005c566802d878bf1dffca4d1216b55177ae9f3d2d69b30326444bfb428")
            throw Error("Weibo hanya mengirim ikon media tidak tersedia.");
        }
      }
      Object.assign(item, { status: "Selesai", persen: 100, pesan: "" });
    }
  } catch (e) {
    if (item.status === "Mengunduh")
      Object.assign(item, { status: "Gagal", pesan: e.message });
  } finally {
    aktif.delete(item.id);
    antre();
  }
}
export function berkas(item) {
  let lokasi = join(folder, item.id);
  return existsSync(lokasi)
    ? readdirSync(lokasi)
        .filter(
          (n) =>
            !n.endsWith(".part") &&
            !n.endsWith(".ytdl") &&
            !/\.(temp|f[0-9]+)\.[^.]+$/i.test(n) &&
            statSync(join(lokasi, n)).isFile(),
        )
        .map((n) => ({
          nama: n,
          alamat: "/media/" + item.id + "/" + encodeURIComponent(n),
          ukuran: statSync(join(lokasi, n)).size,
        }))
    : [];
}
export function aksi(id, perintah) {
  baca();
  let item = daftar.find((x) => x.id === id);
  if (!item) throw Error("Riwayat tidak ditemukan");
  if (!milik.has(id) && ["Menunggu", "Mengunduh"].includes(item.status))
    throw Error("Kelola unduhan aktif di proses asal.");
  if (perintah === "hapus" && !aktif.has(id)) {
    db.prepare("DELETE FROM media WHERE id=?").run(id);
    milik.delete(id);
    daftar.splice(daftar.indexOf(item), 1);
    return;
  }
  milik.add(id);
  if (perintah === "favorit") item.favorit = !item.favorit;
  if (
    ["jeda", "batal"].includes(perintah) &&
    ["Menunggu", "Mengunduh", "Dijeda"].includes(item.status)
  ) {
    item.status = perintah === "jeda" ? "Dijeda" : "Dibatalkan";
    aktif.get(id)?.kill();
  }
  if (
    perintah === "lanjut" &&
    ["Gagal", "Dijeda", "Dibatalkan"].includes(item.status)
  )
    item.status = "Menunggu";
  antre();
}
export async function olah(
  lokasi,
  jenis,
  nilai,
  hening,
  bitrate = 0,
  preset = "medium",
) {
  let tipe = { mp3: "mp3", wav: "wav", video: "mp4", fps: "mp4" }[jenis];
  if (!tipe) throw Error("Jenis tidak dikenal");
  let tujuan = lokasi + "." + tipe;
  let opsi =
    jenis === "video"
      ? [
          "-vf",
          "scale=-2:" + Number(nilai),
          "-preset",
          ["veryfast", "slow"].includes(preset) ? preset : "medium",
          ...(Number.isInteger(bitrate) && bitrate >= 128 && bitrate <= 50000
            ? ["-b:v", bitrate + "k"]
            : ["-crf", "29"]),
          ...(hening ? ["-an"] : []),
        ]
      : jenis === "fps"
        ? ["-vf", "fps=" + Number(nilai)]
        : ["-vn"];
  await jalankan("ffmpeg", [
    "-nostdin",
    "-v",
    "error",
    "-protocol_whitelist",
    "file,pipe",
    "-i",
    lokasi,
    ...opsi,
    tujuan,
  ]);
  return tujuan;
}
export function tutup() {
  db.close();
}
