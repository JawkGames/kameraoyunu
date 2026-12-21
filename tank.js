// Kamera Oyunu — TANK SAVAŞI
// Ortada çitle çevrili bir arena. Oyuncu tankın kapağından belinden yukarısı çıkar. Her yandan piyade ve keşif savaş robotları
// gelir: onları tankla ez; ezilmeyen ağır yürüyen zırha tank topu at. Kamera tankın arkasından, tank döndükçe birlikte döner (FPS gibi).
//   Dönmek: iki yumruğu direksiyon gibi tutup çevirmek (araba oyunuyla aynı okuma).
//   Gitmek: tank hep orta hızla ileri gider.
//   Ateş: tekme atmak (sağ ya da sol ayak).
// Düşmanlar, mermiler ve efektler tek veri tabanlı sistemle havuzdan yönetilir (oyun sırasında yeni nesne yok).
import efektYap from "./efekt.js";
import { yuzeyDokulari } from "./asinma-dokulari.js";
export default function tankKur(O, Y) {
  const { Z, THREE, R, PI, p, kure, sil, koni, kapsul, simit, yKutu, mPlastik, mBoya, mCam, mParlak, mMetal, mCelik, rast, sinirla, yaklas } = O;
  const { Pz, us, sar, ag, grupYap, kalp } = Y;
  const T = s => O.t(s);
  const FX = efektYap(O);
  const ARENA = 30, OL = 2.6;      // arena yarıçapı, tank ölçeği
  const TANK_EN = 0.62 * OL, TANK_BOY = 0.78 * OL;      // ezme kutusu (yarı genişlik / yarı uzunluk)

  // Paylaşılan yüzey dokusu: koyu astar, ince çizikler ve aşınmış boya.
  const boyaDoku = O.dokuYap(256, 256, (c, w, h) => {
    c.fillStyle = "#eeede6";
    c.fillRect(0, 0, w, h);
    // Kenarlarda da devam eden soluk toz ve oksit lekeleri.
    for (let i = 0; i < 36; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 9 + Math.random() * 26;
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
        const cx = x + dx, cy = y + dy;
        const boya = c.createRadialGradient(cx, cy, 0, cx, cy, r);
        boya.addColorStop(0, "rgba(75,67,49,.34)");
        boya.addColorStop(1, "rgba(75,67,49,0)");
        c.fillStyle = boya; c.fillRect(cx - r, cy - r, r * 2, r * 2);
      }
    }
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      c.fillStyle = i % 5 ? "rgba(53,45,35,.12)" : "rgba(255,255,245,.65)";
      c.fillRect(x, y, 1 + Math.random() * 2, 1);
      if (i % 32 === 0) {
        c.strokeStyle = "rgba(62,53,43,.25)";
        c.lineWidth = 0.8;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.random() * 15, y + 3); c.stroke();
      }
    }
  }, 0.15, 0.15);
  const mTank = new THREE.MeshStandardMaterial({ vertexColors: true, map: boyaDoku, roughness: 0.78, metalness: 0.23, envMapIntensity: .49 });
  const mTeneke = new THREE.MeshStandardMaterial({ vertexColors: true, map: boyaDoku, roughness: 0.58, metalness: 0.54, envMapIntensity: .46 });
  const mGovdeAsinma = new THREE.MeshStandardMaterial({
    ...yuzeyDokulari(THREE, "tankGovde", .075), vertexColors: true, bumpScale: .039, roughness: .88,
    metalness: .22, envMapIntensity: .43
  });
  const mPaletAsinma = new THREE.MeshStandardMaterial({
    ...yuzeyDokulari(THREE, "tankPalet", .27), vertexColors: true, bumpScale: .022, roughness: .94,
    metalness: .14, envMapIntensity: .26
  });
  // NATO 3-ton koyu kamuflaj PBR doku seti (koyu zeytin, toprak kahve, mat antrasit-siyah, çelik dokusu & aşınma)
  function tankKamufSeti() {
    let s = 20261221;
    const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
    const lekeCiz = (c, w, h, renk, n, rx0, rx1, ry0, ry1) => {
      c.fillStyle = renk;
      for (let i = 0; i < n; i++) {
        const cx = rnd() * w, cy = rnd() * h, rx = rx0 + rnd() * (rx1 - rx0), ry = ry0 + rnd() * (ry1 - ry0);
        const ang = (rnd() - 0.5) * 0.9;
        for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
          c.save(); c.translate(cx + dx, cy + dy); c.rotate(ang);
          c.beginPath();
          const seg = 9;
          for (let k = 0; k <= seg; k++) {
            const a = (k / seg) * PI * 2, r = 0.72 + 0.34 * Math.sin(a * 2 + i) + 0.18 * Math.cos(a * 3 - i * 1.7);
            const px = Math.cos(a) * rx * r, py = Math.sin(a) * ry * r;
            if (k === 0) c.moveTo(px, py); else c.lineTo(px, py);
          }
          c.closePath(); c.fill(); c.restore();
        }
      }
    };
    const map = O.dokuYap(1024, 1024, (c, w, h) => {
      c.fillStyle = "#464e3d"; c.fillRect(0, 0, w, h);                         // koyu NATO zeytin taban
      lekeCiz(c, w, h, "#3a4132", 14, 90, 170, 120, 220);                      // derin zeytin gölge geçişi
      lekeCiz(c, w, h, "#5a432d", 16, 75, 145, 110, 210);                      // koyu toprak kahve kamuflaj
      lekeCiz(c, w, h, "#232624", 15, 65, 130, 95, 195);                       // mat kömür siyahı bantlar
      lekeCiz(c, w, h, "rgba(110,96,74,0.16)", 18, 50, 120, 40, 95);           // hafif toz / çöl matlaşması
      // Zırh levha kaynak dikişleri & panel çizgileri
      c.strokeStyle = "rgba(18,20,18,0.34)"; c.lineWidth = 2.2;
      for (let y = 128; y < h; y += 256) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      for (let x = 256; x < w; x += 256) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      // İnce haddelenmiş çelik taneciği, çizikler ve metalik kenar aşınması
      for (let i = 0; i < 6500; i++) {
        const x = rnd() * w, y = rnd() * h;
        c.fillStyle = i % 7 === 0 ? "rgba(175,172,158,0.10)" : "rgba(18,17,15,0.14)";
        c.fillRect(x, y, 1 + rnd() * 2.5, 1 + rnd() * 1.5);
      }
      c.strokeStyle = "rgba(155,152,140,0.16)"; c.lineWidth = 1;
      for (let i = 0; i < 95; i++) {
        const x = rnd() * w, y = rnd() * h, l = 10 + rnd() * 34;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y + (rnd() - 0.5) * 9); c.stroke();
      }
      // Cıvata başları
      c.fillStyle = "rgba(22,24,22,0.52)";
      for (let y = 138; y < h; y += 256) for (let x = 24; x < w; x += 64) { c.beginPath(); c.arc(x, y, 3, 0, PI * 2); c.fill(); }
    }, 1, 1);
    const bump = O.dokuYap(512, 512, (c, w, h) => {
      c.fillStyle = "#808080"; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 4200; i++) {
        const v = 105 + Math.floor(rnd() * 48);
        c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(rnd() * w, rnd() * h, 2, 2);
      }
      c.strokeStyle = "#484848"; c.lineWidth = 2;
      for (let y = 64; y < h; y += 128) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      for (let x = 128; x < w; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      c.fillStyle = "#b8b8b8";
      for (let y = 69; y < h; y += 128) for (let x = 12; x < w; x += 32) { c.beginPath(); c.arc(x, y, 2, 0, PI * 2); c.fill(); }
    }, 1, 1);
    const rough = O.dokuYap(256, 256, (c, w, h) => {
      c.fillStyle = "#d2d2d2"; c.fillRect(0, 0, w, h); // mat askeri boya (~0.82)
      for (let i = 0; i < 650; i++) {
        const v = 165 + Math.floor(rnd() * 75);
        c.fillStyle = `rgba(${v},${v},${v},0.35)`; c.fillRect(rnd() * w, rnd() * h, 4 + rnd() * 12, 2 + rnd() * 6);
      }
    }, 1, 1);
    O.kaliteDokuKaydet?.(map); O.kaliteDokuKaydet?.(bump); O.kaliteDokuKaydet?.(rough);
    return { map, bumpMap: bump, roughnessMap: rough };
  }
  const kamufSet = tankKamufSeti();
  const mKamuf = new THREE.MeshStandardMaterial({
    ...kamufSet, vertexColors: true, bumpScale: 0.024, roughness: 1.0, metalness: 0.24, envMapIntensity: 0.48
  });
  const mKamufKir = new THREE.MeshStandardMaterial({
    ...kamufSet, vertexColors: true, bumpScale: 0.026, roughness: 1.0, metalness: 0.20, envMapIntensity: 0.42
  });
  // Birleştirilmiş zırh geometrisine sürekli akışlı kutu-projeksiyon UV yazar (kamuflaj parça parça tekrar etmez).
  function kamufUV(geo, olcek = 0.58) {
    const pos = geo.attributes.position, nor = geo.attributes.normal;
    const uv = geo.attributes.uv || new THREE.BufferAttribute(new Float32Array(pos.count * 2), 2);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const ax = Math.abs(nor.getX(i)), ay = Math.abs(nor.getY(i)), az = Math.abs(nor.getZ(i));
      if (ax >= ay && ax >= az) uv.setXY(i, z * olcek + 0.5, y * olcek + 0.5);
      else if (ay >= ax && ay >= az) uv.setXY(i, x * olcek + 0.5, z * olcek + 0.5);
      else uv.setXY(i, x * olcek + 0.5, y * olcek + 0.5);
    }
    uv.needsUpdate = true;
    geo.setAttribute("uv", uv);
  }
  const cIz = new THREE.Color(0x4a3d2e);
  // Yalnız gövde boyası: alt saçaklarda balçık birikir, yukarı çıktıkça kesik çizgilerle seyrelir.
  function govdeKiri(geo, leke) {
    const v = geo.attributes.position, n = geo.attributes.normal, c = geo.attributes.color;
    for (let i = 0; i < v.count; i++) {
      const x = v.getX(i), y = v.getY(i), z = v.getZ(i);
      const yumru = leke(z + .27, x + .33, 10), sira = leke(z - .22, x + y, 22);
      const alt = Math.min(1, Math.max(0, (.36 + .16 * (yumru - .51) - y) * 4.9));
      const nem = alt * (.20 + .38 * yumru) * (1 - .48 * Math.max(0, n.getY(i)));
      const had = Math.max(0, (sira - .54) * .26) * (.22 + alt);
      const kir = Math.min(.58, nem + had);
      c.setXYZ(i, c.getX(i) * (1-kir) + cIz.r * kir,
        c.getY(i) * (1-kir) + cIz.g * kir, c.getZ(i) * (1-kir) + cIz.b * kir);
    }
  }
  // ---------------------------------- DÜŞMAN TÜRLERİ (tek tablo) ----------------------------------
  //  ezilir: tank üstünden geçince ölür mü; can: kaç top mermisi; hasar: tanka değince kaç can götürür
  const TUR = {
    asker: { ezilir: true, can: 1, hiz: 1.6, ol: 1.0, r: 0.5, hasar: 1, puan: 10, oran: 0.58 },      // yürüyen piyade
    robot: { ezilir: true, can: 1, hiz: 2.8, ol: 0.9, r: 0.5, hasar: 1, puan: 15, oran: 0.28 },      // kurmalı teneke robot: hızlı, tıkır tıkır yürür
    dev: { ezilir: false, can: 3, hiz: 0.95, ol: 2.1, r: 1.25, hasar: 2, puan: 60, oran: 0.14 }      // dev oyuncak robot: ezilmez, 3 top ister
  };
  const ILK_SIRA = ["asker", "asker", "robot", "asker", "dev"];

  // ---------------------------------- MODELLER (NATO 3-ton koyu kamuflaj ana muharebe tankı — Leopard 1A5 silüeti) ----------------------------------
  function tankYap(govdeLeke) {
    const g = new THREE.Group();
    const KAM = 0xf2f2ee, KAM_K = 0xd6d6d0, PAL = 0x1e2022, KOYU = 0x262928, ZEYTIN = 0x4b5340, CELIK = 0x3b4045;
    const ekle = (parcalar, hedef, mat = mTank, golge = true, uvOlcek = 0) => {
      const geo = O.birlestir(parcalar, mat === mTank || mat === mTeneke || mat === mGovdeAsinma || mat === mPaletAsinma || mat === mKamuf || mat === mKamufKir);
      if (uvOlcek > 0) kamufUV(geo, uvOlcek);
      if (mat === mGovdeAsinma || mat === mKamufKir) govdeKiri(geo, govdeLeke);
      const a = new THREE.Mesh(geo, mat); a.castShadow = golge; a.receiveShadow = true; hedef.add(a); return a;
    };

    // 1) Ana gövde: alçak, geniş, keskin eğimli ön zırh (glacis), dalgalı yan etekler (schürzen), ön-arka çamurluklar
    const govdeKamuf = [
      p(yKutu(0.90, 0.21, 1.38, 0.032), KAM, 0, 0.34, -0.02),                     // ana gövde bloğu
      p(yKutu(0.88, 0.11, 0.44, 0.022), KAM, 0, 0.325, 0.72, -0.52, 0, 0),        // keskin eğimli üst ön zırh
      p(yKutu(0.84, 0.12, 0.24, 0.022), KAM_K, 0, 0.185, 0.84, 0.56, 0, 0),       // alt ön zırh
      p(yKutu(0.86, 0.18, 0.30, 0.024), KAM_K, 0, 0.33, -0.74, 0.28, 0, 0),       // arka motor bölmesi eğimi
      p(yKutu(0.84, 0.045, 1.18, 0.014), KAM, 0, 0.455, -0.08),                   // üst güverte plakası
      p(yKutu(0.80, 0.04, 0.46, 0.012), KAM_K, 0, 0.482, -0.54),                  // yükseltilmiş arka motor kapağı
      // Yan zırh etekleri (dalgalı/parçalı Leopard schürzen) + üst çamurluk rafları + ön/arka çamurluklar
      ...[-1, 1].flatMap(s => [
        p(yKutu(0.28, 0.042, 1.62, 0.012), KAM, s * 0.51, 0.355, 0.0),            // üst çamurluk rafı
        // 7 parçalı hafif dalgalı alt etek plakaları
        ...Array.from({ length: 7 }, (_, i) => {
          const z = -0.63 + i * 0.21, h = i % 2 ? 0.155 : 0.135;
          return p(yKutu(0.036, h, 0.205, 0.008), KAM, s * 0.635, 0.268 - (h - 0.135) * 0.4, z);
        }),
        // Ön kıvrık çamurluk başlığı + arka paçalık
        p(yKutu(0.28, 0.055, 0.24, 0.016), KAM, s * 0.51, 0.315, 0.84, -0.44, 0, 0),
        p(yKutu(0.28, 0.12, 0.022, 0.006), KAM_K, s * 0.51, 0.24, -0.84, 0.14, 0, 0)
      ])
    ];
    ekle(govdeKamuf, g, mKamufKir, true, 0.62);

    // 2) Gövde koyu askeri donanım: ön zırhta yedek palet baklaları ızgarası, arka motor ızgaraları, yan aletler & halatlar
    const donanim = [
      // Ön eğimli zırh üstünde 2x6 yedek palet baklası (referans fotoğraftaki karakteristik siyah ızgara)
      ...Array.from({ length: 12 }, (_, i) => {
        const col = i % 6, row = Math.floor(i / 6);
        const x = -0.25 + col * 0.10, z = 0.68 + row * 0.105, y = 0.415 - row * 0.056;
        return p(yKutu(0.082, 0.028, 0.084, 0.006), PAL, x, y, z, -0.52, 0, 0);
      }),
      // Arka motor soğutma ızgaraları (koyu oluklu panjur)
      ...[-0.24, 0.24].flatMap(cx => Array.from({ length: 6 }, (_, i) =>
        p(yKutu(0.30, 0.022, 0.042, 0.004), KOYU, cx, 0.506, -0.38 - i * 0.062)
      )),
      // Arka sağ/sol egzoz ızgara kutuları
      ...[-1, 1].flatMap(s => [
        p(yKutu(0.14, 0.13, 0.28, 0.014), KOYU, s * 0.54, 0.42, -0.68),
        ...Array.from({ length: 5 }, (_, i) => p(yKutu(0.15, 0.014, 0.24, 0.003), PAL, s * 0.545, 0.375 + i * 0.022, -0.68))
      ]),
      // Palet yan gövde kasası (koyu iç boşluk)
      ...[-1, 1].flatMap(s => [
        p(yKutu(0.24, 0.22, 1.46, 0.08), PAL, s * 0.49, 0.165, 0.0),
        // Ön ve arka eğimli palet bantları (tekerlekleri sarar)
        p(yKutu(0.25, 0.032, 0.28, 0.006), PAL, s * 0.49, 0.125, 0.72, -0.58, 0, 0),
        p(yKutu(0.25, 0.032, 0.28, 0.006), PAL, s * 0.49, 0.125, -0.72, 0.58, 0, 0),
        // Yan çamurluk üstü istihkam aletleri (kürek, levye, çekme halatı)
        p(yKutu(0.08, 0.05, 0.36, 0.01), ZEYTIN, s * 0.56, 0.40, -0.26),
        p(sil(10), 0x5c442c, s * 0.58, 0.39, 0.16, PI / 2, 0, 0, 0.012, 0.44, 0.012),
        p(sil(10), KOYU, s * 0.54, 0.39, 0.12, PI / 2, 0, 0, 0.011, 0.62, 0.011)
      ]),
      // Arka gövde panjur ızgarası
      p(yKutu(0.58, 0.14, 0.06, 0.014), KOYU, 0, 0.30, -0.87)
    ];
    ekle(donanim, g, mPaletAsinma);

    // 3) 7'li koyu zeytin yol tekerlekleri + ön germe & arka tahrik dişli çarkları (Leopard 7 tekerlek dizilimi)
    const tekerGeo = O.birlestir([
      p(sil(18), 0x191a1c, 0, 0, 0, 0, 0, PI / 2, 0.092, 0.056, 0.092),        // kalın siyah kauçuk bandaj
      p(sil(20), ZEYTIN, 0, 0, 0, 0, 0, PI / 2, 0.072, 0.062, 0.072),          // koyu zeytin çelik jant
      p(sil(16), 0x2f3528, 0.022, 0, 0, 0, 0, PI / 2, 0.054, 0.046, 0.054),    // iç çanak
      p(sil(14), 0x232624, 0.032, 0, 0, 0, 0, PI / 2, 0.024, 0.036, 0.024),    // göbek kapağı
      ...[0, 1, 2, 3, 4, 5].map(i => p(kure(8), 0x5d6354, 0.036, Math.sin(i * PI / 3) * 0.044, Math.cos(i * PI / 3) * 0.044, 0, 0, 0, 0.009))
    ], true);
    const tekerler = [];
    for (const s of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const tm = new THREE.Mesh(tekerGeo, mPaletAsinma);
        tm.position.set(s * 0.56, 0.125, -0.585 + i * 0.195);
        if (s < 0) tm.scale.x = -1;
        tm.castShadow = true; g.add(tm); tekerler.push(tm);
      }
      for (const [z, sc] of [[-0.75, 0.86], [0.75, 0.84]]) {
        const tm = new THREE.Mesh(tekerGeo, mPaletAsinma);
        tm.position.set(s * 0.555, 0.205, z); tm.scale.set(s * sc, sc, sc);
        tm.castShadow = true; g.add(tm); tekerler.push(tm);
      }
    }

    // 4) Metal & çelik detaylar: far koruma kafesleri, ön çekme halkaları, dikiz aynaları, arka çekme halkaları
    ekle([
      ...[-1, 1].flatMap(s => [
        p(simit(0.044, 0.010, PI * 2, 16), 0, s * 0.34, 0.385, 0.81),          // far çerçevesi
        p(simit(0.052, 0.006, PI, 16), 0, s * 0.34, 0.385, 0.83, 0, PI / 2, 0),// far koruma teli
        p(simit(0.042, 0.011, PI * 2, 14), 0, s * 0.24, 0.25, 0.90, PI / 2, 0, 0), // ön çekme halkası
        p(simit(0.044, 0.011, PI * 2, 14), 0, s * 0.30, 0.25, -0.88),          // arka çekme halkası
        // Yan dikiz aynası direği + ayna gövdesi
        p(sil(8), 0, s * 0.46, 0.45, 0.72, 0, 0, 0, 0.008, 0.14, 0.008),
        p(yKutu(0.045, 0.055, 0.018, 0.004), 0, s * 0.46, 0.525, 0.72)
      ])
    ], g, mCelik);

    // Ön farlar & arka stop lambaları (kısık askeri ton)
    ekle([
      p(kure(12), 0xefe3b0, -0.34, 0.385, 0.815, 0, 0, 0, 0.038),
      p(kure(12), 0xefe3b0, 0.34, 0.385, 0.815, 0, 0, 0, 0.038),
      p(yKutu(0.068, 0.032, 0.022, 0.006), 0xc82c2c, -0.34, 0.35, -0.87),
      p(yKutu(0.068, 0.032, 0.022, 0.006), 0xc82c2c, 0.34, 0.35, -0.87)
    ], g, mParlak, false);

    // 5) Akan palet baklaları
    const paletler = [-1, 1].map(s => {
      const pl = new THREE.Group(); pl.position.x = s * 0.49;
      for (let i = 0; i < 13; i++) {
        const m = new THREE.Mesh(O.birlestir([p(yKutu(0.255, 0.024, 0.056, 0.006), 0x222325, 0, 0, 0)], true), mPaletAsinma);
        m.position.set(0, 0.295, -0.62 + i * 0.105); pl.add(m);
      }
      g.add(pl); return pl;
    });

    // 6) Köşeli Leopard 1A5 kule (açılı zırh yanakları, kama mantlet, kamuflajlı uzun 105mm namlu + tahliye silindiri, tavan MG, sis havanları)
    const kule = new THREE.Group(); kule.position.set(0, 0.47, -0.06); g.add(kule);
    const kuleGovdeGeo = O.govde([
      { z: -0.52, w: 0.29, h: 0.115, y: 0.125, n: 4.5 },
      { z: -0.34, w: 0.38, h: 0.135, y: 0.125, n: 4.2 },
      { z:  0.04, w: 0.42, h: 0.145, y: 0.128, n: 4.0 },
      { z:  0.34, w: 0.32, h: 0.125, y: 0.115, n: 4.2 },
      { z:  0.48, w: 0.19, h: 0.095, y: 0.100, n: 4.5 }
    ], { n: 4.2, adim: 18, seg: 20, alt: 0.65 });
    const kuleKamuf = [
      p(kuleGovdeGeo, KAM, 0, 0, 0),
      p(sil(20), KAM_K, 0, 0.015, 0, 0, 0, 0, 0.34, 0.045, 0.34),              // taret halkası
      // Açılı zırhlı namlu kalkanı (wedge mantlet)
      p(yKutu(0.28, 0.165, 0.22, 0.026), KAM, 0, 0.095, 0.44, 0.12, 0, 0),
      // Uzun 105mm ana top namlusu (termal kılıflı, kamuflajlı, merkez tahliye silindiri / bore evacuator)
      p(sil(18), KAM, 0, 0.092, 0.90, PI / 2, 0, 0, 0.044, 0.88, 0.044),       // ana namlu + termal kılıf
      p(sil(18), KAM_K, 0, 0.092, 0.62, PI / 2, 0, 0, 0.056, 0.18, 0.056),     // kalın dip kılıf
      p(sil(20), KAM, 0, 0.098, 0.86, PI / 2, 0, 0, 0.064, 0.22, 0.064),       // eksantrik gaz tahliye silindiri (bore evacuator)
      // Komutan kapağı & kupola + optik nişangah kutusu + arka kule kutusu
      p(sil(18), KAM_K, -0.11, 0.275, -0.05, 0, 0, 0, 0.145, 0.055, 0.145),
      p(sil(16), KAM, 0.13, 0.265, -0.08, 0, 0, 0, 0.12, 0.032, 0.12),         // yükleyici kapağı
      p(yKutu(0.11, 0.09, 0.12, 0.014), KAM_K, 0.15, 0.27, 0.16),              // EMES termal nişangah kutusu
      p(yKutu(0.46, 0.13, 0.18, 0.016), KAM_K, 0, 0.125, -0.58)                // arka taret sepeti/sandığı
    ];
    ekle(kuleKamuf, kule, mKamuf, true, 0.65);

    // Kule koyu çelik/silah detayları: koyu namlu ucu + MRS kolimatör, tavan MG3 + zırh kalkanı, 4'lü sis havanları, arka tel sepet
    ekle([
      // Namlu ucu (koyu gunmetal) + üst kolimatör sensörü
      p(sil(16), CELIK, 0, 0.092, 1.38, PI / 2, 0, 0, 0.042, 0.10, 0.042),
      p(sil(14), PAL, 0, 0.092, 1.435, PI / 2, 0, 0, 0.032, 0.02, 0.032),
      p(yKutu(0.022, 0.038, 0.026, 0.004), CELIK, 0, 0.142, 1.39),
      // Tavan makineli tüfek (MG3) — kundak, zırh kalkanı, gövde, uzun namlu, mühimmat kutusu
      p(sil(10), CELIK, -0.05, 0.34, 0.04, 0, 0, 0, 0.014, 0.11, 0.014),       // pintle direği
      p(yKutu(0.13, 0.085, 0.014, 0.004), ZEYTIN, -0.05, 0.405, 0.075, -0.18, 0, 0), // MG zırh kalkanı
      p(yKutu(0.045, 0.048, 0.20, 0.008), PAL, -0.05, 0.405, 0.05, -0.14, 0, 0),     // MG gövde
      p(sil(10), PAL, -0.05, 0.435, 0.22, PI / 2 - 0.14, 0, 0, 0.010, 0.24, 0.010),  // MG namlusu
      p(yKutu(0.055, 0.065, 0.075, 0.006), ZEYTIN, 0.01, 0.39, 0.04),                // mühimmat kutusu
      // İki yanda 4'lü sis havanları (Leopard 1A5 açılı dizilim)
      ...[-1, 1].flatMap(s => [0, 1, 2, 3].map(i =>
        p(sil(10), CELIK, s * 0.37, 0.135 + (i % 2) * 0.034, 0.08 + i * 0.038, 0.58, s * 0.42, 0, 0.018, 0.105, 0.018)
      )),
      // Koaksiyel MG namlusu + yan taret tutamakları + arka sepet korkuluğu
      p(sil(10), PAL, 0.12, 0.095, 0.56, PI / 2, 0, 0, 0.011, 0.16, 0.011),
      ...[-1, 1].map(s => p(sil(8), CELIK, s * 0.39, 0.16, -0.24, PI / 2, 0, 0, 0.008, 0.34, 0.008)),
      // Sağ ince telsiz anteni
      p(sil(8), PAL, 0.24, 0.50, -0.34, 0, 0, 0, 0.006, 0.62, 0.006)
    ], kule, mPaletAsinma);

    // Koyu füme optik periskop camları
    ekle([
      p(yKutu(0.085, 0.036, 0.02, 0.004), 0x2d4854, 0.15, 0.275, 0.222),
      ...Array.from({ length: 6 }, (_, i) => {
        const a = i * PI / 3 + 0.4;
        return p(yKutu(0.034, 0.022, 0.010, 0.003), 0x2d4854, -0.11 + Math.sin(a) * 0.145, 0.285, -0.05 + Math.cos(a) * 0.145, 0, a, 0);
      })
    ], kule, mCam, false);

    // Sol ince telsiz kamçı anteni (eski bayrak API uyumu için hafif salınır)
    const bayrak = new THREE.Mesh(O.birlestir([
      p(sil(8), PAL, 0, 0.32, 0, 0, 0, 0, 0.006, 0.66, 0.006)
    ], true), mPaletAsinma);
    bayrak.position.set(-0.24, 0.22, -0.34); kule.add(bayrak);

    g.scale.setScalar(OL);
    return { g, kule, paletler, tekerler, bayrak };
  }

  // Düşman modelleri: tek veri tabanlı iki ayaklı savaş robotu yapıcısı (oyuncak asker / teneke robot yok).
  //   asker: piyade robotu (zeytin gri zırh, kehribar sensör şeridi, kol tüfeği)
  //   robot: hafif keşif robotu (açık gri, dönen lidar başlığı, hızlı)
  //   dev:   ağır yürüyen zırh (koyu çelik, top kolu + kıskaç, kayan kırmızı tarayıcı, can çubuğu)
  const ROBOT = {
    asker: { ana: 0x5b5f52, koyu: 0x2c2e2b, ara: 0x7d7c6c, isik: 0xffa040, kalca: [0.1, 0.6], omuz: [0.21, 0.99], govde: [0.36, 0.42, 0.24], bas: 0.16, kol: 0.075, bacak: 0.07, silah: "tufek" },
    robot: { ana: 0x8a8d90, koyu: 0x3a3d40, ara: 0xb3b5b5, isik: 0x5fd6ff, kalca: [0.145, 0.58], omuz: [0.29, 1.0], govde: [0.46, 0.46, 0.32], bas: 0.18, kol: 0.07, bacak: 0.075, lidar: true },
    dev:   { ana: 0x4a4f55, koyu: 0x22252a, ara: 0x6b6e62, isik: 0xff3044, kalca: [0.15, 0.58], omuz: [0.37, 1.0], govde: [0.58, 0.54, 0.42], bas: 0.2, kol: 0.1, bacak: 0.095, silah: "top", tarayici: true, bar: true }
  };
  function dusmanYap(tur) {
    const A = ROBOT[tur] || ROBOT.asker, g = new THREE.Group(), mat = tur === "robot" ? mTeneke : mTank;
    const uzuv = (x, y, parcalar) => {
      const e = new THREE.Group(); e.position.set(x, y, 0);
      const m = new THREE.Mesh(O.birlestir(parcalar, true), mat); m.castShadow = true; e.add(m); g.add(e); return e;
    };
    const [gw, gh, gd] = A.govde, gy = A.omuz[1] - gh * 0.42, ust = A.omuz[1] + 0.06;
    const l = [
      // Gövde: zırh göğüs plakası, yan paneller, sırt batarya kutusu, bel, kalça bloğu
      p(yKutu(gw, gh, gd, 0.05), A.ana, 0, gy, 0),
      p(yKutu(gw * 0.78, gh * 0.55, 0.05, 0.02), A.ara, 0, gy + gh * 0.1, gd / 2 + 0.01),
      p(yKutu(gw * 0.5, gh * 0.18, 0.04, 0.012), A.koyu, 0, gy - gh * 0.28, gd / 2 + 0.012),
      p(yKutu(gw * 0.72, gh * 0.7, gd * 0.55, 0.04), A.koyu, 0, gy + 0.02, -gd * 0.62),      // sırt batarya
      p(sil(16), A.koyu, 0, A.kalca[1] + 0.07, 0, 0, 0, 0, gw * 0.22, 0.1, gd * 0.3),         // bel mafsalı
      p(yKutu(gw * 0.82, 0.12, gd * 0.8, 0.035), A.ana, 0, A.kalca[1] + 0.01, 0),
      ...[-1, 1].map(s => p(kure(14), A.koyu, s * A.omuz[0], A.omuz[1], 0, 0, 0, 0, A.kol * 1.35)),
      ...[-1, 1].map(s => p(yKutu(A.kol * 2.6, 0.07, A.kol * 2.8, 0.025), A.ana, s * A.omuz[0] * 1.05, A.omuz[1] + 0.07, 0, 0, 0, -s * 0.25)),      // omuz zırhı
      // Boyun ve sensör kafası: yuvarlatılmış kutu, ön camlı sensör yuvası, yan anten
      p(sil(12), A.koyu, 0, ust + 0.02, 0, 0, 0, 0, 0.05, 0.08, 0.05),
      p(yKutu(A.bas * 1.6, A.bas * 1.1, A.bas * 1.5, A.bas * 0.35), A.ana, 0, ust + A.bas * 0.6, 0),
      p(yKutu(A.bas * 1.3, A.bas * 0.32, 0.04, 0.012), 0x121417, 0, ust + A.bas * 0.62, A.bas * 0.74),
      p(sil(8), A.koyu, A.bas * 0.7, ust + A.bas * 1.25, -A.bas * 0.4, 0, 0, 0, 0.01, A.bas * 1.4, 0.01)
    ];
    const isik = [p(yKutu(A.bas * 1.1, A.bas * 0.09, 0.02, 0.006), A.isik, 0, ust + A.bas * 0.62, A.bas * 0.76)];
    isik.push(p(kure(8), A.isik, gw * 0.3, gy + gh * 0.3, gd / 2 + 0.03, 0, 0, 0, 0.018));
    let anahtar = null, vizor = null, bar = null;
    if (A.lidar) {      // dönen lidar başlığı (anahtar: z ekseninde döner; x -90° ile dikey eksene çevrilir)
      anahtar = new THREE.Mesh(O.birlestir([
        p(sil(20), 0x1d1f22, 0, 0, 0, PI / 2, 0, 0, 0.09, 0.07, 0.09),
        p(yKutu(0.05, 0.04, 0.03, 0.008), 0x2d6f86, 0.085, 0, 0)
      ], true), mTeneke);
      anahtar.position.set(0, ust + A.bas * 1.25, 0); anahtar.rotation.x = -PI / 2; anahtar.castShadow = true; g.add(anahtar);
    }
    if (A.tarayici) {
      vizor = new THREE.Mesh(O.birlestir([p(kure(12), A.isik, 0, 0, 0, 0, 0, 0, 0.06, 0.035, 0.02)]), mParlak);
      vizor.position.set(0, ust + A.bas * 0.62, A.bas * 0.78); g.add(vizor);
      l.push(p(yKutu(gw * 0.9, 0.06, 0.1, 0.02), A.koyu, 0, gy + gh * 0.52, gd * 0.5));      // göğüs üstü zırh kenarı
    }
    // Kollar (tek parça, omuzdan döner): sağda silah, solda kıskaç / el
    const kolParca = (s) => {
      const k = [
        p(new THREE.CylinderGeometry(A.kol, A.kol * 0.85, 0.24, 14), A.ana, 0, -0.13, 0),
        p(kure(10), A.koyu, 0, -0.26, 0, 0, 0, 0, A.kol * 0.9),
        p(new THREE.CylinderGeometry(A.kol * 0.85, A.kol * 0.75, 0.2, 14), A.ara, 0, -0.36, 0)
      ];
      if (s > 0 && A.silah === "tufek") k.push(
        p(yKutu(0.06, 0.08, 0.26, 0.012), A.koyu, 0, -0.44, 0.06), p(sil(10), 0x1b1c1e, 0, -0.43, 0.27, PI / 2, 0, 0, 0.016, 0.22, 0.016),
        p(yKutu(0.03, 0.09, 0.05, 0.008), A.koyu, 0, -0.5, 0.02));
      else if (s > 0 && A.silah === "top") k.push(
        p(sil(16), A.koyu, 0, -0.44, 0.12, PI / 2, 0, 0, 0.11, 0.42, 0.11), p(sil(16), 0x15171a, 0, -0.44, 0.34, PI / 2, 0, 0, 0.075, 0.05, 0.075),
        ...[-1, 1].map(u => p(yKutu(0.03, 0.12, 0.3, 0.01), A.ara, u * 0.12, -0.44, 0.1)));
      else for (const u of [-1, 0, 1]) k.push(p(yKutu(A.kol * 0.4, 0.1, A.kol * 0.5, 0.01), A.koyu, u * A.kol * 0.55, -0.5, 0.02, 0.2, 0, 0));
      return k;
    };
    const kollar = [-1, 1].map(s => uzuv(s * A.omuz[0], A.omuz[1], kolParca(s)));
    kollar.forEach(k => { k.rotation.x = -0.9; });
    const by = A.kalca[1];
    const bacaklar = [-1, 1].map(s => uzuv(s * A.kalca[0], by, [
      p(new THREE.CylinderGeometry(A.bacak, A.bacak * 0.85, by * 0.48, 14), A.ana, 0, -by * 0.24, 0),
      p(kure(12), A.koyu, 0, -by * 0.5, 0.01, 0, 0, 0, A.bacak * 0.95),
      p(yKutu(A.bacak * 1.6, by * 0.12, A.bacak * 1.1, 0.02), A.ara, 0, -by * 0.5, A.bacak * 0.75),      // diz kapağı
      p(new THREE.CylinderGeometry(A.bacak * 0.8, A.bacak * 0.95, by * 0.4, 14), A.koyu, 0, -by * 0.72, 0),
      p(yKutu(A.bacak * 2.2, 0.07, A.bacak * 3.6, 0.025), A.ana, 0, -by + 0.035, A.bacak * 0.6)            // ayak tabanı
    ]));
    const govde = new THREE.Mesh(O.birlestir(l, true), mat); govde.castShadow = true; g.add(govde);
    g.add(new THREE.Mesh(O.birlestir(isik), mParlak));
    if (A.bar) {
      bar = new THREE.Group(); bar.position.y = 2.15;
      const a = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.11), new THREE.MeshBasicMaterial({ color: 0x222222, depthWrite: false }));
      const b = new THREE.Mesh(new THREE.PlaneGeometry(0.89, 0.075), new THREE.MeshBasicMaterial({ color: 0xff4756, depthWrite: false }));
      b.position.z = 0.001; a.renderOrder = 2; b.renderOrder = 3; bar.add(a, b); bar.dolu = b; g.add(bar);      // derinlik yazmadıkları için gökten sonra çizilir
    }
    return { g, govde, kollar, bacaklar, bar, anahtar, vizor };
  }

  function mermiGeo() {
    return O.birlestir([
      p(sil(20), 0xd9a13a, 0, 0, 0, PI / 2, 0, 0, 0.095, 0.34, 0.095),
      p(koni(12), 0xcbd3e0, 0, 0, 0.24, PI / 2, 0, 0, 0.095, 0.18, 0.095),
      p(simit(0.096, 0.015, PI * 2, 19), R.kirmizi, 0, 0, 0.12),
      p(sil(18), 0x6e4426, 0, 0, -0.19, PI / 2, 0, 0, 0.075, 0.06, 0.075)
    ]);
  }

  // ---------------------------------- OYUN ----------------------------------
  function tank() {
    let grup, tk, dusmanlar = [], mermiler = [], havaParcalari = [], izDumanlari = [], izDumanSirasi = 0;
    let can, skor, ezilen, sure, sayac, ilk, bitti, yukleT, hasarT, egzozT = 0;
    const S = { x: 0, z: 0, yon: 0, hiz: 0, donus: 0, adim: 0, iler: 0, geri: 0 };      // tank: konum, yön (rad, +z ileri), hız
    const G = { dir: 0, adim: 0, onc: null, tekOnc: null, tekV: 0, tekHazir: true, gor: false };      // kamera girdisi
    const tmp = new THREE.Vector3();
    const ileri = (a = S.yon) => [Math.sin(a), Math.cos(a)];

    const izAralik = 0.105 * OL, izKapasite = 4096;
    const izMatris = new THREE.Matrix4(), izKalan = [0, 0];
    let izler, izSira = 0;

    function izKur() {
      const geo = new THREE.PlaneGeometry(0.255 * OL, izAralik);
      geo.rotateX(-PI / 2);
      const doku = O.dokuYap(64, 32, c => {
        c.fillStyle = "rgba(69,52,31,.15)";
        c.fillRect(1, 0, 62, 32);
        c.strokeStyle = "rgba(65,48,30,.48)";
        c.lineWidth = 7;
        c.beginPath(); c.moveTo(2, 9); c.lineTo(31, 19); c.lineTo(62, 9); c.stroke();
      });
      izler = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({
        map: doku, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1
      }), izKapasite);
      izler.count = 0; izler.frustumCulled = false;
      izler.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      grup.add(izler);
    }

    function izBirak(x0, z0, yon0) {
      // Her paletin temas noktasının gerçek yol uzunluğunu ayrı ölç.
      for (let i = 0; i < 2; i++) {
        const yan = (i ? 1 : -1) * 0.48 * OL;
        const x = x0 + Math.cos(yon0) * yan, z = z0 - Math.sin(yon0) * yan;
        const dx = S.x + Math.cos(S.yon) * yan - x, dz = S.z - Math.sin(S.yon) * yan - z;
        const yol = Math.hypot(dx, dz);
        for (let adim = izAralik - izKalan[i]; adim <= yol; adim += izAralik) {
          const t = adim / yol;
          izMatris.makeRotationY(yon0 + (S.yon - yon0) * t).setPosition(x + dx * t, 0.014, z + dz * t);
          izler.setMatrixAt(izSira, izMatris);
          izSira = (izSira + 1) % izKapasite;
          izler.count = Math.min(izler.count + 1, izKapasite);
          izler.instanceMatrix.needsUpdate = true;
        }
        izKalan[i] = (izKalan[i] + yol) % izAralik;
      }
    }

    // ---------------- düşmanlar ----------------
    function dusmanAl(tur) {
      let e = dusmanlar.find(d => d.tur === tur && !d.aktif);
      if (!e) { const m = dusmanYap(tur); grup.add(m.g); e = { tur, ...m, aktif: false }; dusmanlar.push(e); }
      return e;
    }
    function dusmanGonder() {
      const zor = Math.min(1, sure * Z().rampa / 300), aktifSay = dusmanlar.filter(d => d.aktif && d.durum === "gel").length;
      if (aktifSay >= 4 + Math.round(zor * 8)) return;
      let tur = ilk < ILK_SIRA.length ? ILK_SIRA[ilk++] : null;
      if (!tur) { let r = Math.random(); for (const t in TUR) { r -= TUR[t].oran; if (r <= 0) { tur = t; break; } } tur = tur || "asker"; }
      // çoğunlukla tankın sağından ve solundan, bazen önünden; arena kenarından girer
      const yan = Math.random(), aci = S.yon + (yan < 0.4 ? PI / 2 : yan < 0.8 ? -PI / 2 : 0) + (Math.random() - 0.5) * 0.9;
      const e = dusmanAl(tur), TR_ = TUR[tur];
      Object.assign(e, { aktif: true, durum: "gel", can: TR_.can, x: Math.sin(aci) * (ARENA - 1), z: Math.cos(aci) * (ARENA - 1), t: Math.random() * 6, faz: Math.random() * 6, vurT: 0, ezT: 0, itX: 0, itZ: 0,
        hiz: TR_.hiz * Z().hiz * (0.85 + 0.35 * zor) * (0.85 + Math.random() * 0.3) });
      e.g.visible = true; e.g.scale.setScalar(TR_.ol); e.g.rotation.set(0, 0, 0); if (e.bar) { e.bar.dolu.scale.x = 1; e.bar.dolu.position.x = 0; }
    }
    const kapatD = e => { e.aktif = false; e.g.visible = false; };
    const skorYaz = () => { O.solYaz(String(skor)); O.sagYaz(kalp(can)); };
    // tankın yerel çerçevesinde nokta: (yan, ileri)
    function tankYerel(x, z) { const dx = x - S.x, dz = z - S.z, [fx, fz] = ileri(); return [dx * fz - dz * fx, dx * fx + dz * fz]; }
    const PARCA = { asker: [0x5b5f52, 0x2c2e2b, 0x7d7c6c], robot: [0x8a8d90, 0x3a3d40, 0xb3b5b5], dev: [0x4a4f55, 0x22252a, 0x6b6e62] };      // parçalanınca saçılan zırh renkleri
    function ezildi(e) {      // oyuncak ezilmesi: yassılaşır, plastik / teneke parçalar ve yıldızlar saçılır
      e.durum = "ez"; e.ezT = 0; ezilen++; skor += TUR[e.tur].puan; skorYaz();
      O.cal("oyuncakEz", 0.8, 0.9 + Math.random() * 0.25); O.sarsinti(0.06);
      FX.parcaAt(e.x, 0.6, e.z, 12, 4.2, PARCA[e.tur], 0.11); if (e.tur === "robot") O.cal("teneke", 0.7, 0.9 + Math.random() * 0.2); O.parAt(e.x, 1, e.z, 10, 0xffe066, 4, 0.1);
    }
    function oldu(e, buyuk) {
      e.durum = "uc"; e.ezT = 0; skor += TUR[e.tur].puan; ezilen++; skorYaz();
      const [fx, fz] = [e.x - S.x, e.z - S.z], n = Math.hypot(fx, fz) || 1; e.itX = fx / n * 9; e.itZ = fz / n * 9; e.vy = 8;
      FX.parcaAt(e.x, 1, e.z, buyuk ? 22 : 12, 5.2, PARCA[e.tur], buyuk ? 0.17 : 0.11);
      if (buyuk) O.durumYaz("💥 " + T("Dev yıkıldı!") + " +" + TUR.dev.puan);
    }
    function hasarAl(n, e) {
      if (hasarT > 0 || bitti) return;
      can -= n; hasarT = 1.1; O.flas(); O.sarsinti(0.35); O.cal("metalCarp", 0.85, 0.85); skorYaz();
      if (e) { const [fx, fz] = [S.x - e.x, S.z - e.z], d = Math.hypot(fx, fz) || 1; S.x += fx / d * (e.tur === "dev" ? 1.6 : 0.4); S.z += fz / d * (e.tur === "dev" ? 1.6 : 0.4); }
      if (can <= 0) { bitti = true; O.cal("kaybet"); FX.patla(S.x, 1.5, S.z, 2.2, [0x687052, 0x24222c, R.sari], true);
        setTimeout(() => { if (grup.visible) O.bitir(skor, { baslik: "Robotlar tankı sardı!", satir: "🪖 " + ezilen }); }, 1300); }
    }
    function dusmanGuncelle(e, dt) {
      const TR_ = TUR[e.tur]; e.t += dt;
      if (e.durum === "gel") {
        const dx = S.x - e.x, dz = S.z - e.z, d = Math.hypot(dx, dz) || 1, [yan, onu] = tankYerel(e.x, e.z);
        const temas = Math.abs(yan) < TANK_EN + TR_.r && Math.abs(onu) < TANK_BOY + TR_.r;
        if (temas) {
          if (TR_.ezilir && Math.abs(S.hiz) > 0.6) { ezildi(e); return; }      // tank üstünden geçti
          e.vurT -= dt; if (e.vurT <= 0) { e.vurT = 1.2; hasarAl(TR_.hasar, e); }      // tanka yapışıp vuruyor
        } else {
          e.x += dx / d * e.hiz * dt; e.z += dz / d * e.hiz * dt;
          for (const o of dusmanlar) if (o !== e && o.aktif && o.durum === "gel") {      // birbirinin içine girmesinler
            const ox = e.x - o.x, oz = e.z - o.z, od = Math.hypot(ox, oz), r = (TR_.r + TUR[o.tur].r) * 0.9;
            if (od < r && od > 1e-3) { e.x += ox / od * (r - od) * 0.5; e.z += oz / od * (r - od) * 0.5; }
          }
        }
        const s = Math.sin(e.t * (4 + e.hiz * 2) + e.faz);
        e.bacaklar[0].rotation.x = s * 0.52; e.bacaklar[1].rotation.x = -s * 0.52;
        e.kollar[0].rotation.x = -0.9 - s * 0.38; e.kollar[1].rotation.x = -0.9 + s * 0.38;
        if (e.anahtar) e.anahtar.rotation.z += dt * 7.5;
        if (e.vizor) e.vizor.position.x = Math.sin(e.t * 4.5 + e.faz) * 0.11;
        e.g.position.set(e.x, Math.abs(s) * 0.05 * TR_.ol, e.z);
        e.g.rotation.set(0, Math.atan2(dx, dz), s * 0.035);
      } else if (e.durum === "ez") {
        e.ezT += dt; e.g.scale.set(TR_.ol * (1 + e.ezT * 1.5), TR_.ol * Math.max(0.06, 1 - e.ezT * 6), TR_.ol * (1 + e.ezT * 1.5));
        if (e.ezT > 0.6) { FX.duman(e.x, 0.2, e.z, 0.5, 0.7, 0, 0.5, 0xb59a6a); kapatD(e); }
      } else if (e.durum === "uc") {      // top mermisiyle havaya uçar, dönerek düşer
        e.ezT += dt; e.vy -= 18 * dt; e.x += e.itX * dt; e.z += e.itZ * dt; const y = Math.max(0, e.g.position.y + e.vy * dt);
        e.g.position.set(e.x, y, e.z); e.g.rotation.x += dt * 9; e.g.rotation.z += dt * 6;
        if (e.ezT > 1.4 || (y <= 0 && e.ezT > 0.3)) { FX.duman(e.x, 0.3, e.z, 0.7, 0.8, 0, 0.5, 0xb59a6a); kapatD(e); }
      }
      if (e.bar) e.bar.lookAt(O.kamera.position);
    }

    // ---------------- tank topu ----------------
    function ates() {
      if (yukleT > 0 || bitti) return; yukleT = 1.0;
      const [fx, fz] = ileri(); tk.kule.updateMatrixWorld(true); tk.kule.localToWorld(tmp.set(0, 0.092, 1.44));
      let m = mermiler.find(q => !q.aktif); if (!m) m = mermiler[0];
      Object.assign(m, { aktif: true, x: tmp.x, y: tmp.y, z: tmp.z, vx: fx * 30, vz: fz * 30, vy: 0.6, t: 0 }); m.m.visible = true; m.m.rotation.set(0, S.yon, 0);
      FX.ates(tmp.x, tmp.y, tmp.z, 0.82, 0.2); FX.duman(tmp.x, tmp.y, tmp.z, 0.65, 0.9, 0, 0.5); FX.isik(tmp.x, tmp.y, tmp.z, 6);
      O.cal("tankAtes", 0.75, 0.95 + Math.random() * 0.1); O.sarsinti(0.18); S.geri = 0.28;
    }
    function mermiGuncelle(m, dt) {
      m.t += dt; m.vy -= 4 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt; m.m.position.set(m.x, m.y, m.z);
      if (Math.random() < 0.6) FX.duman(m.x, m.y, m.z, 0.18, 0.45, 0, 0.75);
      let vurdu = null;
      for (const e of dusmanlar) if (e.aktif && e.durum === "gel" && Math.hypot(e.x - m.x, e.z - m.z) < TUR[e.tur].r + 0.35 && m.y < 2.2 * TUR[e.tur].ol) { vurdu = e; break; }
      if (vurdu || m.y < 0.15 || m.t > 1.6 || Math.hypot(m.x, m.z) > ARENA + 4) {
        m.aktif = false; m.m.visible = false;
        FX.patla(m.x, Math.max(0.4, m.y), m.z, 1.25, [0x8a8f9a, 0xb59a6a, R.turuncu], true, true); O.cal("patlama", 0.85, 0.9 + Math.random() * 0.2); O.sarsinti(0.15);
        for (const e of dusmanlar) {      // patlama alanı: küçükleri uçurur, deve yalnız tam isabet sayar
          if (!e.aktif || e.durum !== "gel") continue;
          const d = Math.hypot(e.x - m.x, e.z - m.z);
          if (e.tur === "dev") { if (e === vurdu) { e.can--; e.bar.dolu.scale.x = Math.max(0.001, e.can / TUR.dev.can); e.bar.dolu.position.x = -0.44 * (1 - e.can / TUR.dev.can); if (e.can <= 0) oldu(e, true); else { O.cal("metalCarp", 0.75, 0.8); const [fx, fz] = ileri(); e.x += fx * 1.2; e.z += fz * 1.2; } } }
          else if (d < 3.2) oldu(e, false);
        }
      }
    }

    // ---------------- giriş (kamera) ----------------
    // Direksiyon: iki bileğin eğimi (araba oyunu gibi). Yürüme: diz ve ayak bileklerinin (kalçaya göre) hareket hızı.
    // Ateş: burnun omuzlara göre her yöne hızlı hareketi (kafa çevirme / eğme).
    function girdiOku(H, dt) {
      G.dir = O.direksiyon(H) ?? 0; G.ag = O.ayakGaz(G.agD || (G.agD = {}), H, dt);      // ortak araç girişi
      // yürüme enerjisi: diz / ayak noktalarının kalçaya göre hızı (gövde kayması çıkarılır)
      const w = Math.max(H.tgovde || 0.25, 0.05), nok = [H.dizSol, H.dizSag, H.ayakSol, H.ayakSag], v = nok.map(h => h.g > 0.4 ? (h.y - H.kalcaY) / w : null);
      if (G.onc && dt > 0) {
        let top = 0, say = 0;
        for (let i = 0; i < 4; i++) if (v[i] !== null && G.onc[i] !== null) { top += Math.abs(v[i] - G.onc[i]) / Math.max(dt, 0.02); say++; }
        const e = say ? top / say : 0; G.adim += (e - G.adim) * (e > G.adim ? 0.35 : 0.12);
      }
      G.onc = v;
      // Tekme: bir ayak bileği hızla yukarı kalkıp diğer ayaktan belirgin yükselince top atar (sağ ya da sol ayak)
      if (H.ayakSol.g > 0.4 && H.ayakSag.g > 0.4) {
        const yL = (H.kalcaY - H.ayakSol.y) / w, yR = (H.kalcaY - H.ayakSag.y) / w;      // + : ayak yukarıda (kalçaya yakın)
        if (G.tekOnc) {
          const d = Math.max(dt, 0.02), vL = (yL - G.tekOnc[0]) / d, vR = (yR - G.tekOnc[1]) / d, fark = Math.abs(yL - yR), v = Math.max(vL, vR);
          G.tekV += (v - G.tekV) * 0.6;
          if (G.tekHazir && G.tekV > 2.0 / O.has() && fark > 0.28 / O.has()) { G.tekHazir = false; ates(); }
          if (!G.tekHazir && fark < 0.15) G.tekHazir = true;      // ayak yere inince tekrar hazır
        }
        G.tekOnc = [yL, yR];
      }
    }

    // ---------------- sahne ----------------
    function sahne_(dt) {
      const k = O.karakter(), zm = O.zaman();
      tk.g.position.set(S.x, Math.abs(S.hiz) > 0.3 ? Math.sin(zm * 24) * 0.018 : 0, S.z);
      tk.g.rotation.y = S.yon;
      S.geri = Math.max(0, (S.geri || 0) - dt); tk.kule.position.z = -0.06 - S.geri * 0.32;
      tk.bayrak.rotation.y = Math.sin(zm * 5 + S.hiz) * 0.35;

      tk.paletler.forEach(pl => pl.children.forEach((m, j) => { m.position.z = -0.62 + (((j * 0.105 + S.iler) % 1.365) + 1.365) % 1.365; }));
      for (const tm of tk.tekerler) tm.rotation.x += S.hiz * dt * 1.65;
      // Giderken arka egzozlardan duman + paletlerden kum tozu
      if (Math.abs(S.hiz) > 1.2) {
        egzozT -= dt;
        if (egzozT <= 0) {
          egzozT = 0.2;
          const [fx, fz] = ileri(), rx = -fz, rz = fx;
          izDumanAt(S.x - fx * 1.87, 0.98, S.z - fz * 1.87, .54, 0x635a53, .85, true);
          izDumanAt(S.x - fx * 1.7 + rx * 1.02, .26, S.z - fz * 1.7 + rz * 1.02, .58 + Math.abs(S.hiz)*.037, 0x9a8370, .82);
          izDumanAt(S.x - fx * 1.7 - rx * 1.02, .26, S.z - fz * 1.7 - rz * 1.02, .58 + Math.abs(S.hiz)*.037, 0x9a8370, .82);
        }
      }
      // Yerel, yumuşak palet izi/egzoz: ortak efekt havuzu ve oyun davranışları değişmez.
      for (const d of izDumanlari) {
        if (!d.ag.visible) continue;
        d.t += dt;
        const f = d.t / d.omur;
        if (f >= 1) { d.ag.visible = false; continue; }
        const b = d.boy * (.6 + f * 1.6);
        d.ag.scale.set(b * (d.koyu ? 1.3 : 2.1), b * (d.koyu ? .91 : .69), 1);
        d.ag.position.x += (.74 + f * .51) * dt;
        d.ag.position.y += (d.koyu ? .57 : .28) * dt;
        d.ag.material.opacity = (d.koyu ? .51 : .42) * Math.min(1, f * 6.1) * (1 - f) ** .92;
      }
      const kalite = O.grafikDuzeyi?.value ?? 1;
      for (const h of havaParcalari) {
        h.ag.visible = kalite < 2 || h.temel;
        if (!h.ag.visible) continue;
        const t = (zm * h.hiz + h.faz) % 1;
        const genis = h.boy * (0.72 + t * 0.62);
        h.ag.position.set(h.x + t * h.suruk, h.y + t * h.yuksel, h.z + Math.sin(t * PI) * h.yan);
        h.ag.scale.set(genis * h.en, genis, 1);
        h.ag.material.opacity = h.opak * Math.sin(t * PI) ** 1.7;
      }
      // oyuncak kapaktan çıkmış: kollar direksiyonu tutar gibi dönüşe göre, baş ileri bakar
      const Dd = O.D; O.durusSifir(Dd);
      Dd.lKolX = 1.1 - G.dir * 0.5; Dd.rKolX = 1.1 + G.dir * 0.5; Dd.lDirX = Dd.rDirX = 0.6; Dd.lKolZ = -0.15; Dd.rKolZ = 0.15; Dd.basY = -G.dir * 0.3; Dd.govdeY = -G.dir * 0.15;
      if (hasarT > 0) Dd.basX = Math.sin(zm * 30) * 0.2;
      O.durusUygula(k, Dd);
      FX.guncelle(dt);
      // kamera tankın arkasından, tank döndükçe birlikte döner (FPS gibi)
      const [fx, fz] = ileri();
      O.hPoz.set(S.x - fx * 7.5, 5.2, S.z - fz * 7.5); O.hBak.set(S.x + fx * 9, 1.6, S.z + fz * 9);
    }

    // Aynı rastgelelik yalnız dekora ait; bölüm sırası ve oynanış RNG'sine dokunmaz.
    function tohumlu(seed) {
      return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    }

    function gurultuKur(seed) {
      const r = tohumlu(seed), alan = Float32Array.from({ length: 128 * 128 }, r);
      return (u, v, n) => {
        const x = u * n, y = v * n;
        const ix = Math.floor(x), iy = Math.floor(y), ux = x - ix, uy = y - iy;
        const tx = ux * ux * (3 - 2 * ux), ty = uy * uy * (3 - 2 * uy);
        const deger = (i, j) => alan[((j % n + n) % n) * 128 + (i % n + n) % n];
        const a = deger(ix, iy) * (1 - tx) + deger(ix + 1, iy) * tx;
        const b = deger(ix, iy + 1) * (1 - tx) + deger(ix + 1, iy + 1) * tx;
        return a * (1 - ty) + b * ty;
      };
    }

    function araziKur() {
      const g = gurultuKur(60182);
      const doku = O.dokuYap(512, 512, (c, w, h) => {
        const im = c.createImageData(w, h), r = tohumlu(62249);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const u = x / w, v = y / h, i = (y * w + x) * 4;
          const bolge = g(u, v, 4), toprak = g(u, v, 11), catlak = g(u, v, 26), cakil = g(u, v, 63);
          const tortu = Math.max(0, (catlak * .42 + toprak * .58 - .52) * 1.32);
          const tane = (r() - .5) * 19;
          const deger = 53 + 27 * bolge + 19 * cakil - 22 * tortu + tane;
          im.data[i] = deger + 8 * toprak; im.data[i + 1] = deger - 6; im.data[i + 2] = deger - 12 - 4 * bolge; im.data[i + 3] = 255;
        }
        c.putImageData(im, 0, 0);
        for (let j = 0; j < 1280; j++) {
          const x = r() * w, y = r() * h, b = 1 + r() ** 3 * 6, a = r() * PI;
          const t = (100 + r() * 33) | 0;
          c.fillStyle = "rgba(23,20,18,.48)"; c.beginPath(); c.ellipse(x + 0.8, y + 1.6, b, b * .61, a, 0, PI * 2); c.fill();
          c.fillStyle = `rgba(${t},${t-9},${t-16},.79)`; c.beginPath(); c.ellipse(x, y, b, b * .56, a, 0, PI * 2); c.fill();
        }
      }, 20, 20);
      const zemin = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), new THREE.MeshStandardMaterial({
        map: doku, bumpMap: doku, bumpScale: 0.082, roughness: 0.99, envMapIntensity: 0.16
      }));
      zemin.rotation.x = -PI / 2;
      zemin.receiveShadow = true;
      grup.add(zemin);

      // Zemin yüksekliği ve çarpışmalar aynı. Bu izler yalnız renk ve pürüz verir.
      const iz = O.dokuYap(512, 512, (c, w, h) => {
        const r = tohumlu(90541);
        c.clearRect(0, 0, w, h);
        for (let i = 0; i < 178; i++) {
          const x = r() * w, y = r() * h, rad = (i < 35 ? 10 : 2) + r() * (i < 35 ? 38 : 9);
          const grd = c.createRadialGradient(x, y, 0, x, y, rad);
          grd.addColorStop(0, i % 4 === 0 ? "rgba(128,110,89,.53)" : "rgba(24,20,18,.50)");
          grd.addColorStop(1, "rgba(52,44,37,0)");
          c.fillStyle = grd; c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
        }
        c.save();
        c.translate(224, 285); c.rotate(-0.57);
        for (const yan of [-1, 1]) {
          for (let i = 0; i < 94; i++) {
            const y = i * 6.2 - 300, uc = 1 - Math.abs(y) / 310;
            c.fillStyle = `rgba(27,22,18,${Math.max(0, uc) * (.14 + r() * .16)})`;
            c.fillRect(yan * (39 + Math.sin(i / 19) * 9) - 5, y, 10 + r() * 7, 1 + r() * 5);
          }
        }
        c.restore();
      });
      const kirlilik = new THREE.Mesh(new THREE.PlaneGeometry(67, 67), new THREE.MeshStandardMaterial({
        map: iz, transparent: true, depthWrite: false, roughness: 1, envMapIntensity: .1, polygonOffset: true, polygonOffsetFactor: -1
      }));
      kirlilik.rotation.x = -PI / 2; kirlilik.position.y = 0.008; kirlilik.receiveShadow = true; grup.add(kirlilik);
    }

    function izDumanAt(x, y, z, boy, renk, omur, koyu = false) {
      const d = izDumanlari[izDumanSirasi++ % izDumanlari.length];
      d.ag.position.set(x, y, z);
      d.ag.material.color.setHex(renk); d.ag.material.opacity = 0;
      d.ag.material.rotation = ((izDumanSirasi % 7) - 3) * .28;
      Object.assign(d, { t: 0, boy, omur, koyu }); d.ag.visible = true;
    }

    function havaKur() {
      const g = gurultuKur(8829), r = tohumlu(728934);
      const doku = O.dokuYap(128, 128, (c, w, h) => {
        const im = c.createImageData(w, h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const u = x / w, v = y / h, ix = (y * w + x) * 4;
          const bulut = g(u, v, 4) * .58 + g(u + .17, v + .31, 9) * .3 + g(u, v, 24) * .12;
          const s = Math.max(0, 1 - Math.hypot((u - .5) * 2, (v - .5) * 2));
          const d = Math.max(0, bulut * 1.72 - .47) * s ** .78;
          const isik = 149 + 100 * bulut + 23 * (1 - v);
          im.data[ix] = im.data[ix + 1] = im.data[ix + 2] = isik;
          im.data[ix + 3] = Math.min(255, d * 490);
        }
        c.putImageData(im, 0, 0);
      });
      doku.wrapS = doku.wrapT = THREE.ClampToEdgeWrapping;
      for (let i = 0; i < 21; i++) {
        const ag = new THREE.Sprite(new THREE.SpriteMaterial({ map: doku, transparent: true, opacity: 0, depthWrite: false }));
        ag.visible = false; grup.add(ag); izDumanlari.push({ ag, t: 0, boy: 0, omur: 1, koyu: false });
      }
      const bulut = (x, y, z, boy, en, opak, seed, temel, yuksel, suruk, renk) => {
        const mat = new THREE.SpriteMaterial({ map: doku, color: renk, transparent: true, opacity: opak,
          depthWrite: false, fog: true, rotation: (r() - .5) * 1.6 });
        const ag = new THREE.Sprite(mat);
        ag.position.set(x, y, z); ag.scale.set(boy * en, boy, 1); grup.add(ag);
        havaParcalari.push({ ag, x, y, z, boy, en, opak, temel, hiz: .038 + r() * .031,
          faz: seed, yan: (r() - .5) * 5, yuksel, suruk });
      };
      // Duman sahnenin arkasına tutturulur; oyuncunun önünde ekran filtresi değildir.
      const kaynak = [[-25, 27], [-4, 42], [23, 39], [44, 16], [-45, -11], [5, -46], [35, -27]];
      kaynak.forEach(([x, z], j) => {
        for (let i = 0; i < 6; i++) {
          bulut(x + i * 1.28, 1.9 + i * 1.66, z + i * .35, 5.3 + i * 1.65,
            1.42 + i * .11, .82 - i * .058, (i / 6 + j * .19) % 1,
            i % 2 === 0, 3.85 + i * .65, 4.9 + i * .86, i < 3 ? 0x554941 : 0x4c4b49);
        }
      });
      // Kesintili, alçak ve rüzgârla yatay taşınan toz. Yakın şeritler düşük opaklıkta.
      for (let i = 0; i < 13; i++) {
        const a = i * 2.39996 + .37, rr = i < 6 ? 15 + r() * 10 : 28 + r() * 15;
        bulut(Math.sin(a) * rr, .55 + r() * .55, Math.cos(a) * rr, 3.2 + r() * 1.2, 3.05 + r() * 1.2,
          i < 6 ? .33 : .47, r(), i % 2 === 0, 0.34, 5.4, 0x998675);
      }
    }

    function yikintiKur() {
      const r = tohumlu(377025), taslar = [], duvarlar = [], ayrinti = [];
      const duvarMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97, metalness: 0.04, envMapIntensity: 0.15 });
      O.triplanarPbrUygula?.(duvarMat, { olcek: 0.4, ton: 0.18, puruz: 0.20, kabarti: 0.042, ao: 0.16, anahtar: "tankDuvar" });
      const kaya = O.N.kayaGeo;
      const duvar = (x, z, a, w, h, ton, tur) => {
        const y = new THREE.Shape();
        if (tur === 2) { y.moveTo(-w*.5,0); y.lineTo(w*.5,0); y.lineTo(w*.5,h*.26); y.lineTo(w*.19,h*.29); y.lineTo(w*.09,h*.43); y.lineTo(-w*.14,h*.43); y.lineTo(-w*.28,h); y.lineTo(-w*.5,h*.91); y.closePath(); }
        else { y.moveTo(-w*.5,0); y.lineTo(w*.5,0); y.lineTo(w*.5,h*.80); y.lineTo(w*.39,h*.86); y.lineTo(w*.24,h*.80); y.lineTo(w*.15,h*.96); y.lineTo(-w*.02,h*.90); y.lineTo(-w*.05,h*.67); y.lineTo(-w*.19,h*.73); y.lineTo(-w*.28,h); y.lineTo(-w*.5,h*.97); y.closePath(); }
        const bosluk = (cx, al, gen, boy) => {
          const p = new THREE.Path(); p.moveTo(cx-gen/2,al); p.lineTo(cx-gen/2,al+boy); p.lineTo(cx+gen/2,al+boy); p.lineTo(cx+gen/2,al); p.closePath(); y.holes.push(p);
        };
        if (tur !== 2) {
          bosluk(-w*.34, h*.14, w*.14, h*.31);
          bosluk(w*.09, h*.17, w*.20, h*.35);
          if (tur === 1) bosluk(w*.36, h*.49, w*.12, h*.23);
        }
        const geo = new THREE.ExtrudeGeometry(y, { depth:.38 + r() * .27, bevelEnabled:false, curveSegments:1 });
        duvarlar.push(p(geo, ton, x, 0, z, 0, a, 0));
        const nokta = (u, v, yn) => [x + u * Math.cos(a) + yn * Math.sin(a), v, z - u * Math.sin(a) + yn * Math.cos(a)];
        // Paslı çatı izi ve kopmuş taş sırası: ince detaylar aynı geometriye birleştirilir.
        for (let i = 0; i < 16; i++) {
          const u = (r() - .5) * w * .88, v = i < 9 ? .07 + r() * .33 * h : .10 + r() * h * (tur === 2 ? .16 : .67);
          const [sx, sy, sz] = nokta(u, v, -.031);
          const g = new THREE.BoxGeometry(.16+r()*.69,.09+r()*.11,.064);
          ayrinti.push(p(g, [0x74695d, 0x5e5350, 0x82766b, 0x433d38, 0x61564e][i%5], sx, sy, sz, 0, a, 0));
        }
        return nokta;
      };
      // Kopuk eski duvar, yıkılan depo ve fabrika silüeti. Arena halkası yalnız kırık yer parçalarıyla okunur.
      const kume = [[-.81, 36], [-.25, 39], [.53, 39], [1.19, 40], [1.86, 37], [2.44, 42], [3.09, 39], [3.74, 44], [4.26, 38], [4.94, 38]];
      for (let j = 0; j < kume.length; j++) {
        const [a, rr] = kume[j], x = Math.sin(a) * rr, z = Math.cos(a) * rr, w = 4.4 + r() * 6.6, h = 3.3 + r() * 6.4, ay = a + (r() - .5) * 0.69;
        const k = duvar(x, z, ay, w, h, [0x81766a, 0x746961, 0x847a73, 0x786b61][j%4], j % 4 === 2 ? 2 : j % 3 ? 0 : 1);
        if (j % 3 !== 2) {
          const [xx, , zz] = k(w*.48, 0, 1.65);
          duvar(xx, zz, ay + PI / 2, 2.4 + r() * 3.3, h * (.49 + r()*.44), [0x625952, 0x776d62][j%2], 2);
        }
        if (j % 3 === 0) {
          const [xx,,zz] = k(w*.22,0,2.4), y = h * 1.54;
          ayrinti.push(p(sil(10), 0x62564d, xx, y*.5, zz, 0, 0, 0, .47, y, .47));
          ayrinti.push(p(sil(10), 0x443f3b, xx, y-.04, zz, 0, 0, 0, .51, .12, .51));
        }
        for (let i = 0; i < 12; i++) {
          const [xx,,zz] = k((r()-.5)*w*1.24,0, -1.25+r()*4.3), f = .19+r()*.55;
          taslar.push(p(kaya, [0x6d645c,0x514e49,0x7e7365,0x6e6257][i%4], xx, f*.21, zz, r()*.38, r()*PI, r()*.5, f, f*.54, f*.82));
        }
      }
      // Kapaktaki yıkık taş caddesi: kemerli alt kat, kırık üst kat ve yıkılmış döşeme.
      // Tamamı arena çizgisinin arkasında. Hareket, temas ve araç sistemlerine bağlı değil.
      function cepheGeo(tur) {
        const cephe=new THREE.Shape();
        cephe.moveTo(-4.35,0);cephe.lineTo(4.35,0);cephe.lineTo(4.35,5.1);
        cephe.lineTo(3.82,5.04);cephe.lineTo(3.77,5.63);cephe.lineTo(2.68,5.90);
        cephe.lineTo(2.23,6.85+tur*.26);cephe.lineTo(.42,6.81+tur*.26);
        cephe.lineTo(.39,7.28+tur*.15);cephe.lineTo(-1.16,7.46+tur*.14);
        cephe.lineTo(-1.43,6.94);cephe.lineTo(-2.72,7.09);cephe.lineTo(-3.10,7.82);
        cephe.lineTo(-4.35,8.06);cephe.closePath();
        for(const x of [-2.83,0,2.83]){
          const bow=new THREE.Path();
          bow.moveTo(x-.78,.24);bow.lineTo(x-.78,2.21);
          bow.quadraticCurveTo(x-.77,3.08,x,3.10);
          bow.quadraticCurveTo(x+.77,3.08,x+.78,2.21);
          bow.lineTo(x+.78,.24);bow.closePath();cephe.holes.push(bow);
        }
        for(const x of [-2.73,-.27,2.28]){
          const t= x>1?.89:1.42, w=x>1?.48:.56, win=new THREE.Path();
          win.moveTo(x-w,4.06);win.lineTo(x-w,4.06+t);
          win.lineTo(x+w,4.06+t);win.lineTo(x+w,4.06);win.closePath();
          cephe.holes.push(win);
        }
        return new THREE.ExtrudeGeometry(cephe,{depth:.42,bevelEnabled:false,curveSegments:5});
      }
      const cepheler=[cepheGeo(0),cepheGeo(1)];
      // Both sides of the player's opening view, staggered to leave readable gaps.
      for(const [x,z,a,t] of [[-22,29,.55,0],[22,29,-.57,1],[-27,24,.89,1],[28,24,-.89,0],
                                [-25,-26,-.64,1],[24,-28,.64,0],[-35,-11,-1.32,1],[35,-13,1.21,0]]) {
        duvarlar.push(p(cepheler[t],t?0x81736a:0x8d8271,x,0,z,0,a,0));
        const xy=(u,v,w)=>[x+u*Math.cos(a)+w*Math.sin(a),v,z-u*Math.sin(a)+w*Math.cos(a)];
        const tasKutu=(u,v,w,gen,h,der,c,ry=0,rz=0)=>ayrinti.push(p(yKutu(gen,h,der,.022),c,...xy(u,v,w),0,a+ry,rz));
        for(const u of [-4.13,-1.43,1.43,4.13]){
          tasKutu(u,1.57,-.075,.28,2.94,.20,0x796b5d);
          tasKutu(u,.27,-.10,.44,.35,.30,0x817467);
        }
        for(const u of [-2.83,0,2.83]){
          for(let j=0;j<9;j++){
            const v0=j/8*PI;
            tasKutu(u+.89*Math.cos(v0),2.22+.94*Math.sin(v0),-.078,.34,.27,.21,
              [0x8f7f6e,0x998b77,0x776b5e][j%3],0,v0-PI/2);
          }
          tasKutu(u,3.61,-.072,1.65,.16,.24,0x8f8172);
        }
        for(const u of [-2.73,-.27,2.28]){
          tasKutu(u,3.99,-.092,1.44,.13,.26,0x827465);
          tasKutu(u-.60,4.62,-.068,.132,1.19,.20,0x887d6f);
        }
        for(let j=0;j<7;j++){
          const u=(j-3)*1.13,b=(r()-.5)*.7;
          tasKutu(u,3.37,1.39+(j%3)*.35,.16,.21,1.8+(j%3)*.42,0x4c4136,.09+b*.1,b);
        }
        for(let j=0;j<28;j++){
          const u=(r()-.5)*8.6,v=-.45-r()*3,f=.11+r()**1.55*.66;
          taslar.push(p(kaya,[0x867867,0x6d6257,0x9a8c79][j%3],...xy(u,f*.16,v),
            (r()-.5)*.7,r()*PI,(r()-.5)*.8,f,f*.46,f*.81));
        }
      }
      const beton = [0x7c7469, 0x6f675e, 0x8a8073, 0x665e54];
      for (let i = 0; i < 75; i++) {
        // Aralıklar, yükseklikler ve bloğun eğimi değişir; cephe her açıda tekdüze bir halka olmaz.
        if (i % 11 > 6 || i % 7 === 4) continue;
        const a = i / 75 * 2 * PI + .035 * r(), rr = ARENA + 1.4 + r() * 1.6;
        const x = Math.sin(a) * rr, z = Math.cos(a) * rr, h = .14 + r() ** 1.3 * 1.12;
        duvarlar.push(p(yKutu(1.72 + r() * .64, h, .46 + r() * .26, .037), beton[i%4], x,h*.47,z, (r()-.5)*.32,a+(r()-.5)*.31,(r()-.5)*.18));
        if (i % 4 === 0) O.N.siperL(ayrinti, x, z, a + .24, 2, 1);
      }
      // İç kısımda küçük moloz yere gömülür; sürüş yolu çarpışmasız ve açık kalır.
      for (let i=0; i<114; i++) {
        const a=i*2.39996, rr = 4 + Math.sqrt(r()) * 28, x=Math.sin(a)*rr, z=Math.cos(a)*rr, f=.055+r()**2*.25;
        taslar.push(p(kaya, [0x776e64,0x5e554c,0x8a7b6a][i%3], x, f*.14,z,r()*.28,r()*PI,r()*.5,f,f*.43,f*.76));
      }
      for (let j = 0; j < 19; j++) {
        const a = j * 2.39996, rr = 53 + r() * 20, x = Math.sin(a) * rr, z = Math.cos(a) * rr;
        const f = 4.7 + r() * 7.3;
        taslar.push(p(kaya, [0x756b60, 0x675f55, 0x82796f][j%3], x, -.4, z, 0, r() * PI, 0, f, 1.2 + r() * 2.2, f * .74));
        if (j % 3 === 0) duvar(x, z - 1.9, a + .12, 6.8 + r() * 4.6, 4.4 + r() * 6, 0x776e65, j % 2 ? 2 : 0);
      }
      // Çökmüş duvar parçaları ve kararmış ağaç silüetleri yalnız açık sahanın kenarında.
      for (let j = 0; j < 18; j++) {
        const a = j * 2.39996 + .19, rr = ARENA + 8 + r() * 9, x = Math.sin(a) * rr, z = Math.cos(a) * rr;
        const h = 1.8 + r() * 3.6, tip = (r() - .5) * .36;
        ayrinti.push(p(sil(5), 0x423a34, x, h * .44, z, tip * .4, a, tip, .091, h, .077));
        for (const y of [.59,.74]) {
          const s = r() > .5 ? 1 : -1, uz = .49 + r() * .74;
          ayrinti.push(p(sil(5), 0x4a4139, x + s * uz * .26, h * y, z + s * .16, tip * .4, a, -.65 * s, .041, uz, .04));
        }
      }
      // Siluette çok katlı yıkık şehir. Yalnız ufuk dekoru; mevcut sınır ve fizik aynı.
      for(const s of [-1,1])for(let j=0;j<6;j++){
        const x=s*(31.5+j*3.7),z=-32+j*14.5,h=7.4+(j*7)%8, w=7.5+(j*5)%5;
        const a=s*(-.98+j*.079);
        duvar(x,z,a,w,h,[0x82776a,0x7d7267,0x958d7e][j%3],j%4===2?2:1);
        const ca=Math.cos(a),sa=Math.sin(a);
        for(let i=0;i<5;i++){
          const u=(i-2)*w*.18,px=x+u*ca+.46*sa,pz=z-u*sa+.46*ca;
          if((i+j)%5===0)continue;
          duvarlar.push(p(yKutu(.32,h*.78,.38,.022),0x8a8072,px,h*.39,pz,0,a,0));
          for(const y of [h*.27,h*.51,h*.67]){
            ayrinti.push(p(yKutu(w*.13,.11,.22,.018),0x615a50,px,y,pz,0,a,0));
          }
        }
      }
      const kaplama = new THREE.MeshStandardMaterial({
        ...yuzeyDokulari(THREE, "tankTas", .075), vertexColors: true,
        roughness: .99, envMapIntensity: .12, bumpScale: .066
      });
      const kabuk = new THREE.Mesh(O.birlestir(duvarlar, true), kaplama);
      kabuk.castShadow = kabuk.receiveShadow = true;
      grup.add(kabuk, ag(ayrinti, false, duvarMat), ag(taslar, false, duvarMat));
    }

    function sahneKur() {
      grup = grupYap(); araziKur(); izKur(); FX.kur(grup, { duman: 85, parca: 130, ates: 20 });
      tk = tankYap(gurultuKur(410812)); tk.g.traverse(m => { if (m.isMesh) m.castShadow = true; }); grup.add(tk.g);
      const mg = mermiGeo();
      for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(mg, mBoya); m.visible = false; grup.add(m); mermiler.push({ m, aktif: false }); }
      yikintiKur(); havaKur();
    }

    return {
      id: "tank", ad: "Tank Savaşı", elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: "Tank kendi gider, direksiyonu çevirerek yön ver. Tekme at: top atar! Robotları ez, ağır robota ateş et",
      ogretici: [
        { tr: "Yumruklarını direksiyon gibi tut ve çevir", a: Pz("direL"), b: Pz("direR"), efekt: "🎡↪️", sonuc: "Tank sağa sola döner" },
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: Pz("onde", { al: -0.08, ar: -0.08 }), b: Pz("onde", { al: -0.08, ar: 0.42 }), efekt: "🚜➡️", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Sol ayağını sola aç: araç geri gider", a: Pz("onde", { al: -0.08, ar: -0.08 }), b: Pz("onde", { al: 0.42, ar: -0.08 }), efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
        { tr: "Tekme at", a: { yan: true, kol: 0.3 }, b: { yan: true, kol: -0.4, bacak: 1.4, egim: -0.15 }, efekt: "🦵💥", sonuc: "Tank topu atar" },
        { tr: "Robotları ez, ağır robota top at", a: Pz("onde"), b: Pz("onde"), efekt: "🪖🤖🚜💣", sonuc: "Tanka yapışan düşman can götürür" }
      ],
      kur() { sahneKur(); },
      ac() {
        grup.visible = true; FX.sifirla();
        izSira = 0; izler.count = 0; izKalan.fill(0);
        izDumanSirasi = 0; for (const d of izDumanlari) d.ag.visible = false;
        O.zeminGoster(false);
        const k = O.karakter(); O.karakterTak(k, tk.kule, 0, -0.22, -0.04, 0.42, PI);      // kapaktan belinden yukarısı çıkar
        dusmanlar.forEach(kapatD); mermiler.forEach(m => { m.aktif = false; m.m.visible = false; });
        Object.assign(S, { x: 0, z: -6, yon: 0, hiz: 0, donus: 0, iler: 0, geri: 0 }); Object.assign(G, { dir: 0, adim: 0, onc: null, tekOnc: null, tekV: 0, tekHazir: true });
        can = Z().kolay ? 8 : 6; skor = 0; ezilen = 0; sure = 0; sayac = 2; ilk = 0; bitti = false; yukleT = 0; hasarT = 0; egzozT = 0;
        skorYaz(); O.fov(62); sahne_(0.001);
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); O.sesDongu("tankPalet", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        sure += dt; yukleT -= dt; hasarT -= dt;
        let dir = G.dir, gaz = 0.55 * (G.ag ?? 0);      // bacak açma: sağ ayak sağa = ileri, sol ayak sola = geri, bitişik = durur
        if (O.kameraKontrol() && !bitti) O.ayakUyari(!!(G.agD && G.agD.yok));
        if (!O.kameraKontrol()) { dir = (O.tus.ArrowRight ? 1 : 0) - (O.tus.ArrowLeft ? 1 : 0); gaz = O.tus.ArrowDown ? 0.2 : 0.55; if (O.isaretci.basili) dir = sinirla((O.isaretci.x - 0.5) * 3, -1, 1); }
        if (bitti) { dir = 0; gaz = 0; }
        const x0 = S.x, z0 = S.z, yon0 = S.yon;
        S.donus += (dir * 1.5 - S.donus) * us(dt, 6); S.yon -= S.donus * dt;      // direksiyon sağa → tank sağa döner
        S.hiz += (gaz * 7.5 - S.hiz) * us(dt, 3);
        const [fx, fz] = ileri(); S.x += fx * S.hiz * dt; S.z += fz * S.hiz * dt; S.iler += S.hiz * dt / OL;
        const r = Math.hypot(S.x, S.z), sinir = ARENA - TANK_BOY - 1.5; if (r > sinir) { S.x *= sinir / r; S.z *= sinir / r; S.hiz *= 0.5; }
        izBirak(x0, z0, yon0);
        O.sesDongu("arabaMotor", 0.2, 0.55 + Math.abs(S.hiz) * 0.06);
        O.sesDongu("tankPalet", Math.abs(S.hiz) > 0.35 ? 0.22 : 0, 0.8 + Math.abs(S.hiz) * 0.05);
        if (!bitti) { sayac -= dt; if (sayac <= 0) { dusmanGonder(); const zor = Math.min(1, sure * Z().rampa / 300); sayac = (2.6 - 1.5 * zor) / Z().yogun; } }
        for (const e of dusmanlar) if (e.aktif) dusmanGuncelle(e, dt);
        for (const m of mermiler) if (m.aktif) mermiGuncelle(m, dt);
        sahne_(dt);
        return 0;
      },
      tus(k) { if (k === " ") ates(); },
      dokun() { if (!O.kameraKontrol()) ates(); },
      poz(P, dt) { girdiOku(P, dt || 0.033); },
      onizle() {
        this.ac(); S.yon = 0.3; G.dir = 0.4;
        for (const [tur, x, z] of [["asker", -4, 4], ["robot", 5, 6], ["dev", 1, 12], ["asker", -7, 9], ["asker", 7, 1], ["robot", -2, 8]]) {
          const e = dusmanAl(tur); Object.assign(e, { aktif: true, durum: "gel", can: TUR[tur].can, x, z: z - 6, t: Math.random() * 3, faz: 0, vurT: 1, hiz: 0 }); e.g.visible = true; e.g.scale.setScalar(TUR[tur].ol);
          dusmanGuncelle(e, 0.016);
        }
        yukleT = 0; ates(); for (const m of mermiler) if (m.aktif) { m.x += m.vx * 0.15; m.z += m.vz * 0.15; m.m.position.set(m.x, m.y, m.z); }
        for (let i = 0; i < 20; i++) sahne_(0.05);
      }
    };
  }
  return [tank()];
}
