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

export function albumBandcamp(url, html) {
  const asal = new URL(url);
  if (asal.protocol !== "https:" || asal.port || asal.username || asal.password ||
      !/^[a-z0-9-]+\.bandcamp\.com$/.test(asal.hostname) ||
      !/^\/(?:track|album)\/[a-z0-9-]+\/?$/.test(asal.pathname)) {
    throw Error("Gunakan tautan album atau lagu Bandcamp.");
  }
  const {lagu, ...album} = daftarLagu(html);
  if (lagu.length > 150 || lagu.some(x => !new URL(x.url).pathname.startsWith("/stream/"))) {
    throw Error("Album Bandcamp belum tersedia.");
  }
  return { ...album, langsung: true, audioBandcamp: lagu.map(x => x.url) };
}
