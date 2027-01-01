# Privasi Bento

Tanpa akun dan tanpa analitik bawaan. Saat menganalisis dan mengunduh, perangkat menghubungi sumber dan jaringan penyedia media. Pratinjau jarak jauh dapat memuat gambar dari host lain. Pencarian anime mengirim gambar pilihan ke [trace.moe](https://trace.moe). Periksa izin dan isi gambar lebih dulu.

Untuk galeri RedNote, Bento membuka Chromium lokal dengan profil sementara tanpa menggunakan akun peramban pribadi. Proses menyimpan hingga 12 daftar alamat gambar sementara di memori dan memakai ulang daftar selama paling lama dua menit. Saat pengguna membuka tautan posting, Bento dapat meminta data dari sematan Reddit atau halaman publik Pixiv. Permintaan gambar asli ke server Pixiv menyertakan alamat halaman karya sebagai referensi. Riwayat lokal dapat memuat tautan media sementara. Hindari membagikan basis data riwayat. Avatar profil TikTok dimuat dari jaringan penyedia saat tersedia.

Pada APK Lengkap, pilihan sumber Spotify, Apple Music atau TeraBox membuka situs luar setelah Anda memilih nama situs. Bento menyalin tautan ke papan klip tanpa parameter pelacakan. Tempel hanya jika Anda mengizinkan situs tersebut menerima tautan. Jangan gunakan tautan privat, data akun atau kode akses. Situs dapat melihat alamat IP dan menyimpan data peramban. Bento tidak meneruskan kuki, kata sandi atau tajuk otorisasi ke mesin transfer. Tautan unduh sementara bisa tersimpan dalam riwayat. Untuk foto Weibo, CLI lokal meminta data unggahan publik dengan sesi pengunjung terpisah.

Pemeriksaan jaringan dimulai saat Anda menekan tombol diagnostik. Bento mengirim HEAD ke 18 situs dari komputer atau perangkat. Alamat IP perangkat terlihat oleh situs yang dihubungi. Hasil hanya disalin saat Anda memilih Salin laporan.

Papan klip dibaca saat pengguna menekan Tempel atau mengaktifkan tempel otomatis dan membuka Beranda. Lembar bagikan Android menampilkan judul sebelum mengunduh. Diagnostik menghubungi 18 situs saat diminta. Pemeriksaan rilis menghubungi GitHub. Pencarian profil mengirim nama ke TikTok. Direktori nama pengguna menyusun tautan secara lokal. Membuka satu tautan menghubungi situs itu. Tombol Periksa 22 situs mengirim nama yang dimasukkan ke seluruh situs dalam daftar melalui permintaan HEAD tanpa mengikuti pengalihan. Menutup dialog menghentikan antrean baru. Permintaan yang sudah berjalan bisa selesai.

Peramban Android memuat situs eksternal tanpa antarmuka JavaScript milik Bento. Pemblokiran pelacak terbatas pada daftar domain. Jangan masukkan informasi sensitif. Konfigurasi gallery-dl opsional dapat berisi rahasia dan harus disimpan terpisah dari kode sumber. Tautan lengkap dapat memuat token pribadi. Hindari membagikan basis data, keluaran galat dan tangkapan layar tanpa memeriksanya.

Riwayat web dan CLI disimpan sebagai SQLite lokal. Pengaturan web tersimpan di penyimpanan peramban. Pada Android, riwayat ada di penyimpanan privat aplikasi dan media hasil unduhan masuk ke direktori publik. Kunci tampilan menggunakan PIN lokal dengan garam acak dan PBKDF2. Biometrik opsional memakai dialog sistem Android. Kunci ini tidak mengenkripsi berkas, tidak berlaku untuk CLI dan tidak menggantikan penguncian perangkat.

Menghapus riwayat tidak menghapus media. Hapus media melalui pengelola berkas jika diperlukan. Server web hanya mendengarkan alamat loopback. Jangan meneruskannya ke internet atau jaringan bersama.

## Sesi layanan opsional

Web lokal dan CLI dapat memakai berkas sesi Netscape yang Anda sediakan secara eksplisit untuk satu layanan. Contohnya, variabel `BENTO_SESI_REDDIT` menunjuk ke lokasi absolut berkas khusus Reddit di luar proyek. Variabel serupa tersedia untuk Douyin, RedNote, Instagram, Twitter, TikTok, Bilibili, YouTube, Facebook, Weibo, Pinterest dan SoundCloud. Gunakan nama layanan dalam huruf kapital. Hanya gunakan akun milik Anda dan media yang boleh disimpan.

Bento tidak membaca penyimpanan peramban. Mesin menerima salinan sementara agar perubahan sesi tidak menimpa berkas sumber. Salinan dihapus saat proses selesai atau gagal secara normal. Penghentian paksa komputer bisa menyisakan salinan di folder sementara sistem. Jangan mengunggah berkas sesi, basis data atau log mentah ke GitHub.
