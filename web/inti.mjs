export function tautan(teks) {
  return [
    ...new Set(
      (teks.match(/https?:\/\/[^\s<>"，。]+/gi) || [])
        .map((x) => x.replace(/[.,;)]+$/, ""))
        .filter((x) => {
          try {
            let u = new URL(x);
            return u.hostname && !u.username && !u.password;
          } catch {
            return false;
          }
        }),
    ),
  ];
}
export function namaBerkas(pola, judul, alamat, kualitas, nomor) {
  const waktu = new Date(),
    nilai = {
      title: judul,
      platform: new URL(alamat).hostname.replace(/^www\./, ""),
      quality: kualitas,
      num: String(nomor).padStart(3, "0"),
      date: waktu.toLocaleDateString("sv-SE"),
      time: waktu.toTimeString().slice(0, 8).replaceAll(":", "-"),
    };
  return (
    pola
      .replace(/\{(\w+)\}/g, (_, k) => nilai[k] ?? "")
      .normalize()
      .replace(/[\\/:*?"<>|%\x00-\x1f]/g, "_")
      .replace(/^\.+|[. ]+$/g, "")
      .slice(0, 80) || "Bento"
  );
}
export function ukuran(n) {
  if (!n) return "";
  let i = Math.min(3, Math.floor(Math.log(n) / Math.log(1024)));
  return (n / 1024 ** i).toFixed(i ? 1 : 0) + " " + ["B", "KB", "MB", "GB"][i];
}
export function format(k) {
  return k === "mp3"
    ? ["-x", "--audio-format", "mp3"]
    : k === "auto"
      ? []
      : [
          "-f",
          "bv*[height<=" + Number(k) + "]+ba/b[height<=" + Number(k) + "]",
        ];
}
export function ringkas(data) {
  let opsi = {};
  const format = data.formats || [];
  const audio = format
    .filter((x) => x.vcodec === "none" && x.acodec !== "none")
    .at(-1);
  for (let f of format) {
    if (!f.height || f.vcodec === "none") continue;
    let video = f.filesize || f.filesize_approx || 0;
    let suara = audio?.filesize || audio?.filesize_approx || 0;
    opsi[f.height] =
      f.acodec === "none" ? (video && suara ? video + suara : 0) : video;
  }
  return {
    judul: data.title || "Media",
    opsi,
    gambar: data.thumbnail,
    jumlah: data.entries?.length || 1,
  };
}
