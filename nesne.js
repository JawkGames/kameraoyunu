// Kamera Oyunu — ORTAK GERÇEKÇİ NESNE KÜTÜPHANESİ
// Bütün oyunların kullandığı eşyalar ve doğa parçaları burada tek kez tanımlanır (ahşap sandık, varil, kaya, kütük, taş duvar,
// yıkık sütun, taş kemer, eğrelti otu...). Aynı türden iki ayrı çizim olmaz: oyunlar bu kütüphaneden alır.
// Yalnız temel araçlara (THREE, p, birlestir, kure, sil, yKutu) ihtiyaç duyar; O (ortak motor) kurulmadan da kullanılabilir.
'use strict';

export function nesneKur(A) {
  const { THREE, p, birlestir, kure, sil, yKutu } = A;
  const PI = Math.PI;

  // ---- Doğal yüzey araçları ----
  // Gürültü (hızlı, tohumsuz; konuma bağlı olduğu için her açılışta aynı)
  const gurultu = (x, y, z) => 0.5 + 0.25 * Math.sin(x * 12.9 + y * 7.3 + z * 4.1) * Math.cos(x * 5.7 - z * 9.1 + y * 3.3)
    + 0.25 * Math.sin(x * 31.7 - y * 23.1 + z * 17.9) * Math.cos(z * 27.3 + x * 11.1);
  // Geometriye pişmiş ton (birlestir renkle çarpar: userData.ton)
  function tonla(geo, f) {
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const P = geo.attributes.position, N = geo.attributes.normal, c = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) {
      const k = f(P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i));
      c[i * 3] = k[0]; c[i * 3 + 1] = k[1]; c[i * 3 + 2] = k[2];
    }
    geo.setAttribute("color", new THREE.BufferAttribute(c, 3));
    geo.userData.ton = true;
    return geo;
  }
  // Pürüzlü yüzey: merkezden dışa, katmanlı sinüs gürültüsüyle (kaya, yaprak, toprak)
  function puruzle(geo, katlar) {
    const konum = geo.attributes.position;
    for (let i = 0; i < konum.count; i++) {
      const x = konum.getX(i), y = konum.getY(i), z = konum.getZ(i);
      let r = 1;
      for (const [g, f] of katlar) r += g * Math.sin(f * x + 0.7 * f * z + 1.3) * Math.cos(1.1 * f * y - 0.6 * f * z);
      konum.setXYZ(i, x * r, y * r, z * r);
    }
    geo.computeVertexNormals();
    return geo;
  }
  const gri = v => [v, v, v];

  // ---- Temel ortak geometriler (bir kez kurulur) ----
  // Kaya: kırık yassı yüzler, çatlaklarda koyu, liken benekli
  const kayaGeo = tonla(puruzle(new THREE.IcosahedronGeometry(1, 2), [[0.16, 3.1], [0.08, 7.3], [0.03, 19]]), (x, y, z, nx, ny) => {
    const g = gurultu(x * 1.7, y * 1.7, z * 1.7), v = (0.66 + 0.42 * g) * (0.88 + 0.12 * Math.max(0, ny)), liken = g > 0.82 ? 1 : 0;
    return [v * (1 + 0.05 * liken), v * (1 + 0.1 * liken), v * (0.97 - 0.05 * liken)];
  });
  // Kesme taş (duvar, sütun, kemer): hafif pürüzlü kutu, kenarları kırık
  const tasBlokGeo = tonla(puruzle(new THREE.BoxGeometry(1, 1, 1, 4, 4, 4), [[0.035, 5], [0.02, 13]]), (x, y, z) => gri(0.78 + 0.3 * gurultu(x * 3, y * 3, z * 3)));
  // Ağaç kabuğu silindiri: boyuna oluklar, düğüm lekeleri
  const kabukGeo = (() => {
    const g = new THREE.CylinderGeometry(1, 1, 1, 18, 8, true), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x);
      const r = 1 + 0.06 * Math.sin(a * 9 + y * 2) + 0.03 * Math.sin(a * 23 - y * 5);
      P.setXYZ(i, x * r, y, z * r);
    }
    g.computeVertexNormals();
    return tonla(g, (x, y, z) => { const a = Math.atan2(z, x), v = 0.72 + 0.22 * Math.max(0, Math.sin(a * 9 + y * 2)) + 0.12 * gurultu(x * 3, y * 4, z * 3); return [v, v * 0.97, v * 0.93]; });
  })();
  // Kesik kütük yüzü: yıllık halkalar (ton olarak)
  const kesitGeo = tonla(new THREE.CylinderGeometry(1, 1, 0.02, 24, 6), (x, y, z) => { const r = Math.hypot(x, z), v = 0.82 + 0.16 * Math.sin(r * 34) * (1 - r * 0.3) - (r > 0.9 ? 0.35 : 0); return [v, v * 0.93, v * 0.82]; });
  // Ahşap tahta: liflere boyuna ton
  const tahtaGeo = tonla(new THREE.BoxGeometry(1, 1, 1, 1, 1, 6), (x, y, z) => { const v = 0.78 + 0.16 * Math.sin(z * 9 + x * 31) * Math.sin(z * 3.3) + 0.08 * gurultu(x * 5, y * 5, z * 2); return [v, v * 0.96, v * 0.9]; });
  // Yosun / toprak tutamı
  const yosunGeo = tonla(puruzle(new THREE.IcosahedronGeometry(1, 1), [[0.18, 6], [0.08, 15]]), (x, y, z) => gri(0.7 + 0.4 * gurultu(x * 4, y * 4, z * 4)));

  // Döndürülmüş koordinat yardımcısı
  const don = (x, z, a) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)];

  // ---- Parça yazıcılar (liste l'ye ekler; birleşik geometri tek çizim çağrısı) ----
  // Ahşap sandık: çerçeve çıtaları, yatay tahtalar, çapraz destek, köşe sacı
  function sandikL(l, x, y, z, b = 1.2, ry = 0, renk = 0x8a6a48) {
    const ekle = (r, dx, dy, dz, w, h, d, rz = 0, rx = 0) => { const [ox, oz] = don(dx, dz, ry); l.push(p(tahtaGeo, r, x + ox, y + dy, z + oz, rx, ry, rz, w, h, d)); };
    const k = new THREE.Color(renk), koyu = k.clone().multiplyScalar(0.72).getHex(), acik = k.clone().multiplyScalar(1.08).getHex();
    ekle(koyu, 0, b / 2, 0, b * 0.96, b * 0.96, b * 0.96);      // iç gövde
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {      // ön/arka ve yan yatay tahtalar
        const yy = b * (0.13 + i * 0.245);
        ekle(i % 2 ? renk : acik, 0, yy, s * b * 0.49, b * 0.98, b * 0.21, b * 0.04);
        ekle(i % 2 ? acik : renk, s * b * 0.49, yy, 0, b * 0.04, b * 0.21, b * 0.98);
      }
      ekle(koyu, 0, b / 2, s * b * 0.515, b * 1.25, b * 0.12, b * 0.03, s * 0.78);      // çapraz destek
      ekle(koyu, s * b * 0.515, b / 2, 0, b * 0.03, b * 0.12, b * 1.25, 0, s * 0.78);
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      ekle(koyu, sx * b * 0.47, b / 2, sz * b * 0.47, b * 0.1, b, b * 0.1);      // köşe dikmeleri
      ekle(0x5d6064, sx * b * 0.49, b * 0.97, sz * b * 0.49, b * 0.12, b * 0.05, b * 0.12);      // köşe sacı
    }
    for (let i = 0; i < 5; i++) ekle(i % 2 ? renk : acik, (i - 2) * b * 0.195, b * 0.99, 0, b * 0.18, b * 0.04, b * 0.98);      // kapak
  }
  // Çelik varil: kaburgalar, üst kapak ağzı, pas ve boya aşınması (ton)
  const varilGovdeGeo = tonla(new THREE.CylinderGeometry(1, 1, 1, 24, 10), (x, y, z) => { const a = Math.atan2(z, x), pas = Math.max(0, gurultu(x * 3, y * 4, z * 3) - 0.62) * 2.2; return [1 - 0.25 * pas, 1 - 0.42 * pas, 1 - 0.6 * pas].map(v => v * (0.85 + 0.15 * Math.cos(a * 2))); });
  function varilL(l, x, y, z, renk = 0x2f4f7a, s = 1, yatik = false, ry = 0) {
    const r = 0.3 * s, h = 0.88 * s;
    if (!yatik) {
      l.push(p(varilGovdeGeo, renk, x, y + h / 2, z, 0, ry, 0, r, h, r));
      for (const dy of [0.04, 0.33, 0.66, 0.97]) l.push(p(sil(24), new THREE.Color(renk).multiplyScalar(0.8).getHex(), x, y + h * dy, z, 0, 0, 0, r * 1.035, 0.035 * s, r * 1.035));
      l.push(p(sil(20), 0x3c3e40, x, y + h + 0.005, z, 0, 0, 0, r * 0.94, 0.01, r * 0.94), p(sil(10), 0x55585b, x + r * 0.5, y + h + 0.02, z, 0, 0, 0, r * 0.13, 0.03, r * 0.13));
    } else {
      const [cx, cz] = [x, z];
      l.push(p(varilGovdeGeo, renk, cx, y + r, cz, 0, ry, PI / 2, r, h, r));
      for (const dy of [-0.46, -0.17, 0.17, 0.46]) { const [ox, oz] = don(h * dy, 0, ry); l.push(p(sil(24), new THREE.Color(renk).multiplyScalar(0.8).getHex(), cx + ox, y + r, cz + oz, 0, ry, PI / 2, r * 1.035, 0.035 * s, r * 1.035)); }
    }
  }
  // Kaya (tekil): boy, en, derinlik ölçüleri ayrı; üstte isteğe bağlı yosun
  function kayaL(l, x, y, z, sx, sy = sx * 0.7, sz = sx * 0.85, renk = 0x7c776e, yosun = true, ry = 0) {
    l.push(p(kayaGeo, renk, x, y + sy * 0.78, z, 0.2, ry, 0.1, sx, sy, sz));
    if (yosun) l.push(p(yosunGeo, 0x4c5a36, x - sx * 0.12, y + sy * 1.55, z, 0, ry, 0, sx * 0.5, sy * 0.14, sz * 0.5));
  }
  // Kütük: kabuklu gövde, kesik uçlarda yıllık halkalar, dal kökleri, yosun
  function kutukL(l, x, y, z, boy, r, ry = 0, renk = 0x5a4532) {
    const [ex, ez] = don(boy / 2, 0, ry);
    l.push(p(kabukGeo, renk, x, y + r, z, 0, ry, PI / 2, r, boy, r));
    for (const s of [-1, 1]) l.push(p(kesitGeo, 0xb08a5e, x + s * ex * 1.0, y + r, z + s * ez * 1.0, 0, ry, PI / 2, r * 0.94, 1, r * 0.94));
    for (const [t, a, uz] of [[-0.25, 0.9, 0.5], [0.18, -1.1, 0.4], [0.36, 2.2, 0.35]]) {
      const [ox, oz] = don(boy * t, 0, ry), dx = Math.cos(a) * r, dy = Math.sin(a) * r;
      l.push(p(kabukGeo, renk, x + ox + Math.sin(ry) * dx * 0.2, y + r + dy * 1.1, z + oz, a, ry, 0.4, r * 0.18, uz * r * 2, r * 0.18));
    }
    l.push(p(yosunGeo, 0x4a5a33, x, y + r * 1.9, z, 0, ry, 0, boy * 0.18, r * 0.12, r * 0.6));
  }
  // Kuru taş duvar: sıra sıra düzensiz taşlar
  function tasDuvarL(l, x, z, en, yuk = 0.7, ry = 0) {
    const sira = Math.max(2, Math.round(yuk / 0.24));
    let t = 7;
    const r = () => (t = (t * 16807) % 2147483647) / 2147483647;
    for (let j = 0; j < sira; j++) {
      let u = -en / 2 + (j % 2) * 0.2;
      while (u < en / 2) {
        const w = 0.35 + r() * 0.45, h = yuk / sira * (0.9 + r() * 0.25), d = 0.42 + r() * 0.12;
        const [ox, oz] = don(Math.min(u + w / 2, en / 2 - 0.1), (r() - 0.5) * 0.06, ry);
        l.push(p(tasBlokGeo, [0x8a857b, 0x7b766d, 0x958f84, 0x6f6b63][Math.floor(r() * 4)], x + ox, (j + 0.5) * yuk / sira, z + oz, (r() - 0.5) * 0.08, ry + (r() - 0.5) * 0.1, (r() - 0.5) * 0.08, w, h, d));
        u += w + 0.02;
      }
    }
    for (let i = 0; i < en / 0.9; i++) { const [ox, oz] = don(-en / 2 + 0.45 + i * 0.9, 0, ry); l.push(p(yosunGeo, 0x4b5a35, x + ox, yuk + 0.02, z + oz, 0, i, 0, 0.32, 0.06, 0.24)); }
  }
  // Yıkık taş sütun: kaide, oluklu gövde parçası, kırık üst, devrik başlık parçası
  const olukluGeo = (() => {
    const g = new THREE.CylinderGeometry(1, 1.04, 1, 32, 6), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), a = Math.atan2(z, x), r = 1 - 0.05 * Math.max(0, Math.cos(a * 16)); P.setXYZ(i, x * r, P.getY(i), z * r); }
    g.computeVertexNormals();
    return tonla(g, (x, y, z) => gri(0.78 + 0.3 * gurultu(x * 2, y * 2, z * 2)));
  })();
  function sutunL(l, x, z, yuk = 1.9, renk = 0xb4ab98) {
    l.push(p(tasBlokGeo, renk, x, 0.15, z, 0, 0.1, 0, 1.15, 0.3, 1.15), p(tasBlokGeo, renk, x, 0.38, z, 0, -0.05, 0, 0.92, 0.18, 0.92));
    l.push(p(olukluGeo, renk, x, 0.47 + yuk * 0.38, z, 0, 0, 0.03, 0.36, yuk * 0.76, 0.36));
    l.push(p(kayaGeo, renk, x + 0.05, 0.47 + yuk * 0.78, z, 0.4, 0.3, 0.2, 0.36, 0.16, 0.34));      // kırık üst
    l.push(p(tasBlokGeo, renk, x + 0.75, 0.2, z + 0.35, 0.1, 0.6, 0.25, 0.7, 0.32, 0.55));        // devrik başlık parçası
    l.push(p(yosunGeo, 0x4b5a35, x, 0.47, z, 0, 0, 0, 0.45, 0.07, 0.45));
  }
  // Eğrelti otu: yere yayılan uzun yapraklar (orman tabanı)
  const egreltiYaprakGeo = (() => {
    const g = new THREE.PlaneGeometry(1, 0.22, 8, 1), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i) + 0.5, y = P.getY(i); P.setXYZ(i, x, Math.sin(x * PI * 0.9) * 0.35 - x * x * 0.25, y * (1 - x * 0.85) + Math.sin(x * 40) * 0.02 * (1 - x)); }
    g.computeVertexNormals();
    return tonla(g, (x) => { const v = 0.75 + 0.35 * x; return [v * 0.95, v, v * 0.9]; });
  })();
  function egreltiL(l, x, z, s = 1, renk = 0x3d5a2c, y = 0) {
    for (let i = 0; i < 9; i++) { const a = i * 0.698 + x; l.push(p(egreltiYaprakGeo, renk, x, y + 0.03 * s, z, -0.35 - (i % 3) * 0.12, a, 0, s * (0.75 + (i % 3) * 0.15), s, s)); }
  }

  // ---- Hazır engel / süs geometrileri (önbellekli) ----
  const onbellek = new Map();
  const hazir = (ad, f) => { if (!onbellek.has(ad)) { const l = []; f(l); onbellek.set(ad, birlestir(l)); } return onbellek.get(ad); };
  const GEO = {
    // Koşu yolu: şerit kapatan engeller (yaklaşık 1.6 en, 1.5-2 boy)
    sandik: () => hazir("sandik", l => { sandikL(l, -0.05, 0, 0, 1.25, 0.12); sandikL(l, 0.08, 1.25, 0.05, 0.85, -0.35, 0x7a5d3e); }),
    varil: () => hazir("varil", l => { varilL(l, -0.34, 0, -0.2, 0x2f4f7a); varilL(l, 0.36, 0, -0.12, 0x7a2b22); varilL(l, 0.02, 0, 0.38, 0x3d5a35); varilL(l, 0.0, 0.88, -0.05, 0x7a2b22, 1, false, 0.6); }),
    kaya: () => hazir("kaya", l => { kayaL(l, 0, 0, 0, 0.95, 0.85, 0.85, 0x7a756c); kayaL(l, 0.65, 0, 0.35, 0.45, 0.35, 0.4, 0x6e6a62, false); }),
    sutun: () => hazir("sutun", l => sutunL(l, 0, 0, 1.9)),
    // Boydan boya alçak (zıplanır, ~6.5 en, ~0.75 boy)
    kutuk: () => hazir("kutuk", l => { kutukL(l, 0, 0, 0, 6.6, 0.36, 0.02); kayaL(l, -3.4, 0, 0.3, 0.4, 0.3, 0.35); }),
    tasDuvar: () => hazir("tasDuvar", l => tasDuvarL(l, 0, 0, 6.4, 0.72)),
    // Boydan boya yüksek (altından eğilinir: alt kenar ≥ 1.58)
    kemer: () => hazir("kemer", l => {
      for (const s of [-1, 1]) {
        for (let j = 0; j < 5; j++) l.push(p(tasBlokGeo, [0x9a9282, 0x8a8375][j % 2], s * 3.2, 0.22 + j * 0.42, (j % 2) * 0.04, 0, j * 0.07, 0, 0.82 - j * 0.03, 0.42, 0.78));
        l.push(p(yosunGeo, 0x4b5a35, s * 3.2, 2.12, 0, 0, 0, 0, 0.45, 0.08, 0.42));
      }
      kutukL(l, 0, 1.6, 0, 7.2, 0.33, 0.0);      // iki taş ayağa yaslanmış devrik ağaç gövdesi (alt kenarı 1.6)
      for (let i = 0; i < 6; i++) l.push(p(yosunGeo, 0x3e5a2c, -2.5 + i, 2.25, (i % 2 - 0.5) * 0.2, 0, i, 0, 0.35, 0.09, 0.3));
    }),
    // Kenar süsleri
    kayaGrup: () => hazir("kayaGrup", l => { kayaL(l, 0, 0, 0, 1.2, 0.9, 1.0); kayaL(l, 1.1, 0, 0.5, 0.6, 0.45, 0.5, 0x6a665e); kayaL(l, -0.9, 0, 0.6, 0.45, 0.3, 0.4, 0x837d72, false); egreltiL(l, 0.4, -0.9, 0.9); }),
    egrelti: () => hazir("egrelti", l => { egreltiL(l, 0, 0, 1.1); egreltiL(l, 0.9, 0.5, 0.8, 0x456632); egreltiL(l, -0.7, 0.6, 0.7); }),
    devrikKutuk: () => hazir("devrikKutuk", l => { kutukL(l, 0, 0, 0, 3.2, 0.42, 0.4); egreltiL(l, 1.2, 0.8, 0.8); }),
    harabe: () => hazir("harabe", l => { sutunL(l, 0, 0, 2.6); tasDuvarL(l, 1.6, 0.4, 2.2, 0.9, 0.3); }),
    sandikYigin: () => hazir("sandikYigin", l => { sandikL(l, 0, 0, 0, 1.2, 0.2); sandikL(l, 1.3, 0, 0.1, 1.2, -0.1, 0x7a5d3e); sandikL(l, 0.6, 1.2, 0.05, 1.1, 0.4); varilL(l, -1.0, 0, 0.6, 0x3d5a35); })
  };

  return { GEO, tonla, puruzle, gurultu, kayaGeo, tasBlokGeo, kabukGeo, tahtaGeo, yosunGeo, sandikL, varilL, kayaL, kutukL, tasDuvarL, sutunL, egreltiL };
}
