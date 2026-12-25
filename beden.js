// OYUNCUNUN BEDENİ: bütün oyunların ortak vücut katmanı. Kamera noktaları oyunlara gitmeden önce buradan geçer; oyunlar ayrı ayrı uğraşmaz.
//   KamEgim : yan duran telefon düzeltilir (bütün noktalar, bütün oyuncular)
//   Kopma   : bir an kaybolan bilek / dirsek / diz / ayak, gövdeyle birlikte taşınarak kısa süre tutulur
//   Olcek   : oyun sırasında kameraya yaklaşan / uzaklaşan oyuncunun ölçüsü yavaşça yenilenir; dik durunca yatışın sıfırı da
//   Aralik  : oyuncu ne kadar yatabiliyor, kolunu ne kadar kaldırabiliyor, ne kadar çömelebiliyor → kendi en çoğu oyunda tam sayılır (H.k)
//   Prova   : Aralik'ı ölçen dört hareketlik kısa ölçüm
//   kontrol : başlamadan önce ışık, kadraj, eller, ayaklar
// Veri düzeni poz-isci.js ile aynı (52 sayı). Saf hesap: ekran, kamera, Three.js yok (scripts/tests/beden.test.mjs).
const sinirla = (v, a, b) => Math.min(b, Math.max(a, v)), us = (dt, sn) => 1 - Math.exp(-dt / sn);
const NOK = [0, 3, 6, 9, 12, 15, 18, 21, 24, 36, 39, 42, 45];      // noktaların dizideki yeri (x, y, görünürlük), takip.js ile aynı sıra

// Telefon yan duruyorsa omuz çizgisi de gövde de aynı yana, aynı kadar yatık görünür. İkisi ayrı yöndeyse duruş bozukluğudur, telefon değildir.
export class KamEgim {
  constructor() { this.a = 0; this.n = this.o = this.g = 0; }
  topla(v, oran) {      // dik dururken çağrılır; v düzeltilmiş kare
    this.n++; this.o += Math.atan2(v[4] - v[7], (v[3] - v[6]) * oran);
    this.g += v[23] > .5 && v[26] > .5 ? Math.atan2(((v[3] + v[6]) - (v[21] + v[24])) * oran, (v[22] + v[25]) - (v[4] + v[7])) : 0;
  }
  sifirla() { this.n = this.o = this.g = 0; }
  bitir() {      // döner: yeni bulunan ek eğim (rad)
    const o = this.o / (this.n || 1), g = this.g / (this.n || 1), onc = this.a; this.sifirla();
    if (o * g > 0) { const e = Math.sign(o) * Math.min(Math.abs(o), Math.abs(g)); if (Math.abs(e) > .02) this.a = sinirla(this.a + e, -.26, .26); }
    return this.a - onc;
  }
  static cevir(x, y, a, oran) { const c = Math.cos(a), s = Math.sin(a), dx = (x - .5) * oran, dy = y - .5; return [(dx * c + dy * s) / oran + .5, dy * c - dx * s + .5]; }
  duzelt(v, oran) { if (this.a) for (let k = 0; k + 52 <= v.length; k += 52) for (const n of NOK) { const [x, y] = KamEgim.cevir(v[k + n], v[k + n + 1], this.a, oran); v[k + n] = x; v[k + n + 1] = y; } return v; }
}

// Uzuv ucu → bağlı olduğu eklem: kaybolan nokta o eklemle birlikte taşınır (gövde kayarsa el havada kalmaz)
const BAG = [[9, 3], [12, 6], [15, 3], [18, 6], [36, 21], [39, 24], [42, 21], [45, 24]], GOR = .4, TUT = .45;
export class Kopma {
  constructor() { this.v = new Float32Array(52); this.s = BAG.map(() => null); this.yeni = new Set(); }
  sifirla() { this.s.fill(null); }
  // Döner: tutulan noktaları doldurulmuş kopya. yeni: kayıptan dönen noktalar (süzgeç bunları sıçrama değil yeni başlangıç saymalı)
  doldur(v, t) {
    const c = this.v; c.set(v.subarray(0, 52)); this.yeni.clear();
    BAG.forEach(([n, e], i) => {
      let s = this.s[i]; if (s && t < s.t) s = this.s[i] = null;
      if (v[n + 2] > GOR) { if (s && s.tut) this.yeni.add(n); this.s[i] = { x: v[n] - v[e], y: v[n + 1] - v[e + 1], t, tut: false }; }
      else if (s && t - s.t < TUT && v[e + 2] > GOR) { s.tut = true; c[n] = v[e] + s.x; c[n + 1] = v[e + 1] + s.y; c[n + 2] = GOR + .05; }
    });
    return c;
  }
}

// H: oyunların okuduğu oyuncu verisi. Ölçü yalnız omuz genişliği ve gövde boyu BİRLİKTE değişince (uzaklık değişti) yenilenir:
// yan dönmek yalnız omzu, eğilmek yalnız gövdeyi kısaltır. yat: ham yatış (dik duruş denetimi)
export function olcekYenile(H, dt, yat) {
  const dik = Math.abs(yat) < .3; if (!dik || !(H.kalcaG > .5)) return false;
  const a = H.gen / H.tgen, b = H.govde / H.tgovde, r = (a + b) / 2; let deg = false;
  if (Math.abs(a - b) < .15 * r && Math.abs(r - 1) > .06 && r > .4 && r < 2.5) { const k = us(dt, 1.6); H.tgen += (H.gen - H.tgen) * k; H.tgovde += (H.govde - H.tgovde) * k; H.ty += (H.oy - H.ty) * k; deg = true; }
  // Yatışın sıfırı: gövde gerçekten dikse (omuzlar kalçanın üstünde) oyuncu nerede duruyorsa orası ortadır; yer değiştirince araç kendi kendine dönmez
  if (H.nx !== undefined && Math.abs((H.ox - H.kalcaX) * H.oran) < .1 * H.tgovde) H.nx += (H.ox - H.nx) * us(dt, 2);
  return deg;
}

// Oyuncunun hareket aralığı. ALAN: tam = tam sayılan hareket, az = ölçüme girmesi için gereken en az, us = en çok büyütme, sifir = çarpanın başladığı yer
export const ALAN = { sol: { tam: .95, az: .3, us: 1.9 }, sag: { tam: .95, az: .3, us: 1.9 }, kol: { tam: 1.1, az: .62, us: 1.9, sifir: .45 }, com: { tam: .42, az: .16, us: 1.8 } };
export const TEKK = () => ({ sol: 1, sag: 1, kol: 1, com: 1 });
export class Aralik {
  constructor(kayit) { this.en = {}; this.t = {}; this.k = TEKK(); try { const o = JSON.parse(kayit || "null"); if (o) for (const a in ALAN) if (o[a] >= ALAN[a].az) this.en[a] = +o[a]; this.var = !!o; } catch (e) { this.var = false; } this.hesapla(); }
  hesapla() { for (const a in ALAN) { const A = ALAN[a], s = A.sifir || 0; this.k[a] = this.en[a] ? sinirla((A.tam - s) / (this.en[a] - s), 1, A.us) : 1; } }
  yaz(en) { this.en = { ...en }; this.var = true; this.hesapla(); }
  // Oyunda ölçülenden belirgin fazlasını yapabilen oyuncunun (ya da telefonu alan başka birinin) aralığı kendiliğinden büyür
  gor(o, dt) {
    let deg = false;
    for (const a in this.en) if (o[a] > this.en[a] * 1.12 && this.k[a] > 1) { this.t[a] = (this.t[a] || 0) + dt; if (this.t[a] > .25) { this.t[a] = 0; this.en[a] = Math.min(o[a], this.en[a] * 1.25); deg = true; } } else this.t[a] = 0;
    if (deg) this.hesapla(); return deg;
  }
  get metin() { return JSON.stringify(Object.fromEntries(Object.entries(this.en).map(([k, v]) => [k, +v.toFixed(3)]))); }
}

// Kısa ölçüm: her hareketi rahatça yapabildiğin kadar yap. Tam sayılan yere varınca hemen, varamayınca durduğun yerde geçer; hiç yapılmayan atlanır.
export const PROVA = ["sol", "sag", "kol", "com"];
export class Prova {
  constructor() { this.i = 0; this.en = {}; this.bas(); }
  bas() { this.t = this.tut = this.cok = 0; this.don = false; this.y = 0; }
  get ad() { return PROVA[this.i]; }
  get oran() { return this.don ? 1 : sinirla(this.cok / ALAN[this.ad].tam, 0, 1); }
  besle(o, dt) {      // o: { sol, sag, kol, com } ham değerler (görünmeyen: null) → true: ölçüm bitti
    const A = ALAN[this.ad], v = o[this.ad]; this.t += dt; if (v !== null) this.y += (v - this.y) * us(dt, .07);
    if (this.don) { if (this.y < (A.sifir ? A.sifir + .1 : A.az) || this.t > 2.5) { this.i++; this.bas(); } return this.i >= PROVA.length; }      // dik duruşa dönünce sıradaki
    if (this.y > this.cok * 1.03 + .01) { this.cok = this.y; this.tut = 0; } else this.tut += dt;
    const oldu = this.cok >= A.tam || this.cok >= A.az && this.tut > .45, gec = this.t > 7;
    if (oldu || gec) { if (this.cok >= A.az) this.en[this.ad] = Math.min(this.cok, A.tam * 1.2); this.don = true; this.t = 0; }
    return false;
  }
}

// Başlamadan önce: her biri true / false / null (bu oyunda gerekmez). isik: 0..255 ya da -1
export function kontrol(v, { gen, omuzX, omuzY, isik = -1, elGerek, ayakGerek }) {
  return { isik: isik < 0 || isik >= 42, kadraj: !!v && v[5] > .5 && v[8] > .5 && gen <= .36 && gen >= .05 && Math.abs(omuzX - .5) <= .2 && omuzY >= .14,
    eller: elGerek ? !!v && v[17] > GOR && v[20] > GOR : null, ayaklar: ayakGerek ? !!v && (v[44] > GOR && v[47] > GOR || v[38] > .5 && v[41] > .5) : null };
}
