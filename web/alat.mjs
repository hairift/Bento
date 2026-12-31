import { buka } from "./app.mjs";
export const alat = [
  ["Kompres video", "video", "720 480 1080"],
  ["Ekstrak audio", "audio-lines", "mp3 wav"],
  ["Konversi gambar", "image", "webp png jpeg"],
  ["Gambar ke PDF", "file-image", "Asli A4"],
  ["Ubah FPS", "gauge", "30 15 24 60"],
  ["PDF ke gambar", "files", "png jpeg"],
  ["Kompres PDF", "file-down", "Sedang Ringan Kuat"],
  ["Cari adegan anime", "scan-search", ""],
];
const $ = (s) => document.querySelector(s);
function kanvas(w, h) {
  let c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
function blob(c, jenis = "jpeg", mutu = 0.84) {
  return new Promise((ok, gagal) =>
    c.toBlob(
      (b) => (b ? ok(b) : gagal(Error("Gambar tidak valid"))),
      "image/" + jenis,
      mutu,
    ),
  );
}
function simpan(isi, nama) {
  let url = URL.createObjectURL(isi),
    a = document.createElement("a");
  a.textContent = "Simpan " + nama;
  a.href = url;
  a.download = nama;
  if (window.Android)
    a.onclick = async (e) => {
      e.preventDefault();
      if (isi.size > 24000000)
        throw Error("Hasil melebihi batas Android 24 MB.");
      let pembaca = new FileReader();
      pembaca.onload = () => Android.simpan(nama, pembaca.result.split(",")[1]);
      pembaca.readAsDataURL(isi);
    };
  $("#keluar").append(a);
}
export function bukaAlat(i) {
  let [judul, , opsi] = alat[i];
  buka(
    judul,
    '<form id="alat" style="display:block;max-width:none;padding:0;box-shadow:none;margin:0"><input type="file" required accept="' +
      [
        "video/*",
        "video/*",
        "image/*",
        "image/*",
        "video/*",
        ".pdf",
        ".pdf",
        "image/*",
      ][i] +
      '" ' +
      (i === 3 ? "multiple" : "") +
      ">" +
      (opsi
        ? "<label>" +
          [
            "Tinggi video (piksel)",
            "Format",
            "Format",
            "Ukuran halaman",
            "Bingkai per detik",
            "Format",
            "Kompresi",
          ][i] +
          " <select>" +
          opsi
            .split(" ")
            .map((x) => "<option>" + x + "</option>")
            .join("") +
          "</select></label>"
        : "<p>Gambar akan dikirim ke trace.moe untuk dicocokkan.</p>") +
      (i === 0
        ? '<label><input type="checkbox"> Tanpa suara</label>'
        : i === 2
          ? '<label>Lebar maksimal (px)<input type="number" min="1" max="8192" value="1920"></label><label>Mutu JPEG dan WebP<input id="mutu" type="range" min="5" max="100" value="85"></label>'
          : i === 6
            ? "<p>Halaman diratakan menjadi gambar. Teks tidak bisa dipilih lagi.</p>"
            : "") +
      '<button class="utama">Proses</button></form><div id="keluar"></div>',
  );
  $("#alat").onsubmit = async (e) => {
    e.preventDefault();
    let form = e.currentTarget,
      tombol = form.querySelector("button"),
      keluar = $("#keluar"),
      semua = [...form.querySelector("input").files],
      file = semua[0],
      nilai = form.querySelector("select")?.value;
    keluar.textContent = "Memproses…";
    tombol.disabled = true;
    try {
      if ([0, 1, 4].includes(i)) {
        let jenis = i === 0 ? "video" : i === 4 ? "fps" : nilai,
          hening = !!form.querySelector("[type=checkbox]")?.checked;
        if (window.Android) {
          if (file.size > 24000000)
            throw Error(
              "Batas alat video Android 24 MB. Gunakan Bento web untuk berkas lebih besar.",
            );
          let pembaca = new FileReader();
          pembaca.onload = () =>
            Android.olah(
              pembaca.result.split(",")[1],
              jenis,
              Number(nilai) || 0,
              hening,
            );
          pembaca.readAsDataURL(file);
          keluar.textContent = "Hasil akan disimpan ke Unduhan.";
          return;
        }
        let hasil = await fetch(
          "/olah?" + new URLSearchParams({ jenis, nilai, hening }),
          { method: "POST", body: file, headers: { "X-Bento": "1" } },
        );
        if (!hasil.ok) throw Error(await hasil.text());
        keluar.textContent = "";
        simpan(await hasil.blob(), "Bento." + (i === 1 ? nilai : "mp4"));
      } else if (i === 7) {
        let r = await fetch("https://api.trace.moe/search?anilistInfo", {
          method: "POST",
          body: file,
          headers: { "Content-Type": file.type },
        });
        let data = (await r.json()).result?.[0];
        keluar.textContent = data
          ? data.anilist.title.romaji +
            " · Episode " +
            data.episode +
            " · " +
            Math.floor(data.from) +
            " detik · " +
            Math.round(data.similarity * 100) +
            "%"
          : "Tidak ditemukan";
      } else {
        let pdf = await PDFLib.PDFDocument.create();
        async function halaman(c, mutu) {
          let foto = await pdf.embedJpg(
            await (await blob(c, "jpeg", mutu)).arrayBuffer(),
          );
          let [w, h] = nilai === "A4" ? [595, 842] : [c.width, c.height];
          let skala = Math.min(w / c.width, h / c.height);
          pdf.addPage([w, h]).drawImage(foto, {
            x: (w - c.width * skala) / 2,
            y: (h - c.height * skala) / 2,
            width: c.width * skala,
            height: c.height * skala,
          });
        }
        keluar.textContent = "";
        if (i === 2 || i === 3) {
          for (let f of semua) {
            let gambar = await createImageBitmap(f),
              skala = Math.min(
                1,
                Number(form.querySelector("[type=number]")?.value || 8192) /
                  gambar.width,
              );
            let c = kanvas(
                Math.max(1, gambar.width * skala),
                Math.max(1, gambar.height * skala),
              ),
              ctx = c.getContext("2d");
            if (i === 3 || nilai === "jpeg") {
              ctx.fillStyle = "white";
              ctx.fillRect(0, 0, c.width, c.height);
            }
            ctx.drawImage(gambar, 0, 0, c.width, c.height);
            gambar.close();
            if (i === 2)
              simpan(
                await blob(c, nilai, Number($("#mutu").value) / 100),
                "Bento." + nilai,
              );
            else await halaman(c, 0.92);
          }
        } else {
          let pustaka = await import("./vendor/baca.mjs");
          pustaka.GlobalWorkerOptions.workerSrc = new URL(
            "./vendor/pdf.worker.mjs",
            import.meta.url,
          ).href;
          let sumber = await pustaka.getDocument({
            data: await file.arrayBuffer(),
            isEvalSupported: false,
          }).promise;
          for (let n = 1; n <= sumber.numPages; n++) {
            let lembar = await sumber.getPage(n),
              viewport = lembar.getViewport({ scale: i === 5 ? 2 : 1.25 }),
              c = kanvas(viewport.width, viewport.height);
            await lembar.render({ canvasContext: c.getContext("2d"), viewport })
              .promise;
            if (i === 5)
              simpan(await blob(c, nilai), "Halaman-" + n + "." + nilai);
            else
              await halaman(
                c,
                { Sedang: 0.65, Ringan: 0.85, Kuat: 0.42 }[nilai],
              );
          }
        }
        if (i === 3 || i === 6)
          simpan(
            new Blob([await pdf.save()], { type: "application/pdf" }),
            "Bento.pdf",
          );
      }
    } catch (e) {
      keluar.textContent = e.message;
    } finally {
      tombol.disabled = false;
    }
  };
}
