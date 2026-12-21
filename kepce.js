// Interactive Game — KEPÇE YÜKLEYİCİ (1 kişi) ve KEPÇE & KAMYON (2 kişi)
// Şantiyede sarı kepçe: ayaklarla gider (bacak açma gazı), yumruklar direksiyondur, BAŞIN kepçedir (v5.151):
// v5.154: baş hareketi yok. Kepçe kum tepesine değince kendiliğinden iner, kum alır; dolu kepçe kamyonun yanına (2 kişide kendi köşesine) gelince
// kum parçalı akışla kendiliğinden dökülür. 3 kepçe dolunca kamyon gider.
// Boş kepçenin ağzı kollarına bakar (eller yukarı: ağız yukarı); doluyken ağız kapalı tutulur.
// v5.153 1 kişi: bölümler — 1. bölümde 1 kamyon, 2. bölümde 2 kamyon... doldur. Dolan kamyon döküm alanına gidip kasasını yatırır, sonra geri gelir.
// v5.153 2 kişi: iki kepçe. Kum tepesi karşı duvarın ortasında; herkes kumu kendi köşesine (arkada sol / sağ) taşır. Ok gideceği yeri gösterir.
// 2 dakikada çok kum taşıyan kazanır. Araçlar diğer oyunlardan %25 yavaş.
import ortakKur from "./yeniOrtak.js";
export default function kepceKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, agacL, caliL, konL, citYap, ufukDekor, zeminYap, oyuncuYeni, girdiOku, surus, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const YARI = 32, KUM = 0xe4c27c, KAPASITE = 3, AD = O.oyuncuAdlari;
  const YIGIN = [[-20, -14], [18, -16], [4, 22]];

  // ---------------- modeller ----------------
  function kepceYap(tavan = R.beyaz) {
    const g = new THREE.Group(), b = [], cam = [], par = [], SARI = 0xc39221, CELIK = 0x55585a;      // gerçek iş makinesi sarısı, aşınmış çelik
    kutu(b, SARI, 0, 0.85, 0.1, 1.75, 0.7, 2.7); b.push(p(O.govde([{ z: -1.78, w: 0.7, h: 0.32, y: 1.3 }, { z: -1.4, w: 0.74, h: 0.42, y: 1.38 }, { z: -0.7, w: 0.74, h: 0.44, y: 1.4 }, { z: -0.45, w: 0.7, h: 0.4, y: 1.38 }], { n: 4.5, adim: 14, seg: 28 }), SARI, 0, 0, 0));      // yuvarlatılmış motor kaputu
    for (let i = 0; i < 4; i++) kutu(b, i % 2 ? R.siyah : SARI, -0.65 + i * 0.43, 0.85, -1.79, 0.22, 0.5, 0.04);      // arka karşı ağırlık şeritleri
    for (const sx of [-1, 1]) { kutu(b, R.siyah, sx * 0.97, 1.0, 0.1, 0.06, 0.12, 2.0); silL(b, R.gri, sx * 0.55, 1.78, -1.0, 0.1, 0.5, 0, 0, 8); }      // yan şerit, egzoz
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { K.cevre.tekerTak(g, sx * 1.0, 0.58, sz * 0.95, 0.58, 0.42, 0x866420, "arazi"); kutu(b, SARI, sx * 0.95, 1.18, sz * 0.95, 0.5, 0.1, 1.15); }
    kutu(b, 0x2a2b2d, 0, 1.12, 1.34, 1.2, 0.3, 0.08);      // ön ızgara
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kutu(b, R.siyah, sx * 0.62, 1.7 + 0.5, -0.1 + sz * 0.62, 0.07, 1.0, 0.07);      // kabin direkleri
    kutu(b, tavan, 0, 2.7, -0.1, 1.5, 0.09, 1.45); kutu(b, R.siyah, 0, 1.45, -0.25, 0.6, 0.28, 0.5); kutu(b, 0x1d1e20, 0, 1.62, -0.45, 0.6, 0.3, 0.1);      // tavan, koltuk
    silL(par, R.turuncu, 0.4, 2.85, -0.5, 0.11, 0.2, 0, 0, 10); for (const sx of [-1, 1]) kureL(par, 0xfff6c0, sx * 0.55, 1.15, 1.37, 0.14, 0.14, 0.06, 8);
    kutu(cam, 0x557380, 0, 2.05, 0.52, 1.2, 1.15, 0.04); for (const sx of [-1, 1]) kutu(cam, 0x557380, sx * 0.62, 2.1, -0.1, 0.04, 1.05, 1.18); kutu(cam, 0x557380, 0, 2.15, -0.72, 1.18, 0.95, 0.04);      // kapalı kabin camları
    for (const yan of [-1, 1]) {
      b.push(p(O.yKutu(0.18, 0.36, 1.52, 0.07), SARI, yan * 0.85, 1.33, -0.34));
      kutu(b, 0x243449, yan * 0.95, 1.36, -0.74, 0.051, 0.25, 0.53);
      for (let j = 0; j < 5; j++) kutu(b, 0x2a2b2d, yan * 0.98, 1.27 + j * 0.043, -0.74, 0.044, 0.016, 0.48);
      kutu(b, 0x344966, yan * 0.88, 0.91, 0.1, 0.25, 0.1, 0.71);
      kutu(par, 0xb32a1c, yan * 0.59, 1.01, -1.8, 0.23, 0.15, 0.06);
    }
    // Cab-top insert retains the player color without repainting the whole vehicle.
    kutu(b, 0x454746, 0, 2.72, -0.08, 1.52, 0.12, 1.51);
    kutu(b, tavan === R.beyaz ? SARI : tavan, 0, 2.789, -0.08, 1.25, 0.03, 1.23);
    for (const yan of [-1, 1]) kutu(b, 0x727477, yan * 0.646, 2.32, 0.35, 0.03, 0.055, 0.19);
    for (let i = 0; i < 7; i++) kutu(b, 0x474949, (i - 3) * 0.177, 1.46, -1.76, 0.102, 0.13, 0.035);
    K.cevre.arkaDonanim(b, 0, 0.91, -1.79, 1.64, 0xb0751c);
    g.add(K.cevre.kaportaAg(b), ag(cam, false, O.mCam), ag(par, false, O.mParlak));
    const kol = new THREE.Group(); kol.position.set(0, 1.05, 0.55); g.add(kol);
    const ka = []; for (const sx of [-1, 1]) { kutu(ka, SARI, sx * 0.78, 0, 1.15, 0.2, 0.28, 2.4); silL(ka, R.gri, sx * 0.5, 0.2, 0.7, 0.07, 1.4, PI / 2, 0, 8); }
    silL(ka, R.siyah, 0, 0, 2.3, 0.09, 1.8, 0, PI / 2, 8);
    for (const yan of [-1, 1]) {
      K.cevre.boruL(ka, 0x273347, yan * 0.61, 0.083, 0.19, yan * 0.61, 0.075, 1.28, 0.104);
      K.cevre.boruL(ka, 0xa7b3bd, yan * 0.61, 0.075, 1.19, yan * 0.71, -0.017, 2.07, 0.049);
      K.cevre.boruL(ka, 0x3e433d, yan * 0.71, 0.143, 0.22, yan * 0.71, 0.151, 1.89, 0.026);
      for (const z of [0.31, 2.17]) kureL(ka, 0xc48d2b, yan * 0.897, 0.015, z, 0.047, 0.081, 0.081, 12);
    }
    kol.add(ag(ka));
    const kova = new THREE.Group(); kova.position.set(0, 0, 2.3); kol.add(kova);
    const kv = []; kutu(kv, CELIK, 0, -0.45, 0.4, 2.0, 0.12, 1.2); kutu(kv, CELIK, 0, -0.08, -0.2, 2.0, 0.85, 0.1); for (const sx of [-1, 1]) kutu(kv, CELIK, sx * 0.95, -0.12, 0.4, 0.1, 0.7, 1.2);
    for (let i = 0; i < 5; i++) kutu(kv, R.gri, -0.8 + i * 0.4, -0.5, 1.03, 0.14, 0.1, 0.22); kutu(kv, R.siyah, 0, 0.3, -0.2, 2.0, 0.1, 0.14);
    for (const yan of [-1, 1]) {
      kutu(kv, SARI, yan * 0.98, 0.13, 0.42, 0.16, 0.15, 1.32);
      kutu(kv, 0x46494b, yan * 1.005, -0.16, 0.46, 0.07, 0.36, 0.91);
      silL(kv, 0x6d7072, yan * 1.055, -0.1, 0.14, 0.10, 0.055, 0, PI / 2, 16);
    }
    for(let j=0;j<6;j++){const x=-.85+j*.34;
      kutu(kv,0x8d8980,x,-.389,.33,.053,.025,.94,0,0,.015);
      kutu(kv,0x74716a,x,-.48,1.048,.105,.06,.28,-.14);
    }
    const kovaMat=K.cevre.dogal.clone();kovaMat.roughness=.74;kovaMat.metalness=.33;
    kova.add(ag(kv,false,kovaMat));
    const kum = kumYap(0.85, 0.50, 0.50); kum.position.set(0, -0.28, 0.4); kum.castShadow = true; kova.add(kum);
    return { g, kol, kova, kum };
  }
  function kamyonYap(renk) {
    const g = new THREE.Group(), b = [], cam = [];
    kutu(b, R.gri, 0, 0.78, 0, 1.9, 0.26, 5.6); kutu(b, R.siyah, 0, 0.55, -0.6, 1.5, 0.2, 3.6);
    kutu(b, renk, 0, 1.0, 2.15, 1.95, 0.6, 1.5); b.push(p(O.govde([{ z: 1.62, w: 0.97, h: 0.52, y: 1.75 }, { z: 2.0, w: 0.98, h: 0.55, y: 1.78 }, { z: 2.75, w: 0.97, h: 0.53, y: 1.76 }, { z: 2.98, w: 0.93, h: 0.45, y: 1.68 }], { n: 5, adim: 12, seg: 28 }), renk, 0, 0, 0));      // yuvarlatılmış kamyon kabini
    kutu(b, 0x27282a, 0, 1.12, 2.955, 1.44, 0.30, 0.08);
    for (let i = 0; i < 6; i++) kutu(b, 0x858682, 0, 1.015 + i * .041, 3.0, 1.35, .012, .018);
    for (const sx of [-1, 1]) { kutu(b, renk, sx * 0.93, 1.55, 1.95, 0.1, 0.55, 1.15); kutu(b, R.siyah, sx * 1.0, 1.0, 2.5, 0.05, 0.2, 0.7); kureL(b, 0xfff6c0, sx * 0.7, 1.0, 2.96, 0.16, 0.16, 0.06, 8); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kutu(b, R.siyah, sx * 0.8, 2.1, 1.75 + sz * 0.52, 0.07, 0.8, 0.07);
    kutu(b, renk, 0, 2.52, 2.05, 1.9, 0.09, 1.3); kutu(b, 0xb0751c, 0, 2.62, 2.0, 1.2, 0.1, 0.25);
    for (const z of [2.2, -1.05, -2.05]) for (const sx of [-1, 1]) { K.cevre.tekerTak(g, sx * 1.0, 0.65, z, 0.65, 0.45, 0x7c7a70, "arazi"); kutu(b, renk, sx * 0.95, 1.4, z, 0.5, 0.08, 1.2); }
    kutu(cam, 0x6e8590, 0, 1.95, 2.985, 1.6, 0.5, 0.04); for (const sx of [-1, 1]) kutu(cam, 0x6e8590, sx * 0.985, 1.98, 2.35, 0.03, 0.42, 0.7);
    K.cevre.arkaDonanim(b, 0, 0.61, -2.83, 1.83, 0xb0751c);
    g.add(K.cevre.kaportaAg(b), ag(cam, false, O.mCam));
    const kasa = new THREE.Group(); kasa.position.set(0, 0.95, -2.7); g.add(kasa);
    const k = []; kutu(k, 0x8a8f98, 0, 0.05, 1.7, 2.1, 0.16, 3.5); for (const sx of [-1, 1]) { kutu(k, renk, sx * 1.0, 0.55, 1.7, 0.14, 1.0, 3.5); kutu(k, 0x5d6062, sx * 1.0, 0.95, 1.7, 0.16, 0.12, 3.5); }
    kutu(k, renk, 0, 0.55, 3.4, 2.1, 1.0, 0.14); kutu(k, R.gri, 0, 0.5, -0.05, 2.1, 0.9, 0.12);
    for (let i = 0; i < 4; i++) kutu(k, 0x5d6062, -0.75 + i * 0.5, 0.5, -0.12, 0.2, 0.7, 0.04);
    for (const yan of [-1, 1]) {
      for (let i = 0; i < 5; i++) kutu(k, 0x55585a, yan * 1.085, 0.56, 0.31 + i * 0.69, 0.11, 0.79, 0.12, 0, -0.18);
      kutu(k, 0x9b9e9f, yan * 1.09, 0.2, 1.7, 0.055, 0.11, 3.41);
    }
    kutu(k, 0x46494b, 0, 0.46, -0.137, 1.86, 0.57, 0.051);
    for (let j = 0; j < 9; j++) kutu(k, j % 2 ? 0xc9c9c4 : 0xa8261e, (j - 4) * 0.195, 0.46, -0.18, 0.118, 0.48, 0.033, 0, 0, -0.42);
    kasa.add(ag(k));
    const yuk = kumYap(0.95, 0.7, 1.6); yuk.position.set(0, 0.1, 1.7); yuk.castShadow = true; kasa.add(yuk);
    return { g, kasa, yukM: yuk };
  }

  // Baş eğme: burnun omuz hizasına göre yüksekliği, dik duruştaki değerine göre (yavaşça öğrenilir). 0: dik, 1: iyice eğik.
  function basOku(s, H) {
    const g = Math.max(H.gen || 0.2, 0.03), hb = (H.oy - H.by) / g;
    if (s.basTab === undefined || s.basTab === null) s.basTab = hb;
    if (hb > s.basTab) s.basTab += (hb - s.basTab) * 0.25; else if (hb > s.basTab * 0.85) s.basTab += (hb - s.basTab) * 0.01;      // dik duruş: yukarı hızlı, aşağı çok yavaş
    const e = sinirla((s.basTab - hb) / Math.max(0.2, s.basTab * 0.45), 0, 1);
    s.basE = e; if (!s.basAsagi && e > 0.5) s.basAsagi = true; else if (s.basAsagi && e < 0.25) s.basAsagi = false;
  }
  // Akan kum parçaları: kovadan kasaya düşer, düşerken uzar, inince yayılıp kasaya karışır
  const blopMat = new THREE.MeshStandardMaterial({ color: KUM, roughness: 0.96, metalness: 0 });
  O.triplanarPbrUygula?.(blopMat, { olcek: 0.9, ton: 0.18, puruz: 0.18, kabarti: 0.04, ao: 0.10, anahtar: "kepceKum" });
  const blopGeo = O.N.kayaGeo.clone().scale(0.42, 0.42, 0.42);
  // Tek parça, kenarlarda dağılan eğimli mineral yığını; içbükey gölgeler geometriyle oluşur.
  const heapGeo = (() => {
    const n = 36, k = 8, pos = [], color = [], index = [];
    for (let ring = 0; ring <= k; ring++) for (let seg = 0; seg < n; seg++) {
      const a = seg / n * PI * 2, r = ring / k;
      const kenar = 1 + 0.10 * Math.sin(a * 3 + 0.7) + 0.045 * Math.cos(a * 7 + 0.2);
      const x = Math.cos(a) * r * kenar, z = Math.sin(a) * r * (0.95 + (kenar - 1) * 0.81);
      const asim = 0.09 * Math.cos(a - 1.7) * Math.sin(r * PI);
      const y = Math.max(0, ((1 - r) ** 1.34 + asim) * (1 - 0.06 * Math.sin(a * 11 + ring * 1.5) * (r > 0 ? 1 : 0)));
      pos.push(x, y, z);
      const v = .82 + .12 * (1 - r) + .028 * Math.sin(a * 19 + ring * 1.73);
      color.push(v, v * .985, v * .96);
      if (ring < k) {
        const i = ring * n + seg, j = ring * n + (seg + 1) % n;
        index.push(i, j, i + n, j, j + n, i + n);
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(color, 3)); g.setIndex(index);
    g.computeVertexNormals();
    return g;
  })();
  const kumMat = new THREE.MeshStandardMaterial({ color: 0xc39f6a, vertexColors: true, roughness: 0.96, envMapIntensity: 0.17 });
  O.triplanarPbrUygula?.(kumMat, { olcek: 0.65, ton: 0.18, puruz: 0.20, kabarti: 0.042, ao: 0.15, anahtar: "kepceYigin" });
  K.cevre.kaplama.uygula(kumMat, "kum");
  function kumYap(r, h, rz) { const m = new THREE.Mesh(heapGeo, kumMat); m.scale.set(r, h, rz); m.receiveShadow = true; return m; }
  // Akan kum topakları (iki oyun ortak): kovadan hedefe (kamyon kasası / köşedeki alan) düşer, düşerken uzar, inince yayılır.
  // hedef: { yuk, yuk_, sinir? } — her topak yükün bir parçasını taşır, inince hedefe ekler.
  function blopSistemi(g) {
    const liste = [];
    return {
      at(x, y, z, hx, hy, hz, yuk, gecik, hedef) {
        let b = liste.find(q => !q.a); if (!b) { b = { m: new THREE.Mesh(blopGeo, blopMat) }; b.m.castShadow = true; g.add(b.m); liste.push(b); }
        Object.assign(b, { a: true, x, y, z, ox: x, oz: z, hx, hy, hz, vy: 0, t: -gecik, in: 0, yuk, s: 0.55 + yuk * 0.9, hedef }); b.m.visible = false;
      },
      guncelle(dt) {
        for (const b of liste) {
          if (!b.a) continue;
          b.t += dt; if (b.t < 0) continue;
          if (b.in > 0) { b.in -= dt; if (b.in <= 0) b.a = false; continue; }
          b.vy += 15 * dt; b.y -= b.vy * dt;
          const k = Math.min(1, b.t / 0.55); b.x = b.ox + (b.hx - b.ox) * k; b.z = b.oz + (b.hz - b.oz) * k;
          if (b.y <= b.hy) { const h = b.hedef; b.y = b.hy; b.in = 0.35; h.yuk = Math.min(h.sinir || 1e9, h.yuk + b.yuk); h.yuk_ = h.yuk; O.cal("kumDok", 0.4, 0.75 + Math.random() * 0.2); O.parAt(b.x, b.y + 0.2, b.z, 3, KUM, 1.6, 0.09); }
        }
      },
      ciz() {
        for (const b of liste) {
          if (!b.a || b.t < 0) { b.m.visible = false; continue; }
          b.m.visible = true; b.m.position.set(b.x, b.y, b.z);
          if (b.in > 0) { const k = b.in / 0.35; b.m.scale.set(b.s * (1 + 0.7 * k), b.s * (1 - 0.6 * k), b.s * (1 + 0.7 * k)); }      // yere yayılma
          else { const uz = 1 + Math.min(1.4, b.vy * 0.09); b.m.scale.set(b.s / Math.sqrt(uz), b.s * uz, b.s / Math.sqrt(uz)); }      // düşerken uzar
        }
      },
      sifirla() { for (const b of liste) { b.a = false; b.m.visible = false; } },
      aktif() { return liste.some(q => q.a); }
    };
  }
  function alanYap(g, x, z, renk, r) {
    const a = new THREE.Group(); a.position.set(x, 0, z); g.add(a);
    // Boyanmış bantlar, zemin seviyesinde. Geometrik alan aynı ama çevresinin tamamı dolu neon değil.
    const rgb = renk.split(",").map(Number), col = new THREE.Color("rgb(" + rgb.map(v => Math.round(.74 * v + 36)).join(",") + ")");
    const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false });
    const d = new THREE.Mesh(new THREE.RingGeometry(r - 0.12, r + 0.04, 44), mat);
    d.rotation.x = -PI / 2; d.position.y = 0.056; a.add(d);
    const tas = [], yan = r * 0.72;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        kutu(tas, 0x444441, sx * yan, .115, sz * yan, .57, .22, .64);
        kutu(tas, col.getHex(), sx * yan, .234, sz * yan, .43, .026, .51);
      }
    }
    const y = new THREE.Group(); y.add(kumYap(3.00, 1.40, 2.96)); y.scale.setScalar(0.01);
    a.add(ag(tas, false), y);
    return { g: a, isik: d, yigin: y, x, z, r, yuk: 0, yuk_: 0 };
  }
  function okYap(renk) {
    const sek = new THREE.Shape();
    sek.moveTo(-0.92,0.52); sek.lineTo(0,1.41); sek.lineTo(0.92,0.52);
    sek.lineTo(0.54,0.52); sek.lineTo(0,1.05); sek.lineTo(-0.54,0.52); sek.closePath();
    const geo = new THREE.ShapeGeometry(sek); geo.rotateX(PI/2);
    const g = new THREE.Group();
    const cer = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x272620, toneMapped: false, side: THREE.DoubleSide }));
    cer.scale.setScalar(1.14);
    const yuz = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: renk, toneMapped: false, side: THREE.DoubleSide }));
    yuz.position.y = 0.012; g.add(cer, yuz); return g;
  }
  // ---------------- KEPÇE OPERATÖRÜ (1 kişi, v0.31): kabinden FPS paletli ekskavatör ----------------
  // Oyuncu yerinde durur, sağ kolu (görünmüyorsa sol) bomdur: el yana (sağa) açıldıkça üst gövde sağdaki kamyona döner,
  // el yükseldikçe kova yükselir. Kova öndeki toprak duvara değerken el aşağı inerse kova duvarı tırmıklar
  // (duvar ızgarası geri çekilir) ve dolar. Dolu kova kamyonun üstüne gelince kendiliğinden dökülür.
  // Kamyon dolunca hızla gider, uzakta kasasını boşaltır, geri geri gelir: sıradaki tur başlar. Her kamyon ek süre verir.
  function operatorYap() {
    const WZ = 6.4, DUV_Y = 4.8, DUV_X = 6.5, NX = 44, NY = 20, DMAX = 1.9, DOLUM = 0.03;      // duvar yüzü, ızgara, en derin kazı, kazı → kova dolumu
    const LB = 4.7, LS = 2.9, LK = 1.15;      // bom, arm, kova boyları
    const BOM = { x: -0.45, y: 1.85, z: 0.95 };      // bom pimi (üst gövde yerel; -x kabinden bakınca sağ taraf)
    const GOZ = { x: 0.8, y: 2.78, z: 0.35 };      // operatörün gözü
    const KAM = { x: -6.0, z: -1.4, uzak: -50 };      // kamyonun bekleme yeri (kasası kepçenin sağında), boşaltma yeri
    const DUVAR_ACI = 0.62, KAMYON_ACI = 1.3;      // |dönüş| < duvar açısı: duvar bölgesi • dönüş > kamyon açısı: kamyonun üstü (rad)
    const SARI = 0xc39221, CELIK = 0x55585a, KOYU = 0x2a2b2d;
    const sm = (a, b, x) => { const k = sinirla((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
    const boyaMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.58, metalness: 0.22, envMapIntensity: 0.5 });
    O.triplanarPbrUygula?.(boyaMat, { olcek: 1.2, ton: 0.12, puruz: 0.25, kabarti: 0.02, ao: 0.12, anahtar: "ekskavatorBoya" });
    const pistonMat = new THREE.MeshStandardMaterial({ color: SARI, roughness: 0.55, metalness: 0.3 });
    const milMat = new THREE.MeshStandardMaterial({ color: 0xd9dee2, roughness: 0.12, metalness: 1, envMapIntensity: 1.2 });
    let grup, ust, bom, arm, kova, kovaKum, ekran, piston = [], duvar, kamyon, blop, s, sure, skor, skorF, tur, kap, bitti, bitisT, bitirildi, mesaj, mesajT;

    // ---------- toprak duvar: yüzü geri çekilebilen ızgara ----------
    function duvarKur(g) {
      const n = NX * NY, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), idx = [];
      const taban = new Float32Array(n), agir = new Float32Array(n), kaz = new Float32Array(n), ton = new Float32Array(n * 3);
      const KATMAN = [[0, [0.50, 0.40, 0.28]], [1.3, [0.44, 0.40, 0.35]], [2.0, [0.47, 0.33, 0.21]], [3.7, [0.40, 0.28, 0.18]], [4.3, [0.23, 0.17, 0.12]]];      // çakıllı kum, çakıl bandı, kil, kahve toprak, üst toprak
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const k = j * NX + i, x = -DUV_X + 2 * DUV_X * i / (NX - 1), y = DUV_Y * j / (NY - 1);
        taban[k] = y * 0.2 + (0.12 * Math.sin(x * 1.7 + y * 0.9) + 0.07 * Math.sin(x * 4.3 - y * 3.1) + 0.04 * Math.sin(x * 9.1 + y * 7.7)) * sm(0, 1, (NY - 1 - j) / 2);      // üst kenar düz: üst düzlüğe boşluksuz oturur
        agir[k] = sm(0, 1, Math.min(i, NX - 1 - i) / 4) * sm(0, 1, Math.min(j, NY - 1 - j) / 2.2);      // kenarlar sabit: yan duvarlar ve üst düzlükle ek yeri açılmaz
        const yb = y + 0.18 * Math.sin(x * 0.8);
        let c = KATMAN[0][1]; for (const [h, r] of KATMAN) if (yb >= h) c = r;
        const gr = 0.9 + 0.1 * Math.sin(x * 13.7 + y * 5.3) * Math.cos(x * 3.1 - y * 11.9);
        ton.set([c[0] * gr, c[1] * gr, c[2] * gr], k * 3);
        pos.set([x, y, 0], k * 3);
        if (i < NX - 1 && j < NY - 1) { const a = k, b = k + 1, cc = k + NX, d = cc + 1; idx.push(a, cc, b, b, cc, d); }      // yüz kepçeye (−z) bakar
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.setIndex(idx);
      const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97, metalness: 0, envMapIntensity: 0.2 });
      O.triplanarPbrUygula?.(mat, { olcek: 0.8, ton: 0.22, puruz: 0.2, kabarti: 0.06, ao: 0.18, anahtar: "kepceDuvar" });
      const m = new THREE.Mesh(geo, mat); m.position.z = WZ; m.receiveShadow = true; m.castShadow = true; g.add(m);
      const d = { m, geo, pos, col, taban, agir, kaz, ton, dx: 2 * DUV_X / (NX - 1), dy: DUV_Y / (NY - 1), kirli: true };
      d.yaz = () => {
        for (let k = 0; k < n; k++) {
          pos[k * 3 + 2] = taban[k] + kaz[k];
          const t = 1 - 0.28 * kaz[k] / DMAX;      // taze kazılan toprak nemli ve koyu
          col[k * 3] = ton[k * 3] * t; col[k * 3 + 1] = ton[k * 3 + 1] * t * 0.97; col[k * 3 + 2] = ton[k * 3 + 2] * t * 0.94;
        }
        geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); d.kirli = false;
      };
      // yüzeyin geri çekilme miktarı (duvar yerel z) — çift doğrusal ara değer
      d.yuzey = (x, y) => {
        const fi = sinirla((x + DUV_X) / d.dx, 0, NX - 1.001), fj = sinirla(y / d.dy, 0, NY - 1.001), i = Math.floor(fi), j = Math.floor(fj), u = fi - i, v = fj - j;
        const z = k => taban[k] + kaz[k], k = j * NX + i;
        return (z(k) * (1 - u) + z(k + 1) * u) * (1 - v) + (z(k + NX) * (1 - u) + z(k + NX + 1) * u) * v;
      };
      // kova dişleri (x, y) çevresini m kadar kazır; sökülen toplam derinliği döndürür
      d.kazi = (x, y, m) => {
        let top = 0;
        const i0 = Math.max(0, Math.floor((x + DUV_X - 1.6) / d.dx)), i1 = Math.min(NX - 1, Math.ceil((x + DUV_X + 1.6) / d.dx));
        const j0 = Math.max(0, Math.floor((y - 1.2) / d.dy)), j1 = Math.min(NY - 1, Math.ceil((y + 1.2) / d.dy));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const k = j * NX + i, xi = -DUV_X + i * d.dx, yj = j * d.dy, w = agir[k] * Math.exp(-(((xi - x) / 0.7) ** 2) - (((yj - y) / 0.5) ** 2));
          if (w < 0.02) continue;
          const yeni = Math.min(DMAX, kaz[k] + m * w); top += yeni - kaz[k]; kaz[k] = yeni;
        }
        if (top > 0) d.kirli = true;
        return top;
      };
      d.sifirla = () => { kaz.fill(0); d.kirli = true; };
      d.ortalama = () => { let t = 0, a = 0; for (let k = 0; k < n; k++) { t += kaz[k] * agir[k]; a += agir[k]; } return t / Math.max(a, 1e-3) / DMAX; };
      return d;
    }

    // ---------- çukur: yan şevler, üst düzlük, döküm alanı ----------
    function dunya(g) {
      const taban = zeminYap(160, (c, w, h) => {
        c.fillStyle = "#6f5638"; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 380; i++) { c.fillStyle = `rgba(${Math.random() > 0.5 ? "150,118,80" : "62,46,30"},${0.06 + Math.random() * 0.1})`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 14 + Math.random() * 50, 8 + Math.random() * 30, Math.random() * 3, 0, 7); c.fill(); }
        for (let i = 0; i < 24000; i++) { c.fillStyle = `rgba(${Math.random() > 0.5 ? "170,140,100" : "52,40,26"},${0.1 + Math.random() * 0.2})`; c.fillRect(Math.random() * w, Math.random() * h, 1.5 + Math.random() * 2, 1.5 + Math.random() * 2); }
        c.strokeStyle = "rgba(40,30,20,.25)"; c.lineWidth = 10; for (let i = 0; i < 9; i++) { c.beginPath(); let x = Math.random() * w, y = 0; c.moveTo(x, y); for (let j = 0; j < 8; j++) { x += (Math.random() - 0.5) * 60; y += h / 8; c.lineTo(x, y); } c.stroke(); }      // palet izleri
      }, 10); K.cevre.kaplama.uygula(taban.material, "toprak"); g.add(taban);
      duvar = duvarKur(g);
      const k = [], tas = [];
      kutu(k, 0x4c3a27, 0, DUV_Y - 0.06, WZ + 20.9, 80, 0.12, 40);      // üst düzlük
      for (const sx of [-1, 1]) {      // ızgaranın iki yanında kazılmayan şevler: duvardan uzaklaştıkça açılır
        for (let i = 0; i < 6; i++) { const x = sx * (DUV_X + 0.3 + i * 2.2), z = WZ + 0.45 + i * 0.9 - (i ? 0 : 0.1); kutu(k, [0x5a4430, 0x4f3c29, 0x584331][i % 3], x, DUV_Y / 2 - 0.05, z + 1.4, 2.6, DUV_Y + 0.1, 3.2, sx * (0.25 + i * 0.12)); }
        for (let i = 0; i < 9; i++) tas.push(p(K.cevre.tasGeo, [0x6f665b, 0x5d554b, 0x7b7266][i % 3], sx * (DUV_X - 0.6 + i * 1.6), 0.15, WZ - 0.9 + Math.sin(i * 2.3) * 0.5, 0.2 * i, i * 1.3, 0.1, 0.45 + (i % 3) * 0.2, 0.3 + (i % 2) * 0.2, 0.5));
      }
      for (let i = 0; i < 14; i++) tas.push(p(K.cevre.tasGeo, [0x6a5c4c, 0x57493a][i % 2], -DUV_X + 1 + i * 0.85, 0.08, WZ - 0.35 + Math.sin(i * 3.1) * 0.25, 0.3 * i, i, 0.2, 0.18 + (i % 4) * 0.06, 0.14, 0.2));      // duvar dibine dökülmüş kesekler
      const km = ag(k, true, K.cevre.dogal.clone()); K.cevre.kaplama.uygula(km.material, "toprak"); g.add(km);
      const tm = ag(tas, true, K.cevre.dogal.clone()); K.cevre.kaplama.uygula(tm.material, "kaya", "zy"); g.add(tm);
      const d = [];      // çukur kenarı: baret istifi, iş makinesi izleri, uzakta şantiye
      for (const [x, z] of [[9, -6], [10.5, -4.6], [-12, 8], [11, 9]]) konL(d, x, z);
      K.cevre.kasaL(d, 12, -10, 1.2, 0.3); K.cevre.varilL(d, 13.4, -8.6, 0x6a6e3a); K.cevre.varilL(d, 13.9, -9.6, 0x6a6e3a);
      g.add(ag(d)); ufukDekor(g, 60, "park");
    }

    // ---------- ekskavatör: alt palet (sabit) + dönen üst gövde, kabin içi, bom / arm / kova, hidrolik pistonlar ----------
    function pistonYap(r1, r2) {
      const g1 = new THREE.Mesh(sil(12), pistonMat), g2 = new THREE.Mesh(sil(10), milMat); g1.castShadow = g2.castShadow = true; ust.add(g1, g2);
      return { g1, g2, r1, r2 };
    }
    const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), YUKARI = new THREE.Vector3(0, 1, 0);
    function pistonKoy(pk, a, b) {
      _d.copy(b).sub(a); const L = _d.length(); _d.multiplyScalar(1 / L);
      const l1 = L * 0.6, l2 = L * 0.52;
      pk.g1.quaternion.setFromUnitVectors(YUKARI, _d); pk.g2.quaternion.copy(pk.g1.quaternion);
      pk.g1.position.copy(a).addScaledVector(_d, l1 / 2); pk.g1.scale.set(pk.r1, l1, pk.r1);
      pk.g2.position.copy(b).addScaledVector(_d, -l2 / 2); pk.g2.scale.set(pk.r2, l2, pk.r2);
    }
    function ekskavatorKur(g) {
      const alt = [], pal = [];
      for (const sx of [-1, 1]) {      // paletler
        kutu(alt, 0x3a3b3a, sx * 1.25, 0.5, 0, 0.62, 0.62, 3.6);
        for (const z of [-1.85, 1.85]) silL(alt, 0x3a3b3a, sx * 1.25, 0.48, z, 0.43, 0.6, 0, PI / 2, 18);
        for (let i = 0; i < 22; i++) kutu(pal, KOYU, sx * 1.25, 0.95, -1.8 + i * 0.172, 0.66, 0.07, 0.11);
        for (let i = 0; i < 22; i++) kutu(pal, KOYU, sx * 1.25, 0.04, -1.8 + i * 0.172, 0.66, 0.07, 0.11);
        for (let i = 0; i < 5; i++) silL(alt, CELIK, sx * 1.25, 0.28, -1.3 + i * 0.65, 0.16, 0.66, 0, PI / 2, 10);
      }
      kutu(alt, 0x2f302f, 0, 0.75, 0, 1.9, 0.5, 1.5); silL(alt, CELIK, 0, 1.08, 0, 0.75, 0.16, 0, 0, 24);      // orta şasi, döner tabla
      g.add(ag(alt), ag(pal, true, K.cevre.dogal));
      ust = new THREE.Group(); g.add(ust);
      const b = [], kb = [], par = [];
      // üst gövde: platform, motor kaputu (kabinin arkası), karşı ağırlık
      kutu(b, SARI, 0, 1.35, -0.35, 2.7, 0.42, 3.3);
      b.push(p(O.govde([{ z: -2.25, w: 1.32, h: 0.42, y: 1.62 }, { z: -2.0, w: 1.36, h: 0.5, y: 1.66 }, { z: -1.45, w: 1.36, h: 0.5, y: 1.66 }, { z: -1.2, w: 1.3, h: 0.44, y: 1.62 }], { n: 5, adim: 12, seg: 28 }), SARI, 0, 0, 0));
      kutu(b, SARI, -0.45, 1.88, -0.85, 1.7, 0.62, 1.4); for (let i = 0; i < 6; i++) kutu(b, KOYU, -0.45, 1.75 + i * 0.07, -0.14, 1.2, 0.025, 0.03);
      kutu(b, SARI, -1.06, 1.72, 0.55, 0.55, 0.32, 1.1);      // sağ ön alet kutusu (bom ayağının yanında)
      for (let i = 0; i < 3; i++) kutu(b, 0x8a8c88, -1.06 + (i - 1) * 0.17, 1.895, 0.55, 0.09, 0.02, 1.0);      // basamak kaymaz sacı
      for (const sx of [-1, 1]) kutu(b, SARI, BOM.x + sx * 0.34, 1.72, 0.85, 0.12, 0.5, 0.7);      // bom ayağı kulakları
      silL(b, R.gri, -1.05, 2.45, -1.1, 0.07, 0.6, 0, 0, 10); kutu(b, R.siyah, 0, 1.9, -2.15, 2.0, 0.05, 0.1);
      for (const z of [-1.2, -0.2, 0.6]) silL(b, 0xb9a46a, -1.33, 2.12, z, 0.025, 0.55, 0, 0, 8);      // tutamak
      K.cevre.boruL(b, 0xb9a46a, -1.33, 2.4, -1.2, -1.33, 2.4, 0.6, 0.025);
      // kabin: operatör içeride; dikmeler, tavan, arka duvar, ön cam çerçevesi, konsol
      const CX = 0.8, CZ = 0.4;
      for (const [x, z] of [[0.26, 1.18], [1.34, 1.18], [0.26, -0.45], [1.34, -0.45], [0.26, 0.42]]) kutu(kb, KOYU, x, 2.65, z, 0.07, 1.6, 0.07);
      kutu(kb, SARI, CX, 3.48, CZ, 1.16, 0.08, 1.72); kutu(kb, KOYU, CX, 3.3, CZ + 0.83, 1.1, 0.07, 0.06);      // tavan, ön üst kiriş
      kutu(kb, KOYU, CX, 2.2, CZ + 0.8, 1.1, 0.08, 0.06); kutu(kb, 0x3b3d40, CX, 2.62, -0.44, 1.05, 1.5, 0.05);      // ön alt kiriş, arka duvar
      kutu(kb, SARI, CX, 1.75, CZ, 1.12, 0.36, 1.72);      // kabin tabanı
      kutu(kb, 0x26272a, CX - 0.05, 2.1, 1.0, 0.95, 0.12, 0.28, 0, 0.35);      // ön konsol
      silL(kb, 0x1f2022, CX - 0.55, 3.35, 1.1, 0.012, 0.7, 0, 1.2, 6);      // silecek
      kutu(kb, 0x26272a, 0.36, 2.32, 1.06, 0.2, 0.15, 0.05, -0.5);      // monitör gövdesi
      ust.add(ag(b, true, boyaMat), ag(kb, false, boyaMat));
      ekran = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.11), new THREE.MeshBasicMaterial({ color: 0x5b8f6a, toneMapped: false }));
      ekran.position.set(0.37, 2.32, 1.032); ekran.rotation.y = PI - 0.5; ust.add(ekran);
      kutu(par, 0xffe6a0, -0.85, 1.9, 1.12, 0.16, 0.08, 0.04); kutu(par, 0xb32a1c, 0.6, 1.55, -2.27, 0.2, 0.12, 0.04); kutu(par, 0xb32a1c, -0.6, 1.55, -2.27, 0.2, 0.12, 0.04);
      ust.add(ag(par, false, O.mParlak));
      // bom: pimden +z boyunca, ortası kambur kutu kiriş
      bom = new THREE.Group(); bom.position.set(BOM.x, BOM.y, BOM.z); ust.add(bom);
      const bl = [], ist = [];
      for (let i = 0; i <= 8; i++) { const z = -0.25 + (LB + 0.45) * i / 8, u = Math.sin(PI * sinirla(z / LB, 0, 1)); ist.push({ z, w: 0.27 - 0.05 * Math.abs(i / 8 - 0.45), h: 0.26 + 0.14 * u, y: 0.5 * u }); }
      bl.push(p(O.govde(ist, { n: 4, adim: 16, seg: 24 }), SARI, 0, 0, 0));
      for (const z of [0, LB]) silL(bl, CELIK, 0, 0, z, 0.13, 0.66, 0, PI / 2, 14);
      for (const sx of [-1, 1]) K.cevre.boruL(bl, 0x1d1e20, sx * 0.12, 0.42, 0.3, sx * 0.12, 0.62, LB - 0.6, 0.03);      // hortumlar
      kutu(bl, SARI, 0, 0.62, 3.0, 0.3, 0.3, 0.3); kutu(bl, SARI, 0, -0.3, 1.9, 0.26, 0.22, 0.3);      // piston kulakları
      bom.add(ag(bl, true, boyaMat));
      // arm: pimden +z boyunca, arkası yukarı kalkık kuyruk
      arm = new THREE.Group(); ust.add(arm);
      const al = [];
      al.push(p(O.govde([{ z: -0.7, w: 0.16, h: 0.2, y: 0.3 }, { z: -0.2, w: 0.2, h: 0.28, y: 0.12 }, { z: LS * 0.5, w: 0.19, h: 0.25, y: 0 }, { z: LS + 0.05, w: 0.15, h: 0.16, y: -0.02 }], { n: 4, adim: 14, seg: 20 }), SARI, 0, 0, 0));
      silL(al, CELIK, 0, 0, LS, 0.1, 0.5, 0, PI / 2, 12);
      K.cevre.boruL(al, 0x1d1e20, 0.1, 0.3, -0.5, 0.1, 0.2, LS - 0.4, 0.028);
      arm.add(ag(al, true, boyaMat));
      // kova: pim başta, dişler +z ucunda, kabuk +y'de kambur, ağız −y'ye bakar
      kova = new THREE.Group(); ust.add(kova);
      const kv = [], W = 1.15, ark = [];
      for (let i = 0; i <= 9; i++) { const t = PI * i / 9; ark.push([LK / 2 - (LK / 2) * Math.cos(t), 0.48 * Math.sin(t) + 0.06 * (1 - i / 9)]); }
      for (let i = 0; i < 9; i++) { const [z0, y0] = ark[i], [z1, y1] = ark[i + 1]; kutu(kv, CELIK, 0, (y0 + y1) / 2, (z0 + z1) / 2, W, 0.05, Math.hypot(z1 - z0, y1 - y0) + 0.02, 0, -Math.atan2(y1 - y0, z1 - z0)); }
      const sekil = new THREE.Shape(); sekil.moveTo(0, 0); for (const [z, y] of ark) sekil.lineTo(z, y); sekil.closePath();
      const yanGeo = new THREE.ExtrudeGeometry(sekil, { depth: 0.04, bevelEnabled: false }); yanGeo.rotateY(-PI / 2);
      for (const sx of [-1, 1]) kv.push(p(yanGeo, CELIK, sx * W / 2 + (sx > 0 ? 0.04 : 0), 0, 0));
      kutu(kv, 0x6d7072, 0, -0.01, LK - 0.03, W + 0.06, 0.05, 0.14);      // kesici bıçak
      for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.24; kutu(kv, 0x8d8980, x, -0.01, LK + 0.12, 0.1, 0.06, 0.24); kutu(kv, 0x5b5852, x, -0.01, LK + 0.26, 0.06, 0.04, 0.08); }
      for (const sx of [-1, 1]) { kutu(kv, SARI, sx * 0.2, 0.32, 0.12, 0.06, 0.34, 0.4); silL(kv, CELIK, 0, 0.3, -0.05, 0.06, 0.5, 0, PI / 2, 10); }
      kutu(kv, 0x46494b, 0, 0.42, 0.7, W - 0.1, 0.04, 0.5, 0, 0.5);      // aşınma plakası
      const kovaMat = K.cevre.dogal.clone(); kovaMat.roughness = 0.62; kovaMat.metalness = 0.45;
      kova.add(ag(kv, true, kovaMat));
      kovaKum = kumYap(0.52, 0.45, 0.5); kovaKum.rotation.x = PI; kovaKum.position.set(0, 0.28, LK * 0.5); kovaKum.castShadow = true; kova.add(kovaKum);
      piston = [pistonYap(0.11, 0.065), pistonYap(0.09, 0.055), pistonYap(0.075, 0.045)];
    }

    // ---------- kinematik: kova ucu hedefinden bom / arm açıları (iki kemik, dirsek yukarı) ----------
    const R2 = (a, u, v) => [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)];      // (z, y) düzleminde: u kol boyunca, v dik
    function eklemler(tz, ty, a3) {
      const pz = tz - LK * Math.cos(a3), py = ty - LK * Math.sin(a3);
      let dz = pz - BOM.z, dy = py - BOM.y; const d0 = Math.hypot(dz, dy), d = sinirla(d0, Math.abs(LB - LS) + 0.4, LB + LS - 0.05);
      dz *= d / Math.max(d0, 1e-4); dy *= d / Math.max(d0, 1e-4);
      const a1 = Math.atan2(dy, dz) + Math.acos(sinirla((LB * LB + d * d - LS * LS) / (2 * LB * d), -1, 1));
      const p1z = BOM.z + LB * Math.cos(a1), p1y = BOM.y + LB * Math.sin(a1), a2 = Math.atan2(BOM.y + dy - p1y, BOM.z + dz - p1z);
      const p2z = p1z + LS * Math.cos(a2), p2y = p1y + LS * Math.sin(a2);
      return { a1, a2, a3, p1z, p1y, p2z, p2y, uz: p2z + LK * Math.cos(a3), uy: p2y + LK * Math.sin(a3) };
    }
    const yerel = (u, v) => _a.set(BOM.x, v, u);
    function govdeYaz(e) {
      bom.rotation.x = -e.a1;
      arm.position.set(BOM.x, e.p1y, e.p1z); arm.rotation.x = -e.a2;
      kova.position.set(BOM.x, e.p2y, e.p2z); kova.rotation.x = -e.a3;
      let q = R2(e.a1, 1.9, -0.36); _b.set(BOM.x, BOM.y + q[1], BOM.z + q[0]); pistonKoy(piston[0], yerel(1.75, 1.3), _b);
      q = R2(e.a1, 3.0, 0.62); const r = R2(e.a2, -0.68, 0.36); yerel(BOM.z + q[0], BOM.y + q[1]); _b.set(BOM.x, e.p1y + r[1], e.p1z + r[0]); pistonKoy(piston[1], _a, _b);
      q = R2(e.a2, 0.45, 0.3); const c = R2(e.a3, -0.1, 0.42); yerel(e.p1z + q[0], e.p1y + q[1]); _b.set(BOM.x, e.p2y + c[1], e.p2z + c[0]); pistonKoy(piston[2], _a, _b);
    }
    // üst gövde yerel noktası → dünya (x, z) (dönüş yalnız y ekseninde)
    const dunyaX = (x, z, yaw) => x * Math.cos(yaw) + z * Math.sin(yaw), dunyaZ = (x, z, yaw) => -x * Math.sin(yaw) + z * Math.cos(yaw);

    // ---------- kamyon döngüsü ----------
    function kamyonGuncelle(dt) {
      const t = kamyon; t.t += dt;
      if (t.durum === "bekle" && t.yuk >= kap - 0.02 && !blop.aktif()) {
        t.durum = "git"; t.t = 0; t.v = 0; tur++; sure += 20; skorF += 50 * tur;
        mesaj = "🚛 ✔  +20 ⏱"; mesajT = 2.5; O.cal("bolumTamam", 0.8);
        if (duvar.ortalama() > 0.45) for (let k = 0; k < duvar.kaz.length; k++) duvar.kaz[k] *= 0.35;      // duvar yüzü göçer: yeni katman kazılır
        duvar.kirli = true;
      }
      if (t.durum === "git") {      // hızla uzaklaşır
        t.v = Math.min(26, t.v + dt * 16); t.zz -= t.v * dt;
        if (t.zz <= KAM.uzak) { t.zz = KAM.uzak; t.durum = "dok"; t.t = 0; t.v = 0; }
      } else if (t.durum === "dok") {      // uzakta kasayı yatırır
        t.kaldir = t.t < 0.5 ? t.t / 0.5 : t.t < 1.0 ? 1 : Math.max(0, 1 - (t.t - 1.0) / 0.4);
        if (t.kaldir > 0.6 && t.yuk > 0) { t.yuk = Math.max(0, t.yuk - dt * kap * 2.5); t.yuk_ = t.yuk; if (Math.random() < 0.6) O.parAt(KAM.x, 1.2, t.zz + 4.6, 3, 0x6b5238, 3, 0.16); }      // kasanın arkasından toprak akar
        if (t.t > 1.45) { t.kaldir = 0; t.yuk = t.yuk_ = 0; t.durum = "don"; t.t = 0; }
      } else if (t.durum === "don") {      // boş, geri geri hızla gelir
        const kal = KAM.z - t.zz; t.v = Math.min(24, t.v + dt * 15, kal * 2.4 + 0.8); t.zz += t.v * dt;
        if (t.zz >= KAM.z) { t.zz = KAM.z; t.v = 0; t.durum = "bekle"; O.cal("kamyonFren", 0.6); mesaj = T("Tur") + " " + (tur + 1); mesajT = 1.6; }
      }
    }

    // ---------- kare güncellemesi: kontrol → kinematik → kazı / dökme ----------
    function isle(dt) {
      s.don += (s.donH - s.don) * us(dt, 9); s.yuk += (s.yukH - s.yuk) * us(dt, 9);
      const yaw = -s.don * PI / 2, sY = Math.sin(yaw), cY = Math.cos(yaw);
      const duvarK = 1 - sm(DUVAR_ACI, DUVAR_ACI + 0.3, Math.abs(yaw)), kamK = sm(KAMYON_ACI - 0.35, KAMYON_ACI, -yaw);
      const yH = Math.max(-0.35 + s.yuk * 6.3, 0.25 + 3.2 * (1 - duvarK));      // duvardan ayrılınca kova kamyon kasasının üstünden geçecek kadar yüksekte kalır
      const vy = (yH - s.ty) / Math.max(dt, 1e-3); s.ty = yH; s.vy += (vy - s.vy) * us(dt, 10);
      const inen = s.vy < -0.3;
      // uzanma: duvar bölgesinde dişler duvar yüzünde (inerken içine gömülür, kalkarken geri çekilir); kamyon üstünde kasa ortası
      let tz = 5.4 + 0.5 * kamK;
      if (duvarK > 0) {
        let wz = 6;
        for (let k = 0; k < 2; k++) { const x = dunyaX(BOM.x, wz, yaw); const yuz = yH > DUV_Y - 0.15 ? -0.55 : duvar.yuzey(x, yH) + (inen ? 0.16 : -0.5); wz = (WZ + yuz + BOM.x * sY) / Math.max(cY, 0.3); }
        tz = tz + (wz - tz) * duvarK;
      }
      s.tz += (tz - s.tz) * us(dt, 11);
      // kova açısı: boşken dişler duvara, dolarken kıvrılır, doluyken kapalı taşır, dökerken açılır
      let a3H;
      if (s.dokT > 0) a3H = -1.3;
      else if (s.temas && inen && s.dolu < 1) a3H = -0.25 + s.dolu * 1.5;
      else if (s.dolu > 0.05) a3H = 2.65;
      else a3H = duvarK > 0.5 ? -0.25 : 0.55;
      s.a3 += (a3H - s.a3) * us(dt, s.dokT > 0 ? 14 : 8);
      const e = eklemler(s.tz, s.ty, s.a3);
      ust.rotation.y = yaw; govdeYaz(e);
      // dişlerin dünyadaki yeri
      const ux = dunyaX(BOM.x, e.uz, yaw), uz = dunyaZ(BOM.x, e.uz, yaw), uy = e.uy;
      s.ux = ux; s.uy = uy; s.uz = uz;
      s.temas = duvarK > 0.6 && Math.abs(ux) < DUV_X - 0.4 && uy > 0.05 && uy < DUV_Y - 0.1 && uz >= WZ + duvar.yuzey(ux, uy) - 0.12;
      if (s.temas && inen && s.dolu < 1) {      // tırmıkla: duvar geri çekilir, kova dolar
        const m = 0.55 * -s.vy * dt * (1 - 0.6 * s.dolu), sokulen = duvar.kazi(ux, uy, m);
        s.dolu = Math.min(1, s.dolu + sokulen * DOLUM);
        s.titre = Math.min(1, s.titre + sokulen * 0.08);
        s.kazT -= dt; if (s.kazT <= 0) { s.kazT = 0.22; O.cal("kumKaz", 0.55, 0.85 + Math.random() * 0.25); }
        if (Math.random() < dt * 22) O.parAt(ux, uy, uz - 0.2, 3, 0x6b5238, 2.2, 0.11);
        if (s.dolu >= 1 && !s.doluCal) { s.doluCal = true; O.cal("kepceDolu", 0.7); }
      }
      if (s.dolu < 0.5) s.doluCal = false;
      // dökme: dolu kova kamyonun kasası üstünde
      s.dokT = Math.max(0, s.dokT - dt);
      const t = kamyon, bekliyor = t.durum === "bekle" && t.yuk < kap - 0.02;
      if (s.dolu > 0.06 && kamK > 0.9 && !s.dokT) {
        if (bekliyor) {
          const kv = kova.getWorldPosition(_a), parca = Math.min(s.dolu, kap - t.yuk), n = 2 + Math.ceil(parca * 4);
          for (let j = 0; j < n; j++) blop.at(kv.x + (Math.random() - 0.5) * 0.4, kv.y - 0.2, kv.z + (Math.random() - 0.5) * 0.4, KAM.x + (Math.random() - 0.5) * 0.9, 1.55, t.zz + 1.0 + (Math.random() - 0.5) * 1.6, parca / n, j * 0.06, t);
          skorF += parca * 15; s.tasinan += parca; s.dolu = 0; s.dokT = 0.6; O.cal("kumDok", 0.7, 0.8);
        } else if (mesajT <= 0) { mesaj = "🚛 " + T("Kamyon yolda"); mesajT = 1.2; }
      }
      s.titre *= Math.exp(-dt * 6);
      ekran.material.color.setHSL(0.33 - 0.33 * s.dolu, 0.45, 0.32 + 0.1 * Math.sin(O.zaman() * 3));      // monitörde kova doluluğu
    }
    function sahne_(dt) {
      const t = kamyon, zm = O.zaman();
      t.g.position.set(KAM.x, (t.v > 1 ? Math.sin(zm * 21) * 0.02 : 0) + (s.dokT > 0 ? Math.sin(zm * 40) * 0.012 * s.dokT : 0), t.zz);
      K.cevre.tekerDondur(t.g, (t.durum === "don" ? -1 : 1) * t.v * dt);
      t.kasa.rotation.x = -(t.kaldir || 0) * 0.95; const o = Math.min(1, t.yuk_ / kap);
      t.yukM.visible = t.yuk_ > 0.03; t.yukM.scale.set(0.95, 0.12 + 0.62 * o, 1.6); t.yukM.position.y = -0.1 + 0.3 * o;
      kovaKum.visible = s.dolu > 0.03; kovaKum.scale.set(0.52, 0.1 + 0.4 * s.dolu, 0.5);
      if (duvar.kirli) duvar.yaz();
      blop.ciz();
      // kamera: operatörün gözü, bakış kovayı biraz izler, kazarken sarsılır
      const yaw = ust.rotation.y, tr = s.titre * 0.03;
      O.hPoz.set(dunyaX(GOZ.x, GOZ.z, yaw) + (Math.random() - 0.5) * tr, GOZ.y + (Math.random() - 0.5) * tr, dunyaZ(GOZ.x, GOZ.z, yaw));
      const bz = 7.5, bx = -0.75, by = 0.9 + 0.42 * sinirla(s.uy, 0, 6);
      O.hBak.set(dunyaX(bx, bz, yaw), by, dunyaZ(bx, bz, yaw));
    }
    function yaz() {
      hud(T("Tur") + " " + (tur + 1) + "   🚛 " + Math.floor(kamyon.yuk * 10) / 10 + "/" + kap + "   ⏱ " + Math.max(0, Math.ceil(sure)) + "   ⛏️ " + Math.round(s.dolu * 100) + "%" + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function bitir_() {
      if (bitirildi) return; bitirildi = true; O.sesDongu("arabaMotor", 0);
      O.bitir(skor, { baslik: T("Süre doldu!"), satir: "🚛 " + tur + "  •  ⛏️ " + Math.round(s.tasinan * 10) / 10 });
    }
    const kucuk = { ru: 0.3, rl: 0.3 };
    const pz = ek => Object.assign({}, PZ.duz, ek);
    return {
      id: "kepce", ad: "Kepçe Operatörü", ikiKisi: false, elSerbest: true, elGerek: true, ayakGerek: false,
      ipucu: "Yerinde dur, sağ kolun kepçedir. Kolunu kaldırıp duvarın önünde aşağı indir: kova duvarı kazır ve dolar. Kolunu sağa aç: kepçe kamyona döner, dolu kova kendiliğinden dökülür. Kamyon dolunca gider, boşaltıp hızla geri gelir",
      ogretici: [
        { tr: "Yerinde dur, sağ kolun kepçedir", a: pz(kucuk), b: pz({ ru: 1.0, rl: 1.4 }), efekt: "🦾🚜", sonuc: "Kolunu kaldırınca kova yükselir" },
        { tr: "Kolunu duvarın önünde hızla aşağı indir", a: pz({ ru: 2.6, rl: 2.6 }), b: pz(kucuk), efekt: "⛏️⬇️", sonuc: "Kova duvarı kazır ve dolar" },
        { tr: "Kolunu sağa aç: kepçe kamyona döner", a: pz({ ru: 0.9, rl: 1.2 }), b: pz({ ru: 1.57, rl: 1.57 }), efekt: "🚜↪️🚛", sonuc: "Dolu kova kamyonun üstünde kendiliğinden dökülür" },
        { tr: "Kamyon dolunca gider, boşaltıp geri gelir", a: pz({ ru: 1.57, rl: 1.57 }), b: pz({ ru: 2.6, rl: 2.6 }), efekt: "🚛💨🔁", sonuc: "Her kamyon ek süre verir" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); ekskavatorKur(grup); blop = blopSistemi(grup);
        const t = kamyonYap(0x9a312a); t.g.rotation.y = PI; grup.add(t.g); kamyon = t;
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        const ch = O.karakter(); O.karakterTak(ch, ust, GOZ.x, 1.95, GOZ.z, 0.55, 0); ch.kok.visible = false;      // operatör kabinde: kendisi görünmez, kamera onun gözü
        const z = O.Z(); kap = z.kolay ? 4 : z.zor ? 6 : 5; sure = z.kolay ? 150 : z.zor ? 100 : 120;
        s = { don: 0.05, donH: 0.05, yuk: 0.75, yukH: 0.75, ty: 4.4, vy: 0, tz: 5.4, a3: 0.55, dolu: 0, dokT: 0, temas: false, titre: 0, kazT: 0, kamT: 0, tasinan: 0, ux: 0, uy: 3, uz: 5 };
        Object.assign(kamyon, { zz: KAM.z, v: 0, t: 0, yuk: 0, yuk_: 0, kaldir: 0, durum: "bekle", sinir: kap });
        duvar.sifirla(); blop.sifirla();
        tur = 0; skor = 0; skorF = 0; bitti = false; bitirildi = false; bitisT = 0; mesaj = ""; mesajT = 0;
        O.fov(70); isle(0.016); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); },
      bekle(dt) { isle(dt); sahne_(dt); },
      guncelle(dt) {
        if (bitti) { bitisT += dt; sahne_(dt); if (bitisT > 1.8) bitir_(); return 0; }
        sure -= dt; mesajT = Math.max(0, mesajT - dt);
        if (!O.kameraKontrol()) {      // klavye: ←/→ döndür, ↑/↓ kova
          const t = O.tus, d = (t.ArrowRight || t.d ? 1 : 0) - (t.ArrowLeft || t.a ? 1 : 0), u = (t.ArrowUp || t.w ? 1 : 0) - (t.ArrowDown || t.s ? 1 : 0);
          s.donH = sinirla(s.donH + d * dt * 1.6, -0.45, 1.12); s.yukH = sinirla(s.yukH + u * dt * 1.3, 0, 1);
        } else if ((s.kamT -= dt) <= 0) { s.donH = s.don; s.yukH = s.yuk; }      // kol görünmüyor: olduğu yerde durur
        isle(dt); blop.guncelle(dt); kamyonGuncelle(dt);
        O.sesDongu("arabaMotor", 0.28, 0.5 + Math.min(0.5, Math.abs(s.vy) * 0.06 + s.titre * 0.3));      // dizel + hidrolik yük
        skor = Math.round(skorF); if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); O.durumYaz("⏰ " + T("Süre doldu!")); }
        sahne_(dt); if (!bitti) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P) {
        const w = P.sag.g > 0.35 ? P.sag : P.sol.g > 0.35 ? P.sol : null; if (!w) return;
        const gen = Math.max(P.tgen || P.gen || 0.2, 0.05), oran = P.oran || 1;
        s.donH = sinirla((w.x - w.sx) / gen / 1.05, -0.45, 1.12);      // bilek omzun önünde: duvar • kol yana açık: kamyon (x ayna: + = oyuncunun sağı)
        s.yukH = sinirla(((w.sy - w.y) / (gen * oran) + 1.5) / 3.0, 0, 1);      // kol yanda aşağı: kova yerde • baş üstünde: en yukarıda
        s.kamT = 0.6;
      },
      onizle() {
        this.ac(); s.donH = s.don = 0.12; s.yukH = s.yuk = 0.42; s.dolu = 0.7; kamyon.yuk = kamyon.yuk_ = 2;
        for (let k = 0; k < 40; k++) duvar.kazi(-1.4 + (k % 8) * 0.35, 0.6 + Math.floor(k / 8) * 0.8, 0.5);
        for (let i = 0; i < 8; i++) { isle(0.05); sahne_(0.05); }
      }
    };
  }
  function oyunYap(iki) {
    let blop;
    let grup, ozel = [], pl, kep = [], kam = [], yiginlar = [], kamyon = [], alanlar = [], oklar = [], dokum, bitti, bitisT, sure, skor, yukSay, bitirildi, kamyonSira, skorF, bolum, bolumTes, mesaj, mesajT;
    const SLOT = [{ x: -12, z: 6, a: 0 }, { x: 14, z: 6, a: PI }, { x: 0, z: -6, a: PI / 2 }];
    const DOKUM = { x: 0, z: -YARI + 5 };      // 1 kişi: kamyonun kumu döktüğü alan
    const SURE1 = () => { const z = O.Z(); return z.kolay ? 220 : z.zor ? 150 : 180; };      // bölüm süresi (eskinin 2 katı)
    const VKEP = 9.5 * 0.75;      // kepçe en yüksek hızı: diğer araçlardan %25 yavaş
    function dunya(g) {
      const taban = zeminYap(YARI * 4, (c, w, h) => {
        c.fillStyle = "#a37645"; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${Math.random() > 0.5 ? "225,195,140" : "120,88,52"},${0.06 + Math.random() * 0.1})`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 14 + Math.random() * 50, 8 + Math.random() * 30, Math.random() * 3, 0, 7); c.fill(); }
        for (let i = 0; i < 26000; i++) { c.fillStyle = `rgba(${Math.random() > 0.5 ? "240,215,165" : "100,72,42"},${0.1 + Math.random() * 0.2})`; c.fillRect(Math.random() * w, Math.random() * h, 1.5 + Math.random() * 2, 1.5 + Math.random() * 2); }
        c.strokeStyle = "rgba(80,56,32,.22)"; c.lineWidth = 9; for (let i = 0; i < 7; i++) { c.beginPath(); let x = Math.random() * w, y = 0; c.moveTo(x, y); for (let j = 0; j < 8; j++) { x += (Math.random() - 0.5) * 80; y += h / 8; c.lineTo(x, y); } c.stroke(); }
      }, 6); K.cevre.kaplama.uygula(taban.material, "toprak"); g.add(taban);
      g.add(citYap(YARI + 1, R.beyaz, R.turuncu));
      const d = [], yesil = [];
      for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2, r = YARI + 9 + (i % 3) * 5; agacL(yesil, Math.cos(a) * r, Math.sin(a) * r, 1.3 + (i % 4) * 0.25); }
      g.add(ag(yesil, false)); ufukDekor(g, YARI + 12, "park");
      for (const [x, z] of [[-26, 24], [26, 24], [-28, -4], [27, -24]]) if (!iki || z < 20) konL(d, x, z);
      for (const [x, z] of [[-10, 26], [-8.2, 27.2], [24, 14]]) if (!iki) K.cevre.varilL(d, x, z, 0x287a9c);
      // konteyner ofisi + vinç
      kutu(d, 0x657579, 28, 1.1, -6, 3.2, 2.2, 7.5); kutu(d, 0x3c4e52, 26.267, 1.4, -6, 0.07, 0.7, 1.6); kutu(d, 0x35484a, 26.267, 1.4, -3.3, 0.07, 0.7, 1.2);
      for (const y of [0.12, 2.12]) kutu(d, 0x827d6e, 26.26, y, -6, 0.16, 0.105, 7.5);
      for (const z of [-9.55, -2.45]) kutu(d, 0x777468, 26.27, 1.1, z, 0.11, 2.11, 0.18);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) kutu(d, 0xa58c58, -29 + sx * .37, 6, -24 + sz * .37, .14, 12, .14);
      for (const z of [-24.31, -23.69]) {
        kutu(d, 0xa18a57, -23, 12.46, z, 14, .14, .14);
        kutu(d, 0x8e794e, -23, 11.89, z, 14, .14, .14);
        for (let i = 0; i < 12; i++) K.cevre.boruL(d, 0x928156, -29.4 + i * 1.04, 11.89 + (i%2?.57:0), z, -28.36 + i * 1.04, 11.89 + (i%2?0:.57), z, 0.053);
      } kutu(d, R.gri, -29, 12.8, -24, 1.4, 1.2, 1.4); silL(d, R.siyah, -17.5, 10, -24, 0.05, 4.3, 0, 0, 6); kutu(d, R.turuncu, -17.5, 7.7, -24, 1.4, 0.6, 1.2);
      for (let i = 0; i < 17; i++) kutu(d, i % 2 ? 0x4e6972 : 0x64808a, 26.34, 1.1, -9.45 + i * 0.43, 0.12, 2.12, 0.09);
      for (const [x, z, s] of (iki ? [[23, -11, 1.15], [23, -13, 1.28]] : [[23, -11, 1.15], [23, -13, 1.28], [-29, 21, 1.3], [-27, 21, 0.94]])) { K.cevre.kasaL(d, x, z, s, z * 0.1); K.cevre.cayirL(d, x + 1.8, z, 0.8); }
      for (let j = 0; j < 8; j++) {
        kutu(d, 0x796650, -29, 0.8 + j * 1.35, -23.58, 0.63, 0.09, 0.13);
        kutu(d, 0xa88747, -29, j * 1.55 + 1, -24.32, 0.59, 1.5, 0.075, 0, 0, j % 2 ? 0.37 : -0.37);
      }
      const taslar=[];
      for(let i=0;i<18;i++){const a=Math.PI*.97+i*.13;
        for(let j=0;j<4;j++){const r=YARI+7+j*4,x=Math.cos(a)*r,z=Math.sin(a)*r;
          taslar.push(p(K.cevre.tasGeo,[0x85817a,0x77746e,0x95928a,0x777670][j],x,j*2.55-1,z,.06,a,.09*j,4.8+j,3+j*.61,5.4+j));}}
      const m=ag(taslar,false,K.cevre.dogal.clone());
      K.cevre.kaplama.uygula(m.material,"kaya","zy");g.add(m,ag(d));
      // kum yığınları: 1 kişide üç yığın, 2 kişide karşı duvarın ortasında tek büyük kum tepesi
      const yer = iki ? [[0, -YARI + 9, 1.6]] : YIGIN.map(([x, z]) => [x, z, 1]);
      yiginlar = yer.map(([x, z, b]) => {
        const m = new THREE.Group();
        m.add(kumYap(4.2, 3.45, 4.2));
        const etek = kumYap(2.2, 0.91, 2.55); etek.position.set(1.95, 0, 1.05); etek.rotation.y = 0.27; m.add(etek);
        m.position.set(x, 0, z); g.add(m);
        return { x, z, r: 4.2 * b, b, kum: 1, m };
      });
      if (iki) {      // köşeler: soldaki oyuncunun alanı sol arka, sağdakinin sağ arka
        alanlar = [alanYap(g, -YARI + 8, YARI - 8, "255,90,90", 5.5), alanYap(g, YARI - 8, YARI - 8, "80,150,255", 5.5)];
        oklar = [okYap(0xd39787), okYap(0x8eb8d0)]; oklar.forEach(o => g.add(o));
      } else dokum = alanYap(g, DOKUM.x, DOKUM.z, "255,210,90", 5);
    }
    const yakin = (a, b, d) => Math.hypot(a.x - b.x, a.z - b.z) < d;
    // kamyon sıradaki yere gelir: ilk gelişte uzaktan (kendi yönünde), sonra döküm alanından
    function kamyonBas(uzak) {
      const t = kamyon[0], s = SLOT[kamyonSira % 3]; kamyonSira++;
      const sx = uzak ? s.x - Math.sin(s.a) * 38 : t.x, sz = uzak ? s.z - Math.cos(s.a) * 38 : t.z;
      Object.assign(t, { durum: "gel", t: 0, yuk: 0, yuk_: 0, sx, sz, hx: s.x, hz: s.z, ha: s.a, v: 0, kaldir: 0, gelSure: Math.max(2.4, Math.hypot(s.x - sx, s.z - sz) / 9) });
      if (uzak) { t.x = sx; t.z = sz; t.a = s.a; }
      t.g.visible = true;
    }
    function yatak(t) { return { x: t.x - Math.sin(t.a), z: t.z - Math.cos(t.a) }; }
    const aciYak = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
    function sahne_(dt) {
      const zm = O.zaman(), ch = iki ? O.oyuncular() : [O.karakter()];
      pl.forEach((s, i) => {
        const k = kep[i]; if (!k) return;
        k.g.position.set(s.x, Math.abs(s.v) > 0.5 ? Math.sin(zm * 22) * 0.012 : 0, s.z); k.g.rotation.y = s.a; K.cevre.tekerDondur(k.g, s.v * dt);
        const th = 0.45 - 1.2 * (s.kepY ?? 1); k.kol.rotation.x = th; const dump = s.bosalt ? 1 : 0; s.dumpA = (s.dumpA || 0) + (dump - (s.dumpA || 0)) * us(dt || 0.016, 8);
        const agiz = s.dolu > 0.03 ? -0.3 : (s.el - 0.45) * -0.9;      // boşken ağız kollara bakar, doluyken kapalı (dökülmez)
        s.agizA = (s.agizA || 0) + (agiz - (s.agizA || 0)) * us(dt || 0.016, 8);
        k.kova.rotation.x = -th - 0.18 + s.agizA + s.dumpA * 1.15; k.kum.visible = s.dolu > 0.03; k.kum.scale.set(0.85, 0.12 + 0.5 * s.dolu, 0.5); k.kum.position.y = -0.38 + 0.14 * s.dolu;
        surucuDurus(ch[i], s, i ? s.D : O.D);
        const o = oklar[i];
        if (o) {      // ok: boşken kum tepesine, doluyken kendi köşesine
          const h = s.dolu > 0.3 ? alanlar[i] : yiginlar[0], a = Math.atan2(h.x - s.x, h.z - s.z);
          o.position.set(s.x, 4.3 + Math.sin(zm * 4 + i) * 0.18, s.z); o.rotation.y = a; o.visible = !bitti && Math.hypot(h.x - s.x, h.z - s.z) > 6;
        }
      });
      for (const t of kamyon) {
        if (!t.g.visible) continue;
        t.g.position.set(t.x, Math.abs(t.v || 0) > 0.5 ? Math.sin(zm * 20) * 0.01 : 0, t.z); t.g.rotation.y = t.a; K.cevre.tekerDondur(t.g, t.v * dt);
        t.kasa.rotation.x = -(t.kaldir || 0) * 0.95; t.yukM.visible = t.yuk_ > 0.03; t.yukM.scale.set(0.95, 0.12 + 0.62 * Math.min(1, t.yuk_ / KAPASITE), 1.6); t.yukM.position.y = -0.1 + 0.3 * Math.min(1, t.yuk_ / KAPASITE);
      }
      for (const a of alanlar.concat(dokum ? [dokum] : [])) { const sc = Math.min(1.25, 0.01 + Math.sqrt(a.yuk_) * 0.32); a.yigin.scale.set(sc, sc, sc); }
      ozel.forEach(f => f(dt));
      blop.ciz();
    }
    function kameralar() {
      if (!iki) { kamAyarla(kam[0], pl[0], 9.5, 6.8, 6, 1.0); O.hPoz.copy(kam[0].poz); O.hBak.copy(kam[0].bak); return; }
      kamAyarla(kam[0], pl[0], 9.5, 6.8, 6, 1.0); kamAyarla(kam[1], pl[1], 9.5, 6.8, 6, 1.0);
      O.hPoz.set((pl[0].x + pl[1].x) / 2, 14, Math.max(pl[0].z, pl[1].z) + 12); O.hBak.set((pl[0].x + pl[1].x) / 2, 0, (pl[0].z + pl[1].z) / 2);
      O.ikiTakip({ x: pl[0].x, z: pl[0].z }, { x: pl[1].x, z: pl[1].z }, { y: 7, geri: 9, ileri: 7, hep: true, bol: true, kameralar: kam });
    }
    const sayi = v => Math.floor(v * 10 + 1e-6) / 10;
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure));
      if (iki) { O.solYaz(AD[0] + " 🏖️ " + sayi(alanlar[0].yuk)); O.sagYaz(AD[1] + " 🏖️ " + sayi(alanlar[1].yuk)); hud("⏱ " + sn + (mesajT > 0 ? "   " + mesaj : "")); }
      else hud(T("Bölüm") + " " + bolum + "   🚛 " + bolumTes + "/" + bolum + "   ⏱ " + sn + "   ⛏️ " + Math.round(pl[0].dolu * 100) + "%" + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function bitir_() {
      if (bitirildi) return; bitirildi = true; O.sesDongu("arabaMotor", 0);
      if (iki) { const a = alanlar[0].yuk, b = alanlar[1].yuk, k = Math.abs(a - b) < 0.05 ? -1 : a > b ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🏖️ " + sayi(a) + "  •  🏖️ " + sayi(b) }); }
      else O.bitir(skor, { baslik: T("Süre doldu!"), satir: T("Bölüm") + " " + bolum + "  •  🚛 " + kamyon.teslim });
    }
    // bir kepçe: sürüş, kepçe yüksekliği (baş), kum alma, dökme (1 kişide kamyona, 2 kişide kendi alanına)
    function kepceGuncelle(L, i, dt) {
      // v5.154: baş hareketi yok. Kepçe kum tepesine değince kendiliğinden iner ve kum alır; dökme yerinin üstünden geçince kendiliğinden döker.
      const bx = L.x + Math.sin(L.a) * 3.0, bz = L.z + Math.cos(L.a) * 3.0;
      const kumda = L.dolu < 1 && yiginlar.some(y => y.kum > 0.08 && Math.hypot(bx - y.x, bz - y.z) < y.r * (0.4 + 0.6 * y.kum) + 1.3);
      const asagi = kumda || L.bosalt;
      L.kepY += ((asagi ? 0 : 1) - L.kepY) * us(dt, 4);
      for (const y of yiginlar) {
        const sc = 0.4 + 0.6 * y.kum;
        if (!asagi || L.kepY > 0.6 || L.bosalt || L.dolu >= 1 || Math.hypot(bx - y.x, bz - y.z) >= y.r * sc + 1.1 || y.kum <= 0.08) continue;
        const miktar = Math.min(1 - L.dolu, dt * 1.65);
        L.dolu += miktar; y.kum -= miktar * (iki ? 0.08 : 0.25);
        L.kazT = (L.kazT || 0) - dt; if (L.kazT <= 0) { L.kazT = 0.26; O.cal("kumKaz", 0.45, 0.9 + Math.random() * 0.2); }
        if (L.dolu >= 1) O.cal("kepceDolu", 0.7);
        if (Math.random() < dt * 15) O.parAt(bx, 0.5, bz, 2, KUM, 2.6, 0.1);
      }
      // dökme yeri: 1 kişide bekleyen kamyonun kasası, 2 kişide kendi köşesi (başka yerde dolu kepçe dökülmez)
      let hx = null, hz = 0, hy = 0, hedef = null;
      if (iki) { const a = alanlar[i]; if (Math.hypot(bx - a.x, bz - a.z) < a.r * (O.Z().kolay?1.25:O.Z().zor?0.82:1)) { hx = a.x + (Math.random() - 0.5) * 1.5; hz = a.z + (Math.random() - 0.5) * 1.5; hy = 0.25; hedef = a; } }
      else { const t = kamyon[0]; if (t.durum === "bekle" && t.yuk < KAPASITE - 0.02) { const yt = yatak(t); if (Math.hypot(bx - yt.x, bz - yt.z) < 4.2) { hx = yt.x; hz = yt.z; hy = 1.55; hedef = t; } } }
      if (!L.bosalt && L.dolu > 0.05 && !kumda && hedef) {
        L.bosalt = true; L.kilitT = 0.6; L.kilit = { x: hx, z: hz };
        const kv = kep[i].kova.getWorldPosition(new THREE.Vector3()), parca = iki ? L.dolu : Math.min(L.dolu, KAPASITE - hedef.yuk), n = 4;
        for (let j = 0; j < n; j++) blop.at(kv.x, Math.max(kv.y, 2.4) + 0.3, kv.z, hx + (Math.random() - 0.5) * 0.6, hy, hz + (Math.random() - 0.5) * 1.2, parca / n, j * 0.16, hedef);
        L.dolu = 0; O.cal("kumDok", 0.6, 0.8);
      }
      if (L.bosalt) {
        L.kilitT -= dt;
        L.v *= Math.exp(-dt * 2);      // dökerken biraz yavaşlar (üstünden geçerken döker, kilitlenmez)
        if (L.kilitT <= 0) L.bosalt = false;
      }
    }
    function kamyonGuncelle(dt) {
      const t = kamyon[0]; t.t += dt;
      if (t.durum === "bekle" && t.yuk >= KAPASITE - 0.02 && !blop.aktif()) {      // doldu: döküm alanına gider
        t.durum = "git"; t.t = 0; kamyon.teslim++; bolumTes++; yukSay += KAPASITE; skorF += 50 + KAPASITE * 15;
        const ha = Math.atan2(DOKUM.x - t.x, DOKUM.z - t.z); t.ga = ha; t.dx = DOKUM.x + Math.sin(ha) * 4.4; t.dz = DOKUM.z + Math.cos(ha) * 4.4;      // arkası alanın üstüne gelecek yer
        O.cal("kazan", 0.8); O.parAt(t.x, 3, t.z, 24, 0xffe066, 6, 0.14);
        if (bolumTes >= bolum) {      // bölüm tamam: sonraki bölümde bir kamyon daha, süre baştan
          skorF += 100 * bolum + Math.round(sure); mesaj = "🏆 " + T("Bölüm") + " " + bolum + " " + T("tamam!"); mesajT = 3; bolum++; bolumTes = 0; sure = SURE1(); O.cal("bolumTamam", 0.85);
        }
      }
      if (t.durum === "gel") {
        const k = Math.min(1, t.t / t.gelSure), e = k * k * (3 - 2 * k), ma = Math.atan2(t.hx - t.sx, t.hz - t.sz);
        const nx = t.sx + (t.hx - t.sx) * e, nz = t.sz + (t.hz - t.sz) * e; t.v = Math.hypot(nx - t.x, nz - t.z) / Math.max(dt, 1e-3); t.x = nx; t.z = nz;
        t.a = aciYak(t.a, k > 0.7 ? t.ha : ma, us(dt, k > 0.7 ? 4 : 5));
        if (k >= 1) { t.durum = "bekle"; t.v = 0; t.a = t.ha; O.cal("kamyonFren", 0.6); }
      } else if (t.durum === "git") {      // döküm alanına sür
        t.a = aciYak(t.a, t.ga, us(dt, 2.5)); const dx = t.dx - t.x, dz = t.dz - t.z, d = Math.hypot(dx, dz);
        t.v = Math.min(9, t.v + dt * 6, d * 1.5 + 0.5); t.x += Math.sin(t.a) * t.v * dt; t.z += Math.cos(t.a) * t.v * dt;
        if (d < 0.6 || t.t > 12) { t.durum = "dok"; t.t = 0; t.v = 0; }
        if (Math.random() < 0.3) O.parAt(t.x - Math.sin(t.a) * 3, 0.4, t.z - Math.cos(t.a) * 3, 2, 0xcdbb98, 2, 0.12);
      } else if (t.durum === "dok") {      // kasa kalkar, kum döküm alanına akar, kasa iner, kamyon sıradaki yere döner
        t.kaldir = t.t < 2.2 ? Math.min(1, t.t / 0.9) : Math.max(0, 1 - (t.t - 2.2) / 0.8);
        if (t.kaldir > 0.7 && t.yuk > 0) { const am = Math.min(t.yuk, dt * 2.4); t.yuk -= am; t.yuk_ = t.yuk; dokum.yuk += am; dokum.yuk_ = dokum.yuk; if (Math.random() < 0.7) O.parAt(t.x - Math.sin(t.a) * 4.6, 1.0, t.z - Math.cos(t.a) * 4.6, 2, KUM, 3, 0.12); t.bosT = (t.bosT || 0) - dt; if (t.bosT <= 0) { O.cal("kumDok", 0.45); t.bosT = 0.45; } }
        if (t.t > 3.1) { t.kaldir = 0; kamyonBas(false); }
      }
    }
    return {
      id: iki ? "kepce2" : "kepce", esi: iki ? "kepce" : undefined, ad: iki ? "Kepçe Yarışı" : "Kepçe Operatörü", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "İkiniz de kepçe sürersiniz. Kepçeyi ortadaki kum tepesine daldırın: kum kendiliğinden alınır. Kendi köşenizin üstünden geçin: kum kendiliğinden dökülür. Ok gideceğiniz yeri gösterir. 2 dakikada çok kum taşıyan kazanır" : "Ayaklarınla sür, yumruklarınla dön. Kepçeyi kuma daldır: kum kendiliğinden alınır. Kamyonun yanına git: kum kendiliğinden kasaya dökülür. Her bölümde bir kamyon daha doldur",
      ogretici: iki ? [
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🚜💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Yumruklarını direksiyon gibi tut ve çevir", a: PZ.direL, b: PZ.direR, efekt: "🚜↪️", sonuc: "" },
        { tr: "Kepçeyi kum tepesine daldır: kum alınır", a: PZ.direL, b: PZ.direR, efekt: "🚜⛏️🏖️", sonuc: "Ok gideceğin yeri gösterir" },
        { tr: "Kendi köşenin üstünden geç: kum dökülür", a: PZ.direL, b: PZ.direR, efekt: "🚜🏖️✨", sonuc: "2 dakikada çok kum taşıyan kazanır" }
      ] : [
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🚜💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Sol ayağını sola aç: araç geri gider", a: PZ.bacKapa, b: PZ.bacSol, efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
        { tr: "Yumruklarını direksiyon gibi tut ve çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Kepçe sağa sola döner" },
        { tr: "Kepçeyi kuma daldır: kum kendiliğinden alınır", a: PZ.direL, b: PZ.direR, efekt: "🚜⛏️🏖️", sonuc: "" },
        { tr: "Kamyonun yanına git: kum kasaya dökülür", a: PZ.direL, b: PZ.direR, efekt: "🚜🚛", sonuc: "3 kepçede kamyon dolup döküm alanına gider" },
        { tr: "1. bölüm 1 kamyon, 2. bölüm 2 kamyon…", a: PZ.direL, b: PZ.direR, efekt: "🚛🚛🏆", sonuc: "Her bölümde süre baştan başlar" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); blop = blopSistemi(grup);
        pl = (iki ? [0, 1] : [0]).map(i => oyuncuYeni(i)); kam = pl.map(() => kamYeni());
        kep = pl.map((s, i) => { const k = kepceYap(iki ? O.boya(i) : R.beyaz); grup.add(k.g); return k; });
        if (!iki) { const t = kamyonYap(0x9a312a); grup.add(t.g); t.g.visible = false; Object.assign(t, { x: 0, z: 0, a: 0, yuk: 0, v: 0, yuk_: 0, kaldir: 0, durum: "bekle", sinir: KAPASITE }); kamyon = [t]; kamyon.teslim = 0; }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        const ch = iki ? O.oyuncular() : [O.karakter()];
        pl.forEach((s, i) => Object.assign(s, { x: iki ? (i ? 12 : -12) : 0, z: iki ? 16 : -14, a: iki ? PI : 0, v: 0, don: 0, el: 0, elH: 0, dolu: 0, bosalt: false, dumpA: 0, kamT: 0, kepY: 1, basE: 0, basAsagi: false, basTab: null, agizA: 0, kilitT: 0, en: { onc: null, e: 0 } }));
        blop.sifirla();
        yiginlar.forEach(y => { y.kum = 1; }); alanlar.forEach(a => { a.yuk = a.yuk_ = 0; }); if (dokum) dokum.yuk = dokum.yuk_ = 0;
        pl.forEach((s, i) => O.karakterTak(ch[i], kep[i].g, 0, 1.0, -0.4, 0.55, PI));
        if (!iki) { const t = kamyon[0]; kamyon.teslim = 0; t.yuk_ = 0; t.kaldir = 0; kamyonSira = 0; kamyonBas(true); }
        bolum = 1; bolumTes = 0; sure = iki ? 120 : SURE1(); skor = 0; skorF = 0; yukSay = 0; bitti = false; bitirildi = false; bitisT = 0; mesaj = ""; mesajT = 0;
        O.fov(62); sahne_(0.016); kameralar(); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); },
      bekle(dt) { sahne_(dt); kameralar(); },
      guncelle(dt) {
        if (bitti) { bitisT += dt; sahne_(dt); kameralar(); if (bitisT > 1.8) bitir_(); return 0; }
        sure -= dt; mesajT = Math.max(0, mesajT - dt);
        pl.forEach(s => { surus(s, dt, { vmax: VKEP, don: 1.6 }, iki); K.alanKay(s, YARI - 2.4, YARI - 2.4, dt); });
        if (iki) { const dx = pl[1].x - pl[0].x, dz = pl[1].z - pl[0].z, d = Math.hypot(dx, dz) || 1, mn = 3.6; if (d < mn) { const it = (mn - d) / 2; pl[0].x -= dx / d * it; pl[0].z -= dz / d * it; pl[1].x += dx / d * it; pl[1].z += dz / d * it; if (Math.abs(pl[0].v) + Math.abs(pl[1].v) > 2.5 && (!pl[0].acT || O.zaman() - pl[0].acT > 0.5)) { pl[0].acT = O.zaman(); O.cal("aracCarp", 0.5); } } }
        else { const t = kamyon[0], L = pl[0], b = yatak(t), dx = L.x - b.x, dz = L.z - b.z, d = Math.hypot(dx, dz) || 1; if (d < 3.1) { L.x = b.x + dx / d * 3.1; L.z = b.z + dz / d * 3.1; L.v *= 0.7; } }
        for (const y of yiginlar) { const sc = 0.4 + 0.6 * y.kum; y.m.scale.set(sc * y.b, (0.3 + 0.7 * sc) * y.b, sc * y.b); y.kum = Math.min(1, y.kum + dt * 0.03); }
        pl.forEach((s, i) => kepceGuncelle(s, i, dt));
        blop.guncelle(dt);
        if (!iki) kamyonGuncelle(dt);
        O.sesDongu("arabaMotor", 0.3, 0.55 + Math.abs(pl[0].v) * 0.05);
        skor = Math.round(skorF); if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); O.durumYaz("⏰ " + T("Süre doldu!")); }
        sahne_(dt); kameralar(); if (!bitti) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) { girdiOku(pl[i], H, dt || 0.033); basOku(pl[i], H); } }); }
        else { girdiOku(pl[0], P, dt || 0.033); basOku(pl[0], P); }
      },
      onizle() {
        this.ac(); const L = pl[0]; L.x = iki ? -4 : -3; L.z = 6; L.a = 0.5; L.el = L.elH = 0.85; L.dolu = 1; L.kepY = 1;
        if (!iki) { const t = kamyon[0]; Object.assign(t, { durum: "bekle", x: -12, z: 12, a: 0, yuk: 2, yuk_: 2 }); t.g.visible = true; L.x = -6.4; L.z = 12; L.a = -PI / 2; L.el = L.elH = 0.9; }
        else { L.x = -6; L.z = -10; L.a = PI * 1.1; const Pp = pl[1]; Pp.x = 14; Pp.z = 20; Pp.a = PI * 0.3; Pp.dolu = 1; alanlar[0].yuk = alanlar[0].yuk_ = 3; alanlar[1].yuk = alanlar[1].yuk_ = 2; }
        for (let i = 0; i < 6; i++) sahne_(0.05); kameralar();
      }
    };
  }
  return [operatorYap(), oyunYap(true)];
}
