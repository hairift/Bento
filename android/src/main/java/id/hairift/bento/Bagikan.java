package id.hairift.bento;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.widget.*;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import java.util.regex.*;
import org.json.JSONObject;

public class Bagikan extends Activity {
    @Override protected void onCreate(Bundle keadaan){
        super.onCreate(keadaan);
        String teks=getIntent().getStringExtra(Intent.EXTRA_TEXT);
        Matcher cari=Pattern.compile("https?://[^\\s<>，。]+",Pattern.CASE_INSENSITIVE).matcher(teks==null?"":teks);
        if(!cari.find()){finish();return;}
        String url=cari.group().replaceFirst("[.,;)]+$","");
        Uri uri=Uri.parse(url);
        String situs=uri.getHost();
        if(situs==null||uri.getUserInfo()!=null){finish();return;}
        if(cari.find()||situs.matches(".*(spotify[.]com|music[.]apple[.]com|threads[.](com|net)|terabox[.]com|quark[.]cn|baidu[.]com)$")){
            lengkap();return;
        }
        setTitle("Simpan dengan Bento");
        LinearLayout kotak=new LinearLayout(this);
        kotak.setOrientation(LinearLayout.VERTICAL);
        int jarak=(int)(18*getResources().getDisplayMetrics().density);
        kotak.setPadding(jarak,jarak,jarak,jarak);
        TextView sumber=new TextView(this);
        sumber.setText(situs);
        kotak.addView(sumber);
        EditText nama=new EditText(this);
        nama.setSingleLine();
        nama.setImeOptions(EditorInfo.IME_ACTION_DONE);
        nama.setHint("Nama berkas");
        String awal=uri.getLastPathSegment();
        nama.setText(awal==null?situs:awal.replaceFirst("[.][a-zA-Z0-9]{2,5}$",""));
        kotak.addView(nama);
        boolean ringan=getPackageName().endsWith(".ringan");
        Spinner format=new Spinner(this);
        format.setAdapter(new ArrayAdapter<>(this,android.R.layout.simple_spinner_dropdown_item,
            new String[]{"Kualitas terbaik","Video hingga 720p","Audio MP3"}));
        if(!ringan)kotak.addView(format);
        Button simpan=new Button(this);
        simpan.setText("Unduh");
        simpan.setOnClickListener(v->{
            String judul=nama.getText().toString().trim();
            if(judul.isEmpty()){nama.setError("Isi nama berkas");return;}
            String aman=judul.replaceAll("[^\\p{L}\\p{N} _.-]","_");
            aman=aman.substring(0,Math.min(60,aman.length()));
            try{
                JSONObject data=new JSONObject().put("url",url).put("judul",judul).put("nama",aman)
                    .put("kualitas",new String[]{"auto","720","mp3"}[ringan?0:format.getSelectedItemPosition()]).put("batas",3);
                simpan.setEnabled(false);
                new Thread(()->{
                    try{
                        Unduhan.ubah(getApplicationContext(),"tambah",data);
                        runOnUiThread(()->{
                            if(isDestroyed())return;
                            Toast.makeText(this,"Masuk antrean Bento",Toast.LENGTH_SHORT).show();
                            finish();
                        });
                    }catch(Exception e){
                        runOnUiThread(()->{
                            if(isDestroyed())return;
                            simpan.setEnabled(true);
                            nama.setError("Tidak dapat memulai unduhan.");
                        });
                    }
                },"Bento-bagikan").start();
            }catch(Exception e){nama.setError("Tidak dapat memasukkan tautan ke antrean.");}
        });
        kotak.addView(simpan);
        Button pilihan=new Button(this);
        pilihan.setText("Analisis di Beranda");
        pilihan.setOnClickListener(v->lengkap());
        kotak.addView(pilihan);
        setContentView(kotak);
        getWindow().setLayout((int)(getResources().getDisplayMetrics().widthPixels*.92),-2);
    }
    private void lengkap(){
        startActivity(new Intent(this,Utama.class).setAction(Intent.ACTION_SEND)
            .putExtra(Intent.EXTRA_TEXT,getIntent().getStringExtra(Intent.EXTRA_TEXT))
            .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP));
        finish();
    }
}
