import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

export function susunFoto(data) {
  if (!Array.isArray(data.foto) || !data.foto.length || data.foto.length > 150)
    throw Error("Galeri RedNote tidak valid.");
  const foto = new Map();
  for (const baris of data.foto) {
    const nomor =
      data.foto.length === 1
        ? 0
        : /^\d+$/.test(baris.nomor)
          ? Number(baris.nomor)
          : -1;
    const alamat = new URL(baris.url);
    if (
      nomor < 0 ||
      nomor >= 150 ||
      alamat.protocol !== "https:" ||
      alamat.username ||
      alamat.password ||
      alamat.port ||
      !/^sns-[a-z0-9-]+\.(rednotecdn|xhscdn)\.com$/.test(alamat.hostname)
    )
      throw Error("Alamat gambar RedNote tidak sesuai.");
    const lama = foto.get(nomor);
    if (lama && new URL(lama).pathname !== alamat.pathname)
      throw Error("Ada dua gambar berbeda dengan nomor yang sama.");
    foto.set(nomor, alamat.href);
  }
  return Array.from({ length: foto.size }, (_, i) => {
    if (!foto.has(i)) throw Error("Nomor halaman RedNote tidak lengkap.");
    return foto.get(i);
  });
}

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
