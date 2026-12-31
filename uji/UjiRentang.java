package id.hairift.bento;

import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class UjiRentang {
    static final byte[] contoh=new byte[10*1024*1024+7];
    static final Set<Long> awal=ConcurrentHashMap.newKeySet();
    static volatile String mode;
    static final AtomicBoolean putus=new AtomicBoolean();
    static void wajib(boolean benar) {
        if(!benar)throw new AssertionError(mode);
    }
    public static void main(String[] arg) throws Exception {
        new Random(17).nextBytes(contoh);
        HttpServer server=HttpServer.create(new InetSocketAddress("127.0.0.1",0),0);
        ExecutorService pool=Executors.newFixedThreadPool(6);
        server.setExecutor(pool);
        server.createContext("/",r->{
            try {
                String batas=r.getRequestHeaders().getFirst("Range");
                boolean parsial=batas!=null && !mode.equals("abaikan");
                int dari=0,sampai=contoh.length-1;
                if(parsial){
                    String[] nilai=batas.substring(6).split("-");
                    dari=Integer.parseInt(nilai[0]);
                    sampai=Integer.parseInt(nilai[1]);
                    r.getResponseHeaders().set("Content-Range","bytes "+dari+"-"+sampai+"/"+contoh.length);
                    if(sampai>0)awal.add((long)dari);
                }
                r.getResponseHeaders().set("Content-Type","video/mp4");
                if(!mode.equals("tanpa versi"))
                    r.getResponseHeaders().set("ETag",mode.equals("berubah")&&dari>0?"\"v2\"":"\"v1\"");
                int panjang=sampai-dari+1;
                r.sendResponseHeaders(parsial?206:200,panjang);
                if(mode.equals("putus") && dari>0 && putus.compareAndSet(false,true))panjang/=2;
                r.getResponseBody().write(contoh,dari,panjang);
            }finally{r.close();}
        });
        server.start();
        String url="http://127.0.0.1:"+server.getAddress().getPort()+"/uji.mp4";
        Path dir=Files.createTempDirectory("bento-uji-");
        Kemajuan terima=(persen,baris)->persen<=100;
        try{
            for(String nama:new String[]{"normal","abaikan","tanpa versi","putus","berubah","batal"}){
                mode=nama;
                awal.clear();
                Path hasil=dir.resolve("unduhan.part");
                Files.deleteIfExists(hasil);
                boolean gagal=false;
                try {
                    Rentang.ambil("uji",url,dir.toFile(),(p,b)->!mode.equals("batal") || p==0);
                } catch(IOException|ExecutionException e){gagal=true;}
                if(nama.equals("normal"))wajib(awal.size()==3);
                if(nama.equals("abaikan") || nama.equals("tanpa versi"))wajib(awal.isEmpty());
                if(nama.equals("putus")){
                    wajib(gagal);
                    awal.clear();
                    Rentang.ambil("uji",url,dir.toFile(),terima);
                    wajib(awal.stream().anyMatch(n->n!=0 && n!=contoh.length/3 && n!=contoh.length*2/3));
                }else if(nama.equals("berubah") || nama.equals("batal")){
                    wajib(gagal);
                    System.out.println(nama+" OK");
                    continue;
                }else wajib(!gagal);
                wajib(Arrays.equals(contoh,Files.readAllBytes(hasil)));
                System.out.println(nama+" OK");
            }
        }finally{
            server.stop(0);
            pool.shutdownNow();
            try(DirectoryStream<Path> daftar=Files.newDirectoryStream(dir)){
                for(Path f:daftar)Files.delete(f);
            }
            Files.delete(dir);
        }
    }
}
