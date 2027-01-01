package id.hairift.bento;

import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.provider.MediaStore;
import android.webkit.MimeTypeMap;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;
import org.json.*;



public class Unduhan extends Service {
    private static final String KANAL="unduhan";
    private static final Set<String> aktif=new HashSet<>();
    private static JSONArray data;
    private PowerManager.WakeLock daya;
    private final ExecutorService pengatur=Executors.newSingleThreadExecutor();
    private volatile int permintaan;
    private final ExecutorService pekerja=Executors.newFixedThreadPool(20);

    static String url(JSONObject item)throws Exception{
        String teks=item.getString("url");
        if(!teks.matches("https?://[^\\s]+"))throw new IOException("Tautan tidak valid");
        return teks;
    }
    private static SharedPreferences basis(Context c){
        return c.getSharedPreferences("bento",MODE_PRIVATE);
    }
    private static void muat(Context c)throws JSONException{
        if(data!=null)return;
        data=new JSONArray(basis(c).getString("daftar","[]"));
        for(int i=0;i<data.length();i++){
            JSONObject x=data.getJSONObject(i);
            if(x.getString("status").matches("Menunggu|Mengunduh"))x.put("status","Dijeda");
        }
    }
    static synchronized String daftar(Context c)throws JSONException{
        muat(c);
        return data.toString();
    }
    static synchronized void tambahHasil(Context c,String id,String nama,Uri tujuan,long ukuran)throws Exception{
        muat(c);
        for(int i=0;i<data.length();i++){
            JSONObject item=data.getJSONObject(i);
            if(!id.equals(item.getString("id")))continue;
            item.getJSONArray("berkas").put(new JSONObject().put("nama",nama).put("alamat",tujuan.toString()).put("ukuran",ukuran));
            catat(c);
            return;
        }
    }
    static synchronized Uri uri(Context c,String id,String nama)throws Exception{
        muat(c);
        for(int i=0;i<data.length();i++){
            JSONObject x=data.getJSONObject(i);
            if(!id.equals(x.getString("id")))continue;
            JSONArray koleksi=x.getJSONArray("berkas");
            for(int n=0;n<koleksi.length();n++){
                JSONObject b=koleksi.getJSONObject(n);
                if(nama.equals(b.getString("nama")))return Uri.parse(b.getString("alamat"));
            }
        }
        throw new IOException();
    }
    private static void catat(Context c){
        basis(c).edit().putString("daftar",data.toString()).apply();
    }
    static synchronized void ubah(Context c,String jalur,JSONObject item)throws Exception{
        muat(c);
        boolean mulai=false;
        if(jalur.equals("tambah")){
            url(item);
            item.put("id",UUID.randomUUID().toString()).put("status","Menunggu")
                .put("waktu",System.currentTimeMillis()).put("berkas",new JSONArray());
            JSONArray baru=new JSONArray().put(item);
            for(int i=0;i<data.length();i++)baru.put(data.get(i));
            data=baru;
            mulai=true;
        }else{
            String id=item.getString("id");
            for(int i=0;i<data.length();i++){
                JSONObject x=data.getJSONObject(i);
                if(!id.equals(x.getString("id")))continue;
                switch(item.getString("perintah")){
                    case "favorit":x.put("favorit",!x.optBoolean("favorit"));break;
                    case "hapus":if(!aktif.contains(id))data.remove(i);break;
                    case "lanjut":
                        if(!aktif.contains(id)&&!x.getString("status").equals("Selesai")){
                            x.put("status","Menunggu");mulai=true;
                        }
                        break;
                    case "jeda":case "batal":
                        if(!x.getString("status").matches("Menunggu|Mengunduh"))break;
                        x.put("status",item.getString("perintah").equals("jeda")?"Dijeda":"Dibatalkan");
                        if(aktif.contains(id)){
                            Rentang.batal(id);
                            Mesin.batal(id);
                        }
                        break;
                }
                break;
            }
        }
        // Selesaikan pencatatan pembatalan pada pekerja sebelum pengamat membaca status.
        if("batal".equals(item.optString("perintah")) || "jeda".equals(item.optString("perintah"))){
            if(!basis(c).edit().putString("daftar",data.toString()).commit())
                throw new IOException("Status unduhan belum tersimpan.");
        }else catat(c);
        if(mulai)c.startForegroundService(new Intent(c,Unduhan.class));
    }
    static void langsung(JSONObject x,File dir,String nama,Kemajuan kemajuan)throws Exception{
        String jenis=Rentang.ambil(x.getString("id"),url(x),dir,kemajuan);
        // Beberapa versi Android hanya memetakan audio/x-wav.
        String ekstensi;
        switch(jenis){
            case "audio/wav":
            case "audio/wave":
            case "audio/vnd.wave":
            case "audio/x-wav": ekstensi="wav"; break;
            case "audio/x-m4a": ekstensi="m4a"; break;
            case "audio/mp3": ekstensi="mp3"; break;
            default: ekstensi=MimeTypeMap.getSingleton().getExtensionFromMimeType(jenis);
        }
        if(ekstensi==null)ekstensi="bin";
        File hasil=new File(dir,nama+"-001."+ekstensi);
        if(!new File(dir,"unduhan.part").renameTo(hasil))throw new IOException("Gagal menyimpan");
    }
    static Uri terbit(Context c,File asal,String nama)throws Exception{
        String ekstensi=nama.substring(nama.lastIndexOf('.')+1).toLowerCase(Locale.ROOT);
        String tipe=MimeTypeMap.getSingleton().getMimeTypeFromExtension(ekstensi);
        if(tipe==null)tipe=ekstensi.equals("wav")?"audio/wav":"application/octet-stream";
        ContentResolver penyedia=c.getContentResolver();
        String tujuan=basis(c).getString("folder","");
        if(!tujuan.isEmpty()){
            Uri pohon=Uri.parse(tujuan);
            Uri induk=android.provider.DocumentsContract.buildDocumentUriUsingTree(pohon,
                android.provider.DocumentsContract.getTreeDocumentId(pohon));
            Uri dokumen=android.provider.DocumentsContract.createDocument(penyedia,induk,tipe,nama);
            if(dokumen==null)throw new IOException("Folder tidak dapat ditulis. Pilih ulang folder.");
            try(OutputStream keluar=penyedia.openOutputStream(dokumen,"w")){
                java.nio.file.Files.copy(asal.toPath(),keluar);
            }catch(Exception e){
                android.provider.DocumentsContract.deleteDocument(penyedia,dokumen);
                throw e;
            }
            return dokumen;
        }
        ContentValues nilai=new ContentValues();
        nilai.put(MediaStore.MediaColumns.DISPLAY_NAME,nama);
        nilai.put(MediaStore.MediaColumns.MIME_TYPE,tipe);
        nilai.put(MediaStore.MediaColumns.RELATIVE_PATH,"Download/Bento");
        nilai.put(MediaStore.MediaColumns.IS_PENDING,1);
        Uri alamat=penyedia.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI,nilai);
        if(alamat==null)throw new IOException("Penyimpanan tidak tersedia");
        try(OutputStream keluar=penyedia.openOutputStream(alamat)){
            java.nio.file.Files.copy(asal.toPath(),keluar);
        }catch(Exception e){penyedia.delete(alamat,null,null);throw e;}
        nilai.clear();
        nilai.put(MediaStore.MediaColumns.IS_PENDING,0);
        penyedia.update(alamat,nilai,null,null);
        return alamat;
    }
    @Override public IBinder onBind(Intent i){return null;}
    @Override public void onCreate(){
        super.onCreate();
        getSystemService(NotificationManager.class).createNotificationChannel(
            new NotificationChannel(KANAL,"Unduhan",NotificationManager.IMPORTANCE_LOW));
        daya=getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK,"Bento:Unduhan");
        daya.acquire(3600000);
    }
    // Android 15 memberi waktu singkat untuk menghentikan layanan dataSync.
    @Override public void onTimeout(int nomor,int jenis){
        pengatur.execute(()->{
            try{
                synchronized(Unduhan.class){
                    muat(this);
                    for(int i=0;i<data.length();i++){
                        JSONObject x=data.getJSONObject(i);
                        if(x.optString("status").matches("Menunggu|Mengunduh"))
                            x.put("status","Dijeda").put("pesan","Batas waktu Android tercapai");
                    }
                    catat(this);
                    for(String id:aktif){
                        Rentang.batal(id);
                        Mesin.batal(id);
                    }
                }
            }catch(Exception e){android.util.Log.w("Bento","Gagal menjeda antrean",e);}
        });
        stopSelf();
    }
    @Override public void onDestroy(){
        if(daya.isHeld())daya.release();
        pengatur.shutdown();
        pekerja.shutdown();
        super.onDestroy();
    }
    private Notification pemberitahuan(String teks,int persen,String id){
        Notification.Builder b=new Notification.Builder(this,KANAL).setSmallIcon(android.R.drawable.stat_sys_download)
            .setContentTitle("Bento").setContentText(teks).setOnlyAlertOnce(true)
            .setProgress(100,persen,persen<=0);
        if(id!=null)b.addAction(new Notification.Action.Builder(null,"Batalkan",PendingIntent.getService(this,id.hashCode(),
            new Intent(this,Unduhan.class).setAction("id.hairift.bento.BATAL."+id).putExtra("batal",id),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT)).build());
        return b.build();
    }
    @Override public int onStartCommand(Intent maksud,int tanda,int nomor){
        startForeground(1,pemberitahuan("Menyiapkan unduhan",0,null));
        permintaan=nomor;
        pengatur.execute(()->{
            try{
                if(maksud!=null&&maksud.hasExtra("batal")){
                    ubah(this,"aksi",new JSONObject().put("id",maksud.getStringExtra("batal")).put("perintah","batal"));
                }
                antre(nomor);
            }catch(Exception e){stopSelf(nomor);}
        });
        return START_NOT_STICKY;
    }
    private void antre(int nomor)throws Exception{
        synchronized(Unduhan.class){
            muat(this);
            for(int i=data.length()-1;i>=0;i--){
                JSONObject x=data.getJSONObject(i);
                if(!x.getString("status").equals("Menunggu")||aktif.size()>=x.optInt("batas",3))continue;
                x.put("status","Mengunduh").put("pesan","").put("gerak",System.currentTimeMillis());
                aktif.add(x.getString("id"));
                pekerja.execute(()->unduh(x));
            }
            catat(this);
            if(aktif.isEmpty())stopSelf(nomor);
        }
    }
    private static synchronized boolean berjalan(JSONObject x){
        return "Mengunduh".equals(x.optString("status"));
    }
    private void unduh(JSONObject x){
        String id=x.optString("id");
        try{
            File dir=new File(getFilesDir(),id);
            dir.mkdirs();
            String nama=x.getString("nama").replace('/','_').replace('%','_');
            long[] terakhir={0};
            Kemajuan kemajuan=(persen,baris)->{
                synchronized(Unduhan.class){
                    try{x.put("persen",persen.intValue()).put("pesan",baris).put("gerak",System.currentTimeMillis());}catch(JSONException ignored){}
                }
                long waktu=SystemClock.elapsedRealtime();
                if(waktu-terakhir[0]>=750){
                    terakhir[0]=waktu;
                    getSystemService(NotificationManager.class).notify(1,pemberitahuan(baris,persen.intValue(),id));
                }
                return "Mengunduh".equals(x.optString("status"));
            };
            if(!kemajuan.lapor(0f,"Menyiapkan unduhan"))return;
            Pemulihan.jalankan(()->{
                Mesin.unduh(this,x,dir,nama,kemajuan);
                return null;
            },()->berjalan(x),n->kemajuan.lapor((float)x.optDouble("persen",0),
                "Menyambung kembali ("+n+"/3)"));
            if(!x.optString("status").equals("Mengunduh"))return;
            File[] hasil=Objects.requireNonNull(dir.listFiles());
            Arrays.sort(hasil,Comparator.comparing(File::getName));
            for(File f:hasil){
                if(!f.isFile()||f.length()==0||f.getName().matches(".*(?:[.]part(?:-Frag[0-9]+)?|[.]ytdl|[.]temp[.][^.]+)$"))continue;
                Uri alamat=terbit(this,f,f.getName());
                synchronized(Unduhan.class){
                    x.getJSONArray("berkas").put(new JSONObject().put("nama",f.getName()).put("ukuran",f.length()).put("alamat",alamat.toString()));
                }
                f.delete();
            }
            synchronized(Unduhan.class){
                if(x.getJSONArray("berkas").length()==0)throw new IOException("Tidak ada berkas");
                x.put("status","Selesai").put("persen",100).put("pesan","");
            }
        }catch(Exception e){
            synchronized(Unduhan.class){
                try{if(x.optString("status").equals("Mengunduh"))x.put("status","Gagal").put("pesan",e.toString());}catch(JSONException ignored){}
            }
        }finally{
            synchronized(Unduhan.class){
                aktif.remove(id);
                int nomor=permintaan;
                try{antre(nomor);}catch(Exception e){stopSelf(nomor);}
            }
        }
    }
}
