"""Uji konversi pada layar kecil dengan berkas lokal buatan Chromium."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as mesin:
    tab = mesin.chromium.launch().new_page(viewport={"width": 360, "height": 800})
    tab.set_default_timeout(90000)
    tab.goto(os.getenv("BENTO_WEB", "http://127.0.0.1:4174/"))
    tab.get_by_text("Konversi gambar", exact=True).first.click()
    gambar = tab.screenshot(type="jpeg")
    berkas = {"name": "Contoh gambar perjalanan.jpg", "mimeType": "image/jpeg", "buffer": gambar}
    pilih = tab.locator("#alat input[type=file]")
    pilih.set_input_files(berkas)
    tab.locator(".pilih-media img").wait_for(state="visible")
    for lebar in (320, 360, 412):
        tab.set_viewport_size({"width": lebar, "height": 740})
        assert tab.locator("dialog").evaluate("d => d.scrollWidth <= d.clientWidth")
    for jenis in ("webp", "jpeg", "png"):
        if jenis == "jpeg":
            tab.evaluate("() => { window.createImageBitmap = () => Promise.reject(Error()) }")
        tab.locator("#alat select").select_option(jenis)
        assert tab.locator("#mutu").is_visible() == (jenis != "png")
        tab.locator("#alat button").click()
        tautan = tab.get_by_text("Simpan Bento." + jenis, exact=True)
        hasil = tautan.evaluate("async a => {const b = await (await fetch(a.href)).blob(); return [b.type,b.size]}")
        assert hasil[0] == "image/" + jenis and hasil[1] > 0
    pilih.set_input_files({**berkas, "buffer": b"berkas rusak"})
    tab.locator("#alat button").click()
    tab.get_by_text("Gambar tidak terbaca.", exact=False).wait_for()
    tab.locator("#tutup").click()
    tab.route("**/analisis", lambda r: r.fulfill(status=403, body="ERROR: login required --cookies"))
    tab.locator("#masuk textarea").fill("https://www.instagram.com/share/contoh")
    tab.locator("#masuk button.utama").click()
    tab.locator(".kendala").wait_for()
    assert "cookies" not in tab.locator(".kendala").inner_text()
    tab.get_by_text("Coba lagi", exact=True).click()
    tab.locator(".kendala button").first.click()
    assert not tab.locator(".kendala").count()
    print("Konversi, tata letak, berkas rusak dan pesan gagal lulus.")
