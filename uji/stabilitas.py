"""Pemeriksaan dua varian pada emulator uji API 31 atau 36, 1080 x 2340 atau 720 x 1560."""
from pathlib import Path
import subprocess
import os
import time
import io
import sys
from PIL import Image, ImageChops, ImageStat

serial = os.environ["ANDROID_SERIAL"]
if not serial.startswith("emulator-"):
    raise RuntimeError("Pilih emulator uji terpisah")

def adb(*args, batas=90):
    return subprocess.check_output(["adb", "-s", serial, *args], timeout=batas)

proses_diuji = set()


def periksa_log():
    log = adb("logcat", "-b", "events", "-d", "-s", "am_anr:I", "am_crash:I").decode(errors="replace")
    for nomor, nama in proses_diuji:
        if f",{nomor},{nama}," in log:
            raise RuntimeError(f"Android melaporkan ANR atau proses berhenti pada {nama} (PID {nomor})")


def cek():
    if pid != adb("shell", "pidof", paket).strip().decode():
        raise RuntimeError("Proses berubah")
    periksa_log()

def tangkap(nama, sebelumnya=None):
    for _ in range(12):
        gambar = Image.open(io.BytesIO(adb("exec-out", "screencap", "-p")))
        if gambar.size not in [(1080,2340),(720,1560)]:
            raise RuntimeError("Ukuran layar tidak sesuai")
        gambar.thumbnail((300,650))
        gambar.save(folder / (nama+".png"))
        isi = gambar.crop((12,70,288,550)).convert("L")
        berubah = sebelumnya is None or ImageStat.Stat(ImageChops.difference(isi,sebelumnya)).mean[0]>3
        if berubah and len(isi.getcolors(256))>60 and isi.getextrema()[1]>150:
            cek()
            fokus = adb("shell","dumpsys","window").decode(errors="replace")
            if any("mCurrentFocus=" in s and paket+"/" in s for s in fokus.splitlines()):
                print(nama,pid,flush=True)
                return isi
        if not isi.getextrema()[1]:
            gambar.save(folder/(nama+"-hitam.png"))
            raise RuntimeError("Bingkai hitam pada "+nama)
        time.sleep(1)
    raise RuntimeError("Layar tidak berubah, kosong, atau kehilangan fokus pada "+nama)

def buka():
    return adb("shell","am","start","-W","-n",paket+"/id.hairift.bento.Utama").decode()

for _ in range(120):
    try:
        if adb("shell","getprop","sys.boot_completed").strip()==b"1":
            break
    except (subprocess.CalledProcessError,subprocess.TimeoutExpired):
        pass
    time.sleep(3)
else:
    raise RuntimeError("Android belum siap")

for varian in sys.argv[1:] or ["ringan","lengkap"]:
    if varian not in ["lengkap","ringan"]:
        raise ValueError(varian)
    paket = "id.hairift.bento" + (".ringan" if varian=="ringan" else "")
    folder = Path(".100x/stabilitas") / varian
    folder.mkdir(parents=True, exist_ok=True)
    apk = f"android/build/outputs/apk/{varian}/debug/Bento-{varian}-debug.apk"
    print(varian,adb("install","-r","-g",apk,batas=500).decode(),flush=True)
    adb("shell","input","keyevent","KEYCODE_WAKEUP")
    adb("shell","wm","dismiss-keyguard")
    adb("shell","svc","power","stayon","true")
    adb("shell","am","force-stop",paket)
    print(buka(),flush=True)
    pid = adb("shell","pidof",paket).strip().decode()
    proses_diuji.add((pid, paket))
    for _ in range(50):
        cek()
        if b"Beranda siap" in adb("logcat","-d","--pid="+pid,"-s","Bento:I"):
            break
        time.sleep(2)
    else:
        raise RuntimeError("Beranda belum tampil")
    time.sleep(2)
    layar = tangkap("awal")
    lebar = Image.open(io.BytesIO(adb("exec-out", "screencap", "-p"))).width
    def ketuk(x, y):
        adb("shell", "input", "tap", str(round(x * lebar / 1080)), str(round(y * lebar / 1080)))
    if os.environ.get("BENTO_UJI_INPUT") == "1":
        ketuk(300, 790 if varian=="ringan" else 735)
        adb("shell", "input", "text", "bento")
        time.sleep(2)
        tangkap("masukan")
        if b"mInputShown=true" in adb("shell", "dumpsys", "input_method"):
            adb("shell","input","keyevent","KEYCODE_BACK")
        time.sleep(1)
        cek()

    for nomor in range(1,int(os.environ.get("BENTO_PUTARAN","3"))+1):
        for halaman,x in [("alat",760),("beranda",110)]:
            ketuk(x,2180)
            time.sleep(2)
            layar=tangkap(halaman+str(nomor),layar)
        adb("shell","input","keyevent","KEYCODE_HOME")
        time.sleep(2)
        buka()
        time.sleep(2)
        layar=tangkap("kembali"+str(nomor))
    cek()
    print(varian,"navigasi selesai",flush=True)

# Perpindahan fokus saat kembali ke layar utama juga bisa memicu ANR.
adb("shell", "input", "keyevent", "KEYCODE_HOME")
time.sleep(8)
periksa_log()
print("Semua proses lulus pemeriksaan log", flush=True)
