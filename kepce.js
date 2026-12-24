// Interactive Game — KEPÇE OPERATÖRÜ (1 kişi) ve KEPÇE YARIŞI (2 kişi). Kurallar burada, makineler / saha / toprak santiye.js'te (O.santiye).
// 1 kişi: paletli ekskavatörün kabininden; kol = kova, duvar kazılır, damperliye dökülür.
// 2 kişi: iki tekerlekli yükleyici. Kum tepesi karşı yamacın önünde; herkes kumu kendi köşesine (arkada sol / sağ) taşır. Ok gideceği yeri gösterir.
// Kepçe kum tepesine değince kendiliğinden iner, kum alır; dolu kepçe kendi köşesine gelince kendiliğinden döker. 2 dakikada çok kum taşıyan kazanır. Araçlar diğer oyunlardan %25 yavaş.
import ortakKur from "./yeniOrtak.js";
export default function kepceKur(O) {
  const K = ortakKur(O);
  const { THREE, PI, sinirla } = O;
  const { us, grupYap, oyuncuYeni, girdiOku, surus, kamYeni, kamAyarla, hud, hudSifirla, PZ } = K;
  const T = s => O.t(s), YARI = 32, AD = O.oyuncuAdlari;

  // ---------------- KEPÇE OPERATÖRÜ (1 kişi, v0.31): kabinden FPS paletli ekskavatör ----------------
  // Oyuncu yerinde durur, sağ kolu (görünmüyorsa sol) bomdur: el yana (sağa) açıldıkça üst gövde sağdaki kamyona döner,
  // el yükseldikçe kova yükselir. Kova öndeki toprak duvara değerken el aşağı inerse kova duvarı tırmıklar
  // (duvar ızgarası geri çekilir) ve dolar. Dolu kova kamyonun üstüne gelince kendiliğinden dökülür.
  // Kamyon dolunca hızla gider, uzakta kasasını boşaltır, geri geri gelir: sıradaki tur başlar. Her kamyon ek süre verir.
  function operatorYap() {
    const WZ = 6.4, DUV_Y = 4.8, DUV_X = 6.5, NX = 44, NY = 20, DMAX = 1.9, DOLUM = 0.03;      // duvar yüzü, ızgara, en derin kazı, kazı → kova dolumu
    const S = O.santiye, { LB, LS, LK, BOM, GOZ } = S.EK;      // bom, arm, kova boyları; bom pimi; operatörün gözü (üst gövde yerel; -x kabinden bakınca sağ taraf)
    const KAM = { x: -6.0, z: -1.4, uzak: -50 };      // kamyonun bekleme yeri (kasası kepçenin sağında), boşaltma yeri
    const DUVAR_ACI = 0.62, KAMYON_ACI = 1.3;      // |dönüş| < duvar açısı: duvar bölgesi • dönüş > kamyon açısı: kamyonun üstü (rad)
    const sm = (a, b, x) => { const k = sinirla((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
    let grup, ek, duvar, kamyon, blop, isci, s, sure, skor, skorF, tur, kap, bitti, bitisT, bitirildi, mesaj, mesajT, ekT = 0;

    // ---------- toprak duvar: kazı derinliği ızgarası (görüntüsü santiye.js kaziYuzu) ----------
    function duvarKur(g) {
      const n = NX * NY, taban = new Float32Array(n), agir = new Float32Array(n), kaz = new Float32Array(n), dx = 2 * DUV_X / (NX - 1), dy = DUV_Y / (NY - 1), yuz = S.kaziYuzu(g, { X: DUV_X, Y: DUV_Y, z: WZ, NX, NY });
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; taban[k] = S.kaziTaban(-DUV_X + i * dx, j * dy, DUV_Y); agir[k] = sm(0, 1, Math.min(i, NX - 1 - i) / 4) * sm(0, 1, Math.min(j, NY - 1 - j) / 2.2); }      // kenarlar sabit: yan şevler ve üst düzlükle ek yeri açılmaz
      return {
        kaz, kirli: true, yaz() { yuz.yaz(kaz); this.kirli = false; },
        // yüzeyin geri çekilme miktarı (duvar yerel z) — çift doğrusal ara değer
        yuzey(x, y) {
          const fi = sinirla((x + DUV_X) / dx, 0, NX - 1.001), fj = sinirla(y / dy, 0, NY - 1.001), i = Math.floor(fi), j = Math.floor(fj), u = fi - i, v = fj - j, z = k => taban[k] + kaz[k], k = j * NX + i;
          return (z(k) * (1 - u) + z(k + 1) * u) * (1 - v) + (z(k + NX) * (1 - u) + z(k + NX + 1) * u) * v;
        },
        // kova dişleri (x, y) çevresini m kadar kazır; sökülen toplam derinliği döndürür
        kazi(x, y, m) {
          let top = 0; const i0 = Math.max(0, Math.floor((x + DUV_X - 1.6) / dx)), i1 = Math.min(NX - 1, Math.ceil((x + DUV_X + 1.6) / dx)), j0 = Math.max(0, Math.floor((y - 1.2) / dy)), j1 = Math.min(NY - 1, Math.ceil((y + 1.2) / dy));
          for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
            const k = j * NX + i, xi = -DUV_X + i * dx, yj = j * dy, w = agir[k] * Math.exp(-(((xi - x) / 0.7) ** 2) - (((yj - y) / 0.5) ** 2)); if (w < 0.02) continue;
            const yeni = Math.min(DMAX, kaz[k] + m * w); top += yeni - kaz[k]; kaz[k] = yeni;
          }
          if (top > 0) this.kirli = true; return top;
        },
        sifirla() { kaz.fill(0); this.kirli = true; },
        ortalama() { let t = 0, a = 0; for (let k = 0; k < n; k++) { t += kaz[k] * agir[k]; a += agir[k]; } return t / Math.max(a, 1e-3) / DMAX; }
      };
    }

    // ---------- kinematik: kova ucu hedefinden bom / arm açıları (iki kemik, dirsek yukarı) ----------
    function eklemler(tz, ty, a3) {
      const pz = tz - LK * Math.cos(a3), py = ty - LK * Math.sin(a3);
      let dz = pz - BOM.z, dy = py - BOM.y; const d0 = Math.hypot(dz, dy), d = sinirla(d0, Math.abs(LB - LS) + 0.4, LB + LS - 0.05);
      dz *= d / Math.max(d0, 1e-4); dy *= d / Math.max(d0, 1e-4);
      const a1 = Math.atan2(dy, dz) + Math.acos(sinirla((LB * LB + d * d - LS * LS) / (2 * LB * d), -1, 1));
      const p1z = BOM.z + LB * Math.cos(a1), p1y = BOM.y + LB * Math.sin(a1), a2 = Math.atan2(BOM.y + dy - p1y, BOM.z + dz - p1z);
      const p2z = p1z + LS * Math.cos(a2), p2y = p1y + LS * Math.sin(a2);
      return { a1, a2, a3, p1z, p1y, p2z, p2y, uz: p2z + LK * Math.cos(a3), uy: p2y + LK * Math.sin(a3) };
    }
    // üst gövde yerel noktası → dünya (x, z) (dönüş yalnız y ekseninde)
    const dunyaX = (x, z, yaw) => x * Math.cos(yaw) + z * Math.sin(yaw), dunyaZ = (x, z, yaw) => -x * Math.sin(yaw) + z * Math.cos(yaw), _a = new THREE.Vector3();

    // ---------- kamyon döngüsü ----------
    function kamyonGuncelle(dt) {
      const t = kamyon; t.t += dt;
      if (t.durum === "bekle" && t.yuk >= kap - 0.02 && !blop.aktif()) {
        t.durum = "git"; t.t = 0; t.v = 0; tur++; sure += 20; skorF += 50 * tur;
        mesaj = "🚛 ✔  +20 ⏱"; mesajT = 2.5; O.cal("bolumTamam", 0.8);
        if (duvar.ortalama() > 0.45) { for (let k = 0; k < duvar.kaz.length; k++) duvar.kaz[k] *= 0.35; for (let i = 0; i < 26; i++) O.par.toz(-5 + Math.random() * 10, Math.random() * 3.6, WZ + Math.random(), 1, 0x9a7b58, 1.6, 0.7, { yog: 0.42, sure: 1.8, buyu: 3 }); }      // duvar yüzü göçer: yeni katman kazılır
        duvar.kirli = true;
      }
      if (t.durum === "git") {      // hızla uzaklaşır
        t.v = Math.min(26, t.v + dt * 16); t.zz -= t.v * dt;
        if (t.zz <= KAM.uzak) { t.zz = KAM.uzak; t.durum = "dok"; t.t = 0; t.v = 0; }
      } else if (t.durum === "dok") {      // uzakta kasayı yatırır
        t.kaldir = t.t < 0.5 ? t.t / 0.5 : t.t < 1.0 ? 1 : Math.max(0, 1 - (t.t - 1.0) / 0.4);
        if (t.kaldir > 0.6 && t.yuk > 0) { t.yuk = Math.max(0, t.yuk - dt * kap * 2.5); t.yuk_ = t.yuk; if (Math.random() < 0.6) O.par.toz(KAM.x, 0.8, t.zz + 4.6, 3, 0x9a7b58, 2.4, 0.7, { yog: 0.45, sure: 1.6 }); }      // kasanın arkasından toprak akar
        if (t.t > 1.45) { t.kaldir = 0; t.yuk = t.yuk_ = 0; t.durum = "don"; t.t = 0; }
      } else if (t.durum === "don") {      // boş, geri geri hızla gelir
        const kal = KAM.z - t.zz; t.v = Math.min(24, t.v + dt * 15, kal * 2.4 + 0.8); t.zz += t.v * dt;
        if (t.zz >= KAM.z) { t.zz = KAM.z; t.v = 0; t.durum = "bekle"; O.cal("kamyonFren", 0.6); mesaj = T("Tur") + " " + (tur + 1); mesajT = 1.6; }
      }
      if (t.v > 3) { t.tozT = (t.tozT || 0) - dt; if (t.tozT <= 0) { t.tozT = 0.05; for (const sx of [-0.93, 0.93]) O.par.toz(KAM.x + sx, 0.15, t.zz + (t.durum === "git" ? 2.6 : -2.8), 1, 0x9a7b58, 1.2, 0.5, { yog: Math.min(0.42, t.v * 0.03), sure: 1.5, buyu: 3.4 }); } }      // tekerleklerin kaldırdığı toz
    }

    // ---------- kare güncellemesi: kontrol → kinematik → kazı / dökme ----------
    function isle(dt) {
      { const a = s.donH - s.don, b = s.yukH - s.yuk; s.don += a * O.uyumlu(a, .045, dt, 2.5); s.yuk += b * O.uyumlu(b, .05, dt, 2.5); }      // el sabitken makine titremez, hareket edince elle aynı anda döner
      const yaw = -s.don * PI / 2, sY = Math.sin(yaw), cY = Math.cos(yaw), yaw0 = s.yaw ?? yaw; s.yawV = (s.yawV || 0) + ((yaw - yaw0) / Math.max(dt, 1e-3) - (s.yawV || 0)) * us(dt, 8); s.yaw = yaw;
      const duvarK = 1 - sm(DUVAR_ACI, DUVAR_ACI + 0.3, Math.abs(yaw)), kamK = sm(KAMYON_ACI - 0.35, KAMYON_ACI, -yaw);
      const yH = Math.max(-0.35 + s.yuk * 6.3, 0.25 + 3.9 * (1 - duvarK));      // duvardan ayrılınca kova kamyon kasasının üstünden geçecek kadar yüksekte kalır
      const vy = (yH - s.ty) / Math.max(dt, 1e-3); s.ty = yH; s.vy += (vy - s.vy) * us(dt, 10);
      const inen = s.vy < -0.3;
      // uzanma: duvar bölgesinde dişler duvar yüzünde (inerken içine gömülür, kalkarken geri çekilir); kamyon üstünde kasa ortası
      let tz = 5.4 + 0.5 * kamK;
      if (duvarK > 0) {
        let wz = 6;
        for (let k = 0; k < 2; k++) { const x = dunyaX(BOM.x, wz, yaw); const yuz = yH > DUV_Y - 0.15 ? -0.55 : duvar.yuzey(x, yH) + (inen ? 0.16 : -0.5); wz = (WZ + yuz + BOM.x * sY) / Math.max(cY, 0.3); }
        tz = tz + (wz - tz) * duvarK;
      }
      s.tz += (tz - s.tz) * us(dt, 28);
      // kova açısı: boşken dişler duvara, dolarken kıvrılır, doluyken kapalı taşır, dökerken açılır
      let a3H;
      if (s.dokT > 0) a3H = -1.3;
      else if (s.temas && inen && s.dolu < 1) a3H = -0.25 + s.dolu * 1.5;
      else if (s.dolu > 0.05) a3H = 2.65;
      else a3H = duvarK > 0.5 ? -0.25 : 0.55;
      const a30 = s.a3; s.a3 += (a3H - s.a3) * us(dt, 24);
      const e = eklemler(s.tz, s.ty, s.a3);
      ek.ust.rotation.y = yaw; ek.durus(e);
      // dişlerin dünyadaki yeri
      const ux = dunyaX(BOM.x, e.uz, yaw), uz = dunyaZ(BOM.x, e.uz, yaw), uy = e.uy;
      s.ux = ux; s.uy = uy; s.uz = uz;
      s.temas = duvarK > 0.6 && Math.abs(ux) < DUV_X - 0.4 && uy > 0.05 && uy < DUV_Y - 0.1 && uz >= WZ + duvar.yuzey(ux, uy) - 0.12;
      if (s.temas && inen && s.dolu < 1) {      // tırmıkla: duvar geri çekilir, kova dolar
        const m = 0.55 * -s.vy * dt * (1 - 0.6 * s.dolu), sokulen = duvar.kazi(ux, uy, m);
        s.dolu = Math.min(1, s.dolu + sokulen * DOLUM);
        s.titre = Math.min(1, s.titre + sokulen * 0.08);
        s.kazT -= dt; if (s.kazT <= 0) { s.kazT = 0.22; O.cal("kumKaz", 0.55, 0.85 + Math.random() * 0.25); }
        if (Math.random() < dt * 26) { O.par.toz(ux + (Math.random() - 0.5) * 0.9, uy, uz - 0.25, 1, 0x9a7b58, 0.7, 0.34, { yog: 0.36, sure: 1.3, buyu: 2.8 }); O.par.enkaz(ux + (Math.random() - 0.5) * 0.9, uy, uz - 0.2, 2, 0.9, [0x5a4230, 0x6b5038, 0x4a3626], 0.075); }      // sökülen toz ve kesekler
        if (s.dolu >= 1 && !s.doluCal) { s.doluCal = true; O.cal("kepceDolu", 0.7); }
      }
      if (s.dolu < 0.5) s.doluCal = false;
      // dökme: dolu kova kamyonun kasası üstünde
      s.dokT = Math.max(0, s.dokT - dt);
      const t = kamyon, bekliyor = t.durum === "bekle" && t.yuk < kap - 0.02;
      if (s.dolu > 0.06 && kamK > 0.9 && !s.dokT) {
        if (bekliyor) {
          const kv = ek.kova.getWorldPosition(_a), parca = Math.min(s.dolu, kap - t.yuk), n = 3 + Math.ceil(parca * 6);
          for (let j = 0; j < n; j++) blop.at(kv.x + (Math.random() - 0.5) * 0.5, kv.y - 0.5, kv.z + (Math.random() - 0.5) * 0.4, KAM.x + (Math.random() - 0.5) * 0.9, 1.85, t.zz + 1.0 + (Math.random() - 0.5) * 1.9, parca / n, 0.08 + j * 0.055, t);
          skorF += parca * 15; s.tasinan += parca; s.dolu = 0; s.dokT = 0.6; O.cal("kumDok", 0.7, 0.8);
        } else if (mesajT <= 0) { mesaj = "🚛 " + T("Kamyon yolda"); mesajT = 1.2; }
      }
      s.titre *= Math.exp(-dt * 6);
      ek.kabin.kumanda(-s.yawV * 1.3, (s.tz - tz) * 0.8, (s.a3 - a30) / Math.max(dt, 1e-3) * 0.35, s.vy * 0.28, dt);
      if ((ekT -= dt) <= 0) { ekT = 0.2; ek.kabin.ekranCiz({ dolu: s.dolu, kamyon: t.yuk || 0, kap: kap || 1, devir: Math.min(1, 0.28 + Math.abs(s.vy) * 0.10 + s.titre * 0.5 + Math.abs(s.yawV) * 0.2), sure: Math.max(0, sure || 0) }); }
    }
    function sahne_(dt) {
      const t = kamyon, zm = O.zaman();
      t.g.position.set(KAM.x, (t.v > 1 ? Math.sin(zm * 21) * 0.02 : 0) + (s.dokT > 0 ? Math.sin(zm * 40) * 0.012 * s.dokT : 0) - 0.03, t.zz); t.g.rotation.x = t.durum === "git" ? Math.min(0.02, t.v * 0.002) : 0;
      t.don((t.durum === "don" ? -1 : 1) * t.v * dt); t.kaldir_(t.kaldir || 0); t.yukle(t.yuk_ / kap);
      s.gorDolu += (s.dolu - s.gorDolu) * us(dt, s.dolu < s.gorDolu ? 5 : 14); ek.dolu(s.gorDolu);
      if (duvar.kirli) duvar.yaz();
      isci.guncelle(dt, t.durum === "don" ? 1 : 0);
      blop.ciz();
      // kamera: operatörün gözü, bakış kovayı biraz izler, kazarken sarsılır
      const yaw = ek.ust.rotation.y, tr = s.titre * 0.008;
      O.hPoz.set(dunyaX(GOZ.x, GOZ.z, yaw) + (Math.random() - 0.5) * tr, GOZ.y + (Math.random() - 0.5) * tr + Math.sin(zm * 62) * 0.0006, dunyaZ(GOZ.x, GOZ.z, yaw));
      const bz = 7.5, bx = -0.55, by = 0.9 + 0.42 * sinirla(s.uy, 0, 6);
      O.hBak.set(dunyaX(bx, bz, yaw), by, dunyaZ(bx, bz, yaw));
    }
    function yaz() {
      hud(T("Tur") + " " + (tur + 1) + "   🚛 " + Math.floor(kamyon.yuk * 10) / 10 + "/" + kap + "   ⏱ " + Math.max(0, Math.ceil(sure)) + "   ⛏️ " + Math.round(s.dolu * 100) + "%" + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function bitir_() {
      if (bitirildi) return; bitirildi = true; O.sesDongu("dizelMotor", 0);
      O.bitir(skor, { baslik: T("Süre doldu!"), satir: "🚛 " + tur + "  •  ⛏️ " + Math.round(s.tasinan * 10) / 10 });
    }
    const kucuk = { ru: 0.3, rl: 0.3 };
    const pz = ek => Object.assign({}, PZ.duz, ek);
    return {
      id: "kepce", ad: "Kepçe Operatörü", ikiKisi: false, elSerbest: true, elGerek: true, ayakGerek: false,
      ipucu: "Yerinde dur, sağ kolun kepçedir. Kolunu kaldırıp duvarın önünde aşağı indir: kova duvarı kazır ve dolar. Kolunu sağa aç: kepçe kamyona döner, dolu kova kendiliğinden dökülür. Kamyon dolunca gider, boşaltıp hızla geri gelir",
      ogretici: [
        { tr: "Yerinde dur, sağ kolun kepçedir", a: pz(kucuk), b: pz({ ru: 1.0, rl: 1.4 }), efekt: "🦾🚜", sonuc: "Kolunu kaldırınca kova yükselir" },
        { tr: "Kolunu duvarın önünde hızla aşağı indir", a: pz({ ru: 2.6, rl: 2.6 }), b: pz(kucuk), efekt: "⛏️⬇️", sonuc: "Kova duvarı kazır ve dolar" },
        { tr: "Kolunu sağa aç: kepçe kamyona döner", a: pz({ ru: 0.9, rl: 1.2 }), b: pz({ ru: 1.57, rl: 1.57 }), efekt: "🚜↪️🚛", sonuc: "Dolu kova kamyonun üstünde kendiliğinden dökülür" },
        { tr: "Kamyon dolunca gider, boşaltıp geri gelir", a: pz({ ru: 1.57, rl: 1.57 }), b: pz({ ru: 2.6, rl: 2.6 }), efekt: "🚛💨🔁", sonuc: "Her kamyon ek süre verir" }
      ],
      kur() {
        grup = grupYap(); isci = S.ocak(grup, { X: DUV_X, Y: DUV_Y, z: WZ, kamX: KAM.x }).isci; duvar = duvarKur(grup); ek = S.ekskavator(); grup.add(O.V.onCiz(ek.g)); blop = S.topaklar(grup);
        const t = S.damperli(); t.kaldir_ = t.kaldir; t.kaldir = 0; t.g.rotation.y = PI; grup.add(t.g); kamyon = t;
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        const ch = O.karakter(); O.karakterTak(ch, ek.ust, GOZ.x, 1.95, GOZ.z, 0.55, 0); ch.kok.visible = false;      // operatör kabinde: kendisi görünmez, kamera onun gözü
        const z = O.Z(); kap = z.kolay ? 4 : z.zor ? 6 : 5; sure = z.kolay ? 150 : z.zor ? 100 : 120;
        s = { don: 0.05, donH: 0.05, yuk: 0.75, yukH: 0.75, ty: 4.4, vy: 0, tz: 5.4, a3: 0.55, dolu: 0, gorDolu: 0, dokT: 0, temas: false, titre: 0, kazT: 0, kamT: 0, tasinan: 0, ux: 0, uy: 3, uz: 5 };
        Object.assign(kamyon, { zz: KAM.z, v: 0, t: 0, yuk: 0, yuk_: 0, kaldir: 0, durum: "bekle", sinir: kap });
        duvar.sifirla(); blop.sifirla();
        tur = 0; skor = 0; skorF = 0; bitti = false; bitirildi = false; bitisT = 0; mesaj = ""; mesajT = 0;
        O.fov(70); isle(0.016); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("dizelMotor", 0); },
      bekle(dt) { isle(dt); sahne_(dt); },
      guncelle(dt) {
        if (bitti) { bitisT += dt; sahne_(dt); if (bitisT > 1.8) bitir_(); return 0; }
        sure -= dt; mesajT = Math.max(0, mesajT - dt);
        if (!O.kameraKontrol()) {      // klavye: ←/→ döndür, ↑/↓ kova
          const t = O.tus, d = (t.ArrowRight || t.d ? 1 : 0) - (t.ArrowLeft || t.a ? 1 : 0), u = (t.ArrowUp || t.w ? 1 : 0) - (t.ArrowDown || t.s ? 1 : 0);
          s.donH = sinirla(s.donH + d * dt * 1.6, -0.45, 1.12); s.yukH = sinirla(s.yukH + u * dt * 1.3, 0, 1);
        } else if ((s.kamT -= dt) <= 0) { s.donH = s.don; s.yukH = s.yuk; }      // kol görünmüyor: olduğu yerde durur
        isle(dt); blop.guncelle(dt); kamyonGuncelle(dt);
        O.sesDongu("dizelMotor", 0.5, 0.9 + Math.min(0.4, Math.abs(s.vy) * 0.06 + s.titre * 0.3));      // dizel + hidrolik yük
        skor = Math.round(skorF); if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); O.durumYaz("⏰ " + T("Süre doldu!")); }
        sahne_(dt); if (!bitti) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      pozAra: true, poz(P) {
        const w = P.sag.g > 0.35 ? P.sag : P.sol.g > 0.35 ? P.sol : null; if (!w) return;
        const gen = Math.max(P.tgen || P.gen || 0.2, 0.05), oran = P.oran || 1;
        s.donH = sinirla((w.x - w.sx) / gen / 1.05, -0.45, 1.12);      // bilek omzun önünde: duvar • kol yana açık: kamyon (x ayna: + = oyuncunun sağı)
        s.yukH = sinirla(((w.sy - w.y) / (gen * oran) + 1.5) / 3.0, 0, 1);      // kol yanda aşağı: kova yerde • baş üstünde: en yukarıda
        s.kamT = 0.6;
      },
      onizle() {
        this.ac(); s.donH = s.don = 0.12; s.yukH = s.yuk = 0.42; s.dolu = 0.7; kamyon.yuk = kamyon.yuk_ = 2;
        for (let k = 0; k < 40; k++) duvar.kazi(-1.4 + (k % 8) * 0.35, 0.6 + Math.floor(k / 8) * 0.8, 0.5);
        for (let i = 0; i < 8; i++) { isle(0.05); sahne_(0.05); }
      }
    };
  }

  // ---------------- KEPÇE YARIŞI (2 kişi): iki tekerlekli yükleyici ----------------
  function yarisYap() {
    const S = O.santiye, VKEP = 9.5 * 0.75, KUM = { x: 0, z: -YARI + 9, r: 4.2, b: 1.6 };      // kepçe en yüksek hızı: diğer araçlardan %25 yavaş; kum tepesi
    const RENK = [[0.52, 0.045, 0.030], [0.035, 0.095, 0.36]], KOSE = [{ x: -YARI + 8, z: YARI - 8, r: 5.5, renk: 0xa8321f }, { x: YARI - 8, z: YARI - 8, r: 5.5, renk: 0x1f4f9c }];      // boya; köşeler: soldaki oyuncunun alanı sol arka, sağdakinin sağ arka
    let grup, blop, pl, kep = [], kam = [], tepe, alanlar = [], oklar = [], bitti, bitisT, sure, bitirildi, mesaj, mesajT;

    // Yön oku: yolu gösteren ince, ışıklı çift çizgi
    function okYap(renk) {
      const sek = new THREE.Shape(); [[-0.80, 0.30], [0, 1.10], [0.80, 0.30], [0.80, 0.02], [0, 0.82], [-0.80, 0.02]].forEach(([x, y], i) => i ? sek.lineTo(x, y) : sek.moveTo(x, y)); sek.closePath();
      const geo = new THREE.ShapeGeometry(sek).rotateX(PI / 2), g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: new THREE.Color(renk).multiplyScalar(1.5), transparent: true, opacity: 0.82, side: THREE.DoubleSide, depthWrite: false, fog: false });
      for (const z of [0, 0.62]) { const a = new THREE.Mesh(geo, m); a.position.z = z - 0.7; a.renderOrder = 7; g.add(a); } return g;
    }
    const yakinK = v => Math.floor(v * 10 + 1e-6) / 10;
    function sahne_(dt) {
      const zm = O.zaman();
      pl.forEach((s, i) => {
        const k = kep[i], gaz = Math.min(1, Math.abs(s.v) / VKEP);
        k.g.position.set(s.x, Math.sin(zm * 22 + i) * 0.006 * gaz, s.z); k.g.rotation.set((s.vOn - s.v) * 0.02, s.a, (s.dir || 0) * gaz * 0.018); s.vOn += (s.v - s.vOn) * us(dt || 0.016, 5); k.don(s.v * dt);
        s.dumpA += ((s.bosalt ? 1 : 0) - s.dumpA) * us(dt || 0.016, 8);
        const agiz = s.dolu > 0.03 ? -0.62 : (s.el - 0.45) * -0.5;      // boşken ağız kollara bakar, doluyken kapalı (dökülmez)
        s.agizA += (agiz * s.kepY - s.agizA) * us(dt || 0.016, 8);
        k.durus(s.kepY, s.agizA + s.dumpA * 1.35); s.gorDolu += (s.dolu - s.gorDolu) * us(dt || 0.016, s.dolu < s.gorDolu ? 5 : 14); k.dolu(s.gorDolu); k.surus(s.dir || 0);
        const o = oklar[i], h = s.dolu > 0.3 ? alanlar[i] : KUM, a = Math.atan2(h.x - s.x, h.z - s.z);      // ok: boşken kum tepesine, doluyken kendi köşesine
        o.position.set(s.x, 3.7 + Math.sin(zm * 4 + i) * 0.10, s.z); o.rotation.y = a; o.visible = !bitti && Math.hypot(h.x - s.x, h.z - s.z) > 6;
      });
      const sc = 0.4 + 0.6 * KUM.kum; tepe.scale.set(sc, 0.3 + 0.7 * sc, sc);
      for (const a of alanlar) { const q = Math.min(1.25, 0.01 + Math.sqrt(a.yuk_) * 0.32); a.yigin.visible = a.yuk_ > 0.02; a.yigin.scale.set(q, q, q); }
      blop.ciz();
    }
    function kameralar() {
      pl.forEach((s, i) => kamAyarla(kam[i], s, 9.5 + Math.abs(s.v) * .2, 6.2, 6, 1.0));
      O.hPoz.set((pl[0].x + pl[1].x) / 2, 14, Math.max(pl[0].z, pl[1].z) + 12); O.hBak.set((pl[0].x + pl[1].x) / 2, 0, (pl[0].z + pl[1].z) / 2);
      O.ikiTakip({ x: pl[0].x, z: pl[0].z }, { x: pl[1].x, z: pl[1].z }, { y: 7, geri: 9, ileri: 7, hep: true, bol: true, kameralar: kam });
    }
    function yaz() {
      O.solYaz(AD[0] + " 🏖️ " + yakinK(alanlar[0].yuk)); O.sagYaz(AD[1] + " 🏖️ " + yakinK(alanlar[1].yuk)); hud("⏱ " + Math.max(0, Math.ceil(sure)) + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function bitir_() {
      if (bitirildi) return; bitirildi = true; O.sesDongu("dizelMotor", 0);
      const a = alanlar[0].yuk, b = alanlar[1].yuk, k = Math.abs(a - b) < 0.05 ? -1 : a > b ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🏖️ " + yakinK(a) + "  •  🏖️ " + yakinK(b) });
    }
    // bir kepçe: kum tepesine değince kendiliğinden iner ve kum alır; kendi köşesinin üstünden geçince kendiliğinden döker
    function kepceGuncelle(L, i, dt) {
      const bx = L.x + Math.sin(L.a) * 3.0, bz = L.z + Math.cos(L.a) * 3.0, r = KUM.r * KUM.b, sc = 0.4 + 0.6 * KUM.kum, uz = Math.hypot(bx - KUM.x, bz - KUM.z);
      const kumda = L.dolu < 1 && KUM.kum > 0.08 && uz < r * sc + 1.3, asagi = kumda || L.bosalt;
      L.kepY += ((asagi && !L.bosalt ? 0 : L.bosalt ? 0.62 : 1) - L.kepY) * us(dt, 4);
      if (asagi && L.kepY <= 0.6 && !L.bosalt && L.dolu < 1 && uz < r * sc + 1.1 && KUM.kum > 0.08) {
        const miktar = Math.min(1 - L.dolu, dt * 1.65); L.dolu += miktar; KUM.kum -= miktar * 0.08;
        L.kazT = (L.kazT || 0) - dt; if (L.kazT <= 0) { L.kazT = 0.26; O.cal("kumKaz", 0.45, 0.9 + Math.random() * 0.2); }
        if (L.dolu >= 1) O.cal("kepceDolu", 0.7);
        if (Math.random() < dt * 18) O.par.toz(bx + (Math.random() - 0.5) * 1.4, 0.7, bz + (Math.random() - 0.5) * 1.4, 1, 0xc7ab7c, 1.1, 0.5, { yog: 0.34, sure: 1.2, buyu: 2.8 });
      }
      const a = alanlar[i];
      if (!L.bosalt && L.dolu > 0.05 && !kumda && Math.hypot(bx - a.x, bz - a.z) < a.r * (O.Z().kolay ? 1.25 : O.Z().zor ? 0.82 : 1)) {
        L.bosalt = true; L.kilitT = 0.75; const hx = a.x + (Math.random() - 0.5) * 1.5, hz = a.z + (Math.random() - 0.5) * 1.5, kv = kep[i].kova.getWorldPosition(new THREE.Vector3()), n = 7;
        for (let j = 0; j < n; j++) blop.at(kv.x + Math.sin(L.a) * 0.6 + (Math.random() - 0.5) * 0.8, Math.max(kv.y, 1.7), kv.z + Math.cos(L.a) * 0.6 + (Math.random() - 0.5) * 0.8, hx + (Math.random() - 0.5) * 0.9, 0.25, hz + (Math.random() - 0.5) * 1.2, L.dolu / n, 0.12 + j * 0.07, a);
        L.dolu = 0; O.cal("kumDok", 0.6, 0.8);
      }
      if (L.bosalt) { L.kilitT -= dt; L.v *= Math.exp(-dt * 2); if (L.kilitT <= 0) L.bosalt = false; }      // dökerken biraz yavaşlar (üstünden geçerken döker, kilitlenmez)
      if (Math.abs(L.v) > 1.6) { L.tozT = (L.tozT || 0) - dt; if (L.tozT <= 0) { L.tozT = 0.07; for (const sx of [-0.68, 0.68]) O.par.toz(L.x - Math.sin(L.a) * 1.3 + Math.cos(L.a) * sx, 0.12, L.z - Math.cos(L.a) * 1.3 - Math.sin(L.a) * sx, 1, 0xa88a66, 0.7, 0.32, { yog: Math.min(0.30, Math.abs(L.v) * 0.045), sure: 1.3, buyu: 3.2 }); } }
    }
    return {
      id: "kepce2", esi: "kepce", ad: "Kepçe Yarışı", ikiKisi: true, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: "İkiniz de kepçe sürersiniz. Kepçeyi ortadaki kum tepesine daldırın: kum kendiliğinden alınır. Kendi köşenizin üstünden geçin: kum kendiliğinden dökülür. Ok gideceğiniz yeri gösterir. 2 dakikada çok kum taşıyan kazanır",
      ogretici: [
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🚜💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Yumruklarını direksiyon gibi tut ve çevir", a: PZ.direL, b: PZ.direR, efekt: "🚜↪️", sonuc: "" },
        { tr: "Kepçeyi kum tepesine daldır: kum alınır", a: PZ.direL, b: PZ.direR, efekt: "🚜⛏️🏖️", sonuc: "Ok gideceğin yeri gösterir" },
        { tr: "Kendi köşenin üstünden geç: kum dökülür", a: PZ.direL, b: PZ.direR, efekt: "🚜🏖️✨", sonuc: "2 dakikada çok kum taşıyan kazanır" }
      ],
      kur() {
        grup = grupYap(); S.saha(grup, { YARI, kose: KOSE, kum: KUM }); blop = S.topaklar(grup, { enCok: 30, mat: S.kumM, toz: 0xc7ab7c });
        tepe = S.tepe3(KUM.r * KUM.b * 1.08, 4.1, S.kumM, 2); tepe.position.set(KUM.x, 0, KUM.z); grup.add(tepe);
        alanlar = KOSE.map((k, i) => { const y = S.tepe3(3.0, 1.55, S.kumM, 6 + i, 16, 48); y.position.set(k.x, 0, k.z); y.scale.setScalar(0.01); grup.add(y); return { x: k.x, z: k.z, r: k.r, yuk: 0, yuk_: 0, yigin: y }; });
        oklar = [okYap(0xe07a5c), okYap(0x6fa8e0)]; oklar.forEach(o => grup.add(o));
        pl = [0, 1].map(i => oyuncuYeni(i)); kam = pl.map(() => kamYeni()); kep = pl.map((s, i) => { const k = S.yukleyici({ renk: RENK[i], surucu: "insanIsci" }); grup.add(k.g); return k; });
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        pl.forEach((s, i) => Object.assign(s, { x: i ? 12 : -12, z: 16, a: PI, v: 0, vOn: 0, don: 0, el: 0, elH: 0, dolu: 0, gorDolu: 0, bosalt: false, dumpA: 0, kamT: 0, kepY: 1, agizA: 0, kilitT: 0, en: { onc: null, e: 0 } }));
        blop.sifirla(); KUM.kum = 1; alanlar.forEach(a => { a.yuk = a.yuk_ = 0; });
        sure = 120; bitti = false; bitirildi = false; bitisT = 0; mesaj = ""; mesajT = 0;
        O.fov(62); sahne_(0.016); kameralar(); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("dizelMotor", 0); },
      bekle(dt) { sahne_(dt); kameralar(); },
      guncelle(dt) {
        if (bitti) { bitisT += dt; sahne_(dt); kameralar(); if (bitisT > 1.8) bitir_(); return 0; }
        sure -= dt; mesajT = Math.max(0, mesajT - dt);
        pl.forEach(s => { surus(s, dt, { vmax: VKEP, don: 1.6 }, true); K.alanKay(s, YARI - 2.4, YARI - 2.4, dt); });
        { const dx = pl[1].x - pl[0].x, dz = pl[1].z - pl[0].z, d = Math.hypot(dx, dz) || 1, mn = 3.6; if (d < mn) { const it = (mn - d) / 2; pl[0].x -= dx / d * it; pl[0].z -= dz / d * it; pl[1].x += dx / d * it; pl[1].z += dz / d * it; if (Math.abs(pl[0].v) + Math.abs(pl[1].v) > 2.5 && (!pl[0].acT || O.zaman() - pl[0].acT > 0.5)) { pl[0].acT = O.zaman(); O.cal("aracCarp", 0.5); } } }
        KUM.kum = Math.min(1, KUM.kum + dt * 0.03);
        pl.forEach((s, i) => kepceGuncelle(s, i, dt)); blop.guncelle(dt);
        O.sesDongu("dizelMotor", 0.5, 0.88 + Math.abs(pl[0].v) * 0.035);
        if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); O.durumYaz("⏰ " + T("Süre doldu!")); }
        sahne_(dt); kameralar(); if (!bitti) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      pozAra: true, poz(P, dt, ara) { O.ikiP().forEach((H, i) => { if (H.var) girdiOku(pl[i], H, dt || 0.033, ara); }); },
      onizle() {
        this.ac(); const L = pl[0], Pp = pl[1]; L.x = -6; L.z = -10; L.a = PI * 1.1; L.el = L.elH = 0.85; L.dolu = 1; Pp.x = 14; Pp.z = 20; Pp.a = PI * 0.3; Pp.dolu = 1; alanlar[0].yuk = alanlar[0].yuk_ = 3; alanlar[1].yuk = alanlar[1].yuk_ = 2;
        for (let i = 0; i < 6; i++) sahne_(0.05); kameralar();
      }
    };
  }
  return [operatorYap(), yarisYap()];
}
