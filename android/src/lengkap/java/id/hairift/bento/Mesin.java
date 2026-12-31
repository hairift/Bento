package id.hairift.bento;

import android.content.Context;
import com.yausername.youtubedl_android.*;
import com.yausername.ffmpeg.FFmpeg;
import java.io.File;
import org.json.JSONObject;

final class Mesin {
    static synchronized void siap(Context c)throws Exception{
        YoutubeDL.getInstance().init(c.getApplicationContext());
        FFmpeg.getInstance().init(c.getApplicationContext());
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
