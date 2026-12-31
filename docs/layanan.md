# Hasil uji 18 layanan

Dalam uji 0.3.0, sembilan contoh menghasilkan audio atau video yang dapat dibaca FFprobe, dua menghasilkan gambar yang belum diverifikasi, dua hanya menyediakan katalog dan lima lainnya belum berhasil. Tes ini mencoba menyimpan berkas dari tiap layanan melalui mesin web dan CLI. FFprobe membaca kodek dan durasi hasil. Setiap baris merujuk pada contoh tertentu. Keberhasilan satu contoh tidak mencakup semua album, kualitas atau akun. Tes Android dilakukan terpisah menggunakan video sintetis.

| Layanan | Hasil uji | Bukti atau batas |
| --- | --- | --- |
| TikTok | MP4 | H.264 dan AAC, 27,47 detik, 2.748.647 byte |
| Instagram | MP4 | H.264, 8,74 detik, 1.017.829 byte. Tidak ada aliran audio pada hasil. |
| YouTube | WebM | AV1 dan Opus, 634,60 detik, 14.605.415 byte memakai yt-dlp 2026.12.12. Versi 2026.07.04 menerima HTTP 403. |
| Twitter / X | MP4 | H.264 dan AAC, 324,50 detik, 6.676.570 byte dari contoh Brooklyn Nets |
| Spotify | Katalog | oEmbed mengembalikan judul. [Dokumentasi Spotify](https://developer.spotify.com/documentation/web-api/reference/get-track) membatasi unduhan konten. |
| Apple Music | Katalog | 21 judul pada contoh album. [MusicKit](https://developer.apple.com/musickit/) menyediakan pemutaran bagi pengguna dengan akses yang sesuai. |
| SoundCloud | M4A | AAC, 143,21 detik, 1.744.161 byte |
| Pinterest | MP4 | H.264 dan AAC, 57,74 detik, 3.236.862 byte |
| Facebook | MP4 | VP9 dan AAC, 44,48 detik, 1.481.331 byte dari contoh CNN |
| Threads | JPG | 21.102 byte. Belum dipastikan apakah foto asli atau pratinjau. |
| Bandcamp | MP3 | 260,88 detik, 4.307.099 byte dari sumber MP3 publik |
| Pixiv | Terhambat | gallery-dl meminta autentikasi. Opsi Ugoira ke MP4 belum teruji. |
| Bilibili | MP4 | H.264 dan AAC, 554,12 detik, 38.026.166 byte. Terbaca setelah pengujian ulang dengan batas waktu lima menit. |
| Douyin | Terhambat | Sumber meminta sesi aktif. |
| RedNote | Terhambat | Tidak ada format media pada contoh. |
| Weibo | JPG | 770.260 byte. Belum membuktikan pengunduhan video. |
| Reddit | Terhambat | Sumber meminta autentikasi. |
| TeraBox | Terhambat | Halaman berbagi tidak memuat URL berkas publik. |

Diagnostik di halaman Pengaturan menampilkan 18 nama unik. Sebanyak 17 situs merespons pada sesi uji Chromium. Peramban dapat menyembunyikan status HTTP lintas situs. Karena itu, diagnostik hanya memeriksa jaringan.

## Mengulangi pengujian

Sesudah mengikuti [petunjuk pemasangan](../README.md), jalankan `node uji/layanan.mjs`. Gunakan `node uji/layanan.mjs TikTok YouTube` untuk memilih layanan. Tetapkan `BENTO_TERABOX` dengan tautan publik yang diizinkan untuk pengujian. Tanpa tautan, statusnya dicatat sebagai belum ada URL. Tentukan lokasi laporan JSON lewat `BENTO_LAPORAN`. Jangan menerbitkan log mentah berisi URL atau token.

Contoh tambahan untuk PowerShell saat URL lama gagal

```powershell
$env:BENTO_UJI_TWITTER = 'https://twitter.com/BrooklynNets/status/1349794411333394432'
$env:BENTO_UJI_FACEBOOK = 'https://www.facebook.com/cnn/videos/10155529876156509/'
node uji/layanan.mjs Twitter Facebook
```

Untuk menguji transfer nyata, gunakan satu contoh yang diizinkan per situs. Tetapkan `BENTO_DIR` ke direktori uji baru, kemudian jalankan `node uji/unduh.mjs YouTube Bilibili` atau `node uji/unduh.mjs` untuk semua. Variabel `BENTO_UJI_NAMASITUS` mengganti contoh masing-masing layanan. Skrip mengunduh berkas ke subfolder Bento, memeriksanya dengan FFprobe dan menulis `laporan.json` ke direktori uji. Laporan menandai gambar untuk diperiksa karena sistem bisa menerima sampul atau foto pratinjau. Kode keluar nonnol menandakan ada hasil yang belum terverifikasi. Tes ini memerlukan ruang disk dan kuota jaringan.

Untuk menyatakan unduhan berhasil, periksa berkas hasil, durasi atau jumlah halaman, format, dan jumlah item terhadap sumber yang diizinkan. Untuk berkas langsung yang tidak dikonversi, bandingkan juga SHA-256. Gunakan contoh milik sendiri saat menguji sumber yang membutuhkan akun.
