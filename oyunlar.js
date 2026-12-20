// Interactive Game — ek oyunlar: Oyuncak Yarış, Gazlı Motor, Boks Ringi, Dans Pisti, Kır Geç.
// Hepsi index.html'deki ortak motoru (O) kullanır: aynı çizici, aynı oyuncak karakterler, aynı hareket algılama.
// Her oyun: kur (bir kez), ac (sıfırla+göster), kapat, guncelle(dt), bekle(dt), poz(P, dt), onizle (ana ekran resmi).
import yarisIkili from "./ikili.js";
import { gercekCimDoku } from "./gercekci.js";
import cevreKur from "./cevre.js";
import { POZ_GORELI as POZLAR, bacakYeni, bacakOlc, ayakGordu, bacakHata, pozSec, bacakYumusat, bacakYaz, bacakSifirla } from "./pozlar.js";
export default function oyunlariKur(O) {
  const { Z, THREE, sahne, R, CANLI, PI, p, birlestir, kure, sil, koni, kapsul, simit, yKutu, kupEkle, mPlastik, mBoya, mCam, mDokuma, mGoz, mParlak, mMetal, mCelik, rast, sinirla, yaklas, D } = O;
  const C = O.cevre || (O.cevre = cevreKur(O));
  const ag = (parcalar, golge = true, m = mPlastik) => { const a = new THREE.Mesh(birlestir(parcalar), m); a.castShadow = golge; a.receiveShadow = true; return a; };
  const us = (dt, k) => 1 - Math.exp(-dt * k);
  const olu = (v, e) => Math.abs(v) < e ? 0 : (v - Math.sign(v) * e) / (1 - e);
  const kalp = n => "❤️".repeat(Math.max(0, n));
  const sar = a => a > PI ? a - 2 * PI : a < -PI ? a + 2 * PI : a;
  // Ortak elmas listesinde gezer: kosul 1 dönerse toplanır, 2 dönerse silinir
  function elmasTopla(kosul) {
    const l = O.elmasListe(); let n = 0;
    for (let i = l.length - 1; i >= 0; i--) {
      const s = kosul(l[i]);
      if (s) { if (s === 1) { n++; O.parAt(l[i].x, l[i].y, l[i].z, 5, 0x9defff, 3.2, 0.09); } l[i] = l[l.length - 1]; l.pop(); }
    }
    if (n) { O.cal("elmas", 0.6); O.elmasAl(n); }
    return n;
  }
  // Karakterin ellerine takılan boks eldiveni (boks rakibi ve kırma oyunu kullanır)
  const kucukEldiven = birlestir([
    p(kure(14), R.kirmizi, 0, -0.01, 0, 0, 0, 0, 0.16, 0.18, 0.165),
    p(kure(10), R.kirmizi, 0.12, -0.02, -0.05, 0, 0, -0.35, 0.07, 0.095, 0.075),
    p(simit(0.11, 0.025, PI * 2, 16), R.beyaz, 0, 0.125, 0, PI / 2, 0, 0),
    p(sil(12), R.beyaz, 0, 0.175, 0, 0, 0, 0, 0.105, 0.1, 0.105),
    p(yKutu(0.14, 0.05, 0.15, 0.02), R.sari, 0, 0.18, 0)
  ]);
  function eldivenTak(k, olcek = 1) {
    if (!k.eldiven) k.eldiven = [k.solDirsek, k.sagDirsek].map(d => { const m = new THREE.Mesh(kucukEldiven, mBoya); m.castShadow = true; m.position.y = -0.27; d.add(m); return m; });
    k.eldiven.forEach(m => { m.visible = true; m.scale.setScalar(olcek); });
  }
  const buyukEldiven = renk => birlestir([
    p(kure(18), renk, 0, 0.02, 0, 0, 0, 0, 0.31, 0.35, 0.31),
    p(kure(12), renk, 0, 0.14, 0.12, 0, 0, 0, 0.25, 0.18, 0.22),
    p(kure(12), renk, 0.25, -0.02, -0.08, 0, 0, -0.32, 0.135, 0.18, 0.135),
    p(simit(0.215, 0.05, PI * 2, 24), R.beyaz, 0, -0.25, 0, PI / 2, 0, 0),
    p(sil(20), R.beyaz, 0, -0.32, 0, 0, 0, 0, 0.2, 0.12, 0.2),
    p(simit(0.2, 0.018, PI * 2, 24), R.sari, 0, -0.33, 0, PI / 2, 0, 0),
    p(kure(10), R.beyaz, 0.02, 0.06, 0.29, 0, 0, 0, 0.07, 0.11, 0.035)      // parlak dikiş yastığı
  ]);
  const bombaGeo = () => birlestir([
    p(kure(20), 0x241f30, 0, 0, 0, 0, 0, 0, 0.52),
    p(sil(14), 0x5c6475, 0, 0.5, 0, 0, 0, 0, 0.15, 0.14, 0.15),
    p(simit(0.155, 0.026, PI * 2, 16), 0x8b95a8, 0, 0.56, 0, PI / 2, 0, 0),
    p(kapsul(0.032, 0.16), 0xd4a96a, 0.05, 0.66, 0, 0, 0, -0.35),
    p(kapsul(0.03, 0.14), 0xc49556, 0.14, 0.78, 0, 0, 0, -0.85),
    // Kıvılcım yıldızı + parlak beyaz parıltı + tehlike şeridi
    p(kure(10), 0xff6b00, 0.24, 0.85, 0, 0, 0, 0, 0.11),
    p(kure(8), 0xfff380, 0.24, 0.85, 0, 0, 0, 0, 0.075),
    ...[0, 1, 2, 3, 4].map(i => p(koni(4), i % 2 ? 0xffe040 : 0xff5500, 0.24 + Math.cos(i * 1.25) * 0.11, 0.85 + Math.sin(i * 1.25) * 0.11, 0, 0, 0, i * 1.25 - PI / 2, 0.035, 0.12, 0.035)),
    p(kure(10), 0xffffff, -0.19, 0.22, 0.42, 0, 0, 0, 0.1, 0.14, 0.05),
    p(yKutu(0.24, 0.06, 0.04, 0.015), R.kirmizi, 0, -0.02, 0.51, 0, 0, 0.75),
    p(yKutu(0.24, 0.06, 0.04, 0.015), R.kirmizi, 0, -0.02, 0.51, 0, 0, -0.75)
  ]);

  // Yolda toplanan can kalbi (araba oyunu): parlak dolgun kalp + altın çerçeve
  const kalpGeo = () => birlestir([
    p(kure(18), R.kirmizi, -0.23, 0.22, 0, 0, 0, 0, 0.37, 0.37, 0.34),
    p(kure(18), R.kirmizi, 0.23, 0.22, 0, 0, 0, 0, 0.37, 0.37, 0.34),
    p(koni(16), R.kirmizi, 0, -0.18, 0, 0, 0, PI, 0.56, 0.8, 0.35),
    p(kure(10), 0xff8fa3, -0.29, 0.34, 0.26, 0, 0, 0, 0.1, 0.12, 0.06),
    p(kure(8), R.beyaz, -0.32, 0.37, 0.3, 0, 0, 0, 0.055)
  ]);
  const KALP_ARALIK = 500, KALP_MAKS = 5;

  // ===================================================================================================
  //  OYUNCAK YARIŞ ve GAZLI MOTOR — karşıya giden yol; direksiyon yumuşak (şerit atlamalı değil)
  // ===================================================================================================
  // Oyuncunun üstü açık spor oyuncak arabası (çok malzemeli: parlak boya, krom, cam, yanan farlar, mat kokpit & lastikler)
  const { arabaYap } = C;

  // Oyuncunun spor oyuncak motosikleti (çok malzemeli: parlak grenaj, krom maşa/egzoz, cam rüzgarlık, yanan far)
  function motorYap(renk) {
    const g = new THREE.Group();
    const koyu = new THREE.Color(renk).multiplyScalar(0.72).getHex();
    const ekle = (parcalar, m, golge = true) => { const a = m === mBoya ? C.kaportaAg(parcalar, golge) : new THREE.Mesh(birlestir(parcalar), m); a.castShadow = golge; a.receiveShadow = true; g.add(a); return a; };

    ekle([
      // Aerodinamik ön grenaj + yan rüzgarlıklar + yakıt deposu + yarış şeridi + arka kuyruk
      p(yKutu(0.42, 0.42, 1.48, 0.14), renk, 0, 0.84, -0.04),
      p(kure(16), renk, 0, 1.12, -0.34, 0, 0, 0, 0.29, 0.22, 0.46),
      p(yKutu(0.11, 0.04, 0.72, 0.015), koyu, 0, 1.32, -0.34),
      p(kure(14), renk, 0, 1.06, -0.96, 0.32, 0, 0, 0.25, 0.26, 0.38),
      p(yKutu(0.38, 0.1, 0.56, 0.04), renk, 0, 1.04, 1.02, 0.22, 0, 0),
      p(yKutu(0.44, 0.06, 0.34, 0.02), koyu, 0, 0.86, -1.04, -0.35, 0, 0),      // ön çamurluk
      p(yKutu(0.46, 0.12, 0.64, 0.04), koyu, 0, 0.68, -0.22)
    ], mBoya);

    // Krom ön amortisörler, gidon, motor bloğu, ikiz egzoz ve fren diskleri
    ekle([
      p(sil(10), 0, -0.14, 0.96, -0.94, 0.45, 0, 0, 0.04, 0.88, 0.04),
      p(sil(10), 0, 0.14, 0.96, -0.94, 0.45, 0, 0, 0.04, 0.88, 0.04),
      p(sil(10), 0, 0, 1.38, -0.72, 0, 0, PI / 2, 0.036, 1.04, 0.036),
      p(yKutu(0.36, 0.3, 0.58, 0.06), 0, 0, 0.56, 0.02),                        // motor bloğu
      p(sil(12), 0, 0.27, 0.54, 0.58, PI / 2 - 0.16, 0, 0, 0.072, 1.02, 0.072), // sağ egzoz
      p(sil(12), 0, -0.27, 0.54, 0.58, PI / 2 - 0.16, 0, 0, 0.072, 1.02, 0.072)
    ], mCelik);

    // Tinted spor rüzgar camı
    ekle([p(yKutu(0.36, 0.34, 0.05, 0.02), 0x232b31, 0, 1.34, -0.96, -0.68, 0, 0)], mCam, false);      // koyu füme cam

    // Yanan far & arka stop
    ekle([
      p(kure(12), 0xfff8cf, 0, 1.12, -1.26, 0, 0, 0, 0.15, 0.14, 0.08),
      p(yKutu(0.22, 0.08, 0.06, 0.02), 0xff2838, 0, 1.04, 1.28)
    ], mParlak, false);

    // Lastikler, sele, elcikler ve aynalar
    ekle([
      p(yKutu(0.36, 0.14, 0.86, 0.06), 0x171718, 0, 1.07, 0.44),
      p(kapsul(0.055, 0.18), 0x161617, -0.5, 1.38, -0.72, 0, 0, PI / 2),
      p(kapsul(0.055, 0.18), 0x161617, 0.5, 1.38, -0.72, 0, 0, PI / 2),
      p(kure(8), koyu, -0.44, 1.5, -0.78, 0, 0, 0, 0.085, 0.055, 0.045),
      p(kure(8), koyu, 0.44, 1.5, -0.78, 0, 0, 0, 0.085, 0.055, 0.045)
    ], mPlastik);
    for (const z of [-1.06, 1.0]) C.tekerTak(g, 0, 0.56, z, 0.56, 0.28, 0x8e9398);
    return g;
  }

  // Yoldaki yavaş kamyon (motor oyunu): gerçekçi kapalı kasa kamyon (beyaz kabin, gri kasa, koyu cam, siyah tampon, kauçuk lastik)
  const oyuncakKamyonGeo = () => birlestir([
    p(yKutu(1.56, 1.15, 1.34, 0.1), 0xdcdad4, 0, 0.96, -0.84),
    p(yKutu(1.6, 0.1, 0.36, 0.03), 0x2a2b2d, 0, 1.54, -1.36, 0.18, 0, 0),
    p(yKutu(1.4, 0.5, 0.92, 0.06), 0x1d2328, 0, 1.18, -1.1),
    p(yKutu(1.6, 0.42, 0.62, 0.05), 0x1d2328, 0, 1.18, -0.82),
    p(yKutu(1.66, 0.16, 0.22, 0.04), 0x1f2022, 0, 0.42, -1.56),
    p(yKutu(0.86, 0.3, 0.08, 0.02), 0x3a3c3f, 0, 0.68, -1.52),
    p(yKutu(0.3, 0.12, 0.06, 0.02), 0xeef0f2, -0.58, 0.68, -1.53),
    p(yKutu(0.3, 0.12, 0.06, 0.02), 0xeef0f2, 0.58, 0.68, -1.53),
    p(sil(8), 0x8e9297, 0.82, 1.3, -0.22, 0, 0, 0, 0.055, 1.25, 0.055),
    p(yKutu(0.1, 0.22, 0.12, 0.02), 0x1b1c1e, -0.88, 1.18, -1.12),
    p(yKutu(0.1, 0.22, 0.12, 0.02), 0x1b1c1e, 0.88, 1.18, -1.12),
    p(yKutu(1.7, 1.4, 2.1, 0.04), 0xc9cac6, 0, 1.08, 0.92),
    p(yKutu(1.72, 0.05, 2.12, 0.02), 0x9b9d9c, 0, 1.78, 0.92),
    p(yKutu(1.72, 0.12, 1.98, 0.02), 0x5a6a7a, 0, 1.02, 0.92),
    ...[-0.5, 0.5].map(x => p(yKutu(0.02, 1.3, 0.04, 0.006), 0x9b9d9c, x, 1.08, 1.98)),
    p(yKutu(1.68, 0.14, 0.2, 0.03), 0x1f2022, 0, 0.42, 2.0),
    p(yKutu(0.28, 0.1, 0.05, 0.015), 0xb51e1a, -0.62, 0.56, 1.99),
    p(yKutu(0.28, 0.1, 0.05, 0.015), 0xb51e1a, 0.62, 0.56, 1.99),
    ...[-1, 1].flatMap(sx => [-0.88, 1.28].flatMap(z => [
      p(sil(20), 0x19191b, sx * 0.78, 0.35, z, 0, 0, PI / 2, 0.35, 0.28, 0.35),
      p(sil(14), 0x8e9398, sx * 0.92, 0.35, z, 0, 0, PI / 2, 0.18, 0.06, 0.18),
      p(sil(10), 0x3a3d40, sx * 0.94, 0.35, z, 0, 0, PI / 2, 0.07, 0.07, 0.07)
    ]))
  ]);
  const trafikKoniGeo = () => birlestir([p(yKutu(0.84, 0.09, 0.84, 0.035), 0x1d1d1f, 0, 0.045, 0), p(koni(16), 0xd2541c, 0, 0.62, 0, 0, 0, 0, 0.3, 1.12, 0.3), p(sil(16), 0xd6d6d0, 0, 0.58, 0, 0, 0, 0, 0.19, 0.18, 0.19), p(sil(16), 0xd6d6d0, 0, 0.84, 0, 0, 0, 0, 0.115, 0.12, 0.115)]);

  // Yarış ve motorun ortak dış mekânı: çizgili çim zemin + yol kenarı süsleri (çam, elma ağacı, lamba, lastik bariyeri, ev, tabela, bayrak)
  let yolOrtak = null;
  function yolOrtakKur() {
    if (yolOrtak) return;
    const cim = gercekCimDoku(O.dokuYap, O.ZEMIN_EN / 8, O.ZEMIN_BOY / 8);      // gerçekçi çim (gercekci.js)
    const govde = (h, r = 0.3) => [
      p(sil(12), R.koyuAhsap, 0, h / 2, 0, 0, 0, 0, r, h, r),
      p(koni(10), 0x80502a, 0, 0.28, 0, 0, 0, 0, r * 1.75, 0.58, r * 1.75),
      p(kure(10), 0x3b9e4f, r * 1.1, 0.26, r * 0.7, 0, 0, 0, 0.36, 0.26, 0.34),
      p(kure(10), 0x4db862, -r * 0.9, 0.22, -r * 0.6, 0, 0, 0, 0.32, 0.22, 0.3)
    ];
    const cam = C.camAgacGeo(false);
    const agac = C.yaprakAgacGeo();
    const lamba = birlestir([
      p(sil(12), 0x495368, 0, 0.18, 0, 0, 0, 0, 0.38, 0.36, 0.38),
      p(sil(12), 0x5c6780, 0, 0.44, 0, 0, 0, 0, 0.24, 0.22, 0.24),
      p(sil(10), 0x6b7790, 0, 2.8, 0, 0, 0, 0, 0.1, 4.9, 0.1),
      p(simit(0.65, 0.08, PI, 14), 0x6b7790, 0.65, 5.15, 0, 0, 0, 0),
      p(koni(12), 0x495368, 1.3, 5.15, 0, 0, 0, 0, 0.42, 0.24, 0.42),
      p(kure(12), 0xfff5b8, 1.3, 4.86, 0, 0, 0, 0, 0.29, 0.34, 0.29)
    ]);
    const lastik = birlestir([
      ...[0, 1, 2].map(i => p(simit(0.64, 0.3, PI * 2, 22), [0x241f2e, R.beyaz, R.kirmizi][i], 0, 0.3 + i * 0.58, 0, PI / 2, 0, 0)),
      p(simit(0.64, 0.3, PI * 2, 22), R.kirmizi, 1.28, 0.3, 0.2, PI / 2, 0, 0),
      p(simit(0.64, 0.3, PI * 2, 22), R.beyaz, 1.28, 0.88, 0.2, PI / 2, 0, 0)
    ]);
    const evYap = duvarR => {
      const l = [];
      C.evL(l, 0, 0, 3.05, 2.2, 2.65, duvarR, 0x995d48);
      return birlestir(l);
    };
    const tabela = birlestir([
      p(sil(10), 0x6b7790, -0.95, 1.0, 0, 0, 0, 0, 0.075, 2.0, 0.075),
      p(sil(10), 0x6b7790, 0.95, 1.0, 0, 0, 0, 0, 0.075, 2.0, 0.075),
      p(yKutu(2.52, 1.02, 0.12, 0.05), R.sari, 0, 1.72, 0),
      p(yKutu(2.36, 0.86, 0.14, 0.04), R.beyaz, 0, 1.72, 0),
      ...[-0.75, 0, 0.75].map(q => p(koni(3), R.kirmizi, q, 1.72, 0.09, 0, 0, -PI / 2, 0.3, 0.52, 0.035))
    ]);
    const bayrak = birlestir([
      p(sil(10), R.gri, 0, 0.16, 0, 0, 0, 0, 0.28, 0.32, 0.28),
      p(sil(10), R.beyaz, 0, 2.5, 0, 0, 0, 0, 0.075, 5.0, 0.075),
      p(kure(10), R.sari, 0, 5.06, 0, 0, 0, 0, 0.16),
      p(yKutu(1.65, 0.96, 0.06, 0.025), CANLI[rast(8)], 0.86, 4.35, 0),
      p(yKutu(1.67, 0.22, 0.07, 0.015), R.beyaz, 0.86, 4.35, 0)
    ]);
    yolOrtak = { cim, sus: [cam, cam, agac, agac, lamba, lastik, evYap(0xd8d0c2), evYap(0xc4b29d), tabela, bayrak] };
  }

  // Yol oyunlarının (araba / motor, 1P ve 2P) ortak gerçekçi yolu: koyu asfalt (agrega taneleri, lastik izi), beyaz kenar ve kesik şerit çizgileri, beton bordür.
  // Doku boyu 8 birim; oyun kaydırırken offset.y = mesafe / 8.
  function gercekYol(ebeveyn, YARI, SERIT) {
    const yolDoku = O.dokuYap(512, 512, (c, w, h) => {
      const birim = w / (YARI * 2), img = c.createImageData(w, h);
      let t = 911; const r = () => (t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < w * h; i++) { const v = 52 + (r() - 0.5) * 22 + (r() < 0.04 ? 34 * r() : 0); img.data[i * 4] = v; img.data[i * 4 + 1] = v + 1; img.data[i * 4 + 2] = v + 3; img.data[i * 4 + 3] = 255; }
      c.putImageData(img, 0, 0);
      c.fillStyle = "rgba(10,10,12,.16)";      // şerit ortasında iki lastik izi
      for (const sx of SERIT) for (const d of [-0.55, 0.55]) c.fillRect((sx + d + YARI) * birim - 0.22 * birim, 0, 0.44 * birim, h);
      for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(20,20,22,${0.05 + r() * 0.08})`; c.beginPath(); c.ellipse(r() * w, r() * h, 6 + r() * 30, 4 + r() * 18, r() * 3, 0, 7); c.fill(); }      // yama ve leke
      c.fillStyle = "#d9d9d4";
      const cizgi = (x, en, kesik) => { if (kesik) c.fillRect(x - en / 2, h * 0.08, en, h * 0.42); else c.fillRect(x - en / 2, 0, en, h); };
      cizgi(0.32 * birim, 0.13 * birim, false); cizgi(w - 0.32 * birim, 0.13 * birim, false);
      for (let i = 1; i < SERIT.length; i++) cizgi((SERIT[i - 1] + SERIT[i]) / 2 * birim + w / 2, 0.1 * birim, true);
    }, 1, O.ZEMIN_BOY / 8);
    const yol = new THREE.Mesh(new THREE.PlaneGeometry(YARI * 2, O.ZEMIN_BOY), new THREE.MeshStandardMaterial({ map: yolDoku, roughness: 0.86, metalness: 0, envMapIntensity: 0.3 }));
    yol.rotation.x = -PI / 2; yol.position.set(0, 0.012, O.zeminZ); yol.receiveShadow = true; ebeveyn.add(yol);
    const bordur = [], bSeg = 4.0, bN = Math.ceil(O.ZEMIN_BOY / bSeg) + 4;
    for (let i = 0; i < bN; i++) {
      const cz = O.zeminZ - O.ZEMIN_BOY / 2 - bSeg * 2 + (i + 0.5) * bSeg, r = i % 2 ? 0x8f8f8b : 0x9a9a95;
      for (const s of [-1, 1]) bordur.push(p(yKutu(0.3, 0.14, bSeg - 0.03, 0.03), r, s * (YARI + 0.13), 0.07, cz));
    }
    const bordurAg = ag(bordur, false); ebeveyn.add(bordurAg);
    return { yolDoku, bordurAg };
  }
  // Yol trafiği: gerçekçi arabalar (gümüş, siyah, beyaz, antrasit) + motor oyunundaki yavaş kamyon
  const trafikGeo = () => ({ oto0: C.trafikAraba(0xa9adb2), oto1: C.trafikAraba(0x1b1c1f), oto2: C.trafikAraba(0xdcdcd8), oto3: C.trafikAraba(0x4a5360), koni: oyuncakKamyonGeo() });

  function yolOyunu(tur) {
    const araba = tur === "araba";
    const SERIT = araba ? [-3.6, -1.2, 1.2, 3.6] : [-2.6, 0, 2.6], YARI = araba ? 4.8 : 3.9, H0 = araba ? 15 : 19, H1 = araba ? 32 : 38;
    const TRAFIK = 5;       // trafiğin kendi hızı: hepsi aynı, böylece arkadan gelen dalga öndekine yetişip üç şeridi kapatamaz
    let grup, aracG, aracKiz, aracErkek, yolDoku, bordurAg, geo, trafik = [], x, direksiyon, hedefDir, hiz, sure, mesafe, can, dokunulmaz, sonraki, elmasSay;
    let kalpAg, kalpVar = false, kalpX = 0, kalpZ = 0, sonrakiKalp = KALP_ARALIK;   // sadece araba: her 500 puanda yolda bir kalp
    const havuz = {};
    const al = ad => { const h = havuz[ad] || (havuz[ad] = []); let m = h.pop(); if (!m) { m = O.nesneKopya(geo[ad]); grup.add(m); } m.visible = true; return m; };
    const birak = t => { t.ag.visible = false; havuz[t.ad].push(t.ag); };
    function ekle(ad, sx, z, h) {
      const m = al(ad), kn = ad === "koni"; m.position.set(sx, 0, z);
      trafik.push({ ag: m, ad, x: sx, z, hiz: h, bx: kn ? 1.15 : araba ? 1.55 : 1.1, bz: kn ? 2.2 : araba ? 2.6 : 2.3 });
    }
    function dalga(z) {
      // Her dalgada en az bir şerit (bos) hep açık; kolayda tek araç gelir
      const bos = rast(SERIT.length), n = Z().kolay ? 1 : 1 + (Math.random() < (Z().zor ? 0.55 : 0.45) ? 1 : 0), dolu = new Set();
      while (dolu.size < n) { const s = rast(SERIT.length); if (s !== bos) dolu.add(s); }
      for (const s of dolu) ekle(!araba && Math.random() < 0.4 ? "koni" : "oto" + rast(4), SERIT[s], z, TRAFIK);
      for (let k = 0; k < 5; k++) O.elmasEkle(SERIT[bos], 0.9, z + 10 - k * 2.4);
    }
    const skor = () => Math.floor(mesafe / 2) + elmasSay * O.ELMAS_PUAN;
    // Her 500 puanda yola bir kalp çıkar (önceki alınmadıysa o tur atlanır); alınca +1 can, en fazla KALP_MAKS
    function kalpGuncelle(dt, adim) {
      while (skor() >= sonrakiKalp) {
        if (!kalpVar) {
          const bos = SERIT.filter(sx => !trafik.some(t => t.x === sx && Math.abs(t.z + 70) < 12)), kaynak = bos.length ? bos : SERIT;
          kalpX = kaynak[rast(kaynak.length)]; kalpZ = -70; kalpVar = true; kalpAg.visible = true;
        }
        sonrakiKalp += KALP_ARALIK;
      }
      if (!kalpVar) return;
      kalpZ += adim - TRAFIK * dt;
      kalpAg.position.set(kalpX, 1.15 + Math.sin(O.zaman() * 4) * 0.12, kalpZ); kalpAg.rotation.y += dt * 2.6;
      if (Math.abs(kalpZ) < 1.7 && Math.abs(kalpX - x) < 1.5) {
        kalpVar = false; kalpAg.visible = false;
        if (can < KALP_MAKS) { can++; O.sagYaz(kalp(can)); }
        O.cal("kalp", 1); O.parAt(kalpX, 1.1, kalpZ, 12, 0xff4756, 4, 0.12);
      } else if (kalpZ > 12) { kalpVar = false; kalpAg.visible = false; }
    }
    function yerlestir() {
      const k = O.karakter(), t = O.zaman();
      aracG.position.set(x, Math.sin(t * 30) * 0.012, 0);
      aracG.rotation.set(0, -direksiyon * 0.2, araba ? -direksiyon * 0.04 : -direksiyon * 0.5);
      aracG.visible = dokunulmaz <= 0 || Math.floor(t * 12) % 2 === 0;
      O.durusSifir(D);
      if (araba) { D.lUst = D.rUst = 1.45; D.lAlt = D.rAlt = -1.3; D.lKolX = 1.15 - direksiyon * 0.4; D.rKolX = 1.15 + direksiyon * 0.4; D.lDirX = D.rDirX = 0.35; D.lKolZ = 0.12; D.rKolZ = -0.12; D.basY = -direksiyon * 0.25; }
      else { D.govdeX = -0.5; D.basX = 0.4; D.lUst = D.rUst = 1.0; D.lAlt = D.rAlt = -1.55; D.lKolX = D.rKolX = 1.2; D.lDirX = D.rDirX = 0.2; D.lKolZ = -0.2; D.rKolZ = 0.2; k.solKalca.rotation.z = -0.38; k.sagKalca.rotation.z = 0.38; }
      O.hPoz.set(x * 0.7, araba ? 3.3 : 3.0, araba ? 7.4 : 6.6); O.hBak.set(x * 0.7, 1.0, -8);
    }
    return {
      id: tur, ad: araba ? "Araba Yarışı" : "Motosiklet", elSerbest: true, elGerek: true,
      ipucu: araba ? "Yumruklarını direksiyon gibi tut ve çevir" : "Gidonu tut, vücudunu sağa-sola yatır",
      kur() {
        yolOrtakKur();
        grup = new THREE.Group(); sahne.add(grup);
        ({ yolDoku, bordurAg } = gercekYol(grup, YARI, SERIT));
        geo = trafikGeo();      // motor: koni yerine yavaş kamyon
        aracG = new THREE.Group(); grup.add(aracG);
        aracKiz = araba ? arabaYap(R.kirmizi) : motorYap(R.kirmizi);
        aracErkek = araba ? arabaYap(R.mavi) : motorYap(R.mavi);
        aracG.add(aracKiz, aracErkek);
        if (araba) { kalpAg = new THREE.Mesh(kalpGeo(), mGoz); kalpAg.castShadow = true; kalpAg.visible = false; grup.add(kalpAg); }
      },
      ac() {
        grup.visible = true; O.susGoster(true, yolOrtak.sus); O.zeminHarita(yolOrtak.cim, 0.95);
        for (const t of trafik) birak(t); trafik = []; O.elmasListe().length = 0;
        x = 0; direksiyon = hedefDir = 0; hiz = H0; sure = 0; mesafe = 0; can = 3; dokunulmaz = 0; elmasSay = 0; sonraki = 0;
        kalpVar = false; sonrakiKalp = KALP_ARALIK; if (kalpAg) kalpAg.visible = false;
        const kr = O.karakter(), erk = kr.tip === "erkek";
        aracKiz.visible = !erk; aracErkek.visible = erk;
        O.karakterTak(kr, aracG, 0, araba ? -0.05 : 0.4, araba ? 0.25 : 0.3, araba ? 0.8 : 0.85);
        dalga(-50); dalga(-78);
        O.solYaz("0"); O.sagYaz(kalp(3)); O.fov(60); yerlestir();
      },
      kapat() { grup.visible = false; if (kalpAg) kalpAg.visible = false; O.susGoster(false); O.zeminHarita(null); for (const t of trafik) birak(t); trafik = []; O.elmasListe().length = 0; },
      bekle() { dokunulmaz = 0; yerlestir(); },
      guncelle(dt) {
        const zr = Z(); sure += dt; const zor = Math.min(1, sure / 480); hiz = (H0 + (H1 - H0) * zor);
        const adim = hiz * dt; mesafe += adim; C.tekerDondur(aracKiz.visible ? aracKiz : aracErkek, -adim);
        O.sesDongu(araba ? "arabaMotor" : "motorMotor", 0.45, 0.85 + 0.45 * sinirla((hiz - H0) / (H1 - H0), 0, 1));
        if (!O.kameraKontrol()) { hedefDir = (O.tus.ArrowRight ? 1 : 0) - (O.tus.ArrowLeft ? 1 : 0); if (O.isaretci.basili) hedefDir = sinirla((O.isaretci.x - 0.5) * 3, -1, 1); }
        direksiyon += (hedefDir - direksiyon) * us(dt, araba ? 9 : 6);
        x = sinirla(x + direksiyon * (araba ? 7.5 : 8.5) * dt, -YARI + 0.9, YARI - 0.9);
        if (dokunulmaz > 0) dokunulmaz -= dt;
        if (mesafe >= sonraki) { dalga(-94); sonraki = mesafe + hiz * (2.1 - zor * 0.9) / zr.yogun; }
        for (let i = trafik.length - 1; i >= 0; i--) {
          const t = trafik[i]; t.z += (hiz - t.hiz) * dt; t.ag.position.z = t.z;
          let sil_ = t.z > 14;
          if (dokunulmaz <= 0 && Math.abs(t.z) < t.bz && Math.abs(t.x - x) < t.bx) {
            can--; dokunulmaz = 1.6; sil_ = true; O.cal("kaza"); O.sarsinti(0.4); O.flas(); O.parAt(x, 0.9, -1, 14, 0xffe066, 5, 0.13); O.sagYaz(kalp(can));
            if (can <= 0) { O.cal("kaybet"); O.bitir(skor(), { baslik: "Kaza!", satir: "💎 " + elmasSay }); return 0; }
          }
          if (sil_) { birak(t); trafik[i] = trafik[trafik.length - 1]; trafik.pop(); }
        }
        elmasSay += elmasTopla(e => { e.z += adim - TRAFIK * dt; return Math.abs(e.z) < 1.4 && Math.abs(e.x - x) < 1.2 ? 1 : e.z > 10 ? 2 : 0; });
        if (araba) kalpGuncelle(dt, adim);
        yolDoku.offset.y = (yolDoku.offset.y + adim / 8) % 1; yolOrtak.cim.offset.y = (yolOrtak.cim.offset.y + adim / 8) % 1;
        bordurAg.position.z = (bordurAg.position.z + adim) % 8;
        yerlestir(); O.fov(60 + zor * 8); O.solYaz(String(skor()));
        return adim;
      },
      poz(P) {
        const elVar = P.sol.g > 0.4 && P.sag.g > 0.4, has = O.has();
        const direk = elVar ? Math.atan2(P.sag.y - P.sol.y, (P.sag.x - P.sol.x) * P.oran) : 0;   // iki yumruğun çizgisi = direksiyon açısı
        const egri = (v, olum, us_) => { const d = sinirla(olu(v * has, olum), -1, 1); return Math.sign(d) * Math.pow(Math.abs(d), us_); };   // ortada ince, uçta tam
        if (araba) { if (elVar) hedefDir = O.direksiyon(P); return; }      // ortak direksiyon
        // Motor: omuz eğimi (yatış) ağırlıklı; küçük oynamalar sayılmaz (geniş ölü bölge, yumuşak eğri)
        hedefDir = O.yatis(P);      // motor: sağa sola yatmak yeter (ortak)
      },
      onizle() { this.ac(); dalga(-17); x = SERIT[1]; direksiyon = 0.35; yerlestir(); for (const t of trafik) t.ag.position.z = t.z; }
    };
  }

  // ===================================================================================================
  //  BOKS RINGI — yumruk at (kafa / karın), yüzünü kapatınca kalkan; rakipler giderek güçlenir
  // ===================================================================================================
  function boks() {
    let grup, eller, rakip, olcek = 1.2, r, can, skor, kalkan = false, oncekiKalkan = false;
    const Dr = O.yeniDurus();
    const yeniEl = x => ({ hazir: true, t: 0, bolge: "kafa", tur: "krose", x, y: 1.5, var: false, px: 0, py: 0, vx: 0, vy: 0, ustT: -9 });
    const el = [yeniEl(-0.6), yeniEl(0.6)];
    let ustSira = 0;
    const ara = () => Math.max(1.3, 3.3 - r.seviye * 0.3) * (0.7 + Math.random() * 0.6) / Z().yogun;
    const kafaY = () => 1.72 * olcek, karinY = () => 1.05 * olcek;
    function yeniRakip(seviye) {
      r = { seviye, can: 5 * seviye, maks: 5 * seviye, durum: "gir", t: 0, koruma: "ust", korumaT: 1.5, saldiriT: 0, sersem: 0, sersemBolge: "kafa", el: 0, vurdu: false };
      r.saldiriT = ara() + 0.5; olcek = Math.min(1.7, 1.2 + 0.08 * (seviye - 1));
      O.karakterTak(rakip, grup, 0, 0.14, -5, olcek, PI); eldivenTak(rakip);
      if (seviye > 1) O.durumYaz(O.t("Seviye") + " " + seviye + " — " + r.maks + " " + O.t("vuruş gerek"));
    }
    function yumruk(i, bolge, tur) {
      if (!r || r.durum === "ko" || r.durum === "gir" || el[i].t > 0) return;
      el[i].t = 0.3; el[i].bolge = bolge; el[i].tur = tur || "krose";
      const acik = r.durum !== "bekle" || (r.koruma === "ust") !== (bolge === "kafa"), y = bolge === "kafa" ? kafaY() : karinY();
      if (!acik) { O.cal("guard", 1); O.parAt(0, y, 0.6, 5, 0xcfd6e6, 2.5, 0.09); return; }
      r.can--; skor += 10; r.sersem = 0.3; r.sersemBolge = bolge;
      if (r.durum === "hazirlan") { r.durum = "bekle"; r.t = 0; r.saldiriT = ara() * 0.6; }     // yumruk rakibin saldırısını böler
      O.cal("yumruk", 1, bolge === "kafa" ? 1.1 : 0.9); O.parAt(0, y, 0.5, 9, 0xffe066, 4, 0.12);
      if (r.can <= 0) { r.durum = "ko"; r.t = 0; skor += 50 * r.seviye; can = Math.min(100, can + 25); O.cal("nakavt", 1); O.durumYaz("Nakavt! Sıradaki rakip geliyor"); }
    }
    function sahne_(dt) {
      // Oyuncunun eldivenleri (birinci şahıs)
      for (let i = 0; i < 2; i++) {
        const e = el[i], m = eller[i]; let tx = e.x, ty = e.y, tz = 2.2;
        if (kalkan) { tx = i ? 0.24 : -0.24; ty = 1.98; tz = 2.75; }
        if (e.t > 0) {       // vuruş: kroşede eldiven yandan kavis çizerek, yukarıdan vuruşta tepeden inerek rakibe gider
          e.t -= dt; const ilerleme = Math.min(1, (0.3 - e.t) / 0.3), k = Math.sin(ilerleme * PI), yay = ilerleme < 0.5 ? Math.sin(ilerleme * 2 * PI) : 0;
          tx = yaklas(tx, i ? 0.14 : -0.14, k) + (e.tur === "krose" ? (i ? 0.75 : -0.75) * yay : 0);
          ty = yaklas(ty, e.bolge === "kafa" ? kafaY() : karinY(), k) + (e.tur === "ust" ? 0.75 * yay : 0); tz = yaklas(tz, 0.85, k);
        }
        const k = us(dt, 24); m.position.x += (tx - m.position.x) * k; m.position.y += (ty - m.position.y) * k; m.position.z += (tz - m.position.z) * k;
      }
      // Rakip
      r.t += dt; O.durusSifir(Dr);
      const ust = r.koruma === "ust"; let ileri = 0;
      Dr.kalcaY = Math.sin(O.zaman() * 5) * 0.03 - 0.04; Dr.lUst = 0.25; Dr.rUst = -0.2; Dr.lAlt = -0.3; Dr.rAlt = -0.25;
      Dr.lKolX = Dr.rKolX = ust ? 1.1 : 0.4; Dr.lDirX = Dr.rDirX = ust ? 1.75 : 1.45; Dr.lKolZ = 0.25; Dr.rKolZ = -0.25;
      const kol = (xv, dv) => { if (r.el) { Dr.rKolX = xv; Dr.rDirX = dv; } else { Dr.lKolX = xv; Dr.lDirX = dv; } };
      if (r.durum === "gir") { rakip.kok.position.z = yaklas(rakip.kok.position.z, 0, us(dt, 4)); if (r.t > 1.1) { r.durum = "bekle"; r.t = 0; } }
      else if (r.durum === "bekle") {
        if ((r.korumaT -= dt) <= 0) { r.koruma = ust ? "alt" : "ust"; r.korumaT = 1.2 + Math.random() * 1.6; }
        if ((r.saldiriT -= dt) <= 0) { r.durum = "hazirlan"; r.t = 0; r.el = rast(2); O.cal("boksHazir", 0.8); }
      } else if (r.durum === "hazirlan") {       // kolunu geri çeker: şimdi kalkan zamanı
        kol(-0.7, 1.9); Dr.govdeY = (r.el ? -1 : 1) * 0.45; Dr.govdeX = 0.15;
        if (r.t > (Z().kolay ? 0.95 : Z().zor ? 0.5 : 0.6)) { r.durum = "vur"; r.t = 0; r.vurdu = false; }      // kolayda kalkan için daha çok zaman
      } else if (r.durum === "vur") {
        const k = Math.min(1, r.t / 0.12); kol(1.5, 0.05); Dr.govdeX = -0.4 * k; ileri = 0.9 * k;
        if (!r.vurdu && r.t > 0.1) {
          r.vurdu = true;
          if (kalkan) { O.cal("guard", 1); O.parAt(0, 1.95, 2.6, 8, 0xffffff, 3, 0.1); skor += 5; }
          else { can -= Math.round((8 + 2 * r.seviye) * Z().hasar); O.cal("yumruk", 1, 0.75); O.flas(); O.sarsinti(0.35); }
        }
        if (r.t > 0.38) { r.durum = "bekle"; r.t = 0; r.saldiriT = ara(); }
      } else if (r.durum === "ko") {
        rakip.kok.rotation.x = yaklas(rakip.kok.rotation.x, -1.45, us(dt, 7)); rakip.kok.position.y = yaklas(rakip.kok.position.y, 0.35, us(dt, 7));
        Dr.lKolZ = 1.2; Dr.rKolZ = -1.2; Dr.lKolX = Dr.rKolX = 0; Dr.lDirX = Dr.rDirX = 0.2;
        if (r.t > 1.9) yeniRakip(r.seviye + 1);
      }
      if (r.sersem > 0) { r.sersem -= dt; const k = Math.max(0, r.sersem / 0.3); if (r.sersemBolge === "kafa") { Dr.basX += 0.7 * k; Dr.govdeX += 0.25 * k; } else { Dr.govdeX -= 0.55 * k; Dr.basX -= 0.3 * k; } }
      if (r.durum !== "gir" && r.durum !== "ko") rakip.kok.position.z = ileri;
      O.durusUygula(rakip, Dr);
      O.hPoz.set(0, 2.0, 3.7); O.hBak.set(0, 1.7, 0);
    }
    return {
      id: "boks", baslaSes: "zil", ad: "Boks Ringi", elSerbest: true, elGerek: true, ipucu: "Kroşe at: yumruğunu yandan içeri savur. Yukarıdan indir = kafa. Yüzünü kapat = kalkan",
      kur() {
        grup = new THREE.Group(); sahne.add(grup);
        // Şampiyonluk boks ringi: katmanlı tuval, köşe yastıkları, halat gerdiricileri, ring eteği, üst ışık kafesi ve spotlar
        const l = [
          p(yKutu(10.8, 0.2, 10.8, 0.06), 0x2b3654, 0, 0.04, 0),
          p(yKutu(10.4, 0.14, 10.4, 0.05), 0x3b92f0, 0, 0.11, 0),
          p(yKutu(9.2, 0.025, 9.2, 0.008), 0x6cb8ff, 0, 0.185, 0),
          p(simit(1.5, 0.06, PI * 2, 32), R.beyaz, 0, 0.2, 0, PI / 2, 0, 0),
          p(simit(1.15, 0.04, PI * 2, 28), R.sari, 0, 0.202, 0, PI / 2, 0, 0),
          // Ring eteği kırmızı-beyaz şeritler
          p(yKutu(10.85, 0.08, 0.08, 0.02), R.kirmizi, 0, 0.11, -5.42),
          p(yKutu(0.08, 0.08, 10.85, 0.02), R.kirmizi, -5.42, 0.11, 0),
          p(yKutu(0.08, 0.08, 10.85, 0.02), R.kirmizi, 5.42, 0.11, 0)
        ];
        for (const sx of [-1, 1]) {
          const x = sx * 5.92;
          l.push(p(yKutu(1.1, 0.16, 1.35, 0.04), 0x434b62, x, 0.09, -3.07),
            p(yKutu(0.81, 0.47, 0.82, 0.06), sx < 0 ? 0xd63e45 : 0x276fd1, x, 0.25, -2.97),
            p(yKutu(0.82, 0.14, 0.84, 0.043), 0xf1ebd6, x, 0.56, -3.01),
            p(yKutu(0.18, 0.15, 0.34, 0.039), 0xf6dcb0, x - 0.18, 0.67, -2.89),
            p(sil(16), 0x1cc4cf, x + 0.18, 0.82, -3.1, 0, 0, 0, 0.12, 0.45, 0.12),
            p(sil(16), 0x203b5b, x + 0.18, 1.04, -3.1, 0, 0, 0, 0.091, 0.05, 0.091));
        }
        for (let i = 0; i < 12; i++) {
          l.push(p(yKutu(0.28, 0.041, 0.039, 0.01), 0xd0ddef, -3.85 + i * 0.7, 0.182, -4.44));
        }
        const cel = [], spot = [];
        for (const [a, b, renk] of [[-1, -1, R.kirmizi], [1, -1, R.mavi], [-1, 1, R.beyaz], [1, 1, R.beyaz]]) {
          l.push(
            p(sil(16), renk, a * 4.8, 1.38, b * 4.8, 0, 0, 0, 0.22, 2.7, 0.22),
            p(yKutu(0.38, 1.85, 0.38, 0.11), renk, a * 4.52, 1.55, b * 4.52, 0, PI / 4, 0)    // köşe koruma yastığı
          );
          cel.push(p(kure(12), 0, a * 4.8, 2.78, b * 4.8, 0, 0, 0, 0.25), p(sil(10), 0, a * 4.8, 4.1, b * 4.8, 0, 0, 0, 0.075, 2.8, 0.075));
        }
        // Üst stadyum ışık kafesi + parlak spot lambaları
        cel.push(
          p(yKutu(9.8, 0.18, 0.18, 0.04), 0, 0, 5.45, -4.8),
          p(yKutu(0.18, 0.18, 9.8, 0.04), 0, -4.8, 5.45, 0),
          p(yKutu(0.18, 0.18, 9.8, 0.04), 0, 4.8, 5.45, 0)
        );
        for (let i = -2; i <= 2; i++) {
          cel.push(p(yKutu(0.42, 0.24, 0.34, 0.06), 0, i * 1.9, 5.22, -4.75, 0.35, 0, 0));
          spot.push(p(kure(10), 0xfff8d6, i * 1.9, 5.16, -4.6, 0, 0, 0, 0.16, 0.12, 0.08));
        }
        for (let i = 0; i < 3; i++) {
          const y = 0.92 + i * 0.65, renk = [R.kirmizi, R.beyaz, R.mavi][i];
          l.push(
            p(sil(10), renk, 0, y, -4.8, 0, 0, PI / 2, 0.055, 9.6, 0.055),
            p(sil(10), renk, -4.8, y, 0, PI / 2, 0, 0, 0.055, 9.6, 0.055),
            p(sil(10), renk, 4.8, y, 0, PI / 2, 0, 0, 0.055, 9.6, 0.055)
          );
          for (const sx of [-4.45, 4.45]) cel.push(p(sil(8), 0, sx, y, -4.8, 0, 0, PI / 2, 0.075, 0.25, 0.075));
        }
        grup.add(ag(l), ag(cel, true, mCelik), ag(spot, false, mParlak));
        const g = buyukEldiven(R.mavi);
        eller = [0, 1].map(i => { const m = new THREE.Mesh(g, mBoya); m.rotation.set(-1.15, i ? PI : 0, 0); m.scale.setScalar(0.62); m.castShadow = true; grup.add(m); return m; });
      },
      ac() {
        grup.visible = true; O.karakter().kok.visible = false; rakip = O.kotu();
        can = 100; skor = 0; kalkan = oncekiKalkan = false;
        el.forEach((e, i) => { Object.assign(e, yeniEl(i ? 0.6 : -0.6)); eller[i].position.set(e.x, e.y, 2.2); });
        yeniRakip(1); O.fov(56); sahne_(0.001);
      },
      kapat() { grup.visible = false; },
      bekle(dt) { if (r && r.durum !== "ko") { r.saldiriT = 2; sahne_(dt); } },
      guncelle(dt) {
        if (!O.kameraKontrol()) kalkan = !!O.tus.ArrowDown;
        sahne_(dt);
        if (kalkan !== oncekiKalkan) { oncekiKalkan = kalkan; O.durumYaz(kalkan ? "🛡️ KALKAN" : ""); }
        O.solYaz(String(skor)); O.sagYaz("❤️ " + Math.max(0, can) + "   🥊 " + Math.max(0, r.can) + "/" + r.maks);
        if (can <= 0) { O.cal("kaybet"); O.bitir(skor, { baslik: "Nakavt oldun!", satir: O.t("Seviye") + " " + r.seviye }); }
        return 0;
      },
      poz(P, dt) {
        // Hızlar omuz genişliği/saniye cinsinden. İleri yumruk kamerada görünmediği için beklenmez:
        // sol yumruk sağa, sağ yumruk sola savrulursa kroşe; baş üstünden aşağı inerse kafaya vuruş.
        const gen = P.tgen, omuzY = (P.sol.sy + P.sag.sy) / 2, esik = 3.2 / O.has(), simdi = O.zaman(), d = Math.max(dt, 0.02); let yuzde = 0;
        [P.sol, P.sag].forEach((w, i) => {
          const e = el[i];
          if (w.g < 0.4) { e.var = false; return; }
          if (e.var) { e.vx += ((w.x - e.px) / d / gen - e.vx) * 0.6; e.vy += ((w.y - e.py) / d / (gen * P.oran) - e.vy) * 0.6; } else e.vx = e.vy = 0;
          e.var = true; e.px = w.x; e.py = w.y;
          e.x = (w.x - 0.5) * 3.0; e.y = 1.95 + (0.5 - w.y) * 1.4;
          if (w.y < P.by - 0.25 * gen * P.oran) e.ustT = simdi;                    // yumruk başın üstünde
          const iceri = i ? -e.vx : e.vx;
          if (e.hazir) {
            if (e.vy > esik && simdi - e.ustT < 0.6) { e.hazir = false; yumruk(i, "kafa", "ust"); }
            else if (iceri > esik) { e.hazir = false; yumruk(i, w.y < omuzY + 0.02 ? "kafa" : "karin", "krose"); }
          } else if (Math.max(iceri, e.vy) < esik * 0.4) e.hazir = true;
          // Kalkan: iki yumruk da burun hizasında ya da üstünde, yüze yakın ve duruyor
          if (Math.abs(w.x - P.bx) < gen * 0.9 && w.y < P.by + 0.12 * gen * P.oran && w.y > P.by - 1.2 * gen * P.oran && Math.hypot(e.vx, e.vy) < 2.5) yuzde++;
        });
        kalkan = yuzde === 2;
      },
      tus(k) { if (k === "ArrowLeft") yumruk(0, "kafa"); else if (k === "ArrowRight") yumruk(1, "kafa"); else if (k === "a") yumruk(0, "karin"); else if (k === "d") yumruk(1, "karin"); else if (k === "ArrowUp") yumruk(ustSira ^= 1, "kafa", "ust"); },
      dokun(x, y) { yumruk(x < 0.5 ? 0 : 1, y < 0.5 ? "kafa" : "karin"); },
      onizle() { this.ac(); r.durum = "bekle"; rakip.kok.position.z = 0; el[1].t = 0.13; el[1].bolge = "kafa"; sahne_(0.001); eller[1].position.set(0.2, kafaY() - 0.1, 1.2); eller[0].position.set(-0.75, 1.5, 2.2); }
    };
  }

  // ===================================================================================================
  //  DANS PİSTİ — öndeki oyuncak bir duruş gösterir, ritim bitmeden aynısını yap
  // ===================================================================================================
  // Pozlar pozlar.js'te (Şekil Duvarı ile ortak, bacaklı pozlar dahil); burada ön kol üst kola göre açıyla: L = ekranın solu (senin sol kolun)
  // Dans ayıcığı (1 ve 2 kişilik dans): bize dönük, kolları ayrı eklemli (kol.L / kol.R: omuz s, dirsek d)
  function ayiYap() {
    const g = new THREE.Group(), kol = {}, kahve = 0xb07a4a, kahveKoyu = 0x8f5f36, acik = 0xe8c49a, burun = 0x3a2418, papKoyu = 0xc42534;
    const agM = (parcalar, m = mDokuma) => { const a = new THREE.Mesh(birlestir(parcalar, m === mDokuma), m); a.castShadow = true; a.receiveShadow = true; return a; };
    const bp = [
      // Gövde, krem karın yaması, yuvarlak kuyruk
      p(kure(24), kahve, 0, 1.25, 0, 0, 0, 0, 0.75, 0.85, 0.65),
      p(kure(20), acik, 0, 1.2, 0.43, 0, 0, 0, 0.46, 0.56, 0.28),
      p(kure(12), kahve, 0, 0.72, -0.62, 0, 0, 0, 0.19, 0.18, 0.18),
      // Kafa, krem burunluk, yanak allıkları, kaşlar, yuvarlak kulaklar
      p(kure(26), kahve, 0, 2.35, 0, 0, 0, 0, 0.62, 0.58, 0.58),
      p(kure(18), acik, 0, 2.22, 0.5, 0, 0, 0, 0.28, 0.21, 0.19),
      p(kapsul(0.015, 0.08), burun, 0, 2.21, 0.675),
      p(simit(0.075, 0.018, PI, 14), burun, -0.075, 2.16, 0.645, 0, 0, PI),
      p(simit(0.075, 0.018, PI, 14), burun, 0.075, 2.16, 0.645, 0, 0, PI),
      // Kabarık kırmızı papyon: çift kıvrımlı kurdele, düğüm ve uçlar
      p(kure(14), R.kirmizi, -0.185, 1.85, 0.53, 0, -0.18, 0.15, 0.19, 0.12, 0.08),
      p(kure(14), R.kirmizi, 0.185, 1.85, 0.53, 0, 0.18, -0.15, 0.19, 0.12, 0.08),
      p(kure(8), papKoyu, -0.15, 1.85, 0.59, 0, -0.18, 0.15, 0.075, 0.036, 0.03),
      p(kure(8), papKoyu, 0.15, 1.85, 0.59, 0, 0.18, -0.15, 0.075, 0.036, 0.03),
      p(yKutu(0.11, 0.115, 0.095, 0.032), R.kirmizi, 0, 1.85, 0.555),
      p(yKutu(0.085, 0.15, 0.03, 0.01), R.kirmizi, -0.065, 1.72, 0.57, 0.22, 0, -0.26),
      p(yKutu(0.085, 0.15, 0.03, 0.01), R.kirmizi, 0.065, 1.72, 0.57, 0.22, 0, 0.26)
    ];
    for (const s of [-1, 1]) {
      bp.push(
        p(kure(14), kahve, s * 0.5, 2.86, 0, 0, 0, 0, 0.245, 0.245, 0.16),
        p(kure(12), acik, s * 0.5, 2.86, 0.095, 0, 0, 0, 0.14, 0.14, 0.09),
        p(kure(10), 0xf29ca3, s * 0.34, 2.3, 0.45, 0, s * 0.55, 0, 0.11, 0.075, 0.04),
        p(kapsul(0.022, 0.095), kahveKoyu, s * 0.21, 2.61, 0.47, 0, 0, PI / 2 - s * 0.2),
      );
    }
    g.add(agM(bp, mDokuma));
    // Bacaklar ayrı eklemli (kalçadan döner): bacaklı pozlarda açılır, kalkar, çömelir. bacak.L ekranın solundaki
    const bacak = {};
    for (const [y, s] of [["L", -1], ["R", 1]]) {
      const b = new THREE.Group(); b.position.set(s * 0.38, 0.72, 0.05);
      b.add(agM([      // bacak + öne uzanan ayak + 3 parmak; pati yastığı ayağın altında
        p(kure(16), kahve, 0, -0.32, 0, 0, 0, 0, 0.28, 0.38, 0.3),
        p(kure(14), kahve, 0, -0.61, 0.25, 0, 0, 0, 0.22, 0.12, 0.34),
        p(kure(10), kahve, -0.1, -0.61, 0.55, 0, 0, 0, 0.075, 0.07, 0.085),
        p(kure(10), kahve, 0, -0.6, 0.58, 0, 0, 0, 0.078, 0.072, 0.088),
        p(kure(10), kahve, 0.1, -0.61, 0.55, 0, 0, 0, 0.075, 0.07, 0.085),
        p(kure(12), acik, 0, -0.72, 0.25, 0, 0, 0, 0.17, 0.025, 0.26)
      ], mDokuma));
      g.add(b); bacak[y] = b;
    }
    // Parlak düğme gözler (çift ışık yansıması) ve parlak çikolata burun
    const gozP = [
      p(kure(14), burun, 0, 2.31, 0.67, 0, 0, 0, 0.105, 0.082, 0.072),
      p(kure(8), 0xffffff, 0.032, 2.34, 0.728, 0, 0, 0, 0.022, 0.015, 0.014)
    ];
    for (const s of [-1, 1]) {
      gozP.push(
        p(kure(14), 0x1a1422, s * 0.21, 2.48, 0.51, 0, 0, 0, 0.082, 0.086, 0.068),
        p(kure(8), 0xffffff, s * 0.21 + 0.026, 2.51, 0.568, 0, 0, 0, 0.024),
        p(kure(6), 0xffffff, s * 0.21 - 0.022, 2.455, 0.564, 0, 0, 0, 0.013)
      );
    }
    g.add(agM(gozP, mGoz));

    for (const y of ["L", "R"]) {
      const s = new THREE.Group(), d = new THREE.Group(), yon = y === "L" ? -1 : 1; s.position.set(yon * 0.68, 1.75, 0); d.position.y = -0.48;
      s.add(agM([p(kure(14), kahve, 0, -0.24, 0, 0, 0, 0, 0.21, 0.33, 0.21)], mDokuma));
      d.add(agM([
        p(kure(14), kahve, 0, -0.22, 0, 0, 0, 0, 0.19, 0.31, 0.19),
        p(kure(12), acik, 0, -0.44, 0.055, 0, 0, 0, 0.145, 0.135, 0.115),
        p(kure(8), acik, -0.075, -0.52, 0.1, 0, 0, 0, 0.042),
        p(kure(8), acik, 0, -0.54, 0.108, 0, 0, 0, 0.044),
        p(kure(8), acik, 0.075, -0.52, 0.1, 0, 0, 0, 0.042)
      ], mDokuma));
      s.add(d); g.add(s); kol[y] = { s, d };
    }
    return { g, kol, bacak };
  }

  // Ayıcığın bacakları hedef poza göre (b: yumuşatılmış yL yR kL kR c)
  function ayiBacak(bacak, b) {
    bacak.L.rotation.set(-1.2 * b.kL - 0.6 * b.c, 0, -0.5 * b.yL); bacak.R.rotation.set(-1.2 * b.kR - 0.6 * b.c, 0, 0.5 * b.yR);
  }

  function dans() {
    // Turlar: her tur dans şarkısı bir kez çalar. Tur boyunca hız artar; sonraki tur kaldığı hızdan, bir öncekinin 2 katı (3. turda 3 katı…) artışla devam eder.
    const TUR_ARTIS = 0.25, HIZ_MAKS = 2.7;
    let grup, karo, cubuk, ok, ayi, ayiKol, ayiBac, hedef, hedefIdx = -1, t, aralik, sure, can, skor, seri, enIyi, vurusNo, sonucT, tusla, tur, turT, turBas, hiz;
    const Dl = O.yeniDurus(), gos = { L: [0, 0], R: [0, 0] }, oyuncu = { var: false, L: [0, 0], R: [0, 0] }, renk = new THREE.Color();
    const bac = bacakYeni(), gosB = bacakYeni(), gosO = bacakYeni();      // oyuncunun ölçülen bacakları, ayıcığın ve oyuncağın gösterilen bacakları
    const bacakOran = () => !O.kameraKontrol() ? 0 : Z().kolay ? 0.12 : 0.15 + 0.45 * Math.min(1, (hiz - 1) / 1.7);      // bacaklı poz payı hızla artar
    function karoBoya() { for (let i = 0; i < 30; i++) karo.setColorAt(i, renk.set(CANLI[rast(8)]).multiplyScalar(0.55 + Math.random() * 0.45)); karo.instanceColor.needsUpdate = true; }
    function yeniPoz() { const i = pozSec(POZLAR, hedefIdx, bacakOran(), ayakGordu(bac)); hedefIdx = i; hedef = POZLAR[i]; t = 0; enIyi = 9; tusla = false; O.durumYaz(hedef.ad); }
    function hata() {      // oyuncunun kolları ile hedef arasındaki ortalama açı farkı
      if (!oyuncu.var) return 9;
      let e = 0;
      for (const y of ["L", "R"]) e += Math.abs(sar(oyuncu[y][0] - hedef[y][0])) + Math.abs(sar(oyuncu[y][1] - (hedef[y][0] + hedef[y][1])));
      return e / 4 + bacakHata(hedef, bac);
    }
    function sahne_(dt) {
      const zm = O.zaman(), vurus = aralik / 4, faz = (t % vurus) / vurus, zip = Math.abs(Math.sin(faz * PI));
      // Lider: hedef duruşa yumuşakça geçer, ritimle yaylanır (bize dönük olduğu için kolları aynalı)
      const k = us(dt, 9);
      for (const y of ["L", "R"]) for (let i = 0; i < 2; i++) gos[y][i] += ((hedef ? hedef[y][i] : 0) - gos[y][i]) * k;
      // Ayıcık bize dönük: ekranın solundaki kol (L) onun sağ koludur
      ayiKol.L.s.rotation.z = gos.L[0]; ayiKol.L.d.rotation.z = gos.L[1]; ayiKol.R.s.rotation.z = gos.R[0]; ayiKol.R.d.rotation.z = gos.R[1];
      bacakYumusat(gosB, hedef && hedef.B, k); ayiBacak(ayiBac, gosB); bacakYumusat(gosO, oyuncu.var && bac, k);
      ayi.position.y = 0.1 + zip * 0.1 - 0.25 * gosB.c; ayi.rotation.y = Math.sin(zm * 2) * 0.08;
      // Oyuncunun oyuncağı: senin kollarını ve bacaklarını taklit eder
      O.durusSifir(D);
      D.kalcaY = -0.05 * zip; D.lAlt = D.rAlt = -0.35 * zip; D.lUst = D.rUst = 0.18 * zip;
      if (oyuncu.var) { D.rKolZ = -oyuncu.L[0]; D.rDirZ = -sar(oyuncu.L[1] - oyuncu.L[0]); D.lKolZ = -oyuncu.R[0]; D.lDirZ = -sar(oyuncu.R[1] - oyuncu.R[0]); }      // bize dönük: ayna
      else { D.lKolZ = -0.2; D.rKolZ = 0.2; }
      bacakYaz(O.karakter(), D, gosO, true);
      cubuk.scale.x = Z().kolay ? 0.001 : Math.max(0.001, 1 - t / aralik);
      ok.position.y = 4.45 + Math.sin(zm * 4) * 0.12;
      O.hPoz.set(0, 2.75, 8.8); O.hBak.set(0, 1.95, 0);
    }
    return {
      id: "dans", ad: "Dans Pisti", elSerbest: true, elGerek: true, ipucu: "Sağdaki oyuncağın duruşunu taklit et — soldaki sensin",
      kur() {
        grup = new THREE.Group(); sahne.add(grup);
        karo = new THREE.InstancedMesh(yKutu(1.48, 0.08, 1.48, 0.025), new THREE.MeshStandardMaterial({ roughness: 0.22, metalness: 0.04, envMapIntensity: 0.95 }), 30);
        const m = new THREE.Matrix4();
        for (let i = 0; i < 30; i++) karo.setMatrixAt(i, m.makeTranslation((i % 6 - 2.5) * 1.55, 0.075, (Math.floor(i / 6) - 2) * 1.55));
        karo.receiveShadow = true; grup.add(karo); karoBoya();
        ({ g: ayi, kol: ayiKol, bacak: ayiBac } = ayiYap()); ayi.position.set(1.8, 0.12, 0); ayi.scale.setScalar(1.05); grup.add(ayi);      // örnek alınan ayıcık
        cubuk = new THREE.Mesh(yKutu(4, 0.22, 0.22, 0.08), new THREE.MeshBasicMaterial({ color: 0xffd23f })); cubuk.position.set(0, 0.25, 3.74); grup.add(cubuk);      // kalan süre çubuğu (pistin önünde)
        ok = ag([p(koni(12), R.sari, 0, 0, 0, 0, 0, PI, 0.3, 0.6, 0.3), p(simit(0.28, 0.045, PI * 2, 16), R.beyaz, 0, 0.32, 0, PI / 2, 0, 0)], false, mBoya); ok.position.set(1.8, 4.45, 0); grup.add(ok);
        // Sahne alt tabanı (karoların altında, Z-çakışması yok), dış çerçeve, ikiz hoparlörler, üst ışık kemeri ve disko topu
        const sah = [
          p(yKutu(9.8, 0.05, 8.2, 0.02), 0x241e36, 0, 0.025, 0.05),
          p(yKutu(9.8, 0.14, 0.26, 0.04), 0x2c2442, 0, 0.07, -3.95),
          p(yKutu(9.8, 0.14, 0.26, 0.04), 0x2c2442, 0, 0.07, 4.05),
          p(yKutu(0.26, 0.14, 8.2, 0.04), 0x2c2442, -4.82, 0.07, 0.05),
          p(yKutu(0.26, 0.14, 8.2, 0.04), 0x2c2442, 4.82, 0.07, 0.05),
          p(yKutu(4.24, 0.14, 0.16, 0.05), 0x2d2642, 0, 0.14, 3.68),
          p(simit(0.95, 0.075, PI * 2, 28), R.pembe, -1.8, 0.15, 0, PI / 2, 0, 0),
          p(simit(0.95, 0.075, PI * 2, 28), R.sari, 1.8, 0.15, 0, PI / 2, 0, 0)
        ];
        const hopC = [], spot = [];
        for (const sx of [-4.6, 4.6]) {
          sah.push(
            p(yKutu(1.25, 2.25, 1.1, 0.1), 0x2a243b, sx, 1.15, -2.9, 0, sx < 0 ? 0.25 : -0.25, 0),
            p(sil(18), 0x171321, sx + (sx < 0 ? 0.13 : -0.13), 0.78, -2.35, PI / 2, 0, sx < 0 ? -0.25 : 0.25, 0.42, 0.08, 0.42),
            p(sil(16), 0x171321, sx + (sx < 0 ? 0.13 : -0.13), 1.66, -2.35, PI / 2, 0, sx < 0 ? -0.25 : 0.25, 0.28, 0.08, 0.28)
          );
          hopC.push(
            p(simit(0.42, 0.04, PI * 2, 20), 0, sx + (sx < 0 ? 0.14 : -0.14), 0.78, -2.33, 0, sx < 0 ? 0.25 : -0.25, 0),
            p(simit(0.28, 0.035, PI * 2, 18), 0, sx + (sx < 0 ? 0.14 : -0.14), 1.66, -2.33, 0, sx < 0 ? 0.25 : -0.25, 0),
            p(sil(10), 0, sx, 2.75, -3.55, 0, 0, 0, 0.085, 5.5, 0.085)
          );
        }
        hopC.push(p(yKutu(9.4, 0.18, 0.18, 0.04), 0, 0, 5.45, -3.55), p(sil(8), 0, 0, 5.05, -2.6, 0, 0, 0, 0.03, 0.85, 0.03));
        for (let i = 0; i < 6; i++) {
          const lx = -3.5 + i * 1.4;
          hopC.push(p(sil(10), 0, lx, 5.24, -3.5, 0.35, 0, 0, 0.16, 0.28, 0.16));
          spot.push(p(kure(10), CANLI[i], lx, 5.1, -3.38, 0, 0, 0, 0.15));
        }
        const disko = new THREE.Mesh(new THREE.IcosahedronGeometry(0.48, 1), new THREE.MeshStandardMaterial({ color: 0xeaf4ff, roughness: 0.12, metalness: 0.95, flatShading: true, envMapIntensity: 1.8 }));
        disko.position.set(0, 4.55, -2.6); grup.add(disko);
        grup.add(ag(sah, false), ag(hopC, false, mCelik), ag(spot, false, mParlak));
      },
      ac() {
        grup.visible = true; O.karakterTak(O.karakter(), grup, -1.8, 0.1, 0, 1.6, PI);
        aralik = 2.7; sure = 0; can = 3; skor = 0; seri = 0; vurusNo = -1; tur = 1; turT = 0; turBas = 1; hiz = 1; sonucT = 0; hedef = null; hedefIdx = -1; t = 0; enIyi = 9; oyuncu.var = false;
        for (const y of ["L", "R"]) gos[y][0] = gos[y][1] = 0;
        Object.assign(gosB, bacakYeni()); Object.assign(gosO, bacakYeni());
        O.solYaz("0"); O.sagYaz(kalp(3)); O.fov(52); sahne_(0.001);
      },
      kapat() { grup.visible = false; bacakSifirla(O.karakter()); },
      bekle(dt) { hedef = null; t = 0; sahne_(dt); },
      guncelle(dt) {
        if (!hedef) yeniPoz();
        const zr = Z(), tol = sinirla(O.has(), 0.5, 2);
        if (sure === 0) O.muzikBastan();      // 1. tur şarkıyla birlikte başlar
        const turSure = O.muzikSure() || 47;
        sure += dt; t += dt; turT += dt;
        hiz = Math.min(HIZ_MAKS, turBas + TUR_ARTIS * tur * zr.rampa * Math.min(1, turT / turSure));
        if (turT >= turSure) {      // şarkı bitti: sonraki tur
          tur++; turBas = hiz; turT = 0; skor += 100 * (tur - 1); O.solYaz(String(skor)); O.muzikBastan();
          O.cal("seviye", 0.9); O.parAt(0, 3, 0, 40, 0xffe066, 7, 0.15); O.durumYaz("🎉 🎵 " + tur + " 🎵 🎉");
        }
        aralik = zr.kolay ? 2.7 : Math.max(1.0, 2.7 / hiz);
        const vurus = aralik / 4, no = Math.floor(sure / vurus);
        if (no !== vurusNo) { vurusNo = no; karoBoya(); }
        if (zr.kolay) {          // kolay: süre yok, doğru duruşu yapana kadar bekler
          if (t > 0.6 && (O.kameraKontrol() ? hata() < 0.85 * tol : tusla)) {
            skor += 20; seri++; O.cal("dogru", 0.8); O.solYaz(String(skor));
            yeniPoz(); O.durumYaz(O.t("⭐ Harika!") + "  →  " + O.t(hedef.ad));
          }
          sahne_(dt); return 0;
        }
        if (t > aralik * 0.5) enIyi = Math.min(enIyi, O.kameraKontrol() ? hata() : (tusla ? 0.7 : 9));
        if (t >= aralik) {        // ritim doldu: en iyi andaki benzerliğe bak
          if (enIyi < 0.5 * tol) { skor += 30 + Math.min(seri, 10) * 2; seri++; O.durumYaz("⭐ Harika!"); O.cal("dogru", 0.9); if (seri % 6 === 0 && can < 3) can++; }
          else if (enIyi < 0.85 * tol) { skor += 15; seri = 0; O.durumYaz("👍 İyi"); O.cal("dogru", 0.6, 0.92); }
          else { can--; seri = 0; O.durumYaz("Kaçtı!"); O.cal("yanlis", 0.9); O.flas(); }
          O.sagYaz(kalp(can)); O.solYaz(String(skor));
          if (can <= 0) { O.cal("kaybet"); O.bitir(skor, { baslik: "Ritim kaçtı!", satir: "" }); return 0; }
          const sonAd = hedef; yeniPoz(); sonucT = 0.6; O.durumYaz(O.t(enIyi < 0.5 * tol ? "⭐ Harika!" : enIyi < 0.85 * tol ? "👍 İyi" : "Kaçtı!") + "  →  " + O.t(hedef.ad));
        }
        sahne_(dt);
        return 0;
      },
      poz(P) {
        const kol = (w, h) => { h[0] = Math.atan2(w.ex - w.sx, (w.ey - w.sy) / P.oran); h[1] = Math.atan2(w.x - w.ex, (w.y - w.ey) / P.oran); };
        oyuncu.var = P.sol.g > 0.3 && P.sag.g > 0.3;
        kol(P.sol, oyuncu.L); kol(P.sag, oyuncu.R); bacakOlc(P, bac);
      },
      tus(k) { if (k === " " || k === "ArrowUp") tusla = true; },
      dokun() { tusla = true; },
      onizle() { this.ac(); hedef = POZLAR[3]; for (const y of ["L", "R"]) { gos[y][0] = hedef[y][0]; gos[y][1] = hedef[y][1]; } oyuncu.var = true; oyuncu.L = [-2.95, -2.95]; oyuncu.R = [1.57, 1.57]; t = aralik * 0.4; sahne_(0.001); hedef = null; }
    };
  }

  // ===================================================================================================
  //  KIR GEÇ — oyuncak ortada, sağında solunda nesneler havaya fırlar; elinle vur kır, bombaya dokunma
  // ===================================================================================================
  function kirma() {
    const OLCEK = 1.8, UZAT = 1.25, OMUZ_X = 0.33 * OLCEK, OMUZ_Y = 0.1 + (0.84 + 0.47) * OLCEK, KOL1 = 0.3 * OLCEK * UZAT, KOL2 = 0.27 * OLCEK * UZAT;
    const MENZIL = 1.9, VURUS = 0.95;                 // nesne omuzdan bu kadar uzakta belirir; eldiven bu kadar yaklaşınca kırılır
    const SAAT = [8, 9, 10, 11, 12, 1, 2, 3, 4];      // 5-6-7 yok: gövdeye/bacaklara denk gelmesin
    const mSaydamCam = new THREE.MeshPhysicalMaterial({
      vertexColors: true, roughness: 0.06, metalness: 0.04, transparent: true, opacity: 0.44,
      clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.85, depthWrite: false, side: THREE.DoubleSide
    });
    const TUR = [
      { ses: "saksiKir", renk: 0xd9723f, parcaRenk: [0xd9723c, 0xb85424, 0x5c3e26, R.yesil, R.pembe], camParca: false, yap: null },
      { ses: "bardakKir", renk: 0xd9f3ff, parcaRenk: [0xe6f8ff, 0xfbfbfb, R.kirmizi, 0xa83214], camParca: true, yap: null },
      { ses: "surahiKir", renk: 0x8be4ff, parcaRenk: [0xdcf6ff, 0x6fd8ff, R.turkuaz, 0xeefbff], camParca: true, yap: null },
      { ses: "kutuKir", renk: 0xdba463, parcaRenk: [0xdba463, 0xb87b3f, 0x8c5729, 0x5e6775], camParca: false, yap: null }
    ];
    let grup, bomba, nesneler = [], kiriklar = [], can, skor, seri, sure, sayac;
    const havuz = [], kirikHavuz = [], dolu = {}, kol = [{ a: -0.2, b: 0, x: 0, y: 0 }, { a: 0.2, b: 0, x: 0, y: 0 }], hedefKol = [{ a: -0.2, b: 0 }, { a: 0.2, b: 0 }];
    function yer(saat) {       // saat konumu → dünyadaki yer: o taraftaki omuzdan MENZIL kadar uzak (kolu iyice uzatmak gerekir)
      const aci = saat % 12 * PI / 6, yon = saat === 12 ? 0 : saat < 6 ? 1 : -1, m = MENZIL * (0.96 + Math.random() * 0.08);
      if (!yon) return { x: 0, y: OMUZ_Y + Math.sqrt(m * m - OMUZ_X * OMUZ_X) };
      return { x: yon * OMUZ_X + Math.sin(aci) * m, y: OMUZ_Y + Math.cos(aci) * m };
    }
    const uzak = q => Math.hypot(q.x - kol[0].x, q.y - kol[0].y) > 1.15 && Math.hypot(q.x - kol[1].x, q.y - kol[1].y) > 1.15;
    function modelKur(hedef, turIdx, bmb) {
      while (hedef.children.length) hedef.remove(hedef.children[0]);
      if (bmb) {
        const bm = new THREE.Mesh(bomba, mPlastik); bm.castShadow = true; hedef.add(bm);
        return;
      }
      const u = TUR[turIdx].yap();
      hedef.add(u);
    }
    function belir() {
      const bos = SAAT.filter(s => !dolu[s]); if (!bos.length) return null;
      let saat = bos[rast(bos.length)], q = yer(saat);
      for (let d = 0; d < 5 && !uzak(q); d++) { saat = bos[rast(bos.length)]; q = yer(saat); }      // elin zaten durduğu yerde belirmesin
      const zr = Z(), zs = sure * zr.rampa, bmb = Math.random() < (zr.kolay ? 0.06 : Math.min(0.3, 0.14 + zs * 0.002)), turIdx = rast(TUR.length), tur = TUR[turIdx];
      const m = havuz.pop() || (() => { const a = new THREE.Group(); grup.add(a); return a; })();
      modelKur(m, turIdx, bmb);
      m.visible = true; m.position.set(q.x, q.y, 0.6); m.rotation.set(0, 0, 0); m.scale.setScalar(0.01);
      dolu[saat] = true;
      const n = { ag: m, bmb, turIdx, ses: tur.ses, renk: bmb ? 0x555a66 : tur.renk, x: q.x, y: q.y, saat, t: 0, omur: Math.max(1.3, 2.7 - zs * 0.012) * (zr.kolay ? 1.6 : 1), faz: Math.random() * 6 };
      nesneler.push(n); return n;
    }
    function kirikSac(n) {
      const tur = TUR[n.turIdx], adet = n.turIdx === 3 ? 12 : 14;
      for (let i = 0; i < adet; i++) {
        const pm = kirikHavuz.pop() || (() => { const a = new THREE.Mesh(tur.parcaGeolar[0], mPlastik); a.castShadow = true; grup.add(a); return a; })();
        pm.geometry = tur.parcaGeolar[i % tur.parcaGeolar.length];
        pm.material = (tur.camParca && (i % tur.parcaGeolar.length) < 2) ? mSaydamCam : mPlastik;
        pm.visible = true;
        pm.position.set(n.x + (Math.random() - 0.5) * 0.35, n.y + (Math.random() - 0.5) * 0.35, 0.6 + (Math.random() - 0.5) * 0.25);
        pm.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
        const s = (n.turIdx === 3 ? 0.85 : 0.75) + Math.random() * 0.65;
        pm.scale.setScalar(s);
        const aci = Math.random() * PI * 2, yatayHiz = 1.4 + Math.random() * 2.8;
        kiriklar.push({
          ag: pm, s,
          vx: Math.cos(aci) * yatayHiz,
          vy: 1.6 + Math.random() * 3.1,
          vz: Math.sin(aci) * yatayHiz * 0.65 + (Math.random() - 0.5) * 0.8,
          vrx: (Math.random() - 0.5) * 14, vry: (Math.random() - 0.5) * 14, vrz: (Math.random() - 0.5) * 14,
          t: 0, omur: 1.25 + Math.random() * 0.45
        });
      }
    }
    function temizle() {
      for (const n of nesneler) { n.ag.visible = false; havuz.push(n.ag); } nesneler = [];
      for (const p0 of kiriklar) { p0.ag.visible = false; kirikHavuz.push(p0.ag); } kiriklar = [];
      for (const s of SAAT) dolu[s] = false;
    }
    function sahne_(dt) {
      const k = us(dt, 20);
      for (let i = 0; i < 2; i++) {
        kol[i].a += sar(hedefKol[i].a - kol[i].a) * k; kol[i].b += (hedefKol[i].b - kol[i].b) * k;
        const yon = i ? 1 : -1, a = kol[i].a, ab = a + kol[i].b;       // eldivenin dünyadaki yeri = oyuncağın gerçek kolu
        kol[i].x = yon * OMUZ_X + KOL1 * Math.sin(a) + KOL2 * Math.sin(ab); kol[i].y = OMUZ_Y - KOL1 * Math.cos(a) - KOL2 * Math.cos(ab);
      }
      O.durusSifir(D);
      D.rKolZ = -kol[0].a; D.rDirZ = -kol[0].b; D.lKolZ = -kol[1].a; D.lDirZ = -kol[1].b;      // bize dönük: ekranın solundaki kol oyuncağın sağ kolu
      D.kalcaY = Math.sin(O.zaman() * 4) * 0.02; D.lUst = 0.12; D.rUst = -0.08;
      O.hPoz.set(0, 3.2, 9.6); O.hBak.set(0, 2.75, 0);
    }
    return {
      id: "kirma", ad: "Yumrukla Kır", elSerbest: true, elGerek: true, ipucu: "Beliren nesneye uzan ve yumrukla kır. Bombaya dokunma!",
      kur() {
        grup = new THREE.Group(); sahne.add(grup);
        // Alt podyum + halkalı sahne halısı
        grup.add(ag([
          p(sil(28), 0x8f5bff, 0, 0.05, 0, 0, 0, 0, 2.35, 0.1, 2.35),
          p(simit(2.35, 0.06, PI * 2, 32), R.sari, 0, 0.1, 0, PI / 2, 0, 0),
          p(sil(24), 0xa87cff, 0, 0.095, 0, 0, 0, 0, 1.65, 0.03, 1.65)
        ], false));

        // 0) Detaylı çiçekli terracotta saksı: kademeli gövde, krem şerit, toprak+taşlar, damarlı yapraklar ve katmanlı papatya
        const saksiProf = [[0.001, -0.4], [0.28, -0.4], [0.29, -0.34], [0.43, 0.23], [0.47, 0.25], [0.51, 0.27], [0.52, 0.42], [0.44, 0.42], [0.42, 0.34]];
        const saksiGeo = new THREE.LatheGeometry(saksiProf.map(a => new THREE.Vector2(a[0], a[1])), 24);
        const cicekP = [
          p(saksiGeo, 0xd9723c),
          p(simit(0.495, 0.026, PI * 2, 24), 0xc05e2b, 0, 0.34, 0, PI / 2, 0, 0),
          p(simit(0.36, 0.018, PI * 2, 22), R.krem, 0, -0.05, 0, PI / 2, 0, 0),
          p(simit(0.33, 0.014, PI * 2, 22), 0xb85222, 0, -0.17, 0, PI / 2, 0, 0),
          p(sil(18), 0x563822, 0, 0.36, 0, 0, 0, 0, 0.41, 0.07, 0.41),
          p(kure(8), 0x7d6552, -0.18, 0.4, 0.14, 0, 0, 0, 0.06, 0.035, 0.05),
          p(kure(8), 0x6b5342, 0.16, 0.4, -0.1, 0, 0, 0, 0.05, 0.03, 0.05),
          p(kapsul(0.028, 0.56), 0x35a24d, 0, 0.68, 0),
          p(kapsul(0.018, 0.22), 0x35a24d, 0.09, 0.72, 0, 0, 0, -0.45),
          p(kure(12), R.yesil, -0.18, 0.62, 0.02, 0.1, 0.2, 0.6, 0.13, 0.25, 0.045),
          p(kure(12), R.yesil, 0.18, 0.57, -0.02, -0.1, -0.2, -0.65, 0.13, 0.24, 0.045),
          p(kure(10), 0x5ae07d, -0.12, 0.78, -0.04, 0, 0, 0.45, 0.09, 0.16, 0.035),
          p(kure(12), R.sari, 0, 0.99, 0.03, 0, 0, 0, 0.125, 0.125, 0.08),
          p(kure(10), 0xffa62b, 0, 0.99, 0.07, 0, 0, 0, 0.075, 0.075, 0.045)
        ];
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * PI * 2;
          cicekP.push(p(kure(10), i % 2 ? 0xff7eb3 : R.pembe, Math.cos(a) * 0.2, 0.99 + Math.sin(a) * 0.2, 0.01, 0, 0, a, 0.115, 0.072, 0.04));
        }
        cicekP.push(p(kure(8), 0xff9ec7, 0.2, 0.84, 0.02, 0, 0, -0.3, 0.065, 0.085, 0.065));
        const saksigeo = birlestir(cicekP);
        TUR[0].yap = () => { const m = new THREE.Mesh(saksigeo, mPlastik); m.castShadow = true; return m; };

        // 1) Klasik saydam Türk çay bardağı + altın yaldızlı kırmızı-beyaz çay tabağı + demli çay + kaşık
        const bardakProf = [[0.001, -0.26], [0.22, -0.26], [0.24, -0.22], [0.29, -0.06], [0.21, 0.12], [0.25, 0.34], [0.29, 0.48], [0.275, 0.48], [0.23, 0.33], [0.19, 0.12], [0.265, -0.06], [0.21, -0.2], [0.001, -0.2]];
        const bardakCamGeo = birlestir([
          p(new THREE.LatheGeometry(bardakProf.map(a => new THREE.Vector2(a[0], a[1])), 26), 0xe6f8ff),
          p(simit(0.282, 0.014, PI * 2, 26), 0xffffff, 0, 0.48, 0, PI / 2, 0, 0)
        ]);
        const cayProf = [[0.001, -0.2], [0.21, -0.2], [0.262, -0.06], [0.188, 0.12], [0.225, 0.31], [0.001, 0.31]];
        const tabakProf = [[0.001, -0.33], [0.24, -0.33], [0.36, -0.3], [0.54, -0.22], [0.56, -0.2], [0.53, -0.19], [0.35, -0.27], [0.22, -0.29], [0.001, -0.29]];
        const bardakIcGeo = birlestir([
          p(new THREE.LatheGeometry(cayProf.map(a => new THREE.Vector2(a[0], a[1])), 22), 0xa82a0c),
          p(sil(20), 0xc94218, 0, 0.315, 0, 0, 0, 0, 0.225, 0.015, 0.225),
          p(new THREE.LatheGeometry(tabakProf.map(a => new THREE.Vector2(a[0], a[1])), 28), R.beyaz),
          p(simit(0.545, 0.016, PI * 2, 28), R.kirmizi, 0, -0.205, 0, PI / 2, 0, 0),
          p(simit(0.41, 0.012, PI * 2, 24), R.kirmizi, 0, -0.245, 0, PI / 2, 0, 0),
          p(simit(0.25, 0.012, PI * 2, 20), R.sari, 0, -0.285, 0, PI / 2, 0, 0)
        ]);
        const kasikGeo = birlestir([
          p(kapsul(0.014, 0.62), 0xdce4f0, 0.13, 0.28, 0.02, 0, 0, -0.25),
          p(kure(10), 0xeef4ff, 0.22, 0.59, 0.02, 0, 0, -0.25, 0.036, 0.022, 0.018),
          p(kure(8), 0xdce4f0, 0.05, -0.04, 0.02, 0, 0, -0.25, 0.042, 0.06, 0.015)
        ]);
        TUR[1].yap = () => {
          const g = new THREE.Group();
          const ic = new THREE.Mesh(bardakIcGeo, mBoya); ic.castShadow = true;
          const ks = new THREE.Mesh(kasikGeo, mCelik); ks.castShadow = true;
          const cam = new THREE.Mesh(bardakCamGeo, mSaydamCam);
          g.add(ic, ks, cam); return g;
        };

        // 2) Saydam cam sürahi: ince belli gövde, kulp, dökme ağzı, içinde berrak su + buz ve turkuaz kapak
        const surahiProf = [[0.001, -0.44], [0.36, -0.44], [0.41, -0.38], [0.43, -0.14], [0.27, 0.2], [0.25, 0.36], [0.31, 0.45], [0.29, 0.45], [0.23, 0.36], [0.25, 0.2], [0.4, -0.14], [0.37, -0.37], [0.001, -0.37]];
        const surahiCamGeo = birlestir([
          p(new THREE.LatheGeometry(surahiProf.map(a => new THREE.Vector2(a[0], a[1])), 24), 0xdcf6ff),
          p(simit(0.24, 0.04, PI * 1.15, 18), 0xdcf6ff, 0.28, 0.07, 0, 0, 0, -1.65),
          p(koni(12), 0xdcf6ff, -0.28, 0.44, 0, 0, 0, 0.85, 0.08, 0.14, 0.06)
        ]);
        const suProf = [[0.001, -0.37], [0.365, -0.37], [0.395, -0.14], [0.31, 0.08], [0.001, 0.08]];
        const surahiIcGeo = birlestir([
          p(new THREE.LatheGeometry(suProf.map(a => new THREE.Vector2(a[0], a[1])), 20), 0x5ed4ff),
          p(sil(20), 0x8ae5ff, 0, 0.085, 0, 0, 0, 0, 0.31, 0.015, 0.31),
          p(yKutu(0.11, 0.11, 0.11, 0.025), 0xeefbff, -0.1, 0.04, 0.06, 0.3, 0.5, 0.2),
          p(yKutu(0.1, 0.1, 0.1, 0.02), 0xeefbff, 0.1, 0.02, -0.05, -0.2, 0.4, -0.3),
          p(sil(18), R.turkuaz, 0, 0.46, 0, 0, 0, 0, 0.31, 0.09, 0.31),
          p(kure(12), R.sari, 0, 0.54, 0, 0, 0, 0, 0.08, 0.07, 0.08)
        ]);
        TUR[2].yap = () => {
          const g = new THREE.Group();
          const ic = new THREE.Mesh(surahiIcGeo, mBoya); ic.castShadow = true;
          const cam = new THREE.Mesh(surahiCamGeo, mSaydamCam);
          g.add(ic, cam); return g;
        };

        // 3) Detaylı ahşap tahta kutu (sandık): çıtalı çerçeve, yatay kalaslar, çapraz destek ve metal çiviler
        const b = 0.88, d = 0.44, tahtaP = [
          p(yKutu(b - 0.08, b - 0.08, b - 0.08, 0.02), 0x8a5428, 0, 0, 0)
        ];
        for (let i = 0; i < 4; i++) {
          const a = i * PI / 2, sn = Math.sin(a), cs = Math.cos(a);
          // 3 yatay ahşap kalas
          for (let k = -1; k <= 1; k++) {
            tahtaP.push(p(yKutu(b - 0.14, 0.22, 0.055, 0.012), k === 0 ? 0xdba463 : 0xc98f4d, sn * (d - 0.015), k * 0.24, cs * (d - 0.015), 0, a, 0));
          }
          // Köşe dikey çıtalar & üst-alt yatay çerçeve
          tahtaP.push(
            p(yKutu(0.11, b, 0.08, 0.015), 0xb87b3f, sn * d + cs * (d - 0.055), 0, cs * d - sn * (d - 0.055), 0, a, 0),
            p(yKutu(0.11, b, 0.08, 0.015), 0xb87b3f, sn * d - cs * (d - 0.055), 0, cs * d + sn * (d - 0.055), 0, a, 0),
            p(yKutu(b, 0.1, 0.085, 0.015), 0xa86c33, sn * d, d - 0.05, cs * d, 0, a, 0),
            p(yKutu(b, 0.1, 0.085, 0.015), 0xa86c33, sn * d, -d + 0.05, cs * d, 0, a, 0),
            // Çapraz destek tahtası
            p(yKutu(b * 0.96, 0.095, 0.05, 0.012), 0xd49b56, sn * (d + 0.012), 0, cs * (d + 0.012), 0, a, i % 2 ? 0.72 : -0.72)
          );
          // Köşe metal çiviler
          for (const sx of [-0.36, 0.36]) for (const sy of [-0.36, 0.36]) {
            tahtaP.push(p(kure(6), 0x4b5563, sn * (d + 0.045) + cs * sx, sy, cs * (d + 0.045) - sn * sx, 0, 0, 0, 0.028));
          }
        }
        // Üst kapak kalasları
        for (let k = -1; k <= 1; k++) tahtaP.push(p(yKutu(b - 0.04, 0.06, 0.24, 0.012), k === 0 ? 0xdba463 : 0xc98f4d, 0, d, k * 0.28));
        const kutuGeo = birlestir(tahtaP);
        TUR[3].yap = () => { const m = new THREE.Mesh(kutuGeo, mPlastik); m.castShadow = true; return m; };

        // Kırık parça geometrileri (her türün renk paletine göre)
        const parcaKalipCam = (rnk) => birlestir([
          p(koni(3), rnk, 0, 0, 0, 0.4, 0.2, 0.6, 0.16, 0.28, 0.035)
        ]);
        const parcaKalipTas = (rnk) => birlestir([
          p(yKutu(0.22, 0.16, 0.055, 0.015), rnk, 0, 0, 0, 0.2, 0.3, 0.4)
        ]);
        const parcaKalipTahta = (rnk) => birlestir([
          p(yKutu(0.32, 0.09, 0.05, 0.01), rnk, 0, 0, 0, 0.1, 0.2, 0.1)
        ]);
        TUR[0].parcaGeolar = TUR[0].parcaRenk.map(rnk => parcaKalipTas(rnk));
        TUR[1].parcaGeolar = TUR[1].parcaRenk.map((rnk, idx) => idx < 2 ? parcaKalipCam(rnk) : parcaKalipTas(rnk));
        TUR[2].parcaGeolar = TUR[2].parcaRenk.map((rnk, idx) => idx < 2 ? parcaKalipCam(rnk) : parcaKalipTas(rnk));
        TUR[3].parcaGeolar = TUR[3].parcaRenk.map(rnk => parcaKalipTahta(rnk));

        bomba = bombaGeo();
      },
      ac() {
        grup.visible = true; temizle();
        const k = O.karakter(); O.karakterTak(k, grup, 0, 0.1, 0, OLCEK, PI);
        k.solOmuz.scale.setScalar(UZAT); k.sagOmuz.scale.setScalar(UZAT); eldivenTak(k, 1.5);       // uzun kollar, iri eldivenler
        can = 3; skor = 0; seri = 0; sure = 0; sayac = 1;
        hedefKol[0].a = -0.2; hedefKol[1].a = 0.2; hedefKol[0].b = hedefKol[1].b = 0;
        O.solYaz("0"); O.sagYaz(kalp(3)); O.fov(52); sahne_(1);
      },
      kapat() { grup.visible = false; temizle(); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        sure += dt; const zm = O.zaman(), vurus = VURUS * sinirla(O.has(), 0.6, 1.6);
        if (!O.kameraKontrol()) {     // işaretçi: o taraftaki kol işaretçiye uzanır
          const yariY = 9.6 * Math.tan(26 * PI / 180), px = (O.isaretci.x - 0.5) * 2 * yariY * O.kamera.aspect, py = 2.85 + (0.5 - O.isaretci.y) * 2 * yariY, i = px < 0 ? 0 : 1, yon = i ? 1 : -1;
          hedefKol[i].a = Math.atan2(px - yon * OMUZ_X, -(py - OMUZ_Y)); hedefKol[i].b = 0; hedefKol[1 - i].a = -yon * 0.2; hedefKol[1 - i].b = 0;
        }
        sahne_(dt);
        if ((sayac -= dt) <= 0) { sayac = Math.max(0.55, 1.45 - sure * Z().rampa * 0.01) / Z().yogun; if (nesneler.length < 4) belir(); }
        for (let i = nesneler.length - 1; i >= 0; i--) {
          const n = nesneler[i]; n.t += dt;
          const kalan = n.omur - n.t, b = Math.min(1, n.t / 0.18) * Math.min(1, Math.max(0, kalan) / 0.18);       // belirirken büyür, süresi dolunca küçülür
          n.ag.scale.setScalar(Math.max(0.01, b) * (1 + Math.sin(zm * 6 + n.faz) * 0.04)); n.ag.rotation.z = Math.sin(zm * 2.5 + n.faz) * 0.25; n.ag.position.y = n.y + Math.sin(zm * 3 + n.faz) * 0.06;
          let bitti = kalan <= 0;
          if (bitti && !n.bmb) seri = 0;
          if (!bitti && n.t > 0.3) for (let e = 0; e < 2 && !bitti; e++) if (Math.hypot(n.x - kol[e].x, n.y - kol[e].y) < vurus) {
            bitti = true;
            if (n.bmb) { can--; seri = 0; O.cal("patlama"); O.flas(); O.sarsinti(0.45); O.parAt(n.x, n.y, 0.65, 16, 0xff7b1c, 6, 0.15); O.parAt(n.x, n.y, 0.65, 8, 0x2a2233, 5, 0.13); O.sagYaz(kalp(can)); }
            else { seri++; skor += 10 + Math.min(10, Math.floor(seri / 3)) * 2; O.cal(n.ses, 0.8, 0.92 + Math.random() * 0.18); kirikSac(n); O.parAt(n.x, n.y, 0.65, 5, 0xffffff, 3.6, 0.08); }
          }
          if (bitti) { dolu[n.saat] = false; n.ag.visible = false; havuz.push(n.ag); nesneler[i] = nesneler[nesneler.length - 1]; nesneler.pop(); }
        }
        // Yere saçılan 3D kırık parçaları güncelle
        for (let i = kiriklar.length - 1; i >= 0; i--) {
          const p0 = kiriklar[i]; p0.t += dt;
          p0.vy -= 17.5 * dt;
          p0.ag.position.x += p0.vx * dt;
          p0.ag.position.y += p0.vy * dt;
          p0.ag.position.z += p0.vz * dt;
          p0.ag.rotation.x += p0.vrx * dt; p0.ag.rotation.y += p0.vry * dt; p0.ag.rotation.z += p0.vrz * dt;
          if (p0.ag.position.y < 0.09) {
            p0.ag.position.y = 0.09;
            if (p0.vy < -0.5) { p0.vy = -p0.vy * 0.34; p0.vx *= 0.62; p0.vz *= 0.62; p0.vrx *= 0.45; p0.vry *= 0.45; p0.vrz *= 0.45; }
            else { p0.vy = 0; p0.vx *= 0.85; p0.vz *= 0.85; p0.vrx = p0.vry = p0.vrz = 0; }
          }
          const kalan = p0.omur - p0.t;
          if (kalan < 0.35) p0.ag.scale.setScalar(Math.max(0.01, p0.s * (kalan / 0.35)));
          if (kalan <= 0) { p0.ag.visible = false; kirikHavuz.push(p0.ag); kiriklar[i] = kiriklar[kiriklar.length - 1]; kiriklar.pop(); }
        }
        O.solYaz(String(skor));
        if (can <= 0) { O.cal("kaybet"); O.bitir(skor, { baslik: "Bum!", satir: "" }); }
        return 0;
      },
      poz(P) {
        const oku = (w, h) => { const a = Math.atan2(w.ex - w.sx, (w.ey - w.sy) / P.oran); h.a = a; h.b = w.g > 0.3 ? sar(Math.atan2(w.x - w.ex, (w.y - w.ey) / P.oran) - a) : 0; };
        oku(P.sol, hedefKol[0]); oku(P.sag, hedefKol[1]);
      },
      onizle() {
        this.ac(); hedefKol[0].a = -2.1; hedefKol[1].a = 1.2; sahne_(1); sure = 0;
        for (let i = 0; i < 4; i++) { const n = belir(); if (n) { n.ag.scale.setScalar(1); modelKur(n.ag, i, i === 3); n.bmb = i === 3; } }
      }
    };
  }

  // ===================================================================================================
  //  2 KİŞİLİK: OYUNCAK YARIŞ ve GAZLI MOTOR — geniş yolda iki araç, aynı trafik; aradaki mesafe açıldıkça kamera yükselir
  // ===================================================================================================
  function yolIkili(tur) {
    const araba = tur === "araba", SERIT = araba ? [-6, -3.6, -1.2, 1.2, 3.6, 6] : [-5.2, -2.6, 0, 2.6, 5.2], YARI = araba ? 7.2 : 6.5, TRAFIK = 5;
    let yolDoku, bordurAg;
    const geo = trafikGeo();
    const olu_ = (v, e) => Math.abs(v) < e ? 0 : (v - Math.sign(v) * e) / (1 - e);
    const egri = (v, o, u) => { const d = sinirla(olu_(v * O.has(), o), -1, 1); return Math.sign(d) * Math.pow(Math.abs(d), u); };
    return yarisIkili(O, {
      id: tur + "2", esi: tur, ad: araba ? "Araba Yarışı" : "Motosiklet", elGerek: true, yari: YARI, bitis: araba ? 1400 : 1600, hiz0: araba ? 15 : 19, hiz1: araba ? 30 : 36,
      yanHiz: araba ? 7.5 : 8.5, donusYum: araba ? 9 : 6, kamY: 7.2, kamZ: 9.5, geo, dongu: araba ? "arabaMotor" : "motorMotor", kaza: "kaza",
      ipucu: araba ? "İkiniz de yumruklarınızı direksiyon gibi tutup çevirin" : "İkiniz de gidonu tutup vücudunuzu yatırın",
      kur(g) {
        yolOrtakKur();
        ({ yolDoku, bordurAg } = gercekYol(g, YARI, SERIT));
      },
      ac() { O.susGoster(true, yolOrtak.sus, YARI - 3.4); O.zeminHarita(yolOrtak.cim, 0.95); },      // geniş yol: evler / ağaçlar yolun dışında kalsın
      kapat() { O.susGoster(false); O.zeminHarita(null); },
      kaydir(adim) { yolDoku.offset.y = (yolDoku.offset.y + adim / 8) % 1; yolOrtak.cim.offset.y = (yolOrtak.cim.offset.y + adim / 8) % 1; bordurAg.position.z = (bordurAg.position.z + adim) % 8; },
      aracYap(g, i) { g.add(araba ? arabaYap(O.boya(i)) : motorYap(O.boya(i))); },
      karakterBagla(a, k) { O.karakterTak(k, a, 0, araba ? -0.05 : 0.4, araba ? 0.25 : 0.3, araba ? 0.8 : 0.85); },
      aracDurus(a, s, t, dt) { C.tekerDondur(a.children[0], -s.v * dt); a.position.y = Math.sin(t * 30) * 0.012; a.rotation.set(0, -s.yon * 0.2, araba ? -s.yon * 0.04 : -s.yon * 0.5); },
      durus(Dd, s, k) {
        if (araba) { Dd.lUst = Dd.rUst = 1.45; Dd.lAlt = Dd.rAlt = -1.3; Dd.lKolX = 1.15 - s.yon * 0.4; Dd.rKolX = 1.15 + s.yon * 0.4; Dd.lDirX = Dd.rDirX = 0.35; Dd.lKolZ = 0.12; Dd.rKolZ = -0.12; Dd.basY = -s.yon * 0.25; }
        else { Dd.govdeX = -0.5; Dd.basX = 0.4; Dd.lUst = Dd.rUst = 1.0; Dd.lAlt = Dd.rAlt = -1.55; Dd.lKolX = Dd.rKolX = 1.2; Dd.lDirX = Dd.rDirX = 0.2; Dd.lKolZ = -0.2; Dd.rKolZ = 0.2; k.solKalca.rotation.z = -0.38; k.sagKalca.rotation.z = 0.38; }
      },
      dalga(z, ekle) {      // en az iki şerit hep açık (iki araç da geçebilsin)
        const n = Z().kolay ? 1 : 2, dolu = new Set();
        while (dolu.size < n) dolu.add(rast(SERIT.length));
        for (const s of dolu) { const kn = !araba && Math.random() < 0.4; ekle(kn ? "koni" : "oto" + rast(4), SERIT[s], z, { hiz: TRAFIK, bx: kn ? 1.15 : araba ? 1.55 : 1.1, bz: kn ? 2.2 : araba ? 2.6 : 2.3 }); }
        const bos = SERIT.map((x, i) => i).filter(i => !dolu.has(i));
        for (const b of bos.slice(0, 2)) for (let k = 0; k < 4; k++) O.elmasEkle(SERIT[b], 0.9, z + 10 - k * 2.4);
      },
      girdi(H) {
        const elVar = H.sol.g > 0.4 && H.sag.g > 0.4, direk = elVar ? Math.atan2(H.sag.y - H.sol.y, (H.sag.x - H.sol.x) * H.oran) : 0;
        if (araba) return elVar ? O.direksiyon(H) : 0;      // ortak direksiyon
        return O.yatis(H);      // motor: sağa sola yatmak yeter (ortak)
      }
    });
  }

  // ===================================================================================================
  //  2 KİŞİLİK: DANS PİSTİ — ortada ayıcık duruş gösterir; solda Ponçik, sağda Zıpır onu taklit eder. Çok tutan kazanır
  // ===================================================================================================
  function dansIkili() {
    const TUR = 20;
    let grup, karo, ayi, ayiKol, ayiBac, hedef = null, hedefIdx = -1, t, aralik, sure, vurusNo, tur_, puan = [0, 0], enIyi = [9, 9], bitti;
    const gos = { L: [0, 0], R: [0, 0] }, oyuncu = [{ var: false, L: [0, 0], R: [0, 0] }, { var: false, L: [0, 0], R: [0, 0] }], renk = new THREE.Color(), D2 = O.yeniDurus();
    const bac = [bacakYeni(), bacakYeni()], gosO = [bacakYeni(), bacakYeni()], gosB = bacakYeni();      // ikinizin bacakları, oyuncakların ve ayıcığın bacakları
    function yeniPoz() {      // bacaklı poz payı turlar ilerledikçe artar; ikinizin de ayağı görünmüyorsa sadece çömelme gelir
      const oran = !O.kameraKontrol() ? 0 : Z().kolay ? 0.12 : 0.15 + 0.45 * Math.min(1, tur_ / TUR);
      const i = pozSec(POZLAR, hedefIdx, oran, ayakGordu(bac[0]) && ayakGordu(bac[1])); hedefIdx = i; hedef = POZLAR[i]; t = 0; enIyi = [9, 9]; O.durumYaz("🧸 " + O.t(hedef.ad)); }
    function hata(o, i) { if (!o.var || !hedef) return 9; let e = 0; for (const y of ["L", "R"]) e += Math.abs(sar(o[y][0] - hedef[y][0])) + Math.abs(sar(o[y][1] - (hedef[y][0] + hedef[y][1]))); return e / 4 + bacakHata(hedef, bac[i]); }
    function sahne_(dt) {
      const zm = O.zaman(), vurus = aralik / 4, faz = (t % vurus) / vurus, zip = Math.abs(Math.sin(faz * PI)), k = us(dt, 9);
      for (const y of ["L", "R"]) for (let i = 0; i < 2; i++) gos[y][i] += ((hedef ? hedef[y][i] : 0) - gos[y][i]) * k;
      // ayıcık bize dönük: ekranın solundaki kol (L) onun sağ koludur
      ayiKol.L.s.rotation.z = gos.L[0]; ayiKol.L.d.rotation.z = gos.L[1]; ayiKol.R.s.rotation.z = gos.R[0]; ayiKol.R.d.rotation.z = gos.R[1];
      bacakYumusat(gosB, hedef && hedef.B, k); ayiBacak(ayiBac, gosB);
      ayi.position.y = 0.1 + zip * 0.1 - 0.3 * gosB.c; ayi.rotation.y = Math.sin(zm * 2) * 0.08;
      const ks = O.oyuncular();
      [O.D, D2].forEach((Dd, i) => {
        const o = oyuncu[i]; O.durusSifir(Dd); Dd.kalcaY = -0.05 * zip; Dd.lAlt = Dd.rAlt = -0.35 * zip; Dd.lUst = Dd.rUst = 0.18 * zip;
        if (o.var) { Dd.rKolZ = -o.L[0]; Dd.rDirZ = -sar(o.L[1] - o.L[0]); Dd.lKolZ = -o.R[0]; Dd.lDirZ = -sar(o.R[1] - o.R[0]); } else { Dd.lKolZ = -0.2; Dd.rKolZ = 0.2; }
        bacakYumusat(gosO[i], o.var && bac[i], k); bacakYaz(ks[i], Dd, gosO[i], true);
      });
      O.durusUygula(ks[1], D2);
      O.hPoz.set(0, 3.0, 10.5); O.hBak.set(0, 1.9, 0);
    }
    return {
      id: "dans2", esi: "dans", ad: "Dans Pisti", ikiKisi: true, elSerbest: true, elGerek: true, ipucu: "Ortadaki ayıcığın duruşunu ikiniz de taklit edin!",
      kur() {
        grup = new THREE.Group(); grup.visible = false; sahne.add(grup);
        karo = new THREE.InstancedMesh(yKutu(1.48, 0.08, 1.48, 0.025), new THREE.MeshStandardMaterial({ roughness: 0.22, metalness: 0.04, envMapIntensity: 0.95 }), 42);
        const m = new THREE.Matrix4(); for (let i = 0; i < 42; i++) karo.setMatrixAt(i, m.makeTranslation((i % 7 - 3) * 1.55, 0.075, (Math.floor(i / 7) - 2.5) * 1.55));
        karo.receiveShadow = true; grup.add(karo);
        ({ g: ayi, kol: ayiKol, bacak: ayiBac } = ayiYap()); ayi.position.set(0, 0.12, -1.3); ayi.scale.setScalar(1.25); grup.add(ayi);
        const sah = [
          p(yKutu(11.4, 0.05, 9.8, 0.02), 0x241e36, 0, 0.025, 0),
          p(yKutu(11.4, 0.14, 0.26, 0.04), 0x2c2442, 0, 0.07, -4.82),
          p(yKutu(11.4, 0.14, 0.26, 0.04), 0x2c2442, 0, 0.07, 4.82),
          p(yKutu(0.26, 0.14, 9.8, 0.04), 0x2c2442, -5.62, 0.07, 0),
          p(yKutu(0.26, 0.14, 9.8, 0.04), 0x2c2442, 5.62, 0.07, 0),
          p(simit(0.95, 0.075, PI * 2, 28), R.pembe, -3.1, 0.15, 0.4, PI / 2, 0, 0),
          p(simit(0.95, 0.075, PI * 2, 28), R.mavi, 3.1, 0.15, 0.4, PI / 2, 0, 0),
          p(simit(1.2, 0.085, PI * 2, 28), R.sari, 0, 0.15, -1.3, PI / 2, 0, 0)
        ];
        const hopC = [], spot = [];
        for (const sx of [-5.4, 5.4]) {
          sah.push(p(yKutu(1.3, 2.35, 1.1, 0.1), 0x2a243b, sx, 1.2, -3.6, 0, sx < 0 ? 0.25 : -0.25, 0));
          hopC.push(p(sil(10), 0, sx, 2.9, -4.2, 0, 0, 0, 0.085, 5.8, 0.085));
        }
        hopC.push(p(yKutu(11.0, 0.18, 0.18, 0.04), 0, 0, 5.75, -4.2), p(sil(8), 0, 0, 5.3, -2.5, 0, 0, 0, 0.03, 0.9, 0.03));
        for (let i = 0; i < 7; i++) {
          const lx = -4.2 + i * 1.4;
          hopC.push(p(sil(10), 0, lx, 5.52, -4.15, 0.35, 0, 0, 0.16, 0.28, 0.16));
          spot.push(p(kure(10), CANLI[i % 8], lx, 5.38, -4.03, 0, 0, 0, 0.15));
        }
        const disko = new THREE.Mesh(new THREE.IcosahedronGeometry(0.52, 1), new THREE.MeshStandardMaterial({ color: 0xeaf4ff, roughness: 0.12, metalness: 0.95, flatShading: true, envMapIntensity: 1.8 }));
        disko.position.set(0, 4.78, -2.5); grup.add(disko);
        grup.add(ag(sah, false), ag(hopC, false, mCelik), ag(spot, false, mParlak));
      },
      ac() {
        grup.visible = true; const ks = O.oyuncular();
        O.karakterTak(ks[0], grup, -3.1, 0.1, 0.4, 1.5, PI); O.karakterTak(ks[1], grup, 3.1, 0.1, 0.4, 1.5, PI);
        aralik = Z().kolay ? 3.2 : 2.7; sure = 0; vurusNo = -1; tur_ = 0; puan = [0, 0]; hedef = null; hedefIdx = -1; t = 0; bitti = false; oyuncu.forEach(o => { o.var = false; });
        for (const y of ["L", "R"]) gos[y][0] = gos[y][1] = 0;
        Object.assign(gosB, bacakYeni()); gosO.forEach(g => Object.assign(g, bacakYeni()));
        for (let i = 0; i < 42; i++) karo.setColorAt(i, renk.set(CANLI[rast(8)])); karo.instanceColor.needsUpdate = true;
        O.solYaz(O.oyuncuAdlari[0] + " 0"); O.sagYaz(O.oyuncuAdlari[1] + " 0"); O.fov(54); sahne_(0.001);
      },
      kapat() { grup.visible = false; O.oyuncular().forEach(bacakSifirla); },
      bekle(dt) { hedef = null; t = 0; sahne_(dt); },
      guncelle(dt) {
        if (bitti) { sahne_(dt); return 0; }
        if (!hedef) yeniPoz();
        const zr = Z(), tol = sinirla(O.has(), 0.5, 2);
        sure += dt; t += dt; aralik = zr.kolay ? 3.2 : Math.max(zr.zor ? 1.6 : 1.9, 2.7 - sure * 0.01 * zr.rampa);
        const vurus = aralik / 4, no = Math.floor(sure / vurus);
        if (no !== vurusNo) { vurusNo = no; if (no % 4 === 0) { for (let i = 0; i < 42; i++) karo.setColorAt(i, renk.set(CANLI[rast(8)]).multiplyScalar(0.55 + Math.random() * 0.45)); karo.instanceColor.needsUpdate = true; } }
        if (t > aralik * 0.45) oyuncu.forEach((o, i) => { enIyi[i] = Math.min(enIyi[i], hata(o, i)); });
        if (t >= aralik) {
          const sonuc = enIyi.map(e => e < 0.5 * tol ? 30 : e < 0.85 * tol ? 15 : 0);
          puan[0] += sonuc[0]; puan[1] += sonuc[1];
          const isim = O.oyuncuAdlari, y = sonuc.map((s, i) => isim[i] + (s >= 30 ? " ⭐" : s ? " 👍" : " ✗")).join("   ");
          if (sonuc[0] || sonuc[1]) O.cal("dogru", 0.8); else O.cal("yanlis", 0.8);
          O.solYaz(O.oyuncuAdlari[0] + " " + puan[0]); O.sagYaz(O.oyuncuAdlari[1] + " " + puan[1]); tur_++;
          if (tur_ >= TUR) {
            bitti = true; const k = puan[0] === puan[1] ? -1 : puan[0] > puan[1] ? 0 : 1;
            O.cal("kazan"); O.parAt(0, 3, 0, 40, 0xffe066, 7, 0.15);
            setTimeout(() => { if (grup.visible) O.bitir(Math.max(...puan), { baslik: k < 0 ? "🤝 " + O.t("Berabere!") : "🏆 " + isim[k] + " " + O.t("kazandı!"), satir: O.oyuncuAdlari[0] + " " + puan[0] + "  •  " + O.oyuncuAdlari[1] + " " + puan[1] }); }, 1500);
            sahne_(dt); return 0;
          }
          yeniPoz(); O.durumYaz(y + "   →   🧸 " + O.t(hedef.ad));
        }
        sahne_(dt); return 0;
      },
      poz(P) {
        const kol = (w, h, Hh) => { h[0] = Math.atan2(w.ex - w.sx, (w.ey - w.sy) / Hh.oran); h[1] = Math.atan2(w.x - w.ex, (w.y - w.ey) / Hh.oran); };
        O.ikiP().forEach((H, i) => { const o = oyuncu[i]; o.var = H.var && H.sol.g > 0.3 && H.sag.g > 0.3; if (o.var) { kol(H.sol, o.L, H); kol(H.sag, o.R, H); } bacakOlc(H, bac[i]); });
      },
      onizle() { this.ac(); hedef = POZLAR[1]; for (const y of ["L", "R"]) { gos[y][0] = hedef[y][0]; gos[y][1] = hedef[y][1]; } oyuncu[0].var = oyuncu[1].var = true; oyuncu[0].L = [-1.5, -1.5]; oyuncu[0].R = [1.6, 1.6]; oyuncu[1].L = [-2.9, -2.9]; oyuncu[1].R = [1.5, 1.5]; sahne_(0.001); }
    };
  }

  return [yolOyunu("araba"), yolOyunu("motor"), boks(), dans(), kirma(), yolIkili("araba"), yolIkili("motor"), dansIkili()];
}
