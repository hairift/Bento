package id.hairift.bento;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;

// Kelas ini juga dijalankan di JVM dengan server HTTP lokal dalam pengujian.
final class Rentang {
    private static final long AMBANG = 10L * 1024 * 1024;
    private static final Map<String,Rentang> tugas = new ConcurrentHashMap<>();
    private final Set<HttpURLConnection> koneksi = ConcurrentHashMap.newKeySet();
    private final AtomicLong ukuran = new AtomicLong();
    private final URL alamat;
    private final Kemajuan kemajuan;
    private volatile boolean berhenti;
    private long total, awal, terakhir;
    private final long mulai = System.nanoTime();

    private Rentang(String url, Kemajuan kemajuan) throws IOException {
        alamat = new URL(url);
        if (!alamat.getProtocol().matches("https?") || alamat.getUserInfo()!=null)
            throw new IOException("Alamat tidak valid");
        this.kemajuan = kemajuan;
    }

    static void batal(String id) {
        Rentang tugasAktif = tugas.get(id);
        if (tugasAktif!=null) tugasAktif.putus();
    }

    private void putus() {
        berhenti = true;
        for (HttpURLConnection k : koneksi) k.disconnect();
    }

    static String ambil(String id, String url, File dir, Kemajuan kemajuan) throws Exception {
        Rentang salinan = new Rentang(url,kemajuan);
        if (tugas.putIfAbsent(id,salinan)!=null) throw new IOException("Unduhan masih aktif");
        try {
            return salinan.jalankan(dir);
        } finally {
            salinan.putus();
            tugas.remove(id,salinan);
        }
    }

    private HttpURLConnection buka(String bagian, String versi) throws IOException {
        HttpURLConnection k = (HttpURLConnection) alamat.openConnection();
        if ("https".equals(alamat.getProtocol()) && "i.pximg.net".equals(alamat.getHost())){
            java.util.regex.Matcher asal=java.util.regex.Pattern.compile("/([0-9]+)_p[0-9]+[.]").matcher(alamat.getPath());
            if(asal.find())k.setRequestProperty("Referer","https://www.pixiv.net/artworks/"+asal.group(1));
        }
        if (alamat.getHost().endsWith(".sinaimg.cn") || alamat.getHost().endsWith(".weibocdn.com"))
            k.setRequestProperty("Referer","https://weibo.com/");
        if ("aweme.snssdk.com".equals(alamat.getHost())){
            k.setRequestProperty("Referer","https://www.iesdouyin.com/");
            k.setRequestProperty("User-Agent","Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36");
        }
        k.setConnectTimeout(15000);
        k.setReadTimeout(20000);
        k.setRequestProperty("Accept-Encoding","identity");
        if (bagian!=null) k.setRequestProperty("Range","bytes="+bagian);
        if (versi!=null) k.setRequestProperty("If-Range",versi);
        koneksi.add(k);
        if (berhenti) throw new InterruptedIOException();
        return k;
    }

    private String tipe(HttpURLConnection k) throws IOException {
        int kode=k.getResponseCode();
        if(kode!=200 && kode!=206)throw new IOException("HTTP "+kode);
        String jenis = k.getContentType();
        if (jenis!=null) jenis=jenis.split(";")[0].trim().toLowerCase(Locale.ROOT);
        if (jenis==null || !jenis.matches("video/.+|audio/.+|image/.+|application/pdf"))
            throw new IOException("Tautan langsung ke berkas media diperlukan.");
        return jenis;
    }

    private synchronized void lapor(boolean paksa) throws IOException {
        long waktu = (System.nanoTime()-mulai)/1000000;
        if (!paksa && waktu-terakhir<450) return;
        terakhir=waktu;
        long n=ukuran.get();
        if (!kemajuan.lapor(total>0?100f*n/total:0f,
                n/1024+" KB · "+(n-awal)*1000/1024/Math.max(1,waktu)+" KB/dtk"))
            throw new InterruptedIOException("Transfer dihentikan");
    }

    private void salin(HttpURLConnection k, File file, boolean lanjut, long panjang) throws IOException {
        long sisa=panjang;
        try (InputStream masuk=k.getInputStream(); OutputStream keluar=new FileOutputStream(file,lanjut)) {
            byte[] blok=new byte[65536];
            int n;
            while ((n=masuk.read(blok))!=-1) {
                if (berhenti) throw new InterruptedIOException();
                if (panjang>=0 && n>sisa) throw new IOException("Ukuran melebihi rentang");
                keluar.write(blok,0,n);
                sisa-=n;
                ukuran.addAndGet(n);
                lapor(false);
            }
        } finally {
            k.disconnect();
            koneksi.remove(k);
        }
        if (panjang>=0 && sisa!=0 || file.length()==0) throw new IOException("Berkas belum lengkap");
    }

    private String tunggal(File hasil, HttpURLConnection k) throws IOException {
        if (k.getResponseCode()!=200) throw new IOException("Server menjawab "+k.getResponseCode());
        String jenis=tipe(k);
        total=k.getContentLengthLong();
        salin(k,hasil,false,total);
        lapor(true);
        return jenis;
    }

    private String jalankan(File dir) throws Exception {
        File hasil=new File(dir,"unduhan.part");
        lapor(true);
        HttpURLConnection uji=buka("0-0",null);
        if (uji.getResponseCode()==200) return tunggal(hasil,uji);
        String rentang=uji.getHeaderField("Content-Range");
        String versi=uji.getHeaderField("ETag");
        boolean valid=uji.getResponseCode()==206 && rentang!=null && rentang.matches("bytes 0-0/[0-9]+")
                && versi!=null && versi.startsWith("\"") && versi.endsWith("\"");
        String jenis=valid?tipe(uji):null;
        uji.disconnect();
        if (!valid) return tunggal(hasil,buka(null,null));
        total=Long.parseLong(rentang.substring(rentang.indexOf('/')+1));
        if (total<=0) throw new IOException("Berkas kosong");
        int jumlah=total>=AMBANG?3:1;
        File penanda=new File(dir,"versi.part");
        byte[] identitas=java.security.MessageDigest.getInstance("SHA-256").digest(
                (alamat+"\n"+versi+"\n"+total).getBytes(StandardCharsets.UTF_8));
        boolean cocok=penanda.isFile() && Arrays.equals(identitas,Files.readAllBytes(penanda.toPath()));
        File[] pecahan=new File[jumlah];
        for (int i=0;i<3;i++) {
            File f=new File(dir,"blok"+i+".part");
            if (!cocok || i>=jumlah || f.length()>total*(i+1)/jumlah-total*i/jumlah)
                Files.deleteIfExists(f.toPath());
            if (i<jumlah) {
                pecahan[i]=f;
                awal+=f.length();
            }
        }
        Files.write(penanda.toPath(),identitas);
        ukuran.set(awal);
        ExecutorService pekerja=Executors.newFixedThreadPool(jumlah);
        CompletionService<Void> selesai=new ExecutorCompletionService<>(pekerja);
        try {
            for (int i=0;i<jumlah;i++) {
                File f=pecahan[i];
                long dari=total*i/jumlah+f.length(), sampai=total*(i+1)/jumlah-1;
                selesai.submit(()->{
                    if (dari>sampai) return null;
                    String batas=dari+"-"+sampai;
                    HttpURLConnection k=buka(batas,versi);
                    if (k.getResponseCode()!=206 || !("bytes "+batas+"/"+total).equals(k.getHeaderField("Content-Range"))
                            || !versi.equals(k.getHeaderField("ETag")) || !jenis.equals(tipe(k)))
                        throw new IOException("Rentang atau versi berkas berubah. Coba lagi.");
                    salin(k,f,true,sampai-dari+1);
                    return null;
                });
            }
            for (int i=0;i<jumlah;i++) selesai.take().get();
        } finally {
            putus();
            pekerja.shutdownNow();
            if (!pekerja.awaitTermination(30,TimeUnit.SECONDS)) throw new IOException("Transfer belum berhenti");
        }
        try (OutputStream keluar=new FileOutputStream(hasil)) {
            for (File f:pecahan) Files.copy(f.toPath(),keluar);
        }
        if (hasil.length()!=total) throw new IOException("Ukuran akhir tidak sesuai");
        lapor(true);
        for (File f:pecahan) Files.deleteIfExists(f.toPath());
        Files.deleteIfExists(penanda.toPath());
        return jenis;
    }
}
