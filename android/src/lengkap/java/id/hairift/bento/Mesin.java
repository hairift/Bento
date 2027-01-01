package id.hairift.bento;

import android.content.Context;
import com.yausername.youtubedl_android.*;
import com.yausername.ffmpeg.FFmpeg;
import java.io.File;
import org.json.JSONObject;

final class Mesin {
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
        YoutubeDLRequest minta=new YoutubeDLRequest(Unduhan.url(data));
        minta.addOption("-J").addOption("--flat-playlist").addOption("--socket-timeout","20");
        JSONObject media=new JSONObject(YoutubeDL.getInstance().execute(minta).getOut());
        JSONObject hasil=new JSONObject();
        for(String k:new String[]{"title","thumbnail","formats","entries"})hasil.put(k,media.opt(k));
        return hasil.toString();
    }
    static void unduh(Context c,JSONObject x,File dir,String nama,Kemajuan kemajuan)throws Exception{
        String jalur=android.net.Uri.parse(Unduhan.url(x)).getPath();
        org.json.JSONArray halaman=x.optJSONArray("halaman");
        if(halaman!=null){
            java.util.regex.Matcher karya=java.util.regex.Pattern.compile("/artworks/([0-9]+)/?$").matcher(jalur);
            boolean tiktok=android.net.Uri.parse(Unduhan.url(x)).getHost().matches("([a-z0-9-]+[.])*tiktok[.]com");
            if((tiktok?halaman.length()>50:!karya.find()) || halaman.length()==0)throw new java.io.IOException("Karya tidak valid");
            int jumlah=halaman.length();
            for(int i=0;i<jumlah;i++){
                String alamat=halaman.getString(i);
                if(tiktok){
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
                File tujuan=new File(dir,judul+jalurFoto.substring(jalurFoto.lastIndexOf('.')));
                if(tujuan.length()>0)continue;
                if(!"Mengunduh".equals(x.optString("status")))return;
                Rentang.ambil(x.getString("id"),alamat,dir,(p,teks)->
                    kemajuan.lapor((nomor*100f+p)/jumlah,(nomor+1)+"/"+jumlah+" "+teks));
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
        YoutubeDLRequest minta=new YoutubeDLRequest(Unduhan.url(x));
        minta.addOption("-o",new File(dir,nama+"-%(autonumber)03d.%(ext)s").getPath()).addOption("-N","3").addOption("--continue");
        String kualitas=x.getString("kualitas");
        if(kualitas.equals("mp3"))minta.addOption("-x").addOption("--audio-format","mp3");
        else if(kualitas.matches("[0-9]+"))minta.addOption("-f","bv*[height<="+kualitas+"]+ba/b[height<="+kualitas+"]");
        if(!x.optString("status").equals("Mengunduh"))return;
        YoutubeDL.getInstance().execute(minta,id,false,(persen,sisa,baris)->{
            kemajuan.lapor(persen,baris);
            return kotlin.Unit.INSTANCE;
        });
    }
}
