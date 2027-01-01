"""Periksa persetujuan, privasi URL dan penerimaan berkas tanpa akses pihak ketiga."""
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as mesin:
    tab = mesin.chromium.launch().new_page(viewport={"width": 320, "height": 720})
    tab.add_init_script("""
      window.permintaan = [];
      window.Android = {
        ringan: () => false, bagikan: () => "", tampil: () => {},
        bukaPenyedia: (host,url) => permintaan.push([host,url]),
        kirim: (id,aksi,isi) => {
          const url = JSON.parse(isi).url || "";
          const data = aksi === "daftar" ? [] : url.includes("itunes.apple.com")
            ? {results:[{wrapperType:"track",artistName:"Bento",trackName:"Musik"}]}
            : {title:"Musik",html:""};
          setTimeout(()=>window.jawab(id,data,null),10);
        }
      };
    """)
    for url, host, benar in [
        ("https://open.spotify.com/track/ABC?si=hapus", "spotidown.app", "https://open.spotify.com/track/ABC"),
        ("https://music.apple.com/us/album/test/123?i=456&l=hapus", "aplmate.com", "https://music.apple.com/us/album/test/123?i=456"),
        ("https://terabox.com/s/1abc?pwd=hapus", "sechno.com", "https://terabox.com/s/1abc"),
    ]:
        tab.goto(os.getenv("BENTO_WEB", "http://127.0.0.1:4174/"))
        tab.evaluate("url=>window.bagikan(url)", url)
        tab.locator(".pilih-sumber").click()
        assert tab.evaluate("permintaan.length") == 0
        assert tab.locator("dialog").evaluate("d => d.scrollWidth <= d.clientWidth")
        tab.get_by_role("button", name=host).click()
        assert tab.evaluate("permintaan") == [[host, benar]]
        expect(tab.locator("dialog")).not_to_be_visible()
    tab.evaluate("terimaBerkas('https://example.org/audio.mp3?x=rahasia')")
    expect(tab.locator("#unduhLuar")).to_be_visible()
    assert "rahasia" not in tab.locator("dialog").inner_text()
    print("Izin dan dialog penyedia lulus")
