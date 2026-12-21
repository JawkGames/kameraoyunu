import { dekorRast, dekorMalzeme, sirtlar } from "./manzara-dekoru.js";
// Interactive Game — KUNG FU
// Dojo avlusunda oyuncak, sırtı bize dönük durur; kollarımız VE bacaklarımız ona aynen yansır (vucut.js).
// Ninja oyuncaklar soldan, sağdan ve önden gelir: zıplayan ninjayı yumrukla (önden geleni kroşe ya da iki kol yukarı), yuvarlanan ninjayı tekmele,
// uçan dev yıldıza (shuriken) eğilerek kaç. Her düşmanın üstünde hangi hareketin gerektiği yazar.
// Düşmanlar, işaretler ve efektler tek veri tabanlı sistemle havuzdan yönetilir (oyun sırasında yeni nesne yok).
import efektYap from "./efekt.js";
import vucutKur from "./vucut.js";
export default function kungfuKur(O, Y) {
  const { Z, THREE, R, PI, p, kure, sil, koni, kapsul, simit, yKutu, mPlastik, mBoya, mParlak, rast, sinirla, yaklas } = O;
  const { Pz, us, ag, grupYap, kalp } = Y;
  const T = s => O.t(s);
  let avluDoku;
  const FX = efektYap(O), V = vucutKur(O, Y);
  const S = 1.5, UZAT = 1.2, DERIN = 0.75;      // oyuncak ölçeği, kol uzatma, vuruşta derinlik toleransı

  // ---------------------------------- DÜŞMAN TÜRLERİ (tek tablo) ----------------------------------
  //  hareket: hangi hareketle yenilir (işaret), y: saldırı yüksekliği (oyuncak boyuna oranla), r: vuruş yarıçapı
  const TUR = {
    zipla: { hareket: "yumruk", y: 0.95, r: 0.42, hiz: 4.2, puan: 20, oran: 0.45 },
    yuvarlan: { hareket: "tekme", y: 0.23, r: 0.36, hiz: 4.6, puan: 25, oran: 0.33 },
    yildiz: { hareket: "egil", y: 1.65, r: 0.4, hiz: 7.5, puan: 15, oran: 0.22 }
  };
  const ILK_SIRA = ["zipla", "yuvarlan", "zipla", "yildiz"];
  const ISARET = { yumruk: "👊", tekme: "🦵", egil: "⬇️" };

  // ---------------------------------- MODELLER (tamamı kodla) ----------------------------------
  function ninja(renk) {      // ayakta, uçan tekme duruşu: yuvarlak siyah gövde, yüz şeridi, kızgın kaşlar, uçuşan atkı
    return O.birlestir([
      p(kure(18), 0x24222e, 0, 0.62, 0, 0, 0, 0, 0.3, 0.36, 0.26), p(sil(16), renk, 0, 0.5, 0, 0, 0, 0, 0.305, 0.07, 0.265),
      p(kure(20), 0x24222e, 0, 1.12, 0, 0, 0, 0, 0.3, 0.29, 0.28), p(yKutu(0.42, 0.13, 0.1, 0.05), 0xa9806a, 0, 1.14, 0.22),
      p(kure(6), 0x111111, -0.075, 1.14, 0.31, 0, 0, 0, 0.022), p(kure(6), 0x111111, 0.085, 1.14, 0.31, 0, 0, 0, 0.022),
      p(sil(16), renk, 0, 1.28, 0, 0, 0, 0, 0.31, 0.07, 0.29), p(kapsul(0.04, 0.4), renk, 0.05, 1.3, -0.4, 1.2, 0.2, 0), p(kapsul(0.04, 0.32), renk, -0.05, 1.22, -0.36, 1.4, -0.2, 0),
      p(kapsul(0.08, 0.24), 0x24222e, -0.34, 0.8, 0.12, 0.9, 0, 0.7), p(kure(10), 0xa9806a, -0.5, 0.92, 0.3, 0, 0, 0, 0.08),      // öne uzanan yumruk
      p(kapsul(0.08, 0.22), 0x24222e, 0.34, 0.72, -0.05, 0, 0, -1.0), p(kure(10), 0xa9806a, 0.52, 0.6, -0.05, 0, 0, 0, 0.075),
      p(kapsul(0.09, 0.26), 0x24222e, -0.14, 0.28, 0.12, 1.1, 0, 0.2), p(kapsul(0.09, 0.26), 0x24222e, 0.16, 0.24, -0.05, -0.3, 0, -0.2),
      p(kure(12), 0x384453, -0.25, 0.82, 0.19, 0, 0, -0.2, 0.13, 0.12, 0.095),
      p(kure(12), 0x384453, 0.25, 0.81, 0.17, 0, 0, 0.2, 0.13, 0.12, 0.095),
      p(yKutu(0.12, 0.12, 0.045, 0.024), 0xf3bf63, 0.015, 0.51, 0.261),
      p(yKutu(0.07, 0.35, 0.05, 0.018), renk, 0.09, 0.37, 0.224, 0, 0, 0.28),
      p(yKutu(0.14, 0.08, 0.2, 0.03), renk, -0.16, 0.16, 0.38), p(yKutu(0.14, 0.08, 0.2, 0.03), renk, 0.18, 0.04, -0.12)
    ]);
  }
  // Yerden yuvarlanan engel: ahşap fıçı (nesne.js ficiL), ekseni x, merkezi orijinde (yuvarlanma dönüşü için)
  function yuvarlakNinja() { const l = []; O.N.ficiL(l, 0, -0.8 * 0.36 * 1.14, 0, 0.8, 0x6e4a2c, true); return O.birlestir(l); }
  function yildizGeo() {      // çelik shuriken: dört kollu, ortası delik
    const l = [p(sil(20), 0x9aa3b2, 0, 0, 0, PI / 2, 0, 0, 0.16, 0.06, 0.16), p(sil(16), 0x3a3a44, 0, 0, 0, PI / 2, 0, 0, 0.07, 0.07, 0.07)];
    for (let i = 0; i < 4; i++) l.push(p(koni(4), i % 2 ? 0xc9d1dc : 0xaab3bf, Math.cos(i * PI / 2) * 0.26, Math.sin(i * PI / 2) * 0.26, 0, 0, 0, i * PI / 2 - PI / 2, 0.13, 0.36, 0.04));
    return O.birlestir(l);
  }
  function bandGeo() {      // oyuncağın kırmızı alın bandı ve arkada uçuşan iki ucu
    return O.birlestir([p(simit(0.33, 0.035, PI * 2, 28), R.kirmizi, 0, 0, 0, PI / 2, 0, 0, 1, 1, 0.9), p(kapsul(0.03, 0.22), R.kirmizi, 0.06, -0.05, 0.38, 1.2, 0, 0.3), p(kapsul(0.03, 0.18), R.kirmizi, -0.06, -0.08, 0.36, 1.3, 0, -0.3), p(kure(8), 0xd93a48, 0, 0, 0.31, 0, 0, 0, 0.06)]);
  }

  // ---------------------------------- OYUN ----------------------------------
  function kungfu() {
    let grup, o, dusmanlar = [], isaretMat = {}, can, skor, seri, sure, sayac, ilk, bitti, band, fener = [];
    const tmp = new THREE.Vector3();

    function dusmanAl(tur) {
      let e = dusmanlar.find(d => d.tur === tur && !d.aktif);
      if (!e) {
        const m = new THREE.Mesh(tur === "yildiz" ? geo.yildiz : tur === "yuvarlan" ? geo.top[rast(3)] : geo.ninja[rast(3)], tur === "yildiz" ? mBoya : mPlastik); m.castShadow = true; grup.add(m);
        const isaret = new THREE.Sprite(isaretMat[TUR[tur].hareket]); isaret.scale.setScalar(0.62); grup.add(isaret);
        e = { tur, m, isaret, aktif: false }; dusmanlar.push(e);
      }
      return e;
    }
    // Yön: 0 sol, 1 sağ, 2 ön. Saldırı noktası oyuncağın o yanında, kolun / bacağın yetişeceği yerde
    function dusmanGonder() {
      const zor = Math.min(1, sure * Z().rampa / 220), aktifSay = dusmanlar.filter(d => d.aktif && (d.durum === "gel" || d.durum === "saldir")).length;
      if (aktifSay >= 2 + Math.round(zor * 2)) return;
      let tur = ilk < ILK_SIRA.length ? ILK_SIRA[ilk++] : null;
      if (!tur) { let r = Math.random(); for (const t in TUR) { r -= TUR[t].oran; if (r <= 0) { tur = t; break; } } tur = tur || "zipla"; }
      const TR_ = TUR[tur], e = dusmanAl(tur);
      let yon = tur === "yildiz" ? 2 : rast(3);
      if (dusmanlar.some(d => d.aktif && d !== e && d.yonu === yon && d.durum !== "ucus")) yon = (yon + 1 + rast(2)) % 3;      // aynı yönden üst üste gelmesin
      const ax = yon === 0 ? -0.95 : yon === 1 ? 0.95 : 0, az = yon === 2 ? -1.0 : -0.35;
      const hx = o.x + ax * S, hy = TR_.y * S, hz = az * S;
      const bx = yon === 0 ? hx - 10 : yon === 1 ? hx + 10 : hx, bz = yon === 2 ? -14 : hz;
      Object.assign(e, { aktif: true, durum: "gel", yonu: yon, hx, hy, hz, x: bx, y: tur === "zipla" ? 0 : hy, z: bz, x0: bx, z0: bz, t: 0, T: Math.hypot(hx - bx, hz - bz) / (TR_.hiz * Z().hiz * (1 + 0.45 * zor)),
        pencere: Math.max(0.75, (1.6 - 0.7 * zor)) / Z().hiz, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, wx: 0, wy: 0, wz: 0, vurT: 0 });
      e.m.visible = e.isaret.visible = true; e.m.scale.setScalar(tur === "yildiz" ? 1.3 : 0.95);
      e.ry = yon === 0 ? PI / 2 : yon === 1 ? -PI / 2 : 0;
      if (tur === "yildiz") O.cal("kungfuSavur", 0.5, 0.8);
    }
    const kapatD = e => { e.aktif = false; e.m.visible = e.isaret.visible = false; };
    function vur(e, u) {
      const TR_ = TUR[e.tur], hiz = u.v.length(), dogru = (TR_.hareket === "yumruk") === u.el;
      const yon = hiz > 1.2 ? tmp.copy(u.v).divideScalar(hiz) : tmp.set(e.x - o.x, 0.3, e.z - 0.2).normalize();
      yon.y = Math.max(yon.y, 0) + 0.45; yon.normalize();
      const g = 9 + Math.min(8, hiz * 0.7);
      e.durum = "ucus"; e.t = 0; e.vx = yon.x * g; e.vy = yon.y * g + 2; e.vz = yon.z * g - 2; e.wx = (Math.random() - 0.5) * 16; e.wy = (Math.random() - 0.5) * 16; e.wz = (Math.random() - 0.5) * 16; e.isaret.visible = false;
      seri++; const puan = TR_.puan + (dogru ? 10 : 0) + Math.min(seri, 10) * 2; skor += puan; skorYaz();
      O.cal(u.el ? "yumruk" : "tekme", 0.95, 0.95 + Math.random() * 0.1); O.sarsinti(0.12);
      FX.halka(e.x, Math.max(0.05, e.y), e.z, 0.35, 0.35); FX.ates(u.p.x, u.p.y, u.p.z, 0.3, 0.16); O.parAt(u.p.x, u.p.y, u.p.z, 14, 0xffd23f, 5, 0.11);
      FX.parcaAt(e.x, e.y + 0.4, e.z, 6, 3, [0x6e4a2c, 0x34363a, 0x2a2826], 0.06);
      O.durumYaz((dogru ? "💥 " + T("Pat!") : "👍 " + T("Güzel!")) + " +" + puan + (seri > 2 ? "  🔥" + seri : ""));
    }
    function vuruldum(e, yazi) {
      can--; seri = 0; O.flas(); O.sarsinti(0.35); O.cal("kosuCarp", 0.9); O.durumYaz(yazi); skorYaz();
      FX.duman(o.x, 1.3 * S, 0.2, 0.6, 0.9, 0, 0.55);
      if (can <= 0 && !bitti) {
        bitti = true; O.cal("kaybet");
        setTimeout(() => { if (grup.visible) O.bitir(skor, { baslik: "Ninjalar kazandı!", satir: T("En uzun seri") + ": " + enSeri }); }, 1200);
      }
    }
    let enSeri = 0;
    const skorYaz = () => { enSeri = Math.max(enSeri, seri); O.solYaz(String(skor)); O.sagYaz(kalp(can)); };
    // Uzuv çarpışması: el / ön kol / ayak dünyadaki konumlarıyla (dokunmak yeter; ayakta biraz hız gerekir)
    // Önden gelen ninja derinlik ister; onun için ek yollar: zıplayana yandan kroşe ya da iki kolu birden kaldırmak, yuvarlanana hızlı her tekme
    function ondenBak(e) {
      if (e.yonu !== 2 || !(e.durum === "saldir" || (e.durum === "gel" && e.t > e.T * 0.6))) return false;
      if (e.tur === "zipla") {
        if (o.kolVur > 0) { o.kolVur = 0; vur(e, o.uz[1]); return true; }
        for (const u of o.uz) if (u.el && Math.abs(u.v.x) > 3.2 && u.p.y > 0.6 * S && Math.abs(u.p.x - e.x) < 1.2 * S) { vur(e, u); return true; }
      } else for (const u of o.uz) if (!u.el && u.v.length() > 2.2 && Math.abs(u.p.x - e.x) < 1.2 * S) { vur(e, u); return true; }
      return false;
    }
    function carpismaBak(e) {
      if (e.tur === "yildiz" || (e.durum !== "gel" && e.durum !== "saldir")) return;
      if (ondenBak(e)) return;
      const TR_ = TUR[e.tur], cy = e.tur === "zipla" ? e.y + 0.75 * 0.95 : e.y;
      for (const u of o.uz) {
        if (!u.el && u.v.length() < 1.4) continue;
        const r = TR_.r + (u.el ? 0.26 : 0.24) * S * 0.6, dz = Math.max(0, Math.abs(u.p.z - e.z) - DERIN);
        if (Math.hypot(u.p.x - e.x, u.p.y - cy) < r && dz < r) { vur(e, u); return; }
      }
    }
    function dusmanGuncelle(e, dt) {
      const TR_ = TUR[e.tur]; e.t += dt;
      if (e.durum === "gel") {
        const f = Math.min(1, e.t / e.T);
        e.x = yaklas(e.x0, e.hx, f); e.z = yaklas(e.z0, e.hz, f);
        if (e.tur === "zipla") { e.y = f < 0.55 ? Math.abs(Math.sin(e.t * 9)) * 0.25 : (e.hy - 0.7) * Math.sin(((f - 0.55) / 0.45) * PI / 2) + Math.sin(((f - 0.55) / 0.45) * PI) * 1.1; e.rx = f > 0.55 ? -0.4 : 0; }
        else if (e.tur === "yuvarlan") { e.y = e.hy; e.rx += dt * 12 * (e.yonu === 2 ? 1 : 0); e.rz += dt * 12 * (e.yonu === 0 ? -1 : e.yonu === 1 ? 1 : 0); }
        else { e.y = e.hy; e.rz += dt * 18; }
        if (f >= 1) {
          if (e.tur === "yildiz") {      // yıldız oyuncağın başına ulaştı: eğildiysen ya da kenara kaçtıysan üstünden geçer
            const kacti = o.cokY < -0.07 || Math.abs(o.x - e.hx) > 0.7 * S;
            if (kacti) { seri++; skor += TR_.puan + Math.min(seri, 10) * 2; skorYaz(); O.durumYaz("🙇 " + T("Kaçtın!") + " +" + TR_.puan); O.cal("savur", 0.8); }
            else vuruldum(e, "⭐ " + T("Eğilmeliydin!"));
            e.durum = "gec"; e.t = 0; e.isaret.visible = false;
          } else { e.durum = "saldir"; e.t = 0; }
        }
      } else if (e.durum === "saldir") {      // oyuncağın yanında kısa süre bekler (vurma penceresi), sonra saldırır
        if (e.tur === "zipla") { e.y = e.hy - 0.7 + Math.sin(e.t * 6) * 0.08; e.rx = -0.3 + Math.sin(e.t * 12) * 0.1; }
        if (e.t > e.pencere) {
          vuruldum(e, (e.tur === "zipla" ? "👊 " + T("Yumruk yedin!") : "🦵 " + T("Ayağına çarptı!")));
          e.durum = "ucus"; e.t = 0; e.vx = (e.x - o.x) * 3; e.vy = 5; e.vz = 3; e.wx = 6; e.isaret.visible = false;
        }
      } else if (e.durum === "gec") {      // yıldız ileri uçmaya devam eder
        e.z += TR_.hiz * dt; e.rz += dt * 18; if (e.t > 1.2) kapatD(e);
      } else if (e.durum === "ucus") {
        e.vy -= 14 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; e.rx += e.wx * dt; e.ry += e.wy * dt; e.rz += e.wz * dt;
        if (e.y < 0 && e.vy < 0) { FX.duman(e.x, 0.2, e.z, 0.5, 0.8, 0, 0.5, 0xd8b884); kapatD(e); }
        if (e.t > 2) kapatD(e);
      }
      e.m.position.set(e.x, e.y, e.z);
      if (e.tur === "yildiz") e.m.rotation.set(PI / 2, e.rz, 0, "YXZ");
      else e.m.rotation.set(e.rx, e.ry, e.rz, "XYZ");
      if (e.isaret.visible) { e.isaret.position.set(e.x, (e.tur === "yuvarlan" ? 0.9 : e.tur === "yildiz" ? e.y + 0.75 : e.y + 1.75), e.z); e.isaret.material.opacity = 0.75 + Math.sin(O.zaman() * 10) * 0.25; }
    }
    function sahne_(dt) {
      V.oyuncuCiz(o, dt); FX.guncelle(dt);
      for (const f of fener) f.rotation.z = Math.sin(O.zaman() * 1.6 + f.userData.f) * 0.08;
      O.hPoz.set(0.4 + o.x * 0.3, 4.4, 6.8); O.hBak.set(o.x * 0.4, 1.4, -6);
    }
    const geo = {};
    function sahneKur() {
      grup = grupYap(); FX.kur(grup, { duman: 30, parca: 70, ates: 10 });
      geo.ninja = [ninja(0x7a2a26), ninja(0x3a3f4a), ninja(0x5a4a2e)]; geo.top = [yuvarlakNinja(), yuvarlakNinja(), yuvarlakNinja()]; geo.yildiz = yildizGeo();
      for (const h in ISARET) {      // hareket işaretleri: beyaz daire içinde emoji
        isaretMat[h] = new THREE.SpriteMaterial({ map: O.dokuYap(128, 128, (c, w, hh) => {
          c.fillStyle = "rgba(255,255,255,.92)"; c.beginPath(); c.arc(w / 2, hh / 2, 58, 0, 7); c.fill(); c.lineWidth = 8; c.strokeStyle = h === "egil" ? "#3a86ff" : h === "tekme" ? "#ff8a2a" : "#ff4756"; c.stroke();
          c.font = "70px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(ISARET[h], w / 2, hh / 2 + 4);
        }), transparent: true, depthWrite: false });
      }
      const l = [], kaya = [], KIR = 0x814331, KOYU = 0x382d27;
      const dekor = dekorRast(401982);
      // Avlu: taş kenarlı ahşap platform, kırmızı direkler, kiremit çatılı arka köşk, torii kapısı, gong
      l.push(p(yKutu(13.2, 0.27, 11.2, 0.07), 0x464454, 0, -0.113, -3.5));
      const tahtalar = [];
      for (let i = 0; i < 18; i++) for (let j = 0; j < 3; j++) {
        const z = 1.72 - i * 0.612;
        tahtalar.push(p(yKutu(4.28, 0.052, 0.596, 0.013),
          [0x947555, 0xac8965, 0x876c52, 0x9d7957][(i + j * 3) % 4], (j - 1) * 4.32, 0.046, z));
      }
      const tahtaMalzeme = dekorMalzeme(O,"tahta",.042);
      const doseme = new THREE.Mesh(O.birlestir(tahtalar,true), tahtaMalzeme);
      doseme.receiveShadow = true; grup.add(doseme);
      for (const x of [-6.54, 6.54]) for (let i = 0; i < 14; i++) {
        l.push(p(yKutu(0.34, 0.14, 0.77, 0.043), i % 2 ? 0x6d7280 : 0x858990, x, 0.025, 1.55 - i * 0.8));
      }
      for (const s of [-1, 1]) for (const z of [1.5, -4, -9.5]) l.push(p(sil(14), KIR, s * 6.2, 1.9, z, 0, 0, 0, 0.22, 3.8, 0.22), p(sil(14), KOYU, s * 6.2, 0.1, z, 0, 0, 0, 0.32, 0.2, 0.32));
      for (const s of [-1, 1]) l.push(p(yKutu(0.3, 0.3, 12, 0.04), KIR, s * 6.2, 3.8, -4), p(yKutu(1.6, 0.12, 12.6, 0.04), KOYU, s * 6.7, 4.0, -4, 0, 0, s * 0.35));
      const KZ = -14;
      l.push(p(yKutu(10, 2.6, 0.4, 0.05), 0xbdb29b, 0, 1.3, KZ), p(yKutu(10.4, 0.25, 0.5, 0.04), KIR, 0, 2.7, KZ), p(yKutu(12, 0.35, 3.4, 0.08), KOYU, 0, 3.15, KZ + 0.3, 0.12, 0, 0));
      for (let i = -4; i <= 4; i++) l.push(p(yKutu(0.06, 2.5, 0.42, 0.01), KOYU, i * 1.15, 1.3, KZ + 0.02));
      for (let j = 0; j < 3; j++) l.push(p(yKutu(10, 0.05, 0.42, 0.01), KOYU, 0, 0.4 + j * 0.85, KZ + 0.02));
      l.push(p(sil(14), KIR, -3.6, 2.8, KZ - 6, 0, 0, 0, 0.3, 5.6, 0.3), p(sil(14), KIR, 3.6, 2.8, KZ - 6, 0, 0, 0, 0.3, 5.6, 0.3), p(yKutu(9.6, 0.42, 0.5, 0.08), KIR, 0, 5.5, KZ - 6, 0, 0, 0), p(yKutu(10.6, 0.3, 0.6, 0.08), KOYU, 0, 5.85, KZ - 6), p(yKutu(7.6, 0.28, 0.35, 0.05), KIR, 0, 4.7, KZ - 6));
      l.push(p(sil(8), KOYU, -4.8, 1.3, -10.5, 0, 0, 0, 0.07, 2.6, 0.07), p(sil(8), KOYU, -3.2, 1.3, -10.5, 0, 0, 0, 0.07, 2.6, 0.07), p(sil(8), KOYU, -4, 2.55, -10.5, 0, 0, PI / 2, 0.06, 1.7, 0.06),
        p(sil(28), 0xd9a13a, -4, 1.65, -10.45, PI / 2, 0, 0, 0.62, 0.08, 0.62), p(sil(28), 0xe8b84a, -4, 1.65, -10.4, PI / 2, 0, 0, 0.36, 0.06, 0.36));      // gong
      // Antrenman kuklaları (dekor), taş fenerler, kiraz ağaçları, dağlar
      for (const [x, z] of [[4.3, -10.2], [5.2, -7.8]]) l.push(p(sil(10), 0x8a5a2a, x, 0.8, z, 0, 0, 0, 0.16, 1.6, 0.16), p(sil(8), 0x8a5a2a, x, 1.3, z, 0, 0, PI / 2, 0.06, 0.9, 0.06), p(sil(8), 0x8a5a2a, x, 1.0, z, PI / 2, 0, 0, 0.06, 0.7, 0.06), p(kure(10), 0x8a5a2a, x, 1.8, z, 0, 0, 0, 0.2));
      for (const s of [-1, 1]) for (const z of [-1.5, -7]) l.push(p(yKutu(0.5, 0.15, 0.5, 0.04), 0xa0a4ae, s * 7.4, 0.08, z), p(sil(8), 0xa0a4ae, s * 7.4, 0.55, z, 0, 0, 0, 0.12, 0.8, 0.12), p(yKutu(0.55, 0.45, 0.55, 0.06), 0xa0a4ae, s * 7.4, 1.15, z), p(koni(4), 0x8a8e98, s * 7.4, 1.6, z, 0, PI / 4, 0, 0.6, 0.4, 0.6), p(yKutu(0.3, 0.22, 0.57, 0.02), 0xfff1a8, s * 7.4, 1.15, z));
      // Eğimli odun çatısına fayans saçakları; açık aralıkta taş, yosun ve orman silüeti.
      for (let i=0; i<34; i++) {
        const x=-5.76+i*.35, z=KZ+1.85;
        l.push(p(sil(7), i%3?0x4c4a43:0x686156, x,3.18,z,PI/2-.08,0,0,.085,.64,.073));
      }
      const agaclar = [], cicekTonu = {
        0x2a4022:0x514e4b, 0x324b27:0x705b5c, 0x3b552b:0x897074,
        0x44602f:0x9e8283, 0x4f6a34:0xb79a96, 0x4c6633:0xaf908f
      };
      for (const [x,z,b] of [[-8.7,-6,1.25],[8.3,-9,1.35],[-7.3,-16,1.45],[8.6,-18,1.47],[-12,-25,1.85],[13,-28,1.83]]) {
        const l = [];
        O.cevre.yaprakAgacParca(l,x,z,b);
        for (const parca of l) {
          if (cicekTonu[parca.renk] !== undefined) parca.renk = cicekTonu[parca.renk];
          agaclar.push(parca);
        }
      }
      for (let j=0;j<38;j++) {
        const x=(j%2?-1:1)*(6.7+dekor()*4.5), z=2-dekor()*21, b=.13+dekor()*.42;
        kaya.push(p(O.N.kayaGeo,[0x646b58,0x747768,0x555d50][j%3],x,b*.33,z,0,j,0,b,b*.46,b*.81));
      }
      sirtlar(THREE,grup,[
        { z:-104,en:179,tepe:36,renk:0x909d9e,faz:.57 },
        { z:-67,en:135,tepe:25,renk:0x6e8281,faz:2.14 },
        { z:-42,en:107,tepe:14,renk:0x42584d,faz:1.19 }
      ],13901);
      const cephe = new THREE.Mesh(O.birlestir(l,true),dekorMalzeme(O,"tahta",.06));
      cephe.castShadow = cephe.receiveShadow = true;
      const bahce = new THREE.Mesh(O.birlestir(kaya,true),dekorMalzeme(O,"tas",.046));
      bahce.receiveShadow = true;
      grup.add(cephe,bahce,ag(agaclar,false,O.cevre.dogal));
      // Kapağın endüstriyel antrenman bölümü: mat çelik pencere kafesi, tuğla bölme, deri torbalar.
      const gym=[], cam=[], tas=[], deri=[];
      for(const s of [-1,1]){
        const x=s*5.76;
        for(let i=0;i<4;i++){
          const z=1.1-i*2.75;
          gym.push(p(yKutu(.19,5.1,.18,.018),0x353a3d,x,2.55,z));
          tas.push(p(yKutu(.21,1.02,2.62,.02),0x8e7769,x,0.51,z-1.37));
          for(const y of [1.28,2.6,3.46])gym.push(p(yKutu(.10,.105,2.72,.013),0x41494b,x,y,z-1.37));
          if(i<3){
            cam.push(p(yKutu(.031,1.91,2.50,.009),0x627980,x,2.35,z-1.37));
            for(const dz of [-.66,.0,.66])gym.push(p(yKutu(.086,2.19,.039,.01),0x3c4243,x-s*.04,2.32,z-1.37+dz));
          }
        }
        // Elde görünen ekipmana değil, yalnızca salonun boş yan şeridine yerleşir.
        for(const z of [-2.5,-7.15]){
          const xx=s*4.58;
          deri.push(p(yKutu(.69,1.63,.62,.235),0x694b3c,xx,1.96,z));
          for(const y of [1.36,2.57])deri.push(p(yKutu(.706,.062,.638,.024),0x896353,xx,y,z));
          for(const dx of [-.20,.20]){
            for(let j=0;j<8;j++){
              const Y=2.75+j*.107;
              gym.push(p(O.simit(.038,.008,PI*2,8),0x5d5f61,xx+dx*(1-j*.090),Y,z,0,(j%2)*PI/2));
            }
          }
        }
      }
      const hangarCam=new THREE.MeshStandardMaterial({vertexColors:true,color:0xadcae1,metalness:.1,roughness:.42});
      const gymMat=dekorMalzeme(O,"tas",.043);
      const deriMat=dekorMalzeme(O,"tahta",.024);deriMat.roughness=.83;
      grup.add(ag(gym,false,O.cevre.dogal),ag(cam,false,hangarCam),
        new THREE.Mesh(O.birlestir(tas,true),gymMat),new THREE.Mesh(O.birlestir(deri,true),deriMat));
      // asılı kâğıt fenerler (kendi ışığıyla parlar, hafifçe sallanır)
      for (const s of [-1, 1]) for (const z of [1.5, -4, -9.5]) {
        const f = new THREE.Group(); f.position.set(s * 5.6, 3.65, z); f.userData.f = z + s;
        f.add(new THREE.Mesh(O.birlestir([p(sil(6), KOYU, 0, -0.2, 0, 0, 0, 0, 0.01, 0.4, 0.01), p(sil(10), KOYU, 0, -0.42, 0, 0, 0, 0, 0.16, 0.05, 0.16), p(sil(10), KOYU, 0, -1.02, 0, 0, 0, 0, 0.16, 0.05, 0.16)]), mPlastik));
        f.add(new THREE.Mesh(O.birlestir([p(kure(14), 0xe59e59, 0, -0.72, 0, 0, 0, 0, 0.3, 0.32, 0.3)]), mParlak));
        if (z < 0 && s > 0) {
          const sicak = new THREE.PointLight(0xffb472, 7.2, 5.8, 2);
          sicak.position.y = -.74; f.add(sicak);
        }
        grup.add(f); fener.push(f);
      }
      band = new THREE.Mesh(bandGeo(), mBoya); band.position.set(0, 0.12, 0);
    }
    return {
      id: "kungfu", ad: "Ninja Dövüşü", elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: "Zıplayan ninjaya yumruk, yuvarlanan ninjaya tekme! Uçan yıldıza eğilerek kaç",
      ogretici: [
        { tr: "👊 işaretli ninjaya yumruk at", a: Pz("duz"), b: Pz("duz", { ru: 1.5, rl: 1.5 }), efekt: "👊💥", sonuc: "Ninja uçup gider" },
        { tr: "🦵 işaretli yuvarlanan ninjaya tekme at", a: { yan: true, kol: 0.3 }, b: { yan: true, kol: -0.4, bacak: 1.4, egim: -0.15 }, efekt: "🦵💥", sonuc: "" },
        { tr: "Önden gelen ninjaya yandan kroşe at ya da iki kolunu birden kaldır", a: Pz("duz"), b: Pz("yukari"), efekt: "🙌💥", sonuc: "" },
        { tr: "⬇️ işaretinde dizlerini bük, eğil", a: Pz("duz"), b: Pz("yanaAsagi", { cok: 0.85, bas: 0.2 }), efekt: "🙇⭐", sonuc: "Yıldız başının üstünden geçer" },
        { tr: "Yana adım at: karakter de yürür", a: Pz("onde", { x: -0.3 }), b: Pz("onde", { x: 0.3 }), efekt: "↔️", sonuc: "Seriler ekstra puan verir" }
      ],
      kur() { sahneKur(); },
      ac() {
        grup.visible = true; FX.sifirla();
        O.zeminHarita(avluDoku ||= O.dokuYap(256,256,(c,w,h)=>{
          const r=dekorRast(66719);
          c.fillStyle="#686451"; c.fillRect(0,0,w,h);
          for (let j=0;j<2400;j++) {
            c.fillStyle=j%3?"rgba(42,47,36,.27)":"rgba(166,153,122,.41)";
            c.beginPath(); c.ellipse(r()*w,r()*h,.65+r()*2.2,.4+r()*1.4,r()*PI,0,PI*2); c.fill();
          }
        },7,10), .97);
        const k = O.karakter(); O.karakterTak(k, grup, 0, 0, 0, S, 0); k.bas.add(band); k.solOmuz.scale.setScalar(UZAT); k.sagOmuz.scale.setScalar(UZAT);
        o = V.oyuncuYap(k, 0, S, { kayMax: 2.4, xMax: 3.6 });
        dusmanlar.forEach(kapatD);
        can = Z().kolay ? 7 : 5; skor = 0; seri = 0; enSeri = 0; sure = 0; sayac = 1.4; ilk = 0; bitti = false;
        skorYaz(); O.fov(58); sahne_(0.001);
      },
      kapat() { grup.visible = false; O.zeminHarita(null); band.removeFromParent(); V.sifirla(O.karakter()); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        sure += dt;
        if (!O.kameraKontrol()) {      // fare / dokunma: işaretçiye en yakın kol uzanır; ok tuşları kaydırır; aşağı ok eğilir
          const yariY = 6.8 * Math.tan(29 * PI / 180), px = o.x + (O.isaretci.x - 0.5) * 2 * yariY * O.kamera.aspect, py = 1.4 + (0.5 - O.isaretci.y) * 2 * yariY;
          V.isaretciKol(o, px, py, S);
          o.kayX = sinirla(o.kayX + ((O.tus.ArrowRight ? 1 : 0) - (O.tus.ArrowLeft ? 1 : 0)) * dt * 2.5, -2.4, 2.4); o.cok = O.tus.ArrowDown ? -0.3 : 0;
        }
        if (!bitti) { sayac -= dt; if (sayac <= 0) { dusmanGonder(); const zor = Math.min(1, sure * Z().rampa / 220); sayac = (2.4 - 1.15 * zor) / Z().yogun; } }
        sahne_(dt);
        if (o.kolVur > 0) o.kolVur -= dt;
        for (const e of dusmanlar) if (e.aktif) { dusmanGuncelle(e, dt); if (e.aktif && !bitti) carpismaBak(e); }
        return 0;
      },
      tus(k) { if (k === " " || k === "ArrowUp") this.dokun(); },
      dokun() {      // dokunma: en yakın yerdeki ninjaya tekme
        if (O.kameraKontrol()) return; o.tekmeT = 0.45;
        const e = dusmanlar.find(d => d.aktif && d.tur === "yuvarlan" && (d.durum === "saldir" || (d.durum === "gel" && d.t > d.T * 0.7)));
        if (e) setTimeout(() => { if (e.aktif && e.durum !== "ucus") vur(e, o.uz[3]); }, 180);
      },
      poz(P) {
        V.vucutOku(P, o);
        const a = O.elYuk(P, P.sol), b = O.elYuk(P, P.sag), yuk = a !== null && b !== null && a > 0.7 && b > 0.7;      // iki kol birden yukarı: önden geleni vurur
        if (yuk && !o.kolYuk) o.kolVur = 0.35; o.kolYuk = yuk ? true : (a === null || b === null || a < 0.4 || b < 0.4) ? false : o.kolYuk;
      },
      onizle() {
        this.ac(); o.var = true; o.hR.a = o.hR.ab = o.kR.a = o.kR.ab = 1.55; o.hL.a = o.kL.a = -0.5; o.hL.ab = o.kL.ab = 0.9;
        o.bL.gor = true; o.bL.za = o.lL.za = -0.9; o.bL.xa = o.lL.xa = 0.4;
        for (const [tur, x, y, z, ry] of [["zipla", 1.75, 0.75, -0.4, -PI / 2], ["yuvarlan", -1.6, 0.36, -0.4, 0], ["zipla", -0.4, 1.0, -4, 0], ["yildiz", 1.2, 2.3, -6, 0]]) {
          const e = dusmanAl(tur); Object.assign(e, { aktif: true, durum: "saldir", x, y, z, hx: x, hy: y, hz: z, t: 0, pencere: 99, rx: 0, ry, rz: 0.3 });
          e.m.visible = e.isaret.visible = true; e.m.scale.setScalar(tur === "yildiz" ? 1.3 : 0.95); e.m.position.set(x, y, z);
          if (tur === "yildiz") e.m.rotation.set(PI / 2, ry, 0, "YXZ");
          else e.m.rotation.set(0, ry, 0.3, "XYZ");
          e.isaret.position.set(x, tur === "yuvarlan" ? 0.9 : y + 1.75, z);
        }
        FX.halka(1.6, 1.8, -0.4, 0.4, 0.35); O.parAt(1.5, 1.9, -0.3, 14, 0xffd23f, 5, 0.11);
        sahne_(0.001);
      }
    };
  }
  return [kungfu()];
}
