# Catatan perubahan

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
