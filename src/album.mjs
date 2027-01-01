import { randomUUID } from "node:crypto";
import { PDFDocument } from "pdf-lib";
import { readFile, writeFile, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { berkas, folder } from "./mesin.mjs";

export async function gabung(antrean) {
  const pdf = await PDFDocument.create();
  for (let item of antrean) {
    const fotoAlbum = berkas(item)
      .filter((x) => /\.(jpe?g|png|webp)$/i.test(x.nama))
      .sort((a, b) => a.nama.localeCompare(b.nama, "id", { numeric: true }));
    if (!fotoAlbum.length)
      throw Error("Tidak ada foto yang dapat digabung pada " + item.judul);
    for (let gambar of fotoAlbum) {
      let lokasi = join(folder, item.id, gambar.nama);
      let foto;
      if (/\.webp$/i.test(lokasi)) {
        let { stdout } = await promisify(execFile)(
          "ffmpeg",
          [
            "-nostdin",
            "-v",
            "error",
            "-i",
            lokasi,
            "-frames:v",
            "1",
            "-f",
            "image2pipe",
            "-vcodec",
            "png",
            "-",
          ],
          { encoding: "buffer", maxBuffer: 64000000, windowsHide: true },
        );
        foto = await pdf.embedPng(stdout);
      } else if (/\.png$/i.test(lokasi))
        foto = await pdf.embedPng(await readFile(lokasi));
      else foto = await pdf.embedJpg(await readFile(lokasi));
      const { width, height } = foto;
      pdf
        .addPage([width, height])
        .drawImage(foto, { x: 0, y: 0, width, height });
    }
  }
  if (!pdf.getPageCount())
    throw Error("Tidak ada foto JPG, PNG, atau WebP yang dapat digabung.");
  const lokasi = join(
    folder,
    antrean[0].id,
    "Album-" + Date.now() + "-" + randomUUID().slice(0, 8) + ".pdf",
  );
  const sementara = lokasi + ".part";
  try {
    await writeFile(sementara, await pdf.save(), { flag: "wx" });
    await rename(sementara, lokasi);
    return lokasi;
  } catch (galat) {
    if (galat.code !== "EEXIST") await rm(sementara, { force: true });
    throw galat;
  }
}
