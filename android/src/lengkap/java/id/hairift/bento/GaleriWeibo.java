package id.hairift.bento;

import android.content.Context;
import java.io.*;
import java.net.URL;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;
import org.json.JSONObject;

final class GaleriWeibo {
    private GaleriWeibo() {}

    static boolean cocok(String alamat) {
        return alamat.matches("https://(?:m[.])?weibo[.]cn/(?:detail|status)/[0-9]{5,24}/?(?:[?].*)?")
            || alamat.matches("https://(?:www[.])?weibo[.]com/[0-9]+/[a-zA-Z0-9]{5,20}/?(?:[?].*)?");
    }

    static boolean foto(String teks) throws IOException {
        URL u = new URL(teks);
        return "https".equals(u.getProtocol()) && u.getUserInfo() == null && u.getPort() == -1
            && u.getHost().matches("[a-z0-9-]+[.]sinaimg[.]cn")
            && u.getPath().matches("/large/[a-zA-Z0-9_-]+[.](jpg|jpeg|png|gif|webp)");
    }

    // Jalankan program mandiri tanpa konfigurasi, akun atau cookie peramban pengguna.
    static String baca(Context c, String alamat) throws Exception {
        if (!cocok(alamat)) throw new IOException("Gunakan tautan unggahan Weibo.");
        File akar = new File(c.getNoBackupFilesDir(), "youtubedl-android");
        File pustaka = new File(c.getApplicationInfo().nativeLibraryDir);
        File python = new File(akar, "packages/python/usr");
        File program = File.createTempFile("galeri-", ".pyz", c.getCacheDir());
        File hasil = File.createTempFile("tautan-", ".txt", c.getCacheDir());
        Process proses = null;
        try {
            try (InputStream isi = c.getResources().openRawResource(R.raw.galeri)) {
                Files.copy(isi, program.toPath(), StandardCopyOption.REPLACE_EXISTING);
            }
            String url = alamat.split("[?]",2)[0];
            ProcessBuilder perintah = new ProcessBuilder(new File(pustaka, "libpython.so").getPath(),
                program.getPath(), "--config-ignore", "-g", "--retries", "1", "-o", "timeout=12", url);
            perintah.environment().put("PYTHONHOME", python.getPath());
            perintah.environment().put("TMPDIR", c.getCacheDir().getPath());
            perintah.environment().put("LD_LIBRARY_PATH", python+"/lib:"+akar+"/packages/ffmpeg/usr/lib:"+pustaka);
            perintah.environment().put("SSL_CERT_FILE", python+"/etc/tls/cert.pem");
            perintah.redirectOutput(hasil).redirectError(new File("/dev/null"));
            proses = perintah.start();
            if (!proses.waitFor(50, TimeUnit.SECONDS) || proses.exitValue()!=0 || hasil.length()>262144)
                throw new IOException("Weibo belum menyediakan media publik.");
            JSONArray foto = new JSONArray();
            try (BufferedReader baca = new BufferedReader(new InputStreamReader(new FileInputStream(hasil),"UTF-8"))) {
                String baris;
                while ((baris=baca.readLine())!=null) {
                    if (!foto(baris) || foto.length()>=50) throw new IOException("Album Weibo tidak didukung.");
                    foto.put(baris);
                }
            }
            if (foto.length()==0) throw new IOException("Foto Weibo tidak ditemukan.");
            return new JSONObject().put("judul","Weibo "+new File(new URL(url).getPath()).getName())
                .put("jumlah",foto.length()).put("halaman",foto).put("langsung",true).put("opsi",new JSONObject()).toString();
        } finally {
            if (proses!=null && proses.isAlive()) proses.destroyForcibly();
            program.delete();
            hasil.delete();
        }
    }
}
