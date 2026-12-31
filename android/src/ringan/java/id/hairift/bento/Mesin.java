package id.hairift.bento;

import android.content.Context;
import android.net.Uri;
import android.webkit.MimeTypeMap;
import org.json.JSONObject;
import java.net.*;
import java.io.*;
import java.util.concurrent.ConcurrentHashMap;

final class Mesin {
    private static final ConcurrentHashMap<String,HttpURLConnection> koneksi=new ConcurrentHashMap<>();
    static void siap(Context c){}
    static void batal(String id){
        HttpURLConnection aliran=koneksi.remove(id);
        if(aliran!=null)aliran.disconnect();
    }
    private static HttpURLConnection sambung(JSONObject x)throws Exception{
        HttpURLConnection aliran=(HttpURLConnection)new URL(Unduhan.url(x)).openConnection();
        aliran.setConnectTimeout(15000);
        aliran.setReadTimeout(20000);
        aliran.setRequestProperty("Accept-Encoding","identity");
        return aliran;
    }
    private static String periksa(HttpURLConnection aliran)throws Exception{
        int kode=aliran.getResponseCode();
        if(kode!=200&&kode!=206)throw new IOException("Server menjawab "+kode);
        String tipe=aliran.getContentType();
        if(tipe==null||!tipe.matches("(video/.*|image/.*|audio/.*|application/pdf)"))
            throw new IOException("Bento Ringan memerlukan tautan langsung ke berkas media.");
        return tipe.split(";")[0];
    }
    static String analisis(Context c,JSONObject x)throws Exception{
        HttpURLConnection aliran=sambung(x);
        try{
            aliran.setRequestProperty("Range","bytes=0-1023");
            periksa(aliran);
            String nama=Uri.parse(Unduhan.url(x)).getLastPathSegment();
            return new JSONObject().put("title",nama==null?"Media":nama.replaceFirst("\\.[^.]+$","")).toString();
        }finally{aliran.disconnect();}
    }
    static void unduh(Context c,JSONObject x,File dir,String nama,Kemajuan kemajuan)throws Exception{
        String id=x.getString("id");
        HttpURLConnection aliran=sambung(x);
        koneksi.put(id,aliran);
        try{
            File bagian=new File(dir,"unduhan.part");
            if(bagian.length()>0)aliran.setRequestProperty("Range","bytes="+bagian.length()+"-");
            String tipe=periksa(aliran);
            boolean lanjut=aliran.getResponseCode()==206;
            long awal=lanjut?bagian.length():0,total=aliran.getContentLengthLong()+awal;
            long mulai=System.currentTimeMillis(),terakhir=0,ukuran=awal;
            try(InputStream masuk=aliran.getInputStream();FileOutputStream keluar=new FileOutputStream(bagian,lanjut)){
                byte[] blok=new byte[65536];
                int n;
                while((n=masuk.read(blok))!=-1){
                    keluar.write(blok,0,n);
                    ukuran+=n;
                    long kini=System.currentTimeMillis();
                    if(kini-terakhir>450){
                        terakhir=kini;
                        if(!kemajuan.lapor(total>0?100f*ukuran/total:0f,ukuran/1024+" KB · "+(ukuran-awal)/Math.max(1,kini-mulai)+" KB/dtk"))return;
                    }
                }
            }
            if(ukuran==0||aliran.getContentLengthLong()>=0&&ukuran!=total)throw new IOException("Berkas belum lengkap");
            String ekstensi=MimeTypeMap.getSingleton().getExtensionFromMimeType(tipe);
            if(!bagian.renameTo(new File(dir,nama+"."+(ekstensi==null?"bin":ekstensi))))throw new IOException("Gagal menyimpan");
        }finally{koneksi.remove(id);aliran.disconnect();}
    }
}
