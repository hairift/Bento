"""Uji ekspor teks katalog, termasuk penghapusan parameter pelacakan."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as mesin:
    tab = mesin.chromium.launch().new_page(viewport={"width": 360, "height": 800})
    tab.route("**/analisis", lambda r: r.fulfill(json=dict(
        katalog=True, judul="Contoh", lagu=["Satu", "Dua"], opsi={}, jumlah=2)))
    for url in ("https://open.spotify.com/track/abc?si=hapus",
                "https://music.apple.com/us/album/test/123?i=456&l=hapus"):
        tab.goto(os.getenv("BENTO_WEB", "http://127.0.0.1:4174/"))
        tab.locator("textarea").first.fill(url)
        tab.locator("#masuk").evaluate("form => form.requestSubmit()")
        with tab.expect_download() as hasil:
            tab.get_by_text("Simpan info lagu", exact=True).click()
        isi = hasil.value.path().read_text(encoding="utf8")
        assert "hapus" not in isi and "2. Dua" in isi
        if "apple.com" in url:
            assert "?i=456" in isi
        assert tab.evaluate("document.body.scrollWidth <= window.innerWidth")
        print(hasil.value.suggested_filename, "lulus")
