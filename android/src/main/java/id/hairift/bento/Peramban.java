package id.hairift.bento;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.ViewGroup;
import android.view.inputmethod.EditorInfo;
import android.webkit.*;
import android.widget.*;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.Locale;
import java.io.ByteArrayInputStream;
import java.util.concurrent.atomic.AtomicInteger;

// WebView terpisah tanpa akses penghubung Java milik Bento.
public final class Peramban extends Activity {
    private final LinkedHashSet<String> media=new LinkedHashSet<>();
    private final AtomicInteger halaman=new AtomicInteger();
    private WebView web;
    private Button hasil;
    private EditText alamat;

    private boolean publik(Uri uri){
        return "https".equals(uri.getScheme())&&uri.getHost()!=null&&uri.getUserInfo()==null;
    }
    private void buka(){
        String teks=alamat.getText().toString().trim();
        if(!teks.contains("://"))teks="https://"+teks;
        if(!publik(Uri.parse(teks))){alamat.setError("Gunakan alamat HTTPS");return;}
        halaman.incrementAndGet();
        media.clear();
        hasil.setText("Media (0)");
        web.loadUrl(teks);
    }
    private void tambah(Uri uri){
        String jalur=uri.getPath();
        if(jalur==null||!jalur.toLowerCase(Locale.ROOT).matches(".*[.](mp4|m3u8|webm|mov|mp3|m4a|ogg|wav|flac)$"))return;
        int sesi=halaman.get();
        runOnUiThread(()->{
            if(sesi!=halaman.get()||isDestroyed()||media.size()>=100)return;
            media.add(uri.toString());
            hasil.setText("Media ("+media.size()+")");
        });
    }
    private void pilih(){
        if(media.isEmpty()){
            Toast.makeText(this,"Putar media publik pada halaman terlebih dahulu.",Toast.LENGTH_LONG).show();
            return;
        }
        ArrayList<String> salinan=new ArrayList<>(media);
        String[] judul=new String[salinan.size()];
        for(int i=0;i<judul.length;i++){
            Uri u=Uri.parse(salinan.get(i));
            judul[i]=u.getHost()+" · "+u.getLastPathSegment();
        }
        new AlertDialog.Builder(this).setTitle("Pilih media yang boleh disimpan")
            .setItems(judul,(d,i)->{
                setResult(RESULT_OK,new Intent().putExtra("media",salinan.get(i)));
                finish();
            }).setNegativeButton("Batal",null).show();
    }
    @Override public void onCreate(Bundle awal){
        super.onCreate(awal);
        LinearLayout dasar=new LinearLayout(this);
        dasar.setOrientation(LinearLayout.VERTICAL);
        dasar.setOnApplyWindowInsetsListener((v,i)->{
            v.setPadding(12,i.getSystemWindowInsetTop(),12,i.getSystemWindowInsetBottom());
            return i.consumeSystemWindowInsets();
        });
        LinearLayout baris=new LinearLayout(this);
        alamat=new EditText(this);
        alamat.setSingleLine(true);
        alamat.setHint("Alamat halaman HTTPS");
        alamat.setImeOptions(EditorInfo.IME_ACTION_GO);
        alamat.setOnEditorActionListener((v,i,e)->{buka();return true;});
        baris.addView(alamat,new LinearLayout.LayoutParams(0,-2,1));
        Button pergi=new Button(this);
        pergi.setText("Buka");
        pergi.setOnClickListener(v->buka());
        baris.addView(pergi);
        dasar.addView(baris);
        hasil=new Button(this);
        hasil.setText("Media (0)");
        hasil.setOnClickListener(v->pilih());
        dasar.addView(hasil);
        web=new WebView(this);
        dasar.addView(web,new LinearLayout.LayoutParams(-1,0,1));
        setContentView(dasar);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.setDownloadListener((url,agen,disposisi,tipe,ukuran)->{
            Uri u=Uri.parse(url);
            if(!publik(u) || !u.getHost().matches("(?i)[a-z0-9.-]+[.][a-z]{2,}") || u.getPort()!=-1 || url.length()>8192 || url.contains("\\") ||
                (tipe!=null && !tipe.matches("(?i)(audio|video|image)/.*|application/(pdf|octet-stream)"))){
                Toast.makeText(this,"Pilih berkas media HTTPS yang bisa diunduh langsung.",Toast.LENGTH_LONG).show();
                return;
            }
            setResult(RESULT_OK,new Intent().putExtra("media",url).putExtra("berkas",true));
            finish();
        });
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web,false);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
                return !publik(r.getUrl());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                Uri uri=r.getUrl();
                if(!publik(uri)||uri.getHost().matches("(?i)(.*[.])?(doubleclick[.]net|googlesyndication[.]com|google-analytics[.]com|googletagmanager[.]com|adsrvr[.]org)"))
                    return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
                // Hanya catat URL media publik. Jangan teruskan tajuk otorisasi atau kuki.
                if(r.getMethod().equals("GET")&&!r.getRequestHeaders().containsKey("Authorization"))tambah(uri);
                return null;
            }
            @Override public void onPageFinished(WebView v,String url){alamat.setText(url);}
        });
        String tujuan=getIntent().getStringExtra("tujuan");
        if(tujuan!=null){
            alamat.setText(tujuan);
            buka();
            Toast.makeText(this,"Tautan disalin. Tempel hanya jika kamu setuju membagikannya.",Toast.LENGTH_LONG).show();
        }
    }
    @Override public void onDestroy(){
        ((ViewGroup)web.getParent()).removeView(web);
        web.destroy();
        super.onDestroy();
    }
}
