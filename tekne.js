// Interactive Game — BALIKÇI TEKNESİ (1 kişi)
// Oyuncak balıkçı teknesiyle denizde balık sürülerini kovala. Tekne hep aynı hızda kendi gider, arkadaki ağ hep açıktır;
// oyuncu yalnız yumruklarla (direksiyon) sürülerin içinden geçer. Bölüm bölüm: süre bitmeden istenen sayıda balık topla (TUR_*).
import { yuzeyDokulari } from "./asinma-dokulari.js";
import ortakKur from "./yeniOrtak.js";
// Kıyı sahnelerinde yanal, kesintili dalga örgüsü; dokunun rengi ışık değil suyun taban tonudur.
const denizDokulari = new WeakMap();
export function kiyisalSu(O, tx, ty, ayar={}) {
  const {THREE}=O;
  if(!denizDokulari.has(THREE)){
    const tex=O.dokuYap(256,256,(c,w,h)=>{
      const img=c.createImageData(w,h);
      for(let v=0;v<h;v++)for(let u=0;u<w;u++){
        const x=u/w*Math.PI*2,y=v/h*Math.PI*2;
        const a=Math.sin(2*x+7*y+.6*Math.sin(3*x-2*y)+.24*Math.cos(4*x+3*y));
        const b=Math.sin(3*x-11*y+.83*Math.sin(4*x+2*y));
        const d=Math.sin(x+17*y+1.3*Math.cos(x+3*y));
        const crest=.56*a+.29*b+.15*d;
        const t=10*crest+4*Math.sin(x-y)+2*Math.cos(x+5*y);
        const k=(v*w+u)*4;
        img.data[k]=53+t;img.data[k+1]=92+t;img.data[k+2]=98+t;img.data[k+3]=255;
      }
      c.putImageData(img,0,0);
    });
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;denizDokulari.set(THREE,tex);
  }
  const doku=denizDokulari.get(THREE).clone();doku.repeat.set(tx,ty);doku.needsUpdate=true;
  const mat=new THREE.MeshStandardMaterial({map:doku,bumpMap:doku,bumpScale:.093,roughness:.38,metalness:.10,envMapIntensity:.38,...ayar});
  mat.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace("#include <opaque_fragment>",`
      float surfRay = pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.2);
      outgoingLight=mix(outgoingLight,vec3(.23,.32,.34),surfRay*.64);
      #include <opaque_fragment>
    `);
  };
  return mat;
}

export default function tekneKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, palmiyeL, bulutL, ufukDekor, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const SINIR = 58, KAYA = [[-14, -22, 2.4], [18, -14, 2.0], [-30, 10, 2.8], [26, 18, 2.2], [4, 30, 2.6], [-12, 40, 2.0], [36, -34, 2.6], [-38, -30, 2.2], [0, -44, 2.4], [-24, 28, 1.8]];
  const RENKLER = [0x96a3a3, 0x8a9c98, 0xa5aba4, 0x83979e, 0xabb5b5];

  function tekneYap() {
    const g = new THREE.Group(), l = [], par = [], metal = [], cam = [];
    const pos = [], col = [], yuz = [], uv=[], boya = new THREE.Color();
    const halka = 24, dilim = 14;
    for (let j = 0; j <= halka; j++) {
      const t = j / halka, z = -2 + t * 4.57;
      const en = 0.88 * (t < 0.72 ? 0.91 + Math.sin(t * 4) * 0.11 : Math.max(0.021, (1 - t) / 0.28));
      for (let i = 0; i <= dilim; i++) {
        const a = (i / dilim - 0.5) * PI;
        pos.push(Math.sin(a) * en, 0.74 - Math.cos(a) * (0.92 + t * 0.13) + t ** 7 * 0.44, z);
        uv.push(j / halka,i / dilim);
        boya.set(Math.abs(a) > 1.42 ? 0xf5efe0 : Math.abs(a) > 1.06 ? 0x1f2d3d : 0x2c3138).toArray(col,col.length);
        if (i < dilim && j < halka) { const n = j * (dilim + 1) + i; yuz.push(n, n + 1, n + dilim + 1, n + 1, n + dilim + 2, n + dilim + 1); }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(yuz); geo.computeVertexNormals();
    const hullMat = O.mBoya.clone(); hullMat.side = THREE.DoubleSide;
    Object.assign(hullMat,yuzeyDokulari(THREE,"denizCelik",1),{roughness:.83,metalness:.32,bumpScale:.022});
    const govde = new THREE.Mesh(geo, hullMat); govde.castShadow = govde.receiveShadow = true; g.add(govde);
    for (let i = -5; i <= 5; i++) kutu(l, i % 2 ? 0x8a6a4a : 0x7d5f41, i * 0.133, 0.61, -0.09, 0.125, 0.087, 3.53 - Math.abs(i) * 0.115);
    l.push(p(O.govde([{ z: -0.86, w: 0.74, h: 0.57, y: 1.19 }, { z: -0.5, w: 0.75, h: 0.57, y: 1.19 }, { z: 0.35, w: 0.74, h: 0.56, y: 1.18 }, { z: 0.64, w: 0.7, h: 0.45, y: 1.1 }], { n: 5, adim: 12, seg: 28 }), 0xdedbd2, 0, 0, 0));      // yuvarlatılmış köprüüstü
    kutu(l, 0x1f2d3d, 0, 1.78, -0.12, 1.63, 0.14, 1.59);
    for (const x of [-0.746, 0.746]) for (const z of [-0.55, 0.19]) kutu(cam, 0x31516b, x, 1.38, z, 0.049, 0.45, 0.51);
    for (const x of [-0.43, 0, 0.43]) kutu(cam, 0x274b63, x, 1.37, 0.635, 0.385, 0.46, 0.042);
    for (const x of [-0.81, 0.81]) {
      for (const z of [-1.74, -1.13, 0.74, 1.32]) silL(metal, 0xa8afb0, x, 0.91, z, 0.042, 0.57);
      kutu(metal, 0x9ea7a7, x, 1.19, -0.24, 0.045, 0.052, 3.05);
      l.push(p(O.simit(0.19, 0.059, PI * 2, 20), 0xe26637, x * 1.02, 1.11, -0.37, 0, PI / 2, 0));
      kureL(par, x < 0 ? 0xff694f : 0x9df078, x, 1.19, 0.71, 0.11, 0.095, 0.07, 12);
    }
    K.cevre.kasaL(l, -0.442, -1.35, 0.46, 0, 0.64);
    K.cevre.kasaL(l, 0.432, -1.43, 0.46, 0, 0.64);
    kutu(metal, 0x636f6e, 0, 0.85, -1.8, 1.42, 0.17, 0.24);
    silL(metal, 0x667575, 0, 0.97, -1.79, 0.21, 0.52, 0, PI / 2, 14);
    for (const x of [-0.51, 0.51]) l.push(p(O.simit(0.192, 0.028, PI * 2, 19), 0xb29b72, x, 0.971, -1.78, 0, PI / 2, 0));
    silL(metal, 0x4a5c66, 0, 2.24, -0.19, 0.06, 0.94);
    kutu(l, 0xeae7d7, 0, 2.7, -0.18, 1.07, 0.14, 0.21);
    kureL(par, 0xfff3bb, 0, 2.26, 0.06, 0.17, 0.16, 0.14, 12);
    // Trawler silhouette: mast stays, twin pulley gantry and rope drums fastened to the deck.
    const rope=[];
    for(const x of [-.62,.62]){
      K.cevre.boruL(metal,0x64696b,x,.83,-1.76,x*.77,2.85,-1.40,.048);
      K.cevre.boruL(metal,0x766f5e,x,.80,-1.91,x*.74,2.52,-.66,.036);
      K.cevre.boruL(rope,0x9a927c,x*.72,2.65,-1.43,x,.35,-2.02,.012);
      K.cevre.boruL(rope,0x817d6a,0,2.51,-.20,x,.90,1.91,.008);
      l.push(p(O.simit(.19,.041,PI*2,16),0x635b48,x,1.13,-1.79,PI/2,0,0));
      for(let i=0;i<5;i++)l.push(p(O.simit(.158+i*.005,.013,PI*2,14),0xa18f6e,x,1.12+i*.027,-1.78,PI/2,0,0));
      kutu(metal,0x736752,x,.83,-1.45,.15,.10,.51);
    }
    K.cevre.boruL(metal,0x696d6a,-.48,2.77,-1.39,.48,2.77,-1.39,.049);
    K.cevre.boruL(metal,0x555c60,0,2.12,-.19,0,3.12,-.28,.025);
    K.cevre.boruL(metal,0xa69d85,-.45,3.01,-.28,.45,3.01,-.28,.023);
    for(const x of [-.41,.41])kureL(par,0xffffcd,x,2.65,-1.44,.073,.055,.044,10);
    g.add(ag(rope,false,K.cevre.dogal));
    g.add(K.cevre.kaportaAg(l), ag(metal), ag(cam, false, O.mCam), ag(par, false, O.mParlak));
    return g;
  }
  const baligiYap=K.cevre.baligiYap;
  // Bölümler: istenen balık her bölümde artar, süre biraz daha az artar (her bölüm biraz zorlaşır), hız çok az artar
  const TUR_HEDEF = t => 6 + (t - 1) * 3, TUR_SURE = t => 40 + TUR_HEDEF(t) * 3, TUR_HIZ = t => 6.2 + Math.min(1.2, (t - 1) * 0.2);
  let grup, tekne, s, kamB = kamYeni(), sulama, ag_, agKapak, suru = [], sure, puan, agSayi, agT, bitti, bitisT, bitirildi, hamle, sonYaz, mesajT, ky = [], tur, tutulan, zSure = 1;
  const BKR = baligiYap; // kısaltma

  function dunya(g) {
    const su=kiyisalSu(O,24,21);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(400,400),su);m.rotation.x=-PI/2;m.receiveShadow=true;g.add(m);sulama=su.map;
    const o = [], kayalar=[];
    for (const [x, z, r] of KAYA) {
      for (let i = 0; i < 4; i++) { const a = i * 1.9, rr = r * (0.35 + 0.15 * (i % 2)); kayalar.push(p(K.cevre.tasGeo, i % 2 ? 0x817d78 : 0x5e6363, x + Math.cos(a) * rr, 0.4 + (i % 3) * 0.3, z + Math.sin(a) * rr, 0.2, a, 0.2, r * 0.62, r * (0.55 + 0.12 * i), r * 0.62)); }
      for(let i=0;i<18;i++){const a=i*2.399,rr=r*(.78+(i%5)*.09);o.push(p(kure(5),i%2?0xb7c8c7:0xd0d6ca,x+Math.sin(a)*rr,.024,z+Math.cos(a)*rr,0,a,0,.14+(i%3)*.22,.014,.055));}
    }
    // fener adası + ortak palmiyeler
    kureL(o, 0xd8cdb7, 40, 0.2, 40, 6, 1.6, 6, 10); palmiyeL(o, 43.2, 38.5, 1.2); palmiyeL(o, 37.2, 42.5, 1.0);
    silL(o, R.beyaz, 40, 5.0, 40, 1.2, 8, 0, 0, 12); silL(o, R.kirmizi, 40, 3.2, 40, 1.22, 1.6, 0, 0, 12); silL(o, R.kirmizi, 40, 6.8, 40, 1.24, 1.6, 0, 0, 12); kureL(o, 0xfff6c0, 40, 9.4, 40, 1.0, 0.8, 1.0, 10); koniL(o, R.kirmizi, 40, 10.6, 40, 1.3, 1.4, 10);
    // dış duvar şamandıraları
    for (let i = 0; i < 40; i++) { const a = i / 40 * PI * 2; silL(o, i % 2 ? R.kirmizi : R.beyaz, Math.cos(a) * (SINIR + 2), 0.3, Math.sin(a) * (SINIR + 2), 0.45, 0.9, 0, 0, 8); }
    g.add(ag(o,false,K.cevre.dogal));const stone=K.cevre.dogal.clone();K.cevre.kaplama.uygula(stone,"tas");g.add(ag(kayalar,false,stone));
    const ufuk=[];
    for(let i=0;i<16;i++){const a=i/16*PI*2;for(let j=0;j<3;j++)ufuk.push(p(K.cevre.tasGeo,[0x50636a,0x5d696a,0x626d64][j],Math.cos(a)*155+j*6,-2+j*2,Math.sin(a)*155+j*9,0,a,0,15+j*3,6+j*2,23));}
    g.add(ag(ufuk,false,K.cevre.dogal));
  }
  function suruKur(i, merkez) {
    const r = suru[i] || (suru[i] = { b: [], renk: RENKLER[i % RENKLER.length], cx: 0, cz: 0, a: 0, hz: 0, yaris: 0, bekle: 0 });
    r.cx = merkez ? merkez[0] : (Math.random() - 0.5) * 100; r.cz = merkez ? merkez[1] : (Math.random() - 0.5) * 100;
    for (const [x, z, rr] of KAYA) if (Math.hypot(r.cx - x, r.cz - z) < rr + 3) { r.cx += 8; r.cz += 8; }
    r.a = Math.random() * 6.28; r.hz = (0.5 + Math.random() * 0.3) * (Math.random() < 0.5 ? -1 : 1); r.yaris = 2.2 + Math.random() * 1.2; r.bekle = 0;
    if (!r.b.length) for (let k = 0; k < 6; k++) { const m = BKR(r.renk); grup.add(m); r.b.push({ m, off: k * 1.05, rad: 0.5 + (k % 3) * 0.55, canli: true }); }
    r.b.forEach(f => { f.canli = true; f.m.visible = true; });
  }
  function yaz() {
    const sn = Math.max(0, Math.ceil(sure)), y = "🏁 " + tur + "   🐟 " + tutulan + "/" + TUR_HEDEF(tur) + "   ⏱ " + sn + "   ⭐ " + puan;
    hud(mesajT > 0 ? sonYaz : y);
  }
  function sahne_(dt) {
    const zm = O.zaman();
    tekne.position.set(s.x, Math.sin(zm * 2.2) * 0.05, s.z); tekne.rotation.set(Math.sin(zm * 1.7) * 0.03 - s.don * 0.05, s.a, Math.sin(zm * 1.3) * 0.03 - s.don * 0.08);
    const fx = Math.sin(s.a), fz = Math.cos(s.a);
    ag_.position.set(s.x - fx * 4.6, 0.05, s.z - fz * 4.6); ag_.rotation.y = s.a; ag_.scale.setScalar(0.2 + 0.8 * agT); ag_.visible = agT > 0.08; ag_.position.y = 0.12 - (1 - agT) * 0.1;
    suru.forEach(r => { r.b.forEach(f => { if (!f.canli) return; const a = r.a + f.off, rd = f.rad * (r.yaris / 2.6); const x = r.cx + Math.cos(a) * rd * 1.8, z = r.cz + Math.sin(a) * rd * 1.8; f.m.position.set(x, 0.1 + Math.sin(zm * 4 + f.off) * 0.04 - 0.05, z); f.m.rotation.y = -a + (r.hz > 0 ? 0 : PI) + (r.hz > 0 ? 0 : 0); f.m.rotation.z = Math.sin(zm * 8 + f.off) * 0.12; f.m.userData.kuyruk.rotation.y = Math.sin(zm * 15 + f.off) * 0.57; }); });
    sulama.offset.set(zm * 0.01, zm * 0.006);
    const k = O.karakter(); surucuDurus(k, s, O.D);
    kamAyarla(kamB, s, 9, 7.4, 6, 0.3); O.hPoz.copy(kamB.poz); O.hBak.copy(kamB.bak);
  }

  return [{
    id: "tekne", ad: "Balık Avı", ikiKisi: false, elSerbest: true, elGerek: true,
    ipucu: "Tekne kendi gider, yumruklarınla dön. Balık sürülerinin içinden geç, arkadaki ağ toplar. Süre bitmeden istenen balığı topla",
    ogretici: [
      { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Tekne sağa sola döner" },
      { tr: "Balık sürülerinin içinden geç", a: PZ.direL, b: PZ.direR, efekt: "🥅🐟", sonuc: "Arkadaki ağ hep açık, balıkları kendisi toplar" },
      { tr: "Süre bitmeden istenen balığı topla", a: PZ.onde, b: PZ.onde, efekt: "⏱🐟", sonuc: "Her bölümde biraz daha çok balık istenir" }
    ],
    kur() {
      grup = grupYap(); dunya(grup); tekne = tekneYap(); grup.add(tekne); s = oyuncuYeni(0);
      const a = new THREE.Group(), l = [], lines=[];
      // Visual net sags beneath the tow lines. The actual 2.3 m catch radius remains unchanged.
      const ust=(t)=>[Math.sin(t)*2.15,.061,Math.cos(t)*2.07];
      for(let i=0;i<32;i++){
        const t=i/32*PI*2, q=ust(t), u=ust((i+1)/32*PI*2);
        K.cevre.boruL(l,0xaa9f80,...q,...u,.025);
        if(i%2===0)kureL(l,i%6?0xbaa77b:0x806044,q[0],.082,q[2],.108,.069,.097,8);
        const r1=ust(t+PI*.18),r2=ust(t+PI*.44),r3=ust(t+PI*.68);
        lines.push(...q,r1[0]*.70,-.23,r1[2]*.73,r1[0]*.70,-.23,r1[2]*.73,r2[0]*.43,-.48,r2[2]*.46,
          r2[0]*.43,-.48,r2[2]*.46,r3[0]*.21,-.57,r3[2]*.22,r3[0]*.21,-.57,r3[2]*.22,0,-.59,-.22);
      }
      for(const x of [-.64,.64]){
        K.cevre.boruL(l,0x918575,x,.23,2.87,x*1.14,.10,2.41,.024);
        K.cevre.boruL(l,0x918575,x*1.14,.10,2.41,x*1.66,.061,1.83,.024);
      }
      const netGeo=new THREE.BufferGeometry();netGeo.setAttribute("position",new THREE.Float32BufferAttribute(lines,3));
      const net=new THREE.LineSegments(netGeo,new THREE.LineBasicMaterial({color:0x8fafa5,transparent:true,opacity:.69,depthWrite:false}));
      a.add(ag(l, false, K.cevre.dogal),net); ag_ = a; grup.add(a);
      for (let i = 0; i < 9; i++) suruKur(i);
    },
    ac() {
      grup.visible = true; O.oyuncular().forEach(k => { k.kok.visible = false; }); O.zeminGoster(false); hudSifirla(); suru.forEach((r, i) => suruKur(i));
      Object.assign(s, { x: 0, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, en: { onc: null, e: 0 } });
      const z = O.Z(); zSure = z.kolay ? 1.2 : z.zor ? 0.85 : 1; tur = 1; tutulan = 0; sure = TUR_SURE(1) * zSure; puan = 0; agSayi = 0; agT = 1; bitti = false; bitirildi = false; bitisT = 0; mesajT = 0; hamle = false; O.fov(64); sahne_(0.016); yaz();
    },
    kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); O.sesDongu("dalgaDongu", 0); },
    bekle(dt) { sahne_(dt); },
    guncelle(dt) {
      if (bitti) { bitisT += dt; sahne_(dt); if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("arabaMotor", 0); O.sesDongu("dalgaDongu", 0); O.bitir(puan, { baslik: T("Süre doldu!"), satir: "🏁 " + tur + "  •  ⭐ " + puan }); } return 0; }
      sure -= dt; mesajT -= dt;
      agT = 1;      // ağ hep açık
      surus(s, dt, { vmax: TUR_HIZ(tur), don: 1.55, sabit: 1 });      // tekne hep aynı hızda gider: yalnız direksiyon
      for (const [x, z, r] of KAYA) { if (K.engelKay(s, x, z, r, dt, 1.3) && s.v > 2 && (!s.carpT || O.zaman() - s.carpT > 0.6)) { s.carpT = O.zaman(); O.cal("sandalCarp", 0.6); } }
      K.engelKay(s, 40, 40, 6.2, dt, 1.3);
      K.sinirKay(s, SINIR, dt);      // kenarda takılmaz: burnu içeri bükülür
      const fx = Math.sin(s.a), fz = Math.cos(s.a), nx = s.x - fx * 4.6, nz = s.z - fz * 4.6;
      suru.forEach((r, i) => {
        r.a += r.hz * dt; r.cx += Math.cos(r.a * 0.3 + i) * dt * 0.7; r.cz += Math.sin(r.a * 0.25 + i * 2) * dt * 0.7;
        const dc = Math.hypot(r.cx, r.cz); if (dc > SINIR - 6) { r.cx *= (SINIR - 6) / dc; r.cz *= (SINIR - 6) / dc; }
        const zm = O.zaman(); let kalan = 0;
        r.b.forEach(f => {
          if (!f.canli) return; kalan++;
          const a = r.a + f.off, rd = f.rad * (r.yaris / 2.6), x = r.cx + Math.cos(a) * rd * 1.8, z = r.cz + Math.sin(a) * rd * 1.8;
          // tekne balıkları itmez / kaçırmaz: tekne sürünün içinden geçer, arkadaki ağ yakalar
          if (agT > 0.8 && (x - nx) ** 2 + (z - nz) ** 2 < 2.3 * 2.3) { f.canli = false; f.m.visible = false; agSayi++; O.parAt(x, 0.3, z, 4, 0xbfe8ff, 3, 0.09); O.cal("balikTut", 0.55, 0.9 + Math.min(tutulan, 10) * 0.04); kalan--; tutulan++; puan += 10; }
        });
        if (!kalan) { r.bekle += dt; if (r.bekle > 4) suruKur(i, null); }
      });
      if (tutulan >= TUR_HEDEF(tur)) {      // bölüm geçti: sonraki bölüm biraz daha çok balık ister
        const bonus = 20 * tur + Math.round(Math.max(0, sure)) * 2; puan += bonus; tur++; tutulan = 0; sure = TUR_SURE(tur) * zSure;
        sonYaz = "🎉 " + T("Aferin! Bölüm geçti") + "  ⭐ +" + bonus; mesajT = 2.2; O.cal("kazan", 0.6); O.flas && O.flas(); O.parAt(s.x, 1.5, s.z, 14, 0xffd23f, 5, 0.13);
      }
      if (Math.abs(s.v) > 0.7 && Math.random() < dt * 14) O.parAt(s.x - fx * 1.9, 0.12, s.z - fz * 1.9, 1, 0xffffff, 1.2, 0.1);
      O.sesDongu("arabaMotor", 0.14, 0.5 + Math.abs(s.v) * 0.05); O.sesDongu("dalgaDongu", 0.12, 0.85);
      if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); hud("⏰ " + T("Süre doldu!")); }
      sahne_(dt); if (!bitti) yaz();
      return 0;
    },
    tus() {}, dokun() {},
    poz(P, dt) { girdiOku(s, P, dt || 0.033); },
    onizle() {
      this.ac(); s.x = -3; s.z = -2; s.a = 0.5; agT = 1; sure = 50; puan = 120; tutulan = 4; suru[0].cx = s.x - Math.sin(0.5) * 5; suru[0].cz = s.z - Math.cos(0.5) * 5; suru[1].cx = 9; suru[1].cz = 12; suru[2].cx = -8; suru[2].cz = 11;
      suru.forEach(r => { r.hz = 0; }); sahne_(0.05); yaz();
    }
  }];
}
