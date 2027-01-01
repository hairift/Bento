import { berkasTeraBox } from "./sematan.mjs";
import { batasWaktu } from "./kompatibilitas.mjs";
import { berkasPublik, mediaTerstruktur } from "./media-publik.mjs";
export const layanan = {
  TikTok: "tiktok.com",
  Instagram: "instagram.com instagr.am",
  YouTube: "youtube.com youtu.be youtube-nocookie.com",
  Twitter: "x.com twitter.com",
  Spotify: "open.spotify.com spotify.link",
  Apple: "music.apple.com",
  SoundCloud: "soundcloud.com",
  Pinterest: "pinterest.com pin.it",
  Facebook: "facebook.com fb.watch fb.com",
  Threads: "threads.net threads.com",
  Bandcamp: "bandcamp.com",
  Pixiv: "pixiv.net",
  Bilibili: "bilibili.com bilibili.tv b23.tv",
  Douyin: "douyin.com iesdouyin.com",
  RedNote: "xiaohongshu.com xhslink.com xhslink.cn rednote.com",
  Weibo: "weibo.com weibo.cn",
  Reddit: "reddit.com redd.it",
  TeraBox: "terabox.com teraboxapp.com 1024tera.com teraboxlink.com",
};
export function penyedia(url) {
  const host = new URL(url).hostname.toLowerCase().replace(/\.$/, "");
  return (
    Object.keys(layanan).find((k) =>
      layanan[k].split(" ").some((d) => host === d || host.endsWith("." + d)),
    ) || null
  );
}
export function penyimpanan(teks) {
  let alamat = teks.match(/https?:\/\/[^\s，。]+/i)?.[0];
  if (!alamat) return null;
  let host;
  try {
    host = new URL(alamat).hostname;
  } catch {
    return null;
  }
  if (
    !/(^|\.)(quark\.cn|uc\.cn|baidu\.com|xunlei\.com|115\.com|123pan\.com|123865\.com|lanzou[a-z]?\.com|aliyundrive\.com|alipan\.com)$/.test(
      host,
    )
  )
    return null;
  let kode =
    teks.match(
      /(?:提取码|提取碼|密码|访问码|kode|password|pwd)\s*[:：=]?\s*([a-z0-9]{3,12})/i,
    )?.[1] || new URL(alamat).searchParams.get("pwd");
  return { alamat, kode: kode || "" };
}
export function katalog(url) {
  const situs = penyedia(url);
  if (situs === "Spotify")
    return "https://open.spotify.com/oembed?url=" + encodeURIComponent(url);
  if (situs === "Apple") {
    const u = new URL(url),
      id = u.searchParams.get("i") || u.pathname.match(/\/(\d+)\/?$/)?.[1],
      negara = u.pathname.split("/")[1];
    if (!/^\d+$/.test(id || "") || !/^\w{2}$/.test(negara))
      throw Error("Gunakan tautan lagu atau album Apple Music.");
    return (
      "https://itunes.apple.com/lookup?id=" +
      id +
      "&country=" +
      negara +
      "&entity=song"
    );
  }
}
export function informasi(url, data) {
  const situs = penyedia(url);
  if (situs === "Spotify" && data.title)
    return {
      judul: data.title,
      gambar: data.thumbnail_url,
      jumlah: 1,
      opsi: {},
      katalog: true,
    };
  const album = data.results?.[0],
    lagu = data.results?.filter((x) => x.wrapperType === "track");
  if (situs === "Apple" && album)
    return {
      judul: [album.artistName, album.trackName || album.collectionName].join(
        " · ",
      ),
      jumlah: lagu.length || 1,
      lagu: lagu.map((x) => x.trackName),
      opsi: {},
      katalog: true,
    };
  throw Error("Informasi katalog tidak tersedia.");
}
export function metadata(html) {
  const nilai = {};
  for (const tag of html.match(/<meta\s+[^>]*>/gi) || []) {
    let k = tag.match(/(?:property|name)=["']([^"']+)["']/i)?.[1];
    let isi = tag.match(/content=(["'])(.*?)\1/is)?.[2];
    if (k && isi && !nilai[k])
      nilai[k] = isi
        .replaceAll("&amp;", "&")
        .replaceAll("&#x2F;", "/")
        .replaceAll("&quot;", '"');
  }
  return nilai;
}
export function sumberPublik(html, url) {
  if (penyedia(url) === "TeraBox") {
    const data = berkasTeraBox(html);
    if (data) return data;
  }
  let nilai = metadata(html);
  const judul =
    nilai["og:title"] || html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1];
  let media =
    mediaTerstruktur(html, penyedia(url)) ||
    nilai["og:video:secure_url"] ||
    nilai["og:video:url"] ||
    nilai["og:video"];
  if (!media && penyedia(url) === "Threads" && nilai["og:type"] === "article")
    media = nilai["og:image"];
  if (!media || !media.startsWith("https://"))
    throw Error(
      "Halaman tidak menawarkan URL media publik. Gunakan tautan berkas langsung.",
    );
  if (!berkasPublik(penyedia(url), media))
    throw Error("Sumber media belum dikenali.");
  return {
    judul: judul || penyedia(url),
    jumlah: 1,
    opsi: {},
    ...(penyedia(url) === "Threads" && media === nilai["og:image"] ? { pratinjau: true } : {}),
    sumber: media,
    langsung: true,
  };
}
const repo = "https://github.com/hairift/Bento/releases/";
const daftarRilis = "https://api.github.com/repos/hairift/Bento/releases";
const tagValid = /^v?\d{1,8}\.\d{1,8}\.\d{1,8}$/;

export function bacaRilis(data) {
  const tag = data?.tag_name;
  if (data?.draft || typeof tag !== "string" || !tagValid.test(tag))
    throw Error("Versi rilis tidak valid.");
  const versi = tag.replace(/^v/, "");
  const apk = [];
  for (const aset of Array.isArray(data.assets) ? data.assets : []) {
    if (aset?.state !== "uploaded" || !Number.isSafeInteger(aset.size) || aset.size < 1)
      continue;
    const bagian = /^Bento-([0-9.]+)-(lengkap|ringan)(-debug)?\.apk$/.exec(aset.name);
    if (!bagian || bagian[1] !== versi) continue;
    if (aset.browser_download_url !== repo + "download/" + tag + "/" + aset.name)
      continue;
    if (!data.prerelease && bagian[3]) continue;
    apk.push({
      nama: aset.name,
      varian: bagian[2],
      ukuran: aset.size,
      alamat: aset.browser_download_url,
      debug: Boolean(bagian[3]),
      sha256: /^sha256:[0-9a-f]{64}$/.test(aset.digest) ? aset.digest.slice(7) : "",
    });
  }
  return {
    versi,
    prarilis: Boolean(data.prerelease),
    catatan: typeof data.body === "string" ? data.body : "",
    url: repo + "tag/" + tag,
    apk,
  };
}

// Dahulukan rilis stabil. Prarilis hanya ditawarkan untuk pemeriksaan manual.
export async function rilis(minta = fetch) {
  const opsi = { credentials: "omit", signal: batasWaktu(15000), cache: "no-store" };
  const utama = await minta(daftarRilis + "/latest", opsi);
  if (utama.ok) return bacaRilis(await utama.json());
  if (utama.status !== 404)
    throw Error("GitHub tidak dapat dihubungi (" + utama.status + ")");
  const cadangan = await minta(daftarRilis + "?per_page=20", opsi);
  if (!cadangan.ok) throw Error("GitHub menjawab HTTP " + cadangan.status);
  const data = await cadangan.json();
  if (!Array.isArray(data)) throw Error("Daftar rilis tidak valid.");
  for (const entri of data) {
    if (!entri?.prerelease || entri.draft || !tagValid.test(entri.tag_name)) continue;
    const hasil = bacaRilis(entri);
    if (hasil.apk.length) return hasil;
  }
  return null;
}
