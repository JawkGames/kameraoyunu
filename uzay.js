// Interactive Game — GÖKTAŞI VUR (1 kişi) ve UZAY DÜELLOSU (2 kişi), v5.154: dikey nişancı
// Gemi kendi yukarı uçar ve kendi ateş eder. Gövde yatışı = yana kayma (yatış oranında; dik durunca olduğu yerde kalır).
// Düşmanlar yukarıdan gelir; vurulanlardan güç çıkar: ikili atış, çapraz atış, hızlı atış, can. Can bitince oyun biter. Sonsuz, bölüm yok.
import { yuzeyDokulari } from "./asinma-dokulari.js";
import ortakKur from "./yeniOrtak.js";
export default function uzayKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, ufukDekor, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const SINIR = 46, AD = O.oyuncuAdlari;

  // v5.155: daha ayrıntılı, doygun renkli gemi (burun +z)
  function gemiYap(renk) {
    const g = new THREE.Group(), l = [], isik = [], cam = [], tahrik = new THREE.Group();
    if(renk?.oyuncu==null)renk=new THREE.Color(renk).lerp(new THREE.Color(0x787d82),.52).getHex();
    const BEYAZ = 0x8b9096, LACI = 0x3a3e44, KOYU = 0x1c1e21, ALTIN = 0x7f7150;      // gerçekçi: açık gri zırh, koyu panel, mat pirinç
    // Gövde: örülmüş savaş uçağı tipi füzelaj + renkli sırt omurgası + kabarcık kokpit (govdeOr)
    l.push(p(O.govde([{ z: -1.95, w: 0.34, h: 0.24, y: 0.3 }, { z: -1.0, w: 0.62, h: 0.38, y: 0.3 }, { z: 0.5, w: 0.56, h: 0.4, y: 0.34 }, { z: 1.6, w: 0.36, h: 0.28, y: 0.32 }, { z: 2.5, w: 0.12, h: 0.1, y: 0.3 }, { z: 2.9, w: 0.02, h: 0.02, y: 0.3 }], { n: 2.7 }), BEYAZ, 0, 0, 0));
    l.push(p(O.govde([{ z: -1.7, w: 0.1, h: 0.06, y: 0.68 }, { z: -0.6, w: 0.2, h: 0.1, y: 0.72 }, { z: 0.2, w: 0.16, h: 0.08, y: 0.72 }, { z: 0.5, w: 0.06, h: 0.04, y: 0.7 }], { n: 2.4, adim: 16, seg: 16 }), renk, 0, 0, 0));
    l.push(p(kure(12), ALTIN, 0, 0.3, 2.86, 0, 0, 0, 0.05, 0.05, 0.08));
    cam.push(p(O.govde([{ z: 0.35, w: 0.05, h: 0.04, y: 0.66 }, { z: 0.7, w: 0.27, h: 0.2, y: 0.68 }, { z: 1.1, w: 0.22, h: 0.15, y: 0.64 }, { z: 1.4, w: 0.04, h: 0.03, y: 0.58 }], { n: 2.2, adim: 16, seg: 20 }), 0x1b2a33, 0, 0, 0));      // kokpit camı
    const kanatGeo = sn => {      // delta kanat: aynalı şekil (negatif ölçek yok, normaller doğru kalır)
      const g = new THREE.ExtrudeGeometry(new THREE.Shape([[0.35, 0.7], [1.95, -0.35], [1.95, -1.0], [0.35, -1.15]].map(([x, z]) => new THREE.Vector2(x * sn, -z))), { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 });
      g.rotateX(-PI / 2); return g;
    };
    kutu(l, LACI, 0, 0.62, 0.05, 0.42, 0.06, 0.3);
    for (const sn of [-1, 1]) {
      l.push(p(kanatGeo(sn), renk, 0, 0.24, 0));      // ok kanat (delta)
      kutu(l, BEYAZ, sn * 1.92, 0.24, -0.6, 0.16, 0.36, 0.9);      // kanat ucu
      silL(l, KOYU, sn * 1.92, 0.3, 0.05, 0.06, 0.9, PI / 2, 0, 10);      // kanat topu
      kureL(isik, sn > 0 ? 0x3dffa8 : 0xff3d5a, sn * 1.92, 0.48, -0.6, 0.08, 0.08, 0.12, 10);
      kureL(l, BEYAZ, sn * 0.7, 0.24, -0.9, 0.3, 0.28, 0.95, 18);      // motor gövdesi
      silL(l, KOYU, sn * 0.7, 0.24, -1.75, 0.26, 0.4, PI / 2, 0, 20);
      l.push(p(O.simit(0.25, 0.05, PI * 2, 20), renk, sn * 0.7, 0.24, -1.95));
      kureL(isik, 0x6ff0ff, sn * 0.7, 0.24, -1.96, 0.19, 0.19, 0.05, 14);      // parlayan meme
      kutu(l, renk, sn * 0.42, 0.75, -1.25, 0.08, 0.6, 0.75, 0, 0, sn * 0.35);      // kuyruk kanadı
      for (let k = 0; k < 3; k++) kutu(l, LACI, sn * 0.36, 0.44, 0.9 - k * 0.3, 0.06, 0.03, 0.18);      // panel çizgileri
      // Kanatların katmanlı üst panelleri, hava girişleri ve türbin kuşakları.
      for (let j = 0; j < 3; j++) {
        const x = sn * (0.98 + 0.26 * j);
        kutu(l, LACI, x, 0.31, -0.45 - j * 0.12, 0.2, 0.02, 0.3, 0);
      }
      for (const z of [-1.63,-1.41,-1.18]) {
        l.push(p(O.simit(0.263,0.034,PI*2,18), z === -1.41 ? ALTIN : LACI, sn*0.7,0.245,z));
      }
      K.cevre.boruL(l, ALTIN, sn*0.31,0.68,0.36,sn*0.235,0.69,1.25,0.029);
      kureL(l, LACI, sn*0.71,0.45,-0.69,0.20,0.11,0.42,16);
      for (let j=0; j<5; j++) kutu(l,0x55595f,sn*0.71,0.554,-0.48-j*0.093,0.256,0.024,0.04);
      const al = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.4, 18), new THREE.MeshBasicMaterial({ color: 0xffa24b, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
      al.position.set(sn * 0.7, 0.24, -2.65); al.rotation.x = -PI / 2; tahrik.add(al);
    }
    g.userData.alev = tahrik;
    const panel=K.cevre.dogal.clone();Object.assign(panel,yuzeyDokulari(THREE,"denizCelik"),{roughness:.63,metalness:.46,bumpScale:.012});
    const shell=new THREE.Mesh(birlestir(l,true),panel);shell.castShadow=true;shell.receiveShadow=true;
    const uv=shell.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/24,uv.getY(i)/24);
    g.add(shell, ag(cam, false, O.mCam), ag(isik, false, O.mParlak), tahrik);
    return g;
  }
  // Uçan daire düşman
  function ufoYap() {
    const g = new THREE.Group(), l = [], cam = [], isik = [];
    for(let j=0;j<9;j++){const a=j*PI*2/9;kutu(l,j%2?0x686b70:0x464951,Math.sin(a)*1.06,.12,Math.cos(a)*1.06,.42,.12,.23,a);}
    l.push(p(kure(20), 0x5a5e66, 0, 0, 0, 0, 0, 0, 1.25, 0.3, 1.25));
    l.push(p(kure(16), 0x24262b, 0, -0.16, 0, 0, 0, 0, 0.7, 0.2, 0.7));
    cam.push(p(kure(16), 0x43616b, 0, 0.2, 0, 0, 0, 0, 0.58, 0.42, 0.58));
    for (const r of [0.62,1.18]) l.push(p(O.simit(r,0.055,PI*2,32),0x3b3e45,0,0.15,0,PI/2));
    for (let j=0; j<12; j++) {
      const a = j * PI / 6;
      kureL(isik, j%2 ? 0xbcc7c3 : 0x737e84, Math.sin(a)*0.86,0.238,Math.cos(a)*0.86,0.09,0.061,0.09);
    }
    for (let k = 0; k < 8; k++) { const a = k / 8 * PI * 2; kureL(isik, k % 2 ? 0xac6040 : 0xb3ac8f, Math.cos(a) * 1.02, 0.02, Math.sin(a) * 1.02, 0.11, 0.09, 0.11, 8); }
    g.add(K.cevre.kaportaAg(l), ag(cam, false, O.mCam), ag(isik, false, O.mParlak));
    return g;
  }
  // Güç simgesi: yumuşak parıltılı yuvarlak + içinde işaret (CanvasTexture sprite)
  const GUC = { ikili: { renk: "#4dd2ff" }, capraz: { renk: "#ffa53d" }, hizli: { renk: "#ffe14d" }, can: { renk: "#ff4d6d" } };
  function gucDoku(tur) {
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), r = GUC[tur].renk;
    const gr = x.createRadialGradient(64, 64, 10, 64, 64, 64); gr.addColorStop(0, r); gr.addColorStop(0.55, r + "cc"); gr.addColorStop(1, r + "00");
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    x.fillStyle = "#fff"; x.strokeStyle = "#fff"; x.lineWidth = 9; x.lineCap = "round"; x.lineJoin = "round";
    const ok = (x0, y0, x1, y1) => { x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); x.beginPath(); x.moveTo(x1 + Math.cos(a) * 8, y1 + Math.sin(a) * 8); x.lineTo(x1 + Math.cos(a + 2.4) * 16, y1 + Math.sin(a + 2.4) * 16); x.lineTo(x1 + Math.cos(a - 2.4) * 16, y1 + Math.sin(a - 2.4) * 16); x.fill(); };
    if (tur === "ikili") { ok(50, 96, 50, 40); ok(78, 96, 78, 40); }
    else if (tur === "capraz") { ok(64, 98, 64, 38); ok(60, 96, 34, 46); ok(68, 96, 94, 46); }
    else if (tur === "hizli") { x.beginPath(); x.moveTo(72, 26); x.lineTo(42, 70); x.lineTo(62, 70); x.lineTo(54, 104); x.lineTo(88, 56); x.lineTo(67, 56); x.closePath(); x.fill(); }
    else { x.beginPath(); x.moveTo(64, 100); x.bezierCurveTo(20, 70, 30, 30, 64, 52); x.bezierCurveTo(98, 30, 108, 70, 64, 100); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  let dokular = null;
  // v5.155 mermiler: bizimki sarımsı beyaz ince uzun lazer (çekirdek + yumuşak parıltı), düşmanınki kırmızı parlayan top
  const lazerG = new THREE.CylinderGeometry(0.06, 0.06, 1.5, 8).rotateX(PI / 2), lazerPG = new THREE.CylinderGeometry(0.17, 0.17, 1.8, 10).rotateX(PI / 2);
  const topG = new THREE.SphereGeometry(0.24, 14, 10);
  let parDoku = null;
  const parilti = () => { if (parDoku) return parDoku; const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.45)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); parDoku = new THREE.CanvasTexture(c); return parDoku; };

  let bulutsu, meteorlar;
  function uzayFonu() {
    if (!bulutsu) bulutsu = O.dokuYap(1024,1024,(c,w,h) => {
      c.fillStyle = "#060910";
      c.fillRect(0,0,w,h);
      c.globalCompositeOperation = "lighter";
      for (let i=0; i<220; i++) {
        const t = i / 220, x = 120 + 830*t + Math.sin(i*39)*56;
        const y = 280 + t*400 + Math.sin(12*t)*108 + Math.cos(i*17)*64;
        const r = 40 + (i*79)%142;
        const g = c.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0, i%3 ? "#646e9012" : "#415d6b19");
        g.addColorStop(1,"#00000000");
        c.fillStyle=g;
        c.fillRect(x-r,y-r,2*r,2*r);
      }
      for (let i=0;i<2700;i++) {
        const x = i*731.39%w, y = i*i*8.732%h;
        c.fillStyle=i%4 ? "#bddcff66" : "#fff0cb99";
        c.fillRect(x,y,1,1);
        if (i%67 === 0) {c.fillStyle="#d9e4ef99";c.fillRect(x,y,1.8,1.8);}
      }
    });
    const fon = new THREE.Mesh(new THREE.PlaneGeometry(485,360),
      new THREE.MeshBasicMaterial({map:bulutsu,toneMapped:false,fog:false}));
    fon.position.set(0,-86,132);
    fon.lookAt(0,18,-12);
    return fon;
  }

  function meteorYap(k) {
    const tas = new THREE.IcosahedronGeometry(1,4);
    const pos = tas.attributes.position, renk = [], v = new THREE.Vector3(), ton = new THREE.Color();
    const kraterler = Array.from({length:10},(_,j) =>
      new THREE.Vector3().setFromSphericalCoords(1, Math.acos((j-4.5)/5),2.4*j+k));
    for (let i=0; i<pos.count; i++) {
      v.fromBufferAttribute(pos,i);
      const d = Math.min(...kraterler.map(n => n.distanceTo(v)));
      const dalga = Math.sin(v.x*7+k)*Math.cos(v.z*8+v.y*5);
      const kenar = Math.exp(-Math.pow((d-0.30)/0.075,2));
      const r = 0.97 + dalga*0.1 + kenar*0.08 - Math.max(0,0.29-d)*0.84;
      pos.setXYZ(i,v.x*r,v.y*r,v.z*r);
      ton.set([0xa57c68,0x847086,0xa17356][k]).multiplyScalar(0.84+dalga*0.3+kenar*0.54);
      if (d<0.24) ton.lerp(new THREE.Color(0x341e39),0.82);
      if (d<0.139) ton.set(d<0.09 ? 0xffb329 : 0xf55524);
      ton.toArray(renk,renk.length);
    }
    tas.setAttribute("color",new THREE.Float32BufferAttribute(renk,3));
    tas.computeVertexNormals();
    const tasMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.91});
    O.triplanarPbrUygula?.(tasMat, { olcek: 0.7, ton: 0.22, puruz: 0.20, kabarti: 0.048, ao: 0, anahtar: "uzayTas" });
    return new THREE.Mesh(tas,tasMat);
  }

  function oyun(iki) {
    const XL = iki ? 12 : 9, UST = 50, ALT = -12;      // yana sınır, düşmanın doğduğu ve kaybolduğu z
    let grup, gemiler = [], dusman = [], mermi = [], dMermi = [], guc = [], yildiz, yildizP, enkaz = [], gecen, dogT, bitti, bitisT, bitirildi, mL = null;
    function dunya(g) {
      g.add(uzayFonu());
      const n = 230, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * 90; pos[i * 3 + 1] = -4 - Math.random() * 30; pos[i * 3 + 2] = ALT - 10 + Math.random() * (UST - ALT + 40); }
      yildizP = new THREE.BufferGeometry(); yildizP.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      yildiz = new THREE.Points(yildizP, new THREE.PointsMaterial({ color: 0xffffff, size: 0.10, sizeAttenuation: true, fog: false, transparent: true, opacity: 0.68 }));
      g.add(yildiz);
      const gz = K.cevre.gezegen("halkali",14); gz.scale.setScalar(1.32); gz.position.set(23,-23,77); g.add(gz);
      const disc=O.dokuYap(96,96,(c,w,h)=>{const a=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);a.addColorStop(0,"#fff5df");a.addColorStop(.19,"#ffbe76b0");a.addColorStop(.46,"#ee813130");a.addColorStop(1,"#d9730000");c.fillStyle=a;c.fillRect(0,0,w,h);});
      const gunes=new THREE.Sprite(new THREE.SpriteMaterial({map:disc,transparent:true,depthWrite:false,fog:false}));
      gunes.position.set(-32,-15,68);gunes.scale.set(10,10,1);g.add(gunes);
      for (const [r,w,renk] of [[15.8,.44,0x9e866d],[16.32,.33,0xc3a98d],[16.72,.67,0xa18c75],[17.54,1.34,0xbca892],[19.12,.48,0x917c67],[19.73,.94,0xbfaf9b],[20.88,.21,0x9e8d77]]) {
        const halka = new THREE.Mesh(new THREE.RingGeometry(r,r+w,72),
          new THREE.MeshBasicMaterial({color:renk,side:THREE.DoubleSide,fog:false,transparent:true,opacity:0.46}));
        halka.rotation.set(0.88,0.28,-0.4);
        gz.add(halka);
      }
      const ay = K.cevre.gezegen("dunya", 8);
      ay.position.set(39,-48,57); ay.rotation.z = 0.62; g.add(ay);
      enkaz = [];
      for (let i = 0; i < 16; i++) {
        const m = new THREE.Mesh(K.cevre.tasGeo, new THREE.MeshStandardMaterial({ color: [0x2c2b3a, 0x262a3c, 0x33302e][i % 3], roughness: 1, flatShading: true }));      // arka plan enkazı: koyu, uzakta (düşmanla karışmasın)
        const b = 1.2 + (i % 5) * 0.7; m.scale.set(b, b * 0.8, b * 1.2); m.position.set((i % 2 ? 1 : -1) * (XL + 10 + (i * 7) % 18), -26 - (i % 4) * 4, ALT + (i * 23) % (UST - ALT + 20));
        m.userData.dn = 0.2 + (i % 3) * 0.15; g.add(m); enkaz.push(m);
      }

    }
    // Düşman: tur "tas" (küçük göktaşı, 1 vuruş), "buyuk" (büyük göktaşı, 3 vuruş), "ufo" (zikzak + ateş, 2 vuruş)
    function dusmanAt() {
      const d = dusman.find(q => !q.canli && q.tur !== "ufo"), u = dusman.find(q => !q.canli && q.tur === "ufo");
      const zor = Math.min(1, gecen / 180), r = Math.random();
      let a;
      if (r < 0.12 + zor * 0.25 && u) a = u; else a = d; if (!a) return;
      a.canli = true; a.z = UST; a.x = (Math.random() * 2 - 1) * (XL - 1); a.t = Math.random() * 6; a.ox = a.x;
      if (a.tur === "ufo") { a.can = 2; a.r = 1.25; a.vz = -(4.5 + zor * 3); a.atesT = 1 + Math.random() * 1.5; a.puan = 50; }
      else { const buyuk = Math.random() < 0.2 + zor * 0.2; a.boy = buyuk ? 2 : 1; a.can = buyuk ? 3 : 1; a.r = buyuk ? 1.7 : 0.95; a.vz = -(buyuk ? 4 : 6.5 + Math.random() * 2) - zor * 4; a.vx = (Math.random() - 0.5) * 1.6; a.puan = buyuk ? 30 : 10; a.m.scale.set(a.r * (0.9 + Math.random() * 0.3), a.r * (0.8 + Math.random() * 0.3), a.r); a.dn = (Math.random() - 0.5) * 3; }
      a.m.visible = true; a.vur = 0;
    }
    function ates(s, i) {
      const at = (dx, aci) => { const m = mermi.find(q => q.t <= 0); if (!m) return; m.t = 1.6; m.x = s.x + dx; m.z = s.z + 1.9; m.vx = Math.sin(aci) * 30; m.vz = Math.cos(aci) * 30; m.sahip = i; m.m.rotation.y = aci; };
      if (s.cift) { at(-0.6, 0); at(0.6, 0); } else at(0, 0);
      if (s.capraz) { at(-0.3, -0.32); at(0.3, 0.32); }
      O.cal("lazerAtes", 0.22, 1 + (Math.random() - 0.5) * 0.12);
    }
    function gucAt(x, z, oran) {
      if (Math.random() > oran) return; const g = guc.find(q => !q.canli); if (!g) return;
      const sec = Math.random(); let tur = sec < 0.33 ? "ikili" : sec < 0.62 ? "capraz" : sec < 0.82 ? "hizli" : "can";
      if (tur === "can" && gemiler.every(s => s.can >= 5)) tur = "ikili";
      g.canli = true; g.tur = tur; g.x = x; g.z = z; g.m.material.map = dokular[tur]; g.m.material.needsUpdate = true; g.m.visible = true;
    }
    function gucAl(s, i, tur) {
      O.cal("uzayGuc", 0.75, tur === "can" ? 1.12 : 1.0); O.parAt(s.x, 0.8, s.z, 14, parseInt(GUC[tur].renk.slice(1), 16), 5, 0.12);
      if (tur === "can") { s.can = Math.min(5, s.can + 1); yazi("❤️ " + T("+1 can!")); return; }
      if (tur === "ikili") s.cift = true; else if (tur === "capraz") s.capraz = true; else s.hizliT = 12;
      s.gucler = s.gucler.filter(q => q !== tur); if (tur !== "hizli") s.gucler.push(tur);
      yazi(tur === "ikili" ? "2× " + T("İkili atış!") : tur === "capraz" ? "🔱 " + T("Çapraz atış!") : "⚡ " + T("Hızlı atış!"));
    }
    let yaziT = 0;
    function yazi(y) { yaziT = 1.6; hud(y); }
    function vuruldu(s, i) {
      if (s.korT > 0 || s.can <= 0) return;
      s.can--; s.korT = 2.2; O.cal("uzayHasar", 0.7); O.parAt(s.x, 0.8, s.z, 18, 0xff8a3d, 6, 0.14);
      const son = s.gucler.pop(); if (son === "ikili") s.cift = false; else if (son === "capraz") s.capraz = false; s.hizliT = 0;      // vurulunca son alınan güç gider
      if (s.can <= 0) { O.cal("patlama", 0.7); O.parAt(s.x, 0.8, s.z, 40, 0xffb13d, 9, 0.2); }
    }
    function yaz() {
      if (yaziT > 0) return;
      const g = s => (s.cift ? "2×" : "") + (s.capraz ? "🔱" : "") + (s.hizliT > 0 ? "⚡" : "");
      if (iki) { O.solYaz(AD[0] + " ⭐ " + gemiler[0].puan + " " + "❤️".repeat(Math.max(0, gemiler[0].can))); O.sagYaz(AD[1] + " ⭐ " + gemiler[1].puan + " " + "❤️".repeat(Math.max(0, gemiler[1].can))); hud(g(gemiler[0]) + "  " + g(gemiler[1])); }
      else hud("⭐ " + gemiler[0].puan + "   " + "❤️".repeat(Math.max(0, gemiler[0].can)) + "   " + g(gemiler[0]));
    }
    function sahne_(dt) {
      const zm = O.zaman(), kay = 9;      // ileri uçuş hissi: yıldızlar ve enkaz aşağı akar
      const pa = yildizP.attributes.position, ar = pa.array;
      for (let i = 2; i < ar.length; i += 3) { ar[i] -= kay * 1.6 * dt; if (ar[i] < ALT - 10) ar[i] += UST - ALT + 40; }
      pa.needsUpdate = true;
      enkaz.forEach(m => { m.position.z -= kay * 0.7 * dt; if (m.position.z < ALT - 15) m.position.z += UST - ALT + 35; m.rotation.y += m.userData.dn * dt; });
      gemiler.forEach((s, i) => {
        s.g.visible = s.can > 0 && (s.korT <= 0 || Math.floor(zm * 12) % 2 === 0);
        s.g.position.set(s.x, 0.5 + Math.sin(zm * 2 + i) * 0.08, s.z); s.g.rotation.set(0, 0, -s.vx * 0.045);      // kayarken o yana yatar
        for (const a of s.g.userData.alev.children) a.scale.set(1, 0.85 + Math.sin(zm * 30 + i) * 0.15, 1);
      });
      dusman.forEach(a => { if (!a.canli) { a.m.visible = false; return; } a.m.position.set(a.x, 0.6, a.z); if (a.tur === "ufo") a.m.rotation.y += 2.5 * dt; else { a.m.rotation.y += a.dn * dt; a.m.rotation.x += a.dn * 0.5 * dt; } });
      mermi.forEach(m => { m.m.visible = m.t > 0; m.m.position.set(m.x, 0.7, m.z); });
      dMermi.forEach(m => { m.m.visible = m.t > 0; m.m.position.set(m.x, 0.7, m.z); });
      guc.forEach(g => { g.m.visible = g.canli; if (g.canli) { g.m.position.set(g.x, 1.0 + Math.sin(zm * 4 + g.x) * 0.2, g.z); const sc = 1.7 + Math.sin(zm * 6) * 0.15; g.m.scale.set(sc, sc, 1); } });
      const ox = iki ? 0 : gemiler[0].x * 0.45;
      if (iki) { O.hPoz.set(0, 21, -15); O.hBak.set(0, 0, 15); }
      else { O.hPoz.set(ox, 16, -11.5); O.hBak.set(ox, 0, 13); }
    }
    function bitis() {
      bitti = true; bitisT = 0; O.sesDongu("uzayMotor", 0); O.sesDongu("ufoSes", 0); O.cal("sureBitti", 0.8);
    }
    return {
      id: iki ? "uzay2" : "uzay", esi: iki ? "uzay" : undefined, ad: iki ? "Uzay Düellosu" : "Göktaşı Vur", ikiKisi: iki, elSerbest: true,
      ipucu: iki ? "Gemileriniz kendi uçar ve kendi ateş eder. Yatarak sağa sola kayın, düşmanları vurun, güçleri toplayın. Canınız bitince oyun biter; çok puan alan kazanır" : "Gemi kendi uçar ve kendi ateş eder. Sağa yatınca sağa, sola yatınca sola kayar; ne kadar yatarsan o kadar hızlı. Düşmanları vur, çıkan güçleri topla: ikili atış, çapraz atış, hızlı atış ve can. Canın bitince oyun biter",
      ogretici: [
        { tr: "Sağa yatınca gemi sağa kayar", a: { lu: -0.2, ll: -0.15, ru: 0.2, rl: 0.15 }, b: { lu: -0.2, ll: -0.15, ru: 0.2, rl: 0.15, egim: 0.3 }, efekt: "🚀➡️", sonuc: "Ne kadar yatarsan o kadar hızlı kayar" },
        { tr: "Sola yatınca gemi sola kayar", a: { lu: -0.2, ll: -0.15, ru: 0.2, rl: 0.15 }, b: { lu: -0.2, ll: -0.15, ru: 0.2, rl: 0.15, egim: -0.3 }, efekt: "⬅️🚀", sonuc: "Dik durunca olduğu yerde kalır" },
        { tr: "Gemi kendi ateş eder: düşmanları vur", a: PZ.duz, b: PZ.duz, efekt: "🔫💥", sonuc: "Düşman mermilerinden kaç" },
        { tr: "Çıkan güçleri topla", a: PZ.duz, b: PZ.yukari, efekt: "⭐❤️", sonuc: iki ? "Çok puan alan kazanır" : "İkili atış, çapraz atış, hızlı atış ve can" }
      ],
      kur() {
        if (!dokular) dokular = { ikili: gucDoku("ikili"), capraz: gucDoku("capraz"), hizli: gucDoku("hizli"), can: gucDoku("can") };
        const mLc = new THREE.MeshBasicMaterial({ color: 0xfffbe6, fog: false }), mLp = new THREE.MeshBasicMaterial({ color: 0xffd25a, fog: false, transparent: true, opacity: 0.38, depthWrite: false, blending: THREE.AdditiveBlending });
        const mDm = new THREE.MeshBasicMaterial({ color: 0xff5040, fog: false }), mDp = new THREE.SpriteMaterial({ map: parilti(), color: 0xff3020, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
        grup = grupYap(); dunya(grup); gemiler = []; const n = iki ? 2 : 1;
        for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = gemiYap(iki ? O.boya(i) : 0xb30037); grup.add(s.g); gemiler.push(s); }
        dusman = [];
        if (!meteorlar) meteorlar = [0,1,2].map(meteorYap);
        for (let i = 0; i < 26; i++) { const m = meteorlar[i%3].clone(); m.castShadow = true; m.visible = false; grup.add(m); dusman.push({ m, tur: "tas", canli: false }); }
        for (let i = 0; i < 8; i++) { const m = ufoYap(); m.visible = false; grup.add(m); dusman.push({ m, tur: "ufo", canli: false }); }
        mermi = []; for (let i = 0; i < 90; i++) { const m = new THREE.Group(); m.add(new THREE.Mesh(lazerG, mLc), new THREE.Mesh(lazerPG, mLp)); m.visible = false; grup.add(m); mermi.push({ m, t: 0, x: 0, z: 0, vx: 0, vz: 0, sahip: 0 }); }
        dMermi = []; for (let i = 0; i < 30; i++) { const m = new THREE.Group(), sp = new THREE.Sprite(mDp); sp.scale.setScalar(1.3); m.add(new THREE.Mesh(topG, mDm), sp); m.visible = false; grup.add(m); dMermi.push({ m, t: 0, x: 0, z: 0, vx: 0, vz: 0 }); }
        guc = []; for (let i = 0; i < 6; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dokular.ikili, transparent: true, depthWrite: false, fog: false })); m.visible = false; grup.add(m); guc.push({ m, canli: false, x: 0, z: 0, tur: "ikili" }); }
      },
      ac() {
        grup.visible = true; O.oyuncular().forEach(k => { k.kok.visible = false; }); O.zeminGoster(false); hudSifirla();
        gemiler.forEach((s, i) => Object.assign(s, { x: iki ? (i ? -5 : 5) : 0, z: 0, vx: 0, yatH: 0, kamT: 0, can: 3, korT: 1.5, atT: 0, puan: 0, cift: false, capraz: false, hizliT: 0, gucler: [], tusX: 0 }));
        dusman.forEach(a => { a.canli = false; a.m.visible = false; }); mermi.forEach(m => { m.t = 0; }); dMermi.forEach(m => { m.t = 0; }); guc.forEach(g => { g.canli = false; });
        gecen = 0; dogT = 1.2; bitti = false; bitirildi = false; bitisT = 0; yaziT = 0; O.fov(62); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("uzayMotor", 0); O.sesDongu("ufoSes", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) {
            bitirildi = true;
            if (iki) { const p0 = gemiler[0].puan, p1 = gemiler[1].puan, k = p0 === p1 ? -1 : p0 > p1 ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "⭐ " + p0 + "  •  ⭐ " + p1 }); }
            else O.bitir(gemiler[0].puan, { baslik: T("Gemi battı!"), satir: "⭐ " + gemiler[0].puan });
          }
          return 0;
        }
        gecen += dt; if (yaziT > 0) yaziT -= dt;
        const t = O.tus;
        gemiler.forEach((s, i) => {
          if (s.can <= 0) return;
          s.korT = Math.max(0, s.korT - dt); s.hizliT = Math.max(0, s.hizliT - dt); s.kamT -= dt;
          const tusX = iki ? (i === 0 ? Number(!!t.d) - Number(!!t.a) : Number(!!t.ArrowRight) - Number(!!t.ArrowLeft)) : Number(!!(t.ArrowRight || t.d)) - Number(!!(t.ArrowLeft || t.a));
          const yat = tusX || (O.kameraKontrol() && s.kamT > 0 ? s.yatH : 0);      // ekranda sağa yat = sağa kay (kamera geriden bakar: ekranın sağı -x)
          s.vx += (-yat * 15 - s.vx) * us(dt, 7);
          s.x = sinirla(s.x + s.vx * dt, -XL, XL); if (Math.abs(s.x) >= XL) s.vx *= 0.5;
          s.atT -= dt; if (s.atT <= 0) { s.atT = s.hizliT > 0 ? 0.14 : 0.26; ates(s, i); }
        });
        if (iki && gemiler.every(s => s.can > 0)) { const a = gemiler[0], b = gemiler[1], d = b.x - a.x; if (Math.abs(d) < 2.6) { const it = (2.6 - Math.abs(d)) / 2 * (Math.sign(d) || 1); a.x -= it; b.x += it; } }
        // düşman doğumu: zamanla sıklaşır
        dogT -= dt * O.Z().yogun; if (dogT <= 0) { dusmanAt(); if (iki && Math.random() < 0.5) dusmanAt(); dogT = Math.max(0.38, 1.25 - gecen * 0.006) * (0.75 + Math.random() * 0.5); }
        mermi.forEach(m => {
          if (m.t <= 0) return; m.t -= dt; m.x += m.vx * dt; m.z += m.vz * dt; if (m.z > UST + 4) { m.t = 0; return; }
          for (const a of dusman) {
            if (!a.canli || (m.x - a.x) ** 2 + (m.z - a.z) ** 2 > (a.r + 0.35) ** 2) continue;
            m.t = 0; a.can--; a.vur = 0.08;
            if (a.can <= 0) {
              a.canli = false; gemiler[m.sahip].puan += a.puan;
              O.cal(a.tur === "ufo" ? "patlama" : "goktasiKir", a.tur === "ufo" ? 0.45 : 0.55, a.boy === 2 ? 0.92 : 1.15);
              O.parAt(a.x, 0.7, a.z, a.tur === "ufo" || a.boy === 2 ? 24 : 12, a.tur === "ufo" ? 0x8ff3ff : 0xc9b8a4, 6, 0.14);
              gucAt(a.x, a.z, a.tur === "ufo" ? 0.35 : a.boy === 2 ? 0.3 : 0.08);
            } else O.parAt(m.x, 0.7, m.z, 4, 0xffffff, 3, 0.08);
            break;
          }
        });
        dusman.forEach(a => {
          if (!a.canli) return; a.t += dt;
          if (a.tur === "ufo") {
            a.z += a.vz * dt * O.Z().hiz; a.x = sinirla(a.ox + Math.sin(a.t * 1.6) * 3.2, -XL, XL);
            a.atesT -= dt; const hedef = gemiler.filter(s => s.can > 0).sort((p_, q) => Math.abs(p_.x - a.x) - Math.abs(q.x - a.x))[0];
            if (a.atesT <= 0 && hedef && a.z > 6) { a.atesT = Math.max(1.1, 2.4 - gecen * 0.006); const m = dMermi.find(q => q.t <= 0); if (m) { const dx = hedef.x - a.x, dz = hedef.z - a.z, d = Math.hypot(dx, dz) || 1, v = 9 + Math.min(4, gecen * 0.02); m.t = 6; m.x = a.x; m.z = a.z - 1; m.vx = dx / d * v; m.vz = dz / d * v; O.cal("ufoAtes", 0.55, 0.95 + Math.random() * 0.12); } }
          } else { a.z += a.vz * dt * O.Z().hiz; a.x += a.vx * dt; if (Math.abs(a.x) > XL + 1) a.vx = -a.vx; }
          if (a.z < ALT) { a.canli = false; return; }
          gemiler.forEach((s, i) => { if (a.canli && s.can > 0 && s.korT <= 0 && (s.x - a.x) ** 2 + (s.z - a.z) ** 2 < (a.r + 0.9) ** 2) { a.canli = false; O.parAt(a.x, 0.7, a.z, 14, 0xc9b8a4, 5, 0.12); vuruldu(s, i); } });
        });
        dMermi.forEach(m => {
          if (m.t <= 0) return; m.t -= dt; m.x += m.vx * dt; m.z += m.vz * dt; if (m.z < ALT || Math.abs(m.x) > XL + 6) { m.t = 0; return; }
          gemiler.forEach((s, i) => { if (m.t > 0 && s.can > 0 && s.korT <= 0 && (s.x - m.x) ** 2 + (s.z - m.z) ** 2 < 0.9) { m.t = 0; vuruldu(s, i); } });
        });
        guc.forEach(g => {
          if (!g.canli) return; g.z -= 5 * dt; if (g.z < ALT) { g.canli = false; return; }
          gemiler.forEach((s, i) => { if (g.canli && s.can > 0 && (s.x - g.x) ** 2 + (s.z - g.z) ** 2 < 2.0 ** 2) { g.canli = false; gucAl(s, i, g.tur); } });
        });
        O.sesDongu("uzayMotor", 0.12, 0.9 + Math.abs(gemiler[0].vx) * 0.02);
        O.sesDongu("ufoSes", dusman.some(a => a.canli && a.tur === "ufo") ? 0.24 : 0, 1.0);
        if (gemiler.every(s => s.can <= 0)) bitis();
        sahne_(dt); if (!bitti) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(gemiler[i], H, dt || 0.033); }); }
        else girdiOku(gemiler[0], P, dt || 0.033);
      },
      onizle() {
        this.ac(); gemiler.forEach(s => s.korT = 0); const a = gemiler[0]; a.x = 1.5; a.cift = true; a.puan = 340;
        const tas = dusman.filter(q => q.tur !== "ufo"), ufo = dusman.filter(q => q.tur === "ufo");
        [[-4, 22], [3, 30], [7, 18], [-7, 34], [0, 40]].forEach(([x, z], k) => { const q = tas[k]; q.canli = true; q.x = x; q.z = z; q.r = k % 2 ? 1.7 : 0.95; q.boy = k % 2 ? 2 : 1; q.m.scale.setScalar(q.r); q.dn = 1; q.m.visible = true; });
        [[-1, 26], [5, 36]].forEach(([x, z], k) => { const q = ufo[k]; q.canli = true; q.x = x; q.z = z; q.r = 1.25; q.m.visible = true; });
        mermi.slice(0, 6).forEach((m, k) => { m.t = 1; m.x = 1.5 + (k % 2 ? 0.6 : -0.6); m.z = 4 + Math.floor(k / 2) * 5; m.vx = 0; m.vz = 30; m.sahip = 0; });
        const g = guc[0]; g.canli = true; g.tur = "capraz"; g.x = -3; g.z = 12; g.m.material.map = dokular.capraz;
        if (iki) { gemiler[1].x = -6; gemiler[1].puan = 210; }
        sahne_(0.05); yaz();
        if (!iki) { O.hPoz.set(1.5, 10.8, -8.6); O.hBak.set(1.5, 0, 6); } else { O.hPoz.set(0, 14, -9); O.hBak.set(0, 0, 10); }      // kart resmi: gemi yakın
      }
    };
  }
  return [oyun(false), oyun(true)];
}
