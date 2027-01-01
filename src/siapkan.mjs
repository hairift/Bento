import { situs } from "../web/profil.mjs";
import { tujuanUji } from "../web/diagnostik.mjs";
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, copyFileSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
const cari = createRequire(import.meta.url).resolve;
const tujuan = "web/vendor/";
mkdirSync(tujuan, { recursive: true });
const { version } = JSON.parse(readFileSync("package.json", "utf8"));
writeFileSync(tujuan + "versi.mjs", "export default " + JSON.stringify(version) + ";\n");
writeFileSync(tujuan + "profil.json", JSON.stringify(situs));
writeFileSync(tujuan + "layanan.json", JSON.stringify(tujuanUji));
for (const [nama, asal] of Object.entries({
  "huruf.woff2":
    "@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2",
  "pdf.js": "pdf-lib/dist/pdf-lib.min.js",
  "baca.mjs": "pdfjs-dist/build/pdf.min.mjs",
  "pdf.worker.mjs": "pdfjs-dist/build/pdf.worker.min.mjs",
}))
  copyFileSync(cari(asal), tujuan + nama);
for (const ikon of "house arrow-down-to-line images history settings moon sun link-2 clipboard arrow-right folder-open sliders-horizontal circle-play music image file-text video files x check heart trash-2 refresh-cw pause play plus search ellipsis download chevron-right chevron-down circle-help audio-lines scissors gauge scan-search wand-sparkles file-image file-down layers eye info circle-alert chart-no-axes-column arrow-up-right menu list-filter palette lock shield-check hard-drive activity globe check-check".split(
  " ",
))
  copyFileSync(
    cari("lucide-static/icons/" + ikon + ".svg"),
    tujuan + ikon + ".svg",
  );
mkdirSync("android/src/main/res/drawable", { recursive: true });
const logo = readFileSync("web/bento.svg", "utf8");
for (const ukuran of [192, 512]) {
  let png = new Resvg(logo.replace("0 0 240 220", "-20 -30 280 280"), {
    fitTo: { mode: "width", value: ukuran },
    background: "#fff5df",
  })
    .render()
    .asPng();
  writeFileSync(tujuan + ukuran + ".png", png);
  if (ukuran === 192)
    writeFileSync("android/src/main/res/drawable/bento.png", png);
}
