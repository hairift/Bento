import { keterangan } from "./galat.mjs";
import { cariAdegan } from "./adegan.mjs";
import { padatkan } from "./pdf.mjs";
import { alamatProfil, cekSemua, rincianProfil } from "./profil.mjs";
import { buka, api } from "./app.mjs";
export const alat = [
  ["Kompres video", "video", "720 480 1080"],
  ["Ekstrak audio", "audio-lines", "mp3 wav"],
  ["Konversi gambar", "image", "webp png jpeg"],
  ["Gambar ke PDF", "file-image", "Asli A4"],
  ["Ubah FPS", "gauge", "30 15 24 60"],
  ["PDF ke gambar", "files", "png jpeg"],
  ["Kompres PDF", "file-down", "Sedang Ringan Kuat"],
  ["Cari adegan anime", "scan-search", ""],
  ["Profil TikTok", "search", ""],
  ["Periksa nama pengguna", "globe", ""],
];
if (window.Android && !window.Android.ringan())
  alat.push(["Telusuri media", "globe", ""]);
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
        return ($("#keluar").textContent =
          "Hasil melebihi batas Android 24 MB.");
      let pembaca = new FileReader();
      pembaca.onload = () => Android.simpan(nama, pembaca.result.split(",")[1]);
      pembaca.readAsDataURL(isi);
    };
  $("#keluar").closest("dialog").addEventListener("close",()=> URL.revokeObjectURL(url),{once:true});
  $("#keluar").append(a);
}
async function bacaGambar(berkas) {
  try {
    const data = new Blob([await berkas.arrayBuffer()], {type: berkas.type});
    if (window.createImageBitmap) {
      try { return await createImageBitmap(data); } catch {}
    }
    const url = URL.createObjectURL(data);
    try {
      const gambar = new Image();
      gambar.src = url;
      await gambar.decode();
      return gambar;
    } finally { URL.revokeObjectURL(url); }
  } catch {
    throw Error("Gambar tidak terbaca. Pilih berkas JPEG, PNG, atau WebP dari penyimpanan perangkat.");
  }
}

function siapkanPilihan(form, indeks) {
  const pilih = form.querySelector("input");
  const kotak = pilih.parentElement;
  const mini = kotak.querySelector("img");
  const mutu = form.querySelector("#mutu");
  let alamat;
  function bersihkan() {
    if (alamat) URL.revokeObjectURL(alamat);
    alamat = null;
    mini.hidden = true;
    mini.removeAttribute("src");
  }
  form.closest("dialog").addEventListener("close", bersihkan, {once:true});
  pilih.onchange = () => {
    bersihkan();
    $("#keluar").replaceChildren();
    const daftar = [...pilih.files];
    const file = daftar[0];
    kotak.querySelector("strong").textContent = daftar.length > 1 ? daftar.length + " gambar" : file?.name || "Pilih berkas";
    kotak.querySelector("small").textContent = file ?
      (daftar.reduce((a,b)=>a+b.size,0)/1048576).toLocaleString("id-ID",{maximumFractionDigits:2}) + " MB" :
      indeks === 3 ? "Boleh lebih dari satu gambar" : "Dari perangkat ini";
    kotak.querySelector("b").textContent = file ? "Ganti" : "Pilih";
    if (file?.type.startsWith("image/")) {
      alamat = URL.createObjectURL(file);
      mini.onload = () => { if (alamat) mini.hidden = false; };
      mini.src = alamat;
    }
  };
  if (mutu) {
    mutu.oninput = () => { $("#nilaiMutu").textContent = mutu.value + "%"; };
    const format = form.querySelector("select");
    format.onchange = () => { mutu.parentElement.hidden = format.value === "png"; };
  }
}

export function bukaAlat(i) {
  let [judul, , opsi] = alat[i];
  if (i === 8 || i === 9) {
    buka(
      judul,
      '<form id="profil"><label>Nama pengguna<input required autocomplete="off" maxlength="65" placeholder="@nama"></label><button class="utama">' +
        (i === 8 ? "Cari profil" : "Tampilkan tautan") +
        '</button></form><p id="petunjuk"></p><div id="daftarProfil"></div>',
    );
    const form = $("#profil"),
      pesan = $("#petunjuk"),
      daftar = $("#daftarProfil");
    pesan.textContent =
      i === 8
        ? "Nama dikirim ke TikTok saat Anda mencari profil."
        : "Buka tiap situs untuk memeriksa nama. Profil yang tidak ditemukan belum tentu tersedia.";
    let putaran = 0;
    const dialog = form.closest("dialog");
    dialog.addEventListener("close", () => putaran++, { once: true });
    form.oninput = () => {
      putaran++;
      daftar.replaceChildren();
      pesan.textContent = "";
    };
    form.onsubmit = async (e) => {
      const nomor = ++putaran;
      e.preventDefault();
      const nama = form.querySelector("input").value;
      daftar.replaceChildren();
      try {
        const tautan = alamatProfil(nama);
        if (i === 8) {
          pesan.textContent = "Membaca profil publik...";
          form.querySelector("button").disabled = true;
          pesan.style.whiteSpace = "pre-line";
          const profil = window.Android
            ? await rincianProfil(nama, (url) => api("baca", { url }))
            : await api("profil", { nama });
          pesan.textContent = profil.teks;
          if (profil.avatar) {
            const foto = document.createElement("img");
            foto.width = foto.height = 80;
            foto.style.borderRadius = "50%";
            foto.alt = "Foto profil " + nama;
            foto.referrerPolicy = "no-referrer";
            foto.onerror = () => foto.remove();
            foto.src = profil.avatar;
            daftar.append(foto);
          }
        } else
          pesan.textContent = "Pilih satu situs atau kirim nama ke 22 situs untuk memeriksa halaman publik.";
        const baris = new Map();
        for (const [situs, url] of tautan.slice(0, i === 8 ? 1 : undefined)) {
          const a = document.createElement("a");
          a.href = url;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.textContent = situs;
          daftar.append(a);
          baris.set(situs, a);
        }
        if (i === 9) {
          const cek = document.createElement("button");
          cek.id = "cekNama";
          cek.className = "utama";
          cek.textContent = "Periksa 22 situs";
          daftar.prepend(cek);
          cek.onclick = async () => {
            const aktif = () => dialog.open && nomor === putaran && cek.isConnected;
            let jumlah = 0;
            cek.disabled = true;
            pesan.textContent = "Status halaman tidak menjamin nama bisa didaftarkan.";
            cek.textContent = "Memeriksa 0 dari 22";
            for (const a of baris.values()) a.querySelector("small")?.remove();
            await cekSemua(nama, api, (situs, status) => {
              const keterangan = document.createElement("small");
              keterangan.textContent = status;
              baris.get(situs).append(keterangan);
              cek.textContent = "Memeriksa " + ++jumlah + " dari 22";
            }, aktif);
            if (aktif()) {
              cek.textContent = "Periksa ulang";
              cek.disabled = false;
            }
          };
        }
      } catch (galat) {
        pesan.textContent = galat.message;
      } finally {
        form.querySelector("button").disabled = false;
      }
    };
    return;
  }
  if (judul === "Telusuri media") {
    Android.peramban();
    return;
  }
  buka(
    judul,
    '<form id="alat"><label class="pilih-media"><input type="file" required accept="' +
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
      '><img hidden alt=""><i data-i="' + alat[i][1] + '"></i><span><strong>Pilih ' +
      ([0,1,4].includes(i) ? "video" : [5,6].includes(i) ? "PDF" : "gambar") +
      '</strong><small>' + (i === 3 ? "Boleh lebih dari satu gambar" : "Dari perangkat ini") +
      '</small></span><b>Pilih</b></label>' +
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
            .map((x) => "<option value=\"" + x + "\">" + (/^(webp|png|jpeg|mp3|wav)$/.test(x) ? x.toUpperCase() : x) + "</option>")
            .join("") +
          "</select></label>"
        : "<p>Gambar akan dikirim ke trace.moe untuk dicocokkan.</p>") +
      (i === 0
        ? '<label>Bitrate (kbps)<input type="number" id="bitrate" min="128" max="50000" placeholder="Otomatis"></label><label>Preset <select id="preset"><option value="medium">Seimbang</option><option value="veryfast">Cepat</option><option value="slow">Hemat ruang</option></select></label><label><input type="checkbox"> Tanpa suara</label>'
        : i === 2
          ? '<label>Lebar maksimal (px)<input type="number" min="1" max="8192" value="1920"></label><label><span id="nilaiMutu">85%</span>Mutu gambar<input id="mutu" type="range" min="5" max="100" value="85"></label>'
          : i === 6
            ? "<p>Gambar JPEG diperkecil bila memungkinkan. Teks dan tautan tetap tersedia.</p>"
            : "") +
      '<button class="utama">' + judul + '</button></form><div role="status" id="keluar"></div>',
  );
  siapkanPilihan($("#alat"),i);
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
        const bitrate = Number($("#bitrate")?.value || 0),
          preset = $("#preset")?.value || "medium";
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
              bitrate,
              preset,
            );
          pembaca.readAsDataURL(file);
          keluar.textContent = "Hasil akan disimpan ke Unduhan.";
          return;
        }
        let hasil = await fetch(
          "/olah?" +
            new URLSearchParams({ jenis, nilai, hening, bitrate, preset }),
          { method: "POST", body: file, headers: { "X-Bento": "1" } },
        );
        if (!hasil.ok) throw Error(await hasil.text());
        keluar.textContent = "";
        simpan(await hasil.blob(), "Bento." + (i === 1 ? nilai : "mp4"));
      } else if (i === 7) {
        const daftar = await cariAdegan(file);
        keluar.replaceChildren();
        if (!daftar.length) keluar.textContent = "Tidak ditemukan";
        for (const hasil of daftar) {
          const baris = document.createElement("section"),
            judul = document.createElement("strong"),
            rincian = document.createElement("p");
          baris.className = "kandidat";
          judul.textContent = hasil.judul;
          rincian.textContent = hasil.detail;
          baris.append(judul, rincian);
          keluar.append(baris);
        }
      } else {
        if (i !== 2 && !window.PDFLib) await import("./vendor/pdf.js");
        if (i === 6) {
          const hasil = await padatkan(file, nilai);
          keluar.textContent =
            hasil.size === file.size
              ? "Berkas asli sudah lebih kecil. "
              : Math.round(100 * (1 - hasil.size / file.size)) +
                "% lebih kecil. ";
          simpan(hasil, "Bento.pdf");
          return;
        }
        let pdf = i === 2 ? null : await window.PDFLib.PDFDocument.create();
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
            let gambar = await bacaGambar(f),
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
            gambar.close?.();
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
              viewport = lembar.getViewport({ scale: 2 }),
              c = kanvas(viewport.width, viewport.height);
            await lembar.render({ canvasContext: c.getContext("2d"), viewport })
              .promise;
            simpan(await blob(c, nilai), "Halaman-" + n + "." + nilai);
          }
        }
        if (i === 3)
          simpan(
            new Blob([await pdf.save()], { type: "application/pdf" }),
            "Bento.pdf",
          );
      }
    } catch (e) {
      keluar.textContent = keterangan(e.message);
    } finally {
      tombol.disabled = false;
    }
  };
}
