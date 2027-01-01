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

export function alamatRedNote(url) {
  const u = new URL(url);
  if (u.protocol !== "https:" || u.username || u.password || u.port ||
      !/^(?:www\.)?(?:rednote|xiaohongshu)\.com$/.test(u.hostname)) return null;
  return u.pathname.match(/^\/(?:explore|discovery\/item)\/([a-f0-9]{24})\/?$/)?.[1];
}

export function bacaRedNote(url, halaman) {
  const kode = alamatRedNote(url);
  const blok = halaman.html.match(/<script\b[^>]*>\s*window\.__INITIAL_STATE__\s*=\s*([\s\S]*?)\s*;?\s*<\/script>/i);
  if (!kode || alamatRedNote(halaman.url) !== kode || !blok) return null;
  // Halaman kadang memakai undefined di luar string. Jangan jalankan skrip dari situs.
  const data = JSON.parse(blok[1].replace(/"(?:[^"\\]|\\.)*"|\bundefined\b/g,
    x => x === "undefined" ? "null" : x));
  const catatan = data.noteData?.data?.noteData;
  if (catatan?.noteId !== kode || catatan.type !== "normal" ||
      !Array.isArray(catatan.imageList)) return null;
  const foto = catatan.imageList.map((item, i) => {
    const alamat = item.infoList?.find(x => x.imageScene === "H5_DTL")?.url || item.url;
    if (typeof alamat !== "string") throw Error("Foto RedNote belum tersedia.");
    return { nomor: String(i), url: alamat.replace(/^http:\/\//, "https://") };
  });
  const daftar = susunFoto({foto});
  return { judul: catatan.title || "Foto RedNote", jumlah: daftar.length,
    halaman: daftar, foto: true, langsung: true, opsi: {} };
}
