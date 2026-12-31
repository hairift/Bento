# Hasil uji 18 layanan

Pada pratinjau 0.2.0, 11 layanan memberikan hasil analisis media pada setidaknya satu contoh, dua memberikan katalog dan lima belum menghasilkan media. Uji dilakukan dari mesin Node untuk web dan terminal. Android Lengkap memiliki mesin terpisah. Android Ringan menerima berkas langsung saja.

Uji tombol diagnostik di Chromium menampilkan 18 nama unik. Sebanyak 17 situs merespons pada sesi tersebut.

**Analisis** menunjukkan Bento memperoleh informasi media atau alamat sumber. Hasil ini belum membuktikan bahwa pengunduhan, format pilihan, seluruh album atau unggahan lain berhasil. **Katalog** hanya menampilkan informasi dari penyedia. Tombol diagnostik menguji konektivitas dan respons jaringan buram juga dapat memuat kesalahan HTTP.

| Layanan | Hasil | Batas yang teramati |
| --- | --- | --- |
| TikTok | Analisis | Video 1024p terdeteksi. Foto dan tanda air belum diperiksa. |
| Instagram | Analisis | Satu kiriman 640p. Karusel dan profil belum diuji. |
| YouTube | Analisis | 144p–2160p. Percobaan unduh Big Buck Bunny pada 144p ditolak HTTP 403. |
| Twitter / X | Analisis | Tautan Star Wars memberi HTTP 500. Contoh Brooklyn Nets menyediakan 270p–720p. |
| Spotify | Katalog | oEmbed memberi informasi satu lagu. Tidak menyediakan berkas audio lengkap. |
| Apple Music | Katalog | Pencarian iTunes memberi 21 lagu dalam satu album. Tidak menyediakan album audio. |
| SoundCloud | Analisis | Satu trek. Daftar putar belum diuji. |
| Pinterest | Analisis | Satu pin dengan enam ukuran. Papan belum diuji. |
| Facebook | Analisis | Kiriman pertama gagal dibaca. Contoh CNN memberi 360p–1080p. |
| Threads | Analisis | Satu URL media dari metadata halaman publik. Bisa berupa gambar pratinjau. |
| Bandcamp | Analisis | Pembaca halaman menemukan satu MP3 publik. Album hanya mengambil trek dengan sumber MP3 publik. |
| Pixiv | Terhambat | Penyedia meminta autentikasi. Bento meminta konversi Ugoira ke MP4 melalui gallery-dl dan FFmpeg. Hasilnya belum diuji. |
| Bilibili | Analisis | 360p–1080p. |
| Douyin | Terhambat | Penyedia meminta sesi baru. |
| RedNote | Terhambat | Contoh tidak memberikan format video. |
| Weibo | Analisis | 180p, 720p dan 1080p. |
| Reddit | Terhambat | Contoh memerlukan autentikasi. |
| TeraBox | Terhambat | Halaman berbagi tidak memuat URL media publik yang dikenali. |

## Mengulangi pengujian

Sesudah mengikuti [petunjuk pemasangan](../README.md), jalankan `node uji/layanan.mjs`. Gunakan `node uji/layanan.mjs TikTok YouTube` untuk memilih layanan. Tetapkan `BENTO_TERABOX` dengan tautan publik yang diizinkan untuk pengujian. Tanpa tautan, statusnya dicatat sebagai belum ada URL. Tentukan lokasi laporan JSON lewat `BENTO_LAPORAN`. Jangan menerbitkan log mentah berisi URL atau token.

Contoh tambahan untuk PowerShell saat URL lama gagal

```powershell
$env:BENTO_UJI_TWITTER = 'https://twitter.com/BrooklynNets/status/1349794411333394432'
$env:BENTO_UJI_FACEBOOK = 'https://www.facebook.com/cnn/videos/10155529876156509/'
node uji/layanan.mjs Twitter Facebook
```

Untuk menyatakan unduhan berhasil, periksa berkas hasil, durasi atau jumlah halaman, format, dan jumlah item terhadap sumber yang diizinkan. Untuk berkas langsung yang tidak dikonversi, bandingkan juga SHA-256. Gunakan contoh milik sendiri saat menguji sumber yang membutuhkan akun.
