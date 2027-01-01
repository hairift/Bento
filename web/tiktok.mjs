export function cekTikTok(alamat) {
  const u = new URL(alamat);
  return u.protocol === "https:" && !u.port && !u.username && !u.password &&
    /^(?:(?:www|vt|vm|m)\.)?tiktok\.com$/.test(u.hostname);
}

export function albumTikTok({ html, url }) {
  const id = new URL(url).pathname.match(/\/(?:photo|video)\/(\d+)\/?$/)?.[1];
  if (!id || !cekTikTok(url)) return null;
  const blok = html.match(/<script\b[^>]*\bid=["']api-data["'][^>]*>([\s\S]*?)<\/script>/i);
  const lainnya = html.match(/<script\b[^>]*\bid=["']__UNIVERSAL_DATA_FOR_REHYDRATION__["'][^>]*>([\s\S]*?)<\/script>/i);
  const detail = blok ? JSON.parse(blok[1]).videoDetail :
    lainnya && JSON.parse(lainnya[1]).__DEFAULT_SCOPE__?.["webapp.reflow.video.detail"];
  const item = detail?.itemInfo?.itemStruct;
  const foto = item?.imagePost?.images;
  if (item?.id !== id || !Array.isArray(foto) || !foto.length || foto.length > 50) return null;
  const halaman = foto.map((gambar) => {
    const alamat = gambar.imageURL?.urlList?.find((x) =>
      /^https:\/\/[a-z0-9-]+\.tiktokcdn\.com\/[^?#]+\.(?:jpe?g|webp|png)(?:\?|$)/.test(x));
    if (!alamat) throw Error("Foto TikTok belum tersedia.");
    return alamat;
  });
  return { judul: item.desc?.trim() || "Foto TikTok", jumlah: halaman.length,
    halaman, foto: true, langsung: true, opsi: {} };
}
