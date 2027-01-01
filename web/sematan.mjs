import { berkasPublik } from "./media-publik.mjs";

export function sematanThreads(alamat) {
  const u = new URL(alamat);
  if (u.protocol !== "https:" || u.username || u.password || u.port ||
      !/^(?:www\.)?threads\.(net|com)$/.test(u.hostname)) return null;
  const bagian = u.pathname.match(/^\/(@[a-zA-Z0-9_.]{1,30})\/post\/([\w-]{5,32})\/?$/);
  return bagian && "https://www.threads.com/" + bagian[1] + "/post/" + bagian[2] + "/embed";
}

export function fotoThreads(alamat, html) {
  const sematan = sematanThreads(alamat);
  if (!sematan || !html.replaceAll("&#064;", "@").includes(new URL(sematan).pathname) ||
      /<video\b|VideoContainer|CarouselMedia|VideoPlayerContainer/i.test(html)) return null;
  const daftar = [...html.matchAll(/<div class="SoloMediaContainer"[^>]*>\s*<div class="SingleInnerMediaContainer">\s*<img\b[^>]*\bsrc="([^"]+)"/g)];
  if (daftar.length !== 1) return null;
  const sumber = daftar[0][1].replaceAll("&amp;", "&");
  if (!berkasPublik("Threads", sumber) || !/\.(jpe?g|webp|png)$/i.test(new URL(sumber).pathname)) return null;
  return {judul: "Foto Threads", sumber, jumlah: 1, opsi: {}, langsung: true};
}

export async function bacaThreads(alamat, baca) {
  const sematan = sematanThreads(alamat);
  if (!sematan) return null;
  try {
    const hasil = await baca(sematan);
    return fotoThreads(alamat, hasil);
  } catch { return null; }
}

export function berkasTeraBox(html) {
  const data = html.match(/<script[^>]*>\s*window\.__INITIAL_STATE__\s*=\s*(\{[\s\S]*?\})\s*(?:;\s*\(function\s*\(|;?\s*<\/script>)/)?.[1];
  if (!data) return null;
  try {
    const info = JSON.parse(data).share?.shareInfo;
    const berkas = info?.fileInfo;
    if (!berkas || Number(info.filesTotal) !== 1 || String(berkas.isdir) !== "0" ||
        !berkasPublik("TeraBox", berkas.dlink) || !(Number(berkas.size) > 0) ||
        !/\.(?:mp4|m4a|mp3|webm|png|webp|jpe?g|gif|mov|wav|flac)$/i.test(berkas.server_filename)) return null;
    return {judul: berkas.server_filename, jumlah: 1, opsi: {}, langsung: true, sumber: berkas.dlink};
  } catch { return null; }
}

export function fotoWeibo(alamat, data) {
  const id = new URL(alamat).pathname.match(/^\/(?:detail|status)\/(\d+)\/?$/)?.[1];
  if (!id || data?.idstr !== id || data.page_info?.type === "video" ||
      data.retweeted_status || data.pic_ids?.length !== 1) return null;
  const sumber = data.pic_infos?.[data.pic_ids[0]]?.large?.url;
  if (!berkasPublik("Weibo", sumber) || !/^\/large\/[\w.-]+\.(?:jpe?g|gif|png|webp)$/i.test(new URL(sumber).pathname))
    return null;
  return {judul: "Foto Weibo " + id, jumlah: 1, opsi: {}, langsung: true, sumber};
}
