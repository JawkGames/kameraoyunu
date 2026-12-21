// Interactive Game — ek oyunlar: Oyuncak Yarış, Gazlı Motor, Boks Ringi, Dans Pisti, Kır Geç.
// Hepsi index.html'deki ortak motoru (O) kullanır: aynı çizici, aynı oyuncak karakterler, aynı hareket algılama.
// Her oyun: kur (bir kez), ac (sıfırla+göster), kapat, guncelle(dt), bekle(dt), poz(P, dt), onizle (ana ekran resmi).
import yarisIkili from "./ikili.js";
import sehirPistiKur from "./yaris-sehir.js";
import { eskiSahneDekoru } from "./legacy-dekor.js";
import { gercekZeminDoku } from "./gercekci.js";
import cevreKur from "./cevre.js";
import agirAraclarKur from "./agir-araclar.js";
export default function oyunlariKur(O) {
  const { Z, THREE, sahne, R, PI, p, birlestir, kure, sil, koni, kapsul, simit, yKutu, mPlastik, mBoya, mCam, mDokuma, mGoz, mParlak, mMetal, mCelik, rast, sinirla, yaklas, D } = O;
  const C = O.cevre || (O.cevre = cevreKur(O));
  const dekor = eskiSahneDekoru(O);
  const sehirPisti = sehirPistiKur(O,C);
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
  const buyukEldiven = renk => {
    const l=[
      p(kure(24),renk,0,.075,0,0,0,0,.298,.354,.302),
      p(kure(16),renk,.015,.13,.095,0,0,.04,.27,.238,.255),
      p(kure(16),0x355471,.226,-.058,-.051,0,0,-.32,.131,.186,.139),
      p(yKutu(.346,.231,.335,.06),0x26363f,0,-.258,0),
      p(yKutu(.298,.13,.016,.018),0x4a606e,0,-.26,.172),
      p(yKutu(.12,.069,.019,.01),0x918b76,-.074,-.259,.185)
    ];
    // Stitched seam along a riding curve and glove-cuff edging.
    const dikis=[[-.19,-.071,.236],[-.19,-.008,.255],[-.16,.048,.292],[-.11,.078,.322],[-.048,.089,.344],[.026,.081,.352],[.093,.051,.34],[.154,.007,.308],[.175,-.05,.268]];
    for(let i=0;i<dikis.length-1;i++)C.boruL(l,0x718693,...dikis[i],...dikis[i+1],.008);
    for(let k=0;k<8;k++) l.push(p(yKutu(.021,.008,.009,.002),0xb2aa95,-.124+k*.033,-.22,.182));
    return birlestir(l);
  };
  // Yolda toplanan can: tamir çantası (kırmızı çelik alet kutusu, krom sap, kilitler, beyaz İngiliz anahtarı işareti)
  const kalpGeo = () => birlestir([
    p(yKutu(0.9, 0.48, 0.42, 0.05), 0xa81f1f, 0, 0, 0),
    p(yKutu(0.92, 0.06, 0.44, 0.02), 0x7a1515, 0, 0.12, 0),
    p(yKutu(0.5, 0.05, 0.08, 0.02), 0xc9ccd0, 0, 0.36, 0), p(yKutu(0.05, 0.12, 0.08, 0.02), 0xc9ccd0, -0.23, 0.3, 0), p(yKutu(0.05, 0.12, 0.08, 0.02), 0xc9ccd0, 0.23, 0.3, 0),
    p(yKutu(0.08, 0.1, 0.03, 0.01), 0xb7babe, -0.3, 0.12, 0.225), p(yKutu(0.08, 0.1, 0.03, 0.01), 0xb7babe, 0.3, 0.12, 0.225),
    p(yKutu(0.36, 0.06, 0.02, 0.01), 0xf2f2ee, 0, -0.06, 0.215, 0, 0, 0.6),
    p(simit(0.07, 0.025, PI * 1.5, 12), 0xf2f2ee, 0.15, 0.05, 0.215, 0, 0, -0.3), p(simit(0.07, 0.025, PI * 1.5, 12), 0xf2f2ee, -0.15, -0.17, 0.215, 0, 0, 2.8)
  ]);
  const KALP_ARALIK = 500, KALP_MAKS = 5;

  // ===================================================================================================
  //  OYUNCAK YARIŞ ve GAZLI MOTOR — karşıya giden yol; direksiyon yumuşak (şerit atlamalı değil)
  // ===================================================================================================
  // Oyuncunun üstü açık spor oyuncak arabası (çok malzemeli: parlak boya, krom, cam, yanan farlar, mat kokpit & lastikler)
  const { arabaYap } = C;

  let motoDashMat;
  function motorGostergeMat() {
    if (motoDashMat) return motoDashMat;
    const doku = O.dokuYap(256, 128, (c, w, h) => {
      c.fillStyle = "#0b1016"; c.fillRect(0, 0, w, h);
      c.strokeStyle = "#263342"; c.lineWidth = 4; c.strokeRect(4, 4, w - 8, h - 8);
      // Devir çubuğu (RPM)
      for (let i = 0; i < 16; i++) {
        c.fillStyle = i < 11 ? "#38c8d8" : i < 14 ? "#e6a430" : "#e03a32";
        const bx = 18 + i * 13.5, bh = 12 + i * 1.4;
        c.fillRect(bx, 42 - bh * 0.5, 9, bh);
      }
      // Dijital hız ve vites göstergesi
      c.fillStyle = "#d8eef5"; c.font = "bold 46px monospace"; c.textAlign = "center";
      c.fillText("148", w * 0.44, 102);
      c.fillStyle = "#6fa4b8"; c.font = "bold 14px sans-serif"; c.fillText("KM/H", w * 0.44, 118);
      c.strokeStyle = "#38c8d8"; c.lineWidth = 2; c.strokeRect(w * 0.74, 58, 44, 52);
      c.fillStyle = "#f2b840"; c.font = "bold 36px monospace"; c.fillText("4", w * 0.74 + 22, 96);
    }, 1, 1);
    O.kaliteDokuKaydet?.(doku);
    return motoDashMat = new THREE.MeshStandardMaterial({ map: doku, emissiveMap: doku, emissive: 0x99d6eb, emissiveIntensity: 0.72, roughness: 0.25, metalness: 0.1 });
  }

  // Motor 1P ve 2P aynı grenajı, şasiyi, kokpiti, gidon ellerini, fren disklerini ve tekerleri kullanır.
  let motoAg;
  function motorYap(renk) {
    const g = new THREE.Group(), l=[], m=[], k=[], lamp=[], cam=[];
    const boya=renk===R.mavi?0x43586a:renk===R.kirmizi?0x832c25:renk;
    const kaporta=(ist,n=2.35)=>O.govde(ist,{n,adim:18,seg:18});
    if(!motoAg){
      motoAg=[
        kaporta([{z:-1.34,w:.13,h:.095,y:1.12},{z:-1.19,w:.33,h:.16,y:1.13},
          {z:-.82,w:.38,h:.32,y:1.00},{z:-.47,w:.31,h:.34,y:.94},{z:-.12,w:.21,h:.24,y:.86}]),
        kaporta([{z:-.64,w:.12,h:.07,y:1.20},{z:-.41,w:.29,h:.195,y:1.16},
          {z:-.09,w:.28,h:.19,y:1.11},{z:.18,w:.16,h:.075,y:1.07}]),
        kaporta([{z:.35,w:.19,h:.065,y:1.04},{z:.82,w:.25,h:.103,y:1.08},
          {z:1.28,w:.19,h:.061,y:1.13},{z:1.45,w:.12,h:.036,y:1.15}]),
        kaporta([{z:-1.17,w:.27,h:.024,y:1.27},{z:-.93,w:.23,h:.029,y:1.41},
          {z:-.66,w:.145,h:.024,y:1.49},{z:-.57,w:.066,h:.012,y:1.50}],2.1)
      ];
    }
    l.push(...motoAg.slice(0,3).map(geo=>p(geo,boya)),p(yKutu(.33,.077,.36,.03),boya,0,.89,-1.05,-.42));
    cam.push(p(motoAg[3],0x456070));
    k.push(p(yKutu(.41,.112,.64,.039),0x24282a,0,1.075,.32,-.06),
      p(yKutu(.31,.09,.31,.032),0x292e30,0,1.16,.91,.14),
      p(yKutu(.25,.11,.045,.012),0x1a1e22,0,1.355,-.84,-.42)); // gösterge kasası
    const pipe=(list,c,x0,y0,z0,x1,y1,z1,r)=>C.boruL(list,c,x0,y0,z0,x1,y1,z1,r);
    // Üst gidon köprüsü (triple clamp) ve direksiyon somunu
    m.push(p(yKutu(.36,.032,.09,.01),0x3b4045,0,1.292,-.72),
      p(sil(12),0x8f969c,0,1.312,-.72,0,0,0,.032,.018,.032));
    for(const side of [-1,1]){
      const x=side*.23;
      pipe(m,0xaaa28b,side*.17,.54,-1.07,side*.17,1.26,-.73,.047);
      pipe(m,0x4e5659,side*.22,.53,1.01,side*.18,.77,.13,.065);
      pipe(m,0x707a7b,x,.74,.13,side*.12,1.15,-.53,.037);
      pipe(m,0x616263,side*.16,1.29,-.71,side*.48,1.26,-.62,.033);
      pipe(m,0x495255,side*.27,1.29,-.87,side*.44,1.46,-.75,.021);
      pipe(m,0x9fa5ab,side*.38,1.258,-.66,side*.54,1.248,-.70,.011); // fren & debriyaj maneti
      k.push(p(yKutu(.162,.071,.11,.027),0x252b2e,side*.46,1.46,-.76,0,-side*.2),
        p(kapsul(.041,.13),0x212527,side*.49,1.26,-.62,0,0,PI/2),
        p(yKutu(.062,.058,.062,.01),0x1d2124,side*.37,1.268,-.64), // gidon kumanda bloğu
        p(yKutu(.067,.044,.22,.008),0x283032,side*.325,.99,-.52,0,-side*.10),
        p(yKutu(.066,.033,.168,.008),0x283032,side*.341,.93,-.61,0,-side*.10));
      cam.push(p(yKutu(.13,.052,.01,.003),0x7d97a6,side*.46,1.46,-.704,0,-side*.2)); // ayna camı
      lamp.push(p(yKutu(.18,.036,.054,.013),0xc2dce7,side*.172,1.139,-1.268,0,side*.20,side*.10),
        p(yKutu(.147,.035,.037,.01),0xee3d2e,side*.075,1.172,1.414,0,side*.19));
    }
    for(let n=0;n<7;n++)m.push(p(yKutu(.37,.013,.33,.004),n%2?0x5c6363:0x707775,0,.51+n*.028,-.04));
    pipe(m,0x77706b,.187,.55,-.12,.27,.60,.46,.079);
    pipe(m,0x64615c,.27,.60,.46,.34,.721,1.08,.086);
    pipe(k,0x242728,.34,.721,1.07,.34,.731,1.13,.054);
    const ekle=(parcalar,mat,shadow=true)=>{
      const a=mat===mBoya?C.kaportaAg(parcalar,shadow):new THREE.Mesh(birlestir(parcalar),mat);
      a.castShadow=shadow;a.receiveShadow=true;g.add(a);
    };
    ekle(l,mBoya);ekle(m,mMetal);ekle(k,mPlastik);
    ekle(lamp,mParlak,false);ekle(cam,mCam,false);
    // Dijital gösterge paneli ekranı
    const ekran = new THREE.Mesh(new THREE.PlaneGeometry(0.215, 0.088), motorGostergeMat());
    ekran.position.set(0, 1.362, -0.816); ekran.rotation.x = -0.42; g.add(ekran);
    // Gidonu tutan eldivenli FPS kolları (motorla birlikte yatar ve titrer, elciklere tam oturur)
    if (O.fpsElYap) {
      for (const yon of [-1, 1]) {
        const kol = O.fpsElYap(yon, "motor");
        kol.position.set(yon * 0.455, 1.272, -0.485);
        kol.rotation.set(-0.24, yon * 0.24, -yon * 0.10);
        kol.scale.set(yon * 1.36, 1.36, 1.36);
        g.add(kol);
      }
    }
    for(const [z,r,en] of [[-1.06,.512,.226],[1,.545,.313]]){
      const wheel=C.tekerTak(g,0,r,z,r,en,0x8e9398),d=[];
      for(const side of [-1,1]){
        d.push(p(sil(22),0x7f8589,side*(en*.54+.018),0,0,0,0,PI/2,r*.67,.021,r*.67));
        for(let i=0;i<10;i++){const a=i*PI/5;d.push(p(sil(6),0x24292a,side*(en*.54+.031),Math.cos(a)*r*.55,Math.sin(a)*r*.55,0,0,PI/2,.023,.013,.023));}
      }
      const disk=new THREE.Mesh(birlestir(d),mMetal);wheel.add(disk);
    }
    g.name="Şehir yolu / grenajlı motosiklet";
    return g;
  }


  // Yol oyunlarının (araba / motor, 1P ve 2P) ortak gerçekçi yolu: koyu asfalt (agrega taneleri, lastik izi), beyaz kenar ve kesik şerit çizgileri, beton bordür.
  // Doku boyu 8 birim; oyun kaydırırken offset.y = mesafe / 8.
  function gercekYol(ebeveyn, YARI, SERIT, araba) {
    const kent=sehirPisti.ekle(ebeveyn,YARI,!araba);
    const banket=gercekZeminDoku(O.dokuYap,"beton",O.ZEMIN_EN/8,O.ZEMIN_BOY/8);
    const yolDoku = O.dokuYap(512, 512, (c, w, h) => {
      const birim = w / (YARI * 2), img = c.createImageData(w, h);
      let t = 911; const r = () => (t = (Math.imul(t, 1664525) + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < w * h; i++) { const v = (araba?42:57) + (r() - 0.5) * 22 + (r() < 0.04 ? 34 * r() : 0); img.data[i * 4] = v; img.data[i * 4 + 1] = v + 1; img.data[i * 4 + 2] = v + 3; img.data[i * 4 + 3] = 255; }
      c.putImageData(img, 0, 0);
      c.fillStyle = "rgba(10,10,12,.16)";      // şerit ortasında iki lastik izi
      for (const sx of SERIT) for (const d of [-0.55, 0.55]) c.fillRect((sx + d + YARI) * birim - 0.22 * birim, 0, 0.44 * birim, h);
      for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(20,20,22,${0.05 + r() * 0.08})`; c.beginPath(); c.ellipse(r() * w, r() * h, 6 + r() * 30, 4 + r() * 18, r() * 3, 0, 7); c.fill(); }      // yama ve leke
      c.fillStyle = "#d9d9d4";
      const cizgi = (x, en, kesik) => { if (kesik) c.fillRect(x - en / 2, h * 0.08, en, h * 0.42); else c.fillRect(x - en / 2, 0, en, h); };
      cizgi(0.32 * birim, 0.13 * birim, false); cizgi(w - 0.32 * birim, 0.13 * birim, false);
      for (let i = 1; i < SERIT.length; i++) cizgi((SERIT[i - 1] + SERIT[i]) / 2 * birim + w / 2, 0.1 * birim, true);
    }, 1, O.ZEMIN_BOY / 8);
    const yol = new THREE.Mesh(new THREE.PlaneGeometry(YARI * 2, O.ZEMIN_BOY), new THREE.MeshStandardMaterial({ map: yolDoku, roughness: araba?.43:.88, metalness: araba?.07:.01, envMapIntensity: araba?.55:.28 }));
    // Lane marks move in lockstep with shallow material variation, not as another sliding plane.
    const asfalt=O.pbrSeti?.("pistAsfalt",1,1);
    const pbr=asfalt&&{normalMap:asfalt.normalMap.clone(),roughnessMap:asfalt.roughnessMap.clone()};
    if(pbr){yol.material.normalMap=pbr.normalMap;yol.material.normalScale.setScalar(araba?.33:.48);
      yol.material.roughnessMap=pbr.roughnessMap;
      for(const d of [pbr.normalMap,pbr.roughnessMap]){d.repeat.set(Math.max(1,YARI/2),O.ZEMIN_BOY/8);d.needsUpdate=true;O.kaliteDokuKaydet?.(d);}
    }
    O.kaliteDokuKaydet?.(yolDoku);
    yol.rotation.x = -PI / 2; yol.position.set(0, 0.012, O.zeminZ); yol.receiveShadow = true; ebeveyn.add(yol);
    const bordur = [], bSeg = 4.0, bN = Math.ceil(O.ZEMIN_BOY / bSeg) + 4;
    for (let i = 0; i < bN; i++) {
      const cz = O.zeminZ - O.ZEMIN_BOY / 2 - bSeg * 2 + (i + 0.5) * bSeg, r = i % 2 ? 0x8f8f8b : 0x9a9a95;
      for (const s of [-1, 1]) bordur.push(p(yKutu(0.3, 0.14, bSeg - 0.03, 0.03), r, s * (YARI + 0.13), 0.07, cz));
    }
    const bordurAg = dekor.parcali(bordur, "beton"); ebeveyn.add(bordurAg);
    let d=0;
    const offset = x => {yolDoku.offset.y=banket.offset.y=x;if(pbr){pbr.normalMap.offset.y=x;pbr.roughnessMap.offset.y=x;}};
    return {ac(){d=0;bordurAg.position.z=0;offset(0);kent.sifirla();O.susGoster(false);O.zeminHarita(banket,1);},
      kaydir(adim){d+=adim;offset((d/8)%1);bordurAg.position.z=d%4;kent.uzakKaydir(adim);},
      kapat(){O.zeminHarita(null);}};
  }
  // Yol trafiği (araba ve motor, 1P ve 2P): sedanlar, cipler (SUV), kapalı kasa kamyon, tır ve otobüs.
  // Tek tablo: ad → [kurucu, sıklık]. Ağır araçların çarpışma kutusu modelin userData.bx / bz'sinden gelir.
  const agir = agirAraclarKur(O);
  const TRAFIK_TUR = {
    oto0: [() => C.trafikAraba(0xa9adb2), 3], oto1: [() => C.trafikAraba(0x1b1c1f), 3], oto2: [() => C.trafikAraba(0xdcdcd8), 3], oto3: [() => C.trafikAraba(0x4a5360), 3],
    suv0: [() => C.trafikAraba(0x3b4a3a, "suv"), 2], suv1: [() => C.trafikAraba(0x9c9a92, "suv"), 2],
    kamyon: [() => agir.kamyon(0xd9d8d2, 0xc4c6c4), 1.3], tir: [() => agir.tir(0x2d4a63, 0xd2d2cc), 1], otobus: [() => agir.otobus(0xe2e0da, 0x2c4c6b), 1]
  };
  const trafikGeo = () => Object.fromEntries(Object.entries(TRAFIK_TUR).map(([ad, [yap]]) => [ad, yap()]));
  const TRAFIK_TOPLAM = Object.values(TRAFIK_TUR).reduce((t, [, w]) => t + w, 0);
  const trafikSec = () => { let r = Math.random() * TRAFIK_TOPLAM; for (const [ad, [, w]] of Object.entries(TRAFIK_TUR)) if ((r -= w) <= 0) return ad; return "oto0"; };
  // Çarpışma: aracın yarı eni/boyu + oyuncu aracının payı (araba daha geniş, motor dar)
  const trafikKutu = (geo, ad, araba) => { const u = geo[ad].userData; return u.bz ? { bx: u.bx + (araba ? 0.6 : 0.15), bz: u.bz + (araba ? 0.8 : 0.5) } : { bx: araba ? 1.55 : 1.1, bz: araba ? 2.6 : 2.3 }; };

  function yolOyunu(tur) {
    const araba = tur === "araba";
    const SERIT = araba ? [-3.6, -1.2, 1.2, 3.6] : [-2.6, 0, 2.6], YARI = araba ? 4.8 : 3.9, H0 = araba ? 15 : 19, H1 = araba ? 32 : 38;
    const TRAFIK = 5;       // trafiğin kendi hızı: hepsi aynı, böylece arkadan gelen dalga öndekine yetişip üç şeridi kapatamaz
    let grup, aracG, aracKiz, aracErkek, yolGorsel, geo, trafik = [], x, direksiyon, hedefDir, hiz, sure, mesafe, can, dokunulmaz, sonraki, elmasSay;
    let kalpAg, kalpVar = false, kalpX = 0, kalpZ = 0, sonrakiKalp = KALP_ARALIK;   // sadece araba: her 500 puanda yolda bir kalp
    const havuz = {};
    const al = ad => { const h = havuz[ad] || (havuz[ad] = []); let m = h.pop(); if (!m) { m = O.nesneKopya(geo[ad]); grup.add(m); } m.visible = true; return m; };
    const birak = t => { t.ag.visible = false; havuz[t.ad].push(t.ag); };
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
        O.cal("kalp", 1); O.parAt(kalpX, 1.1, kalpZ, 12, 0xff4756, 4, 0.12);
      } else if (kalpZ > 12) { kalpVar = false; kalpAg.visible = false; }
    }
    function yerlestir() {
      const k = O.karakter(), t = O.zaman(), vib = Math.sin(t * 30) * 0.012;
      const yaw = araba ? -direksiyon * 0.2 : -direksiyon * 0.14;
      const roll = araba ? -direksiyon * 0.04 : -direksiyon * 0.34;
      aracG.position.set(x, vib, 0);
      aracG.rotation.set(0, yaw, roll);
      aracG.visible = !araba || dokunulmaz <= 0 || Math.floor(t * 12) % 2 === 0;
      O.durusSifir(D);
      if (araba) {
        D.lUst = D.rUst = 1.45; D.lAlt = D.rAlt = -1.3; D.lKolX = 1.15 - direksiyon * 0.4; D.rKolX = 1.15 + direksiyon * 0.4; D.lDirX = D.rDirX = 0.35; D.lKolZ = 0.12; D.rKolZ = -0.12; D.basY = -direksiyon * 0.25;
        O.hPoz.set(x * .83, 2.02, 5.85); O.hBak.set(x * .60, 1.01, -8);
      } else {
        D.govdeX = -0.5; D.basX = 0.4; D.lUst = D.rUst = 1.0; D.lAlt = D.rAlt = -1.55; D.lKolX = D.rKolX = 1.2; D.lDirX = D.rDirX = 0.2; D.lKolZ = -0.2; D.rKolZ = 0.2; k.solKalca.rotation.z = -0.38; k.sagKalca.rotation.z = 0.38;
        // FPS: motorun üstünde sele hizasında göz, rüzgarlık/gösterge/gidon ve eller alt görüşte
        const eyeY = 1.74, eyeX = x - Math.sin(roll) * eyeY * 0.88, eyeH = Math.cos(roll) * eyeY + vib;
        O.hPoz.set(eyeX, eyeH, 0.32);
        O.hBak.set(eyeX - Math.sin(yaw) * 14, 1.20, -14);
      }
    }
    return {
      id: tur, ad: araba ? "Araba Yarışı" : "Motosiklet", elSerbest: true, elGerek: true,
      ipucu: araba ? "Yumruklarını direksiyon gibi tut ve çevir" : "Gidonu tut, vücudunu sağa-sola yatır",
      kur() {
        grup = new THREE.Group(); sahne.add(grup);
        yolGorsel = gercekYol(grup, YARI, SERIT, araba);
        geo = trafikGeo();
        aracG = new THREE.Group(); grup.add(aracG);
        aracKiz = araba ? arabaYap(0x8d2c25,"gt") : motorYap(R.kirmizi);
        aracErkek = araba ? arabaYap(0x36516c,"gt") : motorYap(R.mavi);
        aracG.add(aracKiz, aracErkek);
        if (araba) { kalpAg = new THREE.Mesh(kalpGeo(), mGoz); kalpAg.castShadow = true; kalpAg.visible = false; grup.add(kalpAg); }
      },
      ac() {
        grup.visible = true; yolGorsel.ac();
        for (const t of trafik) birak(t); trafik = []; O.elmasListe().length = 0;
        x = 0; direksiyon = hedefDir = 0; hiz = H0; sure = 0; mesafe = 0; can = 3; dokunulmaz = 0; elmasSay = 0; sonraki = 0;
        kalpVar = false; sonrakiKalp = KALP_ARALIK; if (kalpAg) kalpAg.visible = false;
        const kr = O.karakter(), erk = kr.tip === "erkek";
        aracKiz.visible = !erk; aracErkek.visible = erk;
        O.karakterTak(kr, aracG, 0, araba ? -0.05 : 0.4, araba ? 0.25 : 0.3, araba ? 0.8 : 0.85);
        dalga(-50); dalga(-78);
        O.solYaz("0"); O.sagYaz(kalp(3)); O.fov(araba ? 60 : 70); if (!araba) O.kamHiz(36); yerlestir();
      },
      kapat() { grup.visible = false; if (kalpAg) kalpAg.visible = false; yolGorsel.kapat(); for (const t of trafik) birak(t); trafik = []; O.elmasListe().length = 0; },
      bekle() { dokunulmaz = 0; yerlestir(); },
      guncelle(dt) {
        const zr = Z(); sure += dt; const zor = Math.min(1, sure / 480); hiz = (H0 + (H1 - H0) * zor);
        const adim = hiz * dt; mesafe += adim; C.tekerDondur(aracKiz.visible ? aracKiz : aracErkek, -adim);
        O.sesDongu(araba ? "arabaMotor" : "motorMotor", 0.45, 0.85 + 0.45 * sinirla((hiz - H0) / (H1 - H0), 0, 1));
        if (!O.kameraKontrol()) { hedefDir = (O.tus.ArrowRight ? 1 : 0) - (O.tus.ArrowLeft ? 1 : 0); if (O.isaretci.basili) hedefDir = sinirla((O.isaretci.x - 0.5) * 3, -1, 1); }
        direksiyon += (hedefDir - direksiyon) * us(dt, araba ? 9 : 6);
        x = sinirla(x + direksiyon * (araba ? 7.5 : 8.5) * dt, -YARI + 0.9, YARI - 0.9);
        if (dokunulmaz > 0) dokunulmaz -= dt;
        if (mesafe >= sonraki) { dalga(-94); sonraki = mesafe + hiz * (2.1 - zor * 0.9) / zr.yogun; }
        for (let i = trafik.length - 1; i >= 0; i--) {
          const t = trafik[i]; t.z += (hiz - t.hiz) * dt; t.ag.position.z = t.z;
          let sil_ = t.z > 14;
          if (dokunulmaz <= 0 && Math.abs(t.z) < t.bz && Math.abs(t.x - x) < t.bx) {
            can--; dokunulmaz = 1.6; sil_ = true; O.cal("kaza"); O.sarsinti(0.4); O.flas(); O.parAt(x, 0.9, -1, 14, 0xffe066, 5, 0.13); O.sagYaz(kalp(can));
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
      poz(P) {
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
  //  Parlayan hedef bandına vurmak iki kat puan. Süre bitince oyun biter.
  // ===================================================================================================
  function boks() {
    const PIVOT_Y = 3.55, TORBA_Y = 1.55, TORBA_R = 0.31, TORBA_BOY = 1.32, ZINCIR = PIVOT_Y - TORBA_Y, G_L = 9.8 / ZINCIR;
    const KAM = [0, 1.74, 2.3], DIN_Z = 1.55;      // göz ve eldivenlerin bekleme derinliği
    // Vuruş türü → torbaya itiş yönü (x: yana, z: geriye), yükseklik ve dönme (kroşe torbayı döndürür)
    const VURUS = {
      krose: { y: 1.78, it: [1, 0.35], don: 1, yay: 0.75 },
      govde: { y: 1.22, it: [0.8, 0.55], don: 0.7, yay: 0.6 },
      ust: { y: 1.95, it: [0.15, 1], don: 0.2, yay: 0 },
      aparkat: { y: 1.3, it: [0.1, 0.9], don: 0.1, yay: 0 }
    };
    let grup, eller, salin, torba, hedefBant, sure, skor, vurusSay, enGuclu, sonGuc, hedef, hedefT, kombo, komboT, bitti;
    const yeniEl = x => ({ hazir: true, t: 0, tur: "krose", x, y: 1.45, var: false, px: 0, py: 0, vx: 0, vy: 0, ustT: -9, altT: -9, guc: 0, temas: false });
    const el = [yeniEl(-0.34), yeniEl(0.34)];
    let ustSira = 0;
    const S = { ax: 0, az: 0, wx: 0, wz: 0, ry: 0, wy: 0, ez: 0 };      // sarkaç açıları/hızları, ez: çarpma ezilmesi
    const merkez = new THREE.Vector3(), tmp = new THREE.Vector3();
    function torbaMerkez(y) {       // torbanın verilen yükseklikteki eksen noktası (salınım dahil)
      const d = PIVOT_Y - y;
      return merkez.set(Math.sin(S.az) * d, PIVOT_Y - d * Math.cos(S.ax) * Math.cos(S.az), -Math.sin(S.ax) * d);
    }
    function yumruk(i, tur, guc = 0.6) {
      if (bitti || el[i].t > 0) return;
      const e = el[i]; e.t = 0.26; e.tur = tur; e.guc = sinirla(guc, 0.15, 1); e.temas = false;
    }
    // Temas anı: torbaya itiş, dönme, ezilme, ses, toz ve puan
    function temas(i) {
      const e = el[i], v = VURUS[e.tur], yon = i ? -1 : 1, g = e.guc;      // sol el sağa iter (+x), sağ el sola
      const k = (0.9 + 2.6 * g) / ZINCIR;
      S.wz += -yon * v.it[0] * k * (e.tur === "krose" || e.tur === "govde" ? 1 : 0.25);
      S.wx += v.it[1] * k * 0.9;
      S.wy += yon * v.don * (2 + 5 * g);
      S.ez = Math.max(S.ez, 0.08 + 0.12 * g);
      const p0 = torbaMerkez(v.y);
      O.cal("yumruk", 0.45 + 0.55 * g, 0.85 + 0.35 * (1 - g)); O.parAt(p0.x - yon * TORBA_R * 0.6, v.y, p0.z + TORBA_R, 4 + Math.round(8 * g), 0xb9a58e, 2 + 3 * g, 0.06);
      if (g > 0.75) { O.sarsinti(0.12 * g); O.cal("metalCarp", 0.18 * g, 0.7); }
      const bant = hedef === (v.y > TORBA_Y + 0.1 ? "ust" : "alt");
      kombo = komboT > 0 ? kombo + 1 : 1; komboT = 1.1;
      const puan = Math.round((10 + 40 * g) * (bant ? 2 : 1) * (1 + Math.min(kombo - 1, 5) * 0.1));
      skor += puan; vurusSay++; sonGuc = Math.round(g * 100); enGuclu = Math.max(enGuclu, sonGuc);
      if (bant) { O.cal("elmas", 0.35, 1.4); hedefDegis(); }
    }
    function hedefDegis() { hedef = hedef === "ust" ? "alt" : "ust"; hedefT = 2.6 + Math.random() * 2; }
    function sahne_(dt) {
      // Sarkaç: küçük açılarda doğal salınım, sönüm; dönme yay gibi geri gelir
      const c = 1.1, cy = 2.2;
      S.wx += (-G_L * Math.sin(S.ax) - c * S.wx) * dt; S.wz += (-G_L * Math.sin(S.az) - c * S.wz) * dt;
      S.ax = sinirla(S.ax + S.wx * dt, -0.6, 0.6); S.az = sinirla(S.az + S.wz * dt, -0.6, 0.6);
      S.wy += (-14 * S.ry - cy * S.wy) * dt; S.ry += S.wy * dt;
      S.ez = Math.max(0, S.ez - dt * 1.2);
      salin.rotation.set(S.ax, 0, S.az); torba.rotation.y = S.ry;
      const ez = Math.sin(Math.min(1, S.ez / 0.2) * PI * 0.5) * S.ez;
      torba.scale.set(1 + ez * 0.6, 1 - ez * 0.25, 1 - ez);
      hedefBant.position.y = (hedef === "ust" ? 1.82 : 1.2) - TORBA_Y;
      hedefBant.material.opacity = 0.35 + 0.25 * Math.sin(O.zaman() * 6);
      // Eldivenler: bekleme yerinden torbanın o anki yüzeyine giden yay
      for (let i = 0; i < 2; i++) {
        const e = el[i], m = eller[i], yon = i ? 1 : -1; let tx = e.x, ty = e.y, tz = DIN_Z;
        if (e.t > 0) {
          e.t -= dt; const u = Math.min(1, (0.26 - e.t) / 0.26), k = Math.sin(u * PI), v = VURUS[e.tur];
          const p0 = torbaMerkez(v.y), yan = e.tur === "krose" || e.tur === "govde";
          tx = yaklas(tx, p0.x + yon * TORBA_R * (yan ? 0.65 : 0.15), k) + yon * (yan ? v.yay : 0) * Math.sin(u * PI) * (u < 0.5 ? 1 : 0);
          ty = yaklas(ty, p0.y + (e.tur === "ust" ? 0.08 : e.tur === "aparkat" ? -0.12 : 0), k) + (e.tur === "ust" ? 0.45 : e.tur === "aparkat" ? -0.35 : 0) * Math.sin(u * PI * 2) * (u < 0.5 ? 1 : 0);
          tz = yaklas(tz, p0.z + TORBA_R + 0.12, k);
          if (!e.temas && u >= 0.48) { e.temas = true; temas(i); }
        }
        const k = us(dt, 24); m.position.x += (tx - m.position.x) * k; m.position.y += (ty - m.position.y) * k; m.position.z += (tz - m.position.z) * k;
        m.rotation.z = e.t > 0 && (e.tur === "krose" || e.tur === "govde") ? -yon * 0.9 * Math.sin((0.26 - e.t) / 0.26 * PI) : 0;
      }
      O.hPoz.set(KAM[0], KAM[1] + Math.sin(O.zaman() * 2.2) * 0.01, KAM[2]); O.hBak.set(0, 1.45, 0);
    }
    function torbaYap() {
      // Deri ağır torba: torna profili (yuvarlatılmış uçlar), dikiş halkaları, üst kapak, D halkalar, kayışlar, fırdöndü ve zincir
      const deri = new THREE.MeshStandardMaterial({ color: 0x4a1d1a, roughness: 0.48, metalness: 0.02 });
      O.triplanarPbrUygula?.(deri, { olcek: 3.2, ton: 0.2, puruz: 0.3, kabarti: 0.012, ao: 0.18, anahtar: "deriTorba" });
      const dikis = new THREE.MeshStandardMaterial({ color: 0x1b0d0c, roughness: 0.8 });
      const celik = new THREE.MeshStandardMaterial({ color: 0x8b9095, roughness: 0.3, metalness: 1 });
      const kayis = new THREE.MeshStandardMaterial({ color: 0x1d1a18, roughness: 0.7 });
      const h = TORBA_BOY / 2, R_ = TORBA_R;
      const profil = [[0, -h], [R_ * 0.55, -h], [R_ * 0.88, -h + 0.03], [R_ * 0.99, -h + 0.1], [R_, -h + 0.2], [R_, h - 0.16], [R_ * 0.97, h - 0.06], [R_ * 0.8, h - 0.01], [0, h]];
      const t = new THREE.Group();
      const govde = new THREE.Mesh(new THREE.LatheGeometry(profil.map(([a, b]) => new THREE.Vector2(a, b)), 40), deri);
      govde.castShadow = govde.receiveShadow = true; t.add(govde);
      for (const y of [-h + 0.2, -0.22, 0.22, h - 0.16]) { const d = new THREE.Mesh(new THREE.TorusGeometry(R_ + 0.002, 0.006, 6, 40), dikis); d.rotation.x = PI / 2; d.position.y = y; t.add(d); }
      for (let i = 0; i < 4; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(0.008, TORBA_BOY - 0.3, 0.008), dikis); const a = i * PI / 2 + PI / 4; d.position.set(Math.cos(a) * (R_ + 0.002), 0, Math.sin(a) * (R_ + 0.002)); t.add(d); }
      const kapak = new THREE.Mesh(new THREE.CylinderGeometry(R_ * 0.82, R_ * 0.85, 0.03, 32), kayis); kapak.position.y = h; t.add(kapak);
      const ustNokta = h + 0.42;
      for (let i = 0; i < 4; i++) {
        const a = i * PI / 2 + PI / 4, x = Math.cos(a) * R_ * 0.72, z = Math.sin(a) * R_ * 0.72;
        const halka = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 14), celik); halka.position.set(x, h + 0.04, z); halka.rotation.y = -a; t.add(halka);
        const k = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 5), celik), a0 = new THREE.Vector3(x, h + 0.06, z), b0 = new THREE.Vector3(0, ustNokta, 0);
        k.position.addVectors(a0, b0).multiplyScalar(0.5); k.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tmp.subVectors(b0, a0).normalize()); k.scale.y = a0.distanceTo(b0); t.add(k);
      }
      const firdondu = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.09, 12), celik); firdondu.position.y = ustNokta + 0.04; t.add(firdondu);
      // Zincir: birbirine dik halkalar torbadan tavan kirişine
      const zincirBoy = ZINCIR - ustNokta - 0.1, halkaGeo = new THREE.TorusGeometry(0.03, 0.007, 6, 12), n = Math.round(zincirBoy / 0.05);
      const zincir = new THREE.InstancedMesh(halkaGeo, celik, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler();
      for (let i = 0; i < n; i++) { e3.set(0, i % 2 ? PI / 2 : 0, PI / 2); q.setFromEuler(e3); m4.compose(tmp.set(0, ustNokta + 0.1 + i * 0.05, 0), q, new THREE.Vector3(1, 1, 1)); zincir.setMatrixAt(i, m4); }
      zincir.castShadow = true; t.add(zincir);
      const bant = new THREE.Mesh(new THREE.TorusGeometry(R_ + 0.02, 0.035, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffb35a, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false }));
      bant.rotation.x = PI / 2; t.add(bant);
      return { t, bant };
    }
    return {
      id: "boks", baslaSes: "zil", ad: "Boks Ringi", elSerbest: true, elGerek: true, ipucu: "Torbaya vur: yumruğunu yandan savur, yukarıdan indir ya da aşağıdan kaldır. Hızlı vurursan torba daha çok savrulur. Parlayan banda vurmak iki kat puan.",
      kur() {
        grup = new THREE.Group(); sahne.add(grup);
        // Antrenman ringi: tuval, köşe direkleri ve halatlar (koyu, mat tonlar), ortada torbayı taşıyan çelik çerçeve
        const l = [p(yKutu(10.8, 0.2, 10.8, 0.06), 0x24272d, 0, 0.04, 0), p(yKutu(10.4, 0.14, 10.4, 0.05), 0x3b4148, 0, 0.11, 0)];
        const cel = [];
        for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          l.push(p(sil(16), 0x2c2f33, a * 4.8, 1.38, b * 4.8, 0, 0, 0, 0.12, 2.7, 0.12), p(yKutu(0.32, 1.6, 0.32, 0.1), 0x5b1f1c, a * 4.55, 1.45, b * 4.55, 0, PI / 4, 0));
        }
        for (let i = 0; i < 3; i++) {
          const y = 0.92 + i * 0.6;
          l.push(p(sil(10), 0x6d1f1b, 0, y, -4.8, 0, 0, PI / 2, 0.045, 9.6, 0.045), p(sil(10), 0x6d1f1b, -4.8, y, 0, PI / 2, 0, 0, 0.045, 9.6, 0.045), p(sil(10), 0x6d1f1b, 4.8, y, 0, PI / 2, 0, 0, 0.045, 9.6, 0.045));
        }
        // Torba çerçevesi: iki dikme + üst kiriş (I profil) + kaynaklı ayak plakaları
        for (const sx of [-1, 1]) {
          cel.push(p(yKutu(0.14, PIVOT_Y + 0.15, 0.14, 0.02), 0, sx * 1.6, (PIVOT_Y + 0.15) / 2, -0.4), p(yKutu(0.5, 0.03, 0.5, 0.01), 0, sx * 1.6, 0.2, -0.4));
          cel.push(p(yKutu(0.08, 0.08, 0.9, 0.01), 0, sx * 1.6, 0.3, -0.05, -0.5, 0, 0));
        }
        cel.push(p(yKutu(3.4, 0.2, 0.1, 0.01), 0, 0, PIVOT_Y + 0.1, -0.4), p(yKutu(3.4, 0.03, 0.22, 0.005), 0, 0, PIVOT_Y + 0.2, -0.4), p(yKutu(3.4, 0.03, 0.22, 0.005), 0, 0, PIVOT_Y, -0.4));
        cel.push(p(yKutu(0.14, 0.06, 0.6, 0.01), 0, 0, PIVOT_Y, -0.1));
        grup.add(ag(l), ag(cel, true, mCelik));
        grup.add(dekor.parcali([p(yKutu(9.2, .025, 9.2, .008), 0x2f3538, 0, .185, 0)], "hali"));
        grup.add(dekor.sporArkasi(19, -8.15, "ring"));
        // Sarkaç: pivot noktasında dönen grup, torba ve zincir onun içinde
        salin = new THREE.Group(); salin.position.set(0, PIVOT_Y, 0); grup.add(salin);
        const T_ = torbaYap(); torba = T_.t; hedefBant = T_.bant; torba.position.y = TORBA_Y - PIVOT_Y; salin.add(torba);
        const g = buyukEldiven(0x5e1d19), deri = dekor.malzeme("hali", 0xffffff, true);
        const kolMat = new THREE.MeshStandardMaterial({ color: 0xb98d6d, roughness: 0.62, metalness: 0.02 });
        const bandMat = new THREE.MeshStandardMaterial({ color: 0xd8d5cc, roughness: 0.88, metalness: 0.02 });
        eller = [0, 1].map(i => {
          const kok = new THREE.Group();
          const m = new THREE.Mesh(dekor.dokuluGeo(g, .42), deri); m.rotation.set(-1.15, i ? PI : 0, 0); m.scale.setScalar(0.5); m.castShadow = true; kok.add(m);
          const band = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.1, 0.2, 12), bandMat); band.rotation.x = PI * 0.48; band.position.set(0, -0.04, 0.2); kok.add(band);
          const kol = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.6, 12), kolMat); kol.rotation.x = PI * 0.46; kol.position.set(i ? 0.05 : -0.05, -0.12, 0.56); kok.add(kol);
          grup.add(kok); return kok;
        });
      },
      ac() {
        grup.visible = true; O.karakter().kok.visible = false;
        Object.assign(S, { ax: 0, az: 0, wx: 0, wz: 0, ry: 0, wy: 0, ez: 0 });
        sure = Z().kolay ? 75 : Z().zor ? 50 : 60; skor = 0; vurusSay = 0; enGuclu = 0; sonGuc = 0; kombo = 0; komboT = 0; bitti = false; hedef = "alt"; hedefDegis();
        el.forEach((e, i) => { Object.assign(e, yeniEl(i ? 0.34 : -0.34)); eller[i].position.set(e.x, e.y, DIN_Z); });
        O.fov(58); sahne_(0.001);
      },
      kapat() { grup.visible = false; },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) return 0;
        sure -= dt; komboT -= dt; if ((hedefT -= dt) <= 0) hedefDegis();
        sahne_(dt);
        O.solYaz(String(skor)); O.sagYaz("⏱ " + Math.ceil(Math.max(0, sure)) + "   💥 " + sonGuc + "%" + (kombo > 1 && komboT > 0 ? "   x" + kombo : ""));
        if (sure <= 0) { bitti = true; O.cal("zil", 0.9); O.bitir(skor, { baslik: "Süre doldu!", satir: "🥊 " + vurusSay + "   💥 " + enGuclu + "%" }); }
        return 0;
      },
      poz(P, dt) {
        // Hızlar omuz genişliği/saniye cinsinden. Kamera ileri yumruğu göremez: yandan içeri savuruş kroşe (omuz hizasının
        // altındaysa gövdeye), baş üstünden aşağı iniş yukarıdan vuruş, göğüs altından hızlı kalkış aparkattır. Hız = güç.
        const gen = P.tgen, omuzY = (P.sol.sy + P.sag.sy) / 2, esik = 3.2 / O.has(), simdi = O.zaman(), d = Math.max(dt, 0.02);
        const guc = v => sinirla((v - esik) / (esik * 2.2), 0, 1) * 0.85 + 0.15;
        [P.sol, P.sag].forEach((w, i) => {
          const e = el[i];
          if (w.g < 0.4) { e.var = false; return; }
          if (e.var) { e.vx += ((w.x - e.px) / d / gen - e.vx) * 0.6; e.vy += ((w.y - e.py) / d / (gen * P.oran) - e.vy) * 0.6; } else e.vx = e.vy = 0;
          e.var = true; e.px = w.x; e.py = w.y;
          e.x = (w.x - 0.5) * 1.6; e.y = 1.62 + (0.5 - w.y) * 0.9;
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
      tus(k) { if (k === "ArrowLeft") yumruk(0, "krose"); else if (k === "ArrowRight") yumruk(1, "krose"); else if (k === "a") yumruk(0, "govde"); else if (k === "d") yumruk(1, "govde"); else if (k === "ArrowUp") yumruk(ustSira ^= 1, "ust", 0.8); else if (k === "ArrowDown") yumruk(ustSira ^= 1, "aparkat", 0.8); },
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
    const geo = trafikGeo();
    const olu_ = (v, e) => Math.abs(v) < e ? 0 : (v - Math.sign(v) * e) / (1 - e);
    const egri = (v, o, u) => { const d = sinirla(olu_(v * O.has(), o), -1, 1); return Math.sign(d) * Math.pow(Math.abs(d), u); };
    const kamB = [0, 1].map(() => ({ poz: new THREE.Vector3(), bak: new THREE.Vector3() }));
    return yarisIkili(O, {
      id: tur + "2", esi: tur, ad: araba ? "Araba Yarışı" : "Motosiklet", elGerek: true, yari: YARI, bitis: araba ? 1400 : 1600, hiz0: araba ? 15 : 19, hiz1: araba ? 30 : 36,
      yanHiz: araba ? 7.5 : 8.5, donusYum: araba ? 9 : 6, kamY: araba?3.83:1.74, kamZ: araba?7.45:0.32, fps: !araba, fov: araba ? 62 : 70, kamHiz: araba ? 0 : 36, geo, dongu: araba ? "arabaMotor" : "motorMotor", kaza: "kaza",
      ipucu: araba ? "İkiniz de yumruklarınızı direksiyon gibi tutup çevirin" : "İkiniz de gidonu tutup vücudunuzu yatırın",
      kur(g) { yolGorsel=gercekYol(g,YARI,SERIT,araba); },
      ac() { yolGorsel.ac(); },
      kapat() { yolGorsel.kapat(); },
      kaydir(adim) { yolGorsel.kaydir(adim); },
      aracYap(g, i) { g.add(araba ? arabaYap(O.boya(i),"gt") : motorYap(O.boya(i))); },
      karakterBagla(a, k) { O.karakterTak(k, a, 0, araba ? -0.05 : 0.4, araba ? 0.25 : 0.3, araba ? 0.8 : 0.85); },
      aracDurus(a, s, t, dt) { C.tekerDondur(a.children[0], -s.v * dt); a.position.y = Math.sin(t * 30) * 0.012; a.rotation.set(0, araba ? -s.yon * 0.2 : -s.yon * 0.14, araba ? -s.yon * 0.04 : -s.yon * 0.34); },
      kameralar: araba ? null : (pl, _, t) => {
        const vib = Math.sin(t * 30) * 0.012;
        pl.forEach((s, i) => {
          const yaw = -s.yon * 0.14, roll = -s.yon * 0.34, eyeY = 1.74;
          const eyeX = s.x - Math.sin(roll) * eyeY * 0.88, eyeH = Math.cos(roll) * eyeY + vib;
          kamB[i].poz.set(eyeX, eyeH, s.z + 0.32);
          kamB[i].bak.set(eyeX - Math.sin(yaw) * 14, 1.20, s.z - 14);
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
