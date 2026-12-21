import { dekorRast, dekorMalzeme, sirtlar } from "./manzara-dekoru.js";
// Kamera Oyunu — OKÇU
// Taş kale kulesinin tepesinde, bize dönük durur; kolları bizim kollarımızın aynasıdır. İki yandan istilacıların
// sıcak hava balonları, zeplinleri ve planörleri kaleye doğru gelir. Bir kolunu yaya uzat (nişan: kolun açısı), öbür elinle kirişi
// göğsüne doğru çek (ne kadar çekersen o kadar güçlü), bırak: ok yay çizerek uçar. Kuleye değen düşman can götürür.
// Düşmanlar, oklar ve efektler tek veri tabanlı sistemle havuzdan yönetilir (oyun sırasında yeni nesne yok).
import efektYap from "./efekt.js";
export default function okcuKur(O, Y) {
  const { Z, THREE, R, PI, p, kure, sil, koni, kapsul, simit, yKutu, mPlastik, mBoya, mParlak, mCelik, rast, sinirla, yaklas } = O;
  const { kolAci, kolYumusat, kolYaz, Pz, agac, cam, us, sar, ag, grupYap, kalp } = Y;
  const T = s => O.t(s);
  let yamacDoku;
  const FX = efektYap(O);
  const G = 9.8, TH = 3.4, S = 1.35, KULE_R = 1.55;      // yerçekimi, kule yüksekliği, oyuncak ölçeği, kulenin vuruş yarıçapı

  // ---------------------------------- DÜŞMAN TÜRLERİ (tek tablo) ----------------------------------
  //  can: kaç okta düşer, hiz: birim/sn, r: vuruş yarıçapı, y: uçuş yüksekliği aralığı, oran: gelme olasılığı
  const TUR = {
    balon: { can: 2, hiz: 1.35, r: 0.78, cy: 0.55, y: [4.2, 8.2], puan: 20, oran: 0.46 },
    zeplin: { can: 3, hiz: 0.95, r: 1.05, cy: 0, y: [7.2, 9.2], puan: 45, oran: 0.2 },
    planor: { can: 1, hiz: 2.5, r: 0.62, cy: 0.05, y: [3.2, 7.5], puan: 30, oran: 0.24 },
    altin: { can: 1, hiz: 1.6, r: 0.62, cy: 0.5, y: [0, 0], puan: 60, oran: 0.1, dost: true }
  };
  // ---------------------------------- ÖZELLİKLER (altın / hediye balondan çıkar, süreli; tek tablo) ----------------------------------
  //  sure: saniye. Aynı özellik yeniden gelirse süresi tazelenir. Etkileri ok atışında / okun uçuşunda / düşman hızında okunur.
  const OZELLIK = {
    uclu: { ad: "Üçlü Ok", ikon: "🏹", sure: 45, renk: "#ffd23f" },
    delici: { ad: "Delici Ok", ikon: "🗡️", sure: 40, renk: "#c9d1dc" },
    atesli: { ad: "Ateşli Ok", ikon: "🔥", sure: 35, renk: "#ff6a2a", isik: 0xff5a1a },
    buzlu: { ad: "Buzlu Ok", ikon: "❄️", sure: 40, renk: "#7fd8ff", isik: 0x4fc3ff },
    patlayan: { ad: "Patlayan Ok", ikon: "💣", sure: 30, renk: "#ff4756", isik: 0xff2a3a },
    gudumlu: { ad: "Güdümlü Ok", ikon: "🎯", sure: 30, renk: "#ff8ad8" },
    guclu: { ad: "Süper Yay", ikon: "💪", sure: 45, renk: "#ffb13b" },
    yavas: { ad: "Düşman Yavaşlatma", ikon: "🐢", sure: 45, renk: "#6fdc6f" },
    zaman: { ad: "Zaman Yavaşlatma", ikon: "⏳", sure: 30, renk: "#b48cff" },
    kalkan: { ad: "Kale Kalkanı", ikon: "🛡️", sure: 60, renk: "#5fb8ff" }
  };
  const ILK_SIRA = ["balon", "balon", "planor", "zeplin"];

  // ---------------------------------- MODELLER (detaylı oyuncak 3D) ----------------------------------
  // Detaylı kötü oyuncak goblin: sivri kulaklar, parlak gözler, çatık kaşlar, minik dişli sırıtma, pilot başlığı/gözlüğü ve küçük kollar
  const goblin = (l, x, y, z, s, gozluk = false) => {
    l.push(
      // Gövde + yakalı atkı + iki yana açık küçük kollar
      p(kapsul(0.11 * s, 0.14 * s), 0x5c368c, x, y - 0.23 * s, z),
      p(simit(0.12 * s, 0.032 * s, PI * 2, 14), R.kirmizi, x, y - 0.14 * s, z, PI / 2, 0, 0),
      p(kapsul(0.042 * s, 0.14 * s), 0x7bc950, x - 0.16 * s, y - 0.18 * s, z + 0.03 * s, 0, 0, 0.8),
      p(kapsul(0.042 * s, 0.14 * s), 0x7bc950, x + 0.16 * s, y - 0.18 * s, z + 0.03 * s, 0, 0, -0.8),
      // Baş + kulaklar + burun
      p(kure(16), 0x7bc950, x, y, z, 0, 0, 0, 0.21 * s, 0.2 * s, 0.19 * s),
      p(koni(8), 0x7bc950, x - 0.23 * s, y + 0.04 * s, z, 0, 0, 1.15, 0.068 * s, 0.18 * s, 0.045 * s),
      p(koni(8), 0x7bc950, x + 0.23 * s, y + 0.04 * s, z, 0, 0, -1.15, 0.068 * s, 0.18 * s, 0.045 * s),
      p(koni(6), 0x569635, x - 0.21 * s, y + 0.04 * s, z + 0.015 * s, 0, 0, 1.15, 0.036 * s, 0.12 * s, 0.025 * s),
      p(koni(6), 0x569635, x + 0.21 * s, y + 0.04 * s, z + 0.015 * s, 0, 0, -1.15, 0.036 * s, 0.12 * s, 0.025 * s),
      p(kure(8), 0x62ab3b, x, y - 0.01 * s, z + 0.185 * s, 0, 0, 0, 0.045 * s, 0.036 * s, 0.045 * s),
      // Gözler + göz bebeği + parıltı + çatık kaşlar
      p(kure(10), R.beyaz, x - 0.075 * s, y + 0.035 * s, z + 0.155 * s, 0, 0, 0, 0.056 * s),
      p(kure(10), R.beyaz, x + 0.075 * s, y + 0.035 * s, z + 0.155 * s, 0, 0, 0, 0.056 * s),
      p(kure(8), 0x16161d, x - 0.068 * s, y + 0.03 * s, z + 0.2 * s, 0, 0, 0, 0.028 * s),
      p(kure(8), 0x16161d, x + 0.082 * s, y + 0.03 * s, z + 0.2 * s, 0, 0, 0, 0.028 * s),
      p(kure(6), R.beyaz, x - 0.058 * s, y + 0.046 * s, z + 0.218 * s, 0, 0, 0, 0.012 * s),
      p(kure(6), R.beyaz, x + 0.092 * s, y + 0.046 * s, z + 0.218 * s, 0, 0, 0, 0.012 * s),
      p(yKutu(0.11 * s, 0.028 * s, 0.026 * s, 0.008), 0x2a4f17, x - 0.075 * s, y + 0.105 * s, z + 0.168 * s, 0, 0, -0.38),
      p(yKutu(0.11 * s, 0.028 * s, 0.026 * s, 0.008), 0x2a4f17, x + 0.075 * s, y + 0.105 * s, z + 0.168 * s, 0, 0, 0.38),
      // Sırıtan ağız + iki sivri diş
      p(simit(0.075 * s, 0.016 * s, PI, 12), 0x4f1616, x, y - 0.065 * s, z + 0.165 * s, 0, 0, PI),
      p(koni(4), R.beyaz, x - 0.04 * s, y - 0.075 * s, z + 0.175 * s, 0, 0, PI, 0.018 * s, 0.032 * s, 0.018 * s),
      p(koni(4), R.beyaz, x + 0.04 * s, y - 0.075 * s, z + 0.175 * s, 0, 0, PI, 0.018 * s, 0.032 * s, 0.018 * s),
      // Pilot başlığı
      p(kure(12), gozluk ? 0x6b4426 : 0x6b3fa0, x, y + 0.145 * s, z - 0.01 * s, 0, 0, 0, 0.19 * s, 0.11 * s, 0.18 * s),
      p(simit(0.185 * s, 0.024 * s, PI * 2, 16), R.sari, x, y + 0.12 * s, z - 0.005 * s, PI / 2, 0, 0)
    );
    if (gozluk) {
      l.push(
        p(simit(0.055 * s, 0.014 * s, PI * 2, 12), 0xcbd3e0, x - 0.07 * s, y + 0.135 * s, z + 0.155 * s),
        p(simit(0.055 * s, 0.014 * s, PI * 2, 12), 0xcbd3e0, x + 0.07 * s, y + 0.135 * s, z + 0.155 * s),
        p(kure(8), 0x76e0ff, x - 0.07 * s, y + 0.135 * s, z + 0.15 * s, 0, 0, 0, 0.045 * s, 0.045 * s, 0.018 * s),
        p(kure(8), 0x76e0ff, x + 0.07 * s, y + 0.135 * s, z + 0.15 * s, 0, 0, 0, 0.045 * s, 0.045 * s, 0.018 * s)
      );
    }
  };

  // Sıcak hava balonu: üst zarf (Lathe damla formu + şeritler + brülör) ve alt sepet (örgülü sepet + kum torbaları + goblin) AYRI
  const balonProf = [[0.001, -0.22], [0.22, -0.22], [0.28, -0.1], [0.56, 0.24], [0.74, 0.56], [0.76, 0.82], [0.64, 1.12], [0.36, 1.32], [0.001, 1.38]];
  function balonParcalari(altin) {
    const ust = [], A = altin ? 0xffcf3a : R.kirmizi, B = altin ? 0xfff3b0 : R.sari, C = altin ? 0xffa81e : R.beyaz;
    const zarf = new THREE.LatheGeometry(balonProf.map(q => new THREE.Vector2(q[0], q[1])), 26);
    ust.push(
      p(zarf, A),
      // Yatay dekoratif kuşaklar + dikey dilim şeritleri
      p(simit(0.755, 0.042, PI * 2, 28), B, 0, 0.72, 0, PI / 2, 0, 0),
      p(simit(0.71, 0.025, PI * 2, 26), C, 0, 0.94, 0, PI / 2, 0, 0),
      p(simit(0.68, 0.025, PI * 2, 26), C, 0, 0.48, 0, PI / 2, 0, 0),
      p(simit(0.24, 0.032, PI * 2, 18), 0x5e6678, 0, -0.22, 0, PI / 2, 0, 0),
      p(kure(12), B, 0, 1.4, 0, 0, 0, 0, 0.11, 0.08, 0.11)
    );
    for (let i = 0; i < 6; i++) ust.push(p(simit(0.74, 0.026, PI * 2, 28), i % 2 ? B : C, 0, 0.64, 0, 0, i * PI / 6, 0, 0.98, 1.02, 0.98));
    for (let i = 0; i < 12; i++) {
      const a = i * PI / 6, x = Math.sin(a), z = Math.cos(a);
      ust.push(p(kure(8), 0xf3d59e, x * 0.76, 0.715, z * 0.76, 0, 0, 0, 0.037));
    }
    if (altin) {
      // Altın balon: önde & arkada parlak yıldız arması, üstte yıldız tepelik, altta kırmızı-altın hediye kesesi
      ust.push(
        p(koni(5), 0xffffff, 0, 0.72, 0.76, PI / 2, 0, 0, 0.25, 0.07, 0.25),
        p(koni(5), 0xffffff, 0, 0.72, -0.76, -PI / 2, 0, 0, 0.25, 0.07, 0.25),
        p(simit(0.22, 0.032, PI * 2, 5), 0xfff8cc, 0, 0.72, 0.77),
        p(koni(5), 0xfff2a8, 0, 1.56, 0, 0, 0, 0, 0.16, 0.22, 0.16),
        p(sil(6), R.kirmizi, 0, -0.45, 0, 0, 0, 0, 0.022, 0.48, 0.022),
        p(yKutu(0.36, 0.34, 0.36, 0.05), R.kirmizi, 0, -0.82, 0),
        p(yKutu(0.38, 0.07, 0.38, 0.015), 0xffd23f, 0, -0.82, 0),
        p(yKutu(0.08, 0.36, 0.38, 0.015), 0xffd23f, 0, -0.82, 0),
        p(yKutu(0.38, 0.36, 0.08, 0.015), 0xffd23f, 0, -0.82, 0)
      );
      return { ust: O.birlestir(ust), alt: null, alev: null };
    }
    // Halatlar (üst zarfa bağlı ki patlayınca balonla birlikte gitsin)
    for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) {
      ust.push(p(sil(6), 0x704826, x, -0.54, z, 0, 0, 0, 0.016, 0.64, 0.016));
    }
    const alev = O.birlestir([
      p(koni(10), 0xff9b21, 0, -0.32, 0, 0, 0, 0, 0.11, 0.22, 0.11),
      p(koni(8), 0xfff280, 0, -0.33, 0, 0, 0, 0, 0.065, 0.15, 0.065)
    ]);
    // Alt sepet + örgü şeritleri + kum torbaları + goblin
    const alt = [
      p(yKutu(0.56, 0.4, 0.56, 0.07), 0xb87e42, 0, -1.04, 0),
      p(yKutu(0.61, 0.075, 0.61, 0.025), 0x7d4c22, 0, -0.85, 0),
      p(yKutu(0.58, 0.04, 0.58, 0.012), 0x8f5a2b, 0, -1.04, 0),
      p(yKutu(0.58, 0.04, 0.58, 0.012), 0x8f5a2b, 0, -1.16, 0),
      // İki yanda küçük kum torbaları
      p(kure(8), 0xdcc39b, -0.32, -1.04, 0, 0, 0, 0, 0.075, 0.11, 0.075),
      p(kure(8), 0xdcc39b, 0.32, -1.04, 0, 0, 0, 0, 0.075, 0.11, 0.075)
    ];
    goblin(alt, 0, -0.66, 0.04, 1.0, false);
    return { ust: O.birlestir(ust), alt: O.birlestir(alt), alev };
  }

  // Zeplin: aerodinamik gövde + kuyruk yüzgeçleri (ust), ayrı dönen pervane (pervane), gondol + goblin (alt)
  const zeplinProf = [[0.001, -1.45], [0.22, -1.35], [0.46, -0.95], [0.64, -0.35], [0.68, 0.2], [0.6, 0.8], [0.38, 1.24], [0.16, 1.44], [0.001, 1.5]];
  function zeplinParcalari() {
    const gov = new THREE.LatheGeometry(zeplinProf.map(q => new THREE.Vector2(q[0], q[1])), 26);
    const ust = [
      p(gov, 0x9a9c98, 0, 0, 0, 0, 0, -PI / 2),      // gümüş zeplin
      // Altın perçinli kemerler + parlak burun konisi
      p(simit(0.67, 0.03, PI * 2, 26), 0x6b6e70, 0.32, 0, 0, 0, PI / 2, 0),
      p(simit(0.64, 0.03, PI * 2, 26), 0x6b6e70, -0.42, 0, 0, 0, PI / 2, 0),
      p(simit(0.45, 0.035, PI * 2, 22), 0x55585b, 1.02, 0, 0, 0, PI / 2, 0),
      p(kure(12), R.sari, 1.48, 0, 0, 0, 0, 0, 0.11),
      // Arka motor yuvası
      p(sil(12), 0x4b5563, -1.46, 0, 0, 0, 0, PI / 2, 0.15, 0.24, 0.15)
    ];
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
      const x = -0.77 + i * 0.225;
      ust.push(p(simit(0.065, 0.014, PI * 2, 12), 0xd7a34a, x, -0.13, s * 0.603, 0, 0, 0),
        p(kure(10), 0x5ca0c7, x, -0.13, s * 0.603, 0, 0, 0, 0.056, 0.056, 0.034));
    }
    // 4 kuyruk yüzgeci + sarı kenar çizgisi
    for (const rz of [0, PI / 2, PI, -PI / 2]) {
      ust.push(
        p(yKutu(0.54, 0.055, 0.42, 0.022), 0x3b2c63, -1.24, 0, 0, rz, 0, 0),
        p(yKutu(0.56, 0.065, 0.06, 0.015), R.sari, -1.24, 0, 0.19, rz, 0, 0)
      );
    }
    // İki yanda kızgın çizgi film gözü + çatık kaş
    for (const s of [-1, 1]) {
      ust.push(
        p(kure(12), R.beyaz, 0.94, 0.16, s * 0.46, 0, 0, 0, 0.14, 0.14, 0.08),
        p(kure(8), 0x16161d, 0.99, 0.15, s * 0.53, 0, 0, 0, 0.07, 0.07, 0.045),
        p(kure(6), R.beyaz, 1.01, 0.19, s * 0.56, 0, 0, 0, 0.028),
        p(yKutu(0.24, 0.055, 0.04, 0.015), 0x261a44, 0.94, 0.28, s * 0.48, 0, 0, -0.35)
      );
    }
    // Halatlar
    for (const [x, z] of [[-0.26, -0.14], [0.26, -0.14], [-0.26, 0.14], [0.26, 0.14]]) {
      ust.push(p(sil(6), 0x3f4654, x, -0.56, z, 0, 0, 0, 0.02, 0.38, 0.02));
    }
    // Dönen pervane (x = -1.58 konumunda)
    const pervane = O.birlestir([
      p(kure(10), R.sari, 0, 0, 0, 0, 0, 0, 0.09),
      p(yKutu(0.03, 0.72, 0.11, 0.015), 0xdba463, 0, 0, 0),
      p(yKutu(0.03, 0.11, 0.72, 0.015), 0xdba463, 0, 0, 0)
    ]);
    // Alt gondol + pencereler + gözlüklü goblin pilot
    const alt = [
      p(yKutu(0.86, 0.32, 0.38, 0.1), 0x8f5a2b, 0, -0.82, 0),
      p(yKutu(0.9, 0.06, 0.42, 0.02), 0x613b1a, 0, -0.68, 0),
      p(kure(8), 0x7ce3ff, -0.22, -0.82, 0.18, 0, 0, 0, 0.065, 0.065, 0.03),
      p(kure(8), 0x7ce3ff, 0.22, -0.82, 0.18, 0, 0, 0, 0.065, 0.065, 0.03),
      p(kure(8), 0x7ce3ff, -0.22, -0.82, -0.18, 0, 0, 0, 0.065, 0.065, 0.03),
      p(kure(8), 0x7ce3ff, 0.22, -0.82, -0.18, 0, 0, 0, 0.065, 0.065, 0.03)
    ];
    goblin(alt, 0.05, -0.5, 0.04, 0.88, true);
    return { ust: O.birlestir(ust), alt: O.birlestir(alt), pervane };
  }

  // Planör: çift katmanlı şeritli delta kanat + ahşap iskelet + kuyruk (ust), burun pervanesi (pervane), goblin pilot (alt)
  function planorParcalari() {
    const ust = [
      // Ana kanat + renkli orta şerit + ahşap ön direk & yan çıtalar
      p(koni(3), 0xe9e7e1, 0, 0.06, 0, 0, 0, -PI / 2, 0.98, 1.42, 0.075),
      p(koni(3), 0x8a2f2a, 0.05, 0.08, 0, 0, 0, -PI / 2, 0.68, 1.06, 0.085),
      p(koni(3), 0x2a2436, 0.1, 0.09, 0, 0, 0, -PI / 2, 0.42, 0.72, 0.095),
      // Ahşap gövde kirişi + dikey kuyruk dümeni + askı direği
      p(sil(8), 0x8a5629, -0.08, -0.14, 0, 0, 0, PI / 2, 0.034, 1.38, 0.034),
      p(yKutu(0.32, 0.26, 0.045, 0.015), 0xe9e7e1, -0.7, 0.02, 0, 0, 0, 0.25),
      p(sil(6), 0x6e4426, 0.05, -0.06, 0, 0, 0, 0, 0.024, 0.34, 0.024),
      p(sil(6), 0x6e4426, -0.15, -0.16, 0.12, 0.35, 0, 0, 0.018, 0.3, 0.018),
      p(sil(6), 0x6e4426, -0.15, -0.16, -0.12, -0.35, 0, 0, 0.018, 0.3, 0.018)
    ];
    const pervane = O.birlestir([
      p(kure(8), 0x8a2f2a, 0, 0, 0, 0, 0, 0, 0.065),
      p(yKutu(0.024, 0.44, 0.075, 0.01), 0xfbfbfb, 0, 0, 0)
    ]);
    const alt = [
      p(yKutu(0.28, 0.045, 0.12, 0.015), 0xe9e7e1, -0.26, -0.5, 0.04, 0, 0, 0.15)      // arkaya dalgalanan atkı ucu
    ];
    goblin(alt, 0.02, -0.4, 0.06, 0.92, true);
    return { ust: O.birlestir(ust), alt: O.birlestir(alt), pervane };
  }

  function okGeo() {      // ok: gövde +y yönünde, çelik temren +y ucunda, 3 açılı kırmızı-beyaz tüyler alt uçta
    return O.birlestir([
      p(sil(8), 0xc58a4f, 0, 0, 0, 0, 0, 0, 0.025, 1.15, 0.025),
      p(sil(8), R.sari, 0, 0.52, 0, 0, 0, 0, 0.036, 0.05, 0.036),
      p(koni(4), 0xceecf7, 0, 0.62, 0, 0, PI / 4, 0, 0.075, 0.22, 0.042),
      p(sil(12), 0x464e63, 0, 0.506, 0, 0, 0, 0, 0.033, 0.045, 0.033),
      p(sil(12), 0xe0a858, 0, -0.563, 0, 0, 0, 0, 0.033, 0.02, 0.033),
      p(yKutu(0.008, 0.24, 0.12, 0.003), R.kirmizi, 0, -0.45, 0.055),
      p(yKutu(0.008, 0.24, 0.12, 0.003), R.kirmizi, 0, -0.45, -0.055),
      p(yKutu(0.12, 0.24, 0.008, 0.003), R.beyaz, 0.055, -0.45, 0),
      p(yKutu(0.12, 0.24, 0.008, 0.003), R.beyaz, -0.055, -0.45, 0)
    ]);
  }
  // Yay: dirsek grubunun içinde; tutamak elde (y = -0.3), kollar elin iki yanına (yerel x) uzanır, ileriye (-y) doğru kavis
  const YAY_R = 0.75, YAY_A = 1.745, YAY_M = new THREE.Vector3(0, -0.3 + YAY_R, 0);
  const yayUc = [new THREE.Vector3(YAY_R * Math.cos(PI + 0.698), -0.3 + YAY_R + YAY_R * Math.sin(PI + 0.698), 0), new THREE.Vector3(-YAY_R * Math.cos(PI + 0.698), -0.3 + YAY_R + YAY_R * Math.sin(PI + 0.698), 0)];
  function yayGeo() {
    return O.birlestir([
      p(simit(YAY_R, 0.04, YAY_A, 28), 0x8f4e22, YAY_M.x, YAY_M.y, 0, 0, 0, PI + 0.698),
      p(simit(YAY_R, 0.046, 0.45, 14), 0x5c3216, YAY_M.x, YAY_M.y, 0, 0, 0, PI * 1.5 - 0.225),
      p(sil(12), 0x3b2416, 0, -0.3, 0, 0, 0, PI / 2, 0.058, 0.18, 0.058),
      p(simit(0.058, 0.014, PI * 2, 12), R.sari, -0.08, -0.3, 0, 0, PI / 2, 0),
      p(simit(0.058, 0.014, PI * 2, 12), R.sari, 0.08, -0.3, 0, 0, PI / 2, 0),
      p(kure(10), R.sari, yayUc[0].x, yayUc[0].y, 0, 0, 0, 0, 0.058),
      p(kure(10), R.sari, yayUc[1].x, yayUc[1].y, 0, 0, 0, 0, 0.058)
    ]);
  }

  // ---------------------------------- OYUN ----------------------------------
  function okcu() {
    let patSira = 0, grup, dusmanlar = [], oklar = [], kiriklar = [], sokHalkalar = [], yanFlamalar = [];
    let can, skor, yok, sure, sayac, ilk, bitti, yay, kiris, kirisP, takili, iz, bayrak, panel, panelTuval, panelDoku, panelYazi = "", kalkanM;
    const ozel = {};      // etkin özellikler: ad → kalan saniye
    let ozelYazT = 0;      // güç yazısı (alındı / süre bitti) küçük çıkar, kısa süre sonra silinir
    const var_ = ad => (ozel[ad] || 0) > 0;
    const geo = {}, parcaGeo = {}, kirikHavuz = [];
    const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), orta = new THREE.Vector3(), m4 = new THREE.Matrix4();
    const kL = { a: -0.6, ab: -0.6 }, kR = { a: 0.6, ab: 0.6 }, hL = { a: -0.6, ab: -0.6 }, hR = { a: 0.6, ab: 0.6 };
    // Nişan / çekiş durumu. yayKol: 0 ekranın solundaki kol, 1 sağdaki. guc: 0..1 kiriş çekişi
    const A = { var: false, yayKol: 1, yonX: 1, yonY: 0.3, guc: 0, gucMax: 0, gecmis: [], tamT: 0, bekle: 0, kolBoy: [0.1, 0.1], fare: false, fareT: 0 };

    // ---------------- 3D parçalanma & dikey patlama şok halkaları ----------------
    function sokAt(x, y, z, renkHex, boy = 1.1) {
      const h = sokHalkalar.find(q => !q.aktif) || sokHalkalar[0];
      if (!h) return;
      h.aktif = true; h.t = 0; h.omur = 0.32; h.boy = boy;
      h.m.visible = true; h.m.position.set(x, y, z + 0.15);
      h.m.material.color.setHex(renkHex); h.m.material.opacity = 0.95; h.m.scale.setScalar(0.15);
    }
    function kirikSac(x, y, z, tur, adet = 16, guc = 4.2) {
      const geolar = parcaGeo[tur]; if (!geolar || !geolar.length) return;
      for (let i = 0; i < adet; i++) {
        const pm = kirikHavuz.pop() || (() => { const a = new THREE.Mesh(geolar[0], mPlastik); a.castShadow = true; grup.add(a); return a; })();
        pm.geometry = geolar[i % geolar.length];
        pm.material = tur === "altin" ? mBoya : mPlastik;
        pm.visible = true;
        pm.position.set(x + (Math.random() - 0.5) * 0.5, y + (Math.random() - 0.5) * 0.5, z + (Math.random() - 0.5) * 0.35);
        pm.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
        const s = 0.75 + Math.random() * 0.75;
        pm.scale.setScalar(s);
        const aci = Math.random() * PI * 2, h = guc * (0.45 + Math.random() * 0.85);
        kiriklar.push({
          ag: pm, s,
          vx: Math.cos(aci) * h,
          vy: guc * (0.35 + Math.random() * 0.75),
          vz: Math.sin(aci) * h * 0.55,
          vrx: (Math.random() - 0.5) * 16, vry: (Math.random() - 0.5) * 16, vrz: (Math.random() - 0.5) * 16,
          t: 0, omur: 1.35 + Math.random() * 0.55
        });
      }
    }
    function kirikGuncelle(dt) {
      for (let i = kiriklar.length - 1; i >= 0; i--) {
        const q = kiriklar[i]; q.t += dt;
        q.vy -= 14.5 * dt;
        q.ag.position.x += q.vx * dt; q.ag.position.y += q.vy * dt; q.ag.position.z += q.vz * dt;
        q.ag.rotation.x += q.vrx * dt; q.ag.rotation.y += q.vry * dt; q.ag.rotation.z += q.vrz * dt;
        if (q.ag.position.y < 0.08) {
          q.ag.position.y = 0.08;
          if (q.vy < -0.5) { q.vy = -q.vy * 0.34; q.vx *= 0.6; q.vz *= 0.6; q.vrx *= 0.45; q.vry *= 0.45; q.vrz *= 0.45; }
          else { q.vy = 0; q.vx *= 0.84; q.vz *= 0.84; q.vrx = q.vry = q.vrz = 0; }
        }
        const kalan = q.omur - q.t;
        if (kalan < 0.38) q.ag.scale.setScalar(Math.max(0.01, q.s * (kalan / 0.38)));
        if (kalan <= 0) { q.ag.visible = false; kirikHavuz.push(q.ag); kiriklar[i] = kiriklar[kiriklar.length - 1]; kiriklar.pop(); }
      }
      for (const h of sokHalkalar) {
        if (!h.aktif) continue;
        h.t += dt; const f = h.t / h.omur;
        if (f >= 1) { h.aktif = false; h.m.visible = false; continue; }
        h.m.scale.setScalar(h.boy * (0.2 + 1.55 * (1 - Math.pow(1 - f, 3))));
        h.m.material.opacity = 0.95 * (1 - f);
      }
    }
    function kirikTemizle() {
      for (const q of kiriklar) { q.ag.visible = false; kirikHavuz.push(q.ag); } kiriklar = [];
      for (const h of sokHalkalar) { h.aktif = false; h.m.visible = false; }
    }

    // ---------------- düşmanlar ----------------
    function dusmanAl(tur) {
      let e = dusmanlar.find(d => d.tur === tur && !d.aktif);
      if (!e) {
        const g = new THREE.Group(), prc = geo[tur];
        const ust = new THREE.Mesh(prc.ust, tur === "altin" ? mBoya : mPlastik); ust.castShadow = true; g.add(ust);
        let alt = null, pervane = null, alev = null;
        if (prc.alt) { alt = new THREE.Mesh(prc.alt, mPlastik); alt.castShadow = true; g.add(alt); }
        if (prc.pervane) {
          pervane = new THREE.Mesh(prc.pervane, mPlastik); pervane.castShadow = true;
          pervane.position.set(tur === "zeplin" ? -1.58 : 0.62, tur === "zeplin" ? 0 : -0.14, 0);
          g.add(pervane);
        }
        if (prc.alev) { alev = new THREE.Mesh(prc.alev, mParlak); g.add(alev); }
        g.visible = false; grup.add(g);
        e = { tur, m: g, ust, alt, pervane, alev, aktif: false };
        dusmanlar.push(e);
      }
      return e;
    }
    function dusmanGonder() {
      const zor = Math.min(1, sure * Z().rampa / 320), aktifSay = dusmanlar.filter(d => d.aktif && d.durum === "gel").length;
      if (aktifSay >= 2 + Math.round(zor * 3)) return;      // başta en fazla 2 düşman, zamanla 5
      let tur = ilk < ILK_SIRA.length ? ILK_SIRA[ilk++] : null;
      if (!tur) { let r = Math.random(); for (const t in TUR) { r -= TUR[t].oran; if (r <= 0) { tur = t; break; } } tur = tur || "balon"; }
      const TR_ = TUR[tur], e = dusmanAl(tur), yon = Math.random() < 0.5 ? -1 : 1;
      const x = tur === "altin" ? yon * (4 + Math.random() * 9) : yon * (17 + Math.random() * 2), y = tur === "altin" ? -1 : TR_.y[0] + Math.random() * (TR_.y[1] - TR_.y[0]);
      Object.assign(e, { yanT: 0, donT: 0, aktif: true, durum: "gel", can: TR_.can, yon: -yon, x, y, y0: y, z: (Math.random() - 0.5) * 0.6, vx: 0, vy: 0, t: Math.random() * 6, rz: 0, hasar: 0, dumanT: 0,
        hiz: TR_.hiz * Z().hiz * (0.8 + 0.5 * zor) * (0.85 + Math.random() * 0.3) });
      e.m.visible = true; e.ust.visible = true; e.ust.scale.set(1, 1, 1); e.ust.rotation.set(0, 0, 0);
      if (e.alt) { e.alt.visible = true; e.alt.rotation.set(0, 0, 0); }
      if (e.pervane) e.pervane.visible = true;
      if (e.alev) e.alev.visible = true;
      e.m.scale.set(tur === "zeplin" || tur === "planor" ? -e.yon : 1, 1, 1);      // zeplin / planör burnu gidiş yönüne bakar
    }
    const kapatD = e => { e.aktif = false; e.m.visible = false; e.yanT = 0; e.donT = 0; if (e.buz) e.buz.visible = false; if (e.ses) { e.ses.kis(0.3); e.ses = null; } };
    // ---------------- özellikler ----------------
    function ozellikVer() {
      const adlar = Object.keys(OZELLIK), bos = adlar.filter(a => !var_(a)), ad = (bos.length ? bos : adlar)[rast((bos.length ? bos : adlar).length)];
      ozel[ad] = OZELLIK[ad].sure; O.cal("kazan", 0.6, 1.2);
      O.durumYaz(OZELLIK[ad].ikon + " " + T(OZELLIK[ad].ad) + " · " + OZELLIK[ad].sure + " " + T("sn")); ozelYazT = 1.6;
    }
    // Okçunun tepesindeki pano: etkin özellikler ve kalan saniyeleri (saniye değişince yeniden çizilir)
    function panelCiz() {
      const l = Object.keys(OZELLIK).filter(var_), yazi = l.map(a => a + Math.ceil(ozel[a])).join();
      if (yazi === panelYazi) return; panelYazi = yazi; panel.visible = l.length > 0;
      const c = panelTuval.getContext("2d"), W = panelTuval.width, H = panelTuval.height; c.clearRect(0, 0, W, H);
      const satirH = H / 3, n = Math.min(3, l.length);
      l.slice(0, 3).forEach((a, i) => {
        const o = OZELLIK[a], y = H - (n - i) * satirH, kalan = ozel[a], oran = kalan / o.sure;
        c.fillStyle = "rgba(20,24,40,.72)"; c.beginPath(); c.roundRect(20, y + 6, W - 40, satirH - 12, 26); c.fill();
        c.fillStyle = o.renk; c.beginPath(); c.roundRect(20, y + satirH - 20, (W - 40) * oran, 8, 4); c.fill();
        c.font = "bold 46px sans-serif"; c.textBaseline = "middle"; c.textAlign = "left"; c.fillStyle = "#fff";
        c.fillText(o.ikon + " " + T(o.ad), 42, y + satirH / 2 - 2);
        c.textAlign = "right"; c.fillStyle = kalan < 6 && Math.floor(kalan * 2) % 2 ? "#ff6a6a" : o.renk; c.fillText(Math.ceil(kalan) + " " + T("sn"), W - 42, y + satirH / 2 - 2);
      });
      panelDoku.needsUpdate = true;
    }
    function ozellikGuncelle(dt) {
      for (const a in ozel) if (ozel[a] > 0) { ozel[a] -= dt; if (ozel[a] <= 0) { ozel[a] = 0; O.durumYaz(OZELLIK[a].ikon + " " + T("Süre bitti")); ozelYazT = 1.6; } }
      if (ozelYazT > 0 && (ozelYazT -= dt) <= 0) O.durumYaz("");
      panelCiz();
      kalkanM.visible = var_("kalkan"); if (kalkanM.visible) { kalkanM.material.opacity = 0.18 + Math.sin(O.zaman() * 4) * 0.06 + (ozel.kalkan < 5 ? Math.sin(O.zaman() * 20) * 0.08 : 0); kalkanM.rotation.y += dt * 0.4; }
    }
    // Okun düşmana değmesi: okun taşıdığı özelliğe göre (ateş, buz, patlama) ya da normal vuruş
    function okDegdi(e, o) {
      if (o.patla) {      // patlayan ok: çevresindeki herkese vurur
        FX.patla(o.x, o.y, 0.3, 0.9, [0xff4756, R.sari, 0x3a3a44], false, true); O.cal("patlama", 0.7, 1.15); sokAt(o.x, o.y, 0.3, 0xff6a2a, 2.4);
        for (const d of dusmanlar) if (d.aktif && d.durum === "gel" && Math.hypot(d.x - o.x, d.y + TUR[d.tur].cy - o.y) < 2.8) { d.can = 1; d.donT = 0; vuruldu(d, o); }
        return;
      }
      if (o.ates && !e.yanT) {      // ateşli ok: düşman alev alır, yarım saniyede yanıp patlar (büyükler dahil)
        e.yanT = 0.5; O.cal("okZeplin", 0.7, 1.2); FX.ates(o.x, o.y, e.z + 0.3, 0.5, 0.3); return;
      }
      if (o.buz && !(e.donT > 0)) {      // buzlu ok: düşman donar, olduğu yerde kalır; donmuşa gelen ok buzu kırıp düşürür
        e.donT = 4.5; e.buzT = 0; O.cal("teneke", 0.7, 0.7); O.parAt(o.x, o.y, 0.3, 14, 0xbfefff, 4, 0.1); buzKabuk(e, true); return;
      }
      if (e.donT > 0) { e.can = 1; e.donT = 0; buzKabuk(e, false); FX.parcaAt(e.x, e.y + TUR[e.tur].cy, e.z, 16, 4.5, [0xbfefff, 0xffffff, 0x7fd8ff], 0.1, true); O.cal("bardakKir", 0.7, 1.1); }
      vuruldu(e, o);
    }
    // Donan düşmanın üstüne yarı saydam buz kabuğu
    function buzKabuk(e, ac) {
      if (!e.buz) { e.buz = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0xbfefff, transparent: true, opacity: 0.5, roughness: 0.1, metalness: 0.1, emissive: 0x2a7fa8, emissiveIntensity: 0.4, flatShading: true })); e.m.add(e.buz); }
      const r = TUR[e.tur].r; e.buz.scale.set(e.tur === "zeplin" ? 1.7 : r * 1.25, r * 1.45, r * 1.25); e.buz.position.y = TUR[e.tur].cy; e.buz.visible = ac;
    }
    function vuruldu(e, ok) {
      const TR_ = TUR[e.tur]; e.can--; e.yanT = 0; if (e.buz) e.buz.visible = false;
      if (e.can > 0) {      // zeplin: ilk okta sallanır, duman ve küçük kırıklar çıkarır
        e.hasar++; e.rz = 0.35 * e.yon; O.cal(e.tur === "zeplin" ? "okZeplin" : "okSapla", 0.9);      // canı kalan düşman sallanır, küçük kırık saçar
        kirikSac(ok.x, ok.y, e.z, e.tur, 6, 3.0);
        O.parAt(ok.x, ok.y, 0.3, 10, 0xffe066, 4.5, 0.1);
        O.durumYaz("🎯 " + T("Bir ok daha!")); return;
      }
      skor += TR_.puan; yok++; skorYaz();
      const py = e.y + TR_.cy;
      if (e.tur === "zeplin") {
        // Zeplin gövdesi ve pervanesi ANINDA patlar, enkaz saçılır, sadece gondol+goblin düşer!
        e.ust.visible = false; if (e.pervane) e.pervane.visible = false;
        FX.patla(e.x, e.y, e.z, 1.25, [0x9a9c98, 0x6b6e70, 0x8f5a2b], false);
        sokAt(e.x, e.y, e.z, 0xffe066, 2.2);
        kirikSac(e.x, e.y, e.z, "zeplin", 22, 5.6);
      } else if (e.tur === "balon" && Math.random() < 0.3) {
        sonmeBasla(e); O.durumYaz("🎈 " + T("Vurdun!") + " +" + TR_.puan); return;
      } else if (e.tur === "altin") {
        // Altın balon ANINDA patlar ve yok olur (aşağı ezilip düşmez!)
        O.cal(patSira++ % 2 ? "balonPatla3" : "balonPatlaTek", 0.9, 1.08);
        O.cal("bonus", 0.85);
        FX.ates(e.x, py, e.z, 1.15, 0.34); FX.isik(e.x, py, e.z, 7);
        sokAt(e.x, py, e.z, 0xfff080, 1.9);
        kirikSac(e.x, py, e.z, "altin", 22, 5.4);
        O.parAt(e.x, py, e.z, 18, 0xffd23f, 6.2, 0.12);
        ozellikVer();
        kapatD(e); return;
      } else if (e.tur === "balon") {
        // Balon ANINDA patlar: üst zarf yok olur, şok halkası + 20 3D balon parçası + hava pufu çıkar; alttaki sepet+goblin düşer!
        e.ust.visible = false; if (e.alev) e.alev.visible = false;
        O.cal(patSira++ % 2 ? "balonPatla3" : "balonPatlaTek", 0.9, 0.95 + Math.random() * 0.1);
        sokAt(e.x, py, e.z, 0xffd23f, 1.65);
        FX.duman(e.x, py, e.z, 0.75, 0.55, 0, 0.85, 0xffffff);
        kirikSac(e.x, py, e.z, "balon", 20, 4.8);
        O.parAt(e.x, py, e.z, 14, 0xffffff, 5.2, 0.1);
      } else {
        // Planör: kanat + pervane ANINDA kırılıp parçalanır, çıtalar ve kumaş parçaları saçılır; goblin pilot düşer!
        e.ust.visible = false; if (e.pervane) e.pervane.visible = false;
        O.cal("okTahta", 0.9, 0.95 + Math.random() * 0.1);
        sokAt(e.x, py, e.z, 0xff8a2a, 1.45);
        FX.duman(e.x, py, e.z, 0.55, 0.5, 0, 0.7, 0xe8d5b5);
        kirikSac(e.x, py, e.z, "planor", 18, 4.8);
        O.parAt(e.x, py, e.z, 10, R.sari, 4.5, 0.09);
      }
      O.durumYaz("🏹 " + T("Vurdun!") + " +" + TR_.puan);
      e.durum = "dus"; e.t = 0; e.vx = e.yon * 0.8; e.vy = 1.8;
    }
    // Bazen küçük balon patlamaz: havası kaçar, buruşup küçülerek zikzak çizip ekrandan uçar gider (vurulamaz), ses ekrandan çıkınca kısılır
    function sonmeBasla(e) {
      e.durum = "son"; e.t = 0; e.dumanT = 0; e.vx = (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 2); e.vy = 1.5; e.ses = O.sesOynat("balonSonme", 0.9);
      if (e.alev) e.alev.visible = false;
    }
    function kuleyeCarpti(e) {
      if (var_("kalkan")) {      // kalkan: düşman kalkana çarpıp patlar, can gitmez
        e.can = 1; e.donT = 0; sokAt(e.x, e.y + TUR[e.tur].cy, 0.5, 0x5fb8ff, 1.8); O.durumYaz("🛡️ " + T("Kalkan korudu!")); vuruldu(e, { x: e.x, y: e.y + TUR[e.tur].cy }); return;
      }
      kapatD(e); FX.duman(e.x, e.y, 0.5, 0.9, 1.1, 0, 0.4);
      kirikSac(e.x, e.y, 0.5, e.tur, 12, 4.2);
      sokAt(e.x, e.y, 0.5, R.kirmizi, 1.5);
      O.cal("duvarCarp", 0.8); can--; O.flas(); O.sarsinti(0.35); O.durumYaz("💥 " + T("Kuleye çarptı!")); skorYaz();
      if (can <= 0 && !bitti) {
        bitti = true; O.cal("kaybet");
        setTimeout(() => { if (grup.visible) O.bitir(skor, { baslik: "Kale düştü!", satir: T("Vurulan") + ": " + yok }); }, 1200);
      }
    }
    function dusmanGuncelle(e, dt) {
      const TR_ = TUR[e.tur];
      if (e.durum === "gel" && e.yanT > 0) {      // alev alan düşman: alevler büyür, yarım saniyede patlar
        e.yanT -= dt; if (Math.random() < dt * 30) FX.ates(e.x + (Math.random() - 0.5) * TR_.r * 1.4, e.y + TR_.cy + (Math.random() - 0.5) * TR_.r, e.z + 0.3, 0.3 + Math.random() * 0.25, 0.35);
        FX.isik(e.x, e.y + TR_.cy, 0.8, 3);
        if (e.yanT <= 0) { e.yanT = 0; e.can = 1; vuruldu(e, { x: e.x, y: e.y + TR_.cy }); }
      }
      if (e.durum === "gel" && e.donT > 0) {      // donmuş: olduğu yerde asılı kalır, hafifçe titrer
        e.donT -= dt; e.m.position.set(e.x + (e.donT < 1 ? Math.sin(e.donT * 60) * 0.04 : 0), e.y, e.z);
        if (e.donT <= 0) { e.donT = 0; buzKabuk(e, false); FX.parcaAt(e.x, e.y + TR_.cy, e.z, 8, 2.5, [0xbfefff, 0xffffff], 0.07, true); }
        return;
      }
      e.t += dt;
      if (e.durum === "gel") {
        if (e.pervane) e.pervane.rotation.x += dt * (e.hasar ? 9 : 22);
        if (e.alev) { const sc = 0.85 + Math.sin(e.t * 28) * 0.2; e.alev.scale.set(sc, 0.8 + Math.cos(e.t * 24) * 0.25, sc); }
        if (e.tur === "altin") {
          e.y += e.hiz * dt; e.x += Math.sin(e.t * 1.5) * 0.4 * dt;
          e.ust.rotation.y += dt * 1.5;
          if (Math.random() < dt * 5) O.parAt(e.x + (Math.random() - 0.5) * 0.6, e.y + 0.5, e.z, 1, 0xffe46b, 1.5, 0.06);
          if (e.y > 13) kapatD(e);
        } else {
          e.x += e.yon * e.hiz * dt;
          if (Math.abs(e.x) < 7) e.y0 += (TH + 1.6 * S - e.y0) * Math.min(1, dt * 1.4);      // yaklaşırken okçuya doğru alçalır, üstünden geçip gitmez
          if (e.tur === "balon") { e.y = e.y0 + Math.sin(e.t * 1.2) * 0.35; e.rz = Math.sin(e.t * 1.6) * 0.08; }
          else if (e.tur === "planor") { e.y = e.y0 + Math.sin(e.t * 2.1) * 0.9; e.rz = Math.cos(e.t * 2.1) * 0.3 * -e.yon; }
          else {
            e.y = e.y0 + Math.sin(e.t * 0.8) * 0.2; e.rz *= Math.exp(-dt * 2);
            if (e.hasar) { e.dumanT -= dt; if (e.dumanT <= 0) { e.dumanT = 0.08; FX.duman(e.x - e.yon * 0.9, e.y + 0.2, e.z, 0.42, 1.0, 0, 0.14); } }
          }
          // kuleye (ve oyuncağa) çarpma: yatayda kule yarıçapı, dikeyde kule + oyuncak boyu
          if ((Math.abs(e.x) < KULE_R + TR_.r * 0.6 && e.y < TH + 2.6 * S) || e.x * e.yon > 0) kuleyeCarpti(e);      // ortayı geçen her düşman çarpmış sayılır
        }
      } else if (e.durum === "son") {      // havası kaçan balon: buruşup titreşerek zikzak çizer, arkasından hava pufu bırakır
        e.x += e.vx * dt; e.vy += (Math.random() - 0.5) * 30 * dt; e.vy = sinirla(e.vy, -3, 4); e.y = Math.max(1, e.y + e.vy * dt); e.rz += dt * 10 * Math.sign(e.vx);
        if (Math.random() < dt * 2) e.vx = -e.vx * 0.9;
        const kuc = Math.max(0.28, 1 - e.t * 0.24);
        e.ust.scale.set(kuc * (0.78 + Math.sin(e.t * 32) * 0.18), kuc * (1.12 - Math.sin(e.t * 32) * 0.16), kuc);
        e.dumanT -= dt; if (e.dumanT <= 0) { e.dumanT = 0.06; FX.duman(e.x, e.y - 0.1, e.z, 0.26, 0.38, 0, 0.9, 0xffffff); }
        const ekran = tmp.set(e.x, e.y, e.z).project(O.kamera);
        if (Math.abs(ekran.x) > 1.15 || ekran.y > 1.15 || e.t > 8) { if (e.ses) e.ses.kis(0.6); e.ses = null; kapatD(e); }
      } else if (e.durum === "dus") {      // patladıktan sonra sadece alttaki sepet / gondol / goblin pilot takla atarak yere düşer
        e.vy -= G * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.rz += dt * 6.5 * e.yon;
        if (e.y < 0.75) {
          FX.duman(e.x, 0.3, e.z, 0.65, 1.0, 0, 0.5, 0x9b8a5a);
          kirikSac(e.x, 0.35, e.z, "tahta", 7, 3.2);
          O.cal("tekme", 0.4, 1.3); kapatD(e);
        }
      }
      e.m.position.set(e.x, e.y, e.z); e.m.rotation.set(0, 0, e.rz);
    }
    const skorYaz = () => { O.solYaz(String(skor)); O.sagYaz(kalp(can)); };

    // ---------------- oklar ----------------
    function okAt(x, y, vx, vy) {
      let o = oklar.find(q => !q.aktif);
      if (!o) { o = oklar.reduce((a, b) => (a.t > b.t ? a : b)); }
      Object.assign(o, { aktif: true, durum: "uc", x, y, vx, vy, t: 0, izT: 0, delici: var_("delici"), ates: var_("atesli"), buz: var_("buzlu"), patla: var_("patlayan"), gudum: var_("gudumlu") });
      o.vurulan = o.vurulan || new Set(); o.vurulan.clear();
      o.m.visible = true; o.m.material = o.mat; o.mat.opacity = 1;
      const ik = o.patla ? OZELLIK.patlayan.isik : o.ates ? OZELLIK.atesli.isik : o.buz ? OZELLIK.buzlu.isik : 0;      // özellikli ok kendi renginde parlar
      o.mat.emissive.setHex(ik); o.mat.emissiveIntensity = ik ? 0.9 : 0;
      O.cal("okAt", 0.9, 0.95 + Math.random() * 0.1);
    }
    function okGuncelle(o, dt) {
      o.t += dt;
      if (o.durum === "uc") {
        const adim = Math.max(1, Math.ceil(Math.hypot(o.vx, o.vy) * dt / 0.35));      // hızlı okta tünel geçmesin diye alt adımlar
        for (let i = 0; i < adim; i++) {
          const d = dt / adim; o.vy -= G * (var_("guclu") ? 0.55 : 1) * d; o.x += o.vx * d; o.y += o.vy * d;
          if (o.gudum) {      // güdümlü ok: en yakın düşmana doğru kıvrılır
            let en = null, enD = 9;
            for (const e of dusmanlar) if (e.aktif && e.durum === "gel" && !o.vurulan.has(e)) { const dd = Math.hypot(e.x - o.x, e.y + TUR[e.tur].cy - o.y); if (dd < enD) { enD = dd; en = e; } }
            if (en) { const h = Math.hypot(o.vx, o.vy), a0 = Math.atan2(o.vy, o.vx), a1 = Math.atan2(en.y + TUR[en.tur].cy - o.y, en.x - o.x), fark = sar(a1 - a0), a = a0 + sinirla(fark, -4 * d, 4 * d); o.vx = Math.cos(a) * h; o.vy = Math.sin(a) * h; }
          }
          for (const e of dusmanlar) {
            if (!e.aktif || e.durum !== "gel" || o.vurulan.has(e)) continue;
            const TR_ = TUR[e.tur], dx = (o.x - e.x) / (e.tur === "zeplin" ? 1.5 : 1), dy = o.y - (e.y + TR_.cy);
            if (dx * dx + dy * dy < TR_.r * TR_.r) {
              o.vurulan.add(e); okDegdi(e, o);
              if (!o.delici || o.patla) { o.durum = "sapli"; o.t = 0; o.vx *= 0.1; o.vy = -1; break; }      // delici ok içinden geçip yoluna devam eder
            }
          }
          if (o.durum !== "uc") break;
        }
        o.izT -= dt; if (o.durum === "uc" && o.izT <= 0) { o.izT = 0.045; O.parAt(o.x, o.y, 0.25, 1, 0xffffff, 0.5, 0.045); }
        const ekran = tmp.set(o.x, Math.max(0, o.y), 0.25).project(O.kamera);      // kameranın gördüğü alan
        if (Math.abs(ekran.x) > 1.05 && Math.abs(o.x) > 8) { o.aktif = o.m.visible = false; return; }      // ekrandan yana çıkan ok yok olur, ses yok
        if (o.y < 0.05) { o.y = 0.05; o.durum = "yerde"; o.t = 0; FX.duman(o.x, 0.1, 0.2, 0.25, 0.7, 0, 0.5, 0x9bbf6a); O.cal("okYere", 0.8, 0.95 + Math.random() * 0.1); }
        if (o.y > 30) o.aktif = o.m.visible = false;
        o.m.rotation.z = Math.atan2(o.vy, o.vx) - PI / 2;
      } else if (o.durum === "sapli") { o.vy -= G * dt; o.y += o.vy * dt; if (o.y < 0.05 || o.t > 1.2) o.aktif = o.m.visible = false; }
      else if (o.durum === "yerde") { if (o.t > 2.2) { o.mat.opacity = Math.max(0, 1 - (o.t - 2.2) * 2); if (o.t > 2.7) o.aktif = o.m.visible = false; } }
      o.m.position.set(o.x, o.y, 0.25);
    }

    // ---------------- giriş (kamera) ----------------
    // Yay kolu: daha çok uzanmış kol. Nişan: o kolun omuzdan bileğe açısı. Çekiş: diğer bileğin, yay elinden nişanın tersine uzaklığı.
    function nisanOku(P, dt) {
      kolAci(P.sol, P.oran, hL); kolAci(P.sag, P.oran, hR);
      const L = P.sol, Rr = P.sag; A.var = L.g > 0.3 && Rr.g > 0.3; if (!A.var) return;
      const a = P.oran || 1, kol = [L, Rr];
      const uzan = kol.map((h, i) => { const d = Math.hypot((h.x - h.sx) * a, h.y - h.sy); A.kolBoy[i] = Math.max(A.kolBoy[i] * 0.999, d, 0.6 * P.tgen * a); return d / A.kolBoy[i]; });
      const diger = 1 - A.yayKol; if (uzan[diger] > uzan[A.yayKol] + 0.22 && uzan[diger] > 0.75) A.yayKol = diger;
      const y = kol[A.yayKol], c = kol[1 - A.yayKol];
      let dx = (y.x - y.sx) * a, dy = -(y.y - y.sy); const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
      if (uzan[A.yayKol] > 0.55) { A.yonX = dx; A.yonY = dy; }
      // çekiş: kiriş eli, yay elinden nişanın tersi yönde ne kadar uzakta (omuz genişliği cinsinden)
      const cx = (c.x - y.x) * a, cy = -(c.y - y.y), geri = -(cx * A.yonX + cy * A.yonY) / (P.tgen * a), yan = Math.abs(cx * A.yonY - cy * A.yonX) / (P.tgen * a);
      const guc = uzan[A.yayKol] > 0.6 && yan < 1.1 + geri * 0.4 && c.y < P.oy + 0.55 * P.tgovde ? sinirla((geri - 0.7) / (1.5 / O.has()), 0, 1) : 0;
      cekisIsle(guc, dt);
    }
    // Ortak çekiş / bırakma mantığı (kamera ve fare). Bırakma: güç hızla düşerse ya da tam çekilip 1,6 sn tutulursa
    function cekisIsle(guc, dt) {
      const simdi = performance.now() / 1000;
      A.guc = yaklas(A.guc, guc, us(dt, 20));
      A.gecmis.push({ t: simdi, g: A.guc, x: A.yonX, y: A.yonY }); while (A.gecmis.length && simdi - A.gecmis[0].t > 0.35) A.gecmis.shift();
      const maks = A.gecmis.reduce((m, g) => (g.g > m.g ? g : m), { g: 0 });
      A.tamT = A.guc > 0.85 ? A.tamT + dt : 0;
      if (simdi > A.bekle && maks.g > 0.28 && (A.guc < maks.g - 0.3 || A.tamT > 1.6)) {
        const gec = A.gecmis.find(g => simdi - g.t < 0.14) || maks, g = A.tamT > 1.6 ? A.guc : maks.g;
        birak(gec.x, gec.y, g); A.bekle = simdi + (var_("guclu") ? 0.2 : 0.35); A.gecmis.length = 0; A.tamT = 0; A.guc = 0;
      }
      if (A.guc > 0.12 && !A.gerdi) { A.gerdi = true; O.cal("yayGer", 0.55); } else if (A.guc < 0.05) A.gerdi = false;
    }
    function birak(x, y, g) {
      if (bitti) return;
      if (var_("guclu")) g = 1;      // süper yay: her ok tam güçte
      const v = (8.5 + g * 13 * (Z().kolay ? 1.05 : 1)) * (var_("guclu") ? 1.15 : 1), yy = Math.max(-0.5, y), a0 = Math.atan2(yy, x);
      yayEli(tmp);
      for (const da of var_("uclu") ? [-0.13, 0, 0.13] : [0]) okAt(tmp.x, tmp.y, Math.cos(a0 + da) * v, Math.sin(a0 + da) * v);
    }
    const yayEli = v => O.karakter()[A.yayKol === 0 ? "sagDirsek" : "solDirsek"].localToWorld(v.set(0, -0.3, 0));      // bize dönük: ekranın solundaki kol oyuncağın sağ kolu
    const cekEli = v => O.karakter()[A.yayKol === 0 ? "solDirsek" : "sagDirsek"].localToWorld(v.set(0, -0.3, 0));

    // ---------------- sahne ----------------
    function oyuncuDurus(dt) {
      const k = O.karakter(), s = us(dt, 16);
      if (A.fare || !A.var) {      // fare / görünmüyor: yay kolu nişana, çeken kol yay eline doğru gerilir
        const yk = A.yayKol ? hR : hL, ck = A.yayKol ? hL : hR, aci = Math.atan2(A.yonX, -A.yonY);
        yk.a = yk.ab = aci;
        // çeken el kirişin ortasından başlar, çektikçe nişanın tersine geri gelir (iki eklemli IK, ekran düzleminde)
        const om = k[A.yayKol === 0 ? "solOmuz" : "sagOmuz"], dr = k[A.yayKol === 0 ? "solDirsek" : "sagDirsek"];
        om.getWorldPosition(tmp); dr.getWorldPosition(tmp2); const L1 = tmp.distanceTo(tmp2) || 0.4 * S; dr.localToWorld(orta.set(0, -0.3, 0)); const L2 = tmp2.distanceTo(orta) || 0.4 * S;
        yayEli(orta); const geri = (0.25 + A.guc * 0.95) * S, hx = orta.x - A.yonX * geri - tmp.x, hy = orta.y - A.yonY * geri - tmp.y;
        const d = sinirla(Math.hypot(hx, hy), 0.05, L1 + L2 - 1e-3), taban = Math.atan2(hx, -hy), b = Math.acos(sinirla((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), yon = A.yayKol ? -1 : 1;      // dirsek aşağıda kalsın
        ck.a = taban + yon * b; ck.ab = ck.a - yon * (PI - Math.acos(sinirla((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1)));
      }
      kolYumusat(kL, hL, s); kolYumusat(kR, hR, s);
      O.durusSifir(O.D); kolYaz(O.D, kL, kR, true); O.D.govdeX = 0.05; O.D.lUst = 0.06; O.D.rUst = 0.06;
      const cekSol = A.yayKol === 0, on = 0.3;
      O.durusUygula(k, O.D);
      for (const [ad, on_] of [["solOmuz", cekSol], ["sagOmuz", !cekSol]]) { const om = k[ad]; if (om.userData.z0 === undefined) om.userData.z0 = om.position.z; om.position.z = yaklas(om.position.z, om.userData.z0 - (on_ ? on : 0), us(dt, 10)); }
      const yk = k[A.yayKol === 0 ? "sagDirsek" : "solDirsek"]; if (yay.parent !== yk) yk.add(yay);
      // Gerildikçe yay hafifçe esner
      yay.scale.set(1 - A.guc * 0.08, 1 + A.guc * 0.05, 1);
      k.kok.updateMatrixWorld(true);
      // kiriş: yay uçlarından çeken ele (çekmiyorsa düz)
      yay.localToWorld(tmp.copy(yayUc[0])); yay.localToWorld(tmp2.copy(yayUc[1]));
      const pz = kirisP.array; pz[0] = tmp.x; pz[1] = tmp.y; pz[2] = tmp.z; pz[6] = tmp2.x; pz[7] = tmp2.y; pz[8] = tmp2.z;
      orta.addVectors(tmp, tmp2).multiplyScalar(0.5);
      cekEli(tmp); if (A.fare || A.guc > 0.05 || tmp.distanceTo(orta) < 0.45 * S) orta.copy(tmp);
      pz[3] = orta.x; pz[4] = orta.y; pz[5] = orta.z; kirisP.needsUpdate = true;
      // takılı ok + yörünge noktaları (gerilirken)
      takili.visible = A.guc > 0.08;
      if (takili.visible) {
        yayEli(tmp); takili.position.set(orta.x * 0.5 + tmp.x * 0.5, orta.y * 0.5 + tmp.y * 0.5, orta.z * 0.5 + tmp.z * 0.5 + 0.05); takili.rotation.set(0, 0, Math.atan2(A.yonY, A.yonX) - PI / 2);
        const v = 8.5 + A.guc * 13; let x = tmp.x, y = tmp.y, vx = A.yonX * v, vy = Math.max(-0.5, A.yonY) * v, n = 0;
        for (let i = 0; i < 14; i++) { for (let k2 = 0; k2 < 3; k2++) { const d = 0.022; vy -= G * d; x += vx * d; y += vy * d; } if (y < 0) break; iz.setMatrixAt(n++, m4.makeTranslation(x, y, 0.25).scale(tmp2.setScalar(1 - i / 18))); }
        iz.count = n; iz.instanceMatrix.needsUpdate = true;
      } else iz.count = 0;
    }
    function sahne_(dt) {
      oyuncuDurus(dt); FX.guncelle(dt); kirikGuncelle(dt);
      const zm = O.zaman();
      bayrak.rotation.y = Math.sin(zm * 3.4) * 0.28;
      bayrak.rotation.z = Math.sin(zm * 5.2) * 0.06;
      for (let i = 0; i < yanFlamalar.length; i++) yanFlamalar[i].rotation.y = Math.sin(zm * 3.8 + i * 1.4) * 0.3;
      O.hPoz.set(0, 5.3, 13.5); O.hBak.set(0, 4.9, 0);
    }
    function sahneKur() {
      grup = grupYap(); FX.kur(grup, { duman: 50, parca: 90, ates: 12 });
      geo.balon = balonParcalari(false); geo.altin = balonParcalari(true); geo.zeplin = zeplinParcalari(); geo.planor = planorParcalari();

      // 3D kırık/patlama parçaları (türlere göre özel şekil & renk paletleri)
      const parcaUcgen = rnk => O.birlestir([p(koni(3), rnk, 0, 0, 0, 0.4, 0.2, 0.6, 0.19, 0.3, 0.035)]);
      const parcaCita = rnk => O.birlestir([p(yKutu(0.32, 0.085, 0.045, 0.01), rnk, 0, 0, 0, 0.1, 0.2, 0.1)]);
      const parcaYildiz = rnk => O.birlestir([p(koni(5), rnk, 0, 0, 0, PI / 2, 0, 0, 0.18, 0.05, 0.18)]);
      parcaGeo.balon = [R.kirmizi, R.sari, R.beyaz, 0xff6b78].map(parcaUcgen);
      parcaGeo.altin = [0xffcf3a, 0xfff3b0, R.beyaz, R.kirmizi].map((r, i) => i < 2 ? parcaYildiz(r) : parcaUcgen(r));
      parcaGeo.zeplin = [0x9a9c98, 0x6b6e70, 0x4a4d50, 0x8f5a2b].map((r, i) => i === 3 ? parcaCita(r) : parcaUcgen(r));
      parcaGeo.planor = [0xe9e7e1, 0x8a2f2a, 0x2a2436, 0x8a5629].map((r, i) => i === 3 ? parcaCita(r) : parcaUcgen(r));
      parcaGeo.tahta = [0xb87e42, 0x8f5a2b, 0x7d4c22].map(parcaCita);

      // Dikey patlama şok halkaları (kameraya dönük anlık "PAT!" halkası)
      const halkaGeo = new THREE.RingGeometry(0.68, 1.0, 28);
      for (let i = 0; i < 8; i++) {
        const m = new THREE.Mesh(halkaGeo, new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
        m.visible = false; grup.add(m);
        sokHalkalar.push({ m, aktif: false, t: 0, omur: 0.3, boy: 1 });
      }

      const l = [], parlakL = [], TAS = 0x9e9d90, TAS_K = 0x696f67, TAS_A = 0xbab8a6;
      const dekor = dekorRast(81104);
      // Kule: kaide, taş gövde, taş kabartmaları, mazgallar, kemerli ahşap+demir kapı, fenerler, pencere, bayrak direği
      l.push(
        p(sil(28), TAS_K, 0, 0.18, 0, 0, 0, 0, 1.54, 0.36, 1.54),
        p(sil(28), TAS, 0, TH / 2, 0, 0, 0, 0, 1.36, TH, 1.36),
        p(sil(28), TAS_K, 0, TH + 0.08, 0, 0, 0, 0, 1.58, 0.18, 1.58),
        p(simit(1.48, 0.05, PI * 2, 28), TAS_A, 0, TH - 0.02, 0, PI / 2, 0, 0)
      );
      for (let i = 0; i < 12; i++) {
        const a = i * PI / 6;
        l.push(
          p(yKutu(0.38, 0.44, 0.28, 0.04), TAS, Math.cos(a) * 1.42, TH + 0.35, Math.sin(a) * 1.42, 0, -a, 0),
          p(yKutu(0.42, 0.07, 0.32, 0.02), TAS_A, Math.cos(a) * 1.42, TH + 0.59, Math.sin(a) * 1.42, 0, -a, 0)
        );
      }
      for (let r = 0; r < 6; r++) for (let i = 0; i < 10; i++) {
        const a = i * PI / 5 + (r % 2) * 0.3; if (Math.sin(a) < -0.2) continue;
        l.push(p(yKutu(0.48, 0.06, 0.05, 0.015), r % 2 ? TAS_K : TAS_A, Math.cos(a) * 1.36, 0.52 + r * 0.52, Math.sin(a) * 1.36, 0, -a + PI / 2, 0));
      }
      // Kemerli kale kapısı + demir kuşaklar + iki yan fener
      l.push(
        p(yKutu(0.98, 1.48, 0.16, 0.28), TAS_K, 0, 0.72, 1.28),
        p(yKutu(0.82, 1.32, 0.14, 0.24), 0x855226, 0, 0.66, 1.34),
        p(yKutu(0.76, 0.06, 0.04, 0.01), 0x3b404d, 0, 0.38, 1.41),
        p(yKutu(0.76, 0.06, 0.04, 0.01), 0x3b404d, 0, 0.92, 1.41),
        p(simit(0.06, 0.016, PI * 2, 12), R.sari, 0.24, 0.66, 1.43),
        // Üst kemerli pencere + taş pervaz
        p(yKutu(0.42, 0.56, 0.12, 0.12), TAS_K, 0, 2.32, 1.31),
        p(yKutu(0.3, 0.44, 0.12, 0.09), 0x262233, 0, 2.32, 1.34),
        // Fener askıları
        p(yKutu(0.12, 0.18, 0.12, 0.02), 0x3b404d, -0.78, 1.36, 1.24),
        p(yKutu(0.12, 0.18, 0.12, 0.02), 0x3b404d, 0.78, 1.36, 1.24),
        // Bayrak direği + altın küre tepe
        p(sil(8), 0x6e4426, -0.9, TH + 1.15, -0.9, 0, 0, 0, 0.045, 2.3, 0.045),
        p(kure(10), R.sari, -0.9, TH + 2.32, -0.9, 0, 0, 0, 0.09)
      );
      parlakL.push(
        p(kure(8), 0xffe480, -0.78, 1.36, 1.27, 0, 0, 0, 0.08),
        p(kure(8), 0xffe480, 0.78, 1.36, 1.27, 0, 0, 0, 0.08)
      );
      for (let i = -3; i <= 3; i++) {
        const x = i * 0.103;
        l.push(p(yKutu(0.015, 0.89, 0.028, 0.004), 0x694026, x, 0.58, 1.416));
        for (const y of [0.38, 0.92]) l.push(p(kure(8), 0xc49358, x, y, 1.445, 0, 0, 0, 0.019, 0.019, 0.009));
      }
      // Surlar iki yanda (mazgallı), köşe kuleleri + flamaları, detaylı köy evleri (kapı, pencere, baca)
      for (const s of [-1, 1]) {
        l.push(p(yKutu(4.2, 1.75, 0.85, 0.06), TAS, s * 3.6, 0.88, -0.6), p(yKutu(4.25, 0.12, 0.92, 0.03), TAS_K, s * 3.6, 1.72, -0.6));
        O.cevre.surIsle(l, s * 3.6, -0.16, 4.18, 1.75, TAS, TAS_K);
        O.cevre.kuleIsle(l, s * 5.75, -0.6, 0.8, 2.95, TAS, TAS_K);
        for (let i = 0; i < 6; i++) l.push(p(yKutu(0.38, 0.36, 0.84, 0.04), TAS, s * (1.9 + i * 0.68), 1.94, -0.6));
        l.push(
          p(sil(20), TAS, s * 5.75, 1.48, -0.6, 0, 0, 0, 0.8, 2.95, 0.8),
          p(sil(20), TAS_K, s * 5.75, 2.94, -0.6, 0, 0, 0, 0.88, 0.14, 0.88),
          p(koni(20), 0x4a4f55, s * 5.75, 3.6, -0.6, 0, 0, 0, 1.02, 1.25, 1.02),      // arduvaz kule çatısı
          p(yKutu(0.26, 0.38, 0.1, 0.06), 0x262233, s * 5.75, 2.1, 0.16),
          p(sil(6), 0x6e4426, s * 5.75, 4.42, -0.6, 0, 0, 0, 0.03, 0.6, 0.03)
        );
        const yf = new THREE.Mesh(O.birlestir([p(koni(3), s < 0 ? 0x7a2a26 : 0x2a4d6e, 0.28, 0, 0, 0, 0, -PI / 2, 0.18, 0.56, 0.03)]), mPlastik);
        yf.position.set(s * 5.75, 4.55, -0.6); grup.add(yf); yanFlamalar.push(yf);
        for (const [x, z, renk] of [[2.6, -3.3, 0x6b3a2e], [4.5, -3.9, 0x4a4f55], [7.6, -3.1, 0x7a4b35]]) {
          O.cevre.evL(l, s * x, z, 1.7, 1.35, 1.48, 0xc9bca5, renk, 0);
        }
      }
      // Kapaktaki taş seyir önü: kalın ve bölünmüş parmaklıklar, içeride yağmurluklu pazar çatısı.
      for(const s of [-1,1]){
        for(let j=0;j<4;j++){
          const z=2.0-j*.49;
          l.push(p(yKutu(.62,.45,.44,.028),j%2?0x817b70:0x8b8478,s*(4.51+.1*j),.233,z,0,.03*j),
                 p(yKutu(.66,.12,.45,.018),0xa19888,s*(4.52+.1*j),.49,z,0,.02*j));
        }
        const x=s*5.9,z=-5.85;
        const tente = new THREE.Group();
        for(const dx of [-.76,.76])for(const dz of [-.66,.66]){
          const direk = new THREE.Mesh(new THREE.CylinderGeometry(.038,.045,1.74,6), new THREE.MeshStandardMaterial({color:0x554a3a,roughness:.97}));
          direk.position.set(x+dx,.87,z+dz);tente.add(direk);
        }
        const kumas = new THREE.Mesh(new THREE.BoxGeometry(1.68,.063,1.65),new THREE.MeshStandardMaterial({color:s>0?0x7b6152:0x6e7771,roughness:.85}));
        kumas.rotation.x=.12; kumas.position.set(x,1.77,z);tente.add(kumas);grup.add(tente);
      }
      // Ön planda doğal taş öbekleri
      for (const [cx, cz] of [[-2.4, 0.8], [-3.2, 1.2], [2.5, 0.9], [3.4, 1.1], [-4.8, 0.7], [4.9, 0.8]]) O.N.kayaL(l, cx, 0, cz, 0.28, 0.2, 0.26, 0x7c776e);      // ön planda kaya öbekleri
      for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, x = s * (8.5 + Math.random() * 10), z = -4 - Math.random() * 14, m = new THREE.Mesh(Math.random() < 0.5 ? agacGeo : camGeo, mPlastik); m.position.set(x, 0, z); m.scale.setScalar(0.9 + Math.random() * 0.6); m.castShadow = true; grup.add(m); }
      // Tepelerin arkasında daha soğuk bir sıra, yakın yamaçta dağınık kuru taşlar.
      sirtlar(THREE, grup, [
        { z:-124,en:235,tepe:31,renk:0x9baaa9,faz:.24 },
        { z:-78,en:171,tepe:21,renk:0x788a80,faz:.97 },
        { z:-44,en:131,tepe:10,renk:0x596d5b,faz:2.11 }
      ], 493081);
      for (let j=0; j<58; j++) {
        const x=(j%2?-1:1)*(6.8+dekor()*7.3), z=-1-dekor()*12, b=.11+dekor()*.22;
        l.push(p(O.N.kayaGeo,[0x78796a,0x737763,0x8a8979][j%3],x,.09,z,0,j,0,b,b*.68,b*.85));
      }
      const kale = new THREE.Mesh(O.birlestir(l,true), dekorMalzeme(O, "tas", .065));
      kale.castShadow = kale.receiveShadow = true;
      grup.add(kale, new THREE.Mesh(O.birlestir(parlakL), mParlak));
      bayrak = new THREE.Mesh(O.birlestir([
        p(yKutu(1.05, 0.6, 0.035, 0.012), 0x2a3f5c, 0.52, 0, 0),      // lacivert sancak, pirinç şerit
        p(yKutu(1.06, 0.06, 0.04, 0.008), 0xb08d3a, 0.52, 0.27, 0),
        p(yKutu(1.06, 0.06, 0.04, 0.008), 0xb08d3a, 0.52, -0.27, 0),
        p(sil(16), 0xb08d3a, 0.52, 0, 0.025, PI / 2, 0, 0, 0.14, 0.02, 0.14)
      ]), mPlastik);
      bayrak.position.set(-0.9, TH + 1.98, -0.9); grup.add(bayrak);
      // ok havuzu, yay, kiriş, takılı ok, yörünge noktaları
      const og = okGeo();
      for (let i = 0; i < 10; i++) { const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, transparent: true }); const m = new THREE.Mesh(og, mat); m.visible = false; m.castShadow = true; grup.add(m); oklar.push({ m, mat, aktif: false, t: 0, izT: 0 }); }
      yay = new THREE.Mesh(yayGeo(), mBoya); yay.castShadow = true;
      kirisP = new THREE.Float32BufferAttribute(new Float32Array(9), 3);
      const kg = new THREE.BufferGeometry(); kg.setAttribute("position", kirisP);
      kiris = new THREE.Line(kg, new THREE.LineBasicMaterial({ color: 0xf5f0e0 })); kiris.frustumCulled = false; grup.add(kiris);
      takili = new THREE.Mesh(og, mPlastik); takili.visible = false; grup.add(takili);
      iz = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, toneMapped: false }), 14);
      iz.count = 0; iz.frustumCulled = false; grup.add(iz);
      // özellik panosu: okçunun tepesinde, her zaman kameraya dönük
      panelTuval = document.createElement("canvas"); panelTuval.width = 768; panelTuval.height = 330;
      panelDoku = new THREE.CanvasTexture(panelTuval); panelDoku.colorSpace = THREE.SRGBColorSpace;
      panel = new THREE.Sprite(new THREE.SpriteMaterial({ map: panelDoku, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
      panel.scale.set(4.4, 1.9, 1); panel.position.set(0, TH + 2.75 * S + 1.15, 0.6); panel.renderOrder = 998; panel.visible = false; grup.add(panel);
      // kale kalkanı: kuleyi saran yarı saydam kubbe
      kalkanM = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, PI * 2, 0, PI / 2), new THREE.MeshStandardMaterial({ color: 0x5fb8ff, transparent: true, opacity: 0.2, emissive: 0x2a6fd8, emissiveIntensity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
      kalkanM.scale.set(KULE_R + 1.2, TH + 2.9 * S, KULE_R + 1.2); kalkanM.visible = false; grup.add(kalkanM);
    }
    let agacGeo, camGeo;
    return {
      id: "okcu", ad: "Okçu Kulesi", elSerbest: true, elGerek: true,
      ipucu: "Bir kolunu yaya uzat, öbür elinle kirişi çek ve bırak! Kaleye gelen balonları vur",
      ogretici: [
        { tr: "Bir kolunu yana uzat: yayın", a: Pz("duz"), b: Pz("duz", { ru: 1.4, rl: 1.4 }), efekt: "🏹", sonuc: "Kolun hangi açıdaysa ok oraya gider" },
        { tr: "Öbür elinle kirişi göğsüne doğru çek", a: Pz("duz", { ru: 1.5, rl: 1.5, lu: 1.35, ll: 1.5 }), b: Pz("duz", { ru: 1.5, rl: 1.5, lu: -1.2, ll: 1.75 }), efekt: "💪", sonuc: "Ne kadar çekersen ok o kadar uzağa gider" },
        { tr: "Elini bırak (öne aç)", a: Pz("duz", { ru: 1.5, rl: 1.5, lu: -1.2, ll: 1.75 }), b: Pz("duz", { ru: 1.5, rl: 1.5, lu: -1.57, ll: -1.57 }), efekt: "➶", sonuc: "Ok fırlar" },
        { tr: "Hediye balonu vur: süreli süper güç kazan!", a: Pz("yana"), b: Pz("yana"), efekt: "🎁🔥❄️", sonuc: "Üçlü, delici, ateşli, buzlu ok ve daha fazlası" },
        { tr: "Kuleye değen düşman can götürür", a: Pz("yana"), b: Pz("yana"), efekt: "❤️", sonuc: "" }
      ],
      kur() { agacGeo = agac(); camGeo = cam(); sahneKur(); },
      ac() {
        grup.visible = true;
        O.zeminHarita(yamacDoku ||= O.dokuYap(256,256,(c,w,h)=>{
          const r=dekorRast(790473);
          c.fillStyle="#81816a"; c.fillRect(0,0,w,h);
          for (let j=0;j<83;j++) {
            const x=r()*w,y=r()*h,b=5+r()*24,col=j%3?"rgba(85,94,58,.62)":"rgba(132,111,83,.57)";
            for (const a of [-w,0,w]) for (const d of [-h,0,h]) {
              const g=c.createRadialGradient(x+a,y+d,0,x+a,y+d,b);
              g.addColorStop(0,col); g.addColorStop(1,"rgba(100,101,76,0)");
              c.fillStyle=g;c.fillRect(x+a-b,y+d-b,2*b,2*b);
            }
          }
          for (let j=0;j<2550;j++) {
            const x=r()*w,y=r()*h;
            c.fillStyle=j%3?"rgba(54,65,40,.28)":"rgba(168,161,130,.38)";
            c.fillRect(x,y,.6+r()*2.6,.8+r()*3.2);
          }
        },6,6), .97);
        FX.sifirla(); kirikTemizle();
        const k = O.karakter(); O.karakterTak(k, grup, 0, TH + 0.12, 0, S, PI);
        dusmanlar.forEach(kapatD); oklar.forEach(o => { o.aktif = false; o.m.visible = false; });
        Object.assign(A, { var: false, yayKol: 1, yonX: 0.85, yonY: 0.4, guc: 0, gecmis: [], tamT: 0, bekle: 0, fare: !O.kameraKontrol(), gerdi: false });
        can = Z().kolay ? 7 : 5; skor = 0; yok = 0; sure = 0; sayac = 1.5; ilk = 0; bitti = false;
        for (const a in OZELLIK) ozel[a] = 0; panelYazi = "x"; panelCiz(); kalkanM.visible = false;
        skorYaz(); O.fov(52); sahne_(0.001);
      },
      kapat() { dusmanlar.forEach(kapatD); kirikTemizle(); grup.visible = false; O.zeminHarita(null); yay.removeFromParent(); takili.visible = false; const k = O.karakter(); for (const ad of ["solOmuz", "sagOmuz"]) if (k[ad].userData.z0 !== undefined) k[ad].position.z = k[ad].userData.z0; },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        sure += dt;
        if (!O.kameraKontrol()) {      // fare / dokunma: bas-tut çek, bırak at; yön işaretçiye doğru
          A.fare = true; const yariY = 13.5 * Math.tan(26 * PI / 180), px = (O.isaretci.x - 0.5) * 2 * yariY * O.kamera.aspect, py = 4.9 + (0.5 - O.isaretci.y) * 2 * yariY;
          yayEli(tmp); const dx = px - tmp.x, dy = py - tmp.y, n = Math.hypot(dx, dy) || 1; A.yonX = dx / n; A.yonY = dy / n; A.yayKol = dx < 0 ? 0 : 1;
          A.fareT = O.isaretci.basili || O.tus[" "] ? Math.min(1, A.fareT + dt * 1.1) : 0;
          cekisIsle(A.fareT, dt);
        }
        if (!bitti) { sayac -= dt * (var_("zaman") ? 0.45 : 1) * (var_("yavas") ? 0.6 : 1); if (sayac <= 0) { dusmanGonder(); const zor = Math.min(1, sure * Z().rampa / 320); sayac = (5.0 - 2.4 * zor) / Z().yogun; } }      // başta seyrek (5 sn), zamanla 2,6 sn
        const zk = var_("zaman") ? 0.45 : 1, dk = zk * (var_("yavas") ? 0.5 : 1);      // zaman yavaşlatma her şeyi, düşman yavaşlatma sadece düşmanı yavaşlatır
        for (const e of dusmanlar) if (e.aktif) dusmanGuncelle(e, dt * dk);
        for (const o of oklar) if (o.aktif) okGuncelle(o, dt * zk);
        ozellikGuncelle(dt);
        sahne_(dt);
        return 0;
      },
      poz(P, dt) { A.fare = false; nisanOku(P, dt || 0.033); },
      onizle() {
        this.ac(); A.fare = true; A.yayKol = 1; A.yonX = 0.86; A.yonY = 0.5; A.guc = 0.9;
        for (const [tur, x, y] of [["balon", 6.5, 6.5], ["zeplin", -8, 8.4], ["planor", 9.5, 4.2], ["balon", -4.5, 5.2], ["altin", 3.2, 8.8]]) {
          const e = dusmanAl(tur), yon = x > 0 ? -1 : 1; Object.assign(e, { aktif: true, durum: "gel", can: 1, yon, x, y, y0: y, z: 0, t: 0, rz: 0, hasar: 0, hiz: 0 });
          e.m.visible = true; e.ust.visible = true; if (e.alt) e.alt.visible = true; if (e.pervane) e.pervane.visible = true; if (e.alev) e.alev.visible = true;
          e.m.scale.set(tur === "zeplin" || tur === "planor" ? -yon : 1, 1, 1); e.m.position.set(x, y, 0);
        }
        const o = oklar[0]; Object.assign(o, { aktif: true, durum: "uc", x: 3.5, y: 6.2, vx: 8, vy: 1, t: 0 }); o.m.visible = true; o.m.position.set(3.5, 6.2, 0.25); o.m.rotation.z = Math.atan2(1, 8) - PI / 2;
        for (let i = 0; i < 40; i++) sahne_(0.05); A.fare = false;      // kollar duruşa otursun
      }
    };
  }
  return [okcu()];
}
