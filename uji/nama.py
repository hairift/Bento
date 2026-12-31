"""Pemeriksaan di Chromium. Gunakan --jaringan untuk menghubungi 22 situs."""
import sys
from playwright.sync_api import sync_playwright

langsung = "--jaringan" in sys.argv
with sync_playwright() as mesin:
    peramban = mesin.chromium.launch()
    tab = peramban.new_page(viewport={"width": 390, "height": 844})
    permintaan = []
    tab.on("request", lambda r: permintaan.append(r) if r.url.endswith("/cek-nama") else None)
    if not langsung:
        tab.route("**/cek-nama", lambda r: r.fulfill(json={"kode": 404}))
    tab.goto("http://127.0.0.1:4174/")
    tab.click("nav button:nth-child(4)")
    tab.click('[data-alat="9"]')
    tab.fill("#profil input", "bento")
    tab.click("#profil button")
    assert tab.locator("#daftarProfil a").count() == 22 and not permintaan
    tab.click("#cekNama")
    tab.wait_for_function("document.querySelectorAll('#daftarProfil small').length===22", timeout=75000)
    assert len(permintaan) == 22
    assert tab.locator("dialog").evaluate("d => d.scrollWidth <= d.clientWidth")
    assert tab.locator("#daftarProfil small").evaluate_all(
        "daftar => daftar.every(s => s.clientWidth >= 82 && s.scrollWidth <= s.clientWidth)"
    )
    status = tab.locator("#daftarProfil small").all_text_contents()
    if not langsung:
        assert set(status) == {"Tidak ditemukan"}
    else:
        assert "Halaman ada" in status
        tab.screenshot(path="docs/web/pemeriksaan-nama.png")
    print({s:status.count(s) for s in set(status)})
    tab.fill("#profil input", "baru")
    assert not tab.locator("#daftarProfil a").count()
    peramban.close()
