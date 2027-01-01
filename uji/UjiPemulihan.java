package id.hairift.bento;

import java.io.*;
import java.util.concurrent.atomic.AtomicInteger;

public class UjiPemulihan {
    public static void main(String[] args)throws Exception{
        for(String teks:new String[]{"HTTP 401","HTTP 403","HTTP 429","private video","certificate expired","HTTP 404","Login required","unsupported URL"}){
            if(Pemulihan.sementara(new IOException(teks)))throw new AssertionError(teks);
        }
        for(String teks:new String[]{"[SSL] record layer failure","Connection reset","timed out","HTTP 503","HTTP Error 502","UnknownHostException"}){
            if(!Pemulihan.sementara(new IOException(teks)))throw new AssertionError(teks);
        }
        AtomicInteger kali=new AtomicInteger();
        String hasil=Pemulihan.jalankan(()->{
            if(kali.incrementAndGet()==1)throw new IOException("Connection reset");
            return "selesai";
        },()->true,n->{});
        if(!hasil.equals("selesai")||kali.get()!=2)throw new AssertionError();
        kali.set(0);
        try{
            Pemulihan.jalankan(()->{throw new IOException("timed out");},()->kali.get()==0,kali::set);
            throw new AssertionError();
        }catch(InterruptedIOException diharapkan){}
        kali.set(0);
        try{
            Pemulihan.jalankan(()->{kali.incrementAndGet();throw new IOException("timed out");},()->true,n->{});
            throw new AssertionError();
        }catch(IOException diharapkan){if(kali.get()!=4)throw new AssertionError();}
        System.out.println("Pemulihan, penghentian dan batas percobaan lulus.");
    }
}
