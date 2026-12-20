// Interactive Game — BULUT ZIPLAMA (1 kişi) ve ZIPLAMA YARIŞI (2 kişi)
// Oyuncağın bulutlara değdikçe kendiliğinden zıplar. Gövdenle sağa sola yönlendir. Ellerini kaldır: süper zıplama (ara ara).
// Kırmızı yaylı bulut seni fırlatır, gri bulut ezilince kaybolur. Düşersen aşağıdaki bulutlara inebilirsin. 2 kişi: daha yükseğe çıkan kazanır.
import ortakKur from "./yeniOrtak.js";
export default function ziplamaKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, agacL, caliL, bulutL, oyuncuYeni, surus, girdiOku, kamYeni, hud, hudSifirla, PZ } = K;
  const T = s => O.t(s);
  const AD = O.oyuncuAdlari, YAVAS = 0.55, YARI = 5.2, SLOT = 34, G = 26, V0 = 13.2, VSUPER = 19.5, VYAY = 21;
  const BOY = 0.72 * 1.15, AYAK_Y = 0.15, INIS = 0.24;      // v5.171: çocuk %15 büyük, ayakları bulutun içine az gömülü; INIS: zıplarken çömelme süresi (sn)
  const tohum = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  function bulutYap(renk) { const l = []; kureL(l, renk, 0, 0.15, 0, 1.1, 0.32, 0.7, 10); kureL(l, renk, -0.7, 0.25, 0.05, 0.6, 0.34, 0.5, 8); kureL(l, renk, 0.7, 0.25, -0.05, 0.6, 0.34, 0.5, 8); kureL(l, renk, 0.0, 0.42, 0.1, 0.55, 0.3, 0.45, 8); return l; }
  function slotYap() {
    const g = new THREE.Group(), a = bulutYap(0xffffff), b = bulutYap(0xffffff), c = bulutYap(0x9aa3ad);
    silL(b, R.kirmizi, 0, 0.55, 0, 0.16, 0.5, 0, 0, 8); kureL(b, R.sari, 0, 0.88, 0, 0.3, 0.12, 0.3, 8); kutu(c, 0x5d6672, -0.3, 0.45, 0.2, 0.7, 0.06, 0.06); kutu(c, 0x5d6672, 0.4, 0.4, -0.2, 0.06, 0.06, 0.7);
    const ms = [a, b, c].map(q => { const m = ag(q, false, O.mPlastik); m.visible = false; g.add(m); return m; }); g.userData.ms = ms; return g;
  }

  // Zıplayan çocuk duruşu: bulut / yerden sekerken önce çömelir (inisT), yükselirken kollar yukarı dizler toplanır,
  // inerken kollar yana açılır, bacaklar inişe uzanır. Gövdeyi yatırınca baş ve gövde o yana döner.
  function ziplaDurus(k, s, D, dt) {
    O.durusSifir(D);
    s.inisT = Math.max(0, (s.inisT || 0) - (dt || 0));
    const c = Math.min(1, s.inisT / INIS), h = 1 - c, y = sinirla(s.vy / V0, -1, 1), up = Math.max(0, y), dn = Math.max(0, -y);
    D.kalcaY = -0.3 * c; D.govdeX = -0.4 * c; D.basX = 0.3 * c;
    D.lKolX = D.rKolX = h * (up * 2.7 + dn * 0.5) - c * 0.5;
    D.lKolZ = -(h * (0.25 + dn * 1.0) + c * 0.35); D.rKolZ = -D.lKolZ;
    D.lDirX = D.rDirX = h * (0.25 + dn * 0.3) + c * 0.5;
    D.lUst = h * (up * 1.1 + dn * 0.35) + c * 1.15; D.rUst = h * (up * 0.5 + dn * 0.25) + c * 1.15;
    D.lAlt = -(h * (up * 1.6 + dn * 0.2) + c * 1.85); D.rAlt = -(h * (up * 1.0 + dn * 0.15) + c * 1.85);
    D.basY = -s.dir * 0.3; D.govdeY = -s.dir * 0.15;
    O.durusUygula(k, D);
  }

  function oyun(iki) {
    let grup, ks = [], kuslar = [], kamB = [kamYeni(), kamYeni()], sure, bitti, bitisT, bitirildi, mesaj, mesajT;
    function dunya(g) {
      const yer = new THREE.Mesh(new THREE.PlaneGeometry(220, 160), K.cevre.yuzey("cim", 220, 160, 0xb2be9b)); yer.rotation.x = -PI / 2; yer.position.set(0, -0.2, 6); g.add(yer);
      const o = [];
      for (let i = 0; i < 14; i++) bulutL(o, -45 + i * 7 + (i % 3) * 2, 12 + (i * 29 % 26), -30 - (i % 4) * 6, 1.8 + (i % 2) * 0.5);
      for (let i = 0; i < 12; i++) { const tx = -36 + i * 6.5; agacL(o, tx, -12 - (i % 3) * 4, 1.2); if (i % 2 === 0) caliL(o, tx + 2, -8, 1.0); }
      kutu(o, 0xb0a084, 0, -0.16, -11, 82, 0.08, 2.4);
      for (let i = 0; i < 9; i++) {
        const x = -34 + i * 8.5, z = -16 - i % 3 * 3;
        K.cevre.evL(o, x, z, 3.4 + i % 2, 2.5, 3.3, [0xd0b995, 0xbdb2a5, 0xc1bfaa][i % 3], i % 3 ? 0x9b624b : 0x788275);
        if (i % 2) {
          K.cevre.bankL(o, x - 2, -9, PI);
          K.cevre.lambaL(o, x + 1.6, -11.5, 3.1);
        }
      }
      // Alt vadiden stratosfere uzanan, oyun platformlarından ayrı bulut katmanları.
      for (let kat = 0; kat < 7; kat++) for (let i = 0; i < 10; i++) {
        const x = (i - 4.5) * 13 + Math.sin(kat * 1.4 + i) * 8;
        bulutL(o, x, 26 + kat * 10 + i % 3 * 3, -24 - (i % 5) * 9, 2.2 + (i % 4) * 0.47);
      }
      g.add(ag(o, false));
      kuslar = [0, 1, 2].map(i => {
        const kus = K.cevre.kusYap(i === 1 ? 0x6a7187 : 0xa9a8ad, 0xf0e8d6);
        kus.scale.setScalar(0.8 + i * 0.14); g.add(kus); return kus;
      });
    }
    function kuleKur(i) {
      const s = oyuncuYeni(i); s.cx = iki ? (i ? 8 : -8) : 0; s.g = new THREE.Group(); grup.add(s.g);      // v5.171: altındaki kırmızı / mavi kaide yok, çocuk kendisi zıplar
      s.pl = []; for (let k = 0; k < SLOT; k++) { const sl = slotYap(); sl.visible = false; grup.add(sl); s.pl.push({ g: sl, x: 0, y: 0, w: 2.3, t: 0, ph: 0, a: false, hx: 0 }); }
      const zem = []; kutu(zem, R.gri, 0, 0.0, 0, 2 * YARI + 2.4, 0.04, 2); s.zem = ag(zem); s.zem.position.x = s.cx; grup.add(s.zem);
      return s;
    }
    function uret(s) {
      for(const kayit of s.gecmis){
        if(kayit.kirik || kayit.y<s.camY-10 || kayit.y>s.camY+24 || s.pl.some(q=>q.a && q.y===kayit.y)) continue;
        const q=s.pl.find(q=>!q.a); if(!q) break;
        Object.assign(q,kayit,{a:true,kirik:false,kt:0}); q.g.visible=true; q.g.rotation.z=0;
        q.g.userData.ms.forEach((m,i)=>m.visible=i===q.t); q.g.scale.set(q.w/2.3,1,1.15);
      }
      while (s.ny < s.camY + 24) {
        const h = s.ny, gap = Math.min(3.1, 1.7 + h * 0.012 + s.rng() * 0.8), r = s.rng(), tip = h > 14 && r < 0.12 ? 1 : h > 20 && r < 0.3 ? 2 : 0, pl = s.pl.find(q => !q.a) || null;
        if (!pl) break; s.ny += gap;
        pl.a = true; pl.t = tip; pl.y = s.ny; pl.w = (tip === 2 ? 2.9 : 3.4)*(O.Z().kolay?1.35:O.Z().zor?0.8:1); pl.x = (s.rng() - 0.5) * 2 * (YARI - pl.w / 2 + 0.2); pl.hx = pl.x; pl.ph = s.rng() * 6.28; pl.mov = h > 38 && s.rng() < 0.4; pl.kirik = false;
        const {t,y,w,x,hx,ph,mov}=pl; s.gecmis.push({t,y,w,x,hx,ph,mov}); pl.g.visible = true; pl.g.userData.ms.forEach((m, i) => { m.visible = i === tip; }); pl.g.position.set(s.cx + pl.x, pl.y, 0); pl.g.scale.set(pl.w / 2.3, 1, 1.15);
      }
    }
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure)), hh = k => Math.round(k.y);
      if (iki) { O.solYaz(AD[0] + " ⬆ " + hh(ks[0]) + (ks[0].oldu ? " ✖" : "")); O.sagYaz(AD[1] + " ⬆ " + hh(ks[1]) + (ks[1].oldu ? " ✖" : "")); hud("⏱ " + sn + (mesajT > 0 ? "   " + mesaj : "")); }
      else hud("⏱ " + sn + "   ⬆ " + hh(ks[0]) + " m" + (ks[0].superT <= 0 ? "   ⚡" : "") + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function sahne_(dt) {
      const zm = O.zaman();
      for (let i = 0; i < kuslar.length; i++) {
        const kus = kuslar[i], a = zm * 0.61 + i * 2.1;
        kus.position.set(Math.sin(a) * 26, 11 + i * 13 + Math.sin(a * 1.3) * 2.2, -16 + Math.cos(a) * 9);
        kus.rotation.y = Math.atan2(26 * Math.cos(a), -9 * Math.sin(a));
        K.cevre.kusCirp(kus, zm * 8 + i);
      }
      ks.forEach((s, i) => {
        const hedef = Math.max(2, s.y + 0.8); s.camY += (hedef - s.camY) * Math.min(1, dt * 4);
        s.g.position.set(s.cx + s.x, s.y, 0.9); s.g.rotation.z = s.dir * -0.12; s.g.scale.set(1, 1 + Math.min(0.2, Math.abs(s.vy) * 0.01), 1); s.g.visible = !s.oldu;
        s.pl.forEach(q => { if (!q.a) return; if (q.mov) { q.x = q.hx + Math.sin(zm * 1.4 * YAVAS + q.ph) * 1.8; q.x = sinirla(q.x, -YARI + 1, YARI - 1); } q.g.position.set(s.cx + q.x, q.y, 0); if (q.kirik) { q.g.position.y -= (zm * 0 + q.kt) * 6; q.g.rotation.z += dt * 3; } if ((q.kirik && q.kt>1) || q.y < s.camY - 11 || q.y > s.camY+26) { q.a = false; q.g.visible = false; q.g.rotation.z = 0; } });
      });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => ziplaDurus(q, ks[i], i ? ks[i].D : O.D, dt));
      if (!iki) { const s = ks[0]; kamB[0].poz.set(s.x * 0.35, s.camY + 1.2, 11.5); kamB[0].bak.set(s.x * 0.35, s.camY + 1.6, 0); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }      // v5.154: kamera daha yakın
      else { ks.forEach((s, i) => { kamB[i].poz.set(s.cx + s.x * 0.3, s.camY + 1.2, 11); kamB[i].bak.set(s.cx + s.x * 0.3, s.camY + 1.6, 0); }); const my = Math.max(ks[0].camY, ks[1].camY); O.hPoz.set(0, my + 3, 30); O.hBak.set(0, my + 1.5, 0); O.ikiTakip({ x: ks[0].cx, z: 0 }, { x: ks[1].cx, z: 0 }, { y: 4, geri: 15, ileri: 0, hep: true, kameralar: kamB }); }
    }
    return {
      id: iki ? "ziplama2" : "ziplama", esi: iki ? "ziplama" : undefined, ad: iki ? "Zıplama Yarışı" : "Bulut Zıplama", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: false,
      ipucu: iki ? "Yana eğilerek bulutlara inin. Ellerinizi kaldırarak süper zıplayın. 60 saniye sonunda daha yüksekte olan kazanır." : "Karakterin bulutlara değince kendiliğinden zıplar: gövdeni sağa sola yatırarak yönlendir, ellerini kaldırıp süper zıpla. Kırmızı yaylı bulut fırlatır, gri bulut ezilince kaybolur",
      ogretici: [
        { tr: "Bulutlara değince kendiliğinden zıplar", a: PZ.duz, b: PZ.duz, efekt: "☁️⬆️", sonuc: "" },
        { tr: "Gövdeni sağa sola yatırarak yönlendir", a: { ...PZ.duz, egim: -0.3 }, b: { ...PZ.duz, egim: 0.3 }, efekt: "🎡↔️", sonuc: "Bulutun üstüne in" },
        { tr: "Ellerini kaldır: süper zıpla", a: PZ.yukari, b: PZ.duz, efekt: "⚡⬆️", sonuc: "Ara ara kullanılır" },
        { tr: "Olabildiğince yükseğe çık", a: PZ.duz, b: PZ.duz, efekt: "🚀🏆", sonuc: iki ? "Daha yükseğe çıkan kazanır" : "Gri bulut ezilince kaybolur" }
      ],
      kur() { grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) ks.push(kuleKur(i)); },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        ks.forEach((s, i) => { Object.assign(s, { x: 0, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, y: 1.0, vy: V0, enY: 0, camY: 4, oldu: false, px: 0, superT: 0, arm: true, gecmis: [], ny: 0.3, rng: tohum(4242), en: { onc: null, e: 0 } }); s.pl.forEach(q => { q.a = false; q.g.visible = false; q.kirik = false; q.kt = 0; }); s.pl[0].a = true; const q0 = s.pl[0]; q0.t = 0; q0.y = 0.2; q0.x = 0; q0.hx = 0; q0.mov = false; q0.w = 2.6; q0.g.visible = true; q0.g.userData.ms.forEach((m, k) => { m.visible = k === 0; }); uret(s); });
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, AYAK_Y, 0, BOY, PI));
        sure = 60; bitti = false; bitirildi = false; bitisT = 0; mesaj = ""; mesajT = 0; O.fov(60); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; const a = ks[0].y, b = ks[iki ? 1 : 0].y; if (iki) { const k = Math.abs(a - b) < 0.5 ? -1 : a > b ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "⬆ " + Math.round(a) + " m  •  ⬆ " + Math.round(b) + " m" }); } else O.bitir(Math.round(a), { baslik: ks[0].oldu ? T("Düştün!") : T("Süre doldu!"), satir: "⬆ " + Math.round(a) + " m" }); }
          return 0;
        }
        sure -= dt; mesajT = Math.max(0, mesajT - dt); const dtc = Math.min(dt, 0.04) * YAVAS;      // ağır çekim: zıplama yüksekliği aynı, süzülerek (yön verecek vakit olur)
        ks.forEach((s, i) => {
          if (s.oldu) return; s.superT = Math.max(0, s.superT - dt); surus(s, dt, { vmax: 0, don: 0 }, iki); if (O.kameraKontrol() && s.kamT > 0) s.yonY = (s.yonY || 0) + (s.yatH - (s.yonY || 0)) * us(dt, 5), s.dir = s.yonY; s.x0 = s.x;      // kamerada gövdeyi yatırarak yön
          s.px = (s.px || 0) + s.dir * 9.5 * dtc; if (s.px > YARI + 0.5) s.px = -YARI - 0.5; else if (s.px < -YARI - 0.5) s.px = YARI + 0.5; s.x = s.px;
          if (s.elH < 0.5) s.arm = true; if (s.arm && s.superT <= 0 && s.elH > 0.78 && s.el > 0.55) { s.arm = false; s.superT = 2.6; s.vy = VSUPER; s.inisT = INIS; O.cal("superZipla", 0.65); O.parAt(s.cx + s.x, s.y, 0, 8, 0xffd23f, 4, 0.12); }
          const oy = s.y; s.vy -= G * dtc; s.y += s.vy * dtc;
          if (s.vy < 0) s.pl.forEach(q => {
            if (!q.a || q.kirik || s.vy>=0) return; const top = q.y + 0.35;
            if (oy >= top - 0.05 && s.y <= top && Math.abs(s.x - q.x) < q.w / 2 + 0.35) {
              if (q.t === 1) { s.vy = VYAY; O.cal("trambolin", 0.65); O.parAt(s.cx + s.x, top, 0, 10, R.kirmizi, 4, 0.12); mesaj = "🍄"; mesajT = 0.6; } else { s.vy = V0; O.cal("zipla", 0.3, 0.9 + Math.random() * 0.2); }
              s.y = top; s.inisT = INIS; if (q.t === 2) { s.gecmis.find(k=>k.y===q.y).kirik=true; q.kirik = true; q.kt = 0; O.cal("bulutPuf", 0.55); O.parAt(s.cx + q.x, q.y, 0, 6, 0x9aa3ad, 3, 0.1); }
            }
          });
          s.pl.forEach(q => { if (q.kirik) q.kt += dtc; });
          s.enY=s.y; uret(s);
          if(s.y<=0){s.y=0;s.vy=V0;s.inisT=INIS;O.cal("zipla",0.35);}
        });
        if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); }
        sahne_(dt); yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(ks[i], H, dt || 0.033); }); }
        else girdiOku(ks[0], P, dt || 0.033);
      },
      onizle() { this.ac(); ks.forEach(s => { s.y = 8; s.enY = 8; s.camY = 8; s.vy = 5; uret(s); }); sahne_(0.05); yaz(); if (!iki) { const s = ks[0]; O.hPoz.set(s.cx + s.x + 1.1, s.y + 1.9, 6.4); O.hBak.set(s.cx + s.x, s.y + 0.8, 0); } else { const a = ks[0], b = ks[1], mx = (a.cx + a.x + b.cx + b.x) / 2; O.hPoz.set(mx, a.y + 3, 13); O.hBak.set(mx, a.y + 0.8, 0); } }
    };
  }
  return [oyun(false), oyun(true)];
}
