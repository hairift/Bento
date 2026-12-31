// WebView lama menyediakan getRandomValues sebelum mendukung randomUUID.
export function idAcak(sumber = crypto) {
  if (sumber.randomUUID) return sumber.randomUUID();
  const data = sumber.getRandomValues(new Uint8Array(16));
  data[6] = (data[6] & 15) | 64;
  data[8] = (data[8] & 63) | 128;
  return Array.from(data, (nilai, i) =>
    ([4, 6, 8, 10].includes(i) ? "-" : "") + nilai.toString(16).padStart(2, "0")
  ).join("");
}

export function batasWaktu(ms, sinyal = AbortSignal) {
  if (sinyal.timeout) return sinyal.timeout(ms);
  const kendali = new AbortController();
  setTimeout(() => kendali.abort(), ms);
  return kendali.signal;
}
