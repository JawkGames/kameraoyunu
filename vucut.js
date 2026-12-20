// Interactive Game — ORTAK TÜM VÜCUT AYNASI
// Oyuncunun kolları VE bacakları oyuncağa aynen yansır; yana adım atınca oyuncak da kayar, yürürken bacaklar adım atar.
// Düşman Savar, Kaleci, Kung Fu… hepsi bu tek sistemi kullanır. el/ayak dünya konumları ve hızları (uz) çarpışma için hazır gelir.
//   bize: oyuncak kameraya dönük (Kaleci) → ayna; değilse sırtı bize dönük.
export default function vucutKur(O, Y) {
  const { THREE, PI, sinirla, yaklas } = O;
  const { kolAci, kolYumusat, kolYaz, us, sar } = Y;
  const DUZ_L = { a: -0.15, ab: -0.15 }, DUZ_R = { a: 0.15, ab: 0.15 }, BOS = { za: 0, xa: 0, zs: 0, xk: 0 };
  // eklem, eklemden uzaklık, el mi: el, ayak, ön kol ortası, baldır ortası
  const UZ = [["solDirsek", -0.3, true], ["sagDirsek", -0.3, true], ["solDiz", -0.4, false], ["sagDiz", -0.4, false], ["solDirsek", -0.1, true], ["sagDirsek", -0.1, true]];
  const bacak = () => ({ za: 0, xa: 0, zs: 0, xk: 0, gor: false, adim: false });
  const uzuv = (ek, boy, el) => ({ ek, boy, el, p: new THREE.Vector3(), o: new THREE.Vector3(), v: new THREE.Vector3(), ilk: true, kalkT: 0 });
  const tmp = new THREE.Vector3();

  // ayar: { bize, z, kayMax, kayOlcek, xMax }
  function oyuncuYap(k, x, S, ayar = {}) {
    return { k, x0: x, x, z: ayar.z || 0, S, bize: !!ayar.bize, kayMax: ayar.kayMax || 2.5, kayOlcek: ayar.kayOlcek || 0.66, xMax: ayar.xMax || 4.6,
      D: k === O.karakter() ? O.D : O.yeniDurus(),      // motor her karede ana karaktere ortak D'yi yazar: ana karakter onu kullanmalı
      var: false, hL: { a: -0.15, ab: -0.15 }, hR: { a: 0.15, ab: 0.15 }, kL: { a: -0.15, ab: -0.15 }, kR: { a: 0.15, ab: 0.15 },
      bL: bacak(), bR: bacak(), lL: bacak(), lR: bacak(), refU: 0, refA: 0, cokY: 0, cok: 0, kayX: 0, yurT: 0, yurFaz: 0, sonKayX: 0,
      uz: UZ.map(u => uzuv(...u)), skor: 0, yok: 0, tekmeT: 0, durusEk: ayar.durus || null };
  }
  // Kalçadan dize, dizden bileğe vektörlerden bacak açıları: ekran düzleminde yana açılış (z) + kısalmadan öne kaldırma (x)
  function bacakOku(H, diz, ayak, yon, b, o, kalk) {
    if (!(diz.g > 0.35 && ayak.g > 0.35)) { b.gor = false; return; }
    const w = 1 / (H.oran || 1), hx = H.kalcaX + yon * 0.28 * H.gen, hy = H.kalcaY;
    const tx = diz.x - hx, ty = (diz.y - hy) * w, sx = ayak.x - diz.x, sy = (ayak.y - diz.y) * w, Lt = Math.hypot(tx, ty), Ls = Math.hypot(sx, sy);
    if (Lt > o.refU) o.refU = Lt; if (Ls > o.refA) o.refA = Ls;
    b.gor = true; b.za = sinirla(Math.atan2(tx, ty), -1.5, 1.5);
    b.xa = Math.acos(sinirla(Lt / (o.refU * 0.92), 0, 1));      // %8 ölü bölge: dik dururken titremez
    b.zs = sinirla(sar(Math.atan2(sx, sy) - b.za), -1.3, 1.3);
    b.xk = sinirla(Math.acos(sinirla(Ls / (o.refA * 0.92), 0, 1)) - b.xa, -2.3, 0);
    b.adim = kalk < 0.12;      // ayak yerde ama bacak kısa görünüyor: öne adım (ayak yere basar)
    if (b.adim) { b.xa = Math.min(b.xa, 0.6); b.xk = Math.max(b.xk, -0.15); }
  }
  function vucutOku(H, o) {
    o.var = H.sol.g > 0.3 && H.sag.g > 0.3;
    kolAci(H.sol, H.oran, o.hL); kolAci(H.sag, H.oran, o.hR);
    const w = 1 / (H.oran || 1), ref0 = 0.72 * (H.tgovde || 0.25) * w;
    o.refU = Math.max(o.refU * 0.9993, ref0); o.refA = Math.max(o.refA * 0.9993, ref0);
    const ikiAyak = H.ayakSol.g > 0.35 && H.ayakSag.g > 0.35, kalkL = ikiAyak ? (H.ayakSag.y - H.ayakSol.y) / (H.tgovde || 0.25) : 1;      // + : sol ayak diğerinden yukarıda
    bacakOku(H, H.dizSol, H.ayakSol, -1, o.bL, o, kalkL); bacakOku(H, H.dizSag, H.ayakSag, 1, o.bR, o, ikiAyak ? -kalkL : 1);
    o.kayX = sinirla((H.ox - H.tx) / (H.tgen || 0.2), -o.kayMax, o.kayMax);
    o.cok = sinirla(-(H.oy - H.ty) / (H.tgovde || 0.25) * 0.47, -0.4, 0.3);
  }
  // Oyuncağı oyuncunun duruşuna getirir, el / ayak dünya konumlarını ve hızlarını izler
  function oyuncuCiz(o, dt) {
    const k = o.k, Dd = o.D, s = us(dt, 16), sb = us(dt, 13);
    kolYumusat(o.kL, o.var ? o.hL : DUZ_L, s); kolYumusat(o.kR, o.var ? o.hR : DUZ_R, s);
    for (const [l, b] of [[o.lL, o.bL], [o.lR, o.bR]]) { const h = b.gor ? b : BOS; l.za += (h.za - l.za) * sb; l.xa += (h.xa - l.xa) * sb; l.zs += (h.zs - l.zs) * sb; l.xk += (h.xk - l.xk) * sb; }
    if (o.tekmeT > 0) { o.tekmeT -= dt; const f = Math.sin(Math.min(1, 1 - o.tekmeT / 0.45) * PI); o.lR.xa = 1.4 * f; o.lR.xk = -1.2 * f; }      // tuşla tekme / ezme animasyonu
    o.cokY += (o.cok - o.cokY) * sb;
    const hx = sinirla(o.x0 + o.kayX * o.kayOlcek * o.S, -o.xMax, o.xMax), eskiX = o.x;
    o.x += (hx - o.x) * us(dt, 8);      // bir omuz genişliği kayma = oyuncağın bir omuz genişliği
    // Yana yürüme: bacaklar kadrajda değilse (yakından / oturarak) oyuncak kayarken adım animasyonu yapar
    const kayHiz = Math.abs(o.x - eskiX) / Math.max(dt, 1e-3);
    o.yurT = yaklas(o.yurT, !(o.bL.gor || o.bR.gor) && kayHiz > 0.35 * o.S ? 1 : 0, us(dt, 6)); o.yurFaz += dt * (6 + kayHiz * 2.2);      // bacaklar okunuyorsa gerçek adımlar zaten yansır
    O.durusSifir(Dd); kolYaz(Dd, o.kL, o.kR, o.bize);
    let dus = 0;
    if (o.bL.adim !== o.bR.adim && (o.bL.gor && o.bR.gor)) { const on = o.bL.adim ? o.lL : o.lR, ark = o.bL.adim ? o.lR : o.lL, a = Math.max(0, on.xa); ark.xa = yaklas(ark.xa, -a * 0.8, sb); ark.xk = yaklas(ark.xk, 0, sb); dus = 0.82 * (1 - Math.cos(a)); }
    // bize: ekranın solundaki bacak oyuncağın sağ bacağıdır (ayna)
    const sl = o.bize ? o.lR : o.lL, sg = o.bize ? o.lL : o.lR, ys = o.bize ? -1 : 1;
    const yurA = Math.sin(o.yurFaz) * 0.42 * o.yurT;      // kayarken bacak salınımı (okunan bacak açısına eklenir)
    Dd.kalcaY = o.cokY - dus - Math.abs(Math.sin(o.yurFaz)) * 0.04 * o.yurT;
    Dd.lUst = sl.xa + yurA; Dd.lAlt = sl.xk - Math.max(0, yurA) * 0.9; Dd.rUst = sg.xa - yurA; Dd.rAlt = sg.xk - Math.max(0, -yurA) * 0.9; Dd.govdeX = o.bize ? 0.04 : -0.04;
    if (o.durusEk) o.durusEk(Dd, o);
    O.durusUygula(k, Dd);
    k.solKalca.rotation.z = ys * sl.za; k.solDiz.rotation.z = ys * sl.zs; k.sagKalca.rotation.z = ys * sg.za; k.sagDiz.rotation.z = ys * sg.zs;
    k.kok.position.set(o.x + (o.ekX || 0), o.ekY || 0, o.z); if (o.donZ !== undefined) k.kok.rotation.z = o.donZ;      // ekX/ekY/donZ: oyunun eklediği kayma ve yatış (Kaleci plonjonu)
    k.kok.updateMatrixWorld(true);
    const d = Math.max(dt, 0.016);
    for (const u of o.uz) {
      k[u.ek].localToWorld(u.p.set(0, u.boy, u.el ? 0 : 0.06));
      if (u.ilk) { u.o.copy(u.p); u.ilk = false; }
      tmp.subVectors(u.p, u.o).divideScalar(d); u.v.lerp(tmp, 0.55); u.o.copy(u.p);
      if (!u.el) u.kalkT = u.p.y > 0.3 * o.S ? 0.8 : u.kalkT - dt;
    }
  }
  // Oyun kapanırken oyuncağın bacak / kol ayarlarını varsayılana döndürür
  function sifirla(k) { k.solOmuz.scale.setScalar(1); k.sagOmuz.scale.setScalar(1); k.solKalca.rotation.set(0, 0, 0); k.sagKalca.rotation.set(0, 0, 0); k.solDiz.rotation.z = 0; k.sagDiz.rotation.z = 0; }
  // Fare / dokunma: işaretçideki noktaya en yakın kol uzanır (bize: ayna)
  function isaretciKol(o, px, py, OLCEK) {
    const i = px < o.x ? 0 : 1, yon = i ? 1 : -1, a = Math.atan2(px - (o.x + yon * 0.33 * OLCEK), -(py - (0.1 + 1.31 * OLCEK)));
    const h = i ? o.hR : o.hL, d = i ? o.hL : o.hR; h.a = h.ab = a; d.a = d.ab = -yon * 0.15; o.var = true;
  }
  return { oyuncuYap, vucutOku, oyuncuCiz, sifirla, isaretciKol, UZ };
}
