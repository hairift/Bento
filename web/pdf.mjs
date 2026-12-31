// Pertahankan teks, tautan dan vektor. Hanya ganti gambar yang ukurannya turun.
export async function padatkan(berkas, tingkat) {
  const { PDFDocument, PDFRawStream, PDFName } = window.PDFLib;
  const asli = await berkas.arrayBuffer();
  const dokumen = await PDFDocument.load(asli, { updateMetadata: false });
  const [batas, mutu] = {
    Ringan: [2200, 0.86],
    Sedang: [1600, 0.7],
    Kuat: [1100, 0.5],
  }[tingkat];
  for (const [rujukan, objek] of dokumen.context.enumerateIndirectObjects()) {
    if (!(objek instanceof PDFRawStream)) continue;
    const nilai = (k) => objek.dict.get(PDFName.of(k))?.toString();
    if (
      nilai("Subtype") !== "/Image" ||
      nilai("Filter") !== "/DCTDecode" ||
      nilai("ColorSpace") !== "/DeviceRGB" ||
      ["SMask", "Mask", "DecodeParms", "Decode", "ImageMask"].some(nilai)
    )
      continue;
    let gambar;
    try {
      gambar = await createImageBitmap(
        new Blob([objek.contents], { type: "image/jpeg" }),
        { imageOrientation: "none" },
      );
      const rasio = Math.min(1, batas / Math.max(gambar.width, gambar.height));
      const kanvas = document.createElement("canvas");
      kanvas.width = Math.max(1, Math.round(gambar.width * rasio));
      kanvas.height = Math.max(1, Math.round(gambar.height * rasio));
      kanvas
        .getContext("2d")
        .drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
      let kecil = await new Promise((ok) =>
        kanvas.toBlob(ok, "image/jpeg", mutu),
      );
      if (!kecil || kecil.size >= objek.contents.length) continue;
      const pengganti = dokumen.context.stream(
        new Uint8Array(await kecil.arrayBuffer()),
        {
          Type: "XObject",
          Subtype: "Image",
          Filter: "DCTDecode",
          ColorSpace: "DeviceRGB",
          BitsPerComponent: 8,
          Width: kanvas.width,
          Height: kanvas.height,
        },
      );
      dokumen.context.assign(rujukan, pengganti);
    } catch {
      continue;
    } finally {
      gambar?.close();
    }
  }
  const hasil = await dokumen.save({ useObjectStreams: true });
  return new Blob([hasil.length < asli.byteLength ? hasil : asli], {
    type: "application/pdf",
  });
}
