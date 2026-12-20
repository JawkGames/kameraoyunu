// Interactive Game — GOKART YARIŞI (1 kişi, 3 robot rakibe karşı) ve GOKART DÜELLOSU (2 kişi)
// Oyuncak pistte 2 tur at. Dik dur: gokart gider. Yumruklar direksiyondur. Ellerini kaldır: turbo (şerit dolunca tekrar kullanırsın).
// Pist dışına çıkarsan yavaşlarsın. Önce 2 turu bitiren kazanır.
import ortakKur from "./yeniOrtak.js";
export default function gokartKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, teker, agacL, caliL, konL, ufukDekor, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ, sar } = K;
  const T = s => O.t(s);
  const N = 220, YOLW = 6.2, DUVAR = 9.2, TUR = 2, AD = O.oyuncuAdlari, RENK = [R.kirmizi, R.mavi, R.sari, 0x7bd96b];
  // kapalı eğri: Catmull-Rom
  const KP = [[0, -46], [38, -44], [62, -16], [48, 18], [14, 30], [-6, 52], [-40, 50], [-62, 16], [-48, -18], [-26, -30], [-18, -46]];
  const YOL = []; (function () { const n = KP.length; for (let i = 0; i < N; i++) { const t = i / N * n, k = Math.floor(t), f = t - k, a = KP[(k + n - 1) % n], b = KP[k % n], c = KP[(k + 1) % n], d = KP[(k + 2) % n]; const cr = j => 0.5 * ((2 * b[j]) + (-a[j] + c[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * f * f * f); YOL.push([cr(0), cr(1)]); } })();
  const TEG = YOL.map((q, i) => { const a = YOL[(i + N - 1) % N], b = YOL[(i + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; });

  function kartYap(renk, i) {
    const g = K.cevre.arabaYap(renk, ["kart", "kulup", "ralli", "spor"][i % 4]);
    g.rotation.y = PI; g.scale.set(0.94, 0.76, i === 1 ? 0.79 : 0.85);
    const kok = new THREE.Group(); kok.add(g); return kok;
  }
  function robotSurucu(renk) { const l = []; kureL(l, 0xf2c9a0, 0, 1.15, -0.1, 0.28, 0.28, 0.28, 8); silL(l, renk, 0, 0.82, -0.1, 0.24, 0.5, 0, 0, 8); kureL(l, renk, 0, 1.38, -0.1, 0.3, 0.2, 0.3, 8); return ag(l); }

  function oyun(iki) {
    let grup, karts = [], kamB = [kamYeni(), kamYeni()], geri, bitis, bitisT, bitirildi, sira = [], t0, kritik = [];
    function dunya(g) {
      const yer = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), K.cevre.yuzey("cim", 500, 500, 0xb2be9b)); yer.rotation.x = -PI / 2; yer.receiveShadow = true; g.add(yer);
      // yol şeridi + kerpiç
      const poz = [], ren = [], idx = []; let vi = 0;
      const sade = (w1, w2, y, renkF) => {
        for (let i = 0; i < N; i++) {
          const j = (i + 1) % N, [rr, gg, bb] = renkF(i), c0 = YOL[i], c1 = YOL[j], n0 = [-TEG[i][1], TEG[i][0]], n1 = [-TEG[j][1], TEG[j][0]];
          for (const [c, n, w] of [[c0, n0, w1], [c0, n0, w2], [c1, n1, w1], [c1, n1, w2]]) { poz.push(c[0] + n[0] * w, y, c[1] + n[1] * w); ren.push(rr, gg, bb); }
          idx.push(vi, vi + 1, vi + 2, vi + 1, vi + 3, vi + 2); vi += 4;
        }
      };
      const kc = new THREE.Color();
      const rg = (h) => { kc.set(h); return [kc.r, kc.g, kc.b]; };
      sade(-YOLW, YOLW, 0.03, i => rg(i % 2 ? 0x4b4e58 : 0x50535e));
      sade(YOLW, YOLW + 0.9, 0.05, i => rg(Math.floor(i / 3) % 2 ? 0xe23b3b : 0xffffff)); sade(-YOLW - 0.9, -YOLW, 0.05, i => rg(Math.floor(i / 3) % 2 ? 0xe23b3b : 0xffffff));
      sade(-0.12, 0.12, 0.045, i => rg(Math.floor(i / 4) % 2 ? 0xffe27a : 0x50535e));
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(poz, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(ren, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      const yol = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide })); yol.receiveShadow = true; K.cevre.kaplama.uygula(yol.material, "asfalt"); g.add(yol);
      // başlangıç çizgisi (damalı) + kemer
      const o = []; const s0 = YOL[0], t0_ = TEG[0], ry = Math.atan2(t0_[0], t0_[1]);
      for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) kutu(o, (i + j) % 2 ? R.siyah : R.beyaz, s0[0] + (-t0_[1]) * (-YOLW + 0.8 + i * 1.5) + t0_[0] * (j - 0.5) * 0.7, 0.07, s0[1] + t0_[0] * (-YOLW + 0.8 + i * 1.5) + t0_[1] * (j - 0.5) * 0.7, 1.5, 0.02, 0.7, ry);
      for (const sx of [-1, 1]) { const px = s0[0] + (-t0_[1]) * sx * (YOLW + 1.4), pz = s0[1] + t0_[0] * sx * (YOLW + 1.4); silL(o, R.gri, px, 2.2, pz, 0.28, 4.4, 0, 0, 8); }
      kutu(o, R.kirmizi, s0[0], 4.6, s0[1], 0.4, 1.3, YOLW * 2 + 3.2, ry + PI / 2 * 0 + PI / 2); // kemer üst: yola dik
      // lastik duvarı + ağaçlar + tribün
      for (let i = 0; i < N; i += 4) { const c = YOL[i], n = [-TEG[i][1], TEG[i][0]]; for (const sx of [-1, 1]) { const x = c[0] + n[0] * sx * (DUVAR + 0.6), z = c[1] + n[1] * sx * (DUVAR + 0.6); silL(o, i % 8 ? R.siyah : 0x33363f, x, 0.35, z, 0.55, 0.7, 0, 0, 8); silL(o, R.beyaz, x, 0.7, z, 0.36, 0.06, 0, 0, 8); } }
      for (let i = 2; i < N; i += 7) { const c = YOL[i], n = [-TEG[i][1], TEG[i][0]], sx = i % 2 ? 1 : -1, d = DUVAR + 5 + (i * 13 % 7); agacL(o, c[0] + n[0] * sx * d, c[1] + n[1] * sx * d, 1.1 + (i % 3) * 0.25); if (i % 14 === 2) caliL(o, c[0] + n[0] * sx * (DUVAR + 3), c[1] + n[1] * sx * (DUVAR + 3), 1.1); }
      kutu(o, 0xd8cdb7, s0[0] + (-t0_[1]) * (YOLW + 9), 1.0, s0[1] + t0_[0] * (YOLW + 9), 3, 2, 14, ry); for (let i = 0; i < 4; i++) kutu(o, i % 2 ? R.kirmizi : R.sari, s0[0] + (-t0_[1]) * (YOLW + 9.6 + i * 0.1), 2.4 + i * 0.4, s0[1] + t0_[0] * (YOLW + 9.6 + i * 0.1), 2.4 - i * 0.2, 0.4, 13 - i, ry);
      // Pist dışında servis çadırı ve bariyer cepleri.
      const { evL, kasaL, cayirL } = K.cevre;
      evL(o, 11, -65, 8, 3.6, 5.5, 0xb9afa0, 0x6c7776);
      evL(o, -17, -65, 6, 3, 4.5, 0xc6b697, 0x95644f);
      for (const x of [-7, -4, 17, 20]) kasaL(o, x, -59, 0.83, x * 0.11);
      for (let j = 0; j < N; j += 5) {
        const [x, z] = YOL[j], [dx, dz] = TEG[j];
        cayirL(o, x - dz * 10.6, z + dx * 10.6, 0.65);
        if (j % 10 === 0) cayirL(o, x + dz * 10.4, z - dx * 10.4, 0.9);
      }
      g.add(ag(o)); ufukDekor(g, 74, "park");
    }
    function enYakin(k) {
      let bi = k.idx, bd = 1e9; for (let d = -14; d <= 14; d++) { const i = (k.idx + d + N) % N, dx = k.x - YOL[i][0], dz = k.z - YOL[i][1], q = dx * dx + dz * dz; if (q < bd) { bd = q; bi = i; } }
      const fark = bi - k.idx; if (fark < -N / 2) k.tur++; else if (fark > N / 2) k.tur--; k.idx = bi; k.mes = Math.sqrt(bd); k.prog = k.tur * N + k.idx;
      const c = YOL[bi], n = [-TEG[bi][1], TEG[bi][0]]; k.yan = (k.x - c[0]) * n[0] + (k.z - c[1]) * n[1];
    }
    function sahne_(dt) {
      const zm = O.zaman();
      karts.forEach((k, i) => { k.g.position.set(k.x, Math.abs(k.v) > 1 ? Math.sin(zm * 40 + i) * 0.01 : 0, k.z); k.g.rotation.set(0, k.a, k.sal * 0.1); K.cevre.tekerDondur(k.g.children[0], -k.v * dt / k.g.children[0].scale.z); });
      const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((q, i) => surucuDurus(q, karts[i], i ? karts[i].D : O.D, karts[i].turbo > 0 ? 1 : 0));
      if (!iki) { kamAyarla(kamB[0], karts[0], 7.8, 5.4, 6, 0.5); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { kamAyarla(kamB[0], karts[0], 8, 5.6, 6, 0.5); kamAyarla(kamB[1], karts[1], 8, 5.6, 6, 0.5); O.hPoz.set(0, 60, 40); O.hBak.set(0, 0, 0); O.ikiTakip({ x: karts[0].x, z: karts[0].z }, { x: karts[1].x, z: karts[1].z }, { y: 6, geri: 8, ileri: 6, hep: true, bol: true, kameralar: kamB }); }
    }
    function siraHesapla() { const l = karts.map((k, i) => i).sort((a, b) => (karts[b].bitti ? 1e6 - karts[b].bitisSn : karts[b].prog) - (karts[a].bitti ? 1e6 - karts[a].bitisSn : karts[a].prog)); l.forEach((id, r) => { karts[id].sira = r + 1; }); }
    function yaz() {
      const sn = Math.max(0, geri);
      if (geri > 0) { hud(T("Hazır ol!") + " " + Math.ceil(geri)); return; }
      if (iki) { [0, 1].forEach(i => { const k = karts[i], s = "🏁 " + Math.min(TUR, Math.max(1, k.tur + 1)) + "/" + TUR + "  #" + k.sira + "  " + "▮".repeat(Math.round(k.meter * 5)); (i ? O.sagYaz : O.solYaz)(AD[i] + " " + s); }); hud(""); }
      else { const k = karts[0]; hud("🏁 " + Math.min(TUR, Math.max(1, k.tur + 1)) + "/" + TUR + "   🥇 " + k.sira + "/" + karts.length + "   ⚡ " + "▮".repeat(Math.round(k.meter * 5))); }
    }
    return {
      id: iki ? "gokart2" : "gokart", esi: iki ? "gokart" : undefined, ad: iki ? "Gokart Düellosu" : "Gokart", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Dik durun, yumruklarla dönün, ellerinizi kaldırıp turbo yapın. Pist dışında yavaşlarsınız. 2 turu ilk bitiren kazanır" : "Dik dur: gokart gider, yumruklarınla dön. Ellerini kaldır: turbo. Pist dışında yavaşlarsın. 3 robot rakibe karşı 2 tur at",
      ogretici: [
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🏎️💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Sol ayağını sola aç: araç geri gider", a: PZ.bacKapa, b: PZ.bacSol, efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Virajları pistin içinde al" },
        { tr: "Ellerini kaldır: turbo!", a: PZ.yukari, b: PZ.onde, efekt: "🔥⚡", sonuc: "Turbo şeridi boşalınca beklemen gerekir" },
        { tr: iki ? "2 turu ilk bitiren kazanır" : "3 robot rakibi geç", a: PZ.onde, b: PZ.onde, efekt: "🏁🏆", sonuc: iki ? "" : "Pist dışına çıkarsan yavaşlarsın" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); karts = []; const n = iki ? 2 : 4;
        for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = kartYap(iki ? O.boya(i) : RENK[i], i); s.bot = !iki && i > 0; if (s.bot && i !== 2) s.g.add(robotSurucu(RENK[i])); grup.add(s.g); karts.push(s); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        karts.forEach((k, i) => {
          const gi = N - 4 - Math.floor(i / 2) * 5, yan = (i % 2 ? 1 : -1) * 2.4, c = YOL[gi], t = TEG[gi], nn = [-t[1], t[0]];
          Object.assign(k, { x: c[0] + nn[0] * yan, z: c[1] + nn[1] * yan, a: Math.atan2(t[0], t[1]), y: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, sal: 0, idx: gi, tur: -1, prog: -N + gi, mes: 0, yan, meter: 1, turbo: 0, bitti: false, bitisSn: 0, sira: i + 1, hiz: 0.9 + i * 0.07 + (O.Z().zor ? 0.08 : O.Z().kolay ? -0.08 : 0), en: { onc: null, e: 0 } });
        });
        const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((q, i) => O.karakterTak(q, karts[i].g, 0, 0.45, -0.1, 0.42, PI));
        geri = 3.4; bitis = false; bitirildi = false; bitisT = 0; t0 = 0; O.fov(66); siraHesapla(); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (geri > 0) { const onc = Math.ceil(geri); geri -= dt; if (Math.ceil(geri) !== onc && geri > 0) O.cal("geriSayim", 0.5); karts.forEach(k => { k.kamT = 0.6; }); sahne_(dt); yaz(); if (geri <= 0) { O.cal("dudukUzun", 0.6); hud("🏁"); } return 0; }
        if (bitis) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 2 && !bitirildi) {
            bitirildi = true; O.sesDongu("arabaMotor", 0); const k = karts[0];
            if (iki) { const w = karts[0].sira === 1 ? 0 : 1; O.bitir(1, { baslik: "🏆 " + AD[w] + " " + T("kazandı!"), satir: "🏁 " + Math.round(karts[w].bitisSn) + " " + T("sn") }); }
            else O.bitir(Math.max(0, (5 - k.sira) * 250 + Math.max(0, 90 - Math.round(k.bitisSn)) * 4), { baslik: k.sira === 1 ? "🏆 " + T("Birinci!") : "🏁 " + k.sira + ". " + T("sıra"), satir: "⏱ " + Math.round(k.bitisSn) + " " + T("sn") });
          }
          return 0;
        }
        t0 += dt;
        karts.forEach((k, i) => {
          const eski = k.v;
          if (k.bot) {
            const hd = YOL[(k.idx + 7) % N], tt = TEG[(k.idx + 7) % N], nn = [-tt[1], tt[0]], off = (i - 2) * 1.6, tx = hd[0] + nn[0] * off, tz = hd[1] + nn[1] * off;
            const istenen = Math.atan2(tx - k.x, tz - k.z), fark = sar(istenen - k.a); k.a += sinirla(fark, -2.1 * dt, 2.1 * dt);
            let sp = 8.9 * k.hiz; const oyn = karts[0], d = k.prog - oyn.prog; if (d > 24) sp *= 0.9; else if (d < -24) sp *= 1.1;
            if (k.mes > YOLW) sp *= 0.55; k.v += (sp - k.v) * us(dt, 2.2); k.x += Math.sin(k.a) * k.v * dt; k.z += Math.cos(k.a) * k.v * dt; k.dir = sinirla(fark, -1, 1);
          } else if (!k.bitti) {
            const turbo = k.elH > 0.7 && k.meter > 0.04;
            if (turbo && !k.tbSes) { k.tbSes = true; O.cal("hizBonus", 0.55); } else if (!turbo && k.elH < 0.55) k.tbSes = false;
            k.turbo = turbo ? 0.2 : Math.max(0, k.turbo - dt);
            if (turbo) k.meter = Math.max(0, k.meter - dt * 0.45); else k.meter = Math.min(1, k.meter + dt * 0.14);
            surus(k, dt, { vmax: 10.4 * (k.mes > YOLW + 0.6 ? 0.8 : 1) * (turbo ? 1.45 : 1), don: 2.1 }, iki);
          } else { k.v *= Math.exp(-dt * 2); k.x += Math.sin(k.a) * k.v * dt; k.z += Math.cos(k.a) * k.v * dt; }
          k.sal += (k.dir * Math.min(1, Math.abs(k.v) / 6) - k.sal) * us(dt, 6);
          const eskiTur = k.tur; enYakin(k);
          if (!k.bot && k.tur > eskiTur && k.tur > 0 && k.tur < TUR) O.cal("bayrak", 0.65);
          if (!k.bot && !k.bitti) { const tg = TEG[k.idx], ia = Math.atan2(tg[0], tg[1]), sp = K.sar(ia - k.a); if (Math.abs(sp) > 1.75) k.a += sp * Math.min(1, 2.2 * dt); }      // ters yöne dönülmez: burun geriye dönerse yarış yönüne çekilir
          // Pist kenarı (sandal oyunundaki gibi): yoldan taşan kart yumuşakça yola geri itilir ve burnu yarış yönüne çevrilir; duvarda takılmaz, ters dönmez
          if (k.mes > YOLW - 0.4) {
            const c = YOL[k.idx], tg = TEG[k.idx], nx = (k.x - c[0]) / k.mes, nz = (k.z - c[1]) / k.mes, tasma = Math.min(1, (k.mes - (YOLW - 0.4)) / (DUVAR - YOLW + 0.4));
            k.x -= nx * tasma * 7 * dt; k.z -= nz * tasma * 7 * dt;
            if (!k.bot) k.a += K.sar(Math.atan2(tg[0], tg[1]) - k.a) * Math.min(1, (0.6 + tasma * 4) * dt);
            if (k.mes > DUVAR) {
              const f = DUVAR / k.mes; k.x = c[0] + (k.x - c[0]) * f; k.z = c[1] + (k.z - c[1]) * f;
              k.a += K.sar(Math.atan2(tg[0], tg[1]) - k.a) * Math.min(1, 6 * dt);      // duvara değince yola hizalanır, hız çok az düşer
              if (k.v > 3 && !k.bot && (!k.dvT || O.zaman() - k.dvT > 0.6)) { k.dvT = O.zaman(); O.cal("duvarCarp", 0.4); }
              k.v *= Math.exp(-dt * 0.8); if (k.v < 2.5 && !k.bot) k.v = 2.5;
            }
          }
          if (k.turbo > 0 && Math.random() < dt * 30) O.parAt(k.x - Math.sin(k.a) * 1.4, 0.35, k.z - Math.cos(k.a) * 1.4, 2, 0xff8a3d, 2.5, 0.12);
          if (!k.bitti && k.tur >= TUR) { k.bitti = true; k.bitisSn = t0; O.cal("kazan", 0.6); }
        });
        for (let a = 0; a < karts.length; a++) for (let b = a + 1; b < karts.length; b++) { const A = karts[a], B = karts[b], dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz) || 1; if (d < 2.0) { const it = (2.0 - d) / 2; A.x -= dx / d * it; A.z -= dz / d * it; B.x += dx / d * it; B.z += dz / d * it; if ((!A.bot || !B.bot) && Math.abs(A.v) + Math.abs(B.v) > 5 && (!A.kcT || O.zaman() - A.kcT > 0.5)) { A.kcT = O.zaman(); O.cal("aracCarp", 0.55); } } }
        siraHesapla();
        if (iki ? karts.some(k => k.bitti) : karts[0].bitti) { bitis = true; bitisT = 0; hud("🏁"); }
        O.sesDongu("arabaMotor", 0.2, 0.55 + Math.abs(karts[0].v) * 0.045);
        sahne_(dt); if (!bitis) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(karts[i], H, dt || 0.033); }); }
        else girdiOku(karts[0], P, dt || 0.033);
      },
      onizle() {
        this.ac(); geri = 0; const gi = 20; karts.forEach((k, i) => { const j = gi - i * 5 + (i % 2 ? 2 : 0), c = YOL[j], t = TEG[j], nn = [-t[1], t[0]], yan = (i % 2 ? 1.8 : -1.8); k.x = c[0] + nn[0] * yan; k.z = c[1] + nn[1] * yan; k.a = Math.atan2(t[0], t[1]); k.idx = j; k.tur = 0; k.v = 7; k.turbo = i === 0 ? 1 : 0; k.sal = i === 0 ? 0.6 : 0; });
        karts[0].a += 0.12; sahne_(0.05); siraHesapla(); hud("🏁 1/" + TUR);
        if (iki) { const p = karts[0]; kamAyarla(kamB[0], p, 11.5, 6.7, 3.5, 0.8); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      }
    };
  }
  return [oyun(false), oyun(true)];
}
