// BOKS RİNGİ (O.boksRing): torbada ısınan oyuncu ringe çıkar, sırayla güçlenen rakiplerle dövüşür. Rakipler oyunda zaten yüklü olan taranmış insanlar
// (Rocketbox), Şövalye oyununun şövalyesi ve Tank oyununun robotudur: yeni model dosyası yoktur, sıradaki rakip bir önceki dövüşürken yüklenir.
// Kural burada, oyuncunun eldivenleri ve yumruk algılama oyunlar.js boks()'tadır. Birim metre; rakip yerel uzayda +z'ye (oyuncuya) bakar.
import { MODEL } from "./varlik-model.js";
import { AGIZ } from "./boks-eldiven.js";
const ELD = .76;      // rakibin eldiveni (1.78 m boy için ölçek; ≈ 27 cm)
// Güç sırası. can: sağlık • guc: yumruğun hasarı • ara: iki saldırı arası (sn) • uyari: yumruğu kurma süresi (sn, kısaldıkça zor) • seri: peş peşe en çok yumruk
// gard / kac: yumruğunu kesme / yumruğundan sıyrılma olasılığı • eldiven: [deri, bileklik] rengi. Yeni rakip = yeni satır.
export const RAKIP = [
  { ad: "RICO", model: "kisi3", boy: 1.74, can: 300, guc: 5, ara: 2.1, uyari: .62, seri: 1, gard: .18, kac: 0, eldiven: [0x9a1c16, 0x1a1a1c] },
  { ad: "RED", model: "insanKirmizi", boy: 1.79, can: 340, guc: 5.2, ara: 1.9, uyari: .56, seri: 2, gard: .25, kac: .04, eldiven: [0x16336e, 0xd8d2c6] },
  { ad: "SMOKE", model: "kisi1", boy: 1.80, can: 380, guc: 5.6, ara: 1.7, uyari: .52, seri: 2, gard: .32, kac: .08, eldiven: [0x17181a, 0x8e1a14] },
  { ad: "DEX", model: "kisi5", boy: 1.84, can: 420, guc: 6, ara: 1.55, uyari: .48, seri: 3, gard: .36, kac: .12, eldiven: [0x8a4a1c, 0x2a1a10] },
  { ad: "BLADE", model: "insanMavi", boy: 1.83, can: 460, guc: 6.4, ara: 1.4, uyari: .44, seri: 3, gard: .40, kac: .17, eldiven: [0x1b1c20, 0xc9a24a] },
  { ad: "HARDHAT", model: "insanIsci", boy: 1.88, can: 510, guc: 7.6, ara: 1.45, uyari: .43, seri: 3, gard: .44, kac: .08, eldiven: [0xb98a16, 0x1a1a1c] },
  { ad: "SARGE", model: "insanAsker", boy: 1.90, can: 560, guc: 7.4, ara: 1.2, uyari: .38, seri: 4, gard: .50, kac: .18, eldiven: [0x3d4428, 0x14150f] },
  { ad: "IRON KNIGHT", model: "sovalye", es: "sovalye", boy: 1.96, can: 620, guc: 8.8, ara: 1.3, uyari: .37, seri: 4, gard: .55, kac: .06, metal: true, eldiven: [0x2a0f0d, 0x141314] },
  { ad: "MK-9", robot: "robotPiyade", boy: 2.0, can: 690, guc: 7.4, ara: 1.12, uyari: .31, seri: 5, gard: .58, kac: .16, metal: true }
];
// Yumruklar, rakibin SOL eli için (x sağ elde ters döner): kur → ara (yay) → vur bilek yerleri, dirsek yönü, gövde dönüşü; carp: hasar çarpanı
export const SALDIRI = {
  direkt: { kur: [.22, 1.40, .10], ara: [.13, 1.50, .55], vur: [.03, 1.60, .98], dirsek: [.35, -.9, -.3], don: .52, carp: 1 },
  krose: { kur: [.58, 1.46, .12], ara: [.56, 1.58, .62], vur: [.05, 1.60, .92], dirsek: [1, .15, -.3], don: .72, carp: 1.25 },
  aparkat: { kur: [.26, .98, .16], ara: [.18, 1.12, .62], vur: [.05, 1.56, .88], dirsek: [.5, -1, -.4], don: .45, carp: 1.35 },
  govde: { kur: [.46, 1.08, .08], ara: [.42, 1.10, .60], vur: [.10, 1.26, .95], dirsek: [.9, -.6, -.4], don: .60, carp: .85 }
};
const GARD = {      // bilek yeri (sol el, sağ el). El duruşu: b başparmağın, k parmak köklerinin yönü (avuç rakibin kendine ve içe bakar)
  acik: { p: [.17, 1.44, .36], q: [.15, 1.38, .30] }, ust: { p: [.105, 1.57, .30], q: [.105, 1.55, .27] }, alt: { p: [.16, 1.26, .33], q: [.15, 1.22, .30] }
};
const VUR_SN = .15, DON_SN = .30, KACIS = .36, YAKIN = 1.34;      // yumruğun gidişi / dönüşü (sn), kaçış sayılan yana eğilme, oyuncunun gözünün uzaklığı

export function boksRingKur(O, ust) {
  const { THREE: T, V } = O, PI = Math.PI, V3 = T.Vector3, Q = T.Quaternion, t_ = s => O.t(s);
  const kl = (x, a, b) => Math.min(b, Math.max(a, x)), us = (dt, k) => 1 - Math.exp(-dt * k), kar = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), sm = x => { x = kl(x, 0, 1); return x * x * (3 - 2 * x); }, ras = (a, b) => a + Math.random() * (b - a);
  const YER = new V3(.55, .98, -8.0);      // rakibin durduğu yer (ringin tuvali)
  const g = new T.Group(); g.name = "boksRakip"; g.position.copy(YER); g.visible = false; ust.add(g);
  const yuzIsik = new T.PointLight(0xffe2c0, 0, 5, 1.6); yuzIsik.position.set(YER.x - .7, YER.y + 2.0, YER.z + 1.7); ust.add(yuzIsik);      // ring lambasının tuvalden seken payı: yüzler karanlıkta kalmasın

  // ---- Bedenler: iki tür de aynı duruşu alır (insan.js P alanları) ----
  function insanBeden(R) {
    const kok = new T.Group(), kucult = I => { for (const y of ["L", "R"]) I.el[y].scale.setScalar(.04); }, I = O.insan.yap(R.model, { es: O.insan.ES[R.es || "rb"], boy: R.boy, hazir: kucult }), o = R.boy / 1.78, eld = {}; kok.add(I.kok);
    for (const y of ["L", "R"]) kok.add(eld[y] = O.boksEldiven(y, { olcek: ELD * o, renk: R.eldiven[0], bilek: R.eldiven[1] }));
    const z = new V3(), x = new V3(), yk = new V3(), bm = new V3(), m = new T.Matrix4(), BAS_R = .205 * o;
    return { kok, soz: I.soz, o, poz(P) {
      const B = { ...P }; for (const k of ["elL", "elR", "ayakL", "ayakR"]) if (P[k]) B[k] = { ...P[k], p: [P[k].p[0], P[k].p[1] * o, P[k].p[2]] }; I.poz(B); if (!I.hazir) return;
      // Gövde dönünce eldiven yüze girmesin: başın içine giren yumruk dışarı ve öne itilir, duruş bir kez daha çözülür
      const hb = I.sira[I.k.bas]; bm.set(0, .10 * o, .03 * o).applyQuaternion(I.basD).add(hb.p); let it = false;
      for (const y in eld) { const c = I["kol" + y], W = I.sira[c.el].p; z.copy(W).sub(I.sira[c.alt].p).normalize(); x.copy(W).addScaledVector(z, .08 * o).sub(bm); const u = x.length(); if (u < BAS_R && B["el" + y]) { x.z = Math.max(x.z, .3 * u); x.normalize().multiplyScalar(BAS_R - u + .01); const p = B["el" + y].p; B["el" + y].p = [p[0] + x.x, p[1] + x.y, p[2] + x.z]; it = true; } }
      if (it) I.poz(B);
      // Eldiven ön kolun ekseninde durur (bilek kırılmaz), elin yönünü az izler; dönüşü başparmağın yönü (b) verir
      for (const y in eld) { const c = I["kol" + y], W = I.sira[c.el].p, e = P["el" + y]; z.copy(I.sira[c.alt].p).sub(W).normalize(); if (e.k) z.addScaledVector(x.set(...e.k).normalize(), -.30).normalize(); x.set(...(e.b || [0, 1, 0])).multiplyScalar(y === "L" ? 1 : -1); x.addScaledVector(z, -x.dot(z)).normalize(); eld[y].quaternion.setFromRotationMatrix(m.makeBasis(x, yk.copy(z).cross(x), z)); eld[y].position.copy(W).addScaledVector(z, .072 * o - AGIZ * ELD * o); }
    } };
  }
  function robotBeden(R) {
    const M = MODEL[R.robot].parca, UST = { bas: "govde", LkolUst: "govde", RkolUst: "govde", LkolAlt: "LkolUst", RkolAlt: "RkolUst", Lbut: "govde", Rbut: "govde", Lbaldir: "Lbut", Rbaldir: "Rbut", Layak: "Lbaldir", Rayak: "Rbaldir" };
    const kok = new T.Group(), ic = new T.Group(), p = {}, o = R.boy / 1.84; ic.scale.setScalar(o); kok.add(ic);
    for (const a of Object.keys(M)) p[a] = new T.Group(); for (const a in M) { const u = UST[a], b = u ? M[u].m : [0, 0, 0]; p[a].position.set(M[a].m[0] - b[0], M[a].m[1] - b[1], M[a].m[2] - b[2]); (u ? p[u] : ic).add(p[a]); p[a].add(V.kopya(R.robot, { tek: a })); }
    const EL = .40, dik = new V3(), hed = new V3(), po = new V3(), d = new V3(), E = new V3(), u0 = new V3(), v0 = new V3(0, -1, .04).normalize(), q1 = new Q(), q2 = new Q(), qg = new Q(), eu = new T.Euler();
    function kol(y, e) {      // iki kemik: omuz → dirsek → yumruk ucu
      const S = M[y + "kolUst"].m, D = M[y + "kolAlt"].m; u0.set(D[0] - S[0], D[1] - S[1], D[2] - S[2]); const L1 = u0.length(); u0.normalize();
      hed.set(...e.p).multiplyScalar(1); hed.y -= ic.position.y; hed.multiplyScalar(1 / 1).sub(p.govde.position).applyQuaternion(qg.copy(p.govde.quaternion).invert()).add(p.govde.position); d.copy(hed).sub(dik.set(...S)); let L = d.length(); const en = (L1 + EL) * .995; if (L > en) L = en; d.normalize();
      const x = (L1 * L1 - EL * EL + L * L) / (2 * L), h = Math.sqrt(Math.max(0, L1 * L1 - x * x)); po.set(e.dirsek[0] * .35, e.dirsek[1], e.dirsek[2]); po.addScaledVector(d, -po.dot(d)).normalize(); E.copy(d).multiplyScalar(x).addScaledVector(po, h);
      q1.setFromUnitVectors(u0, dik.copy(E).normalize()); p[y + "kolUst"].quaternion.copy(q1); d.multiplyScalar(L).sub(E).normalize().applyQuaternion(q2.copy(q1).invert()); p[y + "kolAlt"].quaternion.setFromUnitVectors(v0, d);
    }
    const top = (...L) => L.reduce((a, b) => [a[0] + (b?.[0] || 0), a[1] + (b?.[1] || 0), a[2] + (b?.[2] || 0)], [0, 0, 0]);
    return { kok, soz: V.model(R.robot), o, poz(P) {
      const k = P.kalca || [0, 0, 0], e = top(P.kalcaD, P.bel, P.gogus); ic.position.set(k[0], k[1] * .6, k[2]); p.govde.quaternion.setFromEuler(eu.set(e[0] * .8, e[1], e[2], "YXZ")); p.bas.rotation.set(...(P.bas || [0, 0, 0])); p.bas.rotation.y -= e[1] * .8;
      for (const y of ["L", "R"]) { const a = P["ayak" + y].p, t = Math.asin(kl((a[2] - k[2]) / .92, -.8, .8)), b = kl(-k[1] * 3 + Math.max(0, a[1] - .1) * 2.4, 0, 1.2); p[y + "but"].rotation.x = -t - b * .5 - e[0] * .8; p[y + "baldir"].rotation.x = b; p[y + "ayak"].rotation.x = t - b * .5; p[y + "but"].rotation.y = -e[1]; kol(y, P["el" + y]); }
    } };
  }

  // ---- Gösterge: iki can çubuğu, rakip adı, ortada kısa komut, geçiş karartması, dokunmatik düğmeler ----
  let H = null;
  function gosterge() {
    if (H) return H; const k = document.createElement("div"); k.id = "boksGosterge"; k.style.display = "none";
    const st = document.createElement("style"); st.textContent = "#boksGosterge{position:fixed;inset:0;z-index:5;pointer-events:none;font:700 15px system-ui;color:#f3ede1;direction:ltr}#boksGosterge .c{position:absolute;top:calc(12px + env(safe-area-inset-top));width:min(29vw,430px)}#boksGosterge .c.o{left:calc(118px + env(safe-area-inset-left))}#boksGosterge .c.r{right:calc(136px + env(safe-area-inset-right));text-align:right}#boksGosterge .b{height:14px;margin-top:5px;background:rgba(12,14,16,.72);border:1px solid rgba(233,220,192,.45);border-radius:3px;overflow:hidden;position:relative}#boksGosterge .b i,#boksGosterge .b u{position:absolute;top:0;bottom:0;width:100%;background:linear-gradient(#d8483a,#8e1c15)}#boksGosterge .b u{background:#e9c27a;opacity:.75;transition:width .5s .25s}#boksGosterge .o i,#boksGosterge .o u{left:0}#boksGosterge .r i,#boksGosterge .r u{right:0}#boksGosterge .n{height:5px;margin-top:4px;width:62%;background:rgba(12,14,16,.6);border-radius:3px;overflow:hidden}#boksGosterge .n i{display:block;height:100%;background:#8fb7c9}#boksGosterge .ad{text-shadow:0 1px 4px #000;letter-spacing:.06em}#boksGosterge .m{position:absolute;left:0;right:0;top:21%;padding:0 14%;text-align:center;font:900 clamp(24px,4.4vw,54px) Impact,'Arial Black',sans-serif;letter-spacing:.03em;text-shadow:0 3px 18px #000,0 0 3px #000;opacity:0;transition:opacity .16s}#boksGosterge .kr{position:absolute;inset:0;background:#000;opacity:0;transition:opacity .32s}#boksGosterge button{pointer-events:auto;touch-action:none;user-select:none;min-width:64px;min-height:54px;padding:0 16px;border-radius:10px;border:1px solid rgba(224,207,170,.6);background:rgba(20,24,26,.74);color:#fff4df;font:700 16px system-ui}#boksGosterge .d{position:absolute;left:0;right:0;bottom:max(12px,env(safe-area-inset-bottom));display:none;justify-content:space-between;padding:0 18px}#boksGosterge .rg{position:absolute;left:50%;bottom:16%;transform:translateX(-50%);display:none;background:#8e1c15;font-size:20px;min-height:60px}";
    k.innerHTML = "<div class='kr'></div><div class='c o'><div class='ad'></div><div class='b'><u></u><i></i></div><div class='n'><i></i></div></div><div class='c r'><div class='ad'></div><div class='b'><u></u><i></i></div></div><div class='m'></div><div class='d'><button data-k='sol'>◀</button><button data-k='gard'></button><button data-k='sag'>▶</button></div><button class='rg'></button>"; k.prepend(st); document.body.append(k);
    const q = s => k.querySelector(s); H = { k, kr: q(".kr"), oAd: q(".o .ad"), rAd: q(".r .ad"), o: k.querySelectorAll(".o .b > *"), r: k.querySelectorAll(".r .b > *"), nefes: q(".n i"), m: q(".m"), d: q(".d"), rg: q(".rg"), c: k.querySelectorAll(".c"), son: {}, tut: new Set() };
    for (const b of k.querySelectorAll(".d button")) { const a = b.dataset.k, bit = () => H.tut.delete(a); b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); H.tut.add(a); b.setPointerCapture?.(e.pointerId); }); for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(n, bit); b.addEventListener("contextmenu", e => e.preventDefault()); }
    H.rg.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); R.cik(); }); return H;
  }
  const yazH = (ad, el, s, v) => { if (H.son[ad] !== v) { H.son[ad] = v; if (s === "t") el.textContent = v; else el.style[s] = v; } };
  let mesT = 0; const mesaj = (s, sn = .8, renk = "#f6ead0") => { gosterge(); H.m.textContent = s; H.m.style.color = renk; H.m.style.opacity = 1; mesT = sn; };

  const beden = [], al = i => beden[i] ||= (() => { const r = RAKIP[i], b = r.robot ? robotBeden(r) : insanBeden(r); b.kok.visible = false; g.add(b.kok); return b; })();
  const hazirla = i => { if (i < RAKIP.length) al(i); };
  const oy = { can: 100, goz: 0, nefes: 1, gard: 0, gardG: 1, L: 0, ex: 0, ey: 0, ez: 0, vx: 0, vy: 0, vz: 0, rol: 0, kiz: 0 }, d = { x: 0, z: 0, gz: 0, kacT: 0 }; let sira = 0, asama = "yok", at = 0, yenilen = 0, B = null, r = null, sonOlay = null;
  const elDurum = () => ({ p: [...GARD.acik.p], b: [.62, .10, -.78], k: [-.16, 1, .42], di: [.5, -1, -.2] });
  function sifirla() { Object.assign(d, { can: r.can, dur: "hazir", t: 0, bekle: ras(.9, 1.4), el: "L", tur: "direkt", seri: 0, gard: "", gT: .6, kacT: 0, kacY: 1, sersT: 0, bagis: 0, son: [], bx: 0, by: 0, bz: 0, vx: 0, vy: 0, vz: 0, gz: 0, gvz: 0, x: 0, xh: 0, xT: 0, z: -2.5, faz: 0, elL: elDurum(), elR: elDurum(), dus: 0, ust: 0, alt: 0, adimS: -1 }); }
  function basla(i) {
    sira = i; r = RAKIP[i]; beden.forEach((b, j) => { b.kok.visible = false; }); B = al(i); B.kok.visible = true; B.kok.position.set(0, 0, 0); B.kok.rotation.set(0, 0, 0); sifirla(); asama = "giris"; at = 0; hazirla(i + 1);
    mesaj((i + 1) + " / " + RAKIP.length + "  •  " + r.ad, 2.0); oy.gardG = 1; O.cal("boksHazir", .7, .9); H.son = {};
  }
  // Rakibin duruşu
  const P = {}, on = (y, a) => [a[0] * (y === "L" ? 1 : -1), a[1], a[2]];
  function durus(dt, zm) {
    const S = SALDIRI[d.tur], yn = d.el === "L" ? 1 : -1, sald = d.dur === "uyari" || d.dur === "vur" || d.dur === "don", uK = d.dur === "uyari" ? sm(d.t / d.uy) : 0, uV = d.dur === "vur" ? d.t / VUR_SN : 0, uD = d.dur === "don" ? 1 - sm(d.t / DON_SN) : 0, vur = d.dur === "vur" ? sm(uV) : uD;
    const yur = asama === "giris" && d.z < -.02, y1 = Math.sin(zm * 5.2), kac = d.kacT > 0 ? Math.sin((1 - d.kacT / .42) * PI) * d.kacY : 0, sers = d.sersT > 0 ? 1 : 0;
    if (yur) O.insan.adim(P, d.faz, 1.35, { gen: .12 }); else {
      const s = Math.sin(zm * 2.6); P.ayakL = { p: [.15, .09 + .02 * Math.max(0, y1), .20 + .16 * vur], yon: .15 }; P.ayakR = { p: [-.17, .09 + .02 * Math.max(0, -y1), -.20], yon: -.55, egim: .18 * vur };
      P.kalca = [.02 * s + kac * .16, -.055 - .012 * Math.abs(y1) - .03 * uK - .10 * Math.abs(kac) - .05 * sers, .05 + .20 * vur + d.gz]; P.kalcaD = [.04, -.32 + yn * (uK * .16 - vur * .22), .02 * s];
    }
    const dn = yn * (uK * .30 - vur * S.don), kap = d.gard === "ust" && !sald ? 1 : 0;
    P.bel = [.08 + .10 * vur + .08 * kap - d.gz * .8, dn * .45 + d.by * .25, -kac * .30 + d.bz * .3]; P.gogus = [.08 + .06 * vur + .06 * kap - d.gz * .8, .10 + dn * .55 + d.by * .3, -kac * .22 + d.bz * .3]; if (yur) { P.bel = [.03, 0, 0]; P.gogus = [.05, 0, 0]; }
    P.bas = [-.02 - d.bx + .10 * kap + .25 * sers * Math.sin(zm * 9), (yur ? 0 : .22 - dn * .7) + d.by, d.bz + kac * .15 + .22 * sers * Math.sin(zm * 6.4)];
    for (const y of ["L", "R"]) {
      const e = d["el" + y], G = GARD[d.gard && !sald ? d.gard : "acik"], h = { p: [...(y === "L" ? G.p : G.q)], b: [.62, .10, -.78], k: [-.16, 1, d.gard === "alt" ? .7 : .42], di: [.5, -1, -.1] }; let hiz = 15; h.p[0] += .012 * Math.sin(zm * 3.1 + (y === "L" ? 0 : 1.7)); h.p[1] += .014 * Math.sin(zm * 5.2 + (y === "L" ? 0 : 2));
      if (d.dur === "sers" || sers) { h.p = [.24, 1.18, .30]; hiz = 7; } if (asama === "zafer") { h.p = [.42, 2.05, .05]; h.k = [.1, 1, 0]; h.di = [1, .2, -.2]; hiz = 6; }
      if (y === d.el && (d.dur === "uyari" || d.dur === "vur")) { const ye = on("L", d.dur === "uyari" ? S.kur : uV < .5 ? S.ara : S.vur); h.p = d.dur === "uyari" ? ye : uV < .5 ? kar(S.kur, S.ara, uV * 2) : kar(S.ara, S.vur, uV * 2 - 1); h.di = S.dirsek; if (d.dur === "vur") { h.b = d.tur === "aparkat" ? [1, .1, -.2] : d.tur === "direkt" ? [-.75, .65, 0] : [-.15, 1, 0]; h.k = d.tur === "aparkat" ? [0, 1, .35] : d.tur === "krose" ? [-.75, .05, .8] : [0, .05, 1]; } hiz = d.dur === "uyari" ? 13 : 75; if (d.dur === "vur") h.p[0] += -yn * d.x * .5; }
      h.p[2] += d.gz * .8; h.p[0] += kac * .16 * (y === "L" ? 1 : -1); h.p[2] += .06; h.p[1] += P.kalca[1] * .8 + .04; const k = us(dt, hiz); e.p = kar(e.p, h.p, k); e.b = kar(e.b, h.b, k); e.k = kar(e.k, h.k, k); e.di = kar(e.di, h.di, k);
      P["el" + y] = { p: on(y, e.p), b: on(y, e.b), k: on(y, e.k), dirsek: on(y, e.di) };
    }
    if (asama === "nakavt") { const u = sm(d.dus / .5), w = kl(d.dus / .62, 0, 1); B.kok.rotation.x = -u * PI / 2 * 1.0; B.kok.position.set(d.x, u * .10 + .05 * Math.max(0, Math.sin((w - .8) * 12)) * (w < 1 ? 1 : 0), d.z - u * .35); for (const y of ["L", "R"]) { const h = on(y, [.62, 1.30 + (y === "L" ? .25 : 0), -.06]); P["el" + y] = { p: kar(P["el" + y].p, h, u), b: [0, 0, 1], k: on(y, [1, .2, 0]), dirsek: on(y, [.6, -.4, -.4]) }; } P.bas = [-.25 * u, .5 * u, 0]; P.kalcaD = [0, 0, 0]; P.bel = [-.05, 0, 0]; P.gogus = [-.05, 0, 0]; P.kalca = [0, 0, 0]; P.ayakL = { p: [.20, .12, .06 + .16 * u], egim: .5 * u, yon: .4 }; P.ayakR = { p: [-.18, .10, .02], egim: .6 * u, yon: -.6 }; }
    else { B.kok.rotation.set(0, 0, 0); B.kok.position.set(d.x, 0, d.z); }
    B.poz(P);
  }
  // Rakibin kararları: kendi saatiyle saldırır; yumruk yemek onu yalnız az geciktirir, yalnız hızlı ve temiz bir seri sersemletir
  function karar(dt) {
    d.t += dt; d.gT -= dt; d.kacT = Math.max(0, d.kacT - dt); d.bagis = Math.max(0, d.bagis - dt); d.xT -= dt; if (d.xT <= 0) { d.xT = ras(.7, 1.8); d.xh = ras(-.20, .20); } d.x += (d.xh - d.x) * us(dt, 1.8);
    if (d.sersT > 0) { d.sersT -= dt; d.gard = ""; if (d.sersT <= 0) { d.dur = "hazir"; d.t = 0; d.bekle = ras(.25, .5); } return; }
    if (d.dur === "hazir") {
      if (d.gT <= 0) { d.gT = ras(.6, 1.5); d.gard = Math.random() < r.gard ? (Math.random() * (d.ust + d.alt + .6) < d.ust + .4 ? "ust" : "alt") : ""; d.ust *= .6; d.alt *= .6; }
      if (d.t >= d.bekle) { d.seri = 1 + Math.floor(Math.random() * r.seri); saldir(); }
    } else if (d.dur === "uyari") { if (d.t >= d.uy) { d.dur = "vur"; d.t = 0; d.vurdu = false; O.cal("tokmakKay", .30, 1.5); } }
    else if (d.dur === "vur") { if (!d.vurdu && d.t >= VUR_SN * .82) { d.vurdu = true; oyuncuyaVur(); } if (d.t >= VUR_SN + .04) { d.dur = "don"; d.t = 0; } }
    else if (d.dur === "don" && d.t >= (d.seri > 0 ? DON_SN * .55 : DON_SN)) { if (d.seri > 0) saldir(true); else { d.dur = "hazir"; d.t = 0; d.bekle = r.ara * ras(.65, 1.25) * (O.Z().kolay ? 1.25 : O.Z().zor ? .82 : 1); } }
  }
  function saldir(devam) { const L = sira < 1 ? ["direkt", "direkt", "krose"] : ["direkt", "krose", "govde", "aparkat", "direkt"]; d.tur = L[Math.floor(Math.random() * L.length)]; d.el = devam ? (d.el === "L" ? "R" : "L") : Math.random() < .55 ? "L" : "R"; d.seri--; d.uy = r.uyari * (devam ? .62 : 1) * (d.tur === "direkt" ? .85 : 1) * (O.Z().kolay ? 1.25 : O.Z().zor ? .85 : 1); d.dur = "uyari"; d.t = 0; d.gard = ""; }
  function oyuncuyaVur() {
    const S = SALDIRI[d.tur], yan = d.el === "L" ? 1 : -1, kacti = d.tur === "krose" ? oy.L * yan < -KACIS : d.tur !== "govde" && Math.abs(oy.L) > KACIS;      // rakibin sol eli ekranın sağından gelir: kroşeden ters yana kaçılır
    if (kacti) { O.cal("egilme", .5, 1.1); mesaj(t_("Kaçtın!"), .5, "#bfe3c0"); d.bekle += .15; return; }
    let h = r.guc * S.carp * ras(.85, 1.15) * (O.Z().kolay ? .7 : O.Z().zor ? 1.3 : 1), g = 1;
    if (oy.gard > .5 && oy.gardG > .05) { g = d.tur === "govde" ? .5 : .16; oy.gardG = Math.max(0, oy.gardG - .24 * S.carp); O.cal("guard", .7, .95); if (oy.gardG <= .05) mesaj(t_("Gardın açıldı!"), .7, "#f0a27a"); } else { O.cal("yumruk", .95, .72); O.tehlike(.55); oy.kiz = 1; O.sarsinti(.10); }
    h *= g; oy.can = Math.max(0, oy.can - h); const k = .35 + .65 * g; oy.vz += 2.2 * k; oy.vx += (d.tur === "krose" ? -yan * 2.2 : -yan * .5) * k; oy.vy += (d.tur === "aparkat" ? 1.1 : d.tur === "govde" ? -.8 : -.2) * k; oy.rol += (d.tur === "krose" ? yan * .16 : yan * .05) * k;
    if (oy.can <= 0) { asama = "yenildi"; at = 0; d.dur = "hazir"; d.bekle = 99; mesaj(t_("Nakavt oldun!"), 2.4, "#f0a27a"); O.cal("nakavt", .9); }
  }
  const R = {
    YER, RAKIP, oy, d, get asama() { return asama; }, get sira() { return sira; }, get yenilen() { return yenilen; }, get acik() { return asama !== "yok"; }, get dovus() { return asama === "dovus"; },
    hazirla, gosterge,
    // Isınma bitince "ringe çık" isteği; cik() taç pozu, Enter ya da düğme ile
    istek: false, iste() { gosterge(); if (this.istek) return; this.istek = true; H.k.style.display = "block"; H.c.forEach(c => { c.style.display = "none"; }); H.rg.textContent = "🥊 " + t_("Ringe çık"); H.rg.style.display = O.kameraKontrol() ? "none" : "block"; mesaj(t_("Isındın! Taç yap, ringe çık"), 1e9); O.cal("zil", .6, 1.1); },
    onCik: null, cik() { if (!this.istek || this.acik) return false; this.istek = false; H.rg.style.display = "none"; H.kr.style.opacity = 1; mesT = 0; H.m.style.opacity = 0; asama = "gecis"; at = 0; O.cal("zil", .9); return true; },
    kapat() { asama = "yok"; this.istek = false; g.visible = false; yuzIsik.intensity = 0; if (H) { H.k.style.display = "none"; H.kr.style.opacity = 0; H.m.style.opacity = 0; H.d.style.display = "none"; H.rg.style.display = "none"; H.tut.clear(); } mesT = 0; },
    sec(i) { if (asama === "yok" || asama === "gecis") return; oy.can = 100; oy.nefes = 1; basla(i); },
    // Oyuncunun yumruğunun hedefi (ring uzayı, metre): merkez + yarıçap. Baş yandan ve yukarıdan, gövde alçak vuruşla
    nokta(tur, cik) { const o = B?.o || 1; if (tur === "govde") cik.set(d.x, 1.18 * o, .14 + d.z + d.gz); else cik.set(d.x + (d.kacT > 0 ? Math.sin((1 - d.kacT / .42) * PI) * d.kacY * .34 : 0), (tur === "aparkat" ? 1.50 : 1.58) * o, .20 + d.z + d.gz); return tur === "govde" ? .15 : .13; },
    yumrukBasladi(tur) { oy.nefes = Math.max(0, oy.nefes - .085); if (asama === "dovus" && d.dur === "hazir" && d.kacT <= 0 && Math.random() < r.kac) { d.kacT = .42; d.kacY = Math.random() < .5 ? -1 : 1; } if (oy.nefes < .12 && mesT <= 0) mesaj(t_("Yoruldun! Nefes al"), .8, "#8fb7c9"); },
    // Oyuncunun yumruğu değdi: { hasar, kesildi, iska }
    vuruldu(i, tur, guc, yon) {
      if (asama !== "dovus") return { iska: true }; if (d.kacT > .06 && tur !== "govde") { O.cal("egilme", .35, 1.25); return { iska: true }; }
      const zm = O.zaman(), kes = d.gard === "ust" ? (tur === "krose" || tur === "ust" ? 1 : tur === "aparkat" ? .4 : 0) : d.gard === "alt" ? (tur === "govde" ? 1 : tur === "aparkat" ? .4 : 0) : 0, sald = d.dur === "uyari" || d.dur === "vur";
      if (tur === "govde") d.alt++; else d.ust++; if (d.dur === "hazir" && Math.random() < r.gard * .5) { d.gard = tur === "govde" ? "alt" : "ust"; d.gT = Math.max(d.gT, .5); }
      let h = (3 + 7 * guc) * ({ krose: 1, govde: .85, ust: 1.05, aparkat: 1.2 })[tur] * (1 - .86 * kes) * (sald ? 1.35 : 1) * (d.sersT > 0 ? 1.3 : 1) * (.35 + .65 * Math.min(1, oy.nefes * 3)); d.can = Math.max(0, d.can - h);
      const k = (.4 + .8 * guc) * (1 - .75 * kes) * (r.metal ? .55 : 1), s = i ? -1 : 1; if (tur === "govde") { d.gvz -= 1.0 * k; d.vx -= 1.5 * k; } else { d.gvz -= .55 * k; d.vy += (tur === "krose" ? s * 7 : s * 1.5) * k; d.vx += (tur === "aparkat" ? 6 : tur === "ust" ? -3.5 : 2.2) * k; d.vz += (tur === "krose" ? -s * 3 : 0) * k; }
      if (kes >= 1) O.cal("guard", .6, 1.05); else { O.cal("yumruk", .55 + .45 * guc, .95 + .25 * (1 - guc)); if (r.metal) O.cal("metalCarp", .25 + .3 * guc, 1.1); d.son = d.son.filter(t => zm - t < 1.25); d.son.push(zm); if (d.dur === "hazir") d.bekle += .07; if (d.son.length >= 4 && d.bagis <= 0 && oy.nefes > .15) { d.sersT = .75; d.bagis = 4.5; d.dur = "sers"; d.son = []; mesaj(t_("Sersemledi!"), .7); } }
      if (d.can <= 0) { asama = "nakavt"; at = 0; d.dus = 0; d.dur = "hazir"; d.gard = ""; d.sersT = 0; yenilen = Math.max(yenilen, sira + 1); O.cal("nakavt", .9); O.sarsinti(.15); mesaj(t_("Nakavt!"), 1.8, "#ffd98a"); sonOlay = "nakavt"; }
      return { hasar: h, kesildi: kes >= 1 };
    },
    // Her karede. gir: { L: yana eğilme (+ sağ), gard: 0/1 }. Dönen: null | "nakavt" (rakip düştü) | "yenildi" | "sampiyon"
    guncelle(dt, gir) {
      if (mesT > 0 && (mesT -= dt) <= 0) H.m.style.opacity = 0; if (asama === "yok") return null; at += dt; let son = sonOlay; sonOlay = null; const zm = O.zaman();
      if (asama === "gecis") { if (at > .36) { g.visible = true; yuzIsik.intensity = 5; H.k.style.display = "block"; H.c.forEach(c => { c.style.display = "block"; }); Object.assign(oy, { can: 100, nefes: 1, gardG: 1, ex: 0, ey: 0, ez: 0, vx: 0, vy: 0, vz: 0, rol: 0 }); yenilen = this.bas; basla(this.bas); this.onCik?.(); H.kr.style.opacity = 0; } return null; }
      const tut = a => H.tut.has(a), hL = gir.L || (tut("sag") ? .8 : 0) - (tut("sol") ? .8 : 0), hG = gir.gard || tut("gard") ? 1 : 0; oy.L += (hL - oy.L) * us(dt, 26); oy.gard += (hG - oy.gard) * us(dt, 24); oy.nefes = Math.min(1, oy.nefes + dt * .24); oy.gardG = Math.min(1, oy.gardG + dt * (oy.gard > .5 ? .10 : .30)); oy.kiz *= Math.exp(-dt * 4); O.tehlike(oy.kiz * .6 + (oy.can < 28 ? .16 + .08 * Math.sin(zm * 5) : 0));
      for (const [a, b, kk] of [["ex", "vx", 90], ["ey", "vy", 90], ["ez", "vz", 90]]) { oy[b] += (-kk * oy[a] - 13 * oy[b]) * dt; oy[a] += oy[b] * dt; } oy.rol *= Math.exp(-dt * 6);
      for (const [a, b] of [["bx", "vx"], ["by", "vy"], ["bz", "vz"]]) { d[b] += (-110 * d[a] - 13 * d[b]) * dt; d[a] = kl(d[a] + d[b] * dt, -.75, .75); } d.gvz += (-60 * d.gz - 11 * d.gvz) * dt; d.gz = kl(d.gz + d.gvz * dt, -.25, .1);
      if (asama === "giris") { d.z = Math.min(0, -2.5 + at * 1.5); d.faz += dt * 1.25; const s = Math.floor(d.faz * 2); if (d.z < 0 && s !== d.adimS) { d.adimS = s; O.cal("adim", .22, .8); } if (at > 2.3) { asama = "dovus"; mesaj(t_("Dövüş!"), .7, "#ffd98a"); O.cal("zil", .9); } }
      else if (asama === "dovus") karar(dt);
      else if (asama === "nakavt") { d.dus += dt; if (at > 3.0) { if (sira + 1 >= RAKIP.length) { asama = "sampiyon"; at = 0; mesaj(t_("Şampiyon oldun!"), 3, "#ffd98a"); O.cal("kazan", .9); } else { oy.can = Math.min(100, oy.can + 45); oy.nefes = 1; basla(sira + 1); } } }
      else if (asama === "yenildi") { if (at > 2.6) { asama = "zafer"; son = "yenildi"; } }
      if (asama === "sampiyon" && at > 2.4 && !this.bitti) { this.bitti = true; son = "sampiyon"; }
      durus(dt, zm);
      yazH("oa", H.oAd, "t", t_("Sen")); yazH("ra", H.rAd, "t", r.ad + "  " + (sira + 1) + "/" + RAKIP.length); for (const e of H.o) yazH("o" + e.tagName, e, "width", oy.can.toFixed(0) + "%"); for (const e of H.r) yazH("r" + e.tagName, e, "width", (d.can / r.can * 100).toFixed(0) + "%"); yazH("n", H.nefes, "width", (oy.nefes * 100).toFixed(0) + "%");
      const dk = O.kameraKontrol() ? "none" : "flex"; yazH("dk", H.d, "display", dk); if (dk === "flex") yazH("gt", H.d.children[1], "t", t_("Gard")); return son;
    },
    bas: 0, bitti: false
  };
  return R;
}
