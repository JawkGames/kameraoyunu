// Interactive Game — GOKART YARIŞI (1 kişi, 3 robot rakibe karşı) ve GOKART DÜELLOSU (2 kişi)
// Yarış pistinde 2 tur at. Dik dur: gokart gider. Yumruklar direksiyondur. Ellerini kaldır: turbo (şerit dolunca tekrar kullanırsın).
// Pist dışına çıkarsan yavaşlarsın. Önce 2 turu bitiren kazanır.
import ortakKur from "./yeniOrtak.js";
export default function gokartKur(O) {
  const K = ortakKur(O);
  const { sinirla } = O;
  const { us, grupYap, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, PZ, sar } = K;
  const T = s => O.t(s);
  const N = 220, YOLW = 6.2, DUVAR = 9.2, TUR = 2, AD = O.oyuncuAdlari;
  // kapalı eğri: Catmull-Rom
  const KP = [[0, -46], [38, -44], [62, -16], [48, 18], [14, 30], [-6, 52], [-40, 50], [-62, 16], [-48, -18], [-26, -30], [-18, -46]];
  const YOL = []; (function () { const n = KP.length; for (let i = 0; i < N; i++) { const t = i / N * n, k = Math.floor(t), f = t - k, a = KP[(k + n - 1) % n], b = KP[k % n], c = KP[(k + 1) % n], d = KP[(k + 2) % n]; const cr = j => 0.5 * ((2 * b[j]) + (-a[j] + c[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * f * f * f); YOL.push([cr(0), cr(1)]); } })();
  const TEG = YOL.map((q, i) => { const a = YOL[(i + N - 1) % N], b = YOL[(i + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; });
  // Boya + vurgu + numara: oyuncu kırmızı 7; rakipler mavi, sarı, yeşil. Görüntünün tamamı pist.js'te (O.pist)
  const TAKIM = [{ renk: 0xa30e0c, ikinci: 0x14161a, no: 7, takim: "JAWK RACING", kask: 0xd4d2cb, kask2: 0xa30e0c }, { renk: 0x123f94, ikinci: 0xd8dade, no: 23, takim: "NORDVIK", kask: 0x123f94, kask2: 0xcfd3d6, tulum2: 0xc4c6c6 }, { renk: 0xd29a05, ikinci: 0x17181b, no: 11, takim: "VELTA TEAM", kask: 0x17181b, kask2: 0xd29a05 }, { renk: 0x1c5a30, ikinci: 0xd6d2c4, no: 58, takim: "RIVERA GP", kask: 0xc9c7be, kask2: 0x1c5a30, tulum2: 0xbfbcb0 }];

  function oyun(iki) {
    let grup, karts = [], kamB = [kamYeni(), kamYeni()], geri, bitis, bitisT, bitirildi, t0, pist = null;
    let islak = false, islakBtn = null;

    function islakAyarla(durum) {
      islak = !!durum; pist?.islak(islak ? 1 : 0);
      if (islakBtn) {
        islakBtn.textContent = islak ? "🌧 " + T("Islak") : "☀ " + T("Kuru");
        islakBtn.setAttribute("aria-pressed", islak ? "true" : "false");
        islakBtn.style.background = islak ? "rgba(38,68,96,0.88)" : "rgba(24,28,34,0.78)";
      }
    }

    function islakDugmeKur() {
      if (islakBtn || typeof document === "undefined") return;
      const b = document.createElement("button");
      b.type = "button";
      b.id = "gokart-islak-btn";
      b.style.cssText = "position:fixed;top:calc(64px + env(safe-area-inset-top, 0px));right:calc(66px + env(safe-area-inset-right, 0px));z-index:25;min-height:44px;padding:6px 11px;border-radius:10px;border:1px solid rgba(255,255,255,0.28);color:#f0f4f8;font:600 13px/1.1 sans-serif;cursor:pointer;backdrop-filter:blur(4px);touch-action:manipulation;";
      b.onclick = () => islakAyarla(!islak);
      document.body.appendChild(b);
      islakBtn = b;
      islakAyarla(islak);
    }

    function islakDugmeSil() {
      if (islakBtn && islakBtn.parentNode) islakBtn.parentNode.removeChild(islakBtn);
      islakBtn = null;
    }

    // Arka lastiklerin kaldırdığı su perdesi (ıslak) / toz (pist dışı), turboda egzoz alevi
    function izler(k, dt) {
      const v = Math.abs(k.v); if (v < 2.5) return; const s = Math.sin(k.a), c = Math.cos(k.a), dis = k.mes > YOLW + 0.6, n = (O.grafikDuzeyi?.value ?? 0) >= 2 ? 0.4 : 1, al = Math.min(1, (v - 2.5) / 8);
      for (const y of [-1, 1]) {
        if (Math.random() > dt * 46 * n * (0.35 + al)) continue; const X = k.x + c * y * 0.54 - s * 0.72, Z = k.z - s * y * 0.54 - c * 0.72;
        if (islak) O.par.toz(X, 0.10, Z, 1, dis ? 0x8c8478 : 0xdde6ec, 0.5, 0.15 + al * 0.10, { yog: 0.055 + al * 0.085, buyu: 6, sure: 0.7, vx: s * v * 0.45 + c * y * 0.5, vz: c * v * 0.45 - s * y * 0.5, vy: 0.9 + al * 1.3, yer: 1.1 });
        else if (dis) O.par.toz(X, 0.08, Z, 1, 0x8a7a60, 0.8, 0.22, { yog: 0.34, buyu: 4, sure: 0.9, vx: s * v * 0.3, vz: c * v * 0.3, vy: 0.5 });
        if (islak && Math.random() < 0.5 * al) O.par.ekle(X, 0.12, Z, { tur: 1, renk: 0xe8f0f2, yog: 0.6, boy: 0.015 + Math.random() * 0.02, buyu: 1.2, sure: 0.4, vx: s * v * 0.6 + (Math.random() - 0.5) * 1.4, vy: 1.6 + Math.random() * 1.8, vz: c * v * 0.6 + (Math.random() - 0.5) * 1.4, yer: 9.8, sur: 0.5, sek: 0 });
      }
      if (k.turbo > 0 && Math.random() < dt * 34) { const X = k.x - s * 0.86 - c * 0.20, Z = k.z - c * 0.86 + s * 0.20; O.par.ates(X, 0.30, Z, 0.16, 0.16, { vx: s * v * 0.72, vz: c * v * 0.72, vy: 0.2 }); if (Math.random() < 0.3) O.par.kivilcim(X, 0.28, Z, 2, 0xffa24a, 2.2, 0.02, { vx: s * v * 0.5, vz: c * v * 0.5 }); }
    }

    // Takip kamerası: kartın arkasında, dönüşü biraz gecikmeli izler; hızla ve turboyla hafif geri açılır
    function takip(i, dt, geriM, yuk, ileri, bakY) {
      const k = karts[i], b = kamB[i]; k.ka = k.ka === undefined ? k.a : k.ka + sar(k.a - k.ka) * us(dt, 9); k.kg = (k.kg || 0) + (Math.min(1, Math.abs(k.v) / 14) + (k.turbo > 0 ? 0.6 : 0) - (k.kg || 0)) * us(dt, 3);
      let yak = 9; for (const q of karts) if (q !== k) yak = Math.min(yak, Math.hypot(q.x - b.poz.x, q.z - b.poz.z)); k.kal = (k.kal || 0) + ((yak < 3.4 ? Math.min(1, (3.4 - yak) / 1.8) : 0) - (k.kal || 0)) * us(dt, 4);      // araya rakip girerse kamera üstünden bakar
      const g = geriM + Math.abs(k.v) * 0.2 + k.kg * 0.55 - k.kal * 0.5, h = yuk + k.kal * 0.75 + (Math.sin(O.zaman() * 37) + Math.sin(O.zaman() * 53.7)) * 0.004 * k.kg; b.poz.set(k.x - Math.sin(k.ka) * g, h, k.z - Math.cos(k.ka) * g); b.bak.set(k.x + Math.sin(k.a) * ileri, bakY, k.z + Math.cos(k.a) * ileri);
    }
    function enYakin(k) {
      let bi = k.idx, bd = 1e9; for (let d = -14; d <= 14; d++) { const i = (k.idx + d + N) % N, dx = k.x - YOL[i][0], dz = k.z - YOL[i][1], q = dx * dx + dz * dz; if (q < bd) { bd = q; bi = i; } }
      const fark = bi - k.idx; if (fark < -N / 2) k.tur++; else if (fark > N / 2) k.tur--; k.idx = bi; k.mes = Math.sqrt(bd); k.prog = k.tur * N + k.idx;
      const c = YOL[bi], n = [-TEG[bi][1], TEG[bi][0]]; k.yan = (k.x - c[0]) * n[0] + (k.z - c[1]) * n[1];
    }
    function sahne_(dt) {
      karts.forEach(k => { const y = k.bot ? -1 : 1; k.g.position.set(k.x, 0, k.z); k.g.rotation.y = k.a; k.kart.guncelle(dt, { v: k.v, dir: k.dir * y, sal: k.sal * y, turbo: k.turbo > 0, isl: islak ? 1 : 0 }); izler(k, dt); });
      if (!iki) { takip(0, dt, 4.5, 1.86, 7.4, 0.62); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { takip(0, dt, 4.7, 2.05, 7.0, 0.60); takip(1, dt, 4.7, 2.05, 7.0, 0.60); O.hPoz.set(0, 60, 40); O.hBak.set(0, 0, 0); O.ikiTakip({ x: karts[0].x, z: karts[0].z }, { x: karts[1].x, z: karts[1].z }, { y: 6, geri: 8, ileri: 6, hep: true, bol: true, kameralar: kamB }); }
      pist?.guncelle(dt, kamB[0].poz, geri);
    }
    function siraHesapla() { const l = karts.map((k, i) => i).sort((a, b) => (karts[b].bitti ? 1e6 - karts[b].bitisSn : karts[b].prog) - (karts[a].bitti ? 1e6 - karts[a].bitisSn : karts[a].prog)); l.forEach((id, r) => { karts[id].sira = r + 1; }); }
    function yaz() {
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
        grup = grupYap(); pist = O.pist.alan(grup, { YOL, TEG, YOLW, DUVAR }); karts = []; const n = iki ? 2 : 4;
        for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.kart = O.pist.kart(TAKIM[i]); s.g = s.kart.g; s.bot = !iki && i > 0; grup.add(O.V.onCiz(s.g)); karts.push(s); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); O.susGoster(false); hudSifirla();
        islakDugmeKur();
        islakAyarla(true);
        karts.forEach((k, i) => {
          const gi = N - 4 - Math.floor(i / 2) * 5, yan = (i % 2 ? 1 : -1) * 2.4, c = YOL[gi], t = TEG[gi], nn = [-t[1], t[0]];
          Object.assign(k, { x: c[0] + nn[0] * yan, z: c[1] + nn[1] * yan, a: Math.atan2(t[0], t[1]), y: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, sal: 0, idx: gi, tur: -1, prog: -N + gi, mes: 0, yan, meter: 1, turbo: 0, bitti: false, bitisSn: 0, sira: i + 1, ka: undefined, kg: 0, hiz: 0.9 + i * 0.07 + (O.Z().zor ? 0.08 : O.Z().kolay ? -0.08 : 0), en: { onc: null, e: 0 } });
        });
        const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach(q => { if (q?.kok) q.kok.visible = false; else if (q) q.visible = false; });
        geri = 3.4; bitis = false; bitirildi = false; bitisT = 0; t0 = 0; O.fov(iki?66:60); siraHesapla(); sahne_(0.016); yaz();
      },
      kapat() {
        islakDugmeSil();
        const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach(q => { if (q?.kok) q.kok.visible = true; else if (q) q.visible = true; });
        grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0);
      },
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
          k.sal += (k.dir * Math.min(1, Math.abs(k.v) / 6) - k.sal) * us(dt, 10);
          const eskiTur = k.tur; enYakin(k);
          if (!k.bot && k.tur > eskiTur && k.tur > 0 && k.tur < TUR) O.cal("bayrak", 0.65);
          if (!k.bot && !k.bitti) { const tg = TEG[k.idx], ia = Math.atan2(tg[0], tg[1]), sp = K.sar(ia - k.a); if (Math.abs(sp) > 1.75) k.a += sp * Math.min(1, 2.2 * dt); }      // ters yöne dönülmez: burun geriye dönerse yarış yönüne çekilir
          // Pist kenarı: yoldan taşan kart yumuşakça yola geri itilir ve burnu yarış yönüne çevrilir; duvarda takılmaz, ters dönmez
          if (k.mes > YOLW - 0.4) {
            const c = YOL[k.idx], tg = TEG[k.idx], nx = (k.x - c[0]) / k.mes, nz = (k.z - c[1]) / k.mes, tasma = Math.min(1, (k.mes - (YOLW - 0.4)) / (DUVAR - YOLW + 0.4));
            k.x -= nx * tasma * 7 * dt; k.z -= nz * tasma * 7 * dt;
            if (!k.bot) k.a += K.sar(Math.atan2(tg[0], tg[1]) - k.a) * Math.min(1, (0.6 + tasma * 4) * dt);
            if (k.mes > DUVAR) {
              const f = DUVAR / k.mes; k.x = c[0] + (k.x - c[0]) * f; k.z = c[1] + (k.z - c[1]) * f;
              k.a += K.sar(Math.atan2(tg[0], tg[1]) - k.a) * Math.min(1, 6 * dt);
              // Çizgi film "squish/plop" duvarCarp yerine fiziksel araç/bariyer çarpması (aracCarp)
              if (k.v > 3 && !k.bot && (!k.dvT || O.zaman() - k.dvT > 0.6)) { k.dvT = O.zaman(); O.cal("aracCarp", 0.36); }
              k.v *= Math.exp(-dt * 0.8); if (k.v < 2.5 && !k.bot) k.v = 2.5;
            }
          }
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
      pozAra: true, poz(P, dt, ara) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(karts[i], H, dt || 0.033, ara); }); }
        else girdiOku(karts[0], P, dt || 0.033, ara);
      },
      onizle() {
        this.ac(); geri = 0; const gi = 20; karts.forEach((k, i) => { const j = gi - i * 5 + (i % 2 ? 2 : 0), c = YOL[j], t = TEG[j], nn = [-t[1], t[0]], yan = (i % 2 ? 1.8 : -1.8); k.x = c[0] + nn[0] * yan; k.z = c[1] + nn[1] * yan; k.a = Math.atan2(t[0], t[1]); k.idx = j; k.tur = 0; k.v = 7; k.turbo = i === 0 ? 1 : 0; k.sal = i === 0 ? 0.6 : 0; });
        karts[0].a += 0.12; sahne_(0.05); siraHesapla(); hud("🏁 1/" + TUR);
        if (iki) { const p = karts[0]; kamAyarla(kamB[0], p, 7.5, 3.4, 3.5, 0.6); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      }
    };
  }
  return [oyun(false), oyun(true)];
}
