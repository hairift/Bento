"""Uji sesi yang sudah terbuka tanpa menghapus data atau riwayat ANR."""
from pathlib import Path
from PIL import Image
import subprocess, time, os, io

serial = os.environ['ANDROID_SERIAL']
if not serial.startswith('emulator-'):
    raise RuntimeError("Hanya untuk emulator")
paket = "id.hairift.bento"
tujuan = Path(".100x/perpindahan")
tujuan.mkdir(exist_ok=True, parents=True)

def adb(*args):
    return subprocess.check_output(["adb","-s",serial,*args],timeout=60)

def identitas():
    return adb("shell","pidof",paket).strip().decode()

def cek():
    assert pid and pid == identitas(), "Proses berubah"
    log = adb("logcat","-b","events","-d","-s","am_anr:I").decode(errors="replace")
    assert f",{pid},{paket}," not in log, "ANR di sesi aktif"

def layar(nama,aktivitas):
    for _ in range(8):
        fokus = adb("shell","dumpsys","window").decode(errors="replace")
        if any("mCurrentFocus=" in s and paket+"."+aktivitas in s for s in fokus.splitlines()):
            gambar = Image.open(io.BytesIO(adb("exec-out","screencap","-p")))
            gambar.thumbnail((300,650))
            gambar.save(tujuan/(nama+".png"))
            bagian = gambar.crop((12,70,288,550)).convert("L")
            if len(bagian.getcolors(256)) > 60 and bagian.getextrema()[1]>150:
                cek()
                print(nama,pid,flush=True)
                return
        time.sleep(1)
    raise RuntimeError("Layar kosong atau fokus tidak sesuai pada "+nama)

pid = identitas()
layar("awal","Utama")
for i in range(1,4):
    adb("shell","input","tap","760","2180")
    time.sleep(2)
    layar("alat"+str(i),"Utama")
    adb("shell","am","start","-W","-a","android.intent.action.SEND","-t","text/plain","--es","android.intent.extra.TEXT","https://example.org/uji.mp4","-n",paket+"/.Bagikan")
    time.sleep(2)
    layar("bagikan"+str(i),"Bagikan")
    adb("shell","input","keyevent","KEYCODE_BACK")
    time.sleep(1)
    layar("kembali"+str(i),"Utama")
    adb("shell","input","tap","110","2180")
    time.sleep(2)
    layar("beranda"+str(i),"Utama")
