import test from "node:test";
import assert from "node:assert/strict";
import { Ongoru } from "../../takip.js";

const kisi = x => { const v = new Float32Array(52).fill(.9); v[15] = x; v[16] = .5; return v; };
const NOK = [0, 3, 6, 9, 12, 18, 21, 24, 36, 39, 42, 45];
// f: gerçek yörünge; veri 30 karede bir ve gec sn sonra gelir, ekran 60 kare. Döner: ham ve öngörülü ortalama hata
function kos(f, gec = .07, gur = 0) {
  const o = new Ongoru(), cik = new Float32Array(52); let ham = null, k = 0, eh = 0, eo = 0, n = 0, oyn = 0, onc = null, t = 11;
  const rast = () => ((t = t * 16807 % 2147483647) / 2147483647) * 2 - 1;
  for (let z = 0; z < 12; z += 1 / 60) {
    while (k / 30 + gec <= z) { ham = f(k / 30) + rast() * gur; const v = kisi(ham); if (gur) for (const n of NOK) for (const e of [0, 1]) v[n + e] = .5 + rast() * gur; o.besle(v, k / 30); k++; }
    if (z < 3) continue;
    o.al(z, cik); eh += (ham - f(z)) ** 2; eo += (cik[15] - f(z)) ** 2; n++; if (onc !== null) oyn = Math.max(oyn, Math.abs(cik[15] - onc)); onc = cik[15];
  }
  return { ham: Math.sqrt(eh / n), ong: Math.sqrt(eo / n), oyn };
}
test("öngörü: hareket eden noktanın gecikme hatası yarıdan aza iner", () => {
  for (const hz of [.4, .8, 1.2]) { const r = kos(t => .5 + .15 * Math.sin(6.2832 * hz * t)); assert.ok(r.ong < r.ham * .5, hz + " Hz: " + r.ham.toFixed(4) + " → " + r.ong.toFixed(4)); }
});
test("öngörü: ağır yatış da (yavaş, küçük hareket) öngörülür", () => {
  for (const [a, hz] of [[.035, .5], [.06, .4]]) { const r = kos(t => .5 + a * Math.sin(6.2832 * hz * t), .07, .0015); assert.ok(r.ong < r.ham * .65, a + ": " + r.ham.toFixed(4) + " → " + r.ong.toFixed(4)); }
});
test("öngörü: duran nokta titremez", () => { const r = kos(() => .5, .07, .004); assert.ok(r.oyn < .008, String(r.oyn)); });
test("öngörü: takip başka yere atlayınca ve kare uzun süre gelmeyince savrulmaz", () => {
  const o = new Ongoru(), c = new Float32Array(52); for (let i = 0; i < 20; i++) o.besle(kisi(.3 + i * .005), i / 30);
  o.besle(kisi(.9), 20 / 30); o.al(20 / 30 + .1, c); assert.ok(Math.abs(c[15] - .9) < 1e-6);
  o.besle(kisi(.2), 3); o.al(3.1, c); assert.ok(Math.abs(c[15] - .2) < 1e-6); o.al(9, c); assert.ok(Math.abs(c[15] - .2) < 1e-6);
});
