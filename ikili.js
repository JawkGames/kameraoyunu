// Interactive Game — 2 kişilik yarış çekirdeği (Oyuncak Yarış, Gazlı Motor, Kayak).
// Aynı yolda iki araç: solda Ponçik (ekranın solundaki kişi), sağda Zıpır (sağdaki kişi). Dünya iki aracın ortalamasına göre akar;
// öndeki öne, geride kalan kameraya doğru kayar. Kamera ikisini de kadrajda tutar (aradaki mesafe açıldıkça yükselir ve geri çekilir).
// Çarpan araç birkaç saniye yavaşlar (can yok). Bitişe ilk varan kazanır.
// c.comelHiz verilirse çömelme var (v5.169): girdi(H, s) s.hedefComel'i (0..1) yazar, çömelen (1 + comelHiz × çömelme) kat hızlı gider; s.comel durus'a gelir.
export default function yarisIkili(O, c) {
  const { THREE, sahne, PI, sinirla, rast, Z } = O;
  const T = s => O.t(s), us = (dt, k) => 1 - Math.exp(-dt * k);
  const AD = O.oyuncuAdlari;
  let grup, dunya, araclar, trafik = [], sure, sonraki, bitti, kutlaT, kazanan, dRef, bitisG;
  const pl = [0, 1].map(() => ({}));
  const havuz = {};
  const al = ad => { const h = havuz[ad] || (havuz[ad] = []); let m = h.pop(); if (!m) { m = O.nesneKopya(c.geo[ad]); grup.add(m); } m.visible = true; return m; };
  const birak = t => { t.ag.visible = false; havuz[t.ad].push(t.ag); };
  function ekle(ad, x, z, ek = {}) { const m = al(ad); m.position.set(x, ek.y || 0, z); m.rotation.y = ek.ry || 0; trafik.push({ ag: m, ad, x, z, hiz: ek.hiz || 0, bx: ek.bx || 1.2, bz: ek.bz || 1.5, tur: ek.tur || "engel", alindi: [false, false] }); }
  function yerlestir(dt) {
    const k = O.oyuncular(), t = O.zaman();
    pl.forEach((s, i) => {
      const a = araclar[i]; a.position.set(s.x, 0, s.z); c.aracDurus(a, s, t, dt);
      a.visible = s.dok <= 0 || Math.floor(t * 12) % 2 === 0;
      const Dd = i ? s.D : O.D; O.durusSifir(Dd); c.durus(Dd, s, k[i], t); if (i) O.durusUygula(k[1], Dd);
    });
    const zOn = Math.min(pl[0].z, pl[1].z), zArka = Math.max(pl[0].z, pl[1].z), ara = zArka - zOn, xm = (pl[0].x + pl[1].x) / 2;
    O.hPoz.set(xm * 0.5, c.kamY + ara * 0.4, zArka + c.kamZ + ara * 0.3); O.hBak.set(xm * 0.5, 0.8, zOn - 9);
    O.ikiTakip({ x: pl[0].x, z: pl[0].z }, { x: pl[1].x, z: pl[1].z }, { y: c.kamY * 0.8, geri: c.kamZ * 0.8, ileri: 9, hep: true, bol: true });      // açılınca ekran ikiye bölünür
    if (bitisG) bitisG.position.z = -(c.bitis - dRef);
  }
  return {
    id: c.id, ad: c.ad, esi: c.esi, ikiKisi: true, elSerbest: true, elGerek: !!c.elGerek, ipucu: c.ipucu,
    kur() {
      grup = new THREE.Group(); grup.visible = false; sahne.add(grup);
      c.kur(grup);
      araclar = [0, 1].map(i => { const g = new THREE.Group(); c.aracYap(g, i); grup.add(g); return g; });
      pl[1].D = O.yeniDurus();
      bitisG = new THREE.Group(); grup.add(bitisG);
      const l = [], kareN = Math.max(10, Math.round(c.yari * 2.2)), kw = (c.yari * 2) / kareN;
      for (let i = 0; i < kareN; i++) l.push(O.p(O.yKutu(kw, 0.035, 0.85, 0.01), i % 2 ? O.R.beyaz : O.R.siyah, -c.yari + (i + 0.5) * kw, 0.04, 0));
      for (const sx of [-c.yari - 0.4, c.yari + 0.4]) {
        l.push(O.p(O.sil(12), O.R.kirmizi, sx, 2.4, 0, 0, 0, 0, 0.24, 4.8, 0.24), O.p(O.sil(12), O.R.beyaz, sx, 2.4, 0, 0, 0, 0, 0.25, 0.7, 0.25));
      }
      for (let i = 0; i < 19; i++) { const a = i / 18 * PI; l.push(O.p(O.kure(12), O.CANLI[i % 8], Math.cos(a) * (c.yari + 0.4), 0.7 + Math.sin(a) * (c.yari * 0.68 + 1.2), 0, 0, 0, 0, 0.52, 0.62, 0.52)); }
      const m = new THREE.Mesh(O.birlestir(l), O.mPlastik); m.castShadow = true; bitisG.add(m);
    },
    ac() {
      grup.visible = true; c.ac && c.ac();
      for (const t of trafik) birak(t); trafik = []; O.elmasListe().length = 0;
      const k = O.oyuncular();
      pl.forEach((s, i) => { Object.assign(s, { x: i ? c.yari * 0.4 : -c.yari * 0.4, yon: 0, hedef: 0, d: 0, z: 0, v: 0, yavasT: 0, dok: 0, hizlanT: 0, zip: { hazir: true, bekle: 0 }, py: 0, vy: 0, havada: false, comel: 0, hedefComel: 0 }); c.karakterBagla(araclar[i], k[i], i); });
      sure = 0; sonraki = 0; bitti = false; kutlaT = 0; kazanan = -1; dRef = 0;
      c.dalga(-50, ekle); c.dalga(-80, ekle);
      O.solYaz(AD[0] + " 0 m"); O.sagYaz(AD[1] + " 0 m"); O.fov(62); yerlestir(0);
    },
    kapat() { grup.visible = false; c.kapat && c.kapat(); for (const t of trafik) birak(t); trafik = []; O.elmasListe().length = 0; },
    bekle(dt) { yerlestir(dt); },
    guncelle(dt) {
      const zr = Z();
      if (bitti) {
        kutlaT += dt; const s = pl[kazanan];
        if (Math.random() < 0.5) O.parAt(s.x, 2.2, s.z, 3, O.CANLI[rast(8)], 5, 0.12);
        if (kutlaT > 2.4) { bitti = false; O.bitir(Math.round(dRef), { baslik: "🏆 " + AD[kazanan] + " " + T("kazandı!"), satir: AD[0] + " " + Math.floor(pl[0].d) + " m  •  " + AD[1] + " " + Math.floor(pl[1].d) + " m" }); kazanan = -1; }
        yerlestir(dt); return 0;
      }
      sure += dt; const zor = Math.min(1, sure / 300), taban = (c.hiz0 + (c.hiz1 - c.hiz0) * zor);
      if (!O.kameraKontrol()) { pl[0].hedef = (O.tus.d ? 1 : 0) - (O.tus.a ? 1 : 0); pl[1].hedef = (O.tus.ArrowRight ? 1 : 0) - (O.tus.ArrowLeft ? 1 : 0); pl[0].hedefComel = O.tus.s ? 1 : 0; pl[1].hedefComel = O.tus.ArrowDown ? 1 : 0; }
      const eski = dRef;
      pl.forEach(s => {
        if (s.yavasT > 0) s.yavasT -= dt; if (s.dok > 0) s.dok -= dt; if (s.hizlanT > 0) s.hizlanT -= dt;
        s.yon += (s.hedef - s.yon) * us(dt, c.donusYum || 7);
        s.x = sinirla(s.x + s.yon * c.yanHiz * dt, -c.yari + 0.9, c.yari - 0.9);
        if (c.comelHiz) s.comel += (s.hedefComel - s.comel) * us(dt, 8);
        s.v = taban * (s.yavasT > 0 ? 0.45 : 1) * (s.hizlanT > 0 ? 1.25 : 1) * (1 + (c.comelHiz || 0) * s.comel); s.d += s.v * dt;
        if (c.comelHiz && Math.random() < s.comel * 0.6) O.parAt(s.x + (Math.random() - 0.5) * 0.4, 0.1, s.z + 0.8, 1, 0xffffff, 1.5, 0.07);      // çömelince kar tozu
        if (s.havada) { s.vy -= 22 * dt; s.py += s.vy * dt; if (s.py <= 0) { s.py = 0; s.havada = false; } }
      });
      dRef = Math.min(pl[0].d, pl[1].d); const adim = dRef - eski;      // dünya geride kalana göre: geride kalanın altındaki yol hiç bitmez
      if (c.dongu) O.sesDongu(c.dongu, 0.45, 0.85 + 0.45 * sinirla((taban - c.hiz0) / (c.hiz1 - c.hiz0), 0, 1));
      pl.forEach(s => { s.z = -(s.d - dRef); });
      if (dRef >= sonraki && dRef < c.bitis - 60) { c.dalga(-94 - Math.abs(pl[0].d - pl[1].d), ekle); sonraki = dRef + taban * (2.0 - zor * 0.7) / zr.yogun; }
      for (let i = trafik.length - 1; i >= 0; i--) {
        const t = trafik[i]; t.z += adim - t.hiz * dt; t.ag.position.z = t.z;
        pl.forEach((s, j) => {
          if (t.alindi[j] || Math.abs(t.z - s.z) > t.bz || Math.abs(t.x - s.x) > t.bx) return;
          if (t.tur === "bonus") { t.alindi[j] = true; s.hizlanT = 1.2; O.cal("hizBonus", 0.8); O.parAt(t.x, 1.2, t.z, 12, 0xffe066, 5, 0.12); return; }
          if (t.tur === "rampa") { t.alindi[j] = true; if (!s.havada) { s.havada = true; s.vy = 9; O.cal("rampa", 0.8); } return; }
          if (s.dok > 0 || (s.havada && s.py > 0.9)) return;
          t.alindi[j] = true; s.yavasT = 2.2; s.dok = 2.2; O.cal(c.kaza || "kosuCarp"); O.sarsinti(0.25); O.parAt(s.x, 0.9, s.z, 14, 0xffe066, 5, 0.13);
          O.oyuncuYaz(j, "💥 " + T("Çarptın!"));      // yazı çarpan oyuncunun ekran yarısında
        });
        if (t.z > 16) { birak(t); trafik[i] = trafik[trafik.length - 1]; trafik.pop(); }
      }
      const l = O.elmasListe();
      for (let i = l.length - 1; i >= 0; i--) {
        const e = l[i]; e.z += adim; let al_ = false;
        pl.forEach(s => { if (!al_ && Math.abs(e.z - s.z) < 1.3 && Math.abs(e.x - s.x) < 1.2) { al_ = true; s.hizlanT = Math.max(s.hizlanT, 0.5); } });
        if (al_) { O.cal("elmas", 0.6); O.parAt(e.x, e.y, e.z, 5, 0x9defff, 3.2, 0.09); }
        if (al_ || e.z > 12) { l[i] = l[l.length - 1]; l.pop(); }
      }
      c.kaydir && c.kaydir(adim);
      if (c.iz) { pl.forEach(s => { s.izMes = (s.izMes || 0) + s.v * dt; if (!s.havada && s.izMes > 0.4) { s.izMes = 0; for (const k of [-0.17, 0.17]) c.iz.birak(s.x + k, s.z + 0.55, -s.yon * 0.3); } }); c.iz.kaydir(adim); }      // kayak izleri
      O.solYaz(AD[0] + " " + Math.floor(pl[0].d) + " m"); O.sagYaz(AD[1] + " " + Math.floor(pl[1].d) + " m");
      const bit = pl.findIndex(s => s.d >= c.bitis);
      if (bit >= 0) { bitti = true; kutlaT = 0; kazanan = pl[0].d >= pl[1].d ? 0 : 1; O.cal("kazan"); O.parAt(0, 2, -(c.bitis - dRef), 40, 0xffe066, 8, 0.15); O.durumYaz("🏆 " + AD[kazanan] + " " + T("kazandı!")); }
      yerlestir(dt);
      return adim;
    },
    poz(P, dt) {
      const [L, Rr] = O.ikiP();
      [L, Rr].forEach((H, i) => { if (!H.var) return; const s = pl[i]; s.hedef = c.girdi(H, s); if (c.zipla && O.ziplaAlgila(s.zip, H) && !s.havada) { s.havada = true; s.vy = 8; O.cal("zipla", 0.5); } });
    },
    onizle() { this.ac(); pl[0].d = 30; pl[1].d = 24; dRef = 27; pl.forEach(s => { s.z = -(s.d - dRef); }); pl[0].x = -1.6; pl[1].x = 1.8; pl[0].yon = -0.3; pl[1].yon = 0.3; c.dalga(-18, ekle); yerlestir(0); }
  };
}
