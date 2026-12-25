// HAREKET TAKİBİ: ÖNGÖRÜ. Kameradan gelen vücut noktaları ekrana çıkana kadar eskir (kamera + algılama + çizim). Ongoru her noktanın
// hızını ve ivmesini izler (alfa-beta-gama süzgeci), noktayı ekranda görüneceği ana taşır: oyundaki el, oyuncunun eliyle aynı anda aynı yerde olur.
//   besle(v, t): algılanan kişi (poz-isci.js düzeni, 52 sayı), t: karenin çekildiği an (sn)
//   al(t, cik):  t anındaki tahmini aynı düzende cik'e yazar; her çizim karesinde çağrılabilir (30 karelik kamera 60 karede akar)
// Dururken titremeyi alır (ölçülen titreme düzeyindeki sapma gürültü sayılır), hareket başlayınca süzgeç tamamen açılır; yavaşlayan nokta geri kaçmaz.
// Hız ölçen algılayıcılar (adimHiz, uzuvHiz, tekme, yumruk) öngörüsüz ham veriyi okur: H.ham.
// yavAz..hizN: öngörünün devreye girdiği hız. Kameranın titremesine göre ayarlanır (n × yavN): temiz görüntüde ağır yatış da öngörülür, titrek görüntüde duran nokta oynamaz.
export const AYAR = { sur: 26, gurCarp: 12.7, gurAz: .013, gurCok: .057, al0: .31, al: .83, be0: .14, be: 1.14, ga: .195, kaz: .775, uz: .12, yav: .078, hiz: .3, yavAz: .028, hizAz: .095, yavN: 24, hizN: 67 };
const NOK = [0, 3, 6, 9, 12, 15, 18, 21, 24, 36, 39, 42, 45], N = NOK.length, SICRA = .35;      // noktanın dizideki yeri (x, y, görünürlük); SICRA: takip başka yere atladı
const yum = (x, a, b) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export class Ongoru {
  constructor(ayar = AYAR) { this.a = ayar; this.x = new Float64Array(N * 2); this.v = new Float64Array(N * 2); this.i = new Float64Array(N * 2); this.r = new Float64Array(N * 2); this.n = .001; this.son = new Float32Array(52); this.t = -9; }
  sifirla() { this.t = -9; }
  besle(v, t, taze) {      // taze: kısa kayıptan dönen noktalar (beden.js Kopma): hızları sıfırdan başlar
    const A = this.a, dt = t - this.t, yeni = dt > .35 || dt <= 0, s = Math.exp(-A.sur * dt); this.son.set(v.subarray(0, 52));
    // Titreme düzeyi kameradan kameraya ve ışığa göre değişir: bütün noktaların sapmasının ortancası (tek kol oynarken gövde durur) yavaşça izlenir
    const gur = Math.min(A.gurCok, Math.max(A.gurAz, this.n * A.gurCarp));
    for (let k = 0; k < N; k++) for (let e = 0; e < 2; e++) {
      const j = k * 2 + e, z = v[NOK[k] + e], iv = this.i[j] * s, xp = this.x[j] + this.v[j] * dt + .5 * iv * dt * dt, r = z - xp;
      if (yeni || Math.abs(z - this.x[j]) > SICRA || taze && taze.has(NOK[k])) { this.x[j] = z; this.v[j] = this.i[j] = 0; continue; }
      this.r[j] = Math.abs(r); const h = Math.min(1, (r / gur) ** 2);      // 0: titreme • 1: gerçek hareket
      this.x[j] = xp + (A.al0 + (A.al - A.al0) * h) * r; this.v[j] += iv * dt + (A.be0 + (A.be - A.be0) * h) * r / dt; this.i[j] = iv + A.ga * h * 2 * r / (dt * dt);
    }
    if (!yeni) { const m = Float64Array.from(this.r).sort()[N]; this.n += (m - this.n) * (m < this.n ? .2 : .03); }
    this.t = t;
  }
  al(t, cik) {
    const A = this.a, s = Math.min(A.uz, Math.max(0, t - this.t)), y0 = Math.min(A.yav, Math.max(A.yavAz, this.n * A.yavN)), y1 = Math.min(A.hiz, Math.max(A.hizAz, this.n * A.hizN)); cik.set(this.son);
    for (let k = 0; k < N; k++) {
      const o = NOK[k], a = k * 2, g = this.son[o + 2] > .3 ? A.kaz * yum(Math.hypot(this.v[a], this.v[a + 1]), y0, y1) : 0;
      for (let e = 0; e < 2; e++) { const v = this.v[a + e]; let d = v * s + .5 * this.i[a + e] * s * s; if (d * v < 0) d = 0; cik[o + e] = this.x[a + e] + d * g; }
    }
    return cik;
  }
}
