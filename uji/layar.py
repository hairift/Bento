"""Jalankan pada profil kosong dengan contoh MP4 lokal dan Bento di port 4174."""
from pathlib import Path
from playwright.sync_api import sync_playwright

galeri = Path('docs/web')
galeri.mkdir(parents=True, exist_ok=True)
with sync_playwright() as mesin:
    peramban=mesin.chromium.launch(args=['--mute-audio'])
    tab=peramban.new_page(viewport={'width':1440,'height':900})
    galat=[]
    tab.on('pageerror', lambda e: galat.append(str(e)))
    tab.set_default_timeout(45000)
    tab.goto('http://127.0.0.1:4174/')
    tab.wait_for_selector('nav button')
    def foto(nama):
        tab.wait_for_timeout(400)
        assert tab.evaluate('document.documentElement.scrollWidth<=innerWidth')
        tab.screenshot(path=galeri/(nama+'.png'))
    foto('awal')
    tab.fill('textarea','http://127.0.0.1:8345/uji.mp4')
    tab.click('#masuk .utama')
    tab.wait_for_selector('#hasil .utama')
    foto('analisis')
    tab.fill('[aria-label="Judul"]','Contoh video')
    tab.click('#hasil .utama')
    tab.wait_for_selector('[data-aksi=buka]')
    tab.click('[data-aksi=favorit]')
    tab.wait_for_selector('[data-aksi=favorit].pilih')
    tab.click('[data-aksi=buka]')
    foto('pemutar')
    tab.click('#tutup')
    for i,nama in enumerate(['beranda','unduhan','galeri','alat','riwayat']):
        tab.click(f'nav button:nth-child({i+1})')
        foto(nama)
    tab.click('#setel')
    foto('pengaturan')
    tab.click('nav button:first-child')
    tab.click('#tema')
    tab.wait_for_timeout(1600)
    foto('malam')
    tab.reload()
    tab.wait_for_selector('body.malam')
    tab.click('#tema')
    tab.wait_for_timeout(1400)
    tab.click('[data-ke="3"]')
    for i,nama in enumerate(['kompres','audio','gambar','gabung','fps','halaman','dokumen','anime']):
        tab.click(f'#halaman [data-alat="{i}"]')
        foto(nama)
        if i!=7:
            sumber='.100x/uji.mp4' if i in (0,1,4) else 'web/vendor/192.png' if i in (2,3) else '.100x/gabung.pdf'
            tab.set_input_files('#alat input[type=file]',sumber)
            tab.click('#alat .utama')
            tab.wait_for_selector('#keluar a')
            with tab.expect_download() as hasil:
                tab.locator('#keluar a').first.click()
            tujuan=Path('.100x')/(nama+'.'+hasil.value.suggested_filename.split('.')[-1])
            hasil.value.save_as(tujuan)
            assert tujuan.stat().st_size>0
            print(nama,tujuan.stat().st_size,flush=True)
        tab.click('#tutup')
    tab.click('#setel')
    tab.click('#kunci')
    foto('kunci')
    tab.fill('#pin','543219')
    tab.fill('#ulang','543219')
    tab.click('#pasang')
    tab.wait_for_selector('dialog',state='hidden')
    tab.click('nav button:nth-child(3)')
    tab.fill('#cekPin input','123456')
    tab.click('#cekPin button')
    tab.wait_for_selector('#salah:text("PIN salah")')
    tab.fill('#cekPin input','543219')
    tab.click('#cekPin button')
    tab.wait_for_selector('#halaman h2:text("Koleksi saya")')
    print('Kunci tampilan OK',flush=True)
    assert not galat,galat
    peramban.close()

