<p align="center"><img src="web/bento.svg" alt="Bento" width="138"></p>

<h1 align="center">Bento</h1>
<p align="center">Simpan media dari tautan dan olah berkas di perangkat sendiri.</p>
<p align="center"><img alt="Versi 0.5.1 pratinjau" src="https://img.shields.io/badge/versi-0.5.1_pratinjau-d74124"> <img alt="Kode MIT" src="https://img.shields.io/badge/kode-MIT-426b52"> <img alt="Android 10 ke atas" src="https://img.shields.io/badge/Android-10%2B-426b52"></p>

## Unduh Android

| Pilih varian | Ukuran | Kegunaan |
| --- | ---: | --- |
| [Unduh Lengkap 0.5.1](https://github.com/hairift/Bento/releases/download/v0.5.1/Bento-0.5.1-lengkap-debug.apk) | 208 MB | Mengunduh dari halaman yang didukung, mengolah video dan mengekstrak audio |
| [Unduh Ringan 0.5.1](https://github.com/hairift/Bento/releases/download/v0.5.1/Bento-0.5.1-ringan-debug.apk) | 4,5 MB | Menyimpan berkas dari tautan langsung |

Keduanya memerlukan Android 10 atau lebih baru dan dapat dipasang berdampingan. APK memakai **tanda tangan debug** untuk pengujian. Simpan salinan data sebelum berpindah ke paket dengan sertifikat berbeda. [Catatan prarilis](https://github.com/hairift/Bento/releases/tag/v0.5.1) · [SHA-256](https://github.com/hairift/Bento/releases/download/v0.5.1/SHA256SUMS-0.5.1.txt) · [Atribusi](https://github.com/hairift/Bento/releases/download/v0.5.1/LISENSI-KOMPONEN-0.5.1.txt)

**Status pengujian.** Kedua APK 0.5.1 lulus dua putaran navigasi di emulator Android 12 (API 31). Di emulator Android API 36, Ringan pernah berhenti merespons saat menerima input dan saat kehilangan fokus. Perangkat fisik ARM belum diuji. Paket iOS belum tersedia. Periksa [hasil uji 18 layanan](docs/layanan.md) dan [perbandingan fitur](replica/parity.md).

Cabang utama memuat pengembangan 0.5.2. Versi ini dapat menampilkan prarilis melalui Cek pembaruan jika belum ada rilis stabil. Di 0.5.1, gunakan tautan unduhan di atas atau buka menu Periksa rilis.

![Beranda web](docs/web/beranda.png)

<p align="center"><img alt="Beranda Android" width="28%" src="docs/android/beranda.png"> <img alt="Alat Android" width="28%" src="docs/android/alat.png"> <img alt="Mode gelap" width="28%" src="docs/android/malam.png"></p>

[Galeri](docs/galeri.md) · [Panduan pengembang](CONTRIBUTING.md) · [Privasi](PRIVACY.md) · [Perubahan](CHANGELOG.md) · [Rancangan](docs/rancangan.md)

## Mulai dari web

Pasang Node.js 22.13 atau yang lebih baru, [yt-dlp](https://github.com/yt-dlp/yt-dlp) dan [FFmpeg](https://ffmpeg.org/). Pastikan perintah `yt-dlp --version`, `ffmpeg -version` dan `ffprobe -version` bisa berjalan di terminal. Dari folder proyek, jalankan

```sh
python -m venv .venv
python -m pip --python .venv install -r requirements.txt
npm ci
npm start
```

Gunakan Python 3.11 dan pip 22.3+ untuk membuat lingkungan terpisah berisi yt-dlp dan [gallery-dl](https://github.com/mikf/gallery-dl). Bento mendahulukan program dalam `.venv` di akar proyek. Jika perlu, isi `BENTO_YTDLP` dan `BENTO_GALERI` dengan lokasi program masing-masing. Bento mengabaikan konfigurasi bawaan. Untuk sumber yang memerlukan akun, `BENTO_GALERI_KONFIG` bisa menunjuk ke berkas konfigurasi lokal tepercaya milik Anda. Jangan menyimpan token dalam repositori.

Untuk membaca album RedNote di web lokal atau CLI, jalankan `.venv\Scripts\python.exe -m playwright install chromium` di Windows atau `.venv/bin/python -m playwright install chromium` di Linux dan macOS. Jika CLI dipasang dari paket npm, arahkan `BENTO_PYTHON` ke Python yang memiliki Playwright. Gunakan tautan lengkap posting publik seperti `https://www.rednote.com/discovery/item/6a7193ca0000000033030395`. Opsi `-p` membuat PDF. Pembaca ini tidak tersedia di APK.

Buka [Bento lokal](http://127.0.0.1:4173). Biarkan terminal terbuka selama mengunduh. Tekan Ctrl+C setelah selesai. Jika port sudah dipakai, tetapkan variabel lingkungan `PORT` ke port kosong.

1. Tempel satu tautan atau beberapa tautan, masing-masing pada baris baru dengan Shift+Enter. Klik **Analisis**.
2. Periksa judul dan pilih kualitas yang disediakan sumber. Pilih MP3 untuk mengambil audio. Klik **Unduh** di tiap hasil yang diinginkan.
3. Buka **Unduhan** untuk melihat kemajuan, menjeda atau melanjutkan. Pada **Galeri**, pilih ikon folder untuk meninjau berkas dan menyimpan salinannya.

Berkas dan basis data SQLite tersimpan di `~/Downloads/Bento`. Atur `BENTO_DIR` sebelum menjalankan CLI dan server untuk mengganti direktori induk. Setiap unduhan memiliki subfolder sendiri. Menghapus entri riwayat tetap menyisakan berkas. Gunakan proses yang memulai unduhan untuk menjeda atau membatalkannya.

## Android

Varian **Lengkap** menggunakan yt-dlp dan FFmpeg di perangkat. Varian **Ringan** menerima URL berkas langsung, misalnya MP4, JPG, atau PDF. Versi Ringan tidak menyertakan alat video dan audio. Keduanya memerlukan Android 10 atau lebih baru dan WebView terkini. Lihat [cara membuat APK](CONTRIBUTING.md).

Bagikan teks dari aplikasi lain ke Bento atau tempel URL di Beranda. Berikan izin notifikasi bila ingin melihat kemajuan dari luar aplikasi. Hasil ditulis ke Unduhan/Bento melalui MediaStore. Pilih folder lain melalui Pengaturan untuk menyimpan hasil berikutnya di kartu SD. Ketuk dua kali di sisi pemutar untuk mencari posisi. Lembar bagikan menyediakan pilihan nama dan kualitas, serta analisis lanjutan di Beranda. Untuk alat video Android, batas masukan saat ini 24 MB. Gunakan web lokal untuk video yang lebih besar.

## Terminal

```sh
node cli.mjs
node cli.mjs "URL_MEDIA"
node cli.mjs "URL_MEDIA" -a
node cli.mjs "URL_FOTO_1" "URL_FOTO_2" -p
node cli.mjs "URL_MEDIA" --tinggi 720
node cli.mjs "URL_PERTAMA" "URL_KEDUA"
```

Opsi `-p` menyusun foto JPG, PNG atau WebP yang selesai diunduh menjadi satu PDF di subfolder pertama. Ganti setiap URL dengan tautan yang boleh diunduh. Jalankan `npm link` bila ingin memakai perintah `bento` dari direktori lain. Tidak perlu menerbitkan paket ke npm.

| Perintah interaktif | Fungsi |
| --- | --- |
| /history | Nomor, status dan judul |
| /resume 2 | Lanjutkan entri kedua yang dijeda, gagal atau dibatalkan |
| /play 2 | Buka berkas pertama entri kedua |
| /delete 2 | Lepas entri kedua dari riwayat |
| /resume 2 -p | Lanjutkan unduhan dan buat PDF dari foto yang selesai |
| /pdf 2 1 | Gabungkan foto dari entri kedua lalu pertama tanpa mengunduh ulang |
| /stats | Jumlah entri dan hasil selesai |
| /config | Tampilkan lokasi dan pengaturan tersimpan |
| /config batas 4 | Jalankan hingga empat tugas sekaligus |
| /config pola {title}-{num} | Ubah pola nama unduhan berikutnya |
| /config kualitas 720 | Pilih batas tinggi, `auto` atau `mp3` |
| /update | Baca catatan dan tautan rilis stabil atau prarilis jika belum ada rilis stabil |
| /update --pasang | Pasang versi CLI stabil lebih baru secara global bila paket resmi dan SHA-256 tersedia |
| /clear | Bersihkan terminal |
| /keluar | Tutup sesi |

Gunakan panah atas dan bawah pada terminal interaktif untuk memilih perintah. Konfigurasi CLI tersimpan di SQLite. Opsi `-a` atau `--tinggi` mengesampingkan nilai bawaan untuk satu perintah.

## Alat

| Alat | Pilihan |
| --- | --- |
| Kompres video | Tinggi 480, 720, 1080 piksel dengan bitrate, preset dan opsi tanpa suara |
| Ekstrak audio | WAV atau MP3 |
| Konversi gambar | PNG, WebP, JPEG, batas lebar dan mutu JPEG/WebP |
| Gambar ke PDF | Ukuran asli atau A4 |
| Ubah FPS | 15, 24, 30 atau 60 bingkai per detik |
| PDF ke gambar | Setiap halaman menjadi PNG atau JPEG |
| Kompres PDF | Tiga tingkat kompresi JPEG RGB. Teks dan vektor dipertahankan. Jika hasil lebih besar, berkas asli dikembalikan |
| Cari adegan anime | Gambar dikirim ke trace.moe saat menekan Proses |
| Profil TikTok | Nama serta statistik bila tersedia untuk publik |
| Periksa nama pengguna | Tautan lokal dan pemeriksaan opsional 22 halaman profil secara paralel. Hasil HTTP tidak memastikan nama tersedia |
| Telusuri media | Android Lengkap mendeteksi tautan media dan memblokir sejumlah pelacak |

Simpan hasil dengan mengeklik nama berkas setelah proses selesai. Pada web, konversi video dan audio memakai FFmpeg lokal. Alat gambar dan PDF berjalan di peramban.

## Riwayat dan privasi

Aktifkan **Kunci tampilan** di Pengaturan untuk melindungi Galeri, Riwayat atau keduanya dengan PIN 6–12 angka. Biometrik bersifat opsional pada Android. Kunci ini hanya berlaku di antarmuka Bento dan tidak mengenkripsi berkas. Pengaturan juga menyediakan navigasi kaca. Di Riwayat, tandai beberapa entri untuk dihapus atau gunakan pembersihan berkas hilang. Di Android pemeriksaan dibatasi pada MediaStore agar riwayat kartu SD yang sedang dilepas tidak ikut dihapus.

## Bahasa

Pilih bahasa dari Pengaturan. Halaman akan dimuat ulang dan pilihan disimpan pada perangkat. Navigasi, judul alat dan status tersedia dalam bahasa Indonesia, Inggris, Spanyol, Rusia, Tagalog, Hindi, Mandarin sederhana, Korea, Jepang, Arab dan Kurdi Sorani. Dua bahasa terakhir memakai tata letak kanan ke kiri. Dialog sistem, beberapa pesan dan petunjuk alat belum diterjemahkan sepenuhnya.

## Pengaturan dan pemecahan masalah

Gunakan pola seperti `{platform}-{date}-{num}-{title}`. Variabel lain adalah `{time}` dan `{quality}`. Nomor naik per nama host. Pilih satu hingga dua puluh pekerjaan bersamaan. Mulai dengan tiga agar perangkat tetap responsif.

- Jika analisis gagal, pastikan URL publik masih aktif dan perangkat terhubung. Beberapa situs membatasi akses, memerlukan login atau mengubah struktur halaman.
- Jika MP3 gagal, periksa FFmpeg dan FFprobe. Pada Android gunakan varian Lengkap.
- Jika paket ditolak, periksa versi Android, ruang penyimpanan, kecocokan ABI dan sertifikat versi sebelumnya. Jangan menghapus data aplikasi untuk mencoba pembaruan tanpa cadangan.
- Jika tema berganti seketika, cek pengaturan pengurangan gerakan dan dukungan View Transitions pada WebView atau peramban.

## Lisensi

Kode dan ilustrasi asli Bento menggunakan [MIT](LICENSE). Dependensi memiliki syarat distribusi sendiri. [Catatan komponen](docs/komponen.md) merinci pemeriksaan sebelum publikasi. Gunakan media milik sendiri atau yang diizinkan pemiliknya.
