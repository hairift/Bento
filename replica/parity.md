# Perbandingan Bento 0.2.0 dan Mori 4.10.0

Dari 66 kemampuan pada [matriks fitur](features.csv), 22 tersedia, 43 sebagian dan satu belum tersedia. Skor replica-diff adalah **65,9 dari 100**. Setiap baris parsial bernilai setengah. Skor ini mengukur cakupan implementasi, bukan persentase keberhasilan pengujian.

| Area | Skor | Batas utama |
| --- | ---: | --- |
| Platform | 50,0 | [11 analisis media, dua katalog, lima terhambat](../docs/layanan.md). Belum ada verifikasi menyeluruh per platform. |
| Aplikasi | 56,2 | Android debug dan web lokal. Belum ada iOS maupun sebelas bahasa dan RTL. |
| Unduhan | 73,5 | Album, kartu SD fisik dan pemulihan di latar belakang perlu pengujian lebih lanjut. |
| Koleksi | 75,0 | Belum ada verifikasi biometrik dan karusel dari layanan eksternal. |
| CLI | 75,0 | Pembaruan masih manual. Paralelisme berdasarkan tautan. |
| Alat | 77,3 | Pemeriksaan nama manual, statistik TikTok bergantung sumber dan deteksi aliran terbatas. |

## Bukti dan batas uji

- 22 tes Node lulus. Cakupan meliputi antrean, pola nama, katalog, konfigurasi CLI dan transfer berkas dengan respons normal, terputus atau tanpa dukungan rentang byte.
- Chromium menguji alur unduh video sintetis, favorit, pemutar, tujuh pengolah lokal, profil, direktori nama, tema dan PIN. PDF berisi gambar dan teks menyusut dari 357.317 byte menjadi sekitar 139 kB. Pembaca PDF masih menemukan teks aslinya.
- Android API 36 menampilkan maskot saat WebView dimuat. Sebelum pemuatan asinkron, Android melaporkan aplikasi tidak merespons saat menunggu fokus. Sesudah perubahan, kedua varian mencapai Beranda. Pada emulator yang sibuk, pembukaan pertama Lengkap membutuhkan sekitar satu menit dan pembukaan dingin berikutnya sekitar 19 detik.
- Dari lembar Bagikan, APK Lengkap menyimpan MP4 sintetis 60.006 byte melalui MediaStore dan memutarnya. SHA-256 sumber dan hasil sama, `f7ec7feaa83603cf3ef0f186788aeaf3ac5b81a320653b7088ac991c2f57bdbe`.
- Uji Android dilakukan pada rangkaian build debug 0.2.0. Verifikasi tanda tangan v2 lulus untuk kedua APK. Pengujian perangkat fisik ARM, peningkatan versi dengan kunci distribusi, perizinan komponen biner dan pengujian iOS belum selesai.

Lihat [galeri](../docs/galeri.md) dan [cara mengulang pengujian](../CONTRIBUTING.md). Untuk menghitung ulang skor gunakan `python parity.py replica/features.csv --markdown` dari skill replica-diff. Paket ini belum memenuhi persyaratan rilis penuh.

## Pengujian ulang APK terakhir

Pada API 36 dengan resolusi 1080 x 2340, Bento mencapai Beranda tanpa layar hitam. Saat membuka Alat dan Bagikan, dua proses dihentikan karena peristiwa perubahan fokus dan sentuhan tidak ditangani dalam lima detik. Salah satu kejadian berlangsung saat instalasi paket di komputer berjalan, dan satu lagi terjadi setelah pengujian paket. Emulator juga mencatat gangguan pada aplikasi lain. Belum ada bukti yang memastikan penyebabnya.

Pada 720 x 1560, perpindahan Alat ke Bagikan mempertahankan proses yang sama. Berkas MP4 yang diunduh ulang menghasilkan SHA-256 yang sama. Hasil ini belum menutup masalah pada resolusi awal. Skrip Android kemudian diperketat untuk memeriksa identitas proses, catatan ANR dan fokus dialog. Pemeriksaan tambahan ini belum diulang di emulator.
