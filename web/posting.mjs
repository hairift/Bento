import { penyedia } from "./penyedia.mjs";

function idPixiv(url) {
  if (penyedia(url) !== "Pixiv") return null;
  return new URL(url).pathname.match(
    /^\/(?:[a-z]{2}\/)?artworks\/([0-9]+)\/?$/,
  )?.[1];
}
export function halamanPixiv(url) {
  const id = idPixiv(url);
  if (!id) throw Error("Gunakan tautan karya Pixiv.");
  return "https://www.pixiv.net/ajax/illust/" + id;
}
export function albumPixiv(url, info, daftar) {
  const id = idPixiv(url);
  const karya = info.body;
  if (
    !id ||
    info.error ||
    daftar.error ||
    karya?.illustId !== id ||
    karya.illustType === 2 ||
    karya.xRestrict !== 0 ||
    karya.isMasked ||
    !Array.isArray(daftar.body) ||
    !daftar.body.length ||
    karya.pageCount !== daftar.body.length
  )
    throw Error("Karya Pixiv publik tidak tersedia.");
  const halaman = daftar.body.map(({ urls }, i) => {
    const u = new URL(urls.original);
    if (
      u.origin !== "https://i.pximg.net" ||
      u.username ||
      u.password ||
      !u.pathname.startsWith("/img-original/") ||
      !new RegExp("/" + id + "_p" + i + "[.](png|jpe?g|webp)$", "i").test(
        u.pathname,
      )
    )
      throw Error("Halaman Pixiv tidak sesuai dengan karya.");
    return u.href;
  });
  return {
    judul: karya.title || "Pixiv " + id,
    jumlah: halaman.length,
    halaman,
    foto: true,
    langsung: true,
    opsi: {},
  };
}
function idReddit(url) {
  if (penyedia(url) !== "Reddit") return null;
  const u = new URL(url);
  if (u.hostname === "redd.it")
    return u.pathname.match(/^\/([a-z0-9]+)\/?$/i)?.[1];
  return u.pathname.match(
    /^\/(?:r\/[a-z0-9_]+\/)?comments\/([a-z0-9]+)(?:\/|$)/i,
  )?.[1];
}
export function sematan(url) {
  const id = idReddit(url);
  if (!id) return null;
  const forum = new URL(url).pathname.match(/^\/r\/[a-z0-9_]+\//i)?.[0] || "/";
  return "https://embed.reddit.com" + forum + "comments/" + id + "/";
}
export function bacaSematan(url, html) {
  const id = idReddit(url);
  if (!id) throw Error("Gunakan tautan posting Reddit.");
  for (const tag of html.matchAll(
    /<shreddit-screenview-data\b[^>]*\bdata="([^"]+)"/gi,
  )) {
    let post;
    try {
      post = JSON.parse(
        tag[1].replaceAll("&quot;", '"').replaceAll("&amp;", "&"),
      ).post;
    } catch {
      continue;
    }
    if (post?.id !== "t3_" + id || post.nsfw !== false) continue;
    const judul = "Reddit " + id;
    if (
      post.type === "image" &&
      /^https:\/\/i\.redd\.it\/[a-z0-9_-]+[.](png|jpe?g|webp)$/i.test(post.url)
    )
      return { judul, jumlah: 1, sumber: post.url, langsung: true, opsi: {} };
    if (
      post.type === "video" &&
      /^https:\/\/v\.redd\.it\/[a-z0-9_-]+$/i.test(post.url)
    ) {
      const jalur = new URL(post.url).pathname;
      for (const pemain of html.matchAll(
        /<shreddit-player\b[^>]*\bsrc="(https:\/\/[^"]+)"/gi,
      )) {
        const aliran = new URL(pemain[1].replaceAll("&amp;", "&"));
        if (
          !aliran.username &&
          !aliran.password &&
          ["https://cf.v.redd.it", "https://v.redd.it"].includes(
            aliran.origin,
          ) &&
          aliran.pathname === jalur + "/HLSPlaylist.m3u8"
        )
          return { judul, jumlah: 1, sumber: aliran.href, opsi: {} };
      }
    }
  }
  throw Error("Sematan tidak memuat media publik yang sesuai.");
}
