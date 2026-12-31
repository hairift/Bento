// Kunci warna lama dipertahankan agar pilihan pengguna tetap berlaku.
export const palet = [
  [
    "Cabai",
    "",
    "#b7361d",
    "#ff9477",
    "#ffede5",
    "#482b27",
    "#ffe5d2",
    "#492e29",
  ],
  [
    "Mint",
    "#258375",
    "#11695c",
    "#7ddbc7",
    "#e0f6ef",
    "#173e36",
    "#ccefe6",
    "#1d4842",
  ],
  [
    "Zaitun",
    "#81893b",
    "#586321",
    "#c9d986",
    "#f0f3d9",
    "#363d20",
    "#e7edc4",
    "#414921",
  ],
  [
    "Mawar",
    "#cb4872",
    "#ac305e",
    "#ff9bbb",
    "#ffe7ef",
    "#482234",
    "#ffdae6",
    "#552b3a",
  ],
  [
    "Laut",
    "#237abe",
    "#145f9e",
    "#87c9ff",
    "#e4f2ff",
    "#183650",
    "#cfe9ff",
    "#1b405e",
  ],
  [
    "Lavendel",
    "#9464c6",
    "#7243a2",
    "#d4adff",
    "#f2eaff",
    "#392950",
    "#e8dcfc",
    "#44325d",
  ],
  [
    "Madu",
    "#b57625",
    "#895309",
    "#f9c76e",
    "#fff1d6",
    "#453319",
    "#ffe5ae",
    "#543e1f",
  ],
  [
    "Batu",
    "#687586",
    "#4c5e75",
    "#becde4",
    "#e9eef6",
    "#303b4a",
    "#dce5f1",
    "#384556",
  ],
];

export function warnai(elemen, warna, malam) {
  const [, , tombol, terang, muda, redup, langit, senja] =
    palet.find((p) => p[1] === warna) || palet[0];
  for (const [nama, nilai] of Object.entries({
    tombol,
    aksen: malam ? terang : tombol,
    muda: malam ? redup : muda,
    langit: malam ? senja : langit,
  }))
    elemen.style.setProperty("--" + nama, nilai);
}
