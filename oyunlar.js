// Interactive Game — ek oyunlar: Oyuncak Yarış, Gazlı Motor, Boks Ringi, Dans Pisti, Kır Geç.
// Hepsi index.html'deki ortak motoru (O) kullanır: aynı çizici, aynı oyuncak karakterler, aynı hareket algılama.
// Her oyun: kur (bir kez), ac (sıfırla+göster), kapat, guncelle(dt), bekle(dt), poz(P, dt), onizle (ana ekran resmi).
import yarisIkili from "./ikili.js";
import sehirPistiKur from "./yaris-sehir.js";
import { eskiSahneDekoru } from "./legacy-dekor.js";
import { gercekZeminDoku } from "./gercekci.js";
import cevreKur from "./cevre.js";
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
  // Karakterin ellerine takılan boks eldiveni (boks rakibi ve kırma oyunu kullanır)
  const kucukEldiven = birlestir([
    p(kure(14), R.kirmizi, 0, -0.01, 0, 0, 0, 0, 0.16, 0.18, 0.165),
    p(kure(10), R.kirmizi, 0.12, -0.02, -0.05, 0, 0, -0.35, 0.07, 0.095, 0.075),
    p(simit(0.11, 0.025, PI * 2, 16), R.beyaz, 0, 0.125, 0, PI / 2, 0, 0),
    p(sil(12), R.beyaz, 0, 0.175, 0, 0, 0, 0, 0.105, 0.1, 0.105),
    p(yKutu(0.14, 0.05, 0.15, 0.02), R.sari, 0, 0.18, 0)
  ]);
  function eldivenTak(k, olcek = 1) {
    if (!k.eldiven) k.eldiven = [k.solDirsek, k.sagDirsek].map(d => { const m = new THREE.Mesh(kucukEldiven, mBoya); m.castShadow = true; m.position.y = -0.27; d.add(m); return m; });
    k.eldiven.forEach(m => { m.visible = true; m.scale.setScalar(olcek); });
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

  // Yoldaki yavaş kamyon (motor oyunu): gerçekçi kapalı kasa kamyon (beyaz kabin, gri kasa, koyu cam, siyah tampon, kauçuk lastik)
  const oyuncakKamyonGeo = () => birlestir([
    p(yKutu(1.56, 1.15, 1.34, 0.1), 0xdcdad4, 0, 0.96, -0.84),
    p(yKutu(1.6, 0.1, 0.36, 0.03), 0x2a2b2d, 0, 1.54, -1.36, 0.18, 0, 0),
    p(yKutu(1.4, 0.5, 0.92, 0.06), 0x1d2328, 0, 1.18, -1.1),
    p(yKutu(1.6, 0.42, 0.62, 0.05), 0x1d2328, 0, 1.18, -0.82),
    p(yKutu(1.66, 0.16, 0.22, 0.04), 0x1f2022, 0, 0.42, -1.56),
    p(yKutu(0.86, 0.3, 0.08, 0.02), 0x3a3c3f, 0, 0.68, -1.52),
    p(yKutu(0.3, 0.12, 0.06, 0.02), 0xeef0f2, -0.58, 0.68, -1.53),
    p(yKutu(0.3, 0.12, 0.06, 0.02), 0xeef0f2, 0.58, 0.68, -1.53),
    p(sil(8), 0x8e9297, 0.82, 1.3, -0.22, 0, 0, 0, 0.055, 1.25, 0.055),
    p(yKutu(0.1, 0.22, 0.12, 0.02), 0x1b1c1e, -0.88, 1.18, -1.12),
    p(yKutu(0.1, 0.22, 0.12, 0.02), 0x1b1c1e, 0.88, 1.18, -1.12),
    p(yKutu(1.7, 1.4, 2.1, 0.04), 0xc9cac6, 0, 1.08, 0.92),
    p(yKutu(1.72, 0.05, 2.12, 0.02), 0x9b9d9c, 0, 1.78, 0.92),
    p(yKutu(1.72, 0.12, 1.98, 0.02), 0x5a6a7a, 0, 1.02, 0.92),
    ...[-0.5, 0.5].map(x => p(yKutu(0.02, 1.3, 0.04, 0.006), 0x9b9d9c, x, 1.08, 1.98)),
    p(yKutu(1.68, 0.14, 0.2, 0.03), 0x1f2022, 0, 0.42, 2.0),
    p(yKutu(0.28, 0.1, 0.05, 0.015), 0xb51e1a, -0.62, 0.56, 1.99),
    p(yKutu(0.28, 0.1, 0.05, 0.015), 0xb51e1a, 0.62, 0.56, 1.99),
    ...[-1, 1].flatMap(sx => [-0.88, 1.28].flatMap(z => [
      p(sil(20), 0x19191b, sx * 0.78, 0.35, z, 0, 0, PI / 2, 0.35, 0.28, 0.35),
      p(sil(14), 0x8e9398, sx * 0.92, 0.35, z, 0, 0, PI / 2, 0.18, 0.06, 0.18),
      p(sil(10), 0x3a3d40, sx * 0.94, 0.35, z, 0, 0, PI / 2, 0.07, 0.07, 0.07)
    ]))
  ]);
  const trafikKoniGeo = () => birlestir([p(yKutu(0.84, 0.09, 0.84, 0.035), 0x1d1d1f, 0, 0.045, 0), p(koni(16), 0xd2541c, 0, 0.62, 0, 0, 0, 0, 0.3, 1.12, 0.3), p(sil(16), 0xd6d6d0, 0, 0.58, 0, 0, 0, 0, 0.19, 0.18, 0.19), p(sil(16), 0xd6d6d0, 0, 0.84, 0, 0, 0, 0, 0.115, 0.12, 0.115)]);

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
  // Yol trafiği: gerçekçi arabalar (gümüş, siyah, beyaz, antrasit) + motor oyunundaki yavaş kamyon
  const trafikGeo = () => ({ oto0: C.trafikAraba(0xa9adb2), oto1: C.trafikAraba(0x1b1c1f), oto2: C.trafikAraba(0xdcdcd8), oto3: C.trafikAraba(0x4a5360), koni: oyuncakKamyonGeo() });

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
      const m = al(ad), kn = ad === "koni"; m.position.set(sx, 0, z);
      trafik.push({ ag: m, ad, x: sx, z, hiz: h, bx: kn ? 1.15 : araba ? 1.55 : 1.1, bz: kn ? 2.2 : araba ? 2.6 : 2.3 });
    }
    function dalga(z) {
      // Her dalgada en az bir şerit (bos) hep açık; kolayda tek araç gelir
      const bos = rast(SERIT.length), n = Z().kolay ? 1 : 1 + (Math.random() < (Z().zor ? 0.55 : 0.45) ? 1 : 0), dolu = new Set();
      while (dolu.size < n) { const s = rast(SERIT.length); if (s !== bos) dolu.add(s); }
      for (const s of dolu) ekle(!araba && Math.random() < 0.4 ? "koni" : "oto" + rast(4), SERIT[s], z, TRAFIK);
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
        geo = trafikGeo();      // motor: koni yerine yavaş kamyon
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
  //  BOKS RINGI — yumruk at (kafa / karın), yüzünü kapatınca kalkan; rakipler giderek güçlenir
  // ===================================================================================================
  function boks() {
    let grup, eller, rakip, olcek = 1.2, r, can, skor, kalkan = false, oncekiKalkan = false;
    const Dr = O.yeniDurus();
    const yeniEl = x => ({ hazir: true, t: 0, bolge: "kafa", tur: "krose", x, y: 1.5, var: false, px: 0, py: 0, vx: 0, vy: 0, ustT: -9 });
    const el = [yeniEl(-0.6), yeniEl(0.6)];
    let ustSira = 0;
    const ara = () => Math.max(1.3, 3.3 - r.seviye * 0.3) * (0.7 + Math.random() * 0.6) / Z().yogun;
    const kafaY = () => 1.72 * olcek, karinY = () => 1.05 * olcek;
    function yeniRakip(seviye) {
      r = { seviye, can: 5 * seviye, maks: 5 * seviye, durum: "gir", t: 0, koruma: "ust", korumaT: 1.5, saldiriT: 0, sersem: 0, sersemBolge: "kafa", el: 0, vurdu: false };
      r.saldiriT = ara() + 0.5; olcek = Math.min(1.7, 1.2 + 0.08 * (seviye - 1));
      O.karakterTak(rakip, grup, 0, 0.14, -5, olcek, PI); eldivenTak(rakip);
      if (seviye > 1) O.durumYaz(O.t("Seviye") + " " + seviye + " — " + r.maks + " " + O.t("vuruş gerek"));
    }
    function yumruk(i, bolge, tur) {
      if (!r || r.durum === "ko" || r.durum === "gir" || el[i].t > 0) return;
      el[i].t = 0.3; el[i].bolge = bolge; el[i].tur = tur || "krose";
      const acik = r.durum !== "bekle" || (r.koruma === "ust") !== (bolge === "kafa"), y = bolge === "kafa" ? kafaY() : karinY();
      if (!acik) { O.cal("guard", 1); O.parAt(0, y, 0.6, 5, 0xcfd6e6, 2.5, 0.09); return; }
      r.can--; skor += 10; r.sersem = 0.3; r.sersemBolge = bolge;
      if (r.durum === "hazirlan") { r.durum = "bekle"; r.t = 0; r.saldiriT = ara() * 0.6; }     // yumruk rakibin saldırısını böler
      O.cal("yumruk", 1, bolge === "kafa" ? 1.1 : 0.9); O.parAt(0, y, 0.5, 9, 0xffe066, 4, 0.12);
      if (r.can <= 0) { r.durum = "ko"; r.t = 0; skor += 50 * r.seviye; can = Math.min(100, can + 25); O.cal("nakavt", 1); O.durumYaz("Nakavt! Sıradaki rakip geliyor"); }
    }
    function sahne_(dt) {
      // Oyuncunun eldivenleri (birinci şahıs)
      for (let i = 0; i < 2; i++) {
        const e = el[i], m = eller[i]; let tx = e.x, ty = e.y, tz = 2.2;
        if (kalkan) { tx = i ? 0.24 : -0.24; ty = 1.98; tz = 2.75; }
        if (e.t > 0) {       // vuruş: kroşede eldiven yandan kavis çizerek, yukarıdan vuruşta tepeden inerek rakibe gider
          e.t -= dt; const ilerleme = Math.min(1, (0.3 - e.t) / 0.3), k = Math.sin(ilerleme * PI), yay = ilerleme < 0.5 ? Math.sin(ilerleme * 2 * PI) : 0;
          tx = yaklas(tx, i ? 0.14 : -0.14, k) + (e.tur === "krose" ? (i ? 0.75 : -0.75) * yay : 0);
          ty = yaklas(ty, e.bolge === "kafa" ? kafaY() : karinY(), k) + (e.tur === "ust" ? 0.75 * yay : 0); tz = yaklas(tz, 0.85, k);
        }
        const k = us(dt, 24); m.position.x += (tx - m.position.x) * k; m.position.y += (ty - m.position.y) * k; m.position.z += (tz - m.position.z) * k;
      }
      // Rakip
      r.t += dt; O.durusSifir(Dr);
      const ust = r.koruma === "ust"; let ileri = 0;
      Dr.kalcaY = Math.sin(O.zaman() * 5) * 0.03 - 0.04; Dr.lUst = 0.25; Dr.rUst = -0.2; Dr.lAlt = -0.3; Dr.rAlt = -0.25;
      Dr.lKolX = Dr.rKolX = ust ? 1.1 : 0.4; Dr.lDirX = Dr.rDirX = ust ? 1.75 : 1.45; Dr.lKolZ = 0.25; Dr.rKolZ = -0.25;
      const kol = (xv, dv) => { if (r.el) { Dr.rKolX = xv; Dr.rDirX = dv; } else { Dr.lKolX = xv; Dr.lDirX = dv; } };
      if (r.durum === "gir") { rakip.kok.position.z = yaklas(rakip.kok.position.z, 0, us(dt, 4)); if (r.t > 1.1) { r.durum = "bekle"; r.t = 0; } }
      else if (r.durum === "bekle") {
        if ((r.korumaT -= dt) <= 0) { r.koruma = ust ? "alt" : "ust"; r.korumaT = 1.2 + Math.random() * 1.6; }
        if ((r.saldiriT -= dt) <= 0) { r.durum = "hazirlan"; r.t = 0; r.el = rast(2); O.cal("boksHazir", 0.8); }
      } else if (r.durum === "hazirlan") {       // kolunu geri çeker: şimdi kalkan zamanı
        kol(-0.7, 1.9); Dr.govdeY = (r.el ? -1 : 1) * 0.45; Dr.govdeX = 0.15;
        if (r.t > (Z().kolay ? 0.95 : Z().zor ? 0.5 : 0.6)) { r.durum = "vur"; r.t = 0; r.vurdu = false; }      // kolayda kalkan için daha çok zaman
      } else if (r.durum === "vur") {
        const k = Math.min(1, r.t / 0.12); kol(1.5, 0.05); Dr.govdeX = -0.4 * k; ileri = 0.9 * k;
        if (!r.vurdu && r.t > 0.1) {
          r.vurdu = true;
          if (kalkan) { O.cal("guard", 1); O.parAt(0, 1.95, 2.6, 8, 0xffffff, 3, 0.1); skor += 5; }
          else { can -= Math.round((8 + 2 * r.seviye) * Z().hasar); O.cal("yumruk", 1, 0.75); O.flas(); O.sarsinti(0.35); }
        }
        if (r.t > 0.38) { r.durum = "bekle"; r.t = 0; r.saldiriT = ara(); }
      } else if (r.durum === "ko") {
        rakip.kok.rotation.x = yaklas(rakip.kok.rotation.x, -1.45, us(dt, 7)); rakip.kok.position.y = yaklas(rakip.kok.position.y, 0.35, us(dt, 7));
        Dr.lKolZ = 1.2; Dr.rKolZ = -1.2; Dr.lKolX = Dr.rKolX = 0; Dr.lDirX = Dr.rDirX = 0.2;
        if (r.t > 1.9) yeniRakip(r.seviye + 1);
      }
      if (r.sersem > 0) { r.sersem -= dt; const k = Math.max(0, r.sersem / 0.3); if (r.sersemBolge === "kafa") { Dr.basX += 0.7 * k; Dr.govdeX += 0.25 * k; } else { Dr.govdeX -= 0.55 * k; Dr.basX -= 0.3 * k; } }
      if (r.durum !== "gir" && r.durum !== "ko") rakip.kok.position.z = ileri;
      O.durusUygula(rakip, Dr);
      O.hPoz.set(0, 2.0, 3.7); O.hBak.set(0, 1.7, 0);
    }
    return {
      id: "boks", baslaSes: "zil", ad: "Boks Ringi", elSerbest: true, elGerek: true, ipucu: "Kroşe at: yumruğunu yandan içeri savur. Yukarıdan indir = kafa. Yüzünü kapat = kalkan",
      kur() {
        grup = new THREE.Group(); sahne.add(grup);
        // Şampiyonluk boks ringi: katmanlı tuval, köşe yastıkları, halat gerdiricileri, ring eteği, üst ışık kafesi ve spotlar
        const l = [
          p(yKutu(10.8, 0.2, 10.8, 0.06), 0x2b3654, 0, 0.04, 0),
          p(yKutu(10.4, 0.14, 10.4, 0.05), 0x2f5d8a, 0, 0.11, 0),
          p(simit(1.5, 0.06, PI * 2, 32), R.beyaz, 0, 0.2, 0, PI / 2, 0, 0),
          p(simit(1.15, 0.03, PI * 2, 28), 0xd8d4cc, 0, 0.202, 0, PI / 2, 0, 0),
          // Ring eteği kırmızı-beyaz şeritler
          p(yKutu(10.85, 0.08, 0.08, 0.02), R.kirmizi, 0, 0.11, -5.42),
          p(yKutu(0.08, 0.08, 10.85, 0.02), R.kirmizi, -5.42, 0.11, 0),
          p(yKutu(0.08, 0.08, 10.85, 0.02), R.kirmizi, 5.42, 0.11, 0)
        ];
        for (const sx of [-1, 1]) {
          const x = sx * 5.92;
          l.push(p(yKutu(1.1, 0.16, 1.35, 0.04), 0x434b62, x, 0.09, -3.07),
            p(yKutu(0.81, 0.47, 0.82, 0.06), sx < 0 ? 0xd63e45 : 0x276fd1, x, 0.25, -2.97),
            p(yKutu(0.82, 0.14, 0.84, 0.043), 0xf1ebd6, x, 0.56, -3.01),
            p(yKutu(0.18, 0.15, 0.34, 0.039), 0xf6dcb0, x - 0.18, 0.67, -2.89),
            p(sil(16), 0x8a9aa4, x + 0.18, 0.82, -3.1, 0, 0, 0, 0.12, 0.45, 0.12),      // su şişesi
            p(sil(16), 0x203b5b, x + 0.18, 1.04, -3.1, 0, 0, 0, 0.091, 0.05, 0.091));
        }
        for (let i = 0; i < 12; i++) {
          l.push(p(yKutu(0.28, 0.041, 0.039, 0.01), 0xd0ddef, -3.85 + i * 0.7, 0.182, -4.44));
        }
        const cel = [], spot = [];
        for (const [a, b, renk] of [[-1, -1, R.kirmizi], [1, -1, R.mavi], [-1, 1, R.beyaz], [1, 1, R.beyaz]]) {
          l.push(
            p(sil(16), renk, a * 4.8, 1.38, b * 4.8, 0, 0, 0, 0.22, 2.7, 0.22),
            p(yKutu(0.38, 1.85, 0.38, 0.11), renk, a * 4.52, 1.55, b * 4.52, 0, PI / 4, 0)    // köşe koruma yastığı
          );
          cel.push(p(kure(12), 0, a * 4.8, 2.78, b * 4.8, 0, 0, 0, 0.25), p(sil(10), 0, a * 4.8, 4.1, b * 4.8, 0, 0, 0, 0.075, 2.8, 0.075));
        }
        // Üst stadyum ışık kafesi + parlak spot lambaları
        cel.push(
          p(yKutu(9.8, 0.18, 0.18, 0.04), 0, 0, 5.45, -4.8),
          p(yKutu(0.18, 0.18, 9.8, 0.04), 0, -4.8, 5.45, 0),
          p(yKutu(0.18, 0.18, 9.8, 0.04), 0, 4.8, 5.45, 0)
        );
        for (let i = -2; i <= 2; i++) {
          cel.push(p(yKutu(0.42, 0.24, 0.34, 0.06), 0, i * 1.9, 5.22, -4.75, 0.35, 0, 0));
          spot.push(p(kure(10), 0xfff8d6, i * 1.9, 5.16, -4.6, 0, 0, 0, 0.16, 0.12, 0.08));
        }
        for (let i = 0; i < 3; i++) {
          const y = 0.92 + i * 0.65, renk = [R.kirmizi, R.beyaz, R.mavi][i];
          l.push(
            p(sil(10), renk, 0, y, -4.8, 0, 0, PI / 2, 0.055, 9.6, 0.055),
            p(sil(10), renk, -4.8, y, 0, PI / 2, 0, 0, 0.055, 9.6, 0.055),
            p(sil(10), renk, 4.8, y, 0, PI / 2, 0, 0, 0.055, 9.6, 0.055)
          );
          for (const sx of [-4.45, 4.45]) cel.push(p(sil(8), 0, sx, y, -4.8, 0, 0, PI / 2, 0.075, 0.25, 0.075));
        }
        grup.add(ag(l), ag(cel, true, mCelik), ag(spot, false, mParlak));
        grup.add(dekor.parcali([p(yKutu(9.2,.025,9.2,.008),0x3a5874,0,.185,0)],"hali"));
        grup.add(dekor.sporArkasi(19,-8.15,"ring"));
        const g = buyukEldiven(0x823a33), deri=dekor.malzeme("hali",0xffffff,true);
        const kolMat = new THREE.MeshStandardMaterial({ color: 0xc89a78, roughness: 0.62, metalness: 0.02 });
        const bandMat = new THREE.MeshStandardMaterial({ color: 0xd8d5cc, roughness: 0.88, metalness: 0.02 });
        eller = [0, 1].map(i => {
          const kok = new THREE.Group();
          const m = new THREE.Mesh(dekor.dokuluGeo(g,.42),deri); m.rotation.set(-1.15, i ? PI : 0, 0); m.scale.setScalar(0.62); m.castShadow = true; kok.add(m);
          const band = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.122, 0.24, 12), bandMat); band.rotation.x = PI * 0.48; band.position.set(0, -0.05, 0.24); kok.add(band);
          const kol = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.132, 0.72, 12), kolMat); kol.rotation.x = PI * 0.46; kol.position.set(i ? 0.06 : -0.06, -0.14, 0.68); kok.add(kol);
          grup.add(kok); return kok;
        });
      },
      ac() {
        grup.visible = true; O.karakter().kok.visible = false; rakip = O.kotu();
        can = 100; skor = 0; kalkan = oncekiKalkan = false;
        el.forEach((e, i) => { Object.assign(e, yeniEl(i ? 0.6 : -0.6)); eller[i].position.set(e.x, e.y, 2.2); });
        yeniRakip(1); O.fov(56); sahne_(0.001);
      },
      kapat() { grup.visible = false; },
      bekle(dt) { if (r && r.durum !== "ko") { r.saldiriT = 2; sahne_(dt); } },
      guncelle(dt) {
        if (!O.kameraKontrol()) kalkan = !!O.tus.ArrowDown;
        sahne_(dt);
        if (kalkan !== oncekiKalkan) { oncekiKalkan = kalkan; O.durumYaz(kalkan ? "🛡️ KALKAN" : ""); }
        O.solYaz(String(skor)); O.sagYaz("❤️ " + Math.max(0, can) + "   🥊 " + Math.max(0, r.can) + "/" + r.maks);
        if (can <= 0) { O.cal("kaybet"); O.bitir(skor, { baslik: "Nakavt oldun!", satir: O.t("Seviye") + " " + r.seviye }); }
        return 0;
      },
      poz(P, dt) {
        // Hızlar omuz genişliği/saniye cinsinden. İleri yumruk kamerada görünmediği için beklenmez:
        // sol yumruk sağa, sağ yumruk sola savrulursa kroşe; baş üstünden aşağı inerse kafaya vuruş.
        const gen = P.tgen, omuzY = (P.sol.sy + P.sag.sy) / 2, esik = 3.2 / O.has(), simdi = O.zaman(), d = Math.max(dt, 0.02); let yuzde = 0;
        [P.sol, P.sag].forEach((w, i) => {
          const e = el[i];
          if (w.g < 0.4) { e.var = false; return; }
          if (e.var) { e.vx += ((w.x - e.px) / d / gen - e.vx) * 0.6; e.vy += ((w.y - e.py) / d / (gen * P.oran) - e.vy) * 0.6; } else e.vx = e.vy = 0;
          e.var = true; e.px = w.x; e.py = w.y;
          e.x = (w.x - 0.5) * 3.0; e.y = 1.95 + (0.5 - w.y) * 1.4;
          if (w.y < P.by - 0.25 * gen * P.oran) e.ustT = simdi;                    // yumruk başın üstünde
          const iceri = i ? -e.vx : e.vx;
          if (e.hazir) {
            if (e.vy > esik && simdi - e.ustT < 0.6) { e.hazir = false; yumruk(i, "kafa", "ust"); }
            else if (iceri > esik) { e.hazir = false; yumruk(i, w.y < omuzY + 0.02 ? "kafa" : "karin", "krose"); }
          } else if (Math.max(iceri, e.vy) < esik * 0.4) e.hazir = true;
          // Kalkan: iki yumruk da burun hizasında ya da üstünde, yüze yakın ve duruyor
          if (Math.abs(w.x - P.bx) < gen * 0.9 && w.y < P.by + 0.12 * gen * P.oran && w.y > P.by - 1.2 * gen * P.oran && Math.hypot(e.vx, e.vy) < 2.5) yuzde++;
        });
        kalkan = yuzde === 2;
      },
      tus(k) { if (k === "ArrowLeft") yumruk(0, "kafa"); else if (k === "ArrowRight") yumruk(1, "kafa"); else if (k === "a") yumruk(0, "karin"); else if (k === "d") yumruk(1, "karin"); else if (k === "ArrowUp") yumruk(ustSira ^= 1, "kafa", "ust"); },
      dokun(x, y) { yumruk(x < 0.5 ? 0 : 1, y < 0.5 ? "kafa" : "karin"); },
      onizle() { this.ac(); r.durum = "bekle"; rakip.kok.position.z = 0; el[1].t = 0.13; el[1].bolge = "kafa"; sahne_(0.001); eller[1].position.set(0.2, kafaY() - 0.1, 1.2); eller[0].position.set(-0.75, 1.5, 2.2); }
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
        for (const s of dolu) { const kn = !araba && Math.random() < 0.4; ekle(kn ? "koni" : "oto" + rast(4), SERIT[s], z, { hiz: TRAFIK, bx: kn ? 1.15 : araba ? 1.55 : 1.1, bz: kn ? 2.2 : araba ? 2.6 : 2.3 }); }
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
