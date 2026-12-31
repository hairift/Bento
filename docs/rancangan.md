# Rancangan Bento

## Alur utama

Pengguna menempel satu atau beberapa URL. Bento menampilkan sumber, judul, pilihan format dan ukuran bila tersedia. Pengguna menentukan hasil yang disimpan. Antrean tetap dapat dilihat dari halaman lain selama unduhan berjalan.

```mermaid
flowchart TD
    A[Beranda] --> B[Analisis]
    B --> C{Media ditemukan?}
    C -->|Tidak| D[Pesan dari sumber dan coba lagi]
    D --> B
    C -->|Ya| E[Judul dan kualitas]
    E --> F[Antrean]
    F --> G[Jeda atau batalkan]
    G -->|Lanjut| F
    F --> H[Galeri]
    H --> I[Putar atau buka berkas]
    F --> J[Riwayat dan favorit]
```

## Identitas

![Maskot dengan sumpit](../web/bento.svg)

Kotak merah berisi nasi, sayur dan tomat. Mata dan senyum ada pada kotak sehingga siluetnya tetap terbaca ketika diperkecil. Sumber vektor ada di [bento.svg](../web/bento.svg). Ikon Android dan web dihasilkan dari sumber yang sama oleh skrip persiapan. Bentuk awan, bukit dan burung tersimpan di HTML Beranda.

| Elemen | Nilai | Penggunaan |
| --- | --- | --- |
| Merah cabai | #D74124 | Tindakan utama |
| Kertas | #FCFBF8 | Latar terang |
| Arang | #171819 | Latar malam |
| Persik | #FFE5D2 | Bidang ilustrasi |
| Plus Jakarta Sans | 500–850 | Judul, petunjuk dan tombol |

Saya meninjau [koleksi pengelola unduhan Dribbble](https://dribbble.com/tags/download-manager) untuk mempelajari pemisahan kontrol dan informasi berkas. Di Bento, bilah samping desktop berubah menjadi lima tujuan di bawah layar ponsel. Pencarian dan filter tetap di halaman daftar. Ubah tema dari pojok kanan atas. Percikan menyebar dari pusat tombol, mengikuti video referensi. Pengaturan pengurangan gerakan melewati animasi.

## Aliran data

```mermaid
flowchart LR
    Web[Web] --> Lokal[HTTP loopback]
    Lokal --> Mesin[Mesin Node]
    CLI[Terminal] --> Mesin
    Mesin --> DB[(SQLite)]
    Mesin --> Proses[yt-dlp dan FFmpeg]
    Proses --> Disk[Direktori Bento]
    Android[WebView] --> Java[Penghubung Java]
    Java --> Layanan[Layanan unduhan]
    Layanan --> Media[MediaStore]
    Layanan --> Preferensi[Riwayat privat]
```

Server web tidak perlu dijalankan untuk Android. CLI dan web berbagi riwayat bila menggunakan direktori yang sama. Perangkat Android tidak menyinkronkan data ke komputer.
