#!/usr/bin/env node
import { gabung } from "./album.mjs";
import { createInterface } from "node:readline/promises";
import { spawn } from "node:child_process";
import { join } from "node:path";
import { analisis, tambah, daftar, aksi, folder, berkas } from "./mesin.mjs";
import { tautan } from "./web/inti.mjs";
const input = createInterface({ input: process.stdin, output: process.stdout });
async function perintah(teks) {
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
  if (nama === "/config") return console.log(folder);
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
  let alamat = tautan(teks);
  if (!alamat.length)
    return console.log(
      "bento URL … [-a | -p | --tinggi 720] · /history /play N /delete N /config /stats /clear /keluar",
    );
  let antrean = [];
  for (let url of alamat) {
    try {
      let { judul } = await analisis(url);
      antrean.push(
        tambah({
          url,
          judul,
          kualitas:
            teks.includes(" -a") || teks.startsWith("-a ")
              ? "mp3"
              : teks.match(/--tinggi (\d+)/)?.[1] || "auto",
        }),
      );
    } catch (e) {
      console.error(e.message);
      process.exitCode = 1;
    }
  }
  while (antrean.some((i) => ["Menunggu", "Mengunduh"].includes(i.status))) {
    process.stdout.write(
      "\r" +
        antrean.map((i) => i.judul + " " + (i.persen || 0) + "%").join(" | "),
    );
    await new Promise((ok) => setTimeout(ok, 500));
  }
  if (teks.split(/\s+/).includes("-p") && antrean.length) {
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
} finally {
  input.close();
}
