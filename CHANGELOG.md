# Catatan perubahan

## 0.10.0

- Gunakan kolom tautan Android pada API 36 ke atas agar sentuhan dan pengetikan tidak perlu menunggu pemrosesan sentuhan Chromium. Abaikan pengulangan otomatis tombol cetak virtual sambil mempertahankan ketukan terpisah.

- Tambahkan mesin foto Weibo di APK Lengkap dengan pembatasan domain dan pemeriksaan jumlah foto.
- Pilih sumber luar dari kartu Spotify, Apple Music atau pesan gagal TeraBox. Tautan disalin tanpa parameter pelacakan. Pengguna memutuskan apakah akan menempelkannya di situs.
- Konfirmasi sumber dan nama berkas sebelum mengantrekan tautan unduh publik dari peramban.
- Kurangi perubahan ukuran kolom tautan saat jumlah baris tetap.

## 0.9.0

- Kenali foto tunggal di sematan Threads dan tautan media publik dari halaman berbagi TeraBox.
- Periksa foto Weibo melalui data unggahan publik di Android.
- Simpan informasi lagu Spotify dan Apple Music ke berkas teks di web atau Android.
- Jalankan CLI dengan `node src/cli.mjs`. Perintah `npm start` dan `bento` tetap sama.

## 0.5.2 - Pengembangan

- Memperbaiki nomor versi di bilah samping dan pengaturan agar keduanya mengikuti versi paket.
- Menampilkan prarilis pada pemeriksaan manual ketika belum ada rilis stabil. Instalasi otomatis CLI tetap khusus rilis stabil. Tautan APK harus sesuai dengan repositori, tag dan varian.
- Meminta papan ketik URL tanpa kapitalisasi atau koreksi otomatis di kolom tautan.
- Mencegah sentuhan pada layar pembuka mencapai WebView yang masih memuat halaman. Aplikasi terus memeriksa kesiapan sistem saat berada di depan.
- Menampilkan jumlah lagu publik dibandingkan dengan seluruh isi album Bandcamp jika hanya sebagian tersedia.

## 0.5.1 - Pratinjau

- Menambahkan pemeriksaan opsional halaman profil di 22 situs pada web dan Android. Empat permintaan berjalan bersamaan. Status halaman tidak menjamin nama bisa didaftarkan.

## 0.5.0 - Pratinjau lokal

- Menangani variasi MIME WAV agar berkas audio langsung tidak diberi akhiran .bin pada Android 12.
- Memperbaiki ikon berbentuk kotak di WebView lama.
- Memperbaiki kegagalan pemilihan bahasa di WebView 91 dan menyediakan pengganti untuk fungsi UUID dan batas waktu yang belum tersedia.
- Mendeteksi ikon media hilang Weibo yang sebelumnya dianggap unduhan berhasil di web dan CLI.
- Meminta gambar ulang WebView setelah jendela kembali mendapat fokus. Saat proses perender tidak merespons, Bento menampilkan pilihan untuk menunggu atau memuat ulang. Tampilan kembali otomatis jika proses pulih. Batas waktu tidak lagi membuang WebView yang masih memuat halaman.
- Mengganti diagnostik lintas situs dengan pemeriksaan HTTP melalui server lokal dan Android. Laporan membedakan pengalihan, pembatasan permintaan, masalah server dan koneksi yang gagal. Pengguna bisa mengulang atau menyalin hasil.
- Menampilkan hingga lima kandidat adegan dari trace.moe berdasarkan kemiripan, lengkap dengan episode bila tersedia dan rentang waktu. Ukuran gambar diperiksa sebelum pengiriman.

## 0.4.0 - Pratinjau lokal

- Menyimpan PDF ke berkas sementara agar Galeri hanya melihat hasil lengkap.
- Menambahkan pembaca galeri RedNote di web lokal dan CLI dengan Chromium. Pembaca mengurutkan gambar berdasarkan posisi di karusel dan membuang salinan di kedua ujungnya.

- Membaca album gambar Pixiv publik dan gambar dari sematan Reddit. Pemilih aliran HLS Reddit mencocokkan ID video dengan posting.
- Menambah dukungan alamat RedNote dan pembacaan metadata berkas yang diterbitkan sumber. Ketersediaan berkas tetap bergantung pada layanan.
- Menambahkan tiga koneksi untuk berkas langsung mulai 10 MiB pada kedua varian Android bila server mendukung rentang byte dan memberikan ETag kuat. Versi yang berubah tidak digabung.
- Menunda pemuatan WebView hingga fokus stabil dan menjeda antrean bila Android menghentikan layanan karena batas waktu.
- Menambahkan delapan palet terang dan gelap, avatar profil TikTok bila tersedia, pembuatan PDF dari riwayat dan pengurutan numerik foto.

## 0.3.0 - Pratinjau lokal

- Mengurangi pekerjaan saat berpindah layar Android, memindahkan operasi antrean ke utas pekerja dan menghentikan pemeriksaan berkala saat antrean kosong di Android.
- Menambah penggabungan foto ke PDF dan pemeriksaan berkas MediaStore yang hilang di Android.
- Menambah 11 pilihan bahasa untuk navigasi dan kontrol utama, dengan tata letak kanan ke kiri untuk Arab dan Kurdi Sorani.
- Menambahkan uji transfer nyata dengan FFprobe, versi dependensi Python yang dapat dipasang ulang dan dukungan sesi per layanan secara opsional.
- Menambahkan pemulihan unduhan CLI melalui `/resume` dan pemeriksaan SHA-256 sebelum memasang paket pembaruan melalui `/update --pasang`.

## 0.2.0 - Pratinjau lokal

- Android menampilkan maskot selama WebView dimuat secara asinkron. Tersedia pemilih folder, pemutar, lembar bagikan serta penelusuran media di varian Lengkap.
- Unduhan langsung di web dan CLI dapat dilanjutkan per bagian jika sumber mendukung rentang byte dengan penanda versi. Berkas di atas 10 MiB memakai tiga bagian.
- Menambah [pemeriksaan 18 layanan](docs/layanan.md), katalog musik, pembaca Bandcamp, profil TikTok, direktori nama dan dukungan gallery-dl opsional.
- Menyimpan konfigurasi CLI, menambah pemeriksaan rilis dan mempertahankan teks saat memadatkan PDF.

## 0.1.0 · Pratinjau lokal

- Menambahkan aplikasi web lokal, CLI dan dua varian APK Android untuk pengujian.
- Memperkenalkan maskot Bento, mode malam dengan percikan tinta dan delapan pilihan aksen.
- Menambahkan antrean, galeri, riwayat, favorit dan alat media.
- Menggunakan SQLite untuk berbagi riwayat antara web dan terminal.

Catatan pengembangan awal.
