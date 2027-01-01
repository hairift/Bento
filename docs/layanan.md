# Hasil uji 18 layanan

## Android Lengkap 0.10.0

Pada build 0.10.0 sebelum perubahan kolom input API 36, di emulator Android 12 API 31 x86_64, **15 dari 18** contoh menghasilkan media terbaca. Pengujian memakai Beranda dengan satu kali tekan Unduh jika tombol tersedia. Pemulihan jaringan otomatis aktif. Android memeriksa dimensi gambar atau keberadaan aliran media, tanpa memutar seluruh berkas. Hasil satu contoh tidak menjamin seluruh unggahan di layanan tersebut.

| Layanan | Hasil | Berkas terbaca | Jumlah byte |
| --- | --- | ---: | ---: |
| TikTok | Terbaca | 1 | 783.065 |
| Instagram | Terbaca | 1 | 763.442 |
| YouTube | Terbaca | 1 | 1.980.660 |
| Twitter | Terbaca | 1 | 1.386.503 |
| Spotify | Hanya katalog | - | - |
| Apple | Hanya katalog | - | - |
| SoundCloud | Terbaca | 1 | 1.744.152 |
| Pinterest | Terbaca | 1 | 3.236.861 |
| Facebook | Terbaca | 1 | 1.481.322 |
| Bandcamp | Terbaca | 2 | 9.009.943 |
| Pixiv | Terbaca | 6 | 503.926 |
| Bilibili | Terbaca | 1 | 38.026.157 |
| Douyin | Terbaca | 1 | 4.076.253 |
| RedNote | Terbaca | 13 | 5.496.295 |
| Reddit | Terbaca | 1 | 2.699.234 |
| Threads | Terbaca | 1 | 92.249 |
| TeraBox | Gagal saat analisis | - | - |
| Weibo | Terbaca | 1 | 174.376 |

- Foto Weibo diuji terpisah dari 17 layanan lain pada APK yang sama. X memakai video NASA dan Facebook memakai video CNN seperti pada 0.9.0. Threads dan Weibo diuji dengan foto.
- Spotify dan Apple Music hanya memberikan katalog pada uji otomatis. Contoh TeraBox gagal pada analisis langsung. Pilihan penyedia luar di APK Lengkap memerlukan interaksi pengguna. Tidak ada unduhan penuh terverifikasi untuk ketiganya.
- Uji terpisah memakai [MP3 CC0 dari MDN](https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3) sebagai masukan dialog penerimaan berkas. Android menyimpan dan mengenali audio 39.868 byte. Uji ini tidak mencakup situs penyedia luar.
- Uji Chromium dengan penghubung Android simulasi memeriksa pilihan situs, penghapusan parameter pelacakan dan kode akses, serta dialog pada lebar 320 piksel. Sebanyak 68 tes Node lulus. Pemasangan CLI dari 0.9.0 ke 0.10.0 lulus dalam lingkungan terpisah dengan respons GitHub simulasi.

## Pemeriksaan Android 16 API 36

Pada emulator x86_64 1080 × 2340, APK Lengkap awal mengalami ANR saat menyentuh kolom tautan. Android menunggu 5.002 ms pada MotionEvent. Jejak utas utama menunjukkan WebView.onTouchEvent. Kolom URL kini menggunakan EditText pada API 36 ke atas. Perubahan pertama mengatasi penantian pada percobaan berikutnya, tetapi input otomatis cepat masih menghasilkan huruf tambahan. Revisi berikutnya mengabaikan pengulangan tombol cetak virtual dengan repeatCount positif.

Pada pengujian akhir dengan BENTO_UJI_INPUT=1, kedua varian menerima teks bento dengan tepat. Masing-masing lulus satu putaran membuka keyboard, Alat, Beranda, keluar dan kembali tanpa ANR atau crash proses Bento dan tanpa layar hitam pada sampel. Waktu pembukaan aktivitas adalah 6.547 ms untuk Lengkap dan 8.175 ms untuk Ringan. Waktu ini tidak mengukur kesiapan seluruh isi. Gangguan sistem termasuk ANR Pixel Launcher terjadi pada pengujian awal. Perangkat ARM fisik belum diuji.

Pada APK akhir 0.10.0 di API 36, pengujian Weibo dari Beranda menghasilkan foto 174.376 byte. Uji terpisah melalui dialog penerimaan tautan berkas menghasilkan satu MP3 CC0 dengan ukuran 39.868 byte. Keduanya terbaca oleh Android. Pengujian ini tidak mencakup unduhan musik dari katalog atau transfer melalui situs pihak ketiga.

[Bukti input Lengkap](android/input-lengkap-api36.png) · [Bukti input Ringan](android/input-ringan-api36.png)

## Android Lengkap 0.9.0

**14 dari 18** contoh menghasilkan berkas yang terbaca pada emulator Android 12 API 31 x86_64. Uji memakai Beranda dan satu kali tekan Unduh ketika pilihan tersedia, tanpa menekan Coba lagi. Pemulihan jaringan otomatis tetap aktif. Pemeriksaan mencakup dimensi gambar atau aliran audio dan video, tanpa memutar seluruh berkas. Hasil satu contoh tidak menjamin seluruh unggahan dapat diakses.

| Layanan | Hasil | Berkas terbaca | Jumlah byte |
| --- | --- | ---: | ---: |
| TikTok | Terbaca | 1 | 783.065 |
| Instagram | Terbaca | 1 | 763.442 |
| YouTube | Terbaca | 1 | 1.980.660 |
| Twitter | Terbaca | 1 | 1.386.503 |
| SoundCloud | Terbaca | 1 | 1.744.152 |
| Pinterest | Terbaca | 1 | 3.236.861 |
| Facebook | Terbaca | 1 | 1.481.322 |
| Bandcamp | Terbaca | 2 | 9.009.943 |
| Pixiv | Terbaca | 6 | 503.926 |
| Bilibili | Terbaca | 1 | 38.026.157 |
| Douyin | Terbaca | 1 | 4.076.253 |
| RedNote | Terbaca | 13 | 5.496.295 |
| Reddit | Terbaca | 1 | 2.699.234 |
| Spotify | Hanya katalog | - | - |
| Apple | Hanya katalog | - | - |
| Weibo | Gagal saat analisis | - | - |
| Threads | Terbaca | 1 | 92.249 |
| TeraBox | Gagal saat analisis | - | - |

- X memakai [video NASA](https://twitter.com/NASA/status/1592772202289430528) dan Facebook memakai [video CNN](https://www.facebook.com/cnn/videos/10155529876156509/). Tautan Facebook pertama versi sebelumnya berbeda.
- Foto Threads berukuran 2560 × 1440. Hash SHA-256 gambar yang diperiksa cocok dengan foto tunggal pada sematan resmi. Hasil ini hanya mencakup foto.
- Data contoh Weibo tidak menghasilkan foto di Android. TeraBox tidak memberikan tautan unduhan yang dapat digunakan pada contoh uji. Pembaca data kedua layanan lulus uji masukan buatan.
- Informasi Spotify dan Apple Music dapat diekspor sebagai teks. Untuk mendengarkan secara luring, ikuti panduan [Spotify](https://support.spotify.com/us/article/listen-offline/) atau [Apple Music](https://support.apple.com/en-us/118288).
- Kedua varian lulus satu putaran input dan navigasi API 31 tanpa ANR atau crash pada log proses Bento maupun layar hitam pada sampel. Waktu pembukaan aktivitas Lengkap 575 ms dan Ringan 392 ms.
- Semua 68 tes Node lulus. Uji pembaruan CLI dari arsip 0.8.0 ke 0.9.0 menggunakan respons GitHub simulasi dan pemasangan npm terpisah.

## Android Lengkap 0.8.0

Pada emulator Android 12 API 31 x86_64, **12 dari 18** contoh menghasilkan media terbaca. Pengujian menjalankan Beranda di APK Lengkap, memilih kualitas rendah bila tersedia dan menekan Unduh satu kali. Tidak ada percobaan ulang manual. Bento bisa memulihkan koneksi secara otomatis. Android memeriksa dimensi gambar atau keberadaan aliran media tanpa memutar seluruh berkas. Satu contoh tidak mewakili semua tautan di platform itu.

| Layanan | Hasil | Berkas terbaca | Jumlah byte |
| --- | --- | ---: | ---: |
| TikTok | Terbaca | 1 | 783.065 |
| Instagram | Terbaca | 1 | 763.442 |
| YouTube | Terbaca | 1 | 1.980.660 |
| Twitter | Terbaca | 1 | 1.386.503 |
| Spotify | Hanya katalog | - | - |
| Apple | Hanya katalog | - | - |
| SoundCloud | Terbaca | 1 | 1.744.152 |
| Pinterest | Terbaca | 1 | 3.236.861 |
| Facebook | Gagal saat analisis | - | - |
| Bandcamp | Terbaca | 2 | 9.009.943 |
| Pixiv | Terbaca | 6 | 503.926 |
| Bilibili | Terbaca | 1 | 38.026.157 |
| Douyin | Terbaca | 1 | 4.076.253 |
| RedNote | Terbaca | 13 | 5.496.295 |
| Weibo | Gagal saat analisis | - | - |
| Reddit | Terbaca | 1 | 2.699.234 |
| Threads | Pratinjau | 1 | 92.249 |
| TeraBox | Gagal saat analisis | - | - |

- Uji tambahan [video CNN di Facebook](https://www.facebook.com/cnn/videos/10155529876156509/) menghasilkan satu berkas terbaca 1.481.322 byte. Tautan Facebook awal tetap tercatat gagal. Jika contoh tambahan disertakan, ada **13 layanan** dengan setidaknya satu hasil terbaca.
- X memakai [video NASA](https://twitter.com/NASA/status/1592772202289430528). Tautan lama mengarah ke layanan yang mengembalikan HTTP 500 di komputer. Hasil X tidak sebanding langsung dengan 0.7.1.
- SoundCloud sempat gagal saat mesin dijalankan terpisah. Unduhan dalam aplikasi berhasil pada putaran ini. Douyin menghasilkan video dengan ukuran sama seperti pengujian di komputer.
- Weibo menghasilkan foto 174.376 byte di komputer dengan gallery-dl. Jalur itu belum tersedia di Android. Contoh TeraBox meminta verifikasi. Spotify dan Apple Music hanya menampilkan katalog.
- Uji notifikasi terpisah menghasilkan dua respons 503 lalu 206. Pembatalan tidak meninggalkan berkas hasil. Status Dibatalkan tetap terlihat setelah aplikasi dimulai ulang.

## Android Lengkap 0.7.1

Android 12 API 31, emulator x86_64. Dari 18 tautan uji, 9 menghasilkan media yang bisa dibaca Android. Pengujian memakai formulir Beranda, satu kali menekan Unduh saat pilihan tersedia, dan kualitas video terendah yang ditawarkan untuk menghemat kuota uji. Tidak ada penekanan tombol Coba lagi. Pemulihan otomatis tetap aktif selama pengujian. Kolom berkas berisi jumlah gambar atau media dengan aliran audio atau video yang dikenali Android. Pengujian tidak memutar berkas sampai akhir.

| Layanan | Hasil | Berkas terbaca | Jumlah byte |
| --- | --- | ---: | ---: |
| TikTok | Terbaca | 1 | 783.065 |
| Instagram | Terbaca | 1 | 763.442 |
| YouTube | Terbaca | 1 | 1.980.660 |
| X / Twitter | Gagal saat analisis | - | - |
| Spotify | Hanya katalog | - | - |
| Apple Music | Hanya katalog | - | - |
| SoundCloud | Gagal saat analisis | - | - |
| Pinterest | Terbaca | 1 | 3.236.861 |
| Facebook | Gagal saat analisis | - | - |
| Bandcamp | Terbaca | 2 | 9.009.943 |
| Pixiv | Terbaca | 6 | 503.926 |
| Bilibili | Terbaca | 1 | 38.026.157 |
| Douyin | Gagal saat analisis | - | - |
| RedNote | Terbaca | 13 | 5.496.295 |
| Weibo | Gagal saat analisis | - | - |
| Reddit | Terbaca | 1 | 2.699.234 |
| Threads | Pratinjau | 1 | 92.249 |
| TeraBox | Gagal saat analisis | - | - |

Album Bandcamp yang sebelumnya gagal kini menghasilkan dua MP3 dalam satu permintaan. Android membaca kedua berkas dengan ukuran gabungan 9.009.943 byte.

## Android Lengkap 0.7.0

Emulator Android 12 API 31 x86_64. Dari 18 contoh, delapan menghasilkan berkas yang terbaca, dua menampilkan katalog dan delapan gagal saat analisis. Satu contoh per layanan. Hasil berlaku untuk tautan dan waktu uji tersebut. Angka ini berbeda dari pengujian mesin komputer.

Pengujian membuka formulir Beranda dan memilih kualitas video paling rendah yang tersedia untuk menghemat kuota uji. Setelah satu kali menekan Unduh, pengujian memeriksa hasil di penyimpanan Android melalui MediaExtractor atau BitmapFactory. Pemulihan otomatis boleh berjalan. Hasil ini tidak mengukur pemutaran penuh atau seluruh pilihan resolusi.

| Layanan | Hasil | Berkas terbaca | Jumlah byte |
| --- | --- | ---: | ---: |
| TikTok | Terbaca | 1 | 783.065 |
| Instagram | Terbaca | 1 | 763.442 |
| YouTube | Terbaca | 1 | 1.980.660 |
| X / Twitter | Gagal saat analisis | - | - |
| Spotify | Hanya katalog | - | - |
| Apple Music | Hanya katalog | - | - |
| SoundCloud | Gagal saat analisis | - | - |
| Pinterest | Terbaca | 1 | 3.236.861 |
| Facebook | Gagal saat analisis | - | - |
| Bandcamp | Gagal saat analisis | - | - |
| Pixiv | Terbaca | 6 | 503.926 |
| Bilibili | Terbaca | 1 | 38.026.157 |
| Douyin | Gagal saat analisis | - | - |
| RedNote | Terbaca | 13 | 5.496.295 |
| Weibo | Gagal saat analisis | - | - |
| Reddit | Terbaca | 1 | 2.699.234 |
| Threads | Gagal saat analisis | - | - |
| TeraBox | Gagal saat analisis | - | - |

### Cara mengulang uji

Pasang APK Lengkap serta APK uji dari tugas Gradle assembleLengkapDebugAndroidTest pada emulator BentoVerifikasi31 atau BentoVerifikasi36. Tentukan ANDROID_SERIAL, lalu jalankan perintah berikut dari direktori proyek.

```sh
node uji/layanan-android.mjs
node uji/layanan-android.mjs TikTok Pixiv
python uji/notifikasi.py
```

Gunakan tautan uji publik yang diizinkan. Contoh bawaan ada di uji/contoh.mjs. Ganti dengan variabel BENTO_UJI_TIKTOK, BENTO_UJI_INSTAGRAM atau nama layanan lain dalam huruf kapital. TeraBox membutuhkan BENTO_TERABOX. Pengujian notifikasi memakai WAV sintetis melalui loopback. APK uji tidak disertakan dalam distribusi aplikasi.

## Uji tambahan 0.6.0

Dari 18 contoh di komputer, 11 menghasilkan media yang dapat dibaca setelah percobaan ulang, satu menghasilkan pratinjau, dua hanya memberi katalog dan empat gagal. Hasil ini terpisah dari riwayat pengujian di bawah. Pengujian memakai mesin yang digunakan web dan CLI. Tidak ada tautan pribadi atau berkas pengguna dalam repositori.

| Layanan | Hasil putaran ini | Ukuran total (byte) |
| --- | --- | ---: |
| TikTok | Video dengan audio. Uji terpisah tautan pendek foto menghasilkan JPEG 816 x 1448 (135.114 byte) | 783.065 |
| Instagram | Video dengan audio. Contoh kedua ditolak HTTP 401 | 763.451 |
| YouTube | Shorts 72,201 detik. HTTP 403 pada percobaan pertama, berhasil saat diulang | 1.980.632 |
| Spotify | Katalog | - |
| Apple Music | Katalog | - |
| X / Twitter | HTTP 403 saat meminta metadata | - |
| SoundCloud | Terbaca | 1.744.161 |
| Pinterest | Terbaca | 3.236.862 |
| Facebook | Video tidak tersedia tanpa masuk pada contoh uji | - |
| Bandcamp | Terbaca | 9.009.943 |
| Pixiv | Gambar sumber | 503.926 |
| Douyin | Memerlukan sesi baru | - |
| Bilibili | Terbaca | 38.026.166 |
| RedNote | Gambar sumber | 4.808.298 |
| Reddit | Gambar sumber | 2.699.234 |
| Threads | JPEG 2560 x 1440 dari metadata pratinjau | 92.249 |
| TeraBox | Tautan media publik tidak tersedia | - |
| Weibo | Gambar sumber | 174.376 |

## Riwayat hingga 0.5.2

Bukti gabungan dari 0.3.0 hingga 0.5.2 mencakup sembilan contoh audio atau video, empat contoh gambar dari posting, satu JPG yang mungkin berupa pratinjau, dua katalog dan dua layanan yang masih terhambat. Pengujian 0.4.0 mengulang transfer Pixiv dan Reddit melalui mesin web dan CLI serta antarmuka Chromium. Hasil audio dan video berasal dari pengujian 0.3.0 dengan uji tambahan album Bandcamp di 0.5.2. Setiap baris berlaku untuk contoh yang diuji. Tabel ini tidak menunjukkan hasil transfer Android.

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
| Threads | JPG | [Posting tentang logo Instagram](https://www.threads.com/@mosseri/post/Db_AU3kFko7) menghasilkan JPG 1.080 x 1.080, 21.102 byte dari og:image. Gambar sesuai dengan topik unggahan tetapi belum ada bukti bahwa itu berkas asli atau seluruh isi posting. |
| Bandcamp | MP3 | Satu lagu 260,88 detik, 4.307.099 byte. Dua uji tambahan pada [Mouth Music oleh Holizna](https://holiznacc0.bandcamp.com/album/mouth-music) yang dibagikan dengan CC0 menghasilkan kedua MP3 dengan durasi 282,68 dan 280,30 detik. |
| Pixiv | PNG dan PDF | [Karya 91401059](https://www.pixiv.net/artworks/91401059) menghasilkan enam PNG dari daftar halaman asli, terbaca oleh Pillow dan FFprobe. CLI menghasilkan PDF enam halaman. Animasi Ugoira belum diuji. |
| Bilibili | MP4 | H.264 dan AAC, 554,12 detik, 38.026.166 byte. Terbaca setelah pengujian ulang dengan batas waktu lima menit. |
| Douyin | Terhambat | [Contoh kedua](https://www.douyin.com/video/7611489793444171048) tidak memuat alamat media publik yang dapat dibaca. Mesin video meminta sesi baru. [Contoh lanskap](https://www.douyin.com/video/7714860402451377994) tetap berada pada tahap pemuatan data video di Chromium. |
| RedNote | WebP dan PDF | [Galeri Gunung Baiyun](https://www.rednote.com/discovery/item/6a7193ca0000000033030395) menghasilkan 13 WebP masing-masing 1.080 x 1.440 piksel, total 4.808.298 byte. PDF hasil web dan CLI masing-masing memuat 13 halaman. Hanya gambar yang ditampilkan galeri, resolusi asli unggahan tidak diketahui. |
| Weibo | JPG | [Posting foto](https://m.weibo.cn/detail/4323047042991618) dari [contoh uji gallery-dl](https://github.com/mikf/gallery-dl/blob/master/test/results/weibo.py) menghasilkan satu foto dari jalur /large/ berukuran 1.334 x 750, 174.376 byte. SHA-256 cocok pada dua percobaan. Contoh video hanya menghasilkan JPG 770.260 byte. Contoh GIF mengembalikan ikon media hilang 8.308 byte. Mesin web dan CLI sekarang menolak ikon tersebut. |
| Reddit | JPG | [Posting Apollo 11](https://www.reddit.com/r/spaceporn/comments/15shqjg/) menghasilkan gambar sumber 5.500 x 5.500 piksel, 2.699.234 byte. Pemilihan HLS diuji dengan data buatan. |
| TeraBox | Terhambat | [Contoh berbagi](https://terabox.com/s/1afaHP7g_Yd1Dn0qLNM8AhQ) meminta verifikasi. [Pemutar video contoh](https://terabox.com/s/1AXq5MscFBUpwsLBfG5dKhA) hanya memuat 10 dari 40 detik. [API resmi](https://www.terabox.com/integrations/docs/chinese) memerlukan kredensial aplikasi. |

## Diagnostik 0.5.0

Pada Chromium, ke-18 situs mengembalikan status HTTP. Empat menjawab HTTP 200 dan 14 mengalihkan permintaan. Pada uji ulang, 17 merespons dan YouTube tidak terjangkau. Pemeriksaan ini memakai HEAD ke alamat tetap tanpa mengikuti pengalihan. Bento tidak mengirim tautan media atau sesi akun saat menjalankan diagnostik. Hasil memeriksa jaringan saja. Kemampuan mengunduh media harus diuji terpisah seperti di tabel.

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

Untuk memeriksa album Bandcamp, jalankan `node uji/unduh.mjs Bandcamp` di direktori uji terpisah dengan `BENTO_DIR` aktif. Skrip memeriksa jumlah lagu, format MP3 dan durasi setiap berkas terhadap daftar lagu album contoh dengan toleransi satu detik.

Untuk menguji foto Weibo, jalankan `node uji/unduh.mjs Weibo`. Uji ini membandingkan SHA-256 dengan berkas yang sudah diperiksa. Penggantian contoh melalui variabel lingkungan akan meminta pemeriksaan manual. Untuk menguji penolakan ikon pengganti, gunakan `BENTO_UJI_WEIBO=https://weibo.com/1758989602/LvBhm5DiP` dan folder kosong lain. Jika server mengirim ikon yang sama, laporan akan menyebutkan kegagalan pada tahap transfer.

Untuk menyatakan unduhan berhasil, periksa berkas hasil, durasi atau jumlah halaman, format, dan jumlah item terhadap sumber yang diizinkan. Untuk berkas langsung yang tidak dikonversi, bandingkan juga SHA-256. Gunakan contoh milik sendiri saat menguji sumber yang membutuhkan akun.
