package id.hairift.bento;

import android.app.*;
import android.content.*;
import android.os.*;
import android.view.*;
import android.webkit.WebView;
import java.util.concurrent.*;
import org.json.*;

// Hanya ada di APK pengujian. Gunakan emulator khusus dengan data uji terpisah.
public final class UjiLayanan extends Instrumentation {
    private Bundle opsi;
    private Activity utama;
    private static WebView cari(View v){
        if(v instanceof WebView)return (WebView)v;
        if(v instanceof ViewGroup){
            ViewGroup g=(ViewGroup)v;
            for(int i=0;i<g.getChildCount();i++){
                WebView w=cari(g.getChildAt(i));
                if(w!=null)return w;
            }
        }
        return null;
    }
    private String baca(String skrip)throws Exception{
        CompletableFuture<String> nilai=new CompletableFuture<>();
        runOnMainSync(()->{
            WebView w=cari(utama.getWindow().getDecorView());
            if(w==null)nilai.complete("null");
            else w.evaluateJavascript(skrip,nilai::complete);
        });
        return nilai.get(25,TimeUnit.SECONDS);
    }
    @Override public void onCreate(Bundle data){
        super.onCreate(data);
        opsi=data;
        start();
    }
    private void ujiNotifikasi(Context c,Bundle hasil)throws Exception{
        String nama="nada707";
        JSONObject tugas=new JSONObject().put("url","http://127.0.0.1:8346/"+nama+".wav")
            .put("nama",nama).put("judul",nama).put("kualitas","auto");
        Unduhan.ubah(c,"tambah",tugas);
        String id=tugas.getString("id");
        long akhir=SystemClock.elapsedRealtime()+90000;
        boolean terkirim=false;
        while(SystemClock.elapsedRealtime()<akhir){
            Thread.sleep(350);
            JSONObject item=new JSONArray(Unduhan.daftar(c)).getJSONObject(0);
            if(!id.equals(item.getString("id")))throw new IllegalStateException();
            if("Dibatalkan".equals(item.optString("status")) && terkirim){
                hasil.putString("status","Dibatalkan");
                hasil.putInt("berkas",item.getJSONArray("berkas").length());
                return;
            }
            if("Gagal".equals(item.optString("status")))throw new IllegalStateException();
            if(terkirim || item.optDouble("persen",0)<=0)continue;
            for(android.service.notification.StatusBarNotification entri:
                    c.getSystemService(NotificationManager.class).getActiveNotifications()){
                Notification n=entri.getNotification();
                if(entri.getId()!=1||n.actions==null)continue;
                for(Notification.Action aksi:n.actions){
                    if(!"Batalkan".contentEquals(aksi.title))continue;
                    hasil.putString("kemajuan",item.optString("pesan"));
                    aksi.actionIntent.send();
                    terkirim=true;
                    break;
                }
            }
        }
        throw new TimeoutException();
    }

    @Override public void onStart(){
        Bundle hasil=new Bundle();
        try{
            Context c=getTargetContext();
            String url=opsi.getString("url","");
            if(!url.startsWith("https://"))throw new IllegalArgumentException();
            utama=startActivitySync(new Intent(c,Utama.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            long akhir=SystemClock.elapsedRealtime()+90000;
            while(!"true".equals(baca("typeof window.bagikan==='function'"))){
                if(SystemClock.elapsedRealtime()>akhir)throw new TimeoutException();
                Thread.sleep(500);
            }
            if("notifikasi".equals(opsi.getString("uji"))){
                ujiNotifikasi(c,hasil);
                return;
            }
            JSONArray sebelum=new JSONArray(Unduhan.daftar(c));
            String lama=sebelum.length()>0?sebelum.getJSONObject(0).getString("id"):"";
            boolean kiriman = "berkas".equals(opsi.getString("uji"));
            if(kiriman){
                if(!"true".equals(baca("window.terimaBerkas("+JSONObject.quote(url)+");!!document.querySelector('#unduhLuar')")))
                    throw new IllegalStateException();
                baca("document.querySelector('#unduhLuar').click()");
                hasil.putString("jenis","berkas");
            }else baca("window.bagikan("+JSONObject.quote(url)+")");
            akhir=SystemClock.elapsedRealtime()+180000;
            while(!kiriman && SystemClock.elapsedRealtime()<akhir){
                Thread.sleep(600);
                String status=baca("(()=>{const e=document.querySelector('#hasil .baris');if(!e)return '';"+
                    "if(e.classList.contains('kendala'))return 'gagal';"+
                    "if(e.querySelector('a'))return 'katalog';"+
                    "if(!e.querySelector('button.utama'))return '';"+
                    "const s=e.querySelector('select');if(s&&s.options.length>2)s.selectedIndex=s.options.length-2;"+
                    "const label=e.innerText.includes('pratinjau')?'pratinjau':'media';e.querySelector('button.utama').click();return label})()");
                if(status.equals("\"gagal\"")||status.equals("\"katalog\"")){
                    hasil.putString("status",status);
                    return;
                }
                if(status.contains("media")||status.contains("pratinjau")){
                    hasil.putString("jenis",status);
                    break;
                }
            }
            if(!hasil.containsKey("jenis"))throw new TimeoutException();
            akhir=SystemClock.elapsedRealtime()+360000;
            while(SystemClock.elapsedRealtime()<akhir){
                Thread.sleep(1200);
                JSONObject item=new JSONArray(Unduhan.daftar(c)).optJSONObject(0);
                if(item==null||lama.equals(item.optString("id")))continue;
                String status=item.getString("status");
                if(status.matches("Mengunduh|Menunggu"))continue;
                hasil.putString("status",status);
                JSONArray berkas=item.getJSONArray("berkas");
                int valid=0;
                long ukuran=0;
                for(int i=0;i<berkas.length();i++){
                    JSONObject b=berkas.getJSONObject(i);
                    android.net.Uri uri=android.net.Uri.parse(b.getString("alamat"));
                    android.graphics.BitmapFactory.Options o=new android.graphics.BitmapFactory.Options();
                    o.inJustDecodeBounds=true;
                    try(java.io.InputStream aliran=c.getContentResolver().openInputStream(uri)){
                        android.graphics.BitmapFactory.decodeStream(aliran,null,o);
                    }
                    if(o.outWidth>0&&o.outHeight>0)valid++;
                    else{
                        android.media.MediaExtractor pembaca=new android.media.MediaExtractor();
                        try{
                            pembaca.setDataSource(c,uri,null);
                            if(pembaca.getTrackCount()>0)valid++;
                        }finally{pembaca.release();}
                    }
                    ukuran+=b.getLong("ukuran");
                }
                hasil.putInt("berkas",berkas.length());
                hasil.putInt("valid",valid);
                hasil.putLong("ukuran",ukuran);
                return;
            }
            throw new TimeoutException();
        }catch(Exception e){
            hasil.putString("kendala",e.getClass().getSimpleName());
        }finally{
            finish(Activity.RESULT_OK,hasil);
        }
    }
}
