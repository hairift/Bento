import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtemp, rm, readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { setTimeout as tunggu } from "node:timers/promises";
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { once } from "node:events";

test("Antrean menahan tugas ke-21 sampai slot tersedia", async () => {
  const folder = await mkdtemp(join(tmpdir(), "bento-batas-"));
  process.env.BENTO_DIR = folder;
  const { tambah, tutup } = await import("../src/mesin.mjs");
  let puncak = 0,
    aktif = 0;
  const balasan = [];
  const server = createServer((req, res) => {
    res.setHeader("Content-Type", "video/mp4");
    res.setHeader("Content-Length", 4);
    if (req.method === "HEAD") return res.end();
    puncak = Math.max(puncak, ++aktif);
    const jawab = () => {
      aktif--;
      res.end("test");
    };
    if (balasan.length < 20) balasan.push(jawab);
    else jawab();
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  try {
    const tugas = Array.from({ length: 21 }, (_, i) =>
      tambah({
        url: "http://127.0.0.1:" + server.address().port + "/" + i + ".mp4",
        judul: "tes" + i,
        batas: 21,
      }),
    );
    for (let i = 0; i < 200 && balasan.length < 20; i++) await tunggu(50);
    assert.equal(balasan.length, 20);
    assert.equal(tugas[20].status, "Menunggu");
    balasan.forEach((jawab) => jawab());
    for (let i = 0; i < 200 && tugas.some((x) => x.status !== "Selesai"); i++)
      await tunggu(50);
    assert.equal(puncak, 20);
    assert.ok(tugas.every((x) => x.status === "Selesai"));
  } finally {
    server.close();
    server.closeAllConnections();
    tutup();
    await rm(folder, { recursive: true, force: true, maxRetries: 5 });
  }
});
test("CLI memulihkan transfer setelah proses pemilik berhenti", async () => {
  const folder = await mkdtemp(join(tmpdir(), "bento-pulih-"));
  const isi = Buffer.alloc(256 * 1024, 82);
  let pertama = true,
    lanjut = false;
  const server = createServer((req, res) => {
    res.setHeader("Content-Type", "video/mp4");
    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("ETag", '"tetap"');
    if (req.method === "HEAD") {
      res.setHeader("Content-Length", isi.length);
      return res.end();
    }
    const mulai = Number(req.headers.range.match(/bytes=(\d+)/)[1]);
    res.writeHead(206, {
      "Content-Length": isi.length - mulai,
      "Content-Range":
        "bytes " + mulai + "-" + (isi.length - 1) + "/" + isi.length,
    });
    if (pertama) {
      pertama = false;
      res.write(isi.subarray(0, 65536));
      return;
    }
    lanjut = mulai === 65536;
    res.end(isi.subarray(mulai));
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const env = { ...process.env, BENTO_DIR: folder };
  const url = "http://127.0.0.1:" + server.address().port + "/uji.mp4";
  const anak = spawn(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      'import {tambah} from "./src/mesin.mjs";tambah({url:process.argv[1],judul:"pulih"})',
      url,
    ],
    { env, stdio: "ignore", windowsHide: true },
  );
  const akar = join(folder, "Bento");
  try {
    let bagian;
    for (let i = 0; i < 300; i++) {
      await tunggu(50);
      bagian = (await readdir(akar, { recursive: true }).catch(() => [])).find(
        (n) => n.endsWith(".part"),
      );
      if (bagian && (await readFile(join(akar, bagian))).length === 65536)
        break;
    }
    assert.ok(bagian);
    const berhenti = once(anak, "exit");
    anak.kill();
    await berhenti;
    await promisify(execFile)(process.execPath, ["src/cli.mjs", "/resume", "1"], {
      env,
      timeout: 30000,
      windowsHide: true,
    });
    assert.ok(lanjut);
    const file = (await readdir(akar, { recursive: true })).find((n) =>
      n.endsWith(".mp4"),
    );
    assert.deepEqual(await readFile(join(akar, file)), isi);
  } finally {
    if (anak.exitCode === null && !anak.killed) anak.kill();
    server.close();
    server.closeAllConnections();
    await rm(folder, { recursive: true, force: true, maxRetries: 5 });
  }
});
