"""Periksa pilihan bahasa, arah dokumen, dan lebar layar di Chromium."""
from playwright.sync_api import sync_playwright

with sync_playwright() as mesin:
    peramban=mesin.chromium.launch()
    tab=peramban.new_page(viewport={"width":390,"height":844})
    galat=[]
    tab.on("pageerror",lambda pesan:galat.append(str(pesan)))
    tab.goto("http://127.0.0.1:4174/")
    tab.click("#setel")
    daftar=tab.locator("#bahasa option").evaluate_all("opsi=>opsi.map(x=>x.value)")
    assert len(daftar)==11
    for kode in daftar[1:]+["id"]:
        with tab.expect_navigation():
            tab.select_option("#bahasa",kode)
        tab.wait_for_selector("nav button")
        assert tab.locator("html").get_attribute("lang")==kode
        arah="rtl" if kode in ("ar","ckb") else "ltr"
        assert tab.locator("html").get_attribute("dir")==arah
        for lebar in (360,1280):
            tab.set_viewport_size({"width":lebar,"height":844})
            assert tab.evaluate("document.documentElement.scrollWidth<=innerWidth"),(kode,lebar)
            if kode in ("ar","ja","en") and lebar==360:
                tab.screenshot(path="docs/web/bahasa-"+kode+".png")
            tab.click('nav [data-ke="3"]')
            assert tab.locator("#halaman .kotak").count()>=10
            assert tab.evaluate("document.documentElement.scrollWidth<=innerWidth"),(kode,lebar,"alat")
            tab.click('nav [data-ke="0"]')
        tab.click("#setel")
        assert tab.input_value("#bahasa")==kode
        print(kode,"OK",flush=True)
    assert not galat,galat
    peramban.close()
