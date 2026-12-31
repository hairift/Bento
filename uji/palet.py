"""Periksa delapan palet pada tema terang dan gelap di Chromium."""
from playwright.sync_api import sync_playwright

with sync_playwright() as sesi:
    peramban=sesi.chromium.launch()
    tab=peramban.new_page(viewport={"width":390,"height":844}, reduced_motion="reduce")
    tab.goto("http://127.0.0.1:4174/")
    tab.click("#setel")
    opsi=tab.locator("#warna option").evaluate_all("opsi=>opsi.map(o=>o.value)")
    assert len(opsi)==8
    hasil=set()
    for kode in opsi:
        tab.select_option("#warna",kode)
        tab.click("#simpan")
        for malam in [False,True]:
            tab.reload()
            tab.wait_for_selector("#tema")
            assert tab.evaluate("document.body.classList.contains('malam')")==malam
            warna=tab.evaluate("""()=>['aksen','muda','langit','tombol'].map(k=>getComputedStyle(document.body).getPropertyValue('--'+k))""")
            assert all(warna)
            hasil.add(tuple(warna))
            if kode=="#237abe":
                tab.screenshot(path="docs/web/laut"+("-malam" if malam else "")+".png")
            tab.click("#tema")
            tab.wait_for_function("malam=>document.body.classList.contains('malam')!==malam",arg=malam)
        tab.click("#setel")
        assert tab.input_value("#warna")==kode
    assert len(hasil)==16
    print(len(hasil),"kombinasi palet dan tema lulus")
    peramban.close()
