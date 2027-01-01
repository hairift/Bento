# Perbandingan Bento 0.8.0 dan Mori 4.10.0

Dari 66 kemampuan pada [matriks fitur](features.csv), 35 tersedia, 30 sebagian dan satu belum tersedia. Skor replica-diff menjadi **75,8 dari 100**. Setiap baris parsial bernilai setengah. Angka ini mengukur cakupan fitur. Tingkat keberhasilan unduhan perlu diperiksa secara terpisah.

## Perubahan 0.8.0

Pada emulator Android 12 API 31, 12 dari 18 contoh menghasilkan media terbaca dengan satu kali tekan Unduh. Contoh tambahan Facebook berhasil sehingga ada **13 layanan** dengan setidaknya satu unduhan terbaca. X menggunakan contoh baru. Weibo dan TeraBox gagal di Android. [Lihat hasil per layanan](https://github.com/hairift/Bento/blob/main/docs/layanan.md#android-lengkap-080).

Setelah dua respons 503, transfer uji dilanjutkan otomatis. Pembatalan dari notifikasi tetap tercatat setelah aplikasi dibuka ulang. Sebanyak 65 tes Node dan tes pemulihan JVM lulus. Pemeriksa pembaruan web mengenali prarilis 0.8.0 langsung dari GitHub.

Pada emulator API 31 dan 36, kedua varian lulus satu putaran navigasi tanpa ANR atau crash proses Bento dan tanpa bingkai hitam pada sampel. Uji pertama API 36 kehilangan fokus karena dialog ANR Pixel Launcher dan System UI. Saat uji diulang, waktu pembukaan aktivitas tercatat 4.468 ms untuk Lengkap dan 5.257 ms untuk Ringan. Angka ini tidak mengukur kesiapan seluruh halaman.

Pada kedua varian API 36, input otomatis ADB segera setelah fokus menghasilkan `beento` saat mengirim `bento`. Pada Lengkap, tautan uji terbaca utuh setelah keyboard siap. Periksa tautan sebelum menekan Analisis. Pengujian 18 layanan dilakukan pada API 31.

Penanda dibaca kini disimpan per entri. Uji Chromium memverifikasi pilihan jamak, penyimpanan setelah muat ulang dan unduhan yang baru selesai. Saat migrasi, riwayat lama dianggap belum dibaca. Pembersihan mencakup dokumen dalam folder pilihan jika izin baca masih ada, folder tersedia dan penyedia mengonfirmasi hasil kosong. Kartu SD fisik belum diuji.

Di komputer, video Douyin menghasilkan MP4 H.264 dengan audio AAC, 720 × 1280, durasi 19,735 detik dan ukuran 4.076.253 byte. Hasil di komputer tidak dihitung sebagai keberhasilan Android.

## Catatan versi sebelumnya

Versi 0.7.1 menambahkan pembaca album Bandcamp untuk Android setelah pemulihan jaringan dan galeri RedNote di 0.7.0. Status parsial platform dipertahankan karena hasil berbeda menurut jenis unggahan, izin akses dan perangkat. [Uji layanan 0.7.1](../docs/layanan.md#android-lengkap-071).

## Pemeriksaan Android 0.7.1

Sebanyak 9 dari 18 contoh menghasilkan media terbaca pada emulator API 31. [Rincian tiap pengujian](../docs/layanan.md#android-lengkap-071). Hasil ini terpisah dari persentase fitur.

Kedua varian 0.7.1 lulus satu putaran input, Alat, Beranda, keluar dan kembali di API 31 tanpa ANR proses Bento atau bingkai hitam pada titik pemeriksaan. Uji notifikasi memicu dua respons HTTP 503, dilanjutkan respons 206 tanpa perintah pengguna. Saat tombol Batalkan ditekan, tugas berubah menjadi Dibatalkan dan tidak ada berkas hasil. Setelah proses instrumentasi dihentikan dan aplikasi dibuka lagi, entri uji terlihat Dijeda. Ketahanan status setelah proses dihentikan masih perlu diperbaiki.

Pada emulator Android 16 API 36 x86_64, kedua APK juga lulus satu putaran membuka keyboard, navigasi dan kembali tanpa catatan ANR atau crash pada proses Bento dan tanpa bingkai hitam pada sampel. TotalTime aktivitas Lengkap 18.341 ms dan Ringan 4.575 ms saat emulator sibuk. Waktu ini tidak mengukur kesiapan seluruh isi WebView. Google Play Services dan Play Store mengalami ANR pada emulator tersebut.

Saat ADB mengirim teks tepat setelah mengetuk kolom, kata bento menjadi beento pada Lengkap dan ebento pada Ringan. Setelah keyboard siap, UI Automator membaca kembali https://example.org/Musik-123.mp3 secara persis pada kedua varian. Penyebab input awal belum terisolasi. Pengujian perangkat ARM fisik masih diperlukan.

## Pemeriksaan Android 0.7.0

[Hasil 18 layanan](../docs/layanan.md#android-lengkap-070) mencatat pengujian Android terpisah dari web. Uji notifikasi memakai server loopback dan WAV sintetis. Dua respons HTTP 503 diikuti permintaan otomatis yang mendapat HTTP 206. Aksi Batalkan dari notifikasi mengubah status menjadi Dibatalkan sebelum berkas diterbitkan.

## Pemeriksaan Android 0.6.0

Kedua APK terpasang sebagai pembaruan di emulator Android 16 API 36 x86_64, 720 x 1560. Saat percobaan pertama, dialog sistem untuk ANR System UI mengambil fokus dan pemeriksaan Beranda melewati batas waktu. Setelah memilih tunggu, pengujian dilanjutkan pada proses yang sama. Lengkap dan Ringan masing-masing lulus satu putaran mengetik, membuka Alat, kembali ke Beranda, keluar dan membuka aplikasi lagi. Log proses Bento tidak mencatat ANR atau crash selama putaran tersebut. Tidak terdeteksi bingkai hitam pada titik pemeriksaan. Ini belum membuktikan stabilitas pada setiap perangkat atau saat beban tinggi.

Di Lengkap, pemilih berkas Android membuka PNG 300 x 650. Hasil WebP 12.322 byte dapat dibaca ulang pada dimensi yang sama. Tautan pendek foto TikTok menghasilkan JPEG 135.114 byte, sama ukurannya dengan hasil komputer. FFprobe membaca JPEG 816 x 1448. Setelah kegagalan SSL dan beberapa percobaan ulang, video TikTok 30 detik berhasil diunduh (HEVC 720 x 1280 dan AAC, 1.280.584 byte). Tautan Instagram pertama menghasilkan MP4 VP9 1080 x 1920 dan AAC selama 27,15 detik (8.096.887 byte). SHA-256 mesin yang terpasang cocok dengan versi 2026.12.12.

| Input Lengkap | Input Ringan | Konversi di Lengkap |
| --- | --- | --- |
| ![Input Lengkap](../docs/android060/lengkap.png) | ![Input Ringan](../docs/android060/ringan.png) | ![Konversi](../docs/android060/konversi.png) |

## Matriks fitur

| Area | Skor | Hasil dan batas uji |
| --- | ---: | --- |
| Platform | 50,0 | [Sembilan contoh audio atau video, empat unduhan gambar dari posting, satu JPG belum pasti, dua katalog dan dua terhambat](../docs/layanan.md). Satu contoh tidak mewakili semua jenis konten pada satu platform. |
| Aplikasi | 68,8 | Android debug dan web lokal. Sebelas bahasa untuk kontrol utama. Terjemahan belum menyeluruh dan iOS belum tersedia. |
| Koleksi | 83,3 | PDF dari dua karusel teruji di web. Biometrik Android belum diuji. |
| Alat | 81,8 | Pemeriksaan halaman profil serentak dengan konfirmasi manual, statistik TikTok bergantung sumber dan deteksi aliran terbatas. |
| Unduhan | 91,2 | Antrean album dan pemulihan CLI diuji. Ringan berhasil melanjutkan transfer setelah proses dihentikan dan menyelesaikannya saat layar mati. Aksi Batalkan dari notifikasi teruji pada API 31. Kartu SD fisik belum diuji. |
| CLI | 100,0 | Pembaruan lokal teruji dengan respons GitHub simulasi. Prarilis 0.5.1 sudah tersedia. Instalasi otomatis memerlukan rilis stabil. |

## Perbandingan dua arah

Acuan fitur Mori adalah [dokumentasi 4.10.0](https://github.com/coflyn/Mori). Kolom Mori mencerminkan deskripsi proyek. Hasil uji di sini hanya berlaku untuk Bento.

| Kemampuan | Mori | Bento |
| --- | --- | --- |
| Android dan CLI | Keduanya tersedia | Dua APK debug dan CLI. Belum ada rilis produksi |
| Aplikasi iOS asli | IPA tersedia | Belum ada |
| Web lokal mandiri | Tidak tercantum sebagai pilihan instalasi | Server di komputer sendiri, dibuka melalui peramban |
| Varian Android terpisah untuk berkas langsung | Tidak tercantum | Ringan dapat dipasang berdampingan dengan Lengkap |
| Unduhan platform | 18 platform dengan beberapa jenis media | 13 layanan memiliki contoh media yang berhasil diverifikasi di web atau CLI. Lihat [bukti per layanan](../docs/layanan.md) |
| Spotify dan Apple Music | Audio, daftar putar dan album | Metadata katalog |
| Jeda, lanjutkan dan pemulihan | Tersedia | Teruji untuk berkas langsung. Dukungan tergantung mesin pada sumber lain |
| Filter galeri, PDF, pemutar, favorit | Tersedia | Ada. Cakupan format dan perangkat berbeda |
| Pemeriksaan nama pengguna | Ketersediaan di lebih dari 20 situs | Status halaman di 22 situs. Nama tetap perlu dikonfirmasi di tiap situs |
| Tema dan bahasa | Delapan palet dan sebelas bahasa | Delapan palet, sebelas bahasa untuk kontrol utama. Terjemahan belum menyeluruh |
| Identitas visual | Identitas Mori | Maskot kotak bekal, ilustrasi dan transisi tinta pada peramban yang mendukungnya |
| Lisensi | GPL-3.0 | MIT untuk karya asli Bento. [Dependensi](../docs/komponen.md) memiliki ketentuan sendiri |

## Pengembangan 0.5.2

- Sebanyak 58 tes Node lulus. Uji Chromium membedakan prarilis simulasi yang lebih baru dari prarilis asli 0.5.1 yang lebih lama. Pada versi pengembangan, tombol unduh untuk versi lama disembunyikan.
- Kedua tautan APK [0.5.1](https://github.com/hairift/Bento/releases/tag/v0.5.1) memberikan HTTP 206 saat diminta 64 byte pertama tanpa autentikasi. Byte awal, ukuran dan SHA-256 dari GitHub cocok dengan berkas lokal. Semua enam aset sudah terunggah. Tidak ada unduh ulang penuh untuk pemeriksaan tersebut.
- Dua kali uji album Bandcamp dengan dua lagu publik menghasilkan durasi yang sama dan format MP3. Lihat [bukti per platform](../docs/layanan.md).
- Kedua APK pengembangan berhasil dibangun. Pada emulator API 36 dengan resolusi 720 × 1560, percobaan pertama Ringan mencatat ANR saat mengetik setelah 5.001 ms. Pada pengulangan, Ringan berhasil bernavigasi tetapi mencatat ANR saat kehilangan fokus ketika beralih ke Lengkap. Lengkap menyelesaikan dua putaran navigasi. Teks uji pada kedua varian sempat memiliki huruf tambahan.
- Tes stabilitas sekarang memeriksa log seluruh proses yang sudah dijalankan selama tes, termasuk ketika pindah varian. Tes tersebut mendeteksi ANR Ringan 5.002 ms pada perubahan fokus. Pengujian API 36 belum lulus. Setelah pengujian tersebut, kolom tautan diatur untuk meminta papan ketik URL tanpa koreksi otomatis. Di Chromium, URL dengan huruf besar dan kecil tetap utuh. Di Android 12 API 31, kedua APK pengembangan menerima teks bento tanpa huruf tambahan dan lulus satu putaran navigasi per varian termasuk pemeriksaan log lintas proses. Perubahan kolom belum diuji ulang pada API 36.

## Uji 0.5.1

- Sebanyak 54 tes Node lulus. Uji Chromium pada lebar 390 piksel memastikan pembuatan tautan tidak memicu permintaan profil. Setelah tombol pemeriksaan ditekan, aplikasi memakai empat pekerja untuk memeriksa 22 situs.
- Dua uji jaringan dengan nama contoh yang sama masing-masing mengembalikan 12 halaman dengan status 200, dua halaman tidak ditemukan, tiga pengalihan, dua pembatasan akses dan tiga hasil yang belum diketahui. Beberapa situs menampilkan halaman umum dengan status 200 saat nama tidak terdaftar. Halaman yang tidak ditemukan juga belum tentu bisa didaftarkan.
- Lihat [tampilan pemeriksaan](../docs/web/pemeriksaan-nama.png). Pengguna dapat membuka tautan secara manual tanpa menjalankan pemeriksaan serentak.

### Android 0.5.1

Kedua APK debug terpasang sebagai pembaruan di emulator Android 12 (API 31 x86_64). Masing-masing lulus dua putaran navigasi, tujuh sampel tampilan per APK. Tidak ada bingkai hitam atau ANR yang teramati dalam pengujian ini. API 36 dan perangkat fisik belum diuji ulang pada versi ini.

Pada Ringan, tombol pemeriksaan memproses 22 tautan. Untuk nama bento, 14 halaman merespons 200, lima mengalihkan, dua tidak ditemukan dan satu belum diketahui. Hasil dapat berbeda menurut perangkat, jaringan dan kebijakan situs. Lihat [layar awal](../docs/android/nama-051.png) dan [hasil lanjutan](../docs/android/nama-lanjutan-051.png).

## Android 0.5.0

Pada percobaan pertama, APK Ringan belum mencapai Beranda dalam waktu tunggu pengujian. Saat Muat ulang ditekan, Android mencatat ANR setelah menunggu sentuhan 5.004 ms. Sistem juga mencatat ANR layanan lain. Perubahan selanjutnya mempertahankan WebView saat batas waktu terlewati dan memisahkan penanganan sentuhan dari pemuatan ulang.

Setelah perbaikan, Beranda berhasil tampil tanpa sentuhan meskipun tes kehabisan waktu. Saat kolom tautan disentuh, Android mencatat ANR baru setelah 5.001 ms. Jejak utas utama melewati WebView.onTouchEvent dan Chromium EventForwarder. Layanan Android lain juga mengalami ANR. Percobaan ulang dihentikan saat sistem kelebihan beban sebelum Beranda siap. Penyebab tunggal belum terisolasi.

Pada Android 12 (API 31), WebView 91 semula berhenti saat memanggil Object.hasOwn di modul bahasa. Setelah perbaikan, Ringan lulus empat putaran. Ikon yang sempat berbentuk kotak pada WebView tersebut diperbaiki dengan menambahkan dukungan -webkit-mask.

Setelah perbaikan ikon, pada emulator Android 12 x86_64 masing-masing APK melewati empat putaran Beranda, Alat, Beranda, layar utama Android dan kembali ke Bento. Ada 13 pemeriksaan gambar per varian tanpa bingkai hitam, pergantian proses atau laporan ANR pada proses yang diuji. Waktu pembukaan aktivitas Lengkap 483 ms dan Ringan 424 ms. Angka ini tidak mencakup pemuatan isi WebView. Gambar diperiksa berkala sehingga gangguan di antara sampel masih mungkin terjadi.

Kedua APK debug lolos pemeriksaan tanda tangan v2, integritas ZIP dan perbandingan aset web dengan kode sumber. Lengkap memuat pustaka arm64-v8a, armeabi-v7a, x86 dan x86_64. Ringan tidak memuat pustaka native. Pengujian ini belum membuktikan kompatibilitas semua perangkat.

### Pemulihan unduhan di Ringan

Contoh WAV sintetis dari server lokal berukuran 12.672.044 byte. Percobaan pertama menghasilkan isi yang cocok tetapi Android 12 memilih ekstensi .bin untuk audio/wav. Setelah emulator dihentikan dan dijalankan lagi, berkas percobaan pertama itu berukuran nol. Penyebab hilangnya isi belum diketahui.

Setelah pemetaan tipe audio diperbaiki, tes ulang dengan nama berbeda menunjukkan hasil berikut.

- Sesudah menjeda dan melanjutkan, permintaan bagian pertama dimulai dari byte 966.656. Kemudian proses dihentikan paksa ketika masih mengunduh. Saat dibuka lagi, status kembali ke Dijeda. Tombol lanjut memulai ketiga rentang dari posisi 1.458.176, 5.682.190 dan 9.906.205.
- Android mencatat layar tidur, kunci daya parsial Bento dan notifikasi dengan satu aksi. Saat layar masih mati, nada2-001.wav selesai dan SHA-256 cocok dengan server, `3786239dbb3b7420cef7f478d5f0f0afe0564febd29b40bc52c3fa6861d18a5a`. Kunci daya dilepas. Setelah sinkronisasi penyimpanan dan mulai ulang Android, ukuran dan SHA-256 tetap cocok. Pengujian ini tidak menyimulasikan listrik terputus.
- Tombol batal di dalam aplikasi menghentikan ketiga aliran nada3 tanpa menerbitkan berkas. Panel notifikasi tidak tampil di emulator ATD sehingga aksi pembatalan dari notifikasi belum diuji.

## Pengujian 0.5.0

- Sebanyak 51 tes Node lulus. Pemeriksaan diagnostik menguji tiga pekerja, urutan laporan, kegagalan jaringan dan pembatasan alamat tujuan.
- Chromium menerima 18 status HTTP. Sebanyak empat situs menjawab 200 dan 14 melakukan pengalihan. Uji ulang menerima 17 respons, sedangkan YouTube tidak terjangkau. Ini bukan uji unduhan.
- trace.moe menerima ilustrasi lanskap sintetis dan mengembalikan lima kandidat melalui HTTP 200. Pengujian memeriksa respons dan tampilan, tanpa menilai akurasi pengenalan judul dari gambar sintetis.
- Uji pembaruan CLI memasang arsip 0.4.0 pada prefix npm sementara, memeriksa integritas paket baru, memasang 0.5.0 dan menjalankan perintah statistik. Respons untuk dua alamat GitHub disimulasikan menggunakan arsip lokal. Pengujian ini tidak menerbitkan rilis.

## Perubahan yang sudah diuji pada 0.4.0

- Dua kali pengujian tautan posting Pixiv dan Reddit menghasilkan enam halaman gambar asli Pixiv dan satu gambar sumber Reddit. Uji CLI dan Chromium menghasilkan PDF enam halaman. Chromium juga memeriksa isi ketujuh gambar melalui alamat lokal Bento. Uji tambahan memastikan perintah /pdf dapat menggabungkan entri riwayat yang dipilih tanpa meminta berkas kembali.
- Galeri RedNote dari posting publik menghasilkan 13 gambar WebP dan PDF 13 halaman. Uji antarmuka web dan uji CLI sama-sama menghasilkan 13 halaman. Pembaca ini memerlukan Chromium dan Playwright pada komputer.
- Chromium menguji delapan palet dalam dua tema dengan memuat ulang pilihan. Lihat [galeri](../docs/galeri.md).
- Uji JVM untuk mesin Rentang pada Android menggunakan server lokal dan data sintetis sepanjang 10 MiB ditambah tujuh byte. Skenario normal, server yang mengabaikan rentang, tanpa ETag, transfer putus, perubahan versi dan pembatalan lulus. Uji ini tidak mencakup penulisan ke kartu SD maupun MediaStore.
- Uji awal Ringan mencatat ANR setelah 5.001 ms menunggu perubahan fokus dalam proses awal Chromium. Perbaikan menunda inisialisasi sampai antrean antarmuka dan fokus stabil.

## Riwayat Android 0.4.0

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

- Pada 0.4.0 seluruh 45 tes Node lulus. Antrean menahan tugas ke-21, memulihkan berkas yang hilang dalam album 24 berkas dan melanjutkan transfer CLI setelah proses dihentikan.
- Pemasangan lokal dari arsip npm 0.4.0 ke direktori kosong berhasil. Perintah `/stats` membaca satu entri selesai dan `/pdf 1` membuat ulang PDF enam halaman dari riwayat Pixiv. Setelah perubahan simpan PDF, instalasi baru dari paket akhir menghasilkan 13 halaman dari riwayat RedNote.
- Pada 0.3.0, Chromium menguji video sintetis, favorit, pemutar, tujuh pengolah lokal, tema dan PIN. PDF menyusut dari 357.317 menjadi 139.006 byte dengan teks masih terbaca. Sebelas bahasa diuji pada lebar 360 dan 1280 piksel, termasuk tata letak kanan ke kiri.
- Distribusi masih memerlukan peninjauan lisensi komponen biner serta penandatanganan produksi.

Lihat [galeri](../docs/galeri.md) dan [cara mengulang pengujian](../CONTRIBUTING.md). Untuk menghitung ulang skor gunakan `python parity.py replica/features.csv --markdown` dari skill replica-diff.
