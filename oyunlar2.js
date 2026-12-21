// Interactive Game — 11 yeni oyun: Kuş Uçuşu, Uzak Vuruş, Şekil Duvarı, Kaleci, Davulcu, Kayak, Yüzme, Dur-Kalk,
// İp Atlama, Hava Ressamı, Kano. Hepsi index.html'deki ortak motoru (O) kullanır; görseller tamamen kodla çizilir.
// Her oyun: kur (bir kez), ac (sıfırla+göster), kapat, guncelle(dt), bekle(dt), poz(P, dt), onizle, ogretici (adımlar).
import yarisIkili from "./ikili.js";
import { eskiSahneDekoru } from "./legacy-dekor.js";
import dusmanKur from "./dusman.js";
import vucutKur from "./vucut.js";
import kovboyKur from "./kovboy.js";
import okcuKur from "./okcu.js";
import kungfuKur from "./kungfu.js";
import tankKur from "./tank.js";
import cevreKur from "./cevre.js";
import { POZLAR as POZ_ORTAK, bacakYeni, bacakOlc, ayakGordu, bacakHata, pozSec, bacakYumusat, bacakYaz, bacakSifirla } from "./pozlar.js";
export default function oyunlar2Kur(O) {
  const { Z, THREE, sahne, R, PI, p, birlestir, kure, sil, koni, kapsul, simit, yKutu, mPlastik, mBoya, mCam, mGoz, mParlak, mMetal, mCelik, rast, sinirla, yaklas, D } = O;
  const C = O.cevre || (O.cevre = cevreKur(O));
  const dekor = eskiSahneDekoru(O);
  const T = s => O.t(s);
  const us = (dt, k) => 1 - Math.exp(-dt * k);
  const kalp = n => "❤️".repeat(Math.max(0, n));
  const sar = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
  const ag = (parcalar, golge = true, m = mPlastik) => { const a = new THREE.Mesh(birlestir(parcalar), m); a.castShadow = golge; a.receiveShadow = true; return a; };
  const grupYap = () => { const g = new THREE.Group(); g.visible = false; sahne.add(g); return g; };

  // Shared architectural kit for pool halls, warehouse courses and music studios.
  // The illuminated fixtures are a single merged mesh instead of a dynamic light per lamp.
  function tesisModulu(en, boy, derin, tip, aydinlik = true) {
    const l=[], camlar=[], isiklar=[];
    const kut=(d,c,x,y,z,w,h,dz,rz=0) => C.kutu(d,c,x,y,z,w,h,dz,0,0,rz);
    const renk=tip==="havuz" ? [0x889899,0x536b72,0xbbcccd] : tip==="studyo" ? [0x34393d,0x3b535d,0x8c9b9a] : [0x565958,0x4e626d,0xa3a6a3];
    for(const x of [-en,en]){
      kut(l,renk[0],x,boy*.115,-derin/2,.32,boy*.23,derin);
      if(tip!=="havuz-acik") for(let i=0;i<4;i++){
        const z=-derin*((i+.5)/4);
        kut(camlar,renk[1],x,boy*.57,z,.065,boy*.53,derin/4-.14);
        for(const dy of [.30,.53,.83])kut(l,renk[2],x,boy*dy,z,.20,.055,derin/4);
      }
      for(const z of [-derin+.05,-derin*.75,-derin*.5,-derin*.25,-.05])
        kut(l,renk[0],x,boy*.5,z,.34,boy,.18);
    }
    if(tip==="atolye"||tip==="studyo")kut(l,0x45494a,0,boy+.385,-derin*.50,en*2+.54,.125,derin+.03);
    if(tip!=="havuz-acik") for(const z of [-derin*.25,-derin*.73]){
      kut(l,renk[0],0,boy,z,en*2+.36,.17,.18);
      for(const x of [-en*.60,0,en*.6]){
        kut(l,0x2d3438,x,boy-.13,z,1.64,.10,.35);
        if(aydinlik)kut(isiklar,tip==="studyo"?(x>0?0xc98763:0x87a8c8):0xc4d8d6,x,boy-.192,z,1.38,.025,.19);
      }
    }
    const g=new THREE.Group();
    g.add(dekor.parcali(l,"boyaliCelik",false,2.5));
    if(camlar.length)g.add(ag(camlar,false,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.28,envMapIntensity:.35})));
    if(isiklar.length) g.add(ag(isiklar,false,new THREE.MeshBasicMaterial({vertexColors:true})));
    return g;
  }
  function sahaIsiklari(grup, konumlar, hedef, sicak=false) {
    const metal=[],led=[];
    for(const [x,z] of konumlar){
      C.kutu(metal,0x4d5658,x,4.8,z,.21,9.6,.21);
      C.kutu(metal,0x444b4e,x,9.58,z,2.25,.69,.21);
      for(let j=0;j<5;j++){
        const y=9.57,xx=x-.84+j*.42;
        C.kutu(led,sicak?0xffe4b9:0xc5dcf1,xx,y,z+.125,.31,.40,.066);
      }
    }
    grup.add(dekor.parcali(metal,"boyaliCelik"),ag(led,false,new THREE.MeshBasicMaterial({vertexColors:true})));
    for(const [x,z] of konumlar.slice(0,2)){
      const l=new THREE.SpotLight(sicak?0xffd7a9:0xc4ddff,990,39,.72,.93,1.62);
      l.position.set(x,9.45,z);l.target.position.set(...hedef);grup.add(l,l.target);
    }
  }
  const olu = (v, e) => Math.abs(v) < e ? 0 : (v - Math.sign(v) * e) / (1 - e);
  const egri = (v, olum, us_) => { const d = sinirla(olu(v, olum), -1, 1); return Math.sign(d) * Math.pow(Math.abs(d), us_); };

  // --- Kol açıları (ekran düzleminde): a = üst kol, ab = ön kolun mutlak açısı. 0 aşağı, - ekranın solu, ± π yukarı ---
  const kolAci = (w, oran, h) => { h.a = Math.atan2(w.ex - w.sx, (w.ey - w.sy) / oran); h.ab = Math.atan2(w.x - w.ex, (w.y - w.ey) / oran); return h; };
  const kolYumusat = (h, hd, k) => { h.a += sar(hd.a - h.a) * k; h.ab += sar(hd.ab - h.ab) * k; };
  function kolYaz(Dd, L, Rr, bize) {        // bize: oyuncak bize dönük (ayna); değilse sırtı bize dönük
    if (bize) { Dd.rKolZ = -L.a; Dd.rDirZ = -sar(L.ab - L.a); Dd.lKolZ = -Rr.a; Dd.lDirZ = -sar(Rr.ab - Rr.a); }
    else { Dd.lKolZ = L.a; Dd.lDirZ = sar(L.ab - L.a); Dd.rKolZ = Rr.a; Dd.rDirZ = sar(Rr.ab - Rr.a); }
  }
  // Bileğin hızını izler (omuz genişliği / saniye). vy > 0: aşağı iniyor
  const izci = () => ({ var: false, px: 0, py: 0, vx: 0, vy: 0 });
  function izle(h, x, y, gen, oran, dt) {
    const d = Math.max(dt, 0.02);
    if (h.var) { h.vx += ((x - h.px) / d / gen - h.vx) * 0.6; h.vy += ((y - h.py) / d / (gen * oran) - h.vy) * 0.6; } else { h.vx = h.vy = 0; }
    h.var = true; h.px = x; h.py = y;
  }
  // Tek zıplama algılayıcı: omuzlar ölçülen duruştan yükselince bir kez tetikler
  function ziplamaAlgila(st, P) {
    const fark = (P.ty - P.oy) / P.tgovde, esik = 0.11 / O.has(), simdi = performance.now();
    if (st.hazir && fark > esik && simdi > st.bekle) { st.hazir = false; st.bekle = simdi + 600; return true; }
    if (!st.hazir && fark < esik * 0.4) st.hazir = true;
    return false;
  }
  O.ziplaAlgila = ziplamaAlgila;
  // Tutorial pozları (öğretici çizimi için). Açılar oyundaki gibi: lu/ru üst kol, ll/rl ön kol (mutlak)
  const PZ = O.PZ;      // ortak anlatım pozları (index.html OG_PZ)
  const Pz = (temel, ek) => Object.assign({}, PZ[temel] || temel, ek || {});

  // Ortak dokular (keskin 512x512, yüksek detay)
  const suDoku = () => C.suDoku(3.5, 26);
  const cimDoku = () => O.dokuYap(512, 512, (c, w, h) => {
    c.fillStyle = "#76cc58"; c.fillRect(0, 0, w, h);
    c.fillStyle = "#66bc4a"; c.fillRect(0, 0, w, h / 2);
    for (let i = 0; i < 6500; i++) {
      const x = Math.random() * w, y = Math.random() * h, acik = Math.random() > 0.48;
      c.fillStyle = acik ? `rgba(196,248,148,${0.16 + Math.random() * 0.22})` : `rgba(34,106,42,${0.14 + Math.random() * 0.2})`;
      c.fillRect(x, y, 2, 5 + Math.random() * 6);
    }
    c.lineWidth = 1.4; c.lineCap = "round";
    for (let i = 0; i < 420; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      c.strokeStyle = i % 2 ? "rgba(210,255,165,.34)" : "rgba(38,118,46,.32)";
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 2, y - 6); c.moveTo(x, y); c.lineTo(x + 2, y - 5); c.stroke();
    }
    for (let i = 0; i < 24; i++) {
      const fx = 8 + Math.random() * (w - 16), fy = 8 + Math.random() * (h - 16);
      c.fillStyle = "#ffffff";
      for (let k = 0; k < 5; k++) { const a = k * 1.256; c.beginPath(); c.arc(fx + Math.cos(a) * 2.6, fy + Math.sin(a) * 2.6, 1.5, 0, 7); c.fill(); }
      c.fillStyle = "#ffd633"; c.beginPath(); c.arc(fx, fy, 1.6, 0, 7); c.fill();
    }
  }, O.ZEMIN_EN / 8, O.ZEMIN_BOY / 8);
  const karDoku = () => O.dokuYap(512, 512, (c, w, h) => {
    c.fillStyle = "#f2f7fe"; c.fillRect(0, 0, w, h);
    const leke = (x, y, r, renk) => { for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); g.addColorStop(0, renk); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); } };
    for (let i = 0; i < 26; i++) leke(Math.random() * w, Math.random() * h, 50 + Math.random() * 90, "rgba(196,219,247,.55)");      // tümsek gölgeleri
    for (let i = 0; i < 22; i++) leke(Math.random() * w, Math.random() * h, 30 + Math.random() * 60, "rgba(255,255,255,.9)");      // güneş alan tepeler
    for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(${Math.random() > 0.5 ? "175,205,240" : "255,255,255"},${0.25 + Math.random() * 0.5})`; c.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); }
    // Groomer corduroy and softer ski grooves, cut through the granular snow layer.
    for(let x=0;x<w;x+=7){
      c.fillStyle="rgba(101,141,175,.12)";c.fillRect(x,0,1,h);
      c.fillStyle="rgba(255,255,255,.26)";c.fillRect(x+1,0,1,h);
    }
    for(const x of [w*.29,w*.37,w*.66,w*.72]){
      c.strokeStyle="rgba(115,151,169,.25)";c.lineWidth=2.5;c.beginPath();
      for(let y=0;y<=h;y+=4){const xx=x+Math.sin(y/h*PI*2)*9;if(y===0)c.moveTo(xx,y);else c.lineTo(xx,y);}c.stroke();
    }
    for (let i = 0; i < 160; i++) { c.fillStyle = "rgba(255,255,255,1)"; c.fillRect(Math.random() * w, Math.random() * h, 2.5, 2.5); }      // parıltı
  }, O.ZEMIN_EN / 16, O.ZEMIN_BOY / 16);

  // Ortak modeller (tüm oyunlarla paylaşılan merkezi cevre.js ağaçları)
  const cam = () => C.camAgacGeo(false);
  const karliCam = () => C.camAgacGeo(true);
  const kardanAdam = () => O.N.GEO.karCiti();      // kardan adam yerine gerçek pist güvenlik çiti (ortak nesne)
  const kaya = C.kayaGeo;
  const agac = () => C.yaprakAgacGeo();
  let topMat;
  function yipranmisTop(r) {
    if(!topMat){
      topMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.76,metalness:0,envMapIntensity:.22});
      O.triplanarPbrUygula?.(topMat,{olcek:5.1,ton:.33,puruz:.24,kabarti:.024,ao:0,anahtar:"deriTop"});
    }
    return new THREE.Mesh(topGeo(r),topMat);
  }
  function topGeo(r) {
    const kaynak = new THREE.IcosahedronGeometry(1, 0);
    const ham = kaynak.attributes.position;
    const koseler = [], bulunan = new Map(), yuzler = [];
    for (let i = 0; i < ham.count; i += 3) {
      const yuz = [];
      for (let j = i; j < i + 3; j++) {
        const kose = new THREE.Vector3().fromBufferAttribute(ham, j);
        const anahtar = kose.toArray().map(v => Math.round(v * 1e5)).join();
        if (!bulunan.has(anahtar)) {
          bulunan.set(anahtar, koseler.length);
          koseler.push({ kose, komsular: new Set() });
        }
        yuz.push(bulunan.get(anahtar));
      }
      yuzler.push(yuz);
      for (const k of yuz) for (const n of yuz) if (k !== n) koseler[k].komsular.add(n);
    }
    kaynak.dispose();

    const konum = [], normal = [], renk = [], indeks = [];
    const kenar = (a, b) => koseler[a].kose.clone().lerp(koseler[b].kose, 1 / 3);
    function panel(cokgen, ton) {
      const merkez = cokgen.reduce((v, k) => v.add(k), new THREE.Vector3()).normalize();
      const normalYon = cokgen[1].clone().sub(cokgen[0]).cross(cokgen[2].clone().sub(cokgen[0]));
      if (normalYon.dot(merkez) < 0) cokgen.reverse();
      const n = cokgen.length * 5, bas = konum.length / 3;
      const c = new THREE.Color(ton);
      for (let kat = 0; kat <= 5; kat++) for (let i = 0; i < n; i++) {
        const j = Math.floor(i / 5);
        const uc = cokgen[j].clone().lerp(cokgen[(j + 1) % cokgen.length], (i % 5) / 5).normalize();
        const v = merkez.clone().lerp(uc, 0.975 * kat / 5).normalize();
        v.toArray(normal, normal.length);
        v.multiplyScalar(r * (kat === 5 ? 0.999 : 1)).toArray(konum, konum.length);
        c.toArray(renk, renk.length);
        if (kat === 0) continue;
        const a = bas + (kat - 1) * n + i, b = bas + (kat - 1) * n + (i + 1) % n;
        indeks.push(a, a + n, b + n);
        if (kat > 1) indeks.push(a, b + n, b);
      }
    }
    for (const [a, b, c] of yuzler) panel([kenar(a,b), kenar(b,a), kenar(b,c), kenar(c,b), kenar(c,a), kenar(a,c)], 0xf8f7f0);
    for (let i = 0; i < koseler.length; i++) {
      const { kose, komsular } = koseler[i];
      const halka = [...komsular].map(j => kenar(i, j));
      const s = halka[0].clone().projectOnPlane(kose).normalize(), t = kose.clone().cross(s);
      const aci = v => Math.atan2(v.dot(t), v.dot(s));
      halka.sort((a, b) => aci(a) - aci(b)); panel(halka, 0x202937);
    }
    const paneller = new THREE.BufferGeometry();
    paneller.setAttribute("position", new THREE.Float32BufferAttribute(konum, 3));
    paneller.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
    paneller.setAttribute("color", new THREE.Float32BufferAttribute(renk, 3));
    paneller.setIndex(indeks);
    const dikis = p(kure(40), 0x7e858a, 0, 0, 0, 0, 0, 0, r * 0.994);
    const taban = birlestir([dikis]).toNonIndexed();
    const yuzey = paneller.toNonIndexed(), birlesik = new THREE.BufferGeometry();
    for (const ad of ["position", "normal", "color"]) {
      const a = taban.getAttribute(ad).array, b = yuzey.getAttribute(ad).array;
      const tum = new Float32Array(a.length + b.length); tum.set(a); tum.set(b, a.length);
      birlesik.setAttribute(ad, new THREE.BufferAttribute(tum, 3));
    }
    paneller.dispose(); taban.dispose(); yuzey.dispose();
    return birlesik;
  }
  // Uzun Şut'ta havada duran hedef: dört pervaneli drone (koyu karbon gövde, motorlar, kamera, LED). renk: kol ucu ışığı
  const balonGeo = renk => {
    const l = [p(yKutu(0.42, 0.12, 0.42, 0.05), 0x2a2c30, 0, 0, 0), p(kure(14), 0x1a1b1d, 0, -0.1, 0.16, 0, 0, 0, 0.08, 0.07, 0.08), p(yKutu(0.26, 0.05, 0.3, 0.02), 0x3c3f44, 0, 0.08, 0)];
    for (let i = 0; i < 4; i++) {
      const a = PI / 4 + i * PI / 2, x = Math.cos(a) * 0.42, z = Math.sin(a) * 0.42;
      l.push(p(yKutu(0.5, 0.04, 0.05, 0.01), 0x26282c, x / 2, 0, z / 2, 0, -a, 0));
      l.push(p(sil(12), 0x1c1d20, x, 0.04, z, 0, 0, 0, 0.05, 0.1, 0.05));
      l.push(p(sil(20), 0x5a5d62, x, 0.1, z, 0, 0, 0, 0.22, 0.008, 0.22));      // pervane izi (dönen pervane diski)
      l.push(p(kure(6), i < 2 ? renk : 0xd33a2a, x, -0.03, z, 0, 0, 0, 0.025));
    }
    return birlestir(l);
  };

  // ===================================================================================================
  //  1. KUŞ UÇUŞU — oyuncak kuşa dönüşür; kol çırp = yüksel, kollar açık = süzül, yana yatış = dönüş
  // ===================================================================================================
  function kus() {
    let grup, dunya, kusG = {}, aktifKus, bulutDeniz, bulutDoku, ada, iz, izListe = [], nesneler = [], manzara = [];
    const ALT_SINIR = 3.2, UYARI_Y = 40, YUKSEK_Y = 50, TAVAN_Y = 70;      // 50'nin üstü: kırmızı uyarı + can yavaşça azalır; 70 tavan (1,5 kat yükseltildi)
    let yuksekT = 0, yuksekYazi = false;
    let by, vy, vx, yon, hedefYon, hiz, sure, mesafe, can, dokunulmaz, elmas, halka, intro, sonraki, kanatT, cirp, suzul, izT;
    const L = izci(), Rr = izci(); let cirpHazir = true;
    const havuzlar = {};
    function kusYap(renk, acik) {
      const g = new THREE.Group(), m = C.kusYap(renk, acik);
      m.rotation.y = PI; m.scale.setScalar(1.38);
      g.add(m); g.userData.solK = m.userData.solK; g.userData.sagK = m.userData.sagK;
      return g;
    }
    const OBJ = {};
    function nesneAl(tur) {
      const h = havuzlar[tur] || (havuzlar[tur] = []); let m = h.pop();
      if (!m) { const a=OBJ[tur]; m=a.isObject3D?a.clone():new THREE.Mesh(a,mPlastik); m.castShadow = !m.isSprite; dunya.add(m); }
      m.visible = true; return m;
    }
    function nesneEkle(tur, x, y, z, r) { const m = nesneAl(tur); m.position.set(x, y, z); m.rotation.set(0, Math.random() * 6, 0); nesneler.push({ m, tur, x, y, z, r, alindi: false }); }
    function birak(n) { n.m.visible = false; havuzlar[n.tur].push(n.m); }
    function dalga(z) {
      const zr = Z(), t = Math.random(), cx = (Math.random() - 0.5) * 30, cy = sinirla(by + (Math.random() - 0.5) * 12, 3, YUKSEK_Y - 5);
      if (t < 0.35) { for (let k = 0; k < 7; k++) O.elmasEkle(cx + Math.sin(k * 0.7) * 2, cy + Math.cos(k * 0.5), z + k * 2.6); }
      else if (t < 0.55) { nesneEkle("halka", cx, cy, z, 2.0); }
      else if (t < 0.7) { nesneEkle("ruzgar", cx, Math.max(3, cy - 2), z, 2.2); }
      else {
        const n = zr.kolay ? 1 : zr.zor ? 3 : 2;
        for (let k = 0; k < n; k++) nesneEkle(Math.random() < 0.5 ? "firtina" : "balon" + rast(3), (Math.random() - 0.5) * 34, sinirla(by + (Math.random() - 0.5) * 10, 3, YUKSEK_Y - 2), z - k * 6, 1.4);
        for (let k = 0; k < 4; k++) O.elmasEkle(cx, cy + k * 1.2, z + 8);
      }
    }
    const skor = () => Math.floor(mesafe / 2) + elmas * O.ELMAS_PUAN + halka * 25;
    function sahne_(dt, oyun) {
      const zm = O.zaman();
      if (aktifKus) {
        aktifKus.position.set(0, by, 0);
        aktifKus.rotation.set(sinirla(-vy * 0.05, -0.5, 0.5), 0, -yon * 0.6);
        kanatT += dt * (cirp > 0 ? 18 : suzul ? 1.5 : 5);
        const kanat = cirp > 0 ? Math.sin(kanatT) * 0.9 : suzul ? 0.08 + Math.sin(kanatT) * 0.05 : -0.2 + Math.sin(kanatT) * 0.25;
        aktifKus.userData.solK.rotation.z = kanat; aktifKus.userData.sagK.rotation.z = -kanat;
        if (cirp > 0) cirp -= dt;
      }
      // ışık izi
      if (oyun && intro <= 0) {
        izT -= dt;
        if (izT <= 0) { izT = 0.035; izListe.push({ x: 0, y: by + 0.1, z: 0.9, t: 1 }); if (izListe.length > 40) izListe.shift(); }
      }
      const m4 = new THREE.Matrix4();
      for (let i = 0; i < 40; i++) {
        const q = izListe[i];
        if (q) { q.t -= dt * 1.4; q.z += hiz * dt * (oyun ? 1 : 0); q.x -= vx * dt * (oyun ? 1 : 0); const s = Math.max(0, q.t) * 0.22; iz.setMatrixAt(i, m4.makeScale(s, s, s).setPosition(q.x, q.y, q.z)); }
        else iz.setMatrixAt(i, m4.makeScale(0, 0, 0));
      }
      iz.instanceMatrix.needsUpdate = true;
      bulutDeniz.position.y = 0; for (const n of nesneler) if (n.tur === "halka" || n.tur === "ruzgar") n.m.rotation.y += dt * (n.tur === "ruzgar" ? 3 : 0.8);
      O.hPoz.set(-yon * 1.2, by + 2.0 + sinirla(vy, -8, 8) * 0.12, 6.0); O.hBak.set(0, by + 0.4 + sinirla(vy, -8, 8) * 0.2, -7);      // düşerken kamera önden takip eder
    }
    return {
      id: "kus", ad: "Kuş Gibi Uç", elSerbest: true, elGerek: true, ipucu: "Kollarını çırp: yüksel. Kollar açık: süzül. Yana yatın: dön",
      ogretici: [
        { tr: "Kollarını kanat gibi aşağı çırp", a: Pz("yukari", { lu: -2.4, ru: 2.4, ll: -2.4, rl: 2.4 }), b: Pz("yanaAsagi"), efekt: "🐦⬆️", sonuc: "Kuş yükselir" },
        { tr: "Kollarını yana açık tut", a: Pz("yana"), b: Pz("yana", { y: 0.03 }), efekt: "🐦〰️", sonuc: "Kuş süzülerek yavaşça alçalır" },
        { tr: "Kollar açıkken gövdeni sağa ya da sola yatır", a: Pz("yana", { egim: -0.3 }), b: Pz("yana", { egim: 0.3 }), efekt: "🐦↔️", sonuc: "Kuş o yöne döner" },
        { tr: "Elmas topla, halkalardan geç, fırtına bulutlarından kaç", a: Pz("yana"), b: Pz("yanaAsagi"), efekt: "💎⭕⛈️", sonuc: "" }
      ],
      kur() {
        grup = grupYap(); dunya = new THREE.Group(); grup.add(dunya);
        bulutDoku = O.dokuYap(512,512,(c,w,h)=>{
          const im=c.createImageData(w,h),d=im.data;
          const tau=PI*2, clamp=v=>Math.max(0,Math.min(1,v));
          for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
            const u=x/w*tau,v=y/h*tau;
            const basin=Math.sin(u*2+Math.cos(v)*.9)*Math.sin(v*3-u)+.23*Math.sin(u*7+v*4);
            const coarse=.52*Math.sin(u*5+2*Math.sin(v*2))*Math.sin(v*4+u)+.26*Math.cos(u*13+v*8)+.11*Math.sin(u*27-v*37);
            const wooded=clamp((coarse+basin*.41-.10)*1.62), pasture=clamp((basin+1.3)*.38), grit=3.5*Math.sin(x*19+y*61);
            const banks=Math.abs(Math.sin(u*.5-.45-.18*Math.sin(v*2)-.05*Math.sin(v*5)));
            const river=1-clamp((banks-.012)*72), silt=1-clamp((banks-.028)*95);
            const furrow=4.0*Math.cos(v*105+u*7)*clamp(1-Math.abs(coarse)*2.5);
            const rgb=[105+31*pasture-40*wooded,116+18*pasture-30*wooded,85+14*pasture-22*wooded];
            for(let k=0;k<3;k++){
              const a=rgb[k]+furrow+grit+(14-k*4)*silt*(1-river), b=[67,103,108][k]+10*Math.sin(v*16+u*12)+12*basin;
              d[i+k]=a+(b-a)*river;
            }
            d[i+3]=255;
          }
          c.putImageData(im,0,0);
        },14,14);
        const tGeo=agac(),cGeo=cam(),eGeo=(()=>{
          const l=[];C.evL(l,0,0,2.52,1.53,2.27,0x9b927d,0x72554a,.064);
          return birlestir(l);
        })(),
          dGeo = birlestir([
            p(new THREE.CylinderGeometry(0.44, 0.64, 2.8, 12), 0xb5ac98, 0, 1.4, 0),
            p(koni(12), 0x586068, 0, 3.15, 0, 0, 0, 0, 0.6, 0.72, 0.6),
            p(yKutu(0.36, 0.62, 0.08, 0.02), R.koyuAhsap, 0, 0.34, 0.6),
            p(kure(10), 0x8f8871, 0, 2.55, 0.52, 0, 0, 0, 0.14),
            ...[0, 1, 2, 3].flatMap(i => [
              p(yKutu(0.08, 1.65, 0.05, 0.02), R.koyuAhsap, Math.sin(i * PI / 2) * 0.8, 2.55 + Math.cos(i * PI / 2) * 0.8, 0.55, 0, 0, -i * PI / 2),
              p(yKutu(0.32, 1.15, 0.035, 0.015), 0xc7b193, Math.sin(i * PI / 2) * 0.96 + Math.cos(i * PI / 2) * 0.14, 2.55 + Math.cos(i * PI / 2) * 0.96 - Math.sin(i * PI / 2) * 0.14, 0.57, 0, 0, -i * PI / 2)
            ])
          ]);
        for (let i = 0; i < 38; i++) { const g = i % 10 === 0 ? dGeo : i % 5 === 0 ? eGeo : i % 2 === 0 ? cGeo : tGeo, m = new THREE.Mesh(g, mPlastik); m.castShadow = true; m.scale.setScalar(((g === tGeo || g === cGeo) ? 1.25 + Math.random() * 0.8 : 1.15) * 2); m.rotation.y = Math.random() * 6; dunya.add(m); manzara.push(m); }
        bulutDeniz = new THREE.Mesh(new THREE.PlaneGeometry(700, 700, 55, 55), new THREE.MeshStandardMaterial({ map: bulutDoku, roughness: 1, metalness: 0, envMapIntensity: 0.3 }));
        // Low relief gives the aerial map foothills and shadow, while the old plane is already far below flight.
        const pos=bulutDeniz.geometry.attributes.position;
        for(let i=0;i<pos.count;i++){
          const x=pos.getX(i),y=pos.getY(i), g=Math.sin(x*.021)*Math.cos(y*.031), r=(Math.sin(x*.073+y*.081)+Math.cos(y*.119-x*.054))*.32;
          pos.setZ(i,Math.max(0,g+r)*3.2);
        }
        bulutDeniz.geometry.computeVertexNormals();
        bulutDeniz.rotation.x = -PI / 2; bulutDeniz.receiveShadow = true; grup.add(bulutDeniz);
        function bulutKarti(koyu) {
          return O.dokuYap(128,96,(c,w,h)=>{
            const im=c.createImageData(w,h),d=im.data;
            const puflar=[[-.54,.08,.42],[-.13,.25,.65],[.33,.06,.54],[.62,-.10,.37],[-.31,-.16,.59],[.13,-.22,.57]];
            for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
              const u=2*x/w-1,v=1-2*y/h;
              const parazit=.059*Math.sin(u*27+v*10)+.054*Math.sin(v*19-u*16)+.034*Math.cos(u*45+v*37);
              let yog=0;
              for(const [a,b,r] of puflar) yog=Math.max(yog,1-Math.hypot((u-a),(v-b)*1.23)/r);
              const alpha=Math.max(0,Math.min(1,(yog+parazit)*1.48));
              const val=(koyu?73:202)+v*(koyu?24:20)+parazit*33;
              d[i]=val;d[i+1]=val+(koyu?10:8);d[i+2]=val+(koyu?15:10);d[i+3]=alpha**1.32*(koyu?239:198);
            }
            c.putImageData(im,0,0);
          });
        }
        const havaBulut=new THREE.SpriteMaterial({map:bulutKarti(false),transparent:true,depthWrite:false,alphaTest:.025,fog:true});
        for(let i=0;i<6;i++){
          const m=new THREE.Sprite(havaBulut);
          m.position.set((Math.random()-.5)*120,24+Math.random()*20,-40-i*25);
          m.scale.set(14+(i%3)*3.4,5.1+(i%2)*2.1,1);
          dunya.add(m);manzara.push(m);m.userData.bulut=true;
        }
        const kapilar = [];
        for (let i=0;i<24;i++){
          const a=i*PI/12,b=(i+1)*PI/12;
          C.boruL(kapilar,i%4===0?0xb69861:0xc5c7be,Math.cos(a)*2,Math.sin(a)*2,0,Math.cos(b)*2,Math.sin(b)*2,0,.125);
          if(i%3===0) kapilar.push(p(yKutu(.21,.22,.12,.022),0xe7dbc1,Math.cos(a)*2,Math.sin(a)*2,.13,0,0,a));
        }
        OBJ.halka = birlestir(kapilar);
        // Görüşte yumuşak çevre işareti: okunur gümüş rüzgâr kıvrımları.
        OBJ.ruzgar = birlestir([0, 1, 2, 3, 4].map(i => p(simit(1.1 + i * 0.24, 0.043, PI * 1.45, 28), i % 2 ? 0xb6cacc : 0xd7e3df, 0, i * 0.95, 0, PI / 2, 0, i * 1.1)));
        const firtina=new THREE.Sprite(new THREE.SpriteMaterial({ map:bulutKarti(true),transparent:true,depthWrite:false,alphaTest:.03,fog:true }));
        firtina.scale.set(4.6,3.5,1); OBJ.firtina=firtina;
        // Gerçek sıcak hava balonu silüeti; olgun kumaş, dikey dilimler ve tek sepet.
        const zarf=new THREE.LatheGeometry([[-.87,.20],[-.7,.36],[-.48,.55],[-.19,.74],[.18,.83],[.46,.79],[.68,.62],[.84,.36],[.9,.001]].map(([y,r])=>new THREE.Vector2(r,y)),32);
        for(let i=0;i<3;i++){
          const renk=[0xb17e5d,0x71929e,0x9c9781][i];
          const l=[p(zarf,renk,0,.22,0),p(yKutu(.52,.38,.49,.04),0x80614d,0,-1.2,0),p(yKutu(.55,.063,.52,.02),0xab8861,0,-1.01,0)];
          for(const x of [-.2,.2]) for(const z of [-.19,.19]) C.boruL(l,0xb6b3a2,x,-1.04,z,x*.65,-.60,z*.6,.011);
          for(let j=0;j<12;j++){
            const a=j*PI/6,cs=Math.cos(a),sn=Math.sin(a);
            const iz=[[-.65,.20],[-.45,.39],[-.06,.68],[.39,.832],[.69,.775],[.92,.60],[1.06,.36]];
            for(let k=0;k<iz.length-1;k++) C.boruL(l,[0xca9d78,0x9cb5b7,0xc2b8a1][i],cs*iz[k][1],iz[k][0],sn*iz[k][1],cs*iz[k+1][1],iz[k+1][0],sn*iz[k+1][1],.012);
          }
          OBJ["balon"+i]=birlestir(l);
        }
        kusG.kiz = kusYap(0x6b4a2e, 0xd9c6a5); kusG.erkek = kusYap(0x7d8288, 0xeeeae0);      // atmaca (P1), martı (P2)
        grup.add(kusG.kiz, kusG.erkek);
        const gozlem = [
          p(C.tasGeo,0x6e807b,0,-.48,0,.15,0,.08,2.55,.58,1.97),
          p(C.tasGeo,0x65786a,1.16,-.37,.38,0,.45,.3,1.32,.7,1.11),
          p(C.tasGeo,0x7c8d77,-1.14,-.44,-.30,.14,-.14,.15,1.35,.61,1.11),
          p(yKutu(2.42,.10,2.13,.02),0x948978,0,.03,-.1)
        ];
        for(let j=0;j<8;j++){
          const a=j*PI/4,x=Math.cos(a)*1.22,z=Math.sin(a)*1.16;
          C.boruL(gozlem,0xb5ad92,x,.08,z,x,.54,z,.032);
          if(j<7)C.boruL(gozlem,0x8c887a,x,.52,z,Math.cos(a+PI/4)*1.22,.52,Math.sin(a+PI/4)*1.16,.022);
        }
        ada = dekor.parcali(gozlem,"beton");
        grup.add(ada);
        iz = new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,4), new THREE.MeshBasicMaterial({ color:0xb9cdcb,toneMapped: false, transparent: true, opacity: 0.21,depthWrite:false }), 40);
        iz.frustumCulled = false; grup.add(iz);
      },
      ac() {
        grup.visible = true; O.zeminGoster(false);
        for (const n of nesneler) birak(n); nesneler = []; O.elmasListe().length = 0; izListe = [];
        for (const m of manzara) { m.position.x = (Math.random() - 0.5) * 120; m.position.z = 14 - Math.random() * 170; if (Math.abs(m.position.x) < 12 && m.position.z > -30) m.position.x += m.position.x < 0 ? -14 : 14; if (!m.userData.bulut) m.position.y = 0; }
        O.kamHiz(10); by = 13; vy = 0; /* ağaçların üstünden başlar */ vx = 0; yon = 0; hedefYon = 0; hiz = 13; sure = 0; mesafe = 0; can = Z().kolay ? 5 : 3; dokunulmaz = 0; elmas = 0; halka = 0; intro = 1.6; sonraki = 0; kanatT = 0; cirp = 0; suzul = true; izT = 0; yuksekT = 0; yuksekYazi = false; O.tehlike(0);
        const tip = O.karakter().tip; aktifKus = kusG[tip];
        kusG.kiz.visible = kusG.erkek.visible = false;
        const renk = new THREE.Color(tip === "kiz" ? 0xff8fc8 : 0x7fd0ff), renk2 = new THREE.Color(tip === "kiz" ? 0xffe17a : 0xffffff);
        for (let i = 0; i < 40; i++) iz.setColorAt(i, i % 2 ? renk : renk2); iz.instanceColor.needsUpdate = true;
        const k = O.karakter(); O.karakterTak(k, grup, 0, by - 0.3, 0, 1, 0); ada.position.set(0, by - 0.25, 0); ada.visible = true;
        O.durusSifir(D); dalga(-60); dalga(-95);
        O.solYaz("0"); O.sagYaz(kalp(can)); O.fov(62); sahne_(0.001, false);
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.tehlike(0); for (const n of nesneler) birak(n); nesneler = []; O.elmasListe().length = 0; },
      bekle(dt) { O.tehlike(0); sahne_(dt, false); },
      guncelle(dt) {
        const zr = Z();
        if (intro > 0) {      // dönüşüm: oyuncak zıplar, döner, ışıltıyla kuşa dönüşür
          intro -= dt; const k = O.karakter();
          if (intro > 0.4) { k.kok.position.y = by - 0.3 + Math.abs(Math.sin((1.6 - intro) * 7)) * 0.5; k.kok.rotation.y += dt * (1.6 - intro) * 12; D.lKolZ = -2.6; D.rKolZ = 2.6; }
          else if (k.kok.visible) {
            k.kok.visible = false; aktifKus.visible = true; ada.visible = false;
            O.parAt(0, by, 0, 26, aktifKus === kusG.kiz ? 0xff8fc8 : 0x7fd0ff, 6, 0.16); O.parAt(0, by, 0, 14, 0xffe17a, 5, 0.12); O.cal("donusum", 0.8);
          }
          sahne_(dt, true); return 0;
        }
        sure += dt;
        const zor = Math.min(1, sure / 420); hiz = (13 + 9 * zor);
        if (!O.kameraKontrol()) {      // klavye/dokunma: boşluk/yukarı çırp, sağ-sol dön, varsayılan süzül
          hedefYon = (O.tus.ArrowRight ? 1 : 0) - (O.tus.ArrowLeft ? 1 : 0); if (O.isaretci.basili) hedefYon = sinirla((O.isaretci.x - 0.5) * 3, -1, 1);
          suzul = true;
        }
        yon += (hedefYon - yon) * us(dt, 5);
        vx = yon * 13;
        const g = suzul ? 3.2 : 11;
        vy -= g * dt; if (suzul) vy = Math.max(vy, -2.6); vy = Math.min(vy, 10);
        by += vy * dt; O.sesDongu("ruzgar", 0.22 + (suzul ? 0.1 : 0), 1);
        if (by < ALT_SINIR) {      // ağaçların üstünde yere çarpma
          by = ALT_SINIR;
          if (zr.kolay) vy = Math.max(vy, 4);
          else if (dokunulmaz <= 0) { can--; dokunulmaz = 1.5; vy = 9; O.cal("kusCarp"); O.flas(); O.sagYaz(kalp(can)); if (can <= 0) { O.cal("kaybet"); O.bitir(skor(), { baslik: "Yere düştün!", satir: "💎 " + elmas }); return 0; } }
          else vy = Math.max(vy, 6);
        }
        // Çok yükseğe uçma: kenarlarda kırmızı uyarı, üstte kalırsa can yavaşça azalır; tavanda aşağı itilir
        if (by > TAVAN_Y) { by = TAVAN_Y; vy = Math.min(vy, -1.5); }
        O.tehlike(by > YUKSEK_Y ? 0.65 + 0.35 * Math.sin(O.zaman() * 9) : by > UYARI_Y ? 0.45 * (by - UYARI_Y) / (YUKSEK_Y - UYARI_Y) : 0);
        if (by > YUKSEK_Y) {
          if (!yuksekYazi) { yuksekYazi = true; O.durumYaz("⚠️ " + T("Çok yüksektesin! Alçal")); O.cal("yanlis", 0.7); }
          yuksekT += dt;
          if (yuksekT >= (zr.kolay ? 3.5 : 2.2)) {
            yuksekT = 0; can--; O.cal("kusCarp", 0.7); O.flas(); O.sagYaz(kalp(can));
            if (can <= 0) { O.tehlike(0); O.cal("kaybet"); O.bitir(skor(), { baslik: "Çok yükseğe uçtun!", satir: "💎 " + elmas }); return 0; }
          }
        } else { yuksekT = Math.max(0, yuksekT - dt); if (yuksekYazi) { yuksekYazi = false; O.durumYaz(""); } }
        if (dokunulmaz > 0) dokunulmaz -= dt;
        const adim = hiz * dt; mesafe += adim;
        if (mesafe >= sonraki) { dalga(-110); sonraki = mesafe + hiz * (2.2 - zor * 0.8) / zr.yogun; }
        for (let i = nesneler.length - 1; i >= 0; i--) {
          const n = nesneler[i]; n.z += adim; n.x -= vx * dt; n.m.position.set(n.x, n.y, n.z);
          const dx = n.x, dy = n.y - by, dz = n.z;
          if (!n.alindi && Math.abs(dz) < 1.2) {
            if (n.tur === "halka") { if (Math.hypot(dx, dy) < 1.9) { n.alindi = true; halka++; vy += 3; O.cal("halka", 0.85); O.parAt(n.x, n.y, n.z, 16, 0xffe066, 5, 0.13); } }
            else if (n.tur === "ruzgar") { if (Math.abs(dx) < 2.2 && dy < 1 && dy > -6) { vy = Math.max(vy, 9); n.alindi = true; O.cal("ruzgarItme", 0.8); } }
            else if (dokunulmaz <= 0 && Math.hypot(dx, dy) < n.r + 0.5) {
              n.alindi = true; can--; dokunulmaz = 1.5; O.cal("kusCarp"); O.flas(); O.sarsinti(0.35); O.parAt(n.x, n.y, n.z, 14, 0xcfd6e6, 5, 0.13); O.sagYaz(kalp(can)); n.m.visible = false;
              if (can <= 0) { O.cal("kaybet"); O.bitir(skor(), { baslik: "Yere düştün!", satir: "💎 " + elmas }); return 0; }
            }
          }
          if (n.z > 14 || Math.abs(n.x) > 80) { birak(n); nesneler[i] = nesneler[nesneler.length - 1]; nesneler.pop(); }
        }
        const l = O.elmasListe();
        for (let i = l.length - 1; i >= 0; i--) {
          const e = l[i]; e.z += adim; e.x -= vx * dt;
          if (Math.abs(e.z) < 1.2 && Math.hypot(e.x, e.y - by) < 1.3) { elmas++; O.elmasAl(); O.cal("elmas", 0.6, 1 + Math.random() * 0.2); O.parAt(e.x, e.y, e.z, 5, 0x9defff, 3, 0.09); l[i] = l[l.length - 1]; l.pop(); }
          else if (e.z > 10 || Math.abs(e.x) > 80) { l[i] = l[l.length - 1]; l.pop(); }
        }
        for (const m of manzara) {      // ağaca / eve / değirmene çarpma
          if (m.userData.bulut || dokunulmaz > 0 || Math.abs(m.position.z) > 1.2) continue;
          if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
          const bb = m.geometry.boundingBox, sc = m.scale.x;
          if (Math.abs(m.position.x) < Math.max(bb.max.x, bb.max.z) * sc * 0.75 + 0.4 && by < bb.max.y * sc + 0.2) {
            can--; dokunulmaz = 1.5; vy = 9; O.cal("kusCarp"); O.flas(); O.sarsinti(0.3); O.durumYaz("🌳 " + T("Ağaca çarptın!")); O.sagYaz(kalp(can));
            if (can <= 0) { O.cal("kaybet"); O.bitir(skor(), { baslik: "Ağaca çarptın!", satir: Math.floor(mesafe) + " m" }); return 0; }
          }
        }
        for (const m of manzara) { m.position.z += adim; m.position.x -= vx * dt; if (m.position.z > 16) { m.position.z -= 175; m.position.x = (Math.random() - 0.5) * 120; } if (m.position.x > 65) m.position.x -= 130; else if (m.position.x < -65) m.position.x += 130; }
        bulutDoku.offset.y = (bulutDoku.offset.y + adim / 25) % 1; bulutDoku.offset.x = (bulutDoku.offset.x + vx * dt / 25) % 1;
        aktifKus.visible = dokunulmaz <= 0 || Math.floor(O.zaman() * 12) % 2 === 0;
        sahne_(dt, true);
        O.solYaz(String(skor())); O.fov(62 + zor * 6);
        return 0;
      },
      tus(k) { if (k === " " || k === "ArrowUp") { vy = Math.min(vy + 7, 10); cirp = 0.35; O.cal("kanat", 0.8); } },
      dokun(x, y) { if (y < 0.5) { vy = Math.min(vy + 7, 10); cirp = 0.35; } },
      poz(P, dt) {
        izle(L, P.sol.x, P.sol.y, P.tgen, P.oran, dt); izle(Rr, P.sag.x, P.sag.y, P.tgen, P.oran, dt);
        const esik = 2.6 / O.has(), ikisi = P.sol.g > 0.35 && P.sag.g > 0.35;
        // Çırpma: iki bilek birlikte hızla aşağı iner (tek çırpma = tek itiş)
        if (ikisi && cirpHazir && Math.min(L.vy, Rr.vy) > esik) { cirpHazir = false; vy = Math.min(Math.max(vy, 0) + 6.5, 10); cirp = 0.35; O.cal("kanat", 0.8); }
        else if (!cirpHazir && Math.max(L.vy, Rr.vy) < esik * 0.3) cirpHazir = true;
        // Süzülme: iki kol yana açık (bilekler omuz hizasına yakın ve gövdeden uzak)
        const acik = w => w.g > 0.35 && Math.abs(w.x - w.sx) > P.tgen * 0.9 && w.y < w.sy + P.tgovde * 0.45;
        suzul = ikisi && acik(P.sol) && acik(P.sag);
        // Yön: omuzların eğimi (yatış) + gövdenin yana kayması
        const egim = Math.atan2(P.sag.sy - P.sol.sy, (P.sag.sx - P.sol.sx) * P.oran), kayma = (P.ox - P.tx) / P.tgen;
        hedefYon = egri(egim / 0.4 + kayma * 0.35, 0.1, 1.3);
      },
      onizle() { this.ac(); intro = 0; O.karakter().kok.visible = false; ada.visible = false; aktifKus.visible = true; by = 7; yon = 0.35; cirp = 0.2; kanatT = 1.2;
        for (let i = 0; i < 18; i++) izListe.push({ x: 0.15 * i, y: 7.1 - i * 0.05, z: 0.9 + i * 0.45, t: 1 - i / 20 });
        nesneEkle("halka", -3, 8.5, -16, 2); for (let k = 0; k < 6; k++) O.elmasEkle(2.5, 7.2, -5 - k * 2.4); nesneEkle("balon1", 6, 9, -22, 1.4); sahne_(0.001, false); }
    };
  }

  // ===================================================================================================
  //  2. UZAK VURUŞ — yandan dur, bacağını geri al ve topa savur. Top seke seke uzaklara gider (yandan görünüm)
  // ===================================================================================================
  function vurus() {
    let grup, zeminM, top, isaretler = [], trambolinler = [], balonlar = [], durum_, bx, byy, bvx, bvy, atis, toplam, elmas, sarj, sarjT, enUzak, tekmeT, ayak = { sol: izci(), sag: izci() };
    let geriHazir = false, tetikHazir = true, geriYon = 0, geriT = 0, ezT = 0, yanT = 0, agaclar;
    const TOP_R = 0.32, ATIS = 5;
    function sayiDoku(n) {
      const c = document.createElement("canvas"); c.width = 128; c.height = 64; const x = c.getContext("2d");
      x.fillStyle = "#ffffff"; x.beginPath(); x.roundRect ? x.roundRect(4, 4, 120, 56, 14) : x.rect(4, 4, 120, 56); x.fill();
      x.fillStyle = "#4a2a6b"; x.font = "600 38px Fredoka, system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(n + "m", 64, 34);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
    }
    const sayiCache = {};
    function isaretGuncelle(camX) {
      const bas = Math.floor((camX - 30) / 25) * 25;
      for (let i = 0; i < isaretler.length; i++) {
        const m = isaretler[i], d = bas + i * 25; if (d < 25) { m.visible = false; continue; }
        m.visible = true; m.position.set(d, 1.4, -2.2);
        if (m.userData.d !== d) { m.userData.d = d; m.material.map = sayiCache[d] || (sayiCache[d] = sayiDoku(d)); m.material.needsUpdate = true; }
      }
    }
    function yeniAtis() {
      durum_ = "hazir"; bx = 0.95; byy = TOP_R; bvx = 0; bvy = 0; sarj = 0; tekmeT = 0; geriHazir = false; tetikHazir = true; geriYon = 0; geriT = 0; ezT = 0; yanT = 0;
      top.position.set(bx, byy, 0);
      // yol boyunca trambolin, balon ve elmaslar
      trambolinler.forEach((m, i) => { m.position.set(30 + i * 34 + Math.random() * 14, 0, 0); });
      balonlar.forEach((m, i) => { m.visible = true; m.position.set(45 + i * 40 + Math.random() * 20, 3 + Math.random() * 6, 0); });
      O.elmasListe().length = 0;
      for (let i = 0; i < 12; i++) { const x = 20 + i * 18 + Math.random() * 8; O.elmasEkle(x, 1 + Math.random() * 6, 0); }
      O.durumYaz(T("Atış") + " " + (atis + 1) + "/" + ATIS);
    }
    function vur(guc) {
      if (durum_ !== "hazir") return;
      const zr = Z(), carpan = zr.kolay ? 1.6 : zr.zor ? 1.0 : 1.25;
      const v = (12 + 26 * guc) * carpan, aci = (34 + Math.random() * 6) * PI / 180;
      bvx = v * Math.cos(aci); bvy = v * Math.sin(aci); durum_ = "ucus"; tekmeT = 0.45; ezT = 0.18; geriHazir = false;
      O.cal("topVur", 0.8 + guc * 0.2, 0.95 + guc * 0.1); O.sarsinti(0.12 + guc * 0.25); O.flas && guc > 0.8 && O.flas();
      O.parAt(bx, byy, 0, 10 + Math.round(guc * 16), 0xffffff, 4 + guc * 4, 0.12); O.parAt(bx, byy, 0, 8, 0xffe066, 5, 0.1);
      O.durumYaz(guc > 0.8 ? "💥 " + T("Süper vuruş!") : guc > 0.5 ? "⚽ " + T("Güzel!") : "⚽");
    }
    function sahne_(dt) {
      const k = O.karakter();
      O.durusSifir(D);
      if (tekmeT > 0) { tekmeT -= dt; const f = 1 - tekmeT / 0.45, s_ = Math.min(1, f * 3); D.rUst = -1.1 + 2.9 * s_ - Math.max(0, f - 0.6) * 1.2; D.rAlt = -0.9 * (1 - s_); D.lKolZ = -1.2; D.rKolZ = 0.9; D.lKolX = 0.6; D.govdeX = -0.25 * s_; D.lAlt = -0.25; }      // tam savuruş + takip
      else if (durum_ === "hazir") { const g_ = geriHazir ? 1 : sarj; D.rUst = -1.1 * g_; D.rAlt = -1.1 * g_; D.govdeX = 0.15 * g_; D.lKolZ = -0.35 - 0.5 * g_; D.rKolZ = 0.35 + 0.4 * g_; D.kalcaY = Math.sin(O.zaman() * 3) * 0.01; }
      if (ezT > 0) { ezT -= dt; const e = ezT / 0.18; top.scale.set(1 - 0.12 * e, 1 + 0.07 * e, 1 + 0.07 * e); } else top.scale.set(1, 1, 1);
      k.kok.position.set(0, 0, 0);
      top.position.set(bx, byy, 0); top.rotation.z -= bvx * dt / TOP_R;
      for (const m of trambolinler) m.children && null;
      const camX = Math.max(3, bx + 2);
      O.hPoz.set(camX, Math.max(2.6, byy * 0.55 + 2.3), 13); O.hBak.set(camX + 3, Math.max(1, byy * 0.5 + 0.8), 0);
      zeminM.position.x = Math.floor(camX / 40) * 40;
      isaretGuncelle(camX);
    }
    return {
      id: "vurus", ad: "Uzun Şut", elSerbest: true, elGerek: false, ayakGerek: true, ipucu: "Kameraya yan dur. Bacağını iyice geri al, sonra hızla öne savur",
      ogretici: [
        { tr: "Kameraya yan dur, telefon uzakta olsun (bütün vücudun görünsün)", a: Pz("duz", { yan: true }), b: Pz("duz", { yan: true }), efekt: "📱↔️🧍", sonuc: "" },
        { tr: "Bacağını geri al", a: Pz("duz", { yan: true, bacak: 0 }), b: Pz("duz", { yan: true, bacak: -0.9 }), efekt: "🦵", sonuc: "" },
        { tr: "Hızla öne savur: ne kadar hızlı, o kadar uzak", a: Pz("duz", { yan: true, bacak: -0.9 }), b: Pz("duz", { yan: true, bacak: 1.3 }), efekt: "⚽💨", sonuc: "Top uçar, seke seke gider" },
        { tr: "5 atışın toplam mesafesi skorun", a: Pz("yukari"), b: Pz("duz"), efekt: "🏆", sonuc: "" }
      ],
      kur() {
        grup = grupYap();
        const sahaDoku = O.dokuYap(512, 256, (c, w, h) => {
          for (let i = 0; i < 8; i++) {
            const x = i * w / 8, s = c.createLinearGradient(x, 0, x + w / 8, 0);
            s.addColorStop(0, i % 2 ? "#4d633b" : "#5b7248");
            s.addColorStop(1, i % 2 ? "#566a42" : "#61794e");
            c.fillStyle = s; c.fillRect(x, 0, w / 8, h);
          }
          for (let i = 0; i < 13500; i++) {
            const x = Math.random() * w, y = Math.random() * h;
            c.fillStyle = i % 2 ? "rgba(40,53,30,.23)" : "rgba(126,146,81,.25)";
            c.fillRect(x, y, 0.9 + Math.random() * 2, 1 + Math.random() * 3);
          }
          for (let i = 0; i < 1800; i++) {
            const x = Math.random() * w, y = Math.random() * h;
            c.strokeStyle = i % 2 ? "#72884f70" : "#40583570"; c.lineWidth = 0.9;
            c.beginPath(); c.moveTo(x, y);
            c.quadraticCurveTo(x - 2 + i % 4, y - 1.4, x - 2 + i % 5, y - 3.3);
            c.stroke();
          }
        }, 20, 4);
        O.kaliteDokuKaydet?.(sahaDoku);
        const sahaMalzeme = new THREE.MeshStandardMaterial({ map: sahaDoku, bumpMap: sahaDoku, bumpScale: 0.065, roughness: 0.93 });
        C.kaplama.uygula(sahaMalzeme, "cim");
        zeminM = new THREE.Mesh(new THREE.PlaneGeometry(400, 40), sahaMalzeme);
        zeminM.rotation.x = -PI / 2; zeminM.receiveShadow = true; grup.add(zeminM);
        top = yipranmisTop(TOP_R); top.castShadow = true; grup.add(top);
        for (let i = 0; i < 6; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ depthWrite: false })); m.scale.set(2.2, 1.1, 1); m.userData.d = -1; grup.add(m); isaretler.push(m); }
        // Futbol ribaund ağı (topu sektiren eğik çerçeve): çelik boru çerçeve, gergin ağ, lastik bağlar, ayaklar
        const trGeo = (() => {
          const l = [], egim = 0.55, Y = 0.95, E = 1.25;
          const boru = (ax, ay, az, bx, by, bz) => C.boruL(l, 0x2c2e31, ax, ay, az, bx, by, bz, 0.04);
          const ust = [Y * Math.cos(egim) * 1.0, Y * 1.0], alt = [0, 0.18];
          for (const s of [-1, 1]) { boru(-E * 0.5, alt[1], s * E, ust[0] - 0.6, ust[1], s * E); boru(-E * 0.5, alt[1], s * E, 0.5, 0, s * E); boru(ust[0] - 0.6, ust[1], s * E, 0.5, 0, s * E); }
          boru(-E * 0.5, alt[1], -E, -E * 0.5, alt[1], E); boru(ust[0] - 0.6, ust[1], -E, ust[0] - 0.6, ust[1], E);
          const ax0 = -E * 0.5, ay0 = alt[1], ax1 = ust[0] - 0.6, ay1 = ust[1];
          for (let i = 1; i < 8; i++) { const t = i / 8; C.boruL(l, 0xe9e6dd, ax0 + (ax1 - ax0) * t, ay0 + (ay1 - ay0) * t, -E, ax0 + (ax1 - ax0) * t, ay0 + (ay1 - ay0) * t, E, 0.008); }
          for (let i = 1; i < 12; i++) { const z = -E + i * E / 6; C.boruL(l, 0xe9e6dd, ax0, ay0, z, ax1, ay1, z, 0.008); }
          return birlestir(l);
        })();
        const trMat = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:.14,envMapIntensity:.2});
        const balMat = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.67,metalness:.15,envMapIntensity:.18});
        O.triplanarPbrUygula?.(trMat, { olcek: 0.7, ton: 0.14, puruz: 0.20, kabarti: 0.028, ao: 0.12, anahtar: "o2Tram" });
        O.triplanarPbrUygula?.(balMat, { olcek: 0.9, ton: 0.12, puruz: 0.18, kabarti: 0.022, ao: 0, anahtar: "o2Balon" });
        for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(trGeo, trMat); m.castShadow = true; grup.add(m); trambolinler.push(m); }
        for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(balonGeo(0xc2b78c), balMat); m.castShadow = true; grup.add(m); balonlar.push(m); }
        const servis=[];
        for(const zz of [-6.7,6.7]){
          C.bankL(servis,13.3,zz,zz>0?PI:0);
          for(const xx of [17.1,20.4]) for(const dz of [-.73,.73]) C.boruL(servis,0x6b7779,xx,.04,zz+dz,xx,2.32,zz+dz,.043);
          servis.push(p(yKutu(3.68,.10,1.72,.032),0x697976,18.75,2.34,zz,0,0,.025));
          for(let i=0;i<7;i++) servis.push(p(yKutu(.11,.015,1.7,.006),0x818a81,17.21+i*.52,2.4,zz));
        }
        grup.add(dekor.parcali(servis,"boyaliCelik"));
        sahaIsiklari(grup,[[5,-8],[22,-8]], [6,.2,0]);
        // Low terraced grandstand near the player start opens into the existing long-distance field.
        const tribun=[];
        for(let i=0;i<7;i++){
          const xx=3+i*3.1;
          for(let r=0;r<4;r++){
            C.kutu(tribun,0x737974,xx,.27+r*.37,-9.4-r*.84,3.07,.49,.88);
            C.kutu(tribun,r%2?0x525b68:0x414e59,xx,.54+r*.37,-9.4-r*.84,2.96,.09,.64);
          }
          if(i%2===0)C.kutu(tribun,0x535c60,xx,2.38,-11.97,.14,4.76,.15);
        }
        C.kutu(tribun,0x525e64,12.3,4.77,-11.45,22.1,.17,3.9,.025);
        grup.add(dekor.parcali(tribun,"beton",false,2.4));
        // Arka plan: taş tabanlı beyaz stadyum çiti, flamalar, vuruş çizgisi + yeşil tepeler + çeşitli ağaçlar + köy evleri ve değirmenler
        const citP = [
          p(yKutu(610, 0.018, 0.102, 0.007), 0xeaf2d7, 270, 0.016, 4.9),
          p(yKutu(610, 0.018, 0.102, 0.007), 0xeaf2d7, 270, 0.016, -4.9),
          p(yKutu(520, 0.11, 0.11, 0.025), R.beyaz, 240, 0.88, -6),
          p(yKutu(520, 0.1, 0.1, 0.02), R.beyaz, 240, 0.44, -6),
          p(yKutu(0.22, 0.03, 14, 0.01), R.beyaz, 0.95, 0.02, 0),
          p(simit(2.2, 0.07, PI * 2, 28), R.beyaz, 0.95, 0.025, 0, PI / 2, 0, 0)
        ];
        for (let i = 0; i < 66; i++) {
          const cx = -20 + i * 8;
          citP.push(
            p(yKutu(0.32, 0.22, 0.32, 0.04), 0x9aa4b5, cx, 0.11, -6),
            p(yKutu(0.18, 1.06, 0.18, 0.04), R.beyaz, cx, 0.56, -6),
            p(sil(8), 0xd0d2d4, cx, 1.12, -6, 0, 0, 0, 0.1, 0.03, 0.1)
          );
          if (i % 3 === 0) citP.push(p(sil(6), R.beyaz, cx, 2.0, -6, 0, 0, 0, 0.045, 1.8, 0.045), p(yKutu(0.9, 0.55, 0.02, 0.005), [0x2a4d7a, 0x8a2a2a, 0x2f5e3f, 0x5a5f66][i % 4], cx + 0.48, 2.55, -6));      // kulüp bayrakları
        }
        // Mesafe saha çizgileri (her 25 metrede)
        for (let d = 25; d <= 475; d += 25) citP.push(p(yKutu(0.16, 0.025, 11.5, 0.01), 0xf6fff6, d, 0.02, -0.2));
        grup.add(ag(citP, false));
        // Bölgesel örneklemeler: kamera yakınındaki koru kalsın, uzaktaki ağaçlar tek 600 m küreyle hep çizilmesin.
        const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e3=new THREE.Euler(), kon=new THREE.Vector3(), olc=new THREE.Vector3();
        agaclar = new THREE.Group();
        for(const [geo,adet,aralik,z0,zB] of [[agac(),64,9.5,-10,7.3],[cam(),72,8.4,-15,9.5]]){
          for(let bas=0;bas<adet;bas+=9){
            const boy=Math.min(9,adet-bas), parca=new THREE.InstancedMesh(geo,mPlastik,boy);
            for(let j=0;j<boy;j++){
              const i=bas+j, sc=1.15+Math.random()*1.18;
              e3.set(0,Math.random()*6,0);q.setFromEuler(e3);
              kon.set(-23+i*aralik+Math.random()*4,0,z0-Math.random()*zB);olc.setScalar(sc);
              m4.compose(kon,q,olc);parca.setMatrixAt(j,m4);
            }
            parca.instanceMatrix.needsUpdate=true;parca.computeBoundingSphere();agaclar.add(parca);
          }
        }
        grup.add(agaclar);
        // Arka vadi tepeleri, sevimli köy evleri ve yel değirmenleri (uzak manzara zenginliği)
        const vadi = [];
        const yamac=new THREE.SphereGeometry(1,22,13), hPoz=yamac.getAttribute("position");
        for(let k=0;k<hPoz.count;k++){
          const x=hPoz.getX(k),y=hPoz.getY(k),z=hPoz.getZ(k), n=Math.sin(x*7+y*6)*Math.cos(z*8-x*5);
          hPoz.setXYZ(k,x*(1+n*.06),y*(1+n*.12),z*(1+n*.08));
        }
        yamac.computeVertexNormals();
        for (let i = 0; i < 24; i++) {
          const tx = -20 + i * 26 + (i % 2) * 8, ry = 4.2 + (i % 3) * 2.4;
          vadi.push(p(yamac, i % 2 ? 0x728a63 : 0x658163, tx, -ry * 0.25, -28 - (i % 3) * 4, -.16, i*.57, .08, 16 + (i % 3) * 5, ry, 12));
        }
        const evRenk = [0xcec5ac, 0xbcada2, 0xb4c0be, 0xc6b998];
        for (let i = 0; i < 11; i++) {
          const ex = 8 + i * 52, ez = -14 - (i % 2) * 3.5;
          if (i % 3 === 1) {      // yel değirmeni
            vadi.push(
              p(new THREE.CylinderGeometry(0.95, 1.35, 5.2, 12), 0xb8ae98, ex, 2.6, ez),
              p(koni(12), 0x5a6264, ex, 5.8, ez, 0, 0, 0, 1.25, 1.5, 1.25),
              p(yKutu(0.75, 1.25, 0.14, 0.04), R.koyuAhsap, ex, 0.65, ez + 1.28),
              p(kure(10), 0x716150, ex, 4.7, ez + 1.05, 0, 0, 0, 0.28),
              ...[0, 1, 2, 3].map(k => p(yKutu(0.55, 2.8, 0.08, 0.02), 0xa2a094, ex + Math.sin(k * PI / 2 + 0.4) * 1.45, 4.7 + Math.cos(k * PI / 2 + 0.4) * 1.45, ez + 1.15, 0, 0, -k * PI / 2 - 0.4))
            );
          } else {                 // kır evi
            C.evL(vadi, ex, ez, 3.9, 2.8, 3.3, evRenk[i % 4], i % 2 ? 0x9e5f49 : 0x9c7857);
          }
        }
        grup.add(ag(vadi, false));
        // Çim şeridinin dışında taş bordürlü tarhlar ve ortak yapraklı çalılar.
        const cl = [];
        for (let i = 0; i < 24; i++) {
          const x = -10 + i * 24;
          const z = -8.4 - (i % 3) * 0.54;
          C.caliL(cl, x, z, 0.58 + i % 3 * 0.17);
          C.cayirL(cl, x + 1.15, z + 0.45, 0.8);
          for (let j = -1; j <= 1; j++) cl.push(p(yKutu(0.46, 0.12, 0.26, 0.035), 0x9da5a5, x + j * 0.49, 0.06, z + 0.79));
        }
        grup.add(ag(cl, false));
      },
      ac() {
        grup.visible = true; O.zeminGoster(false);
        const k = O.karakter(); O.karakterTak(k, grup, 0, 0, 0, 1, -PI / 2);
        atis = 0; toplam = 0; elmas = 0; enUzak = 0; yeniAtis();
        O.solYaz("0"); O.sagYaz("⚽ 1/" + ATIS); O.fov(50); sahne_(0.001);
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.elmasListe().length = 0; },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (durum_ === "hazir" && !O.kameraKontrol()) {       // klavye: boşluğu basılı tut, bırakınca vur
          const bas = O.tus[" "] || O.tus.ArrowUp || O.isaretci.basili;
          if (bas) sarj = Math.min(1, sarj + dt / 1.1); else if (sarj > 0) { vur(sarj); sarj = 0; }
        }
        if (durum_ === "ucus") {
          bvy -= 14 * dt; bx += bvx * dt; byy += bvy * dt; if (yanT > 0) yanT -= dt;
          if (yanT <= 0 && byy < 1.15 && byy > TOP_R + 0.05) {      // trambolinin yanına çarparsa da sektirir
            const tr = trambolinler.find(m => Math.abs(m.position.x - bx) < 1.6);
            if (tr) { yanT = 0.5; bvy = Math.max(Math.abs(bvy), 9); bvx = Math.max(bvx, 6) * 1.05; O.cal("trambolin", 0.85, 1.05); O.parAt(bx, 0.6, 0, 10, 0x9defff, 4, 0.12); }
          }
          if (byy <= TOP_R) {
            byy = TOP_R;
            const tr = trambolinler.find(m => Math.abs(m.position.x - bx) < 1.4);
            if (tr && bvy < -2) { bvy = Math.max(-bvy * 1.05, 11); bvx *= 1.05; O.cal("trambolin", 0.85); O.parAt(bx, 0.5, 0, 10, 0x9defff, 4, 0.12); }
            else if (bvy < -1.5) { bvy = -bvy * 0.5; bvx *= 0.82; O.cal("topSek", 0.75); }
            else { bvy = 0; bvx *= Math.exp(-dt * 1.6); }
          }
          for (const b of balonlar) if (b.visible && Math.hypot(b.position.x - bx, b.position.y - byy) < 0.9) { b.visible = false; bvx += 4; bvy = Math.max(bvy, 0) + 5; O.cal("balonPatla", 0.85); O.parAt(b.position.x, b.position.y, 0, 14, 0xff6fa0, 5, 0.13); }
          const l = O.elmasListe();
          for (let i = l.length - 1; i >= 0; i--) if (Math.hypot(l[i].x - bx, l[i].y - byy) < 1.0) { elmas++; O.elmasAl(); O.cal("elmas", 0.6); O.parAt(l[i].x, l[i].y, 0, 5, 0x9defff, 3, 0.09); l[i] = l[l.length - 1]; l.pop(); }
          if (byy <= TOP_R + 0.01 && Math.abs(bvx) < 0.6) {
            const m = Math.round(bx); toplam += m; enUzak = Math.max(enUzak, m); atis++; durum_ = "bitti";
            O.durumYaz(m + " m!"); O.cal("gol", 0.5 + Math.min(0.5, m / 120));
            setTimeout(() => {
              if (!grup.visible) return;
              if (atis >= ATIS) { O.cal("kaybet", 0.6); O.bitir(toplam + elmas * O.ELMAS_PUAN, { baslik: "Vuruşlar bitti!", satir: T("En uzak") + ": " + enUzak + " m" }); }
              else { yeniAtis(); O.sagYaz("⚽ " + (atis + 1) + "/" + ATIS); }
            }, 1500);
          }
          O.solYaz(String(toplam + Math.round(Math.max(0, bx)) + elmas * O.ELMAS_PUAN));
        }
        sahne_(dt);
        return 0;
      },
      poz(P, dt) {
        if (durum_ !== "hazir") return;
        // Tam vuruş şart: önce ayak kalçanın bir yanına geri gider (geri alma), sonra hızla diğer yana savrulur
        let enIyi = null, enD = 0;
        for (const [ad, a] of [["sol", P.ayakSol], ["sag", P.ayakSag]]) {
          if (a.g < 0.35) continue; izle(ayak[ad], a.x, a.y, P.tgen, P.oran, dt);
          const d = (a.x - P.kalcaX) * P.oran / P.tgen; if (Math.abs(d) > Math.abs(enD)) { enD = d; enIyi = ad; }
        }
        if (!enIyi) return;
        const h = O.has(), geriEsik = 0.55 / h, ileriEsik = 0.35 / h, hizEsik = 4 / h, v = ayak[enIyi].vx * P.oran;
        if (geriT > 0) geriT -= dt;
        if (Math.abs(enD) > geriEsik && (!geriHazir || Math.sign(enD) === geriYon)) { geriHazir = true; geriYon = Math.sign(enD); geriT = 0.9; sarj = 1; }      // geri alındı
        else if (geriHazir && geriT <= 0) { geriHazir = false; sarj = 0; }
        if (geriHazir && Math.sign(enD) === -geriYon && Math.abs(enD) > ileriEsik && Math.abs(v) > hizEsik && Math.sign(v) === -geriYon) {
          vur(sinirla((Math.abs(v) - hizEsik * 0.5) / (hizEsik * 2.2), 0.2, 1));
        }
      },
      onizle() { this.ac(); durum_ = "hazir"; bx = 0.95; byy = TOP_R; tekmeT = 0.36; ezT = 0.12; sahne_(0.001); O.hPoz.set(2.2, 1.6, 6.2); O.hBak.set(1.6, 0.85, 0); }      // vuruş anı: top ayakta, çocuk kadrajda
    };
  }

  // ===================================================================================================
  //  3. ŞEKİL DUVARI — üstünde poz şeklinde delik olan duvar gelir; o pozu al ve delikten geç
  // ===================================================================================================
  function duvar() {
    const POZLAR = POZ_ORTAK;      // Dans Pisti ile ortak pozlar (pozlar.js); bacaklı pozlar zorlukla çoğalır
    const OLCEK_D = 1.15;
    let grup, duvarM, arkaM, duvarC, duvarCtx, duvarDk, dz, hiz, hedef, sonIdx = -1, can, skor, seri, sure, gecti, carpT, sonraT, tusla;
    const oy = { a: 0, ab: 0 }, oyR = { a: 0, ab: 0 }, kL = { a: -0.15, ab: -0.15 }, kR = { a: 0.15, ab: 0.15 }, var_ = { v: false };
    const bac = bacakYeni(), gosO = bacakYeni();      // oyuncunun ölçülen bacakları, oyuncağın gösterilen bacakları
    function duvarCiz(pz) {
      const c = duvarCtx, w = duvarC.width, h = duvarC.height;
      c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, w, h);
      // Modular plywood sheet: irregular grain, staple shadows and surface scuffs.
      c.fillStyle="#9a7958";c.fillRect(0,0,w,h);
      for(let y=0;y<6;y++)for(let x=0;x<9;x++){
        const u=x*64-18,v=y*64, ton=136+(x*17+y*9)%28;
        c.fillStyle=`rgb(${ton+19},${ton-10},${ton-44})`;c.fillRect(u+1,v+1,63,63);
        for(let n=0;n<19;n++){
          const a=u+(n*13+x*7+y*11)%62,b=v+(n*31+x*8+y*4)%61;
          c.strokeStyle=n%3?"rgba(65,42,29,.20)":"rgba(232,201,159,.18)";
          c.lineWidth=.36+(n%4)*.15;c.beginPath();c.moveTo(a,b);
          c.bezierCurveTo(a-3,b+18*Math.sin(n),a+2,b+8,a-1,b+30);c.stroke();
        }
        c.fillStyle="#54473c";
        for(const dx of [4,59]) for(const dz of [5,58]) c.fillRect(u+dx,v+dz,2,2);
      }
      // Kontrastlı sıcak kenar ışığı; parkur yönlendirmesi, oyuncak parıltısı değil.
      // Delik: oyuncağın gerçek boyunda (dünya ölçüsünde) silüet. Duvar 6,8 x 5,1 birim, alt kenarı yerde.
      const S = OLCEK_D, X = x => (x + 3.4) / 6.8 * w, Y = y => (5.1 - y) / 5.1 * h, U = u => u / 6.8 * w;
      const B = pz.B || {}, cy = (B.c || 0) * 0.32 * S, Yd = y => Y(y - cy);      // çömelme: üst gövde aşağı iner
      const omuzY = 1.31 * S, kalcaY = 0.84 * S;
      // Silüet: ek = kenarlık için kalınlık (ışıklı çerçeve önce kalın çizilir, sonra delik açılır)
      function siluet(ek) {
        c.lineCap = "round"; c.lineJoin = "round";
        c.beginPath(); c.arc(X(0), Yd(1.98 * S), U(0.46 * S) + ek, 0, 7); c.fill();                                   // kafa + saç
        c.lineWidth = U(0.72 * S) + ek * 2; c.beginPath(); c.moveTo(X(0), Yd(omuzY)); c.lineTo(X(0), Yd(kalcaY - 0.1)); c.stroke();      // gövde
        c.lineWidth = U(0.3 * S) + ek * 2;      // bacaklar: pozdaki gibi yana açık, dizi kalkık ya da çömelmiş
        for (const [yon, yan, kalk] of [[-1, B.yL || 0, B.kL || 0], [1, B.yR || 0, B.kR || 0]]) {
          const hx = yon * 0.2 * S, hy = kalcaY - 0.05 * S - cy, c_ = B.c || 0;
          const dx = yon * (0.24 + 0.24 * c_) * S, dy = kalk ? 0.62 * S : c_ ? 0.36 * S : 0.48 * S, ax = yon * (0.28 + 0.46 * yan - 0.04 * kalk) * S, ay = kalk ? 0.36 * S : (0.1 + 0.08 * yan) * S;
          c.beginPath(); c.moveTo(X(hx), Y(hy)); c.lineTo(X(yan ? (hx + ax) / 2 : dx), Y(yan ? (hy + ay) / 2 : dy)); c.lineTo(X(ax), Y(ay)); c.stroke();
        }
        c.beginPath(); c.moveTo(X(-0.36 * S), Yd(kalcaY + 0.08 * S)); c.lineTo(X(0.36 * S), Yd(kalcaY + 0.08 * S)); c.stroke();      // kalça
        c.lineWidth = U(0.26 * S) + ek * 2;
        for (const [yon, ac] of [[-1, pz.L], [1, pz.R]]) {      // kol gövdeden uzakta ayrı yarık; omuzdan kısa bir bağla gövdeye bağlanır
          const xo = yon * 0.34 * S, x0 = yon * 0.8 * S, y0 = omuzY + 0.05 * S, x1 = x0 + Math.sin(ac[0]) * 0.3 * S, y1 = y0 - Math.cos(ac[0]) * 0.3 * S, x2 = x1 + Math.sin(ac[1]) * 0.3 * S, y2 = y1 - Math.cos(ac[1]) * 0.3 * S;
          c.beginPath(); c.moveTo(X(xo), Yd(omuzY)); c.lineTo(X(x0), Yd(y0)); c.lineTo(X(x1), Yd(y1)); c.lineTo(X(x2), Yd(y2)); c.stroke(); c.beginPath(); c.arc(X(x2), Yd(y2), U(0.17 * S) + ek, 0, 7); c.fill();
        }
      }
      // Uzaktan net görünsün: parlak, ışıklı kenarlık (dış parıltı + beyaz çizgi), sonra delik
      c.globalCompositeOperation = "source-over";
      c.shadowColor = "#b4a985"; c.shadowBlur = 9; c.fillStyle = c.strokeStyle = "#d1ad65"; siluet(U(0.16));
      c.shadowBlur = 0; c.fillStyle = c.strokeStyle = "#ffffff"; siluet(U(0.07));
      c.globalCompositeOperation = "destination-out"; c.fillStyle = c.strokeStyle = "#000"; siluet(0);
      c.globalCompositeOperation = "source-over"; duvarDk.needsUpdate = true;
    }
    function yeniDuvar() {
      const zr = Z(), oran = !O.kameraKontrol() ? 0 : zr.kolay ? 0.12 : 0.15 + 0.45 * Math.min(1, sure * zr.rampa / 300);      // bacaklı poz payı
      const i = pozSec(POZLAR, sonIdx, oran, ayakGordu(bac)); sonIdx = i; hedef = POZLAR[i];
      duvarCiz(hedef); dz = -48; gecti = false; tusla = false; duvarM.visible = arkaM.visible = true; duvarM.rotation.set(0, 0, 0); duvarM.position.y = 2.6;
      O.durumYaz(hedef.ad);
    }
    function hata() {
      if (!var_.v) return 9;
      let e = 0;
      e += Math.abs(sar(oy.a - hedef.L[0])) + Math.abs(sar(oy.ab - hedef.L[1])) + Math.abs(sar(oyR.a - hedef.R[0])) + Math.abs(sar(oyR.ab - hedef.R[1]));
      return e / 4 + bacakHata(hedef, bac);
    }
    function sahne_(dt) {
      const k = us(dt, 12); kolYumusat(kL, var_.v ? oy : { a: -0.15, ab: -0.15 }, k); kolYumusat(kR, var_.v ? oyR : { a: 0.15, ab: 0.15 }, k);
      O.durusSifir(D); kolYaz(D, kL, kR, false);
      bacakYumusat(gosO, var_.v && bac, k); bacakYaz(O.karakter(), D, gosO, false);
      if (carpT > 0) { carpT -= dt; D.govdeX = 0.6 * Math.min(1, carpT * 3); }
      duvarM.position.z = dz; arkaM.position.z = dz - 0.35;
      O.hPoz.set(0, 3.0, 6.4); O.hBak.set(0, 1.9, -8);
    }
    return {
      id: "duvar", ad: "Şekil Duvarı", elSerbest: true, elGerek: true, ipucu: "Duvardaki deliğin şeklini al, delikten geç!",
      ogretici: [
        { tr: "Duvarda bir poz şeklinde delik var", a: Pz("yana"), b: Pz("yana"), efekt: "🧱", sonuc: "Duvar sana doğru gelir" },
        { tr: "Duvar gelmeden aynı pozu al", a: Pz("duz"), b: Pz("yukari"), efekt: "🙆", sonuc: "Karakterin senin gibi durur" },
        { tr: "Poz tutarsa delikten geçersin, tutmazsa duvara çarparsın", a: Pz("yana"), b: Pz("yana"), efekt: "✅💥", sonuc: "" },
        { tr: "Bazı deliklerde bacak da var: ayağını yana aç, dizini kaldır ya da çömel", a: Pz("duz"), b: Pz("duz", { ar: 0.45 }), efekt: "🦵", sonuc: "Bacakların kamerada görünsün" }
      ],
      kur() {
        grup = grupYap();
        duvarC = document.createElement("canvas"); duvarC.width = 512; duvarC.height = 384; duvarCtx = duvarC.getContext("2d");
        duvarDk = new THREE.CanvasTexture(duvarC); duvarDk.colorSpace = THREE.SRGBColorSpace; duvarDk.wrapS = duvarDk.wrapT = THREE.ClampToEdgeWrapping;
        duvarM = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 5.1), new THREE.MeshStandardMaterial({ map: duvarDk, emissive: 0xffffff, emissiveMap: duvarDk, emissiveIntensity: 0.11, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.92, metalness: 0 }));
        duvarM.castShadow = true; duvarM.position.y = 2.55; grup.add(duvarM);
        arkaM = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 5.1), new THREE.MeshStandardMaterial({ map: duvarDk, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, color: 0x9f9f93, roughness: 0.8 }));
        arkaM.position.y = 2.55; grup.add(arkaM);
        const l = [];
        for (const x of [-3.65, 3.65]) {
          O.N.plyoL(l, x, 0, -2, 0.92, 0.2);
          O.N.plyoL(l, x, 0.92, -2, 0.62, -0.3, 0x9c7a52);
          l.push(p(yKutu(0.12, 0.01, 52, 0.004), 0xc9a23a, x, 0.006, -24));      // zemin bandı (sarı yer bandı)
        }
        grup.add(dekor.parcali(l,"boyaliCelik"),dekor.sporArkasi(18,-37));
        const salon=tesisModulu(5.7,5.8,35,"atolye");
        salon.position.z=5;grup.add(salon);
      },
      ac() {
        grup.visible = true; O.susGoster(true); O.karakterTak(O.karakter(), grup, 0, 0, 0, OLCEK_D, 0);
        can = Z().kolay ? 5 : 3; skor = 0; seri = 0; sure = 0; carpT = 0; sonraT = 0; var_.v = false; Object.assign(gosO, bacakYeni()); hiz = 9 * Z().hiz; yeniDuvar();
        O.solYaz("0"); O.sagYaz(kalp(can)); O.fov(56); sahne_(0.001);
      },
      kapat() { grup.visible = false; O.susGoster(false); bacakSifirla(O.karakter()); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        const zr = Z(); sure += dt; hiz = (9 + Math.min(1, sure * zr.rampa / 300) * 7) * zr.hiz;
        if (sonraT > 0) { sonraT -= dt; if (sonraT <= 0) yeniDuvar(); sahne_(dt); return 0; }
        dz += hiz * dt;
        if (!gecti && dz >= -0.3) {
          gecti = true;
          const tol = (zr.kolay ? 0.8 : zr.zor ? 0.45 : 0.58) * sinirla(O.has(), 0.6, 1.8);      // pozlar daha şekilli istenir
          const iyi = O.kameraKontrol() ? hata() < tol : tusla;
          if (iyi) { seri++; skor += 20 + Math.min(seri, 10) * 3; O.cal("basari", 0.8); O.parAt(0, 2.5, 0.3, 20, 0xffe066, 6, 0.13); O.durumYaz("⭐ Harika!"); }
          else { can--; seri = 0; carpT = 0.5; O.cal("duvarCarp"); O.flas(); O.sarsinti(0.4); O.parAt(0, 2, 0.3, 24, 0xb3aaa0, 7, 0.15); O.durumYaz("Kaçtı!"); duvarM.visible = arkaM.visible = false; O.sagYaz(kalp(can));
            if (can <= 0) { O.cal("kaybet"); O.bitir(skor, { baslik: "Duvara çarptın!", satir: "" }); return 0; } }
          O.solYaz(String(skor));
        }
        if (dz > 8) { duvarM.visible = arkaM.visible = false; sonraT = Math.max(0.3, 1.2 - sure * 0.004); }
        sahne_(dt);
        return 0;
      },
      tus(k) { if (k === " " || k === "ArrowUp") tusla = true; },
      dokun() { tusla = true; },
      poz(P) { var_.v = P.sol.g > 0.3 && P.sag.g > 0.3; kolAci(P.sol, P.oran, oy); kolAci(P.sag, P.oran, oyR); bacakOlc(P, bac); },
      onizle() { this.ac(); hedef = POZLAR[2]; duvarCiz(hedef); dz = -9; var_.v = true; oy.a = oy.ab = -2.3; oyR.a = oyR.ab = 2.3; kL.a = kL.ab = -2.3; kR.a = kR.ab = 2.3; sahne_(0.001); }
    };
  }

  // ===================================================================================================
  //  4. KALECİ — toplar kaleye gelir; ellerinle, ayaklarınla ve gövdenle kurtar. Tüm vücut oyuncağa yansır (vucut.js):
  //     yana yürüdükçe oyuncak da yürüyerek kayar, bacağını açınca / kaldırınca oyuncağın bacağı da açılır. Gövdeni yana yatırınca o da yatar, çok yatınca plonjon atar.
  // ===================================================================================================
  function kaleci() {
    const OLCEK = 1.6, UZAT = 1.35, KZ = -12, TR = 0.32;      // kaleci kalenin önünde, bize dönük; top kamera tarafından kaleye fırlar
    const KX = 4.2, KY = 3.3;      // kale: direkler ±KX, üst direk KY (eskisinden biraz büyük)
    const V = vucutKur(O, { kolAci, kolYumusat, kolYaz, us, sar });
    let grup, top, kEldiven = [], o, can, skor, seri, sure, sayac, sut, kurtardiT, golT, tutX, tutY, sekV = null;
    const w1 = new THREE.Vector3(), w2 = new THREE.Vector3();
    function sutAt() {
      const zr = Z(), zor = Math.min(1, sure * zr.rampa / 300), alcak = Math.random() < 0.38;      // alçak toplar: ayakla kurtarılır
      const tx = (Math.random() * 2 - 1) * (KX - 0.6), ty = alcak ? 0.3 + Math.random() * 0.45 : 0.8 + Math.random() * (KY - 1.1), T_ = Math.max(0.8, (1.75 - zor * 0.7) / zr.hiz);
      sut = { x0: top.position.x, y0: 0.32, z0: 3.2, tx, ty, t: 0, T: T_, egri: (Math.random() - 0.5) * 2.2, yay: alcak ? 0.5 : 1.4 };
      O.cal("topVur", 0.8); O.parAt(top.position.x, 0.3, 3.2, 8, 0xffffff, 3, 0.1); O.sarsinti(0.08);
    }
    const segUzak = (px, py, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = sinirla(((px - a.x) * dx + (py - a.y) * dy) / Math.max(1e-6, dx * dx + dy * dy), 0, 1); return Math.hypot(px - a.x - dx * t, py - a.y - dy * t); };
    // Topu tutan uzuv: kafa, gövde, iki kol ve iki bacağın gerçek (dünyadaki) konumlarıyla. Döner: null | "el" | "ayak" | "govde"
    function kimTutar(x, y) {
      const k = o.k, S = OLCEK;
      k.bas.getWorldPosition(w1); if (Math.hypot(x - w1.x, y - (w1.y + 0.04 * S)) < 0.42 * S + TR) return "govde";      // kafa ve saç
      k.govde.getWorldPosition(w1); if (Math.abs(x - w1.x) < 0.42 * S + TR && Math.abs(y - (w1.y + 0.3 * S)) < 0.45 * S + TR) return "govde";
      for (const [om, dr, el] of [["solOmuz", "solDirsek", o.uz[0]], ["sagOmuz", "sagDirsek", o.uz[1]]]) {
        if (Math.hypot(x - el.p.x, y - el.p.y) < 0.62 + TR) return "el";      // eldiven geniş tutar
        k[om].getWorldPosition(w1); k[dr].getWorldPosition(w2);
        if (segUzak(x, y, w1, w2) < 0.17 * S + TR || segUzak(x, y, w2, el.p) < 0.17 * S + TR) return "el";
      }
      for (const [kl, dz, ay] of [["solKalca", "solDiz", o.uz[2]], ["sagKalca", "sagDiz", o.uz[3]]]) {
        if (Math.hypot(x - ay.p.x, y - ay.p.y) < 0.38 + TR) return "ayak";
        k[kl].getWorldPosition(w1); k[dz].getWorldPosition(w2);
        if (segUzak(x, y, w1, w2) < 0.17 * S + TR || segUzak(x, y, w2, ay.p) < 0.15 * S + TR) return "ayak";
      }
      return null;
    }
    // Bacaklar kadrajda değilse (yakından / oturarak oynuyorsa) kaleci hazır duruşta dizlerini hafif büker
    const hazirDurus = (Dd, oy) => { if (!oy.bL.gor && !oy.bR.gor) { Dd.lUst += 0.35; Dd.rUst += 0.35; Dd.lAlt -= 0.6; Dd.rAlt -= 0.6; Dd.kalcaY -= 0.12; } };
    // Gövde yatışı: oyuncak da o yana yatar; çok yatınca o yana plonjon atar (uzanma mesafesi artar), sonra kalkar
    function yatisGuncelle(dt) {
      const P_ = o.pl;
      if (P_.t > 0) {
        P_.t += dt; const f = P_.t < 0.22 ? P_.t / 0.22 : P_.t < 0.75 ? 1 : Math.max(0, 1 - (P_.t - 0.75) / 0.45);
        o.donZ = yaklas(o.donZ, P_.yon * 1.2 * f, us(dt, 18)); o.ekX = sinirla(P_.yon * 1.3 * f, -KX + 0.4 - o.x, KX - 0.4 - o.x); o.ekY = 0.3 * Math.sin(Math.min(1, P_.t / 0.5) * PI) * f;
        if (P_.t > 1.2) { P_.t = 0; P_.bekle = 0.5; }
      } else {
        P_.bekle -= dt;
        o.donZ += (sinirla(o.egim, -1, 1) * 0.32 - o.donZ) * us(dt, 10); o.ekX += (0 - o.ekX) * us(dt, 10); o.ekY += (0 - o.ekY) * us(dt, 10);
        if (Math.abs(o.egim) > 1.05 && P_.bekle <= 0) { P_.t = 1e-3; P_.yon = Math.sign(o.egim); O.cal("savur", 0.7); }
      }
    }
    function sahne_(dt) {
      yatisGuncelle(dt);
      V.oyuncuCiz(o, dt);
      if (sut) {
        const f = sut.t / sut.T, x = yaklas(sut.x0, sut.tx, f) + Math.sin(f * PI) * sut.egri, y = yaklas(sut.y0, sut.ty, f) + Math.sin(f * PI) * sut.yay, zz = yaklas(sut.z0, KZ + 0.7, f);
        top.position.set(x, y, zz); top.rotation.x -= dt * 14;
      } else if (sekV) {      // ayakla / yumrukla uzaklaştırılan top geri seker
        sekV.y -= 14 * dt; top.position.addScaledVector(sekV, dt); top.rotation.x += dt * 12;
        if (top.position.y < 0.32) { top.position.y = 0.32; sekV.y = Math.abs(sekV.y) * 0.45; sekV.x *= 0.7; sekV.z *= 0.7; }
        kurtardiT -= dt; if (kurtardiT <= 0) { sekV = null; top.position.set((Math.random() - 0.5) * 2, 0.32, 3.2); }
      } else if (kurtardiT > 0) {           // kurtarış: top eldivende kısa durur, sonra öne düşer
        kurtardiT -= dt; if (kurtardiT < 0.5) { top.position.z += dt * 5; top.position.y = Math.max(0.3, top.position.y - dt * 4); } else top.position.set(tutX, tutY, KZ + 0.7);
        if (kurtardiT <= 0) top.position.set((Math.random() - 0.5) * 2, 0.32, 3.2);
      } else if (golT > 0) {
        golT -= dt; top.position.z = Math.max(top.position.z - dt * 6, KZ - 2.0); top.position.y = Math.max(0.3, top.position.y - dt * 2);
        if (golT <= 0) top.position.set((Math.random() - 0.5) * 2, 0.32, 3.2);
      }
      O.hPoz.set(o.x * 0.15, 2.4, 7.4); O.hBak.set(o.x * 0.2, 1.75, KZ);
    }
    return {
      id: "kaleci", ad: "Kaleci", elSerbest: true, elGerek: true, ipucu: "Ellerinle ve ayaklarınla topu kurtar. Yana yürüyerek kaleyi koru; çok yana yatarsan karakter o yana plonjon atar",
      ogretici: [
        { tr: "Top kaleye gelir: elini topun geldiği yere uzat", a: Pz("duz"), b: Pz("yana", { lu: -2.3, ll: -2.3 }), efekt: "🧤⚽", sonuc: "Karakterin topu tutar" },
        { tr: "Alçak topa bacağını uzat", a: Pz("duz"), b: Pz("duz", { al: 0.55 }), efekt: "🦵⚽", sonuc: "Ayağınla kurtarırsın" },
        { tr: "Çok yana yat: karakter o yana plonjon atar", a: Pz("duz"), b: Pz("yana", { lu: -2.3, ll: -2.3, egim: -0.55, x: -0.15 }), efekt: "🧤💨", sonuc: "Uzaktaki topa yetişirsin" },
        { tr: "Yana yürü", a: Pz("onde", { x: -0.3 }), b: Pz("onde", { x: 0.3 }), yuru: true, efekt: "↔️🥅", sonuc: "Kaleci de yürüyerek kayar" },
        { tr: "Kaçırırsan gol olur, can gider", a: Pz("yukari"), b: Pz("yana"), efekt: "❤️", sonuc: "" }
      ],
      kur() {
        grup = grupYap();
        const gz = KZ - 0.8, DR = 1.6, l = [
          p(sil(14), R.beyaz, -KX, KY / 2, gz, 0, 0, 0, 0.14, KY, 0.14), p(sil(14), R.beyaz, KX, KY / 2, gz, 0, 0, 0, 0.14, KY, 0.14),
          p(sil(14), R.beyaz, 0, KY, gz, 0, 0, PI / 2, 0.14, KX * 2 + 0.2, 0.14),
          p(kure(12), R.beyaz, -KX, KY, gz, 0, 0, 0, 0.16), p(kure(12), R.beyaz, KX, KY, gz, 0, 0, 0, 0.16),
          // Arka kale destek direkleri
          p(sil(10), 0xdbe3ee, -KX, KY / 2, gz - DR, 0, 0, 0, 0.07, KY, 0.07), p(sil(10), 0xdbe3ee, KX, KY / 2, gz - DR, 0, 0, 0, 0.07, KY, 0.07),
          p(sil(10), 0xdbe3ee, 0, KY, gz - DR, 0, 0, PI / 2, 0.07, KX * 2, 0.07),
          p(sil(10), 0xdbe3ee, -KX, KY, gz - DR / 2, PI / 2, 0, 0, 0.07, DR, 0.07), p(sil(10), 0xdbe3ee, KX, KY, gz - DR / 2, PI / 2, 0, 0, 0.07, DR, 0.07)
        ];
        for (let i = -7; i <= 7; i++) l.push(p(sil(4), 0xe8eef8, i * 0.58, KY / 2, gz - DR, 0, 0, 0, 0.022, KY, 0.022), p(sil(4), 0xe8eef8, i * 0.58, KY, gz - DR / 2, PI / 2, 0, 0, 0.02, DR, 0.02));
        for (let j = 0; j < 6; j++) l.push(p(sil(4), 0xe8eef8, 0, 0.3 + j * 0.6, gz - DR, 0, 0, PI / 2, 0.022, KX * 2, 0.022));
        for (const sx of [-KX, KX]) for (let j = 0; j < 6; j++) l.push(p(sil(4), 0xe8eef8, sx, 0.3 + j * 0.6, gz - DR / 2, PI / 2, 0, 0, 0.022, DR, 0.022));
        l.push(p(yKutu(19, 0.03, 0.14, 0.01), R.beyaz, 0, 0.02, gz), p(yKutu(12.4, 0.03, 0.14, 0.01), R.beyaz, 0, 0.02, KZ + 5), p(yKutu(0.14, 0.03, 5.8, 0.01), R.beyaz, -6.2, 0.02, KZ + 2.1), p(yKutu(0.14, 0.03, 5.8, 0.01), R.beyaz, 6.2, 0.02, KZ + 2.1),
          p(kure(12), R.beyaz, 0, 0.02, 2.2, 0, 0, 0, 0.22, 0.02, 0.22));
        // Beton teras, gerçek oturma sıraları ve cam rüzgâr paravanı; karikatür kafa kümeleri yok.
        const teras=[];
        for(let row=0;row<5;row++){
          const z=KZ-7-row*1.35, y=.3+row*.72;
          for(const x of [-10.1,10.1]) {
            teras.push(p(yKutu(15.45,.62,1.48,.03),row%2?0x7d817c:0x8a8d83,x,y,z));
            for(let i=0;i<14;i++){
              const xx=x-6.94+i*1.05;
              const c=(i+row)%7===0?0x6b7470:row<2?0x3a555b:0x545e60;
              teras.push(p(yKutu(.61,.064,.49,.025),c,xx,y+.361,z+.13),p(yKutu(.60,.41,.09,.025),c,xx,y+.53,z-.13,.08));
            }
          }
          if(row>0) teras.push(p(yKutu(3.25,.37,1.35,.022),0x666c69,0,y-.08,z+.11));
        }
        for(let i=0;i<8;i++){
          const x=-14+i*4;
          teras.push(p(yKutu(3.7,.69,.14,.023),0x314149,x,.39,KZ-4.5),p(yKutu(3.49,.042,.16,.008),0x819a98,x,.65,KZ-4.5));
        }
        grup.add(dekor.parcali(teras,"beton"));
        // İkiz stadyum projektör kuleleri
        const kule = [], lmb = [], trib = [];
        for (const sx of [-13.5, 13.5]) {
          for (const dx of [-0.29, 0.29]) for (const dz of [-0.21, 0.21]) {
            kule.push(p(sil(10), 0, sx + dx, 4.58, KZ - 6.55 + dz, 0, 0, 0, 0.048, 9.16, 0.048));
          }
          for (let i = 0; i < 9; i++) {
            const y = 0.5 + i;
            kule.push(p(yKutu(0.66, 0.047, 0.51, 0.016), 0, sx, y, KZ - 6.55),
              p(yKutu(0.05, 1.12, 0.052, 0.008), 0, sx, y + 0.46, KZ - 6.3, 0, 0, i % 2 ? 0.56 : -0.56));
          }
          trib.push(p(yKutu(2.49, 1.28, 0.27, 0.083), 0x354760, sx, 9.2, KZ - 6.2, 0.2));
          for (const dx of [-0.81, -0.27, 0.27, 0.81]) for (const dy of [-0.28, 0.28]) {
            trib.push(p(yKutu(0.49, 0.43, 0.14, 0.062), 0x738597, sx + dx, 9.2 + dy, KZ - 6.01));
            lmb.push(p(yKutu(0.38, 0.32, 0.064, 0.044), 0xfff6d0, sx + dx, 9.2 + dy, KZ - 5.925));
          }
        }
        for (const sx of [-16, 0, 16]) {
          trib.push(p(yKutu(15.3, 0.18, 3.25, 0.07), 0x326ab4, sx, 5.7, KZ - 12.0, 0.145));
          trib.push(p(yKutu(15.3, 0.22, 0.28, 0.035), 0xf5f3df, sx, 5.46, KZ - 10.45));
          for (const x of [sx - 7.4, sx + 7.4]) trib.push(p(yKutu(0.18, 4.9, 0.18, 0.025), 0x394e66, x, 3, KZ - 13.2));
        }
        grup.add(ag(l, false), ag(trib, false, mBoya), ag(kule, false, mCelik), ag(lmb, false, mParlak));
        top = yipranmisTop(.32); top.castShadow = true; grup.add(top);
        sahaIsiklari(grup,[[-10,KZ-3.5],[10,KZ-3.5]], [0,.35,KZ+1]);
        // Wet turf detail at the crease, without affecting keeper or ball collision.
        const yama=[],geo=new THREE.PlaneGeometry(1,1);
        for(let j=0;j<56;j++){
          const x=(j%14-6.5)*.81+Math.sin(j*13)*.31,z=KZ-4+Math.floor(j/14)*2.18+Math.sin(j*2)*.66;
          yama.push(p(geo, j%4?0x4b5f4b:0x728070,x,.027,z,-PI/2,0,j*.7,.57+j%3*.21,.15+j%4*.11,1));
        }
        grup.add(ag(yama,false,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.08,envMapIntensity:.45})));
        // Spor kaleci eldivenleri (sol ve sağ el için aynalı: beyaz lateks avuç içi, neon yeşil dolgulu sırt, 4 parmak + başparmak ve cırtlı bilek bandı)
        const eldivenYap = s => {
          const neon = 0x99a562, koyu = 0x27313a, avuc = 0xd7dccf;
          const parcalar = [
            p(yKutu(0.21, 0.19, 0.115, 0.048), avuc, 0, -0.268, -0.015),                // beyaz lateks avuç içi
            p(yKutu(0.2, 0.17, 0.06, 0.03), neon, 0, -0.265, 0.032),                    // neon sırt dolgusu
            p(yKutu(0.16, 0.04, 0.04, 0.012), koyu, 0, -0.255, 0.058),                  // sırt darbe bandı
            p(sil(16), koyu, 0, -0.17, 0, 0, 0, 0, 0.095, 0.095, 0.088),                // elastik bilek bandı
            p(yKutu(0.18, 0.052, 0.045, 0.016), neon, 0, -0.17, -0.078),                // cırtlı bilek şeridi
            // Başparmak (iç tarafa dönük)
            p(kapsul(0.036, 0.062), avuc, -s * 0.115, -0.255, -0.04, 0.32, 0, s * 0.65),
            p(kapsul(0.028, 0.046), neon, -s * 0.115, -0.252, -0.015, 0.32, 0, s * 0.65)
          ];
          for (let f = 0; f < 4; f++) {
            const u = f - 1.5, boyF = 0.068 - Math.abs(u) * 0.008;
            parcalar.push(
              p(kapsul(0.028, boyF), avuc, s * u * 0.048, -0.375 - (1.5 - Math.abs(u)) * 0.009, -0.018, 0.14, 0, -s * u * 0.06),
              p(kapsul(0.022, boyF * 0.72), neon, s * u * 0.048, -0.368 - (1.5 - Math.abs(u)) * 0.008, 0.006, 0.14, 0, -s * u * 0.06)
            );
          }
          return ag(parcalar, true, mBoya);
        };
        kEldiven = [eldivenYap(-1), eldivenYap(1)];
      },
      ac() {
        grup.visible = true; O.zeminHarita(cimDoku(), 0.95);
        const k = O.karakter(); O.karakterTak(k, grup, 0, 0, KZ, OLCEK, PI);
        k.solDirsek.add(kEldiven[0]); k.sagDirsek.add(kEldiven[1]); k.solOmuz.scale.setScalar(UZAT); k.sagOmuz.scale.setScalar(UZAT);
        o = V.oyuncuYap(k, 0, OLCEK, { bize: true, z: KZ, kayMax: 2.6, kayOlcek: 0.72, xMax: KX - 1.2, durus: hazirDurus });
        Object.assign(o, { egim: 0, donZ: 0, ekX: 0, ekY: 0, pl: { t: 0, yon: 1, bekle: 0 } });
        o.hL.a = o.hL.ab = o.kL.a = o.kL.ab = -0.6; o.hR.a = o.hR.ab = o.kR.a = o.kR.ab = 0.6;
        can = Z().kolay ? 6 : 4; skor = 0; seri = 0; sure = 0; sayac = 1.8; sut = null; sekV = null; kurtardiT = golT = 0;
        top.position.set(0, 0.32, 3.2);
        O.solYaz("0"); O.sagYaz(kalp(can)); O.fov(54); sahne_(0.001);
      },
      kapat() { grup.visible = false; O.zeminHarita(null); V.sifirla(O.karakter()); O.karakter().kok.rotation.z = 0; kEldiven.forEach(e => e.removeFromParent()); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        sure += dt;
        if (!O.kameraKontrol()) {      // fare/dokunma: işaretçiye en yakın el uzanır; ok tuşları kaleciyi kaydırır
          o.kayX = sinirla(o.kayX + ((O.tus.ArrowRight ? 1 : 0) - (O.tus.ArrowLeft ? 1 : 0)) * dt * 3, -2.6, 2.6);
          const yariY = (7.4 - KZ) * Math.tan(27 * PI / 180), px = (O.isaretci.x - 0.5) * 2 * yariY * O.kamera.aspect, py = 1.75 + (0.5 - O.isaretci.y) * 2 * yariY;
          V.isaretciKol(o, px, py, OLCEK);
        }
        if (!sut && !sekV && kurtardiT <= 0 && golT <= 0) { sayac -= dt; if (sayac <= 0) sutAt(); }
        if (sut) {
          sut.t += dt;
          if (sut.t >= sut.T) {
            const x = top.position.x, y = top.position.y, kim = kimTutar(x, y);
            sut = null;
            if (kim) {
              seri++; skor += 10 + Math.min(seri, 10) * 2 + (kim === "ayak" ? 5 : 0);
              const ayak = kim === "ayak" ? (o.uz[2].v.length() > o.uz[3].v.length() ? o.uz[2] : o.uz[3]) : null;
              if (ayak || kim === "govde") {      // ayakla / gövdeyle kurtarış: top sahaya geri seker
                const v = ayak ? Math.max(4, ayak.v.length()) : 3;
                sekV = new THREE.Vector3((x - o.x) * 0.6 + (ayak ? ayak.v.x * 0.3 : 0), 3 + v * 0.35, 6 + v * 0.8); kurtardiT = 1.4;
                O.cal(ayak ? "topVur" : "topYakala", 1); O.durumYaz((ayak ? "🦵 " + T("Ayakla kurtarış!") : "💪 " + T("Kurtarış!")));
              } else { kurtardiT = 0.9; tutX = x; tutY = y; O.cal("topYakala", 1); O.durumYaz("🧤 " + T("Kurtarış!")); }
              O.parAt(x, y, KZ + 0.8, 16, 0xffe066, 5, 0.12);
            }
            else { can--; seri = 0; golT = 0.9; O.cal("golYeme", 0.95); O.flas(); O.sarsinti(0.3); O.durumYaz("⚽ " + T("Gol!")); O.sagYaz(kalp(can)); if (can <= 0) { O.cal("dudukUzun", 0.8); O.cal("kaybet"); O.bitir(skor, { baslik: "Maç bitti!", satir: "" }); return 0; } }
            sayac = Math.max(0.6, 1.6 - sure * Z().rampa * 0.006) / Z().yogun;
            O.solYaz(String(skor));
          }
        }
        sahne_(dt);
        return 0;
      },
      poz(P) {
        V.vucutOku(P, o);      // omuz çizgisinin eğimi (ekranın sağı +): oyuncak o yana yatar, çok yatınca plonjon
        if (P.sol.g > 0.3 && P.sag.g > 0.3 && P.sol.sx !== undefined) o.egim = sinirla(Math.atan2(P.sag.sy - P.sol.sy, (P.sag.sx - P.sol.sx) * (P.oran || 1)) / 0.45 * O.has(), -1.6, 1.6);
      },
      onizle() {
        this.ac(); o.hL.a = o.hL.ab = o.kL.a = o.kL.ab = -2.2; o.var = true; o.bR.gor = true; o.bR.za = o.lR.za = 0.7; o.bR.xa = o.lR.xa = 0.3;
        sutAt(); sut.t = sut.T * 0.7; sut.tx = -2.6; sut.ty = 2.3; sahne_(0.001); O.hPoz.set(0.3, 2.3, -3.2); O.hBak.set(0, 1.5, KZ);      // v5.155: kart resmi yakından
      }
    };
  }

  // ===================================================================================================
  //  5. DAVULCU — notalar davullara iner; doğru davula, tam zamanında yumrukla vur
  // ===================================================================================================
  function davulcu() {
    const PED = [{ x: -1.35, y: 1.05, ust: false, ses: "davulKick", renk: R.kirmizi }, { x: -1.75, y: 2.35, ust: true, ses: "zil", renk: R.sari },
      { x: 1.75, y: 2.35, ust: true, ses: "zil", renk: R.sari }, { x: 1.35, y: 1.05, ust: false, ses: "davulTom", renk: R.mavi }];
    const DUSUS = 4.0, SARKI = 90;      // nota düşüş süresi (iki kat yavaş), şarkı uzunluğu (sn)
    const GEC = 0.9;      // nota çizgiyi geçtikten sonra bu kadar süre içinde vurulursa kabul
    let geriKalan = 0;
    let grup, notaAg, cubuklar = [], notalar = [], pedM = [], pedT = [0, 0, 0, 0], vurAnim = [0, 0], sure, beatT, bpm, can, skor, seri, kacan, kL, kR, hL, hR, sonSaniye;
    const L = izci(), Rr = izci(); let hazirL = true, hazirR = true;
    const m4 = new THREE.Matrix4();
    function vurus(i) {
      pedT[i] = 0.16; vurAnim[i < 2 ? 0 : 1] = 1.0; O.cal(PED[i].ses, 0.9);
      let en = null, enF = 9;
      const pencere = (Z().kolay ? 0.32 : Z().zor ? 0.18 : 0.24) + 0.3;      // +0,3 sn tolerans
      for (const n of notalar) if (n.serit === i && !n.vuruldu && !n.kacti && n.t > DUSUS - pencere && n.t < DUSUS + GEC) { const f = Math.abs(n.t - DUSUS); if (f < enF) { enF = f; en = n; } }
      if (en) {
        const gec = en.t - DUSUS > pencere;      // geçtikten sonra vurdu: kabul edilir, notalar o kadar geri çekilip ritme denk getirilir
        en.vuruldu = true; seri++; const mukemmel = !gec && enF < pencere * 0.45; skor += (mukemmel ? 20 : gec ? 6 : 10) + Math.min(seri, 20);
        if (gec) { geriKalan = en.t - DUSUS; O.durumYaz("⏪ " + T("Geç ama oldu!")); }
        O.parAt(PED[i].x, PED[i].y + 0.3, 1.2, 10, mukemmel ? 0xffe066 : 0x9defff, 4, 0.11); if (!gec) O.durumYaz(mukemmel ? "⭐ Harika!" : "👍 İyi");
        if (seri % 16 === 0 && can < 5) { can++; O.sagYaz(kalp(can)); }
        O.solYaz(String(skor));
      }
    }
    function sahne_(dt) {
      const k = us(dt, 18); kolYumusat(kL, hL, k); kolYumusat(kR, hR, k);
      for (let s = 0; s < 2; s++) if (vurAnim[s] > 0) vurAnim[s] = Math.max(0, vurAnim[s] - dt / 0.24);
      const darbe = s => { const u = 1 - vurAnim[s]; return vurAnim[s] <= 0 ? 0 : u < 0.35 ? Math.sin(u / 0.35 * PI / 2) : Math.cos((u - 0.35) / 0.65 * PI / 2); };
      const vSol = darbe(0), vSag = darbe(1), ritim = Math.sin(O.zaman() * (bpm / 60) * PI);
      O.durusSifir(D);
      // Karakter bize dönük (rotation.y = PI): ekranın SOLU (kırmızı davul) = sagOmuz + cubuklar[1], ekranın SAĞI (mavi davul) = solOmuz + cubuklar[0]
      if (O.kameraKontrol()) {
        kolYaz(D, kL, kR, true);
        D.rKolX = 0.72 - vSol * 0.48; D.lKolX = 0.72 - vSag * 0.48;
        D.rDirX = 0.35 - vSol * 0.25; D.lDirX = 0.35 - vSag * 0.25;
      } else {
        // PC / dokunmatik: davulların üstünde hazır duruş + hızlı aşağı vuruş ve geri sekme
        D.rKolX = 1.65 - vSol * 0.88 + Math.sin(O.zaman() * 4) * 0.04; D.rDirX = 0.62 - vSol * 0.45; D.rKolZ = 0.42 + vSol * 0.14;
        D.lKolX = 1.65 - vSag * 0.88 - Math.sin(O.zaman() * 4) * 0.04; D.lDirX = 0.62 - vSag * 0.45; D.lKolZ = -0.42 - vSag * 0.14;
      }
      D.kalcaY = -0.05 - Math.abs(ritim) * 0.025 - (vSol + vSag) * 0.035;
      D.govdeY = (vSol - vSag) * 0.18; D.govdeX = -0.06 - (vSol + vSag) * 0.08; D.basX = 0.08 + Math.abs(ritim) * 0.05;
      cubuklar[1].rotation.x = 0.55 + vSol * 0.68;      // ekranın solu (kırmızı davul)
      cubuklar[0].rotation.x = 0.55 + vSag * 0.68;      // ekranın sağı (mavi davul)
      for (let i = 0; i < 4; i++) { if (pedT[i] > 0) pedT[i] -= dt; const s = 1 + Math.max(0, pedT[i]) * 1.25; pedM[i].scale.set(s, 1 / s, s); }
      let j = 0;
      for (const n of notalar) {
        if (j >= 60) break;
        const pd = PED[n.serit], f = n.t / DUSUS, y = pd.y + 0.35 + (1 - f) * 6.5, s = n.vuruldu ? 0 : 0.42;
        notaAg.setMatrixAt(j, m4.makeScale(s, s * 0.5, s).setPosition(pd.x, y, 1.25)); notaAg.setColorAt(j, new THREE.Color(pd.renk)); j++;
      }
      notaAg.count = j; notaAg.instanceMatrix.needsUpdate = true; if (notaAg.instanceColor) notaAg.instanceColor.needsUpdate = true;
      O.hPoz.set(0, 2.4, 7.4); O.hBak.set(0, 2.1, 0);
    }
    function bolge(w, P, sol) { return sol ? 0 : 3; }      // sadece iki davul: sol el kırmızı, sağ el mavi (ziller kaldırıldı)
    return {
      id: "davul", ad: "Davul Çal", elSerbest: true, elGerek: true, ipucu: "Nota inince: sol yumruk kırmızı, sağ yumruk mavi davul!",
      ogretici: [
        { tr: "Sol yumruğunu biraz kaldırıp indir: kırmızı davul", a: Pz("onde", { lu: -0.9, ll: -1.9 }), b: Pz("onde", { lu: -0.6, ll: -0.9 }), efekt: "🥁", sonuc: "Az kaldırmak yeter" },
        { tr: "Sağ yumruğunu biraz kaldırıp indir: mavi davul", a: Pz("onde", { ru: 0.9, rl: 1.9 }), b: Pz("onde", { ru: 0.6, rl: 0.9 }), efekt: "🥁", sonuc: "" },
        { tr: "Nota davula değdiği an vur!", a: Pz("onde"), b: Pz("yanaAsagi"), efekt: "🎵⏱️", sonuc: "" }
      ],
      kur() {
        grup = grupYap();
        PED.forEach((pd, i) => {
          const g = new THREE.Group();
          if (pd.ust) {
            g.add(ag([p(sil(22), 0xffe27a, 0, 0, 0, 0.25, 0, 0, 0.75, 0.04, 0.75)], true, mMetal), ag([p(sil(10), 0, 0, -1.2, 0, 0, 0, 0, 0.04, 2.4, 0.04)], true, mCelik));
          } else {
            const govde = [
              p(sil(24), pd.renk, 0, -0.25, 0, 0.2, 0, 0, 0.64, 0.52, 0.64),
              p(sil(24), 0xfbfdff, 0, 0.02, -0.05, 0.2, 0, 0, 0.61, 0.04, 0.61),
              p(simit(0.34, 0.018, PI * 2, 24), pd.renk, 0, 0.042, -0.055, PI / 2 + 0.2, 0, 0)
            ];
            const krom = [
              p(simit(0.64, 0.052, PI * 2, 28), 0, 0, 0.01, -0.05, PI / 2 + 0.2, 0, 0),
              p(simit(0.64, 0.042, PI * 2, 28), 0, 0, -0.49, 0.05, PI / 2 + 0.2, 0, 0),
              p(sil(10), 0, 0, -0.78, 0, 0, 0, 0, 0.045, 0.66, 0.045),
              ...[0, 1, 2].map(k => p(sil(8), 0, Math.cos(k * PI * 2 / 3) * 0.26, -0.96, Math.sin(k * PI * 2 / 3) * 0.26, 0.5 * Math.sin(k * PI * 2 / 3), 0, -0.5 * Math.cos(k * PI * 2 / 3), 0.032, 0.45, 0.032))
            ];
            for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; krom.push(p(sil(8), 0, Math.cos(a) * 0.65, -0.24, Math.sin(a) * 0.65, 0.2, 0, 0, 0.032, 0.44, 0.032)); }
            for (let k = 0; k < 12; k++) {
              const a = k * PI / 6;
              govde.push(p(yKutu(0.09, 0.17, 0.042, 0.014), 0x354256, Math.sin(a) * 0.648, -0.21, Math.cos(a) * 0.648, 0.2, a));
              krom.push(p(kure(10), 0, Math.sin(a) * 0.671, -0.095, Math.cos(a) * 0.67, 0, 0, 0, 0.034, 0.035, 0.032));
            }
            govde.push(p(yKutu(0.24, 0.123, 0.045, 0.024), 0xf1d18f, 0, -0.249, 0.648));
            g.add(dekor.parcali(govde,"ahsap",true,.8), ag(krom, true, mCelik));
          }
          g.position.set(pd.x, pd.y, 1.25); g.visible = !pd.ust; grup.add(g); pedM.push(g);
        });
        const cubuk = [
          p(new THREE.LatheGeometry([[0,0],[0.033,0],[0.036,0.07],[0.034,0.58],[0.018,0.79],[0.015,0.84],[0,0.84]].map(([r,y]) => new THREE.Vector2(r,y)), 20), 0xd7a066, 0, 0, 0, PI),
          p(kure(14), 0xffecc1, 0, -0.86, 0, 0, 0, 0, 0.028, 0.052, 0.028),
          p(sil(16), 0x992a41, 0, -0.15, 0, 0, 0, 0, 0.038, 0.26, 0.038)
        ];
        for (let i = 0; i < 7; i++) cubuk.push(p(simit(0.037, 0.004, PI * 2, 14), i % 2 ? 0xe75451 : 0xe58d70, 0, -0.04 - i * 0.035, 0, PI / 2));
        const cubukGeo = birlestir(cubuk);
        for (let i = 0; i < 2; i++) { const c = new THREE.Group(), m = new THREE.Mesh(cubukGeo, mPlastik); m.castShadow = true; c.add(m); c.rotation.x = 0.7; cubuklar.push(c); }
        notaAg = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 20), new THREE.MeshStandardMaterial({ roughness: 0.22, emissive: 0x3a3a3a }), 60);
        notaAg.frustumCulled = false; notaAg.count = 0; grup.add(notaAg);
        // Konser sahnesi: kenar şeritli podyum, hoparlörler, krom ışık kafesi ve renkli parlayan spotlar
        const sah = [
          p(yKutu(8.4, 0.28, 4.8, 0.09), 0x504b43, 0, 0.14, 0.3),
          p(yKutu(8.48, 0.07, 4.88, 0.03), 0xa08b6b, 0, 0.26, 0.3),
        ];
        for (const k of [-1, 1]) {      // bize dönük sahne hoparlörleri
          const hx = k * 3.4, hy = 1.0, hz = 1.95, ry = -k * 0.3, on = 0.37, sx = Math.sin(ry), cx = Math.cos(ry);
          const yer = (dx, dy) => [hx + dx * cx + on * sx, hy + dy, hz - dx * sx + on * cx];
          sah.push(p(yKutu(0.95, 1.35, 0.72, 0.09), 0x262038, hx, hy, hz, 0, ry, 0), p(yKutu(0.99, 0.06, 0.76, 0.02), R.sari, hx, hy + 0.66, hz, 0, ry, 0));
          for (const [dy, r] of [[-0.25, 0.3], [0.38, 0.14]]) {
            const [x, y, z] = yer(0, dy);
            sah.push(p(simit(r, 0.035, PI * 2, 24), 0x8b95a8, x, y, z, 0, ry, 0), p(kure(16), 0x3a3550, x, y, z - 0.02 * cx, 0, ry, 0, r * 0.92, r * 0.92, r * 0.35), p(kure(10), 0x5c6475, x, y, z + 0.04 * cx, 0, ry, 0, r * 0.32));
            for (let i = -5; i <= 5; i++) {
              const q = i * r / 6, boy = Math.sqrt(r * r * 0.87 - q * q) * 2;
              const [vx, vy, vz] = yer(q, dy);
              const [hx, hy, hz] = yer(0, dy + q);
              sah.push(p(yKutu(0.011, boy, 0.012, 0.003), 0x353c48, vx + sx * 0.074, vy, vz + cx * 0.074, 0, ry),
                p(yKutu(boy, 0.011, 0.012, 0.003), 0x495260, hx + sx * 0.084, hy, hz + cx * 0.084, 0, ry));
            }
          }
        }
        const kaf = [
          p(sil(10), 0, -5.8, 2.7, -3.0, 0, 0, 0, 0.09, 5.4, 0.09),
          p(sil(10), 0, 5.8, 2.7, -3.0, 0, 0, 0, 0.09, 5.4, 0.09),
          p(yKutu(12.0, 0.2, 0.2, 0.04), 0, 0, 5.3, -3.0)
        ];
        const spot = [];
        for (let i = 0; i < 6; i++) {
          const lx = -5.0 + i * 2.0;
          kaf.push(p(sil(10), 0, lx, 5.05, -2.95, 0.35, 0, 0, 0.18, 0.32, 0.18));
          spot.push(p(kure(12),[0xe5c592,0xc6d8d9,0xe1d6b9][i%3], lx, 4.86, -2.84, 0, 0, 0, 0.26));
        }
        grup.add(dekor.parcali(sah,"boyaliCelik"), ag(kaf, false, mCelik), ag(spot, false, mParlak));
        grup.add(dekor.sporArkasi(15,-6.3,"muzik"));
        const studyo=tesisModulu(6.2,5.9,11.4,"studyo");
        studyo.position.z=4.5;grup.add(studyo);
        const ana=new THREE.PointLight(0xff8246,27,10,2), dolgu=new THREE.PointLight(0x72a4d6,32,11,2);
        ana.position.set(3.6,3.2,-2.8);dolgu.position.set(-3.7,3.5,-3.1);grup.add(ana,dolgu);
      },
      ac() {
        grup.visible = true; O.susGoster(true); const kr = O.karakter(); O.karakterTak(kr, grup, 0, 0.25, 0.6, 1.25, PI);      // davullara yakın: kollar ve çubuklar davulların önüne gelir
        kr.solDirsek.add(cubuklar[0]); kr.sagDirsek.add(cubuklar[1]); cubuklar.forEach(c => c.position.set(0, -0.27, 0));      // çubuklar ellerde: davullara yetişir
        kL = { a: -0.6, ab: -1.8 }; kR = { a: 0.6, ab: 1.8 }; hL = { a: -0.6, ab: -1.8 }; hR = { a: 0.6, ab: 1.8 };
        notalar = []; vurAnim = [0, 0]; sure = 0; beatT = 1.2; bpm = Z().kolay ? 72 : Z().zor ? 100 : 86; can = 5; skor = 0; seri = 0; kacan = 0; geriKalan = 0; sonSaniye = -1;
        O.solYaz("0"); O.sagYaz("⏱ " + SARKI); O.fov(52); sahne_(0.001);
      },
      kapat() { grup.visible = false; notalar = []; O.susGoster(false); cubuklar.forEach(c => c.removeFromParent()); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        const zr = Z();
        if (geriKalan > 0) {      // geç vuruştan sonra notalar kısa bir an geri sarılır (ritim yeniden denk gelir)
          const d = Math.min(geriKalan, dt * 3); geriKalan -= d; for (const n of notalar) if (!n.vuruldu && !n.kacti) n.t = Math.max(0, n.t - d);
          sahne_(dt); return 0;
        }
        sure += dt; bpm = Math.min(130, (zr.kolay ? 72 : zr.zor ? 100 : 86) + sure * zr.rampa * 0.08);
        const kalan = Math.max(0, Math.ceil(SARKI - sure));
        O.sagYaz("⏱ " + kalan);
        if (kalan <= 10 && kalan > 0 && kalan !== sonSaniye) { sonSaniye = kalan; O.cal("metronom", 0.45); }
        if (sure >= SARKI) { O.cal("kazan"); O.bitir(skor, { baslik: "Şarkı bitti!", satir: "" }); return 0; }
        beatT -= dt;
        if (beatT <= 0) {      // her vuruşta (dörtlükte) nota üret
          beatT += 60 / bpm;
          const olas = zr.kolay ? 0.5 : zr.zor ? 0.85 : 0.7;
          if (Math.random() < olas) { const s = Math.random() < 0.5 ? 0 : 3; notalar.push({ serit: s, t: 0, vuruldu: false }); if (!zr.kolay && Math.random() < 0.15) notalar.push({ serit: 3 - s, t: 0, vuruldu: false }); }
        }
        for (let i = notalar.length - 1; i >= 0; i--) {
          const n = notalar[i]; n.t += dt;
          const pencere = zr.kolay ? 0.32 : zr.zor ? 0.18 : 0.24;
          if (!n.vuruldu && !n.kacti && n.t > DUSUS + GEC) { n.kacti = true; seri = 0; O.durumYaz(T("Kaçtı!")); }      // can gitmez, sadece seri sıfırlanır
          if ((n.vuruldu || n.kacti) && n.t > DUSUS + 1.2) notalar.splice(i, 1);
        }
        sahne_(dt);
        return 0;
      },
      tus(k) { const i = { a: 0, d: 3, ArrowLeft: 0, ArrowRight: 3 }[k]; if (i !== undefined) vurus(i); },
      dokun(x) { vurus(x < 0.5 ? 0 : 3); },
      poz(P, dt) {
        kolAci(P.sol, P.oran, hL); kolAci(P.sag, P.oran, hR);
        const esik = 1.9 / O.has();      // az kaldırıp indirmek yeter
        if (P.sol.g > 0.35) { izle(L, P.sol.x, P.sol.y, P.tgen, P.oran, dt); if (hazirL && L.vy > esik) { hazirL = false; vurus(bolge(P.sol, P, true)); } else if (!hazirL && L.vy < esik * 0.25) hazirL = true; }
        if (P.sag.g > 0.35) { izle(Rr, P.sag.x, P.sag.y, P.tgen, P.oran, dt); if (hazirR && Rr.vy > esik) { hazirR = false; vurus(bolge(P.sag, P, false)); } else if (!hazirR && Rr.vy < esik * 0.25) hazirR = true; }
      },
      onizle() { this.ac(); notalar = [{ serit: 0, t: 1.7, vuruldu: false }, { serit: 3, t: 1.1, vuruldu: false }, { serit: 3, t: 0.5, vuruldu: false }, { serit: 0, t: 2.9, vuruldu: false }]; hL.a = kL.a = -2.0; hL.ab = kL.ab = -2.4; pedT[0] = 0.1; sahne_(0.001); }
    };
  }

  // ===================================================================================================
  //  6. KAYAK — sağa sola yatarak kay, çömel = hızlan, zıpla = tümsekten uç; ağaçlardan kaç, bayraklardan geç
  // ===================================================================================================
  function kayakRampaGeo(){
    const l=[], boy=2.04;
    // Smooth snow profile, track grooves and narrow painted whisker stakes.
    const v=[],i=[];
    for(let k=0;k<=16;k++){
      const q=k/16,z=-boy/2+q*boy,y=.03+Math.pow(1-q,1.5)*.79;
      v.push(-1.11,0,z,1.11,0,z,-1.01,y,z,1.01,y,z);
      if(k>0){
        const b=(k-1)*4,a=k*4;
        i.push(b+2,a+2,b+3,b+3,a+2,a+3,b,a,b+2,b+2,a,a+2,b+1,b+3,a+1,b+3,a+3,a+1);
      }
    }
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(v,3));g.setIndex(i);g.computeVertexNormals();
    l.push(p(g,0xdde7e5,0,0,0));
    for(const sx of [-1,1])for(let j=0;j<12;j++){
      const q=j/12,z=-boy/2+q*boy,y=.03+(1-q)**1.5*.79;
      l.push(p(yKutu(.072,.018,.084,.006),j%2?0xc0d1d2:0xbeccce,sx*.26,y+.017,z,-.27));
    }
    for(const sx of [-1.06,1.06]){
      l.push(p(sil(10),0xa14137,sx,.63,-.70,0,0,0,.025,.69,.025),p(sil(10),0xd6d7ca,sx,.86,-.70,0,0,0,.029,.16,.029));
    }
    return birlestir(l);
  }
  function kayakUfku(g) {      // v5.169: kenar dekoru kayan şerit: pist aktıkça dağlar, evler, ağaçlar da akar (oyuncuyla kaymaz)
    const BOY = 92, kayaMalzeme = C.dogal.clone();
    C.kaplama.uygula(kayaMalzeme, "kar", "xy");
    const uzakDal=new THREE.CylinderGeometry(.075,1,1,9,1), uzakGovde=new THREE.CylinderGeometry(.3,1,1,7,1);
    function uzakCam(l,x,z,s,faz){
      l.push(p(uzakGovde,0x5c5245,x,2.04*s,z,0,0,0,.115*s,4.05*s,.115*s));
      for(let i=0;i<6;i++){
        const h=1.14+i*.49, r=(1.33-i*.168)*(1+.064*Math.sin(i*3+faz)), bx=Math.sin(h*3+faz)*.13, bz=Math.cos(h*4+faz)*.10;
        l.push(p(uzakDal,0x485d54,x+bx*s,h*s,z+bz*s,0,faz+i*.37,.055,r*s,.94*s,r*.86*s));
        if(i>0)l.push(p(uzakDal,0xc8d4d4,x+bx*s,(h+.17)*s,z+bz*s,.05,faz+i*.37,-.04,r*.81*s,.68*s,r*.72*s));
      }
    }
    // Smooth snow/rock transition on one organically displaced ridge mesh (not stacked facets).
    const sirt=new THREE.SphereGeometry(1,30,17), pos=sirt.getAttribute("position"), col=new Float32Array(pos.count*3);
    const renk=new THREE.Color(), kayaR=new THREE.Color(0x546673), karR=new THREE.Color(0xe1e9e6);
    for(let j=0;j<pos.count;j++){
      const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j);
      const e=.14*Math.sin(x*6+z*2)*Math.cos(y*7-z*5)+.065*Math.sin(x*21+y*14)*Math.cos(z*13)+.027*Math.sin(y*39+z*38);
      const t=THREE.MathUtils.smoothstep(y+.25*Math.sin(x*7+z*6)+e*.7,-.24,.41);
      renk.copy(kayaR).lerp(karR,t).multiplyScalar(.9+.14*Math.sin(z*8+x*6)+e*.56).toArray(col,j*3);
      const ust=1+Math.abs(Math.sin(x*3+z*2))*.37+Math.max(y,0)*.26;
      pos.setXYZ(j,x*(1+e),y*(1+e*1.33)*ust,z*(1+e));
    }
    sirt.setAttribute("color",new THREE.BufferAttribute(col,3));sirt.userData.ton=true;sirt.computeVertexNormals();
    const s1 = C.kayanSerit(kaya => {
      for (const yon of [-1, 1]) for (let i = 0; i < 8; i++) {
        const x=yon*(28+i%3*11+i*2.6),z=-31-i*BOY/8,h=7.8+i*2.1,don=yon*(.18+i%3*.16);
        kaya.push(p(sirt,i%3?0xe6ecea:0xc6d6d9,x,h*.15-2,z,-.13,i*.79,don,11+i,h,11.6));
      }
    }, BOY, kayaMalzeme, 22);
    const s2 = C.kayanSerit(dekor => {
      for (const yon of [-1, 1]) {
        for (let i = 0; i < 8; i++) {
          const x = yon * (28 + i % 3 * 11 + i * 2.6), z = -31 - i * BOY / 8;
          uzakCam(dekor,x-yon*(7.5+i),z+6.8,1.42,i*.9+yon);
          uzakCam(dekor,x-yon*(4.2+i),z+8.5,1.12,i*.84-yon);
        }
        C.evL(dekor, yon * 13.8, -39 - (yon > 0 ? BOY / 2 : 0), 4.4, 2.8, 3.9, 0xbf8d5c, 0xe5edf3, yon * 0.25);
        for (let i=0;i<14;i++){
          const x=yon*(16+i%3*3),z=-25-i*BOY/14,s=1.02+i%3*.2;
          if(i%5===0) C.camAgacParca(dekor,x,z,s,true);
          else uzakCam(dekor,x,z,s,i+yon*1.3);
        }
      }
    }, BOY, C.dogal, 18);
    g.add(s1.g, s2.g);
    return () => { s1.sifirla(); s2.sifirla(); };
  }

  const comelOku = H => (H.ty - H.oy) / H.tgovde < -0.25 / O.has() ? 1 : 0;      // kayakta çömelme (1P ve 2P ortak): omuzlar kalibrasyondan aşağıda
  function kayak() {
    let kIz, izMes = 0, ufukSifirla;
    let grup, karT, susListe, kayaklar, sopa = [], nesneler = [], x, yon, hedefYon, hiz, sure, mesafe, can, dokunulmaz, elmas, bayrak, sonraki, py, vy, havada, comel, hedefComel;
    const zip = { hazir: true, bekle: 0 };
    const havuz = {}, GEO = {};
    const al = ad => { const h = havuz[ad] || (havuz[ad] = []); let m = h.pop(); if (!m) { m = new THREE.Mesh(GEO[ad], mPlastik); m.castShadow = m.receiveShadow = true; grup.add(m); } m.visible = true; return m; };
    const birak = n => { n.m.visible = false; havuz[n.ad].push(n.m); };
    function ekle(ad, nx, z, r) { const m = al(ad); m.position.set(nx, 0, z); m.rotation.y = ad === "bayrak" ? 0 : Math.random() * 6; nesneler.push({ m, ad, x: nx, z, r, gecti: false }); }
    function dalga(z) {
      const zr = Z(), t = Math.random();
      if (t < 0.35) { const gx = (Math.random() - 0.5) * 7; ekle("bayrak", gx, z, 0); for (let k = 0; k < 4; k++) O.elmasEkle(gx, 0.9, z + 6 + k * 2.4); }
      else if (t < 0.5) { ekle("rampa", (Math.random() - 0.5) * 6, z, 1.2); }
      else {
        const n = zr.kolay ? 1 : zr.zor ? 3 : 2, bos = (Math.random() - 0.5) * 6;
        for (let k = 0; k < n; k++) { let nx; do { nx = (Math.random() - 0.5) * 11; } while (Math.abs(nx - bos) < 2.6); ekle(Math.random() < 0.55 ? "cam" : Math.random() < 0.5 ? "kardan" : "kaya", nx, z - k * 3, 0.9); }
        for (let k = 0; k < 5; k++) O.elmasEkle(bos, 0.9, z + k * 2.4);
      }
    }
    const skor = () => Math.floor(mesafe / 2) + elmas * O.ELMAS_PUAN + bayrak * 30;
    function sahne_(dt) {
      const k = O.karakter();
      k.kok.position.set(x, py, 0); k.kok.rotation.set(0, -yon * 0.35, -yon * 0.35);
      O.durusSifir(D);
      const cm = comel;
      D.lUst = D.rUst = 0.6 + cm * 0.5; D.lAlt = D.rAlt = -1.0 - cm * 0.6; D.kalcaY = -0.14 - cm * 0.16; D.govdeX = -0.35 - cm * 0.3; D.basX = 0.25 + cm * 0.2;
      D.lKolX = 0.5 + cm * 0.3; D.rKolX = 0.5 + cm * 0.3; D.lKolZ = -0.25; D.rKolZ = 0.25; D.lDirX = D.rDirX = 0.4;
      if (havada) { D.lUst = D.rUst = 1.1; D.lAlt = D.rAlt = -1.5; }
      O.hPoz.set(x * 0.6, 3.6 + py * 0.4, 7.2); O.hBak.set(x * 0.6, 0.8, -8);
    }
    return {
      id: "kayak", ad: "Kayak", elSerbest: true, elGerek: false, ipucu: "Sağa sola yatarak kay. Çömel: hızlan. Zıpla: tümsekten uç",
      ogretici: [
        { tr: "Gövdeni sağa ya da sola yatır", a: Pz("yanaAsagi", { egim: -0.3 }), b: Pz("yanaAsagi", { egim: 0.3 }), efekt: "⛷️↔️", sonuc: "Kayakçı o yöne kayar" },
        { tr: "Dizlerini bük, çömel", a: Pz("onde"), b: Pz("onde", { cok: 0.8 }), efekt: "⛷️💨", sonuc: "Hızlanırsın" },
        { tr: "Zıpla", a: Pz("duz"), b: Pz("duz", { y: 0.35 }), efekt: "⛷️⤴️", sonuc: "Kayaların üstünden uçarsın" },
        { tr: "Bayrakların arasından geç, ağaçlara çarpma", a: Pz("onde"), b: Pz("onde", { egim: 0.2 }), efekt: "🚩🌲", sonuc: "" }
      ],
      kur() {
        grup = grupYap(); karT = karDoku(); ufukSifirla = kayakUfku(grup);
        GEO.cam = karliCam(); GEO.kardan = kardanAdam(); GEO.kaya = kaya(0.8);
        GEO.bayrak = birlestir([
          p(sil(10), R.kirmizi, -1.6, 0.12, 0, 0, 0, 0, 0.14, 0.24, 0.14), p(sil(10), R.beyaz, -1.6, 1.1, 0, 0, 0, 0, 0.055, 2.15, 0.055),
          p(yKutu(0.78, 0.5, 0.05, 0.02), R.kirmizi, -1.2, 1.85, 0), p(yKutu(0.79, 0.14, 0.06, 0.01), R.beyaz, -1.2, 1.85, 0),
          p(sil(10), R.mavi, 1.6, 0.12, 0, 0, 0, 0, 0.14, 0.24, 0.14), p(sil(10), R.beyaz, 1.6, 1.1, 0, 0, 0, 0, 0.055, 2.15, 0.055),
          p(yKutu(0.78, 0.5, 0.05, 0.02), R.mavi, 2.0, 1.85, 0), p(yKutu(0.79, 0.14, 0.06, 0.01), R.beyaz, 2.0, 1.85, 0)
        ]);
        GEO.rampa = kayakRampaGeo();
        susListe = [karliCam(), karliCam(), kardanAdam(), kaya(1.2)]; kIz = O.izYap(grup);
        kayaklar = ag([
          ...[-0.17, 0.17].flatMap(sx => [
            p(yKutu(0.17, 0.055, 1.54, 0.022), R.kirmizi, sx, 0.03, -0.1),
            p(yKutu(0.06, 0.062, 1.35, 0.01), R.beyaz, sx, 0.035, -0.1),
            p(yKutu(0.17, 0.11, 0.24, 0.035), R.kirmizi, sx, 0.09, -0.84, -0.62, 0, 0),
            p(yKutu(0.15, 0.07, 0.26, 0.02), R.siyah, sx, 0.065, -0.02)
          ])
        ], true, mBoya);
        const sopaGeo = birlestir([
          p(sil(8), R.gri, 0, -0.55, 0, 0, 0, 0, 0.026, 1.12, 0.026),
          p(sil(10), R.siyah, 0, -0.05, 0, 0, 0, 0, 0.042, 0.18, 0.042),
          p(simit(0.085, 0.022, PI * 2, 12), R.kirmizi, 0, -1.0, 0, PI / 2, 0, 0)
        ]);
        for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(sopaGeo, mPlastik); m.castShadow = true; sopa.push(m); }
      },
      ac() {
        grup.visible = true; O.zeminHarita(karT, 0.9); O.susGoster(true, susListe); O.karliUfuk(true); kIz.sifirla(); izMes = 0; ufukSifirla();
        for (const n of nesneler) birak(n); nesneler = []; O.elmasListe().length = 0;
        const k = O.karakter(); O.karakterTak(k, grup, 0, 0, 0, 1, 0);
        k.kok.add(kayaklar); k.solDirsek.add(sopa[0]); k.sagDirsek.add(sopa[1]); sopa.forEach(s => { s.position.set(0, -0.27, 0); s.rotation.set(0.5, 0, 0); });
        x = 0; yon = hedefYon = 0; hiz = 14; sure = 0; mesafe = 0; can = Z().kolay ? 5 : 3; dokunulmaz = 0; elmas = 0; bayrak = 0; sonraki = 0; py = 0; vy = 0; havada = false; comel = hedefComel = 0;
        dalga(-50); dalga(-80);
        O.solYaz("0"); O.sagYaz(kalp(can)); O.fov(60); sahne_(0.001);
      },
      kapat() { grup.visible = false; O.zeminHarita(null); O.susGoster(false); O.karliUfuk(false); for (const n of nesneler) birak(n); nesneler = []; O.elmasListe().length = 0; kayaklar.removeFromParent(); sopa.forEach(s => s.removeFromParent()); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        const zr = Z(); sure += dt; const zor = Math.min(1, sure / 420);
        if (!O.kameraKontrol()) {
          hedefYon = (O.tus.ArrowRight ? 1 : 0) - (O.tus.ArrowLeft ? 1 : 0); if (O.isaretci.basili) hedefYon = sinirla((O.isaretci.x - 0.5) * 3, -1, 1);
          hedefComel = O.tus.ArrowDown ? 1 : 0;
        }
        yon += (hedefYon - yon) * us(dt, 6); comel += (hedefComel - comel) * us(dt, 8);
        hiz = (14 + 12 * zor) * (1 + comel * 0.3);
        x = sinirla(x + yon * 9 * dt, -6.2, 6.2);
        if (havada) { vy -= 22 * dt; py += vy * dt; if (py <= 0) { py = 0; havada = false; O.cal("kayakInis", 0.7); O.parAt(x, 0.1, 0.3, 8, 0xffffff, 3, 0.1); } }
        if (dokunulmaz > 0) dokunulmaz -= dt;
        const adim = hiz * dt; mesafe += adim; O.sesDongu("ruzgar", 0.25 + 0.35 * sinirla((hiz - 14) / 16, 0, 1), 0.9 + 0.25 * sinirla((hiz - 14) / 16, 0, 1)); O.zeminKaydir(adim); kIz.kaydir(adim); izMes += adim; if (!havada && izMes > 0.4) { izMes = 0; for (const k of [-0.17, 0.17]) kIz.birak(x + k, 0.55, -yon * 0.3); }
        if (mesafe >= sonraki) { dalga(-96); sonraki = mesafe + hiz * (2.0 - zor * 0.8) / zr.yogun; }
        for (let i = nesneler.length - 1; i >= 0; i--) {
          const n = nesneler[i]; n.z += adim; n.m.position.z = n.z;
          if (!n.gecti && n.z > -0.6) {
            n.gecti = true;
            if (n.ad === "bayrak") { if (Math.abs(n.x - x) < 1.5) { bayrak++; O.cal("bayrak", 0.8); O.parAt(n.x, 1.2, 0, 14, 0xffe066, 5, 0.12); O.durumYaz("🚩 +30"); } }
            else if (n.ad === "rampa") { if (Math.abs(n.x - x) < 1.3 && !havada) { havada = true; vy = 9; O.cal("rampa", 0.8); } }
            else if (Math.abs(n.x - x) < n.r + 0.35 && !(havada && py > 0.9 && n.ad === "kaya") && dokunulmaz <= 0) {
              can--; dokunulmaz = 1.5; O.cal("kayakCarp"); O.flas(); O.sarsinti(0.4); O.parAt(x, 1, 0, 16, 0xffffff, 5, 0.13); O.sagYaz(kalp(can));
              if (can <= 0) { O.cal("kaybet"); O.bitir(skor(), { baslik: "Düştün!", satir: "💎 " + elmas }); return 0; }
            }
          }
          if (n.z > 14) { birak(n); nesneler[i] = nesneler[nesneler.length - 1]; nesneler.pop(); }
        }
        const l = O.elmasListe();
        for (let i = l.length - 1; i >= 0; i--) { const e = l[i]; e.z += adim; if (Math.abs(e.z) < 1.0 && Math.abs(e.x - x) < 1.1) { elmas++; O.elmasAl(); O.cal("elmas", 0.6); O.parAt(e.x, e.y, e.z, 5, 0x9defff, 3, 0.09); l[i] = l[l.length - 1]; l.pop(); } else if (e.z > 10) { l[i] = l[l.length - 1]; l.pop(); } }
        if (Math.random() < comel * 0.6) O.parAt(x + (Math.random() - 0.5) * 0.4, 0.1, 0.8, 1, 0xffffff, 1.5, 0.07);
        O.karakter().kok.visible = dokunulmaz <= 0 || Math.floor(O.zaman() * 12) % 2 === 0;
        sahne_(dt); O.solYaz(String(skor())); O.fov(60 + comel * 6 + zor * 6);
        return adim;
      },
      tus(k) { if ((k === " " || k === "ArrowUp") && !havada) { havada = true; vy = 8; O.cal("zipla", 0.5); } },
      poz(P) {
        hedefYon = O.yatis(P);      // ortak yatış
        hedefComel = comelOku(P);
        if (ziplamaAlgila(zip, P) && !havada) { havada = true; vy = 8; O.cal("zipla", 0.5); }
      },
      onizle() { this.ac(); x = 1.5; yon = 0.5; comel = 0.6; ekle("bayrak", 1.6, -12, 0); ekle("cam", -3.5, -18, 0.9); for (let k = 0; k < 5; k++) O.elmasEkle(1.6, 0.9, -3 - k * 2.4); sahne_(0.001); }
    };
  }

  // ===================================================================================================
  //  7. YÜZME YARIŞI — kollarını sırayla başının üstünden çevirerek kulaç at; ne kadar hızlı, o kadar hızlı yüzersin
  // ===================================================================================================
  function yuzme(iki = false) {
    const BOY = 150, AD = O.oyuncuAdlari;      // v5.154: havuz 3 kat uzun
    const BLOK_Y = 1.0, BLOK_Z = 1.15, GIRIS = 2.5, ATLA_SN = 0.85;      // çıkış bloğu yüksekliği/yeri, suya girilen mesafe (m), atlayış süresi
    let grup, su, suDk, ordek, rakipler, yuzucu, sure, bitti_, atlaT, sicradi;
    const Dr = O.yeniDurus(), D2 = O.yeniDurus();
    const yeniY = (k, x, Dd) => ({ k, x, Dd, z: 0, v: 0, faz: 0, hamle: 1, sonKol: "", sonKulacT: 0, ust: { sol: false, sag: false }, adD: {}, e: 0 });
    const VMAX = () => Z().kolay ? 4.6 : 5.6;
    function kulac(y, kol, itme = true) {      // itme: tuş / dokunma kulacı hız verir; kamerada hız uzuvlardan gelir (O.adimHiz), kulaç sadece görüntü ve ses
      if (atlaT < 1) return;      // bloktayken / havadayken kulaç sayılmaz
      const simdi = performance.now(), ayni = kol === y.sonKol && simdi - y.sonKulacT < 900;
      if (itme) y.v = Math.min(y.v + (ayni ? 0.5 : 1.25), VMAX()); y.sonKol = kol; y.sonKulacT = simdi; y.hamle = kol === "sol" ? 1 : -1; y.faz = 0;
      O.parAt(y.x + (kol === "sol" ? -0.5 : 0.5), 0.25, -y.z - 0.8, 6, 0xffffff, 3, 0.1); O.cal("kulac", 0.7, 0.92 + Math.random() * 0.16);
    }
    function yuzucuDurus(Dd, faz, el) {
      O.durusSifir(Dd);
      Dd.lKolX = faz * (el > 0 ? 1 : 0.5) + PI * (el > 0 ? 0 : 1); Dd.rKolX = faz * (el < 0 ? 1 : 0.5) + PI * (el < 0 ? 0 : 1);
      Dd.lUst = Math.sin(O.zaman() * 10) * 0.3; Dd.rUst = -Math.sin(O.zaman() * 10) * 0.3; Dd.basY = Math.sin(faz) * 0.3;
    }
    // Havuz yarışı başlangıcı: atlaT < 0 blokta hazır duruş, 0..1 blok → suya dalış, 1 = yüzüyor
    const yumusak = t => t * t * (3 - 2 * t);
    function atlayisYerlestir(k, Dd, x, t) {
      O.durusSifir(Dd);
      if (t < 0) {      // hazır ol: öne eğik, kollar geride
        Dd.govdeX = -0.55; Dd.lKolX = Dd.rKolX = -0.8; Dd.basX = 0.25;
        k.kok.position.set(x, BLOK_Y, BLOK_Z); k.kok.rotation.x = 0; return;
      }
      const u = yumusak(Math.min(1, t / 0.55));      // kollar başın üstüne, gövde öne yatar
      Dd.lKolX = Dd.rKolX = -0.8 + u * 3.7; Dd.govdeX = -0.55 * (1 - u);
      const z = BLOK_Z + (-GIRIS - BLOK_Z) * t, y = BLOK_Y + (0.25 - BLOK_Y) * t + Math.sin(PI * t) * 1.1;
      k.kok.position.set(x, y, z);
      k.kok.rotation.x = t < 0.75 ? -yumusak(t / 0.75) * (PI / 2 + 0.35) : -(PI / 2 + 0.35) + yumusak((t - 0.75) / 0.25) * 0.45;      // baş öne dalar, suda düzelir
    }
    function sahne_(dt) {
      if (atlaT < 1) {
        for (const y of yuzucu) { atlayisYerlestir(y.k, y.Dd, y.x, atlaT); if (y.Dd !== D) O.durusUygula(y.k, y.Dd); }
        for (const r of rakipler) { if (r.k) { atlayisYerlestir(r.k, Dr, r.x, atlaT); O.durusUygula(r.k, Dr); } else r.m.position.set(r.x, 0.15 + Math.sin(O.zaman() * 5 + r.faz) * 0.05, -r.z); }
        suDk.offset.y = (suDk.offset.y + dt * 0.05) % 1;
        if (iki) { O.hPoz.set(0, 7, 8.5); O.hBak.set(0, 0.5, -5); } else { O.hPoz.set(6.5, 5.5, 7); O.hBak.set(0, 0.5, -5); }
        return;
      }
      for (const y of yuzucu) { y.faz += dt * 7; yuzucuDurus(y.Dd, y.faz, y.hamle); y.k.kok.position.set(y.x, 0.25 + Math.sin(O.zaman() * 6 + y.x) * 0.03, -y.z); y.k.kok.rotation.x = -PI / 2 + 0.1; if (y.Dd !== D) O.durusUygula(y.k, y.Dd); }
      for (const r of rakipler) {
        r.m.position.z = -r.z;
        if (r.k) { r.k.kok.position.set(r.x, 0.25, -r.z); r.k.kok.rotation.x = -PI / 2 + 0.1; yuzucuDurus(Dr, O.zaman() * 6 + r.faz, Math.sin(O.zaman() * 3 + r.faz) > 0 ? 1 : -1); O.durusUygula(r.k, Dr); }
        else r.m.position.y = 0.15 + Math.sin(O.zaman() * 5 + r.faz) * 0.05;
      }
      suDk.offset.y = (suDk.offset.y + dt * 0.05) % 1;
      if (iki) { const zOn = Math.max(yuzucu[0].z, yuzucu[1].z), zArka = Math.min(yuzucu[0].z, yuzucu[1].z), ara = zOn - zArka; O.hPoz.set(0, 7 + ara * 0.3, -zArka + 7.5 + ara * 0.25); O.hBak.set(0, 0, -zOn - 5); }
      else { const z = yuzucu[0].z; O.hPoz.set(6.5, 5.5, -z + 6.5); O.hBak.set(0, 0, -z - 6); }
    }
    return {
      id: iki ? "yuzme2" : "yuzme", esi: iki ? "yuzme" : undefined, ikiKisi: iki, ad: "Yüzme Yarışı", elSerbest: true, elGerek: true, ipucu: iki ? "İkiniz de kulaç atıp bacaklarınızı çırpın: çok uzvunu oynatan hızlı yüzer!" : "Kollarınla sırayla kulaç at, bacaklarını da çırp: ne kadar çok uzvunu oynatırsan o kadar hızlı yüzersin!",
      ogretici: [
        { tr: "Sol kolunu başının üstünden öne çevir", a: Pz("duz"), b: Pz("duz", { lu: -2.9, ll: -2.9 }), efekt: "🏊", sonuc: "Bir kulaç" },
        { tr: "Sonra sağ kolunu çevir; sırayla devam", a: Pz("duz", { lu: -2.9, ll: -2.9 }), b: Pz("duz", { ru: 2.9, rl: 2.9 }), efekt: "🏊💨", sonuc: "Bacaklarını da çırparsan daha hızlı yüzersin" },
        { tr: "Bitiş çizgisine ilk varan kazanır", a: Pz("yukari"), b: Pz("duz"), efekt: "🏁", sonuc: "" }
      ],
      kur() {
        grup = grupYap(); suDk = C.suDoku(3, 12);
        const karo = O.dokuYap(256,256,(c,w,h)=>{
          for(let y=0;y<8;y++)for(let x=0;x<8;x++){
            const t=133+(x*17+y*11)%25;
            c.fillStyle=`rgb(${t},${t+7},${t+7})`;c.fillRect(x*32,y*32,32,32);
            c.fillStyle="rgba(43,63,66,.54)";c.fillRect(x*32,y*32,32,1.45);c.fillRect(x*32,y*32,1.45,32);
            for(let n=0;n<36;n++){
              c.fillStyle=n%2?"rgba(232,240,235,.13)":"rgba(55,65,60,.15)";
              c.fillRect(x*32+n*11%31,y*32+(n*19+x)%30,1.4,1.8);
            }
          }
        },30,60);
        const zeminK = new THREE.Mesh(new THREE.PlaneGeometry(39, BOY + 70), new THREE.MeshStandardMaterial({ map: karo, roughness: .55, bumpMap:karo,bumpScale:.021,envMapIntensity:.48 }));
        zeminK.rotation.x = -PI / 2; zeminK.position.set(0, 0.0, -BOY / 2 + 5); zeminK.receiveShadow = true; grup.add(zeminK);
        // Competitive pool: indoor roof trusses in 2P, open-air terraces in 1P.
        const mod=tesisModulu(12.2,6.9,15,iki?"havuz":"havuz-acik");
        for(let i=0;i<Math.ceil((BOY+10)/15);i++){
          const m=i?mod.clone():mod;m.position.z=5-i*15;grup.add(m);
        }
        if(iki){
          const tavan=new THREE.Mesh(new THREE.BoxGeometry(24.7,.16,BOY+29),new THREE.MeshStandardMaterial({color:0x4f595d,roughness:.95}));
          tavan.position.set(0,7.15,(-BOY+9)/2);grup.add(tavan);
        }
        const dl=[], boru=[];
        for(let i=0;i<Math.ceil((BOY+5)/12);i++)for(const yon of [-1,1]){
          const z=-i*12;
          for(let r=0;r<3;r++){
            const x=yon*(9+r*.74),y=.19+r*.36;
            C.kutu(dl,0x788685,x,y,z,.68,.31,10.8);
            for(let j=0;j<13;j++){
              C.kutu(dl,r%2?0x314b59:0x54707b,x,y+.19,z-4.95+j*.82,.52,.09,.58);
            }
          }
          if(i%2===0){
            for(const oz of [-.37,.37]){
              const x=yon*7.04;
              C.boruL(boru,0xbac3c1,x,-.09,z+oz,x,1.01,z+oz,.036);
              C.boruL(boru,0xbac3c1,x,1.01,z+oz,x+yon*.42,1.06,z+oz,.036);
              C.boruL(boru,0xbac3c1,x+yon*.42,1.06,z+oz,x+yon*.65,.25,z+oz,.036);
            }
            for(let j=0;j<3;j++)C.boruL(boru,0x97abae,yon*7.03,.11+j*.16,z-.37,yon*7.03,.11+j*.16,z+.37,.028);
          }
        }
        grup.add(dekor.parcali(dl,"beton"),dekor.parcali(boru,"boyaliCelik"));
        // Bayrak dizileri tek bir lacivert/kirli beyaz kulvar dili kullanır.
        for(let i=0;i<Math.ceil(BOY/14);i++){
          const zz=-6-i*14;
          dl.push(p(sil(8),0xb9c4c2,0,4.2,zz,0,0,PI/2,.017,15.6,.017));
          for(let k=0;k<16;k++) dl.push(p(koni(3),k%2?0x38636e:0xc8cbc4,-7.4+k,4.01,zz,PI,0,0,.195,.37,.026));
          for(const x of [-7.8,7.8]) dl.push(p(sil(12),0x7c8e90,x,2.1,zz,0,0,0,.056,4.2,.056));
        }
        grup.add(ag(dl));
        su = new THREE.Mesh(new THREE.PlaneGeometry(14, BOY + 40), C.suMalzeme(suDk, { transparent: true, opacity: .91, roughness:.24, bumpScale: .048 }));
        su.rotation.x = -PI / 2; su.position.set(0, 0.2, -BOY / 2 + 5); grup.add(su);
        const l = [p(yKutu(14.4, 0.4, BOY + 42, 0.1), 0x9fdcff, 0, -0.05, -BOY / 2 + 5), p(yKutu(1.4, 0.5, BOY + 42, 0.1), R.beyaz, -7.6, 0.2, -BOY / 2 + 5), p(yKutu(1.4, 0.5, BOY + 42, 0.1), R.beyaz, 7.6, 0.2, -BOY / 2 + 5),
          p(yKutu(14, 0.24, 0.45, 0.05), R.kirmizi, 0, 0.28, -BOY), p(yKutu(14, 0.6, 1.2, 0.1), R.beyaz, 0, 0.3, 1.2)];
        for (const lx of [-1.75, 1.75]) for (let i = 0; i < Math.ceil((BOY + 4) / 1.2); i++) l.push(p(sil(12), i % 5 < 2 ? 0xa85143 : 0xd5d4c8, lx, 0.24, 2 - i * 1.2, PI/2, 0, 0, .145, .34, .145));
        for (const lx of [-5.25, 5.25]) for (let i = 0; i < Math.ceil((BOY + 4) / 1.2); i++) l.push(p(sil(12), i % 5 < 2 ? 0xc3a370 : 0xd5d4c8, lx, 0.24, 2 - i * 1.2, PI/2, 0, 0, .145, .34, .145));
        for (const bx of [-3.5, 0, 3.5]) l.push(
          p(yKutu(1.32, BLOK_Y, 0.92, 0.08), R.beyaz, bx, BLOK_Y / 2, BLOK_Z),
          p(yKutu(1.36, 0.1, 0.96, 0.03), R.mavi, bx, BLOK_Y - 0.02, BLOK_Z, -0.08, 0, 0),
          p(yKutu(0.9, 0.12, 0.1, 0.03), R.kirmizi, bx, BLOK_Y + 0.05, BLOK_Z + 0.38)
        );
        grup.add(dekor.parcali(l,"boyaliCelik"));
        // Robotik tempo şamandırası: ördek görünümü kaldırıldı; rakip işlevi aynı.
        const paca = [];
        const kalip=new THREE.LatheGeometry([[.01,-.26],[.29,-.25],[.45,-.15],[.51,.06],[.48,.16],[.34,.21],[.01,.21]].map(([r,y])=>new THREE.Vector2(r,y)),28);
        paca.push(p(kalip,0xbabeb5,0,.10,0,0,0,0,.83,1.0,1.37),
          p(yKutu(.34,.06,.64,.034),0x38464d,0,.34,-.03),
          p(yKutu(.17,.08,.24,.023),0x708d91,0,.36,-.185),
          p(yKutu(.06,.048,.73,.017),0xb47139,-.27,.23,-.015),
          p(yKutu(.06,.048,.73,.017),0xb47139,.27,.23,-.015),
          p(yKutu(.082,.092,.09,.016),0xd3c3a3,0,.22,-.70));
        ordek = dekor.parcali(paca,"boyaliCelik",true,.56);
        grup.add(ordek);
      },
      ac() {
        grup.visible = true; O.zeminGoster(false);
        const zr = Z(), taban = zr.kolay ? 1.3 : zr.zor ? 2.7 : 2.0;
        if (iki) {      // solda Ponçik, sağda Zıpır; rakip yok
          const ks = O.oyuncular(); yuzucu = [yeniY(ks[0], -3.5, D), yeniY(ks[1], 3.5, D2)]; rakipler = []; ordek.visible = false;
          ks.forEach((k, i) => { O.karakterTak(k, grup, yuzucu[i].x, 0.25, 0, 1, 0); k.kok.rotation.x = -PI / 2 + 0.1; });
          O.solYaz(AD[0] + " 0 m"); O.sagYaz(AD[1] + " 0 m");
        } else {
          const k = O.karakter(); O.karakterTak(k, grup, 0, 0.25, 0, 1, 0); k.kok.rotation.x = -PI / 2 + 0.1;
          const d = O.diger(); O.karakterTak(d, grup, -3.5, 0.25, 0, 1, 0); d.kok.rotation.x = -PI / 2 + 0.1;
          ordek.visible = true; ordek.position.set(3.5, 0.15, 0); yuzucu = [yeniY(k, 0, D)];
          rakipler = [{ m: d.kok, k: d, x: -3.5, z: GIRIS, v: taban * (0.95 + Math.random() * 0.1), faz: 1 }, { m: ordek, k: null, x: 3.5, z: GIRIS, v: taban * (0.9 + Math.random() * 0.1), faz: 2 }];
          O.solYaz("0 m"); O.sagYaz("🏁 " + BOY + " m");
        }
        for (const y of yuzucu) y.z = GIRIS;
        sure = 0; bitti_ = false; atlaT = -1; sicradi = false;
        O.fov(55); sahne_(0.001);
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        sure += dt;
        if (atlaT < 1) {      // düdük → bloktan suya atlayış
          if (atlaT < 0) { atlaT = 0; O.cal("dudukKisa", 0.7); O.cal("suyaAtla", 0.8); }
          atlaT = Math.min(1, atlaT + dt / ATLA_SN);
          if (!sicradi && atlaT > 0.8) {
            sicradi = true; O.sarsinti(0.1);
            for (const y of yuzucu) O.parAt(y.x, 0.3, -GIRIS, 22, 0xffffff, 6, 0.14);
            for (const r of rakipler) if (r.k) O.parAt(r.x, 0.3, -GIRIS, 22, 0xffffff, 6, 0.14);
          }
          sahne_(dt); return 0;
        }
        const kam = O.kameraKontrol();
        for (const y of yuzucu) { if (kam) y.v += (VMAX() * Math.min(3, y.e) - y.v) * (1 - Math.exp(-dt * 2.5)); else y.v *= Math.exp(-dt * 0.55); y.z += y.v * dt; }      // kamera: dört uzvun hızı (sıra önemsiz)
        for (const r of rakipler) { r.z += r.v * (1 + Math.sin(sure * 0.7 + r.faz) * 0.12) * dt; }
        if (!bitti_ && iki && yuzucu.some(y => y.z >= BOY)) {
          bitti_ = true; const k = yuzucu[0].z >= yuzucu[1].z ? 0 : 1; O.cal("kazan");
          O.bitir(Math.max(0, Math.round(2000 - sure * 20)), { baslik: "🏆 " + AD[k] + " " + T("kazandı!"), satir: sure.toFixed(1) + " sn" }); return 0;
        }
        if (!bitti_ && !iki && (yuzucu[0].z >= BOY || rakipler.some(r => r.z >= BOY))) {
          const z = yuzucu[0].z; bitti_ = true; const sira = 1 + rakipler.filter(r => r.z > z).length;
          const puan = Math.max(0, Math.round(1500 - sure * 20)) + (sira === 1 ? 500 : sira === 2 ? 200 : 0);
          O.cal(sira === 1 ? "kazan" : "kaybet", 0.8);
          O.bitir(puan, { baslik: sira === 1 ? "🥇 Birinci oldun!" : sira === 2 ? "🥈 İkinci oldun" : "🥉 Üçüncü oldun", satir: sure.toFixed(1) + " sn" });
          return 0;
        }
        if (iki) { O.solYaz(AD[0] + " " + Math.floor(yuzucu[0].z) + " m"); O.sagYaz(AD[1] + " " + Math.floor(yuzucu[1].z) + " m"); } else O.solYaz(Math.floor(yuzucu[0].z) + " m");
        sahne_(dt);
        return 0;
      },
      tus(k) {
        const y = yuzucu[0], y2 = yuzucu[iki ? 1 : 0];
        if (k === "a") kulac(y, y.sonKol === "sol" ? "sag" : "sol");
        else if (k === "ArrowLeft") kulac(iki ? y2 : y, "sol"); else if (k === "ArrowRight") kulac(iki ? y2 : y, "sag"); else if (k === " ") kulac(y, y.sonKol === "sol" ? "sag" : "sol");
      },
      dokun(x) { if (iki) { const y = yuzucu[x < 0.5 ? 0 : 1]; kulac(y, y.sonKol === "sol" ? "sag" : "sol"); } else kulac(yuzucu[0], x < 0.5 ? "sol" : "sag"); },
      poz(P, dt) {
        // Hız: kollar + bacaklar ayrı ayrı puan verir (O.uzuvHiz "hepsi": her kol, her bacak ayrı tam hız, en çok 4 kat). Kulaç (bilek başın üstüne çıkıp omuz altına iner) sadece su sıçratır, ses çıkarır
        const isle = (y, H) => { y.e = O.uzuvHiz(y.adD, H, dt, "hepsi"); for (const [ad, w] of [["sol", H.sol], ["sag", H.sag]]) { if (w.g < 0.35) continue; if (w.y < H.by - H.tgovde * 0.15) y.ust[ad] = true; else if (y.ust[ad] && w.y > w.sy) { y.ust[ad] = false; kulac(y, ad, false); } } };
        if (iki) O.ikiP().forEach((H, i) => { if (H.var) isle(yuzucu[i], H); else { O.uzuvSifirla(yuzucu[i].adD); yuzucu[i].e *= 0.9; } }); else isle(yuzucu[0], P);
      },
      onizle() { this.ac(); atlaT = 1; if (iki) { yuzucu[0].z = 14; yuzucu[1].z = 11; } else { yuzucu[0].z = 14; rakipler[0].z = 12; rakipler[1].z = 15.5; } yuzucu.forEach(y => { y.faz = 1.2; }); sahne_(0.001); }
    };
  }

  // ===================================================================================================
  //  8. DUR-KALK — yeşilde yerinde koş, oyuncak arkasını dönünce (kırmızı) don! Kıpırdarsan yakalanırsın
  // ===================================================================================================
  function durKalk(iki = false) {
    const AD = O.oyuncuAdlari;
    let grup, bitisG, lamba, bekci, dekorG, yolM, bitis, isik, isikT, can, skor, seviye, sure, kutlamaT, kirmiziBas = 0, adimBas = [-1, -1], bekciYon = PI, kazanan, ks, n;
    let sarki = null, sariSure = 0.75;
    let z = [0, 0], enerji = [0, 0], yakalandiT = [0, 0], enD = [{ onc: null, e: 0 }, { onc: null, e: 0 }], adimE = [0, 0], adD = [{}, {}];
    const Db = O.yeniDurus(), D2 = O.yeniDurus();
    function sarkiDur() { if (sarki) { sarki.dur(); sarki = null; } }
    const DK_OLU = 0.12, DK_TAM = 1.1;      // az hareket de yürütür: yerinde hafif yürümek ≈ yarı hız, normal yürümek tam hız
    function isikDegis(yeni, sessiz = false) {
      const zr = Z(); isik = yeni;
      if (yeni === "yesil") {
        const taban = zr.kolay ? 7.6 : zr.zor ? 4.8 : 6.2;      // yeşil uzun: koşmaya vakit olsun
        const toplam = sinirla((taban * (0.82 + Math.random() * 0.36)) / Math.max(1, 1 + (seviye - 1) * 0.05), 3.8, 9.0);
        sariSure = Math.min(1.6, toplam * 0.2); isikT = toplam - sariSure;
        sarkiDur(); if (!sessiz) sarki = O.sesOynat("durKalkSarki", 0.92, 1, isikT);
      } else if (yeni === "sari") {
        sarkiDur(); isikT = sariSure;
      } else {
        isikT = 1.8 + Math.random() * 1.5; ceza.fill(false); kirmiziBas = performance.now(); adimBas = [-1, -1];
        sarkiDur(); if (!sessiz) O.cal("durKalkDur", 0.85);
      }
      lamba.material.color.set(yeni === "yesil" ? 0x46d16a : yeni === "sari" ? 0xffd23f : 0xff4756); lamba.material.emissive.set(lamba.material.color);
      O.durumYaz(yeni === "yesil" ? "🟢 " + T("KOŞ!") : yeni === "sari" ? "🟡 " + T("Hazırlan…") : "🔴 " + T("DUR!"), true);
    }
    // Modular warehouse. Joined segments are reused each level and never cross the playable lane.
    const salonParcalari=[], betonParcalari=[];
    let salonMod, setBariyer;
    function dekorYap(){
      const adet=Math.ceil((bitis+18)/9);
      for(let i=0;i<adet;i++){
        if(!salonParcalari[i]){
          const yapi=salonMod.clone(), kenar=setBariyer.clone();
          salonParcalari.push(yapi);betonParcalari.push(kenar);dekorG.add(yapi,kenar);
        }
        salonParcalari[i].position.z=4-i*9;
        betonParcalari[i].position.z=4-i*9;
      }
      salonParcalari.forEach((m,i)=>m.visible=i<adet);betonParcalari.forEach((m,i)=>m.visible=i<adet);
    }
    function seviyeKur() {
      bitis = (iki ? 60 : 38 * Math.pow(1.05, seviye - 1)) * (Z().kolay ? 0.72 : Z().zor ? 1.32 : 1); z = [0, 0];      // her seviyede yol %5 uzar
      bitisG.position.z = -bitis; yolM.scale.z = (bitis + 12) / 50; yolM.position.z = -(bitis + 12) / 2 + 4;
      dekorYap();
    }
    const pozKol = [null,null], ceza=[false,false];
    function kosDurus(k, Dd, i, faz) {
      const kos = sinirla((adimE[i] - DK_OLU) / DK_TAM, 0, 1), x = iki ? (i ? 1.1 : -1.1) : 0, sev = kutlamaT > 0 && (!iki || kazanan === i);
      k.kok.position.set(x, sev ? Math.abs(Math.sin(kutlamaT * 9)) * 0.6 : 0, -z[i]);
      O.durusSifir(Dd);
      if (sev) { Dd.lKolZ = -2.7 + Math.sin(faz) * 0.3; Dd.rKolZ = 2.7 - Math.sin(faz) * 0.3; Dd.lUst = 0.4; Dd.rUst = 0.4; }
      else if (yakalandiT[i] > 0) { Dd.lKolZ = -2.4; Dd.rKolZ = 2.4; Dd.basX = -0.2; }
      else { Dd.lUst = 0.9 * kos * Math.sin(faz); Dd.rUst = -0.9 * kos * Math.sin(faz); Dd.lAlt = -kos * (0.3 + Math.max(0, Math.cos(faz))); Dd.rAlt = -kos * (0.3 + Math.max(0, -Math.cos(faz))); Dd.lKolX = -0.8 * kos * Math.sin(faz); Dd.rKolX = 0.8 * kos * Math.sin(faz); Dd.lDirX = Dd.rDirX = 1.2 * kos; Dd.govdeX = -0.15 * kos; }
      const H=pozKol[i];
      if(!sev && H && O.kameraKontrol()){
        for(const [el,taraf] of [[H.sol,"l"],[H.sag,"r"]]){
          if(el.g<0.35) continue;
          const aci=Math.atan2((el.ex-el.sx)*H.oran,el.ey-el.sy);
          Dd[taraf+"KolX"]=Dd[taraf+"DirX"]=0;
          Dd[taraf+"KolZ"]=aci;
          Dd[taraf+"DirZ"]=Math.atan2((el.x-el.ex)*H.oran,el.y-el.ey)-aci;
        }
      }
    }
    function sahne_(dt) {
      const faz = O.zaman() * 10;
      kosDurus(ks[0], D, 0, faz); if (iki) { kosDurus(ks[1], D2, 1, faz + 1.3); O.durusUygula(ks[1], D2); }
      bekciYon = yaklas(bekciYon, isik === "kirmizi" ? 0 : PI, us(dt, 9));
      O.durusSifir(Db);
      Db.govdeY = bekciYon * 0.53; Db.basY = bekciYon - Db.govdeY;
      if (isik === "kirmizi") { Db.lKolZ = -0.4; Db.rKolZ = 0.4; Db.basZ = Math.sin(O.zaman() * 4) * 0.065; }
      O.durusUygula(bekci, Db);
      if (iki) {
        const zArka = Math.min(z[0], z[1]);
        O.hPoz.set(0, 3.6, -zArka + 6.5); O.hBak.set(0, 1.2, -zArka - 10);
        O.ikiTakip({ x: -1.1, z: -z[0] }, { x: 1.1, z: -z[1] }, { y: 3.6, geri: 6.5, ileri: 10, hep: true });
      } else {
        O.hPoz.set(0, 3.6, -z[0] + 6.5); O.hBak.set(0, 1.2, -z[0] - 10);
      }
    }
    return {
      id: iki ? "durkalk2" : "durkalk", esi: iki ? "durkalk" : undefined, ikiKisi: iki, ad: "Kırmızı Işık Yeşil Işık", elSerbest: true, elGerek: false,
      ipucu: iki ? "Bebek arkasını dönünce koşun, size baktığında donun. Bitişe ilk varan kazanır" : "Bebek arkasını dönünce yerinde koş. Sana döndüğünde kıpırdama!",
      ogretici: [
        { tr: "Yeşil ışıkta yerinde koş", a: Pz("onde"), b: Pz("onde"), efekt: "🟢🏃", sonuc: "Karakterin ileri koşar" },
        { tr: "Kırmızı ışıkta heykel gibi don!", a: Pz("duz"), b: Pz("duz"), efekt: "🔴🧍", sonuc: "Kıpırdarsan yakalanır, geri dönersin" },
        { tr: "Bitiş çizgisine ulaşınca bir sonraki seviye", a: Pz("yukari"), b: Pz("yana"), efekt: "🏁", sonuc: "" }
      ],
      kur() {
        grup = grupYap(); dekorG = new THREE.Group(); grup.add(dekorG);
        const kumDk = O.dokuYap(320,320,(c,w,h)=>{
          c.fillStyle="#666763";c.fillRect(0,0,w,h);
          for(let i=0;i<80;i++){
            const x=(i*73)%w,y=(i*131)%h, a=2+i%7, b=12+i%39;
            const g=c.createRadialGradient(x,y,0,x,y,b);g.addColorStop(0,i%3?"#84878066":"#454d57aa");g.addColorStop(1,"#58606700");
            c.fillStyle=g;c.fillRect(x-b,y-b,b*2,b*2);
            c.fillStyle=i%3?"#40464335":"#b3b7af44";c.fillRect(x,y,a,8+i%17);
          }
          for(const x of [12,158,306]){
            c.fillStyle="#cac6af";c.fillRect(x,0,3,h);
            c.fillStyle="#7d7d72";for(let t=0;t<9;t++)c.fillRect(x+1,t*31+5,2,4+t%7);
          }
          c.fillStyle="#424b4a77";c.fillRect(19,0,3,h);c.fillRect(298,0,3,h);
        }, 1, 14);
        yolM = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 50), new THREE.MeshStandardMaterial({ map: kumDk, bumpMap:kumDk,bumpScale:.033,roughness:.36,metalness:.10,envMapIntensity:.46 }));
        yolM.rotation.x = -PI / 2; yolM.position.y = 0.015; yolM.receiveShadow = true; grup.add(yolM);
        bitisG = new THREE.Group(); grup.add(bitisG);
        const l = [];
        for (let i = 0; i < 10; i++) l.push(p(yKutu(0.46, 0.035, 0.55, 0.01), i % 2 ? R.beyaz : R.siyah, -2.07 + i * 0.46, 0.03, 0));
        for (const sx of [-2.85, 2.85]) l.push(p(sil(12), R.kirmizi, sx, 1.5, 0, 0, 0, 0, 0.16, 3.0, 0.16), p(sil(12), R.beyaz, sx, 1.5, 0, 0, 0, 0, 0.17, 0.45, 0.17));
        for (const dy of [3.0, 2.55]) l.push(p(yKutu(5.9, 0.08, 0.08, 0.01), 0x3a3c40, 0, dy, 0), p(yKutu(5.9, 0.08, 0.08, 0.01), 0x3a3c40, 0, dy, 0.4));      // bitiş kafes kirişi
        for (let i = 0; i < 14; i++) l.push(p(yKutu(0.05, 0.62, 0.05, 0.005), 0x3a3c40, -2.7 + i * 0.42, 2.78, (i % 2) * 0.4, 0, 0, (i % 2 ? 0.6 : -0.6)));
        l.push(p(yKutu(4.2, 0.4, 0.04, 0.01), 0x1d1e21, 0, 2.78, 0.2));
        bitisG.add(dekor.parcali(l,"boyaliCelik"));
        // Siperlikli trafik ışığı direği + parlak sinyal küresi
        lamba = new THREE.Mesh(new THREE.CylinderGeometry(.405,.405,.108,36,1).rotateX(PI/2), new THREE.MeshStandardMaterial({ color: 0x46d16a, emissive: 0x46d16a, emissiveIntensity: 0.6 }));
        lamba.position.set(3.8, 3.6, -3.70);
        bitisG.add(lamba, ag([
          p(sil(12), 0x495368, 3.8, 0.16, -4, 0, 0, 0, 0.34, 0.32, 0.34),
          p(sil(10), 0x6b7790, 3.8, 1.85, -4, 0, 0, 0, 0.09, 3.5, 0.09),
          p(yKutu(1.18, 1.25, 0.78, 0.14), 0x2a2438, 3.8, 3.6, -4.18),
          p(simit(.43,.046,PI*2,34),0x2e3437,3.8,3.6,-3.93),
          p(yKutu(.86,.115,.53,.04),0x292f31,3.8,4.04,-3.79,.12),
          p(yKutu(.095,.80,.22,.023),0x3d474b,4.27,3.6,-3.88),
          p(yKutu(.095,.80,.22,.023),0x3d474b,3.33,3.6,-3.88)
        ]));
        salonMod=tesisModulu(5.2,5.5,9,"atolye");
        const bariyer=[];
        for(const yan of [-1,1]) for(let i=0;i<5;i++){
          const x=yan*2.82,z=-.846-i*1.8;
          C.kutu(bariyer,i%3===0?0x856259:0xa29e90,x,.23,z,.53,.43,1.76);
          C.kutu(bariyer,i%3===0?0x8c675d:0x9b998b,x,.49,z,.37,.16,1.74);
          C.kutu(bariyer,0x686963,x,.04,z,.62,.09,1.755);
          for(const dz of [-.72,.72])C.kutu(bariyer,0x75716a,x-yan*.27,.24,z+dz,.03,.3,.057);
        }
        setBariyer=dekor.parcali(bariyer,"beton",false,1.4);

      },
      ac() {
        grup.visible = true; O.zeminHarita(cimDoku(), 0.95);
        ks = iki ? O.oyuncular() : [O.karakter()]; n = ks.length;
        ks.forEach((k, i) => O.karakterTak(k, grup, iki ? (i ? 1.1 : -1.1) : 0, 0, 0, 1, 0));
        bekci ||= O.bekciYap();
        O.karakterTak(bekci, bitisG, 0, 0, -4, 4.5, PI);
        enerji = [0, 0]; yakalandiT = [0, 0]; enD = [{ onc: null, e: 0 }, { onc: null, e: 0 }]; adimE = [0, 0]; adD = [{}, {}]; can = Z().kolay ? 5 : 3; skor = 0; seviye = 1; sure = 0; kutlamaT = 0; kazanan = -1;
        pozKol.fill(null); sarkiDur(); bekciYon = PI;
        seviyeKur(); isikDegis("yesil", true);
        if (iki) { O.solYaz(AD[0] + " 0 m"); O.sagYaz(AD[1] + " 0 m"); } else { O.solYaz("0"); O.sagYaz(kalp(can)); }
        O.fov(64); sahne_(0.001);
      },
      kapat() { sarkiDur(); grup.visible = false; O.zeminHarita(null); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        sure += dt;
        if (!sarki && isik === "yesil" && kutlamaT <= 0 && isikT > 0) sarki = O.sesOynat("durKalkSarki", 0.92, 1, isikT);
        if (!O.kameraKontrol()) { enerji[0] = (O.tus.ArrowUp || O.tus[" "] || O.isaretci.basili) ? 3 : 0; if (iki) enerji[1] = O.tus.ArrowRight ? 3 : 0; adimE[0] = enerji[0]; adimE[1] = enerji[1]; }
        if (kutlamaT > 0) {         // seviye bitti: oyuncak zıplayıp sevinir, sonra yol %5 uzar, park yenilenir
          kutlamaT -= dt; if (Math.random() < 0.4) O.parAt((Math.random() - 0.5) * 3, 2 + Math.random(), -z[Math.max(0, kazanan)], 3, [0xd2c9ae,0x9db2ac,0xb29e79][rast(3)], 5, 0.12);
          if (kutlamaT <= 0) {
            if (iki) { O.bitir(Math.max(100, Math.round(3000 - sure * 30)), { baslik: "🏆 " + AD[kazanan] + " " + T("kazandı!"), satir: sure.toFixed(1) + " sn" }); return 0; }
            seviye++; seviyeKur(); isikDegis("yesil"); O.sagYaz(kalp(can));
          }
          sahne_(dt); return 0;
        }
        isikT -= dt;
        if (isikT <= 0) isikDegis(isik === "yesil" ? "sari" : isik === "sari" ? "kirmizi" : "yesil");
        // kırmızıda yakalanma: ani tüm vücut hareketi (enerji) ya da ilerletecek kadar adım (adimE). Kukla denemesinde normal yürüyüş enerjiye
        // takılmıyordu (yavaşça yürüyen kırmızıda yakalanmadan ilerliyordu); artık kırmızıda yeniden adım atan da yakalanır.
        const sinir = (Z().kolay ? 3.0 : Z().zor ? 1.6 : 2.2) * O.has(), adimSinir = (Z().kolay ? 0.7 : Z().zor ? 0.35 : 0.5) * O.has();      // v5.150: ufak titreme yakalatmaz (uzuvHiz ölü bölgesi + daha yüksek sınır)
        for (let i = 0; i < n; i++) {
          if (yakalandiT[i] > 0) { yakalandiT[i] -= dt; z[i] = Math.max(0, z[i] - dt * 12); continue; }
          const kosHiz = (O.kameraKontrol() ? Math.min(1.5, adimE[i]) : sinirla((adimE[i] - DK_OLU) / DK_TAM, 0, 1)) * 2 * (4 + seviye * 0.4);      // kamera: her uzuv ayrı tam hız (en çok 3 kat)      // koşunca 2 kat hız      // kıpırdamayan oyuncu yerinde kalır
          if (isik !== "kirmizi") z[i] += kosHiz * dt;
          else if (ceza[i]) continue;
          else if (adimBas[i] < 0 && (adimBas[i] = adimE[i]), (enerji[i] > sinir || adimE[i] > adimBas[i] * Math.exp(-1.8 * (performance.now() - kirmiziBas) / 1000) + adimSinir) && performance.now() - kirmiziBas > 500) {      // adım ölçüsü durunca yavaş söner (adimHiz): sönmesi beklenenin üstünde kalan (yürümeye devam eden) yakalanır
            ceza[i]=true; yakalandiT[i] = 1.2; O.cal("yakalandi", 0.9); O.flas(); if (iki) O.oyuncuYaz(i, "😮 " + T("Yakalandın!")); else O.durumYaz("😮 " + T("Yakalandın!"));
            if (!iki) {
              can--; O.sagYaz(kalp(can));
              if (can <= 0) { sarkiDur(); O.cal("kaybet"); O.bitir(skor, { baslik: "Yakalandın!", satir: T("Seviye") + " " + seviye }); return 0; }

            }
          }
          if (z[i] >= bitis && kutlamaT <= 0) { sarkiDur(); z[i] = bitis; kazanan = i; skor += 100 * seviye; kutlamaT = 2.2; O.cal("kazan"); O.parAt(0, 1.5, -bitis, 30, 0xffe066, 7, 0.15); O.durumYaz(iki ? "🏆 " + AD[i] + " " + T("kazandı!") : "🏆 " + T("Seviye") + " " + seviye + " " + T("tamam!")); }
        }
        if (iki) { O.solYaz(AD[0] + " " + Math.floor(z[0]) + " m"); O.sagYaz(AD[1] + " " + Math.floor(z[1]) + " m"); } else O.solYaz(String(skor + Math.floor(z[0])));
        sahne_(dt);
        return 0;
      },
      poz(P, dt) {
        const olc = (i, H) => { pozKol[i]=H; enerji[i] = O.hareketEnerji(enD[i], H, dt); adimE[i] = O.uzuvHiz(adD[i], H, dt, "sira"); };      // kıpırdama: tüm vücut • ilerleme: uzuv başına hız (v5.150: her bacak ayrı + sırayla kol açma; durana 0)
        if (iki) O.ikiP().forEach((H, i) => { if (H.var) olc(i, H); else { pozKol[i]=null; enD[i].onc = null; enerji[i] = enD[i].e *= 0.9; O.uzuvSifirla(adD[i]); adimE[i] *= 0.9; } }); else olc(0, P);
      },
      onizle() { this.ac(); z = [14, 11]; enerji = [3, 3]; adimE = [3, 3]; isikDegis("kirmizi", true); bekciYon = 0; sahne_(0.001); }
    };
  }

  // ===================================================================================================
  //  9. İP ATLAMA — ip ayağının altından geçerken zıpla
  // ===================================================================================================
  function ipAtlama() {
    let grup, ip, aci, periyot, py, vy, havada, can, skor, seri, sure, takildiT, gecisHazir;
    const zip = { hazir: true, bekle: 0 };
    let kolHazirIp = true;
    function zipla() { if (!havada && takildiT <= 0) { havada = true; vy = 8; O.cal("zipla", 0.45, 1.2); } }
    function sahne_(dt) {
      ip.rotation.x = aci;
      const k = O.karakter(); k.kok.position.y = 0.1 + py;
      O.durusSifir(D);
      if (havada) { D.lUst = D.rUst = 0.5; D.lAlt = D.rAlt = -1.0; }
      D.lKolZ = -0.55; D.rKolZ = 0.55; D.lDirZ = -0.4; D.rDirZ = 0.4;
      if (takildiT > 0) { D.lKolZ = -2.4; D.rKolZ = 2.4; D.basX = 0.3; }
      O.hPoz.set(0, 2.2, 7.6); O.hBak.set(0, 1.3, 0);
    }
    return {
      id: "ip", ad: "İp Atlama", elSerbest: false, elGerek: false, ipucu: "İp ayağının altından geçerken zıpla!",
      ogretici: [
        { tr: "İp döner; aşağı gelirken zıpla", a: Pz("yanaAsagi"), b: Pz("yanaAsagi", { y: 0.3 }), efekt: "🪢⤴️", sonuc: "Karakterin ipin üstünden atlar" },
        { tr: "Küçük bir zıplama yeter", a: Pz("yanaAsagi"), b: Pz("yanaAsagi", { y: 0.15 }), efekt: "👍", sonuc: "" },
        { tr: "İp hızlandıkça daha seri zıpla", a: Pz("yanaAsagi", { y: 0.2 }), b: Pz("yanaAsagi"), efekt: "⚡", sonuc: "" }
      ],
      kur() {
        grup = grupYap();
        const l = [
          // Alt oyun minderi + renkli halkalar
          p(sil(28), 0x353c3f, 0, 0.04, 0, 0, 0, 0, 2.2, 0.08, 2.2),
          p(simit(2.2, 0.065, PI * 2, 32), 0xab9e7a, 0, 0.08, 0, PI / 2, 0, 0),
          p(sil(24), 0x454c4c, 0, 0.082, 0, 0, 0, 0, 1.45, 0.02, 1.45)
        ];
        O.N.plyoL(l, -3.6, 0, 0, 1.0, 0.2); O.N.plyoL(l, -3.6, 1.0, 0, 0.9, -0.3, 0x9c7a52);      // ipin bağlı olduğu spor kutuları
        O.N.plyoL(l, 3.6, 0, 0, 1.0, -0.2); O.N.plyoL(l, 3.6, 1.0, 0, 0.9, 0.3, 0x9c7a52);
        grup.add(dekor.parcali(l,"kauçuk"),dekor.sporArkasi(15,-4.8), ag([
          p(sil(12), 0, -3.0, 1.45, 0, 0, 0, PI / 2, 0.09, 0.56, 0.09), p(sil(12), 0, 3.0, 1.45, 0, 0, 0, PI / 2, 0.09, 0.56, 0.09),
          p(simit(0.14, 0.03, PI * 2, 14), 0, -3.14, 1.45, 0, 0, PI / 2, 0), p(simit(0.14, 0.03, PI * 2, 14), 0, 3.14, 1.45, 0, 0, PI / 2, 0)
        ], true, mCelik));
        const salon=tesisModulu(5.3,5.7,13,"atolye");salon.position.z=5;grup.add(salon);
        const dosem=new THREE.Mesh(new THREE.PlaneGeometry(10.4,14),dekor.malzeme("beton",0x666a66));
        dosem.rotation.x=-PI/2;dosem.position.set(0,.018,-1.15);dosem.receiveShadow=true;grup.add(dosem);
        const nok = []; for (let i = 0; i <= 24; i++) { const u = i / 24, a = u * PI; nok.push(new THREE.Vector3(-2.8 + u * 5.6, -Math.sin(a) * 1.4, 0)); }
        ip = new THREE.Group(); ip.position.y = 1.45;
        const ipAg = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(nok), 48, 0.048, 8, false), dekor.malzeme("kauçuk",0x373e3f));
        ipAg.castShadow = true; ip.add(ipAg);
        grup.add(ip);
      },
      ac() {
        grup.visible = true; O.susGoster(true); O.karakterTak(O.karakter(), grup, 0, 0.1, 0, 1, PI);
        aci = PI; periyot = Z().kolay ? 2.1 : Z().zor ? 1.55 : 1.8; py = 0; vy = 0; havada = false; can = Z().kolay ? 5 : 3; skor = 0; seri = 0; sure = 0; takildiT = 0; gecisHazir = true;
        O.solYaz("0"); O.sagYaz(kalp(can)); O.fov(52); sahne_(0.001);
      },
      kapat() { grup.visible = false; O.susGoster(false); },
      bekle(dt) { aci += dt * 2; sahne_(dt); },
      guncelle(dt) {
        const zr = Z(); sure += dt;
        if (takildiT > 0) { takildiT -= dt; sahne_(dt); return 0; }
        const hedefP = Math.max(zr.kolay ? 1.5 : zr.zor ? 0.95 : 1.15, (zr.kolay ? 2.1 : zr.zor ? 1.55 : 1.8) - Math.floor(skor / 15) * 0.04 * zr.rampa);      // yavaş başlar, her 15 atlayışta biraz hızlanır
        periyot += (hedefP - periyot) * us(dt, 1);
        const onceki = aci; aci += 2 * PI * dt / periyot;
        if (havada) { vy -= 21 * dt; py += vy * dt; if (py <= 0) { py = 0; havada = false; } }      // uzun havada kalma: zamanlama affedici
        // ip en altta (açı 2πk) iken ayağın altından geçer
        const ad = Math.floor(onceki / (2 * PI)), ay = Math.floor(aci / (2 * PI));
        if (ay !== ad) {
          if (havada || py > 0.05) { seri++; skor += 1; O.cal("ipAtla", 0.75); if (seri % 10 === 0) { O.cal("bonus", 0.8); O.durumYaz("⭐ " + seri); } }
          else {
            can--; seri = 0; takildiT = 1.1; O.cal("ipTakil", 0.9); O.flas(); O.durumYaz("Kaçtı!"); O.sagYaz(kalp(can));
            if (can <= 0) { O.cal("kaybet"); O.bitir(skor, { baslik: "İpe takıldın!", satir: "" }); return 0; }
          }
          O.solYaz(String(skor));
        }
        sahne_(dt);
        return 0;
      },
      tus(k) { if (k === " " || k === "ArrowUp") zipla(); },
      dokun() { zipla(); },
      poz(P) {
        if (ziplamaAlgila(zip, P)) zipla();
        // diğer oyunlardaki gibi: iki kolu yanlara / yukarı açmak da zıplatır
        const acik = w => w.g > 0.4 && w.y < w.sy + 0.35 * P.tgovde && (Math.abs(w.x - w.sx) * P.oran > 0.7 * P.tgen * P.oran || w.y < w.sy - 0.5 * P.tgovde);
        const ikisi = acik(P.sol) && acik(P.sag);
        if (ikisi && kolHazirIp) { kolHazirIp = false; zipla(); } else if (!acik(P.sol) && !acik(P.sag)) kolHazirIp = true;
      },
      onizle() { this.ac(); aci = 0.15; py = 0.45; havada = true; sahne_(0.001); }
    };
  }

  // ===================================================================================================
  //  10. SANDAL — iki kürekli sandal: sol el sol kürek, sağ el sağ kürek; ikisi birlikte = düz ve hızlı
  // ===================================================================================================
  function kano(iki = false) {
    const nehirSaat={value:0};
    const GEN = 8, D2 = O.yeniDurus(), tk = [0, 1].map(() => ({ a: izci(), b: izci(), hazir: true }));
    let ks;
    let grup, suDk, kiyiDk, kayaKiyi, sandal, kurekler = {}, susler = [], kiyi = [], nesneler = [], x, baslik, donus, hiz, ekHiz, sure, mesafe, can, dokunulmaz, elmas, sonraki;
    const sandalYerel = { value: new THREE.Matrix4() };
    const kurekT = { sol: 0, sag: 0 }, sonCekis = { sol: -9, sag: -9 }; let kenarT = 0, kenarda = false;
    const L = izci(), Rr = izci(); let hazirL = true, hazirR = true;
    const havuz = {}, GEO = {};
    const al = ad => { const h = havuz[ad] || (havuz[ad] = []); let m = h.pop(); if (!m) { m = new THREE.Mesh(GEO[ad], mPlastik); m.castShadow = true; grup.add(m); } m.visible = true; return m; };
    const birak = n => { n.m.visible = false; havuz[n.ad].push(n.m); };
    function ekle(ad, nx, z, r) { const m = al(ad); m.position.set(nx, ad === "kutuk" ? 0.25 : 0, z); m.rotation.y = ad === "kutuk" ? (Math.random() - 0.5) * 0.8 : Math.random() * 6; nesneler.push({ m, ad, x: nx, z, r }); }
    function dalga(z) {
      const zr = Z(), n = zr.kolay ? 1 : zr.zor ? 3 : 2, bos = (Math.random() - 0.5) * (GEN * 2 - 5);
      for (let k = 0; k < n; k++) { let nx; do { nx = (Math.random() - 0.5) * (GEN * 2 - 2); } while (Math.abs(nx - bos) < 2.8); const t = Math.random(); ekle(t < 0.5 ? "kaya" : t < 0.8 ? "kutuk" : "girdap", nx, z - k * 4, t < 0.5 ? 1.0 : t < 0.8 ? 1.4 : 1.3); }
      for (let k = 0; k < 6; k++) O.elmasEkle(bos + Math.sin(k) * 0.6, 0.7, z + 4 + k * 2.2);
    }
    // Kürek çekme: sol el = sol kürek → sandal sağa döner; sağ el = sağ kürek → sola. İkisi birlikte = düz ve hızlı
    function kurekCek(taraf) {
      const simdi = O.zaman(), diger = taraf === "sol" ? "sag" : "sol", ikisi = simdi - sonCekis[diger] < 0.35;
      sonCekis[taraf] = simdi; kurekT[taraf] = 0.55;
      ekHiz = Math.min(ekHiz + (ikisi ? 2.6 : 1.6), 9);
      if (ikisi) donus *= 0.25; else donus += (taraf === "sol" ? 1 : -1) * 0.6;
      O.parAt(x + (taraf === "sol" ? -1.6 : 1.6), 0.15, 0.4, 6, 0xffffff, 3, 0.1); O.cal("kurek", 0.8, 0.92 + Math.random() * 0.16);
    }
    const skor = () => Math.floor(mesafe / 2) + elmas * O.ELMAS_PUAN;
    function sahne_(dt) {
      nehirSaat.value = O.zaman();
      sandal.position.set(x, 0.1 + Math.sin(O.zaman() * 3) * 0.03, 0); sandal.rotation.set(0, -baslik, Math.sin(O.zaman() * 2) * 0.03);
      sandal.updateMatrix(); sandalYerel.value.copy(sandal.matrix).invert();
      if (iki) {      // iki oyuncak yan yana oturur: solda Ponçik sol küreği, sağda Zıpır sağ küreği çeker
        ks.forEach((k, i) => { const ox = i ? 0.42 : -0.42, oz = 0.6; k.kok.position.set(x + ox * Math.cos(baslik) + oz * Math.sin(-baslik), 0.12, -ox * Math.sin(-baslik) + oz * Math.cos(baslik)); k.kok.rotation.set(0, -baslik, 0); });
        [["sol", D], ["sag", D2]].forEach(([t, Dd]) => {
          if (kurekT[t] > 0) kurekT[t] -= dt;
          const f = Math.max(0, kurekT[t]) / 0.55, faz = Math.sin(f * PI), yon = t === "sol" ? -1 : 1;
          kurekler[t].rotation.set(0, yon * (0.5 - faz * 1.0), yon * (0.12 + faz * 0.22));
          O.durusSifir(Dd); Dd.lUst = Dd.rUst = 1.5; Dd.lAlt = Dd.rAlt = -0.12; Dd.kalcaY = -0.7;      // tabana oturmuş, bacaklar öne uzanmış
          Dd.lKolX = Dd.rKolX = 1.0 + faz * 0.6; Dd.lDirX = Dd.rDirX = 0.5 - faz * 0.4; Dd.lKolZ = yon * 0.35 - 0.2; Dd.rKolZ = yon * 0.35 + 0.2; Dd.govdeX = -0.15 - faz * 0.3; Dd.govdeY = yon * 0.25;
        });
        O.durusUygula(ks[1], D2);
        O.hPoz.set(x * 0.7, 5.0, 9.0); O.hBak.set(x * 0.7, 0.4, -8);
        return;
      }
      const k = O.karakter(); k.kok.position.set(x, 0.05, 0.55); k.kok.rotation.set(0, -baslik, 0);
      O.durusSifir(D); D.lUst = D.rUst = 1.5; D.lAlt = D.rAlt = -0.12; D.kalcaY = -0.7;      // tabana oturmuş, bacaklar öne uzanmış
      for (const t of ["sol", "sag"]) {
        if (kurekT[t] > 0) kurekT[t] -= dt;
        const f = Math.max(0, kurekT[t]) / 0.55, faz = Math.sin(f * PI), yon = t === "sol" ? -1 : 1;
        const kur = kurekler[t]; kur.rotation.set(0, yon * (0.5 - faz * 1.0), yon * (0.12 + faz * 0.22));
        const kolX = 1.0 + faz * 0.6, dir = 0.5 - faz * 0.4;
        if (t === "sol") { D.lKolX = kolX; D.lDirX = dir; D.lKolZ = -0.35; } else { D.rKolX = kolX; D.rDirX = dir; D.rKolZ = 0.35; }
        D.govdeX = -0.15 - Math.max(kurekT.sol, kurekT.sag) * 0.3;
      }
      O.hPoz.set(x * 0.7, 4.2, 7.8); O.hBak.set(x * 0.7, 0.4, -8);
    }
    return {
      id: iki ? "kano2" : "kano", esi: iki ? "kano" : undefined, ikiKisi: iki, ad: "Kürek Çek", elSerbest: true, elGerek: true,
      ipucu: iki ? "Soldaki kürek çekince sandal sağa, sağdaki çekince sola döner. Birlikte çekin: hızlanın!" : "Sol el sol kürek: sağa döner. Sağ el sağ kürek: sola. İkisi birlikte: hızlan",
      ogretici: [
        { tr: "Sol elin sol kürek: aşağı ve geri çek", a: Pz("duz", { lu: -1.9, ll: -2.4 }), b: Pz("duz", { lu: -0.5, ll: -0.3 }), efekt: "🚣↪️", sonuc: "Sandal sağa döner" },
        { tr: "Sağ elin sağ kürek", a: Pz("duz", { ru: 1.9, rl: 2.4 }), b: Pz("duz", { ru: 0.5, rl: 0.3 }), efekt: "↩️🚣", sonuc: "Sandal sola döner" },
        { tr: "İki kolunu birlikte çek", a: Pz("duz", { lu: -1.9, ll: -2.4, ru: 1.9, rl: 2.4 }), b: Pz("duz"), efekt: "🚣💨", sonuc: "Sandal düz gider ve hızlanır" },
        { tr: "Kayalardan, kütüklerden ve girdaplardan kaç", a: Pz("onde"), b: Pz("onde"), efekt: "🪨🪵🌀", sonuc: "" }
      ],
      kur() {
        grup = grupYap(); suDk = suDoku();
        const suMalzeme = C.suMalzeme(suDk, {}, shader => {
          shader.uniforms.sandalYerel = sandalYerel;
          shader.uniforms.uNehirSaat = nehirSaat;
          shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 suKonum;")
            .replace("#include <project_vertex>", "#include <project_vertex>\nsuKonum = (modelMatrix * vec4(transformed, 1.0)).xyz;");
          shader.fragmentShader = shader.fragmentShader
            .replace("#include <common>", "#include <common>\nuniform mat4 sandalYerel;\nuniform float uNehirSaat;\nvarying vec3 suKonum;")
            .replace("#include <alphatest_fragment>", `#include <alphatest_fragment>
              vec3 q = (sandalYerel * vec4(suKonum, 1.0)).xyz;
              float yaricap = mix(0.50, 0.78, clamp((q.y + 0.15) / 0.09, 0.0, 1.0))
                + 0.14 * clamp((q.y + 0.06) / 0.16, 0.0, 1.0);
              vec2 taban = q.xz / vec2(1.0, 2.1);
              if (dot(taban, taban) < yaricap * yaricap) discard;`)
            .replace("#include <color_fragment>",`#include <color_fragment>
              float nehirKenar=smoothstep(${GEN-2.7},${GEN-.45},abs(suKonum.x));
              float zN=suKonum.z-uNehirSaat*2.25;
              float akinti=.56*sin(zN*2.1+2.7*sin(suKonum.x*1.8+zN*.17))+.44*sin(zN*4.3+suKonum.x*8.2);
              float bolge=.53+.47*cos(zN*.38+suKonum.x*.33);
              float nehirAkis=max(nehirKenar*.82,bolge*.51);
              float kopuk=smoothstep(.48,.92,akinti)*nehirAkis;
              diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.71,.83,.82),kopuk*.58);
              `);
        });
        const su = new THREE.Mesh(new THREE.PlaneGeometry(GEN * 2 + 1, O.ZEMIN_BOY), suMalzeme);
        su.rotation.x = -PI / 2; su.position.set(0, 0.03, O.zeminZ); grup.add(su);

        const kiyiEn = O.ZEMIN_EN / 2 - GEN;
        kiyiDk = cimDoku(); kiyiDk.repeat.set(kiyiEn / 8, O.ZEMIN_BOY / 8);
        const kiyiMalzeme = new THREE.MeshStandardMaterial({ map: kiyiDk, bumpMap: kiyiDk, bumpScale: 0.04, roughness: 0.92 });
        for (const yan of [-1, 1]) {
          const kiyilik = new THREE.Mesh(new THREE.PlaneGeometry(kiyiEn, O.ZEMIN_BOY), kiyiMalzeme);
          kiyilik.rotation.x = -PI / 2;
          kiyilik.position.set(yan * (GEN + kiyiEn / 2), 0, O.zeminZ);
          kiyilik.receiveShadow = true; grup.add(kiyilik);
        }
        // Shallow slanted shale banks. Repeat with terrain motion like the scenery.
        kayaKiyi=C.kayanSerit(l=>{
          for(const yan of [-1,1])for(let i=0;i<21;i++){
            const z=2-i*2.55, a=Math.sin(i*2.33+yan*.8), x=yan*(GEN+.58+a*.21), r=.45+(i*17%13)*.070;
            O.N.kayaL(l,x,-.16,z,r*1.32,r*.72,r*1.71,[0x676b63,0x7a7c70,0x4b5957][i%3],false,i*.37);
            if(i%4===0)O.N.kayaL(l,x+yan*.65,-.23,z+.76,r*1.60,r*.99,r*1.33,0x56605a,true,i*.63);
          }
        },53.55, C.dogal,16);
        grup.add(kayaKiyi.g);
        GEO.kaya = kaya(1.1);
        // Girdabın üstünde boğazına kayan aralıklı ince köpük dikişleri.
        GEO.girdap = birlestir(Array.from({length:9},(_,i)=>p(simit(.39+i*.147,.031-(i%3)*.004,PI*(.68+(i%3)*.20),24),[0xc8d4cd,0x89a9a4,0xa5bfb5][i%3],0,.035+i*.004,0,PI/2,0,i*1.47)));
        const devrik=[]; O.N.kutukL(devrik,0,-.32,0,2.64,.32,0,0x675540);
        O.N.egreltiL(devrik,.38,-.16,.27,0x5b6746,.25);
        GEO.kutuk=birlestir(devrik);
        sandal = new THREE.Group();
        // Açık tekne: dışı parlak mavi boyalı kabuk, içi ahşap kaplama ve döşeme tahtaları (içi su dolu gibi görünmez)
        const kabuk = (k, dy) => new THREE.LatheGeometry([[0.001, -0.16], [0.5, -0.15], [0.78, -0.06], [0.92, 0.1], [0.98, 0.28], [0.99, 0.38]].map(a => new THREE.Vector2(a[0] * k, a[1] + dy)), 32);

        const dis = dekor.parcali([
          p(kabuk(1, 0), 0x6d4234, 0, 0, 0, 0, 0, 0, 1, 1, 2.1),      // yıpranmış kahverengi-kızıl dış kabuk
          p(simit(0.95, 0.045, PI * 2, 32), 0xd8d4cc, 0, 0.2, 0, PI / 2, 0, 0, 1, 2.1, 1),
          p(simit(0.99, 0.07, PI * 2, 32), 0x7a5634, 0, 0.39, 0, PI / 2, 0, 0, 1, 2.1, 1)      // ahşap küpeşte
        ],"boyaliCelik",true,1.13);
        const ic = dekor.parcali([p(kabuk(.93,.045),0x9d7854,0,0,0,0,0,0,1,1,2.1)],"ahsap",false,.87);
        // Çift yüz: dış kabuk ve iç katmanı tek yönlü açıdan kaybolmasın.
        dis.material=dis.material.clone(); ic.material=ic.material.clone();
        dis.material.side=ic.material.side=THREE.DoubleSide;
        sandal.add(dis,ic);
        // Su hattının üstünde tek parça, opak ahşap taban. Çıta çizgileri yalnızca yüzeydedir.
        const tahta = mPlastik.clone();
        C.kaplama.uygula(tahta, "tahta");
        const doseme = [p(sil(48), 0xab683a, 0, 0.08, 0, 0, 0, 0, 0.825, 0.085, 1.733)];
        for (let i = -4; i <= 4; i++) {
          const x = i * 0.176, boy = 3.39 * Math.sqrt(1 - ((Math.abs(x) + 0.08) / 0.825) ** 2);
          doseme.push(p(yKutu(0.173, 0.024, boy, 0.011), [0xc2884d, 0xb97c40, 0xce9253][(i + 4) % 3], x, 0.128, 0));
          for (const z of [-boy * 0.39, boy * 0.39]) doseme.push(p(kure(6), 0x694327, x, 0.141, z, 0, 0, 0, 0.014, 0.004, 0.014));
        }
        sandal.add(ag(doseme, true, tahta), ag([
          p(yKutu(1.3, 0.11, 0.35, 0.035), R.ahsap, 0, 0.33, 1.3),
          p(yKutu(1.2, 0.11, 0.34, 0.035), R.ahsap, 0, 0.31, -1.35),
          p(sil(10), 0x8d9297, 0, 0.44, -2.06, 0, 0, 0, 0.06, 0.12, 0.06)
        ], true, tahta));
        sandal.add(ag([
          p(sil(10), 0, -0.92, 0.46, -0.1, 0, 0, 0, 0.055, 0.24, 0.055), p(sil(10), 0, 0.92, 0.46, -0.1, 0, 0, 0, 0.055, 0.24, 0.055),
          p(simit(0.065, 0.018, PI, 12), 0, -0.92, 0.6, -0.1, PI, 0, 0), p(simit(0.065, 0.018, PI, 12), 0, 0.92, 0.6, -0.1, PI, 0, 0)
        ], true, mMetal));
        for (const [t, yon] of [["sol", -1], ["sag", 1]]) {
          const g = new THREE.Group(); g.position.set(yon * 0.92, 0.56, -0.1);
          g.add(ag([
            p(sil(10), R.koyuAhsap, yon * 0.6, 0, 0, 0, 0, PI / 2, 0.038, 2.06, 0.038),
            p(sil(10), 0x2a2233, yon * 0.02, 0, 0, 0, 0, PI / 2, 0.052, 0.16, 0.052),
            p(yKutu(0.66, 0.048, 0.3, 0.022), 0x8a6a48, yon * 1.78, -0.02, 0),
            p(yKutu(0.54, 0.054, 0.08, 0.015), 0x5a4a38, yon * 1.82, -0.02, 0),
            p(kure(10), 0x2a2b2d, -yon * 0.44, 0, 0, 0, 0, 0, 0.065)
          ]));
          sandal.add(g); kurekler[t] = g;
        }
        grup.add(sandal);
        const sg = [agac(), cam(), kaya(1.6)];
        for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(sg[i % 3], mPlastik); m.castShadow = true; grup.add(m); susler.push({ m, yon: i % 2 ? 1 : -1 }); }
        // Kıyı süsleri: kenarda sazlık ve yosunlu taşlar, kıyıya yakın suda çiçekli nilüferler
        const sazlik = (() => { const l = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.12 + (i % 3) * 0.1, h = 1.0 + (i * 37 % 5) * 0.16, x = Math.cos(a) * r, z = Math.sin(a) * r, eg = (i % 2 ? 1 : -1) * 0.08;
          l.push(p(sil(6), 0x4f9e3c, x, h / 2, z, eg, 0, eg, 0.04, h, 0.04)); if (i % 2 === 0) l.push(p(kapsul(0.07, 0.24), 0x7a4a26, x + eg * h * 0.5, h + 0.1, z, eg, 0, eg));
          else l.push(p(koni(4), 0x63b84a, x, h * 0.45, z, 0, a, eg * 3, 0.09, h * 0.9, 0.02)); } for (const q of l) { q.x *= 1.4; q.y *= 1.3; q.z *= 1.4; q.sx *= 1.3; q.sy *= 1.3; q.sz *= 1.3; } return birlestir(l); })();
        const nilufer = birlestir([p(sil(18), 0x3f9a45, 0, 0.04, 0, 0, 0, 0, 0.5, 0.03, 0.5), p(sil(14), 0x56b85a, 0.7, 0.04, 0.35, 0, 0, 0, 0.34, 0.03, 0.34),
          ...[0, 1, 2, 3, 4, 5].map(i => p(kure(8), i % 2 ? 0xff9cc6 : 0xffc2dc, Math.cos(i * 1.05) * 0.13, 0.12, Math.sin(i * 1.05) * 0.13, 0, -i * 1.05, 0.5, 0.12, 0.06, 0.06)), p(kure(8), R.sari, 0, 0.15, 0, 0, 0, 0, 0.07)]);
        const taslar = birlestir([p(kure(10), 0x9aa3b3, 0, 0.12, 0, 0, 0, 0, 0.42, 0.24, 0.36), p(kure(10), 0x8a93a3, 0.45, 0.1, 0.2, 0, 0.6, 0, 0.3, 0.2, 0.26), p(kure(8), 0x6fb35a, -0.05, 0.28, 0, 0, 0, 0, 0.3, 0.07, 0.26), p(kure(8), 0xa8b0bf, -0.35, 0.08, -0.2, 0, 0, 0, 0.22, 0.14, 0.2)]);
        const kg = [sazlik, nilufer, taslar, sazlik];
        for (let i = 0; i < 32; i++) { const t = i % 4, m = new THREE.Mesh(kg[t], mPlastik); m.castShadow = t !== 1; grup.add(m); kiyi.push({ m, yon: (i >> 2) % 2 ? 1 : -1, su: t === 1 }); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); kiyiDk.offset.y = 0; suDk.offset.y = 0; sandal.visible = true;kayaKiyi.sifirla();
        for (const n of nesneler) birak(n); nesneler = []; O.elmasListe().length = 0;
        sandal.scale.setScalar(iki ? 1.5 : 1);      // iki kişilikte büyük sandal
        if (iki) { ks = O.oyuncular(); ks.forEach(k => O.karakterTak(k, grup, 0, 0.12, 0.35, 0.85, 0)); tk.forEach(t => { t.hazir = true; t.a.var = t.b.var = false; }); }
        else O.karakterTak(O.karakter(), grup, 0, 0.05, 0.25, 1, 0);
        susler.forEach((s, i) => s.m.position.set(s.yon * (GEN + 2.5 + Math.random() * 10), 0, 10 - i * 4.4));
        kiyi.forEach((s, i) => { s.m.position.set(s.yon * (s.su ? GEN - 0.7 : GEN + 1.1 + Math.random() * 0.6), 0, 10 - i * 3.6 - Math.random() * 2); s.m.rotation.y = Math.random() * 6; });
        x = 0; baslik = 0; donus = 0; hiz = 6; ekHiz = 0; sure = 0; mesafe = 0; can = Z().kolay ? 5 : 3; dokunulmaz = 0; elmas = 0; sonraki = 0;
        kurekT.sol = kurekT.sag = 0; sonCekis.sol = sonCekis.sag = -9;
        dalga(-45); dalga(-75);
        O.solYaz("0"); O.sagYaz(kalp(can)); O.fov(58); sahne_(0.001);
      },
      kapat() { grup.visible = false; O.zeminGoster(true); for (const n of nesneler) birak(n); nesneler = []; O.elmasListe().length = 0; },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        const zr = Z(); sure += dt; const zor = Math.min(1, sure / 420);
        if (!O.kameraKontrol()) { const yonT = (O.tus.ArrowRight ? 1 : 0) - (O.tus.ArrowLeft ? 1 : 0); donus += yonT * dt * 2.5; if (O.tus.ArrowUp) ekHiz = Math.min(8, ekHiz + dt * 6); }
        donus *= Math.exp(-dt * 2.2); baslik = sinirla(baslik + donus * dt * 1.6, -0.9, 0.9); baslik *= Math.exp(-dt * 0.6);
        ekHiz *= Math.exp(-dt * 0.9);
        hiz = (6 + 6 * zor) + ekHiz;
        const adim = hiz * Math.cos(baslik) * dt; mesafe += adim;
        x += Math.sin(baslik) * hiz * dt;
        if (kenarT > 0) kenarT -= dt;
        const tekneEn = 0.99 * sandal.scale.x * Math.hypot(Math.cos(baslik), 2.1 * Math.sin(baslik));
        const kiyiSiniri = GEN - Math.max(1.60, tekneEn + 0.22);
        if (Math.abs(x) > kiyiSiniri) {
          const yon = Math.sign(x); x = yon * kiyiSiniri;
          if (Math.sign(baslik) === yon) baslik = -yon * Math.min(0.25, Math.abs(baslik) * 0.5);
          if (Math.sign(donus) === yon) donus = 0;
          if (!kenarda && kenarT <= 0) { O.cal("sandalCarp", 0.4); kenarT = 1.2; }
          kenarda = true;
        } else if (Math.abs(x) < kiyiSiniri - 0.6) kenarda = false;
        if (dokunulmaz > 0) dokunulmaz -= dt;
        suDk.offset.y = (suDk.offset.y + adim * suDk.repeat.y / O.ZEMIN_BOY) % 1;
        kiyiDk.offset.y = (kiyiDk.offset.y + adim * kiyiDk.repeat.y / O.ZEMIN_BOY) % 1;
        for (const s of susler) { s.m.position.z += adim; if (s.m.position.z > 14) s.m.position.z -= 26 * 4.4; }
        for (const s of kiyi) { s.m.position.z += adim; if (s.m.position.z > 14) s.m.position.z -= 32 * 3.6; }
        if (mesafe >= sonraki) { dalga(-96); sonraki = mesafe + hiz * (2.6 - zor * 1.0) / zr.yogun; }
        for (let i = nesneler.length - 1; i >= 0; i--) {
          const n = nesneler[i]; n.z += adim; n.m.position.z = n.z; if (n.ad === "girdap") n.m.rotation.y += dt * 3;
          if (dokunulmaz <= 0 && Math.abs(n.z) < (n.ad === "kutuk" ? 0.8 : 1.6) * (iki ? 1.4 : 1) && Math.abs(n.x - x) < n.r + (iki ? 1.3 : 0.9)) {
            if (n.ad === "girdap") { donus += (Math.random() - 0.5) * 4; ekHiz = 0; dokunulmaz = 0.8; O.cal("girdap", 0.9); O.durumYaz("🌀"); }
            else {
              can--; dokunulmaz = 1.5; O.cal("sandalCarp"); O.flas(); O.sarsinti(0.35); O.parAt(x, 0.5, 0, 14, 0xffffff, 5, 0.13); O.sagYaz(kalp(can));
              if (can <= 0) { O.cal("kaybet"); O.bitir(skor(), { baslik: "Sandal devrildi!", satir: "💎 " + elmas }); return 0; }
            }
          }
          if (n.z > 14) { birak(n); nesneler[i] = nesneler[nesneler.length - 1]; nesneler.pop(); }
        }
        const l = O.elmasListe();
        for (let i = l.length - 1; i >= 0; i--) { const e = l[i]; e.z += adim; if (Math.abs(e.z) < 1.2 && Math.abs(e.x - x) < (iki ? 1.8 : 1.3)) { elmas++; O.elmasAl(); O.cal("elmas", 0.6); O.parAt(e.x, e.y, e.z, 5, 0x9defff, 3, 0.09); l[i] = l[l.length - 1]; l.pop(); } else if (e.z > 10) { l[i] = l[l.length - 1]; l.pop(); } }
        const gor = dokunulmaz <= 0 || Math.floor(O.zaman() * 12) % 2 === 0;
        (iki ? ks : [O.karakter()]).forEach(k => { k.kok.visible = gor; });
        sahne_(dt); O.solYaz(String(skor()));
        return 0;
      },
      tus(k) { if (k === "a" || k === "ArrowLeft") kurekCek("sol"); else if (k === "d" || k === "ArrowRight") kurekCek("sag"); else if (k === " " || k === "ArrowUp") { kurekCek("sol"); kurekCek("sag"); } },
      dokun(px) { kurekCek(px < 0.5 ? "sol" : "sag"); },
      poz(P, dt) {
        const esik = 2.4 / O.has();
        if (iki) {      // soldaki kişi hangi koluyla çekerse çeksin sol kürek; sağdaki kişi sağ kürek
          O.ikiP().forEach((H, i) => {
            if (!H.var) return; const t = tk[i];
            if (H.sol.g > 0.35) izle(t.a, H.sol.x, H.sol.y, H.tgen, H.oran, dt); if (H.sag.g > 0.35) izle(t.b, H.sag.x, H.sag.y, H.tgen, H.oran, dt);
            const v = Math.max(t.a.var ? t.a.vy : 0, t.b.var ? t.b.vy : 0);
            if (t.hazir && v > esik) { t.hazir = false; kurekCek(i ? "sag" : "sol"); } else if (!t.hazir && v < esik * 0.25) t.hazir = true;
          });
          return;
        }
        if (P.sol.g > 0.35) { izle(L, P.sol.x, P.sol.y, P.tgen, P.oran, dt); if (hazirL && L.vy > esik) { hazirL = false; kurekCek("sol"); } else if (!hazirL && L.vy < esik * 0.25) hazirL = true; }
        if (P.sag.g > 0.35) { izle(Rr, P.sag.x, P.sag.y, P.tgen, P.oran, dt); if (hazirR && Rr.vy > esik) { hazirR = false; kurekCek("sag"); } else if (!hazirR && Rr.vy < esik * 0.25) hazirR = true; }
      },
      onizle() { this.ac(); x = -1.5; baslik = 0.2; kurekT.sol = 0.27; kurekT.sag = 0.27; ekle("kaya", 3, -14, 1); ekle("kutuk", -4, -22, 1.4); for (let k = 0; k < 5; k++) O.elmasEkle(-1.2, 0.7, -3 - k * 2.2); sahne_(0.001); }
    };
  }

  // ===================================================================================================
  //  2 KİŞİLİK DİNOZORDAN KAÇ (v5.170) — tek kişilik oyunun kurallarıyla, 5 şeritli yolda iki kişi birlikte kaçar.
  //  İkisi de 5 şeridin hepsinde serbest: yatınca o yana akar (yatık durdukça şerit şerit kayar), dik durunca o şeritte kalır.
  //  Zıplama ve eğilme tek kişilikteki gibidir (yardımlı). Birbirlerine çarpmazlar: ikisi aynı şeride gelirse sonra gelen öndekinin
  //  omzuna çıkar, şeritler ayrılınca iner. Engele kim değerse (omuzda ya da altta) o vurulur ve GERI kadar geri düşer, sonra yavaşça
  //  yetişir. Üç kez vurulan kaybeder, oyun hemen biter.
  // ===================================================================================================
  function kosuIkili() {
    const KO = O.KOSU, AD = O.oyuncuAdlari;
    const X5 = [-4, -2, 0, 2, 4], BLOK = ["sandik", "varil", "kaya", "sutun"], GENIS = 1.65;      // GENIS: boydan boya engeller 5 şeride yayılır
    // el ele tutuşma: omuzdaki (ust) ve taşıyan (tas) kol açıları; eller iki omzun arasında, dışarıda ve biraz önde buluşur
    const EL_EL = { ustX: 1.14, ustZ: 0.73, tasX: -0.18, tasZ: 2.42, dir: 0.25 };
    const OMUZ_Y = 1.45 - O.KALCA_Y, OMUZ_Z = 0.28, DINO_MES = [KO.DINO_BAS, 4.7, 2.7, KO.DINO_ISIR];
    const GERI = 2, YETIS = 0.4, AKMA_SN = 0.42;      // vurulunca geri düşme (birim), yetişme hızı (birim/sn), yatık dururken şerit kayma aralığı
    let grup, ks, pl, yanSirt, nesneler = [], havuz = {}, sure, mesafe, sonraki, zOlcek, ustI, bitisT, kazanan, sonuc;
    const D2 = O.yeniDurus(), Dx = () => [D, D2];
    const goz = [0,1].map(()=>({poz:new THREE.Vector3(),bak:new THREE.Vector3()}));

    // --- Engel havuzu (tek kişilik oyunun engel çizimleri) ---
    function engelEkle(tip, geo, x, z, yari, sx = 1) {
      const h = havuz[geo] || (havuz[geo] = []);
      let m = h.pop();
      if (!m) {
        const tur={kutuk:"ahsap",sandik:"ahsap",varil:"boyaliCelik",tasDuvar:"beton",kemer:"beton",sutun:"beton",kaya:"beton"}[geo];
        const form=O.G[geo];
        m=new THREE.Mesh(tur?dekor.dokuluGeo(form):form,tur?dekor.malzeme(tur,0xffffff,true):mPlastik);
        m.castShadow=m.receiveShadow=true;grup.add(m);
      }
      m.visible = true; m.position.set(x, 0, z); m.scale.set(sx, 1, 1); m.rotation.y = tip === "blok" ? (Math.random() - 0.5) * 0.8 : 0;
      nesneler.push({ ag: m, tip, geo, x, z, yari, gec: [false, false], teh: [0, 0], aktif: true });
    }
    function birak(n) { n.aktif = false; n.ag.visible = false; havuz[n.geo].push(n.ag); }
    // --- Satır üretimi: yolun iki yanında da mutlaka bir kaçış yolu kalır ---
    function satirUret(z) {
      const tur = Math.random(), el = (x, y, zz) => O.elmasEkle(x, y, zz), dizi = (x, y, adet) => { for (let k = 1; k <= adet; k++) el(x, y, z + 3 + k * 2.4); };
      if (tur < 0.3) {                                   // her yanda tek boş şerit
        const b0 = rast(3), b1 = 2 + rast(3);
        for (let s = 0; s < 5; s++) if (s !== b0 && s !== b1) engelEkle("blok", BLOK[rast(4)], X5[s], z, 0.8);
        for (const b of new Set([b0, b1])) { dizi(X5[b], 1.0, 5); el(X5[b], 1.0, z); el(X5[b], 1.0, z - 2.4); }
      } else if (tur < 0.46) {                           // bir iki şerit kapalı
        const a = rast(5), b = (a + 2 + rast(2)) % 5;
        engelEkle("blok", BLOK[rast(4)], X5[a], z, 0.8); if (Math.random() < 0.6) engelEkle("blok", BLOK[rast(4)], X5[b], z, 0.8);
        const bos = [0, 1, 2, 3, 4].filter(s => s !== a && s !== b); dizi(X5[bos[rast(bos.length)]], 1.0, 6);
      } else if (tur < 0.68) {                           // boydan boya alçak: zıpla
        engelEkle("alcak", Math.random() < 0.6 ? "kutuk" : "tasDuvar", 0, z, 5.4, GENIS);
        for (const x of [X5[rast(3)], X5[2 + rast(3)]]) { dizi(x, 1.0, 4); el(x, 1.5, z + 2.6); el(x, 2.2, z + 0.9); el(x, 2.2, z - 0.9); el(x, 1.5, z - 2.6); }
      } else if (tur < 0.88) {                           // boydan boya yüksek: eğil
        engelEkle("yuksek", "kemer", 0, z, 5.4, GENIS);
        for (const x of [X5[rast(3)], X5[2 + rast(3)]]) { dizi(x, 0.9, 4); for (let k = -1; k <= 1; k++) el(x, 0.6, z + k * 2); }
      } else {                                           // engelsiz elmas slalomu (iki yanda)
        for (const t of [0, 2]) { let s = 1; for (let k = 0; k < 10; k++) { if (k % 4 === 0 && k) s = s === 1 ? rast(2) * 2 : 1; el(X5[t + s], 1.0, z + 12 - k * 2.4); } }
      }
    }

    // --- Oyuncu durumu ---
    const yeniOyuncu = i => ({ i, serit: 1 + i * 2, secT: 0, ox: X5[1 + i * 2], geri: 0, yonHazir: true, yonT: 0, vxY: 0, py: 0, vy: 0, yerc: 1, havada: false, zipla: false,
      egil: false, egilTus: false, egilOnce: false, egilTutT: 0, egilHedef: null, egikK: 0, havaK: 0, sendele: 0, hata: 0, yakalandi: false, zK: 0,
      faz: i * 1.3, ust: 0, taban: 0, mesafe: 0, elmas: 0, dino: null, dm: KO.DINO_BAS,
      zHazir: true, zBekle: 0, kHazir: true, egilYasak: 0, oncekiFark: 0 });
    const puan = s => Math.floor(s.mesafe) + s.elmas * KO.ELMAS_PUAN;
    const yaz = () => { O.solYaz(AD[0] + " " + puan(pl[0]) + " " + kalp(3 - pl[0].hata)); O.sagYaz(AD[1] + " " + puan(pl[1]) + " " + kalp(3 - pl[1].hata)); };
    const serit = (s, d) => { const g = sinirla(s.serit + d, 0, 4); if (g !== s.serit) { s.serit = g; s.secT = sure; } };

    // Kamera girdisi: tek kişilikle aynı eşikler (şerit = omuzların yana kayması, zıplama = omuzların yükselmesi ya da iki kolu açmak, eğilme = omuzların alçalması).
    // Yatınca bir şerit kayar, yatık durdukça AKMA_SN'de bir şerit daha; dik durunca o şeritte kalır.
    function girdiOku(s, H) {
      const has = O.has(), simdi = performance.now(), sE = KO.SERIT_ESIK / has, zE = KO.ZIPLA_ESIK / has, eE = KO.EGIL_ESIK / has;
      const kayma = (H.ox - H.tx) / Math.max(H.tgen, 0.03), yon = kayma > sE ? 1 : kayma < -sE ? -1 : 0;
      if (yon && (s.yonHazir || simdi > s.yonT)) { serit(s, yon); s.yonHazir = false; s.yonT = simdi + AKMA_SN * 1000; }
      else if (Math.abs(kayma) < sE * 0.55) s.yonHazir = true;
      const fark = (H.ty - H.oy) / Math.max(H.tgovde, 0.05);
      if (s.zHazir && simdi > s.zBekle && fark > zE) { s.zipla = true; s.zHazir = false; s.zBekle = simdi + 800; s.egilYasak = simdi + 750; }
      else if (!s.zHazir && fark < zE * 0.4) s.zHazir = true;
      const acik = w => w.g > 0.4 && Math.abs(w.x - w.sx) > H.tgen * 0.85 && Math.abs(w.y - w.sy) < H.tgovde * 0.6;
      if (acik(H.sol) && acik(H.sag)) { if (s.kHazir && simdi > s.zBekle) { s.zipla = true; s.kHazir = false; s.zBekle = simdi + 800; } }
      else if (!acik(H.sol) && !acik(H.sag)) s.kHazir = true;
      if (simdi < s.egilYasak) s.egil = false;
      else if (!s.egil && fark < -eE) s.egil = true;
      else if (s.egil && fark > -eE * 0.6) s.egil = false;
      if (Math.abs(fark - s.oncekiFark) < 0.012 && fark > -0.2 && fark < 0.3 && !s.egil) H.ty += (H.oy - H.ty) * 0.05;      // duruş yavaşça kaydıysa ölçümü güncelle
      s.oncekiFark = fark;
    }

    // Duruş: tek kişilikteki koşu / zıplama / eğilme karışımı; omuzdaki oyuncu oturur, taşıyanla el ele tutuşurlar
    function durusYaz(s, k, Dd, tasi) {
      const ka = s.yakalandi ? 0 : Math.min(1, (1 - 0.62 * Math.min(1, s.sendele * 1.5)) * 1.4), sn = Math.sin(s.faz) * ka, c = Math.cos(s.faz) * ka;
      const wE = s.egikK, wH = s.havaK * (1 - wE), wK = 1 - wE - wH, u = s.ust, ko = 1 - u;
      O.durusSifir(Dd);
      Dd.kalcaY = ko * (wK * 0.06 * Math.abs(sn) + wE * -0.37);
      Dd.govdeX = ko * (wK * -0.2 + wH * -0.05 + wE * -1.0) + u * (-0.12 + wE * -0.5); Dd.govdeY = ko * wK * 0.14 * sn;
      Dd.basX = wE * 0.75 + wH * -0.1; Dd.basY = ko * wK * -0.1 * sn;
      Dd.lUst = ko * (wK * 0.95 * sn + wH * 1.1 + wE * (1.25 + 0.3 * sn)) + u * 1.45; Dd.rUst = ko * (wK * -0.95 * sn + wH * 0.3 + wE * (1.25 - 0.3 * sn)) + u * 1.45;
      Dd.lAlt = -(ko * (wK * (0.25 + 1.15 * Math.max(0, c)) + wH * 1.6 + wE * (1.9 + 0.25 * c)) + u * (1.45 + 0.12 * Math.sin(s.faz))); Dd.rAlt = -(ko * (wK * (0.25 + 1.15 * Math.max(0, -c)) + wH * 1.2 + wE * (1.9 - 0.25 * c)) + u * (1.45 - 0.12 * Math.sin(s.faz)));
      // v5.171 el ele: omuzdakinin kolları yana öne aşağı iner, taşıyanın kolları yana öne yukarı kalkar; eller başın yanında,
      // biraz önde buluşur (EL_EL). Euler XYZ'de gövdenin X dönüşü kolun X'ine eklenir, o yüzden gövde eğimi düşülür.
      const t = tasi * (1 - wE);
      const kolX = (wK * -0.85 * sn + wH * 2.6 + wE * -0.7), dirX = wK * 1.3 + wH * 0.3 + wE * 0.2;
      const uX = EL_EL.ustX - Dd.govdeX, tX = EL_EL.tasX - Dd.govdeX;
      Dd.lKolX = (1 - t) * (ko * kolX + u * uX) + t * tX; Dd.rKolX = (1 - t) * (ko * (wK * 0.85 * sn + wH * 2.6 + wE * -0.7) + u * uX) + t * tX;
      Dd.lKolZ = ko * (wH * -0.3 + wE * -0.25) + u * -EL_EL.ustZ - t * EL_EL.tasZ; Dd.rKolZ = ko * (wH * 0.3 + wE * 0.25) + u * EL_EL.ustZ + t * EL_EL.tasZ;
      Dd.lDirX = (1 - t) * (ko * (dirX + wK * 0.25 * sn) + u * EL_EL.dir) + t * EL_EL.dir; Dd.rDirX = (1 - t) * (ko * (dirX - wK * 0.25 * sn) + u * EL_EL.dir) + t * EL_EL.dir;
      k.solKalca.rotation.z = -0.5 * u; k.sagKalca.rotation.z = 0.5 * u;      // omuzda bacaklar iki yana açılır
      k.kok.position.set(s.ox, s.taban + s.py, s.zK + (pl[1 - s.i].zK - s.zK + OMUZ_Z) * u);
      k.kok.rotation.x = wH * -0.12 * ko; k.kok.rotation.z = sinirla(-s.vxY * 0.05, -0.35, 0.35) * ko;
      if (k.anahtar) k.anahtar.rotation.z += 0.15 * ka;
      for (let j = 0; j < k.orguler.length; j++) { const yon = j ? 1 : -1; k.orguler[j].rotation.x = 0.35 + 0.3 * Math.sin(s.faz * 2 + j) + wH * -0.8; k.orguler[j].rotation.z = yon * (0.12 + 0.12 * Math.abs(sn)) - s.vxY * 0.06; }
      if (k !== O.karakter()) O.durusUygula(k, Dd);
    }
    function dinoCiz(s, f) {
      const d = s.dino; d.visible = s.dm < 9; if (!d.visible) return;
      d.position.set(s.ox * (s.yakalandi ? 1 : 0.9), 0, s.zK + s.dm);
      O.dinoAdim(d, f, s.yakalandi);
    }
    function sahne_(dt) {
      const f = O.zaman() * 11, tasi = [pl[1].ust, pl[0].ust];
      pl.forEach((s, i) => { durusYaz(s, ks[i], Dx()[i], s.yakalandi ? 0 : tasi[i]); ks[i].kok.visible = s.zK < 16 && (!s.sendele || s.yakalandi || Math.floor(s.sendele * 12) % 2 === 0); dinoCiz(s, f + i); });
      pl.forEach((s,i) => O.kosuBakisYaz(goz[i].poz,goz[i].bak,s.ox,s.taban+s.py,ks[i].kok.position.z,s.egikK,s.vxY));
      O.hPoz.copy(goz[0].poz); O.hBak.copy(goz[0].bak);
      O.ikiTakip({x:pl[0].ox,z:pl[0].zK},{x:pl[1].ox,z:pl[1].zK},{hep:true,bol:true,kameralar:goz});
      O.fov(60 + Math.min(1, sure / KO.ZORLUK_SURE) * 6);
    }

    return {
      id: "kosu2", esi: "kosu", fpsPoz: i => ({tutus:"kosu",egil:pl?.[i]?.egikK || 0}), ad: "Dinozordan Kaç", ikiKisi: true, elSerbest: true, elGerek: false,
      ipucu: "Kendiliğinden koşarsınız. Sağa sola yatın, zıplayın ya da eğilin. Aynı şeride gelen arkadaşının omzuna çıkar. Üç kez çarpan kaybeder!",
      ogretici: [
        { tr: "Sağa ya da sola adım at", a: Pz("duz", { x: -0.35 }), b: Pz("duz", { x: 0.35 }), efekt: "🏃↔️", sonuc: "Karakter şerit değiştirir" },
        { tr: "Zıpla: kalemlerin üstünden atla", a: Pz("duz"), b: Pz("duz", { y: 0.35 }), efekt: "✏️⤴️", sonuc: "" },
        { tr: "Eğil: köprülerin altından geç", a: Pz("duz"), b: Pz("duz", { cok: 0.9 }), efekt: "🌉⤵️", sonuc: "" },
        { tr: "Aynı şeride gelirsen arkadaşının omzuna çıkarsın", a: Pz("duz", { x: -0.35 }), b: Pz("duz"), efekt: "🧒⤴️🧒", sonuc: "" },
        { tr: "Üç kez çarpan kaybeder", a: Pz("duz"), b: Pz("yukari"), efekt: "🦖🏆", sonuc: "" }
      ],
      kur() {
        grup = grupYap();
        // Low forest debris follows the world stream; the track and obstacles are unaffected.
        yanSirt=C.kayanSerit(l=>{
          for(const s of [-1,1])for(let i=0;i<15;i++){
            const x=s*(5.8+Math.sin(i*2.3)*.7),z=-i*3.3;
            O.N.kayaL(l,x,-.15,z,1.06+(i%3)*.2,.55,1.05,0x6e7260,true,i*.7);
            if(i%2===0)O.N.egreltiL(l,x-s*.43,z+.58,.85+(i%3)*.19,0x496140,.08);
            if(i%7===0) O.N.kutukL(l,x+s*.22,-.02,z+.45,2.8,.36,.33,0x655447);
          }
        },49.5,C.dogal,17);
        grup.add(yanSirt.g);
        pl = [yeniOyuncu(0), yeniOyuncu(1)];
        pl.forEach(s => { s.dino = O.dinoKopya(); s.dino.scale.multiplyScalar(0.62); grup.add(s.dino); });
        for (const g of [...BLOK, "kutuk", "tasDuvar", "kemer", ...BLOK]) { engelEkle("blok", g, 0, 0, 0); }      // havuzu önceden doldur: oyun sırasında takılmasın
        nesneler.forEach(birak); nesneler = [];
      },
      ac() {
        grup.visible = true; O.kosuYol(true, 5); O.zeminHarita(null); yanSirt.sifirla();
        nesneler.forEach(birak); nesneler = []; O.elmasListe().length = 0;
        const dinolar = pl.map(s => s.dino); pl = [yeniOyuncu(0), yeniOyuncu(1)]; pl.forEach((s, i) => { s.dino = dinolar[i]; });
        ks = O.oyuncular(); ks.forEach((k, i) => O.karakterTak(k, grup, pl[i].ox, 0, 0, 1, 0));
        sure = 0; mesafe = 0; sonraki = 24; zOlcek = 1; ustI = -1; bitisT = 0; kazanan = -1; sonuc = null;
        yaz(); sahne_(0);
      },
      kapat() {
        grup.visible = false; O.kosuYol(false); nesneler.forEach(birak); nesneler = []; O.elmasListe().length = 0;
        if (ks) ks.forEach(k => { k.solKalca.rotation.z = 0; k.sagKalca.rotation.z = 0; });
      },
      bekle() { sahne_(0); },
      guncelle(dt) {
        if (kazanan >= 0) {      // biri yakalandı: dinozor onu yakalarken kısa bekleme, sonra sonuç
          const once = bitisT; bitisT += dt;
          pl.forEach(s => { if (s.yakalandi) { s.zK += dt * 4; s.dm += (KO.DINO_ISIR - s.dm) * us(dt, 6); } else s.faz += dt * 3; });
          if (once < 1.8 && bitisT >= 1.8) O.bitir(Math.max(puan(pl[0]), puan(pl[1])), sonuc);
          sahne_(dt); return 0;
        }
        const dtO = dt * zOlcek; sure += dtO;
        const zr = Z(), zorluk = Math.min(1, sure / KO.ZORLUK_SURE), hiz = KO.HIZ_BAS + (KO.HIZ_MAX - KO.HIZ_BAS) * zorluk, adim = hiz * dtO;
        mesafe += adim;
        if (mesafe >= sonraki) { satirUret(KO.DOGMA_Z); sonraki = mesafe + hiz * (KO.ARALIK_BAS + (KO.ARALIK_SON - KO.ARALIK_BAS) * zorluk) / zr.yogun; }
        if (!O.kameraKontrol()) { pl[0].egilTus = !!(O.tus.s || O.tus.S); pl[1].egilTus = !!O.tus.ArrowDown; }

        // Omuza çıkma: aynı şeride (ve aynı hizaya) sonra gelen, öndekinin omzuna çıkar; şeritler ayrılınca ya da biri geri düşünce iner
        const yanyana = pl[0].serit === pl[1].serit && Math.abs(pl[0].zK - pl[1].zK) < 0.8 && Math.abs(pl[0].geri - pl[1].geri) < 0.5;
        if (ustI >= 0 && !yanyana) ustI = -1;
        if (ustI < 0 && yanyana) { ustI = pl[0].secT > pl[1].secT ? 0 : 1; O.cal("zipla", 0.4); }
        pl.forEach((s, i) => {
          s.ust += ((ustI === i ? 1 : 0) - s.ust) * us(dt, 7);
          if (s.ust < 0.002) s.ust = 0;
          const o = pl[1 - i], tepe = o.py + OMUZ_Y - 0.55 * o.egikK;      // taşıyanın omuz hizası (eğilince alçalır)
          s.taban = s.ust ? tepe * s.ust + Math.sin(s.ust * PI) * 0.45 : 0;      // çıkarken / inerken küçük bir sıçrayış
        });

        let tehlikeVar = false;
        const tolerans = O.kameraKontrol() ? KO.TOLERANS_KAMERA : KO.TOLERANS_TUS;
        pl.forEach((s, i) => {
          s.sendele = Math.max(0, s.sendele - dt);
          if (!s.sendele) s.geri = Math.max(0, s.geri - YETIS * dt);      // geri düşen yavaşça yetişir
          s.zK += (s.geri - s.zK) * us(dt, 5);
          s.mesafe += adim;
          const onceX = s.ox; s.ox += (X5[s.serit] - s.ox) * us(dt, 14); s.vxY += ((s.ox - onceX) / Math.max(dt, 1e-3) - s.vxY) * Math.min(1, dt * 12);
          // Zıplama (yardımlı)
          if (s.zipla) {
            s.zipla = false;
            const kalan = s.havada ? (s.vy + Math.sqrt(Math.max(0, s.vy * s.vy + 2 * s.yerc * s.py))) / s.yerc : KO.ZIPLA_YARDIM_SN;
            let hedef = null;
            for (const n of nesneler) { if (n.tip !== "alcak" || n.gec[i] || n.z - s.zK > 0.5) continue; if ((s.zK - n.z) / hiz < kalan) { n.gec[i] = true; if (!hedef || n.z > hedef.z) hedef = n; } }
            if (!s.havada) {
              const T_ = hedef ? sinirla(2 * Math.max(0, s.zK - hedef.z) / hiz, 0.8, 1.35) : KO.ZIPLA_SURE;
              s.yerc = 8 * KO.ZIPLA_TEPE / (T_ * T_); s.vy = 4 * KO.ZIPLA_TEPE / T_; s.havada = true;
              O.cal("kosuZipla", 0.7); O.parAt(s.ox, s.taban + 0.1, s.zK + 0.2, 6, 0xfff2dc, 2.2, 0.1);
            }
          }
          if (s.havada) { s.vy -= s.yerc * dt; s.py += s.vy * dt; if (s.py <= 0) { s.py = 0; s.vy = 0; s.havada = false; O.cal("adim", 0.3); } }
          // Eğilme (yardımlı)
          const egilG = s.egil || s.egilTus;
          if (egilG && !s.egilOnce) { s.egilTutT = sure + 0.45; s.egilHedef = null; for (const n of nesneler) if (n.tip === "yuksek" && n.z - s.zK < 0.6 && (s.zK - n.z) / hiz < KO.EGIL_YARDIM_SN && (!s.egilHedef || n.z > s.egilHedef.z)) s.egilHedef = n; }
          s.egilOnce = egilG;
          if (s.egilHedef && (!s.egilHedef.aktif || s.egilHedef.z - s.zK >= 0.6)) s.egilHedef = null;
          const egik = (egilG || sure < s.egilTutT || !!s.egilHedef) && !s.havada;
          s.egikK += ((egik ? 1 : 0) - s.egikK) * us(dt, 16); s.havaK += ((s.havada ? 1 : 0) - s.havaK) * us(dt, 14);
          const kosOran = 1 - 0.62 * Math.min(1, s.sendele * 1.5);
          s.faz += dtO * (6.5 + hiz * 0.5) * Math.min(1, kosOran * 1.3);
          s.dm += (DINO_MES[s.hata] - s.dm) * us(dt, 3);
        });

        // Engeller: her oyuncu kendi yüksekliği, şeridi ve hizasıyla denetlenir (omuzda ya da altta fark etmez: eğilen köprüden, yüksekteki
        // kalemden kurtulur); değmeden önce kısa ağır çekim "son şans"
        for (let j = nesneler.length - 1; j >= 0; j--) {
          const n = nesneler[j];
          n.z += adim; n.ag.position.z = n.z;
          const on = n.tip === "blok" ? -0.85 : -0.45, arka = n.tip === "blok" ? 0.85 : 0.5;
          pl.forEach((s, i) => {
            if (s.yakalandi || n.gec[i]) return;
            const rz = n.z - s.zK;
            if (rz > arka) { n.gec[i] = true; return; }
            if (rz < on) return;
            const y = s.taban + s.py, guvenli = n.tip === "alcak" ? y > 0.6 || s.ust > 0.5 : n.tip === "yuksek" ? s.egikK > 0.7 : Math.abs(n.x - s.ox) > n.yari + 0.27;
            if (guvenli) return;
            n.teh[i] += dt; tehlikeVar = true;
            if (n.teh[i] > tolerans && !s.sendele) {
              n.gec[i] = true; s.hata++; O.cal("kosuCarp"); O.parAt(s.ox, y + 1, s.zK, 16, 0xffb832, 5, 0.13); O.oyuncuYaz(i, "🦖 " + s.hata + "/3");
              if (s.hata >= 3) { s.yakalandi = true; s.havada = false; s.py = 0; s.vy = 0; s.ust = 0; s.taban = 0; s.dm = Math.min(s.dm, 2.7); O.cal("kaybet", 0.6); }
              else { s.sendele = 1.6; s.geri += GERI; }      // geri düşer: öteki öne geçer
              yaz();
            }
          });
          if (n.z > 14) { birak(n); nesneler[j] = nesneler[nesneler.length - 1]; nesneler.pop(); }
        }
        zOlcek = tehlikeVar ? 0.2 : Math.min(1, zOlcek + dt * 6);

        // Elmaslar
        const l = O.elmasListe(); let yeni = false;
        for (let j = l.length - 1; j >= 0; j--) {
          const e = l[j]; e.z += adim;
          const s = pl.find(s => !s.yakalandi && Math.abs(e.z - s.zK) < 0.9 && Math.abs(e.x - s.ox) < 1.0 && e.y > s.taban + s.py - 0.3 && e.y < s.taban + s.py + 2.05 - 0.77 * s.egikK + 0.4);
          if (s) { s.elmas++; yeni = true; O.cal("elmas", 0.6, 1 + Math.random() * 0.2); O.parAt(e.x, e.y, e.z, 5, 0x9defff, 3.2, 0.09); l[j] = l[l.length - 1]; l.pop(); }
          else if (e.z > 10) { l[j] = l[l.length - 1]; l.pop(); }
        }
        if (yeni || Math.floor(mesafe) !== Math.floor(mesafe - adim)) yaz();

        if (pl.some(s => s.yakalandi)) {      // üç kez vurulan kaybeder, oyun hemen biter (ikisi aynı anda: çok puan alan kazanır)
          const p0 = puan(pl[0]), p1 = puan(pl[1]);
          kazanan = pl.every(s => s.yakalandi) ? (p0 === p1 ? 2 : p0 > p1 ? 0 : 1) : pl[0].yakalandi ? 1 : 0;
          ustI = -1; pl.forEach(s => { s.ust = 0; s.taban = 0; });
          sonuc = { baslik: kazanan === 2 ? T("Berabere") : "🏆 " + AD[kazanan] + " " + T("kazandı!"), satir: AD[0] + " " + p0 + " · " + AD[1] + " " + p1 };
          if (kazanan !== 2) O.durumYaz("🏆 " + AD[kazanan] + " " + T("kazandı!"));
        }
        sahne_(dt);
        return adim;      // yol, zemin, kenar süsleri ve manzara akar
      },
      tus(k) {
        if (!pl) return;
        if (k === "a" || k === "A") serit(pl[0], -1); else if (k === "d" || k === "D") serit(pl[0], 1); else if (k === "w" || k === "W") pl[0].zipla = true;
        else if (k === "ArrowLeft") serit(pl[1], -1); else if (k === "ArrowRight") serit(pl[1], 1); else if (k === "ArrowUp") pl[1].zipla = true;
      },
      dokun(x) { if (pl) pl[x < 0.5 ? 0 : 1].zipla = true; },
      poz() { O.ikiP().forEach((H, i) => { if (H.var) girdiOku(pl[i], H); }); },
      onizle() {
        this.ac();
        engelEkle("alcak", "kutuk", 0, -10, 5.4, GENIS); engelEkle("blok", "sandik", -4, -24, 0.8); engelEkle("blok", "sutun", 4, -24, 0.8);
        for (let k = 0; k < 6; k++) O.elmasEkle(0, 1, -4 - k * 2.4);
        pl[0].faz = 1.2; pl[1].faz = 2.6; pl[0].ox = -1.6; pl[1].ox = 1.8; sahne_(0);
      }
    };
  }

  // ===================================================================================================
  //  2 KİŞİLİK KAYAK — aynı pistte iki kayakçı, ağaçlar ve kardan adamların arasından birlikte kaçarlar
  // ===================================================================================================
  function kayakIkili() {
    let karT, susListe;
    const kayakGeo = renk => birlestir([
      ...[-0.17, 0.17].flatMap(sx => [
        p(yKutu(0.17, 0.055, 1.54, 0.022), renk, sx, 0.03, -0.1),
        p(yKutu(0.06, 0.062, 1.35, 0.01), R.beyaz, sx, 0.035, -0.1),
        p(yKutu(0.17, 0.11, 0.24, 0.035), renk, sx, 0.09, -0.84, -0.62, 0, 0),
        p(yKutu(0.15, 0.07, 0.26, 0.02), R.siyah, sx, 0.065, -0.02)
      ])
    ]);
    const geo = {
      cam: karliCam(), kardan: kardanAdam(), kaya: kaya(0.8),
      bayrak: birlestir([
        p(sil(10), R.kirmizi, -1.6, 0.12, 0, 0, 0, 0, 0.14, 0.24, 0.14), p(sil(10), R.beyaz, -1.6, 1.1, 0, 0, 0, 0, 0.055, 2.15, 0.055),
        p(yKutu(0.78, 0.5, 0.05, 0.02), R.kirmizi, -1.2, 1.85, 0), p(yKutu(0.79, 0.14, 0.06, 0.01), R.beyaz, -1.2, 1.85, 0),
        p(sil(10), R.mavi, 1.6, 0.12, 0, 0, 0, 0, 0.14, 0.24, 0.14), p(sil(10), R.beyaz, 1.6, 1.1, 0, 0, 0, 0, 0.055, 2.15, 0.055),
        p(yKutu(0.78, 0.5, 0.05, 0.02), R.mavi, 2.0, 1.85, 0), p(yKutu(0.79, 0.14, 0.06, 0.01), R.beyaz, 2.0, 1.85, 0)
      ]),
      rampa: kayakRampaGeo()
    };
    return yarisIkili(O, {
      id: "kayak2", esi: "kayak", ad: "Kayak", yari: 8, bitis: 1300, hiz0: 14, hiz1: 26, yanHiz: 9, donusYum: 6, kamY: 6.5, kamZ: 9, geo, zipla: true, comelHiz: 0.3, dongu: "ruzgar", kaza: "kayakCarp",
      ipucu: "İkiniz de sağa sola yatarak kayın, engellerden birlikte kaçın",
      kur(g) { karT = karDoku(); this.ufukSifirla = kayakUfku(g); susListe = [karliCam(), karliCam(), kardanAdam(), kaya(1.2)]; this.iz = O.izYap(g); },
      ac() { O.zeminHarita(karT, 0.9); O.susGoster(true, susListe); O.karliUfuk(true); this.iz.sifirla(); this.ufukSifirla(); },
      kapat() { O.zeminHarita(null); O.susGoster(false); O.karliUfuk(false); },
      kaydir(adim) { O.zeminKaydir(adim); },
      aracYap(g, i) { const m = new THREE.Mesh(kayakGeo(O.boya(i)), mPlastik); m.castShadow = true; g.add(m); g.userData.kayak = m; },
      karakterBagla(a, k) { O.karakterTak(k, a, 0, 0, 0, 1, 0); },
      aracDurus(a, s) { a.position.y = s.py; a.rotation.set(0, -s.yon * 0.35, -s.yon * 0.35); },
      durus(Dd, s) {
        const cm = s.comel;      // 1 kişilikteki gibi çömelme duruşu
        Dd.lUst = Dd.rUst = 0.6 + cm * 0.5; Dd.lAlt = Dd.rAlt = -1.0 - cm * 0.6; Dd.kalcaY = -0.14 - cm * 0.16; Dd.govdeX = -0.35 - cm * 0.3; Dd.basX = 0.25 + cm * 0.2;
        Dd.lKolX = Dd.rKolX = 0.5 + cm * 0.3; Dd.lKolZ = -0.25; Dd.rKolZ = 0.25; Dd.lDirX = Dd.rDirX = 0.4;
        if (s.havada) { Dd.lUst = Dd.rUst = 1.1; Dd.lAlt = Dd.rAlt = -1.5; }
      },
      dalga(z, ekle) {
        const t = Math.random();
        if (t < 0.3) { const gx = (Math.random() - 0.5) * 9; ekle("bayrak", gx, z, { tur: "bonus", bx: 1.6, bz: 0.9 }); for (let k = 0; k < 4; k++) O.elmasEkle(gx, 0.9, z + 6 + k * 2.4); }
        else if (t < 0.42) ekle("rampa", (Math.random() - 0.5) * 9, z, { tur: "rampa", bx: 1.3, bz: 0.9 });
        else {
          const n = Z().kolay ? 2 : Z().zor ? 4 : 3, bos = [(Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12];
          for (let k = 0; k < n; k++) { let nx, dene = 0; do { nx = (Math.random() - 0.5) * 14; dene++; } while (bos.some(b => Math.abs(nx - b) < 2.6) && dene < 20); const ad = Math.random() < 0.55 ? "cam" : Math.random() < 0.5 ? "kardan" : "kaya"; ekle(ad, nx, z - k * 3, { ry: Math.random() * 6, bx: 1.25, bz: 0.9 }); }
        }
      },
      girdi(H, s) {
        s.hedefComel = comelOku(H);      // çömel: hızlan (1 kişilikle aynı)
        return O.yatis(H);      // ortak yatış
      }
    });
  }

  const ORTAK = { kolAci, kolYumusat, kolYaz, Pz, cimDoku, agac, cam, kaya, us, sar, ag, grupYap, kalp };      // ayrı dosyadaki oyunların ortak yardımcıları
  return [kus(), vurus(), duvar(), kaleci(), davulcu(), kayak(), yuzme(), durKalk(), ipAtlama(), kano(), kosuIkili(), kayakIkili(), yuzme(true), durKalk(true), kano(true),
    ...[dusmanKur, kovboyKur, okcuKur, kungfuKur, tankKur].flatMap(kur => kur(O, ORTAK))];
}
