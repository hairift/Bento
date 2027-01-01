import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { execFile } from "node:child_process";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { promisify } from "node:util";
import { PDFDocument } from "pdf-lib";

test("CLI -p mengunduh tiga foto serentak, melaporkan kemajuan dan membuat tiga halaman", async () => {
  const folder = await mkdtemp(join(tmpdir(), "bento-paralel-"));
  const gambar = await readFile(
    new URL("../web/vendor/192.png", import.meta.url),
  );
  let aktif = 0,
    puncak = 0;
  const server = createServer((req, res) => {
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Content-Length", gambar.length);
    if (req.method === "HEAD") return res.end();
    puncak = Math.max(puncak, ++aktif);
    setTimeout(() => {
      aktif--;
      res.end(gambar);
    }, 500);
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  try {
    const foto = [1, 2, 3].map(
      (i) =>
        "http://127.0.0.1:" + server.address().port + "/foto-" + i + ".png",
    );
    const hasil = await promisify(execFile)(
      process.execPath,
      ["src/cli.mjs", ...foto, "-p"],
      {
        env: { ...process.env, BENTO_DIR: folder },
        timeout: 45000,
        windowsHide: true,
      },
    );
    assert.equal(puncak, 3);
    assert.match(hasil.stdout, /foto-1 [\d.]+%/);
    const akar = join(folder, "Bento");
    const pdf = (await readdir(akar, { recursive: true })).filter((n) =>
      n.endsWith(".pdf"),
    );
    assert.equal(pdf.length, 1);
    const dokumen = await PDFDocument.load(await readFile(join(akar, pdf[0])));
    assert.equal(dokumen.getPageCount(), 3);
    const perintah = (...nomor) =>
      promisify(execFile)(process.execPath, ["src/cli.mjs", "/pdf", ...nomor], {
        env: { ...process.env, BENTO_DIR: folder },
        windowsHide: true,
      });
    const { stdout: lokasi } = await perintah("2", "1");
    const pilihan = await PDFDocument.load(await readFile(lokasi.trim()));
    assert.equal(pilihan.getPageCount(), 2);
    await assert.rejects(perintah("4"), /sudah selesai/);
    await assert.rejects(perintah("0"), /nomor album/);
  } finally {
    server.close();
    await rm(folder, { recursive: true, force: true, maxRetries: 4 });
  }
});
