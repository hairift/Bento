"""Kirim gambar sintetis buatan pengujian ini ke trace.moe, tanpa berkas pengguna."""
from io import BytesIO
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

gambar = Image.new("RGB",(640,360),"#5d98ca")
kuas = ImageDraw.Draw(gambar)
kuas.ellipse((390,40,480,130),fill="#ffe491")
kuas.polygon([(0,290),(170,83),(330,245),(510,165),(640,285),(640,360),(0,360)],fill="#284f51")
kuas.rectangle((0,290,640,360),fill="#efd7ab")
berkas = BytesIO()
gambar.save(berkas,format="JPEG")
with sync_playwright() as mesin:
    peramban=mesin.chromium.launch()
    tab=peramban.new_page(viewport={"width":390,"height":844})
    tab.goto("http://127.0.0.1:4174/")
    tab.click('nav [data-ke="3"]')
    tab.click('#halaman [data-alat="7"]')
    tab.set_input_files("#alat input[type=file]",{"name":"lanskap.jpg","mimeType":"image/jpeg","buffer":berkas.getvalue()})
    with tab.expect_response(lambda r:r.request.method=="POST" and r.url.startswith("https://api.trace.moe/search"),timeout=40000) as balasan:
        tab.click("#alat button")
    print("HTTP",balasan.value.status,flush=True)
    tab.wait_for_selector("#alat button:enabled",timeout=40000)
    jumlah=tab.locator("#keluar .kandidat").count()
    print("Kandidat",jumlah,flush=True)
    if not jumlah:
        print(tab.locator("#keluar").inner_text()[:80])
    assert balasan.value.ok and (1<=jumlah<=5 or tab.locator("#keluar").inner_text()=="Tidak ditemukan")
    assert tab.evaluate("document.documentElement.scrollWidth<=innerWidth")
    peramban.close()
