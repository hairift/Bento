# Privasi Bento

Tanpa akun dan tanpa analitik bawaan. Saat menganalisis dan mengunduh, perangkat menghubungi sumber dan jaringan penyedia media. Pratinjau jarak jauh dapat memuat gambar dari host lain. Pencarian anime mengirim gambar pilihan ke [trace.moe](https://trace.moe). Periksa izin dan isi gambar lebih dulu.

Papan klip dibaca saat pengguna menekan Tempel. Tautan yang dibagikan ke Android akan muncul di kolom masukan. Tautan lengkap dapat memuat token pribadi. Hindari membagikan basis data, keluaran galat dan tangkapan layar tanpa memeriksanya.

Riwayat web dan CLI disimpan sebagai SQLite lokal. Pengaturan web tersimpan di penyimpanan peramban. Pada Android, riwayat ada di penyimpanan privat aplikasi dan media hasil unduhan masuk ke direktori publik. Kunci tampilan menggunakan PIN lokal dengan garam acak dan PBKDF2. Biometrik opsional memakai dialog sistem Android. Kunci ini tidak mengenkripsi berkas, tidak berlaku untuk CLI dan tidak menggantikan penguncian perangkat.

Menghapus riwayat tidak menghapus media. Hapus media melalui pengelola berkas jika diperlukan. Server web hanya mendengarkan alamat loopback. Jangan meneruskannya ke internet atau jaringan bersama.

