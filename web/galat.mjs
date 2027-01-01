export function keterangan(pesan) {
  const teks = String(pesan || "");
  if (/certificate|certpath|hostname not verified/i.test(teks))
    return "Sertifikat koneksi tidak valid. Periksa tanggal perangkat dan jaringan.";
  if (/record layer failure|broken pipe|connection reset|unexpected end of stream|unknownhostexception|timed? ?out|unable to resolve host/i.test(teks))
    return "Koneksi dengan sumber terputus. Periksa jaringan sebelum melanjutkan.";
  if (/login|log in|cookies|401|403|429|private|rate.limit|sign in|authenticat/i.test(teks))
    return "Akses dibatasi. Periksa apakah unggahan bisa dibuka tanpa masuk akun, atau coba lagi nanti.";
  if (/unsupported|tidak didukung|no video|no media|tidak ada foto/i.test(teks))
    return "Media belum terbaca. Coba salin tautan asli dari halaman unggahan.";
  if (/timeout|timed out|network|fetch failed|ENOTFOUND/i.test(teks))
    return "Sambungan terputus. Periksa internet lalu coba lagi.";
  if (teks.length <= 150 && /^(Gunakan|Berkas|Alamat|Batas|Tautan|Gagal|Foto|Halaman|Format|Tidak|Pilih|Gambar|Dokumen|Sumber|Katalog|Ukuran|Folder|PDF|Video) /i.test(teks) && !/https?:|--|ERROR|WARNING/i.test(teks)) return teks;
  return "Media belum bisa diproses. Periksa tautan dan ketersediaan berkas.";
}
