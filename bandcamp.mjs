import { unduhKumpulan } from "./kumpulan.mjs";
export function daftarLagu(html) {
  const data = html.match(/\bdata-tralbum=(["'])(.*?)\1/s)?.[2];
  if (!data) throw Error("Halaman tidak memuat daftar lagu.");
  const album = JSON.parse(
    data
      .replaceAll("&quot;", '"')
      .replaceAll("&#39;", "'")
      .replaceAll("&amp;", "&"),
  );
  const lagu = [];
  for (const entri of album.trackinfo || []) {
    const alamat = entri.file?.["mp3-128"];
    if (!alamat) continue;
    const u = new URL(alamat);
    if (
      u.protocol !== "https:" ||
      !u.hostname.endsWith(".bcbits.com") ||
      u.username ||
      u.password ||
      u.port
    )
      continue;
    lagu.push({ url: u.href, judul: entri.title });
  }
  if (!lagu.length) throw Error("Tidak ada audio MP3 publik.");
  return { judul: album.current.title, jumlah: lagu.length, total: album.trackinfo.length, opsi: {}, lagu };
}
export async function bandcamp(url, signal) {
  const r = await fetch(url, { signal, redirect: "error" });
  if (!r.ok) throw Error("Bandcamp menjawab HTTP " + r.status);
  return daftarLagu(await r.text());
}
export async function unduhAlbum(item, lokasi, aktif, catat) {
  const kendali = new AbortController();
  aktif.set(item.id, { kill: () => kendali.abort() });
  const { lagu } = await bandcamp(
    item.url,
    AbortSignal.any([kendali.signal, AbortSignal.timeout(20000)]),
  );
  if (item.status === "Mengunduh")
    await unduhKumpulan(item, lagu, lokasi, aktif, "mp3", catat);
}
