import { analisis, tutup } from "../src/mesin.mjs";
import { writeFileSync } from "node:fs";
import { contoh } from "./contoh.mjs";
const antre = Object.entries(contoh).filter(
  ([k]) => process.argv.length === 2 || process.argv.slice(2).includes(k),
);
const laporan = {};
async function periksa() {
  while (antre.length) {
    const [nama, contohUrl] = antre.shift();
    const url = process.env["BENTO_UJI_" + nama.toUpperCase()] || contohUrl;
    try {
      if (!url) throw Error("Belum ada URL uji");
      const hasil = await analisis(url);
      laporan[nama] = {
        status: hasil.katalog ? "katalog" : "analisis",
        jumlah: hasil.jumlah,
        tinggi: Object.keys(hasil.opsi),
      };
    } catch (e) {
      laporan[nama] = {
        status: "belum berhasil",
        alasan: e.message.replace(/https?:\/\/\S+/g, "[URL]").slice(0, 180),
      };
    }
    console.log(nama, laporan[nama].status);
    writeFileSync(
      process.env.BENTO_LAPORAN || "hasil-layanan.json",
      JSON.stringify(laporan, null, 2),
    );
  }
}
await Promise.all([periksa(), periksa()]);
tutup();
