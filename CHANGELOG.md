# Catatan perubahan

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

Belum diterbitkan. Lihat [matriks fitur](replica/features.csv) untuk batas setiap fungsi.
