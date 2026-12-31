import { analisis, tutup } from "../mesin.mjs";
import { writeFileSync } from "node:fs";
const contoh = {
  TikTok: "https://www.tiktok.com/@patroxofficial/video/6742501081818877190",
  Instagram: "https://instagram.com/p/aye83DjauH/",
  YouTube: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
  Twitter: "https://twitter.com/starwars/status/665052190608723968",
  Spotify: "https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC",
  Apple: "https://music.apple.com/us/album/1989-taylors-version/1708308989",
  SoundCloud: "https://soundcloud.com/ethmusic/lostin-powers-she-so-heavy",
  Pinterest: "https://www.pinterest.com/pin/664281013778109217/",
  Facebook: "https://www.facebook.com/radiokicksfm/videos/3676516585958356/",
  Bandcamp: "https://benprunty.bandcamp.com/track/lanius-battle",
  Pixiv: "https://www.pixiv.net/en/artworks/59580629",
  Bilibili: "https://www.bilibili.com/video/BV13x41117TL",
  Douyin: "https://www.douyin.com/video/6961737553342991651",
  RedNote: "https://www.xiaohongshu.com/explore/6411cf99000000001300b6d9",
  Weibo: "https://weibo.com/7827771738/N4xlMvjhI",
  Reddit:
    "https://www.reddit.com/r/videos/comments/6rrwyj/that_small_heart_attack/",
  Threads:
    process.env.BENTO_THREADS ||
    "https://www.threads.com/@mosseri/post/Db_AU3kFko7",
  TeraBox: process.env.BENTO_TERABOX,
};
const antre = Object.entries(contoh).filter(
  ([k]) => process.argv.length === 2 || process.argv.slice(2).includes(k),
);
const laporan = {};
async function periksa() {
  while (antre.length) {
    let [nama, url] = antre.shift();
    try {
      if (!url) throw Error("Belum ada URL uji");
      const hasil = await analisis(
        process.env["BENTO_UJI_" + nama.toUpperCase()] || url,
      );
      laporan[nama] = {
        status: hasil.katalog ? "katalog" : "analisis",
        jumlah: hasil.jumlah,
        tinggi: Object.keys(hasil.opsi),
      };
    } catch (e) {
      laporan[nama] = {
        status: "belum berhasil",
        alasan: e.message.replace(/https?:\/\/\S+/g, "[URL]").slice(0, 180),
      };
    }
    console.log(nama, laporan[nama].status);
    writeFileSync(
      process.env.BENTO_LAPORAN || "hasil-layanan.json",
      JSON.stringify(laporan, null, 2),
    );
  }
}
await Promise.all([periksa(), periksa()]);
tutup();
