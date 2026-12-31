# Panduan pengembang

Gunakan nama variabel, dokumentasi dan komentar berbahasa Indonesia. Pertahankan nama baku API dan antarmuka pustaka. Kerjakan perubahan kecil per cabang. Tambahkan uji untuk perubahan perilaku dan perbarui matriks perbandingan.

## Lingkungan

Gunakan Node.js 22.13+, npm, yt-dlp dan FFmpeg dari PATH. Jalankan `npm ci` dari akar proyek. Skrip `siapkan.mjs` menyiapkan ikon, font, pustaka PDF dan ikon Android. Folder vendor dihasilkan ulang dari lockfile.

## Android dari PowerShell

Pasang JDK 17, Android SDK Platform 36 dan Build Tools 36. Tentukan ANDROID_HOME. Setelah npm ci, jalankan

```powershell
Set-Location android
.\gradlew.bat assembleRinganDebug assembleLengkapDebug
adb install -r build/outputs/apk/lengkap/debug/Bento-lengkap-debug.apk
```

Pada Linux atau macOS gunakan `sh gradlew`. Varian Ringan memiliki ID paket berbeda sehingga keduanya dapat dipasang bersamaan. Debug hanya untuk pengujian. Sebelum distribusi, buat build release yang ditandatangani kunci pemilik di luar repositori, simpan kunci untuk pembaruan dan verifikasi dengan apksigner. Periksa ABI, dukungan ukuran halaman, lisensi biner, pengujian perangkat fisik dan peningkatan dari versi sebelumnya.

## Pengujian

Jalankan `npm test`. Uji mesin membuka server loopback sementara dan membandingkan byte hasil. Untuk membuat ulang galeri web, gunakan profil data uji baru, Python dengan Playwright dan Chromium, lalu sediakan video uji berizin bernama uji.mp4 di server berkas lokal port 8345. Jalankan Bento dengan PORT 4174 dan direktori BENTO_DIR terpisah. Buat folder .100x untuk hasil sementara lalu jalankan `python uji/layar.py`. Skrip menulis ulang galeri docs/web.

## Struktur

- `web/` berisi tampilan, navigasi, tema, logika nama dan alat.
- `server.mjs` menangani HTTP lokal, streaming dengan byte range dan konversi.
- `mesin.mjs` mengatur SQLite, proses eksternal dan antrean.
- `cli.mjs` membaca argumen dan perintah interaktif.
- `android/src/main/` berisi WebView, penghubung Java, notifikasi dan layanan unduh. Folder ringan dan lengkap memilih mesin saat kompilasi.
- `replica/` berisi inventaris pekerjaan dan hasil perbandingan.

Jangan masukkan kunci, cookie, tautan privat, berkas media pribadi atau kode sumber proyek acuan ke dalam commit.
