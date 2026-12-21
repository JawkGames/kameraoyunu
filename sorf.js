// Interactive Game — DALGA SÖRFÜ (1 kişi) ve SÖRF YARIŞI (2 kişi)
// Sonsuz dalgalarda sörf tahtasıyla kay. Tahta kendi gider; gövdeni sağa sola yatırarak yön ver. Ellerini hızla kaldır: zıpla.
// Kayaların, köpekbalığı yüzgeçlerinin ve şamandıraların üstünden atla, istiridyeleri topla. 2 kişi: tek ortak geniş pist, ikisi de her yerde serbest, süre bitince çok puan alan kazanır.
import { kiyisalSu } from "./tekne.js";
import ortakKur from "./yeniOrtak.js";
export default function sorfKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, cevre, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const AD = O.oyuncuAdlari, SLOT = 26;
  const tohum = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  const tahtaMatBellek = new Map();
  function tahtaMalzeme(renk) {
    if (tahtaMatBellek.has(renk)) return tahtaMatBellek.get(renk);
    const baz = new THREE.Color(renk);
    const hsl = {}; baz.getHSL(hsl);
    const tint = new THREE.Color().setHSL(hsl.h, Math.min(hsl.s, 0.46), Math.min(Math.max(hsl.l, 0.24), 0.42));
    const koyu = tint.clone().multiplyScalar(0.58);
    const tintCss = "#" + tint.getHexString(), koyuCss = "#" + koyu.getHexString();
    const rng = tohum((renk ^ 0x5f3759df) >>> 0);
    // 512x1024 prosedürel PBR sörf tahtası dokusu: fiberglass örgü, sedir stringer, resin-tint şerit, balmumu, EVA tail pad
    const map = O.dokuYap(512, 1024, (c, w, h) => {
      c.fillStyle = "#ebe4d6"; c.fillRect(0, 0, w, h);
      // İnce fiberglass kumaş dokusu
      c.strokeStyle = "rgba(130,122,108,0.09)"; c.lineWidth = 1;
      for (let y = 0; y < h; y += 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      for (let x = 0; x < w; x += 6) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
      // Yan rail resin-tint bantları (yetişkin sörf tahtası estetiği)
      const gL = c.createLinearGradient(0, 0, w * 0.28, 0);
      gL.addColorStop(0, koyuCss); gL.addColorStop(0.55, tintCss); gL.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = gL; c.fillRect(0, 0, w * 0.28, h);
      const gR = c.createLinearGradient(w, 0, w * 0.72, 0);
      gR.addColorStop(0, koyuCss); gR.addColorStop(0.55, tintCss); gR.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = gR; c.fillRect(w * 0.72, 0, w * 0.28, h);
      // Burun (v=1 -> y=0) eğik yarış şeritleri (FPS görünümde doğrudan görünür)
      c.save();
      c.fillStyle = tintCss;
      c.beginPath(); c.moveTo(0, h * 0.14); c.lineTo(w, h * 0.21); c.lineTo(w, h * 0.29); c.lineTo(0, h * 0.22); c.closePath(); c.fill();
      c.fillStyle = koyuCss;
      c.beginPath(); c.moveTo(0, h * 0.228); c.lineTo(w, h * 0.298); c.lineTo(w, h * 0.312); c.lineTo(0, h * 0.242); c.closePath(); c.fill();
      c.fillStyle = "#d9cdb6";
      c.beginPath(); c.moveTo(0, h * 0.246); c.lineTo(w, h * 0.316); c.lineTo(w, h * 0.326); c.lineTo(0, h * 0.256); c.closePath(); c.fill();
      c.restore();
      // Orta sedir ahşap stringer (gerçek sörf tahtası omurgası)
      const sx = w * 0.5, sw = 12;
      c.fillStyle = "#5c3b22"; c.fillRect(sx - sw / 2, 0, sw, h);
      c.fillStyle = "#7a5233"; c.fillRect(sx - sw * 0.3, 0, sw * 0.6, h);
      c.fillStyle = "rgba(35,20,10,0.45)"; c.fillRect(sx - sw / 2, 0, 1.5, h); c.fillRect(sx + sw / 2 - 1.5, 0, 1.5, h);
      for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(45,26,12,${0.12 + rng() * 0.18})`; c.fillRect(sx - sw * 0.4 + rng() * sw * 0.8, rng() * h, 1.2, 24 + rng() * 60); }
      // Burun üstü minimal shaper amblemi (FPS'te net okunur)
      c.save(); c.translate(w * 0.5, h * 0.365);
      c.strokeStyle = koyuCss; c.lineWidth = 3;
      c.beginPath(); c.arc(0, 0, 26, 0, PI * 2); c.stroke();
      c.beginPath(); c.moveTo(-18, 4); c.quadraticCurveTo(-6, -14, 0, 2); c.quadraticCurveTo(8, 16, 18, -4); c.stroke();
      c.restore();
      // Gerçekçi sörf balmumu (wax) dokusu — ayakta durulan orta-ön bölge
      for (let i = 0; i < 420; i++) {
        const wx = w * (0.16 + rng() * 0.68), wy = h * (0.28 + rng() * 0.44);
        const rx = 5 + rng() * 14, ry = 4 + rng() * 10;
        c.fillStyle = `rgba(248,244,234,${0.05 + rng() * 0.11})`;
        c.beginPath(); c.ellipse(wx, wy, rx, ry, rng() * PI, 0, PI * 2); c.fill();
      }
      // Kuyruk EVA köpük traction pad (v=0 -> y=h)
      const py0 = h * 0.69, py1 = h * 0.93, px0 = w * 0.15, px1 = w * 0.85;
      c.fillStyle = "#1d2125";
      c.beginPath(); c.moveTo(px0 + 18, py0); c.lineTo(px1 - 18, py0); c.lineTo(px1 - 36, py1); c.lineTo(px0 + 36, py1); c.closePath(); c.fill();
      // Elmas oluk deseni
      c.strokeStyle = "#2f353b"; c.lineWidth = 2;
      c.save(); c.beginPath(); c.moveTo(px0 + 18, py0); c.lineTo(px1 - 18, py0); c.lineTo(px1 - 36, py1); c.lineTo(px0 + 36, py1); c.closePath(); c.clip();
      for (let d = -h; d < w + h; d += 18) {
        c.beginPath(); c.moveTo(d, py0); c.lineTo(d + (py1 - py0), py1); c.stroke();
        c.beginPath(); c.moveTo(d, py1); c.lineTo(d + (py1 - py0), py0); c.stroke();
      }
      // Orta kemer şeridi
      c.fillStyle = "#262b30"; c.fillRect(w * 0.47, py0 + 8, w * 0.06, py1 - py0 - 16);
      c.restore();
    }, 1, 1);
    const rough = O.dokuYap(256, 512, (c, w, h) => {
      c.fillStyle = "#303030"; c.fillRect(0, 0, w, h); // parlak epoksi reçine (~0.19)
      for (let i = 0; i < 240; i++) {
        c.fillStyle = `rgba(165,165,165,${0.12 + rng() * 0.22})`;
        c.beginPath(); c.arc(w * (0.16 + rng() * 0.68), h * (0.28 + rng() * 0.44), 3 + rng() * 7, 0, PI * 2); c.fill();
      }
      c.fillStyle = "#dcdcdc"; c.fillRect(w * 0.14, h * 0.69, w * 0.72, h * 0.25); // mat EVA pad (~0.86)
    }, 1, 1);
    const bump = O.dokuYap(256, 512, (c, w, h) => {
      c.fillStyle = "#808080"; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 280; i++) {
        c.fillStyle = `rgba(235,235,235,${0.15 + rng() * 0.25})`;
        c.beginPath(); c.arc(w * (0.16 + rng() * 0.68), h * (0.28 + rng() * 0.44), 2 + rng() * 5, 0, PI * 2); c.fill();
      }
      c.strokeStyle = "#303030"; c.lineWidth = 2;
      for (let d = -h; d < w + h; d += 10) {
        c.beginPath(); c.moveTo(d, h * 0.69); c.lineTo(d + h * 0.25, h * 0.94); c.stroke();
        c.beginPath(); c.moveTo(d, h * 0.94); c.lineTo(d + h * 0.25, h * 0.69); c.stroke();
      }
    }, 1, 1);
    O.kaliteDokuKaydet?.(map); O.kaliteDokuKaydet?.(rough); O.kaliteDokuKaydet?.(bump);
    const mat = new THREE.MeshPhysicalMaterial({
      map, roughnessMap: rough, bumpMap: bump, bumpScale: 0.016,
      roughness: 1.0, metalness: 0.02, clearcoat: 0.88, clearcoatRoughness: 0.12, envMapIntensity: 1.15
    });
    tahtaMatBellek.set(renk, mat);
    return mat;
  }

  function tahtaYap(renk) {
    const g = new THREE.Group();
    const ist = [
      { z: -1.56, w: 0.22, h: 0.032, y: 0.145, n: 2.3 },
      { z: -1.36, w: 0.42, h: 0.048, y: 0.135, n: 2.5 },
      { z: -0.68, w: 0.56, h: 0.068, y: 0.130, n: 2.6 },
      { z:  0.22, w: 0.58, h: 0.072, y: 0.136, n: 2.6 },
      { z:  0.96, w: 0.47, h: 0.060, y: 0.168, n: 2.5 },
      { z:  1.42, w: 0.25, h: 0.044, y: 0.215, n: 2.3 },
      { z:  1.65, w: 0.06, h: 0.024, y: 0.255, n: 2.1 },
      { z:  1.70, w: 0.005, h: 0.005, y: 0.264, n: 2.0 }
    ];
    const geo = O.govde(ist, { n: 2.5, seg: 28, adim: 32, alt: 0.72 });
    // Üstten düzlemsel UV: u = en (-0.58..0.58 -> 0..1), v = boy (kuyruk -1.56 -> 0, burun +1.70 -> 1)
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, sinirla(pos.getX(i) / 1.16 + 0.5, 0, 1), sinirla((pos.getZ(i) + 1.56) / 3.26, 0, 1));
    }
    uv.needsUpdate = true;
    const govde = new THREE.Mesh(geo, tahtaMalzeme(renk));
    govde.castShadow = true; govde.receiveShadow = true;
    g.add(govde);
    // Alt 3 thruster yüzgeci + kuyruk leash halkası
    const ek = [];
    for (const [fx, fz, fh] of [[-0.22, -0.96, 0.24], [0.22, -0.96, 0.24], [0, -1.26, 0.27]]) {
      const f = new THREE.ConeGeometry(0.11, fh, 10, 4);
      const fv = f.attributes.position;
      for (let i = 0; i < fv.count; i++) { const t = fv.getY(i) / fh + 0.5; fv.setXYZ(i, fv.getX(i) * 0.22, fv.getY(i), fv.getZ(i) * 1.15 - 0.10 * t); }
      f.computeVertexNormals();
      ek.push(p(f, 0x1e252c, fx, 0.01, fz, PI, 0, fx * 0.22));
    }
    ek.push(p(O.simit(0.05, 0.012, PI, 12), 0x262c32, 0, 0.18, -1.42, PI / 2, 0, PI));
    g.add(ag(ek, false, O.mPlastik));
    return g;
  }
  function slotYap() {
    const g = new THREE.Group(), a = [], b = [], c = [], d = [];
    cevre.kayaL(a,0,0,1.15,0,false);
    for(let i=0;i<19;i++){const n=i*2.39,r=.91+i%4*.19;kureL(a,0xadbfc0,Math.sin(n)*r,.022,Math.cos(n)*r,.1+i%3*.1,.015,.045,6);}
    l_fin(b);
    c.push(p(new THREE.LatheGeometry([[.07,.08],[.29,.11],[.4,.24],[.39,.43],[.27,.62],[.15,.77],[.13,1.02],[.062,1.05]].map(q=>new THREE.Vector2(...q)),18),0xa94b38));
    silL(c, 0xc7bca4,0,.46,0,.398,.13,0,0,18);silL(c,0x4d5556,0,.83,0,.15,.058,0,0,10);kureL(c,0xd7ad65,0,1.08,0,.074,.07,.074,8);
    
    const ms = [a, b, c].map(q => { const m = ag(q,false,cevre.dogal); m.visible = false; g.add(m); return m; });
    const el = O.elmasYap(1.375); el.position.y = 1.2; el.visible = false; g.add(el); ms.push(el);
    g.userData.ms = ms; return g;
  }
  function l_fin(l) {
    const fin=new THREE.ConeGeometry(0.62,1.42,22,10);
    const v=fin.attributes.position;
    for(let i=0;i<v.count;i++){
      const t=v.getY(i)/1.42+0.5;
      v.setXYZ(i,v.getX(i)*0.38,v.getY(i),v.getZ(i)*1.35-0.68*t*t);
    }
    fin.computeVertexNormals();
    l.push(p(fin,0x2c3b42,0,0.69,0));
    kureL(l,0x60737d,0,0.01,0,0.56,0.19,1.36,20);
    for(let i=0;i<16;i++) kureL(l,0xa4b9bc,Math.cos(i*2.4)*0.62,0.027,Math.sin(i*2.4)*1.42,0.11,0.018,0.17,6);
  }
  function palmYap(i) {
    const g = new THREE.Group(), l = [];
    // Ağacın çevresindeki kumluk, çakıl ve kıyı bitkileri aynı nesneyle kayar.
    const rot=.72*Math.sin(i*2.13);
    l.push(p(kure(16),0x988572,0,-.24,0,0,rot,0,3.25,.51,5.12));
    l.push(p(kure(16),0xb8a587,-.19,-.17,.33,0,rot+.15,0,2.81,.52,4.66));
    l.push(p(cevre.tasGeo, 0xa19d89, -1.1, 0.16, 0.85, 0.12, 0.47, 0, 0.53, 0.28, 0.61));
    cevre.cayirL(l, 0.76, 1.7, 0.66); cevre.cayirL(l, -0.9, -1.6, 0.56);
    const m = new THREE.Mesh(cevre.palmiyeGeo(), cevre.dogal);
    m.position.set(Math.sin(i)*.65,.24,Math.cos(i*.8)*1.7);m.rotation.y=i*2.21;m.scale.setScalar(1.2+(i%3)*.14);m.castShadow=true;
    cevre.kayaL(l,-.76+Math.sin(i)*.55,-.47,.67+(i%3)*.14,-.16,false);
    g.add(ag(l,false,cevre.dogal));
    if(i%3!==1)g.add(m);
    return g;
  }

  // Dış hat üzerinde kırılan dalga: fizik yoluna değmez, köpük ve camgöbeği sırt tek mesh.
  let dalgaModel;
  function kirilanDalga(){
    if(dalgaModel)return dalgaModel;
    const P=[],UV=[],C=[],I=[],c=new THREE.Color(),U=23,V=12;
    for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){
      const u=i/U,v=j/V, puf=Math.sin(u*PI)**1.65, h=1.7*puf*(.87+.13*Math.cos(u*12.6));
      const a=v*2.78, y=(1-Math.cos(a))*.85*h;
      const x=-.48*v-Math.sin(a)*.91*h+y*.33;
      P.push(x,y-.19,(u-.5)*12+v*.7);UV.push(u*2.88,v*.45);
      c.set(v>.83?0xc5ddd0:v>.64?0x72a69e:v>.3?0x2c7972:0x335259).multiplyScalar(.88+.145*Math.sin(u*22+v*7)+.1*puf).toArray(C,C.length);
      if(i<U&&j<V){const k=i*(V+1)+j;I.push(k,k+1,k+V+1,k+V+1,k+1,k+V+2);}
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();
    const {map}=kiyisalSu(O,1,1);
    const mat=new THREE.MeshStandardMaterial({ vertexColors:true,bumpMap:map,bumpScale:.082,side:THREE.DoubleSide,roughness:.48,metalness:.08,envMapIntensity:.39 });
    return dalgaModel={g,mat};
  }

  function oyun(iki) {
    let grup, ks = [], kamB = [kamYeni(), kamYeni()], sure, bitti, bitisT, bitirildi, su, ort, kirilmalar=[];
    // alan (eskisinden %25 dar). 2 kişi (v5.170): tek ortak geniş pist (ALAN), ikisi de her yerde serbest; engeller, elmaslar ve su ortak.
    // Soldaki kişi (Ponçik) ekranın solunda başlar: kamera +z'ye baktığı için sol = +x
    const SERIT = iki ? 8.6 : 6.75, ALAN = iki ? SERIT * 2 : SERIT, SU_EK = 10;
    const kaynak = s => iki ? ort : s;      // engel kaynağı: 1 kişide oyuncunun kendisi, 2 kişide ortak
    function slotlar(k, n) { k.slots = []; for (let q = 0; q < n; q++) { const sl = slotYap(); grup.add(sl); k.slots.push({ g: sl, tip: -1, x: 0, z: -999 }); } }
    function kaynakSifirla(k) { Object.assign(k, { nz: 25, slot: 0, rng: tohum(7777) }); k.slots.forEach(q => { q.tip = -1; q.g.userData.ms.forEach(m => { m.visible = false; }); }); }
    function dunya(g) {
      su = kiyisalSu(O,5,15,{bumpScale:.12});
      const taban = new THREE.Mesh(new THREE.PlaneGeometry(740, 1000), kiyisalSu(O,40,68,{bumpScale:.06})); taban.rotation.x = -PI / 2; taban.position.set(0, -0.2, 365); g.add(taban);
      const sahil = [];
      const {g:gom,mat}=kirilanDalga();kirilmalar=[];
      for(let i=0;i<6;i++){
        const m=new THREE.Mesh(gom,mat), yon=i%2?1:-1;
        m.position.x=yon*(ALAN+2.4+(i%3)*1.36);m.rotation.y=yon===1?0:Math.PI;
        m.scale.set(1.08+i*.053,.66+(i%3)*.25,1.16+(i%2)*.18);
        kirilmalar.push(m);g.add(m);
      }
      for (const yan of [-1, 1]) for (let i = 0; i < 23; i++) {
        const x = yan * (43 + i % 3 * 5), z = -12 + i * 35;
        sahil.push(p(kure(18), 0xd5b587, x, -0.36, z, 0, 0.36, 0, 5.3, 1.1, 8.5));
        cevre.kayaL(sahil, x + yan * 4.6, z, 2.2 + i % 3, -0.38, false);
        if(i%2===1)cevre.palmiyeParca(sahil, x, z + 2.5, 1.32);
        if (i % 3 === 1) cevre.evL(sahil, x + yan * 2, z + 3, 3, 2.3, 2.75, 0xe2c598, 0xb7573c, yan * PI / 2);
      }
      for (const yan of [-1, 1]) for (let i = 0; i < 11; i++) {
        const z = 11 + i * 79, x = yan * (52 + (i % 3) * 6);
        for (let j = 0; j < 4; j++) {
          const r = 3.8 + j * 0.85;
          sahil.push(p(cevre.tasGeo, [0x578376, 0x637e78, 0x456c63, 0x688c79][j], x + yan * j * 2.6, 1.23 + j * 0.89, z + j * 4.9,
            i * 0.36, j * 0.64, -yan * 0.17, r, 2.2 + j * 1.4, r * 1.29));
        }
        cevre.palmiyeParca(sahil, x - yan * 9, z + 5.5, 1.48);
        if (i % 2 === 0) {
          kutu(sahil, 0xbd5c34, x - yan * 11.2, 0.65, z, 5.7, 0.16, 1.96);
          for (const dd of [-2.7, -0.87, 0.87, 2.7]) for (const dz of [-0.81, 0.81]) silL(sahil, 0x714127, x - yan * 11.2 + dd, 0.32, z + dz, 0.13, 1.1);
        }
      }
      const bloklar=new Map();
      for(const parca of sahil){
        const key=Math.floor(parca.z/58)+":"+(parca.x<0?-1:1);
        if(!bloklar.has(key))bloklar.set(key,[]);
        bloklar.get(key).push(parca);
      }
      for(const blok of bloklar.values())g.add(ag(blok,false,cevre.dogal));
    }
    function yeniSerit(i) {
      const s = oyuncuYeni(i); s.cx = iki ? (i ? -SERIT : SERIT) : 0; s.rng = tohum(7777); s.nz = 25; s.slot = 0; s.mesafe = 0; s.inci = 0;
      s.g = tahtaYap(iki ? O.boya(i) : 0xa54d3a); grup.add(s.g);
      if (!iki || !i) { s.su = new THREE.Mesh(new THREE.PlaneGeometry(iki ? (ALAN + SU_EK) * 2 : 60, 220), su); s.su.rotation.x = -PI / 2; s.su.position.y = 0; grup.add(s.su); s.suMat = s.su.material; }      // 2 kişide tek ortak su
      if (!iki) slotlar(s, SLOT);
      s.palm = []; for (let q = 0; q < 8; q++) { const m = palmYap(q+i*7); grup.add(m); s.palm.push(m); }
      return s;
    }
    // k: engel kaynağı, z: en öndeki oyuncu. 2 kişide pist iki kat geniş: aynı yoğunluk için engeller iki kat sık dizilir
    function yerles(k, z) {
      while (k.nz < z + 95) {
        const sl = k.slots[k.slot++ % k.slots.length], r = k.rng(), tip = r < 0.34 ? 0 : r < 0.54 ? 1 : r < 0.68 ? 2 : 3;
        sl.tip = tip; sl.x = (k.rng() - 0.5) * 2 * (ALAN - 1); sl.z = k.nz; sl.alinan = false; sl.g.position.set(sl.x, 0, sl.z); sl.g.userData.ms.forEach((m, i) => { m.visible = i === tip; });
        k.nz += (5 + k.rng() * 6) / Math.sqrt(O.Z().yogun) / (iki ? 2 : 1);
      }
    }
    const yerlesHepsi = () => { if (iki) yerles(ort, Math.max(ks[0].z, ks[1].z)); else yerles(ks[0], ks[0].z); };
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure)), pu = k => Math.round(k.mesafe) + k.inci * 15;      // inci = toplanan elmas sayısı
      if (iki) { O.solYaz(AD[0] + " 🏄 " + pu(ks[0])); O.sagYaz(AD[1] + " 🏄 " + pu(ks[1])); hud("⏱ " + sn); } else hud("⏱ " + sn + "   🏄 " + Math.round(ks[0].mesafe) + " m   💎 " + ks[0].inci);
    }
    function sahne_(dt) {
      const zm = O.zaman(), merkez=Math.min(...ks.map(s=>s.z));
      const sayfa=Math.floor((merkez+12)/128)*128;
      kirilmalar.forEach((m,i)=>{m.position.z=sayfa+Math.floor(i/2)*40+8+(i%2)*8; m.position.y=Math.sin(zm*.92+i*.63)*.12;m.scale.y=(.66+(i%3)*.25)*(1+.085*Math.sin(zm*.83+i));});
      ks.forEach((s, i) => {
        s.g.position.set(s.x, s.y + Math.sin(zm * 3 + i) * 0.04, s.z); s.g.rotation.set(-s.vy * 0.03, s.dir * -0.35, s.dir * 0.25);
        if (s.su) { const zs = iki ? Math.min(ks[0].z, ks[1].z) : s.z; s.su.position.set(0, 0, zs + 60); s.suMat.map.offset.y = -zs / 36; }      // 2 kişide su geride kalana göre (öndeki de suyun içinde)
        s.palm.forEach((m, q) => { const base = Math.floor(s.z / 17) * 17 + q * 17 - 34 + Math.sin(q*1.23+i*4)*3.1, side = iki ? Math.sign(s.cx) : q % 2 ? 1 : -1; m.position.set(s.cx + side * (SERIT + 4.7 + (q % 3) * 1.5 + Math.sin(q*2.1+i*1.7)*2), 0, base); });      // ağaçlar yalnız dış kenarda
        if (dt > 0 && Math.abs(s.v) > 0.45 && s.y <= 0.22) {
          s.suT = (s.suT || 0) - dt;
          if (s.suT <= 0) {
            s.suT = 0.052;
            const yon = s.a || 0;
            for (const yan of [-1, 1]) O.parAt(s.x + Math.cos(yon) * yan * 0.49, 0.14, s.z - 1.04,
              4, yan < 0 ? 0xf2ffff : 0x99ddf4, 2.4 + Math.abs(s.v) * 0.17, 0.085);
          }
        }
      });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => surucuDurus(q, ks[i], i ? ks[i].D : O.D, ks[i].sersem > 0 ? 1 : 0));
      // FPS: sörf tahtasının üstünde ayakta, burun ve desen aşağı-ön görüşte, ileri (+z) bakış
      const fpsKam = (k, s, i) => {
        const bob = Math.sin(zm * 3 + i) * 0.04;
        const y = s.y + 1.32 + bob;
        k.poz.set(s.x - s.dir * 0.14, y, s.z - 0.76);
        k.bak.set(s.x - s.dir * 1.15, s.y + 0.44 + bob * 0.5, s.z + 10.5);
      };
      if (!iki) { fpsKam(kamB[0], ks[0], 0); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else {
        ks.forEach((s, i) => fpsKam(kamB[i], s, i));
        O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak);
        O.ikiTakip({ x: ks[0].x, z: ks[0].z }, { x: ks[1].x, z: ks[1].z }, { y: 1.32, geri: 0.76, ileri: 10.5, hep: true, bol: true, kameralar: kamB });
      }
    }
    return {
      id: iki ? "sorf2" : "sorf", esi: iki ? "sorf" : undefined, ad: iki ? "Sörf Yarışı" : "Sörf", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: false,
      fpsPoz(i) {
        const s = ks[i]; if (!s) return null;
        return { tutus: "sorf", egim: s.dir, hava: sinirla(s.y * 0.65 + Math.max(0, s.vy) * 0.08, 0, 1), sersem: s.sersem > 0 };
      },
      ipucu: iki ? "Tahta kendi gider: gövdenizi sağa sola yatırarak kayın, ellerinizi hızla kaldırıp zıplayın. Bütün pistte serbestsiniz: süre bitince çok puan alan kazanır" : "Tahta kendi gider: gövdeni sağa sola yatırarak kay. Ellerini hızla kaldır: zıpla. Kayaların ve yüzgeçlerin üstünden atla, istiridyeleri topla",
      ogretici: [
        { tr: "Gövdeni sağa ya da sola yatır", a: Object.assign({}, PZ.onde, { egim: -0.3 }), b: Object.assign({}, PZ.onde, { egim: 0.3 }), efekt: "🏄↔️", sonuc: "Sağa sola kayarsın" },
        { tr: "Ellerini hızla kaldır: zıpla", a: PZ.yukari, b: PZ.duz, efekt: "⬆️🌊", sonuc: "Engellerin üstünden atla" },
        { tr: "Elmasları topla", a: PZ.onde, b: PZ.onde, efekt: "💎✨", sonuc: "Kayalara ve yüzgeçlere çarpma" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) ks.push(yeniSerit(i));
        if (iki) { ort = {}; slotlar(ort, SLOT * 2); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        ks.forEach((s, i) => { Object.assign(s, { x: s.cx, z: 0, a: 0, y: 0, vy: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, sersem: 0, zipT: 0, mesafe: 0, inci: 0, nz: 25, slot: 0, rng: tohum(7777), en: { onc: null, e: 0 } }); if (!iki) kaynakSifirla(s); });
        if (iki) kaynakSifirla(ort); yerlesHepsi();
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 0.2, 0, 0.42, PI));
        const z = O.Z(); sure = iki ? 60 : (z.kolay ? 70 : z.zor ? 52 : 60); bitti = false; bitirildi = false; bitisT = 0; O.fov(72); O.kamHiz(60); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("dalgaDongu", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        const pu = k => Math.round(k.mesafe) + k.inci * 15;
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("dalgaDongu", 0); if (iki) { const k = pu(ks[0]) === pu(ks[1]) ? -1 : pu(ks[0]) > pu(ks[1]) ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🏄 " + pu(ks[0]) + "  •  🏄 " + pu(ks[1]) }); } else O.bitir(pu(ks[0]), { baslik: T("Süre doldu!"), satir: "🏄 " + Math.round(ks[0].mesafe) + " m  •  🐚 " + ks[0].inci }); }
          return 0;
        }
        sure -= dt;
        ks.forEach((s, i) => {
          s.sersem = Math.max(0, s.sersem - dt);
          const ox = s.x, oz = s.z; surus(s, dt, { vmax: 11, don: 0, kendi: 0.8 }, iki);
          s.a = 0; s.x = ox; s.z = oz + Math.max(s.v, 4.2) * (s.sersem > 0 ? 0.45 : 1) * dt;
          s.x = sinirla(s.x - s.dir * 8 * dt, -ALAN, ALAN); s.mesafe = s.z;
          s.zipT -= dt; if (s.y <= 0.001 && s.sersem <= 0 && s.zipT <= 0 && s.elH > 0.78 && s.el > 0.55) { s.vy = 6.2; s.zipT = 0.5; O.cal("sorfZipla", 0.6); }
          if (s.y > 0 || s.vy > 0) { s.vy -= 15 * dt; s.y += s.vy * dt; if (s.y <= 0) { s.y = 0; s.vy = 0; O.cal("suyaInis", 0.45); O.parAt(s.x, 0.2, s.z, 5, 0xffffff, 2, 0.1); } }
          yerlesHepsi();
          kaynak(s).slots.forEach(q => {
            if (q.tip < 0 || q.alinan) return; const dx = s.x - q.x, dz = s.z - q.z;
            if (q.tip === 3) { if (dx * dx + dz * dz < 1.8 * 1.8 && s.y < 2.2) { q.alinan = true; q.g.userData.ms[3].visible = false; s.inci++; O.cal("sorfTopla", 0.65, 0.92 + Math.min(s.inci, 10) * 0.04); O.parAt(q.x, 1.2, q.z, 8, 0x8fe3ff, 3, 0.1); } }
            else if (s.sersem <= 0 && s.y < 0.7 && dx * dx + dz * dz < 1.35 * 1.35) { s.sersem = 1.0; s.v = 0; O.cal("dalgaCarp", 0.65); O.parAt(s.x, 0.4, s.z, 10, 0xffffff, 3, 0.12); }
          });
          if (Math.random() < dt * 20) O.parAt(s.x, 0.1, s.z - 1.2, 1, 0xffffff, 1, 0.1);
        });
        O.sesDongu("dalgaDongu", 0.18, 0.85 + ks[0].v * 0.025);
        if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); hud("⏰ " + T("Süre doldu!")); }
        sahne_(dt); if (!bitti) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(ks[i], H, dt || 0.033); }); }
        else girdiOku(ks[0], P, dt || 0.033);
      },
      onizle() { this.ac(); const a = ks[0]; a.z = 12; a.x = 1; a.y = 0.7; a.vy = 1.5; a.dir = 0.4; kaynak(a).nz = a.z + 10; yerlesHepsi(); sahne_(0.05); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
