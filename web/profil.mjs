const situs = {
  TikTok: "www.tiktok.com/@",
  Instagram: "www.instagram.com/",
  YouTube: "www.youtube.com/@",
  X: "x.com/",
  Threads: "www.threads.com/@",
  Facebook: "www.facebook.com/",
  Reddit: "www.reddit.com/user/",
  Pinterest: "www.pinterest.com/",
  GitHub: "github.com/",
  GitLab: "gitlab.com/",
  SoundCloud: "soundcloud.com/",
  Twitch: "www.twitch.tv/",
  Vimeo: "vimeo.com/",
  Medium: "medium.com/@",
  Telegram: "t.me/",
  Bluesky: "bsky.app/profile/",
  LinkedIn: "www.linkedin.com/in/",
  Behance: "www.behance.net/",
  Dribbble: "dribbble.com/",
  DeviantArt: "www.deviantart.com/",
  CodePen: "codepen.io/",
  Flickr: "www.flickr.com/people/",
};
export function alamatProfil(teks) {
  const nama = teks.trim().replace(/^@/, "");
  if (!/^[a-z0-9_][a-z0-9_.-]{0,63}$/i.test(nama))
    throw Error("Isi nama pengguna tanpa spasi atau tautan.");
  return Object.entries(situs).map(([situs, host]) => [
    situs,
    "https://" + host + nama,
  ]);
}
export function alamatTikTok(nama) {
  if (!/^@?[a-z0-9_.]{2,24}$/i.test(nama.trim()))
    throw Error("Nama TikTok tidak valid.");
  return alamatProfil(nama)[0][1];
}
export async function bacaProfil(nama, baca) {
  const url = alamatTikTok(nama);
  try {
    const { html } = await baca(url);
    const data = JSON.parse(
      html.match(
        /<script[^>]+id=["']__UNIVERSAL_DATA_FOR_REHYDRATION__["'][^>]*>(.*?)<\/script>/s,
      )?.[1],
    );
    const { user, stats } =
      data.__DEFAULT_SCOPE__["webapp.user-detail"].userInfo;
    if (user.uniqueId.toLowerCase() === url.split("@")[1].toLowerCase()) {
      return [
        user.nickname,
        user.signature,
        ...[
          ["Pengikut", stats.followerCount],
          ["Mengikuti", stats.followingCount],
          ["Suka", stats.heartCount],
          ["Video", stats.videoCount],
        ]
          .filter(([, n]) => Number.isFinite(n))
          .map(([k, n]) => k + " " + n.toLocaleString("id-ID")),
      ]
        .filter(Boolean)
        .join("\n");
    }
  } catch {}
  const info = await baca(
    "https://www.tiktok.com/oembed?url=" + encodeURIComponent(url),
  );
  if (!info.author_name) throw Error("Profil publik belum tersedia.");
  return info.author_name + "\nStatistik tidak tersedia dari sumber publik.";
}
