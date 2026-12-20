// Interactive Game — DÜŞMAN SAVAR (1 ve 2 kişilik)
// Dev oyuncak(lar) üssü korur: yerden tanklar, havadan helikopter ve uçaklar gelir. Oyuncunun kolları VE bacakları
// oyuncağa aynen yansır; yumrukla / tekmeyle değdiğin düşman vurduğun yöne fırlar, ayağını kaldırıp tankın üstüne basınca ezilir.
// Tank 2 vuruşta, helikopter ve uçak 1 vuruşta düşer; ilk vuruşlarda hasar alıp geri savrulur, dumanlar içinde tekrar gelir.
// Düşman türleri, patlama efektleri ve oyuncu vücudu tek veri tabanlı sistemle yönetilir (her şey havuzdan, oyun sırasında yeni nesne yok).
import efektYap from "./efekt.js";
import vucutKur from "./vucut.js";
export default function dusmanKur(O, Y) {
  const { Z, THREE, R, PI, p, kure, sil, koni, kapsul, simit, yKutu, mPlastik, mCam, rast, sinirla, yaklas, D } = O;
  const { kolAci, kolYumusat, kolYaz, Pz, cimDoku, agac, cam, kaya, us, sar, ag, grupYap, kalp } = Y;
  const T = s => O.t(s);
  const AD = O.oyuncuAdlari;
  const UZAT = 1.3, DERIN = 0.7;      // DERIN: vuruşta derinlik (z) toleransı;      // kollar biraz uzun: havadakilere uzanmak kolay olsun

  // ----------------------------------------------------------------------------------------------
  //  Düşman türleri (tek tablo): can = kaç vuruşta düşer, hiz = birim/sn, ol = model ölçeği,
  //  kutu = vuruş kutusu yarı boyları (x, y, z), puan, oran = gelme olasılığı, renkler = patlama parçaları
  // ----------------------------------------------------------------------------------------------
  const TUR = {
    tank: { can: 2, hiz: 2.3, z0: -30, ol: 1.0, kutu: [0.56, 0.4, 0.68], puan: 35, oran: 0.4, hava: false, renk: [0x6c7a38, 0x4b5627, 0x2b2833, 0x93a352] },
    heli: { can: 1, hiz: 3.2, z0: -34, ol: 0.95, kutu: [0.78, 0.5, 0.78], puan: 25, oran: 0.32, hava: true, renk: [0x5d5a78, 0x3e3b55, R.sari, 0x9aa0ab] },
    ucak: { can: 1, hiz: 4.6, z0: -42, ol: 0.9, kutu: [1.05, 0.32, 0.72], puan: 15, oran: 0.28, hava: true, renk: [0x6e7f99, R.kirmizi, 0xe8ecf2, 0x3c4658] }
  };
  const ILK_SIRA = ["tank", "heli", "ucak"];      // ilk üç düşman her türü tanıtır

  // ---------------------------------- MODELLER (tamamı kodla, oyuncak tarzı) ----------------------------------
  function tankYap() {
    const g = new THREE.Group(), YS = 0x6c7a38, KY = 0x4b5627, AC = 0x93a352, PAL = 0x2b2833, TEK = 0x9aa0ab;
    const l = [
      p(yKutu(0.8, 0.24, 1.2, 0.07), YS, 0, 0.36, 0),
      p(yKutu(0.74, 0.13, 0.34, 0.05), YS, 0, 0.3, 0.66, -0.5, 0, 0),
      p(yKutu(0.7, 0.13, 0.26, 0.05), YS, 0, 0.31, -0.64, 0.4, 0, 0),
      p(yKutu(0.66, 0.04, 0.86, 0.02), KY, 0, 0.49, -0.05),
      p(kure(8), 0xfff2b0, -0.27, 0.41, 0.66, 0, 0, 0, 0.055), p(kure(8), 0xfff2b0, 0.27, 0.41, 0.66, 0, 0, 0, 0.055),
      p(sil(10), 0x3a3a44, 0.28, 0.52, -0.52, 0, 0, 0, 0.045, 0.12, 0.045), p(sil(10), 0x3a3a44, -0.28, 0.52, -0.52, 0, 0, 0, 0.045, 0.12, 0.045),
      p(yKutu(0.2, 0.08, 0.16, 0.02), 0x8a5a2a, -0.2, 0.53, -0.38), p(yKutu(0.2, 0.08, 0.16, 0.02), 0x8a5a2a, 0.2, 0.53, -0.38)      // yedek bidonlar
    ];
    for (const [x, z, r] of [[-0.2, 0.3, 0.13], [0.22, -0.22, 0.16], [0.05, -0.5, 0.09], [-0.26, -0.3, 0.08]]) l.push(p(kure(10), AC, x, 0.49, z, 0, 0, 0, r, 0.022, r * 1.25));
    for (const s of [-1, 1]) {
      l.push(p(yKutu(0.24, 0.26, 1.4, 0.11), PAL, s * 0.48, 0.17, 0), p(yKutu(0.29, 0.04, 1.44, 0.015), YS, s * 0.48, 0.32, 0));
      for (let i = 0; i < 6; i++) l.push(p(sil(14), TEK, s * 0.56, 0.14, -0.55 + i * 0.22, 0, 0, PI / 2, 0.085, 0.05, 0.085), p(sil(8), 0x5b5f68, s * 0.585, 0.14, -0.55 + i * 0.22, 0, 0, PI / 2, 0.035, 0.03, 0.035));
      for (const z of [-0.68, 0.68]) l.push(p(sil(14), 0x5b5f68, s * 0.56, 0.2, z, 0, 0, PI / 2, 0.075, 0.055, 0.075));
      for (let i = 0; i < 12; i++) l.push(p(yKutu(0.245, 0.02, 0.05, 0.005), 0x1c1a22, s * 0.48, 0.305, -0.62 + i * 0.113));      // palet dişleri
    }
    for (const sx of [-1, 1]) {
      l.push(p(yKutu(0.078, 0.17, 0.91, 0.022), KY, sx * 0.407, 0.407, 0),
        p(yKutu(0.082, 0.032, 0.82, 0.009), AC, sx * 0.413, 0.466, 0));
      for (let i = 0; i < 5; i++) {
        l.push(p(yKutu(0.027, 0.061, 0.045, 0.009), TEK, sx * 0.452, 0.423, -0.35 + i * 0.173));
      }
      l.push(p(simit(0.061, 0.013, PI * 2, 12), PAL, sx * 0.27, 0.413, 0.681));
    }
    for (let i = 0; i < 6; i++) l.push(p(yKutu(0.43, 0.012, 0.029, 0.004), 0x303420, 0, 0.516, -0.21 - i * 0.062));
    const govde = ag(l); g.add(govde);
    const kule = new THREE.Group(); kule.position.set(0, 0.5, -0.06); g.add(kule);
    kule.add(ag([
      p(kure(18), YS, 0, 0.06, 0, 0, 0, 0, 0.36, 0.17, 0.42), p(sil(18), KY, 0, 0, 0, 0, 0, 0, 0.35, 0.05, 0.35),
      p(sil(14), YS, 0.12, 0.2, -0.1, 0, 0, 0, 0.11, 0.05, 0.11), p(kure(10), KY, 0.12, 0.23, -0.1, 0, 0, 0, 0.065, 0.025, 0.065),
      p(sil(12), YS, 0, 0.08, 0.38, PI / 2, 0, 0, 0.08, 0.16, 0.08), p(sil(12), 0x5a6430, 0, 0.08, 0.72, PI / 2, 0, 0, 0.046, 0.62, 0.046),
      p(sil(12), 0x3d4420, 0, 0.08, 1.04, PI / 2, 0, 0, 0.064, 0.11, 0.064), p(sil(10), 0x23202a, 0, 0.08, 1.1, PI / 2, 0, 0, 0.034, 0.02, 0.034),
      p(sil(6), 0x2d2a33, -0.2, 0.36, -0.22, 0, 0, 0, 0.012, 0.44, 0.012), p(kure(6), R.kirmizi, -0.2, 0.58, -0.22, 0, 0, 0, 0.032),
      p(sil(14), R.kirmizi, 0.355, 0.07, 0, 0, 0, PI / 2, 0.075, 0.012, 0.075), p(sil(14), R.kirmizi, -0.355, 0.07, 0, 0, 0, PI / 2, 0.075, 0.012, 0.075),
      p(sil(10), R.sari, 0.358, 0.07, 0, 0, 0, PI / 2, 0.03, 0.014, 0.03), p(sil(10), R.sari, -0.358, 0.07, 0, 0, 0, PI / 2, 0.03, 0.014, 0.03)
    ]));
    return { g, kule, donen: [] };
  }
  function heliYap() {
    const g = new THREE.Group(), GV = 0x5d5a78, KY = 0x3e3b55, SR = R.sari;
    g.add(ag([
      p(kure(18), GV, 0, 0, 0, 0, 0, 0, 0.42, 0.4, 0.62), p(kure(14), KY, 0, -0.16, -0.05, 0, 0, 0, 0.36, 0.22, 0.5),
      p(sil(12), GV, 0, 0.1, -0.86, PI / 2, 0, 0, 0.075, 0.95, 0.075), p(sil(12), SR, 0, 0.1, -0.62, PI / 2, 0, 0, 0.08, 0.08, 0.08), p(sil(12), SR, 0, 0.1, -0.98, PI / 2, 0, 0, 0.08, 0.08, 0.08),
      p(yKutu(0.04, 0.34, 0.22, 0.015), GV, 0, 0.27, -1.3, -0.25, 0, 0), p(yKutu(0.36, 0.035, 0.14, 0.012), GV, 0, 0.12, -1.22),
      p(yKutu(0.78, 0.04, 0.15, 0.015), KY, 0, -0.06, -0.02),
      p(sil(12), 0x3a3a44, -0.38, -0.12, 0.02, PI / 2, 0, 0, 0.055, 0.38, 0.055), p(sil(12), 0x3a3a44, 0.38, -0.12, 0.02, PI / 2, 0, 0, 0.055, 0.38, 0.055),
      p(koni(10), R.kirmizi, -0.38, -0.12, 0.25, PI / 2, 0, 0, 0.055, 0.1, 0.055), p(koni(10), R.kirmizi, 0.38, -0.12, 0.25, PI / 2, 0, 0, 0.055, 0.1, 0.055),
      p(sil(10), 0x2f2d40, 0, 0.42, 0, 0, 0, 0, 0.07, 0.1, 0.07), p(kure(10), KY, 0, 0.36, -0.08, 0, 0, 0, 0.2, 0.1, 0.3),
      p(sil(8), 0x2f2d40, -0.3, -0.46, 0, PI / 2, 0, 0, 0.03, 1.0, 0.03), p(sil(8), 0x2f2d40, 0.3, -0.46, 0, PI / 2, 0, 0, 0.03, 1.0, 0.03),
      p(koni(8), 0x2f2d40, -0.3, -0.42, 0.52, -PI / 3, 0, 0, 0.03, 0.12, 0.03), p(koni(8), 0x2f2d40, 0.3, -0.42, 0.52, -PI / 3, 0, 0, 0.03, 0.12, 0.03),
      p(sil(8), 0x2f2d40, -0.24, -0.33, 0.22, 0, 0, 0.4, 0.022, 0.26, 0.022), p(sil(8), 0x2f2d40, 0.24, -0.33, 0.22, 0, 0, -0.4, 0.022, 0.26, 0.022),
      p(sil(8), 0x2f2d40, -0.24, -0.33, -0.22, 0, 0, 0.4, 0.022, 0.26, 0.022), p(sil(8), 0x2f2d40, 0.24, -0.33, -0.22, 0, 0, -0.4, 0.022, 0.26, 0.022),
      p(yKutu(0.5, 0.06, 0.04, 0.01), SR, 0, 0.05, -0.6), p(kure(6), R.kirmizi, 0, -0.38, 0.32, 0, 0, 0, 0.04)
    ]));
    const govdeDetay = [];
    for (const sx of [-1, 1]) {
      govdeDetay.push(
        p(yKutu(0.045, 0.136, 0.47, 0.035), 0xf4af35, sx * 0.389, -0.034, -0.10),
        p(yKutu(0.056, 0.152, 0.25, 0.041), 0x25395a, sx * 0.366, 0.16, -0.11),
        p(yKutu(0.044, 0.03, 0.103, 0.006), 0xd8d4c4, sx * 0.41, -0.012, -0.27),
        p(kure(10), sx < 0 ? 0xff4b42 : 0x48db87, sx * 0.43, -0.072, 0.03, 0, 0, 0, 0.042)
      );
    }
    govdeDetay.push(p(kure(12), 0xfff2af, 0, -0.3, 0.46, 0, 0, 0, 0.085, 0.06, 0.07));
    g.add(ag(govdeDetay));
    const camM = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), mCam); camM.scale.set(0.33, 0.27, 0.34); camM.position.set(0, 0.06, 0.36); g.add(camM);
    camM.geometry.setAttribute("color", new THREE.Float32BufferAttribute(new Array(camM.geometry.attributes.position.count * 3).fill(0).map((_, i) => [0.62, 0.88, 1][i % 3]), 3));
    const rotor = ag([p(yKutu(1.72, 0.025, 0.12, 0.01), 0x2b2a36, 0, 0, 0), p(yKutu(0.12, 0.025, 1.72, 0.01), 0x2b2a36, 0, 0, 0), p(sil(12), SR, 0, 0.02, 0, 0, 0, 0, 0.08, 0.05, 0.08),
      p(yKutu(0.1, 0.03, 0.13, 0.01), SR, 0.8, 0.005, 0), p(yKutu(0.1, 0.03, 0.13, 0.01), SR, -0.8, 0.005, 0), p(yKutu(0.13, 0.03, 0.1, 0.01), SR, 0, 0.005, 0.8), p(yKutu(0.13, 0.03, 0.1, 0.01), SR, 0, 0.005, -0.8)]);
    rotor.position.y = 0.5; g.add(rotor);
    const kuyruk = ag([p(yKutu(0.02, 0.38, 0.06, 0.01), 0x2b2a36, 0, 0, 0), p(yKutu(0.02, 0.06, 0.38, 0.01), 0x2b2a36, 0, 0, 0)]);
    kuyruk.position.set(0.07, 0.27, -1.33); g.add(kuyruk);
    return { g, donen: [{ m: rotor, eksen: "y", hiz: 26 }, { m: kuyruk, eksen: "x", hiz: 34 }] };
  }
  function ucakYap() {
    const g = new THREE.Group(), GV = 0x6e7f99, AC = 0xc9d3e0, KR = R.kirmizi;
    g.add(ag([
      p(kapsul(0.2, 1.0), GV, 0, 0, 0, PI / 2, 0, 0), p(kapsul(0.165, 0.9), AC, 0, -0.06, 0.02, PI / 2, 0, 0),
      p(sil(18), KR, 0, 0, 0.64, PI / 2, 0, 0, 0.215, 0.14, 0.215), p(simit(0.2, 0.025, PI * 2, 18), 0x3c4658, 0, 0, 0.72),
      p(yKutu(2.1, 0.06, 0.44, 0.03), GV, 0, -0.05, 0.08), p(yKutu(0.26, 0.065, 0.45, 0.02), KR, -0.94, -0.05, 0.08), p(yKutu(0.26, 0.065, 0.45, 0.02), KR, 0.94, -0.05, 0.08),
      p(sil(14), 0xe8ecf2, -0.6, -0.01, 0.08, 0, 0, 0, 0.12, 0.012, 0.12), p(sil(14), KR, -0.6, -0.005, 0.08, 0, 0, 0, 0.06, 0.012, 0.06),
      p(sil(14), 0xe8ecf2, 0.6, -0.01, 0.08, 0, 0, 0, 0.12, 0.012, 0.12), p(sil(14), KR, 0.6, -0.005, 0.08, 0, 0, 0, 0.06, 0.012, 0.06),
      p(yKutu(0.82, 0.045, 0.26, 0.02), GV, 0, 0.03, -0.64), p(yKutu(0.045, 0.34, 0.3, 0.02), GV, 0, 0.19, -0.64, -0.2, 0, 0), p(yKutu(0.05, 0.1, 0.22, 0.015), KR, 0, 0.32, -0.67, -0.2, 0, 0),
      p(sil(8), 0x3c4658, -0.42, -0.25, 0.2, 0, 0, 0, 0.022, 0.36, 0.022), p(sil(8), 0x3c4658, 0.42, -0.25, 0.2, 0, 0, 0, 0.022, 0.36, 0.022),
      p(sil(12), 0x222028, -0.42, -0.44, 0.2, 0, 0, PI / 2, 0.08, 0.05, 0.08), p(sil(12), 0x222028, 0.42, -0.44, 0.2, 0, 0, PI / 2, 0.08, 0.05, 0.08),
      p(sil(8), 0x3c4658, 0.12, -0.05, 0.6, 0, 0, PI / 2, 0.03, 0.12, 0.03), p(sil(8), 0x3c4658, -0.12, -0.05, 0.6, 0, 0, PI / 2, 0.03, 0.12, 0.03),
      p(yKutu(0.5, 0.012, 0.06, 0.005), R.sari, 0, 0.12, -0.2)
    ]));
    const kanatDetay = [];
    for (const sx of [-1, 1]) {
      kanatDetay.push(
        p(yKutu(0.67, 0.033, 0.19, 0.024), 0x8294aa, sx * 0.62, -0.052, -0.156, 0, sx * 0.15, 0),
        p(yKutu(0.6, 0.014, 0.026, 0.006), 0x34465b, sx * 0.62, -0.03, -0.102, 0, sx * 0.15, 0),
        p(kure(10), sx < 0 ? 0xff4b42 : 0x48db87, sx * 1.07, -0.043, 0.155, 0, 0, 0, 0.047, 0.023, 0.04),
        p(yKutu(0.024, 0.092, 0.42, 0.012), 0x314254, sx * 0.187, 0.04, -0.16)
      );
      for (let i = 0; i < 4; i++) kanatDetay.push(p(kure(6), 0xd4deea, sx * (0.31 + i * 0.15), -0.012, 0.23, 0, 0, 0, 0.018, 0.009, 0.018));
    }
    g.add(ag(kanatDetay));
    const camM = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 14), mCam); camM.scale.set(0.15, 0.13, 0.27); camM.position.set(0, 0.17, 0.1); g.add(camM);
    camM.geometry.setAttribute("color", new THREE.Float32BufferAttribute(new Array(camM.geometry.attributes.position.count * 3).fill(0).map((_, i) => [0.62, 0.88, 1][i % 3]), 3));
    const pervane = ag([p(yKutu(0.07, 0.66, 0.02, 0.01), 0x2b2833, 0, 0, 0), p(yKutu(0.66, 0.07, 0.02, 0.01), 0x2b2833, 0, 0, 0), p(koni(12), 0xe8e8ee, 0, 0, 0.05, PI / 2, 0, 0, 0.08, 0.15, 0.08)]);
    pervane.position.z = 0.8; g.add(pervane);
    return { g, donen: [{ m: pervane, eksen: "z", hiz: 40 }] };
  }
  const MODEL = { tank: tankYap, heli: heliYap, ucak: ucakYap };

  // ---------------------------------- PATLAMA / DUMAN / ENKAZ (ortak efekt havuzu: efekt.js) ----------------------------------
  const { kur: fxKur, ates, duman, parcaAt, patla, guncelle: fxGuncelle, sifirla: fxSifirla } = efektYap(O);
  const V = vucutKur(O, Y);      // ortak tüm vücut aynası (vucut.js)

  // ---------------------------------- OYUN ----------------------------------
  function dusmanSavar(iki) {
    let grup, toprakM, can, sure, sayac, ilk, bitti, dusmanlar = [], oy = [], durT = 0;
    const tmp = new THREE.Vector3(), ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), duzlem = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), kesis = new THREE.Vector3();
    const oyuncuYap = (k, x, S) => V.oyuncuYap(k, x, S, { kayMax: iki ? 6 : 2.5 }), vucutOku = V.vucutOku, oyuncuCiz = V.oyuncuCiz;
    // ---------------- düşmanlar ----------------
    function dusmanAl(tur) {
      let e = dusmanlar.find(d => d.tur === tur && !d.aktif);
      if (!e) { const m = MODEL[tur](); m.g.scale.setScalar(TUR[tur].ol); m.g.traverse(c => { if (c.isMesh) c.castShadow = true; }); grup.add(m.g); e = { tur, m, aktif: false }; dusmanlar.push(e); }
      return e;
    }
    function dusmanGonder() {
      const aktifSay = dusmanlar.filter(d => d.aktif && d.durum !== "ucus" && d.durum !== "ezik").length, zor = Math.min(1, sure * Z().rampa / 240);
      if (aktifSay >= (iki ? 6 : 4) + Math.round(zor * (iki ? 4 : 3))) return;
      let tur = ilk < ILK_SIRA.length ? ILK_SIRA[ilk++] : null;
      if (!tur) { let r = Math.random(); for (const t in TUR) { r -= TUR[t].oran; if (r <= 0) { tur = t; break; } } tur = tur || "tank"; }
      const TR_ = TUR[tur], e = dusmanAl(tur), o = oy[iki ? rast(2) : 0], S = o.S, yon = Math.random() < 0.5 ? -1 : 1;
      let hx, hy;
      if (tur === "tank") { hx = o.x0 + yon * (0.62 + Math.random() * 0.22) * S; hy = 0; }
      else {      // omuzdan uzanılabilecek bir noktaya gelir: helikopter yana / orta yüksekliğe, uçak yukarılara
        const fi = tur === "heli" ? 1.0 + Math.random() * 1.0 : 1.7 + Math.random() * 1.0, Rr = 0.57 * S * UZAT * (0.62 + Math.random() * 0.3);
        hx = o.x0 + yon * 0.33 * S + yon * Math.sin(fi) * Rr; hy = Math.max(0.95 * S, 0.1 + 1.31 * S - Math.cos(fi) * Rr);
      }
      const zr = Z(), hizK = zr.hiz * (1 + 0.45 * zor);
      Object.assign(e, { aktif: true, durum: "gel", can: TR_.can, hiz: TR_.hiz * hizK * (0.9 + Math.random() * 0.2), hx, hy, x: hx + (Math.random() - 0.5) * (tur === "tank" ? 2 : 5), y: tur === "ucak" ? hy + 2.5 : hy, z: TR_.z0 - Math.random() * 4,
        vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, t: 0, vurT: 0, hasar: 0, dumanT: 0, gectiMi: false, sahip: oy.indexOf(o), skala: 1, ses: null, sesCaldi: false });
      e.m.g.visible = true; e.m.g.scale.setScalar(TR_.ol);
    }
    const sesSus = e => { if (e.ses) { e.ses.dur(); e.ses = null; } };
    const kapatD = e => { e.aktif = false; e.m.g.visible = false; sesSus(e); };
    function vur(e, o, u) {
      const TR_ = TUR[e.tur], hiz = u.v.length();
      const yon = hiz > 1.5 ? tmp.copy(u.v).divideScalar(hiz) : tmp.set(e.x - u.p.x, e.y - u.p.y, -0.6).normalize();
      yon.z = Math.min(yon.z, 0) - 0.35; yon.y += 0.25; yon.normalize();
      e.can--; e.vurT = 0.45;
      ates(u.p.x, u.p.y, e.z + 0.1, 0.35 * TR_.ol, 0.25); O.parAt(u.p.x, u.p.y, e.z, 10, 0xffe066, 5, 0.1);
      O.cal("yumruk", 0.9, u.el ? 1 : 0.8); O.sarsinti(0.12);
      if (e.can <= 0) {      // yok oldu: vurduğun yöne fırlar, dönerek uçar, yere çarpınca büyük patlama
        const g = 13 + Math.min(10, hiz * 0.8);
        sesSus(e); e.durum = "ucus"; e.t = 0; e.vx = yon.x * g; e.vy = yon.y * g + 4; e.vz = yon.z * g;
        e.wx = (Math.random() - 0.5) * 14; e.wy = (Math.random() - 0.5) * 14; e.wz = (Math.random() - 0.5) * 18;
        patla(e.x, e.y + 0.2, e.z, 0.7 * TR_.ol + 0.2, TR_.renk, false);
        o.skor += TR_.puan; o.yok++; skorYaz(); O.durumYaz("💥 " + T("Yok edildi!") + " +" + TR_.puan);
      } else {      // hasar: geri savrulur, döner, dumanlar içinde tekrar gelir
        e.durum = "geri"; e.t = 0; e.hasar = TR_.can - e.can;
        e.vx = yon.x * 7; e.vy = TR_.hava ? yon.y * 3 : 3.5; e.vz = Math.min(-8, yon.z * 10);
        e.wy = (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 4); e.wz = TR_.hava ? (Math.random() - 0.5) * 9 : 0;
        O.durumYaz("👊 " + T("Bir daha vur!"));
      }
    }
    function ez(e, o) {
      const TR_ = TUR[e.tur];
      e.durum = "ezik"; e.t = 0; e.can = 0;
      patla(e.x, 0.35, e.z, 1.05, TR_.renk, true); O.cal("kaza", 0.75, 0.9);
      const puan = TR_.puan + 15; o.skor += puan; o.yok++; skorYaz(); O.durumYaz("🦶 " + T("Ezildi!") + " +" + puan);
    }
    function gecti(e) {
      e.gectiMi = true; can--; O.cal("duvarCarp", 0.8); O.flas(); O.sarsinti(0.35); O.durumYaz("💥 " + T("Düşman geçti!")); skorYaz();
      if (can <= 0 && !bitti) {
        bitti = true; O.cal("kaybet");
        setTimeout(() => {
          if (!grup.visible) return;
          if (!iki) O.bitir(oy[0].skor, { baslik: "Üs düştü!", satir: T("Yok edilen") + ": " + oy[0].yok });
          else {
            const a = oy[0].skor, b = oy[1].skor, k = a === b ? -1 : a > b ? 0 : 1;
            O.bitir(Math.max(a, b), { baslik: k < 0 ? "🤝 " + T("Berabere!") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: AD[0] + " " + a + "  •  " + AD[1] + " " + b });
          }
        }, 1300);
      }
    }
    function skorYaz() {
      if (iki) { O.solYaz(AD[0] + " " + oy[0].skor); O.sagYaz(AD[1] + " " + oy[1].skor); O.ortaYaz(kalp(can)); }
      else { O.solYaz(String(oy[0].skor)); O.sagYaz(kalp(can)); }
    }
    // Uzuv ile düşman çarpışması (dokunmak yeter); tankta ayakla: hızlı tekme = vuruş, kaldırıp basma = ezme
    function carpismaBak(e) {
      if (e.vurT > 0 || (e.durum !== "gel" && e.durum !== "geri")) return;
      const TR_ = TUR[e.tur], [kx, ky, kz] = TR_.kutu, ol = TR_.ol, cy = e.tur === "tank" ? 0.35 * ol : e.y;
      for (const o of oy) for (const u of o.uz) {
        const r = (u.el ? 0.32 : 0.27) * o.S, dx = Math.abs(u.p.x - e.x), dy = Math.abs(u.p.y - cy), dz = Math.max(0, Math.abs(u.p.z - e.z) - DERIN), hiz = u.v.length();
        if (e.tur === "tank" && !u.el) {
          if (u.kalkT > 0 && u.v.y < -0.9 && dx < kx * ol + r + 0.2 && dz < kz * ol + r + 0.4 && u.p.y < 1.05 * ol) { ez(e, o); return; }
          if (hiz > 2.0 && dx < kx * ol + r && dy < ky * ol + r && dz < kz * ol + r) { vur(e, o, u); return; }
          continue;
        }
        if (!u.el && hiz < 1.6) continue;
        if (dx < kx * ol + r && dy < ky * ol + r && dz < kz * ol + r) { vur(e, o, u); return; }
      }
    }
    function dusmanGuncelle(e, dt) {
      const TR_ = TUR[e.tur], m = e.m; e.t += dt; e.vurT -= dt;
      for (const d of m.donen) d.m.rotation[d.eksen] += d.hiz * dt * (e.durum === "ucus" ? 0.4 : 1);
      if (e.durum === "gel" || e.durum === "gecti") {
        const yakin = sinirla((e.z + 14) / 14, 0, 1);      // son 14 birimde hedef şeride oturur
        e.z += e.hiz * dt;
        const hedefX = e.tur === "tank" && e.z > -4 ? e.hx + Math.sign(e.hx - oy[e.sahip].x) * 0.1 : e.hx;
        const vx = (yaklas(e.x, hedefX, us(dt, 0.6 + yakin * 2.4)) - e.x) / Math.max(dt, 1e-4); e.x += vx * dt;
        if (e.tur === "tank") { e.y = Math.abs(Math.sin(e.t * 9)) * 0.025; e.ry = Math.atan2(vx * 0.25, e.hiz); e.rx = Math.sin(e.t * 9) * 0.02; }
        else if (e.tur === "heli") { e.y = yaklas(e.y, e.hy + Math.sin(e.t * 2.2) * 0.12, us(dt, 2)); e.rx = 0.16; e.rz = -vx * 0.12 + Math.sin(e.t * 1.3) * 0.05; e.ry = 0; }
        else { e.y = yaklas(e.y, e.hy + Math.sin(e.t * 1.7) * 0.08, us(dt, 0.9 + yakin * 2)); e.rz = -vx * 0.18 + Math.sin(e.t * 2.1) * 0.08; e.rx = (e.y - e.hy) * 0.08; e.ry = 0; }
        if (e.tur === "ucak" && !e.sesCaldi && e.durum === "gel" && e.z > -e.hiz * 3.75) { e.sesCaldi = true; e.ses = O.sesOynat("ucakGecis", 0.7, 0.94 + Math.random() * 0.12); }
        if (e.hasar > 0) { e.dumanT -= dt; if (e.dumanT <= 0) { e.dumanT = 0.11 / e.hasar; duman(e.x, e.y + 0.45 * TR_.ol, e.z - 0.3, 0.35 * TR_.ol, 1.1, 0, 0.12); } }
        if (e.durum === "gel" && e.z > (e.tur === "tank" ? 0.9 : 0.75)) { e.durum = "gecti"; gecti(e); }
        if (e.z > 10) kapatD(e);
      } else if (e.durum === "geri") {
        const sn = Math.exp(-dt * 2.2); e.vx *= sn; e.vz *= sn;
        if (TR_.hava) { e.vy += (e.hy - e.y) * 6 * dt; e.vy *= Math.exp(-dt * 3); }
        else { e.vy -= 18 * dt; }
        e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt;
        if (!TR_.hava && e.y < 0) { e.y = 0; e.vy = Math.abs(e.vy) * 0.3; O.parAt(e.x, 0.1, e.z, 4, 0xc9a26a, 2, 0.1); }
        e.ry += e.wy * dt; e.rz += e.wz * dt; e.wy *= Math.exp(-dt * 2.5); e.wz *= Math.exp(-dt * 2.5);
        e.dumanT -= dt; if (e.dumanT <= 0) { e.dumanT = 0.05; duman(e.x, e.y + 0.3, e.z, 0.4 * TR_.ol, 0.9, 0, 0.1); }
        if (e.t > 1.05) { e.durum = "gel"; e.ry = sar(e.ry); e.rz = sar(e.rz); const o = oy[e.sahip]; e.hx = sinirla(e.x, o.x0 - 1.05 * o.S, o.x0 + 1.05 * o.S); }      // savrulduğu yerden devam eder; yalnız yoldan çıktıysa kenara çekilir
        else if (e.t > 0.6) { e.ry *= Math.exp(-dt * 6); e.rz *= Math.exp(-dt * 6); }
        e.hiz = TR_.hiz * Z().hiz * (1 + 0.45 * Math.min(1, sure * Z().rampa / 240));
      } else if (e.durum === "ucus") {
        e.vy -= 12 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt;
        e.rx += e.wx * dt; e.ry += e.wy * dt; e.rz += e.wz * dt;
        e.dumanT -= dt; if (e.dumanT <= 0) { e.dumanT = 0.035; duman(e.x, e.y, e.z, 0.5 * TR_.ol, 1.0, 0, 0.08); if (Math.random() < 0.6) ates(e.x, e.y, e.z, 0.32 * TR_.ol, 0.22); }
        if ((e.y < 0.15 && e.t > 0.12) || e.t > 2.4 || Math.abs(e.x) > 30) { patla(e.x, Math.max(0.3, e.y), e.z, 1.35, TR_.renk, e.y < 0.6); kapatD(e); }
      } else if (e.durum === "ezik") {
        const f = Math.min(1, e.t / 0.12); e.m.g.scale.set(TR_.ol * (1 + 0.3 * f), TR_.ol * (1 - 0.78 * f), TR_.ol * (1 + 0.18 * f));
        if (e.t > 0.9) e.y -= dt * 0.5;
        e.dumanT -= dt; if (e.dumanT <= 0) { e.dumanT = 0.12; duman(e.x + (Math.random() - 0.5) * 0.4, 0.25, e.z, 0.4, 1.2, 0, 0.1); }
        if (e.t > 1.8) kapatD(e);
      }
      if (e.tur === "tank" && m.kule) { const o = oy[e.sahip]; m.kule.rotation.y = e.durum === "gel" ? yaklas(m.kule.rotation.y, sar(Math.atan2(o.x - e.x, 0 - e.z) - e.ry), us(dt, 3)) : m.kule.rotation.y + dt * (e.durum === "ucus" ? 9 : 0); }
      m.g.position.set(e.x, e.y, e.z); m.g.rotation.set(e.rx, e.ry, e.rz);
    }
    // Yaklaşan tank ve helikopterlerin döngü sesi: en yakını ne kadar yakınsa o kadar yüksek
    function motorSesi() {
      const yak = { tank: 99, heli: 99 };
      for (const e of dusmanlar) if (e.aktif && (e.durum === "gel" || e.durum === "geri") && e.tur in yak) { const d = Math.hypot(e.x - oy[e.sahip].x, e.z); if (d < yak[e.tur]) yak[e.tur] = d; }
      if (yak.tank < 40) O.sesDongu("tankPalet", 0.12 + 0.5 * sinirla(1 - yak.tank / 32, 0, 1), 1);
      if (yak.heli < 42) O.sesDongu("heliPervane", 0.1 + 0.45 * sinirla(1 - yak.heli / 34, 0, 1), 1);
    }
    function sahne_(dt) {
      for (const o of oy) oyuncuCiz(o, dt);
      fxGuncelle(dt);
      if (iki) { O.hPoz.set(0, 5.4, 8.4); O.hBak.set(0, 1.2, -9); }
      else { O.hPoz.set(0.5 + oy[0].x * 0.3, 4.8, 6.6); O.hBak.set(oy[0].x * 0.4, 1.3, -9); }
    }
    function sahneKur() {
      grup = grupYap(); fxKur(grup);
      const gen = iki ? 13 : 8;
      const toprakDk = O.dokuYap(512, 512, (c, w, h) => {
        c.fillStyle = "#c9a26a"; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 5200; i++) { c.fillStyle = `rgba(${Math.random() > 0.5 ? "236,206,150" : "120,84,44"},${0.1 + Math.random() * 0.18})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
        for (const x of [0.22, 0.38, 0.62, 0.78]) { c.fillStyle = "rgba(110,76,40,.28)"; for (let y = 0; y < h; y += 10) c.fillRect(x * w - 9, y, 18, 6); }      // palet izleri
        for (let i = 0; i < 26; i++) { const x = Math.random() * w, y = Math.random() * h, r = 6 + Math.random() * 14; c.fillStyle = "rgba(96,70,40,.3)"; c.beginPath(); c.ellipse(x, y, r, r * 0.7, 0, 0, 7); c.fill(); }
      }, 1, 7);
      toprakM = new THREE.Mesh(new THREE.PlaneGeometry(gen, 70), new THREE.MeshStandardMaterial({ map: toprakDk, roughness: 0.95 }));
      toprakM.rotation.x = -PI / 2; toprakM.position.set(0, 0.012, -27); toprakM.receiveShadow = true; grup.add(toprakM);
      const l = [], kaba = [];
      const kum = (x, z, ry) => { for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) l.push(p(kapsul(0.13, 0.32), 0xb79a62, x + (i - 2) * 0.5 * Math.cos(ry) + (k ? 0.25 : 0), 0.14 + k * 0.24, z + (i - 2) * 0.5 * Math.sin(ry), 0, ry, PI / 2)); };
      const kirpi = (x, z, r) => { for (let i = 0; i < 3; i++) l.push(p(yKutu(0.09, 1.15, 0.09, 0.02), 0x6b6f7a, x, 0.4, z, i === 0 ? 0.8 : i === 1 ? -0.8 : 0, r + i * 1.05, i === 2 ? 0.8 : 0)); };
      const varil = (x, z, renk) => l.push(p(sil(14), renk, x, 0.38, z, 0, 0, 0, 0.28, 0.76, 0.28), p(sil(14), 0x3a3a44, x, 0.58, z, 0, 0, 0, 0.29, 0.05, 0.29), p(sil(14), 0x3a3a44, x, 0.18, z, 0, 0, 0, 0.29, 0.05, 0.29));
      for (const s of [-1, 1]) {
        kum(s * (gen / 2 + 1.2), -2.5, s * 0.25); kum(s * (gen / 2 + 1.6), -14, -s * 0.2);
        for (let z = -6; z > -48; z -= 9 + Math.random() * 4) kirpi(s * (gen / 2 + 0.6 + Math.random() * 1.5), z, Math.random());
        varil(s * (gen / 2 + 2.6), -6.5, R.kirmizi); varil(s * (gen / 2 + 3.1), -7.2, 0x4b5627);
        for (let z = 6; z > -70; z -= 3.5 + Math.random() * 3) {
          const x = s * (gen / 2 + 4 + Math.random() * 14), m = new THREE.Mesh(Math.random() < 0.5 ? agacGeo : camGeo, mPlastik);
          m.position.set(x, 0, z); m.scale.setScalar(0.8 + Math.random() * 0.5); m.rotation.y = Math.random() * 6; m.castShadow = true; grup.add(m);
          if (Math.random() < 0.3) { const k = new THREE.Mesh(kayaGeo, mPlastik); k.position.set(s * (gen / 2 + 2 + Math.random() * 3), 0, z - 1.5); k.scale.setScalar(0.4 + Math.random() * 0.4); grup.add(k); }
        }
      }
      // Uzakta düşman kalesi: sur, kuleler, koyu bayraklar
      const KZ = -58;
      kaba.push(p(yKutu(18, 2.2, 1.4, 0.1), 0x7b7f8e, 0, 1.1, KZ));
      for (let i = -8; i <= 8; i += 1.4) kaba.push(p(yKutu(0.7, 0.5, 1.45, 0.06), 0x7b7f8e, i, 2.45, KZ));
      for (const x of [-9, -3.2, 3.2, 9]) kaba.push(p(sil(16), 0x6a6e7c, x, 2, KZ, 0, 0, 0, 1.1, 4, 1.1), p(koni(16), 0x3e3b55, x, 4.7, KZ, 0, 0, 0, 1.35, 1.4, 1.35), p(sil(6), 0x2b2833, x, 5.9, KZ, 0, 0, 0, 0.04, 1.2, 0.04), p(yKutu(0.8, 0.5, 0.04, 0.02), 0x3a2850, x + 0.42, 6.25, KZ));
      O.cevre.surIsle(kaba, 0, KZ + 0.72, 17.9, 2.2, 0x7b7f8e, 0x5a5d74);
      for (const x of [-9, -3.2, 3.2, 9]) {
        O.cevre.kuleIsle(kaba, x, KZ, 1.1, 4, 0x6a6e7c, 0x8b8fa3);
        for (let i = 0; i < 5; i++) {
          const r = 1.32 - i * 0.206;
          kaba.push(p(simit(r, 0.034, PI * 2, 24), 0x595570, x, 4.04 + i * 0.214, KZ, PI / 2));
        }
      }
      kaba.push(p(yKutu(4.28, 2.0, 0.3, 0.39), 0x5d6072, 0, 1, KZ + 0.79),
        p(yKutu(3.67, 1.79, 0.3, 0.35), 0x2b2833, 0, 0.895, KZ + 0.93));
      for (let i = -4; i <= 4; i++) kaba.push(p(yKutu(0.09, 1.49, 0.06, 0.012), 0x777889, i * 0.365, 0.79, KZ + 1.09));
      for (let i = 0; i < 9; i++) kaba.push(p(kure(14), [0x5fae58, 0x6cbd62, 0x52a04e][i % 3], -40 + i * 10 + Math.random() * 4, -2, -80 - Math.random() * 10, 0, 0, 0, 9 + Math.random() * 5, 6 + Math.random() * 3, 6));
      for (let i = 0; i < 7; i++) { const x = -30 + i * 10 + Math.random() * 5, y = 13 + Math.random() * 6, z = -50 - Math.random() * 30; for (let k = 0; k < 4; k++) kaba.push(p(kure(12), 0xffffff, x + k * 1.3 - 2, y + Math.sin(k * 2) * 0.4, z, 0, 0, 0, 1.3 + Math.random(), 0.9 + Math.random() * 0.5, 1.2)); }
      grup.add(ag(l), ag(kaba, false));
    }
    let agacGeo, camGeo, kayaGeo;
    return {
      id: iki ? "dusman2" : "dusman", esi: iki ? "dusman" : undefined, ikiKisi: iki, ad: "Oyuncak İstilası", elSerbest: true, elGerek: true, ayakGerek: !iki,
      ipucu: iki ? "İkiniz birlikte üssü koruyun: kollarla uçakları, ayaklarla tankları vurun!" : "Kollarınla uçak ve helikopterleri, ayaklarınla tankları vur! Tankı ezmek için ayağını kaldırıp üstüne bas",
      ogretici: [
        { tr: "Uçağa ya da helikoptere elini değdir", a: Pz("duz"), b: Pz("yana", { lu: -2.3, ll: -2.3 }), efekt: "💥", sonuc: "Vurduğun yöne fırlayıp patlar" },
        { tr: "Ayağını kaldır, tankın üstüne bas", a: Pz("duz"), b: Pz("duz", { kr: 1 }), efekt: "🦵💥", sonuc: "Tank ezilir" },
        { tr: "Tekme de atabilirsin: tank 2 vuruşta, helikopter ve uçak 1 vuruşta düşer", a: { yan: true, kol: 0.3 }, b: { yan: true, kol: -0.4, bacak: 1.4, egim: -0.15 }, efekt: "🦵", sonuc: "İlk vuruşta geri savrulur, sonra tekrar gelir" },
        { tr: "Düşman yanından geçerse can gider", a: Pz("onde"), b: Pz("onde"), efekt: "❤", sonuc: "" }
      ],
      kur() { agacGeo = agac(); camGeo = cam(); kayaGeo = kaya(1); sahneKur(); },
      ac() {
        grup.visible = true; O.zeminHarita(cimDoku(), 0.95); fxSifirla();
        const ks = iki ? O.oyuncular() : [O.karakter()], S = iki ? 1.35 : 1.5;
        oy = ks.map((k, i) => { const o = oyuncuYap(k, iki ? (i ? 2.1 : -2.1) : 0, S); O.karakterTak(k, grup, o.x0, 0, 0, S, 0); k.solOmuz.scale.setScalar(UZAT); k.sagOmuz.scale.setScalar(UZAT); return o; });
        dusmanlar.forEach(kapatD);
        can = Z().kolay ? 7 : 5; sure = 0; sayac = 1.2; ilk = 0; bitti = false; durT = 0;
        skorYaz(); O.fov(iki ? 64 : 60); sahne_(0.001);
      },
      kapat() {
        O.ortaYaz("");
        grup.visible = false; O.zeminHarita(null); dusmanlar.forEach(sesSus);
        for (const o of oy) V.sifirla(o.k);
      },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        sure += dt;
        if (!O.kameraKontrol()) {      // fare / dokunma: işaretçiye en yakın el uzanır; boşluk / dokunma: en yakın tankı ez
          const o = oy[0];
          ndc.set(O.isaretci.x * 2 - 1, -(O.isaretci.y * 2 - 1)); ray.setFromCamera(ndc, O.kamera);
          if (ray.ray.intersectPlane(duzlem, kesis)) {
            const i = kesis.x < o.x ? 0 : 1, yon = i ? 1 : -1, a = Math.atan2(kesis.x - (o.x + yon * 0.33 * o.S), -(kesis.y - (0.1 + 1.31 * o.S)));
            const h = i ? o.hR : o.hL, d = i ? o.hL : o.hR; h.a = h.ab = a; d.a = d.ab = -yon * 0.15; o.var = true;
          }
          o.kayX = sinirla(o.kayX + ((O.tus.ArrowRight ? 1 : 0) - (O.tus.ArrowLeft ? 1 : 0)) * dt * 2, -2.5, 2.5);
        }
        if (!bitti) { sayac -= dt; if (sayac <= 0) { dusmanGonder(); const zor = Math.min(1, sure * Z().rampa / 240); sayac = (2.6 - 1.35 * zor) / Z().yogun * (iki ? 0.72 : 1); } }
        sahne_(dt);
        for (const e of dusmanlar) if (e.aktif) { dusmanGuncelle(e, dt); if (e.aktif && !bitti) carpismaBak(e); }
        motorSesi();
        return 0;
      },
      tus(k) { if (k === " " || k === "ArrowUp") this.dokun(); },
      dokun() {
        const o = oy[0]; if (!o || O.kameraKontrol()) return;
        o.tekmeT = 0.45;
        const t = dusmanlar.filter(e => e.aktif && e.tur === "tank" && e.durum === "gel" && e.z > -2.6).sort((a, b) => b.z - a.z)[0];
        if (t) setTimeout(() => { if (t.aktif && t.durum === "gel") ez(t, o); }, 200);
      },
      poz(P) {
        if (iki) O.ikiP().forEach((H, i) => { if (H.var) vucutOku(H, oy[i]); else oy[i].var = false; });
        else vucutOku(P, oy[0]);
      },
      onizle() {
        this.ac();
        const o = oy[0]; o.kL.a = o.kL.ab = -2.3; o.kR.a = 0.9; o.kR.ab = 2.0; o.hL.a = o.hL.ab = -2.3; o.hR.a = 0.9; o.hR.ab = 2.0; o.var = true;
        o.bR.gor = true; o.bR.xa = o.lR.xa = 1.2; o.bR.xk = o.lR.xk = -1.1;
        for (const [tur, x, y, z] of [["tank", 1.1, 0, -2.5], ["heli", -2.2, 2.6, -4], ["ucak", 2.2, 3.4, -7]]) {
          const e = dusmanAl(tur); Object.assign(e, { aktif: true, durum: "gel", can: 1, hiz: 0, hx: x, hy: y, x, y, z, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, t: 0, vurT: 0, hasar: 0, dumanT: 0, sahip: 0 });
          e.m.g.visible = true; e.m.g.position.set(x, y, z); e.m.g.rotation.set(0, 0, 0);
        }
        patla(-1.4, 2.4, -3, 1.0, TUR.heli.renk, false); fxGuncelle(0.12);
        sahne_(0.001);
      }
    };
  }
  return [dusmanSavar(false), dusmanSavar(true)];
}
