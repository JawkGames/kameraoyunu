// Interactive Game — MAYMUN HAFIZASI (1 kişi) ve HAFIZA DÜELLOSU (2 kişi)   (v5.153)
// Ortada bir maymun hareket yapar: sol kol kaldır, sağ kol kaldır… Her harekette "bılınk" sesi gelir ve o yanda yumuşak bir ışık yanıp söner
// (maymunun kendisi parlamaz, yanındaki ışık işarettir). Sonra oyuncu aynı sırayla yapar. Her turda dizi bir uzar.
// Önce yalnız kollar; ilerledikçe ayaklar da girer (sol ayağı sola aç, sağ ayağı sağa aç): sonunda iki kol + iki ayak.
// Süre yok: yalnız yanlış yapınca biter. 2 kişi: aynı dizi, aynı anda; yanlış yapan elenir, daha çok tur geçen kazanır.
// Yön ayna gibidir: "sol" ekranın solundaki kol / ayak (maymunun da ekranda soldaki kolu).
import ortakKur from "./yeniOrtak.js";
export default function hafizaKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, kure, koni, sinirla } = O;
  const { us, kutu, silL, kureL, ag, grupYap, oyuncuYeni, girdiOku, kamYeni, hud, hudSifirla, PZ } = K;
  const T = s => O.t(s);
  const AD = O.oyuncuAdlari, MAXTUR = 30, AYAK_TUR = 4;      // AYAK_TUR: bu turdan sonra ayak hareketleri de girer
  // hareketler: 0 sol kol, 1 sağ kol, 2 sol ayak, 3 sağ ayak (ekrana göre)
  const ISIK = ["90,170,255", "255,210,60", "90,230,130", "255,110,190"], ISIK_HEX = [0x5aaaff, 0xffd23c, 0x5ae682, 0xff6ebe];
  const NOTA = [["hafizaNota1", 1], ["hafizaNota2", 1], ["hafizaNota3", 1], ["hafizaNota1", 1.5]];
  const tohum = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const tuvalDoku = (w, h, ciz) => { const c = document.createElement("canvas"); c.width = w; c.height = h; ciz(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const parilti = renk => tuvalDoku(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.2, `rgba(${renk},.8)`); g.addColorStop(0.55, `rgba(${renk},.25)`); g.addColorStop(1, `rgba(${renk},0)`); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const isikMat = map => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 });

  // ---------- maymun ----------
  function maymunYap() {
    const g = new THREE.Group(), KAH = 0x92401e, ACIK = 0xffbd69, l = [];
    kureL(l, KAH, 0, 1.55, 0, 0.62, 0.72, 0.52, 14); kureL(l, ACIK, 0, 1.5, 0.3, 0.42, 0.5, 0.3, 12);      // gövde, karın
    const kafa = new THREE.Group(), f = [];
    kafa.position.y = 2.58; g.add(kafa);
    kureL(f,KAH,0,0,0,0.694,0.635,0.581,26);
    for (const yan of [-1,1]) {
      kureL(f,KAH,yan*0.667,0.022,0,0.265,0.29,0.159,20);
      kureL(f,0xff8864,yan*0.689,0.025,0.081,0.182,0.191,0.122,18);
      kureL(f,ACIK,yan*0.201,0.069,0.426,0.305,0.354,0.18,20);
      kureL(f,0xfffcf1,yan*0.207,0.062,0.566,0.142,0.17,0.09,20);
      kureL(f,0x36182a,yan*0.195,0.046,0.628,0.105,0.131,0.062,18);
      kureL(f,0xffffff,yan*0.195-0.032,0.087,0.685,0.036,0.036,0.016);
      f.push(p(kure(14),0x4c211d,yan*0.224,0.278,0.56,0,0,-yan*0.23,0.106,0.028,0.031));
      kureL(f,0xff8064,yan*0.378,-0.113,0.547,0.098,0.054,0.037);
      kureL(l,0x008798,yan*0.154,2.015,0.494,0.178,0.119,0.078);
    }
    kureL(f,0xffce88,0,-0.187,0.46,0.402,0.235,0.217,24);
    kureL(f,0x472331,0,-0.103,0.677,0.092,0.054,0.046,16);
    f.push(p(O.simit(0.15,0.018,PI,20),0x651e21,0,-0.193,0.674,0.37,0,PI,1,0.68,1));
    for (let j=-1;j<2;j++) f.push(p(kure(16),0x733218,j*0.13,0.59-Math.abs(j)*0.043,0.138,0.18,0,-0.39,0.105,0.18,0.1));
    kureL(l,0xfcc319,0,2.02,0.553,0.09,0.09,0.082);
    g.add(ag(l,false,O.mKumas)); kafa.add(ag(f,true,O.mKumas));
    const uzuv = (x, y, uzun, kalin, el) => {      // omuzdan / kalçadan dönen kol / bacak
      const piv = new THREE.Group(); piv.position.set(x, y, 0); g.add(piv);
      const q = []; kureL(q, KAH, 0, -uzun / 2, 0, kalin, uzun / 2, kalin, 8); kureL(q, el, 0, -uzun, 0.03, kalin * 1.25, kalin * 1.1, kalin * 1.25, 8);
      silL(q,0x078a9c,0,-uzun*0.81,0,kalin*1.02,0.098);
      silL(q,0xffb812,0,-uzun*0.84,0,kalin*1.03,0.032);
      for (let j=-1;j<=1;j++) kureL(q,el,j*0.081,-uzun-0.035,0.164,0.054,0.071,0.081);
      piv.add(ag(q)); return piv;
    };
    const kolS = uzuv(-0.62, 1.95, 1.05, 0.14, ACIK), kolD = uzuv(0.62, 1.95, 1.05, 0.14, ACIK);      // S: ekranda sol, D: ekranda sağ
    const bacS = uzuv(-0.3, 1.0, 0.9, 0.16, ACIK), bacD = uzuv(0.3, 1.0, 0.9, 0.16, ACIK);
    const yol = new THREE.CatmullRomCurve3([[0,1.27,-0.36],[0.75,0.64,-0.46],[1.23,0.89,-0.53],
      [1.46,1.7,-0.52],[1.23,1.87,-0.49],[1.09,1.63,-0.5]].map(a=>new THREE.Vector3(...a)));
    const kuyruk = ag([p(new THREE.TubeGeometry(yol,36,0.083,10),KAH)],true,O.mKumas);
    g.add(kuyruk);
    g.userData = { kafa, kuyruk, kol: [kolS, kolD], bac: [bacS, bacD], aci: [0, 0, 0, 0] };
    return g;
  }
  // maymunun duruşu: hareket k (0…3) 0…1 oranında yapılır; kolu yana-yukarı kaldırır, bacağı yana açar
  function maymunDurus(m, hedef, dt, zm) {
    const u = m.userData, k = us(dt, 10);
    for (let j = 0; j < 4; j++) u.aci[j] += ((hedef[j] || 0) - u.aci[j]) * k;
    u.kafa.rotation.z = 0.063*Math.sin(zm*2.2) + (u.aci[0]-u.aci[1])*0.12;
    u.kuyruk.rotation.y = 0.18*Math.sin(zm*3);
    u.kol[0].rotation.z = -0.25 - u.aci[0] * 2.55; u.kol[1].rotation.z = 0.25 + u.aci[1] * 2.55;
    u.bac[0].rotation.z = -u.aci[2] * 0.75; u.bac[1].rotation.z = u.aci[3] * 0.75;
    m.position.y = Math.abs(Math.sin(zm * 2.2)) * 0.06 + (u.aci[2] + u.aci[3]) * 0.12; m.rotation.z = (u.aci[3] - u.aci[2]) * 0.06;
  }

  function oyun(iki) {
    let grup, ks = [], kamB = [kamYeni(), kamYeni()], maymun, isiklar = [], yerIsik = [], dizi, faz, fazT, gi, tur, bitti, bitisT, bitirildi, mesaj, mesajT, rng, gosterilen = -1;
    function dunya(g) {
      const zem = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), K.cevre.yuzey("salon", 200, 200, 0x354477)); zem.rotation.x = -PI / 2; g.add(zem);
      const o = [], par = [];
      for (let i = 0; i < 20; i++) kureL(par, [0xff6fa5, 0x57b7ff, 0xffd23f][i % 3], -30 + i * 3.2, 7 + (i * 13 % 9), -10, 0.38, 0.38, 0.38, 8);
      for (let i = -3; i <= 3; i++) { kutu(o, 0x322659, i * 6.5, 5.5, -12, 0.7, 11, 0.7); kutu(par, i % 2 ? 0x57b7ff : 0xff6fa5, i * 6.5, 5.5, -11.6, 0.16, 10.2, 0.08); }
      // sahne: yuvarlak podyum, arkada perde
      silL(o, 0x5b2a86, 0, 0.18, 0, 2.6, 0.36, 0, 0, 32); silL(par, 0xffd23f, 0, 0.37, 0, 2.62, 0.04, 0, 0, 32);
      // Kıvrımlı kadife perde, altın kordonlu kulisler ve sahne kemeri.
      const perde = new THREE.PlaneGeometry(20,10,180,12);
      const pos = perde.attributes.position;
      for (let j=0;j<pos.count;j++) {
        const x=pos.getX(j), y=pos.getY(j);
        pos.setZ(j,0.17*Math.cos(6*x+0.13*y)+0.075*Math.sin(12*x));
      }
      perde.computeVertexNormals();
      const fon = new THREE.Mesh(perde,new THREE.MeshStandardMaterial({color:0x551968,roughness:0.9}));
      fon.position.set(0,4.9,-4.8); g.add(fon);
      for (const yan of [-1,1]) {
        for (let j=0;j<6;j++) {
          const x = yan*(5.15+j*0.41);
          kureL(o,j%2 ? 0xb51546 : 0xdb1253,x,4.6,-3.74,0.42,6.48,0.42,18);
        }
        for (let j=0;j<3;j++) kutu(o,0xffae1b,yan*6.19,3.26+j*0.096,-3.24,2.83,0.073,0.15);
        for (let j=0;j<7;j++) K.cevre.yildizL(o,0xefad42,yan*(2.4+j%3),0.76+j*0.76,-4.32,0.12+j%3*0.051,j);
      }
      for (let j=-2;j<=2;j++) {
        for (let k=0;k<4;k++) {
          const yay = O.simit(1.84, k ? 0.155 : 0.056, PI, 30);
          o.push(p(yay,k ? 0xb21042 : 0xf9a52a,j*3.6,7.31+k*0.203,-3.16-k*0.05,0,0,PI,1,0.64,1));
        }
        K.cevre.yildizL(par,0xffda41,j*3.6,6.68,-2.95,0.246);
      }
      silL(o,0x16708c,0,0.392,0,2.46,0.04,0,0,64);
      for (let j=0;j<36;j++) {
        const a = j*PI/18;
        kureL(par,0xffea97,2.593*Math.sin(a),0.193,2.593*Math.cos(a),0.065,0.065,0.065,8);
      }
      for (const yan of [-1, 1]) for (let i = 0; i < 7; i++) {
        const x = yan * (10.2 + i * 2.1);
        kutu(o, [0x273f8f, 0x6634a7, 0x1f6592][i % 3], x, 1.1, -9.7, 1.86, 2.2, 0.83);
        kutu(par, [0xffb915, 0x10bed9, 0xf656a0][i % 3], x - 0.55, 1.37, -9.18, 0.1, 0.19, 0.04);
      }
      for (const yan of [-1,1]) {
        const x=yan*5.88;
        for (const y of [0.74,1.98]) {
          o.push(p(O.yKutu(1.44,1.42,0.87,0.11),0x251a47,x,y,-1.38));
          for (const [r,ton,z] of [[0.55,0x8e5798,-0.91],[0.47,0x10152f,-0.87],[0.19,0x522569,-0.83]]) {
            silL(o,ton,x,y,z,r,0.079,PI/2,0,24);
          }
          par.push(p(O.simit(0.509,0.022,PI*2,26),0xffb23f,x,y,-0.854));
        }
      }
      g.add(ag(o, true, O.mBoya)); g.add(ag(par, false, O.mParlak));
      maymun = maymunYap(); maymun.position.set(0, 0.36, 0); const mk = new THREE.Group(); mk.position.y = 0.36; mk.add(maymun); maymun.position.y = 0; g.add(mk);
      // işaret ışıkları: kolun / ayağın yanında yumuşak parıltı + yerde ışık halkası (maymun parlamaz)
      const yer = [[-1.75, 3.35], [1.75, 3.35], [-1.25, 0.75], [1.25, 0.75]];
      for (let k = 0; k < 4; k++) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), isikMat(parilti(ISIK[k]))); m.position.set(yer[k][0], yer[k][1], 0.7); g.add(m); isiklar.push(m);
        const y = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), isikMat(parilti(ISIK[k]))); y.rotation.x = -PI / 2; y.position.set(yer[k][0] * 0.8, 0.425, 0.4); g.add(y); yerIsik.push(y);
      }
    }
    function oyuncuKur(i) {
      const s = oyuncuYeni(i); s.cx = iki ? (i ? 4.6 : -4.6) : 3.6;
      s.g = new THREE.Group(); s.g.position.set(s.cx, 0, 1.6); grup.add(s.g);
      s.isik = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), isikMat(parilti("120,255,150"))); s.isik.rotation.x = -PI / 2; s.isik.position.set(s.cx, 0.05, 1.6); grup.add(s.isik);
      return s;
    }
    function isikYak(k, sn) { gosterilen = k; isiklar.forEach((m, j) => { m.userData.t = j === k ? sn : 0; }); }
    // oyuncunun o anki hareketi (-1: yok). Kol: el omzun üstünde. Ayak: ayak bileği (yoksa diz) dik duruşa göre yana açık.
    function hareket(s) {
      if (!O.kameraKontrol() || !(s.kamT > 0)) return -1;
      const L = s.elL ?? -1, Rr = s.elR ?? -1, lu = L > 0.72, ru = Rr > 0.72, al = s.acS > 0.42, ar = s.acD > 0.42;
      const n = lu + ru + al + ar; if (n !== 1) return n === 0 ? -1 : -3;      // aynı anda iki hareket sayılmaz
      return lu ? 0 : ru ? 1 : al ? 2 : 3;
    }
    function ayakOku(s, H) {      // yana açılma: ayağın kalça ortasından uzaklığı (omuz genişliğine göre), dik duruştan fazlası
      const w = Math.max(H.tgen || 0.2, 0.03), mx = H.kalcaG > 0.4 ? H.kalcaX : H.ox;
      const ol = (a, d, yon) => { const h = a.g > 0.4 ? a : d.g > 0.4 ? d : null; return h ? yon * (h.x - mx) / w * (h === a ? 1 : 1.6) : null; };
      const sl = ol(H.ayakSol, H.dizSol, -1), sr = ol(H.ayakSag, H.dizSag, 1);
      const tab = s.ayTab || (s.ayTab = [null, null]);
      [sl, sr].forEach((v, j) => { if (v === null) return; if (tab[j] === null || v < tab[j]) tab[j] = v; else tab[j] += (v - tab[j]) * 0.004; });
      s.acS = sl === null ? 0 : sl - tab[0]; s.acD = sr === null ? 0 : sr - tab[1];
    }
    function yaz() {
      const f = faz === "goster" ? "👀 " + T("İzle") : faz === "gir" ? "✋ " + T("Sıra sende") : "";
      if (iki) { O.solYaz(AD[0] + " 🧠 " + ks[0].puan + (ks[0].oldu ? " ✖" : "")); O.sagYaz(AD[1] + " 🧠 " + ks[1].puan + (ks[1].oldu ? " ✖" : "")); hud(T("Tur") + " " + tur + "   " + f + (mesajT > 0 ? "   " + mesaj : "")); }
      else hud(T("Tur") + " " + tur + "   " + f + "   🧠 " + ks[0].puan + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function oyuncuDurus(q, s, D) {      // oyuncunun karakteri oyuncuyu ayna gibi yapar (kameraya dönük)
      O.durusSifir(D);
      const L = sinirla(((s.elL ?? 0) + 0.2) / 1.2, 0, 1), Rr = sinirla(((s.elR ?? 0) + 0.2) / 1.2, 0, 1);
      D.rKolZ = 0.15 + L * 2.6; D.lKolZ = -(0.15 + Rr * 2.6);      // kameraya dönük: ekranda sol = karakterin sağı
      O.durusUygula(q, D);
      const as = sinirla(s.acS / 0.8, 0, 1), ad = sinirla(s.acD / 0.8, 0, 1);
      if (q.sagKalca) q.sagKalca.rotation.z = as * 0.6; if (q.solKalca) q.solKalca.rotation.z = -ad * 0.6;
    }
    function sahne_(dt) {
      const zm = O.zaman();
      const hedef = [0, 0, 0, 0];
      isiklar.forEach((m, j) => { const t = m.userData.t || 0; m.userData.t = Math.max(0, t - dt); const a = t > 0 ? Math.min(1, t * 6) : 0; m.material.opacity += (a - m.material.opacity) * us(dt, 16); yerIsik[j].material.opacity = m.material.opacity * 0.8; m.scale.setScalar(0.85 + 0.25 * m.material.opacity); if (t > 0) hedef[j] = 1; });
      maymunDurus(maymun, hedef, dt, zm);
      const ch = iki ? O.oyuncular() : [O.karakter()];
      ks.forEach((s, i) => {
        s.isikT = Math.max(0, (s.isikT || 0) - dt); s.isik.material.opacity += ((s.isikT > 0 ? 0.9 : 0) - s.isik.material.opacity) * us(dt, 12);
        s.isik.material.color.setHex(s.isikK === "kirmizi" ? 0xff5050 : 0xffffff);
        oyuncuDurus(ch[i], s, i ? s.D : O.D);
      });
      if (!iki) { kamB[0].poz.set(1.4, 3.3, 9.15); kamB[0].bak.set(1.2, 2.2, 0); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { kamB[0].poz.set(-2.2, 3.4, 11.5); kamB[0].bak.set(-1.6, 2.2, 0); kamB[1].poz.set(2.2, 3.4, 11.5); kamB[1].bak.set(1.6, 2.2, 0); O.hPoz.set(0, 3.6, 12.2); O.hBak.set(0, 2.2, 0); O.ikiTakip({ x: -2, z: 0 }, { x: 2, z: 0 }, { y: 3.4, geri: 11, ileri: 0, hep: true, kameralar: kamB }); }
    }
    function havuz() { return tur >= AYAK_TUR ? 4 : 2; }      // ilk turlarda yalnız kollar
    function turBasla() {
      tur++; const n = havuz(); let k;
      if (!dizi.length) { dizi.push(Math.floor(rng() * 2)); }
      if (tur === AYAK_TUR) { dizi.push(2 + Math.floor(rng() * 2)); }      // ayaklar ilk kez: yeni hareket mutlaka ayak
      else { do { k = Math.floor(rng() * n); } while (dizi.length > 1 && k === dizi[dizi.length - 1] && k === dizi[dizi.length - 2]); dizi.push(k); }
      faz = "goster"; fazT = 0.9; gi = 0; ks.forEach(s => { s.i = 0; s.tamam = false; s.stab = 0; s.hazir = false; });
      if (tur === AYAK_TUR) { mesaj = "🦵 " + T("Şimdi ayaklar da var!"); mesajT = 2.4; O.cal("maymunSes", 0.65, 1.08); }
      else if (tur === 1) O.cal("maymunSes", 0.55);
    }
    function giris(s, i, lv) {
      if (faz !== "gir" || s.oldu || s.tamam) return;
      const [ad, pr] = NOTA[lv] || NOTA[0]; O.cal("maymunHareket", 0.55, 0.95 + lv * 0.06); O.cal(ad, 0.55, pr);
      if (lv === dizi[s.i]) { s.i++; s.isikT = 0.35; s.isikK = "yesil"; if (s.i >= dizi.length) { s.tamam = true; mesaj = (iki ? AD[i] + ": " : "") + "✔"; mesajT = 0.8; } }
      else { s.oldu = true; s.isikT = 1.2; s.isikK = "kirmizi"; O.cal("hafizaHata", 0.7); mesaj = (iki ? AD[i] + ": " : "") + T("Yanlış!"); mesajT = 1.6; }
    }
    return {
      id: iki ? "hafiza2" : "hafiza", esi: iki ? "hafiza" : undefined, ad: iki ? "Hafıza Düellosu" : "Maymun Hafızası", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Maymunun yaptığı hareketleri sırayla aklınızda tutun, sonra aynı sırayla yapın: sol kol, sağ kol, sonra ayaklar da. Yanlış yapan elenir; daha çok tur geçen kazanır" : "Maymunun yaptığı hareketleri sırayla aklında tut, sonra aynı sırayla yap. Önce kollar, sonra ayaklar da gelir. Süre yok: yanlış yaparsan biter",
      ogretici: [
        { tr: "Maymunu izle: hangi kolu kaldırıyor?", a: PZ.duz, b: PZ.duz, efekt: "🐒👀✨", sonuc: "Her harekette o yanda ışık yanar" },
        { tr: "Aynı sırayla sen de yap", a: { lu: -2.6, ll: -2.6, ru: 0.15, rl: 0.1 }, b: { lu: -0.15, ll: -0.1, ru: 2.6, rl: 2.6 }, efekt: "🐒➡️🙋", sonuc: "Kolu kaldır, indir, sonrakine geç" },
        { tr: "Sonra ayaklar da gelir: ayağını yana aç", a: PZ.bacSol, b: PZ.bacSag, efekt: "🦵↔️", sonuc: "" },
        { tr: "Her turda bir hareket eklenir", a: PZ.duz, b: PZ.duz, efekt: "🧠➕", sonuc: iki ? "Yanlış yapan elenir" : "Süre yok: yanlış yaparsan biter" }
      ],
      kur() { grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) ks.push(oyuncuKur(i)); },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla(); rng = tohum(8642 + Math.floor(Math.random() * 1000));
        ks.forEach((s, i) => Object.assign(s, { x: 0, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, puan: 0, i: 0, oldu: false, tamam: false, stab: 0, hazir: true, aday: -1, acS: 0, acD: 0, ayTab: null, isikT: 0, en: { onc: null, e: 0 } }));
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 0, 0, 0.83, PI));
        isiklar.forEach(m => { m.userData.t = 0; m.material.opacity = 0; });
        dizi = []; tur = 0; bitti = false; bitirildi = false; bitisT = 0; mesaj = ""; mesajT = 0; faz = "ara"; fazT = 1.4; O.fov(58); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; if (iki) { const a = ks[0].puan, b = ks[1].puan, k = a === b ? -1 : a > b ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🧠 " + a + "  •  🧠 " + b }); } else O.bitir(ks[0].puan * 10, { baslik: T("Yanlış!"), satir: "🧠 " + ks[0].puan + " " + T("Tur") }); }
          return 0;
        }
        mesajT = Math.max(0, mesajT - dt); fazT -= dt;
        ks.forEach(s => { s.kamT -= dt; });
        if (faz === "ara" && fazT <= 0) turBasla();
        else if (faz === "goster" && fazT <= 0) {
          if (gi < dizi.length) { const k = dizi[gi++], [ad, pr] = NOTA[k]; isikYak(k, 0.6); O.cal("maymunHareket", 0.6, 0.95 + k * 0.06); O.cal(ad, 0.65, pr); if (gi === 1 || gi === dizi.length) O.cal("maymunSes", 0.5, 0.96 + (k % 3) * 0.07); fazT = Math.max(0.65, 1.0 - tur * 0.015) / O.Z().hiz; }      // bılınk: maymun yapar, yanında ışık yanıp söner
          else { faz = "gir"; fazT = 0; ks.forEach(s => { s.stab = 0; s.hazir = false; }); }
        } else if (faz === "gir") {
          ks.forEach((s, i) => {
            if (s.oldu || s.tamam) return; const lv = hareket(s);
            if (lv === -1) { s.bos = (s.bos || 0) + dt; if (s.bos > 0.15) s.hazir = true; } else s.bos = 0;      // her hareketten sonra kollar / ayaklar inmeli
            if (lv >= 0 && lv === s.aday) s.stab += dt; else { s.aday = lv; s.stab = 0; }
            if (lv >= 0 && s.hazir && s.stab > 0.22) { s.hazir = false; giris(s, i, lv); }
          });
          const canli = ks.filter(s => !s.oldu), bekleyen = canli.filter(s => !s.tamam);
          if (canli.length === 0) { bitti = true; bitisT = 0; }
          else if (bekleyen.length === 0) {
            ks.forEach(s => { if (s.tamam) s.puan = tur; }); O.cal("kazan", 0.6); O.cal("maymunSes", 0.6, 1.08);
            if (iki && canli.length === 1 && ks.length === 2) { bitti = true; bitisT = 0; } else if (tur >= MAXTUR) { bitti = true; bitisT = 0; } else { faz = "ara"; fazT = 1.3; }
          }
        }
        sahne_(dt); yaz();
        return 0;
      },
      tus(k) {
        const t = String(k), lv = (a, b, c, d) => (a.includes(t) ? 0 : b.includes(t) ? 1 : c.includes(t) ? 2 : d.includes(t) ? 3 : -1);
        if (iki) { const l0 = lv(["a"], ["d"], ["z"], ["c"]), l1 = lv(["ArrowLeft"], ["ArrowRight"], ["ArrowDown"], ["ArrowUp"]); if (l0 >= 0) giris(ks[0], 0, l0); if (l1 >= 0) giris(ks[1], 1, l1); }
        else { const l = lv(["ArrowLeft", "a"], ["ArrowRight", "d"], ["z", "ArrowDown"], ["c", "ArrowUp"]); if (l >= 0) giris(ks[0], 0, l); }
      },
      dokun(x, y) { if (!iki && ks[0]) giris(ks[0], 0, (y > 0.6 ? 2 : 0) + (x < 0.5 ? 0 : 1)); },
      poz(P, dt) {
        const oku = (s, H) => { girdiOku(s, H, dt || 0.033); s.kamT = 0.6; ayakOku(s, H); };
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) oku(ks[i], H); }); }
        else oku(ks[0], P);
      },
      onizle() { this.ac(); dizi = [0, 1, 2]; tur = 4; faz = "goster"; isikYak(0, 5); for (let i = 0; i < 20; i++) sahne_(0.05); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
