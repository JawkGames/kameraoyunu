// Interactive Game — ek oyunlar: Oyuncak Yarış, Gazlı Motor, Boks Ringi, Dans Pisti, Kır Geç.
// Hepsi index.html'deki ortak motoru (O) kullanır: aynı çizici, aynı oyuncak karakterler, aynı hareket algılama.
// Her oyun: kur (bir kez), ac (sıfırla+göster), kapat, guncelle(dt), bekle(dt), poz(P, dt), onizle (ana ekran resmi).
import yarisIkili from "./ikili.js";
import cevreKur from "./cevre.js";
export default function oyunlariKur(O) {
  const { Z, THREE, sahne, R, PI, p, birlestir, kure, sil, koni, kapsul, simit, yKutu, mPlastik, mBoya, mCam, mDokuma, mGoz, mParlak, mMetal, mCelik, rast, sinirla, yaklas, D } = O;
  const C = O.cevre || (O.cevre = cevreKur(O));
  const ag = (parcalar, golge = true, m = mPlastik) => { const a = new THREE.Mesh(birlestir(parcalar), m); a.castShadow = golge; a.receiveShadow = true; return a; };
  const us = (dt, k) => 1 - Math.exp(-dt * k);
  const olu = (v, e) => Math.abs(v) < e ? 0 : (v - Math.sign(v) * e) / (1 - e);
  const kalp = n => "❤️".repeat(Math.max(0, n));
  // Ortak elmas listesinde gezer: kosul 1 dönerse toplanır, 2 dönerse silinir
  function elmasTopla(kosul) {
    const l = O.elmasListe(); let n = 0;
    for (let i = l.length - 1; i >= 0; i--) {
      const s = kosul(l[i]);
      if (s) { if (s === 1) { n++; O.parAt(l[i].x, l[i].y, l[i].z, 5, 0x9defff, 3.2, 0.09); } l[i] = l[l.length - 1]; l.pop(); }
    }
    if (n) { O.cal("elmas", 0.6); O.elmasAl(n); }
    return n;
  }
  // Yolda toplanan can: tamir çantası (takimCantasi modeli)
  const KALP_ARALIK = 500, KALP_MAKS = 5;

  // ===================================================================================================
  //  OYUNCAK YARIŞ ve GAZLI MOTOR — karşıya giden yol; direksiyon yumuşak (şerit atlamalı değil)
  // ===================================================================================================
  // Yol, çevre ve araçlar: yol.js. Araba otoyolda (akşam), motor şehir caddesinde (gündüz).
  const VURGU = [undefined, 0x0b3aa8];      // oyuncu araçlarının boya rengi (P1: arabanın kırmızısı / motorun özgün sarısı)
  const gercekYol = (ebeveyn, YARI, SERIT, araba) => O.yol.kur(ebeveyn, { YARI, SERIT, tur: araba ? "otoyol" : "cadde" });
  // Yol trafiği (araba ve motor, 1P ve 2P): ad → sıklık. Ağır araçların çarpışma kutusu modelin ölçüsünden gelir.
  const TRAFIK_TUR = { sedan: 3, hatch: 3, van: 2, cip: 2, kupe: 2, kombi: 1.5, sedanE: 1.5, pikap: 1.5, kompakt: 1.5, ambulans: .4, kamyon: 1.3, tir: 1, otobus: .7, otobus2: .6 };
  const trafikGeo = yol => Object.fromEntries(Object.keys(TRAFIK_TUR).map(ad => [ad, () => yol().filo.al(ad)]));      // yol(): gercekYol sonucu (araçlar onun filosundan)
  const TRAFIK_TOPLAM = Object.values(TRAFIK_TUR).reduce((t, w) => t + w, 0);
  const trafikSec = () => { let r = Math.random() * TRAFIK_TOPLAM; for (const ad in TRAFIK_TUR) if ((r -= TRAFIK_TUR[ad]) <= 0) return ad; return "sedan"; };
  // Çarpışma: aracın yarı eni/boyu + oyuncu aracının payı (araba daha geniş, motor dar)
  const AGIR = { kamyon: [1.22, 3.45], tir: [1.32, 8.2], otobus: [1.28, 5.7], otobus2: [1.25, 5.4] };
  const trafikKutu = (geo, ad, araba) => { const u = AGIR[ad]; return u ? { bx: u[0] + (araba ? 0.6 : 0.15), bz: u[1] + (araba ? 0.8 : 0.5) } : { bx: araba ? 1.55 : 1.1, bz: araba ? 2.6 : 2.3 }; };

  function yolOyunu(tur) {
    const araba = tur === "araba";
    const SERIT = araba ? [-3.6, -1.2, 1.2, 3.6] : [-2.6, 0, 2.6], YARI = araba ? 4.8 : 3.9, H0 = araba ? 15 : 19, H1 = araba ? 32 : 38;
    const TRAFIK = 5;       // trafiğin kendi hızı: hepsi aynı, böylece arkadan gelen dalga öndekine yetişip üç şeridi kapatamaz
    let grup, aracG, aracKiz, aracErkek, yolGorsel, geo, trafik = [], x, direksiyon, hedefDir, hiz, sure, mesafe, can, dokunulmaz, sonraki, elmasSay;
    let kalpAg, kalpVar = false, kalpX = 0, kalpZ = 0, sonrakiKalp = KALP_ARALIK;   // sadece araba: her 500 puanda yolda bir kalp
    const UZAK = -200, havuz = {};      // araçlar sisin içinde doğar, gözün önünde belirmez
    const al = ad => { const h = havuz[ad] || (havuz[ad] = []); let m = h.pop(); if (!m) { m = O.nesneKopya(geo[ad]); grup.add(m); } m.visible = true; return m; };
    const birak = t => { t.ag.visible = false; t.ag.rotation.set(0, 0, 0); havuz[t.ad].push(t.ag); };
    function ekle(ad, sx, z, h) {
      const m = al(ad); m.position.set(sx, 0, z);
      trafik.push({ ag: m, ad, x: sx, z, hiz: h, ...trafikKutu(geo, ad, araba) });
    }
    function dalga(z) {
      // Her dalgada en az bir şerit (bos) hep açık; kolayda tek araç gelir
      const bos = rast(SERIT.length), n = Z().kolay ? 1 : 1 + (Math.random() < (Z().zor ? 0.55 : 0.45) ? 1 : 0), dolu = new Set();
      while (dolu.size < n) { const s = rast(SERIT.length); if (s !== bos) dolu.add(s); }
      for (const s of dolu) ekle(trafikSec(), SERIT[s], z, TRAFIK);
      for (let k = 0; k < 5; k++) O.elmasEkle(SERIT[bos], 0.9, z + 10 - k * 2.4);
    }
    const skor = () => Math.floor(mesafe / 2) + elmasSay * O.ELMAS_PUAN;
    // Her 500 puanda yola bir kalp çıkar (önceki alınmadıysa o tur atlanır); alınca +1 can, en fazla KALP_MAKS
    function kalpGuncelle(dt, adim) {
      while (skor() >= sonrakiKalp) {
        if (!kalpVar) {
          const bos = SERIT.filter(sx => !trafik.some(t => t.x === sx && Math.abs(t.z + 70) < 12)), kaynak = bos.length ? bos : SERIT;
          kalpX = kaynak[rast(kaynak.length)]; kalpZ = -70; kalpVar = true; kalpAg.visible = true;
        }
        sonrakiKalp += KALP_ARALIK;
      }
      if (!kalpVar) return;
      kalpZ += adim - TRAFIK * dt;
      kalpAg.position.set(kalpX, 1.15 + Math.sin(O.zaman() * 4) * 0.12, kalpZ); kalpAg.rotation.y += dt * 2.6;
      if (Math.abs(kalpZ) < 1.7 && Math.abs(kalpX - x) < 1.5) {
        kalpVar = false; kalpAg.visible = false;
        if (can < KALP_MAKS) { can++; O.sagYaz(kalp(can)); }
        O.cal("kalp", 1); O.par.kivilcim(kalpX, 1.1, kalpZ, 14, 0xffc070, 4, .05);
      } else if (kalpZ > 12) { kalpVar = false; kalpAg.visible = false; }
    }
    function yerlestir() {
      const k = O.karakter(), t = O.zaman(), vib = Math.sin(t * 30) * 0.012;
      const yaw = araba ? -direksiyon * 0.2 : -direksiyon * 0.14;
      const roll = araba ? -direksiyon * 0.04 : -direksiyon * 0.34;
      aracG.position.set(x, vib, 0);
      aracG.rotation.set(0, yaw, roll);
      if (dokunulmaz > 0) O.yol.sarsil(aracG, dokunulmaz / 1.6, t, x, araba ? 2.1 : -.4);
      O.durusSifir(D);
      if (araba) {
        D.lUst = D.rUst = 1.45; D.lAlt = D.rAlt = -1.3; D.lKolX = 1.15 - direksiyon * 0.4; D.rKolX = 1.15 + direksiyon * 0.4; D.lDirX = D.rDirX = 0.35; D.lKolZ = 0.12; D.rKolZ = -0.12; D.basY = -direksiyon * 0.25;
        O.hPoz.set(x * .83, 2.02, 5.85); O.hBak.set(x * .60, 1.01, -8);
      } else {
        D.govdeX = -0.5; D.basX = 0.4; D.lUst = D.rUst = 1.0; D.lAlt = D.rAlt = -1.55; D.lKolX = D.rKolX = 1.2; D.lDirX = D.rDirX = 0.2; D.lKolZ = -0.2; D.rKolZ = 0.2; k.solKalca.rotation.z = -0.38; k.sagKalca.rotation.z = 0.38;
        // FPS: motorun üstünde sele hizasında göz, rüzgarlık/gösterge/gidon ve eller alt görüşte
        const eyeY = 1.50, eyeX = x - Math.sin(roll) * eyeY * 0.88, eyeH = Math.cos(roll) * eyeY + vib;
        O.hPoz.set(eyeX, eyeH, 0.16);
        O.hBak.set(eyeX - Math.sin(yaw) * 14, .92, -14);
      }
    }
    return {
      id: tur, ad: araba ? "Araba Yarışı" : "Motosiklet", elSerbest: true, elGerek: true,
      ipucu: araba ? "Yumruklarını direksiyon gibi tut ve çevir" : "Gidonu tut, vücudunu sağa-sola yatır",
      kur() {
        grup = new THREE.Group(); sahne.add(grup);
        yolGorsel = gercekYol(grup, YARI, SERIT, araba);
        geo = trafikGeo(() => yolGorsel);
        aracG = new THREE.Group(); grup.add(aracG);
        aracKiz = araba ? O.yol.superOto(VURGU[0]) : O.yol.motorYap(VURGU[0]);
        aracErkek = aracKiz;
        aracG.add(O.V.onCiz(aracKiz));
        if (araba) { kalpAg = O.V.kopya("takimCantasi", { olcek: 1.5 }); kalpAg.visible = false; grup.add(kalpAg); }
      },
      ac() {
        grup.visible = true; yolGorsel.ac();
        for (const t of trafik) birak(t); trafik = []; O.elmasListe().length = 0;
        x = 0; direksiyon = hedefDir = 0; hiz = H0; sure = 0; mesafe = 0; can = 3; dokunulmaz = 0; elmasSay = 0; sonraki = 0;
        kalpVar = false; sonrakiKalp = KALP_ARALIK; if (kalpAg) kalpAg.visible = false;
        const kr = O.karakter(), erk = kr.tip === "erkek";
        
        O.karakterTak(kr, aracG, 0, araba ? -0.05 : 0.4, araba ? 0.25 : 0.3, araba ? 0.8 : 0.85);
        for (let z = -50; z > UZAK; z -= 34) dalga(z);
        O.solYaz("0"); O.sagYaz(kalp(3)); O.fov(araba ? 60 : 70); if (araba) O.kamHiz(14); yerlestir();
      },
      kapat() { grup.visible = false; if (kalpAg) kalpAg.visible = false; yolGorsel.kapat(); for (const t of trafik) birak(t); trafik = []; O.elmasListe().length = 0; },
      bekle() { dokunulmaz = 0; yerlestir(); },
      guncelle(dt) {
        const zr = Z(); sure += dt; const zor = Math.min(1, sure / 480); hiz = (H0 + (H1 - H0) * zor);
        const adim = hiz * dt; mesafe += adim; O.yol.tekerDon(aracKiz, -adim);
        O.sesDongu(araba ? "arabaMotor" : "motorMotor", 0.45, 0.85 + 0.45 * sinirla((hiz - H0) / (H1 - H0), 0, 1));
        if (!O.kameraKontrol()) { hedefDir = (O.tus.ArrowRight ? 1 : 0) - (O.tus.ArrowLeft ? 1 : 0); if (O.isaretci.basili) hedefDir = sinirla((O.isaretci.x - 0.5) * 3, -1, 1); }
        direksiyon += (hedefDir - direksiyon) * us(dt, 28);
        x = sinirla(x + direksiyon * (araba ? 7.5 : 8.5) * dt, -YARI + 0.9, YARI - 0.9);
        if (dokunulmaz > 0) dokunulmaz -= dt;
        if (mesafe >= sonraki) { dalga(UZAK); sonraki = mesafe + hiz * (2.1 - zor * 0.9) / zr.yogun; }
        for (let i = trafik.length - 1; i >= 0; i--) {
          const t = trafik[i]; t.z += (hiz - t.hiz) * dt; t.ag.position.z = t.z;
          let sil_ = t.z > 14;
          if (O.yol.savrul(t, dt)) { /* savruluyor: bir daha çarpmaz */ }
          else if (dokunulmaz <= 0 && Math.abs(t.z) < t.bz && Math.abs(t.x - x) < t.bx) {
            can--; dokunulmaz = 1.6; O.yol.carp(t, x); O.cal("kaza"); O.sarsinti(0.4); O.flas(); O.parAt(x, 0.9, -1, 14, 0xffe066, 5, 0.13); O.sagYaz(kalp(can));
            if (can <= 0) { O.cal("kaybet"); O.bitir(skor(), { baslik: "Kaza!", satir: "💎 " + elmasSay }); return 0; }
          }
          if (sil_) { birak(t); trafik[i] = trafik[trafik.length - 1]; trafik.pop(); }
        }
        elmasSay += elmasTopla(e => { e.z += adim - TRAFIK * dt; return Math.abs(e.z) < 1.4 && Math.abs(e.x - x) < 1.2 ? 1 : e.z > 10 ? 2 : 0; });
        if (araba) kalpGuncelle(dt, adim);
        yolGorsel.kaydir(adim);
        yerlestir(); O.fov((araba ? 60 : 70) + zor * 8); O.solYaz(String(skor()));
        return adim;
      },
      pozAra: true, poz(P) {
        const elVar = P.sol.g > 0.4 && P.sag.g > 0.4, has = O.has();
        const direk = elVar ? Math.atan2(P.sag.y - P.sol.y, (P.sag.x - P.sol.x) * P.oran) : 0;   // iki yumruğun çizgisi = direksiyon açısı
        const egri = (v, olum, us_) => { const d = sinirla(olu(v * has, olum), -1, 1); return Math.sign(d) * Math.pow(Math.abs(d), us_); };   // ortada ince, uçta tam
        if (araba) { if (elVar) hedefDir = O.direksiyon(P); return; }      // ortak direksiyon
        // Motor: omuz eğimi (yatış) ağırlıklı; küçük oynamalar sayılmaz (geniş ölü bölge, yumuşak eğri)
        hedefDir = O.yatis(P);      // motor: sağa sola yatmak yeter (ortak)
      },
      onizle() { this.ac(); dalga(-17); x = SERIT[1]; direksiyon = 0.35; yerlestir(); for (const t of trafik) t.ag.position.z = t.z; }
    };
  }

  // ===================================================================================================
  //  BOKS RİNGİ — ağır boks torbası çalışması: torba zincirle asılı gerçek sarkaç gibi salınır.
  //  Vuruşun yönü (sol/sağ kroşe, yukarıdan, aparkat) torbayı o yöne iter, savurma hızı tepkinin gücünü verir.
  //  Parlayan hedef bandına vurmak iki kat puan. Süre bitince oyun biter. Yeterince vurunca (isi) oyun ringe çağırır: taç pozu → boks-ring.js rakipleri.
  // ===================================================================================================
  function boks() {
    const PIVOT_Y = 3.55, TORBA_Y = 1.5, TORBA_R = 0.27, ZINCIR = PIVOT_Y - TORBA_Y, G_L = 9.8 / ZINCIR;      // salon.js ile aynı ölçüler
    const KAM = [0, 1.66, 1.34], DIN_Z = 0.80, VURUS_SN = 0.32, TEMAS_U = 0.46;      // göz, eldivenlerin bekleme derinliği, bir yumruğun süresi ve temas anı (oran)
    // Vuruş türü → torbaya itiş yönü (x: yana, z: geriye), yükseklik, dönme (kroşe torbayı döndürür); ara: yumruğun geçtiği yer [yana, yükseklik, öne], yon: temasta gidiş yönü, dn: bilek dönüşü
    const VURUS = {
      krose: { y: 1.74, it: [1, 0.35], don: 1, ara: [0.60, 1.74, 0.58], yon: [-1, 0, -0.45], dn: 0.2 },
      govde: { y: 1.24, it: [0.8, 0.55], don: 0.7, ara: [0.54, 1.10, 0.62], yon: [-0.9, 0.22, -0.55], dn: 0.5 },
      ust: { y: 1.82, it: [0.15, 1], don: 0.2, ara: [0.44, 1.92, 0.52], yon: [-0.30, -0.24, -1], dn: 0.1 },
      aparkat: { y: 1.3, it: [0.1, 0.9], don: 0.1, ara: [0.24, 0.96, 0.60], yon: [-0.1, 0.9, -0.75], dn: 2.5 }
    };
    const M0 = new THREE.Vector3(), ISI_VURUS = 14, KAYIT = "ig_boksSira";      // M0: oyuncunun durduğu yerin kayması (torba 0, ring YER) • ısınma için gereken orta sertlikte vuruş
    let RG, isi = 0, lean = 0, gardEl = 0, grup, SL, salin, torba, goc = 0, sars = 0, sure, skor, vurusSay, enGuclu, sonGuc, hedef, hedefT, kombo, komboT, bitti;
    const yeniEl = x => ({ hazir: true, t: 0, tur: "krose", x, y: 1.45, var: false, px: 0, py: 0, vx: 0, vy: 0, ustT: -9, altT: -9, guc: 0, temas: false });
    const el = [yeniEl(-0.34), yeniEl(0.34)];
    let ustSira = 0;
    const S = { ax: 0, az: 0, wx: 0, wz: 0, ry: 0, wy: 0 };      // sarkaç açıları / hızları; goc: torbanın göçme derinliği, sars: bakış sarsıntısı
    const merkez = new THREE.Vector3(), tmp = new THREE.Vector3(), ey = new THREE.Vector3(), ea = new THREE.Vector3(), eh = new THREE.Vector3(), yd = new THREE.Vector3(), yh = new THREE.Vector3(), SIFIR = new THREE.Vector3(), YUK = new THREE.Vector3(0, 1, 0), ZEK = new THREE.Vector3(0, 0, 1), mL = new THREE.Matrix4(), qr = new THREE.Quaternion(), tmpQ = new THREE.Quaternion();
    function torbaMerkez(y) {       // torbanın verilen yükseklikteki eksen noktası (salınım dahil)
      const d = PIVOT_Y - y;
      return merkez.set(Math.sin(S.az) * d, PIVOT_Y - d * Math.cos(S.ax) * Math.cos(S.az), -Math.sin(S.ax) * d);
    }
    function yumruk(i, tur, guc = 0.6) {
      if (bitti || el[i].t > 0 || RG.acik && !RG.dovus) return; if (RG.dovus) RG.yumrukBasladi(tur);
      const e = el[i]; e.t = VURUS_SN; e.tur = tur; e.guc = sinirla(guc, 0.15, 1); e.temas = false; O.cal("savur", 0.25 + 0.3 * e.guc, 0.92 + Math.random() * 0.16);
    }
    // Temas anı: torbaya itiş, dönme, ezilme, ses, toz ve puan
    function temas(i) {
      const e = el[i], v = VURUS[e.tur], yon = i ? -1 : 1, g = e.guc;      // sol el sağa iter (+x), sağ el sola
      if (RG.acik) return ringTemas(i, e, g);
      const k = (0.9 + 2.6 * g) / ZINCIR;
      S.wz += yon * v.it[0] * k * (e.tur === "krose" || e.tur === "govde" ? 1 : 0.25);
      S.wx += v.it[1] * k * 0.9;
      S.wy += yon * v.don * (2 + 5 * g);
      sars = Math.max(sars, g);
      const p0 = torbaMerkez(v.y);
      temasNoktasi(i, tmp); goc = 0.045 + 0.075 * g; torba.updateMatrixWorld(true); torba.worldToLocal(eh.copy(tmp)); SL.u.uVur.value.set(eh.x, eh.y, eh.z, goc);
      O.cal("torbaVur", 0.5 + 0.5 * g, 0.92 + 0.16 * (1 - g)); O.par.toz(tmp.x - yd.x * 0.05, tmp.y, tmp.z - yd.z * 0.05, 3 + Math.round(5 * g), 0xc9bda8, 0.9 + 1.2 * g, 0.03 + 0.02 * g, { yog: 0.16, sure: 0.8, buyu: 3.4 });
      if (g > 0.75) { O.sarsinti(0.12 * g); O.cal("metalCarp", 0.18 * g, 0.7); }
      const bant = hedef === (v.y > TORBA_Y + 0.1 ? "ust" : "alt");
      kombo = komboT > 0 ? kombo + 1 : 1; komboT = 1.1;
      const puan = Math.round((10 + 40 * g) * (bant ? 2 : 1) * (1 + Math.min(kombo - 1, 5) * 0.1));
      skor += puan; vurusSay++; sonGuc = Math.round(g * 100); enGuclu = Math.max(enGuclu, sonGuc);
      if (bant) { O.cal("elmas", 0.35, 1.4); hedefDegis(); }
      isi = Math.min(1, isi + (0.55 + 0.9 * g) / ISI_VURUS); if (isi >= 1) RG.iste();
    }
    function ringTemas(i, e, g) {
      const s = RG.vuruldu(i, e.tur, g); if (s.iska) return; temasNoktasi(i, tmp).add(M0); sars = Math.max(sars, g * 0.7);
      O.par.toz(tmp.x, tmp.y, tmp.z, 2 + Math.round(4 * g), s.kesildi ? 0xc9bda8 : 0xdfe6ea, 0.8 + g, 0.012, { yog: 0.3, sure: 0.4, buyu: 1.6 });
      kombo = !s.kesildi && komboT > 0 ? kombo + 1 : 1; komboT = 1.1; skor += Math.round(s.hasar * 4 * (1 + Math.min(kombo - 1, 5) * 0.1)); vurusSay++; sonGuc = Math.round(g * 100); enGuclu = Math.max(enGuclu, sonGuc);
    }
    const siraOku = () => { try { return Math.min(RG.RAKIP.length - 1, parseInt(localStorage.getItem(KAYIT)) || 0); } catch (e) { return 0; } }, siraYaz = n => { try { localStorage.setItem(KAYIT, String(n)); } catch (e) {} };      // yenildiğin rakipten devam edilir
    // Ring: gövde yatınca baş yana kaçar, yenen yumruk bakışı iter
    function ringBak(dt, on) {
      const o = RG.oy, z = O.zaman(), x = KAM[0] + o.L * 0.34 + o.ex * 0.5, y = KAM[1] - Math.abs(o.L) * 0.13 + o.ey * 0.4 + Math.sin(z * 4.6) * 0.008, dus = RG.asama === "yenildi" || RG.asama === "zafer" ? Math.min(1, (z - dusT) * 1.6) : (dusT = z, 0);
      O.hPoz.set(x, y - dus * dus * 1.15, KAM[2] + o.ez * 0.5 - on * 0.10).add(M0); O.hBak.set(RG.d.x * 0.6 + o.L * 0.10 + o.ex * 1.4, 1.46 + o.ey * 1.2 + dus * 0.5, 0).add(M0); O.kamYat(-o.L * 0.13 + o.rol + dus * 0.5);
    }
    let dusT = 0;
    function hedefDegis() { hedef = hedef === "ust" ? "alt" : "ust"; hedefT = 2.6 + Math.random() * 2; }
    function sahne_(dt) {
      // Sarkaç: küçük açılarda doğal salınım, sönüm; dönme yay gibi geri gelir
      const c = 1.1, cy = 2.2;
      S.wx += (-G_L * Math.sin(S.ax) - c * S.wx) * dt; S.wz += (-G_L * Math.sin(S.az) - c * S.wz) * dt;
      S.ax = sinirla(S.ax + S.wx * dt, -0.6, 0.6); S.az = sinirla(S.az + S.wz * dt, -0.6, 0.6);
      S.wy += (-14 * S.ry - cy * S.wy) * dt; S.ry += S.wy * dt;
      goc *= Math.exp(-dt * 9); sars *= Math.exp(-dt * 7);
      salin.rotation.set(S.ax, 0, S.az); torba.rotation.y = S.ry;
      SL.u.uVur.value.w = goc; SL.u.uBant.value.set((TORBA_Y + (hedef === "ust" ? 0.32 : -0.28) - PIVOT_Y - torba.position.y) / torba.scale.y, 0.13, 0.75 + 0.25 * Math.sin(O.zaman() * 6)); SL.canli(O.zaman());
      const on = Math.max(...el.map(e => e.t > 0 ? Math.sin(Math.min(1, (VURUS_SN - e.t) / VURUS_SN) * PI) : 0));      // vururken gövde hafif öne gelir
      for (let i = 0; i < 2; i++) eldiven(i, dt, on);
      if (RG.acik && RG.asama !== "gecis") return ringBak(dt, on);
      const n = O.zaman() * 2.2; O.hPoz.set(KAM[0] + Math.sin(n * 0.5) * 0.012, KAM[1] + Math.sin(n) * 0.01 - on * 0.02, KAM[2] - on * 0.12); O.hBak.set(0, 1.42 + Math.sin(O.zaman() * 41) * 0.03 * sars, 0);
    }
    // Yumruğun torbaya değdiği nokta: torba yüzeyinin gelen yöne bakan yeri
    function temasNoktasi(i, cik) { const v = VURUS[el[i].tur], yon = i ? 1 : -1, ring = RG.acik, r = ring ? RG.nokta(el[i].tur, merkez) : TORBA_R, p0 = ring ? merkez : torbaMerkez(v.y); yd.set(v.yon[0] * yon, v.yon[1], v.yon[2]).normalize(); const k = Math.hypot(yd.x, yd.z) || 1; return cik.set(p0.x - yd.x / k * r, p0.y, p0.z - yd.z / k * r); }
    // Eldiven: bekleme gardı → ara nokta → temas → garda dönüş; yön ve bilek dönüşü yumruk türüne göre
    function eldiven(i, dt, on) {
      const e = el[i], g = SL.eller[i].g, yon = i ? 1 : -1, z = O.zaman(); let dn = -yon * 1.15;
      const gx = gardEl * (1 - Math.min(1, Math.abs(e.x) * 0.2)), ox = RG.acik ? RG.oy.L * 0.30 : 0; ey.set(sinirla(e.x * 0.62, -0.5, 0.5) * (1 - gx) + yon * 0.15 * gx + ox, sinirla(e.y - 0.10, 1.1, 1.9) * (1 - gx) + 1.52 * gx + Math.sin(z * 2.2 + i) * 0.008 + (RG.acik ? 0.09 * (1 - gx) : 0), DIN_Z - on * 0.05 - (RG.acik ? 0.10 : 0)); yh.set(-yon * 0.20, 0.55, -1).normalize();
      if (e.t > 0) {
        e.t -= dt; const u = Math.min(1, (VURUS_SN - e.t) / VURUS_SN), v = VURUS[e.tur]; temasNoktasi(i, eh); eh.addScaledVector(yd, -0.15); ea.set(v.ara[0] * yon, v.ara[1], KAM[2] - v.ara[2]);
        const k = u < TEMAS_U ? Math.pow(u / TEMAS_U, 1.35) : u < 0.58 ? 1 : 1 - THREE.MathUtils.smoothstep(u, 0.58, 1), a = 1 - k;
        if (u < TEMAS_U) ey.multiplyScalar(a * a).addScaledVector(ea, 2 * a * k).addScaledVector(eh, k * k); else ey.lerp(eh, k);
        yh.lerp(yd, Math.min(1, k * 1.25)).normalize(); dn = yaklas(dn, -yon * v.dn, Math.min(1, k * 1.3));
        if (!e.temas && u >= TEMAS_U) { e.temas = true; temas(i); }
      }
      const s = e.t > 0 ? 1 : us(dt, 55); yerel[i].lerp(ey, s); g.position.copy(yerel[i]).add(M0); mL.lookAt(SIFIR, yh, YUK); tmpQ.setFromRotationMatrix(mL).multiply(qr.setFromAxisAngle(ZEK, dn)); g.quaternion.slerp(tmpQ, e.t > 0 ? 0.75 : us(dt, 38));
      SL.kolBagla(i, M0.x + KAM[0] + yon * 0.42 + ox, M0.y + KAM[1] - 0.42, M0.z + KAM[2] + 0.10 - on * 0.12);
    }
    const yerel = [new THREE.Vector3(), new THREE.Vector3()];      // eldivenlerin oyuncuya göre yeri
    // Klavye: S gard, Q / E yana kaç (kamera kapalıyken)
    function ringGuncelle(dt) {
      const kam = O.kameraKontrol(), t = O.tus; if (!kam) { lean = ((t.e || t.E) ? 0.8 : 0) - ((t.q || t.Q) ? 0.8 : 0); }
      const gard = kam ? gardEl : (t.s || t.S) ? 1 : 0; komboT -= dt; sahne_(dt); const son = RG.guncelle(dt, { L: lean, gard: gard && el.every(e => e.t <= 0) }); if (!kam) gardEl = RG.oy.gard > 0.5 ? 1 : 0;
      O.solYaz(String(skor)); O.sagYaz("🥊 " + RG.yenilen + "/" + RG.RAKIP.length);
      if (son === "nakavt") { skor += 100 * (RG.sira + 1); siraYaz(Math.min(RG.RAKIP.length - 1, RG.sira + 1)); }
      else if (son === "yenildi" || son === "sampiyon") { bitti = true; if (son === "sampiyon") siraYaz(0); O.bitir(skor, { baslik: son === "sampiyon" ? "🏆 " + O.t("Şampiyon oldun!") : "Nakavt oldun!", satir: "🥊 " + RG.yenilen + "/" + RG.RAKIP.length + (son === "yenildi" ? "   " + RG.RAKIP[RG.sira].ad : "") }); }
      return 0;
    }
    const sureTam = () => Z().kolay ? 75 : Z().zor ? 50 : 60;
    // L / K (yalnız tarayıcı): torba → 1. rakip → … → 9. rakip → torba sırasında ileri / geri
    function rakipGez(yon) {
      const n = RG.RAKIP.length + 1, i = ((RG.acik ? RG.sira + 1 : 0) + yon + n) % n; if (i) return RG.sec(i - 1);
      RG.kapat(); M0.set(0, 0, 0); el.forEach(e => { e.t = 0; }); isi = lean = gardEl = 0; sure = sureTam(); O.kamYat(0); O.tehlike(0); sahne_(0.001);
    }
    // Eldivenin yeri oyuncunun omuz genişliğine göre: kameradan uzak ya da küçük oyuncu da aynı erişimi bulur
    const elYer = (e, w, P) => { const g = Math.max(P.tgen || 0.2, 0.03); e.x = sinirla((w.x - (P.nx ?? 0.5)) / g * 0.28, -0.9, 0.9); e.y = sinirla(1.74 + (P.ty - w.y) / (g * (P.oran || 1.33)) * 0.21, 1.2, 2.1); };
    return {
      get ring() { return RG; }, id: "boks", baslaSes: "zil", ad: "Boks Ringi", elSerbest: true, elGerek: true, ipucu: "Torbaya vur: yumruğunu yandan savur, yukarıdan indir ya da aşağıdan kaldır. Hızlı vurursan torba daha çok savrulur. Parlayan banda vurmak iki kat puan.",
      kur() {
        grup = new THREE.Group(); sahne.add(grup);
        SL = O.salon.boks(grup); salin = SL.salin; torba = SL.torba; RG = O.boksRing(grup); RG.onCik = () => { M0.copy(RG.YER); el.forEach(e => { e.t = 0; }); O.sureBar(null); };
      },
      ac() {
        grup.visible = true; O.karakter().kok.visible = false;
        RG.kapat(); RG.bas = siraOku(); RG.bitti = false; RG.hazirla(RG.bas); M0.set(0, 0, 0); isi = lean = gardEl = 0; O.zeminGoster(false); Object.assign(S, { ax: 0, az: 0, wx: 0, wz: 0, ry: 0, wy: 0 }); goc = sars = 0;
        sure = sureTam(); skor = 0; vurusSay = 0; enGuclu = 0; sonGuc = 0; kombo = 0; komboT = 0; bitti = false; hedef = "alt"; hedefDegis();
        el.forEach((e, i) => { Object.assign(e, yeniEl(i ? 0.34 : -0.34)); yerel[i].set(e.x * 0.62, e.y - 0.1, DIN_Z); });
        O.fov(62); sahne_(0.001);
      },
      kapat() { grup.visible = false; RG.kapat(); O.sureBar(null); O.tehlike(0); O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      jest(tur) { return tur === "tac" && RG.cik(); },
      guncelle(dt) {
        if (bitti) return 0;
        if (RG.acik) return ringGuncelle(dt);
        O.sureBar(isi); RG.guncelle(dt, {});
        if (!RG.istek) sure -= dt; komboT -= dt; if ((hedefT -= dt) <= 0) hedefDegis();
        sahne_(dt);
        O.solYaz(String(skor)); O.sagYaz("⏱ " + Math.ceil(Math.max(0, sure)) + "   💥 " + sonGuc + "%" + (kombo > 1 && komboT > 0 ? "   x" + kombo : ""));
        if (sure <= 0) { bitti = true; RG.kapat(); O.cal("zil", 0.9); O.bitir(skor, { baslik: "Süre doldu!", satir: "🥊 " + vurusSay + "   💥 " + enGuclu + "%" }); }
        return 0;
      },
      pozAra: true, poz(P, dt, ara) {
        if (ara) { lean = O.yatis(P); [P.sol, P.sag].forEach((w, i) => { if (w.g >= 0.4) { elYer(el[i], w, P); } }); return; }      // eldiven eli izler; yumruk hızı ham kareden
        lean = O.yatis(P); const G = P; P = P.ham || P;
        { const y = [O.elYuk(P, P.sol), O.elYuk(P, P.sag)], yakin = [P.sol, P.sag].every(w => w.g > 0.4 && Math.abs(w.x - P.bx) < P.tgen * 1.05); gardEl = yakin && y[0] > 0.42 && y[1] > 0.42 && el.every(e => e.t <= 0) ? 1 : 0; }      // iki yumruk yüzün önünde: gard
        // Hızlar omuz genişliği/saniye cinsinden. Kamera ileri yumruğu göremez: yandan içeri savuruş kroşe (omuz hizasının
        // altındaysa gövdeye), baş üstünden aşağı iniş yukarıdan vuruş, göğüs altından hızlı kalkış aparkattır. Hız = güç.
        const gen = P.tgen, omuzY = (P.sol.sy + P.sag.sy) / 2, esik = 3.2 / O.has(), simdi = O.zaman(), d = Math.max(dt, 0.02);
        const guc = v => sinirla((v - esik) / (esik * 2.2), 0, 1) * 0.85 + 0.15;
        [P.sol, P.sag].forEach((w, i) => {
          const e = el[i];
          if (w.g < 0.4) { e.var = false; return; }
          if (e.var) { e.vx += ((w.x - e.px) / d / gen - e.vx) * 0.6; e.vy += ((w.y - e.py) / d / (gen * P.oran) - e.vy) * 0.6; } else e.vx = e.vy = 0;
          e.var = true; e.px = w.x; e.py = w.y;
          const o = i ? G.sag : G.sol; elYer(e, o, G);
          if (w.y < P.by - 0.25 * gen * P.oran) e.ustT = simdi;                    // yumruk başın üstünde
          if (w.y > omuzY + 0.9 * gen * P.oran) e.altT = simdi;                    // yumruk göğsün altında
          const iceri = i ? -e.vx : e.vx;
          if (e.hazir) {
            if (e.vy > esik && simdi - e.ustT < 0.6) { e.hazir = false; yumruk(i, "ust", guc(e.vy)); }
            else if (-e.vy > esik && simdi - e.altT < 0.6) { e.hazir = false; yumruk(i, "aparkat", guc(-e.vy)); }
            else if (iceri > esik) { e.hazir = false; yumruk(i, w.y < omuzY + 0.02 ? "krose" : "govde", guc(iceri)); }
          } else if (Math.max(iceri, Math.abs(e.vy)) < esik * 0.4) e.hazir = true;
        });
      },
      tus(k) { if (k === "Enter") RG.cik(); else if (O.pcTest && RG.acik && k >= "1" && k <= "9") RG.sec(+k - 1); else if (O.pcTest && /^[lLkK]$/.test(k)) rakipGez(/l/i.test(k) ? 1 : -1); else if (k === "ArrowLeft") yumruk(0, "krose"); else if (k === "ArrowRight") yumruk(1, "krose"); else if (k === "a") yumruk(0, "govde"); else if (k === "d") yumruk(1, "govde"); else if (k === "ArrowUp") yumruk(ustSira ^= 1, "ust", 0.8); else if (k === "ArrowDown") yumruk(ustSira ^= 1, "aparkat", 0.8); },
      dokun(x, y) { yumruk(x < 0.5 ? 0 : 1, y < 0.5 ? "krose" : "govde"); },
      onizle() { this.ac(); S.az = 0.22; S.ax = 0.1; S.ry = 0.3; el[0].t = 0.12; el[0].tur = "krose"; sahne_(0.001); }
    };
  }

  // ===================================================================================================
  //  2 KİŞİLİK: OYUNCAK YARIŞ ve GAZLI MOTOR — geniş yolda iki araç, aynı trafik; aradaki mesafe açıldıkça kamera yükselir
  // ===================================================================================================
  function yolIkili(tur) {
    const araba = tur === "araba", SERIT = araba ? [-6, -3.6, -1.2, 1.2, 3.6, 6] : [-5.2, -2.6, 0, 2.6, 5.2], YARI = araba ? 7.2 : 6.5, TRAFIK = 5;
    let yolGorsel;
    const geo = trafikGeo(() => yolGorsel);
    const olu_ = (v, e) => Math.abs(v) < e ? 0 : (v - Math.sign(v) * e) / (1 - e);
    const egri = (v, o, u) => { const d = sinirla(olu_(v * O.has(), o), -1, 1); return Math.sign(d) * Math.pow(Math.abs(d), u); };
    const kamB = [0, 1].map(() => ({ poz: new THREE.Vector3(), bak: new THREE.Vector3() }));
    return yarisIkili(O, {
      id: tur + "2", esi: tur, ad: araba ? "Araba Yarışı" : "Motosiklet", elGerek: true, yari: YARI, bitis: araba ? 1400 : 1600, hiz0: araba ? 15 : 19, hiz1: araba ? 30 : 36,
      yanHiz: araba ? 7.5 : 8.5, donusYum: araba ? 9 : 6, kamY: araba?3.83:1.74, kamZ: araba?7.45:0.32, fps: !araba, fov: araba ? 62 : 70, kamHiz: araba ? 14 : 0, geo, dongu: araba ? "arabaMotor" : "motorMotor", kaza: "kaza", uzak: 200, carp: (t, s) => O.yol.carp(t, s.x), trafikEk: (t, dt) => O.yol.savrul(t, dt),
      ipucu: araba ? "İkiniz de yumruklarınızı direksiyon gibi tutup çevirin" : "İkiniz de gidonu tutup vücudunuzu yatırın",
      kur(g) { yolGorsel=gercekYol(g,YARI,SERIT,araba); },
      ac() { yolGorsel.ac(); },
      kapat() { yolGorsel.kapat(); },
      kaydir(adim) { yolGorsel.kaydir(adim); },
      aracYap(g, i) { g.add(araba ? O.yol.superOto(VURGU[i]) : O.yol.motorYap(VURGU[i])); },
      karakterBagla(a, k) { O.karakterTak(k, a, 0, araba ? -0.05 : 0.4, araba ? 0.25 : 0.3, araba ? 0.8 : 0.85); },
      aracDurus(a, s, t, dt) { O.yol.tekerDon(a.children[0], -s.v * dt); a.position.y = Math.sin(t * 30) * 0.012; a.rotation.set(0, araba ? -s.yon * 0.2 : -s.yon * 0.14, araba ? -s.yon * 0.04 : -s.yon * 0.34); if (s.dok > 0) O.yol.sarsil(a, s.dok / 2.2, t, s.x, s.z + 2); },
      kameralar: araba ? null : (pl, _, t) => {
        const vib = Math.sin(t * 30) * 0.012;
        pl.forEach((s, i) => {
          const yaw = -s.yon * 0.14, roll = -s.yon * 0.34, eyeY = 1.50;
          const eyeX = s.x - Math.sin(roll) * eyeY * 0.88, eyeH = Math.cos(roll) * eyeY + vib;
          kamB[i].poz.set(eyeX, eyeH, s.z + 0.16);
          kamB[i].bak.set(eyeX - Math.sin(yaw) * 14, .92, s.z - 14);
        });
        return kamB;
      },
      durus(Dd, s, k) {
        if (araba) { Dd.lUst = Dd.rUst = 1.45; Dd.lAlt = Dd.rAlt = -1.3; Dd.lKolX = 1.15 - s.yon * 0.4; Dd.rKolX = 1.15 + s.yon * 0.4; Dd.lDirX = Dd.rDirX = 0.35; Dd.lKolZ = 0.12; Dd.rKolZ = -0.12; Dd.basY = -s.yon * 0.25; }
        else { Dd.govdeX = -0.5; Dd.basX = 0.4; Dd.lUst = Dd.rUst = 1.0; Dd.lAlt = Dd.rAlt = -1.55; Dd.lKolX = Dd.rKolX = 1.2; Dd.lDirX = Dd.rDirX = 0.2; Dd.lKolZ = -0.2; Dd.rKolZ = 0.2; k.solKalca.rotation.z = -0.38; k.sagKalca.rotation.z = 0.38; }
      },
      dalga(z, ekle) {      // en az iki şerit hep açık (iki araç da geçebilsin)
        const n = Z().kolay ? 1 : 2, dolu = new Set();
        while (dolu.size < n) dolu.add(rast(SERIT.length));
        for (const s of dolu) { const ad = trafikSec(); ekle(ad, SERIT[s], z, { hiz: TRAFIK, ...trafikKutu(geo, ad, araba) }); }
        const bos = SERIT.map((x, i) => i).filter(i => !dolu.has(i));
        for (const b of bos.slice(0, 2)) for (let k = 0; k < 4; k++) O.elmasEkle(SERIT[b], 0.9, z + 10 - k * 2.4);
      },
      girdi(H) {
        const elVar = H.sol.g > 0.4 && H.sag.g > 0.4, direk = elVar ? Math.atan2(H.sag.y - H.sol.y, (H.sag.x - H.sol.x) * H.oran) : 0;
        if (araba) return elVar ? O.direksiyon(H) : 0;      // ortak direksiyon
        return O.yatis(H);      // motor: sağa sola yatmak yeter (ortak)
      }
    });
  }

  return [yolOyunu("araba"), yolOyunu("motor"), boks(), yolIkili("araba"), yolIkili("motor")];
}
