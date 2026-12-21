// Interactive Game — PARK USTASI (1 kişi) ve PARK KAPIŞMASI (2 kişi)
// Dik dur: araba gider, bir ayağını kaldırınca yavaşlar. Yumruklarınla direksiyonu çevir. Yeşil park yerine düzgün hizalayıp dur.
// Konilere çarpma! 1 kişi: süre bitmeden olabildiğince çok park et. 2 kişi: aynı park yeri için yarışın, önce park eden puanı alır.
import ortakKur from "./yeniOrtak.js";
export default function parkKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, teker, agacL, caliL, lambaL, konL, ufukDekor, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const AD = O.oyuncuAdlari, SINIR = 15, SW = 1.7, SL = 3.0, KONI = 9, AW = 0.78, AL = 1.45;      // AW / AL: arabanın yarı eni / yarı boyu
  const SURE0 = 120, SURE_AZ = 10, SURE_EN = 60;      // 1 kişi: her park yeri için süre 120 sn'den başlar, her parkta 10 sn azalır (en az 60)

  function arabaYap(renk) { const g = K.cevre.arabaYap(renk, "kulup"); g.rotation.y = PI; const kok = new THREE.Group(); kok.add(g); return kok; }
  function koniYap() { const l = []; konL(l, 0, 0); return ag(l); }

  function oyun(iki) {
    let grup, ks = [], kamB = [kamYeni(), kamYeni()], konilar = [], yer, sure, sureTam = 1, bitti, bitisT, bitirildi, mesaj, mesajT, rng, bayrak, parkSay;
    const tohum = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    function dunya(g) {
      const doku = O.dokuYap(512, 512, (c, w, h) => { c.fillStyle = "#4b5360"; c.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { c.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.08)"; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); } c.strokeStyle = "rgba(255,255,255,.35)"; c.setLineDash([22, 18]); c.lineWidth = 4; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); });
      doku.wrapS = doku.wrapT = THREE.RepeatWrapping; doku.repeat.set(4, 4);
      const asf = new THREE.Mesh(new THREE.PlaneGeometry(SINIR * 2 + 3, SINIR * 2 + 3), new THREE.MeshPhysicalMaterial({map:doku,roughness:.56,clearcoat:.49,clearcoatRoughness:.24,envMapIntensity:.62})); asf.rotation.x = -PI / 2; asf.receiveShadow = true; K.cevre.kaplama.uygula(asf.material, "asfalt"); g.add(asf);
      const cim = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), K.cevre.yuzey("cim", 240, 240, 0xb2be9b)); cim.rotation.x = -PI / 2; cim.position.y = -0.03; g.add(cim);
      const o = [];
      for (const yan of [-1,1]) for (const dikey of [true,false]) {
        for (let i=0;i<16;i++) {
          const t = (i-7.5)*2, e = yan*(SINIR+1.23);
          const x = dikey?e:t, z = dikey?t:e;
          const aci = dikey?PI/2:0;
          o.push(p(O.yKutu(1.96,0.61,0.52,0.085), i%2 ? 0x8d8478 : 0xa6a49a,x,0.316,z,0,aci));
          kutu(o,0x373a3a,x,0.095,z,1.99,0.19,0.62,aci);
          kutu(o,0xc99955,x,0.635,z,0.47,0.021,0.132,aci);
        }
      }
      for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; agacL(o, Math.cos(a) * (SINIR + 7), Math.sin(a) * (SINIR + 7), 1.3); if (i % 2 === 0) caliL(o, Math.cos(a + 0.15) * (SINIR + 4.5), Math.sin(a + 0.15) * (SINIR + 4.5), 1.1); }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) lambaL(o, sx * (SINIR + 2.2), sz * (SINIR + 2.2), 4.6);
      // Park alanı sınırında kaldırım ve giriş kulübesi.
      for (const yan of [-1, 1]) for (let i = -4; i <= 4; i++) {
        kutu(o, 0xaaa69a, i * 3.55, 0.08, yan * 17.5, 3.52, 0.16, 1.55);
        kutu(o, 0xc3ba9d, yan * 17.5, 0.08, i * 3.55, 1.55, 0.16, 3.52);
      }
      K.cevre.evL(o, 5, -20.8, 4.9, 2.6, 3.3, 0xa2977f, 0x474f4f);
      for (const x of [-9, 1, 10]) K.cevre.bankL(o, x, -18.15, 0, 0.88);
      for (let i = 0; i < 16; i++) K.cevre.cayirL(o, (i % 2 ? -1 : 1) * (18.8 + i % 3 * 0.3), -13 + i * 1.8, 0.73);
      for(const yan of [-1,1])for(let i=0;i<3;i++){
        const q=K.cevre.arabaYap([0x636975,0xc6cac8,0x383c3e][(i+(yan>0?1:0))%3],"kulup");
        q.position.set(yan*(SINIR+3.6),.045,-11.4+i*8);
        q.rotation.y=yan<0?0:PI;g.add(q);
      }
      g.add(ag(o)); ufukDekor(g, SINIR + 8, "park");
      // Hizalanma açıklığıyla aynı yerde: gerçek yol boyası ve yerdeki P simgesi.
      const boyaDoku = O.dokuYap(128, 192, (c, w, h) => {
        c.fillStyle = "#343b3a"; c.fillRect(0, 0, w, h);
        c.strokeStyle = "#a5d0bb"; c.lineWidth = 4; c.lineCap = "square";
        for (const x of [9, w - 9]) {
          c.beginPath(); c.moveTo(x, 10); c.lineTo(x, h - 10); c.stroke();
          for (const y of [10, h - 10]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + (x < w / 2 ? 22 : -22), y); c.stroke(); }
        }
        // İki geçerli park yönü için uygun okunabilir çift şablon.
        c.strokeStyle = "#bacdc0"; c.lineWidth = 5;
        for (const [y, a] of [[h * 0.35, 0], [h * 0.65, PI]]) {
          c.save(); c.translate(w / 2, y); c.rotate(a);
          c.beginPath(); c.moveTo(-8, 13); c.lineTo(-8, -13); c.lineTo(3, -13);
          c.quadraticCurveTo(14, -13, 14, -6); c.quadraticCurveTo(14, 0, 3, 0); c.lineTo(-8, 0);
          c.stroke(); c.restore();
        }
        c.fillStyle = "rgba(156,177,173,.18)";
        for (let i = 0; i < 200; i++) c.fillRect(i * 27 % w, i * 67 % h, 1 + i % 3, 1);
      });
      bayrak = new THREE.Group();
      const alan = new THREE.Mesh(new THREE.PlaneGeometry(SW * 2, SL * 2), new THREE.MeshStandardMaterial({ map: boyaDoku, roughness: 0.94, envMapIntensity: 0.14 }));
      alan.rotation.x = -PI / 2; alan.position.y = 0.022; alan.receiveShadow = true; bayrak.add(alan);
      const sabit = [];
      for (const yan of [-1, 1]) {
        kutu(sabit, 0x222a2b, yan * (SW + 0.16), 0.25, -SL + 0.1, 0.11, 0.5, 0.12);
        kutu(sabit, 0x9abfaa, yan * (SW + 0.16), 0.39, -SL + 0.167, 0.09, 0.12, 0.012);
      }
      bayrak.add(ag(sabit, false)); g.add(bayrak);
    }
    function yeniYer(ilk) {
      let tr = 0; do { yer = { x: (rng() - 0.5) * 2 * (SINIR - 5), z: (rng() - 0.5) * 2 * (SINIR - 5), th: Math.floor(rng() * 4) * PI / 2 + (rng() - 0.5) * 0.5 }; tr++; } while (tr < 20 && ks.some(s => Math.hypot(s.x - yer.x, s.z - yer.z) < 7));
      bayrak.position.set(yer.x, 0, yer.z); bayrak.rotation.y = yer.th;
      konilar.forEach((k, i) => {
        let t2 = 0, kx, kz; do { kx = (rng() - 0.5) * 2 * (SINIR - 1.5); kz = (rng() - 0.5) * 2 * (SINIR - 1.5); t2++; } while (t2 < 20 && (Math.hypot(kx - yer.x, kz - yer.z) < 3.6 || ks.some(s => Math.hypot(s.x - kx, s.z - kz) < 3.5)));
        k.x = kx; k.z = kz; k.g.position.set(kx, 0, kz); k.g.rotation.set(0, 0, 0); k.vur = 0;
      });
      // yaklaşma koridoru için park yerinin iki yanına bariyer
      for (let q = 0; q < 2; q++) { const k = konilar[q], sg = q ? 1 : -1, c = Math.cos(yer.th), sn = Math.sin(yer.th); k.x = yer.x + c * (SW + 0.9) * sg; k.z = yer.z - sn * (SW + 0.9) * sg; k.g.position.set(k.x, 0, k.z); }
    }
    // arabanın park yerinin içinde kalan payı (0…1): araba tabanından 5×7 nokta
    function icOran(s) {
      const ca = Math.cos(s.a), sa = Math.sin(s.a), c = Math.cos(yer.th), sn = Math.sin(yer.th); let n = 0;
      for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) {
        const u = (i / 4 - 0.5) * 2 * AW, w = (j / 6 - 0.5) * 2 * AL, dx = s.x + u * ca + w * sa - yer.x, dz = s.z - u * sa + w * ca - yer.z;
        if (Math.abs(dx * c - dz * sn) <= SW && Math.abs(dx * sn + dz * c) <= SL) n++;
      }
      return n / 35;
    }
    function yaz() {      // süre sayı değil, üstte azalan çubuk
      O.sureBar(sure / sureTam);
      if (iki) { O.solYaz(AD[0] + " 🅿 " + ks[0].puan); O.sagYaz(AD[1] + " 🅿 " + ks[1].puan); hud(mesajT > 0 ? mesaj : ""); } else hud("🅿 " + ks[0].puan + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function sahne_(dt) {
      const zm = O.zaman();
      ks.forEach((s, i) => { s.g.position.set(s.x, 0, s.z); s.g.rotation.y = s.a; K.cevre.tekerDondur(s.g.children[0], -s.v * dt); });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => surucuDurus(q, ks[i], i ? ks[i].D : O.D, ks[i].carp > 0 ? 1 : 0));
      if (!iki) { kamAyarla(kamB[0], ks[0], 8, 7.5, 6, 0.6); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { ks.forEach((s, i) => kamAyarla(kamB[i], s, 8, 7.5, 6, 0.6)); O.hPoz.set(0, 32, -20); O.hBak.set(0, 0, 0); O.ikiTakip({ x: ks[0].x, z: ks[0].z }, { x: ks[1].x, z: ks[1].z }, { y: 7.5, geri: 8, ileri: 6, hep: true, bol: true, kameralar: kamB }); }
    }
    return {
      id: iki ? "park2" : "park", esi: iki ? "park" : undefined, ad: iki ? "Park Kapışması" : "Park Etme", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Dik durun, yumruklarla dönün. Yeşil park yerine düzgün hizalayıp durun; ilk park eden 10 puan alır. Konilere çarpmayın" : "Dik dur: araba gider, bir ayağını kaldırınca yavaşlar. Yumruklarınla direksiyonu çevir. Yeşil park yerine düzgün hizalayıp dur. Konilere çarpma",
      ogretici: [
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🚗💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Sol ayağını sola aç: araç geri gider", a: PZ.bacKapa, b: PZ.bacSol, efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Yeşil alana yönel" },
        { tr: "Park yerine düz hizala ve dur", a: PZ.bacSag, b: PZ.bacKapa, efekt: "🅿️✅", sonuc: "Arabanın çoğu içindeyse olur" },
        { tr: "Konilere çarpma", a: PZ.direL, b: PZ.direR, efekt: "🔶💥", sonuc: iki ? "İlk park eden puanı alır" : "Her park yerinde süre baştan başlar, gittikçe azalır" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = arabaYap(iki ? O.boya(i) : 0xe51127); grup.add(s.g); ks.push(s); }
        konilar = []; for (let k = 0; k < KONI; k++) { const g = koniYap(); grup.add(g); konilar.push({ g, x: 0, z: 0, vur: 0 }); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla(); const z = O.Z(); rng = tohum(1357);
        ks.forEach((s, i) => Object.assign(s, { x: iki ? (i ? 4 : -4) : 0, z: -SINIR + 4, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, puan: 0, dur: 0, carp: 0, carpSoguk: 0, en: { onc: null, e: 0 } }));
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 1.15, -0.1, 0.36, PI));
        yeniYer(true); sure = sureTam = iki ? 90 : SURE0 + (z.kolay ? 20 : z.zor ? -20 : 0); bitti = false; bitirildi = false; bitisT = 0; mesaj = ""; mesajT = 0; parkSay = 0; O.fov(66); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("arabaMotor", 0); if (iki) { const a = ks[0].puan, b = ks[1].puan, k = a === b ? -1 : a > b ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🅿 " + a + "  •  🅿 " + b }); } else O.bitir(ks[0].puan, { baslik: T("Süre doldu!"), satir: "🅿 " + ks[0].puan }); }
          return 0;
        }
        sure -= dt; mesajT = Math.max(0, mesajT - dt);
        ks.forEach((s, i) => {
          s.carp = Math.max(0, s.carp - dt); s.carpSoguk -= dt; surus(s, dt, { vmax: 5.6, don: 2.1 }, iki);
          K.alanKay(s, SINIR, SINIR, dt);
          konilar.forEach(k => {
            if (K.engelKay(s, k.x, k.z, 0.3, dt, 0.95)) { if (s.carpSoguk <= 0) { s.carpSoguk = 0.6; s.carp = 0.4; s.puan = Math.max(0, s.puan - 1); O.cal("duvarCarp", 0.4, 1.2); O.parAt(k.x, 0.6, k.z, 5, 0xff7a1a, 3, 0.1); mesaj = "🔶 -1"; mesajT = 0.7; } }
          });
          const dx = s.x - yer.x, dz = s.z - yer.z, c = Math.cos(yer.th), sn = Math.sin(yer.th), yx = dx * c - dz * sn, yz = dx * sn + dz * c;
          // %80'i park yerinin içindeyse ve az eğikse kabul (tam ortalamak gerekmez)
          let d = ((s.a - yer.th) % PI + PI * 1.5) % PI - PI / 2; const hiza = Math.abs(d) < (O.Z().kolay?0.8:O.Z().zor?0.32:0.55), ic = Math.abs(yx) < SW + AW && Math.abs(yz) < SL + AL && icOran(s) >= 0.8;
          if (ic && hiza && Math.abs(s.v) < 1.2) s.dur += dt; else s.dur = 0;
          if (s.dur > 0.55) {
            s.puan += 10; s.dur = 0; parkSay++; O.cal("parkTamam", 0.8); O.parAt(yer.x, 1, yer.z, 22, 0x2bdc6a, 5, 0.15); mesaj = (iki ? AD[i] + ": " : "") + "🅿 +10"; mesajT = 1.4; ks.forEach(q => { q.dur = 0; }); yeniYer(false);
            if (!iki) { const z = O.Z(); sure = sureTam = Math.max(SURE_EN, SURE0 + (z.kolay ? 20 : z.zor ? -20 : 0) - parkSay * SURE_AZ); }      // yeni yer: süre baştan (biraz daha az)
          }
        });
        if (iki) { const a = ks[0], b = ks[1], dx = b.x - a.x, dz = b.z - a.z, dd = Math.hypot(dx, dz) || 1; if (dd < 2.2) { const it = (2.2 - dd) / 2; a.x -= dx / dd * it; a.z -= dz / dd * it; b.x += dx / dd * it; b.z += dz / dd * it; if (Math.abs(a.v) + Math.abs(b.v) > 2.5 && (!a.arCarpT || O.zaman() - a.arCarpT > 0.5)) { a.arCarpT = O.zaman(); O.cal("aracCarp", 0.55); } } }
        O.sesDongu("arabaMotor", 0.12, 0.45 + Math.abs(ks[0].v) * 0.08);
        if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); }
        sahne_(dt); yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(ks[i], H, dt || 0.033); }); }
        else girdiOku(ks[0], P, dt || 0.033);
      },
      onizle() { this.ac(); ks[0].x = yer.x - Math.sin(yer.th) * 6; ks[0].z = yer.z - Math.cos(yer.th) * 6; ks[0].a = yer.th; if (iki) { ks[1].x = ks[0].x + 4; ks[1].z = ks[0].z - 2; ks[1].a = yer.th - 0.4; } sahne_(0.05); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
