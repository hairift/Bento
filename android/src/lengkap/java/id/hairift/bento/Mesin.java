package id.hairift.bento;

import android.content.Context;
import com.yausername.youtubedl_android.*;
import com.yausername.ffmpeg.FFmpeg;
import java.io.File;
import org.json.JSONObject;

final class Mesin {
    // Metadata dari proses lokal saja. Jangan simpan alamat bertanda tangan di riwayat.
    private static final android.util.LruCache<String,String> hasilBaru=new android.util.LruCache<String,String>(4*1024*1024){
        @Override protected int sizeOf(String k,String v){return 2*(k.length()+v.length());}
    };
    private static boolean tersedia;
    static synchronized void siap(Context c)throws Exception{
        if(tersedia)return;
        File folder=new File(c.getNoBackupFilesDir(),"youtubedl-android/yt-dlp");
        if(!folder.isDirectory()&&!folder.mkdirs())throw new java.io.IOException("Folder mesin tidak tersedia.");
        File baru=new File(folder,"mesin.tmp");
        try(java.io.InputStream isi=c.getResources().openRawResource(R.raw.ytdlp)){
            java.nio.file.Files.copy(isi,baru.toPath(),java.nio.file.StandardCopyOption.REPLACE_EXISTING);
        }
        if(!baru.renameTo(new File(folder,"yt-dlp")))throw new java.io.IOException("Pemasangan mesin gagal.");
        YoutubeDL.getInstance().init(c.getApplicationContext());
        FFmpeg.getInstance().init(c.getApplicationContext());
        tersedia=true;
    }
    static void batal(String id){YoutubeDL.getInstance().destroyProcessById(id);}
    static String analisis(Context c,JSONObject data)throws Exception{
        siap(c);
        if (data.optBoolean("galeriWeibo")) return GaleriWeibo.baca(c, Unduhan.url(data));
        YoutubeDLRequest minta=new YoutubeDLRequest(Unduhan.url(data));
        minta.addOption("-J").addOption("--flat-playlist").addOption("--socket-timeout","20");
        String mentah=YoutubeDL.getInstance().execute(minta).getOut();
        JSONObject media=new JSONObject(mentah);
        String alamat=Unduhan.url(data);
        String host=android.net.Uri.parse(alamat).getHost();
        if(host!=null && host.matches("([a-z0-9-]+[.])*(tiktok[.]com|instagram[.]com|youtube[.]com|youtu[.]be|soundcloud[.]com|x[.]com|twitter[.]com)") &&
            !media.has("entries") && media.optJSONArray("formats")!=null && mentah.length()<1000000)
            hasilBaru.put(alamat,android.os.SystemClock.elapsedRealtime()+"\n"+mentah);
        JSONObject hasil=new JSONObject();
        for(String k:new String[]{"title","thumbnail","formats","entries"})hasil.put(k,media.opt(k));
        return hasil.toString();
    }
    static void unduh(Context c,JSONObject x,File dir,String nama,Kemajuan kemajuan)throws Exception{
        String jalur=android.net.Uri.parse(Unduhan.url(x)).getPath();
        org.json.JSONArray lagu=x.optJSONArray("audioBandcamp");
        if(lagu!=null){
            unduhAlbum(x,dir,nama,kemajuan,lagu);
            return;
        }
        org.json.JSONArray halaman=x.optJSONArray("halaman");
        if(halaman!=null){
            java.util.regex.Matcher karya=java.util.regex.Pattern.compile("/artworks/([0-9]+)/?$").matcher(jalur);
            boolean tiktok=android.net.Uri.parse(Unduhan.url(x)).getHost().matches("([a-z0-9-]+[.])*tiktok[.]com");
            boolean weibo=GaleriWeibo.cocok(Unduhan.url(x));
            boolean rednote=android.net.Uri.parse(Unduhan.url(x)).getHost().matches("(www[.])?(rednote|xiaohongshu)[.]com")
                && jalur.matches("/(discovery/item|explore)/[a-f0-9]{24}/?");
            if((rednote?halaman.length()>150:(tiktok||weibo)?halaman.length()>50:!karya.find()) || halaman.length()==0)throw new java.io.IOException("Karya tidak valid");
            int jumlah=halaman.length();
            for(int i=0;i<jumlah;i++){
                String alamat=halaman.getString(i);
                if(weibo){
                    if(!GaleriWeibo.foto(alamat))throw new java.io.IOException("Alamat foto Weibo tidak sesuai");
                }else if(rednote){
                    java.net.URL sumber=new java.net.URL(alamat);
                    if(!"https".equals(sumber.getProtocol())||sumber.getPort()!=-1||sumber.getUserInfo()!=null||
                       !sumber.getHost().matches("sns-[a-z0-9-]+[.](rednotecdn|xhscdn)[.]com"))
                        throw new java.io.IOException("Alamat foto RedNote tidak sesuai");
                }else if(tiktok){
                    java.net.URL sumber=new java.net.URL(alamat);
                    if(!"https".equals(sumber.getProtocol())||sumber.getPort()!=-1||sumber.getUserInfo()!=null||
                        !sumber.getHost().matches("[a-z0-9-]+[.]tiktokcdn[.]com")||
                        !sumber.getPath().matches(".+[.](jpeg|webp|jpg|png)"))
                        throw new java.io.IOException("Alamat foto TikTok tidak sesuai");
                }else if(!alamat.matches("https://i[.]pximg[.]net/img-original/[0-9a-z/]+/"+karya.group(1)+"_p"+i+"[.](png|jpg|jpeg|webp)"))
                    throw new java.io.IOException("Alamat foto tidak sesuai");
                final int nomor=i;
                String judul=String.format(java.util.Locale.ROOT,"%03d-%s",i+1,nama);
                String jalurFoto=new java.net.URL(alamat).getPath();
                File tujuan=new File(dir,judul+(rednote?".jpg":jalurFoto.substring(jalurFoto.lastIndexOf('.'))));
                if(tujuan.length()>0)continue;
                if(!"Mengunduh".equals(x.optString("status")))return;
                String jenis=Rentang.ambil(x.getString("id"),alamat,dir,(p,teks)->
                    kemajuan.lapor((nomor*100f+p)/jumlah,(nomor+1)+"/"+jumlah+" "+teks));
                if(!jenis.startsWith("image/"))throw new java.io.IOException("Foto tidak valid");
                if(rednote){
                    String ekstensi=android.webkit.MimeTypeMap.getSingleton().getExtensionFromMimeType(jenis);
                    if(ekstensi==null)throw new java.io.IOException("Format gambar tidak tersedia.");
                    tujuan=new File(dir,judul+"."+ekstensi);
                }
                if(!new File(dir,"unduhan.part").renameTo(tujuan))throw new java.io.IOException("Foto gagal disimpan");
            }
            return;
        }
        if("auto".equals(x.optString("kualitas")) && jalur!=null && !jalur.endsWith(".m3u8") && (x.has("sumber") ||
                jalur.matches("(?i).+[.](mp4|webm|mov|wav|flac|ogg|mp3|m4a|png|jpe?g|webp|pdf)"))){
            Unduhan.langsung(x,dir,nama,kemajuan);
            return;
        }
        siap(c);
        String id=x.getString("id");
        String alamat=Unduhan.url(x);
        String tersimpan=hasilBaru.remove(alamat);
        File info=null;
        try{
            if(tersimpan!=null){
                int batas=tersimpan.indexOf('\n');
                long umur=android.os.SystemClock.elapsedRealtime()-Long.parseLong(tersimpan.substring(0,batas));
                if(umur>=0 && umur<90000){
                    info=File.createTempFile("analisis-", ".json",c.getCacheDir());
                    try(java.io.FileOutputStream aliran=new java.io.FileOutputStream(info)){
                        aliran.write(tersimpan.substring(batas+1).getBytes(java.nio.charset.StandardCharsets.UTF_8));
                    }
                }
            }
            try{
                transfer(x,dir,nama,kemajuan,id,alamat,info);
            }catch(Exception gagal){
                // URL media yang kedaluwarsa perlu dianalisis lagi dari halaman publik.
                if(info==null || !gagal.toString().matches("(?is).*(HTTP Error (403|410)|requested format is not available|expired url).*"))throw gagal;
                if(kemajuan.lapor(0f,"Memperbarui alamat media"))transfer(x,dir,nama,kemajuan,id,alamat,null);
            }
        }finally{
            if(info!=null)info.delete();
        }
    }
    private static void unduhAlbum(JSONObject x,File dir,String nama,Kemajuan kemajuan,org.json.JSONArray lagu)throws Exception{
        java.net.URL asal=new java.net.URL(Unduhan.url(x));
        int jumlah=lagu.length();
        if(!"https".equals(asal.getProtocol())||asal.getPort()!=-1||asal.getUserInfo()!=null||
            !asal.getHost().matches("[a-z0-9-]+[.]bandcamp[.]com")||
            !asal.getPath().matches("/(album|track)/[a-z0-9-]+/?")||jumlah==0||jumlah>150)
            throw new java.io.IOException("Tautan Bandcamp tidak sesuai.");
        for(int i=0;i<jumlah;i++){
            java.net.URL sumber=new java.net.URL(lagu.getString(i));
            if(!"https".equals(sumber.getProtocol())||sumber.getPort()!=-1||sumber.getUserInfo()!=null||
                !sumber.getHost().matches("[a-z0-9-]+[.]bcbits[.]com")||!sumber.getPath().startsWith("/stream/"))
                throw new java.io.IOException("Alamat audio Bandcamp tidak sesuai.");
            File tujuan=new File(dir,String.format(java.util.Locale.ROOT,"%03d-%s.mp3",i+1,nama));
            if(tujuan.length()>0)continue;
            if(!"Mengunduh".equals(x.optString("status")))return;
            final int nomor=i;
            String jenis=Rentang.ambil(x.getString("id"),sumber.toString(),dir,(p,teks)->
                kemajuan.lapor((nomor*100f+p)/jumlah,"Lagu "+(nomor+1)+"/"+jumlah+" "+teks));
            if(!jenis.equals("audio/mpeg")&&!jenis.equals("audio/mp3"))
                throw new java.io.IOException("Format audio Bandcamp tidak sesuai.");
            if(!new File(dir,"unduhan.part").renameTo(tujuan))
                throw new java.io.IOException("Lagu gagal disimpan.");
        }
    }
    private static void transfer(JSONObject x,File dir,String nama,Kemajuan kemajuan,String id,String alamat,File info)throws Exception{
        YoutubeDLRequest minta=info==null?new YoutubeDLRequest(alamat):
            new YoutubeDLRequest(java.util.Collections.emptyList()).addOption("--load-info-json",info.getPath());
        minta.addOption("--socket-timeout","20").addOption("--retries","2").addOption("--fragment-retries","3")
            .addOption("--newline").addOption("--no-overwrites");
        minta.addOption("-o",new File(dir,nama+"-%(autonumber)03d.%(ext)s").getPath()).addOption("-N","3").addOption("--continue");
        String kualitas=x.getString("kualitas");
        if(kualitas.equals("mp3"))minta.addOption("-x").addOption("--audio-format","mp3");
        else if(kualitas.matches("[0-9]+"))minta.addOption("-f","bv*[height<="+kualitas+"]+ba/b[height<="+kualitas+"]");
        if(!x.optString("status").equals("Mengunduh"))return;
        YoutubeDL.getInstance().execute(minta,id,false,(persen,sisa,baris)->{
            String pesan="Memproses media";
            if(baris!=null && baris.startsWith("[download]") && baris.contains("%")){
                java.util.regex.Matcher angka=java.util.regex.Pattern.compile(
                    "([0-9.]+)%\\s+of\\s+~?\\s*([0-9.]+[KMGT]?i?B)(?:\\s+at\\s+([0-9.]+[KMGT]?i?B/s))?").matcher(baris);
                if(angka.find())pesan=angka.group(1)+"% dari "+angka.group(2)+(angka.group(3)==null?"":" · "+angka.group(3));
            }else if(baris!=null && baris.startsWith("[Merger]"))pesan="Menggabungkan video dan audio";
            kemajuan.lapor(persen,pesan);
            return kotlin.Unit.INSTANCE;
        });
    }
}
