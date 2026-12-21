// Interactive Game — OYUNCAK TREN (1 kişi) ve TREN DÜELLOSU (2 kişi)
// Trenle çimenlikte bekleyen yolcuları topla, vagonların uzasın. Dik dur: tren gider. Yumruklar yönü çevirir.
// Ellerini kaldır: düdük çal, yolcular sana koşar. Kendi vagonuna çarparsan vagonların kopar!
// 2 kişi (v5.153): süre yok, topladıkça uzarsınız; lokomotifi (kafası) rakibin vagonuna çarpan kaybeder.
import ortakKur from "./yeniOrtak.js";
export default function trenKur(O) {
  const VR = [0xffbd0b, 0x08b84d, 0x7831eb, 0xf77609, 0x0077ee, 0xf32681];
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, agacL, caliL, lambaL, ufukDekor, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const SINIR = 40, AD = O.oyuncuAdlari, ADIM = 0.23, ILK_ARA = 3.16, VAGON_ARA = 2.58, IZ_BOYU = 790, MAXV = 32;

  const C = K.cevre;

  function lokoYap(renk) {
    const g = new THREE.Group(), l = [], par = [], KAZAN = 0x1d1e20, PIRINC = 0x8c6d36;      // gerçek buharlı: siyah kazan, pirinç
    silL(l, KAZAN, 0, 0.95, 0.35, 0.52, 1.55, PI / 2, 0, 18); kutu(l, renk, 0, 1.0, -0.85, 1.04, 1.32, 0.92); kutu(l, KAZAN, 0, 1.75, -0.85, 1.2, 0.14, 1.08);
    silL(l, 0x26242e, 0, 1.72, 0.95, 0.19, 0.54, 0, 0, 10); silL(l, KAZAN, 0, 2.0, 0.95, 0.27, 0.1, 0, 0, 12);
    silL(l, PIRINC, 0, 0.95, 0.72, 0.54, 0.05, PI / 2, 0, 18); silL(l, PIRINC, 0, 0.95, 0.0, 0.54, 0.05, PI / 2, 0, 18);
    kutu(l, 0x4b5563, 0, 0.3, 0, 1.14, 0.22, 2.86); koniL(l, 0x2a2b2d, 0, 0.35, 1.72, 0.42, 0.44, 4);
    for (const sx of [-1, 1]) {
      for (const [z, r] of [[0.9, 0.35], [-0.15, 0.35], [-1, 0.44]]) C.tekerTak(g, sx * 0.58, r, z, r, 0.23, 0x7a1d18);
      kutu(l, 0x232a2f, sx * 0.537, 1.28, -0.85, 0.04, 0.48, 0.51);
      kutu(l, 0x1d2939, sx * 0.49, 0.47, -0.12, 0.08, 0.13, 2.46);
      kutu(l, 0x7a1d18, sx * 0.526, 0.59, -0.42, 0.06, 0.12, 1.68);
    }
    kutu(l, 0x232a2f, 0, 1.28, -1.321, 0.64, 0.47, 0.045);
    kutu(l, 0x182b43, 0, 0.29, -1.54, 0.28, 0.16, 0.43);
    silL(l, PIRINC, 0, 1.02, 1.163, 0.32, 0.08, PI / 2, 0, 24);
    kureL(par, 0xfff1a3, 0, 1.02, 1.226, 0.22, 0.22, 0.1, 14);
    for (const yan of [-1, 1]) {
      K.cevre.boruL(l, PIRINC, yan * 0.491, 0.992, 0.97, yan * 0.491, 0.992, -0.55, 0.029);
      K.cevre.boruL(l, 0x6e5a36, yan * 0.491, 0.992, -0.47, yan * 0.494, 1.47, -0.65, 0.027);
      for (const u of [0.84, 0.44, 0.03, -0.37]) kureL(l, PIRINC, yan * 0.49, 0.999, u, 0.037, 0.036, 0.034, 9);
    }
    silL(l, PIRINC, 0, 1.48, 0.21, 0.21, 0.24, 0, 0, 20);
    K.cevre.arkaDonanim(l, 0, 0.61, -1.36, 1.05, 0x8a5a1c);
    g.add(K.cevre.kaportaAg(l), ag(par, false, O.mParlak)); return g;
  }
  function vagonYap(renk) {
    const g = new THREE.Group(), l = [], camL = [];
    const r = new THREE.Color(renk).multiplyScalar(0.68).getHex();
    kutu(l, 0x1f2022, 0, 0.3, 0, 1.15, 0.22, 2.05);
    kutu(l, renk, 0, 0.92, 0, 1.29, 0.96, 1.91);
    l.push(p(O.yKutu(1.47, 0.28, 2.04, 0.13), renk, 0, 1.46, 0));
    kutu(l, r, 0, 1.33, 0, 1.44, 0.081, 2.01);
    for (const sx of [-1, 1]) {
      for (const z of [-0.64, 0.64]) C.tekerTak(g, sx * 0.58, 0.32, z, 0.32, 0.2, 0x3a3c3e);
      for (const z of [-0.6, 0, 0.6]) {
        kutu(l, r, sx * 0.651, 1.06, z, 0.05, 0.42, 0.48);
        kutu(camL, 0x536e73, sx * 0.687, 1.06, z, 0.031, 0.33, 0.39);
        kutu(l, 0xc9c1a8, sx * 0.676, 0.68, z, 0.032, 0.06, 0.52);
      }
      kutu(l, 0x1f2022, sx * 0.43, 0.44, 0, 0.22, 0.075, 1.62);
      kutu(l, 0x1f2022, 0, 0.31, sx * 1.163, 0.26, 0.14, 0.42);
    }
    K.cevre.arkaDonanim(l, 0, 0.78, -0.99, 1.28, 0xffb922);
    g.add(K.cevre.kaportaAg(l), ag(camL, false, O.mCam)); return g;
  }

  function izBaslat(t) {
    t.iz = Array.from({ length: IZ_BOYU }, (_, k) => [
      t.x - Math.sin(t.a) * k * ADIM, t.z - Math.cos(t.a) * k * ADIM
    ]);
  }
  function izKaydet(t) {
    let [x, z] = t.iz[0];
    let mesafe = Math.hypot(t.x - x, t.z - z);
    if (mesafe < ADIM) return;
    const dx = (t.x - x) / mesafe * ADIM, dz = (t.z - z) / mesafe * ADIM;
    while (mesafe >= ADIM) {
      x += dx; z += dz; mesafe -= ADIM;
      t.iz.pop();
      t.iz.unshift([x, z]);
    }
  }
  function vagonlariDiz(t) {
    let x = t.x, z = t.z, j = 0;
    t.vag.forEach((m, k) => {
      m.visible = k < t.nv;
      if (!m.visible) { m.userData.yerlesmis = false; return; }
      const ara = k === 0 ? ILK_ARA : VAGON_ARA;
      // Virajlarda yay uzunluğu yerine gerçek gövde açıklığına göre örnek seç.
      const bos = (qx, qz) => {
        if ((qx - x) ** 2 + (qz - z) ** 2 < ara ** 2) return false;
        for (let i = 0; i < k - 1; i++) {
          const onceki = t.vag[i].position;
          if ((qx - onceki.x) ** 2 + (qz - onceki.z) ** 2 < 2.49 ** 2) return false;
        }
        return true;
      };
      while (j < t.iz.length - 1 && !bos(...t.iz[j])) j++;
      const on = t.iz[Math.max(0, j - 3)], arka = t.iz[Math.min(t.iz.length - 1, j + 3)];
      const a = Math.atan2(on[0] - arka[0], on[1] - arka[1]);
      let [qx, qz] = t.iz[j];
      if (!bos(qx, qz)) {
        // Birbirini kesen iz sona dayanırsa son doğrultudaki boş noktadan sürdür.
        qx = x - Math.sin(a) * (ara + 0.01); qz = z - Math.cos(a) * (ara + 0.01);
        while (!bos(qx, qz)) { qx -= Math.sin(a) * ADIM; qz -= Math.cos(a) * ADIM; }
      }
      if (m.userData.yerlesmis) {
        const dx = qx - m.position.x, dz = qz - m.position.z;
        C.tekerDondur(m, dx * Math.sin(a) + dz * Math.cos(a));
      }
      m.userData.yerlesmis = true;
      x = qx; z = qz;
      m.position.set(x, 0, z); m.rotation.y = a;
    });
  }

  function oyun(iki) {
    let grup, trenler = [], kamB = [kamYeni(), kamYeni()], yolcular = [], sure, bitti, bitisT, bitirildi, kaybeden = -1;
    const rastgele = () => { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * (SINIR - 5); return [Math.cos(a) * r, Math.sin(a) * r]; };
    function dunya(g) {
      const yer = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), K.cevre.yuzey("cim", 600, 600, 0xb2be9b));
      yer.rotation.x = -PI / 2; yer.receiveShadow = true; g.add(yer);
      const o = [];
      for (let i = 0; i < 36; i++) { const a = i / 36 * 6.28, r = SINIR + 4 + (i % 3) * 3; agacL(o, Math.cos(a) * r, Math.sin(a) * r, 1.2 + (i % 4) * 0.2); if (i % 4 === 0) caliL(o, Math.cos(a + 0.08) * (SINIR + 2.5), Math.sin(a + 0.08) * (SINIR + 2.5), 1.1); }
      for (let i = 0; i < 52; i++) { const a = i / 52 * 6.28; kutu(o, 0x70675a, Math.cos(a) * (SINIR + 1), 0.47, Math.sin(a) * (SINIR + 1), 0.20, 0.94, 0.21); }
      // Hem yaklaşma yönünden hem üstten okunabilen istasyon ve eski servis hattı.
      K.cevre.evL(o, 0, -34, 9, 3.2, 4, 0xa4917e, 0x504f4a);
      kutu(o, 0x948a78, 0, 0.08, -29.8, 13.2, 0.16, 3.7);
      kutu(o, 0xe0c38a, 0, 0.17, -28.08, 13.2, 0.019, 0.16);
      kutu(o, 0x48544f, 0, 3.08, -30.7, 10.4, 0.16, 2.3);
      for (const x of [-4.6, -2.6, 2.6, 4.6]) kutu(o, 0x657065, x, 1.6, -29.64, 0.14, 3, 0.14);
      // İstasyon saati ve peron tentesi.
      for (let j=-12;j<=12;j++) kutu(o,j % 2 ? 0x777161 : 0x8a8574,j*0.412,2.973,-29.52,0.408,0.24,0.12);
      silL(o,0x38413f,0,3.91,-31.64,0.78,0.28,PI/2,0,32);
      silL(o,0xd6c7a5,0,3.91,-31.48,0.67,0.066,PI/2,0,32);
      for (let j=0;j<12;j++) {
        const a=j*PI/6;
        kutu(o,0x33332d,Math.sin(a)*0.551,3.91+Math.cos(a)*0.551,-31.433,0.048,0.123,0.04,0,0,-a);
      }
      K.cevre.boruL(o,0x33332d,0,3.91,-31.4,0.38,4.15,-31.4,0.047);
      K.cevre.boruL(o,0x33332d,0,3.91,-31.4,-0.225,4.067,-31.4,0.056);
      K.cevre.bankL(o, -3.1, -31, 0); K.cevre.bankL(o, 3.1, -31, 0);
      lambaL(o, -6.3, -29.6, 4.2); lambaL(o, 6.3, -29.6, 4.2);
      kutu(o, 0x736e65, 0, 0.018, -25.2, 62, 0.035, 3);
      for (const dz of [-0.66, 0.66]) kutu(o, 0x5b5c5a, 0, 0.095, -25.2 + dz, 62, 0.1, 0.08);
      for (let x = -30; x <= 30; x += 0.74) {
        kutu(o, 0x665547, x, 0.048, -25.2, 0.25, 0.07, 2.25);
        for (const yan of [-1, 1]) kutu(o, 0x4e4b43, x, 0.086, -25.2 + yan * 0.61, 0.15, 0.034, 0.17);
      }
      // Bakım peronunun ray sonları ve yığılmış traversleri, oyun alanının dış kenarında.
      for (const x of [-26, 26]) {
        for (const z of [-25.86, -24.54]) kutu(o, 0x624f3f, x, 0.34, z, 0.31, 0.68, 0.22);
        kutu(o, 0x403c35, x, 0.54, -25.2, 0.32, 0.24, 1.8);
        for (let i = 0; i < 4; i++) kutu(o, i % 2 ? 0x6b5b4e : 0x77685a, x + i * 0.29, 0.125, -28.1, 0.24, 0.25, 2.1);
      }
      for (let i = 0; i < 26; i++) {
        const x = (i % 2 ? -1 : 1) * (9 + (i % 12) * 1.91), z = -33 - (i % 3) * 1.15;
        K.cevre.cayirL(o, x, z, 0.85);
      }
      const aplik=[];
      for(const x of [-22,-16,-10,-4,4,10,16,22]){
        kutu(o,0x5d5e56,x,.076,-22.2,5.65,.14,2.3);
        kutu(o,0x5a5a51,x,3.25,-22.7,5.66,.13,3.24);
        kutu(o,0x434942,x,1.57,-23.91,.14,2.99,.15);
        K.cevre.boruL(o,0x49463c,x,2.35,-23.91,x,3.15,-22.68,.043);
        kutu(aplik,0xffc27f,x,3.158,-23.03,.33,.042,.24);
        K.cevre.bankL(o,x+.51,-22.12,0,.74);
      }
      g.add(ag(o),ag(aplik,false,O.mParlak)); ufukDekor(g, SINIR + 10, "park");
    }
    function trenKur(i) {
      const t = oyuncuYeni(i); t.g = lokoYap(iki ? O.boya(i) : 0x354a42); grup.add(t.g); t.vag = []; for (let k = 0; k < MAXV; k++) { const m = vagonYap(iki ? O.boya(i) : 0x354a42); m.visible = false; grup.add(m); t.vag.push(m); }
      return t;
    }
    function trenSifirla(t, i) {
      Object.assign(t, { x: iki ? (i ? 10 : -10) : 0, z: 12, a: PI, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, sersem: 0, nv: 0, duduk: 0, dudukSoguk: 0, en: { onc: null, e: 0 } });
      izBaslat(t);
      t.vag.forEach(m => { m.visible = false; m.userData.yerlesmis = false; });
    }
    function yolcuKoy(y, x, z) { const r = x === undefined ? rastgele() : [x, z]; y.x = r[0]; y.z = r[1]; y.canli = true; y.m.visible = true; y.m.position.set(y.x, 0, y.z); y.m.rotation.y = Math.atan2(-y.x,-y.z); y.hz = 0; }
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure));
      if (iki) { O.solYaz(AD[0] + " 🚃 " + trenler[0].nv); O.sagYaz(AD[1] + " 🚃 " + trenler[1].nv); hud(""); } else hud("⏱ " + sn + "   🚃 " + trenler[0].nv + (trenler[0].duduk > 0 ? "   📯" : ""));
    }
    function sahne_(dt) {
      const zm = O.zaman();
      trenler.forEach((t, i) => {
        t.g.position.set(t.x, Math.abs(t.v) > 0.5 ? Math.sin(zm * 30 + i) * 0.015 : 0, t.z); t.g.rotation.y = t.a;
        C.tekerDondur(t.g, t.v * dt);
        vagonlariDiz(t);
      });
      yolcular.forEach((y, i) => { if (y.canli) y.m.position.y = Math.abs(Math.sin(zm * 3 + i)) * 0.25; });
      const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((q, i) => surucuDurus(q, trenler[i], i ? trenler[i].D : O.D, trenler[i].duduk > 0 ? 1 : 0));
      if (!iki) { kamAyarla(kamB[0], trenler[0], 9, 7.5, 6, 0.6); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { trenler.forEach((t, i) => kamAyarla(kamB[i], t, 9, 7.8, 5, 0.6)); O.hPoz.set(0, 46, 38); O.hBak.set(0, 0, 0); O.ikiTakip({ x: trenler[0].x, z: trenler[0].z }, { x: trenler[1].x, z: trenler[1].z }, { y: 9, geri: 9, ileri: 5, hep: true, bol: true, kameralar: kamB }); }
    }
    return {
      id: iki ? "tren2" : "tren", esi: iki ? "tren" : undefined, ad: iki ? "Tren Düellosu" : "Yolcu Treni", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Ayağınızı açarak gidin, yumruklarla dönün. Yolcu toplayıp vagonlarınızı uzatın. Lokomotifiyle rakibin vagonuna çarpan kaybeder" : "Dik dur: tren gider, yumruklarınla dön. Ellerini kaldır: düdük, yolcular sana koşar. Yolcu topla, vagonların uzasın; kendi vagonuna çarpma",
      ogretici: [
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🚂💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Sol ayağını sola aç: araç geri gider", a: PZ.bacKapa, b: PZ.bacSol, efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Tren sağa sola döner" },
        { tr: "Ellerini kaldır: düdük çal", a: PZ.yukari, b: PZ.duz, efekt: "📯🧍", sonuc: "Yakındaki yolcular sana koşar" },
        { tr: "Yolcu topla, vagonların uzasın", a: PZ.onde, b: PZ.onde, efekt: "🧍➡️🚃", sonuc: iki ? "Rakibin vagonuna çarpan kaybeder" : "Kendi vagonuna çarpma" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); trenler = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) trenler.push(trenKur(i));
        yolcular = []; for (let i = 0; i < 40; i++) { const m = K.cevre.yolcuYap(VR[i % VR.length]); m.visible = false; grup.add(m); yolcular.push({ m, x: 0, z: 0, canli: false, hz: 0 }); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla(); trenler.forEach((t, i) => trenSifirla(t, i));
        const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((q, i) => O.karakterTak(q, trenler[i].g, 0, 1.75, -0.85, 0.36, PI)); ks.forEach(q => { q.kok.visible = false; });      // v5.154: çocuk görünmez, yalnız tren
        yolcular.forEach((y, i) => { y.canli = false; y.m.visible = false; if (i < (iki ? 16 : 12)) yolcuKoy(y); });
        kaybeden = -1; const z = O.Z(); sure = iki ? 0 : (z.kolay ? 80 : z.zor ? 58 : 70); bitti = false; bitirildi = false; bitisT = 0; O.fov(66); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("trenCuf", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("trenCuf", 0); const n = trenler.map(t => t.nv); if (iki) { const k = kaybeden >= 0 ? 1 - kaybeden : n[0] === n[1] ? -1 : n[0] > n[1] ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: (kaybeden >= 0 ? "💥 " + AD[kaybeden] + " " + T("çarptı!") + "   " : "") + "🚃 " + n[0] + "  •  🚃 " + n[1] }); } else O.bitir(n[0] * 10, { baslik: T("Süre doldu!"), satir: "🚃 " + n[0] }); }
          return 0;
        }
        if (!iki) sure -= dt;
        trenler.forEach((t, i) => {
          t.sersem = Math.max(0, t.sersem - dt); t.duduk = Math.max(0, t.duduk - dt); t.dudukSoguk -= dt;
          surus(t, dt, { vmax: (iki ? 7.6 : 8.2) * (t.sersem > 0 ? 0.4 : 1), don: 1.9 }, iki);
          K.sinirKay(t, SINIR, dt);      // kenarda takılmaz: burnu içeri bükülür, akıp gider
          izKaydet(t);
          if (t.elH > 0.78 && t.el > 0.55 && t.dudukSoguk <= 0) { t.duduk = 1.0; t.dudukSoguk = 2.2; O.cal("trenDuduk", 0.75); }
        });
        trenler.forEach((t, i) => {
          // yolcu
          yolcular.forEach(y => {
            if (!y.canli) return; const dx = t.x - y.x, dz = t.z - y.z, d = Math.hypot(dx, dz);
            if (t.duduk > 0 && d > 0.001 && d < 9) { y.x += dx / d * 6 * dt; y.z += dz / d * 6 * dt; y.m.rotation.y = Math.atan2(dx,dz); y.m.position.x = y.x; y.m.position.z = y.z; }
            if (d < (O.Z().kolay?2.8:O.Z().zor?1.55:2.0) && t.nv < MAXV) { y.canli = false; y.m.visible = false; t.nv++; O.cal("vagonEkle", 0.65, 0.92 + Math.min(t.nv, 14) * 0.025); O.parAt(y.x, 0.8, y.z, 6, 0xffd23f, 3, 0.1); }
          });
          // vagon çarpışmaları
          const kes = (hedef, bas) => { const dusen = hedef.nv - bas; if (dusen <= 0) return; for (let k = bas; k < hedef.nv; k++) { const q = hedef.vag[k].position, y = yolcular.find(z => !z.canli); if (y && k % 2 === 0) yolcuKoy(y, q.x + (Math.random() - 0.5) * 3, q.z + (Math.random() - 0.5) * 3); O.parAt(q.x, 0.8, q.z, 3, 0xffffff, 3, 0.1); } hedef.nv = bas; O.cal("vagonKop", 0.7); };
          if (t.sersem <= 0) {
            for (let k = 3; k < t.nv && t.vag[k].visible; k++) { const q = t.vag[k].position; if ((t.x - q.x) ** 2 + (t.z - q.z) ** 2 < 1.05 * 1.05) { kes(t, Math.floor(k / 2)); t.sersem = 1.2; break; } }
            if (iki && !bitti) { const o = trenler[1 - i]; for (let k = 0; k < o.nv && o.vag[k].visible; k++) { const q = o.vag[k].position; if ((t.x - q.x) ** 2 + (t.z - q.z) ** 2 < 1.2 * 1.2) { kaybeden = i; bitti = true; bitisT = 0; t.v = 0; O.cal("vagonKop", 0.8); O.cal("kaybet", 0.7); O.parAt(t.x, 1, t.z, 18, 0xff5a3d, 5, 0.14); hud("💥 " + AD[i] + " " + T("çarptı!")); break; } } }      // kafası rakibin vagonuna çarpan kaybeder
          }
        });
        if (iki) { const a = trenler[0], b = trenler[1], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1; if (d < 2.4) { const it = (2.4 - d) / 2; a.x -= dx / d * it; a.z -= dz / d * it; b.x += dx / d * it; b.z += dz / d * it; } }
        const say = yolcular.filter(y => y.canli).length; if (say < (iki ? 16 : 12)) { const y = yolcular.find(q => !q.canli); if (y && Math.random() < dt * 1.5) yolcuKoy(y); }
        O.sesDongu("trenCuf", Math.abs(trenler[0].v) > 0.35 ? 0.22 : 0.06, 0.75 + Math.abs(trenler[0].v) * 0.06);
        if (!iki && sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); hud("⏰ " + T("Süre doldu!")); }
        sahne_(dt); if (!bitti) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(trenler[i], H, dt || 0.033); }); }
        else girdiOku(trenler[0], P, dt || 0.033);
      },
      onizle() {
        this.ac(); const t = trenler[0]; t.nv = 6; t.a = PI - 0.5; t.x = 6; t.z = 4;
        izBaslat(t);
        yolcular.slice(0, 8).forEach((y, i) => yolcuKoy(y, t.x - 8 + (i % 4) * 3.5, t.z - 9 + Math.floor(i / 4) * 5));
        if (iki) { const b = trenler[1]; b.nv = 4; b.x = -6; b.z = -4; b.a = 0; izBaslat(b); }
        sahne_(0.05); yaz();
        if (iki) { O.hPoz.set(10, 18, 22); O.hBak.set(0, 0.2, 2); }
        else { O.hPoz.set(13,6.5,-5); O.hBak.set(4,0.62,4.3); }
      }
    };
  }
  return [oyun(false), oyun(true)];
}
