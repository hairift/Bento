"""Uji APK Ringan debug pada emulator kosong milik proyek dan server_android.py."""
import os
import re
import subprocess
import time
import argparse

serial = os.environ["ANDROID_SERIAL"]
paket = "id.hairift.bento.ringan"

def adb(*arg):
    return subprocess.check_output(["adb","-s",serial,*arg], timeout=65).decode(errors="replace").strip()

def periksa():
    if not serial.startswith("emulator-") or adb("emu","avd","name").splitlines()[0] not in {"BentoVerifikasi31", "BentoVerifikasi36"}:
        raise RuntimeError("Gunakan emulator uji khusus Bento")


def hasil(nomor):
    nama = f"nada{nomor}"
    lokasi = "/sdcard/Download/Bento/"
    daftar = adb("shell", "ls", "-1", lokasi).splitlines()
    return [lokasi + f for f in daftar if re.fullmatch(re.escape(nama) + r"(?:[-_]\d+)?\.wav", f)]


def perintah(aksi, nomor):
    periksa()
    if aksi == "siapkan":
        adb("reverse","tcp:8346","tcp:8346")
        adb("shell","am","start","-W","-n",paket+"/id.hairift.bento.Utama")
        print(f"Tempel di Beranda dan unduh http://127.0.0.1:8346/nada{nomor}.wav")
    elif aksi == "putus":
        if not adb("shell","pidof",paket):
            raise RuntimeError("Bento belum berjalan")
        adb("shell","am","force-stop",paket)
        time.sleep(2)
        adb("shell","am","start","-W","-n",paket+"/id.hairift.bento.Utama")
        print("Periksa status Dijeda, lalu lanjutkan unduhan dari tab Unduhan.")
    elif aksi == "periksa":
        daftar = hasil(nomor)
        if len(daftar) != 1:
            raise RuntimeError(f"Perlu satu WAV hasil uji, ditemukan {len(daftar)}")
        sidik = adb("shell","sha256sum",daftar[0]).split()[0]
        if sidik != "3786239dbb3b7420cef7f478d5f0f0afe0564febd29b40bc52c3fa6861d18a5a":
            raise RuntimeError("Isi tidak cocok")
        print("SHA-256 cocok", sidik)
    else:
        adb("reverse","--remove","tcp:8346")


if __name__ == "__main__":
    opsi = argparse.ArgumentParser()
    opsi.add_argument("aksi", choices=["siapkan","putus","periksa","tutup"])
    opsi.add_argument("nomor", type=int, default=1, nargs="?")
    arg = opsi.parse_args()
    if not 1 <= arg.nomor <= 999:
        opsi.error("Nomor harus antara 1 dan 999")
    perintah(arg.aksi, arg.nomor)
