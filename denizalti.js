// Interactive Game — DENİZALTI (1 kişi) ve DENİZALTI YARIŞI (2 kişi)
// Araştırma denizaltısıyla denizin dibinde parlayan elmasları topla. Dik dur: denizaltı ilerler. Yumruklar yönü çevirir.
// Ellerini kaldır: yüksel, indir: dal. Dikenli mayınlara ve kayalara çarpma! 2 kişi: elmasları paylaşırsınız, çok elmas toplayan kazanır.
import ortakKur from "./yeniOrtak.js";
export default function denizaltiKur(O) {
  const K = ortakKur(O);
  const { THREE, PI, sinirla } = O;
  const { us, grupYap, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const SINIR = 58, AD = O.oyuncuAdlari, YMAX = 30;
  // Kaya tepeleri [x, z, yarıçap, yükseklik]: geçilemeyen koni. Görünen resif bu koninin içinde kalır (deniz.js). Son tepenin yerinde batık gemi yatar.
  const KAYA = [[-18, -12, 12, 9], [22, -22, 14, 14], [30, 20, 10, 7], [-32, 24, 16, 16], [4, 28, 9, 6], [-8, -38, 11, 10], [42, -2, 9, 6], [-44, -16, 11, 8], [12, 2, 7, 5]];
  const yukH = (x, z) => { let h = 0; for (const [tx, tz, r, th] of KAYA) { const d = Math.hypot(x - tx, z - tz); if (d < r) h = Math.max(h, th * (1 - d / r)); } return h; };

  function oyun(iki) {
    let kopekBaligi, mola, hedefNo, suruler = [], suzulenler = [], gemiler = [], sars = 0, isir = 0;
    // Çevredeki canlılar: oyuna etkisi yok
    function canlilar(g) {
      const D = O.deniz, X = .34;
      suruler = [
        D.suru(g, { ad: "balikRinga", n: 330, L: X, tur: "top", olcek: [1.3, 1.9], m: [2, 13, 4], r: 4.0, h: 6.2, hiz: 2.1, yol: 25, yolHiz: .9, hz: 11, uzak: [7, 18, 85], renk: [1.5, 1.7, 1.85] }),
        D.suru(g, { ad: "balikUskumru", n: 90, L: .42, tur: "akis", olcek: [1.2, 1.7], m: [0, 17, 0], r: 2.6, h: 7, yol: 41, yolHiz: 2.6, hz: 13, uzak: [7, 18, 85], renk: [1.4, 1.6, 1.75] }),
        ...[["balikMercan:sari", [-18, 7.2, -12], 12], ["balikMercan:cerrah", [22, 10, -22], 12], ["balikMercan:idol", [30, 6.2, 20], 8], ["balikMercan:palyaco", [12, 2.6, 2], 10], ["balikMercan:sari", [-32, 11, 24], 12], ["balikMercan:cerrah", [-8, 7.6, -38], 10], ["balikMercan:idol", [4, 5.4, 28], 7]].map(([ad, m, n]) => D.suru(g, { ad, n, L: .32, tur: "resif", olcek: [.95, 1.5], m, r: 4.6, h: 3.2, hiz: .8, hz: 6, gen: .09, uzak: [6, 15, 60], kac: 4 }))];
      suzulenler = [D.suzulen({ ad: "kaplumbaga", olcek: 1.5, r: 21, y: 15, hiz: 1.0, faz: 4.4, m: [-6, -14], kat: 1, oyun: .45 }), D.suzulen({ ad: "manta", olcek: 1.7, r: 33, y: 20, hiz: 1.7, faz: 3.2, m: [4, 6], kat: 1, oyun: 1 })]; for (const q of suzulenler) g.add(q);
      kopekBaligi = D.kopekbaligi(6.8); kopekBaligi.visible = false; g.add(kopekBaligi);
    }
    // Köpekbalığı hedefin yanından düz geçer (yön: sağa ya da sola)
    function gecis(dt) {
      const t = O.zaman(); for (const q of suruler) q.guncelle(dt, subs); for (const q of suzulenler) q.guncelle(dt); isir = Math.max(0, isir - dt);
      for (const s of subs) s.sallan = Math.max(0, s.sallan - dt);
      if (!kopekBaligi.visible) {
        mola -= dt; if (mola > 0) return;
        const s = subs[hedefNo++ % subs.length]; kopekBaligi.yon = s.x > 0 ? -1 : 1;
        kopekBaligi.position.set(s.x - 23 * kopekBaligi.yon, s.y, sinirla(s.z + Math.cos(s.a) * s.v * 2, -SINIR, SINIR)); kopekBaligi.visible = true;
      }
      const v = kopekBaligi.position; v.x += kopekBaligi.yon * 10 * dt; v.y = Math.max(yukH(v.x, v.z) + 1.6, v.y + Math.cos(t * 2) * dt);
      kopekBaligi.rotation.set(-Math.cos(t * 2) * .10, kopekBaligi.yon * PI / 2 + Math.sin(t * 1.3) * .05, Math.sin(t * 1.7) * .10, "YXZ"); let yakin = false;
      for (const s of subs) {
        const d = ((s.x - v.x) / 6) ** 2 + ((s.y - v.y) / 2.5) ** 2 + ((s.z - v.z) / 3) ** 2; if (d < 3.2 && (s.x - v.x) * kopekBaligi.yon > -2) yakin = true;
        if (!s.sallan && d < 1) { s.sallan = 1.8; sars = .5; O.cal("suAltiCarp", 0.46); O.par.kabarcik(s.x, s.y, s.z, 40, { boy: .11, guc: 2.6, yay: 1.2, sure: 2.4 }); }
      }
      kopekBaligi.guncelle(dt, yakin);
      if (Math.abs(v.x) > SINIR + 9) { kopekBaligi.visible = false; mola = O.Z().kolay ? 16 : O.Z().zor ? 6 : 10; }
    }

    let grup, dunya, subs = [], kamB = [kamYeni(), kamYeni()], elmaslar = [], mayin = [], puan = [0, 0], sure, bitti, bitisT, bitirildi, hale, bakM = new THREE.Vector3();
    const rastgele = () => { for (let i = 0; i < 30; i++) { const a = Math.random() * 6.28, r = 8 + Math.random() * (SINIR - 14), x = Math.cos(a) * r, z = Math.sin(a) * r, y = 3 + Math.random() * 24; if (y > yukH(x, z) + 2) return [x, y, z]; } return [0, 15, 10]; };

    function yaz() { const sn = Math.max(0, Math.ceil(sure)); if (iki) { O.solYaz(AD[0] + " 💎 " + puan[0]); O.sagYaz(AD[1] + " 💎 " + puan[1]); hud("⏱ " + sn); } else hud("⏱ " + sn + "   💎 " + puan[0] + "   ⬇ " + Math.round(YMAX - subs[0].y) + " m"); }
    function sahne_(dt) {
      const zm = O.zaman(), h = Math.min(dt || .016, .05); sars = Math.max(0, sars - h); O.sualti.guncelle(); dunya.guncelle(Math.min(...subs.map(s => s.y)) + 2);
      subs.forEach((s, i) => { s.g.position.set(s.x, s.y + Math.sin(zm * .9 + i * 2) * .06, s.z); s.g.rotation.set(-s.vy * .05 - (s.v || 0) * .008, s.a, s.sal * .2 + Math.sin(zm * .7 + i) * .018 + Math.sin(s.sallan * 11) * s.sallan * .36, "YXZ"); O.deniz.gemiGuncelle(s.g, i, h, s.v || 0, s.sersem > .9 && Math.sin(zm * 40) > 0); });
      elmaslar.forEach((c, i) => { const m = c.m; m.visible = c.canli; m.position.y = c.y + Math.sin(zm * 2.5 + i) * .15; m.rotation.y = zm * .35 + i * .9; const k = c.canli ? 2.3 + .35 * Math.sin(zm * 3.1 + i * 2) : 0; hale.userData.aA.array.set([c.x, m.position.y + .1, c.z, k], i * 4); }); hale.userData.aA.needsUpdate = true;
      mayin.forEach(m => { m.m.position.set(m.x, m.y - 2.62 + Math.sin(zm * 1.5 + m.ph) * .4, m.z); m.m.rotation.set(Math.sin(zm * .8 + m.ph) * .10, zm * .22 + m.ph, Math.cos(zm * .7 + m.ph * 2) * .10); });
      const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((q, i) => surucuDurus(q, subs[i], i ? subs[i].D : O.D, subs[i].sersem > 0 ? 1 : 0));
      if (!iki) { kamAyarla(kamB[0], subs[0], 7.4 + Math.abs(subs[0].v) * .22, subs[0].y + 1.95, 7.5, subs[0].y - .60); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); if (sars > 0) { const k = sars * .04; O.hPoz.x += Math.sin(zm * 61) * k; O.hPoz.y += Math.sin(zm * 73) * k; } }
      else { subs.forEach((s, i) => kamAyarla(kamB[i], s, 7.6 + Math.abs(s.v) * .22, s.y + 2.18, 7.5, s.y - .58)); O.hPoz.set(0, 60, 50); O.hBak.set(0, 8, 0); O.ikiTakip({ x: subs[0].x, z: subs[0].z }, { x: subs[1].x, z: subs[1].z }, { y: 16, geri: 9, ileri: 6, hep: true, bol: true, kameralar: kamB }); }
    }
    function elmasKoy(c) { const [x, y, z] = rastgele(); c.x = x; c.y = y; c.z = z; c.canli = true; c.bekle = 0; c.m.position.set(x, y, z); }
    return {
      id: iki ? "denizalti2" : "denizalti", esi: iki ? "denizalti" : undefined, ad: iki ? "Denizaltı Yarışı" : "Denizaltı", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Dik durun, yumruklarla dönün, ellerinizi kaldırıp yükselin, indirip dalın. Elmasları paylaşıyorsunuz: çok elmas toplayan kazanır" : "Dik dur: denizaltı gider, yumruklarınla dön. Ellerini kaldır: yüksel, indir: dal. Elmasları topla, mayınlara ve kayalara çarpma",
      ogretici: [
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🚢💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Sol ayağını sola aç: araç geri gider", a: PZ.bacKapa, b: PZ.bacSol, efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Denizaltı sağa sola döner" },
        { tr: "Ellerini yukarı kaldır: yüksel, indir: dal", a: PZ.yukari, b: PZ.duz, efekt: "⬆️⬇️", sonuc: "Kayaların altından ve üstünden geç" },
        { tr: "Parlayan elmasları topla", a: PZ.onde, b: PZ.onde, efekt: "💎✨", sonuc: iki ? "Çok elmas toplayan kazanır" : "Dikenli mayınlara çarpma" }
      ],
      kur() {
        grup = grupYap(); dunya = O.deniz.alan(grup, { KAYA, yukH, SINIR }); canlilar(grup); subs = []; const n = iki ? 2 : 1;
        for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = O.deniz.gemi(i === 1 ? 0xd8d6cf : 0); grup.add(O.V.onCiz(s.g)); subs.push(s); }
        elmaslar = []; for (let i = 0; i < 12; i++) { const m = O.deniz.elmas(O.elmasYap(1.40, 0.19)); grup.add(m); elmaslar.push({ m, x: 0, y: 0, z: 0, canli: true, bekle: 0 }); }
        hale = O.Y.hale(elmaslar.map(() => [0, 0, 0, 1.7, .30, .95, 1.25, 0])); grup.add(hale);
        mayin = []; const ms = O.deniz.mayinlar(6); grup.add(ms.g); for (let i = 0; i < 6; i++) { const m = new THREE.Group(); grup.add(m); ms.bagla(i, m); mayin.push({ m, x: 0, y: 0, z: 0, dx: 0, dz: 0, ph: i }); }
      },
      ac() {
        grup.visible = true; O.sualti.ac(grup); O.oyuncular().forEach(k => { k.kok.visible = false; }); O.zeminGoster(false); hudSifirla();
        subs.forEach((s, i) => Object.assign(s, { x: iki ? (i ? 5 : -5) : 0, z: -40, a: 0, y: 14, vy: 0, v: 0, don: 0, el: 0, elH: 0.4, dir: 0, kamT: 0, sersem: 0, sal: 0, en: { onc: null, e: 0 } }));
        mola=5; hedefNo=0; kopekBaligi.visible=false; subs.forEach(s=>s.sallan=0); gecis(0); elmaslar.forEach(elmasKoy); mayin.forEach(m => { const [x, y, z] = rastgele(); m.x = x; m.y = y; m.z = z; const a = Math.random() * 6.28; m.dx = Math.cos(a); m.dz = Math.sin(a); }); puan = [0, 0];
        const z = O.Z(); sure = iki ? 70 : (z.kolay ? 85 : z.zor ? 62 : 74); bitti = false; bitirildi = false; bitisT = 0; O.fov(iki?66:60); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.sualti.kapat(); O.zeminGoster(true); O.sesDongu("denizaltiMotor", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("denizaltiMotor", 0); if (iki) { const k = puan[0] === puan[1] ? -1 : puan[0] > puan[1] ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "💎 " + puan[0] + "  •  💎 " + puan[1] }); } else O.bitir(puan[0] * 10, { baslik: T("Süre doldu!"), satir: "💎 " + puan[0] }); }
          return 0;
        }
        sure -= dt; gecis(dt);
        subs.forEach((s, i) => {
          s.sersem = Math.max(0, s.sersem - dt);
          surus(s, dt, { vmax: (iki ? 6.4 : 7.0) * (s.sersem > 0 ? 0.4 : 1), don: 1.3 }, iki);
          const hv = (s.el - 0.4) * 9; s.vy += (hv - s.vy) * us(dt, 5); s.y = sinirla(s.y + s.vy * dt, 0, YMAX);
          s.sal += (s.dir - s.sal) * us(dt, 7);
          const zem = yukH(s.x, s.z) + 1.3; if (s.y < zem) { s.y = zem; if (s.vy < -1.5 && s.sersem <= 0) { O.cal("suAltiCarp", 0.6); s.sersem = 0.7; sars = .35; O.par.toz(s.x, s.y - 1.1, s.z, 10, 0x9a8f78, 1.4, .9, { sure: 2.4, yog: .5, yer: -.05 }); } s.vy = Math.max(0, s.vy); s.v *= 0.9; }
          K.sinirKay(s, SINIR, dt);      // kenarda takılmaz: burnu içeri bükülür, akıp gider
        });
        if (iki) { const a = subs[0], b = subs[1], dx = b.x - a.x, dz = b.z - a.z, dy = b.y - a.y, d = Math.hypot(dx, dz) || 1; if (d < 3.2 && Math.abs(dy) < 2.2) { const it = (3.2 - d) / 2; a.x -= dx / d * it; a.z -= dz / d * it; b.x += dx / d * it; b.z += dz / d * it; } }
        elmaslar.forEach(c => {
          if (!c.canli) { c.bekle += dt; if (c.bekle > 1.4) elmasKoy(c); return; }
          subs.forEach((s, i) => { if (c.canli && (s.x - c.x) ** 2 + (s.y - c.y) ** 2 + (s.z - c.z) ** 2 < 2.2 * 2.2) { c.canli = false; c.bekle = 0; puan[i]++; O.cal("inciAl", 0.6, 0.92 + Math.min(puan[i], 12) * 0.03); O.par.isilti(c.x, c.y, c.z, 12, 0x9defff, 4, .13); O.par.kabarcik(c.x, c.y, c.z, 10, { boy: .06, guc: 1.4, yay: .3, sure: 1.8 }); } });
        });
        mayin.forEach(m => {
          m.x += m.dx * 1.6 * O.Z().hiz * dt; m.z += m.dz * 1.6 * O.Z().hiz * dt; const d = Math.hypot(m.x, m.z); if (d > SINIR - 4) { m.dx = -m.x / d; m.dz = -m.z / d; }
          subs.forEach(s => { if (s.sersem <= 0 && (s.x - m.x) ** 2 + (s.y - m.y) ** 2 + (s.z - m.z) ** 2 < 2.4 * 2.4) { s.sersem = 1.3; s.v *= 0.2; s.vy = -3; O.cal("mayinPatla", 0.65); O.deniz.patlama(m.x, m.y, m.z); sars = .9; m.dx = -m.dx; m.dz = -m.dz; } });
        });
        O.sesDongu("denizaltiMotor", 0.2, 0.78 + Math.abs(subs[0].v) * 0.045);
        if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); hud("⏰ " + T("Süre doldu!")); }
        sahne_(dt); if (!bitti) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      pozAra: true, poz(P, dt, ara) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(subs[i], H, dt || 0.033, ara); }); }
        else girdiOku(subs[0], P, dt || 0.033, ara);
      },
      onizle() {
        this.ac(); const a = subs[0]; a.x = -6; a.z = -26; a.y = 12; a.a = 0.3; a.vy = 1;
        elmaslar.forEach((c, i) => { c.x = -6 + Math.sin(0.3) * (8 + i * 4) + (i % 2 ? 3 : -3); c.z = -26 + Math.cos(0.3) * (8 + i * 4); c.y = 10 + (i % 3) * 2.5; c.m.position.set(c.x, c.y, c.z); });
        mayin[0].x = 2; mayin[0].y = 12; mayin[0].z = -16;
        if (iki) { const b = subs[1]; b.x = 6; b.z = -28; b.y = 9; b.a = -0.2; }
        puan = [3, iki ? 2 : 0]; sahne_(0.05); yaz();
        if (iki) { O.hPoz.set(-3.5, 15.0, -45); O.hBak.set(0.4, 10.5, -24); }
      }
    };
  }
  return [oyun(false), oyun(true)];
}
