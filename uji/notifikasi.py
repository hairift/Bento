"""Uji notifikasi pada emulator Bento dengan APK Lengkap dan APK uji terpasang."""
import os
import subprocess
from threading import Thread
from server_android import ServerUji, ThreadingHTTPServer

serial = os.environ["ANDROID_SERIAL"]
if not serial.startswith("emulator-"):
    raise RuntimeError("Gunakan emulator uji Bento.")


def adb(*arg):
    return subprocess.check_output(["adb", "-s", serial, *arg], timeout=220).decode()


if adb("emu", "avd", "name").splitlines()[0] not in {"BentoVerifikasi31", "BentoVerifikasi36"}:
    raise RuntimeError("Gunakan emulator uji Bento.")
with ThreadingHTTPServer(("127.0.0.1", 0), ServerUji) as server:
    Thread(target=server.serve_forever, daemon=True).start()
    adb("reverse", "--no-rebind", "tcp:8346", "tcp:" + str(server.server_port))
    try:
        adb("shell", "input", "keyevent", "HOME")
        hasil = adb("shell", "am", "instrument", "-w", "-e", "url", "https://example.org/",
                    "-e", "uji", "notifikasi", "id.hairift.bento.test/id.hairift.bento.UjiLayanan")
        print(hasil)
        assert ServerUji.gangguan == 0
        assert "status=Dibatalkan" in hasil and "berkas=0" in hasil
    finally:
        adb("reverse", "--remove", "tcp:8346")
        server.shutdown()
