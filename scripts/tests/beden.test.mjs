import test from "node:test";
import assert from "node:assert/strict";
import { KamEgim, Kopma, Aralik, Prova, olcekYenile, kontrol, TEKK } from "../../beden.js";
import { Ongoru } from "../../takip.js";

const O = 4 / 3, NOK = [0, 3, 6, 9, 12, 15, 18, 21, 24, 36, 39, 42, 45];
const kisi = () => { const v = new Float32Array(52), y = (n, x, yy) => { v[n] = x; v[n + 1] = yy; v[n + 2] = .95; };
  y(0, .5, .2); y(3, .6, .35); y(6, .4, .35); y(9, .62, .47); y(12, .38, .47); y(15, .62, .58); y(18, .38, .58); y(21, .56, .62); y(24, .44, .62); y(36, .56, .78); y(39, .44, .78); y(42, .56, .94); y(45, .44, .94); return v; };
const yatir = (v, a) => { for (const n of NOK) { const [x, y] = KamEgim.cevir(v[n], v[n + 1], -a, O); v[n] = x; v[n + 1] = y; } return v; };

test("yan duran telefon düzelir, omzu düşük duran oyuncu telefon sanılmaz", () => {
  const k = new KamEgim(); for (let i = 0; i < 16; i++) k.topla(yatir(kisi(), .12), O); k.bitir(); assert.ok(Math.abs(k.a - .12) < .01, String(k.a));
  const v = k.duzelt(yatir(kisi(), .12), O), d = kisi(); for (const n of NOK) assert.ok(Math.hypot(v[n] - d[n], v[n + 1] - d[n + 1]) < .01);
  const b = new KamEgim(); for (let i = 0; i < 16; i++) { const w = kisi(); w[4] += .02; b.topla(w, O); } b.bitir(); assert.ok(Math.abs(b.a) < .021);
});
test("kısa süre kaybolan bilek gövdeyle taşınır, uzun kayıpta bırakılır, dönünce savrulmaz", () => {
  const k = new Kopma(), o = new Ongoru(), c = new Float32Array(52); let v, d;
  for (let i = 0; i < 30; i++) { v = kisi(); d = k.doldur(v, i / 30); o.besle(d, i / 30, k.yeni); }
  v = kisi(); for (const n of NOK) v[n] += .05; v[15] = .1; v[17] = .1; d = k.doldur(v, 1.1); assert.ok(Math.abs(d[15] - .67) < 1e-5 && d[17] > .4); assert.ok(Math.abs(v[15] - .1) < 1e-6, "ham veri değişmez"); o.besle(d, 1.1, k.yeni);
  v = kisi(); v[15] = .75; d = k.doldur(v, 1.2); assert.ok(k.yeni.has(15)); o.besle(d, 1.2, k.yeni); o.al(1.3, c); assert.ok(Math.abs(c[15] - .75) < 1e-5, String(c[15]));
  v = kisi(); v[17] = .1; assert.ok(k.doldur(v, 1.8)[17] < .2);
});
test("ölçü yalnız uzaklık değişince yenilenir", () => {
  const H = () => ({ gen: .2, govde: .27, tgen: .2, tgovde: .27, ox: .5, oy: .35, tx: .5, ty: .35, nx: .5, kalcaX: .5, kalcaG: .9, oran: O });
  const kos = (d, sn = 6) => { const h = Object.assign(H(), d); for (let i = 0; i < sn * 30; i++) olcekYenile(h, 1 / 30, 0); return h; };
  let h = kos({ gen: .3, govde: .405 }); assert.ok(h.tgen > .28 && h.tgovde > .38);
  assert.equal(kos({ gen: .12 }).tgen, .2); assert.equal(kos({ govde: .15 }).tgovde, .27);      // yan dönmek, eğilmek
  h = kos({ ox: .62, kalcaX: .62 }); assert.ok(h.nx > .6); assert.equal(h.tx, .5);      // yana geçip dik durdu
  h = kos({ ox: .6, kalcaX: .5 }); assert.equal(h.nx, .5);      // yatık bekliyor
});
const dene = en => { const p = new Prova(); let t = 0; for (; t < 60; t += 1 / 30) { const f = p.t, v = p.don ? 0 : Math.min(1, f / .6) * (en[p.ad] || 0); if (p.besle({ sol: 0, sag: 0, kol: 0, com: 0, [p.ad]: v }, 1 / 30)) break; } return { p, t }; };
test("hareket ölçümü: az yatabilen oyuncunun en çoğu tam sayılır, rahat yapan değişmez", () => {
  const a = new Aralik(null); assert.equal(a.var, false); assert.deepEqual(a.k, TEKK());
  let r = dene({ sol: 1.3, sag: 1.3, kol: 1.4, com: .7 }); assert.ok(r.t < 12, String(r.t)); a.yaz(r.p.en); for (const k in a.k) assert.ok(a.k[k] < 1.03, k + a.k[k]);
  r = dene({ sol: .55, sag: 1.2, kol: .8, com: .22 }); const b = new Aralik(null); b.yaz(r.p.en); assert.ok(Math.abs(b.k.sol * .55 - .95) < .06, String(b.k.sol)); assert.ok(b.k.sag < 1.03 && b.k.kol > 1.5 && b.k.com > 1.5);
  assert.deepEqual(new Aralik(b.metin).k.sag, new Aralik(b.metin).k.sag); assert.ok(new Aralik(b.metin).var);
  for (let i = 0; i < 90; i++) b.gor({ sol: 1.1, sag: 0, kol: null, com: 0 }, 1 / 30); assert.ok(b.k.sol < 1.1, "fazlasını yapan kişide kendiliğinden düzelir");
});
test("hiç kıpırdamayan oyuncuda ölçüm takılmaz", () => { const r = dene({}); assert.ok(r.t < 45); assert.deepEqual(r.p.en, {}); });
test("başlangıç kontrolü", () => {
  const a = { gen: .2, omuzX: .5, omuzY: .35, isik: 90, elGerek: true, ayakGerek: true }, v = kisi(); assert.deepEqual(kontrol(v, a), { isik: true, kadraj: true, eller: true, ayaklar: true });
  v[44] = v[47] = .1; assert.equal(kontrol(v, a).ayaklar, true); v[38] = .1; assert.equal(kontrol(v, a).ayaklar, false);
  assert.equal(kontrol(null, a).kadraj, false); assert.equal(kontrol(kisi(), { ...a, isik: 20, elGerek: false }).isik, false); assert.equal(kontrol(kisi(), { ...a, elGerek: false }).eller, null);
});
