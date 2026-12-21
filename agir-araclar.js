// Yol trafiğinin ağır araçları: kapalı kasa kamyon, tır (çekici + dorse), şehirlerarası otobüs.
// Hepsi aynı parça kitini (yuvarlatılmış kabin O.govde, ortak lastik/jant, ışık, cam, krom) paylaşır; araç başına
// bir prototip kurulur, trafik .clone() ile çoğaltır. Ön yüz -z yönündedir (araçlar oyuncuya doğru gelir gibi
// değil, oyuncuyla aynı yöne gider: arkaları oyuncuya döner). userData.bx / bz çarpışma yarı en / yarı boyudur.
export default function agirAraclarKur(O) {
  const { THREE, PI, p, birlestir } = O;
  const fizik = (renk, o = {}) => new THREE.MeshPhysicalMaterial({ color: renk, metalness: 0.35, roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: 1, ...o });
  const M = {
    cam: new THREE.MeshPhysicalMaterial({ color: 0x0a0e12, metalness: 0.2, roughness: 0.05, clearcoat: 1, envMapIntensity: 1.3 }),
    siyah: new THREE.MeshStandardMaterial({ color: 0x1a1c1f, roughness: 0.72, metalness: 0.1 }),
    sasi: new THREE.MeshStandardMaterial({ color: 0x24272a, roughness: 0.6, metalness: 0.45 }),
    krom: new THREE.MeshStandardMaterial({ color: 0xd3d6da, roughness: 0.18, metalness: 1, envMapIntensity: 1.3 }),
    lastik: new THREE.MeshStandardMaterial({ color: 0x1f2022, roughness: 0.93 }),
    jant: new THREE.MeshStandardMaterial({ color: 0xb6bcc2, roughness: 0.34, metalness: 0.9 }),
    stop: new THREE.MeshBasicMaterial({ color: 0xff2a1c, toneMapped: false }),
    sinyal: new THREE.MeshBasicMaterial({ color: 0xffa23a, toneMapped: false }),
    far: new THREE.MeshBasicMaterial({ color: 0xf0f4ff, toneMapped: false })
  };
  O.triplanarPbrUygula?.(M.sasi, { olcek: 1.6, ton: 0.12, puruz: 0.2, kabarti: 0.02, ao: 0.12, anahtar: "agirSasi" });
  const boyalar = new Map();
  const boya = renk => { if (!boyalar.has(renk)) { const m = fizik(renk); O.triplanarPbrUygula?.(m, { olcek: 2.6, ton: 0.05, puruz: 0.1, kabarti: 0.006, ao: 0.1, anahtar: "agirBoya" }); boyalar.set(renk, m); } return boyalar.get(renk); };
  const kasaM = new Map();
  const kasa = renk => { if (!kasaM.has(renk)) { const m = new THREE.MeshStandardMaterial({ color: renk, roughness: 0.55, metalness: 0.25 }); O.triplanarPbrUygula?.(m, { olcek: 1.2, ton: 0.12, puruz: 0.22, kabarti: 0.012, ao: 0.16, anahtar: "kasaPanel" }); kasaM.set(renk, m); } return kasaM.get(renk); };
  const kutu = (en, boy, der, r = 0.03) => new THREE.BoxGeometry(en, boy, der).translate(0, 0, 0);

  // Ortak tekerlek: kauçuk lastik (torna profili) + çelik jant; çift teker iki kopya yan yana
  const TEK = new Map();
  function tekerGeo(r) {
    if (TEK.has(r)) return TEK.get(r);
    const w = r * 0.62, pr = [[r * 0.6, -w / 2], [r * 0.86, -w / 2], [r, -w / 2 + 0.05], [r, w / 2 - 0.05], [r * 0.86, w / 2], [r * 0.6, w / 2]];
    const g = {
      lastik: new THREE.LatheGeometry(pr.map(([a, b]) => new THREE.Vector2(a, b)), 26).rotateZ(PI / 2),
      jant: birlestir([p(new THREE.CylinderGeometry(r * 0.6, r * 0.6, w * 0.92, 20, 1, true).rotateZ(PI / 2), 0xb6bcc2, 0, 0, 0),
        p(new THREE.CylinderGeometry(r * 0.56, r * 0.56, 0.03, 20).rotateZ(PI / 2), 0x9ea4aa, w * 0.38, 0, 0),
        ...Array.from({ length: 8 }, (_, i) => p(new THREE.CylinderGeometry(0.025, 0.025, 0.04, 6).rotateZ(PI / 2), 0x7a7f84, w * 0.42, Math.cos(i * PI / 4) * r * 0.32, Math.sin(i * PI / 4) * r * 0.32)),
        p(new THREE.CylinderGeometry(r * 0.16, r * 0.18, 0.08, 12).rotateZ(PI / 2), 0x8d9298, w * 0.45, 0, 0)]),
      w
    };
    TEK.set(r, g); return g;
  }
  function teker(g, x, z, r, cift = false) {
    const T = tekerGeo(r);
    for (const k of cift ? [0, 1] : [0]) {
      const s = Math.sign(x), ox = x - s * k * (T.w + 0.02);
      const l = new THREE.Mesh(T.lastik, M.lastik); l.position.set(ox, r, z); l.castShadow = true; g.add(l);
      if (k === 0) { const j = new THREE.Mesh(T.jant, M.jant); j.position.set(ox, r, z); j.scale.x = s; g.add(j); }
    }
  }
  const ekle = (g, geo, mat, x = 0, y = 0, z = 0, golge = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = golge; m.receiveShadow = true; g.add(m); return m; };
  // Yuvarlatılmış kabin (öne doğru hafif eğik, köşeleri yumuşak), ön cam, ızgara, tampon, farlar, aynalar
  function kabin(g, renk, { en = 2.3, boy = 2.2, yuk = 2.2, y0 = 0.95, z0 = -3.4, egim = 0.18 } = {}) {
    const w = en / 2, h = yuk / 2, yc = y0 + h;
    const govde = O.govde([{ z: z0, w: w * 0.94, h: h * 0.9, y: yc - 0.05, n: 3.2 }, { z: z0 + 0.12, w, h, y: yc, n: 4 }, { z: z0 + boy - 0.1, w, h, y: yc, n: 4.5 }, { z: z0 + boy, w: w * 0.96, h: h * 0.96, y: yc, n: 4 }], { n: 4, adim: 18, seg: 28 });
    ekle(g, govde, boya(renk));
    // ön cam: kabinin önünde hafif geriye yatık koyu cam ve siyah çerçeve
    const cam = ekle(g, kutu(en * 0.86, yuk * 0.38, 0.04), M.cam, 0, yc + h * 0.38, z0 - 0.015, false); cam.rotation.x = -egim;
    ekle(g, kutu(en * 0.9, yuk * 0.42, 0.03), M.siyah, 0, yc + h * 0.38, z0 + 0.005).rotation.x = -egim;
    for (const s of [-1, 1]) {
      ekle(g, kutu(0.03, yuk * 0.3, boy * 0.5), M.cam, s * (w + 0.005), yc + h * 0.4, z0 + boy * 0.32, false);
      // ayna kolu ve büyük kamyon aynası
      ekle(g, new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6).rotateZ(PI / 2), M.siyah, s * (w + 0.22), yc + h * 0.45, z0 + 0.25);
      ekle(g, kutu(0.06, 0.42, 0.2), M.siyah, s * (w + 0.45), yc + h * 0.35, z0 + 0.25);
      // farlar, sinyal, basamak
      ekle(g, kutu(0.38, 0.16, 0.04), M.krom, s * (w - 0.32), y0 + 0.28, z0 - 0.02);
      ekle(g, kutu(0.34, 0.12, 0.04), M.far, s * (w - 0.32), y0 + 0.28, z0 - 0.04, false);
      ekle(g, kutu(0.12, 0.08, 0.04), M.sinyal, s * (w - 0.08), y0 + 0.28, z0 - 0.03, false);
      ekle(g, kutu(0.35, 0.05, 0.3), M.siyah, s * (w - 0.2), y0 - 0.25, z0 + 0.55);
    }
    // ızgara (yatay çıtalar) ve tampon
    for (let i = 0; i < 5; i++) ekle(g, kutu(en * 0.5, 0.04, 0.04), M.krom, 0, y0 + 0.18 + i * 0.1, z0 - 0.03, false);
    ekle(g, kutu(en * 1.0, 0.26, 0.22), M.siyah, 0, y0 - 0.12, z0 - 0.06);
    // tavan lambaları
    for (const x of [-0.5, 0, 0.5]) ekle(g, kutu(0.12, 0.05, 0.06), M.sinyal, x, y0 + yuk - 0.02, z0 + 0.1, false);
    return { w, yc };
  }
  // Uzun kasa: yan nervürler, arka kapılar, stop lambaları, yan kızaklar (alt koruma)
  function kasaKur(g, renk, { en = 2.45, yuk = 2.6, z0, z1, y0 = 1.1, kapi = true }) {
    const boy = z1 - z0, zc = (z0 + z1) / 2, w = en / 2;
    ekle(g, kutu(en, yuk, boy), kasa(renk), 0, y0 + yuk / 2, zc);
    const ribs = [];
    for (let z = z0 + 0.4; z < z1 - 0.2; z += 0.55) for (const s of [-1, 1]) ribs.push(p(kutu(0.04, yuk * 0.96, 0.06), 0, s * (w + 0.015), y0 + yuk / 2, z));
    ribs.push(p(kutu(en + 0.04, 0.06, boy + 0.02), 0, 0, y0 + yuk, zc), p(kutu(en + 0.04, 0.08, boy + 0.02), 0, 0, y0, zc));
    ekle(g, birlestir(ribs), M.sasi);
    if (kapi) {
      ekle(g, kutu(0.03, yuk * 0.94, 0.03), M.siyah, 0, y0 + yuk / 2, z1 + 0.01, false);
      for (const s of [-1, 1]) for (const y of [0.25, 0.75]) ekle(g, kutu(0.03, 0.03, 0.06), M.krom, s * 0.12, y0 + yuk * y, z1 + 0.03, false);
      for (const s of [-1, 1]) ekle(g, kutu(0.05, yuk * 0.92, 0.04), M.krom, s * 0.55, y0 + yuk / 2, z1 + 0.02, false);
    }
    for (const s of [-1, 1]) {
      ekle(g, kutu(0.32, 0.14, 0.04), M.stop, s * (w - 0.3), y0 - 0.15, z1 + 0.02, false);
      ekle(g, kutu(0.1, 0.14, 0.04), M.sinyal, s * (w - 0.55), y0 - 0.15, z1 + 0.02, false);
      ekle(g, kutu(0.06, 0.18, boy * 0.55), M.sasi, s * (w - 0.08), y0 - 0.2, zc);
    }
    ekle(g, kutu(en - 0.1, 0.14, 0.12), M.sasi, 0, y0 - 0.3, z1 - 0.05);
  }
  const sasiKur = (g, z0, z1, y = 0.75) => { for (const s of [-1, 1]) ekle(g, kutu(0.16, 0.24, z1 - z0), M.sasi, s * 0.5, y, (z0 + z1) / 2); };

  // ---- Kapalı kasa kamyon (≈ 7.4 m) ----
  function kamyon(renk = 0xd9d8d2, kasaRenk = 0xc4c6c4) {
    const g = new THREE.Group();
    sasiKur(g, -3.3, 3.6, 0.72);
    kabin(g, renk, { en: 2.25, boy: 1.9, yuk: 1.95, y0: 0.95, z0: -3.65 });
    kasaKur(g, kasaRenk, { en: 2.45, yuk: 2.55, z0: -1.55, z1: 3.75, y0: 1.08 });
    teker(g, -1.0, -2.85, 0.48); teker(g, 1.0, -2.85, 0.48);
    teker(g, -1.0, 2.3, 0.48, true); teker(g, 1.0, 2.3, 0.48, true);
    g.userData = { bx: 1.3, bz: 3.75 };
    return g;
  }
  // ---- Tır: çekici + uzun dorse (≈ 14 m) ----
  function tir(renk = 0x2d4a63, kasaRenk = 0xd2d2cc) {
    const g = new THREE.Group();
    sasiKur(g, -6.9, -2.5, 0.78);
    const k = kabin(g, renk, { en: 2.4, boy: 2.25, yuk: 2.55, y0: 1.05, z0: -7.0, egim: 0.12 });
    // spoiler (kabin üstü rüzgarlık) ve yan etekler
    ekle(g, O.govde([{ z: -4.95, w: 1.15, h: 0.05, y: 3.65 }, { z: -4.75, w: 1.18, h: 0.35, y: 3.95 }, { z: -4.6, w: 1.16, h: 0.2, y: 4.1 }], { n: 4, adim: 10, seg: 20 }), boya(renk));
    for (const s of [-1, 1]) ekle(g, kutu(0.05, 0.55, 1.6), boya(renk), s * (k.w + 0.02), 0.82, -5.45);
    // egzoz bacaları (krom) ve beşinci teker
    for (const s of [-1, 1]) ekle(g, new THREE.CylinderGeometry(0.07, 0.07, 1.6, 10), M.krom, s * 1.12, 2.9, -4.6);
    ekle(g, new THREE.CylinderGeometry(0.42, 0.42, 0.08, 18), M.sasi, 0, 1.12, -3.3);
    kasaKur(g, kasaRenk, { en: 2.5, yuk: 2.9, z0: -4.4, z1: 7.1, y0: 1.2 });
    // dorse ayakları
    for (const s of [-1, 1]) ekle(g, kutu(0.1, 0.9, 0.12), M.sasi, s * 0.8, 0.75, -2.6);
    teker(g, -1.05, -6.25, 0.5); teker(g, 1.05, -6.25, 0.5);
    for (const z of [-3.8, -2.7]) { teker(g, -1.05, z, 0.5, true); teker(g, 1.05, z, 0.5, true); }
    for (const z of [4.6, 5.7, 6.8]) { teker(g, -1.08, z, 0.5, true); teker(g, 1.08, z, 0.5, true); }
    g.userData = { bx: 1.35, bz: 7.1 };
    return g;
  }
  // ---- Şehirlerarası otobüs (≈ 12 m): yüksek gövde, sürekli koyu pencere bandı, kapılar, LED güzergâh tabelası ----
  function otobus(renk = 0xe2e0da, serit = 0x2c4c6b) {
    const g = new THREE.Group(), w = 1.25, y0 = 0.55, yuk = 3.05, z0 = -6.0, z1 = 6.0, yc = y0 + yuk / 2;
    const govde = O.govde([{ z: z0, w: w * 0.92, h: yuk / 2 * 0.92, y: yc, n: 3 }, { z: z0 + 0.35, w, h: yuk / 2, y: yc, n: 5 },
      { z: z1 - 0.3, w, h: yuk / 2, y: yc, n: 5 }, { z: z1, w: w * 0.94, h: yuk / 2 * 0.95, y: yc, n: 3.5 }], { n: 5, adim: 22, seg: 32 });
    ekle(g, govde, boya(renk));
    const bant = [];
    for (const s of [-1, 1]) {
      bant.push(p(kutu(0.03, 1.15, 11.0), 0, s * (w + 0.01), y0 + 2.05, 0.2));
      bant.push(p(kutu(0.035, 0.18, 11.4), serit, s * (w + 0.012), y0 + 1.1, 0));      // yan şerit
    }
    ekle(g, birlestir(bant.filter((_, i) => i % 2 === 0)), M.cam, 0, 0, 0, false);
    ekle(g, birlestir(bant.filter((_, i) => i % 2 === 1).map(q => (q.renk = serit, q))), boya(serit));
    // pencere dikmeleri
    const dikme = [];
    for (let z = -4.6; z < 5.8; z += 1.55) for (const s of [-1, 1]) dikme.push(p(kutu(0.04, 1.15, 0.08), 0, s * (w + 0.02), y0 + 2.05, z));
    ekle(g, birlestir(dikme), M.siyah);
    // ön: büyük cam, LED tabela, farlar; kapılar sağda
    ekle(g, kutu(2.3, 1.55, 0.04), M.cam, 0, y0 + 2.0, z0 - 0.01, false).rotation.x = -0.06;
    ekle(g, kutu(1.6, 0.2, 0.05), M.sinyal, 0, y0 + 2.88, z0 + 0.02, false);
    for (const s of [-1, 1]) {
      ekle(g, kutu(0.42, 0.14, 0.04), M.far, s * 0.82, y0 + 0.55, z0 - 0.02, false);
      ekle(g, kutu(0.32, 0.22, 0.04), M.stop, s * 0.9, y0 + 0.7, z1 + 0.02, false);
      ekle(g, kutu(0.06, 0.4, 0.12), M.siyah, s * (w + 0.35), y0 + 2.3, z0 + 0.25);
    }
    for (const z of [-5.3, 0.6]) ekle(g, kutu(0.03, 2.2, 1.0), M.cam, w + 0.012, y0 + 1.3, z, false);
    ekle(g, kutu(2.0, 0.6, 0.04), M.cam, 0, y0 + 2.2, z1 + 0.01, false);
    ekle(g, kutu(2.5, 0.28, 0.25), M.siyah, 0, y0 + 0.05, z1 + 0.05);
    ekle(g, kutu(2.5, 0.28, 0.25), M.siyah, 0, y0 + 0.05, z0 - 0.05);
    teker(g, -1.05, -3.9, 0.52); teker(g, 1.05, -3.9, 0.52);
    teker(g, -1.05, 3.6, 0.52, true); teker(g, 1.05, 3.6, 0.52, true);
    g.userData = { bx: 1.35, bz: 6.1 };
    return g;
  }
  // Prototip başına bir kez kur, trafik klonlar
  const proto = new Map();
  const al = (ad, yap) => { if (!proto.has(ad)) proto.set(ad, yap()); return proto.get(ad); };
  return {
    kamyon: (r, k) => al("kamyon/" + r + "/" + k, () => kamyon(r, k)),
    tir: (r, k) => al("tir/" + r + "/" + k, () => tir(r, k)),
    otobus: (r, s) => al("otobus/" + r + "/" + s, () => otobus(r, s))
  };
}
