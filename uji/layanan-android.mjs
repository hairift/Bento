// Jalankan hanya di emulator uji. APK pengujian terpisah dari APK rilis.
import { execFileSync } from "node:child_process";
import { contoh } from "./contoh.mjs";

const serial = process.env.ANDROID_SERIAL;
if (!/^emulator-\d+$/.test(serial)) throw Error("Pilih emulator pengujian.");
const adb = (...args) => execFileSync("adb", ["-s", serial, ...args], {
  timeout: 680000, encoding: "utf8", windowsHide: true
});
if (!/^BentoVerifikasi(31|36)\r*\n/.test(adb("emu","avd","name")))
  throw Error("Gunakan emulator Bento terpisah.");
const pilihan = process.argv.slice(2);
for (const [nama, awal] of Object.entries(contoh)) {
  if (pilihan.length && !pilihan.includes(nama)) continue;
  const url = process.env["BENTO_UJI_" + nama.toUpperCase()] || awal;
  if (!url || !/^https:\/\/[a-z0-9./?%_:=+-]+$/i.test(url)) {
    console.log(nama, "Tautan uji belum tersedia.");
    continue;
  }
  try {
    adb("shell","input","keyevent","HOME");
    const teks = adb("shell", "am", "instrument", "-w", "-e", "url", url,
      "id.hairift.bento.test/id.hairift.bento.UjiLayanan");
    const hasil = Object.fromEntries([...teks.matchAll(
      /^INSTRUMENTATION_RESULT: (status|berkas|valid|ukuran|jenis|kendala)=(.*)$/gm
    )].map(([, k,v]) => [k,v.replaceAll('"',"").trim()]));
    if (!Object.keys(hasil).length) throw Error();
    console.log(nama,JSON.stringify(hasil));
    if (hasil.status!=="Selesai" || hasil.jenis!=="media" || +hasil.valid<1 ||
        hasil.valid!==hasil.berkas || hasil.kendala) process.exitCode=1;
  } catch {
    console.log(nama,"Pengujian terputus.");
    process.exitCode=1;
  }
}
