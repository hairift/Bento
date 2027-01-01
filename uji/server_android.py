"""Server lokal berkas WAV sintetis untuk menguji Range, jeda dan pemulihan Android."""
import hashlib
import io
import math
import re
import struct
import time
import wave
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

penampung = io.BytesIO()
with wave.open(penampung, "wb") as berkas:
    berkas.setparams((1, 2, 48000, 0, "NONE", ""))
    nada = b"".join(struct.pack("<h", int(1800*math.sin(2*math.pi*330*t/48000))) for t in range(48000))
    for _ in range(132):
        berkas.writeframes(nada)
isi = penampung.getvalue()
sidik = hashlib.sha256(isi).hexdigest()
versi = '"' + sidik + '"'


class ServerUji(BaseHTTPRequestHandler):
    # Uji pemulihan koneksi sebelum aksi Batalkan pada notifikasi.
    gangguan = 2
    def do_GET(self):
        if not re.fullmatch(r"/nada[0-9]{1,3}\.wav", urlsplit(self.path).path):
            return self.send_error(404)
        if self.path == "/nada707.wav" and ServerUji.gangguan:
            ServerUji.gangguan -= 1
            return self.send_error(503)
        total = len(isi)
        mulai, akhir = 0, total-1
        rentang = re.fullmatch(r"bytes=(\d+)-(\d*)", self.headers.get("Range", ""))
        if rentang and self.headers.get("If-Range", versi) == versi:
            mulai = int(rentang[1])
            akhir = min(akhir, int(rentang[2] or akhir))
            if mulai > akhir:
                return self.send_error(416)
            self.send_response(206)
            self.send_header("Content-Range", f"bytes {mulai}-{akhir}/{total}")
        else:
            self.send_response(200)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(akhir-mulai+1))
        self.send_header("Content-Type", "audio/wav")
        self.send_header("ETag", versi)
        self.end_headers()
        if self.command == "HEAD":
            return
        print(f"{self.path} mulai {mulai} {akhir}", flush=True)
        try:
            for posisi in range(mulai, akhir+1, 16384):
                self.wfile.write(isi[posisi:min(posisi+16384,akhir+1)])
                if akhir-mulai > 1024:
                    time.sleep(0.18)
            print(f"{self.path} selesai {mulai} {akhir}", flush=True)
        except (ConnectionError, OSError):
            print(f"{self.path} terhenti {mulai} {posisi}", flush=True)

    do_HEAD = do_GET


if __name__ == "__main__":
    print(len(isi), sidik, flush=True)
    ThreadingHTTPServer(("127.0.0.1", 8346), ServerUji).serve_forever()
