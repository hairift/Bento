import { bacaThreads, fotoWeibo } from "./sematan.mjs";
import { halamanDouyin, videoDouyin } from "./douyin.mjs";
import { albumBandcamp } from "./bandcamp.mjs";
import { alamatRedNote, bacaRedNote } from "./rednote.mjs";
import { albumTikTok } from "./tiktok.mjs";
import { keterangan } from "./galat.mjs";
import versiAplikasi from "./vendor/versi.mjs";
import { idAcak } from "./kompatibilitas.mjs";
import { diagnostik } from "./diagnostik.mjs";
import { sematan, bacaSematan, albumPixiv, halamanPixiv } from "./posting.mjs";
import { palet, warnai } from "./palet.mjs";
import { pasangBahasa, artikan } from "./bahasa.mjs";
const terjemahkan = pasangBahasa();
import {
  penyedia,
  penyimpanan,
  katalog,
  informasi,
  sumberPublik,
  rilis,
} from "./penyedia.mjs";
import { tautan, namaBerkas, ukuran, ringkas } from "./inti.mjs";
import { atur, tahan } from "./kunci.mjs";
import { alat, bukaAlat } from "./alat.mjs";
const $ = (s) => document.querySelector(s),
  ponsel = window.Android,
  dialog = $("dialog"),
  kolom = $("textarea");
$("#versiAplikasi").textContent = "Versi " + versiAplikasi;
const aman = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const ikon = (n) => '<i data-i="' + n + '"></i>';
function gambar() {
  terjemahkan();
  document
    .querySelectorAll("[data-i]:not([style])")
    .forEach((i) =>
      i.style.setProperty("--ikon", "url(vendor/" + i.dataset.i + ".svg)"),
    );
}
function tombol(n, t, a) {
  return (
    '<button aria-label="' +
    t +
    '" title="' +
    t +
    '" ' +
    a +
    ">" +
    ikon(n) +
    "</button>"
  );
}
const mengambang = document.createElement("button");
mengambang.id = "mengambang";
mengambang.dataset.ke = "1";
mengambang.hidden = true;
document.body.append(mengambang);
let waktu;
export function pesan(teks) {
  let el = $("output");
  el.hidden = false;
  el.textContent = artikan(teks);
  clearTimeout(waktu);
  waktu = setTimeout(() => (el.hidden = true), 4800);
}
export function buka(judul, html, terjemahJudul = true) {
  dialog.innerHTML =
    '<div class="judul"><h2>' +
    aman(terjemahJudul ? artikan(judul) : judul) +
    "</h2>" +
    tombol("x", "Tutup", 'id="tutup"') +
    "</div>" +
    html;
  $("#tutup").onclick = () => dialog.close();
  dialog.showModal();
  gambar();
}
dialog.onclose = () => dialog.replaceChildren();
const tunggu = new Map();
window.jawab = (id, data, galat) => {
  let [ok, gagal] = tunggu.get(id);
  tunggu.delete(id);
  galat ? gagal(Error(galat)) : ok(data);
};
export async function api(jalur, data = {}) {
  if (ponsel)
    return new Promise((ok, gagal) => {
      let id = idAcak();
      tunggu.set(id, [ok, gagal]);
      ponsel.kirim(id, jalur, JSON.stringify(data));
    });
  let r = await fetch("/" + jalur, {
    method: "POST",
    headers: { "X-Bento": "1" },
    body: JSON.stringify(data),
  });
  if (!r.ok) throw Error(await r.text());
  return r.json();
}
let halaman = 0,
  daftar = [],
  filter = "Semua",
  cari = "",
  versi = "",
  pilihan = bacaPilihan();
function bacaPilihan() {
  try {
    const data = JSON.parse(localStorage.pilihan || "{}");
    if (data && typeof data === "object" && !Array.isArray(data)) return data;
  } catch {}
  return {};
}
const ringan = ponsel?.ringan() || false;
if (ringan)
  document.querySelector("article p").textContent =
    "Gunakan tautan langsung ke berkas media.";
const menu = ["Beranda", "Unduhan", "Galeri", "Alat", "Riwayat"],
  ikonMenu = [
    "house",
    "arrow-down-to-line",
    "images",
    "wand-sparkles",
    "history",
  ];
$("nav").innerHTML = menu
  .map(
    (x, i) =>
      '<button data-ke="' + i + '">' + ikon(ikonMenu[i]) + x + "</button>",
  )
  .join("");
$("#setel").innerHTML = ikon("settings");
$("#setel").onclick = () => pindah(5);
function tema() {
  document.body.classList.toggle("malam", !!pilihan.malam);
  document.body.classList.toggle("kaca", !!pilihan.kaca);
  $("#tema").innerHTML = ikon(pilihan.malam ? "sun" : "moon");
  warnai(document.body, pilihan.warna, pilihan.malam);
  localStorage.pilihan = JSON.stringify(pilihan);
  gambar();
}
tema();
$("#tema").onclick = async (e) => {
  pilihan.malam = !pilihan.malam;
  if (
    !document.startViewTransition ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return tema();
  let { x, y, width } = e.currentTarget.getBoundingClientRect();
  x += width / 2;
  y += width / 2;
  const transisi = document.startViewTransition(tema);
  await transisi.ready;
  const r = Math.hypot(innerWidth, innerHeight) * 1.45;
  let bintik = Array.from({ length: 85 }, () => [
    Math.random() * 6.28,
    0.8 + Math.random() * 0.44,
    Math.random() * 0.04,
  ]);
  let titik = Array.from({ length: 160 }, (_, i) => [
    (i * Math.PI) / 80,
    0.85 + 0.07 * Math.sin(i * 0.4) + Math.random() * 0.13,
    0.14,
  ]);
  let bingkai = Array.from({ length: 32 }, (_, i) => {
    let d = (i / 31) * r;
    return {
      maskImage: [...titik, ...bintik, [0, 0, 0.8]]
        .map(
          ([a, l, s]) =>
            "radial-gradient(circle " +
            (s * d).toFixed(1) +
            "px at " +
            (x + Math.cos(a) * l * d).toFixed(1) +
            "px " +
            (y + Math.sin(a) * l * d).toFixed(1) +
            "px, black 96%,transparent 100%)",
        )
        .join(","),
    };
  });
  document.documentElement.animate(bingkai, {
    duration: 1100,
    easing: "ease-in-out",
    pseudoElement: "::view-transition-new(root)",
  });
};
function kartu(n) {
  if (ringan && [0, 1, 4].includes(n)) return "";
  return (
    '<button class="kotak" data-alat="' +
    n +
    '">' +
    ikon(alat[n][1]) +
    alat[n][0] +
    "</button>"
  );
}
$("#cepat").innerHTML = (ringan ? [2, 3, 5, 6] : [0, 1, 2, 3])
  .map(kartu)
  .join("");
$("#tempel").onclick = async () => {
  try {
    kolom.value = ponsel
      ? ponsel.tempel()
      : await navigator.clipboard.readText();
    if (asli) ponsel.teksTautan(kolom.value);
    else kolom.focus();
  } catch {
    pesan("Izinkan akses papan klip atau tempel secara manual.");
  }
};
kolom.oninput = () => {
  const baris = Math.min(4, kolom.value.split("\n").length);
  if (kolom.rows !== baris) kolom.rows = baris;
};
kolom.onkeydown = (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    $("#masuk").requestSubmit();
  }
};
function pilihanSumber(el, url) {
  const situs = penyedia(url);
  const daftar = {
    Spotify: ["spotidown.app", "spotimate.app"],
    Apple: ["aplmate.com"],
    TeraBox: ["sechno.com"],
  }[situs];
  if (!daftar || !ponsel?.bukaPenyedia || ringan) return;
  const pilihan = document.createElement("button");
  pilihan.type = "button";
  pilihan.className = "pilih-sumber";
  pilihan.textContent = "Pilih sumber unduhan";
  pilihan.onclick = () => {
    buka("Pilih sumber unduhan", '<div class="sumber-luar"><p>Gunakan hanya untuk media milikmu atau yang boleh kamu unduh.</p>' +
      '<p>Bento akan menyalin tautan dan membuka situs pihak ketiga. Tempel di sana jika kamu setuju membagikannya. Jangan kirim tautan privat, kata sandi, atau kode akses.</p>' +
      daftar.map(host => '<button type="button" class="utama">' + host + '</button>').join("") +
      '<small>Jika situs menyediakan berkas publik, pilih unduh di sana dan konfirmasi penyimpanan di Bento. Beberapa situs meminta verifikasi.</small></div>');
    document.querySelectorAll(".sumber-luar button").forEach((tombol,i) => {
      tombol.onclick = () => {
        const u = new URL(url);
        if (u.username || u.password || u.protocol !== "https:") return pesan("Gunakan tautan HTTPS publik.");
        if (situs === "TeraBox" && !/^\/s\/[a-zA-Z0-9_-]+\/?$/.test(u.pathname)) return pesan("Gunakan tautan berbagi publik /s/.");
        const id = u.searchParams.get("i");
        u.hash = u.search = "";
        if (situs === "Apple" && /^\d+$/.test(id)) u.searchParams.set("i",id);
        ponsel.bukaPenyedia(daftar[i],u.href);
        dialog.close();
      };
    });
  };
  el.querySelector(".isi").append(pilihan);
}

window.terimaBerkas = (url) => {
  const alamat = new URL(url);
  if (alamat.protocol !== "https:" || alamat.username || alamat.password) return;
  buka("Simpan media", '<div class="sumber-luar"><p>Sumber berkas<br><b>' + aman(alamat.hostname) +
    '</b></p><label>Nama berkas<input id="namaLuar" maxlength="90" value="Media Bento"></label>' +
    '<small>Hanya unduh media yang diizinkan. Tautan publik dapat kedaluwarsa.</small>' +
    '<button class="utama" id="unduhLuar">Simpan di Bento</button></div>');
  $("#unduhLuar").onclick = async e => {
    const tombol = e.currentTarget;
    tombol.disabled = true;
    const judul = $("#namaLuar").value.trim() || "Media Bento";
    try {
      await api("tambah", {url, sumber:url, judul, kualitas:"auto",
        nama:namaBerkas("{title}",judul,url,"auto",1), batas:pilihan.batas || 3});
      dialog.close();
      pindah(1);
      segar();
    } catch (galat) {
      pesan(keterangan(galat.message));
      tombol.disabled = false;
    }
  };
};

function simpanKatalog(data, url) {
  const sumber = new URL(url);
  const lagu = sumber.searchParams.get("i");
  sumber.hash = "";
  sumber.search = "";
  if (penyedia(url) === "Apple" && /^\d+$/.test(lagu)) sumber.searchParams.set("i", lagu);
  const isi = [data.judul, sumber.href, "", ...(data.lagu || []).map((nama, i) => (i + 1) + ". " + nama)].join("\n");
  const berkas = new Blob([isi], {type: "text/plain;charset=utf-8"});
  const nama = "Bento-" + penyedia(url) + ".txt";
  if (ponsel) {
    const pembaca = new FileReader();
    pembaca.onload = () => Android.simpan(nama, pembaca.result.split(",")[1]);
    pembaca.onerror = () => pesan("Info lagu gagal disimpan.");
    pembaca.readAsDataURL(berkas);
  } else {
    const a = document.createElement("a");
    a.download = nama;
    a.href = URL.createObjectURL(berkas);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
}

window.bagikan = (s) => {
  if (dialog.open) dialog.close();
  pindah(0);
  kolom.value = s;
  if (asli) ponsel.teksTautan(s);
  if (tautan(s).length === 1) $("#masuk").requestSubmit();
  else if (!asli) kolom.focus();
};
$("#masuk").onsubmit = async (e) => {
  e.preventDefault();
  let semua = tautan(kolom.value);
  if (!semua.length)
    return pesan("Gunakan tautan yang dimulai dengan http atau https.");
  $("#hasil").replaceChildren();
  const awan = penyimpanan(kolom.value);
  if (awan) {
    let el = document.createElement("div");
    el.className = "baris";
    el.innerHTML =
      '<div class="isi">' +
      aman(awan.alamat) +
      "<small>Kode akses " +
      aman(awan.kode || "tidak ditemukan") +
      "</small></div><button>Salin</button>";
    el.querySelector("button").onclick = () =>
      salinTeks([awan.alamat, awan.kode].filter(Boolean).join(" "));
    $("#hasil").append(el);
  }
  for (let url of semua) {
    if (url === awan?.alamat) continue;
    let el = document.createElement("div");
    el.className = "baris";
    $("#hasil").append(el);
    async function periksa(foto = false) {
      el.classList.remove("kendala");
      el.textContent = "Memeriksa " + new URL(url).hostname + "…";
      try {
        let data;
        if (ponsel && katalog(url)) {
          data = informasi(url, await api("baca", { url: katalog(url) }));
        } else if (ponsel && !ringan && penyedia(url) === "Pixiv") {
          const alamat = halamanPixiv(url);
          const [info, daftar] = await Promise.all(
            [alamat, alamat + "/pages"].map((url) => api("baca", { url })),
          );
          data = albumPixiv(url, info, daftar);
        } else if (ponsel && !ringan && penyedia(url) === "TikTok" && !url.includes("/video/")) {
          try { data = albumTikTok(await api("baca", { url })); } catch {}
          if (!data) data = ringkas(await api("analisis", { url, foto }));
        } else if (ponsel && !ringan && penyedia(url) === "Bandcamp") {
          try {
            data = albumBandcamp(url, (await api("baca", {url})).html);
          } catch {
            data = ringkas(await api("analisis", {url, foto}));
          }
        } else if (ponsel && !ringan && halamanDouyin(url)) {
          try {
            data = videoDouyin(url, (await api("baca", {url: halamanDouyin(url)})).html);
          } catch {}
          if (!data) data = ringkas(await api("analisis", {url, foto}));
        } else if (ponsel && !ringan && alamatRedNote(url)) {
          try { data = bacaRedNote(url, await api("baca", {url})); } catch {}
          if (!data) data = ringkas(await api("analisis", {url, foto}));
        } else if (ponsel && !ringan && sematan(url)) {
          try {
            data = bacaSematan(
              url,
              (await api("baca", { url: sematan(url) })).html,
            );
          } catch {
            data = ringkas(await api("analisis", { url, foto }));
          }
        } else if (ponsel && ["Threads", "TeraBox"].includes(penyedia(url))) {
          const halaman = await api("baca", { url });
          data = penyedia(url) === "Threads" && await bacaThreads(halaman.url,
            async url => (await api("baca", {url})).html);
          if (!data) data = sumberPublik(halaman.html, url);
        } else if (ponsel && !ringan && penyedia(url) === "Weibo" &&
            /^\/(?:detail|status|\d+)\/[A-Za-z0-9]+\/?$/.test(new URL(url).pathname)) {
          try { data = await api("analisis", {url, galeriWeibo:true}); } catch {}
          const id = new URL(url).pathname.split("/")[2];
          if (!data && /^\d+$/.test(id)) try {
            const hasil = await api("baca", {url:"https://weibo.com/ajax/statuses/show?id=" + id + "&isGetLongText=true"});
            data = fotoWeibo(url, JSON.parse(hasil.html));
          } catch {}
          if (!data) {
            try {
              data = sumberPublik((await api("baca", {url})).html, url);
            } catch {
              data = ringkas(await api("analisis", {url, foto}));
            }
          }
        } else {
          try {
            data = await api("analisis", { url, foto });
            if (ponsel) data = ringkas(data);
          } catch (galat) {
            if (
              !ponsel ||
              foto ||
              !["Reddit", "Pixiv", "Douyin", "RedNote", "Weibo"].includes(
                penyedia(url),
              )
            )
              throw galat;
            try {
              data = sumberPublik((await api("baca", { url })).html, url);
            } catch {
              throw galat;
            }
          }
        }
        if (data.katalog) {
          el.innerHTML =
            '<div class="isi"><b>' +
            aman(data.judul) +
            "</b><small>Informasi katalog · audio tidak disertakan</small>" +
            (data.lagu || [])
              .map((l) => "<small>" + aman(l) + "</small>")
              .join("") +
            '</div><a target="_blank" rel="noopener" href="' +
            aman(url) +
            '">Buka sumber</a>';
          const ekspor = document.createElement("button");
          ekspor.textContent = "Simpan info lagu";
          ekspor.onclick = () => simpanKatalog(data, url);
          el.querySelector(".isi").append(ekspor);
          pilihanSumber(el,url);
          return;
        }
        el.innerHTML =
          (data.gambar?.startsWith("https://")
            ? '<img referrerpolicy="no-referrer" src="' +
              aman(data.gambar) +
              '" alt="">'
            : "") +
          '<div class="isi"><input aria-label="Judul" value="' +
          aman(data.judul) +
          '"><small>' +
          aman(new URL(url).hostname) +
          " · " +
          (data.pratinjau ? "Gambar pratinjau" : data.total > data.jumlah
            ? data.jumlah + " dari " + data.total + " lagu tersedia"
            : data.jumlah + " media") +
          '</small></div><select aria-label="Kualitas"><option value="auto">Terbaik</option>' +
          Object.entries(data.opsi)
            .reverse()
            .map(
              ([k, v]) =>
                '<option value="' +
                Number(k) +
                '">' +
                Number(k) +
                "p " +
                ukuran(v) +
                "</option>",
            )
            .join("") +
          '<option value="mp3">MP3</option></select><button class="utama">Unduh</button>' +
          tombol("x", "Buang", "");
        if (ringan || data.langsung) el.querySelector("select").remove();
        el.lastChild.onclick = () => el.remove();
        if (
          !ponsel &&
          !data.foto &&
          [
            "Twitter",
            "Instagram",
            "TikTok",
            "Pinterest",
            "Weibo",
            "Reddit",
          ].includes(penyedia(url))
        ) {
          let gambar = document.createElement("button");
          gambar.textContent = "Cari foto";
          gambar.onclick = () => periksa(true);
          el.append(gambar);
        }
        el.querySelector(".utama").onclick = async (ev) => {
          let tombol = ev.currentTarget;
          tombol.disabled = true;
          let kualitas = el.querySelector("select")?.value || "auto",
            judul = el.querySelector("input").value,
            pola = pilihan.pola || "{title}",
            kunci = "urut-" + new URL(url).hostname,
            nomor = Number(localStorage[kunci] || 0) + 1;
          try {
            await api("tambah", {
              url: data.sumber && ponsel ? data.sumber : url,
              sumber: data.sumber,
              halaman: data.halaman,
              audioBandcamp: data.audioBandcamp,
              foto: data.foto,
              judul,
              kualitas,
              pola,
              nama: namaBerkas(pola, judul, url, kualitas, nomor),
              batas: pilihan.batas || 3,
            });
            localStorage[kunci] = nomor;
            if (ponsel) segar();
            el.remove();
            if (!$("#hasil").children.length) {
              kolom.value = "";
              if (asli) ponsel.teksTautan("");
              pindah(1);
            } else pesan("Masuk antrean unduhan");
          } catch (e) {
            pesan(e.message);
            tombol.disabled = false;
          }
        };
      } catch (e) {
        el.classList.add("kendala");
        el.innerHTML =
          '<div class="isi"><strong>' + aman(penyedia(url) || new URL(url).hostname) +
          '</strong><small>' + aman(keterangan(e.message)) +
          '</small></div><div><button>Hapus</button><button>Coba lagi</button></div>';
        el.querySelector("button").onclick = () => el.remove();
        el.querySelector("button:last-child").onclick = () => periksa(foto);
        pilihanSumber(el,url);
      }
      gambar();
    }
    await periksa();
  }
};
function tipe(n) {
  return /\.(mp3|ogg|m4a|wav|flac)$/i.test(n)
    ? "Musik"
    : /\.(webp|jpg|jpeg|png|gif)$/i.test(n)
      ? "Foto"
      : /\.pdf$/i.test(n)
        ? "PDF"
        : "Video";
}
function belumDibaca(x) {
  return x.status === "Selesai" && localStorage.getItem("baca:" + x.id) !== "1";
}
function daftarHtml() {
  let hasil = daftar.filter(
    (x) =>
      (!localStorage.kunci ||
        halaman === 2 ||
        halaman === 4 ||
        x.status !== "Selesai") &&
      (halaman !== 2 || x.berkas?.length) &&
      x.judul.toLowerCase().includes(cari.toLowerCase()) &&
      (filter === "Semua" ||
        (filter === "Belum dibaca" ? belumDibaca(x) : filter === "Favorit"
          ? x.favorit
          : x.status === filter ||
            x.berkas?.some((b) => tipe(b.nama) === filter))),
  );
  if (!halaman) hasil = hasil.slice(0, 4);
  if (!hasil.length)
    return (
      '<div class="kosong">' +
      ikon(halaman === 2 ? "images" : "arrow-down-to-line") +
      "<h3>" +
      (filter !== "Semua" || cari
        ? "Tidak ada yang cocok"
        : "Belum ada " + (halaman === 2 ? "media" : "unduhan")) +
      "</h3><p>" +
      (filter !== "Semua" || cari
        ? "Coba ubah filter atau kata kunci."
        : "Unduhan dari Beranda akan muncul di sini.") +
      "</p></div>"
    );
  return hasil
    .map((x) => {
      let selesai = x.status === "Selesai",
        aktif = ["Mengunduh", "Menunggu"].includes(x.status);
      let aksi = (n, t, k) => tombol(n, t, 'data-aksi="' + k + '"');
      return (
        '<div class="baris" data-id="' +
        x.id +
        '">' +
        (halaman === 4 && !aktif
          ? '<input type="checkbox" aria-label="Pilih entri" class="centang" value="' +
            x.id +
            '">'
          : "") +
        ikon(
          selesai ? "check" : aktif ? "arrow-down-to-line" : "circle-alert",
        ) +
        '<div class="isi"><b>' +
        aman(x.judul) +
        "</b><small>" +
        aman(new URL(x.url).hostname) +
        " · " +
        aman(artikan(x.status)) +
        (halaman === 4 && belumDibaca(x) ? " · Belum dibaca" : "") +
        " " +
        ukuran(x.berkas?.reduce((a, b) => a + b.ukuran, 0)) +
        " · " +
        new Date(x.waktu).toLocaleDateString(document.documentElement.lang) +
        "</small>" +
        (aktif
          ? '<progress max="100" value="' + (x.persen || 0) + '"></progress>'
          : "") +
        "<small>" +
        aman(
          aktif && x.gerak && Date.now() - x.gerak > 30000
            ? "Tidak ada kemajuan selama 30 detik"
            : x.status === "Gagal" ? keterangan(x.pesan) : x.pesan,
        ) +
        "</small></div>" +
        (selesai
          ? aksi("folder-open", "Buka", "buka") +
            tombol(
              "heart",
              "Favorit",
              'data-aksi="favorit" class="' + (x.favorit ? "pilih" : "") + '"',
            )
          : aktif
            ? aksi("pause", "Jeda", "jeda") + aksi("x", "Batalkan", "batal")
            : aksi("refresh-cw", "Lanjutkan", "lanjut")) +
        (!aktif ? aksi("trash-2", "Hapus riwayat", "hapus") : "") +
        "</div>"
      );
    })
    .join("");
}
async function segar() {
  try {
    daftar = await api("daftar");
    const berjalan = daftar.filter((x) =>
      ["Menunggu", "Mengunduh"].includes(x.status),
    );
    const tombol = $("#mengambang");
    tombol.hidden = !berjalan.length || halaman === 1;
    tombol.style.setProperty(
      "--kemajuan",
      Math.floor(
        berjalan.reduce((n, x) => n + Math.max(0, x.persen || 0), 0) /
          Math.max(1, berjalan.length),
      ) + "%",
    );
    tombol.textContent =
      berjalan.length +
      " unduhan · " +
      Math.floor(
        berjalan.reduce((jumlah, x) => jumlah + Math.max(0, x.persen || 0), 0) /
          Math.max(1, berjalan.length),
      ) +
      "%";
    const terbaru = daftar.filter(
      (x) =>
        belumDibaca(x),
    );
    $('nav [data-ke="4"]').classList.toggle(
      "baru",
      terbaru.length > 0 && halaman !== 4,
    );
    if (!$("#daftar")) return;
    let html = daftarHtml();
    if (html !== versi) {
      const centang = new Set(
        [...document.querySelectorAll(".centang:checked")].map((x) => x.value),
      );
      $("#daftar").innerHTML = html;
      document
        .querySelectorAll(".centang")
        .forEach((x) => (x.checked = centang.has(x.value)));
      versi = html;
      gambar();
    }
    if ($("#stat"))
      $("#stat").textContent =
        daftar.filter((x) => x.status === "Selesai").length +
        " selesai · " +
        daftar.filter((x) => x.status === "Gagal").length +
        " gagal";
  } catch (e) {
    pesan(e.message);
  }
}
function pindah(n, terbuka = false) {
  if (!terbuka && tahan(n, () => pindah(n, true))) return;
  halaman = n;
  if (n === 0) setTimeout(tempelOtomatis, 250);

  $("#mengambang").hidden = true;
  filter = "Semua";
  cari = "";
  versi = "";
  $("#beranda").hidden = n !== 0;
  $("#lokasi").textContent = menu[n] || "Pengaturan";
  document
    .querySelectorAll("nav button")
    .forEach((b, i) => b.classList.toggle("aktif", i === n));
  let judul = [
    "Unduhan terbaru",
    "Semua unduhan",
    "Koleksi saya",
    "Alat media",
    "Riwayat unduhan",
    "Pengaturan",
  ][n];
  $("#halaman").innerHTML =
    '<div class="judul"><h2>' +
    judul +
    "</h2>" +
    (!n
      ? '<button data-ke="1">Lihat semua ' + ikon("chevron-right") + "</button>"
      : "") +
    "</div>";
  let badan = $("#halaman");
  if (n === 3)
    badan.innerHTML +=
      '<div class="grid">' + alat.map((_, i) => kartu(i)).join("") + "</div>";
  else if (n === 5) {
    badan.innerHTML +=
      '<label>Bahasa<select id="bahasa" dir="auto"></select></label><label>Pola nama berkas<input id="pola" value="' +
      aman(pilihan.pola || "{title}") +
      '"><small>{title} · {platform} · {date} · {time} · {quality} · {num}</small></label><label>Unduhan bersamaan<input id="batas" type="number" min="1" max="20" value="' +
      (pilihan.batas || 3) +
      '"></label><label>Palet warna<select id="warna">' +
      palet
        .map(
          ([nama, kode]) =>
            '<option value="' + kode + '">' + nama + "</option>",
        )
        .join("") +
      '</select></label><button class="utama" id="simpan">Simpan pengaturan</button><div class="judul"><h2>Tentang Bento</h2></div><p>Versi ' + versiAplikasi + ' · Riwayat disimpan di perangkat ini.</p><a href="https://github.com/hairift/Bento/releases" target="_blank" rel="noopener">Periksa rilis ' +
      ikon("arrow-up-right") +
      "</a>";
    badan.insertAdjacentHTML(
      "beforeend",
      `<button id="kunci">Kunci tampilan</button>`,
    );
    badan.insertAdjacentHTML(
      "beforeend",
      `<label><input type="checkbox" id="kaca"> Navigasi kaca</label>`,
    );
    $("#kaca").checked = !!pilihan.kaca;
    $("#kaca").onchange = () => {
      pilihan.kaca = $("#kaca").checked;
      tema();
    };
    $("#kunci").onclick = atur;
    badan.insertAdjacentHTML(
      "beforeend",
      '<label><input type="checkbox" id="otomatis"> Tempel tautan otomatis saat membuka Beranda</label><button id="diagnostik">Diagnostik 18 layanan</button><button id="perbarui">Cek pembaruan</button>',
    );
    $("#otomatis").checked = !!pilihan.otomatis;
    $("#otomatis").onchange = () => {
      pilihan.otomatis = $("#otomatis").checked;
      tema();
    };
    $("#diagnostik").onclick = () => {
      buka(
        "Diagnostik",
        '<p>Periksa status HTTP 18 situs tanpa akun. Koneksi berhasil belum menjamin media bisa diunduh.</p><button id="uji" class="utama">Mulai pemeriksaan</button><pre id="laporan"></pre><button id="salinLaporan">Salin laporan</button>',
      );
      const laporan = $("#laporan");
      $("#salinLaporan").onclick = () => salinTeks(laporan.textContent);
      $("#uji").onclick = async (e) => {
        e.target.disabled = true;
        const tombol = e.currentTarget;
        laporan.textContent = "Memeriksa situs...";
        const terbuka = () => laporan.isConnected && dialog.open;
        try {
          await diagnostik(
            api,
            (teks) => (laporan.textContent = teks),
            terbuka,
          );
        } finally {
          tombol.disabled = false;
          tombol.textContent = "Ulangi pemeriksaan";
        }
      };
    };
    $("#perbarui").onclick = async (e) => {
      const tombol = e.currentTarget;
      tombol.disabled = true;
      tombol.textContent = "Memeriksa GitHub…";
      try {
        const data = await rilis();
        if (dialog.open || !tombol.isConnected) return;
        if (!data) return pesan("Belum ada rilis publik Bento.");
        const apk = data.apk.filter(
          (x) => !ponsel || x.varian === (ringan ? "ringan" : "lengkap"),
        );
        const versi = data.versi.split(".").map(Number);
        const lokal = versiAplikasi.split(".").map(Number);
        const beda = versi.findIndex((angka, i) => angka !== lokal[i]);
        const lama = beda >= 0 && versi[beda] < lokal[beda];
        const status = lama ? "Versi Anda lebih baru." :
          beda === -1 ? "Anda sudah memakai versi ini." : "Versi baru tersedia.";
        buka(
          (data.prarilis ? "Prarilis " : "Bento ") + data.versi,
          '<section id="rilis"><p>' + status + " Versi lokal " + versiAplikasi + ".</p>" +
          (data.prarilis ? "<p>Versi uji. Simpan salinan data sebelum memasang.</p>" : "") +
          (lama ? "" : apk.map((x) =>
            '<a class="utama" target="_blank" rel="noopener noreferrer" href="' +
            aman(x.alamat) + '">Unduh ' + (x.varian === "ringan" ? "Ringan" : "Lengkap") +
            (x.debug ? " (debug)" : "") + " · " + ukuran(x.ukuran) + "</a>" +
            (x.sha256 ? "<details><summary>SHA-256 " + x.varian +
              "</summary><code>" + x.sha256 + "</code></details>" : "")
          ).join("")) +
          '<a target="_blank" rel="noopener noreferrer" href="' + aman(data.url) +
          '">Buka catatan di GitHub</a><details><summary>Catatan versi</summary><pre>' +
          aman(data.catatan) + "</pre></details></section>",
          false,
        );
      } catch (e) {
        if (!dialog.open && tombol.isConnected) pesan(e.message);
      } finally {
        tombol.disabled = false;
        tombol.textContent = "Cek pembaruan";
      }
    };
    if (ponsel) {
      badan.insertAdjacentHTML(
        "beforeend",
        '<h3>Lokasi unduhan</h3><p id="tujuan"></p><button id="gantiFolder">Pilih folder atau kartu SD</button><button id="bawaan">Gunakan Unduhan/Bento</button>',
      );
      const tujuan = () => {
        if ($("#tujuan"))
          $("#tujuan").textContent =
            decodeURIComponent(ponsel.folder().split("/").pop()) ||
            "Unduhan/Bento";
      };
      tujuan();
      window.onfocus = tujuan;
      $("#gantiFolder").onclick = () => ponsel.pilihFolder(false);
      $("#bawaan").onclick = () => {
        ponsel.pilihFolder(true);
        tujuan();
      };
    }
    $("#warna").value = pilihan.warna || "";
    $("#simpan").onclick = () => {
      Object.assign(pilihan, {
        pola: $("#pola").value,
        batas: Math.max(1, Math.min(20, +$("#batas").value || 3)),
        warna: $("#warna").value,
      });
      tema();
      pesan("Pengaturan tersimpan");
    };
  } else {
    if (n)
      badan.innerHTML +=
        '<input type="search" placeholder="Cari judul…" aria-label="Cari"><div class="filter">' +
        (n === 1
          ? ["Semua", "Mengunduh", "Dijeda", "Gagal", "Selesai"]
          : ["Semua", "Video", "Musik", "Foto", "PDF", "Favorit", ...(n === 4 ? ["Belum dibaca"] : [])]
        )
          .map(
            (f) =>
              '<button data-filter="' +
              f +
              '" class="' +
              (f === filter ? "pilih" : "") +
              '">' +
              f +
              "</button>",
          )
          .join("") +
        "</div>" +
        (n === 4 ? '<p id="stat"></p>' : "");
    if (n === 4)
      badan.innerHTML +=
        '<div class="filter"><button id="pilih">Pilih semua</button><button id="baca">Tandai dibaca</button><button id="belum">Tandai belum dibaca</button><button id="hapus">Hapus pilihan</button><button id="bersih">Bersihkan yang hilang</button></div>';
    badan.innerHTML += '<div id="daftar"></div>';
    if (n === 4) {
      $("#pilih").onclick = () => {
        let pilih = !!document.querySelector(".centang:not(:checked)");
        document
          .querySelectorAll(".centang")
          .forEach((x) => (x.checked = pilih));
      };
      const lepas = async (ids) => {
        if (!ids.length) return pesan("Tidak ada entri untuk dihapus.");
        if (
          !confirm(
            "Hapus " +
              ids.length +
              " entri riwayat? Berkas asli tetap tersimpan.",
          )
        )
          return;
        for (let id of ids) await api("aksi", { id, perintah: "hapus" });
        segar();
      };
      function tandai(dibaca) {
        const pilihan = new Set([...document.querySelectorAll(".centang:checked")].map(x => x.value));
        const selesai = daftar.filter(x => pilihan.has(String(x.id)) && x.status === "Selesai");
        if (!selesai.length) return pesan("Pilih unduhan yang sudah selesai.");
        for (const x of selesai) {
          if (dibaca) localStorage.setItem("baca:" + x.id, "1");
          else localStorage.removeItem("baca:" + x.id);
        }
        segar();
      }
      $("#baca").onclick = () => tandai(true);
      $("#belum").onclick = () => tandai(false);
      $("#hapus").onclick = () =>
        lepas(
          [...document.querySelectorAll(".centang:checked")].map(
            (x) => x.value,
          ),
        );
      $("#bersih").onclick = async () => {
        try {
          const ids = ponsel
            ? await api("hilang")
            : daftar
                .filter((x) => x.status === "Selesai" && !x.berkas?.length)
                .map((x) => x.id);
          await lepas(ids);
        } catch (e) {
          pesan(e.message);
        }
      };
    }
    if (n)
      $("[type=search]").oninput = (e) => {
        cari = e.target.value;
        segar();
      };
    segar();
  }
  gambar();
  scrollTo(0, 0);
}
document.addEventListener("click", async (e) => {
  let b = e.target.closest("button");
  if (!b) return;
  let { ke, alat: indeks, filter: f, aksi } = b.dataset;
  if (ke) pindah(+ke);
  if (indeks) bukaAlat(+indeks);
  if (f) {
    filter = f;
    document
      .querySelectorAll("[data-filter]")
      .forEach((el) => el.classList.toggle("pilih", el === b));
    segar();
  }
  if (aksi) {
    let id = b.closest("[data-id]").dataset.id,
      item = daftar.find((x) => x.id === id);
    if (aksi === "buka") {
      buka(
        item.judul,
        '<div id="putar"></div>' +
          (item.berkas
            .map(
              (x, i) =>
                '<button data-file="' + i + '">' + aman(x.nama) + "</button>",
            )
            .join("") || "Berkas sudah dipindahkan."),
        false,
      );
      dialog.querySelectorAll("[data-file]").forEach(
        (el) =>
          (el.onclick = () => {
            let x = item.berkas[el.dataset.file],
              jenis = tipe(x.nama);
            if (ponsel) return ponsel.buka(id, x.nama);
            let tag = { Video: "video", Musik: "audio", Foto: "img" }[jenis];
            $("#putar").innerHTML =
              (tag
                ? "<" +
                  tag +
                  ' controls src="' +
                  aman(x.alamat) +
                  '"></' +
                  tag +
                  ">"
                : "") +
              '<a download href="' +
              aman(x.alamat) +
              '">Simpan salinan</a>';
            let media = $("video,audio");
            if (media)
              media.ondblclick = (e) =>
                (media.currentTime +=
                  e.offsetX > media.clientWidth / 2 ? 10 : -10);
          }),
      );
      if (item.berkas.some((x) => tipe(x.nama) === "Foto")) {
        let gabung = document.createElement("button");
        gabung.textContent = "Gabung foto menjadi PDF";
        gabung.onclick = async () => {
          gabung.disabled = true;
          try {
            await api("album", { id });
            dialog.close();
            await segar();
            pesan("PDF tersimpan bersama foto.");
          } catch (e) {
            gabung.textContent = e.message;
            gabung.disabled = false;
          }
        };
        dialog.append(gabung);
      }
      if (!ponsel) dialog.querySelector("button[data-file]")?.click();
      return;
    }
    if (
      aksi === "hapus" &&
      !confirm("Hapus dari riwayat? Berkas asli tetap tersimpan.")
    )
      return;
    try {
      await api("aksi", { id, perintah: aksi });
      segar();
    } catch (e) {
      pesan(e.message);
    }
  }
});
async function salinTeks(teks) {
  try {
    if (ponsel) ponsel.salin(teks);
    else await navigator.clipboard.writeText(teks);
    pesan("Tersalin");
  } catch {
    pesan("Papan klip tidak tersedia.");
  }
}
async function tempelOtomatis() {
  if (!pilihan.otomatis || halaman !== 0 || kolom.value || !document.hasFocus())
    return;
  try {
    let isi = ponsel ? ponsel.tempel() : await navigator.clipboard.readText();
    if (tautan(isi).length && !kolom.value) {
      kolom.value = isi;
      if (asli) ponsel.teksTautan(isi);
    }
  } catch {}
}
const asli = ponsel?.kolomAsli?.();
if (asli) {
  let jadwal, terakhir;
  window.isiDariAndroid = teks => {
    kolom.value = teks;
    kolom.oninput();
  };
  const tempat = () => {
    jadwal = null;
    const r = kolom.getBoundingClientRect(), d = devicePixelRatio;
    const terlihat = halaman === 0 && !dialog.open && r.width > 0 &&
      document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === kolom;
    const posisi = [r.x, r.y, terlihat ? r.width : 0, r.height,
      parseFloat(getComputedStyle(kolom).fontSize)].map(x => Math.round(x*d));
    posisi.push(document.body.classList.contains("malam"), kolom.placeholder);
    const kunci = JSON.stringify(posisi);
    if (kunci === terakhir) return;
    terakhir = kunci;
    ponsel.posisiTautan(...posisi);
  };
  const ukur = () => { jadwal ??= requestAnimationFrame(tempat); };
  new ResizeObserver(ukur).observe(kolom);
  new MutationObserver(ukur).observe(dialog, {attributes:true, attributeFilter:["open"]});
  new MutationObserver(ukur).observe(document.body, {attributes:true, attributeFilter:["class"]});
  document.fonts.ready.then(ukur);
  window.addEventListener("resize", ukur);
  document.addEventListener("scroll", ukur, true);
  ukur();
}
window.addEventListener("focus", tempelOtomatis);
pindah(0);

// Hentikan permintaan berkala ketika aplikasi tertutup atau antrean Android kosong.
let menyegarkan = false;
async function pantau() {
  if (menyegarkan || document.hidden) return;
  menyegarkan = true;
  try {
    await segar();
  } finally {
    menyegarkan = false;
  }
}
setInterval(() => {
  if (
    !ponsel ||
    daftar.some((x) => ["Menunggu", "Mengunduh"].includes(x.status))
  )
    pantau();
}, 1500);
document.addEventListener("visibilitychange", pantau);
window.addEventListener("focus", pantau);
if (ponsel && ponsel.bagikan())
  setTimeout(() => window.bagikan(ponsel.bagikan()), 100);

if (ponsel)
  ponsel.tampil(Number(new URLSearchParams(location.search).get("sesi")));
