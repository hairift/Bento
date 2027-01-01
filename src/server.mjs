import { ukur } from "../web/diagnostik.mjs";
import { cekProfil, rincianProfil } from "../web/profil.mjs";
import { gabung } from "./album.mjs";
import { createServer } from "node:http";
import {
  createReadStream,
  createWriteStream,
  statSync,
  mkdtempSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { pipeline } from "node:stream/promises";
import { join, extname } from "node:path";
import {
  folder,
  daftar,
  baca,
  aksi,
  analisis,
  tambah,
  berkas,
  olah,
} from "./mesin.mjs";
const port = Number(process.env.PORT || 4173),
  host = "127.0.0.1:" + port;
const tipe = {
  html: "text/html; charset=utf-8",
  mjs: "text/javascript",
  js: "text/javascript",
  css: "text/css",
  woff2: "font/woff2",
  svg: "image/svg+xml",
  png: "image/png",
  jpg: "image/jpeg",
  webp: "image/webp",
  mp4: "video/mp4",
  webm: "video/webm",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  pdf: "application/pdf",
  wav: "audio/wav",
  webmanifest: "application/manifest+json",
};
createServer(async (req, res) => {
  try {
    if (
      req.headers.host !== host ||
      (req.headers.origin && req.headers.origin !== "http://" + host)
    )
      throw Error("Asal permintaan ditolak");
    let { pathname: p, searchParams: q } = new URL(req.url, "http://" + host);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    res.setHeader("X-Frame-Options", "DENY");
    if (req.method === "POST") {
      if (req.headers["x-bento"] !== "1") throw Error("Permintaan ditolak");
      if (p === "/olah") {
        let dir = mkdtempSync(join(tmpdir(), "bento-"));
        try {
          let sumber = join(dir, "sumber");
          await pipeline(req, createWriteStream(sumber));
          let hasil = await olah(
            sumber,
            q.get("jenis"),
            q.get("nilai"),
            q.get("hening") === "true",
            Number(q.get("bitrate")),
            q.get("preset"),
          );
          await pipeline(createReadStream(hasil), res);
        } finally {
          rmSync(dir, { recursive: true, force: true });
        }
        return;
      }
      let isi = "";
      for await (let b of req) {
        isi += b;
        if (isi.length > 65536) throw Error("Data terlalu besar");
      }
      let data = JSON.parse(isi);
      let hasil =
        p === "/cek-nama"
          ? await cekProfil(data.nama, data.situs)
          : p === "/diagnostik"
          ? await ukur(data.nama)
          : p === "/profil"
            ? await rincianProfil(data.nama, async (url) => {
                const r = await fetch(url, {
                  signal: AbortSignal.timeout(12000),
                });
                if (!r.ok) throw Error("Profil belum tersedia.");
                return url.includes("/oembed?")
                  ? r.json()
                  : { html: await r.text() };
              })
            : p === "/album"
              ? await gabung(
                  baca().filter(
                    (x) => x.id === data.id && x.status === "Selesai",
                  ),
                ).then(() => true)
              : p === "/daftar"
                ? baca().map((i) => ({
                    ...i,
                    berkas: i.status === "Selesai" ? berkas(i) : [],
                  }))
                : p === "/analisis"
                  ? await analisis(data.url, data.foto)
                  : p === "/tambah"
                    ? tambah(data)
                    : aksi(data.id, data.perintah);
      res.setHeader("Content-Type", "application/json");
      return res.end(JSON.stringify(hasil || {}));
    }
    let lokasi = join(import.meta.dirname, "..", "web", p === "/" ? "index.html" : p);
    if (p.startsWith("/media/")) {
      let item = daftar.find((i) => i.id === p.split("/")[2]);
      let file = item && berkas(item).find((b) => b.alamat === p);
      if (!file) throw Error("Berkas tidak ada");
      lokasi = join(folder, item.id, file.nama);
    } else if (!/^\/(vendor\/)?[\w.-]+$/.test(p) && p !== "/")
      throw Error("Tidak ada");
    let besar = statSync(lokasi).size;
    let jenis = tipe[extname(lokasi).slice(1)] || "application/octet-stream";
    if (
      p.startsWith("/media/") &&
      !/^(audio|video|image\/(png|jpeg|webp)|application\/pdf)/.test(jenis)
    ) {
      jenis = "application/octet-stream";
      res.setHeader("Content-Disposition", "attachment");
    }
    let rentang = req.headers.range?.match(/^bytes=(\d+)-(\d*)/);
    let awal = +(rentang?.[1] || 0),
      akhir = Math.min(besar - 1, +(rentang?.[2] || besar - 1));
    if (awal > akhir) {
      res.writeHead(416);
      return res.end();
    }
    res.writeHead(rentang ? 206 : 200, {
      "Content-Type": jenis,
      "Accept-Ranges": "bytes",
      "Content-Length": akhir - awal + 1,
      ...(rentang
        ? { "Content-Range": "bytes " + awal + "-" + akhir + "/" + besar }
        : {}),
    });
    await pipeline(createReadStream(lokasi, { start: awal, end: akhir }), res);
  } catch (e) {
    if (!res.headersSent) res.writeHead(400);
    res.end(e.message);
  }
}).listen(port, "127.0.0.1", () => console.log("Bento • http://" + host));
