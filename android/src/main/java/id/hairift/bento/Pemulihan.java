package id.hairift.bento;

import java.io.InterruptedIOException;
import java.util.concurrent.Callable;
import java.util.function.BooleanSupplier;
import java.util.function.IntConsumer;
import java.util.regex.Pattern;

/** Pemulihan hanya untuk pekerjaan jaringan pada utas pekerja. */
final class Pemulihan {
    private static final Pattern TETAP=Pattern.compile(
        "certificate|certpath|hostname not verified|login required|sign in|private video|unsupported url|captcha|cookies required|rate.limit|(?:http(?: error)?|server menjawab)[: ]+(401|403|404|429)\\b",
        Pattern.CASE_INSENSITIVE);
    private static final Pattern SEMENTARA=Pattern.compile(
        "record layer failure|unexpected end of stream|connection (reset|refused|aborted)|remote end closed|broken pipe|timed? ?out|timeoutexception|temporary failure|unknownhostexception|unable to resolve host|network is unreachable|premature eof|incomplete read|ssl.*(?:eof|closed)|(?:http(?: error)?|server menjawab)[: ]+(408|500|502|503|504)\\b",
        Pattern.CASE_INSENSITIVE);

    static boolean sementara(Throwable galat){
        boolean dapat=false;
        for(int i=0;i<6 && galat!=null;i++,galat=galat.getCause()){
            String teks=galat.toString();
            if(galat instanceof InterruptedException || TETAP.matcher(teks).find())return false;
            dapat|=SEMENTARA.matcher(teks).find();
        }
        return dapat;
    }

    static <T> T jalankan(Callable<T> tugas,BooleanSupplier aktif,IntConsumer kabar) throws Exception {
        for(int putaran=0;;putaran++){
            periksa(aktif);
            try{return tugas.call();}
            catch(Exception galat){
                if(putaran>=3 || !sementara(galat))throw galat;
                periksa(aktif);
                kabar.accept(putaran+1);
                for(int i=0;i<(8<<putaran);i++){
                    periksa(aktif);
                    Thread.sleep(125);
                }
            }
        }
    }

    private static void periksa(BooleanSupplier aktif)throws InterruptedIOException{
        if(Thread.currentThread().isInterrupted()||!aktif.getAsBoolean())
            throw new InterruptedIOException("Pekerjaan dihentikan");
    }
}
