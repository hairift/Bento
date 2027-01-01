"""Uji status per entri ketika pekerjaan lama baru selesai."""
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as mesin:
    tab = mesin.chromium.launch().new_page(viewport={"width": 360, "height": 800})
    data = [dict(id=str(i), waktu=i, judul="Contoh " + str(i), url="https://example.org",
                 status="Selesai", berkas=[], pesan="") for i in range(3)]
    data[0]["status"] = "Mengunduh"
    tab.route("**/daftar", lambda r: r.fulfill(json=data))
    tab.goto(os.getenv("BENTO_WEB", "http://127.0.0.1:4174/"))
    def riwayat():
        tab.locator('nav [data-ke="4"]').click()
        tab.locator('[data-filter="Belum dibaca"]').click()
    riwayat()
    entri = tab.locator("#daftar .baris")
    expect(entri).to_have_count(2)
    tab.locator("#pilih").click()
    tab.locator("#baca").click()
    expect(entri).to_have_count(0)
    data[0]["status"] = "Selesai"
    tab.reload()
    riwayat()
    expect(entri).to_have_count(1)
    expect(entri).to_contain_text("Contoh 0")
    tab.locator('[data-filter="Semua"]').click()
    tab.locator("#pilih").click()
    tab.locator("#belum").click()
    tab.locator('[data-filter="Belum dibaca"]').click()
    expect(entri).to_have_count(3)
    print("Riwayat lulus")
