import { batasWaktu } from "./kompatibilitas.mjs";
function waktu(detik) {
  const n = Math.max(0, Math.floor(detik));
  return [Math.floor(n / 3600), Math.floor(n / 60) % 60, n % 60]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
}

export function kandidat(data) {
  if (data.error) throw Error("trace.moe tidak dapat memproses gambar ini.");
  if (!Array.isArray(data.result))
    throw Error("Respons trace.moe tidak dikenali.");
  return data.result
    .filter(
      (x) =>
        x &&
        Number.isFinite(x.from) &&
        Number.isFinite(x.to) &&
        x.to >= x.from &&
        Number.isFinite(x.similarity) &&
        x.similarity >= 0 &&
        x.similarity <= 1 &&
        !x.anilist?.isAdult,
    )
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 5)
    .map((x) => {
      const nama = x.anilist?.title;
      const judul =
        nama?.romaji ||
        nama?.english ||
        nama?.native ||
        x.filename ||
        "Tanpa judul";
      const episode = Array.isArray(x.episode)
        ? x.episode.join("–")
        : x.episode;
      const rentang = waktu(x.from) + "–" + waktu(x.to);
      return {
        judul,
        detail: [
          episode != null && "Episode " + episode,
          rentang,
          "Kemiripan " + Math.round(100 * x.similarity) + "%",
        ]
          .filter(Boolean)
          .join(" · "),
      };
    });
}

export async function cariAdegan(file, minta = fetch) {
  if (!file?.size || !file.type.startsWith("image/"))
    throw Error("Pilih berkas gambar.");
  if (file.size > 25000000)
    throw Error("Pilih gambar berukuran maksimal 25 MB.");
  const r = await minta("https://api.trace.moe/search?anilistInfo", {
    method: "POST",
    body: file,
    headers: { "Content-Type": file.type },
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: batasWaktu(35000),
  });
  if (r.status === 429)
    throw Error("Batas pencarian tercapai. Coba lagi nanti.");
  if (!r.ok) throw Error("Pencarian gagal (HTTP " + r.status + ").");
  return kandidat(await r.json());
}
