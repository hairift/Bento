"""Uji rilis di Chromium. Jalankan server Bento pada port 4174."""
import sys
import os
from playwright.sync_api import sync_playwright

langsung = "--jaringan" in sys.argv
with sync_playwright() as mesin:
    peramban = mesin.chromium.launch()
    tab = peramban.new_page(viewport={"width":390, "height":844})
    if not langsung:
        def tiruan(rute):
            if rute.request.url.endswith("/latest"):
                return rute.fulfill(status=404, json={})
            aset = []
            for varian in ["lengkap", "ringan"]:
                nama = f"Bento-0.10.1-{varian}-debug.apk"
                aset.append(dict(
                    name=nama, state="uploaded", size=4100000,
                    digest="sha256:"+"e"*64,
                    browser_download_url="https://github.com/hairift/Bento/releases/download/v0.10.1/"+nama,
                ))
            rute.fulfill(json=[dict(
                tag_name="v0.10.1", prerelease=True, assets=aset, body="<img src=x>"
            )])
        tab.route("https://api.github.com/repos/hairift/Bento/releases*", tiruan)
        tab.route("https://api.github.com/repos/hairift/Bento/releases/latest", tiruan)
    tab.goto(os.getenv("BENTO_WEB", "http://127.0.0.1:4174/"), timeout=90000)
    tautan = tab.locator("#masuk textarea")
    assert tautan.get_attribute("inputmode") == "url"
    assert tautan.get_attribute("autocorrect") == "off"
    contoh = "https://example.org/Video?id=AbC123"
    tautan.press_sequentially(contoh)
    assert tautan.input_value() == contoh
    tab.click("#setel")
    tab.click("#perbarui")
    tab.wait_for_selector("#rilis", timeout=25000)
    judul = tab.locator("dialog h2").inner_text()
    print(judul, tab.locator("#rilis p").first.inner_text())
    assert tab.locator("#rilis img").count() == 0
    if langsung:
        assert "0.10.0" in judul
        assert "sudah memakai versi ini" in tab.locator("#rilis p").first.inner_text()
        tautan = tab.locator("#rilis a.utama").evaluate_all("daftar => daftar.map(a => a.href)")
        assert set(tautan) == {
            f"https://github.com/hairift/Bento/releases/download/v0.10.0/Bento-0.10.0-{varian}-debug.apk"
            for varian in ("ringan", "lengkap")
        }
    else:
        assert "Prarilis" in judul
        assert tab.locator("#rilis a.utama").count() == 2
        tab.locator("#rilis summary").first.click()
        assert tab.locator("#rilis code").first.inner_text() == "e"*64
        assert tab.locator("dialog").evaluate("d => d.scrollWidth <= d.clientWidth")
    peramban.close()
