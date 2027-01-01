"""Kemas CLI gallery-dl beserta sumber dan lisensinya tanpa mengubah modul."""
import hashlib
from pathlib import Path
import subprocess
import sys
import zipfile

akar = Path(__file__).resolve().parent
daftar = akar / "galeri.txt"
cache = akar / "build" / "roda"
tujuan = akar / "build" / "mesin" / "res" / "raw" / "galeri"
tujuan.parent.mkdir(parents=True, exist_ok=True)
cache.mkdir(parents=True, exist_ok=True)
paket = {}
for baris in daftar.read_text().splitlines():
    nama, nilai = baris.split(" --hash=sha256:")
    paket[nama.replace("==", "-") + "-py3-none-any.whl"] = nilai

if not all((cache / nama).is_file() for nama in paket):
    subprocess.run([sys.executable, "-m", "pip", "download", "--only-binary=:all:",
                    "--platform", "any", "--no-deps", "--require-hashes", "-r", str(daftar),
                    "--dest", str(cache)], check=True)

with zipfile.ZipFile(tujuan.with_suffix(".tmp"), "w") as arsip:
    for nama, nilai in paket.items():
        berkas = cache / nama
        if hashlib.sha256(berkas.read_bytes()).hexdigest() != nilai:
            raise ValueError("Paket tidak cocok " + nama)
        with zipfile.ZipFile(berkas) as roda:
            for jalur in roda.namelist():
                arsip.writestr(zipfile.ZipInfo(jalur), roda.read(jalur), zipfile.ZIP_DEFLATED)
    arsip.writestr(zipfile.ZipInfo("__main__.py"), "import gallery_dl\nraise SystemExit(gallery_dl.main())\n")
tujuan.with_suffix(".tmp").replace(tujuan)
