# Hasil uji 18 layanan

Bukti gabungan dari 0.3.0 dan 0.4.0 mencakup sembilan contoh audio atau video, tiga contoh gambar dari posting, dua JPG yang mungkin berupa pratinjau, dua katalog dan dua layanan yang masih terhambat. Pengujian 0.4.0 mengulang transfer Pixiv dan Reddit melalui mesin web dan CLI serta antarmuka Chromium. Hasil audio dan video berasal dari pengujian 0.3.0. Setiap baris berlaku untuk contoh yang diuji. Tabel ini tidak menunjukkan hasil transfer Android.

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
| Pixiv | PNG dan PDF | [Karya 91401059](https://www.pixiv.net/artworks/91401059) menghasilkan enam PNG dari daftar halaman asli, terbaca oleh Pillow dan FFprobe. CLI menghasilkan PDF enam halaman. Animasi Ugoira belum diuji. |
| Bilibili | MP4 | H.264 dan AAC, 554,12 detik, 38.026.166 byte. Terbaca setelah pengujian ulang dengan batas waktu lima menit. |
| Douyin | Terhambat | [Contoh kedua](https://www.douyin.com/video/7611489793444171048) tidak memuat alamat media publik yang dapat dibaca. Mesin video meminta sesi baru. [Contoh lanskap](https://www.douyin.com/video/7714860402451377994) tetap berada pada tahap pemuatan data video di Chromium. |
| RedNote | WebP dan PDF | [Galeri Gunung Baiyun](https://www.rednote.com/discovery/item/6a7193ca0000000033030395) menghasilkan 13 WebP masing-masing 1.080 x 1.440 piksel, total 4.808.298 byte. PDF hasil web dan CLI masing-masing memuat 13 halaman. Hanya gambar yang ditampilkan galeri, resolusi asli unggahan tidak diketahui. |
| Weibo | JPG | 770.260 byte. Belum membuktikan pengunduhan video. |
| Reddit | JPG | [Posting Apollo 11](https://www.reddit.com/r/spaceporn/comments/15shqjg/) menghasilkan gambar sumber 5.500 x 5.500 piksel, 2.699.234 byte. Pemilihan HLS diuji dengan data buatan. |
| TeraBox | Terhambat | [Contoh berbagi](https://terabox.com/s/1afaHP7g_Yd1Dn0qLNM8AhQ) meminta verifikasi. [Pemutar video contoh](https://terabox.com/s/1AXq5MscFBUpwsLBfG5dKhA) hanya memuat 10 dari 40 detik. [API resmi](https://www.terabox.com/integrations/docs/chinese) memerlukan kredensial aplikasi. |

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

Untuk mengulangi pengujian tiga contoh publik 0.4.0, pilih folder kosong melalui variabel lingkungan `BENTO_DIR` dan jalankan `node uji/unduh.mjs Pixiv Reddit RedNote`. Periksa dimensi dan jumlah halaman dalam laporan. Berkas uji tidak disertakan dalam distribusi.

Untuk menyatakan unduhan berhasil, periksa berkas hasil, durasi atau jumlah halaman, format, dan jumlah item terhadap sumber yang diizinkan. Untuk berkas langsung yang tidak dikonversi, bandingkan juga SHA-256. Gunakan contoh milik sendiri saat menguji sumber yang membutuhkan akun.
