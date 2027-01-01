"""Baca elemen galeri publik dalam konteks Chromium baru tanpa akun pengguna."""
import json
import re
import sys
from urllib.parse import urlsplit


def posting(url):
    alamat = urlsplit(url)
    if (alamat.scheme != "https" or alamat.username or alamat.password or alamat.port
            or alamat.hostname not in {"www.rednote.com", "rednote.com",
                                        "www.xiaohongshu.com", "xiaohongshu.com"}):
        return None
    cocok = re.fullmatch(r"/(?:discovery/item|explore)/([a-f0-9]{24})/?", alamat.path)
    return cocok[1] if cocok else None


def baca(url):
    from playwright.sync_api import sync_playwright

    kode = posting(url)
    if not kode:
        raise ValueError("Tautan posting RedNote tidak valid.")
    with sync_playwright() as mesin:
        peramban = mesin.chromium.launch()
        try:
            tab = peramban.new_page(accept_downloads=False, service_workers="block")
            tab.goto(url, wait_until="domcontentloaded", timeout=35000)
            tab.wait_for_selector(".note-slider-img img", state="attached", timeout=18000)
            if posting(tab.url) != kode:
                raise ValueError("RedNote berpindah ke halaman lain.")
            foto = tab.locator(".note-slider-img img").evaluate_all("""daftar => daftar.map(i => ({
              nomor: i.closest('[data-swiper-slide-index]')?.getAttribute('data-swiper-slide-index'),
              url: i.src
            }))""")
            return {"judul": tab.title(), "foto": foto}
        finally:
            peramban.close()


if __name__ == "__main__":
    try:
        print(json.dumps(baca(sys.argv[1])))
    except (ImportError, FileNotFoundError):
        sys.exit("Pasang Playwright dan Chromium sesuai panduan Bento.")
    except ValueError as galat:
        sys.exit(str(galat))
    except Exception as galat:
        if "Executable doesn't exist" in str(galat):
            sys.exit("Jalankan python -m playwright install chromium.")
        sys.exit("Galeri publik RedNote tidak tersedia atau waktu tunggu habis.")
