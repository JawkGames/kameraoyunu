import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { GERILIM_SES_YOL, gerilimAmbiyans } from "../../gerilim-ambiyans.js";

test("each ambience has a unique registered mono loop; physical cue files exist too", () => {
  const yollar = Object.values(GERILIM_SES_YOL);
  assert.equal(new Set(yollar).size, 8);
  assert.equal(yollar.filter(y => y.endsWith(".ogg")).length, 5);
  for (const yol of yollar) {
    const file = new URL("../../" + yol, import.meta.url);
    const header = fs.readFileSync(file).subarray(0,4).toString("ascii");
    assert.equal(header.slice(0,3), yol.endsWith(".ogg") ? "Ogg" : "ID3");
  }
});

test("scene gain and cleanup use the game's existing loop function", () => {
  const calls = [];
  const O = { sesDongu: (...args) => calls.push(args) };
  const s = gerilimAmbiyans(O, "liman");
  s.kapat(); // no spurious zero-volume source at construction
  s.guncelle();
  s.guncelle(40); // clamp to full intensity
  s.guncelle(-1);
  s.guncelle(NaN);
  s.kapat();
  s.kapat(); // idempotent
  assert.deepEqual(calls.map(([key,v,p]) => [key,Math.round(v*1000),p]), [
    ["gerilimLiman", 240, 1], ["gerilimLiman", 335, 1],
    ["gerilimLiman", 240, 1], ["gerilimLiman", 240, 1],
    ["gerilimLiman", 0, 1]
  ]);
  assert.throws(() => gerilimAmbiyans(O, "yanlis"), /Bilinmeyen/);
  assert.throws(() => gerilimAmbiyans(O, "constructor"), /Bilinmeyen/);
});
