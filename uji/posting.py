"""Uji jaringan opsional. Gunakan server Bento dengan direktori riwayat kosong."""
from playwright.sync_api import sync_playwright
import io
from PIL import Image
import fitz

with sync_playwright() as sesi:
    peramban=sesi.chromium.launch()
    tab=peramban.new_page(viewport={"width":390,"height":844})
    tab.set_default_timeout(90000)
    galat=[]
    tab.on("pageerror",lambda e:galat.append(str(e)))
    tab.goto("http://127.0.0.1:4174/")
    tab.wait_for_selector("nav button")
    def daftar():
        return tab.evaluate("async()=>await (await fetch('/daftar',{method:'POST',headers:{'Content-Type':'application/json','X-Bento':'1'},body:'{}'})).json()")
    assert not daftar(),"Pilih folder riwayat kosong"
    for url,jumlah in [("https://www.pixiv.net/artworks/91401059",6),("https://www.reddit.com/r/spaceporn/comments/15shqjg/",1),("https://www.rednote.com/discovery/item/6a7193ca0000000033030395",13)]:
        tab.click("nav button:first-child")
        tab.fill("textarea",url)
        tab.click("#masuk .utama")
        tab.wait_for_selector("#hasil .utama")
        tab.click("#hasil .utama")
        for _ in range(300):
            hasil=next((x for x in daftar() if x["url"]==url),None)
            if hasil and hasil["status"]=="Selesai":
                break
            if hasil and hasil["status"]=="Gagal":
                raise RuntimeError(hasil["pesan"])
            tab.wait_for_timeout(1000)
        else:
            raise RuntimeError("Waktu tunggu unduhan habis")
        assert len(hasil["berkas"])==jumlah
        for berkas in hasil["berkas"]:
            data=tab.request.get("http://127.0.0.1:4174"+berkas["alamat"]).body()
            assert len(data)==berkas["ukuran"]
            with Image.open(io.BytesIO(data)) as gambar:
                gambar.verify()
        print(url,jumlah,"gambar lulus",flush=True)
        if jumlah>1:
            tab.locator('[data-aksi=buka]').first.click()
            tab.get_by_text("Gabung foto menjadi PDF",exact=True).click()
            for _ in range(180):
                pdf=next((f for f in daftar()[0]["berkas"] if f["nama"].endswith(".pdf")),None)
                if pdf:
                    break
                tab.wait_for_timeout(500)
            assert pdf
            isi=tab.request.get("http://127.0.0.1:4174"+pdf["alamat"]).body()
            with fitz.open(stream=isi,filetype="pdf") as dokumen:
                assert dokumen.page_count==jumlah
            print("PDF lulus",flush=True)
            tab.reload()
    assert not galat,galat
    peramban.close()
