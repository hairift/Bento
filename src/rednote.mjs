import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

import { susunFoto } from "../web/rednote.mjs";
export { susunFoto };

const sementara = new Map();
export async function galeriRedNote(url, python) {
  const u = new URL(url);
  if (
    !/^https:\/\/(?:www\.)?(?:rednote|xiaohongshu)\.com\/(?:explore|discovery\/item)\/[a-f0-9]{24}\/?$/.test(
      u.origin + u.pathname,
    ) ||
    u.username ||
    u.password
  )
    throw Error("Gunakan alamat lengkap posting RedNote.");
  const lama = sementara.get(url);
  if (lama?.kedaluwarsa > Date.now()) return lama.hasil;
  const skrip = fileURLToPath(new URL("./rednote.py", import.meta.url));
  let keluaran;
  try {
    keluaran = await promisify(execFile)(python, ["-I", skrip, url], {
      windowsHide: true,
      timeout: 75000,
      maxBuffer: 1024 * 1024,
    });
  } catch (e) {
    throw Error(
      e.stderr?.trim().split("\n").at(-1) || "Pembaca RedNote tidak tersedia.",
    );
  }
  const data = JSON.parse(keluaran.stdout);
  const halaman = susunFoto(data);
  const hasil = {
    judul: (data.judul || "RedNote").replace(/[\x00-\x1f]/g, " ").slice(0, 150),
    halaman,
    jumlah: halaman.length,
    foto: true,
    langsung: true,
    opsi: {},
  };
  if (sementara.size >= 12) sementara.delete(sementara.keys().next().value);
  sementara.set(url, { hasil, kedaluwarsa: Date.now() + 120000 });
  return hasil;
}
