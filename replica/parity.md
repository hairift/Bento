# Perbandingan Bento 0.3.0 dan Mori 4.10.0

Dari 66 kemampuan pada [matriks fitur](features.csv), 25 tersedia, 40 sebagian dan satu belum tersedia. Skor replica-diff naik dari 65,9 menjadi **68,2 dari 100**. Setiap baris parsial bernilai setengah. Angka ini mengukur cakupan fitur. Tingkat keberhasilan unduhan perlu diperiksa secara terpisah.

| Area | Skor | Hasil dan batas uji |
| --- | ---: | --- |
| Platform | 50,0 | [Sembilan contoh audio atau video, dua JPG, dua katalog dan lima terhambat](../docs/layanan.md). Satu contoh tidak mewakili semua jenis konten pada satu platform. |
| Aplikasi | 56,2 | Android debug dan web lokal. Sebelas bahasa untuk kontrol utama. Terjemahan belum menyeluruh dan iOS belum tersedia. |
| Koleksi | 75,0 | Belum ada verifikasi biometrik dan karusel dari layanan eksternal. |
| Alat | 77,3 | Pemeriksaan nama manual, statistik TikTok bergantung sumber dan deteksi aliran terbatas. |
| Unduhan | 79,4 | Antrean album dan pemulihan CLI diuji. Kartu SD fisik, pemulihan Android dan unduhan saat layar mati perlu diuji. |
| CLI | 83,3 | Tiga foto serentak menjadi PDF tiga halaman. Pembaruan diperiksa memakai simulasi pemasangan. Rilis publik belum tersedia. |

## Android

Versi sebelumnya mengalami dua kejadian aplikasi tidak merespons (ANR) saat berpindah layar. Versi 0.3.0 mengurangi pembaruan saat diam, memindahkan pekerjaan antrean dari utas antarmuka dan menyesuaikan cara menggambar layar pada emulator.

- Pemasangan bersih APK Lengkap di emulator Android API 36 x86_64 dengan RAM 2 GB dan layar 1080 x 2340 berhasil. Android mencatat 3.829 ms untuk membuka aktivitas dari keadaan dingin. Kesiapan isi WebView diperiksa melalui tangkapan layar terpisah.
- Uji Beranda, Alat, Bagikan dan kembali ke Beranda melewati tiga putaran tanpa ANR atau layar hitam pada titik pemeriksaan. Seluruh 13 pemeriksaan mencatat proses yang sama dengan PID 3130.
- Pada 0.2.0, SHA-256 video sintetis yang dibagikan sama dengan sumber. Pada 0.3.0 lembar Bagikan terbuka, tetapi transfer lewat lembar itu belum terverifikasi ulang.
- Tanda tangan debug v2 serta integritas arsip Lengkap dan Ringan lulus pemeriksaan. APK Ringan 0.3.0 dan perangkat fisik ARM belum diuji saat berjalan.

## Web dan CLI

- Seluruh 33 tes Node lulus. Antrean menahan tugas ke-21, memulihkan berkas yang hilang dalam album 24 berkas dan melanjutkan transfer CLI setelah proses dihentikan.
- Pemasangan lokal dari arsip npm ke direktori kosong berhasil. Perintah `/stats` membaca riwayat dan opsi `-p` membuat PDF dari gambar sintetis melalui HTTP lokal.
- Chromium menguji video sintetis, favorit, pemutar, tujuh pengolah lokal, tema dan PIN. PDF menyusut dari 357.317 menjadi 139.006 byte dengan teks masih terbaca. Sebelas bahasa diuji pada lebar 360 dan 1280 piksel, termasuk tata letak kanan ke kiri.
- Distribusi masih memerlukan peninjauan lisensi komponen biner serta penandatanganan produksi.

Lihat [galeri](../docs/galeri.md) dan [cara mengulang pengujian](../CONTRIBUTING.md). Untuk menghitung ulang skor gunakan `python parity.py replica/features.csv --markdown` dari skill replica-diff.
