// Interactive Game — KOBRA (1 kişi) ve KOBRA DÜELLOSU (2 kişi)   (v5.153)
// Tren oyununun yılan hâli: çim biçme bahçesinde (içi boş, yalnız çimen) kobra yılanı sür, yumurtaları topla, kuyruğun uzasın.
// Kafa küçük, kuyruk kısa başlar; gövde tek parça, yumuşak incelen bir boru (uç uca eklenmiş parçalar gibi durmaz).
// Otomatik ilerler, gövde yatışıyla döner.
// 2 kişi: süre yok, topladıkça uzarsınız; kafası rakibin gövdesine çarpan kaybeder.
import ortakKur from "./yeniOrtak.js";
import { sporAg } from "./spor-dokulari.js";
export default function yilanKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, sinirla } = O;
  const { us, kutu, kureL, ag, grupYap, agacL, caliL, ufukDekor, oyuncuYeni, surus, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const YARI = 18, AD = O.oyuncuAdlari, ADIM = 0.1, NR = 170, SP = 0.2, MAXBOY = NR * SP - 0.4, IZ = Math.ceil(MAXBOY / ADIM) + 30, M = 28;
  const BOY0 = 2.6, BOY_YEM = 1.1;      // başlangıç boyu, yumurta başına uzama (metre)
  const RENK = [{ sirt: 0x77714d, bant: 0x302c20, karin: 0xc8b491 }, { sirt: 0x646a6c, bant: 0x2d3337, karin: 0xd1c2a8 }];

  // ---------- gövde: tek parça boru, her karede izden yeniden kurulur ----------
  function govdeYap(renk) {
    const n = NR * M, poz = new Float32Array(n * 3), rnk = new Float32Array(n * 3), idx = [];
    for (let r = 0; r < NR - 1; r++) for (let j = 0; j < M; j++) { const a = r * M + j, b = r * M + (j + 1) % M, c = a + M, d = b + M; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(poz, 3)); g.setAttribute("color", new THREE.BufferAttribute(rnk, 3)); g.setIndex(idx);
    g.attributes.position.setUsage(THREE.DynamicDrawUsage);
    const uv = new Float32Array(n*2);
    for (let r=0;r<NR;r++) for (let j=0;j<M;j++) {
      const i = (r*M+j)*2;
      uv[i] = Math.min(j,M-j)*3.4/M;
      uv[i+1] = r*0.49;
    }
    g.setAttribute("uv",new THREE.BufferAttribute(uv,2));
    const pul = O.dokuYap(128,128,(c,w,h) => {
      c.fillStyle="#e9e2d1"; c.fillRect(0,0,w,h);
      for (let i=-1;i<=4;i++) for (let j=-1;j<=4;j++) {
        const x = i*32+(j%2)*16, y = j*32;
        const a=0.10+(Math.sin(i*17.9+j*13.1)+1)*0.08;
        c.fillStyle="rgba(70,60,44,"+a+")";
        c.beginPath();c.moveTo(x-16,y);c.quadraticCurveTo(x,y+34,x+16,y);c.quadraticCurveTo(x,y+3,x-16,y);c.fill();
        c.strokeStyle="#88867555"; c.lineWidth=1.65;
        c.beginPath(); c.moveTo(x-16,y); c.quadraticCurveTo(x,y+34,x+16,y); c.stroke();
      }
    });
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, map:pul, bumpMap:pul, bumpScale:0.012, roughness:0.63, envMapIntensity:.29 })); m.castShadow = true; m.frustumCulled = false;
    m.userData.renk = { sirt: new THREE.Color(renk.sirt), bant: new THREE.Color(renk.bant), karin: new THREE.Color(renk.karin) };
    return m;
  }
  function kafaYap(renk) {
    const g = new THREE.Group(), l = [];
    kureL(l, renk.sirt, 0, 0, 0.12, 0.27, 0.17, 0.36, 14); kureL(l, renk.karin, 0, -0.06, 0.14, 0.22, 0.1, 0.3, 12);      // baş (küçük)
    for (const sx of [-1, 1]) { kureL(l, 0x9e6b37, sx * 0.177, 0.07, 0.267, 0.046, 0.046, 0.046, 16); kureL(l, R.siyah, sx * 0.2, 0.08, 0.29, 0.014, 0.034, 0.018, 10); kureL(l, R.siyah, sx * 0.07, 0.02, 0.46, 0.02, 0.02, 0.02, 6); }
    for (const yan of [-1,1]) {
      kureL(l,0xddd3b5,yan*0.193,0.094,0.300,0.009,0.009,0.010);
      for (let j=0;j<3;j++) kureL(l,renk.bant,yan*0.115,0.146,0.04+j*0.062,0.044,0.028,0.027,10);
    }
    g.add(sporAg(O,l,"kabuk",{roughness:.69,bumpScale:.006}));
    // Boyun gövdenin kendi halkalarından genişliyor.
    const dil = []; kutu(dil, 0x60343a, 0, -0.04, 0.6, 0.03, 0.015, 0.22); kutu(dil, 0x60343a, -0.03, -0.04, 0.72, 0.02, 0.015, 0.08, 0.5); kutu(dil, 0x60343a, 0.03, -0.04, 0.72, 0.02, 0.015, 0.08, -0.5);
    const d = ag(dil, false); g.add(d); g.userData.dil = d;
    return g;
  }
  function yumurtaYap() {
    const l=[], kabuk=[], pith=[];
    kureL(kabuk,0xe6dabc,0,.33,0,.251,.336,.245,28);
    for(let j=0;j<40;j++){
      const r=j*2.39996,t=1-2*(j+.5)/40;
      const a=Math.sqrt(Math.max(0,1-t*t)), q=.011+((j*17)%8)*.002;
      kureL(pith,[0x8f7354,0xad8e68,0xbba283][j%3],.248*a*Math.cos(r),.33+t*.333,.242*a*Math.sin(r),q,q*.66,q*.91,7);
    }
    for(let j=0;j<8;j++){
      const a=j*2.39996;
      K.cevre.boruL(l,0x887351,Math.sin(a)*.11,.031,Math.cos(a)*.11,Math.sin(a+.8)*.34,.047,Math.cos(a+.8)*.34,.011);
    }
    const g=new THREE.Group(); g.add(sporAg(O,kabuk,"kabuk"),sporAg(O,pith,"kabuk"),sporAg(O,l,"ceviz")); return g;
  }
  // iz: kafanın geçtiği noktalar (ADIM aralıklı); 0 = kafa
  function izBaslat(s) { s.iz = Array.from({ length: IZ }, (_, k) => [s.x - Math.sin(s.a) * k * ADIM, s.z - Math.cos(s.a) * k * ADIM]); }
  function izKaydet(s) {
    let [x, z] = s.iz[0], d = Math.hypot(s.x - x, s.z - z); if (d < ADIM) return;
    const dx = (s.x - x) / d * ADIM, dz = (s.z - z) / d * ADIM;
    while (d >= ADIM) { x += dx; z += dz; d -= ADIM; s.iz.pop(); s.iz.unshift([x, z]); }
  }
  const izNokta = (s, uz, o) => { const f = Math.min(IZ - 2, uz / ADIM), k = Math.floor(f), t = f - k, a = s.iz[k], b = s.iz[k + 1]; o[0] = a[0] + (b[0] - a[0]) * t; o[1] = a[1] + (b[1] - a[1]) * t; return o; };
  const YUK = 0.75, YUK_UZ = 1.3;      // kobra duruşu: gövdenin ön kısmı yerden kalkık
  const kalkik = d => d < YUK_UZ ? YUK * (Math.cos(d / YUK_UZ * PI) + 1) / 2 : 0;
  function govdeKur(s, zm) {
    const g = s.govde.geometry, pa = g.attributes.position.array, ca = g.attributes.color.array, rn = s.govde.userData.renk, P = [0, 0], Q = [0, 0], c = new THREE.Color();
    const boy = s.boy;
    for (let r = 0; r < NR; r++) {
      const d = Math.min(boy, r * SP + 0.05), f = d / boy;
      izNokta(s, d, P); izNokta(s, d + 0.15, Q);
      let tx = P[0] - Q[0], tz = P[1] - Q[1]; const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;      // ileri (kafaya doğru)
      const rx = tz, rz = -tx;      // sağ
      let rad = 0.27 * (d < 0.45 ? 0.72 + d * 0.62 : 1) * (f > 0.55 ? Math.max(0.06, 1 - (f - 0.55) / 0.45 * 0.94) : 1);
      if (r * SP + 0.05 > boy) rad = 0.015;
      const kal = Math.sin(d * 2.2 - zm * 7) * 0.08 * (1 - f) * (d > 0.8 ? 1 : 0);      // yılan kıvrılması
      const y = rad + kalkik(d), cx = P[0] + rx * kal, cz = P[1] + rz * kal;
      const bant = d * 4.2;
      for (let j = 0; j < M; j++) {
        const th = j / M * PI * 2, cs = Math.cos(th), sn = Math.sin(th), i = (r * M + j) * 3;
        const acilma = d<1.45 ? Math.sin(PI*Math.pow(d/1.45,0.78))**2 : 0;
        const en=cs*(rad+0.37*acilma), yuk=sn*rad*0.82+acilma*cs*cs*0.17;
        pa[i]=cx+rx*en; pa[i+1]=y+yuk; pa[i+2]=cz+rz*en;
        const desen = Math.cos(bant + Math.abs(cs)*1.92);
        if (sn < -0.25 || Math.abs(desen-0.58)<0.16) c.copy(rn.karin);
        else c.copy(rn.sirt).lerp(rn.bant, sinirla((desen+0.13)*1.8,0,1));
        if(acilma>0){
          const halka=Math.hypot((Math.abs(en)-0.38)/0.13,(d-0.65)/0.24);
          if(sn>0 && halka<1.25) c.copy(halka<0.64?rn.bant:rn.karin);
          else c.lerp(rn.karin,acilma*(Math.abs(cs)>0.94?0.96:0.36));
        }
        ca[i] = c.r; ca[i + 1] = c.g; ca[i + 2] = c.b;
      }
    }
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
    // kafa: izin başında, kalkık boynun ucunda
    izNokta(s, 0, P); izNokta(s, 0.25, Q);
    s.kafa.position.set(P[0], YUK + 0.27, P[1]); s.kafa.rotation.set(0, Math.atan2(P[0] - Q[0], P[1] - Q[1]), 0);
    s.kafa.userData.dil.visible = Math.sin(zm * 3 + s.idx) > 0.55; s.kafa.userData.dil.scale.z = 0.6 + 0.4 * Math.abs(Math.sin(zm * 20));

    // binici: boynun arkasında, gövdenin üstünde
    const bd = Math.min(boy * 0.55, 2.0); izNokta(s, bd, P); izNokta(s, bd - 0.3, Q);
    s.binek.position.set(P[0], 0.5, P[1]); s.binek.rotation.y = Math.atan2(Q[0] - P[0], Q[1] - P[1]);
  }

  function oyun(iki) {
    let grup, ks = [], kamB = [kamYeni(), kamYeni()], yumurtalar = [], sure, bitti, bitisT, bitirildi, kaybeden = -1, mesaj = "", mesajT = 0;
    function dunya(g) {
      const sahaGeo=new THREE.PlaneGeometry(YARI*2,YARI*2,36,36), sahaR=new Float32Array(sahaGeo.attributes.position.count*3);
      const px=sahaGeo.attributes.position, yon=new THREE.Color(), yaprak=new THREE.Color(0xf2f0dc), kuru=new THREE.Color(0xc7b286);
      for(let j=0;j<px.count;j++){
        const x=px.getX(j), z=px.getY(j), a=.5+.2*Math.sin(x*.62+z*.34)+.15*Math.cos(z*.81+x*.18);
        const kenar=THREE.MathUtils.smoothstep(Math.max(Math.abs(x),Math.abs(z)),13,19);
        yon.copy(yaprak).lerp(kuru,THREE.MathUtils.clamp(a*.50+kenar*.45,0,1)).toArray(sahaR,j*3);
      }
      sahaGeo.setAttribute("color", new THREE.BufferAttribute(sahaR,3));
      const sahaMat=K.cevre.yuzey("cim",YARI*2,YARI*2,0xb1b79c).clone();
      sahaMat.vertexColors=true;K.cevre.kaplama.uygula(sahaMat,"cim");
      const cim = new THREE.Mesh(sahaGeo,sahaMat); cim.rotation.x = -PI / 2; cim.position.y = 0.02; cim.receiveShadow = true; g.add(cim);
      const yer = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), K.cevre.yuzey("cim", 300, 300, 0x9ba68a)); yer.rotation.x = -PI / 2; g.add(yer);
      const c=[], post=[], bitki=[];
      for (const yan of [-1,1]) for (const dikey of [true,false]) {
        for(let j=0;j<21;j++){
          const t=-YARI+.8+j*1.8;
          const x=dikey?yan*(YARI+1.33):t,z=dikey?t:yan*(YARI+1.33);
          const patikaX=dikey?yan*(YARI+.68):t, patikaZ=dikey?t:yan*(YARI+.68);
          kutu(c,j%3?0x9c9787:0x847c69,patikaX,.06,patikaZ,dikey?1.14:1.73,.13,dikey?1.73:1.14);
          if(j%3===0){kutu(post,0x786b54,x,.59,z,.16,1.18,.16); kutu(post,0x7d7867,x,1.193,z,.18,.043,.18);}
          if(j<20)for(const y of [.34,.78])
            kutu(post,j%2?0x716853:0x82765f,dikey?x:x+.88,y,dikey?z+.88:z,dikey?.066:1.78,.115,dikey?1.78:.068,dikey?.025:0);
          if(j%2===0){
            K.cevre.cayirL(bitki,x+(dikey?yan*.55:0),z+(dikey?0:yan*.55),.84+j%4*.14);
            if(j%4===0)caliL(bitki,x+(dikey?yan*1.2:.37),z+(dikey?.3:yan*1.2),.75+j%3*.13);
          }
        }
      }
      g.add(sporAg(O,c,"beton"),sporAg(O,post,"ceviz"),ag(bitki,false,K.cevre.dogal));
      const t=[], kaya=[];
      for(let i=0;i<32;i++){
        const a=i/32*PI*2+Math.sin(i*13)*.03,r=YARI+7+(i%6)*3.8,x=Math.cos(a)*r,z=Math.sin(a)*r;
        if(i%4===0) agacL(t,x,z,.86+i%5*.17);else (K.cevre.uzakCamL||K.cevre.camAgacParca)(t,x,z,1.03+i%4*.21,i*.64);
        if(i%2===0){
          const b=a+.07,q=YARI+4.5+(i%3)*1.2;
          caliL(t,Math.cos(b)*q,Math.sin(b)*q,.77);
          O.N.egreltiL(t,Math.cos(a+.11)*(q-.2),Math.sin(a+.11)*(q-.2),.77,0x586148);
          K.cevre.kayaL(kaya,Math.cos(a-.07)*(q+2),Math.sin(a-.07)*(q+2),.77+i%6*.09);
        }
      }
      const yapraklar=[], taslar=[],l=new THREE.BufferGeometry();
      l.setAttribute("position",new THREE.Float32BufferAttribute([-.14,0,0,0,.032,-.085,.15,0,0,0,.012,.088,0,.035,0],3));
      l.setIndex([0,4,1,1,4,2,2,4,3,3,4,0]);l.computeVertexNormals();
      const tas=new THREE.IcosahedronGeometry(1,0);
      for(let j=0;j<530;j++){
        const x=-17.22+(j*149.177)%34.44,z=-17.22+(j*j*46.1147)%34.44,a=j*2.39996;
        if(Math.abs(x+.49*z+Math.sin(z*.34)*1.88)<.95&&j%4!==0)continue;
        yapraklar.push(O.p(l,[0x715943,0x846943,0x8c7454,0x564b36,0x6b714b][j%5],x,.032,z,0,a,0,.49+j%7*.18));
        if(j%4===0)taslar.push(O.p(tas,[0x696b61,0x7c7c70,0x545a55][j%3],x,.036,z,.08*a,a,.03,.048+j%5*.018,.023+j%4*.009,.046+j%7*.013));
      }
      g.add(ag(yapraklar,false,K.cevre.dogal),sporAg(O,taslar,"beton",{},false));
      g.add(ag(t,false,K.cevre.dogal),sporAg(O,kaya,"beton",{},false));
    }
    function yilanKurIc(i) {
      const s = oyuncuYeni(i), r = RENK[iki ? i : 0];
      s.govde = govdeYap(r); grup.add(s.govde); s.kafa = kafaYap(r); grup.add(s.kafa); s.binek = new THREE.Group(); grup.add(s.binek);
      return s;
    }
    function sifirla(s, i) {
      Object.assign(s, { x: iki ? (i ? 7 : -7) : 0, z: 10, a: PI, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, boy: BOY0, hedefBoy: BOY0, yem: 0, sersem: 0, tisT: 1.5 + i * 1.4, en: { onc: null, e: 0 } });
      izBaslat(s);
    }
    const rastgele = () => [(Math.random() - 0.5) * 2 * (YARI - 2), (Math.random() - 0.5) * 2 * (YARI - 2)];
    function yumurtaKoy(y) {
      for (let d = 0; d < 20; d++) { const [x, z] = rastgele(); if (ks.every(s => Math.hypot(s.x - x, s.z - z) > 4)) { y.x = x; y.z = z; break; } }
      y.canli = true; y.m.visible = true; y.m.position.set(y.x, 0, y.z); y.t = 0;
    }
    function yaz() {
      if (iki) { O.solYaz(AD[0] + " 🥚 " + ks[0].yem); O.sagYaz(AD[1] + " 🥚 " + ks[1].yem); hud(mesajT > 0 ? mesaj : ""); }
      else hud("⏱ " + Math.max(0, Math.ceil(sure)) + "   🐍 " + ks[0].yem + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function sahne_(dt) {
      const zm = O.zaman();
      ks.forEach(s => govdeKur(s, zm));
      yumurtalar.forEach((y, i) => { if (y.canli) { y.t += dt; y.m.position.y = Math.abs(Math.sin(zm * 2.4 + i)) * 0.12; y.m.rotation.y += dt; y.m.scale.setScalar(Math.min(1, y.t * 3)); } });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => surucuDurus(q, ks[i], i ? ks[i].D : O.D, ks[i].sersem > 0 ? 1 : 0));
      if (!iki) { kamAyarla(kamB[0], ks[0], 6.6, 5.6, 4.2, 0.6); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { ks.forEach((s, i) => kamAyarla(kamB[i], s, 6.9, 6.1, 4.2, 0.6)); O.hPoz.set(0, 34, 26); O.hBak.set(0, 0, 0); O.ikiTakip({ x: ks[0].x, z: ks[0].z }, { x: ks[1].x, z: ks[1].z }, { y: 8, geri: 8.5, ileri: 5, hep: true, bol: true, kameralar: kamB }); }
    }
    // kafa bir gövdeye değdi mi? (bas: kontrolün başladığı uzaklık; kendi gövdesinde boyun hariç)
    function degdi(bas, s, govdeSahibi) {
      const P = [0, 0]; for (let d = bas; d < govdeSahibi.boy - 0.25; d += 0.2) { izNokta(govdeSahibi, d, P); if ((s.x - P[0]) ** 2 + (s.z - P[1]) ** 2 < 0.42 * 0.42) return d; }
      return -1;
    }
    return {
      id: iki ? "yilan2" : "yilan", esi: iki ? "yilan" : undefined, ad: iki ? "Kobra Düellosu" : "Kobra", ikiKisi: iki, elSerbest: true, elGerek: false, ayakGerek: false,
      ipucu: "Gövdeni sağa sola yatırarak yönlendir",
      ogretici: [
        { tr: "Gövdeni sağa sola yatırarak yönlendir", a: { ...PZ.duz, egim: -0.3 }, b: { ...PZ.duz, egim: 0.3 }, efekt: "🐍", sonuc: "Kobra sağa sola döner" },
        { tr: "Yumurtaları topla: kuyruğun uzar", a: PZ.onde, b: PZ.onde, efekt: "🥚➡️🐍", sonuc: "" },
        { tr: iki ? "Rakibin gövdesine çarpma" : "Kendi kuyruğuna çarpma", a: PZ.onde, b: PZ.onde, efekt: "🐍💥", sonuc: iki ? "Kafası rakibin gövdesine çarpan kaybeder" : "Çarparsan kuyruk oradan kopar" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) ks.push(yilanKurIc(i));
        const yumurta = yumurtaYap();
        yumurtalar = []; for (let i = 0; i < 22; i++) { const m = yumurta.clone(); m.visible = false; grup.add(m); yumurtalar.push({ m, x: 0, z: 0, canli: false, t: 0 }); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla(); ks.forEach((s, i) => { if(iki) s.govde.userData.renk.sirt.setHex(O.aracRengi(i)); sifirla(s,i); });
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].binek, 0, 0.05, 0, 0.36, PI)); ch.forEach(q => { q.kok.visible = false; });      // v5.154: bu oyunda çocuk görünmez, yalnız araç
        yumurtalar.forEach((y, i) => { y.canli = false; y.m.visible = false; if (i < (iki ? 16 : 12)) yumurtaKoy(y); });
        const z = O.Z(); sure = iki ? 0 : (z.kolay ? 150 : z.zor ? 100 : 120); kaybeden = -1; mesaj = ""; mesajT = 0; bitti = false; bitirildi = false; bitisT = 0; O.fov(64); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) {
            bitirildi = true; const n = ks.map(s => s.yem);
            if (iki) { const k = kaybeden >= 0 ? 1 - kaybeden : n[0] === n[1] ? -1 : n[0] > n[1] ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: (kaybeden >= 0 ? "💥 " + AD[kaybeden] + " " + T("çarptı!") + "   " : "") + "🥚 " + n[0] + "  •  🥚 " + n[1] }); }
            else O.bitir(n[0] * 10, { baslik: T("Süre doldu!"), satir: "🐍 " + n[0] });
          }
          return 0;
        }
        if (!iki) sure -= dt; mesajT = Math.max(0, mesajT - dt);
        ks.forEach(s => {
          s.sersem = Math.max(0, s.sersem - dt);
          surus(s, dt, { kendi: 0.75, vmax: (iki ? 6.2 : 6.6) * (s.sersem > 0 ? 0.45 : 1), don: 2.0 }, iki);
          K.alanKay(s, YARI - 1, YARI - 1, dt);      // kenarda takılmaz: burnu içeri bükülür
          izKaydet(s);
          s.boy += (s.hedefBoy - s.boy) * us(dt, 2.2);      // yavaş yavaş uzar
          s.tisT = (s.tisT || 0) - dt;
          if (s.tisT <= 0 && s.v > 1.2) { s.tisT = 3.6 + Math.random() * 2.4; O.cal("yilanTisla", 0.36, 0.94 + Math.random() * 0.16); }
        });
        ks.forEach((s, i) => {
          yumurtalar.forEach(y => {
            if (!y.canli || Math.hypot(s.x - y.x, s.z - y.z) > (O.Z().kolay?1.55:O.Z().zor?0.79:1.05)) return;
            y.canli = false; y.m.visible = false; s.yem++; s.hedefBoy = Math.min(MAXBOY, BOY0 + s.yem * BOY_YEM);
            O.cal("yilanYe", 0.7, 0.94 + Math.min(s.yem, 14) * 0.02); O.parAt(y.x, 0.6, y.z, 8, 0xffd23f, 3, 0.1);
          });
          if (s.sersem <= 0) {      // kendi kuyruğu: oradan kopar
            const d = degdi(1.8, s, s);
            if (d > 0) { const yeni = Math.max(BOY0, d - 0.4), kayip = Math.round((s.hedefBoy - yeni) / BOY_YEM); s.hedefBoy = yeni; s.boy = Math.min(s.boy, yeni + 0.3); s.yem = Math.max(0, s.yem - kayip); s.sersem = 1.0; O.cal("kuyrukKop", 0.7); const P = izNokta(s, d, [0, 0]); O.parAt(P[0], 0.5, P[1], 12, 0x9be15d, 4, 0.12); mesaj = (iki ? AD[i] + ": " : "") + "✂️ " + T("Kuyruk koptu!"); mesajT = 1.2; }
          }
          if (iki && !bitti) {      // kafası rakibin gövdesine çarpan kaybeder
            const o = ks[1 - i];
            if (degdi(0.6, s, o) > 0) { kaybeden = i; bitti = true; bitisT = 0; s.v = 0; O.cal("kaybet", 0.7); O.cal("kuyrukKop", 0.75); O.parAt(s.x, 0.8, s.z, 18, 0xff5a3d, 5, 0.14); mesaj = "💥 " + AD[i] + " " + T("çarptı!"); mesajT = 3; }
          }
        });
        if (iki) { const a = ks[0], b = ks[1], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1; if (d < 1.0) { const it = (1.0 - d) / 2; a.x -= dx / d * it; a.z -= dz / d * it; b.x += dx / d * it; b.z += dz / d * it; } }      // kafa kafaya: itişir
        if (yumurtalar.filter(y => y.canli).length < (iki ? 16 : 12)) { const y = yumurtalar.find(q => !q.canli); if (y && Math.random() < dt * 1.5) yumurtaKoy(y); }
        if (!iki && sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); }
        sahne_(dt); yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        const pozlar = iki ? O.ikiP() : [P];
        pozlar.forEach((poz, i) => {
          if (iki && !poz.var) return;
          ks[i].yatH = O.yatis(poz);
          ks[i].kamT = 0.6;
        });
      },
      onizle() {
        this.ac();
        ks.forEach((s, i) => { s.yem = 6; s.boy = s.hedefBoy = BOY0 + 6 * BOY_YEM; s.x = (iki ? (i ? 3.4 : -3.4) : 2); s.z = 2; s.a = PI; izBaslat(s); for (let k = 0; k < 120; k++) { s.a += Math.sin(k * 0.05) * 0.03; s.x += Math.sin(s.a) * 0.1; s.z += Math.cos(s.a) * 0.1; izKaydet(s); } });
        yumurtalar.slice(0, 6).forEach((y, i) => { y.canli = true; y.m.visible = true; y.t = 1; y.x = -4 + i * 1.8; y.z = -6 + (i % 2) * 2; y.m.position.set(y.x, 0, y.z); });
        sahne_(0.05); yaz();
        const bas = ks[0].kafa.position;
        if (!iki) {
          O.hPoz.set(bas.x+3.36,2.21,bas.z-2.47);
          O.hBak.set(bas.x-0.18,0.76,bas.z+0.52);
        } else {
          O.hPoz.set(bas.x+5.84,10.6,bas.z+10.5);
          O.hBak.set(bas.x+5.84,0.45,bas.z+2.35);
        }
      }
    };
  }
  return [oyun(false), oyun(true)];
}
