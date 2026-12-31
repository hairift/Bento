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
    for _ in range(8):
        gambar=Image.open(io.BytesIO(adb('exec-out','screencap','-p')))
        bagian=gambar.crop((20,gambar.height//10,gambar.width-20,gambar.height*9//10)).convert('L')
        if len(bagian.getcolors(256))>50 and bagian.getextrema()[1]>150:
            break
        time.sleep(1)
    else:
        raise RuntimeError('Tampilan kosong pada '+nama)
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
# Gunakan emulator sementara. Layar perlu menyala selama uji interaksi.
adb('shell','input','keyevent','KEYCODE_WAKEUP')
adb('shell','wm','dismiss-keyguard')
adb('shell','svc','power','stayon','true')
adb('shell','am','force-stop','id.hairift.bento')
print(adb('shell','am','start','-W','-n','id.hairift.bento/.Utama').decode(),flush=True)
def proses():
    try:
        return adb('shell','pidof','id.hairift.bento').strip().decode()
    except subprocess.CalledProcessError:
        print(adb('shell','dumpsys','activity','exit-info','id.hairift.bento').decode(errors='replace')[:1500])
        raise RuntimeError('Proses Bento berhenti')
pid = proses()
def pastikan_aktif():
    if not pid or proses() != pid:
        raise RuntimeError('Android menghentikan atau memulai ulang proses Bento')
    galat = adb('logcat','-b','events','-d','-s','am_anr:I').decode(errors='replace')
    if ',' + pid + ',id.hairift.bento,' in galat:
        raise RuntimeError('Android mendeteksi Bento tidak merespons')
for n in range(1,31):
    log=adb('logcat','--pid='+pid,'-d','-s','Bento:I').decode(errors='replace')
    pastikan_aktif()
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
pastikan_aktif()
adb('shell','am','start','-W','-a','android.intent.action.SEND','-t','text/plain','--es','android.intent.extra.TEXT','http://127.0.0.1:8345/uji.mp4','-n','id.hairift.bento/.Bagikan')
time.sleep(2)
foto('bagikan')
pastikan_aktif()
fokus = adb('shell','dumpsys','window').decode(errors='replace')
if not any('mCurrentFocus=' in baris and 'bento.Bagikan' in baris for baris in fokus.splitlines()):
    raise RuntimeError('Lembar Bagikan tidak mendapat fokus')
