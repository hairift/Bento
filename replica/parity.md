# Perbandingan Bento dan Mori 4.10.0

**Belum layak dirilis sebagai pengganti penuh.** Dari 66 kemampuan wajib di [matriks](features.csv), 14 tercatat tersedia, 41 sebagian dan 11 belum tersedia. Skor replica-diff **52,3/100** memberi setengah nilai pada baris parsial. Ini ukuran cakupan implementasi berdasarkan inventaris README. Ini bukan tingkat keberhasilan unduhan atau persentase pengujian yang lulus. Satu baris bisa mencakup lebih dari satu tindakan.

| Area | Skor | Hal yang masih berbeda |
| --- | ---: | --- |
| 18 platform | 36,1 | 13 ekstraktor terdeteksi, lima integrasi belum tersedia |
| Aplikasi | 50,0 | Android debug tersedia, iOS belum ada |
| Terminal | 50,0 | Perintah teks dan PDF sudah ada, pembaruan belum ada |
| Alat | 59,1 | Belum ada pemantau aliran, pengecekan nama pengguna, profil TikTok |
| Unduhan | 61,8 | Belum ada pembagian byte otomatis dan pemulihan album yang teruji |
| Koleksi | 66,7 | Kunci dan sebagian kontrol berbeda per perangkat |

## Bukti yang tersedia

- Web, CLI, dan Android mengunduh MP4 sintetis dari HTTP loopback. SHA-256 sumber dan hasil web serta Android adalah `f7ec7feaa83603cf3ef0f186788aeaf3ac5b81a320653b7088ac991c2f57bdbe`. Android menggunakan penerusan port ADB untuk pengujian saja.
- Analisis video [Big Buck Bunny](https://www.youtube.com/watch?v=aqz-KE-bpKQ) melalui mesin web membaca judul serta tinggi 144, 240, 360, 480, 720, 1080, 1440 dan 2160 piksel. Pengujian ini tidak mengunduh video.
- yt-dlp 2026.07.04 menampilkan ekstraktor generik atau khusus untuk 13 dari 18 nama dalam inventaris. Dukungan tipe unggahan, wilayah, autentikasi, audio terpisah dan ketersediaan sesaat dapat berbeda. Tidak ada klaim semua media bebas tanda air.
- Sembilan tes Node lulus. Termasuk pembatalan dan pelanjutan, integritas byte, nomor urut setelah penghapusan, dan dua foto menjadi dua halaman. Verifikasi mutasi awal tidak menangkap semua cacat yang disisipkan. Uji salinan yang sengaja mengubah status selesai menjadi gagal menghasilkan kegagalan yang diharapkan.
- Playwright menghasilkan berkas untuk tujuh alat lokal. Uji PIN menolak PIN salah dan membuka Galeri dengan PIN benar. Pencarian anime, biometrik, akses eksternal dan pembaruan publik belum diuji.
- APK debug kedua varian terpasang di emulator x86_64 Android 16. Satu peluncuran awal varian lengkap mengalami ANR saat memori sistem rendah. Peluncuran berikutnya berhasil. Perangkat fisik ARM dan iOS belum diuji.

## Perilaku dan tampilan

| Alur | Acuan | Keputusan Bento |
| --- | --- | --- |
| Tempel | Membaca papan klip otomatis | Baca lewat tindakan Tempel untuk menjaga privasi |
| Bagikan | Lembar penyimpanan cepat Android | Langsung mengisi kolom Beranda. Masih perlu analisis |
| Riwayat | Data di aplikasi | CLI dan web memakai basis data yang sama pada komputer |
| Galeri | Pemutar di aplikasi | Web memakai pemutar sendiri. Android meneruskan ke aplikasi pemutar |
| Perubahan tema | Tema gelap dan terang | Percikan tinta, mengikuti opsi pengurangan gerakan |
| Berkas hilang | Dapat membersihkan entri | Web dapat membersihkan entri. Android masih menyimpan URI |

Tidak ada skor piksel atau selisih tata letak. Aplikasi acuan tidak dijalankan dengan profil dan keadaan yang sama. Gambar promosi acuan bukan pasangan uji yang sebanding. Sasaran desain pengguna adalah identitas baru. [Lihat galeri asli Bento](../docs/galeri.md).

## Lima prioritas selanjutnya

1. Uji matriks platform dengan media milik tim dan pisahkan hasil per jenis unggahan, termasuk daftar putar dan karusel.
2. Tambahkan penyedia resmi yang mengizinkan pengunduhan. Tandai sumber yang hanya menyediakan pratinjau atau metadata.
3. Selesaikan pengujian Android pada perangkat fisik, pemulihan setelah proses mati, kartu SD serta pembaruan paket bertanda tangan.
4. Buat target iOS dan uji berbagi, penyimpanan, pemutar dan izin di Xcode.
5. Lengkapi alat, bahasa, diagnostik, CLI dan audit lisensi biner sebelum menyiapkan rilis.

Jalankan `python parity.py replica/features.csv --markdown` dengan skrip replica-diff untuk menghitung ulang skor dan daftar kekurangan.

## Catatan pengujian perangkat

Dua varian berhasil dipasang pada emulator API 36. Pengujian dengan RAM emulator 1,5 GB menunjukkan proses awal lambat dan layar hitam, sehingga perangkat bermemori rendah belum dapat direkomendasikan. Tanda tangan debug v2 diverifikasi dengan apksigner. ABI yang dikemas pada varian lengkap adalah arm64-v8a, armeabi-v7a, x86, dan x86_64. Build sumber saat ini menargetkan API 36 dengan minimum API 29. Hasil ini tidak menjamin setiap kombinasi perangkat dapat menjalankannya.

Pada uji ulang paket lengkap akhir dengan konfigurasi emulator standar, pemasangan berhasil tetapi pembukaan pertama melewati batas waktu dan menampilkan layar hitam. Setelah keluar dan membuka ulang aplikasi, Beranda tampil dan ketukan ke halaman Alat berhasil. Penyebab awal belum dipastikan. Pengujian unduhan dengan perbandingan SHA-256 dilakukan pada iterasi sebelum penambahan kunci tampilan.
