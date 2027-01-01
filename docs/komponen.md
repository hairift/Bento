# Komponen dan distribusi

Lisensi MIT pada akar repositori mencakup kontribusi asli Bento. Ini bukan jaminan bebas kewajiban terhadap komponen lain. Periksa dan sertakan semua pemberitahuan yang berlaku untuk artefak yang benar-benar didistribusikan.

| Komponen | Kegunaan | Referensi |
| --- | --- | --- |
| Plus Jakarta Sans | Huruf antarmuka | [SIL OFL](https://github.com/tokotype/PlusJakartaSans) |
| Lucide | Ikon tindakan | [Lisensi ikon](https://lucide.dev/license) |
| pdf-lib | Pembuatan PDF | [Proyek dan lisensi](https://github.com/Hopding/pdf-lib) |
| PDF.js | Render halaman | [Apache 2.0](https://github.com/mozilla/pdf.js) |
| resvg-js | Render ikon saat penyiapan | [Repositori](https://github.com/thx/resvg-js) |
| yt-dlp | Analisis dan unduh media | [Daftar sumber](https://github.com/yt-dlp/yt-dlp/blob/master/supportedsites.md) |
| gallery-dl | CLI terpisah untuk foto Weibo di APK Lengkap dan ekstraktor eksternal di komputer | [Repositori](https://github.com/mikf/gallery-dl) |
| AndroidX WebKit | Inisialisasi WebView asinkron | [Dokumentasi](https://developer.android.com/jetpack/androidx/releases/webkit) |
| FFmpeg | Konversi lokal | [Ketentuan komponen](https://ffmpeg.org/legal.html) |
| youtubedl-android | Runtime Python dan alat media Android | [Repositori](https://github.com/yausername/youtubedl-android) |

## Foto Weibo di Android

APK Lengkap memuat gallery-dl 1.32.23 (GPL-2.0-only) sebagai program Python mandiri. Kode Python, metadata, dan lisensi paket ada di arsip ZIP dalam APK pada `res/raw/galeri`. Program dijalankan melalui proses terpisah. APK Ringan tidak memuat program ini. Lihat [daftar dependensi dan SHA-256](../android/galeri.txt) dan [skrip pengemasan](../android/galeri.py).

## Prarilis Android 0.5.1

[Atribusi dan inventaris komponen](https://github.com/hairift/Bento/releases/download/v0.5.1/LISENSI-KOMPONEN-0.5.1.txt) tersedia bersama APK. Pada varian Lengkap, libavutil dalam arsip arm64-v8a melaporkan GPL versi 3 atau lebih baru. Inventaris ini belum mencakup audit menyeluruh semua dependensi transitif dan arsitektur.

## Sebelum rilis produksi

1. Identifikasi semua paket transitif yang terbungkus APK dan arsip web. Periksa konfigurasi FFmpeg aktual, termasuk codec dan lisensinya.
2. Siapkan teks lisensi, atribusi serta sumber yang wajib disediakan untuk build terpilih. Catat asal dan versi setiap biner. Audit distribusi ini masih terbuka.
3. Uji pemasangan bersih, pembaruan bertanda tangan yang sama, ukuran halaman native, dan konsumsi memori pada perangkat nyata. Jangan mengunggah berkas debug sebagai rilis stabil.

## Usulan About GitHub

Pengunduh dan pengolah media berbahasa Indonesia untuk Android, web lokal, dan terminal. Kelola antrean, ubah format, dan buat PDF di perangkat sendiri.

## Mesin APK Lengkap

Gradle mengambil [yt-dlp 2026.12.12](https://github.com/yt-dlp/yt-dlp/releases/tag/2026.12.12) dan memeriksa SHA-256 sebelum pengemasan. Untuk perakitan tanpa jaringan, letakkan distribusi Python bernama yt-dlp di `android/build/mesin/res/raw/ytdlp` sebelum menjalankan Gradle. APK Ringan tidak memerlukannya.
