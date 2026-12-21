// Kamera Oyunu — KARANLIK LABİRENT (1 kişi, v0.32): elle çözülen görevli korku bölümü.
// Oynanış: yerinde yürü (O.adimHiz), yana yatarak dön (Saklambaç gibi: yatış açısı kadar döner, yatık bekleyince dönmez).
// Sol el gaz lambasıdır: lamba elinle sağa sola / aşağı yukarı gider, ışık konisi de oraya döner; çevre çok karanlık,
// lambanın tuttuğu yer aydınlanır. Sağ el etkileşimdir: elini öne uzatıp hedefin (kapı kolu, şalter, kol, vana, kapak) üstüne
// getir ve bir an tut. Bazı işler hareket ister: kolu tutup aşağı çek, vanayı tutup elini daire çizerek çevir.
// Görev zinciri (GOREV): kapı → kol (uçuruma köprü) → sigorta al (gölge uyanır) → kapı → sigortayı panoya tak (kepenk açılır)
// → vanayı çevir (buhar kesilir) → ipucu (yalnız lamba ışığında görünen işaret) → doğru kapak (yanlışlar korkutur) → anahtar → çıkış.
// Gölge yolu labirentte arar (BFS, kapalı kapı/köprüsüz uçurum/kepenk/buhar geçilmez); lamba ışığında kalırsa çok yavaşlar.
import { ADIMLAR, HUCRE, TAVAN, malzemeler, mekanKur, golgeYap } from "./gece-korku.js";

const HARITA = [
  "################",
  "#S..D....#######",
  "########.#######",
  "#...UU.........#",
  "#.############D#",
  "######..G......#",
  "######.#########",
  "#...B.........##",
  "#.##############",
  "#......K.#######",
  "#......#########",
  "################"
];
const GIRIS = [1, 1], CIKIS = [8, 9], GOLGE_YUVA = [2, 1];
const SEMBOL = ["daire", "ucgen", "kare", "carpi", "baklava", "yildiz"];
const kis = (v, a, b) => Math.min(b, Math.max(a, v));
const yumusak = (a, b, x) => { const k = kis((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const merkez = ([x, z]) => ({ x: x * HUCRE, z: z * HUCRE });
const hucreOf = p => [Math.round(p.x / HUCRE), Math.round(p.z / HUCRE)];
const aciFark = a => Math.atan2(Math.sin(a), Math.cos(a));

// Duvar yüzündeki nokta ve o yüzden hücreye bakan dönüş (yerel +z odaya bakar).
const duvarNokta = ([gx, gz], [dx, dz], y, ic = 0.11) => ({ x: gx * HUCRE + dx * (HUCRE / 2 - ic), y, z: gz * HUCRE + dz * (HUCRE / 2 - ic), ry: Math.atan2(-dx, -dz) });

export function labirentPlan() {
  const acikCiz = (x, z) => (HARITA[z]?.[x] ?? "#") !== "#";
  const liste = [];
  const once = new Set([GIRIS.join()]), q = [GIRIS];
  for (let i = 0; i < q.length; i++) {
    liste.push(q[i]);
    for (const [dx, dz] of ADIMLAR) { const a = [q[i][0] + dx, q[i][1] + dz]; if (acikCiz(...a) && !once.has(a.join())) { once.add(a.join()); q.push(a); } }
  }
  return {
    klinik: false, harita: HARITA, giris: GIRIS, cikis: CIKIS, liste, koli: [], acik: acikCiz, sadeKoridor: true, girisPanelYok: true,
    zeminYok: (x, z) => HARITA[z]?.[x] === "U", cikisYazi: ["ACİL ÇIKIŞ", "ANAHTAR"]
  };
}

// Yanlış kapak korkutur mu: şansa bağlı. İlk korkutma ilk 3 yanlıştan birinde, sonraki her biri bir öncekinden sonraki 2 yanlıştan birinde.
// Anahtar bulunduktan (doğru kapak açıldıktan) sonra korkutma yok.
export function yanlisKapak(s, rast = Math.random) {
  if (s.anahtar !== "yok") return false;
  if (++s.korkuSay < s.korkuSira) return false;
  s.korkuSay = 0; s.korkuSira = 1 + Math.floor(rast() * 2);
  return true;
}
// Oyun durumu: dinamik geçilebilirlik bayraklara bağlı.
export function labirentDurum(kolay = false, zor = false, rast = Math.random) {
  const sira = SEMBOL.slice(); for (let i = sira.length - 1; i > 0; i--) { const j = Math.floor(rast() * (i + 1)); [sira[i], sira[j]] = [sira[j], sira[i]]; }
  return {
    ...merkez(GIRIS), a: Math.PI / 2, ad: 0, adD: {}, egim: 0, yatRef: 0, kam: 0, iz: 0, adimHiz: 0,
    can: kolay ? 4 : 3, sure: kolay ? 600 : zor ? 360 : 480, tam: 0, gec: 0, son: "", olay: "",
    kapi1: 0, kapi2: 0, kopru: 0, salter: "duvar", kepenk: 0, buhar: 1, vana: 0, kapak: Array(6).fill(0), anahtar: "yok", cikisKapi: 0,
    dogru: Math.floor(rast() * 6), semboller: sira, ipucuGor: 0, kontrol: GIRIS.slice(), gorundu: false, uyandi: false,
    uzD: {}, lamba: { x: 0, y: 0, ax: 0, ay: 0 }, el: { var: false, nx: 0.3, ny: -0.6, gx: 0.3, gy: -0.6, uz: 0 },
    hedef: null, tutT: 0, surukle: null, korku: 0, korkuT: 0, korkuSay: 0, korkuSira: 1 + Math.floor(rast() * 3),      // ilk 3 yanlış kapaktan birinde korkutma
    av: { ...merkez(GOLGE_YUVA), a: 0, t: 0, adim: 0, yol: [], aktif: false, bekle: 0, isikta: 0, ofke: 0 },
    zorluk: kolay ? 0.82 : zor ? 1.2 : 1
  };
}
export function acikMi(s, x, z) {
  const c = HARITA[z]?.[x] ?? "#";
  if (c === "#") return false;
  if (c === "D") return (x === 4 ? s.kapi1 : s.kapi2) >= 0.7;
  if (c === "U") return s.kopru >= 1;
  if (c === "G") return s.kepenk >= 0.85;
  if (c === "B") return s.buhar <= 0;
  if (c === "K") return s.cikisKapi >= 0.7;
  return true;
}
const serbest = (s, x, z) => [-0.21, 0.21].every(dx => [-0.21, 0.21].every(dz => acikMi(s, Math.round((x + dx) / HUCRE), Math.round((z + dz) / HUCRE))));
function gorus(s, a, b) {
  const n = Math.max(1, Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 0.34));
  for (let i = 1; i <= n; i++) if (!acikMi(s, ...hucreOf({ x: a.x + (b.x - a.x) * i / n, z: a.z + (b.z - a.z) * i / n }))) return false;
  return true;
}
export function yolAra(s, bas, son) {
  const k = c => c[0] + ":" + c[1], once = new Map([[k(bas), null]]), q = [bas];
  for (let i = 0; i < q.length; i++) {
    if (k(q[i]) === k(son)) { const r = [q[i]]; let p = once.get(k(q[i])); while (p) { r.push(p); p = once.get(k(p)); } return r.reverse(); }
    for (const [dx, dz] of ADIMLAR) { const a = [q[i][0] + dx, q[i][1] + dz]; if (acikMi(s, ...a) && !once.has(k(a))) { once.set(k(a), q[i]); q.push(a); } }
  }
  return [];
}
// Bir karelik yürüyüş + gölge. gaz 0..1, donus: radyan (bu karede dönülecek açı).
export function labirentAdim(s, dt, gaz, donus, yan = 0) {      // yan > 0: sola, < 0: sağa yürüme (bakışa dik)
  if (s.son) return;
  s.olay = ""; s.sure = Math.max(0, s.sure - dt); s.gec = Math.max(0, s.gec - dt);
  if (s.sure <= 0) { s.son = "sure"; return; }
  s.a += donus;
  const ix = Math.sin(s.a) * gaz + Math.cos(s.a) * yan, iz = Math.cos(s.a) * gaz - Math.sin(s.a) * yan;      // ileri (sin a, cos a), sol (cos a, −sin a)
  const ol = Math.max(1, Math.hypot(gaz, yan)), ox = s.x, oz = s.z, sx = ix / ol * 3.2 * dt, sz = iz / ol * 3.2 * dt;
  if (serbest(s, s.x + sx, s.z)) s.x += sx;
  if (serbest(s, s.x, s.z + sz)) s.z += sz;
  const il = Math.hypot(s.x - ox, s.z - oz); s.adimHiz = il / Math.max(dt, 1e-3);
  s.iz += il; if (s.iz > 0.88) { s.iz %= 0.88; s.olay = "adim"; }
  const [hx, hz] = hucreOf(s);
  if (hx === CIKIS[0] && hz === CIKIS[1] && s.cikisKapi >= 0.7) { s.son = "cikis"; return; }
  const av = s.av;
  if (!av.aktif) return;
  if (av.bekle > 0) { av.bekle -= dt; return; }
  av.t -= dt; av.ofke = Math.max(0, av.ofke - dt);
  if (av.t <= 0) { av.t = 0.3; av.yol = yolAra(s, hucreOf(av), [hx, hz]); if (av.yol.length) av.yol.shift(); }
  const v = (1.45 + (av.ofke > 0 ? 0.6 : 0)) * s.zorluk * (av.isikta ? 0.2 : 1);
  const hedef = av.yol.length ? merkez(av.yol[0]) : { x: s.x, z: s.z }, d = Math.hypot(hedef.x - av.x, hedef.z - av.z);
  if (av.yol.length && d < 0.05) av.yol.shift();
  else if (d > 1e-3) { const m = Math.min(d, dt * v); av.a = Math.atan2(hedef.x - av.x, hedef.z - av.z); av.x += (hedef.x - av.x) * m / d; av.z += (hedef.z - av.z) * m / d; av.adim += m; }
  if (s.gec <= 0 && Math.hypot(s.x - av.x, s.z - av.z) < 0.6 && gorus(s, s, av)) {
    s.can--; s.gec = 4; s.olay = "yakalandi";
    Object.assign(s, merkez(s.kontrol)); Object.assign(av, merkez(GOLGE_YUVA), { yol: [], t: 0, bekle: 6 });
    if (s.can <= 0) s.son = "yakalandi";
  }
}

// ---------- duvar / nesne dokuları ----------
function sembolCiz(c, tip, x, y, r) {
  c.beginPath();
  if (tip === "daire") c.arc(x, y, r, 0, 7);
  else if (tip === "ucgen") { c.moveTo(x, y - r); c.lineTo(x + r * 0.95, y + r * 0.75); c.lineTo(x - r * 0.95, y + r * 0.75); c.closePath(); }
  else if (tip === "kare") c.rect(x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6);
  else if (tip === "carpi") { c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); }
  else if (tip === "baklava") { c.moveTo(x, y - r); c.lineTo(x + r * 0.75, y); c.lineTo(x, y + r); c.lineTo(x - r * 0.75, y); c.closePath(); }
  else for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.42 : r; c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q); }
  if (tip !== "carpi") c.closePath();
  c.stroke();
}
function karalama(O, cizim, w = 256, h = 256) {
  return O.dokuYap(w, h, (c, W, H) => { c.clearRect(0, 0, W, H); c.lineCap = "round"; c.lineJoin = "round"; cizim(c, W, H); });
}

export default function labirentKur(O) {
  const { THREE, p, sil, birlestir } = O, T = s => O.t(s);
  const plan = labirentPlan();
  let grup, v, s, lambaMat, nesne = {}, murekkep = [], etk = [], korku, sonYazi = "\0", sonSol = "\0", sonKur = false, tasinan = null, salterM, anahtarM, buharP = [], kepenkG, kopruG, kapilar = {};
  const _v = new THREE.Vector3(), _w = new THREE.Vector3();

  // ---------- sahne ----------
  function kur() {
    grup = new THREE.Group(); grup.visible = false; O.sahne.add(grup);
    const yuz = malzemeler(O, false);
    v = mekanKur(O, plan, yuz); grup.add(v.grup); lambaMat = yuz.lamba;
    v.grup.traverse(o => { if (o.isAmbientLight) o.intensity = 0.03; });      // çok karanlık: yalnız lamba aydınlatır
    v.fener.angle = 0.5; v.fener.penumbra = 0.55; v.fener.distance = 12; v.fener.decay = 1.5;
    v.yakin.distance = 3.4;
    const kutu = (l, c, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) => l.push(p(yuz.ince, c, x, y, z, rx, ry, rz, w, h, d));
    const ekle = (l, m, par = grup) => { if (!l.length) return null; const a = new THREE.Mesh(birlestir(l), m); a.castShadow = a.receiveShadow = true; par.add(a); return a; };
    const tas = (par, l, m) => { const a = new THREE.Mesh(birlestir(l), m); a.castShadow = a.receiveShadow = true; par.add(a); return a; };
    const yerlestir = (g, n) => { g.position.set(n.x, n.y, n.z); g.rotation.y = n.ry; grup.add(g); return g; };
    const parilti = (renk = 0xffc070) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: renk, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.renderOrder = 5; return m; };

    // kapı: menteşe grubu döner; kol ön yüzde (oyuncunun geldiği taraf)
    function kapiYap(ad, cell, eksenX, yon) {      // eksenX: geçiş x boyunca (kapı z'yi kapatır); yon: oyuncunun geldiği taraf (-1 / +1)
      const { x, z } = merkez(cell), g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = eksenX ? (yon < 0 ? Math.PI / 2 : -Math.PI / 2) : (yon < 0 ? 0 : Math.PI); grup.add(g);      // yerel −z oyuncunun geldiği yöne bakar
      // yerel: kapı yüzü yerel −z'den gelen oyuncuya bakar; menteşe yerel −x kenarında
      const cer = []; kutu(cer, 0x3f3a33, -1.13, 1.2, 0, 0.3, 2.4, 0.2); kutu(cer, 0x3f3a33, 1.13, 1.2, 0, 0.3, 2.4, 0.2); kutu(cer, 0x3f3a33, 0, 2.43, 0, 2.3, 0.16, 0.2);
      kutu(cer, 0x2a2723, 0, 2.66, 0, 2.6, 0.4, 0.12);
      tas(g, cer, yuz.demir);
      const mente = new THREE.Group(); mente.position.set(-1.0, 0, 0); g.add(mente);
      const k = []; kutu(k, 0x5a4a39, 1.0, 1.18, 0, 1.96, 2.32, 0.07);
      for (const y of [0.35, 1.18, 2.0]) kutu(k, 0x4a3d30, 1.0, y, -0.045, 1.9, 0.1, 0.02);
      for (let i = 0; i < 7; i++) kutu(k, 0x63523f, 0.2 + i * 0.27, 1.18, -0.04, 0.012, 2.2, 0.012);
      for (const y of [0.4, 2.0]) kutu(k, 0x2b2a27, 0.03, y, -0.04, 0.12, 0.16, 0.05);
      tas(mente, k, yuz.ahsap ? new THREE.MeshStandardMaterial({ vertexColors: true, map: yuz.ahsap.map, normalMap: yuz.ahsap.normalMap, roughness: 0.92 }) : yuz.detay);
      const kolG = new THREE.Group(); kolG.position.set(1.72, 1.08, -0.06); mente.add(kolG);
      const kl = []; kutu(kl, 0x8a7a5c, 0, 0, -0.03, 0.06, 0.16, 0.02); kutu(kl, 0x9c8a62, -0.07, 0.03, -0.06, 0.16, 0.026, 0.026); kutu(kl, 0x2a2520, 0, -0.05, -0.04, 0.02, 0.03, 0.01);
      tas(kolG, kl, yuz.demir);
      const par = parilti(); kolG.add(par); par.position.set(-0.07, 0.03, -0.08);
      kapilar[ad] = { g, mente, kolG, par, yon };
      return kapilar[ad];
    }
    kapiYap("kapi1", [4, 1], true, -1);
    kapiYap("kapi2", [14, 4], false, -1);
    kapiYap("cikisKapi", [7, 9], true, -1);
    {      // çıkış kapısında kilit
      const k = kapilar.cikisKapi, kl = [];
      kutu(kl, 0x6d5a3c, 0, 0, -0.02, 0.12, 0.16, 0.05); kutu(kl, 0x111111, 0, -0.02, -0.05, 0.02, 0.05, 0.01);
      const kil = new THREE.Group(); kil.position.set(1.72, 1.32, -0.07); k.mente.add(kil); tas(kil, kl, yuz.demir); k.kilit = kil;
    }

    // uçurum: dipsiz karanlık, yan duvarlarda aşağı inen taş
    for (const cx of [4, 5]) {
      const { x, z } = merkez([cx, 3]), l = [];
      for (const sz of [-1, 1]) kutu(l, 0x3a352d, x, -3.0, z + sz * (HUCRE / 2 - 0.06), HUCRE, 6, 0.12);
      kutu(l, 0x050505, x, -6.1, z, HUCRE, 0.1, HUCRE);
      ekle(l, yuz.duvar);
    }
    for (const kx of [3.5, 5.5]) {      // uçurumun iki ucu: kırık döşeme kenarı ve aşağı inen kaya yüzü
      const l = [], x = kx * HUCRE + (kx < 4 ? -0.08 : 0.08);
      kutu(l, 0x4f4a42, x, -0.25, 3 * HUCRE, 0.16, 0.5, HUCRE); kutu(l, 0x3a352d, x, -3.3, 3 * HUCRE, 0.12, 5.6, HUCRE);
      ekle(l, yuz.demir);
    }
    kopruG = new THREE.Group(); kopruG.position.set(5.5 * HUCRE, 0, 3 * HUCRE); grup.add(kopruG);
    {      // köprü: doğudan batıya uzayan çelik ızgara kızak; s.kopru 0..1 uzunluğu
      const l = []; for (const sz of [-0.52, 0.52]) kutu(l, 0x55524a, -HUCRE, -0.06, sz, HUCRE * 2, 0.12, 0.08);
      for (let i = 0; i < 18; i++) kutu(l, 0x6b665a, -0.14 - i * 0.29, -0.03, 0, 0.06, 0.05, 1.04);
      for (let i = 0; i < 4; i++) kutu(l, 0x4a463e, -HUCRE, -0.05, -0.35 + i * 0.23, HUCRE * 2, 0.03, 0.03);
      const m = tas(kopruG, l, yuz.demir); m.position.x = 0;
      kopruG.userData.m = m;
    }
    // kol (köprü kolu): (6,3) kuzey duvarı
    {
      const n = duvarNokta([6, 3], [0, -1], 1.25), g = yerlestir(new THREE.Group(), n), l = [];
      kutu(l, 0x4b4f4a, 0, 0, 0.04, 0.36, 0.56, 0.08); kutu(l, 0x8a7c3c, 0, 0.2, 0.09, 0.3, 0.04, 0.01); kutu(l, 0x8a7c3c, 0, -0.2, 0.09, 0.3, 0.04, 0.01);
      tas(g, l, yuz.demir);
      const sap = new THREE.Group(); sap.position.set(0, 0, 0.1); g.add(sap);
      const sl = []; sl.push(p(sil(8), 0x6d6a60, 0, 0.18, 0.02, 0, 0, 0, 0.022, 0.36, 0.022)); sl.push(p(sil(10), 0x8f2a20, 0, 0.38, 0.02, 0, 0, Math.PI / 2, 0.035, 0.12, 0.035));
      tas(sap, sl, yuz.demir); sap.rotation.x = -0.55;
      const par = parilti(); sap.add(par); par.position.set(0, 0.38, 0.06);
      nesne.kol = { g, sap, par };
    }
    // sigorta kutusu (al): (1,4) güney duvarı
    {
      const n = duvarNokta([1, 4], [0, 1], 1.35), g = yerlestir(new THREE.Group(), n), l = [];
      kutu(l, 0x56605a, 0, 0, 0.06, 0.5, 0.66, 0.12); kutu(l, 0x2b302d, 0, 0, 0.125, 0.42, 0.56, 0.01);
      for (let i = 0; i < 3; i++) kutu(l, 0x7c7a6e, -0.12 + i * 0.12, 0.12, 0.135, 0.06, 0.1, 0.02);
      tas(g, l, yuz.demir);
      salterM = salterYap(); salterM.position.set(0, -0.12, 0.16); salterM.rotation.z = Math.PI / 2; g.add(salterM);
      const par = parilti(0xffd28a); g.add(par); par.position.set(0, -0.12, 0.2);
      nesne.sigorta = { g, par };
    }
    // pano soketi: (9,5) kuzey duvarı, yanında kepenk
    {
      const n = duvarNokta([9, 5], [0, -1], 1.35), g = yerlestir(new THREE.Group(), n), l = [];
      kutu(l, 0x56605a, 0, 0, 0.06, 0.56, 0.72, 0.12); kutu(l, 0x1b1d1c, 0, -0.12, 0.125, 0.2, 0.1, 0.01);
      kutu(l, 0x8a2a1e, 0, 0.22, 0.13, 0.4, 0.07, 0.01);
      tas(g, l, yuz.demir);
      const isik = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), new THREE.MeshBasicMaterial({ color: 0x551111 })); isik.position.set(0.18, 0.06, 0.13); g.add(isik);
      const yeni = salterYap(); yeni.position.set(0, -0.12, 0.16); yeni.rotation.z = Math.PI / 2; yeni.visible = false; g.add(yeni);
      const par = parilti(0x9fe0ff); g.add(par); par.position.set(0, -0.12, 0.2);
      nesne.soket = { g, isik, yeni, par };
    }
    // kepenk: (8,5), geçiş x boyunca
    {
      const { x, z } = merkez([8, 5]); kepenkG = new THREE.Group(); kepenkG.position.set(x, 0, z); kepenkG.rotation.y = Math.PI / 2; grup.add(kepenkG);
      const ray = []; for (const sx of [-1, 1]) kutu(ray, 0x3d3c37, sx * 1.22, 1.4, 0, 0.12, 2.8, 0.18); kutu(ray, 0x2d2c29, 0, 2.7, 0, 2.6, 0.3, 0.36);
      tas(kepenkG, ray, yuz.demir);
      const l = []; for (let i = 0; i < 18; i++) kutu(l, i % 2 ? 0x5e5b52 : 0x67645a, 0, 0.08 + i * 0.145, 0, 2.36, 0.13, 0.05);
      kepenkG.userData.lev = tas(kepenkG, l, yuz.demir);
    }
    // buhar borusu: (4,7) tavanda patlak boru, vana (5,7) kuzey duvarında
    {
      const { x, z } = merkez([4, 7]), l = [];
      l.push(p(sil(12), 0x4b4338, x, TAVAN - 0.25, z, 0, 0, Math.PI / 2, 0.11, HUCRE, 0.11));
      for (const sx of [-0.9, 0.9]) l.push(p(sil(12), 0x6a5a45, x + sx, TAVAN - 0.25, z, 0, 0, Math.PI / 2, 0.14, 0.08, 0.14));
      kutu(l, 0x2a2620, x, TAVAN - 0.36, z, 0.18, 0.06, 0.14);
      ekle(l, yuz.demir);
      const buharMat = new THREE.MeshBasicMaterial({ map: karalama(O, (c, W, H) => { const g = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2); g.addColorStop(0, "rgba(225,225,220,.55)"); g.addColorStop(1, "rgba(225,225,220,0)"); c.fillStyle = g; c.fillRect(0, 0, W, H); }, 64, 64), transparent: true, depthWrite: false, opacity: 0.5 });
      for (let i = 0; i < 26; i++) { const m = new THREE.Sprite(buharMat.clone()); m.userData = { t: i / 26, ox: (Math.random() - 0.5) * 0.4, oz: (Math.random() - 0.5) * 1.6 }; m.position.set(x, TAVAN - 0.4, z); grup.add(m); buharP.push(m); }
      buharP.x = x; buharP.z = z;
      const n = duvarNokta([5, 7], [0, -1], 1.3), g = yerlestir(new THREE.Group(), n), bl = [];
      bl.push(p(sil(10), 0x55504a, 0, 0, 0.08, Math.PI / 2, 0, 0, 0.05, 0.16, 0.05));
      tas(g, bl, yuz.demir);
      const cark = new THREE.Group(); cark.position.set(0, 0, 0.17); g.add(cark);
      const cl = []; cl.push(p(new THREE.TorusGeometry(0.2, 0.022, 8, 28), 0x8a2b22, 0, 0, 0));
      for (let i = 0; i < 4; i++) cl.push(p(sil(6), 0x7a261e, 0, 0, 0, 0, 0, i * Math.PI / 4, 0.014, 0.4, 0.014));
      cl.push(p(sil(10), 0x4a4540, 0, 0, 0, Math.PI / 2, 0, 0, 0.04, 0.05, 0.04));
      tas(cark, cl, yuz.demir);
      const par = parilti(0xffb080); cark.add(par); par.position.set(0.2, 0, 0.03);
      nesne.vana = { g, cark, par };
    }
    // kapaklar: (1..6,10) güney duvarı; doğrusu anahtar saklar, yanlışlar korkutur
    nesne.kapak = [];
    for (let i = 0; i < 6; i++) {
      const n = duvarNokta([1 + i, 10], [0, 1], 1.05), g = yerlestir(new THREE.Group(), n), l = [];
      kutu(l, 0x3e3f3a, 0, 0, 0.02, 0.66, 0.66, 0.06); kutu(l, 0x050505, 0, 0, 0.051, 0.52, 0.52, 0.01);
      tas(g, l, yuz.demir);
      const mente = new THREE.Group(); mente.position.set(-0.27, 0, 0.07); g.add(mente);
      const kl = []; kutu(kl, 0x575851, 0.27, 0, 0, 0.54, 0.54, 0.03); kutu(kl, 0x77735f, 0.47, 0, 0.025, 0.03, 0.12, 0.03);
      tas(mente, kl, yuz.demir);
      const sem = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.8, map: null }));
      sem.position.set(0.27, 0, 0.017); mente.add(sem);
      const par = parilti(); mente.add(par); par.position.set(0.47, 0, 0.05);
      nesne.kapak.push({ g, mente, sem, par });
    }
    anahtarM = anahtarYap(); anahtarM.visible = false; grup.add(anahtarM);
    // gizli mürekkep: yalnız lamba konisinde görünür (ipucu, yön oku, ilk ders)
    function murekkepYap(n, w, h, cizim) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: karalama(O, cizim), transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
      m.position.set(n.x, n.y, n.z); m.rotation.y = n.ry; m.renderOrder = 3; grup.add(m); murekkep.push(m); return m;
    }
    nesne.ipucu = murekkepYap(duvarNokta([13, 7], [1, 0], 1.55, 0.068), 1.4, 1.4, () => {});
    murekkepYap(duvarNokta([7, 7], [0, 1], 1.5, 0.068), 1.5, 0.75, (c, W, H) => { c.strokeStyle = "rgba(200,60,40,.92)"; c.lineWidth = 12; c.beginPath(); c.moveTo(30, H / 2); c.lineTo(W - 40, H / 2); c.moveTo(W - 90, H / 2 - 50); c.lineTo(W - 40, H / 2); c.lineTo(W - 90, H / 2 + 50); c.stroke(); });
    murekkepYap(duvarNokta([2, 1], [0, -1], 1.6, 0.068), 1.8, 0.9, (c, W, H) => { c.fillStyle = "rgba(200,70,45,.9)"; c.font = "bold 40px serif"; c.textAlign = "center"; c.fillText("IŞIK", W / 2, H * 0.38); c.fillText("GÖSTERİR", W / 2, H * 0.72); });
    murekkepYap(duvarNokta([2, 9], [0, -1], 1.6, 0.068), 1.6, 0.8, (c, W, H) => { c.strokeStyle = "rgba(200,70,45,.85)"; c.lineWidth = 7; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(30 + i * 40, 30); c.lineTo(10 + i * 44, H - 20); c.stroke(); } });      // pençe izleri
    // korkutma: kamera önünde fırlayan gölge (kapak ve yakalanma)
    korku = golgeYap(O); korku.g.visible = false; grup.add(korku.g);
    // çıkış: yeşil ışık
    const cl = new THREE.PointLight(0x9fe6c0, 0, 5, 2); { const c = merkez(CIKIS); cl.position.set(c.x, 2.3, c.z); } grup.add(cl); nesne.cikisIsik = cl;
  }
  function salterYap() {
    const g = new THREE.Group(), l = [];
    l.push(p(sil(12), 0xd8d2c2, 0, 0, 0, 0, 0, 0, 0.022, 0.1, 0.022));
    for (const y of [-0.058, 0.058]) l.push(p(sil(12), 0xb08a48, 0, y, 0, 0, 0, 0, 0.025, 0.018, 0.025));
    l.push(p(sil(8), 0x8a2a20, 0, 0, 0.022, Math.PI / 2, 0, 0, 0.008, 0.012, 0.008));
    g.add(new THREE.Mesh(birlestir(l), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.4 })));
    return g;
  }
  function anahtarYap() {
    const g = new THREE.Group(), l = [];
    l.push(p(new THREE.TorusGeometry(0.03, 0.007, 6, 16), 0x7d6a45, 0, 0.06, 0));
    l.push(p(sil(6), 0x7d6a45, 0, -0.01, 0, 0, 0, 0, 0.006, 0.11, 0.006));
    l.push(p(sil(4), 0x7d6a45, 0.012, -0.055, 0, 0, 0, 0, 0.012, 0.02, 0.004));
    g.add(new THREE.Mesh(birlestir(l), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.7 })));
    return g;
  }
  // FPS katmanında elde taşınan nesne (sigorta / anahtar), fps-kollar ekipman sahnesine eklenir
  let eldeSalter = null, eldeAnahtar = null;
  function eldeNesne() {
    if (!eldeSalter) { eldeSalter = salterYap(); eldeSalter.scale.setScalar(0.9); eldeAnahtar = anahtarYap(); eldeAnahtar.scale.setScalar(0.9); }
    return tasinan === "salter" ? eldeSalter : tasinan === "anahtar" ? eldeAnahtar : null;
  }

  // ---------- etkileşim hedefleri ----------
  // nokta(): dünya konumu, uygun(): şu an kullanılabilir mi, tur: "tut" (anında) | "cek" (tut + aşağı çek) | "cevir" (tut + daire)
  function hedefler() {
    const kapiN = k => kapilar[k].kolG.getWorldPosition(new THREE.Vector3());
    const L = [
      { ad: "kapi1", tur: "tut", nokta: () => kapiN("kapi1"), uygun: () => s.kapi1 === 0, yap: () => { s.kapi1 = 0.01; O.cal("kapiAc", 0.6, 0.9); } },
      { ad: "kapi2", tur: "tut", nokta: () => kapiN("kapi2"), uygun: () => s.kapi2 === 0, yap: () => { s.kapi2 = 0.01; O.cal("kapiAc", 0.6, 0.85); } },
      { ad: "kol", tur: "cek", nokta: () => nesne.kol.par.getWorldPosition(new THREE.Vector3()), uygun: () => s.kopru === 0, yap: () => { s.kopru = 0.001; O.cal("kolCek", 0.8); s.kontrol = [6, 3]; } },
      { ad: "sigorta", tur: "tut", nokta: () => nesne.sigorta.par.getWorldPosition(new THREE.Vector3()), uygun: () => s.salter === "duvar" && s.kopru >= 1, yap: () => { s.salter = "elde"; tasinan = "salter"; O.cal("salterTak", 0.5, 1.3); s.kontrol = [3, 3]; golgeUyan(); } },
      { ad: "soket", tur: "tut", nokta: () => nesne.soket.par.getWorldPosition(new THREE.Vector3()), uygun: () => s.salter === "elde", neden: () => s.salter === "duvar" ? T("Panoda sigorta eksik") : "", yap: () => { s.salter = "takili"; tasinan = null; O.cal("salterTak", 0.8); s.kepenk = 0.001; s.kontrol = [9, 5]; } },
      { ad: "vana", tur: "cevir", nokta: () => nesne.vana.cark.getWorldPosition(new THREE.Vector3()), uygun: () => s.buhar > 0 && s.kepenk >= 0.85, yap: () => { s.vana = 1; O.cal("vanaDon", 0.7, 0.8); s.kontrol = [6, 7]; } },
      { ad: "anahtar", tur: "tut", nokta: () => anahtarM.getWorldPosition(new THREE.Vector3()), uygun: () => s.anahtar === "kapakta" && s.kapak[s.dogru] >= 0.9, yap: () => { s.anahtar = "elde"; tasinan = "anahtar"; anahtarM.visible = false; O.cal("bonus", 0.5); s.kontrol = [3, 9]; } },
      { ad: "cikisKapi", tur: "tut", nokta: () => kapilar.cikisKapi.kilit.getWorldPosition(new THREE.Vector3()), uygun: () => s.cikisKapi === 0, yap: () => {
        if (s.anahtar !== "elde") { mesajYaz(T("Kilitli. Anahtar gerek.")); O.cal("teneke", 0.4); return false; }
        s.anahtar = "takili"; tasinan = null; s.cikisKapi = 0.01; O.cal("kilitAc", 0.8); O.cal("kapiAc", 0.6, 0.7); } }
    ];
    nesne.kapak.forEach((k, i) => L.push({ ad: "kapak" + i, tur: "tut", nokta: () => k.par.getWorldPosition(new THREE.Vector3()), uygun: () => s.kapak[i] === 0 && s.vana >= 1,
      yap: () => {
        s.kapak[i] = 0.01; O.cal("kapakAc", 0.7, 0.9 + Math.random() * 0.2);
        if (i === s.dogru) { s.anahtar = "kapakta"; anahtarM.visible = true; const n = duvarNokta([1 + i, 10], [0, 1], 1.0, 0.2); anahtarM.position.set(n.x, n.y, n.z); anahtarM.rotation.y = n.ry; }
        else { if (yanlisKapak(s)) korkut(); if (s.av.aktif) { s.av.ofke = 6; s.av.t = 0; } }
      } }));
    return L;
  }
  function golgeUyan() {
    s.av.aktif = true; s.uyandi = true; Object.assign(s.av, merkez(GOLGE_YUVA), { bekle: 4, yol: [] });
    O.cal("gerilimYanki", 0.9, 0.7); mesajYaz(T("Bir şey uyandı... Lambanı ona tut, yavaşlar."), 4);
  }
  function korkut() { s.korkuT = 0.9; O.cal("korkuCiglik", 1); O.sarsinti(0.45); O.flas?.(); }
  let mesaj = "", mesajT = 0;
  function mesajYaz(m, t = 2.4) { mesaj = m; mesajT = t; }

  // ---------- girdi ----------
  // Dönüş yalnız belden yana eğilme: gövde çizgisi (kalça ortası → omuz ortası) dikeyden EGIL_OLU (30°, saat 11-1 arası) fazla yatınca
  // başlar, EGIL_TAM daha yatınca tam (1) olur. Yürüme yalnız bacaklar (ayak bileği / diz); kollar, baş, gövde kayması sayılmaz.
  const EGIL_OLU = Math.PI / 6, EGIL_TAM = Math.PI * 25 / 180;
  const YAT_DON = Math.PI / 2, YAT_HIS = 0.08, FARE_DON = 0.0026;      // FARE_DON: fare pikseli başına dönüş (rad)
  function poz(P, dt) {
    if (!s || !P?.var) return;
    const gen = Math.max(P.tgen || P.gen || 0.2, 0.05), oran = P.oran || 1;
    const bacak = (P.ayakSol.g > 0.4 || P.dizSol.g > 0.4) && (P.ayakSag.g > 0.4 || P.dizSag.g > 0.4);
    if (bacak) { O.uzuvHiz(s.uzD, P, dt, "sira"); s.ad = s.uzD.eL + s.uzD.eR; } else { O.uzuvSifirla(s.uzD); s.ad = 0; }      // bacaklar görünmüyor: yürüme yok
    if (P.kalcaG > 0.5) {      // + sağa yatık (P aynalı: x büyüdükçe oyuncunun sağı)
      const aci = Math.atan2((P.ox - P.kalcaX) * oran, Math.max(0.02, P.kalcaY - P.oy)), fazla = Math.abs(aci) - EGIL_OLU;
      s.egim = fazla > 0 ? Math.sign(aci) * Math.min(1, fazla / EGIL_TAM) : 0;
    } else s.egim = 0;
    s.kam = 0.4;
    const L = P.sol, R = P.sag;
    if (L?.g > 0.3) {      // sol el: lamba (bilek omuza göre)
      const lx = (L.x - L.sx) / gen, ly = (L.sy - L.y) / (gen * oran);
      s.lamba.x = kis((lx + 0.25) / 0.9, -1, 1); s.lamba.y = kis((ly + 0.55) / 1.1, -1, 1);
    }
    if (R?.g > 0.3) {      // sağ el: öne uzatınca imleç (bilek omuza göre ekran konumu)
      const k = (R.x - R.sx) / gen, vv = (R.sy - R.y) / (gen * oran);
      s.el.var = true;      // el doğrudan oyuncunun sağ eline bağlı: görünürken hep ekranda, nereye giderse oraya
      s.el.gx = kis(0.25 + k * 0.8, -0.95, 0.95); s.el.gy = kis(-0.05 + vv * 0.6, -0.95, 0.9);
    } else s.el.var = false;
  }
  function kumanda(dt) {
    // PC testi: W/S ileri geri, A/D yana yürüme, ←/→ ya da fare (tuvale tıklayınca kilitlenir, Esc bırakır) dönüş
    const t = O.tus, ileri = !!(t.ArrowUp || t.w || t.W), geri = !!(t.ArrowDown || t.s || t.S);
    const yonTus = Number(!!t.ArrowLeft) - Number(!!t.ArrowRight);
    const yan = (Number(!!(t.a || t.A)) - Number(!!(t.d || t.D))) * 0.75, fareDx = O.fareAl();
    let gaz = 0, donus = yonTus * 2.0 * dt - fareDx * FARE_DON;
    if (ileri || geri) gaz = Number(ileri) - Number(geri) * 0.6;
    else if (O.kameraKontrol()) { s.kam = Math.max(0, s.kam - dt); if (s.kam > 0) gaz = kis((s.ad - 0.1) / 0.9, 0, 1); }      // s.ad: iki bacağın toplamı 0..2
    if (!yonTus && !fareDx && O.kameraKontrol() && s.kam > 0) {      // Saklambaç dönüşü: yatış açısı kadar döner, yatık bekleyince dönmez
      const e = s.egim; let r = s.yatRef || 0;
      if (e * r < 0) r = 0;
      if (Math.abs(e) > Math.abs(r)) { donus -= (e - r) * YAT_DON; r = e; }
      else if (Math.abs(e) < Math.abs(r) - YAT_HIS) r = e + Math.sign(r) * YAT_HIS;
      s.yatRef = r;
    } else s.yatRef = 0;
    if (!O.kameraKontrol()) { s.lamba.x = 0; s.lamba.y = 0; }      // klavyede lamba düz tutulur
    // E (kamera açık olsa da çalışır): bir kez basmak yeter. Önündeki en yakın hedef seçilir, el oraya uzanır,
    // tutma / çekme / çevirme kendiliğinden yapılır; iş bitince ya da 6 sn sonra bırakır. Tekrar E: vazgeç.
    const eBas = !!(t.e || t.E);
    if (eBas && !s.eOnce) {
      if (s.klv) s.klv = null;
      else { const h = klavyeHedef(); if (h) { s.klv = { h, t: 0 }; s.surukle = null; s.hedef = null; s.tutT = 0; } else mesajYaz(klavyeHedef(true) || T("Yakında kullanılacak bir şey yok"), 1.8); }
    }
    s.eOnce = eBas;
    if (s.klv) {
      const k = s.klv; k.t += dt;
      if (!k.h.uygun() || k.t > 6) s.klv = null;
      else {
        const e = ekranda(k.h.nokta()) || { nx: 0, ny: 0 }, g = s.surukle, gt = g?.t || 0;
        s.el.var = true; s.el.gx = kis(e.nx, -0.95, 0.95); s.el.gy = kis(e.ny, -0.95, 0.9);
        if (g?.tur === "cek") s.el.gy = g.y0 - Math.min(0.45, gt * 0.6);
        if (g?.tur === "cevir") { const a = gt * 7; s.el.gx = e.nx + Math.cos(a) * 0.14; s.el.gy = e.ny + Math.sin(a) * 0.14; }
      }
    }
    if (s.klvOnce && !s.klv) s.el.var = false;      // otomatik uzanma bitti: el iner (kamera açıksa poz yine yazar)
    s.klvOnce = !!s.klv;
    return [gaz, donus, yan];
  }
  // ekran (ndc) konumu
  function ekranda(pt) {
    _v.copy(pt).project(O.kamera);
    return _v.z < 1 && _v.z > -1 ? { nx: _v.x, ny: _v.y } : null;
  }
  // klavye: önündeki (±75°) 2,6 m içindeki kullanılabilir en yakın hedef; ekranda olması gerekmez
  function klavyeHedef(neden = false) {      // neden: kullanılamayan yakın hedefin sebebi (ör. sigorta eksik)
    let en = null;
    for (const h of etk) {
      if (neden ? h.uygun() || !h.neden?.() : !h.uygun()) continue;
      const pt = h.nokta(), d = Math.hypot(pt.x - s.x, pt.z - s.z);
      if (d > 2.6 || Math.abs(aciFark(Math.atan2(pt.x - s.x, pt.z - s.z) - s.a)) > 1.3) continue;
      if (!en || d < en.d) en = { h, d };
    }
    return neden ? en?.h.neden() || "" : en?.h || null;
  }
  function enYakin() {
    let en = null;
    for (const h of etk) {
      if (!h.uygun()) continue;
      const pt = h.nokta(); if (Math.hypot(pt.x - s.x, pt.z - s.z) > 2.4) continue;
      const e = ekranda(pt); if (!e || Math.abs(e.nx) > 1 || Math.abs(e.ny) > 1) continue;
      const d = Math.hypot(e.nx - (s.el.var ? s.el.nx : 0), e.ny - (s.el.var ? s.el.ny : 0));
      if (!en || d < en.d) en = { h, d, nx: e.nx, ny: e.ny };
    }
    return en;
  }
  function etkilesim(dt) {
    const el = s.el;
    el.nx += (el.gx - el.nx) * Math.min(1, dt * 14); el.ny += (el.gy - el.ny) * Math.min(1, dt * 14);
    if (!el.var) { s.hedef = null; s.tutT = 0; s.surukle = null; return; }
    if (s.surukle) {      // tutulan kol / vana: el hareketi işi yapar
      const g = s.surukle; g.t = (g.t || 0) + dt;
      const e = ekranda(g.h.nokta());
      if (!e || Math.hypot(e.nx - el.nx, e.ny - el.ny) > 0.55) { s.surukle = null; return; }      // el çok uzaklaştı: bıraktı
      if (g.tur === "cek") {
        g.ilerle = kis((g.y0 - el.ny) / 0.32, 0, 1);
        if (g.ilerle >= 1) { g.h.yap(); s.surukle = null; s.klv = null; }
      } else {
        const a = Math.atan2(el.ny - e.ny, el.nx - e.nx);
        if (g.a0 !== undefined) { const d = aciFark(a - g.a0); if (Math.hypot(el.ny - e.ny, el.nx - e.nx) > 0.04) g.top += Math.abs(d); }
        g.a0 = a; g.ilerle = kis(g.top / (Math.PI * 3), 0, 1);
        if (g.ilerle >= 1) { g.h.yap(); s.surukle = null; s.klv = null; }
      }
      return;
    }
    const en = s.klv ? { h: s.klv.h, d: 0 } : enYakin(), yeni = en && en.d < 0.22 ? en.h : null;      // klavyede hedef kesin, elde tolerans 0.22
    if (yeni !== s.hedef) { s.hedef = yeni; s.tutT = 0; }
    if (!s.hedef) return;
    s.tutT += dt;
    if (s.tutT >= 0.45) {
      s.tutT = 0;
      if (s.hedef.tur === "tut") { s.hedef.yap(); s.hedef = null; s.klv = null; }
      else { s.surukle = { h: s.hedef, tur: s.hedef.tur, y0: el.ny, top: 0, ilerle: 0 }; O.cal("metalCarp", 0.25, 1.4); s.hedef = null; }
    }
  }

  // ---------- kare ----------
  function sahneGuncelle(dt) {
    const zaman = O.zaman();
    // kapılar
    for (const [ad, k] of Object.entries(kapilar)) {
      if (s[ad] > 0 && s[ad] < 1) s[ad] = Math.min(1, s[ad] + dt * 0.9);
      const a = s[ad]; k.kolG.rotation.z = a > 0 ? Math.min(1, a * 6) * 0.7 : 0; k.mente.rotation.y = -yumusak(0.12, 1, a) * 1.75;
      k.par.material.opacity = hedefParilti(ad);
    }
    if (kapilar.cikisKapi.kilit) kapilar.cikisKapi.kilit.rotation.z = s.cikisKapi > 0 ? Math.min(1, s.cikisKapi * 5) * 1.5 : 0;
    // köprü
    if (s.kopru > 0 && s.kopru < 1) { s.kopru = Math.min(1, s.kopru + dt * 0.55); if (Math.random() < dt * 8) O.cal("kopru", 0.25, 0.9 + Math.random() * 0.2); }
    kopruG.userData.m.position.x = (1 - s.kopru) * HUCRE * 2 + 0.02; kopruG.visible = s.kopru > 0;
    nesne.kol.sap.rotation.x += ((s.kopru > 0 ? 0.6 : -0.55 + (s.surukle?.h.ad === "kol" ? s.surukle.ilerle * 1.1 : 0)) - nesne.kol.sap.rotation.x) * Math.min(1, dt * 10);
    nesne.kol.par.material.opacity = hedefParilti("kol");
    // sigorta / soket / kepenk
    salterM.visible = s.salter === "duvar"; nesne.sigorta.par.material.opacity = hedefParilti("sigorta");
    nesne.soket.yeni.visible = s.salter === "takili"; nesne.soket.par.material.opacity = hedefParilti("soket");
    nesne.soket.isik.material.color.setHex(s.salter === "takili" ? 0x7dff9a : (Math.sin(zaman * 4) > 0 ? 0xa01818 : 0x301010));
    if (s.kepenk > 0 && s.kepenk < 1) { s.kepenk = Math.min(1, s.kepenk + dt * 0.4); if (Math.random() < dt * 6) O.cal("metalCarp", 0.18, 0.6); }
    kepenkG.userData.lev.position.y = s.kepenk * 2.3; kepenkG.userData.lev.scale.y = 1 - s.kepenk * 0.7;
    // vana / buhar
    const vanaG = s.surukle?.h.ad === "vana" ? s.surukle.ilerle : s.vana;
    nesne.vana.cark.rotation.z = -vanaG * Math.PI * 3; nesne.vana.par.material.opacity = hedefParilti("vana");
    if (s.vana >= 1) s.buhar = Math.max(0, s.buhar - dt * 0.8);
    const bk = s.buhar * (1 - (s.surukle?.h.ad === "vana" ? s.surukle.ilerle * 0.6 : 0));
    buharP.forEach(m => { const u = m.userData; u.t = (u.t + dt * 0.9) % 1; m.position.set(buharP.x + u.ox + u.t * 0.3, TAVAN - 0.4 - u.t * 2.2, buharP.z + u.oz * u.t); m.scale.setScalar(0.3 + u.t * 1.5); m.material.opacity = bk * 0.55 * Math.sin(u.t * Math.PI); m.visible = bk > 0.01; });
    O.sesDongu("buhar", bk > 0.01 && Math.hypot(s.x - buharP.x, s.z - buharP.z) < 12 ? 0.35 * bk : 0, 1);
    // kapaklar
    nesne.kapak.forEach((k, i) => {
      if (s.kapak[i] > 0 && s.kapak[i] < 1) s.kapak[i] = Math.min(1, s.kapak[i] + dt * 2.2);
      k.mente.rotation.y = -s.kapak[i] * 1.9; k.par.material.opacity = hedefParilti("kapak" + i);
    });
    if (anahtarM.visible) { anahtarM.rotation.z = Math.sin(zaman * 2) * 0.15; }
    // çıkış ışığı
    nesne.cikisIsik.intensity = s.cikisKapi > 0 ? 6 : 0;
  }
  function hedefParilti(ad) {
    const h = etk.find(q => q.ad === ad); if (!h || !h.uygun()) return 0;
    const pt = h.nokta(), d = Math.hypot(pt.x - s.x, pt.z - s.z);
    const yak = d < 2.4 ? 1 : 0.25 * yumusak(6, 2.4, d);
    const sec = s.hedef?.ad === ad ? 0.5 + s.tutT * 1.2 : 0;
    return kis((0.18 + 0.12 * Math.sin(O.zaman() * 4)) * yak + sec, 0, 1);
  }
  const _f = new THREE.Vector3();
  function isikHesap() {
    // lamba: sol el; konum kameranın sol önü, ışık yönü elin yönüne döner
    const L = s.lamba; L.ax += (L.x - L.ax) * 0.2; L.ay += (L.y - L.ay) * 0.2;
    const a = s.a, fx = Math.sin(a), fz = Math.cos(a), y = 1.62 + Math.sin(s.iz * 7.14) * Math.min(0.024, s.adimHiz * 0.009);
    const lx = fz * (0.31 - L.ax * 0.12), lz = -fx * (0.31 - L.ax * 0.12), px = s.x + fx * 0.43 + lx, pz = s.z + fz * 0.43 + lz, py = y - 0.3 + L.ay * 0.12;
    const yaw = a - L.ax * 0.55, pitch = -0.12 + L.ay * 0.38;
    const alev = 1 + 0.031 * Math.sin(s.iz * 8.4 + s.sure * 13) + 0.018 * Math.sin(s.sure * 21.7), kis_ = s.gec > 3.6 ? 0.6 : 1;
    v.yakin.position.set(px, py, pz); v.yakin.intensity = 4.2 * alev * kis_;
    v.fener.position.set(px, py + 0.05, pz);
    _f.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    v.fener.target.position.set(px + _f.x * 6, py + _f.y * 6, pz + _f.z * 6);
    v.fener.intensity = 24 * alev * kis_;
    // tavan lambaları: elektrik gelene kadar sönük
    const elektrik = s.salter === "takili";
    lambaMat.color.setHex(elektrik ? 0xffffff : 0x1c1a17);      // elektrik yokken tavan lambaları sönük
    v.isiklar.forEach((l, k) => {
      if (!elektrik) { l.intensity = 0; return; }
      if ((s.isikT || 0) <= 0 || !s.yakinL) { s.isikT = 0.3; s.yakinL = v.hedefler.map(h => [h, Math.hypot(h.x - s.x, h.z - s.z)]).filter(([h, d]) => d < 8 && gorus(s, s, h)).sort((a, b) => a[1] - b[1]).slice(0, 3); }
      const q = s.yakinL[k]?.[0]; if (!q) { l.intensity = 0; return; }
      l.position.set(q.x, 2.54, q.z); l.color.setHex(q.tip === "cikis" ? 0x94baaa : 0xb99d86); l.distance = 3.4;
      l.intensity = (q.tip === "cikis" ? 5 : 1.1) * (Math.sin(O.zaman() * 23 + k * 7) > 0.97 ? 0.2 : 1);      // titreyen floresan
    });
    v.kilitM.color.setHex(s.cikisKapi > 0 ? 0x7fd7a8 : 0xb67c54);
    // gizli mürekkep ve gölge: koni içinde mi?
    const koni = (pt, aci = 0.42, uzak = 7) => {
      _w.set(pt.x - px, pt.y - py, pt.z - pz); const d = _w.length(); if (d > uzak || d < 0.01) return 0;
      const c = _w.dot(_f) / d; return yumusak(Math.cos(aci), Math.cos(aci * 0.45), c) * yumusak(uzak, uzak * 0.6, d);
    };
    murekkep.forEach(m => { const k = koni(m.position, 0.38, 6.5) * (gorus(s, s, m.position) ? 1 : 0); m.material.opacity += (k - m.material.opacity) * 0.2; if (m === nesne.ipucu && k > 0.6) s.ipucuGor = 1; });
    const av = s.av, avP = { x: av.x, y: 1.4, z: av.z };
    av.isikta = av.aktif && koni(avP, 0.45, 8) > 0.35 && gorus(s, s, av);
  }
  function golgeCiz(dt) {
    const av = s.av;
    v.beden.visible = (av.aktif && av.bekle <= 0) || s.gorunT > 0;      // yakaladıktan sonra yuvada beklerken görünmez
    if (s.gorunT > 0) {      // köprüden önce uzakta bir an görünür (14,3)
      s.gorunT -= dt; const c = merkez([14, 3]); v.beden.position.set(c.x, 0, c.z); v.beden.rotation.y = -Math.PI / 2; v.canlandir(0, 0, "yuru", dt);
      if (s.gorunT <= 0) v.beden.visible = av.aktif && av.bekle <= 0;
      return;
    }
    if (!av.aktif) return;
    v.beden.position.set(av.x, Math.sin(av.adim * 9) * 0.02, av.z); v.beden.rotation.y = av.a;
    v.canlandir(av.adim, av.bekle > 0 ? 0 : 1, av.isikta ? "isik" : Math.hypot(av.x - s.x, av.z - s.z) < 1.6 ? "saldir" : "yuru", dt);
  }
  function korkuCiz(dt) {      // jumpscare: gölge yüze atılır, bir an titrer, birden yok olur (yürümez)
    const k = korku;
    if (s.korkuT <= 0) { k.g.visible = false; return; }
    s.korkuT -= dt;
    const t = 1 - s.korkuT / 0.9, fx = Math.sin(s.a), fz = Math.cos(s.a), yx = Math.cos(s.a), yz = -Math.sin(s.a);
    const uz = 1.25 - yumusak(0, 0.22, t) * 0.97, tit = t > 0.22 ? Math.sin(t * 90) * 0.025 : 0;
    k.g.visible = t < 0.78;
    k.g.position.set(s.x + fx * uz + yx * tit, 1.62 - 1.8, s.z + fz * uz + yz * tit); k.g.rotation.y = s.a + Math.PI;
    k.canlandir(0, 0, "saldir", dt);
    O.tehlike(t < 0.78 ? 0.9 : Math.max(0, 0.9 - (t - 0.78) * 6));
  }
  function kameraYaz() {
    const a = s.a, fx = Math.sin(a), fz = Math.cos(a), y = 1.62 + Math.sin(s.iz * 7.14) * Math.min(0.024, s.adimHiz * 0.009);
    O.hPoz.set(s.x, y, s.z); O.hBak.set(s.x + fx * 8, y - 0.22, s.z + fz * 8);
  }
  function gorev() {
    if (s.cikisKapi > 0) return T("Çık!");
    if (s.anahtar === "elde") return T("Anahtarla çıkış kapısını aç");
    if (s.vana >= 1) return s.ipucuGor ? T("İşaretli kapağı aç") : T("Doğru kapağı bul: ipucunu lambayla ara");
    if (s.kepenk >= 0.85) return T("Buharı kes: vanayı tut ve çevir");
    if (s.salter === "elde") return T("Sigortayı kepenk panosuna tak");
    if (s.kopru >= 1) return T("Sigortayı al");
    if (s.kapi1 > 0) return T("Uçurumun üstünden geç: kolu bul");
    return T("Kapıyı aç: sağ elini kapı koluna uzat");
  }
  function yaz() {
    const sol = gorev() + "   " + "♡".repeat(Math.max(0, s.can));
    if (sol !== sonSol) { sonSol = sol; O.solYaz(sol); }
    O.sureBar(s.sure / s.tam);
    let w = "";
    if (mesajT > 0) w = mesaj;
    else if (s.surukle) w = (s.surukle.tur === "cek" ? T("Aşağı çek") : T("Elini daire çizerek çevir")) + " " + Math.round(s.surukle.ilerle * 100) + "%";
    else if (s.hedef) w = T("Tut") + " " + Math.round(Math.min(1, s.tutT / 0.45) * 100) + "%";
    else if (s.av.isikta) w = T("Işıkta yavaşlıyor!");
    if (w !== sonYazi) { sonYazi = w; O.durumYaz(w); }
  }
  function bitir() {
    if (sonKur) return; sonKur = true;
    const gorevSay = [s.kapi1 > 0, s.kopru >= 1, s.salter !== "duvar", s.salter === "takili", s.vana >= 1, s.anahtar !== "yok" && s.anahtar !== "kapakta", s.cikisKapi > 0].filter(Boolean).length;
    const puan = gorevSay * 100 + (s.son === "cikis" ? 300 + Math.floor(s.sure) + s.can * 50 : 0);
    O.cal(s.son === "cikis" ? "basari" : "sureBitti", 0.51, 0.83); O.tehlike(0); O.sesDongu("buhar", 0);
    const m = s.son === "cikis" ? T("Acil çıkışa ulaştın") : s.son === "yakalandi" ? T("Gölge yolunu kesti") : T("Süre doldu!");
    O.bitir(puan, { baslik: m, satir: puan + " " + T("puan") });
  }
  // FPS katmanı: sol kol lambayı elin olduğu yere, sağ kol imlece götürür
  function fpsPoz() {
    if (!s) return null;
    const en = typeof innerWidth !== "undefined" ? innerWidth / Math.max(1, innerHeight) : 1.7, gen = kis(en * 0.17, 0.115, 0.29), th = Math.tan(Math.PI / 6) * 0.45;
    const L = s.lamba, el = s.el, sol = { konum: [-gen + L.ax * 0.1, -0.058 + L.ay * 0.06, -0.5], donus: [0.19 + L.ay * 0.25, -0.3 + L.ax * 0.3, 0.3] };
    const sag = el.var ? { konum: [el.nx * th * en, el.ny * th + 0.035, -0.35], donus: [0.1 + el.ny * 0.25, 0.08 - el.nx * 0.25, -0.12] }
      : { konum: [gen * 1.1, -0.34, -0.46], donus: [0.27, 0.28, -0.105] };
    const n = eldeNesne();
    if (n) { n.position.set(sag.konum[0], sag.konum[1] - 0.045, sag.konum[2] - 0.1); n.rotation.set(0.3, 0, 0.4); }
    return { tutus: "lamba", nesne: n, poz: [sol, sag] };
  }
  return [{
    id: "karanliklabirent", ad: "Karanlık Labirent", ikiKisi: false, elSerbest: true, elGerek: true, ayakGerek: true,
    amac: "Karanlık servis galerisinden çık: kapıları aç, köprüyü indir, sigortayı tak, buharı kes, doğru kapaktaki anahtarı bul.",
    ipucu: "Yerinde yürü, yana eğilerek dön. Sol elindeki lamba elinle döner, ışığın düştüğü yer görünür. Sağ elini öne uzatıp kapı koluna, şaltere, kola ya da vanaya getir ve bir an tut. Kolu tutup aşağı çek, vanayı tutup elinle daire çiz. Gölge ışıkta yavaşlar.",
    ogretici: [
      { tr: "Yerinde yürü", a: O.PZ.duz, b: O.PZ.bacSag, efekt: "↑", sonuc: "Koridorda ileri ilerlersin" },
      { tr: "Sağa ya da sola eğil", a: O.PZ.duz, b: O.PZ.direL, efekt: "↶", sonuc: "Ne kadar eğilirsen o kadar dönersin" },
      { tr: "Sol elin lambadır: elini oynat", a: Object.assign({}, O.PZ.duz, { lu: -0.6, ll: -1.4 }), b: Object.assign({}, O.PZ.duz, { lu: -1.4, ll: -1.8 }), efekt: "🏮", sonuc: "Işık elinin gösterdiği yere düşer" },
      { tr: "Sağ elini öne uzat, hedefin üstünde tut", a: O.PZ.duz, b: Object.assign({}, O.PZ.duz, { ru: 1.3, rl: 1.5 }), efekt: "✋🚪", sonuc: "Kapı açılır, şalter alınır" },
      { tr: "Kolu tutup aşağı çek, vanayı daire çizerek çevir", a: Object.assign({}, O.PZ.duz, { ru: 2.2, rl: 2.2 }), b: Object.assign({}, O.PZ.duz, { ru: 0.9, rl: 0.9 }), efekt: "⬇️🔄", sonuc: "Köprü iner, buhar kesilir" },
      { tr: "Gölgeye lambanı tut", a: O.PZ.duz, b: Object.assign({}, O.PZ.duz, { lu: -1.5, ll: -1.5 }), efekt: "🏮👤", sonuc: "Işıkta çok yavaşlar" }
    ],
    kur() { kur(); etk = hedefler(); },
    ac() {
      grup.visible = true; O.zeminGoster(false); O.oyuncular().forEach(x => { x.kok.visible = false; });
      s = labirentDurum(O.Z().kolay, O.Z().zor); s.tam = s.sure; s.gorunT = 0;
      for (const k of Object.values(kapilar)) { k.mente.rotation.y = 0; k.kolG.rotation.z = 0; }
      tasinan = null; anahtarM.visible = false; murekkep.forEach(m => { m.material.opacity = 0; });
      // ipucu: doğru kapağın sembolü; kapaklara sırayla semboller
      const cizSem = (tip, renk, kal) => karalama(O, (c, W, H) => { c.strokeStyle = renk; c.lineWidth = kal; sembolCiz(c, tip, W / 2, H / 2, W * 0.33); });
      nesne.kapak.forEach((k, i) => { k.sem.material.map?.dispose?.(); k.sem.material.map = cizSem(s.semboller[i], "rgba(220,214,190,.85)", 14); k.sem.material.needsUpdate = true; });
      nesne.ipucu.material.map?.dispose?.(); nesne.ipucu.material.map = cizSem(s.semboller[s.dogru], "rgba(205,55,40,.95)", 18); nesne.ipucu.material.needsUpdate = true;
      sonKur = false; sonYazi = "\0"; sonSol = "\0"; mesajT = 0;
      O.fov(69); O.kamHiz(12); sahneGuncelle(0); isikHesap(); golgeCiz(0); kameraYaz(); yaz();
      O.fareKilit(true); if (O.pcTest) mesajYaz(T("PC testi: W/S ileri geri, A/D yana, fare ile dön (ekrana tıkla, Esc bırakır), E kullan"), 6);
    },
    kapat() { O.fareKilit(false); grup.visible = false; O.zeminGoster(true); O.oyuncular().forEach(x => { x.kok.visible = true; }); O.tehlike(0); O.sureBar(null); O.kamHiz(4); O.sesDongu("buhar", 0); },
    bekle(dt) { if (s) { isikHesap(); golgeCiz(dt || 0.016); kameraYaz(); } },
    tus() {}, dokun() {},
    fpsPoz,
    poz(P, dt) { poz(P, dt || 0.033); },
    guncelle(dt) {
      if (sonKur) return 0;
      mesajT = Math.max(0, mesajT - dt); s.isikT = (s.isikT || 0) - dt;
      const [gaz, donus, yan] = kumanda(dt);
      labirentAdim(s, dt, gaz, donus, yan);
      if (s.olay === "adim") O.cal("adim", 0.22, 0.76);
      if (s.olay === "yakalandi") { O.cal("duvarCarp", 0.42, 0.72); korkut(); mesajYaz(T("Yakalandın! Son noktadan devam.")); s.surukle = null; s.klv = null; }
      if (!s.gorundu && s.kapi1 > 0 && Math.round(s.x / HUCRE) >= 7 && Math.round(s.z / HUCRE) === 3) { s.gorundu = true; s.gorunT = 1.3; O.cal("gerilimYanki", 0.7, 0.9); }
      etkilesim(dt);
      sahneGuncelle(dt); isikHesap(); golgeCiz(dt); korkuCiz(dt); kameraYaz(); yaz();
      if (s.korkuT <= 0) O.tehlike(s.av.aktif ? Math.max(0, 0.45 - Math.hypot(s.av.x - s.x, s.av.z - s.z) * 0.08) : 0);      // gölge yaklaştıkça kenarlar kızarır
      if (s.son) bitir();
      return 0;
    },
    onizle() {
      this.ac(); const c = merkez([2, 3]); s.x = c.x; s.z = c.z; s.a = -Math.PI / 2; s.kopru = 1; s.lamba.x = s.lamba.ax = 0.2;
      s.av.aktif = true; const g = merkez([13, 3]); s.av.x = g.x; s.av.z = g.z; s.av.a = Math.PI / 2;
      sahneGuncelle(0.05); isikHesap(); golgeCiz(0.05); kameraYaz();
    }
  }];
}
