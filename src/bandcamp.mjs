import { unduhKumpulan } from "./kumpulan.mjs";
import { daftarLagu } from "../web/bandcamp.mjs";
export { daftarLagu };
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
