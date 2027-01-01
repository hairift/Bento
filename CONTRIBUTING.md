# Panduan pengembang

Gunakan nama variabel, dokumentasi dan komentar berbahasa Indonesia. Pertahankan nama baku API dan antarmuka pustaka. Kerjakan perubahan kecil per cabang. Tambahkan uji untuk perubahan perilaku dan perbarui matriks perbandingan.

## Lingkungan

Gunakan Node.js 22.13+, npm, yt-dlp dan FFmpeg dari PATH. Jalankan `npm ci` dari akar proyek. Skrip `src/siapkan.mjs` menyiapkan ikon, font, pustaka PDF dan ikon Android. Folder vendor dihasilkan ulang dari lockfile.

## Android dari PowerShell

Untuk varian Lengkap, siapkan Python 3.11 dan pip. Jika perlu, atur BENTO_PYTHON ke lokasi Python. Gradle mengunduh paket sumber Python yang tercatat di android/galeri.txt pada build pertama lalu memeriksa SHA-256.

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
- `src/server.mjs` menangani HTTP lokal, streaming dengan byte range dan konversi.
- `src/mesin.mjs` mengatur SQLite, proses eksternal dan antrean.
- `src/cli.mjs` membaca argumen dan perintah interaktif.
- `android/src/main/` berisi WebView, penghubung Java, notifikasi dan layanan unduh. Folder ringan dan lengkap memilih mesin saat kompilasi.
- `uji/` berisi pengujian otomatis dan catatan verifikasi.

Jangan masukkan kunci, cookie, tautan privat, berkas media pribadi atau kode sumber proyek acuan ke dalam commit.


## Memeriksa pratinjau 0.2.0

Untuk pengujian integrasi, siapkan direktori kosong `.100x/contoh` di akar repositori. Contoh berikut hanya memakai pola dan bunyi sintetis.

```sh
ffmpeg -f lavfi -i testsrc=size=640x360:rate=24 -f lavfi -i sine=frequency=440 -t 2 -c:v libx264 -pix_fmt yuv420p -c:a aac .100x/contoh/uji.mp4
python -m http.server 8345 --bind 127.0.0.1 --directory .100x/contoh
```

1. Biarkan server contoh berjalan. Di terminal kedua jalankan Bento dengan `PORT=4174` dan `BENTO_DIR` yang kosong. Pasang Playwright, Chromium dan Pillow untuk Python.
2. Di terminal ketiga jalankan `python uji/layar.py`. Skrip menulis ulang gambar web dalam `docs/web`, menguji tujuh alat lokal, meminta profil publik TikTok dan menguji PIN pada profil peramban sementara.
3. Jalankan `python uji/pdf.py` untuk memeriksa teks PDF. Gunakan `python uji/diagnostik.py` untuk menghubungi 18 situs. Lihat [hasil layanan](docs/layanan.md) untuk analisis per URL.
4. Untuk Android, jalankan emulator uji kosong API 36 berukuran 1080 x 2340. Pilih serial lewat `ANDROID_SERIAL`, lalu jalankan `python uji/android.py`. Skrip memasang APK Lengkap debug dan memeriksa pembukaan, halaman Alat serta lembar Bagikan. Tekan Unduh pada emulator. Bandingkan hasil `adb shell sha256sum /sdcard/Download/Bento/uji-001.mp4` dengan hash sumber. Setelah selesai jalankan `adb reverse --remove tcp:8345` dan hentikan kedua server.

## Pengujian tambahan 0.3.0

- Jalankan `python uji/bahasa.py` dengan server Bento di port 4174. Chromium menguji pilihan bahasa, arah tulisan dan lebar Beranda serta Alat pada 360 dan 1280 piksel. Skrip menyimpan tiga gambar di `docs/web`.
- Jalankan `python uji/perpindahan.py` ketika Beranda pada emulator API 36 (1080 x 2340) sudah terbuka. Skrip melakukan tiga putaran Alat, Bagikan, kembali, dan Beranda. Selama pengujian, PID harus tetap sama, fokus jendela sesuai, gambar tidak kosong, dan tidak boleh ada ANR dari PID tersebut. Periksa gambar di `.100x/perpindahan` untuk memastikan isi halaman.
- Untuk uji instalasi, pakai emulator sementara tanpa akun atau data pribadi. Skrip `uji/android.py` mengaktifkan mode tetap menyala saat terhubung ke pengisi daya. Matikan emulator sementara setelah pengujian.
- Buat paket terminal dengan `npm pack` lalu periksa isinya sebelum distribusi. Untuk pemasangan melalui `/update --pasang`, rilis GitHub harus memiliki tag versi, paket `hairift-bento-VERSI.tgz` dan digest SHA-256 yang disediakan GitHub. Perintah ini hanya memperbarui CLI global, tidak mengubah direktori sumber web.

## Pengujian tambahan 0.4.0

Jalankan dari direktori proyek. Gunakan JDK 17. Uji JVM memakai data sintetis dan server HTTP lokal. Uji palet memerlukan Chromium Playwright dan web Bento di port 4174.

    javac -encoding UTF-8 -d .100x/ujijava android/src/main/java/id/hairift/bento/Kemajuan.java android/src/main/java/id/hairift/bento/Rentang.java uji/UjiRentang.java
    java -cp .100x/ujijava id.hairift.bento.UjiRentang
    python uji/palet.py

Uji emulator memakai kedua APK debug yang sudah dirakit. Siapkan emulator sementara tanpa data pengguna, atur ANDROID_SERIAL sesuai hasil adb devices, lalu jalankan perintah berikut.

    python uji/stabilitas.py

Untuk satu varian saja tambahkan argumen ringan atau lengkap. Uji mengamati proses serta log ANR, mengambil tangkapan layar, memeriksa perbedaan isi Beranda dan Alat, lalu menguji kembali ke aplikasi dari layar utama Android. Periksa hasil di .100x/stabilitas dan matikan emulator sementara setelah selesai. Hasil uji JVM tidak menggantikan pengujian transfer pada jaringan perangkat fisik.

Untuk menguji tiga contoh gambar publik dari antarmuka web, jalankan server di port 4174 dengan BENTO_DIR baru. Gunakan Python dengan Playwright, Chromium, Pillow dan PyMuPDF, lalu jalankan perintah berikut.

    python uji/posting.py

Uji ini memerlukan jaringan. Berkas hasil tidak dimasukkan ke repositori. Gunakan materi yang boleh diproses dan hindari membagikan ulang isi contoh tanpa izin.

## Pengujian 0.5.0

- Jalankan web pada port 4174. Perintah `python uji/diagnostik.py` memeriksa 18 respons dan memperbarui tangkapan layar diagnostik. Perintah `python uji/adegan.py` membuat ilustrasi lanskap sintetis dalam memori dan mengirimkannya ke trace.moe. Kedua pengujian memerlukan jaringan.
- Untuk menguji pembaruan paket, siapkan arsip versi lama dan versi saat ini. Skrip memakai direktori instalasi npm sementara dan respons GitHub simulasi. Dependensi npm harus tersedia dalam cache. Contoh perintah dari akar proyek adalah `node uji/naik-versi.mjs ../hasil-bento/hairift-bento-0.4.0.tgz ../hasil-bento/hairift-bento-0.5.0.tgz`.
- Variabel lingkungan `BENTO_PUTARAN` menentukan banyaknya putaran di uji stabilitas Android. Setiap bingkai hitam yang teramati membuat pengujian gagal dan disimpan untuk diagnosis. Pengambilan gambar berkala bisa melewatkan gangguan sesaat.

### Uji transfer Android dengan data sintetis

Gunakan emulator kosong khusus pengujian bernama `BentoVerifikasi31` atau `BentoVerifikasi36` dan APK Ringan debug. Tetapkan `ANDROID_SERIAL` ke serial emulator itu. Jangan gunakan perangkat pribadi untuk uji penghentian proses.

1. Jalankan `python -u uji/server_android.py` di terminal terpisah. Server hanya mendengarkan loopback pada port 8346.
2. Jalankan `python uji/transfer_android.py siapkan 1`. Masukkan tautan yang dicetak pada Beranda, analisis dan unduh. Gunakan nomor baru jika berkas sebelumnya masih ada.
3. Setelah transfer sebagian berjalan, jalankan `python uji/transfer_android.py putus 1`. Ini menghentikan paksa paket Ringan lalu membukanya kembali.
4. Pastikan status Dijeda. Lanjutkan dari Unduhan. Bandingkan posisi awal rentang HTTP dengan permintaan pertama untuk memastikan byte yang tersimpan digunakan lagi. Matikan layar selama transfer.
5. Setelah selesai jalankan `python uji/transfer_android.py periksa 1` untuk memeriksa SHA-256 hasil. Kecocokan berkas saja tidak membuktikan kelanjutan rentang.
6. Jalankan `python uji/transfer_android.py tutup` dan hentikan server uji.

### Pemeriksaan nama pengguna

Jalankan server lokal dengan `PORT=4174`. Perintah `python uji/nama.py` memakai respons simulasi. Opsi `--jaringan` mengirim nama contoh bento ke 22 situs dan memperbarui gambar di galeri. Uji ini memerlukan Chromium dari Playwright.

### Pemeriksaan rilis

Jalankan server dengan `PORT=4174`. Jalankan `python uji/rilis.py` untuk memeriksa tampilan versi, tombol APK, SHA-256 dan lebar dialog menggunakan respons simulasi. Opsi `--jaringan` memeriksa prarilis publik 0.5.1 dari versi pengembangan 0.5.2 dan hanya relevan selama belum ada rilis lebih baru.

Pada emulator khusus pengujian, `BENTO_UJI_INPUT=1` menambahkan ketukan dan pengetikan pada kolom tautan sebelum tes navigasi. Periksa tangkapan masukan secara visual untuk memastikan teks masuk. Resolusi yang didukung adalah 1080 × 2340 pada 420 dpi dan 720 × 1560 pada 280 dpi.
