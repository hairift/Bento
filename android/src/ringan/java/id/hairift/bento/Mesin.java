package id.hairift.bento;

import android.content.Context;
import android.net.Uri;
import org.json.JSONObject;
import java.net.*;
import java.io.*;

final class Mesin {
    static void siap(Context c){}
    static void batal(String id){}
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
        Unduhan.langsung(x,dir,nama,kemajuan);
    }
}
