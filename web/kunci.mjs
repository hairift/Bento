import { idAcak } from "./kompatibilitas.mjs";
import { buka, pesan } from "./app.mjs";
const $ = (s) => document.querySelector(s);
const profil = () => JSON.parse(localStorage.kunci || "null");
let gagal = 0,
  jeda = 0;
async function sidik(pin, garam) {
  const bita = new TextEncoder();
  const kunci = await crypto.subtle.importKey(
    "raw",
    bita.encode(pin),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const hasil = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: bita.encode(garam),
      iterations: 600000,
    },
    kunci,
    256,
  );
  return btoa(String.fromCharCode(...new Uint8Array(hasil)));
}
function minta(lanjut) {
  const kunci = profil();
  buka(
    "Buka kunci",
    '<form id="cekPin"><input type="password" inputmode="numeric" placeholder="PIN" maxlength="12" required><button class="utama">Buka</button></form><p id="salah"></p>' +
      (kunci.biometrik && window.Android
        ? '<button id="biometrik">Gunakan biometrik</button>'
        : ""),
  );
  const berhasil = () => {
    if (!$("#cekPin") || !$("dialog").open) return;
    gagal = jeda = 0;
    $("dialog").addEventListener("close", lanjut, { once: true });
    $("dialog").close();
  };
  if ($("#biometrik")) {
    window.hasilBiometrik = (ok) => {
      if (ok) berhasil();
      else if ($("#salah"))
        $("#salah").textContent = "Biometrik tidak tersedia atau dibatalkan.";
    };
    $("#biometrik").onclick = () => Android.biometrik();
  }
  $("#cekPin").onsubmit = async (e) => {
    e.preventDefault();
    if (Date.now() < jeda) {
      $("#salah").textContent = "Coba lagi dalam 30 detik.";
      return;
    }
    const pin = $("#cekPin input");
    if ((await sidik(pin.value, kunci.garam)) === kunci.sidik)
      return berhasil();
    if (!$("#salah")) return;
    if (++gagal >= 5) {
      jeda = Date.now() + 30000;
      gagal = 0;
    }
    pin.value = "";
    $("#salah").textContent = "PIN salah.";
  };
}
export function tahan(n, lanjut) {
  if (!profil()?.bagian.includes(String(n))) return false;
  minta(lanjut);
  return true;
}
export function atur() {
  if (profil()) return minta(ubah);
  ubah();
}
function ubah() {
  buka(
    "Kunci tampilan",
    '<p>Menyembunyikan halaman yang dipilih di perangkat ini. Berkas dan basis data tetap bisa diakses di luar tampilan ini.</p><label>Bagian <select id="bagian"><option value="24">Galeri dan riwayat</option><option value="2">Galeri</option><option value="4">Riwayat</option></select></label><label>PIN baru<input id="pin" type="password" inputmode="numeric" placeholder="6–12 angka"></label><label>Ulangi PIN<input id="ulang" type="password" inputmode="numeric"></label>' +
      (window.Android
        ? '<label><input type="checkbox" id="bio"> Izinkan biometrik</label>'
        : "") +
      '<p id="salah"></p><button class="utama" id="pasang">Simpan PIN</button>' +
      (profil() ? '<button id="lepas">Matikan kunci</button>' : ""),
  );
  if ($("#lepas"))
    $("#lepas").onclick = () => {
      delete localStorage.kunci;
      $("dialog").close();
      pesan("Kunci dimatikan");
    };
  $("#pasang").onclick = async () => {
    let pin = $("#pin").value;
    if (!/^\d{6,12}$/.test(pin) || pin !== $("#ulang").value) {
      $("#salah").textContent = "Gunakan 6–12 angka dan ulangi PIN yang sama.";
      return;
    }
    let garam = idAcak(),
      bagian = $("#bagian").value,
      biometrik = !!$("#bio")?.checked;
    let hasil = await sidik(pin, garam);
    if (!$("#pasang")) return;
    localStorage.kunci = JSON.stringify({
      bagian,
      garam,
      sidik: hasil,
      biometrik,
    });
    $("dialog").close();
    pesan("Kunci tampilan aktif");
  };
}
