"""Uji emulator yang ditentukan eksplisit. Tidak memakai akun atau media dari perangkat."""
import os, subprocess, time, io
from pathlib import Path
from PIL import Image

serial=os.environ['ANDROID_SERIAL']
if not serial.startswith('emulator-'):
    raise RuntimeError("Gunakan emulator pengujian terpisah")
tujuan=Path('.100x/android3')
tujuan.mkdir(exist_ok=True,parents=True)
def adb(*args,timeout=200):
    return subprocess.check_output(['adb','-s',serial,*args],timeout=timeout)
def foto(nama):
    gambar=Image.open(io.BytesIO(adb('exec-out','screencap','-p')))
    gambar.save(tujuan/(nama+'.png'))
    gambar.thumbnail((300,650))
    gambar.save(tujuan/(nama+'-kecil.png'))
    print(nama,flush=True)
def tunggu():
    for _ in range(120):
        try:
            if adb('shell','getprop','sys.boot_completed',timeout=15).strip()==b'1':
                return
        except (subprocess.CalledProcessError,subprocess.TimeoutExpired):
            pass
        time.sleep(2)
    raise RuntimeError('Android belum siap')
tunggu()
print('Android siap',flush=True)
print(adb('install','-r','-g','android/build/outputs/apk/lengkap/debug/Bento-lengkap-debug.apk',timeout=420).decode(),flush=True)
adb('reverse','tcp:8345','tcp:8345')
adb('shell','am','force-stop','id.hairift.bento')
awal=adb('shell','date','+%s').strip().decode()+'.000'
print(adb('shell','am','start','-W','-n','id.hairift.bento/.Utama').decode(),flush=True)
for n in range(1,31):
    log=adb('logcat','-T',awal,'-d','-s','Bento:I').decode(errors='replace')
    if n>=3 and adb('shell','pidof id.hairift.bento || echo mati').strip()==b'mati':
        raise RuntimeError('Proses Bento telah berhenti')
    if 'Beranda siap' in log:
        print(log,flush=True)
        break
    if n in (1,10,20):
        foto('pembuka-'+str(n))
    time.sleep(3)
time.sleep(3)
foto('beranda')
if 'Beranda siap' not in log:
    raise RuntimeError('Tidak ada konfirmasi bingkai pertama')
adb('shell','input','tap','760','2180')
time.sleep(2)
foto('alat')
adb('shell','am','start','-W','-a','android.intent.action.SEND','-t','text/plain','--es','android.intent.extra.TEXT','http://127.0.0.1:8345/uji.mp4','-n','id.hairift.bento/.Bagikan')
time.sleep(2)
foto('bagikan')
