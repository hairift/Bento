package id.hairift.bento;

import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.webkit.*;
import android.widget.Toast;

import java.util.concurrent.*;
import java.io.*;
import java.net.URLConnection;
import java.util.*;
import org.json.*;


public class Utama extends Activity {
    private WebView layar;
    private ValueCallback<Uri[]> pemilih;
    private final ExecutorService pekerja = Executors.newFixedThreadPool(3);
    private static final String ASAL = "https://appassets.androidplatform.net/";

    @Override public void onCreate(Bundle awal) {
        super.onCreate(awal);
        layar = new WebView(this);
        android.widget.FrameLayout bingkai=new android.widget.FrameLayout(this);
        bingkai.addView(layar);
        setContentView(bingkai);
        getWindow().getDecorView().setSystemUiVisibility(0x2010);
        bingkai.setOnApplyWindowInsetsListener((v,inset)->{
            v.setPadding(0,inset.getSystemWindowInsetTop(),0,inset.getSystemWindowInsetBottom());
            return inset.consumeSystemWindowInsets();
        });
        WebSettings opsi = layar.getSettings();
        opsi.setJavaScriptEnabled(true);
        opsi.setDomStorageEnabled(true);
        opsi.setAllowFileAccess(false);
        opsi.setAllowContentAccess(false);
        layar.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){

                if(!r.getUrl().toString().startsWith(ASAL))return null;
                String nama=r.getUrl().getPath().substring(1);
                if(nama.contains(".."))return new WebResourceResponse("text/plain","UTF-8",null);
                String tipe=URLConnection.guessContentTypeFromName(nama);
                if(nama.endsWith(".mjs")||nama.endsWith(".js"))tipe="text/javascript";
                if(nama.endsWith(".css"))tipe="text/css";
                if(nama.endsWith(".svg"))tipe="image/svg+xml";
                if(nama.endsWith(".woff2"))tipe="font/woff2";
                try{return new WebResourceResponse(tipe,"UTF-8",getAssets().open(nama));}
                catch(IOException e){return new WebResourceResponse("text/plain","UTF-8",null);}

            }
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
                Uri alamat = r.getUrl();
                if ("https".equals(alamat.getScheme()) && r.isForMainFrame())
                    startActivity(new Intent(Intent.ACTION_VIEW,alamat));
                return true;
            }
        });
        layar.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> hasil,FileChooserParams opsi){
                if(pemilih!=null)pemilih.onReceiveValue(null);
                pemilih=hasil;
                Intent pilih=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*")
                    .addCategory(Intent.CATEGORY_OPENABLE)
                    .putExtra(Intent.EXTRA_ALLOW_MULTIPLE,opsi.getMode()==FileChooserParams.MODE_OPEN_MULTIPLE);
                startActivityForResult(pilih,7);
                return true;
            }
        });
        layar.addJavascriptInterface(this,"Android");
        
        layar.loadUrl(ASAL+"index.html");
    }
    @Override protected void onActivityResult(int kode,int hasil,Intent data){
        super.onActivityResult(kode,hasil,data);
        if(kode==7 && pemilih!=null){
            List<Uri> daftar=new ArrayList<>();
            if(hasil==RESULT_OK && data!=null){
                if(data.getData()!=null)daftar.add(data.getData());
                ClipData klip=data.getClipData();
                if(klip!=null)for(int i=0;i<klip.getItemCount();i++)daftar.add(klip.getItemAt(i).getUri());
            }
            pemilih.onReceiveValue(daftar.isEmpty()?null:daftar.toArray(new Uri[0]));
            pemilih=null;
        }
    }
    @Override protected void onNewIntent(Intent baru){
        super.onNewIntent(baru);
        setIntent(baru);
        layar.evaluateJavascript("bagikan("+JSONObject.quote(bagikan())+")",null);
    }
    @JavascriptInterface public boolean ringan(){return getPackageName().endsWith(".ringan");}
    @JavascriptInterface public String bagikan(){
        return Intent.ACTION_SEND.equals(getIntent().getAction())?getIntent().getStringExtra(Intent.EXTRA_TEXT):"";
    }
    @JavascriptInterface public void biometrik(){
        runOnUiThread(()->{
            android.hardware.biometrics.BiometricPrompt permintaan =
                new android.hardware.biometrics.BiometricPrompt.Builder(this)
                .setTitle("Buka Bento")
                .setNegativeButton("Batal",getMainExecutor(),(d,i)->layar.evaluateJavascript("hasilBiometrik(false)",null))
                .build();
            permintaan.authenticate(new CancellationSignal(),getMainExecutor(),
                new android.hardware.biometrics.BiometricPrompt.AuthenticationCallback(){
                    @Override public void onAuthenticationSucceeded(android.hardware.biometrics.BiometricPrompt.AuthenticationResult hasil){
                        layar.evaluateJavascript("hasilBiometrik(true)",null);
                    }
                    @Override public void onAuthenticationError(int kode,CharSequence teks){
                        layar.evaluateJavascript("hasilBiometrik(false)",null);
                    }
                });
        });
    }
    @JavascriptInterface public String tempel(){
        ClipData klip=getSystemService(ClipboardManager.class).getPrimaryClip();
        return klip==null?"":klip.getItemAt(0).coerceToText(this).toString();
    }
    private void pesan(String isi){
        runOnUiThread(()->Toast.makeText(this,isi,Toast.LENGTH_LONG).show());
    }
    @JavascriptInterface public void kirim(String id,String jalur,String masukan){
        pekerja.execute(()->{
            String isi="null",galat="null";
            try{
                JSONObject data=new JSONObject(masukan);
                if(jalur.equals("analisis")){
                    isi=Mesin.analisis(this,data);                }else if(jalur.equals("daftar"))isi=Unduhan.daftar(this);
                else {
                    Unduhan.ubah(this,jalur,data);
                    if(Build.VERSION.SDK_INT>=33&&checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=0 && jalur.equals("tambah"))
                        runOnUiThread(()->requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},8));
                }
            }catch(Exception e){galat=JSONObject.quote(e.toString());}
            String skrip="jawab("+JSONObject.quote(id)+","+isi+","+galat+")";
            layar.post(()->layar.evaluateJavascript(skrip,null));
        });
    }
    @JavascriptInterface public void buka(String id,String nama){
        try{
            Uri uri=Unduhan.uri(this,id,nama);
            Intent lihat=new Intent(Intent.ACTION_VIEW).setDataAndType(uri,getContentResolver().getType(uri))
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(lihat);
        }catch(Exception e){pesan("Tidak ada aplikasi yang dapat membuka berkas ini.");}
    }
    @JavascriptInterface public void simpan(String nama,String data){
        pekerja.execute(()->{
            try{
                File berkas=File.createTempFile("hasil","tmp",getCacheDir());
                tulis(berkas,data);
                Unduhan.terbit(this,berkas,new File(nama).getName());
                berkas.delete();
                pesan("Tersimpan di Unduhan/Bento");
            }catch(Exception e){pesan(e.toString());}
        });
    }
    private void tulis(File berkas,String data)throws Exception{
        try(FileOutputStream aliran=new FileOutputStream(berkas)){
            aliran.write(android.util.Base64.decode(data,0));
        }
    }
    @JavascriptInterface public void olah(String data,String jenis,int nilai,boolean hening){
        pekerja.execute(()->{
            try{
                Mesin.siap(this);
                File asal=File.createTempFile("sumber",".bin",getCacheDir());
                tulis(asal,data);
                String tipe=jenis.equals("mp3")||jenis.equals("wav")?jenis:"mp4";
                File hasil=File.createTempFile("Bento","."+tipe,getCacheDir());
                List<String> opsi=new ArrayList<>(Arrays.asList(getApplicationInfo().nativeLibraryDir+"/libffmpeg.so","-y","-v","error","-i",asal.getPath()));
                if(tipe.equals("mp4")){
                    opsi.add("-vf");opsi.add((jenis.equals("fps")?"fps=":"scale=-2:")+nilai);
                    if(hening)opsi.add("-an");
                }else opsi.add("-vn");
                opsi.add(hasil.getPath());
                ProcessBuilder proses=new ProcessBuilder(opsi).redirectErrorStream(true);
                proses.environment().put("LD_LIBRARY_PATH",getNoBackupFilesDir()+"/youtubedl-android/packages/ffmpeg/usr/lib");
                java.lang.Process p=proses.start();
                BufferedReader baca=new BufferedReader(new InputStreamReader(p.getInputStream()));
                while(baca.readLine()!=null){}
                asal.delete();
                if(p.waitFor()!=0)throw new IOException("Format tidak didukung");
                Unduhan.terbit(this,hasil,"Bento."+tipe);
                hasil.delete();
                pesan("Tersimpan di Unduhan/Bento");
            }catch(Exception e){pesan(e.toString());}
        });
    }
}




