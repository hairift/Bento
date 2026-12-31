"""Uji tombol diagnostik secara terpisah karena menghubungi 18 situs."""
from playwright.sync_api import sync_playwright

with sync_playwright() as mesin:
    peramban = mesin.chromium.launch()
    tab = peramban.new_page(viewport={"width": 1440, "height": 900})
    tab.goto("http://127.0.0.1:4174/")
    tab.click("#setel")
    tab.click("#diagnostik")
    tab.click("#uji")
    tab.wait_for_function("document.querySelector('#laporan').textContent.trim().split('\\n').length === 18",timeout=95000)
    hasil = tab.locator("#laporan").text_content().strip().splitlines()
    assert len({baris.split(" · ")[0] for baris in hasil}) == 18
    print(len(hasil), "layanan,", sum("HTTP " in baris for baris in hasil), "memberi respons")
    assert all("HTTP " in baris or "tidak terjangkau" in baris for baris in hasil)
    print("\n".join(hasil),flush=True)
    tab.screenshot(path="docs/web/diagnostik.png")
    peramban.close()
