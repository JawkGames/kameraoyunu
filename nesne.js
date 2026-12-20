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
  // Icosphere faces are initially duplicated. Weld normals (not vertices/UVs) by matching
  // positions: rough rock silhouettes can keep their contours without a flat triangle mosaic.
  function normalYumusat(geo,oran=1) {
    const poz=geo.attributes.position,norm=geo.attributes.normal;
    const idx=geo.index, count=idx?.count??poz.count, alan=new Map(), keys=[];
    const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),d=new THREE.Vector3();
    const anahtar=(i)=>keys[i]??(keys[i]=[poz.getX(i),poz.getY(i),poz.getZ(i)].map(x=>Math.round(x*1e5)).join("/"));
    for(let i=0;i<count;i+=3){
      const j=idx?idx.getX(i):i,k=idx?idx.getX(i+1):i+1,m=idx?idx.getX(i+2):i+2;
      a.fromBufferAttribute(poz,j);b.fromBufferAttribute(poz,k).sub(a);c.fromBufferAttribute(poz,m).sub(a);d.crossVectors(b,c);
      for(const v of [j,k,m]) {
        const key=anahtar(v);let n=alan.get(key);
        if(!n){n=new THREE.Vector3();alan.set(key,n);}
        n.add(d);
      }
    }
    for(let i=0;i<poz.count;i++){
      const n=alan.get(anahtar(i));if(!n||n.lengthSq()<1e-10)continue;
      a.fromBufferAttribute(norm,i).lerp(b.copy(n).normalize(),oran).normalize();
      norm.setXYZ(i,a.x,a.y,a.z);
    }
    norm.needsUpdate=true;return geo;
  }
  const gri = v => [v, v, v];

  // ---- Temel ortak geometriler (bir kez kurulur) ----
  // Kaya: kırık yassı yüzler, çatlaklarda koyu, liken benekli
  const kayaGeo = tonla(normalYumusat(puruzle(new THREE.IcosahedronGeometry(1, 2), [[0.15,3.1],[0.073,7.3],[0.028,19]]),.86), (x, y, z, nx, ny) => {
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
  const yosunGeo = tonla(normalYumusat(puruzle(new THREE.IcosahedronGeometry(1, 2), [[0.15,6],[0.074,15]]),.91), (x, y, z) => gri(0.7 + 0.4 * gurultu(x * 4, y * 4, z * 4)));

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
  // Ahşap fıçı: şişkin gövde, ayrı tahta (çıta) tonları, demir çemberler, kapak tahtaları
  const ficiGeo = (() => {
    const g = new THREE.CylinderGeometry(1, 1, 1, 28, 8), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = 1 + 0.14 * Math.cos(y * PI); P.setXYZ(i, P.getX(i) * k, y, P.getZ(i) * k); }
    g.computeVertexNormals();
    return tonla(g, (x, y, z) => { const a = Math.atan2(z, x), cita = Math.floor((a + PI) / (PI * 2) * 18); const v = 0.8 + 0.2 * ((cita * 0.618) % 1) + 0.06 * gurultu(x * 3, y * 9, z * 3) - (Math.abs(Math.sin(a * 9)) < 0.06 ? 0.25 : 0); return [v, v * 0.94, v * 0.86]; });
  })();
  function ficiL(l, x, y, z, boy = 0.9, renk = 0x7a5332, yatik = false, ry = 0) {
    const r = boy * 0.36, demir = 0x34363a;
    if (!yatik) {
      l.push(p(ficiGeo, renk, x, y + boy / 2, z, 0, ry, 0, r, boy, r));
      for (const [dy, k] of [[0.08, 1.04], [0.3, 1.12], [0.7, 1.12], [0.92, 1.04]]) l.push(p(sil(28), demir, x, y + boy * dy, z, 0, 0, 0, r * k * 1.01, boy * 0.035, r * k * 1.01));
      for (let i = 0; i < 4; i++) l.push(p(tahtaGeo, new THREE.Color(renk).multiplyScalar(0.85).getHex(), x + (i - 1.5) * r * 0.46, y + boy * 0.985, z, 0, ry, 0, r * 0.44, 0.02, r * 1.75 * Math.sqrt(1 - ((i - 1.5) * 0.46) ** 2)));
    } else {
      l.push(p(ficiGeo, renk, x, y + r * 1.14, z, 0, ry, PI / 2, r, boy, r));
      for (const dy of [-0.42, -0.2, 0.2, 0.42]) { const [ox, oz] = don(boy * dy, 0, ry); l.push(p(sil(28), demir, x + ox, y + r * 1.14, z + oz, 0, ry, PI / 2, r * (Math.abs(dy) > 0.3 ? 1.06 : 1.13), boy * 0.035, r * (Math.abs(dy) > 0.3 ? 1.06 : 1.13))); }
    }
    return boy;
  }
  // Saguaro kaktüsü: oluklu gövde ve kollar, dikenli ton
  const kaktusGeo = (() => {
    const g = new THREE.CylinderGeometry(1, 1, 1, 24, 6), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), a = Math.atan2(z, x), k = 1 - 0.09 * Math.max(0, Math.cos(a * 12)); P.setXYZ(i, x * k, P.getY(i), z * k); }
    g.computeVertexNormals();
    return tonla(g, (x, y, z) => { const a = Math.atan2(z, x), v = 0.86 + 0.18 * Math.cos(a * 12) + 0.05 * gurultu(x * 4, y * 6, z * 4); return [v, v, v * 0.95]; });
  })();
  const kaktusUcGeo = tonla(new THREE.SphereGeometry(1, 24, 8, 0, PI * 2, 0, PI / 2), (x, y, z) => { const a = Math.atan2(z, x), v = 0.86 + 0.18 * Math.cos(a * 12); return [v, v, v * 0.95]; });
  function kaktusL(l, x, z, b = 1, renk = 0x4d6b3a, ry = 0) {
    const r = 0.22 * b, h = 2.1 * b;
    l.push(p(kaktusGeo, renk, x, h / 2, z, 0, ry, 0, r, h, r), p(kaktusUcGeo, renk, x, h, z, 0, ry, 0, r, r * 0.9, r));
    for (const [s, yk, uz] of [[-1, 0.42, 0.62], [1, 0.58, 0.48]]) {
      const kr = r * 0.68, dx = s * r * 2.1, [ox, oz] = don(dx, 0, ry), [mx, mz] = don(s * r * 1.05, 0, ry);
      l.push(p(kaktusGeo, renk, x + mx, h * yk, z + mz, 0, ry, PI / 2, kr, r * 2.1, kr));      // yatay dirsek
      l.push(p(kaktusGeo, renk, x + ox, h * yk + h * uz * 0.5, z + oz, 0, ry, 0, kr, h * uz, kr), p(kaktusUcGeo, renk, x + ox, h * yk + h * uz, z + oz, 0, ry, 0, kr, kr * 0.9, kr));
      l.push(p(kure(12), renk, x + ox, h * yk, z + oz, 0, 0, 0, kr, kr, kr));
    }
  }
  // Kum torbası: şişkin dikdörtgen çuval, dokuma tonu; siperL ile kaydırmalı sıralar
  const torbaGeo = (() => {
    const g = new THREE.SphereGeometry(1, 16, 10), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e); P.setXYZ(i, k(x, 0.55), k(y, 0.8) * (1 - 0.08 * Math.abs(x)), k(z, 0.55)); }
    g.computeVertexNormals();
    return tonla(g, (x, y, z) => { const v = 0.84 + 0.06 * Math.sin(x * 60) * Math.sin(z * 60) + 0.12 * gurultu(x * 3, y * 3, z * 3); return [v, v * 0.97, v * 0.88]; });
  })();
  function siperL(l, x, z, ry = 0, adet = 3, sira = 2, renk = 0xa89670) {
    for (let r = 0; r < sira; r++) for (let k = 0; k < adet - (r % 2); k++) {
      const u = (k - (adet - 1 - (r % 2)) / 2) * 0.56, [ox, oz] = don(u, 0, ry), ton = new THREE.Color(renk).multiplyScalar(0.92 + ((k * 7 + r * 3) % 5) * 0.03).getHex();
      l.push(p(torbaGeo, ton, x + ox, 0.13 + r * 0.24, z + oz, 0, ry + (k % 2 - 0.5) * 0.08, 0, 0.29, 0.13, 0.19));
    }
  }
  // Spor salonu sıçrama kutusu (plyo): kontrplak gövde, koyu kenar bantları, kauçuk üst yüz
  function plyoL(l, x, y, z, b = 0.9, ry = 0, renk = 0xb08c60) {
    const ekle = (r, dx, dy, dz, w, h, d) => { const [ox, oz] = don(dx, dz, ry); l.push(p(tahtaGeo, r, x + ox, y + dy, z + oz, 0, ry, 0, w, h, d)); };
    const kenar = new THREE.Color(renk).multiplyScalar(0.6).getHex();
    ekle(renk, 0, b * 0.5, 0, b, b * 0.97, b * 0.8);
    for (const s of [-1, 1]) { ekle(kenar, s * b * 0.495, b * 0.5, 0, b * 0.03, b * 0.97, b * 0.81); ekle(kenar, 0, b * 0.5, s * b * 0.395, b * 1.01, b * 0.97, b * 0.02); }
    l.push(p(yKutu(b * 0.98, b * 0.04, b * 0.78, b * 0.015), 0x202224, x, y + b * 0.985, z, 0, ry, 0));
    for (const s of [-1, 1]) { const [ox, oz] = don(0, s * b * 0.405, ry); l.push(p(yKutu(b * 0.3, b * 0.09, 0.02, 0.03), 0x161616, x + ox, y + b * 0.72, z + oz, 0, ry, 0)); }      // tutma deliği
    return b;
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

  // Eklemli ahşap insan mankeni (dans eğitmeni, hafıza oyunu): vernikli kayın, bize dönük.
  // Dönüş: { g, kafa, kol: {L:{s,d}, R:{s,d}}, bacak: {L, R} } — L ekranın solundaki (mankenin sağı). Ayak tabanı y=0, boy ≈ 3.
  function mankenYap() {
    const g = new THREE.Group(), kol = {}, bacak = {}, AHSAP = 0xc9a47c, EKLEM = 0xa47f58, KOYU = 0x6e5238;
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0, envMapIntensity: 0.55 });
    const agM = parcalar => { const a = new THREE.Mesh(birlestir(parcalar), mat); a.castShadow = true; a.receiveShadow = true; return a; };
    const uzuv = (r1, r2, boy, y) => p(new THREE.CylinderGeometry(r2, r1, boy, 20, 3), AHSAP, 0, y, 0);
    const kapsul = (r, h) => new THREE.CapsuleGeometry(r, h, 4, 10);
    g.add(agM([
      p(kure(24), AHSAP, 0, 2.02, 0, 0, 0, 0, 0.5, 0.42, 0.27),
      p(new THREE.CylinderGeometry(0.47, 0.3, 0.5, 24), AHSAP, 0, 1.78, 0, 0, 0, 0, 1, 1, 0.56),
      p(kure(16), EKLEM, 0, 1.5, 0, 0, 0, 0, 0.2, 0.15, 0.16),
      p(new THREE.CylinderGeometry(0.28, 0.36, 0.34, 24), AHSAP, 0, 1.3, 0, 0, 0, 0, 1, 1, 0.62),
      p(kure(20), AHSAP, 0, 1.12, 0, 0, 0, 0, 0.38, 0.17, 0.24),
      p(sil(16), EKLEM, 0, 2.48, 0, 0, 0, 0, 0.075, 0.2, 0.075),
      ...[-1, 1].map(s => p(kure(14), EKLEM, s * 0.54, 2.16, 0, 0, 0, 0, 0.12)),
      ...[-1, 1].map(s => p(kure(14), EKLEM, s * 0.21, 1.06, 0, 0, 0, 0, 0.12)),
      p(sil(12), KOYU, 0, 2.02, 0.262, PI / 2, 0, 0, 0.012, 0.01, 0.012)
    ]));
    const kafa = new THREE.Group(); kafa.position.y = 2.56; g.add(kafa);
    kafa.add(agM([p(kure(26), AHSAP, 0, 0.22, 0.02, -0.15, 0, 0, 0.19, 0.27, 0.22)]));
    for (const [y, yon] of [["L", -1], ["R", 1]]) {
      const s = new THREE.Group(), d = new THREE.Group(); s.position.set(yon * 0.6, 2.12, 0); d.position.y = -0.56;
      s.add(agM([uzuv(0.1, 0.085, 0.5, -0.27)]));
      d.add(agM([
        p(kure(12), EKLEM, 0, 0, 0, 0, 0, 0, 0.085),
        uzuv(0.08, 0.06, 0.46, -0.26),
        p(kure(10), EKLEM, 0, -0.51, 0, 0, 0, 0, 0.055),
        p(kure(14), AHSAP, 0, -0.64, 0.01, 0, 0, 0, 0.075, 0.12, 0.04),
        p(kapsul(0.022, 0.08), AHSAP, yon * -0.07, -0.6, 0.03, 0, 0, yon * -0.6)
      ]));
      s.add(d); g.add(s); kol[y] = { s, d };
      const b = new THREE.Group(); b.position.set(yon * 0.21, 1.06, 0);
      b.add(agM([
        uzuv(0.14, 0.1, 0.5, -0.29),
        p(kure(12), EKLEM, 0, -0.56, 0, 0, 0, 0, 0.1),
        uzuv(0.095, 0.07, 0.42, -0.79),
        p(kure(10), EKLEM, 0, -1.0, 0, 0, 0, 0, 0.07),
        p(yKutu(0.13, 0.07, 0.3, 0.03), AHSAP, 0, -1.03, 0.08)
      ]));
      g.add(b); bacak[y] = b;
    }
    return { g, kafa, kol, bacak };
  }

  // ---- Hazır engel / süs geometrileri (önbellekli) ----
  const onbellek = new Map();
  const hazir = (ad, f) => { if (!onbellek.has(ad)) { const l = []; f(l); onbellek.set(ad, birlestir(l, ["sandik","varil","kaya","sutun","kutuk","tasDuvar","kemer"].includes(ad))); } return onbellek.get(ad); };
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
    // Kayak pisti güvenlik çiti: ahşap direkler + turuncu plastik ağ, dibinde kar yığını (kardan adam yerine)
    karCiti: () => hazir("karCiti", l => {
      for (const s of [-1, 1]) l.push(p(kabukGeo, 0x6b5238, s * 0.95, 0.75, 0, 0, s, 0.04 * s, 0.06, 1.5, 0.06));
      for (let j = 0; j < 7; j++) l.push(p(sil(6), 0xd25a22, 0, 0.32 + j * 0.15 + Math.sin(j) * 0.01, 0.02, 0, 0, PI / 2, 0.016, 1.9, 0.016));
      for (let i = 0; i < 13; i++) l.push(p(sil(6), 0xd25a22, -0.9 + i * 0.15, 0.78, 0.02, 0, 0, 0, 0.014, 0.95, 0.014));
      for (let i = 0; i < 4; i++) l.push(p(kure(10), 0xf1f4f7, -0.9 + i * 0.6, 0.06, 0.05, 0, i, 0, 0.55, 0.22 + (i % 2) * 0.06, 0.4));
    }),
    sandikYigin: () => hazir("sandikYigin", l => { sandikL(l, 0, 0, 0, 1.2, 0.2); sandikL(l, 1.3, 0, 0.1, 1.2, -0.1, 0x7a5d3e); sandikL(l, 0.6, 1.2, 0.05, 1.1, 0.4); varilL(l, -1.0, 0, 0.6, 0x3d5a35); })
  };

  return { GEO, tonla, puruzle, normalYumusat, gurultu, kayaGeo, tasBlokGeo, kabukGeo, tahtaGeo, yosunGeo, sandikL, varilL, kayaL, kutukL, tasDuvarL, sutunL, egreltiL, ficiL, kaktusL, siperL, plyoL, mankenYap };
}
