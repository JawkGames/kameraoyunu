import { dekorRast, dekorMalzeme, sirtlar } from "./manzara-dekoru.js";
// Interactive Game — KOVBOY DÜELLOSU
// Vahşi Batı kasabası: pencerelerden ve fıçıların arkasından haydut tabelaları fırlar, fıçıların üstünde şişe ve teneke durur.
// İki el iki tabanca: elin kamera görüntüsünde nerede ise nişangâh ekranda tam orada (ayna). Ateş: eli hızla yukarı sektirmek
// (geri tepme) ya da nişangâhı hedefte kısa süre tutmak. Haydutları vur, dostları vurma; ara ara büyük düello gelir.
// Hedefler, tabelalar, efektler tek veri tabanlı sistemle havuzdan yönetilir (oyun sırasında yeni nesne yok).
import efektYap from "./efekt.js";
export default function kovboyKur(O, Y) {
  const { Z, THREE, R, PI, p, kure, sil, koni, kapsul, simit, yKutu, mPlastik, mBoya, mCam, mCelik, rast, sinirla, yaklas } = O;
  const { Pz, us, ag, grupYap, kalp } = Y;
  const T = s => O.t(s);
  let sokakDoku;
  const FX = efektYap(O);
  const KUM = 0xb89a72, TAHTA = 0x7a5436, TAHTA_A = 0x93704c, TAHTA_K = 0x5a3d28;      // kuru toprak, eskimiş tahta

  // ---------------------------------- HEDEF TÜRLERİ (tek tablo) ----------------------------------
  //  r: vuruş küresi yarıçapı, puan, cy: kürenin tabandan yüksekliği, yer: hangi noktalara çıkar
  const TUR = {
    sise: { r: 0.3, cy: 0.2, puan: 10, yer: ["ust"], omur: 9 },
    teneke: { r: 0.3, cy: 0.16, puan: 10, yer: ["ust"], omur: 9 },
    haydut: { r: 0.72, cy: 0.95, puan: 30, yer: ["pencere", "arka", "sokak"] },
    dost: { r: 0.72, cy: 0.95, puan: 0, yer: ["pencere", "arka", "sokak"] }
  };

  // ---------------------------------- MODELLER (tamamı kodla, oyuncak tarzı) ----------------------------------
  const disk = (r, kal, renk, x, y, z, sx = 1, sy = 1) => p(sil(24), renk, x, y, z, PI / 2, 0, 0, r * sx, kal, r * sy);
  function sapkaGeo(renk, bant) {      // kovboy şapkası: geniş kıvrık kenar, ortası çökük tepe, kemer bant
    return O.birlestir([
      p(sil(28), renk, 0, 0, 0, 0, 0, 0, 0.56, 0.035, 0.5), p(simit(0.53, 0.035, PI * 2, 28), renk, 0, 0.025, 0, PI / 2, 0, 0, 1, 0.94, 1),
      p(sil(20), renk, 0, 0.17, 0, 0, 0, 0, 0.27, 0.32, 0.24), p(kure(18), renk, 0, 0.32, 0, 0, 0, 0, 0.27, 0.09, 0.24),
      p(yKutu(0.08, 0.05, 0.36, 0.02), renk === 0x2b2233 ? 0x1c1622 : 0x7a4c22, 0, 0.36, 0), p(sil(20), bant, 0, 0.06, 0, 0, 0, 0, 0.275, 0.07, 0.245),
      p(kure(8), R.sari, 0.2, 0.07, -0.17, 0, 0, 0, 0.04)
    ]);
  }
  function tabancaGeo() {      // altıpatlar: namlu dirseğin -y yönünde, kabza +z (kol öne uzanınca aşağı bakar)
    return O.birlestir([
      p(sil(14), 0x8d96a6, 0, -0.5, -0.005, 0, 0, 0, 0.032, 0.26, 0.032), p(sil(10), 0x2b2833, 0, -0.63, -0.005, 0, 0, 0, 0.02, 0.012, 0.02),
      p(sil(16), 0x9aa3b2, 0, -0.36, 0.0, 0, 0, 0, 0.065, 0.11, 0.065), p(yKutu(0.07, 0.1, 0.1, 0.02), 0x7d8696, 0, -0.29, 0.02),
      p(yKutu(0.06, 0.07, 0.2, 0.025), 0x8a5a2a, 0, -0.29, 0.13, 0.35, 0, 0), p(simit(0.045, 0.01, PI, 10), 0x7d8696, 0, -0.33, 0.07, 0, PI / 2, 0),
      p(yKutu(0.025, 0.04, 0.03, 0.008), 0x2b2833, 0, -0.62, -0.04)
    ]);
  }
  function sise(renk) {
    return O.birlestir([
      p(new THREE.LatheGeometry([[0,0],[0.092,0],[0.104,0.022],[0.104,0.244],[0.096,0.273],[0.065,0.31],[0.055,0.34],[0.055,0.4],[0.039,0.4]].map(([r,y]) => new THREE.Vector2(r,y)), 32), renk),
      p(simit(0.092, 0.013, PI * 2, 28), renk, 0, 0.038, 0, PI / 2),
      p(simit(0.056, 0.013, PI * 2, 24), renk, 0, 0.391, 0, PI / 2),
      p(sil(24), 0xa16b32, 0, 0.411, 0, 0, 0, 0, 0.053, 0.048, 0.053),
      p(sil(22), 0xddad61, 0, 0.438, 0, 0, 0, 0, 0.05, 0.012, 0.05),
      p(yKutu(0.141, 0.115, 0.023, 0.012), R.krem, 0, 0.167, 0.097),
      p(yKutu(0.107, 0.023, 0.008, 0.004), 0xb45331, 0, 0.181, 0.11),
      p(yKutu(0.072, 0.009, 0.008, 0.002), 0x79613f, 0, 0.148, 0.11)
    ]);
  }
  function teneke(renk) {
    return O.birlestir([
      p(sil(18), 0xc9d1dc, 0, 0.14, 0, 0, 0, 0, 0.09, 0.28, 0.09), p(sil(18), renk, 0, 0.14, 0, 0, 0, 0, 0.093, 0.17, 0.093),
      p(simit(0.085, 0.01, PI * 2, 18), 0xaab3bf, 0, 0.28, 0, PI / 2, 0, 0), p(sil(8), R.beyaz, 0.0, 0.14, 0.093, PI / 2, 0, 0, 0.05, 0.005, 0.03)
    ]);
  }
  // Tahta tabela: haydut (maskeli, bıyıklı, tabancalı) — ahşap ayaklı, kırmızı-beyaz hedef halkası arkada
  function haydutGeo() {
    const l = [
      p(sil(8), TAHTA, 0, -0.35, 0, 0, 0, 0, 0.05, 0.7, 0.05), p(yKutu(0.5, 0.06, 0.25, 0.02), TAHTA_K, 0, -0.68, 0),
      disk(0.66, 0.04, R.kirmizi, 0, 0.95, -0.06), disk(0.5, 0.045, R.beyaz, 0, 0.95, -0.055), disk(0.34, 0.05, R.kirmizi, 0, 0.95, -0.05),
      p(yKutu(0.66, 0.62, 0.07, 0.06), 0x4a3a7a, 0, 0.36, 0), p(yKutu(0.3, 0.6, 0.075, 0.04), 0xe9dcc4, 0, 0.36, 0.005),      // yelek + gömlek
      p(yKutu(0.08, 0.08, 0.08, 0.02), R.sari, -0.18, 0.5, 0.04), p(yKutu(0.7, 0.07, 0.08, 0.02), 0x3b2a1a, 0, 0.1, 0.01),
      disk(0.3, 0.07, 0xffd2ac, 0, 0.95, 0.02), disk(0.08, 0.075, 0xff9a8a, -0.17, 0.88, 0.03), disk(0.08, 0.075, 0xff9a8a, 0.17, 0.88, 0.03),
      p(yKutu(0.6, 0.11, 0.08, 0.04), 0x232032, 0, 1.0, 0.03),      // göz maskesi
      disk(0.045, 0.085, R.beyaz, -0.11, 1.0, 0.04), disk(0.045, 0.085, R.beyaz, 0.11, 1.0, 0.04), disk(0.022, 0.09, 0x111111, -0.1, 0.995, 0.045), disk(0.022, 0.09, 0x111111, 0.12, 0.995, 0.045),
      p(kapsul(0.035, 0.18), 0x3b2418, -0.07, 0.83, 0.05, 0, 0, 1.2), p(kapsul(0.035, 0.18), 0x3b2418, 0.07, 0.83, 0.05, 0, 0, -1.2),      // bıyık
      p(yKutu(0.88, 0.06, 0.08, 0.02), 0x2b2233, 0, 1.2, 0.02), p(yKutu(0.46, 0.28, 0.08, 0.06), 0x2b2233, 0, 1.36, 0.02), p(yKutu(0.47, 0.06, 0.085, 0.02), R.kirmizi, 0, 1.25, 0.025),
      p(kapsul(0.06, 0.28), 0x4a3a7a, 0.43, 0.42, 0.02, 0, 0, -0.9), p(kure(10), 0xffd2ac, 0.58, 0.52, 0.03, 0, 0, 0, 0.07, 0.07, 0.04),
      p(yKutu(0.3, 0.07, 0.06, 0.02), 0x5a6070, 0.73, 0.56, 0.04, 0, 0, 0.15), p(yKutu(0.07, 0.13, 0.06, 0.02), 0x7a4a22, 0.6, 0.47, 0.04, 0, 0, 0.3)
    ];
    l.push(p(kure(18), 0x276081, 0, 0.35, 0.025, 0, 0, 0, 0.32, 0.34, 0.095),
      p(kure(18), 0xffc59b, 0, 0.95, 0.079, 0, 0, 0, 0.265, 0.255, 0.054),
      p(kure(10), 0xe59d72, 0, 0.92, 0.151, 0, 0, 0, 0.044, 0.04, 0.035),
      p(koni(3), 0xc9262f, 0, 0.6, 0.112, 0, 0, PI, 0.198, 0.21, 0.055),
      p(yKutu(0.135, 0.09, 0.043, 0.015), 0xf3c15c, 0, 0.13, 0.108));
    for (const sx of [-1, 1]) {
      l.push(p(yKutu(0.1, 0.083, 0.035, 0.014), 0x7b4b2b, sx * 0.16, 0.24, 0.114),
        p(kapsul(0.027, 0.13), 0x663d25, sx * 0.071, 0.848, 0.138, 0, 0, sx * -1.18),
        p(yKutu(0.095, 0.025, 0.028, 0.008), 0x462725, sx * 0.104, 1.045, 0.13, 0, 0, sx * 0.29),
        p(yKutu(0.123, 0.083, 0.047, 0.025), 0x392f37, sx * 0.104, 0.998, 0.131),
        p(kure(12), R.beyaz, sx * 0.105, 1.002, 0.153, 0, 0, 0, 0.042, 0.024, 0.018),
        p(kure(10), 0x252232, sx * 0.105 + 0.008, 1.003, 0.17, 0, 0, 0, 0.019, 0.019, 0.008));
    }
    return O.birlestir(l);
  }
  // Dost tabelası: gülümseyen kasabalı (çiçekli, pembe elbiseli), yeşil halka ve beyaz kalp
  function dostGeo() {
    const l = [
      p(sil(8), TAHTA, 0, -0.35, 0, 0, 0, 0, 0.05, 0.7, 0.05), p(yKutu(0.5, 0.06, 0.25, 0.02), TAHTA_K, 0, -0.68, 0),
      disk(0.66, 0.04, R.yesil, 0, 0.95, -0.06), disk(0.52, 0.045, 0xdaf7c8, 0, 0.95, -0.055),
      p(yKutu(0.68, 0.62, 0.07, 0.08), R.pembe, 0, 0.36, 0), p(yKutu(0.52, 0.1, 0.075, 0.03), R.beyaz, 0, 0.62, 0.005),
      disk(0.3, 0.07, 0xffd2ac, 0, 0.95, 0.02), disk(0.075, 0.075, 0xff9aa8, -0.17, 0.88, 0.03), disk(0.075, 0.075, 0xff9aa8, 0.17, 0.88, 0.03),
      disk(0.04, 0.085, 0x222222, -0.1, 1.0, 0.04), disk(0.04, 0.085, 0x222222, 0.1, 1.0, 0.04), p(simit(0.09, 0.016, PI, 12), 0x8a2a3a, 0, 0.9, 0.05, 0, 0, PI),
      disk(0.33, 0.05, 0xffd23f, 0, 1.12, -0.01, 1, 0.55), p(kure(14), 0xffd23f, 0, 1.3, -0.01, 0, 0, 0, 0.16, 0.14, 0.05),      // sarı saç ve topuz
      p(kapsul(0.055, 0.25), R.pembe, -0.42, 0.42, 0.02, 0, 0, 0.9), p(sil(6), 0x3fa34d, -0.62, 0.6, 0.04, 0, 0, 0.2, 0.012, 0.3, 0.012),
      disk(0.07, 0.04, R.kirmizi, -0.66, 0.76, 0.05), disk(0.03, 0.045, R.sari, -0.66, 0.76, 0.06),
      disk(0.07, 0.05, R.beyaz, -0.04, 0.34, 0.04), disk(0.07, 0.05, R.beyaz, 0.04, 0.34, 0.04), p(koni(4), R.beyaz, 0, 0.27, 0.04, PI, 0, 0, 0.1, 0.1, 0.03)
    ];
    return O.birlestir(l);
  }

  // ---------------------------------- OYUN ----------------------------------
  function kovboy() {
    let grup, hedefler = [], yerler = [], can, skor, vurulan, sure, sayac, bitti, iz, izT = 0, sapka, kotuTabanca, kotuSapka, kotu, kotuD, duello, sonDuello, otoT = 0;
    const tumbleweed = { m: null, x: 0, z: 0, v: 0, t: 99 };
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), ag_ = new THREE.Vector3();
    const geo = {};
    const PX = 0, PZ = 2.2;      // oyuncak sokağın ortasında, sırtı bize dönük; kameradan biraz önde: şapkalı başı ve iki kolu görünür
    // İki el, iki tabanca, iki nişangâh. 0: ekranın solundaki el (oyuncağın sol kolu), 1: sağdaki.
    // Nişan: kamera görüntüsünde elin (dirsekten bileğe doğru uzatılmış nokta) nerede olduğu, ekranda tam orası (ayna). ax, ay ∈ [-1, 1]
    // gecmis: kısa geçmiş (ateşte el yukarı sekmeden önceki nişan kullanılır); kilit: nişangâh hedefte durunca kendiliğinden ateş
    const elYap = i => ({ i, ax: i ? 0.45 : -0.45, ay: 0.05, hx: i ? 0.45 : -0.45, hy: 0.05, gor: false, gecmis: [], hazir: true, bekle: 0, py: 0, vy: 0, ilk: true, geriTep: 0, otoT: 0, kilit: { h: null, t: 0 }, imlec: null, tabanca: null });
    const ELLER = [elYap(0), elYap(1)];

    // ---------------- hedefler ----------------
    function hedefAl(tur) {
      let h = hedefler.find(e => e.tur === tur && !e.aktif);
      if (!h) {
        let m;
        if (tur === "sise") m = new THREE.Mesh(geo.sise[rast(3)], mCam);
        else if (tur === "teneke") m = new THREE.Mesh(geo.teneke[rast(3)], mPlastik);
        else m = new THREE.Mesh(tur === "haydut" ? geo.haydut : geo.dost, mPlastik);
        m.castShadow = true; grup.add(m); h = { tur, m, aktif: false }; hedefler.push(h);
      }
      return h;
    }
    function yerSec(tur) {
      const ok = TUR[tur].yer, bos = yerler.filter(y => !y.dolu && ok.includes(y.tip) && (tur !== "dost" || y.z > -20));
      return bos.length ? bos[rast(bos.length)] : null;
    }
    function hedefGonder() {
      const zor = Math.min(1, sure * Z().rampa / 200), aktifSay = hedefler.filter(h => h.aktif && h.durum !== "dus").length;
      if (aktifSay >= 4 + Math.round(zor * 3)) return;
      let r = Math.random(), tur = r < 0.28 ? "sise" : r < 0.46 ? "teneke" : r < (sure > 20 ? 0.84 : 1) ? "haydut" : "dost";
      const y = yerSec(tur); if (!y) return;
      const h = hedefAl(tur); y.dolu = true;
      Object.assign(h, { aktif: true, durum: "cik", t: 0, yer: y, x: y.x, y: y.y, z: y.z, vx: 0, vy: 0, vz: 0, rx: 0, rz: 0, wx: 0, wz: 0, havada: false,
        uyardi: false, kalis: tur === "haydut" ? (3.6 - 1.5 * zor) / Z().hiz : tur === "dost" ? 2.4 : TUR[tur].omur, ol: y.tip === "pencere" ? 0.78 : 1 });
      h.m.visible = true; h.m.scale.setScalar(h.ol); h.m.rotation.set(0, y.ry || 0, 0);
      if (tur === "haydut" || tur === "dost") O.cal("tikla", 0.5, 0.7);
    }
    const kapatH = h => { h.aktif = false; h.m.visible = false; if (h.yer) h.yer.dolu = false; h.yer = null; };
    // Tabela yerden / pencere içinden kalkar, süre dolunca haydut ateş eder (can gider), dost iner
    function hedefGuncelle(h, dt) {
      h.t += dt;
      const tabela = h.tur === "haydut" || h.tur === "dost";
      const pencere = h.yer && h.yer.tip === "pencere";
      if (h.durum === "cik") {      // yerden kalkar; pencerede kepenk gibi yandan dönerek açılır
        const f = Math.min(1, h.t / 0.28), e = 1 - Math.pow(1 - f, 3), gizli = tabela && !pencere ? 1.8 * h.ol : 0;
        h.m.position.set(h.x, h.y - gizli * (1 - e) + (tabela ? 0 : Math.sin(f * PI) * 0.15), h.z);
        if (!tabela) h.m.scale.setScalar(h.ol * Math.min(1, 0.3 + f));
        if (pencere) { h.m.rotation.y = (h.x < 0 ? 1 : -1) * (PI / 2) * (1 - e); h.m.scale.setScalar(h.ol * (0.2 + 0.8 * e)); }
        if (f >= 1) { h.durum = "dur"; h.t = 0; }
      } else if (h.durum === "dur") {
        h.m.position.set(h.x, h.y + (tabela ? Math.sin(h.t * 7) * 0.012 : 0), h.z);
        if (h.tur === "haydut" && h.t > h.kalis - 0.45 && !h.uyardi) { h.uyardi = true; O.cal("boksHazir", 0.5, 1.3); }
        if (h.t > h.kalis) {
          if (h.tur === "haydut" && !bitti) {      // haydut ateş etti
            tmp.set(h.x + 0.6 * h.ol, h.y + 0.55 * h.ol, h.z + 0.1); FX.ates(tmp.x, tmp.y, tmp.z, 0.28, 0.16); FX.duman(tmp.x, tmp.y, tmp.z, 0.25, 0.8);
            O.cal("silah", 0.55, 1.15); vuruldum("💥 " + T("Haydut seni vurdu!"));
          }
          h.durum = "in"; h.t = 0;
        }
      } else if (h.durum === "in") {
        const f = Math.min(1, h.t / 0.3); h.m.position.y = h.y - (tabela && !pencere ? 1.9 * h.ol : 0) * f; if (!tabela || pencere) h.m.scale.setScalar(h.ol * (1 - f));
        if (f >= 1) kapatH(h);
      } else if (h.durum === "dus") {      // vurulan tabela geriye devrilir, şişe dağılır, teneke havaya uçar
        if (tabela) { h.m.rotation.x = -Math.min(PI / 2, h.t * 7); if (h.t > 0.6) h.m.position.y -= dt * 3; if (h.t > 1.1) kapatH(h); }
        else {
          h.vy -= 13 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.z += h.vz * dt; h.rx += h.wx * dt; h.rz += h.wz * dt;
          h.m.position.set(h.x, h.y, h.z); h.m.rotation.set(h.rx, 0, h.rz);
          if (h.y < -0.5 || h.t > 2.4) kapatH(h);
        }
      }
      if (h.durum === "dur" && !tabela && h.t > h.kalis) { h.durum = "in"; h.t = 0; }
    }
    function vuruldum(yazi) {
      can--; O.flas(); O.sarsinti(0.3); O.durumYaz(yazi); skorYaz();
      if (can <= 0 && !bitti) {
        bitti = true; O.cal("kaybet");
        setTimeout(() => { if (grup.visible) O.bitir(skor, { baslik: "Kasabadan kovuldun!", satir: T("Vurulan haydut") + ": " + vurulan }); }, 1200);
      }
    }
    const skorYaz = () => { O.solYaz(String(skor)); O.sagYaz(kalp(can)); };

    // ---------------- düello ----------------
    function duelloBaslat() {
      for (const h of hedefler) if (h.aktif) { h.durum = "in"; h.t = 0; }
      duello = { asama: "yuru", t: 0, cek: 1.6 + Math.random() * 1.8, tepki: Math.max(0.55, 1.35 - sonDuello * 0.12) / Z().hiz, erkenT: 0 };
      kotu.kok.visible = true; kotu.kok.position.set(0, 0, -16); kotu.kok.rotation.set(0, PI, 0);
      O.durumYaz("🤠 " + T("Düello!"), true); O.cal("dudukKisa", 0.7);
    }
    function duelloGuncelle(dt) {
      const d = duello; d.t += dt; O.durusSifir(kotuD);
      if (d.asama === "yuru") {      // kötü oyuncak sokağın ortasına yürür
        const z = yaklas(-16, -9, Math.min(1, d.t / 2.2)); kotu.kok.position.z = z;
        const a = Math.sin(d.t * 9) * 0.5; kotuD.lUst = a; kotuD.rUst = -a; kotuD.lKolX = -a * 0.6; kotuD.rKolX = a * 0.6;
        if (d.t > 2.2) { d.asama = "hazir"; d.t = 0; O.durumYaz("✋ " + T("Hazır ol…"), true); }
      } else if (d.asama === "hazir") {
        kotuD.rKolZ = 0.35; kotuD.lKolZ = -0.35; kotuD.rDirX = 0.4;
        if (d.t > d.cek) { d.asama = "cek"; d.t = 0; O.durumYaz("🔔 " + T("ÇEK!"), true); O.cal("duelloZil", 1); }
      } else if (d.asama === "cek") {
        const f = Math.min(1, d.t / d.tepki);
        kotuD.rKolX = 1.5 * Math.min(1, f * 1.6); kotuD.rKolZ = 0.35 * (1 - f); kotuD.rDirX = 0.4 * (1 - f);
        if (d.t > d.tepki) {      // kötü daha hızlı çekti
          kotuTabanca.localToWorld(tmp.set(0, -0.64, 0)); FX.ates(tmp.x, tmp.y, tmp.z, 0.35, 0.18); O.cal("silah", 0.9, 0.95);
          d.asama = "bitis"; d.t = 0; d.kazandi = false; vuruldum("💥 " + T("Daha hızlıydı!"));
        }
      } else if (d.asama === "dustu") {      // kazandın: kötü geriye devrilir, şapkası uçar
        kotuD.rKolX = 1.2; kotu.kok.rotation.x = -Math.min(PI / 2.2, d.t * 3);
        kotuSapka.position.y = 0.3 + d.t * 2.5 - d.t * d.t * 3; kotuSapka.rotation.x = d.t * 9;
        if (d.t > 1.8) { d.asama = "bitis"; d.t = 0.6; d.kazandi = true; }
      } else if (d.asama === "bitis") {
        kotuD.rKolX = d.kazandi ? 1.2 : 1.5;
        if (d.t > 1.6) { duello = null; kotu.kok.visible = false; kotu.kok.rotation.set(0, PI, 0); kotuSapka.position.set(0, 0.3, 0); kotuSapka.rotation.set(-0.12, 0, 0); sayac = 1; O.durumYaz(""); }
      }
      O.durusUygula(kotu, kotuD);
    }

    // ---------------- ateş ----------------
    function nisanIsini(ax, ay) { ndc.set(sinirla(ax, -0.97, 0.97), sinirla(ay, -0.95, 0.95)); ray.setFromCamera(ndc, O.kamera); return ray.ray; }
    // Nişan ışınının değdiği hedef: ışına uzaklık (r + açısal tolerans) içinde olanlardan kameraya en yakını; düelloda kötü oyuncak
    function hedefBul(r, kolay) {
      let en = null, enT = 1e9, kotuVur = false;
      for (const h of hedefler) {
        if (!(h.aktif && (h.durum === "dur" || h.durum === "cik" || (h.durum === "dus" && h.tur === "teneke" && h.havada)))) continue;
        const TR_ = TUR[h.tur]; tmp.set(h.m.position.x, h.m.position.y + TR_.cy * h.ol, h.m.position.z);
        const t = tmp2.subVectors(tmp, r.origin).dot(r.direction); if (t < 0) continue;
        if (r.distanceToPoint(tmp) < TR_.r * h.ol * kolay + 0.012 * t && t < enT) { enT = t; en = h; }
      }
      if (duello && kotu.kok.visible && (duello.asama === "cek" || duello.asama === "hazir" || duello.asama === "yuru")) {
        kotu.bas.getWorldPosition(tmp); const tb = tmp2.subVectors(tmp, r.origin).dot(r.direction);
        const govde = tmp2.set(0, 1.15, kotu.kok.position.z);
        if (r.distanceToPoint(tmp) < 0.5 * kolay + 0.012 * tb || r.distanceToPoint(govde) < 0.55 * kolay + 0.012 * tb) kotuVur = tb < enT;
      }
      return { en, kotuVur };
    }
    function ates(ax, ay, E) {
      if (E.otoT > 0 || bitti) return; E.otoT = 0.3;
      const r = nisanIsini(ax, ay), kolay = Z().kolay ? 1.4 : Z().zor ? 0.8 : 1;
      O.cal("silah", 0.85, 0.95 + Math.random() * 0.1); O.sarsinti(0.07);
      const ag0 = O.karakter()[E.i ? "sagDirsek" : "solDirsek"];
      ag0.localToWorld(ag_.set(0, -0.64, -0.005)); FX.ates(ag_.x, ag_.y, ag_.z, 0.22, 0.1); FX.duman(ag_.x, ag_.y, ag_.z, 0.16, 0.6, 0, 0.6);
      E.geriTep = 0.12;
      const { en, kotuVur } = hedefBul(r, kolay);
      let hedefNokta;
      if (kotuVur) {
        hedefNokta = tmp.clone();
        if (duello.asama === "cek") {
          duello.asama = "dustu"; duello.t = 0; sonDuello++;
          const puan = 100 + sonDuello * 20; skor += puan; skorYaz(); O.durumYaz("🏆 " + T("Düelloyu kazandın!") + " +" + puan, true);
          O.cal("kazan", 0.8); O.parAt(tmp.x, tmp.y, tmp.z, 18, 0xffd23f, 5, 0.12); FX.parcaAt(tmp.x, tmp.y, tmp.z, 8, 4, [0xffd23f, R.beyaz], 0.08);
        } else if (duello.erkenT <= 0) { duello.erkenT = 1; vuruldum("⛔ " + T("Erken çektin!")); duello.asama = "hazir"; duello.t = 0; duello.cek = 1.4 + Math.random() * 1.5; }
      } else if (en) {
        const h = en; hedefNokta = tmp.set(h.m.position.x, h.m.position.y + TUR[h.tur].cy * h.ol, h.m.position.z).clone();
        if (h.tur === "dost") { h.durum = "dus"; h.t = 0; O.cal("yanlis", 0.9); vuruldum("😢 " + T("Dostu vurma!")); FX.parcaAt(hedefNokta.x, hedefNokta.y, hedefNokta.z, 8, 3, [TAHTA_A, R.pembe], 0.08); }
        else if (h.tur === "haydut") {
          h.durum = "dus"; h.t = 0; vurulan++; skor += TUR.haydut.puan; skorYaz(); O.durumYaz("🎯 " + T("Haydut vuruldu!") + " +" + TUR.haydut.puan);
          FX.parcaAt(hedefNokta.x, hedefNokta.y, hedefNokta.z + 0.1, 10, 3.5, [TAHTA_A, TAHTA, 0x4a3a7a], 0.07); O.cal("kutuKir", 0.55, 1.2);
          if (vurulan % 8 === 0) setTimeout(() => { if (grup.visible && !bitti && !duello) duelloBaslat(); }, 900);
        } else if (h.tur === "sise") {
          kapatH(h); skor += TUR.sise.puan; skorYaz(); O.cal("bardakKir", 0.75, 0.9 + Math.random() * 0.2);
          FX.parcaAt(hedefNokta.x, hedefNokta.y, hedefNokta.z, 14, 3.2, [0x3fa34d, 0x8ad08f, 0x8a4b1f, 0xd9f2ff], 0.09, true);
        } else if (h.tur === "teneke") {
          const havada = h.durum === "dus"; h.durum = "dus"; h.t = 0; h.havada = true;
          h.x = h.m.position.x; h.y = h.m.position.y; h.z = h.m.position.z; h.vx = (Math.random() - 0.5) * 3; h.vy = 7.5 + Math.random() * 2; h.vz = -1; h.wx = (Math.random() - 0.5) * 20; h.wz = (Math.random() - 0.5) * 20;
          const puan = havada ? 25 : TUR.teneke.puan; skor += puan; skorYaz(); O.cal("teneke", 0.9, 0.9 + Math.random() * 0.25);
          if (havada) { O.durumYaz("✨ " + T("Havada vurdun!") + " +25"); O.parAt(hedefNokta.x, hedefNokta.y, hedefNokta.z, 10, 0xffe066, 4, 0.1); }
        }
        O.parAt(hedefNokta.x, hedefNokta.y, hedefNokta.z, 6, 0xffe9a8, 3, 0.07);
      } else {      // ıska: yerde / duvarda toz
        const tt = r.direction.y < -0.02 ? Math.min(40, -r.origin.y / r.direction.y) : 30;
        hedefNokta = r.at(tt, new THREE.Vector3()); FX.duman(hedefNokta.x, Math.max(0.1, hedefNokta.y), hedefNokta.z, 0.4, 0.8, 0, 0.5, KUM);
      }
      // mermi izi: namludan vurulan noktaya ince, parlak çizgi
      iz.position.copy(ag_).lerp(hedefNokta, 0.5); iz.scale.set(1, ag_.distanceTo(hedefNokta), 1); iz.lookAt(hedefNokta); iz.rotateX(PI / 2); iz.visible = true; izT = 0.07;
    }

    // ---------------- giriş (kamera) ----------------
    // Nişan: elin kamera görüntüsündeki yeri (ayna) → ekran. Ortadan biraz büyütülür (KAZANC) ki kenarlara el kadrajdan çıkmadan ulaşılsın.
    // Nişan bilekten: bilekten dirsek yönünde biraz ileri alınan nokta (tabancanın namlusu). Ayrı el modeli yok (hız ve uzak mesafe için).
    const KAZANC = 1.25, OLU = 0.012;      // ölü bölge: küçük titremeler nişangâhı oynatmaz
    function nisanOku(P, dt) {
      const simdi = performance.now() / 1000, d = Math.max(dt, 0.02), hs = O.has();
      for (const E of ELLER) {
        const h = E.i ? P.sag : P.sol; E.gor = h.g > 0.3; if (!E.gor) continue;
        const ux = h.x + (h.x - h.ex) * 0.35, uy = h.y + (h.y - h.ey) * 0.35;
        const ax = sinirla((ux * 2 - 1) * KAZANC * hs, -1.02, 1.02), ay = sinirla(-(uy * 2 - 1) * KAZANC * hs, -1.02, 1.02);
        if (Math.abs(ax - E.hx) > OLU || Math.abs(ay - E.hy) > OLU) { E.hx = ax; E.hy = ay; }
        // Ateş: bileği hızla yukarı sektirmek (geri tepme). Nişangâhı hedefte tutmak da ateşler (guncelle'de)
        if (E.ilk) { E.py = h.y; E.ilk = false; }
        const vy = (E.py - h.y) / d / P.tgovde; E.vy += (vy - E.vy) * 0.6; E.py = h.y;
        if (E.hazir && simdi > E.bekle && E.vy > 2.3 / hs) { E.hazir = false; E.bekle = simdi + 0.3; ates(E.ax, E.ay, E); }
        if (!E.hazir && E.vy < 0.4 && simdi > E.bekle) E.hazir = true;
      }
    }

    // ---------------- sahne ----------------
    function oyuncuDurus(dt) {
      const k = O.karakter(), Dd = O.D; O.durusSifir(Dd);
      // her kol kendi nişangâhına uzanır (omuzdan hedefe doğrultu → omuz açıları); görünmeyen el belde bekler
      for (const E of ELLER) {
        const sag = E.i === 1, omuz = k[sag ? "sagOmuz" : "solOmuz"];
        if (!E.gor && O.kameraKontrol()) { if (sag) { Dd.rKolZ = 0.35; Dd.rDirZ = -1.2; Dd.rKolX = 0.25; } else { Dd.lKolZ = -0.35; Dd.lDirZ = 1.2; Dd.lKolX = 0.25; } continue; }
        const hedef = nisanIsini(E.ax, E.ay).at(16, tmp); omuz.getWorldPosition(tmp2); const dd = tmp2.subVectors(hedef, tmp2).normalize();
        const z = Math.asin(sinirla(dd.x, -1, 1)), x = Math.atan2(-dd.z, -dd.y) + (E.geriTep > 0 ? E.geriTep * 4 : 0);
        if (sag) { Dd.rKolX = x; Dd.rKolZ = z; } else { Dd.lKolX = x; Dd.lKolZ = z; }
        const el = k[sag ? "sagDirsek" : "solDirsek"]; if (E.tabanca.parent !== el) el.add(E.tabanca);
        if (E.geriTep > 0) E.geriTep -= dt;
      }
      Dd.lUst = 0.08; Dd.rUst = -0.08;
      O.durusUygula(k, Dd);
    }
    function sahne_(dt) {
      const s = us(dt, Z().kolay ? 14 : 18);
      for (const E of ELLER) {
        E.ax += (E.hx - E.ax) * s; E.ay += (E.hy - E.ay) * s;
        const r = nisanIsini(E.ax, E.ay); E.imlec.position.copy(r.origin).addScaledVector(r.direction, 4); E.imlec.quaternion.copy(O.kamera.quaternion);
        E.imlec.visible = E.gor || !O.kameraKontrol();
        E.imlec.scale.setScalar(E.geriTep > 0 ? 1.25 : E.kilit.h ? 1.35 - E.kilit.t * 0.6 : 1);      // kilitlenirken nişangâh daralır
      }
      oyuncuDurus(dt);
      if (izT > 0) { izT -= dt; iz.material.opacity = Math.max(0, izT / 0.07); if (izT <= 0) iz.visible = false; }
      // yuvarlanan çalı topu (tumbleweed) ara sıra sokaktan geçer
      const tw = tumbleweed; tw.t += dt;
      if (tw.t > 14) { tw.t = 0; tw.x = -9; tw.z = -6 - Math.random() * 14; tw.v = 3 + Math.random() * 2; }
      tw.x += tw.v * dt; tw.m.position.set(tw.x, 0.35 + Math.abs(Math.sin(tw.x * 2.2)) * 0.35, tw.z); tw.m.rotation.z -= tw.v * dt * 2.6; tw.m.visible = tw.x < 9;
      FX.guncelle(dt);
      O.hPoz.set(PX, 3.05, PZ + 3.4); O.hBak.set(PX, 2.05, -12);
    }
    function sahneKur() {
      grup = grupYap(); FX.kur(grup, { duman: 40, parca: 90 });
      geo.sise = [sise(0x3fa34d), sise(0x8a4b1f), sise(0x3b7fd1)]; geo.teneke = [teneke(R.kirmizi), teneke(R.mavi), teneke(R.yesil)];
      geo.haydut = haydutGeo(); geo.dost = dostGeo();
      const l = [], kaba = [], kerpic = [];
      const dekor = dekorRast(8814);
      // Ahşap kaldırımlar, cepheler, saçaklar, pencereler, yazılı tabelalar
      const binaRenk = [0x8a5a42, 0x9b7950, 0x62776e, 0x876b50, 0x8a6652, 0x727e7b];      // eskimiş boyalı ahşap
      const yazi = ["SALOON", "SHERIFF", "BANK", "HOTEL", "STORE", "BARBER", "POST", "SALOON"];
      let yi = 0;
      for (const s of [-1, 1]) {
        const fx = s * 6.4;
        l.push(p(yKutu(2.2, 0.2, 40, 0.03), TAHTA_A, s * 5.2, 0.1, -16));
        for (let z = 3; z > -36; z -= 0.55) l.push(p(yKutu(2.2, 0.025, 0.04, 0.005), TAHTA_K, s * 5.2, 0.205, z));
        let z0 = 3;
        for (let b = 0; b < 6; b++) {
          const gen = 5.2 + Math.random() * 1.2, h = 3.6 + Math.random() * 1.6, zc = z0 - gen / 2, renk = binaRenk[(b * 2 + (s > 0 ? 1 : 0)) % binaRenk.length];
          l.push(p(yKutu(0.3, h, gen - 0.15, 0.04), renk, fx, h / 2, zc), p(yKutu(0.32, 0.18, gen - 0.1, 0.03), 0xcfc3a8, fx, h, zc));
          const golge = new THREE.Color(renk).multiplyScalar(0.78).getHex();
          // Çatının arkasında kerpiç baca, ön cephede yamalı ahşap tahtalar.
          if (b % 3 !== 1) kerpic.push(p(yKutu(.58, .85 + dekor()*.34, .64, .035), b % 2 ? 0x796554 : 0x87705f, fx+s*2.15, h+.05, zc-gen*.28));
          for (let j = 0; j < 7; j++) {
            const y = .24 + dekor()*(h-.6), z = zc + (dekor()-.5)*(gen-1);
            l.push(p(yKutu(.016,.031+dekor()*.05,.15+dekor()*.31,.003), golge, fx-s*.159,y,z));
          }
          for (let yy = 0.22; yy < h - 0.2; yy += 0.22) l.push(p(yKutu(0.02, 0.03, gen - 0.18, 0.004), golge, fx - s * 0.155, yy, zc));      // bindirme tahta (siding) gölgeleri
          kaba.push(p(yKutu(3.5, h - 0.4, gen - 0.3, 0.05), renk, fx + s * 1.9, (h - 0.4) / 2, zc));      // binanın gövdesi (arkası)
          // saçak + direkler
          l.push(p(yKutu(2.1, 0.08, gen - 0.2, 0.02), TAHTA, s * 5.25, 2.35, zc, 0, 0, s * 0.12));
          for (const dz of [-gen / 2 + 0.4, gen / 2 - 0.4]) l.push(p(sil(8), TAHTA_K, s * 4.3, 1.25, zc + dz, 0, 0, 0, 0.07, 2.25, 0.07));
          // kapı (saloonda çift kanatlı yarım kapı)
          l.push(p(yKutu(0.08, 1.9, 1.1, 0.02), 0x3b2a20, fx - s * 0.16, 0.95 + 0.2, zc), p(yKutu(0.06, 0.9, 0.5, 0.02), TAHTA_A, fx - s * 0.22, 1.25, zc - 0.27), p(yKutu(0.06, 0.9, 0.5, 0.02), TAHTA_A, fx - s * 0.22, 1.25, zc + 0.27));
          // iki katlı pencereler (üst kat pencereleri haydut çıkış yeri)
          for (const dz of [-gen / 2 + 1.1, gen / 2 - 1.1]) {
            l.push(p(yKutu(0.06, 0.95, 0.85, 0.02), 0x2a2733, fx - s * 0.17, 1.4, zc + dz), p(yKutu(0.07, 0.08, 1.0, 0.02), R.krem, fx - s * 0.18, 0.9, zc + dz));
            if (h > 3.6) {
              const wy = h - 1.05;
              l.push(p(yKutu(0.06, 1.0, 0.9, 0.02), 0x2a2733, fx - s * 0.17, wy, zc + dz), p(yKutu(0.08, 0.08, 1.06, 0.02), R.krem, fx - s * 0.19, wy - 0.52, zc + dz), p(yKutu(0.08, 0.08, 1.06, 0.02), R.krem, fx - s * 0.19, wy + 0.52, zc + dz),
                p(yKutu(0.05, 1.05, 0.28, 0.02), 0x5c7d3a, fx - s * 0.2, wy, zc + dz - 0.62), p(yKutu(0.05, 1.05, 0.28, 0.02), 0x5c7d3a, fx - s * 0.2, wy, zc + dz + 0.62));
              if (zc + dz > -26 && zc + dz < -3) yerler.push({ tip: "pencere", x: fx - s * 0.45, y: wy - 0.62, z: zc + dz, ry: 0, dolu: false });
            }
          }
          // yazılı tabela
          const tab = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.55), new THREE.MeshStandardMaterial({ map: O.dokuYap(512, 108, (c, w, hh) => {
            c.fillStyle = "#c6ad83"; c.fillRect(0, 0, w, hh);
            c.strokeStyle = "#695038"; c.lineWidth = 6; c.strokeRect(8, 6, w - 16, hh - 12);
            c.fillStyle = "#593629"; c.font = "bold 67px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(yazi[yi++ % yazi.length], w / 2, hh / 2 + 4);
            for (let j = 0; j < 280; j++) {
              c.fillStyle = j%3 ? "rgba(204,182,145,.24)" : "rgba(104,82,56,.22)";
              c.fillRect(dekor()*w, dekor()*hh, 2+dekor()*26, 1+dekor()*2);
            }
          }), roughness: 0.8 }));
          tab.position.set(fx - s * 0.18, h - 0.32, zc); tab.rotation.y = -s * PI / 2; grup.add(tab);
          z0 -= gen;
        }
      }
      // Fıçılar ve sandıklar (üstlerine şişe / teneke konur, arkalarından haydut fırlar)
      const varil = (x, z) => O.N.ficiL(l, x, 0, z, 0.9);
      const sandik = (x, z) => { O.N.sandikL(l, x, 0, z, 0.8, Math.random() * 0.3 - 0.15, 0x8a6a48); return 0.8; };
      for (const s of [-1, 1]) for (const [z, tip] of [[-4.5, 0], [-8.5, 1], [-12.5, 0], [-17, 1], [-22, 0]]) {
        const x = s * (2.75 + Math.random() * 0.5), ust = tip ? sandik(x, z) : varil(x, z);
        yerler.push({ tip: "ust", x: x - 0.12, y: ust, z, dolu: false }, { tip: "ust", x: x + 0.14, y: ust, z: z + 0.05, dolu: false });
        yerler.push({ tip: "arka", x: x + s * 0.05, y: 0.1, z: z - 0.75, dolu: false });
      }
      for (const [x, z] of [[-1.4, -11], [1.2, -14], [0.1, -18.5], [-1.0, -23], [1.6, -25]]) yerler.push({ tip: "sokak", x, y: 0, z, dolu: false });
      // Sokak sonu: su kulesi, yel değirmeni, kızıl kayalık tepeler, kaktüsler, çit, at bağlama direkleri
      const KZ = -40;
      kaba.push(p(sil(20), 0x8c5a3c, 3.5, 6.2, KZ, 0, 0, 0, 1.6, 2.2, 1.6), p(koni(20), 0x6e4426, 3.5, 7.9, KZ, 0, 0, 0, 1.8, 1.2, 1.8), p(simit(1.62, 0.06, PI * 2, 20), 0x3a3a44, 3.5, 5.6, KZ, PI / 2, 0, 0), p(simit(1.62, 0.06, PI * 2, 20), 0x3a3a44, 3.5, 6.8, KZ, PI / 2, 0, 0));
      for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kaba.push(p(sil(8), TAHTA_K, 3.5 + dx * 1.1, 2.6, KZ + dz * 1.1, 0, 0, 0, 0.1, 5.2, 0.1));
      kaba.push(p(sil(8), 0x9aa0ab, -3.8, 4, KZ + 2, 0, 0, 0, 0.12, 8, 0.12));
      for (let i = 0; i < 8; i++) kaba.push(p(yKutu(0.3, 1.6, 0.05, 0.02), R.beyaz, -3.8 + Math.cos(i * PI / 4) * 0.8, 8 + Math.sin(i * PI / 4) * 0.8, KZ + 2.15, 0, 0, i * PI / 4 + PI / 2));
      sirtlar(THREE, grup, [
        { z:-136,en:205,tepe:33,renk:0x9c8b81,faz:.12,mesa:true },
        { z:-96,en:154,tepe:25,renk:0x967361,faz:.54,mesa:true },
        { z:-68,en:118,tepe:15,renk:0x87634e,faz:1.27,mesa:true }
      ], 131704);
      // Tozlu ana yol: teker izi ve sertleşmiş alçak çamur sırtları; oyun alanı aynı.
      for(let j=0;j<51;j++){
        const z=4-j*.79;
        for(const s of [-1,1]){
          const x=s*(1.25+.11*Math.sin(j*.36))+.08*Math.sin(j*.47);
          kerpic.push(p(yKutu(.13+dekor()*.12,.008,.73,.003),
            [0x9a8064,0x8b7258,0xa98d6b,0xb09370][j%4],x,.008,z,0,.07*Math.cos(j*.31),0));
          if(j%4===0) {
            const sx=s*(4.2+dekor()*.1);
            l.push(p(yKutu(.11,1.04,.12,.01),TAHTA_K,sx,.735,z),
                   p(yKutu(.12,.11,2.91,.014),TAHTA_A,sx,1.2,z-1.35));
          }
        }
      }
      // Tabakalı yol kenarı: taş, kuru çalı ve ince çakıl açık yolu kapatmaz.
      for (let j = 0; j < 42; j++) {
        const x = (j % 2 ? -1 : 1) * (3.8+dekor()*.36), z = 2-dekor()*41;
        const b = .08+dekor()*.15;
        kerpic.push(p(O.N.kayaGeo, [0x9b7c63,0xae8a66,0x716354][j%3],x,.055,z,0,j,0,b,.061+dekor()*.058,b*.7));
      }
      const kaktus = (x, z, b) => O.N.kaktusL(l, x, z, b, 0x4d6b3a, x * 1.7);
      for (const [x, z, b] of [[-2.4, -30, 1.1], [2.8, -33, 0.9], [-12, -6, 1.3], [12.5, -12, 1.2], [-11, -24, 1.4], [11, -30, 1.1], [0.5, -35, 0.8]]) kaktus(x, z, b);
      for (let z = -27; z > -37; z -= 1.6) l.push(p(sil(8), TAHTA, -1.6, 0.5, z, 0, 0, 0, 0.07, 1, 0.07), p(yKutu(0.06, 0.09, 1.6, 0.02), TAHTA_A, -1.6, 0.75, z - 0.8), p(yKutu(0.06, 0.09, 1.6, 0.02), TAHTA_A, -1.6, 0.4, z - 0.8));
      for (const s of [-1, 1]) for (const z of [-2, -15]) l.push(p(sil(8), TAHTA_K, s * 3.9, 0.55, z, 0, 0, 0, 0.07, 1.1, 0.07), p(sil(8), TAHTA_K, s * 3.9, 0.55, z - 1.4, 0, 0, 0, 0.07, 1.1, 0.07), p(sil(8), TAHTA_A, s * 3.9, 1.0, z - 0.7, PI / 2, 0, 0, 0.05, 1.5, 0.05));
      l.push(p(simit(0.55, 0.06, PI * 2, 18), TAHTA_K, 4.6, 0.6, -6.8, 0, PI / 2, 0.2), p(sil(10), 0xe0c36a, -4.6, 0.35, -19.5, PI / 2, 0, 0, 0.45, 0.7, 0.45));
      const cephe = new THREE.Mesh(O.birlestir(l, true), dekorMalzeme(O, "tahta", .027));
      cephe.castShadow = cephe.receiveShadow = true;
      const tas = new THREE.Mesh(O.birlestir(kerpic, true), dekorMalzeme(O, "tas", .055));
      tas.receiveShadow = true;
      grup.add(cephe, tas, ag(kaba, false));
      // çalı topu, mermi izi, nişangâh
      tumbleweed.m = new THREE.Mesh(O.birlestir([p(simit(0.3, 0.035, PI * 2, 12), 0xb08a52, 0, 0, 0), p(simit(0.28, 0.03, PI * 2, 12), 0xa07a42, 0, 0, 0, PI / 2, 0, 0), p(simit(0.29, 0.03, PI * 2, 12), 0xc09a62, 0, 0, 0, 0, PI / 2, 0), p(simit(0.26, 0.03, PI * 2, 12), 0xa07a42, 0, 0, 0, PI / 4, PI / 4, 0)]), mPlastik);
      tumbleweed.m.castShadow = true; grup.add(tumbleweed.m);
      iz = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), new THREE.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      iz.visible = false; grup.add(iz);
      for (const E of ELLER) {      // nişangâh: sol el sarı-kırmızı, sağ el beyaz-kırmızı
        const g = new THREE.Group(), renk = E.i ? 0xff3b3b : 0xff9a1a;
        const im = (geo_, r) => { const m = new THREE.Mesh(geo_, new THREE.MeshBasicMaterial({ color: r, transparent: true, opacity: 0.95, depthTest: false, depthWrite: false, toneMapped: false })); m.renderOrder = 999; g.add(m); return m; };
        im(new THREE.RingGeometry(0.085, 0.11, 32), 0xffffff); im(new THREE.RingGeometry(0.09, 0.1, 32), renk);
        for (let i = 0; i < 4; i++) { const m = im(new THREE.PlaneGeometry(0.012, 0.06), renk); m.position.set(Math.cos(i * PI / 2) * 0.14, Math.sin(i * PI / 2) * 0.14, 0); m.rotation.z = i * PI / 2 + PI / 2; }
        im(new THREE.CircleGeometry(0.014, 12), renk);
        grup.add(g); E.imlec = g;
        E.tabanca = new THREE.Mesh(tabancaGeo(), mBoya); E.tabanca.castShadow = true;
      }
      // tabanca, kovboy şapkaları
      sapka = new THREE.Mesh(sapkaGeo(0xb07a3e, 0x5a3418), mBoya); sapka.position.set(0, 0.17, 0); sapka.rotation.set(-0.12, 0, 0); sapka.castShadow = true;
      kotuSapka = new THREE.Mesh(sapkaGeo(0x2b2233, R.kirmizi), mBoya); kotuSapka.position.set(0, 0.3, 0); kotuSapka.rotation.set(-0.12, 0, 0);
      kotuTabanca = new THREE.Mesh(tabancaGeo(), mBoya);
    }
    return {
      id: "kovboy", ad: "Kovboy Düellosu", elSerbest: true, elGerek: true,
      ipucu: "İki elin iki tabanca! Elin kamerada nerede ise nişangâh orada. Bileğini hızla yukarı sektir ya da nişangâhı hedefte tut: ateş!",
      ogretici: [
        { tr: "İki elin iki tabanca: sağ elin sağı, sol elin solu vurur", a: Pz("duz"), b: Pz("yana"), efekt: "🔫🤠🔫", sonuc: "Elin kamerada nerede ise nişangâh orada" },
        { tr: "Bileğini hızla yukarı sektir: her sektirişte ateş", a: Pz("duz", { ru: 1.2, rl: 1.45 }), b: Pz("duz", { ru: 1.2, rl: 2.6 }), efekt: "🔫⤴️💥", sonuc: "Tabanca ateşlenir" },
        { tr: "Nişangâhı hedefin üstünde biraz tutarsan kendiliğinden ateş eder", a: Pz("onde"), b: Pz("onde"), efekt: "🎯⏱️", sonuc: "" },
        { tr: "Haydutları vur, dostları vurma!", a: Pz("onde"), b: Pz("onde"), efekt: "🎯😊", sonuc: "Haydut seni vurursa can gider" },
        { tr: "Düelloda ÇEK! sesinden sonra ilk sen vur", a: Pz("duz"), b: Pz("onde"), efekt: "🔔⏱️", sonuc: "Erken çekersen can gider" }
      ],
      kur() { sahneKur(); kotu = O.kotu(); kotuD = O.yeniDurus(); },
      ac() {
        grup.visible = true; O.zeminHarita(sokakDoku ||= O.dokuYap(512, 512, (c, w, h) => {
          const dekor = dekorRast(39622);
          c.fillStyle = "#ac8663"; c.fillRect(0, 0, w, h);
          for (let i = 0; i < 85; i++) {
            const x=dekor()*w, y=dekor()*h, r=10+dekor()*42;
            const grad=c.createRadialGradient(x,y,0,x,y,r);
            grad.addColorStop(0,i%3 ? "rgba(87,62,41,.26)" : "rgba(236,199,148,.28)");
            grad.addColorStop(1,"rgba(122,94,69,0)"); c.fillStyle=grad; c.fillRect(x-r,y-r,2*r,2*r);
          }
          for (const x of [.38,.62]) for (let i = 0; i < 98; i++) {
            c.fillStyle = `rgba(69,49,36,${.04+dekor()*.16})`;
            c.fillRect(x*w-6+Math.sin(i*.17)*3, i*h/98, 7+dekor()*8, 2+dekor()*5);
          }
          for (let i = 0; i < 4600; i++) {
            c.fillStyle=i%3?"rgba(63,48,37,.18)":"rgba(235,207,165,.20)";
            c.fillRect(dekor()*w,dekor()*h,1+dekor()*3,1+dekor()*2);
          }
        }, 1, 3), .98);
        FX.sifirla();
        const k = O.karakter(); O.karakterTak(k, grup, PX, 0, PZ, 1, 0); k.bas.add(sapka);
        if (k.kep) k.kep.forEach(m => { m.visible = false; });      // oğlanın beyzbol şapkası çıkar, yerine kovboy şapkası
        sapka.position.y = k.kep ? 0.17 : 0.2; sapka.scale.setScalar(k.kep ? 1.02 : 1.08);      // şapka başa tam oturur
        O.karakterTak(kotu, grup, 0, 0, -9, 1, PI); kotu.kok.visible = false; kotu.bas.add(kotuSapka); kotu.sagDirsek.add(kotuTabanca);
        hedefler.forEach(kapatH); yerler.forEach(y => { y.dolu = false; });
        for (const E of ELLER) Object.assign(E, { ax: E.i ? 0.45 : -0.45, ay: 0.05, hx: E.i ? 0.45 : -0.45, hy: 0.05, gor: false, gecmis: [], hazir: true, bekle: 0, ilk: true, vy: 0, geriTep: 0, otoT: 0, kilit: { h: null, t: 0 } });
        can = Z().kolay ? 7 : 5; skor = 0; vurulan = 0; sure = 0; sayac = 1.0; bitti = false; duello = null; sonDuello = 0; tumbleweed.t = 10;
        skorYaz(); O.fov(55); sahne_(0.001);
      },
      kapat() {
        grup.visible = false; O.zeminHarita(null);
        sapka.removeFromParent(); ELLER.forEach(E => E.tabanca.removeFromParent()); const k0 = O.karakter(); if (k0.kep) k0.kep.forEach(m => { m.visible = true; }); kotuSapka.removeFromParent(); kotuTabanca.removeFromParent();
        kotu.kok.rotation.set(0, 0, 0); kotu.kok.visible = false; O.durusSifir(kotuD); O.durusUygula(kotu, kotuD);
      },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        sure += dt; for (const E of ELLER) E.otoT -= dt;
        if (!O.kameraKontrol()) {      // fare / dokunma: ekranın hangi yarısındaysa o elin nişangâhı işaretçiyi izler
          const E = ELLER[O.isaretci.x < 0.5 ? 0 : 1]; E.hx = O.isaretci.x * 2 - 1; E.hy = -(O.isaretci.y * 2 - 1);
        }
        if (!bitti && !duello) { sayac -= dt; if (sayac <= 0) { hedefGonder(); const zor = Math.min(1, sure * Z().rampa / 260); sayac = (2.2 - 0.9 * zor) / Z().yogun; } }
        // Kilitlenme: nişangâh bir hedefin üstünde kısa süre durursa kendiliğinden ateş (dost hariç; düelloda sadece ÇEK!'ten sonra)
        if (O.kameraKontrol() && !bitti) for (const E of ELLER) {
          if (!E.gor) { E.kilit.h = null; continue; }
          const { en, kotuVur } = hedefBul(nisanIsini(E.ax, E.ay), Z().kolay ? 1.4 : 1), hedef = kotuVur ? (duello && duello.asama === "cek" ? kotu : null) : (en && en.tur !== "dost" ? en : null), K_ = E.kilit;
          if (hedef && hedef === K_.h) { K_.t += dt; if (K_.t >= (hedef === kotu ? 0.3 : 0.55)) { K_.t = 0; K_.h = null; ates(E.ax, E.ay, E); } } else { K_.h = hedef; K_.t = 0; }
        }
        for (const h of hedefler) if (h.aktif) hedefGuncelle(h, dt);
        if (duello) { duello.erkenT -= dt; duelloGuncelle(dt); }
        sahne_(dt);
        return 0;
      },
      tus(k) { if (k === " " || k === "ArrowUp") { const E = ELLER[O.isaretci.x < 0.5 ? 0 : 1]; ates(E.ax, E.ay, E); } },
      dokun(x, y) { if (O.kameraKontrol()) return; const E = ELLER[x < 0.5 ? 0 : 1]; E.hx = E.ax = x * 2 - 1; E.hy = E.ay = -(y * 2 - 1); ates(E.ax, E.ay, E); },
      poz(P, dt) { nisanOku(P, dt || 0.033); },
      onizle() {
        this.ac(); ELLER[0].ax = ELLER[0].hx = -0.5; ELLER[0].ay = ELLER[0].hy = 0.15; ELLER[1].ax = ELLER[1].hx = 0.42; ELLER[1].ay = ELLER[1].hy = 0.05;
        for (const [tur, i] of [["haydut", 0], ["sise", 2], ["teneke", 4], ["haydut", 6], ["dost", 9]]) {
          const y = yerler.filter(q => TUR[tur].yer.includes(q.tip))[i % yerler.filter(q => TUR[tur].yer.includes(q.tip)).length]; if (!y || y.dolu) continue;
          const h = hedefAl(tur); y.dolu = true; Object.assign(h, { aktif: true, durum: "dur", t: 0, yer: y, x: y.x, y: y.y, z: y.z, kalis: 99, ol: y.tip === "pencere" ? 0.78 : 1 });
          h.m.visible = true; h.m.scale.setScalar(h.ol); h.m.rotation.set(0, 0, 0); h.m.position.set(h.x, h.y, h.z);
        }
        sahne_(0.001); ELLER[1].geriTep = 0.1; oyuncuDurus(0); const ag0 = O.karakter().sagDirsek; ag0.updateMatrixWorld(true); ag0.localToWorld(ag_.set(0, -0.64, 0)); FX.ates(ag_.x, ag_.y, ag_.z, 0.3, 0.2); FX.guncelle(0.05);
      }
    };
  }
  return [kovboy()];
}
