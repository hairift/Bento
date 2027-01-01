#!/usr/bin/env node
import { gabung } from "./album.mjs";
import { createInterface } from "node:readline/promises";
import { spawn } from "node:child_process";
import { join } from "node:path";
import { rilis } from "../web/penyedia.mjs";
import { DatabaseSync } from "node:sqlite";
import {
  analisis,
  baca,
  tambah,
  daftar,
  aksi,
  folder,
  berkas,
} from "./mesin.mjs";
import { tautan } from "../web/inti.mjs";
const db = new DatabaseSync(join(folder, ".bento.sqlite"));
db.exec(
  "PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS cli(k TEXT PRIMARY KEY, v TEXT)",
);
function konfigurasi(teks) {
  const [, k, v] = teks.trim().match(/^\/config(?:\s+(\w+)\s+(.+))?$/) || [];
  if (!k && teks.trim() !== "/config")
    throw Error(
      "Gunakan /config batas 3, /config kualitas auto atau /config pola {title}",
    );
  if (k) {
    if (
      !{
        batas: /^(?:[1-9]|1[0-9]|20)$/,
        kualitas: /^(auto|mp3|144|240|360|480|720|1080|1440|2160)$/,
        pola: /^[^\r\n]{1,120}$/,
      }[k]?.test?.(v)
    )
      throw Error("Pengaturan tidak valid");
    db.prepare("INSERT OR REPLACE INTO cli VALUES (?,?)").run(k, v);
  }
  return {
    batas: "3",
    pola: "{title}",
    kualitas: "auto",
    ...Object.fromEntries(
      db
        .prepare("SELECT * FROM cli")
        .all()
        .map(({ k, v }) => [k, v]),
    ),
  };
}
const input = createInterface({
  input: process.stdin,
  output: process.stdout,
  history: ["/history", "/stats", "/config", "/update", "/clear", "/keluar"],
  removeHistoryDuplicates: true,
});
async function perintah(teks) {
  baca();
  let [nama, n] = teks.trim().split(/\s+/),
    item = daftar[Number(n) - 1];
  if (nama === "/history")
    return daftar.forEach((x, i) => console.log(i + 1, x.status, x.judul));
  if (nama === "/stats")
    return console.log(
      daftar.length,
      "entri,",
      daftar.filter((x) => x.status === "Selesai").length,
      "selesai",
    );
  if (nama === "/clear") return console.clear();
  if (nama === "/config") return console.log(folder, konfigurasi(teks));
  if (nama === "/update") {
    if (n === "--pasang") {
      const { perbarui } = await import("./pembaruan.mjs");
      return console.log(await perbarui());
    }
    const info = await rilis();
    return console.log(
      info
        ? (info.prarilis ? "Prarilis (pemasangan manual) " : "") + info.versi +
            " " +
            info.url +
            "\n" +
            info.catatan.replace(/[\x00-\x09\x0b-\x1f]/g, "")
        : "Belum ada rilis publik.",
    );
  }
  const { pola, batas, kualitas } = konfigurasi("/config");
  if (nama === "/delete" && item) return aksi(item.id, "hapus");
  if (nama === "/play" && item) {
    let file = berkas(item)[0];
    if (!file) throw Error("Berkas tidak ditemukan");
    return spawn(
      process.platform === "win32"
        ? "explorer.exe"
        : process.platform === "darwin"
          ? "open"
          : "xdg-open",
      [join(folder, item.id, file.nama)],
      { detached: true, stdio: "ignore" },
    ).unref();
  }
  if (nama === "/pdf") {
    const nomor = teks.trim().split(/\s+/).slice(1);
    if (!nomor.length || nomor.some((x) => !/^([1-9][0-9]*)$/.test(x)))
      throw Error("Pilih nomor album dari /history, misalnya /pdf 2 1.");
    const koleksi = nomor.map((x) => daftar[Number(x) - 1]);
    if (koleksi.some((x) => x?.status !== "Selesai"))
      throw Error("Pilih hanya unduhan yang sudah selesai.");
    return console.log(await gabung(koleksi));
  }
  if (nama === "/resume") {
    if (!item || !["Dijeda", "Gagal", "Dibatalkan"].includes(item.status))
      throw Error(
        "Pilih nomor unduhan yang dijeda, gagal atau dibatalkan dari /history.",
      );
    aksi(item.id, "lanjut");
    return pantau(
      [daftar.find((x) => x.id === item.id)],
      teks.trim().split(/\s+/).includes("-p"),
    );
  }
  let alamat = tautan(teks);
  if (!alamat.length)
    return console.log(
      "bento URL … [-a | -p | --tinggi 720] · /history /play N /resume N [-p] /pdf N … /delete N /config /update /stats /clear /keluar",
    );
  let antrean = [];
  for (let url of alamat) {
    try {
      let { judul, katalog, foto, sumber, lagu } = await analisis(
        url,
        teks.split(/\s+/).includes("-p"),
      );
      if (katalog) {
        console.log("Katalog ·", judul, ...(lagu || []));
        continue;
      }
      antrean.push(
        tambah({
          url,
          judul,
          foto,
          sumber,
          pola,
          batas,
          kualitas:
            teks.includes(" -a") || teks.startsWith("-a ")
              ? "mp3"
              : teks.match(/--tinggi (\d+)/)?.[1] || kualitas,
        }),
      );
    } catch (e) {
      console.error(e.message);
      process.exitCode = 1;
    }
  }
  await pantau(antrean, teks.split(/\s+/).includes("-p"));
}
async function pantau(antrean, pdf) {
  while (antrean.some((i) => ["Menunggu", "Mengunduh"].includes(i.status))) {
    process.stdout.write(
      "\r" +
        antrean.map((i) => i.judul + " " + (i.persen || 0) + "%").join(" | "),
    );
    await new Promise((ok) => setTimeout(ok, 500));
  }
  if (pdf && antrean.length && antrean.every((x) => x.status === "Selesai")) {
    try {
      console.log(await gabung(antrean));
    } catch (e) {
      console.error(e.message);
      process.exitCode = 1;
    }
  }
  for (let i of antrean) {
    console.log("\n", i.status, i.pesan || join(folder, i.id));
    if (i.status !== "Selesai") process.exitCode = 1;
  }
}
try {
  if (process.argv.length > 2) await perintah(process.argv.slice(2).join(" "));
  else
    while (true) {
      let s = await input.question("Bento › ");
      if (s === "/keluar") break;
      try {
        await perintah(s);
      } catch (e) {
        console.error(e.message);
      }
    }
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  db.close();
  input.close();
}
