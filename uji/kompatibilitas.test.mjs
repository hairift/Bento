import test from "node:test";
import assert from "node:assert/strict";
import { idAcak, batasWaktu } from "../web/kompatibilitas.mjs";

test("WebView lama memakai byte acak untuk UUID versi 4", () => {
  assert.equal(idAcak({ getRandomValues: (data) => data.fill(255) }),
    "ffffffff-ffff-4fff-bfff-ffffffffffff");
  assert.notEqual(idAcak(), idAcak());
});

test("WebView tanpa AbortSignal.timeout tetap membatalkan permintaan", async () => {
  const sinyal = batasWaktu(5, {});
  assert.equal(sinyal.aborted, false);
  await new Promise((selesai) => sinyal.addEventListener("abort", selesai));
  assert.equal(sinyal.aborted, true);
});
