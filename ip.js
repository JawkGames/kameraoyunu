// Interactive Game — İP CAMBAZI (1 kişi) ve İP YARIŞI (2 kişi)
// v5.153: cambaz kendiliğinden orta hızda yürür (yürüme hareketi gerekmez). Ara ara rüzgâr onu yavaşça bir yana yatırır (süzülerek);
// sen gövdeni TERS yana yatırınca cambaz yavaşça ortaya döner — öbür yana geçirmez. Düzeldikten sonra sen de dik durunca bir süre sonra
// yeni rüzgâr gelir; rüzgâr peş peşe aynı yana yatırmaz. Çok yatarsa düşer, son kontrol noktasından devam eder (1 kişide 3 can).
// 1 kişi: bölümler, her bölümde ip daha uzun. 2 kişi: iki ip yan yana, önce ulaşan kazanır.
// Denge sopası tahta görünümlü, uçlarında metal boncuklar.
import ortakKur from "./yeniOrtak.js";
export default function ipKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, bulutL, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const AD = O.oyuncuAdlari, KP = 18, LEN_MAX = 120, LEN2 = 60;

  // denge sopası: tahta (damarlı doku), uçlarda metal boncuk
  const tahta = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 32; const x = c.getContext("2d"); x.fillStyle = "#a8743f"; x.fillRect(0, 0, 256, 32);
    for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(${Math.random() > 0.5 ? "90,52,24" : "196,146,92"},${0.25 + Math.random() * 0.3})`; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); const y = Math.random() * 32; x.moveTo(0, y); for (let k = 0; k <= 8; k++) x.lineTo(k * 32, y + Math.sin(k + i) * 2); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return t; })();
  const tahtaMat = new THREE.MeshStandardMaterial({ map: tahta, roughness: 0.65 }), metalMat = new THREE.MeshStandardMaterial({ color: 0xcfd3da, metalness: 0.9, roughness: 0.22 });
  function direkYap() {
    const g = new THREE.Group(), sopa = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 6.6, 12), tahtaMat); sopa.rotation.z = PI / 2; sopa.castShadow = true; g.add(sopa);
    for (const yan of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), metalMat); b.position.x = yan * 3.42; b.castShadow = true; g.add(b);
      const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), metalMat); b2.position.x = yan * 3.18; g.add(b2);
      const h = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.12, 12), metalMat); h.rotation.z = PI / 2; h.position.x = yan * 3.05; g.add(h);
    }
    return g;
  }
  const sar = a => Math.atan2(Math.sin(a), Math.cos(a));

  function oyun(iki) {
    let grup, ks = [], kuslar = [], kamB = [kamYeni(), kamYeni()], bitti, bitisT, bitirildi, sonuc, mesaj, mesajT, LEN = 40, bolum = 1, can = 3, kule, ipler = [], toplam = 0, araT = 0;
    function dunya(g) {
      const o = [], kayalar = [], dokular = [0x746857, 0x88806f, 0x959184, 0x768164];
      // İki kuleyi ayıran geçidin tabanı ve derinliği görünen kaya sırtları.
      const taban = new THREE.Mesh(new THREE.PlaneGeometry(270, 320), K.cevre.yuzey("tas", 270, 320, 0xa49983));
      taban.rotation.x = -PI / 2; taban.position.set(0, -39, LEN_MAX / 2); g.add(taban);
      for (const yan of [-1, 1]) for (let i = 0; i < 31; i++) {
        const z = -19 + i * 5.0, x = yan * (20 + Math.sin(i * 0.58) * 5 + i % 4);
        const yuk = 20 + 8 * (1 + Math.sin(i * 0.63)) + (i % 3) * 4.7;
        kayalar.push(p(K.cevre.tasGeo, dokular[i % 4], x, -39 + yuk * 0.39, z, i * 0.13, i * 0.29, yan * 0.16, 10 + i % 3 * 2, yuk * 0.73, 7.8 + i % 5));
        if (i % 2 === 0) {
          const kx = x + yan * 6, y = -9 + i % 4 * 2;
          kayalar.push(p(K.cevre.tasGeo, 0x718064, kx, y, z, 0.24, i, 0.12, 7, 7, 8));
          const agaclar = [];
          K.cevre.camAgacParca(agaclar, kx - yan, z + 1.8, 0.92);
          K.cevre.camAgacParca(agaclar, kx + yan * 4.2, z + 0.7, 1.14);
          const yosun = ag(agaclar, false, K.cevre.dogal);
          yosun.position.y = y + 4.15; g.add(yosun);
        }
      }
      for (let i = 0; i < 9; i++) { const y = -10.5 - i * 3.5; kayalar.push(p(K.cevre.tasGeo, dokular[i % 4], 0, y, -4.8, i * 0.13, i * 0.12, 0.08, 9 + i * 0.53, 4.55, 4.5 + i * 0.55)); }
      const kayaMalzeme = K.cevre.dogal.clone();
      // (v5.154) taş dokusu kaldırıldı: uzakta tozlu görünüp titreşiyordu; düz, gölgeli alçak poli kaya
      g.add(ag(kayalar, false, kayaMalzeme));
      const dere = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 260), K.cevre.suMalzeme(K.cevre.suDoku(1, 14)));
      dere.rotation.x = -PI / 2; dere.rotation.z = 0.12; dere.position.set(0, -38.94, 50); g.add(dere);
      for (let i = 0; i < 16; i++) bulutL(o, (i % 2 ? 1 : -1) * (22 + i % 5 * 4.7), -15 - i % 3 * 3, i * 7.7, 1.5);
      const zemin = []; kutu(zemin, 0x88806f, 0, -2.5, -2.5, iki ? 16 : 10, 5, 6); g.add(ag(zemin, false, kayaMalzeme));
      g.add(ag(o));
      // karşı kule: bölüme göre ipin ucuna taşınır
      kule = new THREE.Group(); const kz = [], kk = [];
      kutu(kz, 0x88806f, 0, -2.5, 0, iki ? 16 : 10, 5, 6); for (let i = 0; i < 9; i++) kutu(kz, dokular[i % 4], 0, -6 - i * 3.5, 0.5, 9 + i * 0.5, 3.6, 5 + i * 0.5);
      kutu(kk, 0x4e5257, iki ? -4.5 : -2, 2.2, -1.8, 0.3, 4.4, 0.3); kutu(kk, 0x4e5257, iki ? 4.5 : 2, 2.2, -1.8, 0.3, 4.4, 0.3); kutu(kk, 0x4e5257, 0, 4.3, -1.8, iki ? 9.3 : 4.3, 0.5, 0.3);      // çelik kapı çerçevesi
      kule.add(ag(kz, false, kayaMalzeme)); kule.add(ag(kk)); g.add(kule);
      kuslar = [0, 1, 2].map(i => { const kus = K.cevre.kusYap(0x8b7968, 0xddd1b4); kus.scale.setScalar(0.78 + i * 0.11); g.add(kus); return kus; });
    }
    function ipKur(i) {
      const s = oyuncuYeni(i); s.cx = iki ? (i ? 3.4 : -3.4) : 0;
      const ip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 1), new THREE.MeshStandardMaterial({ color: 0x6b4a2b, roughness: 0.9 })); ip.position.set(s.cx, -0.05, 0); grup.add(ip); s.ip = ip;
      s.direkler = []; for (let k = 0; k * KP <= LEN_MAX; k++) { const l = []; kutu(l, 0x6e737a, 0, -0.9, 0, 0.18, 1.8, 0.18); kutu(l, 0x4e5257, 0, -0.05, 0, 0.5, 0.06, 0.5); const m = ag(l); m.position.set(s.cx, 0, k * KP); grup.add(m); s.direkler.push(m); }
      s.g = new THREE.Group(); s.direk = direkYap(); s.direk.position.set(0, 0.58, 0.14); s.g.add(s.direk); grup.add(s.g); s.dus = null; return s;
    }
    function ipBoy() {      // ip, direkler ve karşı kule şimdiki boya göre
      ks.forEach(s => { s.ip.scale.z = LEN + 6; s.ip.position.z = LEN / 2; s.direkler.forEach((m, k) => { m.visible = k * KP <= LEN; }); });
      kule.position.set(0, 0, LEN + 3);
    }
    const Z = () => O.Z();
    const hiz = () => 2.2 + Math.min(0.8, (bolum - 1) * 0.12);      // kendiliğinden yürüme hızı (orta)
    const araSure = () => { const b = Z().kolay ? 5.3 : Z().zor ? 3.7 : 4.5; return Math.max(1.8, b - (bolum - 1) * 0.45) + Math.random() * 1.7; };      // iki rüzgâr arası (v5.154: %50 daha sık, bölüm geçtikçe daha da sık)
    function yaz() {
      const bar = s => { const k = Math.round((sinirla(s.th, -1, 1) + 1) / 2 * 8); return "◀" + "─".repeat(k) + "●" + "─".repeat(8 - k) + "▶"; };
      if (iki) { O.solYaz(AD[0] + " 🎪 " + Math.round(ks[0].z) + " m"); O.sagYaz(AD[1] + " 🎪 " + Math.round(ks[1].z) + " m"); hud("🎪 " + LEN + " m" + (mesajT > 0 ? "   " + mesaj : "")); }
      else hud(T("Bölüm") + " " + bolum + "   " + "❤".repeat(Math.max(0, can)) + "   🎪 " + Math.round(ks[0].z) + "/" + LEN + " m   " + bar(ks[0]) + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function cambazDurus(q, s, D) {      // sopayı iki eliyle tutar, ipte kendiliğinden yürür
      O.durusSifir(D);
      D.lKolX = D.rKolX = 0.82; D.lDirX = D.rDirX = 0.55; D.lKolZ = -0.48; D.rKolZ = 0.48;
      const f = s.adF || 0, a = s.dus || s.bitirdi ? 0 : 1;
      D.lUst = Math.sin(f) * 0.45 * a; D.rUst = -Math.sin(f) * 0.45 * a; D.lAlt = -Math.max(0, -Math.sin(f)) * 0.7 * a; D.rAlt = -Math.max(0, Math.sin(f)) * 0.7 * a;
      D.govdeY = 0; D.basX = -0.1;
      O.durusUygula(q, D);
      const avuc = eklem => s.g.worldToLocal(eklem.localToWorld(new THREE.Vector3(0,-0.275,0)));
      const a1=avuc(q.solDirsek), a2=avuc(q.sagDirsek);
      s.direk.position.lerpVectors(a1,a2,0.5);
      s.direk.quaternion.setFromUnitVectors(new THREE.Vector3(1,0,0),a1.sub(a2).normalize());
      s.direk.scale.set(0.56,0.72,0.72);
    }
    function sahne_(dt) {
      const zm = O.zaman();
      for (let i = 0; i < kuslar.length; i++) {
        const kus = kuslar[i], a = zm * 0.42 + i * 2.1;
        kus.position.set(Math.cos(a) * 11, -13 - i * 2.3 + Math.sin(a * 1.1) * 3, 34 + Math.sin(a) * 28);
        kus.rotation.y = Math.atan2(-11 * Math.sin(a), 28 * Math.cos(a));
        K.cevre.kusCirp(kus, zm * 7 + i);
      }
      ks.forEach((s, i) => {
        if (s.dus) { s.g.position.set(s.cx + s.dus.vx * s.dus.t, -s.dus.t * s.dus.t * 9, s.z); s.g.rotation.set(0, 0, s.dus.yon * s.dus.t * 3); }
        else { s.g.position.set(s.cx, 0.05, s.z); s.g.rotation.set(0, 0, s.th * 0.6); }

      });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => cambazDurus(q, ks[i], i ? ks[i].D : O.D));
      if (!iki) { kamAyarla(kamB[0], { x: ks[0].cx, z: ks[0].z, a: 0 }, 6.5, 5.8, 6, 0.65); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { ks.forEach((s, i) => kamAyarla(kamB[i], { x: s.cx, z: s.z, a: 0 }, 6.5, 3.4, 9, 1.0)); const zz = Math.min(ks[0].z, ks[1].z); O.hPoz.set(0, 8, zz - 9); O.hBak.set(0, -4.5, zz + 11); O.ikiTakip({ x: ks[0].cx, z: ks[0].z }, { x: ks[1].cx, z: ks[1].z }, { y: 5.8, geri: 6.5, ileri: 6, hep: true, kameralar: kamB }); }
    }
    function cambazSifirla(s, i) { Object.assign(s, { x: s.cx, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, th: 0, dus: null, kp: 0, bitirdi: false, kor: 0, faz: "sakin", fazT: 2.5 + i * 0.7, yon: Math.random() < 0.5 ? -1 : 1, adF: 0, en: { onc: null, e: 0 } }); }
    // denge: "sakin" (rüzgâr yok, dik) → "yat" (rüzgâr yavaşça bir yana yatırır; ters yatış ortaya döndürür) → "bekle" (oyuncu dik durana kadar)
    function denge(s, i, dt) {
      const kamD = O.kameraKontrol() && s.kamT > 0, L = kamD ? s.yatH : s.dir;      // L > 0: oyuncu sağa yatık (ekranda)
      if (s.faz === "sakin") { s.th *= Math.exp(-dt * 2); s.fazT -= dt; if (s.fazT <= 0) { s.faz = "yat"; s.yon = -s.yon; O.cal("ruzgarItme", 0.35); } return; }      // peş peşe aynı yana yatmaz
      if (s.faz === "bekle") { s.th *= Math.exp(-dt * 3); if (Math.abs(L) < 0.18) { s.dikT = (s.dikT || 0) + dt; if (s.dikT > 0.4) { s.faz = "sakin"; s.fazT = araSure(); s.dikT = 0; } } else s.dikT = 0; return; }
      // yat: rüzgâr süzülerek yatırır (önce yavaş, yattıkça biraz hızlanır)
      const ters = L * s.yon < -0.2, ayni = L * s.yon > 0.25;
      if (ters) {      // oyuncu ters yana yattı: cambaz yavaşça ortaya döner, öbür yana geçmez
        const g = (0.55 + 0.9 * Math.min(1, Math.abs(L))) * dt; s.th = s.yon > 0 ? Math.max(0, s.th - g) : Math.min(0, s.th + g);
        if (Math.abs(s.th) < 0.02) { s.th = 0; s.faz = "bekle"; s.dikT = 0; O.cal("tikla", 0.4, 1.2); }
      } else s.th += s.yon * (0.16 + 0.32 * Math.abs(s.th) + (ayni ? 0.25 : 0)) * dt;
    }
    return {
      id: iki ? "ip2" : "ipcambazi", esi: iki ? "ipcambazi" : undefined, ad: iki ? "Cambaz Yarışı" : "İp Cambazı", ikiKisi: iki, elSerbest: true, elGerek: false, ayakGerek: false,
      ipucu: iki ? "Cambazlar kendiliğinden yürür. Rüzgâr cambazı bir yana yatırınca gövdenizi ters yana yatırın: ortaya döner. Düşerseniz son kontrol noktasından devam edersiniz. Karşıya önce ulaşan kazanır" : "Cambaz kendiliğinden yürür. Rüzgâr onu bir yana yatırınca gövdeni ters yana yatır: ortaya döner. Sonra dik dur. Her bölümde ip uzar",
      ogretici: [
        { tr: "Cambaz kendiliğinden yürür", a: PZ.duz, b: PZ.duz, efekt: "🎪🚶", sonuc: "" },
        { tr: "Rüzgâr onu yavaşça bir yana yatırır", a: PZ.duz, b: PZ.duz, efekt: "💨↔️", sonuc: "" },
        { tr: "Gövdeni ters yana yatır: ortaya döner", a: { ...PZ.yana, egim: -0.3 }, b: { ...PZ.yana, egim: 0.3 }, efekt: "🎡⚖️", sonuc: "Sonra dik dur" },
        { tr: "Karşı kuleye ulaş", a: PZ.duz, b: PZ.duz, efekt: "🏁🏆", sonuc: iki ? "Önce ulaşan kazanır" : "Her bölümde ip uzar" }
      ],
      kur() { grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) ks.push(ipKur(i)); },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        bolum = 1; can = 3; toplam = 0; LEN = iki ? LEN2 : 40; ipBoy();
        ks.forEach((s, i) => cambazSifirla(s, i));
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 0.1, 0, 0.4, PI));
        bitti = false; bitirildi = false; bitisT = 0; sonuc = null; araT = 0; mesaj = ""; mesajT = 0; O.fov(iki ? 64 : 42); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; if (iki) { const a = ks[0], b = ks[1], k = sonuc !== null ? sonuc : Math.abs(a.z - b.z) < 0.5 ? -1 : a.z > b.z ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🎪 " + Math.round(a.z) + " m  •  🎪 " + Math.round(b.z) + " m" }); } else { const m = Math.round(toplam + ks[0].z); O.bitir(m, { baslik: T("Düştün!"), satir: T("Bölüm") + " " + bolum + "  •  🎪 " + m + " m" }); } }
          return 0;
        }
        mesajT = Math.max(0, mesajT - dt); const dtc = Math.min(dt, 0.04);
        if (araT > 0) { araT -= dt; O.araSayim(araT - 0.6); if (araT <= 0) O.araSayim(null); ks.forEach(s => { s.th *= Math.exp(-dt * 4); surus(s, dt, { vmax: 0, don: 0 }, iki); }); sahne_(dt); yaz(); return 0; }      // bölüm arası 3-2-1
        ks.forEach((s, i) => {
          surus(s, dt, { vmax: 0, don: 0 }, iki); s.a = 0; s.x = s.cx; s.v = 0;
          if (s.dus) { s.dus.t += dt; if (s.dus.t > 1.3) { s.z = s.kp * KP; s.th = 0; s.dus = null; s.kor = 1.5; s.faz = "sakin"; s.fazT = 2.5; if (!iki && can <= 0) { bitti = true; bitisT = 0; } } return; }
          if (s.bitirdi) return;
          s.kor = Math.max(0, s.kor - dt);
          const v = hiz() * (1 - 0.45 * Math.min(1, Math.abs(s.th))); s.z = Math.min(LEN, s.z + v * dtc); s.adF += v * dtc * 2.6; s.kp = Math.floor(s.z / KP);
          s.adT = (s.adT || 0) - dt; if (s.adT <= 0) { s.adT = 0.42; O.cal("ipAdim", 0.32, 0.95 + Math.random() * 0.15); }
          if (s.kor <= 0) denge(s, i, dtc);
          if (Math.abs(s.th) >= 1.0) {
            s.dus = { t: 0, yon: Math.sign(s.th), vx: Math.sign(s.th) * -1.5 }; O.cal("asagiDus", 0.6); O.parAt(s.cx, 0.2, s.z, 10, 0xffffff, 4, 0.1);
            if (!iki) can--; mesaj = (iki ? AD[i] + ": " : "") + T("Düştün!"); mesajT = 1.4;
          }
          if (s.z >= LEN && !s.bitirdi) {
            O.cal("kazan", 0.8); O.parAt(s.cx, 1.5, LEN, 20, 0xffd23f, 5, 0.15);
            if (iki) { s.bitirdi = true; if (!bitti) { bitti = true; bitisT = 0; sonuc = i; } }
            else { toplam += LEN; bolum++; LEN = Math.min(LEN_MAX, 40 + (bolum - 1) * 15); ipBoy(); cambazSifirla(s, 0); mesaj = "🏆 " + T("Bölüm") + " " + (bolum - 1) + " " + T("tamam!"); mesajT = 2.6; araT = 4.8; }
          }
        });
        sahne_(dt); yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(ks[i], H, dt || 0.033); }); }
        else girdiOku(ks[0], P, dt || 0.033);
      },
      onizle() { this.ac(); ks.forEach((s, i) => { s.z = 14 + i * 4; s.th = 0.4 * (i ? -1 : 1); }); sahne_(0.05); yaz(); if (!iki) { const s = ks[0]; O.hPoz.set(s.cx + 1.4, 1.5, s.z - 3.4); O.hBak.set(s.cx, 0.3, s.z + 2); } }
    };
  }
  return [oyun(false), oyun(true)];
}
