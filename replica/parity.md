# Perbandingan Bento 0.4.0 dan Mori 4.10.0

Dari 66 kemampuan pada [matriks fitur](features.csv), 28 tersedia, 37 sebagian dan satu belum tersedia. Skor replica-diff naik dari 68,2 menjadi **70,5 dari 100**. Setiap baris parsial bernilai setengah. Angka ini mengukur cakupan fitur. Tingkat keberhasilan unduhan perlu diperiksa secara terpisah.

| Area | Skor | Hasil dan batas uji |
| --- | ---: | --- |
| Platform | 50,0 | [Sembilan contoh audio atau video, tiga unduhan gambar dari posting, dua JPG belum pasti, dua katalog dan dua terhambat](../docs/layanan.md). Satu contoh tidak mewakili semua jenis konten pada satu platform. |
| Aplikasi | 62,5 | Android debug dan web lokal. Sebelas bahasa untuk kontrol utama. Terjemahan belum menyeluruh dan iOS belum tersedia. |
| Koleksi | 75,0 | Belum ada verifikasi biometrik dan karusel dari layanan eksternal. |
| Alat | 77,3 | Pemeriksaan nama manual, statistik TikTok bergantung sumber dan deteksi aliran terbatas. |
| Unduhan | 82,4 | Antrean album dan pemulihan CLI diuji. Kartu SD fisik, pemulihan Android dan unduhan saat layar mati perlu diuji. |
| CLI | 91,7 | Album publik Pixiv menjadi PDF enam halaman. Pembaruan diperiksa memakai simulasi pemasangan. Rilis publik belum tersedia. |

## Perubahan yang sudah diuji pada 0.4.0

- Dua kali pengujian tautan posting Pixiv dan Reddit menghasilkan enam halaman gambar asli Pixiv dan satu gambar sumber Reddit. Uji CLI dan Chromium menghasilkan PDF enam halaman. Chromium juga memeriksa isi ketujuh gambar melalui alamat lokal Bento. Uji tambahan memastikan perintah /pdf dapat menggabungkan entri riwayat yang dipilih tanpa meminta berkas kembali.
- Galeri RedNote dari posting publik menghasilkan 13 gambar WebP dan PDF 13 halaman. Uji antarmuka web dan uji CLI sama-sama menghasilkan 13 halaman. Pembaca ini memerlukan Chromium dan Playwright pada komputer.
- Chromium menguji delapan palet dalam dua tema dengan memuat ulang pilihan. Lihat [galeri](../docs/galeri.md).
- Uji JVM untuk mesin Rentang pada Android menggunakan server lokal dan data sintetis sepanjang 10 MiB ditambah tujuh byte. Skenario normal, server yang mengabaikan rentang, tanpa ETag, transfer putus, perubahan versi dan pembatalan lulus. Uji ini tidak mencakup penulisan ke kartu SD maupun MediaStore.
- Uji awal Ringan mencatat ANR setelah 5.001 ms menunggu perubahan fokus dalam proses awal Chromium. Perbaikan menunda inisialisasi sampai antrean antarmuka dan fokus stabil.

## Hasil Android 0.4.0

Emulator API 36 x86_64 memakai RAM 2 GB dan layar 1080 x 2340. Saat uji pertama setelah perbaikan waktu inisialisasi, layar Ringan sempat hitam setelah berpindah dari Alat. Layar perangkat tetap menyala. Android mencatat ANR System UI pada rentang waktu itu. Setelah kembali dari layar utama Android, isi Beranda terlihat lagi dengan PID yang sama. Penyebab layar hitam belum dipastikan.

Pada pengulangan terakhir di emulator yang sama, setiap varian melewati tiga putaran Beranda, Alat, Beranda, layar utama Android dan kembali. Seluruh 20 pemeriksaan berhasil. Tidak ada catatan ANR atau crash untuk kedua proses selama putaran tersebut.

| Varian debug | PID | Waktu aktivitas dibuka dari keadaan dingin | Pemeriksaan |
| --- | ---: | ---: | ---: |
| Ringan | 4360 | 2.341 ms | 10/10 |
| Lengkap | 4796 | 13.702 ms | 10/10 |

Waktu di atas berasal dari laporan Android untuk aktivitas. Pemuatan isi WebView berlanjut setelah aktivitas terbuka. Tanda tangan debug v2 kedua APK terverifikasi. Transfer album melalui APK, perangkat fisik ARM dan pembaruan distribusi belum diuji.

## Riwayat Android 0.3.0

Versi sebelumnya mengalami dua kejadian aplikasi tidak merespons (ANR) saat berpindah layar. Versi 0.3.0 mengurangi pembaruan saat diam, memindahkan pekerjaan antrean dari utas antarmuka dan menyesuaikan cara menggambar layar pada emulator.

- Pemasangan bersih APK Lengkap di emulator Android API 36 x86_64 dengan RAM 2 GB dan layar 1080 x 2340 berhasil. Android mencatat 3.829 ms untuk membuka aktivitas dari keadaan dingin. Kesiapan isi WebView diperiksa melalui tangkapan layar terpisah.
- Uji Beranda, Alat, Bagikan dan kembali ke Beranda melewati tiga putaran tanpa ANR atau layar hitam pada titik pemeriksaan. Seluruh 13 pemeriksaan mencatat proses yang sama dengan PID 3130.
- Pada 0.2.0, SHA-256 video sintetis yang dibagikan sama dengan sumber. Pada 0.3.0 lembar Bagikan terbuka, tetapi transfer lewat lembar itu belum terverifikasi ulang.
- Tanda tangan debug v2 serta integritas arsip Lengkap dan Ringan lulus pemeriksaan. APK Ringan 0.3.0 dan perangkat fisik ARM belum diuji saat berjalan.

## Web dan CLI

- Seluruh 45 tes Node lulus. Antrean menahan tugas ke-21, memulihkan berkas yang hilang dalam album 24 berkas dan melanjutkan transfer CLI setelah proses dihentikan.
- Pemasangan lokal dari arsip npm 0.4.0 ke direktori kosong berhasil. Perintah `/stats` membaca satu entri selesai dan `/pdf 1` membuat ulang PDF enam halaman dari riwayat Pixiv. Setelah perubahan simpan PDF, instalasi baru dari paket akhir menghasilkan 13 halaman dari riwayat RedNote.
- Pada 0.3.0, Chromium menguji video sintetis, favorit, pemutar, tujuh pengolah lokal, tema dan PIN. PDF menyusut dari 357.317 menjadi 139.006 byte dengan teks masih terbaca. Sebelas bahasa diuji pada lebar 360 dan 1280 piksel, termasuk tata letak kanan ke kiri.
- Distribusi masih memerlukan peninjauan lisensi komponen biner serta penandatanganan produksi.

Lihat [galeri](../docs/galeri.md) dan [cara mengulang pengujian](../CONTRIBUTING.md). Untuk menghitung ulang skor gunakan `python parity.py replica/features.csv --markdown` dari skill replica-diff.
