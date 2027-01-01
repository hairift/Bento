package id.hairift.bento;

import android.content.Context;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.ImageDecoder;
import android.graphics.pdf.PdfDocument;
import android.net.Uri;
import android.provider.MediaStore;
import android.provider.DocumentsContract;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import org.json.JSONArray;
import org.json.JSONObject;

final class Koleksi {
    private Koleksi(){}

    private static boolean hilangDariPohon(Context konteks,Uri alamat){
        if(!DocumentsContract.isTreeUri(alamat)||!DocumentsContract.isDocumentUri(konteks,alamat))return false;
        android.content.ContentResolver pembaca=konteks.getContentResolver();
        String akar=DocumentsContract.getTreeDocumentId(alamat);
        Uri pohon=DocumentsContract.buildTreeDocumentUri(alamat.getAuthority(),akar);
        if(pembaca.getPersistedUriPermissions().stream().noneMatch(p->p.isReadPermission()&&pohon.equals(p.getUri())))return false;
        String[] kolom={DocumentsContract.Document.COLUMN_DOCUMENT_ID};
        try(Cursor folder=pembaca.query(DocumentsContract.buildDocumentUriUsingTree(pohon,akar),kolom,null,null,null)){
            if(folder==null||!folder.moveToFirst()||!akar.equals(folder.getString(0)))return false;
        }
        try(Cursor entri=pembaca.query(alamat,kolom,null,null,null)){
            return entri!=null&&!entri.moveToFirst()&&!entri.getExtras().getBoolean(DocumentsContract.EXTRA_LOADING)
                && !entri.getExtras().containsKey(DocumentsContract.EXTRA_ERROR);
        }
    }

    // Jangan anggap kartu yang dilepas atau izin yang dicabut sebagai penghapusan.
    static String hilang(Context konteks) throws Exception {
        JSONArray hasil = new JSONArray();
        JSONArray daftar = new JSONArray(Unduhan.daftar(konteks));
        for(int i=0;i<daftar.length();i++){
            JSONObject item=daftar.getJSONObject(i);
            if(!"Selesai".equals(item.optString("status")))continue;
            JSONArray berkas=item.getJSONArray("berkas");
            boolean kosong=berkas.length()>0;
            for(int n=0;kosong && n<berkas.length();n++){
                Uri alamat=Uri.parse(berkas.getJSONObject(n).getString("alamat"));
                if(!MediaStore.AUTHORITY.equals(alamat.getAuthority())){
                    try{kosong=hilangDariPohon(konteks,alamat);}
                    catch(RuntimeException e){kosong=false;}
                    continue;
                }
                try(Cursor baris=konteks.getContentResolver().query(alamat,new String[]{"_id"},null,null,null)){
                    kosong=baris!=null && !baris.moveToFirst();
                }catch(RuntimeException e){kosong=false;}
            }
            if(kosong)hasil.put(item.getString("id"));
        }
        return hasil.toString();
    }

    static void gabung(Context konteks,String id) throws Exception {
        JSONArray daftar = new JSONArray(Unduhan.daftar(konteks));
        JSONObject item=null;
        for(int i=0;i<daftar.length();i++){
            JSONObject calon=daftar.getJSONObject(i);
            if(id.equals(calon.getString("id")) && "Selesai".equals(calon.getString("status")))item=calon;
        }
        if(item==null)throw new IOException("Album tidak ditemukan.");
        JSONArray berkas=item.getJSONArray("berkas");
        File sementara=File.createTempFile("album", ".pdf",konteks.getCacheDir());
        PdfDocument pdf=new PdfDocument();
        try{
            int halaman=0;
            for(int i=0;i<berkas.length();i++){
                JSONObject foto=berkas.getJSONObject(i);
                if(!foto.getString("nama").matches("(?i).+\\.(png|jpe?g|webp)$"))continue;
                Uri alamat=Uri.parse(foto.getString("alamat"));
                ImageDecoder.Source sumber=ImageDecoder.createSource(konteks.getContentResolver(),alamat);
                Bitmap gambar=ImageDecoder.decodeBitmap(sumber,(decoder,info,asal)->{
                    decoder.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE);
                    int sisi=Math.max(info.getSize().getWidth(),info.getSize().getHeight());
                    decoder.setTargetSampleSize(Math.max(1,(sisi+2047)/2048));
                });
                try{
                    PdfDocument.PageInfo ukuran=new PdfDocument.PageInfo.Builder(gambar.getWidth(),gambar.getHeight(),++halaman).create();
                    PdfDocument.Page halamanBaru=pdf.startPage(ukuran);
                    try{halamanBaru.getCanvas().drawBitmap(gambar,0,0,null);}
                    finally{pdf.finishPage(halamanBaru);}
                }finally{gambar.recycle();}
            }
            if(halaman==0)throw new IOException("Tidak ada foto yang didukung.");
            try(FileOutputStream keluaran=new FileOutputStream(sementara)){pdf.writeTo(keluaran);}
            String nama="Album-"+System.currentTimeMillis()+".pdf";
            Uri tujuan=Unduhan.terbit(konteks,sementara,nama);
            Unduhan.tambahHasil(konteks,id,nama,tujuan,sementara.length());
        }finally{pdf.close();sementara.delete();}
    }
}
