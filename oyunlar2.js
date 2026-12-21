// Interactive Game — 11 yeni oyun: Kuş Uçuşu, Uzak Vuruş, Şekil Duvarı, Kaleci, Davulcu, Kayak, Yüzme, Dur-Kalk,
// İp Atlama, Hava Ressamı, Kano. Hepsi index.html'deki ortak motoru (O) kullanır; görseller tamamen kodla çizilir.
// Her oyun: kur (bir kez), ac (sıfırla+göster), kapat, guncelle(dt), bekle(dt), poz(P, dt), onizle, ogretici (adımlar).
import yarisIkili from "./ikili.js";
import { eskiSahneDekoru } from "./legacy-dekor.js";
import tankKur from "./tank.js";
import cevreKur from "./cevre.js";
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
      O.kosuBakisYaz(O.hPoz, O.hBak, x, py, 0, cm * 0.55, yon);      // birinci şahıs: kayakçının göz hizası
    }
    return {
      id: "kayak", ad: "Kayak", fpsPoz: () => O.ekipman.kayak.poz(comel * 0.6, O.zaman(), yon), elSerbest: true, elGerek: false, ipucu: "Sağa sola yatarak kay. Çömel: hızlan. Zıpla: tümsekten uç",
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
  //  10. SANDAL — iki kürekli sandal: sol el sol kürek, sağ el sağ kürek; ikisi birlikte = düz ve hızlı
  // ===================================================================================================
  function kano(iki = false) {
    const nehirSaat={value:0};
    const GEN = 8, D2 = O.yeniDurus(), tk = [0, 1].map(() => ({ a: izci(), b: izci(), hazir: true }));
    let ks;
    let grup, suDk, kiyiDk, kayaKiyi, sandal, kurekler = {}, susler = [], kiyi = [], nesneler = [], x, baslik, donus, hiz, ekHiz, sure, mesafe, can, dokunulmaz, elmas, sonraki;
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
      sandal.position.set(x, 0.05 + Math.sin(O.zaman() * 3) * 0.025, 0); sandal.rotation.set(0, -baslik, Math.sin(O.zaman() * 2) * 0.03);
     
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
      // Birinci şahıs: sandaldaki oturma yerinden, sandalın burnuna doğru bakılır
      const sn = Math.sin(baslik), cs = Math.cos(baslik), gozY = 0.92 + Math.sin(O.zaman() * 3) * 0.03;
      O.hPoz.set(x - 0.42 * sn, gozY, 0.42 * cs); O.hBak.set(x + 12 * sn, gozY - 0.75, -12 * cs);
    }
    return {
      id: iki ? "kano2" : "kano", esi: iki ? "kano" : undefined, ikiKisi: iki, ad: "Kürek Çek",
      fpsPoz: () => { const f = t => Math.sin(Math.max(0, kurekT[t]) / 0.55 * PI); return O.ekipman.kurek.poz(f("sol"), f("sag"), O.zaman()); }, elSerbest: true, elGerek: true,
      ipucu: iki ? "Soldaki kürek çekince sandal sağa, sağdaki çekince sola döner. Birlikte çekin: hızlanın!" : "Sol el sol kürek: sağa döner. Sağ el sağ kürek: sola. İkisi birlikte: hızlan",
      ogretici: [
        { tr: "Sol elin sol kürek: aşağı ve geri çek", a: Pz("duz", { lu: -1.9, ll: -2.4 }), b: Pz("duz", { lu: -0.5, ll: -0.3 }), efekt: "🚣↪️", sonuc: "Sandal sağa döner" },
        { tr: "Sağ elin sağ kürek", a: Pz("duz", { ru: 1.9, rl: 2.4 }), b: Pz("duz", { ru: 0.5, rl: 0.3 }), efekt: "↩️🚣", sonuc: "Sandal sola döner" },
        { tr: "İki kolunu birlikte çek", a: Pz("duz", { lu: -1.9, ll: -2.4, ru: 1.9, rl: 2.4 }), b: Pz("duz"), efekt: "🚣💨", sonuc: "Sandal düz gider ve hızlanır" },
        { tr: "Kayalardan, kütüklerden ve girdaplardan kaç", a: Pz("onde"), b: Pz("onde"), efekt: "🪨🪵🌀", sonuc: "" }
      ],
      kur() {
        grup = grupYap(); suDk = suDoku();
        const suMalzeme = C.suMalzeme(suDk, { color: 0x56676b, envMapIntensity: 0.32, roughness: 0.2, ufuk: [[0.012, 0.035, 0.042], [0.09, 0.13, 0.15]] }, shader => {      // karanlık, bulutlu nehir
          shader.uniforms.uNehirSaat = nehirSaat;
          shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 suKonum;")
            .replace("#include <project_vertex>", "#include <project_vertex>\nsuKonum = (modelMatrix * vec4(transformed, 1.0)).xyz;");
          shader.fragmentShader = shader.fragmentShader
            .replace("#include <common>", "#include <common>\nuniform float uNehirSaat;\nvarying vec3 suKonum;")
            .replace("#include <color_fragment>",`#include <color_fragment>
              float nehirKenar=smoothstep(${GEN-2.7},${GEN-.45},abs(suKonum.x));
              float zN=suKonum.z-uNehirSaat*2.25;
              float akinti=.56*sin(zN*2.1+2.7*sin(suKonum.x*1.8+zN*.17))+.44*sin(zN*4.3+suKonum.x*8.2);
              float bolge=.53+.47*cos(zN*.38+suKonum.x*.33);
              float nehirAkis=max(nehirKenar*.82,bolge*.51);
              float kopuk=smoothstep(.48,.92,akinti)*nehirAkis;
              diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.53,.53),kopuk*.5);
              `);
        });
        const su = new THREE.Mesh(new THREE.PlaneGeometry(GEN * 2 + 1, O.ZEMIN_BOY), suMalzeme);
        su.rotation.x = -PI / 2; su.position.set(0, 0.03, O.zeminZ); grup.add(su);

        const kiyiEn = O.ZEMIN_EN / 2 - GEN;
        kiyiDk = cimDoku(); kiyiDk.repeat.set(kiyiEn / 8, O.ZEMIN_BOY / 8);
        const kiyiMalzeme = new THREE.MeshStandardMaterial({ map: kiyiDk, color: 0x6b7364, bumpMap: kiyiDk, bumpScale: 0.04, roughness: 0.94 });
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
        // Deniz kanosu (kayak): örülmüş kompozit gövde (O.govde), V kesitli karina, sivri baş-kıç, kokpit ve neopren etek,
        // güverte lastikleri, kapaklı ambarlar, kıçta dümen. Baş -z yönünde (oyuncu kokpitten başa doğru bakar).
        const KAB_W = 0.42, KAB_L = 2.25;
        const karina = O.govde([{ z: -KAB_L, w: 0.01, h: 0.035, y: 0.2 }, { z: -1.6, w: 0.25, h: 0.12, y: 0.13, n: 2.1 }, { z: -0.6, w: KAB_W, h: 0.17, y: 0.11, n: 2.2 },
          { z: 0.4, w: KAB_W, h: 0.17, y: 0.11, n: 2.2 }, { z: 1.4, w: 0.27, h: 0.13, y: 0.13, n: 2.1 }, { z: KAB_L, w: 0.01, h: 0.035, y: 0.21 }], { n: 2.2, adim: 40, seg: 26 });
        const guverte = O.govde([{ z: -KAB_L + 0.05, w: 0.01, h: 0.02, y: 0.23 }, { z: -1.5, w: 0.24, h: 0.06, y: 0.25 }, { z: -0.5, w: KAB_W * 0.97, h: 0.09, y: 0.26 },
          { z: 0.5, w: KAB_W * 0.97, h: 0.085, y: 0.26 }, { z: 1.5, w: 0.23, h: 0.05, y: 0.245 }, { z: KAB_L - 0.05, w: 0.01, h: 0.02, y: 0.235 }], { n: 2.6, adim: 40, seg: 26 });
        const kompozit = mPlastik.clone(); kompozit.roughness = 0.38; kompozit.metalness = 0.04;
        O.triplanarPbrUygula?.(kompozit, { olcek: 2.4, ton: .1, puruz: .18, kabarti: .006, ao: .06, anahtar: "kanoKompozit" });
        const kayakParca = [p(karina, 0x3c3f3d, 0, 0, 0), p(guverte, 0x8a3324, 0, 0, 0)];
        // Kokpit kenarı (koaming) ve üstünü örten koyu neopren etek; ön ve arka ambar kapakları
        kayakParca.push(p(simit(1, 0.03, PI * 2, 28), 0x1d1f20, 0, 0.36, 0.42, PI / 2, 0, 0, 0.36, 0.6, 1));
        kayakParca.push(p(sil(28), 0x222628, 0, 0.35, 0.42, 0, 0, 0, 0.35, 0.02, 0.58));
        for (const [z, r] of [[-1.05, 0.19], [1.25, 0.17]]) {
          kayakParca.push(p(sil(24), 0x1f2224, 0, 0.33, z, 0, 0, 0, r, 0.035, r * 1.15));
          kayakParca.push(p(simit(1, 0.012, PI * 2, 20), 0x3a3e40, 0, 0.35, z, PI / 2, 0, 0, r, r * 1.15, 1));
        }
        // Güverte lastikleri: çapraz bağlanmış siyah elastik ipler ve kenar halkaları
        for (const z0 of [-0.55, 1.0]) for (const s2 of [-1, 1]) {
          C.boruL(kayakParca, 0x15171a, -0.3, 0.34, z0, 0.3, 0.34, z0 + s2 * 0.26, 0.008);
          kayakParca.push(p(simit(0.022, 0.006, PI * 2, 10), 0x9a9c98, s2 * 0.31, 0.33, z0, PI / 2, 0, 0));
        }
        C.boruL(kayakParca, 0x15171a, -0.34, 0.31, -1.6, 0.34, 0.31, -1.6, 0.006);
        // Kıç dümeni (kalkık durumda) ve taşıma tutamakları
        kayakParca.push(p(yKutu(0.02, 0.32, 0.12, 0.008), 0x2a2d2f, 0, 0.42, KAB_L - 0.12, -0.5, 0, 0));
        for (const z of [-KAB_L + 0.12, KAB_L - 0.22]) kayakParca.push(p(simit(0.045, 0.01, PI, 10), 0x15171a, 0, 0.27, z, 0, PI / 2, 0));
        sandal.add(ag(kayakParca, true, kompozit));
        for (const [t, yon] of [["sol", -1], ["sag", 1]]) {
          const g = new THREE.Group(); g.position.set(yon * 0.46, 0.5, 0.42);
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
          l.push(p(sil(6), 0x485832, x, h / 2, z, eg, 0, eg, 0.04, h, 0.04)); if (i % 2 === 0) l.push(p(kapsul(0.07, 0.24), 0x7a4a26, x + eg * h * 0.5, h + 0.1, z, eg, 0, eg));
          else l.push(p(koni(4), 0x55643a, x, h * 0.45, z, 0, a, eg * 3, 0.09, h * 0.9, 0.02)); } for (const q of l) { q.x *= 1.4; q.y *= 1.3; q.z *= 1.4; q.sx *= 1.3; q.sy *= 1.3; q.sz *= 1.3; } return birlestir(l); })();
        const nilufer = birlestir([p(sil(18), 0x33472e, 0, 0.04, 0, 0, 0, 0, 0.5, 0.03, 0.5), p(sil(14), 0x3d5434, 0.7, 0.04, 0.35, 0, 0, 0, 0.34, 0.03, 0.34),
          ...[0, 1, 2, 3, 4, 5].map(i => p(kure(8), i % 2 ? 0xcfc8b8 : 0xdcd6c8, Math.cos(i * 1.05) * 0.13, 0.12, Math.sin(i * 1.05) * 0.13, 0, -i * 1.05, 0.5, 0.12, 0.06, 0.06)), p(kure(8), 0xa8924e, 0, 0.15, 0, 0, 0, 0, 0.07)]);
        const taslar = birlestir([p(kure(10), 0x5e625e, 0, 0.12, 0, 0, 0, 0, 0.42, 0.24, 0.36), p(kure(10), 0x54585a, 0.45, 0.1, 0.2, 0, 0.6, 0, 0.3, 0.2, 0.26), p(kure(8), 0x45563a, -0.05, 0.28, 0, 0, 0, 0, 0.3, 0.07, 0.26), p(kure(8), 0x63676a, -0.35, 0.08, -0.2, 0, 0, 0, 0.22, 0.14, 0.2)]);
        const kg = [sazlik, nilufer, taslar, sazlik];
        for (let i = 0; i < 32; i++) { const t = i % 4, m = new THREE.Mesh(kg[t], mPlastik); m.castShadow = t !== 1; grup.add(m); kiyi.push({ m, yon: (i >> 2) % 2 ? 1 : -1, su: t === 1 }); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); kiyiDk.offset.y = 0; suDk.offset.y = 0; sandal.visible = true;kayaKiyi.sifirla();
        for (const n of nesneler) birak(n); nesneler = []; O.elmasListe().length = 0;
        sandal.scale.setScalar(iki ? 1.5 : 1);      // iki kişilikte büyük (çift kişilik) kano
        kurekler.sol.visible = kurekler.sag.visible = iki;      // 1 kişilikte kürek oyuncunun elinde (FPS çift palalı kürek)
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
        const tekneEn = 0.44 * sandal.scale.x * Math.hypot(Math.cos(baslik), 5.1 * Math.sin(baslik));      // kano yarı eni 0.44, yarı boyu 2.25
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
        kayaKiyi.kaydir(adim);      // kıyı taşları dünyayla akar (oyun adım döndürmediği için şeridi kendisi kaydırır)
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
  return [kayak(), kano(), kosuIkili(), kayakIkili(), kano(true),
    ...[tankKur].flatMap(kur => kur(O, ORTAK))];
}
