// Hanya gunakan alamat berkas yang diterbitkan halaman, tanpa menebak URL dari ID.
const domain = {
  Reddit: ["i.redd.it", "v.redd.it"],
  RedNote: ["xhscdn.com"],
  Douyin: ["douyinvod.com", "douyinpic.com", "douyin.com"],
  Pixiv: ["i.pximg.net"],
  Weibo: ["sinaimg.cn", "weibocdn.com"],
  Threads: ["cdninstagram.com", "fbcdn.net", "fbsbx.com"],
  TeraBox: [
    "terabox.com",
    "teraboxcdn.com",
    "teraboxapp.com",
    "1024tera.com",
    "teraboxlink.com",
  ],
};

export function berkasPublik(situs, alamat) {
  try {
    const u = new URL(alamat);
    if (u.protocol !== "https:" || u.username || u.password || u.port)
      return false;
    if (situs === "Douyin" && u.hostname === "aweme.snssdk.com")
      return u.pathname === "/aweme/v1/playwm/" && !!u.searchParams.get("video_id");
    return Boolean(
      domain[situs]?.some(
        (d) => u.hostname === d || u.hostname.endsWith("." + d),
      ),
    );
  } catch {
    return false;
  }
}

export function mediaTerstruktur(html, situs) {
  const calon = [];
  function baca(objek) {
    if (!objek || typeof objek !== "object") return;
    if (Array.isArray(objek)) return objek.forEach(baca);
    if (
      ["VideoObject", "ImageObject"].includes(objek["@type"]) &&
      berkasPublik(situs, objek.contentUrl)
    )
      calon.push(objek.contentUrl);
    for (const nama of ["@graph", "mainEntity", "video", "associatedMedia"])
      baca(objek[nama]);
  }
  for (const tag of html.matchAll(
    /<script\b[^>]*\btype\s*=\s*["']application\/ld\+json["'][^>]*>(.*?)<\/script>/gis,
  )) {
    try {
      baca(JSON.parse(tag[1]));
    } catch {}
  }
  const unik = [...new Set(calon)];
  // Jangan menganggap satu gambar dari karusel sebagai seluruh hasil.
  if (unik.length === 1) return unik[0];
  if (situs === "Reddit" && !unik.length) {
    const tautan = html.match(
      /<shreddit-post\b[^>]*\bcontent-href=["'](https:\/\/i\.redd\.it\/[a-z0-9_-]+\.(?:jpe?g|png|webp|gif))["']/i,
    )?.[1];
    if (tautan) return tautan;
  }
}
