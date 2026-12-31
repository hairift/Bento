"""Pastikan PDF dengan foto tetap memiliki teks yang dapat disalin."""
from playwright.sync_api import sync_playwright

with sync_playwright() as mesin:
    tab = mesin.chromium.launch().new_page()
    tab.goto("http://127.0.0.1:4174/", timeout=90000)
    hasil = tab.evaluate("""async () => {
        await import('/vendor/pdf.js')
        const pdf = await PDFLib.PDFDocument.create(), halaman = pdf.addPage()
        halaman.drawText('Bento dapat disalin', {x:30,y:500})
        const kanvas = document.createElement('canvas')
        kanvas.width = kanvas.height = 1200
        const pena = kanvas.getContext('2d')
        for(let i=0; i<1200; i++){
            pena.fillStyle = 'hsl('+i*37+' 80% 45%)'
            pena.fillRect(i,0,1,1200)
        }
        halaman.drawImage(await pdf.embedJpg(kanvas.toDataURL('image/jpeg',.99)),{x:30,y:20,width:400,height:400})
        const asal = await pdf.save({useObjectStreams:false})
        const {padatkan} = await import('/pdf.mjs')
        const kecil = await padatkan(new Blob([asal]),'Kuat')
        const pembaca = await import('/vendor/baca.mjs')
        pembaca.GlobalWorkerOptions.workerSrc='/vendor/pdf.worker.mjs'
        const baca = await pembaca.getDocument({data:new Uint8Array(await kecil.arrayBuffer())}).promise
        const lembar = await baca.getPage(1)
        const teks = await lembar.getTextContent()
        await lembar.render({canvasContext:pena,viewport:lembar.getViewport({scale:1})}).promise
        return [asal.length,kecil.size,teks.items.map(i=>i.str).join('')]
    }""")
    print(hasil)
    assert hasil[0] > hasil[1] > 0 and hasil[2] == 'Bento dapat disalin'
