// Kamera Oyunu — GERÇEKÇİ GÖRÜNÜM
// 1) hdrYukle: gerçek gökyüzü fotoğrafından (Radiance .hdr) ortam ışığı ve yansıma (Poly Haven, CC0).
// 2) gercekAracKur: gerçekçi araba gövdesi (kesitlerden örülen yumuşak kaporta, koyu cam, kauçuk lastik, alaşım jant, LED stop).
//    Bütün araba oyunları (yarış, park, taksi, gokart, trafik) aynı modeli kullanır: değişiklik tek yerden yapılır.
'use strict';
import { pbrSeti } from "./asinma-dokulari.js";

// ---------------------------------------------------------------------------------------------
//  HDR (Radiance RGBE) okuyucu: dış kütüphane yok. Yarım kayan noktalı doku döner (telefonlarda desteklenir).
// ---------------------------------------------------------------------------------------------
export async function hdrYukle(THREE, url, kat = 1) {      // kat: parlaklık çarpanı
  const buf = new Uint8Array(await (await fetch(url)).arrayBuffer());
  let i = 0;
  const satir = () => { let s = ""; while (i < buf.length && buf[i] !== 10) s += String.fromCharCode(buf[i++]); i++; return s; };
  if (!satir().startsWith("#?")) throw new Error("hdr değil");
  while (i < buf.length && satir() !== "");
  const olcu = satir().match(/-Y (\d+) \+X (\d+)/);
  if (!olcu) throw new Error("hdr yönü desteklenmiyor");
  const h = +olcu[1], w = +olcu[2];
  const veri = new Uint16Array(w * h * 4), tara = new Uint8Array(w * 4), yarim = THREE.DataUtils.toHalfFloat, bir = yarim(1);
  for (let y = 0; y < h; y++) {
    if (buf[i] === 2 && buf[i + 1] === 2 && ((buf[i + 2] << 8) | buf[i + 3]) === w) {
      i += 4;
      for (let k = 0; k < 4; k++) for (let x = 0; x < w;) {
        let n = buf[i++];
        if (n > 128) { n -= 128; const v = buf[i++]; while (n--) tara[(x++) * 4 + k] = v; }
        else while (n--) tara[(x++) * 4 + k] = buf[i++];
      }
    } else { tara.set(buf.subarray(i, i + w * 4)); i += w * 4; }
    const satirBas = (h - 1 - y) * w * 4;      // dosyada ilk satır en üst: dokuda en üste (v = 1) yazılır
    for (let x = 0; x < w; x++) {
      const e = tara[x * 4 + 3], f = e ? Math.pow(2, e - 136) * kat : 0, o = satirBas + x * 4;
      veri[o] = yarim(Math.min(tara[x * 4] * f, 65000)); veri[o + 1] = yarim(Math.min(tara[x * 4 + 1] * f, 65000)); veri[o + 2] = yarim(Math.min(tara[x * 4 + 2] * f, 65000)); veri[o + 3] = bir;
    }
  }
  const t = new THREE.DataTexture(veri, w, h, THREE.RGBAFormat, THREE.HalfFloatType);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.LinearSRGBColorSpace;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = false; t.flipY = false; t.needsUpdate = true;
  return t;
}

// ---------------------------------------------------------------------------------------------
//  GERÇEKÇİ ARABA
//  Ölçüler eski oyuncak arabayla aynı kalır (oyun kodundaki çarpışma kutuları, kamera ve koltuk yeri bozulmasın):
//  boy ≈ 3.5 (burun -z), en ≈ 1.8, tekerlek x ±0.84, z ±1.08, yarıçap 0.35.
// ---------------------------------------------------------------------------------------------
export function gercekAracKur(O) {
  const { THREE, p, birlestir, PI } = O;
  const lerp = (a, b, t) => a + (b - a) * t;

  // Kesitler: noktalar sağ yarıdan (alt orta -> üst orta) hesaplanır, sol yarı aynalanır; kapalı halka döner.
  function halka(yari) {
    const l = yari.map(([x, y]) => [x, y]);
    for (let j = yari.length - 2; j >= 1; j--) l.push([-yari[j][0], yari[j][1]]);
    return l;
  }
  // Alt gövde: yB taban, ys omuz (kapı çizgisi), yT üst; ws eşik eni, wm omuz eni
  function govdeKesit(k) {
    const yari = [[0, k.yB], [k.ws * 0.5, k.yB], [k.ws - 0.05, k.yB], [k.ws, k.yB + 0.05]];
    for (let j = 1; j <= 3; j++) { const t = j / 3; yari.push([lerp(k.ws, k.wm, Math.sqrt(t)), lerp(k.yB + 0.05, k.ys, t)]); }
    for (let j = 1; j <= 8; j++) {
      const a = j / 8 * PI / 2, c = Math.cos(a), s = Math.sin(a);
      yari.push([k.wm * Math.sign(c) * Math.abs(c) ** (2 / 3.2), k.ys + (k.yT - k.ys) * Math.abs(s) ** (2 / 3.2)]);
    }
    yari[yari.length - 1][0] = 0;
    return halka(yari);
  }
  // Kabin: içe eğik yanlar (tumblehome), düze yakın tavan
  function kabinKesit(k) {
    const yari = [[0, k.yB], [k.wb * 0.6, k.yB], [k.wb, k.yB]];
    for (let j = 1; j <= 10; j++) {
      const a = j / 10 * PI / 2, c = Math.cos(a), s = Math.sin(a);
      const yy = k.yB + (k.yT - k.yB) * s ** (2 / 3.4);
      const sv = (yy - k.yB) / Math.max(0.001, k.yT - k.yB);
      yari.push([k.wb * c ** (2 / 3.4) * (1 - 0.2 * sv), yy]);
    }
    yari[yari.length - 1][0] = 0;
    return halka(yari);
  }
  // İstasyon değerleri arasında yumuşak (Catmull-Rom) geçiş
  function ara(ist, z) {
    let n = 0; while (n < ist.length - 2 && ist[n + 1].z < z) n++;
    const a = ist[Math.max(0, n - 1)], b = ist[n], c = ist[n + 1], d = ist[Math.min(ist.length - 1, n + 2)];
    const t = Math.min(1, Math.max(0, (z - b.z) / (c.z - b.z))), t2 = t * t, t3 = t2 * t, o = { z };
    for (const k in b) if (k !== "z") o[k] = 0.5 * ((2 * b[k]) + (-a[k] + c[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * t3);
    return o;
  }
  // Örgü: z boyunca istasyonlar, her istasyonda kesit halkası. jA..jB verilirse sadece o şerit (cam yaması), halka kapanmaz.
  function or(ist, kesitFn, { zA = ist[0].z, zB = ist[ist.length - 1].z, adim = 30, jA = null, jB = null, sis = 0, kapak = true } = {}) {
    const satirlar = [];
    for (let s = 0; s <= adim; s++) {
      const z = lerp(zA, zB, s / adim), k = kesitFn(ara(ist, z));
      satirlar.push(jA === null ? k : k.slice(jA, jB + 1));
    }
    const N = satirlar[0].length, halkaMi = jA === null, poz = [], ix = [];
    // şeridi biraz dışarı it (cam / tavan yamaları gövdenin üstünde kalsın)
    for (const [s, sat] of satirlar.entries()) {
      const z = lerp(zA, zB, s / adim);
      let mx = 0, my = 0; for (const [x, y] of sat) { mx += x; my += y; } mx /= N; my /= N;
      for (const [x, y] of sat) {
        const cy = halkaMi ? my : (sat[0][1] + sat[N - 1][1]) / 2 - 0.25;
        poz.push(x * (1 + sis), cy + (y - cy) * (1 + sis), z);
      }
    }
    const M = halkaMi ? N : N - 1;
    for (let s = 0; s < adim; s++) for (let j = 0; j < M; j++) {
      const a = s * N + j, b = s * N + (j + 1) % N, c = a + N, d = b + N;
      ix.push(a, b, c, b, d, c);
    }
    if (halkaMi && kapak) for (const s of [0, adim]) {      // uç kapakları
      const mer = poz.length / 3; let cx = 0, cy = 0;
      for (let j = 0; j < N; j++) { cx += poz[(s * N + j) * 3]; cy += poz[(s * N + j) * 3 + 1]; }
      poz.push(cx / N, cy / N, lerp(zA, zB, s / adim));
      for (let j = 0; j < N; j++) { const a = s * N + j, b = s * N + (j + 1) % N; if (s === 0) ix.push(mer, b, a); else ix.push(mer, a, b); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(poz, 3));
    g.setIndex(ix); g.computeVertexNormals();
    return g;
  }

  // ---- Model tanımları (tek tablo; yeni model = yeni satır) ----
  const MODEL = {
    // spor coupe: alçak, uzun kaput, eğimli arka cam
    spor: {
      govde: [
        { z: -1.80, yB: 0.30, ys: 0.44, yT: 0.52, ws: 0.56, wm: 0.66 },
        { z: -1.72, yB: 0.20, ys: 0.50, yT: 0.62, ws: 0.74, wm: 0.84 },
        { z: -1.50, yB: 0.19, ys: 0.56, yT: 0.70, ws: 0.78, wm: 0.89 },
        { z: -0.95, yB: 0.19, ys: 0.60, yT: 0.77, ws: 0.79, wm: 0.90 },
        { z: -0.50, yB: 0.19, ys: 0.63, yT: 0.83, ws: 0.79, wm: 0.90 },
        { z: 0.40, yB: 0.19, ys: 0.64, yT: 0.86, ws: 0.79, wm: 0.89 },
        { z: 1.15, yB: 0.19, ys: 0.66, yT: 0.88, ws: 0.79, wm: 0.90 },
        { z: 1.62, yB: 0.22, ys: 0.64, yT: 0.86, ws: 0.76, wm: 0.87 },
        { z: 1.78, yB: 0.30, ys: 0.58, yT: 0.80, ws: 0.62, wm: 0.72 }
      ],
      kabin: [
        { z: -0.56, yB: 0.80, yT: 0.81, wb: 0.80 },
        { z: -0.10, yB: 0.82, yT: 1.17, wb: 0.76 },
        { z: 0.45, yB: 0.84, yT: 1.19, wb: 0.75 },
        { z: 0.95, yB: 0.86, yT: 1.02, wb: 0.77 },
        { z: 1.30, yB: 0.86, yT: 0.87, wb: 0.78 }
      ],
      tavan: [-0.02, 0.62], on: [-0.55, -0.08], yan: [-0.40, 0.92], arka: [0.55, 1.26]
    },
    // sedan (taksi, trafik): daha dik ve uzun kabin
    sedan: {
      govde: [
        { z: -1.80, yB: 0.32, ys: 0.48, yT: 0.58, ws: 0.58, wm: 0.68 },
        { z: -1.72, yB: 0.22, ys: 0.56, yT: 0.68, ws: 0.76, wm: 0.85 },
        { z: -1.45, yB: 0.21, ys: 0.62, yT: 0.76, ws: 0.79, wm: 0.89 },
        { z: -0.85, yB: 0.21, ys: 0.66, yT: 0.83, ws: 0.80, wm: 0.90 },
        { z: -0.65, yB: 0.21, ys: 0.68, yT: 0.87, ws: 0.80, wm: 0.90 },
        { z: 0.60, yB: 0.21, ys: 0.70, yT: 0.90, ws: 0.80, wm: 0.90 },
        { z: 1.20, yB: 0.21, ys: 0.72, yT: 0.94, ws: 0.80, wm: 0.90 },
        { z: 1.62, yB: 0.24, ys: 0.70, yT: 0.92, ws: 0.77, wm: 0.87 },
        { z: 1.78, yB: 0.32, ys: 0.62, yT: 0.84, ws: 0.62, wm: 0.72 }
      ],
      kabin: [
        { z: -0.70, yB: 0.84, yT: 0.85, wb: 0.80 },
        { z: -0.25, yB: 0.86, yT: 1.30, wb: 0.77 },
        { z: 0.70, yB: 0.88, yT: 1.31, wb: 0.77 },
        { z: 1.05, yB: 0.90, yT: 1.14, wb: 0.78 },
        { z: 1.28, yB: 0.90, yT: 0.91, wb: 0.78 }
      ],
      tavan: [-0.16, 0.86], on: [-0.69, -0.20], yan: [-0.52, 1.08], arka: [0.80, 1.27]
    }
  };
  // SUV / arazi aracı (cip): yüksek yerden yükseklik, dik ön, kutu biçimli uzun kabin, düz tavan
  MODEL.suv = {
    govde: [
      { z: -1.86, yB: 0.40, ys: 0.62, yT: 0.80, ws: 0.62, wm: 0.72 },
      { z: -1.78, yB: 0.34, ys: 0.70, yT: 0.94, ws: 0.80, wm: 0.88 },
      { z: -1.50, yB: 0.33, ys: 0.76, yT: 1.02, ws: 0.84, wm: 0.92 },
      { z: -0.80, yB: 0.33, ys: 0.80, yT: 1.07, ws: 0.85, wm: 0.93 },
      { z: 0.60, yB: 0.33, ys: 0.81, yT: 1.09, ws: 0.85, wm: 0.93 },
      { z: 1.50, yB: 0.34, ys: 0.81, yT: 1.09, ws: 0.84, wm: 0.92 },
      { z: 1.80, yB: 0.36, ys: 0.78, yT: 1.05, ws: 0.80, wm: 0.88 },
      { z: 1.88, yB: 0.42, ys: 0.72, yT: 0.98, ws: 0.70, wm: 0.78 }
    ],
    kabin: [
      { z: -0.78, yB: 1.06, yT: 1.07, wb: 0.84 },
      { z: -0.42, yB: 1.08, yT: 1.62, wb: 0.80 },
      { z: 1.30, yB: 1.10, yT: 1.66, wb: 0.80 },
      { z: 1.70, yB: 1.10, yT: 1.58, wb: 0.80 },
      { z: 1.78, yB: 1.10, yT: 1.11, wb: 0.80 }
    ],
    tavan: [-0.34, 1.62], on: [-0.76, -0.38], yan: [-0.62, 1.6], arka: [1.62, 1.76]
  };
  // GT: otomobil yarışına özel arka omuz ile daha alçak coupé tavanı.
  MODEL.gt={...MODEL.spor,govde:MODEL.spor.govde.map(q=>q.z>0?{...q,wm:q.wm+.064,ws:q.ws+.022,yT:q.yT-.014}:q),
    kabin:MODEL.spor.kabin.map(q=>q.yT-q.yB>.13?{...q,yT:q.yT-.064}:q)};
  MODEL.kart = MODEL.kulup = MODEL.spor;
  MODEL.taksi = MODEL.ralli = MODEL.sedan;
  const TEKER = { x: 0.84, z: 1.08, r: 0.35, en: 0.27 };

  // ---- Malzemeler (renk başına bir boya, gerisi ortak) ----
  // Oyuncak gibi doygun renkler gerçek araba boyasına çekilir (ton aynı kalır, doygunluk ve parlaklık iner).
  const _hsl = {};
  function gercekRenk(renk) {
    const c = new THREE.Color(renk); c.getHSL(_hsl);
    if (_hsl.s > 0.25) c.setHSL(_hsl.h, Math.min(_hsl.s, 0.7), Math.min(_hsl.l, 0.42) * 0.85);
    return c;
  }
  const boyalar = new Map();
  function boya(renk) {
    const oyuncu = renk?.oyuncu, anahtar = oyuncu !== undefined ? "o" + oyuncu : new THREE.Color(renk).getHex();
    if (!boyalar.has(anahtar)) {
      const m = new THREE.MeshPhysicalMaterial({ color: gercekRenk(renk), metalness: 0.52, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.055, envMapIntensity: 1.15 });
      O.triplanarPbrUygula?.(m, { olcek: 2.1, ton: 0.035, puruz: 0.08, kabarti: 0.006, ao: 0.08, anahtar: "aracBoya" });
      if (oyuncu !== undefined) { m.userData.oyuncu = oyuncu; m.userData.gercekRenk = gercekRenk; }      // boyaGuncelle oyuncu rengi değişince yeniler
      boyalar.set(anahtar, m);
    }
    return boyalar.get(anahtar);
  }
  const lastikPbr = pbrSeti(THREE, "kaucukLastik", 4, 1);
  const jantPbr = pbrSeti(THREE, "fircaMetal", 2, 2);
  const M = {
    cam: new THREE.MeshPhysicalMaterial({ color: 0x070a0d, metalness: 0.25, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.45 }),
    siyah: new THREE.MeshStandardMaterial({ color: 0x181a1d, roughness: 0.68, metalness: 0.08, envMapIntensity: 0.45 }),
    lastik: new THREE.MeshStandardMaterial({ color: 0x222326, map: lastikPbr.map, normalMap: lastikPbr.normalMap, normalScale: new THREE.Vector2(0.9, 0.9), roughnessMap: lastikPbr.roughnessMap, roughness: 0.92, metalness: 0.02, envMapIntensity: 0.28, side: THREE.DoubleSide }),
    jant: new THREE.MeshStandardMaterial({ color: 0xc2c7ce, normalMap: jantPbr.normalMap, normalScale: new THREE.Vector2(0.45, 0.45), roughnessMap: jantPbr.roughnessMap, metalnessMap: jantPbr.metalnessMap, roughness: 0.34, metalness: 0.94, envMapIntensity: 1.2 }),
    disk: new THREE.MeshStandardMaterial({ color: 0x62666b, normalMap: jantPbr.normalMap, normalScale: new THREE.Vector2(0.7, 0.7), roughnessMap: jantPbr.roughnessMap, roughness: 0.48, metalness: 0.9 }),
    kaliper: new THREE.MeshStandardMaterial({ color: 0x9b2c24, roughness: 0.42, metalness: 0.35, envMapIntensity: 0.8 }),
    krom: new THREE.MeshStandardMaterial({ color: 0xd6d9de, roughness: 0.16, metalness: 1, envMapIntensity: 1.35 }),
    stop: new THREE.MeshBasicMaterial({ color: 0xff2318, toneMapped: false }),
    far: new THREE.MeshBasicMaterial({ color: 0xf4f7ff, toneMapped: false }),
    plaka: new THREE.MeshStandardMaterial({ color: 0xe2e2dc, roughness: 0.56 })
  };
  O.triplanarPbrUygula?.(M.siyah, { olcek: 1.4, ton: 0.08, puruz: 0.16, kabarti: 0.02, ao: 0.10, anahtar: "aracTrim" });

  // ---- Geometri önbelleği (model başına bir kez örülür) ----
  const geoOnbellek = new Map();
  function modelGeo(ad) {
    if (geoOnbellek.has(ad)) return geoOnbellek.get(ad);
    const m = MODEL[ad] || MODEL.spor, G = {};
    G.govde = or(m.govde, govdeKesit, { adim: 36 });
    const kab = or(m.kabin, kabinKesit, { adim: 26 });
    const ks = kabinKesit(ara(m.kabin, 0)).length, orta = (ks) / 2;      // kesitte üst ortanın indeksi
    G.kabin = kab;
    // camlar: ön, arka (üst bant) ve yanlar (alt bant)
    const tepe = Math.round(orta), bant = 7;
    G.onCam = or(m.kabin, kabinKesit, { zA: m.on[0], zB: m.on[1], adim: 10, jA: tepe - bant, jB: tepe + bant, sis: 0.012 });
    G.arkaCam = or(m.kabin, kabinKesit, { zA: m.arka[0], zB: m.arka[1], adim: 10, jA: tepe - bant, jB: tepe + bant, sis: 0.012 });
    G.yanCamS = or(m.kabin, kabinKesit, { zA: m.yan[0], zB: m.yan[1], adim: 14, jA: 3, jB: 9, sis: 0.012 });
    G.yanCamL = or(m.kabin, kabinKesit, { zA: m.yan[0], zB: m.yan[1], adim: 14, jA: ks - 9, jB: ks - 3, sis: 0.012 });
    // tekerlek: kauçuk lastik (torna profili), jant, fren diski, 5 kol
    const R_ = TEKER.r, W = TEKER.en, pr = [[0.22, -W / 2], [0.29, -W / 2], [0.33, -W / 2 + 0.012], [R_, -W / 2 + 0.05], [R_, W / 2 - 0.05], [0.33, W / 2 - 0.012], [0.29, W / 2], [0.22, W / 2]];
    G.lastik = new THREE.LatheGeometry(pr.map(([r, y]) => new THREE.Vector2(r, y)), 28).rotateZ(PI / 2);
    G.jantIc = new THREE.CylinderGeometry(0.225, 0.225, W * 0.9, 24, 1, true).rotateZ(PI / 2);
    G.disk = new THREE.CylinderGeometry(0.17, 0.17, 0.03, 20).rotateZ(PI / 2);
    G.kaliper = new THREE.BoxGeometry(0.055, 0.11, 0.075);
    const kollar = [];
    for (let i = 0; i < 5; i++) {
      const a = i * PI * 2 / 5;
      kollar.push(p(new THREE.BoxGeometry(0.03, 0.2, 0.055), 0xb9bec4, 0, Math.cos(a) * 0.12, Math.sin(a) * 0.12, a, 0, 0));
    }
    kollar.push(p(new THREE.CylinderGeometry(0.05, 0.055, 0.04, 14).rotateZ(PI / 2), 0xb9bec4, 0, 0, 0));
    kollar.push(p(new THREE.TorusGeometry(0.215, 0.012, 6, 28).rotateY(PI / 2), 0xb9bec4, 0, 0, 0));
    G.kollar = birlestir(kollar);
    geoOnbellek.set(ad, G);
    return G;
  }

  // Tekerlek grubu: dönen kısım tek grupta (rotation.x)
  const tekerGrup = (G, yan) => {
    const g = new THREE.Group();
    const lastik = new THREE.Mesh(G.lastik, M.lastik), ic = new THREE.Mesh(G.jantIc, M.siyah), disk = new THREE.Mesh(G.disk, M.disk), kol = new THREE.Mesh(G.kollar, M.jant);
    const kal = new THREE.Mesh(G.kaliper, M.kaliper);
    disk.position.x = -yan * 0.04; kal.position.set(-yan * 0.02, 0.03, 0.13); kol.position.x = yan * (TEKER.en / 2 - 0.035);
    lastik.castShadow = true;
    g.add(lastik, ic, disk, kal, kol);
    return g;
  };

  // Gövde ayrıntıları (ayna, tampon, difüzör, egzoz, plaka, ışık şeritleri, çamurluk kemerleri) malzeme başına listeler
  function ayrinti(ad, renk) {
    const m = MODEL[ad] || MODEL.spor, sed = m === MODEL.sedan, L = { boya: [], siyah: [], krom: [], stop: [], far: [], plaka: [] };
    const suv = ad === "suv", arkaZ = suv ? 1.87 : 1.79, onZ = suv ? -1.87 : -1.81, yA = suv ? 0.86 : sed ? 0.70 : 0.66;
    for (const s of [-1, 1]) {
      // yan ayna (kaporta rengi kabuk + siyah ayak)
      L.boya.push(p(O.kure(12), renk, s * 0.93, m.kabin[0].yB + 0.12, m.kabin[0].z + 0.28, 0, 0, 0, 0.11, 0.065, 0.085));
      L.siyah.push(p(new THREE.BoxGeometry(0.1, 0.03, 0.06), 0, s * 0.85, m.kabin[0].yB + 0.08, m.kabin[0].z + 0.3));
      // çamurluk kemerleri (koyu plastik yarım halka)
      for (const z of [-TEKER.z, TEKER.z]) L.siyah.push(p(new THREE.TorusGeometry(TEKER.r + 0.06, 0.035, 6, 20, PI).rotateY(PI / 2), 0, s * 0.875, TEKER.r, z));
      // marşpiyel
      L.siyah.push(p(new THREE.BoxGeometry(0.05, 0.07, 1.25), 0, s * 0.80, 0.23, 0));
      // ön far (ince LED + krom yuva), arka stop (ince şerit)
      L.krom.push(p(new THREE.BoxGeometry(0.42, 0.075, 0.04), 0, s * 0.56, yA - 0.04, onZ + 0.04, 0, s * 0.12, 0));
      L.far.push(p(new THREE.BoxGeometry(0.38, 0.03, 0.04), 0, s * 0.56, yA - 0.035, onZ + 0.02, 0, s * 0.12, 0));
      L.stop.push(p(new THREE.BoxGeometry(0.34, 0.06, 0.03), 0, s * 0.52, yA + 0.08, arkaZ - 0.03, 0, -s * 0.14, 0));
      if(ad==="gt"){
        L.stop.push(p(new THREE.BoxGeometry(.238,.038,.036),0,s*.65,yA+.042,arkaZ+.013,0,-.13*s,.079*s));
        L.siyah.push(p(new THREE.BoxGeometry(.21,.097,.076),0,s*.60,.38,arkaZ+.009,0,-.09*s));
        L.boya.push(p(new THREE.BoxGeometry(.42,.034,.055),renk,s*.51,yA+.21,arkaZ-.28,0,-.09*s));
        // İnce kapı birleşimi ve arka çamurluk hava çizgisi.
        L.siyah.push(p(new THREE.BoxGeometry(.018,.021,.72),0,s*.918,.53,.24));
      }
      // egzoz
      L.krom.push(p(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 12).rotateX(PI / 2), 0, s * 0.42, 0.27, arkaZ - 0.02));
    }
    // arka ortada ince ışık çubuğu, plaka, siyah difüzör ve ön ızgara
    L.stop.push(p(new THREE.BoxGeometry(0.62, 0.022, 0.02), 0, 0, yA + 0.09, arkaZ - 0.005));
    L.plaka.push(p(new THREE.BoxGeometry(0.46, 0.12, 0.02), 0, 0, yA - 0.17, arkaZ + 0.005));
    L.siyah.push(p(new THREE.BoxGeometry(1.2, 0.1, 0.06), 0, 0, 0.3, arkaZ - 0.04));
    L.siyah.push(p(new THREE.BoxGeometry(0.72, 0.13, 0.04), 0, 0, 0.42, onZ + 0.06));
    L.plaka.push(p(new THREE.BoxGeometry(0.46, 0.12, 0.02), 0, 0, 0.30, onZ + 0.04));
    if (suv) {      // tavan rayları, ön koruma demiri, plastik çamurluk kaplaması
      for (const x of [-0.62, 0.62]) L.siyah.push(p(new THREE.BoxGeometry(0.05, 0.05, 1.7), 0, x, 1.68, 0.45));
      L.siyah.push(p(new THREE.BoxGeometry(1.1, 0.12, 0.08), 0, 0, 0.5, onZ - 0.04));
      for (const s of [-1, 1]) L.siyah.push(p(new THREE.BoxGeometry(0.05, 0.12, 3.3), 0, s * 0.935, 0.46, 0));
    }
    if (ad === "taksi") {
      L.siyah.push(p(new THREE.BoxGeometry(0.5, 0.04, 0.22), 0, 0, m.kabin[2].yT + 0.02, 0.25));
      L.far.push(p(new THREE.BoxGeometry(0.46, 0.13, 0.18), 0, 0, m.kabin[2].yT + 0.1, 0.25));
    }
    return L;
  }

  const LISTE_MALZ = { siyah: M.siyah, krom: M.krom, stop: M.stop, far: M.far, plaka: M.plaka };

  // Oyuncu arabası (ve park/taksi/gokart arabaları): ayrı malzemeli parçalar, dönen tekerlekler (C.tekerDondur ile)
  function arabaYap(renk, tur = "spor") {
    const ad = MODEL[tur] ? tur : "spor", G = modelGeo(ad), g = new THREE.Group();
    const b = boya(renk);
    g.userData.kapaliArac = true;
    const ekle = (geo, mat, golge = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = golge; m.receiveShadow = true; g.add(m); return m; };
    ekle(G.govde, b); ekle(G.kabin, b);
    for (const k of ["onCam", "arkaCam", "yanCamS", "yanCamL"]) ekle(G[k], M.cam, false);
    const L = ayrinti(ad, renk);
    ekle(birlestir(L.boya), b);
    for (const k in LISTE_MALZ) if (L[k].length) ekle(birlestir(L[k]), LISTE_MALZ[k], k === "siyah");
    g.userData.tekerler = [];
    for (const s of [-1, 1]) for (const z of [-TEKER.z, TEKER.z]) {
      const t = tekerGrup(G, s); t.position.set(s * TEKER.x, TEKER.r, z); g.add(t);
      g.userData.tekerler.push({ m: t, r: TEKER.r });
    }
    return g;
  }

  // Trafik arabası: aynı model, prototip bir kez kurulur, her araç .clone() ile (geometri ve malzeme paylaşılır)
  const prototip = new Map();
  function trafikAraba(renk, tur = "sedan") {
    const k = tur + "/" + renk;
    if (!prototip.has(k)) prototip.set(k, arabaYap(renk, tur));
    return prototip.get(k).clone();
  }

  // Tek çizim çağrılı (köşe renkli) sürüm: başka oyunların eski mPlastik havuzları için
  function arabaGeo(renk, ustu = true) {
    const ad = ustu ? "sedan" : "spor", G = modelGeo(ad), L = ayrinti(ad, renk), l = [];
    const koyuCam = 0x0d1116;
    l.push(p(G.govde, renk), p(G.kabin, renk), ...["onCam", "arkaCam", "yanCamS", "yanCamL"].map(k => p(G[k], koyuCam)));
    l.push(...L.boya, ...L.siyah.map(q => (q.renk = 0x18191b, q)), ...L.krom.map(q => (q.renk = 0xc8ccd0, q)),
      ...L.stop.map(q => (q.renk = 0xd2201a, q)), ...L.far.map(q => (q.renk = 0xf2f4f8, q)), ...L.plaka.map(q => (q.renk = 0xe4e4df, q)));
    for (const s of [-1, 1]) for (const z of [-TEKER.z, TEKER.z]) {
      l.push(p(G.lastik, 0x18181a, s * TEKER.x, TEKER.r, z), p(G.kollar, 0xb4b9bf, s * (TEKER.x + TEKER.en / 2 - 0.035), TEKER.r, z));
    }
    return birlestir(l);
  }

  return { arabaYap, trafikAraba, arabaGeo, boya, MODEL };
}

// ---------------------------------------------------------------------------------------------
//  GERÇEKÇİ ÇİM DOKUSU (kodla): kesintisiz gürültü lekeleri (koyu yeşil, zeytin, kuru sarımsı), binlerce ince çim teli.
//  Oyuncak papatyaları ve parlak yeşil yok. dokuYap(w, h, ciz, tx, ty) ile döşenir.
// ---------------------------------------------------------------------------------------------
export function gercekCimDoku(dokuYap, tx, ty) {
  return dokuYap(512, 512, (c, w, h) => {
    let t = 4242; const r = () => (t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296;
    const n = 32, grid = Float32Array.from({ length: n * n }, r);
    const gur = (x, y, k) => {      // döşenebilir değer gürültüsü
      x *= k; y *= k; const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
      const a = fx * fx * (3 - 2 * fx), b = fy * fy * (3 - 2 * fy), v = (i, j) => grid[((iy + j) % k) * n + (ix + i) % k];
      return (v(0, 0) * (1 - a) + v(1, 0) * a) * (1 - b) + (v(0, 1) * (1 - a) + v(1, 1) * a) * b;
    };
    const img = c.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x / w, v = y / h, leke = 0.55 * gur(u, v, 4) + 0.3 * gur(u, v, 9) + 0.15 * gur(u, v, 23), kuru = Math.max(0, gur(u + 0.37, v + 0.11, 6) - 0.55) * 2.2;
      const ton = 0.72 + leke * 0.5 + (r() - 0.5) * 0.18, o = (y * w + x) * 4;
      img.data[o] = (52 + kuru * 60) * ton; img.data[o + 1] = (78 + kuru * 34) * ton; img.data[o + 2] = (38 + kuru * 10) * ton; img.data[o + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    c.lineCap = "round";
    for (let i = 0; i < 9000; i++) {
      const x = r() * w, y = r() * h, boy = 3 + r() * 7, a = -Math.PI / 2 + (r() - 0.5) * 0.9, acik = r() > 0.55;
      c.strokeStyle = acik ? `rgba(${140 + r() * 40},${160 + r() * 30},${80 + r() * 30},${0.18 + r() * 0.2})` : `rgba(20,${38 + r() * 20},14,${0.22 + r() * 0.2})`;
      c.lineWidth = 0.6 + r() * 0.8;
      for (const ox of [0, x + boy > w ? -w : 0]) { c.beginPath(); c.moveTo(x + ox, y); c.lineTo(x + ox + Math.cos(a) * boy, y + Math.sin(a) * boy); c.stroke(); }
    }
  }, tx, ty);
}

// Ortak gerçekçi zemin dokuları (iç / dış mekân tabanı). tur: parke, beton, toprak, asfalt, kum, kar, ay.
// Hepsi döşenebilir (kenarları birbirine uyar), tek tablo + tek çizim yolu.
const ZEMIN_TUR = {
  parke:  { renk: [118, 82, 52],  oyna: 0.22, kum: 0.04 },
  beton:  { renk: [138, 136, 130], oyna: 0.12, kum: 0.07 },
  toprak: { renk: [104, 84, 62],  oyna: 0.20, kum: 0.16 },
  asfalt: { renk: [74, 75, 77],   oyna: 0.10, kum: 0.20 },
  kum:    { renk: [196, 172, 128], oyna: 0.10, kum: 0.10 },
  kar:    { renk: [226, 232, 238], oyna: 0.06, kum: 0.03 },
  ay:     { renk: [132, 130, 126], oyna: 0.14, kum: 0.14 }
};
export function gercekZeminDoku(dokuYap, tur, tx, ty) {
  const A = ZEMIN_TUR[tur] || ZEMIN_TUR.beton;
  return dokuYap(512, 512, (c, w, h) => {
    let t = 9157 + tur.length * 131; const r = () => (t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296;
    const n = 64, grid = Float32Array.from({ length: n * n }, r);
    const gur = (x, y, k) => {
      x *= k; y *= k; const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
      const a = fx * fx * (3 - 2 * fx), b = fy * fy * (3 - 2 * fy), v = (i, j) => grid[((iy + j) % k) * n + (ix + i) % k];
      return (v(0, 0) * (1 - a) + v(1, 0) * a) * (1 - b) + (v(0, 1) * (1 - a) + v(1, 1) * a) * b;
    };
    const img = c.createImageData(w, h), [R0, G0, B0] = A.renk;
    const TAHTA = 6, tahtaBoy = [0.5, 0.75, 1, 0.6, 0.9, 0.7];      // parke: 6 sıra, kaydırılmış ek yerleri
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x / w, v = y / h, o = (y * w + x) * 4;
      let ton = 1 + (0.55 * gur(u, v, 4) + 0.3 * gur(u, v, 11) + 0.15 * gur(u, v, 29) - 0.5) * A.oyna * 2 + (r() - 0.5) * A.kum;
      if (tur === "parke") {
        const sira = Math.floor(u * TAHTA), su = u * TAHTA - sira, uz = tahtaBoy[sira], vv = (v + sira * 0.37) % 1;
        const parca = Math.floor(vv / uz * 2), pv = (vv / uz * 2) % 1;
        const kimlik = grid[(sira * 7 + parca * 13) % (n * n)];
        ton *= 0.86 + kimlik * 0.3;
        ton *= 1 + Math.sin((su * 9 + gur(u, v, 8) * 3.5 + kimlik * 6) * Math.PI * 2) * 0.05;      // damar
        if (su < 0.018 || su > 0.982 || pv < 0.006) ton *= 0.55;                                      // derz
      } else if (tur === "beton") {
        const kx = (u * 2) % 1, ky = (v * 2) % 1;
        if (kx < 0.004 || ky < 0.004) ton *= 0.7;                                                     // kesim derzi
        ton *= 1 - Math.max(0, gur(u + 0.2, v + 0.5, 3) - 0.62) * 0.35;                               // nem lekesi
      } else if (tur === "kum") {
        ton *= 1 + Math.sin((v * 22 + gur(u, v, 5) * 4) * Math.PI * 2) * 0.05;                        // rüzgâr dalgası
      } else if (tur === "kar") {
        ton *= 1 + (gur(u, v, 6) - 0.5) * 0.08;
      }
      img.data[o] = Math.min(255, R0 * ton); img.data[o + 1] = Math.min(255, G0 * ton);
      img.data[o + 2] = Math.min(255, B0 * ton * (tur === "kar" ? 1.02 : 1)); img.data[o + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    const tane = { toprak: 2600, asfalt: 3800, ay: 1400, kum: 900, beton: 500 }[tur] || 0;      // çakıl / taneler
    for (let i = 0; i < tane; i++) {
      const x = r() * w, y = r() * h, s = 0.6 + r() ** 3 * (tur === "toprak" ? 3.2 : 1.6), a = r() > 0.5;
      c.fillStyle = a ? "rgba(235,228,215,0.22)" : "rgba(20,18,16,0.25)";
      c.beginPath(); c.ellipse(x, y, s, s * (0.6 + r() * 0.4), r() * 3, 0, Math.PI * 2); c.fill();
    }
    if (tur === "ay") for (let i = 0; i < 26; i++) {      // küçük kraterler
      const x = 20 + r() * (w - 40), y = 20 + r() * (h - 40), s = 4 + r() ** 2 * 16;
      c.fillStyle = "rgba(30,30,30,0.18)"; c.beginPath(); c.arc(x + s * 0.15, y + s * 0.15, s, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "rgba(230,230,225,0.25)"; c.lineWidth = s * 0.18; c.beginPath(); c.arc(x - s * 0.1, y - s * 0.1, s, Math.PI * 0.9, Math.PI * 1.9); c.stroke();
    }
  }, tx, ty);
}

// Ortak gövde örücü (araçlar, tekne, denizaltı, uzay gemisi, lokomotif): z boyunca istasyonlar, her istasyonda
// süperelips kesit (n: 2 = elips, büyüdükçe köşeli kutu). ist: [{ z, w (yarı en), h (yarı yükseklik), y (merkez) , n? }]
// İstasyonlar arası Catmull-Rom ile yumuşar; uçlar kapanır. Tek çizim çağrısı için p()/birlestir ile kullanılır.
export function govdeOr(THREE, ist, { n = 2.4, adim = 32, seg = 28, alt = 1 } = {}) {
  const ara = (z) => {
    let i = 0; while (i < ist.length - 2 && ist[i + 1].z < z) i++;
    const a = ist[Math.max(0, i - 1)], b = ist[i], c = ist[i + 1], d = ist[Math.min(ist.length - 1, i + 2)];
    const t = Math.min(1, Math.max(0, (z - b.z) / (c.z - b.z))), t2 = t * t, t3 = t2 * t, o = {};
    for (const k of ["w", "h", "y", "n"]) {
      const A = a[k] ?? (k === "n" ? n : 0), B = b[k] ?? (k === "n" ? n : 0), C = c[k] ?? (k === "n" ? n : 0), D = d[k] ?? (k === "n" ? n : 0);
      o[k] = Math.max(k === "w" || k === "h" ? 0.001 : -1e9, 0.5 * (2 * B + (-A + C) * t + (2 * A - 5 * B + 4 * C - D) * t2 + (-A + 3 * B - 3 * C + D) * t3));
    }
    return o;
  };
  const z0 = ist[0].z, z1 = ist[ist.length - 1].z, poz = [], ix = [];
  for (let s = 0; s <= adim; s++) {
    const z = z0 + (z1 - z0) * s / adim, k = ara(z), e = 2 / k.n;
    for (let j = 0; j < seg; j++) {
      const a = j / seg * Math.PI * 2, c = Math.cos(a), si = Math.sin(a);
      const x = k.w * Math.sign(c) * Math.abs(c) ** e, yy = k.h * Math.sign(si) * Math.abs(si) ** e * (si < 0 ? alt : 1);
      poz.push(x, k.y + yy, z);
    }
  }
  for (let s = 0; s < adim; s++) for (let j = 0; j < seg; j++) {
    const a = s * seg + j, b = s * seg + (j + 1) % seg, c = a + seg, d = b + seg;
    ix.push(a, b, c, b, d, c);
  }
  for (const s of [0, adim]) {
    const m = poz.length / 3, k = ara(s ? z1 : z0); poz.push(0, k.y, s ? z1 : z0);
    for (let j = 0; j < seg; j++) { const a = s * seg + j, b = s * seg + (j + 1) % seg; if (s) ix.push(m, a, b); else ix.push(m, b, a); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(poz, 3));
  g.setIndex(ix); g.computeVertexNormals();
  const uv = new Float32Array(poz.length / 3 * 2); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}
