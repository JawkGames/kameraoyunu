import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const kod = await readFile(new URL("../../grafik-kalite.js", import.meta.url), "utf8");
const { olcekButcesiKur, ekranDuzeniKur, OLCEKLER } = await import("data:text/javascript;base64," + Buffer.from(kod).toString("base64"));

// Sahte telefon: ekran kartı süresi = sabit + piksel payı × ölçek²; kare bir sonraki tazelemede çıkar
function telefon({ T = 1 / 60, sabit = .003, piksel = () => .02, js = .003, sn = 60, b = olcekButcesiKur() }) {
  let t = 0, o = b.olcek, deg = 0, gec = 0, n = 0; const iz = [];
  while (t < sn) { const g = Math.max(js, sabit + piksel(t) * o * o), dt = Math.max(1, Math.ceil(g / T - .02)) * T; t += dt; const y = b.olc(dt, 1 / 60); if (y !== o) { deg++; iz.push([+t.toFixed(1), y]); } o = y; if (t > sn - 20) { n++; if (dt > 1.4 / 60) gec++; } }
  return { o, deg, gec: gec / n, iz, b };
}
test("çözünürlük: zorlanan cihaz 60 kareye oturur ve orada kalır", () => {
  for (const p of [.016, .02, .026, .034]) { const r = telefon({ piksel: () => p }); assert.ok(r.gec < .06, p + " geç " + r.gec); assert.ok(r.deg <= 14, p + " değişim " + r.deg + " " + JSON.stringify(r.iz)); assert.ok(r.o >= .58); }
});
test("çözünürlük: rahat cihazda tam kalır", () => { const r = telefon({ piksel: () => .008 }); assert.equal(r.o, 1); assert.equal(r.deg, 0); assert.ok(r.b.rahat); });
test("çözünürlük: kod yavaşsa ya da küçültmek işe yaramıyorsa görüntü bozulmaz", () => {
  assert.equal(telefon({ js: .02, piksel: () => .004 }).o, 1);
  const r = telefon({ sabit: .024, piksel: () => .001 }); assert.ok(r.o >= .84, String(r.o));
});
test("çözünürlük: yük geçince geri yükselir", () => { const r = telefon({ sn: 90, piksel: t => t < 15 ? .026 : .008 }); assert.equal(r.o, 1); });
test("çözünürlük: en küçükte bile yetişmiyorsa darda bildirilir", () => { const r = telefon({ piksel: () => .09 }); assert.equal(r.o, OLCEKLER.at(-1)); assert.ok(r.b.darda); });
test("ekran düzeni: pil tasarrufunda (30 kare) oyun yavaş sayılmaz", () => { const d = ekranDuzeniKur(); let t = 0; for (let i = 0; i < 60; i++) d.ciz(t += 33.4, true); assert.ok(Math.abs(d.ara - 33.4) < .1); const b = olcekButcesiKur(); for (let i = 0; i < 900; i++) { assert.ok(d.ciz(t += 33.4)); b.olc(.0334, d.ara / 1000); } assert.equal(b.olcek, 1); for (let i = 0; i < 90; i++) d.ciz(t += 16.7, true); assert.ok(d.ara < 17); });
test("ekran düzeni: kareler tazelemenin tam katına oturur", () => {
  for (const [hz, bek] of [[60, 60], [90, 90], [120, 60], [144, 72], [75, 75], [240, 60]]) {
    const d = ekranDuzeniKur(), T = 1000 / hz; let c = [], t = 0, s = 7; for (let i = 0; i < hz * 6; i++) { t += T; s = s * 16807 % 2147483647; if (d.ciz(t + (s / 2147483647 - .5) * .8)) c.push(i); }
    c = c.slice(c.length >> 1); const ar = c.slice(1).map((x, i) => x - c[i]), n = hz / bek; assert.ok(ar.filter(x => x !== n).length <= 1, hz + " Hz: " + [...new Set(ar)].join(","));
  }
});
