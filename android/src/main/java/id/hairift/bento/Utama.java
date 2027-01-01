package id.hairift.bento;

import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.webkit.*;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewOutcomeReceiver;
import androidx.webkit.WebViewStartUpConfig;
import androidx.webkit.WebViewStartUpResult;
import androidx.webkit.WebViewStartupException;
import android.widget.*;
import android.view.*;
import android.graphics.Color;
import android.provider.DocumentsContract;

import java.util.concurrent.*;
import java.io.*;
import java.net.URLConnection;
import java.util.*;
import org.json.*;


public class Utama extends Activity {
    private WebView layar;
    private KolomTautan tautanAsli;
    @JavascriptInterface public boolean kolomAsli(){return Build.VERSION.SDK_INT>=36;}
    @JavascriptInterface public void teksTautan(String teks){
        bingkai.post(()->{if(tautanAsli!=null)tautanAsli.isi(teks);});
    }
    @JavascriptInterface public void posisiTautan(int x,int y,int w,int h,int ukuran,boolean gelap,String petunjuk){
        bingkai.post(()->{
            if(tautanAsli!=null)tautanAsli.letak(x,y,w,h,ukuran,gelap,petunjuk);
        });
    }

    private ValueCallback<Uri[]> pemilih;
    private final ExecutorService pekerja = Executors.newFixedThreadPool(3);
    private static final String ASAL = "https://appassets.androidplatform.net/";

    @Override public void onCreate(Bundle awal) {
        super.onCreate(awal);
        // Hindari menyalin bitmap satu layar ke GPU virtual pada setiap bingkai.
        boolean virtual=Build.HARDWARE.startsWith("ranchu")||Build.HARDWARE.equals("goldfish");
        if(!virtual && !getSystemService(ActivityManager.class).isLowRamDevice()){
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED);
        }
        getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(0xfffcfbf8));
        bingkai = new FrameLayout(this);
        bingkai.setBackgroundColor(0xfffcfbf8);
        setContentView(bingkai);
        getWindow().getDecorView().setSystemUiVisibility(0x2010);
        bingkai.setOnApplyWindowInsetsListener((v,inset)->{
            v.setPadding(0,inset.getSystemWindowInsetTop(),0,inset.getSystemWindowInsetBottom());
            return inset.consumeSystemWindowInsets();
        });
        pembuka = new LinearLayout(this);
        // Sentuhan selama pemuatan tidak boleh diteruskan ke WebView di bawahnya.
        pembuka.setClickable(true);
        pembuka.setOrientation(LinearLayout.VERTICAL);
        pembuka.setGravity(Gravity.CENTER);
        pembuka.setBackgroundColor(0xfffcfbf8);
        ImageView logo = new ImageView(this);
        logo.setImageResource(R.drawable.bento);
        int ukuran = (int)(116 * getResources().getDisplayMetrics().density);
        pembuka.addView(logo,ukuran,ukuran);
        kabar = new TextView(this);
        kabar.setTextSize(17);
        kabar.setTextColor(Color.rgb(40,37,32));
        kabar.setGravity(Gravity.CENTER);
        pembuka.addView(kabar);
        ulang = new Button(this);
        ulang.setText("Muat ulang");
        ulang.setOnClickListener(v -> {
            // Kembalikan peristiwa sentuh sebelum meminta Chromium memuat halaman.
            ulang.setEnabled(false);
            bingkai.post(()->{
                if(isDestroyed()||isFinishing())return;
                menunggu();
                if(!dimulai)rencanakan();
                else if(layar==null)mulai(true);
                else muatHalaman();
            });
        });
        pembuka.addView(ulang);
        bingkai.addView(pembuka);
        menunggu();
    }
    private boolean dimulai;
    private boolean aktif;
    private boolean tertunda;
    // Beberapa perangkat memulihkan aktivitas tanpa mengirim perubahan fokus awal.
    // Jangan bergantung pada satu peristiwa itu untuk menyiapkan WebView.
    private boolean lewatTenggatFokus;
    private boolean bolehMulai(){
        return aktif && !isFinishing() && !isDestroyed() &&
            (hasWindowFocus() || (lewatTenggatFokus && bingkai.isAttachedToWindow()));
    }
    private final Runnable periksaPemulihan=()->{
        if(!aktif || this.siap || isFinishing() || isDestroyed())return;
        lewatTenggatFokus=true;
        this.bingkai.requestLayout();
        this.bingkai.postInvalidateOnAnimation();
        rencanakan();
    };
    private void lanjutkan(){
        if(layar!=null)return;
        if(!bolehMulai()){
            tertunda=true;
            return;
        }
        tertunda=false;
        mulai(false);
    }
    // Mulai Chromium setelah antrean UI lancar dan fokus tidak berpindah.
    private final Runnable periksaFokus=this::periksaKesiapan;
    private long target, mulaiMenunggu;
    private int lancar;
    private void rencanakan(){
        bingkai.removeCallbacks(periksaFokus);
        if(!bolehMulai())return;
        if(tertunda){bingkai.post(this::lanjutkan);return;}
        if(dimulai)return;
        mulaiMenunggu=SystemClock.uptimeMillis();
        lancar=0;
        jadwal();
    }
    private void jadwal(){
        target=SystemClock.uptimeMillis()+250;
        bingkai.postDelayed(periksaFokus,250);
    }
    private void periksaKesiapan(){
        if(dimulai||!bolehMulai())return;
        long kini=SystemClock.uptimeMillis();
        lancar=kini-target>150?0:lancar+1;
        boolean virtual=Build.HARDWARE.startsWith("ranchu")||Build.HARDWARE.equals("goldfish");
        if(lancar<(virtual?8:2)){
            if(kini-mulaiMenunggu>15000){
                if(ulang.getVisibility()!=View.VISIBLE)
                    gagal("Sistem sedang sibuk. Tunggu sebentar atau muat ulang.");
                // Tetap pantau selama aktivitas terlihat agar bisa pulih tanpa sentuhan.
                jadwal();
                return;
            }
            jadwal();
            return;
        }
        menunggu();
        dimulai=true;
        try{
            WebViewCompat.startUpWebView(getApplicationContext(),
                new WebViewStartUpConfig.Builder(pekerja).build(),
                new WebViewOutcomeReceiver<WebViewStartUpResult,WebViewStartupException>(){
                    @Override public void onResult(WebViewStartUpResult hasil){
                        bingkai.post(Utama.this::lanjutkan);
                    }
                    @Override public void onError(WebViewStartupException galat){
                        bingkai.post(()->{dimulai=false;gagal("WebView belum siap. Periksa pembaruan Android System WebView.");});
                    }
                });
        }catch(RuntimeException e){
            dimulai=false;
            gagal("WebView belum siap. Coba lagi.");
        }
    }
    @Override public void onWindowFocusChanged(boolean fokus){
        super.onWindowFocusChanged(fokus);
        if(bingkai!=null){
            rencanakan();
            if(fokus)gambarUlang();
        }
    }
    // Saat jendela muncul lagi, minta bingkai baru tanpa memuat ulang halaman.
    private void gambarUlang(){
        WebView asal=layar;
        if(asal==null||!aktif||!siap||!hasWindowFocus())return;
        bingkai.requestLayout();
        bingkai.postInvalidateOnAnimation();
        asal.postInvalidateOnAnimation();
        asal.postDelayed(()->{
            if(asal==layar && siap && aktif && hasWindowFocus()){
                asal.invalidate();
                getWindow().getDecorView().postInvalidateOnAnimation();
            }
        },350);
    }
    private boolean macet;
    private FrameLayout bingkai;
    private LinearLayout pembuka;
    private TextView kabar;
    private Button ulang;
    private boolean siap;
    private int generasi;

    private void menunggu(){
        siap=false;
        pembuka.setVisibility(View.VISIBLE);
        kabar.setText("Menyiapkan Bento…");
        ulang.setVisibility(View.GONE);
    }
    private void gagal(String alasan){
        siap=false;
        kabar.setText(alasan);
        ulang.setEnabled(true);
        ulang.setVisibility(View.VISIBLE);
        pembuka.setVisibility(View.VISIBLE);
    }
    private void lepaskan(){
        if(layar==null)return;
        ++permintaanHalaman;
        WebView lama=layar;
        layar=null;
        bingkai.removeView(lama);
        lama.destroy();
    }
    private int permintaanHalaman;
    private void muatHalaman(){
        WebView asal=layar;
        if(asal==null)return;
        macet=false;
        int nomor=++permintaanHalaman;
        try{
            asal.loadUrl(ASAL+"index.html?sesi="+nomor);
        }catch(RuntimeException galat){
            gagal("Halaman lokal gagal dibuka. Coba muat ulang.");
            return;
        }
        bingkai.postDelayed(()->{
            if(isDestroyed()||asal!=layar||nomor!=permintaanHalaman||siap||
               ulang.getVisibility()==View.VISIBLE)return;
            // Perangkat sibuk dapat menyelesaikan pemuatan setelah batas ini.
            // Biarkan halaman lama berjalan sampai pengguna memilih muat ulang.
            gagal("Bento masih dimuat. Tunggu atau coba muat ulang.");
        },30000);
    }
    private void mulai(boolean pemulihan){
        if(isDestroyed()||isFinishing()||layar!=null)return;
        menunggu();
        int sesi=++generasi;
        try{
            buatLayar(sesi,pemulihan);
        }catch(RuntimeException e){
            lepaskan();
            gagal("WebView gagal dimulai. Periksa Android System WebView.");
        }
    }
    private void buatLayar(int sesi,boolean pemulihan){
        macet=false;
        layar = new WebView(this);
        layar.setWebViewRenderProcessClient(new WebViewRenderProcessClient(){
            @Override public void onRenderProcessUnresponsive(WebView v, WebViewRenderProcess proses){
                if(v!=layar || macet || !siap)return;
                macet=true;
                gagal("Tampilan belum merespons. Tunggu atau muat ulang halaman.");
            }
            @Override public void onRenderProcessResponsive(WebView v, WebViewRenderProcess proses){
                if(v!=layar||!macet)return;
                macet=false;
                siap=true;
                pembuka.setVisibility(View.GONE);
                gambarUlang();
            }
        });
        layar.setBackgroundColor(0xfffcfbf8);
        if(pemulihan && bingkai.isHardwareAccelerated())layar.setLayerType(View.LAYER_TYPE_SOFTWARE,null);
        bingkai.addView(layar,0,new FrameLayout.LayoutParams(-1,-1));
        if(kolomAsli()){
            if(tautanAsli!=null)bingkai.removeView(tautanAsli);
            tautanAsli=new KolomTautan(this,layar);
            bingkai.addView(tautanAsli,1,new FrameLayout.LayoutParams(1,1));
            layar.setOnTouchListener((v,aksi)->{
                if(aksi.getActionMasked()==MotionEvent.ACTION_DOWN && tautanAsli.hasFocus())tautanAsli.clearFocus();
                return false;
            });
        }
        WebSettings opsi = layar.getSettings();
        opsi.setJavaScriptEnabled(true);
        opsi.setDomStorageEnabled(true);
        opsi.setAllowFileAccess(false);
        opsi.setAllowContentAccess(true);
        layar.setWebViewClient(new WebViewClient(){
            @Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail info){
                if(v!=layar)return true;
                lepaskan();
                if(!aktif||!hasWindowFocus()){tertunda=true;menunggu();}
                else if(!pemulihan)bingkai.post(()->{if(sesi==generasi)mulai(true);});
                else gagal("Tampilan terhenti. Muat ulang untuk melanjutkan.");
                return true;
            }
            @Override public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){
                if(v==layar && r.isForMainFrame())gagal("Halaman lokal gagal dimuat.");
            }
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
                String[] jenis=opsi.getAcceptTypes();
                if(jenis.length==1){
                    if(".pdf".equals(jenis[0]))pilih.setType("application/pdf");
                    else if(jenis[0].matches("(image|video|audio)/[*]|application/pdf"))pilih.setType(jenis[0]);
                }
                pilih.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                try{startActivityForResult(pilih,7);}
                catch(android.content.ActivityNotFoundException e){pemilih=null;hasil.onReceiveValue(null);}
                return true;
            }
        });
        layar.addJavascriptInterface(this,"Android");

        muatHalaman();
    }
    @JavascriptInterface public void tampil(int sesi){
        runOnUiThread(()->{
            if(sesi!=permintaanHalaman||layar==null)return;
            if(!bingkai.isHardwareAccelerated()){
                // Tunggu gambar pertama sebelum melepas layar pembuka.
                WebView asal=layar;
                asal.getViewTreeObserver().addOnDrawListener(new ViewTreeObserver.OnDrawListener(){
                    boolean selesai;
                    @Override public void onDraw(){
                        if(selesai||sesi!=permintaanHalaman||asal!=layar||asal.getContentHeight()==0)return;
                        selesai=true;
                        asal.post(()->{
                            if(asal.getViewTreeObserver().isAlive())asal.getViewTreeObserver().removeOnDrawListener(this);
                            if(sesi!=permintaanHalaman||asal!=layar)return;
                            siap=true;
                            gambarUlang();
                            pembuka.setVisibility(View.GONE);
                            android.util.Log.i("Bento","Beranda siap");
                        });
                    }
                });
                pembuka.getBackground().setAlpha(254);
                asal.invalidate();
                return;
            }
            layar.postVisualStateCallback(sesi,new WebView.VisualStateCallback(){
                @Override public void onComplete(long id){
                    if(id!=permintaanHalaman||layar==null)return;
                    siap=true;
                    pembuka.setVisibility(View.GONE);
                    android.util.Log.i("Bento","Beranda siap");
                }
            });
        });
    }
    @Override protected void onPause(){
        aktif=false;
        lewatTenggatFokus=false;
        bingkai.removeCallbacks(periksaPemulihan);
        bingkai.removeCallbacks(periksaFokus);
        super.onPause();
    }
    // Jangan menunggu Chromium saat fokus berpindah ke pemilih berkas.
    private boolean dijeda;
    @Override protected void onStop(){
        super.onStop();
        if(layar!=null&&!dijeda){layar.onPause();dijeda=true;}
    }
    @Override protected void onResume(){
        super.onResume();
        aktif=true;
        bingkai.postDelayed(periksaPemulihan,3000);
        if(layar!=null){if(dijeda)layar.onResume();dijeda=false;gambarUlang();}
        rencanakan();
    }
    @Override protected void onDestroy(){
        ++generasi;
        lepaskan();
        pekerja.shutdownNow();
        super.onDestroy();
    }
    @JavascriptInterface public String folder(){
        return getSharedPreferences("bento",MODE_PRIVATE).getString("folder","");
    }
    @JavascriptInterface public void pilihFolder(boolean bawaan){
        if(bawaan){
            getSharedPreferences("bento",MODE_PRIVATE).edit().remove("folder").apply();
            pesan("Tujuan kembali ke Unduhan/Bento");
        }else runOnUiThread(()->startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE),9));
    }
    @Override protected void onActivityResult(int kode,int hasil,Intent data){
        super.onActivityResult(kode,hasil,data);
        if(kode==10&&hasil==RESULT_OK&&data!=null&&siap&&layar!=null){
            String metode=data.getBooleanExtra("berkas",false)?"terimaBerkas":"bagikan";
            layar.evaluateJavascript(metode+"("+JSONObject.quote(data.getStringExtra("media"))+")",null);
        }
        if(kode==9&&hasil==RESULT_OK&&data!=null&&data.getData()!=null){
            try{
                Uri uri=data.getData();
                getContentResolver().takePersistableUriPermission(uri,data.getFlags()&
                    (Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION));
                getSharedPreferences("bento",MODE_PRIVATE).edit().putString("folder",uri.toString()).apply();
                pesan("Folder tujuan tersimpan");
            }catch(SecurityException e){pesan("Izin folder tidak dapat disimpan.");}
        }
        if(kode==7 && pemilih!=null){
            java.util.Set<Uri> daftar=new java.util.LinkedHashSet<>();
            if(hasil==RESULT_OK && data!=null){
                if(data.getData()!=null)daftar.add(data.getData());
                ClipData klip=data.getClipData();
                if(klip!=null)for(int i=0;i<klip.getItemCount();i++)daftar.add(klip.getItemAt(i).getUri());
            }
            daftar.removeIf(uri->uri==null||!"content".equals(uri.getScheme()));
            pemilih.onReceiveValue(daftar.isEmpty()?null:daftar.toArray(new Uri[0]));
            pemilih=null;
        }
    }
    @Override protected void onNewIntent(Intent baru){
        super.onNewIntent(baru);
        setIntent(baru);
        if(siap && layar!=null && Intent.ACTION_SEND.equals(baru.getAction()))layar.evaluateJavascript("bagikan("+JSONObject.quote(bagikan())+")",null);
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
    @JavascriptInterface public void salin(String teks){
        runOnUiThread(()->getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("Bento",teks)));
    }
    private String bacaPublik(JSONObject data)throws Exception{
        return bacaPublik(new java.net.URL(data.getString("url")),0);
    }
    private String bacaPublik(java.net.URL tujuan,int langkah)throws Exception{
        String host=tujuan.getHost().toLowerCase(Locale.ROOT);
        boolean katalog=host.equals("www.pixiv.net")&&tujuan.getPath().matches("/ajax/illust/[0-9]+(/pages)?")||host.equals("www.tiktok.com")&&tujuan.getPath().equals("/oembed")||host.equals("open.spotify.com")&&tujuan.getPath().equals("/oembed")||
            host.equals("itunes.apple.com")&&tujuan.getPath().equals("/lookup");
        boolean tiktok=host.matches("(www[.]|vm[.]|vt[.]|m[.])?tiktok[.]com")&&!katalog;
        boolean album=host.matches("[a-z0-9-]+[.]bandcamp[.]com") &&
            tujuan.getPath().matches("/(album|track)/[a-z0-9-]+/?");
        boolean halaman=album||tiktok||host.equals("www.tiktok.com")&&tujuan.getPath().matches("/@[a-zA-Z0-9_.]{2,24}")||host.matches("([a-z0-9-]+[.])*(reddit[.]com|redd[.]it|pixiv[.]net|douyin[.]com|iesdouyin[.]com|xiaohongshu[.]com|xhslink[.](com|cn)|rednote[.]com|weibo[.](com|cn)|threads[.](net|com)|terabox[.]com|teraboxapp[.]com|1024tera[.]com|teraboxlink[.]com)");
        if(!tujuan.getProtocol().equals("https")||tujuan.getUserInfo()!=null||
            tujuan.getPort()!=-1||(!katalog&&!halaman))throw new IOException("Alamat tidak didukung.");
        java.net.HttpURLConnection sambungan=(java.net.HttpURLConnection)tujuan.openConnection();
        sambungan.setConnectTimeout(10000);
        sambungan.setReadTimeout(15000);
        sambungan.setInstanceFollowRedirects(false);
        try{
            if(tiktok||host.equals("www.iesdouyin.com")||host.matches("(www[.])?(rednote|xiaohongshu)[.]com"))sambungan.setRequestProperty("User-Agent","Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36");
            int kode=sambungan.getResponseCode();
            if(kode>=300&&kode<400&&langkah<5&&sambungan.getHeaderField("Location")!=null){
                java.net.URL lanjut=new java.net.URL(tujuan,sambungan.getHeaderField("Location"));
                String domain=host.matches("([a-z0-9-]+[.])*(terabox|teraboxapp|1024tera|teraboxlink)[.]com")
                    ?"([a-z0-9-]+[.])*(terabox|teraboxapp|1024tera|teraboxlink)[.]com"
                    :tiktok?"([a-z0-9-]+[.])*tiktok[.]com":"([a-z0-9-]+[.])*threads[.](com|net)";
                if(host.matches(domain)&&lanjut.getHost().matches(domain)){
                    sambungan.disconnect();
                    return bacaPublik(lanjut,langkah+1);
                }
            }
            if(sambungan.getResponseCode()!=200)throw new IOException("HTTP "+sambungan.getResponseCode());
            try(InputStream aliran=sambungan.getInputStream();ByteArrayOutputStream isi=new ByteArrayOutputStream()){
                byte[] blok=new byte[8192];
                for(int n;(n=aliran.read(blok))!=-1;){
                    if(isi.size()+n>4000000)throw new IOException("Respons terlalu besar.");
                    isi.write(blok,0,n);
                }
                String teks=isi.toString("UTF-8");
                return katalog?new JSONObject(teks).toString():new JSONObject().put("url",tujuan.toString()).put("html",teks).toString();
            }
        }finally{sambungan.disconnect();}
    }
    @JavascriptInterface public String tempel(){
        ClipData klip=getSystemService(ClipboardManager.class).getPrimaryClip();
        return klip==null?"":klip.getItemAt(0).coerceToText(this).toString();
    }
    private void pesan(String isi){
        runOnUiThread(()->Toast.makeText(this,isi,Toast.LENGTH_LONG).show());
    }
    private String diagnostik(String nama)throws Exception{
        String url;
        try(BufferedReader data=new BufferedReader(new InputStreamReader(getAssets().open("vendor/layanan.json"),"UTF-8"))){
            url=new JSONObject(data.readLine()).getString(nama);
        }
        return periksaAlamat(url);
    }
    private String cekNama(JSONObject data)throws Exception{
        String nama=data.getString("nama").trim().replaceFirst("^@", "");
        if(!nama.matches("[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,63}"))
            throw new IOException("Nama pengguna tidak valid.");
        String tujuan;
        try(BufferedReader input=new BufferedReader(new InputStreamReader(getAssets().open("vendor/profil.json"),"UTF-8"))){
            tujuan=new JSONObject(input.readLine()).getString(data.getString("situs"));
        }
        return periksaAlamat("https://"+tujuan+nama);
    }
    private String periksaAlamat(String url)throws Exception{
        long awal=SystemClock.elapsedRealtime();
        java.net.HttpURLConnection k=(java.net.HttpURLConnection)new java.net.URL(url).openConnection();
        try{
            k.setInstanceFollowRedirects(false);
            k.setRequestMethod("HEAD");
            k.setUseCaches(false);
            k.setConnectTimeout(5000);
            k.setReadTimeout(5000);
            int kode=k.getResponseCode();
            return new JSONObject().put("kode",kode).put("waktu",SystemClock.elapsedRealtime()-awal).toString();
        }finally{k.disconnect();}
    }
    @JavascriptInterface public void kirim(String id,String jalur,String masukan){
        WebView asal=layar;
        pekerja.execute(()->{
            String isi="null",galat="null";
            try{
                JSONObject data=new JSONObject(masukan);
                if(jalur.equals("diagnostik"))isi=diagnostik(data.getString("nama"));
                else if(jalur.equals("cek-nama"))isi=cekNama(data);
                else if(jalur.equals("hilang"))isi=Koleksi.hilang(this);
                else if(jalur.equals("album"))Koleksi.gabung(this,data.getString("id"));
                else if(jalur.equals("baca"))isi=Pemulihan.jalankan(()->bacaPublik(data),()->layar==asal,n->{});
                else if(jalur.equals("analisis")){
                    isi=Pemulihan.jalankan(()->Mesin.analisis(this,data),()->layar==asal,n->{});
                }else if(jalur.equals("daftar"))isi=Unduhan.daftar(this);
                else {
                    Unduhan.ubah(this,jalur,data);
                    if(Build.VERSION.SDK_INT>=33&&checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=0 && jalur.equals("tambah"))
                        runOnUiThread(()->requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},8));
                }
            }catch(Exception e){galat=JSONObject.quote(e.toString());}
            String skrip="jawab("+JSONObject.quote(id)+","+isi+","+galat+")";
            runOnUiThread(()->{if(layar!=null&&layar==asal)layar.evaluateJavascript(skrip,null);});
        });
    }
    @JavascriptInterface public void buka(String id,String nama){
        try{
            Uri uri=Unduhan.uri(this,id,nama);
            String tipe=getContentResolver().getType(uri);
            if(tipe!=null&&(tipe.startsWith("audio/")||tipe.startsWith("video/"))){
                runOnUiThread(()->putar(uri));
                return;
            }
            Intent lihat=new Intent(Intent.ACTION_VIEW).setDataAndType(uri,getContentResolver().getType(uri))
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(lihat);
        }catch(Exception e){pesan("Tidak ada aplikasi yang dapat membuka berkas ini.");}
    }
    @JavascriptInterface public void bukaPenyedia(String host,String tautan){
        if (ringan() || tautan.length()>2048 || !tautan.startsWith("https://")) return;
        String tujuan;
        switch(host){
            case "spotidown.app": case "spotimate.app": case "aplmate.com":
                tujuan="https://"+host+"/";
                break;
            case "sechno.com": tujuan="https://sechno.com/tools/terabox-downloader-online"; break;
            default: return;
        }
        runOnUiThread(()->{
            getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("Tautan Bento",tautan));
            startActivityForResult(new Intent(this,Peramban.class).putExtra("tujuan",tujuan),10);
        });
    }
    @JavascriptInterface public void peramban(){
        runOnUiThread(()->startActivityForResult(new Intent(this,Peramban.class),10));
    }
    private void putar(Uri uri){
        Dialog pemutar=new Dialog(this,android.R.style.Theme_Material_NoActionBar_Fullscreen);
        VideoView video=new VideoView(this);
        MediaController kontrol=new MediaController(this);
        video.setMediaController(kontrol);
        kontrol.setAnchorView(video);
        GestureDetector sentuh=new GestureDetector(this,new GestureDetector.SimpleOnGestureListener(){
            @Override public boolean onDown(android.view.MotionEvent e){return true;}
            @Override public boolean onDoubleTap(android.view.MotionEvent e){
                int tujuan=video.getCurrentPosition()+(e.getX()<video.getWidth()/2?-10000:10000);
                video.seekTo(Math.max(0,Math.min(tujuan,video.getDuration())));
                return true;
            }
            @Override public boolean onSingleTapConfirmed(android.view.MotionEvent e){
                kontrol.show(4000);return true;
            }
        });
        video.setOnTouchListener((v,e)->sentuh.onTouchEvent(e));
        FrameLayout panggung=new FrameLayout(this);
        panggung.addView(video,new FrameLayout.LayoutParams(-1,-1,Gravity.CENTER));
        pemutar.setContentView(panggung);
        pemutar.setOnDismissListener(d->video.stopPlayback());
        pemutar.show();
        video.setVideoURI(uri);
        video.setOnPreparedListener(mp->{video.start();kontrol.show(4000);});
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
    @JavascriptInterface public void olah(String data,String jenis,int nilai,boolean hening,int bitrate,String preset){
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
                    if(jenis.equals("video")){
                        opsi.add("-preset");opsi.add(preset.matches("veryfast|slow")?preset:"medium");
                        if(bitrate>=128&&bitrate<=50000){opsi.add("-b:v");opsi.add(bitrate+"k");}
                        else{opsi.add("-crf");opsi.add("29");}
                    }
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
