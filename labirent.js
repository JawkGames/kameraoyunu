// Kamera Oyunu — KARANLIK LABİRENT (1 kişi, v0.32): elle çözülen görevli korku bölümü.
// Oynanış: yerinde yürü (O.adimHiz), yana yatarak dön (Saklambaç gibi: yatış açısı kadar döner, yatık bekleyince dönmez).
// Sol el gaz lambasıdır: lamba elinle sağa sola / aşağı yukarı gider, ışık konisi de oraya döner; çevre çok karanlık,
// lambanın tuttuğu yer aydınlanır. Sağ el etkileşimdir: elini öne uzatıp hedefin (kapı kolu, şalter, kol, vana, kapak) üstüne
// getir ve bir an tut. Bazı işler hareket ister: kolu tutup aşağı çek, vanayı tutup elini daire çizerek çevir.
// Görev zinciri (GOREV): kapı → kol (uçuruma köprü) → sigorta al (gölge uyanır) → kapı → sigortayı panoya tak (kepenk açılır)
// → vanayı çevir (buhar kesilir) → ipucu (yalnız lamba ışığında görünen işaret) → doğru kapak (yanlışlar korkutur) → anahtar → çıkış.
// Gölge yolu labirentte arar (BFS, kapalı kapı/köprüsüz uçurum/kepenk/buhar geçilmez); lamba ışığında kalırsa çok yavaşlar.
import { ADIMLAR, HUCRE } from "./gece-korku.js";
import labirentSahne from "./labirent-sahne.js";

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
export default function labirentKur(O) {
  const { THREE } = O, T = s => O.t(s), plan = labirentPlan();
  let W, s, etk = [], korku, golge, sonYazi = "\0", sonSol = "\0", sonKur = false, tasinan = null;      // W: sahne (labirent-sahne.js)
  const _v = new THREE.Vector3(), _w = new THREE.Vector3(), acik = (x, z) => acikMi(s, x, z), isikAcik = (x, z) => HARITA[z]?.[x] === "U" || acik(x, z), KM = O.korku;      // isikAcik: ışık uçurumun üstünden geçer

  // ---------- sahne ----------
  function kur() {
    W = labirentSahne(O, { plan, HARITA, duvarNokta, sembolCiz });
    golge = O.yaratik.golge(); golge.g.visible = false; W.g.add(golge.g);
    korku = O.yaratik.golge({ dumanSay: 44 }); korku.g.visible = false; W.g.add(korku.g);      // korkutma: kamera önünde fırlayan gölge (kapak ve yakalanma)
  }
  // Elde taşınan nesne (sigorta / anahtar): kamera önü katmanında çizilir
  let eldeSalter = null, eldeAnahtar = null;
  function eldeNesne() {
    if (!eldeSalter) { eldeSalter = W.sigortaYap(); eldeAnahtar = W.anahtarYap(); eldeAnahtar.scale.setScalar(1.2); }
    return tasinan === "salter" ? eldeSalter : tasinan === "anahtar" ? eldeAnahtar : null;
  }

  // ---------- etkileşim hedefleri ----------
  // nokta(): dünya konumu, uygun(): şu an kullanılabilir mi, tur: "tut" (anında) | "cek" (tut + aşağı çek) | "cevir" (tut + daire)
  function hedefler() {
    const N = ad => () => W.N[ad].getWorldPosition(new THREE.Vector3());
    const L = [
      { ad: "kapi1", tur: "tut", nokta: N("kapi1"), uygun: () => s.kapi1 === 0, yap: () => { s.kapi1 = 0.01; O.cal("kapiAc", 0.6, 0.9); } },
      { ad: "kapi2", tur: "tut", nokta: N("kapi2"), uygun: () => s.kapi2 === 0, yap: () => { s.kapi2 = 0.01; O.cal("kapiAc", 0.6, 0.85); } },
      { ad: "kol", tur: "cek", nokta: N("kol"), uygun: () => s.kopru === 0, yap: () => { s.kopru = 0.001; O.cal("kolCek", 0.8); s.kontrol = [6, 3]; } },
      { ad: "sigorta", tur: "tut", nokta: N("sigorta"), uygun: () => s.salter === "duvar" && s.kopru >= 1, yap: () => { s.salter = "elde"; tasinan = "salter"; O.cal("salterTak", 0.5, 1.3); s.kontrol = [3, 3]; golgeUyan(); } },
      { ad: "soket", tur: "tut", nokta: N("soket"), uygun: () => s.salter === "elde", neden: () => s.salter === "duvar" ? T("Panoda sigorta eksik") : "", yap: () => { s.salter = "takili"; tasinan = null; O.cal("salterTak", 0.8); s.kepenk = 0.001; s.kontrol = [9, 5]; } },
      { ad: "vana", tur: "cevir", nokta: N("vana"), uygun: () => s.buhar > 0 && s.kepenk >= 0.85, yap: () => { s.vana = 1; O.cal("vanaDon", 0.7, 0.8); s.kontrol = [6, 7]; } },
      { ad: "anahtar", tur: "tut", nokta: N("anahtar"), uygun: () => s.anahtar === "kapakta" && s.kapak[s.dogru] >= 0.9, yap: () => { s.anahtar = "elde"; tasinan = "anahtar"; W.anahtar.visible = false; O.cal("bonus", 0.5); s.kontrol = [3, 9]; } },
      { ad: "cikisKapi", tur: "tut", nokta: N("cikisKapi"), uygun: () => s.cikisKapi === 0, yap: () => {
        if (s.anahtar !== "elde") { mesajYaz(T("Kilitli. Anahtar gerek.")); O.cal("teneke", 0.4); return false; }
        s.anahtar = "takili"; tasinan = null; s.cikisKapi = 0.01; O.cal("kilitAc", 0.8); O.cal("kapiAc", 0.6, 0.7); } }
    ];
    for (let i = 0; i < 6; i++) L.push({ ad: "kapak" + i, tur: "tut", nokta: N("kapak" + i), uygun: () => s.kapak[i] === 0 && s.vana >= 1,
      yap: () => {
        s.kapak[i] = 0.01; O.cal("kapakAc", 0.7, 0.9 + Math.random() * 0.2);
        if (i === s.dogru) { s.anahtar = "kapakta"; W.anahtarKoy(i); }
        else { if (yanlisKapak(s)) korkut(); if (s.av.aktif) { s.av.ofke = 6; s.av.t = 0; } }
      } });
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
  function poz(P, dt, ara) {      // ara: kamera kareleri arasındaki tazeleme (yürüme hızı yalnız yeni kareden)
    if (!s || !P?.var) return;
    const gen = Math.max(P.tgen || P.gen || 0.2, 0.05), oran = P.oran || 1;
    const bacak = (P.ayakSol.g > 0.4 || P.dizSol.g > 0.4) && (P.ayakSag.g > 0.4 || P.dizSag.g > 0.4);
    if (!ara) { s.bacakT = bacak ? 0 : (s.bacakT || 0) + dt; if (bacak || s.bacakT > 1) { O.uzuvHiz(s.uzD, P, dt, "sira"); s.ad = s.uzD.eL + s.uzD.eR; } else { O.uzuvSifirla(s.uzD); s.ad = 0; } }      // bacaklar 1 sn görünmezse yarım vücut: yerinde yürürken omuzların inip kalkması sayılır
    if (P.kalcaG > 0.5) {      // + sağa yatık (P aynalı: x büyüdükçe oyuncunun sağı)
      const aci = Math.atan2((P.ox - P.kalcaX) * oran, Math.max(0.02, P.kalcaY - P.oy)), fazla = Math.abs(aci) * (P.k ? aci < 0 ? P.k.sol : P.k.sag : 1) - EGIL_OLU;      // P.k: oyuncunun yatabildiği kadarı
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
    { const k = 1 - Math.exp(-dt * 50); el.nx += (el.gx - el.nx) * k; el.ny += (el.gy - el.ny) * k; }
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
  // Zamanla ilerleyen kapı / köprü / kepenk / buhar / kapak (kural) ve sesleri; görüntüsü W.guncelle'de
  function sahneGuncelle(dt) {
    for (const ad of ["kapi1", "kapi2", "cikisKapi"]) if (s[ad] > 0 && s[ad] < 1) s[ad] = Math.min(1, s[ad] + dt * 0.9);
    if (s.kopru > 0 && s.kopru < 1) { s.kopru = Math.min(1, s.kopru + dt * 0.55); if (Math.random() < dt * 8) O.cal("kopru", 0.25, 0.9 + Math.random() * 0.2); }
    if (s.kepenk > 0 && s.kepenk < 1) { s.kepenk = Math.min(1, s.kepenk + dt * 0.4); if (Math.random() < dt * 6) O.cal("metalCarp", 0.18, 0.6); }
    if (s.vana >= 1) s.buhar = Math.max(0, s.buhar - dt * 0.8);
    const bk = s.buhar * (1 - (s.surukle?.h.ad === "vana" ? s.surukle.ilerle * 0.6 : 0));
    O.sesDongu("buhar", bk > 0.01 && Math.hypot(s.x - W.BUHAR.x, s.z - W.BUHAR.z) < 12 ? 0.35 * bk : 0, 1);
    for (let i = 0; i < 6; i++) if (s.kapak[i] > 0 && s.kapak[i] < 1) s.kapak[i] = Math.min(1, s.kapak[i] + dt * 2.2);
    W.guncelle(s, dt, hedefParilti);
  }
  function hedefParilti(ad) {
    const h = etk.find(q => q.ad === ad); if (!h || !h.uygun()) return 0;
    const pt = h.nokta(), d = Math.hypot(pt.x - s.x, pt.z - s.z);
    const yak = d < 2.4 ? 1 : 0.25 * yumusak(6, 2.4, d);
    const sec = s.hedef?.ad === ad ? 0.5 + s.tutT * 1.2 : 0;
    return kis((0.18 + 0.12 * Math.sin(O.zaman() * 4)) * yak + sec, 0, 1);
  }
  // Fener sol elde: yeri kameranın sol önü, yönü elin gösterdiği yer. Gölge yaklaşınca ışık titrer.
  const _f = new THREE.Vector3(), _p = new THREE.Vector3(), goz = () => 1.62 + Math.sin(s.iz * 7.14) * Math.min(0.024, s.adimHiz * 0.009);
  function isikHesap(dt = 1 / 60) {
    const L = s.lamba; L.ax += (L.x - L.ax) * 0.42; L.ay += (L.y - L.ay) * 0.42;
    const a = s.a, fx = Math.sin(a), fz = Math.cos(a), yan = 0.30 - L.ax * 0.12, yaw = a - L.ax * 0.55, pitch = -0.07 + L.ay * 0.38, zaman = O.zaman(), av = s.av;
    { const g = goz(), ileri = Math.max(0.1, Math.min(0.62, W.mekan.isin(s.x, g, s.z, _w.set(fx, 0, fz), 1.2, isikAcik) - 0.22)); _p.set(s.x + fx * ileri + fz * yan, g - 0.27 + L.ay * 0.12, s.z + fz * ileri - fx * yan); if (!isikAcik(...hucreOf(_p))) _p.set(s.x + fx * ileri * 0.5, _p.y, s.z + fz * ileri * 0.5); } _f.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    const yakin = av.aktif && av.bekle <= 0 ? yumusak(7, 1.5, Math.hypot(av.x - s.x, av.z - s.z)) : 0, titre = (s.gec > 3.4 ? 0.35 + 0.3 * Math.random() : 1) * (1 - yakin * 0.45 * Math.max(0, Math.sin(zaman * 31) * Math.sin(zaman * 13.7)));
    W.mekan.goster(s.x, s.z); KM.fener.koy(_p, _f, { I: 165, mekan: W.mekan, acik: isikAcik, dt, titre });
    if ((s.lamT = (s.lamT || 0) - dt) <= 0) { s.lamT = 0.2; W.mekan.lambalar({ x: s.x, y: 1.6, z: s.z }); W.mekan.ortam(s.x, 1.4, s.z, _w); (s.ort ||= new THREE.Vector3()).lerp(_w, s.ortT ? 0.5 : 1); s.ortT = 1; } KM.fener.ortam(s.ort);
    // gizli mürekkep ve gölge: ışık konisinin içinde mi?
    const koni = (pt, aci = 0.42, uzak = 7) => { _w.subVectors(pt, _p); const d = _w.length(); if (d > uzak || d < 0.01) return 0; return yumusak(Math.cos(aci), Math.cos(aci * 0.45), _w.dot(_f) / d) * yumusak(uzak, uzak * 0.6, d); };
    W.murekkep.forEach(m => { const k = koni(m.position, 0.38, 6.5) * (gorus(s, s, m.position) ? 1 : 0); m.material.opacity += (k - m.material.opacity) * 0.2; m.visible = m.material.opacity > 0.004; if (m === W.ipucu && k > 0.6) s.ipucuGor = 1; });
    av.isikta = av.aktif && koni({ x: av.x, y: 1.4, z: av.z }, 0.45, 8) > 0.35 && gorus(s, s, av);
  }
  function golgeCiz(dt) {
    const av = s.av;
    golge.g.visible = (av.aktif && av.bekle <= 0) || s.gorunT > 0;      // yakaladıktan sonra yuvada beklerken görünmez
    if (s.gorunT > 0) {      // köprüden önce uzakta bir an görünür (14,3)
      s.gorunT -= dt; const c = merkez([14, 3]); golge.g.position.set(c.x, 0, c.z); golge.g.rotation.y = -Math.PI / 2; golge.canlandir(0, 0, "yuru", dt);
      if (s.gorunT <= 0) golge.g.visible = av.aktif && av.bekle <= 0;
      return;
    }
    if (!av.aktif) return;
    golge.g.position.set(av.x, Math.sin(av.adim * 9) * 0.02, av.z); golge.g.rotation.y = av.a;
    golge.canlandir(av.adim, av.bekle > 0 ? 0 : 1, av.isikta ? "isik" : Math.hypot(av.x - s.x, av.z - s.z) < 1.6 ? "saldir" : "yuru", dt);
  }
  function korkuCiz(dt) {      // jumpscare: gölge yüze atılır, bir an titrer, birden yok olur (yürümez)
    const k = korku;
    if (s.korkuT <= 0) { k.g.visible = false; return; }
    s.korkuT -= dt;
    const t = 1 - s.korkuT / 0.9, fx = Math.sin(s.a), fz = Math.cos(s.a), yx = Math.cos(s.a), yz = -Math.sin(s.a);
    const uz = 1.25 - yumusak(0, 0.22, t) * 0.97, tit = t > 0.22 ? Math.sin(t * 90) * 0.025 : 0;
    k.g.visible = t < 0.78;
    k.g.rotation.y = s.a + Math.PI; k.canlandir(0, 0, "yuz", dt); k.kafa(_v).sub(k.g.position);      // baş tam göz hizasına gelir
    k.g.position.set(s.x + fx * uz + yx * tit - _v.x, goz() - 0.03 - _v.y, s.z + fz * uz + yz * tit - _v.z);
    O.tehlike(t < 0.78 ? 0.9 : Math.max(0, 0.9 - (t - 0.78) * 6));
  }
  function kameraYaz() {
    const a = s.a, fx = Math.sin(a), fz = Math.cos(a), y = goz();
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
    O.cal(s.son === "cikis" ? "basari" : "kaybet", 0.8); O.tehlike(0); O.sesDongu("buhar", 0);
    const m = s.son === "cikis" ? T("Acil çıkışa ulaştın") : s.son === "yakalandi" ? T("Gölge yolunu kesti") : T("Süre doldu!");
    O.bitir(puan, { baslik: m, satir: puan + " " + T("puan") });
  }
  // FPS katmanı: sol kol lambayı elin olduğu yere, sağ kol imlece götürür
  function fpsPoz() {
    if (!s) return null;
    const en = typeof innerWidth !== "undefined" ? innerWidth / Math.max(1, innerHeight) : 1.7, gen = kis(en * 0.17, 0.115, 0.29), th = Math.tan(Math.PI / 6) * 0.45;
    const L = s.lamba, el = s.el, sol = { konum: [-gen * 1.02 + L.ax * 0.09, -0.215 + L.ay * 0.06 + Math.sin(s.iz * 7.14) * 0.006, -0.40] };
    const sag = el.var ? { konum: [el.nx * th * en, el.ny * th + 0.035, -0.35], donus: [0.1 + el.ny * 0.25, 0.08 - el.nx * 0.25, -0.12] }
      : { konum: [gen * 1.1, -0.34, -0.46], donus: [0.27, 0.28, -0.105] };
    const n = eldeNesne();
    if (n) { n.position.set(sag.konum[0], sag.konum[1] - 0.045, sag.konum[2] - 0.1); n.rotation.set(0.3, 0, 0.4); }
    return { tutus: "lamba", nesne: n, fener: [-L.ax * 0.42, L.ay * 0.30], isik: Math.min(1, KM.fener.guc / 36), poz: [sol, sag] };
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
    kur() { kur(); etk = hedefler(); }, denet: () => ({ s, W }),
    ac() {
      W.g.visible = true; W.mekan.ac(); KM.fener.ac(W.g, { yog: 0.0105 }); O.zeminGoster(false); O.oyuncular().forEach(x => { x.kok.visible = false; });
      s = labirentDurum(O.Z().kolay, O.Z().zor); s.tam = s.sure; s.gorunT = 0;
      tasinan = null; W.anahtar.visible = false; W.murekkep.forEach(m => { m.material.opacity = 0; }); W.kapakSemboller(s);      // ipucu: doğru kapağın sembolü; kapaklara sırayla semboller
      sonKur = false; sonYazi = "\0"; sonSol = "\0"; mesajT = 0;
      O.fov(69); sahneGuncelle(0); isikHesap(); golgeCiz(0); kameraYaz(); yaz();
      O.fareKilit(true); if (O.pcTest) mesajYaz(T("PC testi: W/S ileri geri, A/D yana, fare ile dön (ekrana tıkla, Esc bırakır), E kullan"), 6);
    },
    kapat() { O.fareKilit(false); W.g.visible = false; KM.fener.kapat(); O.zeminGoster(true); O.oyuncular().forEach(x => { x.kok.visible = true; }); O.tehlike(0); O.sureBar(null); O.sesDongu("buhar", 0); },
    bekle(dt) { if (s) { sahneGuncelle(0); isikHesap(dt || 0.016); golgeCiz(dt || 0.016); kameraYaz(); } },
    tus() {}, dokun() {},
    fpsPoz,
    pozAra: true, poz(P, dt, ara) { poz(P, dt || 0.033, ara); },
    guncelle(dt) {
      if (sonKur) return 0;
      mesajT = Math.max(0, mesajT - dt); 
      const [gaz, donus, yan] = kumanda(dt);
      labirentAdim(s, dt, gaz, donus, yan);
      if (s.olay === "adim") O.cal("adim", 0.22, 0.76);
      if (s.olay === "yakalandi") { O.cal("duvarCarp", 0.42, 0.72); korkut(); mesajYaz(T("Yakalandın! Son noktadan devam.")); s.surukle = null; s.klv = null; }
      if (!s.gorundu && s.kapi1 > 0 && Math.round(s.x / HUCRE) >= 7 && Math.round(s.z / HUCRE) === 3) { s.gorundu = true; s.gorunT = 1.3; O.cal("gerilimYanki", 0.7, 0.9); }
      etkilesim(dt);
      sahneGuncelle(dt); isikHesap(dt); golgeCiz(dt); korkuCiz(dt); kameraYaz(); yaz();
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
