// Gunakan alamat yang dipublikasikan halaman berbagi, termasuk tanda air sumber.
export const agenSeluler = "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";

export function halamanDouyin(url) {
  const u = new URL(url);
  if (u.protocol !== "https:" || u.port || u.username || u.password ||
      !/^(?:www\.)?(?:ies)?douyin\.com$/.test(u.hostname)) return null;
  const id = u.pathname.match(/^\/(?:share\/)?video\/(\d{10,22})\/?$/)?.[1];
  return id ? "https://www.iesdouyin.com/share/video/" + id + "/" : null;
}

export function videoDouyin(url, html) {
  const halaman = halamanDouyin(url);
  if (!halaman) return null;
  const blok = html.match(/<script\b[^>]*>\s*window\._ROUTER_DATA\s*=\s*([\s\S]+?)\s*;?\s*<\/script>/i);
  if (!blok) return null;
  const daftar = JSON.parse(blok[1]).loaderData?.["video_(id)/page"]?.videoInfoRes?.item_list;
  const id = halaman.split("/")[5];
  const item = Array.isArray(daftar) && daftar.find(x => x?.aweme_id === id);
  if (!item?.video?.play_addr?.uri || !Array.isArray(item.video.play_addr.url_list) || item.images?.length || item.prevent_download || item.status?.is_private) return null;
  const sumber = item.video?.play_addr?.url_list?.find(alamat => {
    try {
      const u = new URL(alamat);
      return u.origin === "https://aweme.snssdk.com" && !u.username && !u.password &&
        u.pathname === "/aweme/v1/playwm/" && u.searchParams.get("video_id") === item.video.play_addr.uri;
    } catch { return false; }
  });
  return sumber ? { judul: item.desc?.slice(0,150) || "Video Douyin", sumber,
    jumlah: 1, langsung: true, opsi: {} } : null;
}
