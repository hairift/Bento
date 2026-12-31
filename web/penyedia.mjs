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
  RedNote: "xiaohongshu.com xhslink.com",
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
  let nilai = metadata(html);
  const judul =
    nilai["og:title"] || html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1];
  let media =
    nilai["og:video:secure_url"] || nilai["og:video:url"] || nilai["og:video"];
  if (!media && penyedia(url) === "Threads" && nilai["og:type"] === "article")
    media = nilai["og:image"];
  if (!media || !media.startsWith("https://"))
    throw Error(
      "Halaman tidak menawarkan URL media publik. Gunakan tautan berkas langsung.",
    );
  const tujuan = new URL(media);
  if (
    tujuan.username ||
    tujuan.password ||
    !/(^|\.)(cdninstagram\.com|fbcdn\.net|terabox\.com|teraboxcdn\.com|teraboxapp\.com|fbsbx\.com)$/.test(
      tujuan.hostname,
    )
  )
    throw Error("Sumber media belum dikenali.");
  return {
    judul: judul || penyedia(url),
    jumlah: 1,
    opsi: {},
    sumber: media,
    langsung: true,
  };
}
export async function periksaLayanan(nama) {
  const url = "https://" + layanan[nama].split(" ")[0] + "/";
  const awal = performance.now();
  try {
    await fetch(url, {
      method: "HEAD",
      mode: "no-cors",
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(10000),
    });
    return (
      nama + " · ada respons · " + Math.round(performance.now() - awal) + " ms"
    );
  } catch {
    return nama + " · tidak terjangkau";
  }
}
export async function rilis() {
  const r = await fetch(
    "https://api.github.com/repos/hairift/Bento/releases/latest",
    { credentials: "omit", signal: AbortSignal.timeout(10000) },
  );
  if (r.status === 404) return null;
  if (!r.ok) throw Error("GitHub tidak dapat dihubungi (" + r.status + ")");
  let data = await r.json();
  if (!/^v?\d+\.\d+\.\d+$/.test(data.tag_name))
    throw Error("Versi rilis tidak valid");
  return {
    versi: data.tag_name.replace(/^v/, ""),
    catatan: data.body || "",
    url: "https://github.com/hairift/Bento/releases/tag/" + data.tag_name,
    apk:
      data.assets?.filter(
        (x) =>
          x.name.endsWith(".apk") &&
          x.browser_download_url.startsWith(
            "https://github.com/hairift/Bento/releases/download/",
          ),
      ) || [],
  };
}
