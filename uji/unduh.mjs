// Uji jaringan terpisah dari npm test. Laporan tidak menyimpan alamat media.
import { contoh } from "./contoh.mjs";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { setTimeout as tunggu } from "node:timers/promises";
if (!process.env.BENTO_DIR)
  throw Error("Atur BENTO_DIR ke direktori uji terpisah");
mkdirSync(process.env.BENTO_DIR, { recursive: true });
const { analisis, tambah, aksi, folder, berkas, tutup } =
  await import("../src/mesin.mjs");
const laporan = {};
const antre = Object.keys(contoh).filter(
  (k) => process.argv.length === 2 || process.argv.slice(2).includes(k),
);
async function periksa() {
  while (antre.length) {
    const nama = antre.shift();
    const url = process.env["BENTO_UJI_" + nama.toUpperCase()] || contoh[nama];
    let tahap = "analisis";
    try {
      if (!url) throw Error("Belum ada contoh");
      const info = await analisis(url);
      if (info.katalog) throw Error("Katalog saja");
      const albumContoh = nama === "Bandcamp" && url === contoh.Bandcamp;
      if (albumContoh && info.jumlah !== 2) throw Error("Album seharusnya dua lagu.");
      if (
        info.jumlah > 1 && !albumContoh &&
        !(
          ["Pixiv", "RedNote", "TikTok"].includes(nama) &&
          info.halaman?.length === info.jumlah &&
          info.jumlah <= 20
        )
      )
        throw Error("Gunakan contoh tunggal atau album foto kecil.");
      tahap = "transfer";
      const item = tambah({
        url,
        judul: nama,
        sumber: info.sumber,
        foto: info.foto,
        kualitas: Object.keys(info.opsi)[0] || "auto",
      });
      const batas = Date.now() + 300000;
      while (["Menunggu", "Mengunduh"].includes(item.status)) {
        if (Date.now() > batas) {
          aksi(item.id, "batal");
          throw Error("Melewati lima menit");
        }
        await tunggu(400);
      }
      if (item.status !== "Selesai") throw Error(item.pesan || item.status);
      tahap = "pemeriksaan";
      const hasil = berkas(item);
      if (!hasil.length) throw Error("Berkas tidak ada");
      if (hasil.length !== info.jumlah)
        throw Error("Jumlah berkas berbeda dari sumber");
      const daftar = hasil.map((f) => {
        const lokasi = join(folder, item.id, f.nama);
        const data = JSON.parse(
          execFileSync(
            "ffprobe",
            [
              "-v",
              "error",
              "-protocol_whitelist",
              "file,pipe",
              "-show_entries",
              "stream=codec_name,codec_type,width,height:format=duration",
              "-of",
              "json",
              lokasi,
            ],
            {
              encoding: "utf8",
              timeout: 20000,
              stdio: ["ignore", "pipe", "ignore"],
            },
          ),
        );
        if (
          !f.ukuran ||
          !data.streams.some((x) => ["video", "audio"].includes(x.codec_type))
        )
          throw Error("Tidak ada aliran media");
        return {
          ukuran: f.ukuran,
          kodek: data.streams.map((x) => x.codec_name),
          durasi: data.format.duration,
          lebar: data.streams[0].width,
          tinggi: data.streams[0].height,
        };
      });
      if (albumContoh) {
        const durasi = daftar.map((lagu) => Number(lagu.durasi)).sort((a, b) => a - b);
        if (daftar.some((lagu) => !lagu.kodek.includes("mp3")) ||
            durasi.some((n, i) => !Number.isFinite(n) || Math.abs(n - [280, 282][i]) > 1))
          throw Error("Format atau durasi berbeda dari daftar lagu Bandcamp.");
      }
      const gambar = hasil.some((f) => /\.(png|webp|gif|jpe?g)$/i.test(f.nama));
      const fotoWeibo =
        nama === "Weibo" &&
        url === contoh.Weibo &&
        hasil.length === 1 &&
        hasil[0].ukuran === 174376 &&
        createHash("sha256")
          .update(readFileSync(join(folder, item.id, hasil[0].nama)))
          .digest("hex") ===
          "93dfdee108f317e350f509c5aae872eca37e2c965ba962c863b2e09ec832883c";
      const asli =
        gambar &&
        (fotoWeibo || (["Pixiv", "RedNote", "TikTok"].includes(nama) &&
          info.halaman?.length === hasil.length) ||
          (nama === "Reddit" &&
            info.sumber?.startsWith("https://i.redd.it/"))) &&
        daftar.every((x) => x.lebar > 0 && x.tinggi > 0);
      laporan[nama] = {
        status: asli
          ? "gambar sumber"
          : gambar
            ? "gambar perlu diperiksa"
            : "terbaca",
        daftar,
      };
      if (gambar && !asli) process.exitCode = 1;
    } catch (e) {
      laporan[nama] = {
        status: tahap,
        alasan: e.message.replace(/https?:\/\/\S+/g, "[tautan]").slice(0, 170),
      };
      process.exitCode = 1;
    }
    console.log(nama, laporan[nama].status);
    writeFileSync(
      join(process.env.BENTO_DIR, "laporan.json"),
      JSON.stringify(laporan, null, 2),
    );
  }
}
await Promise.all([periksa(), periksa()]);
tutup();
