// Interactive Game — ORTAÇAĞ ŞÖVALYESİ: KILIÇ SAVAŞI (1P FPS)
// Boks gibi birinci şahıs görünüm: oyuncu görünmez, sadece zırhlı şövalye kolları, kılıç ve kalkan görünür.
// Gelen ortaçağ askerlerini sağ/sol/üst kılıç darbeleriyle kes; saldırı anında kalkan kaldırıp savun!
import ortakKur from "./yeniOrtak.js";
import { pbrSeti } from "./asinma-dokulari.js";

export default function sovalyeKur(O) {
  const K = ortakKur(O);
  const { THREE, PI, p, sil, kure, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, ag, grupYap, hud, hudSifirla, PZ } = K;
  const { koniL } = O.cevre;
  const T = s => O.t(s);

  let grup, fpsGrup, kilicGrup, kalkanGrup, dusmanlar = [], alevler = [], isiklar = [];
  let can = 100, skor = 0, kombo = 0, dalga = 1, kesilen = 0, sure = 0, dogmaT = 0;
  let kalkanAcik = false, savurma = { t: 0, yon: 0, vurdu: false };
  // Kamera: kılıç sağ ele, kalkan sol ele doğrudan bağlı (ElHedef: bilek omuza göre, oyuncunun gövde genişliğiyle ölçeklenir).
  // Vuruş yalnız kılıç namlusu askere gerçekten değerken ve namlu ucu savrulurken sayılır (namluTara).
  const elHedef = { sag: null, sol: null }, _a = new THREE.Vector3(), _b = new THREE.Vector3();
  let ucOnce = null, savurSesT = 0;
  const VURUS_HIZ = 3.2, NAMLU_R = 0.36, DUR_Z = 0.95;      // m/sn namlu ucu hızı, askerin gövde yarıçapı + namlu payı, askerin durduğu z
  let bitti = false;

  const ZIRH_RENK = [0x4c5259, 0x5d574f, 0x3f474e];
  const TUNIK_RENK = [0x7d2521, 0x263b52, 0x3b4d34, 0x5c4627];

  function malzemeSeti() {
    const celik = pbrSeti(THREE, "fircaMetal", 2, 2);
    const koyuCelik = pbrSeti(THREE, "servisCelik", 2, 2);
    const duvar = pbrSeti(THREE, "duvarTugla", 4, 2);
    const ahsap = pbrSeti(THREE, "ahsapPlaka", 2, 2);
    const zeminPbr = pbrSeti(THREE, "pistBeton", 8, 8);
    return {
      kilic: new THREE.MeshStandardMaterial({
        color: 0xd8dde4, map: celik.map, normalMap: celik.normalMap, normalScale: new THREE.Vector2(0.55, 0.55),
        roughnessMap: celik.roughnessMap, metalnessMap: celik.metalnessMap, roughness: 0.24, metalness: 0.96, envMapIntensity: 1.4
      }),
      zirh: new THREE.MeshStandardMaterial({
        color: 0x626972, map: koyuCelik.map, normalMap: koyuCelik.normalMap, normalScale: new THREE.Vector2(0.8, 0.8),
        roughnessMap: koyuCelik.roughnessMap, metalnessMap: koyuCelik.metalnessMap, roughness: 0.44, metalness: 0.82, envMapIntensity: 1.1
      }),
      deri: new THREE.MeshStandardMaterial({ color: 0x3d2a1e, roughness: 0.84, metalness: 0.06 }),
      duvar: new THREE.MeshStandardMaterial({
        color: 0x8e887f, map: duvar.map, normalMap: duvar.normalMap, normalScale: new THREE.Vector2(1.1, 1.1),
        roughnessMap: duvar.roughnessMap, roughness: 0.93, metalness: 0.04
      }),
      ahsap: new THREE.MeshStandardMaterial({
        color: 0x70543a, map: ahsap.map, normalMap: ahsap.normalMap, normalScale: new THREE.Vector2(0.9, 0.9),
        roughnessMap: ahsap.roughnessMap, roughness: 0.86, metalness: 0.05
      }),
      zemin: new THREE.MeshStandardMaterial({
        color: 0x77736b, map: zeminPbr.map, normalMap: zeminPbr.normalMap, normalScale: new THREE.Vector2(1.0, 1.0),
        roughnessMap: zeminPbr.roughnessMap, roughness: 0.92, metalness: 0.04
      }),
      alev: new THREE.MeshBasicMaterial({ color: 0xff9b38, toneMapped: false })
    };
  }

  function kaleKur(g, M) {
    // Taş kale avlusu zemini
    const zemin = new THREE.Mesh(new THREE.PlaneGeometry(54, 64), M.zemin);
    zemin.rotation.x = -PI / 2; zemin.receiveShadow = true; g.add(zemin);

    // Yan kale surları + burçlar
    for (const sx of [-1, 1]) {
      const sur = new THREE.Mesh(new THREE.BoxGeometry(2.2, 7.2, 46), M.duvar);
      sur.position.set(sx * 11.5, 3.6, -12); sur.castShadow = sur.receiveShadow = true; g.add(sur);
      for (let z = -32; z <= 8; z += 4.2) {
        const dis = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.3, 1.8), M.duvar);
        dis.position.set(sx * 11.5, 7.8, z); g.add(dis);
      }
      // Köşe kuleleri
      const kule = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 3.2, 11.5, 14), M.duvar);
      kule.position.set(sx * 12.2, 5.75, -33); kule.castShadow = kule.receiveShadow = true; g.add(kule);
    }

    // Arka kale kapısı + demir parmaklık
    const arkaSur = new THREE.Mesh(new THREE.BoxGeometry(26, 8.2, 2.4), M.duvar);
    arkaSur.position.set(0, 4.1, -34); arkaSur.receiveShadow = true; g.add(arkaSur);
    const kapiKemer = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.8, 2.7), M.zirh);
    kapiKemer.position.set(0, 2.4, -33.7); g.add(kapiKemer);
    for (let bx = -2.2; bx <= 2.2; bx += 0.55) {
      const parmak = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 4.6, 8), M.zirh);
      parmak.position.set(bx, 2.3, -32.4); g.add(parmak);
    }

    // Savaş yığınları (ortak nesneler): fıçı, sandık, kütük, sivri kazıklı barikat; sur diplerinde moloz
    const yigin = [];
    for (const [bx, bz, ry] of [[-6.5, -10, 0.35], [6.8, -12, -0.3], [-7.2, -22, -0.2], [7.4, -24, 0.28]]) {
      const c = Math.cos(ry), s_ = Math.sin(ry), q = (dx, dz) => [bx + dx * c + dz * s_, bz - dx * s_ + dz * c];
      for (let k = -2; k <= 2; k++) {      // kazıklı barikat: çapraz iki sıra sivri kütük
        const [x, z] = q(k * 0.62, 0);
        for (const e of [-0.62, 0.62]) {      // kazık: Rx(e) ile öne / arkaya yatık, ucu (0, cos e, sin e) yönünde
          yigin.push(p(O.sil(8), 0x5e4a36, x, 0.55, z, e, ry, 0, 0.075, 1.45, 0.075));
          yigin.push(p(O.koni(8), 0x6f5a43, x, 0.55 + Math.cos(e) * 0.825, z + Math.sin(e) * 0.825, e, ry, 0, 0.075, 0.2, 0.075));
        }
      }
      { const [kx, kz] = q(0, 0); O.N.kutukL(yigin, kx, 0.32, kz, 3.4, 0.11, ry + PI / 2, 0x55432f); }
      const [fx, fz] = q(-1.9, -0.7), [sx2, sz2] = q(1.9, -0.6);
      O.N.ficiL(yigin, fx, 0, fz, 0.95, 0x6e4a2c);
      O.N.sandikL(yigin, sx2, 0, sz2, 0.9, ry + 0.3);
    }
    for (let z = -30; z <= 4; z += 3.1) for (const sx of [-1, 1]) {      // sur dibinde dökülmüş taş
      const u = Math.abs(Math.sin(z * 12.9 + sx)), x = sx * (10.25 - u * 0.5);
      O.N.kayaL(yigin, x, 0, z + u, 0.22 + u * 0.28, 0.16 + u * 0.15, 0.2 + u * 0.2, 0x6f6960, u > 0.5);
    }
    for (const [x, z] of [[-9.2, -6], [9.1, -18], [-9.4, -27]]) { O.N.ficiL(yigin, x, 0, z, 1.0); O.N.ficiL(yigin, x + 0.75, 0, z + 0.4, 0.95, 0x5f402a); O.N.sandikL(yigin, x + 0.3, 0, z - 0.95, 1.0, 0.25); }
    g.add(ag(yigin));
    // Sur: dip kaidesi ve payandalar, kulelerde arduvaz külah ve mazgal halkası
    const sur2 = [];
    for (const sx of [-1, 1]) {
      kutu(sur2, 0x5c5750, sx * 10.32, 0.42, -12, 0.34, 0.84, 46);
      for (let z = -30; z <= 8; z += 7.6) { kutu(sur2, 0x6b655c, sx * 10.2, 1.7, z, 0.6, 3.4, 1.2); kutu(sur2, 0x6b655c, sx * 10.0, 0.6, z, 0.9, 1.2, 1.4); }
      koniL(sur2, 0x3b3f45, sx * 12.2, 13.4, -33, 3.5, 3.8, 16);
      for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI; kutu(sur2, 0x7d766c, sx * 12.2 + Math.cos(a) * 3.0, 11.85, -33 + Math.sin(a) * 3.0, 0.85, 0.7, 0.7, -a); }
    }
    { const m = ag(sur2); m.material = M.duvar.clone(); m.material.vertexColors = true; m.material.color.set(0xffffff); g.add(m); }

    // Kapaktaki iç avlu: ıslak kesme taş, tonoz gölgeleri ve eskitilmiş sancaklar.
    const taslar=[], kumas=[], kemer=[], derz=[];
    const kut=(l,c,x,y,z,w,h,d,ry=0)=>l.push(p(new THREE.BoxGeometry(w,h,d),c,x,y,z,0,ry,0));
    for(let j=0;j<25;j++)for(let i=0;i<19;i++){
      const x=(i-9)*1.22+(j%2)*.59,z=3-j*1.31;
      const u=((i*19+j*13)%23)/23;
      kut(taslar,[0x766f66,0x898076,0x655f5b,0x9a9083][(i+j*7)%4],x,.015+u*.006,z,1.19,.018,1.27);
      if((i*17+j*29)%13===0)kut(derz,0x625f59,x,.027,z,.37+u*.47,.002,.34+u*.41);
    }
    const kX=[-7.3,-4.5,4.5,7.3], zz=-33;
    for(let j=0;j<kX.length;j++){
      const x=kX[j];
      kut(kemer,0x211e1d,x,1.48,zz,1.24,2.92,.04);
      for(const dx of [-.71,.71]){
        kut(kemer,0x7f7264,x+dx,1.06,zz+.07,.22,2.12,.24);
        kut(kemer,0x9b8972,x+dx,2.05,zz+.13,.34,.17,.28);
      }
      for(let q=0;q<10;q++){
        const a=(q+.5)*PI/10;
        kemer.push(p(new THREE.BoxGeometry(.21,.34,.24),q%2?0xa08d76:0x807264,x+Math.cos(a)*.72,2.13+Math.sin(a)*.74,zz+.13,0,0,a-PI/2));
      }
    }
    for(const x of [-9.2,-3.65,3.65,9.2]){
      const sec=Math.abs(x)>6;
      kut(kumas,0x513c2f,x,5.4,-33,1.6,.075,.10);
      const g0=new THREE.PlaneGeometry(sec?1.08:.84,2.4,9,12), v=g0.attributes.position;
      for(let j=0;j<v.count;j++){
        const x=v.getX(j), y=v.getY(j);
        v.setXYZ(j,x,y + (y<-.9?.12*Math.cos(x*13):0),.055*Math.sin(x*17+y*.5));
      }
      g0.computeVertexNormals(); kumas.push(p(g0,sec?0x6c2e26:0x544a38,x,4.14,-32.9));
    }
    const mat=(base,params)=>Object.assign(base.clone(),params,{vertexColors:true});
    const batch=(parts,m)=>{const obj=new THREE.Mesh(birlestir(parts,true),m);obj.receiveShadow=true;g.add(obj);};
    batch(taslar,mat(M.zemin,{roughness:.69,envMapIntensity:.46}));
    batch(derz,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.18,envMapIntensity:.76,metalness:.1}));
    batch(kemer,mat(M.duvar,{}));
    batch(kumas,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.91,side:THREE.DoubleSide}));
    // Mangallar: üç ayaklı dövme demir çanak, içinde yanan kütükler; alev ve duman katmanlı sprite (alevKur)
    alevler = []; isiklar = [];
    const demir = [], kor = [];
    for (const [tx, tz] of [[-5.6, -4.5], [5.6, -4.5], [-6.2, -16], [6.2, -16]]) {
      for (let k = 0; k < 3; k++) {
        const a = k / 3 * 2 * PI, e = 0.22;
        demir.push(p(O.sil(8), 0x2b2a28, tx + Math.cos(a) * 0.22, 0.62, tz + Math.sin(a) * 0.22, Math.sin(a) * e, 0, -Math.cos(a) * e, 0.035, 1.25, 0.035));
        demir.push(p(O.kure(8), 0x2b2a28, tx + Math.cos(a) * 0.36, 0.03, tz + Math.sin(a) * 0.36, 0, 0, 0, 0.06, 0.03, 0.06));
      }
      demir.push(p(new THREE.CylinderGeometry(0.5, 0.26, 0.3, 16, 1, true), 0x33302c, tx, 1.33, tz));
      demir.push(p(new THREE.TorusGeometry(0.5, 0.03, 6, 20), 0x3a3631, tx, 1.48, tz, PI / 2, 0, 0));
      demir.push(p(O.sil(10), 0x26241f, tx, 1.19, tz, 0, 0, 0, 0.27, 0.03, 0.27));
      for (let k = 0; k < 4; k++) { const a = k * 1.3; kor.push(p(O.sil(7), k % 2 ? 0x2a1a10 : 0x3a2414, tx + Math.cos(a) * 0.1, 1.33, tz + Math.sin(a) * 0.1, PI / 2, a, 0.25, 0.055, 0.62, 0.055)); }
      const al = alevKur(); al.position.set(tx, 1.4, tz); g.add(al); alevler.push(al);
      if (tz > -10) {
        const l = new THREE.PointLight(0xff8c36, 4.5, 18, 1.5);
        l.position.set(tx, 2.25, tz); g.add(l);
        isiklar.push(l);
      }
    }
    { const m = ag(demir); m.material = M.zirh.clone(); m.material.vertexColors = true; m.material.color.set(0xffffff); m.material.metalness = 0.7; m.material.roughness = 0.6; g.add(m); }
    g.add(new THREE.Mesh(birlestir(kor), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, emissive: 0xff5a14, emissiveIntensity: 0.35 })));
  }

  // Alev: aşağıda sıcak beyaz-sarı çekirdek, yukarı doğru turuncu-kırmızı dillere incelen birkaç toplamalı sprite;
  // üstünde yavaş yükselip dağılan koyu duman. Her biri kendi fazında titrer (düz koni yok).
  let ALEV_DOKU = null, DUMAN_DOKU = null;
  function dokuCiz(w, h, f) { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const d = new THREE.CanvasTexture(c); d.colorSpace = THREE.SRGBColorSpace; return d; }
  function alevKur() {
    if (!ALEV_DOKU && typeof document !== "undefined") {
      ALEV_DOKU = dokuCiz(64, 128, (x, w, h) => {
        x.save(); x.translate(w / 2, h * 0.72); x.scale(1, 2.1);
        const gr = x.createRadialGradient(0, 0, 0, 0, 0, w / 2);
        gr.addColorStop(0, "rgba(255,246,215,1)"); gr.addColorStop(0.22, "rgba(255,206,110,.95)"); gr.addColorStop(0.5, "rgba(255,120,35,.62)"); gr.addColorStop(0.8, "rgba(170,40,8,.22)"); gr.addColorStop(1, "rgba(90,10,0,0)");
        x.fillStyle = gr; x.beginPath(); x.arc(0, 0, w / 2, 0, 7); x.fill(); x.restore();
      });
      DUMAN_DOKU = dokuCiz(64, 64, (x, w) => { const gr = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, "rgba(40,36,32,.55)"); gr.addColorStop(1, "rgba(40,36,32,0)"); x.fillStyle = gr; x.fillRect(0, 0, w, w); });
    }
    const g = new THREE.Group(); g.userData.dil = []; g.userData.duman = [];
    if (!ALEV_DOKU) return g;
    for (let k = 0; k < 5; k++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ALEV_DOKU, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false, color: k ? 0xffd2a0 : 0xffffff }));
      s.center.set(0.5, 0.12); s.position.set((k - 2) * 0.07, 0, ((k * 7) % 3 - 1) * 0.06); g.add(s);
      g.userData.dil.push({ s, f: k * 1.7, b: k ? 0.42 - k * 0.03 : 0.5 });
    }
    for (let k = 0; k < 3; k++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: DUMAN_DOKU, depthWrite: false, transparent: true }));
      g.add(s); g.userData.duman.push({ s, t: k / 3 });
    }
    return g;
  }
  function alevGuncelle(dt, zm) {
    alevler.forEach((g, i) => {
      for (const d of g.userData.dil) {
        const t = zm * (7 + d.b * 6) + d.f + i * 2.3, n = 0.5 + 0.5 * Math.sin(t) * Math.sin(t * 1.7 + 1.3);
        d.s.scale.set(d.b * (0.85 + 0.25 * Math.sin(t * 2.3)), d.b * (1.5 + n * 1.1), 1);
        d.s.position.x += (Math.sin(t * 1.1) * 0.05 - d.s.position.x) * Math.min(1, dt * 5);
        d.s.material.opacity = 0.75 + 0.25 * n;
      }
      for (const d of g.userData.duman) {
        d.t = (d.t + dt * 0.22) % 1;
        d.s.position.set(Math.sin(d.t * 5 + i) * 0.25 * d.t, 0.9 + d.t * 2.6, 0);
        d.s.scale.setScalar(0.45 + d.t * 1.6); d.s.material.opacity = Math.sin(d.t * PI) * 0.4;
      }
    });
  }

  function fpsSilahKur(g, M) {
    fpsGrup = new THREE.Group();
    fpsGrup.position.set(0, 1.72, 2.85);

    // SAĞ KOL + ŞÖVALYE KILICI (zırhlı eldiven, deri kabza, çelik balçak, çift ağızlı uzun kılıç)
    kilicGrup = new THREE.Group();
    // Avuç, mevcut kabzanın etrafında. Görsel el aynı grubun hareketini izler.
    const sagKol = O.fpsElYap(1, "zirh", { sadeceEl: true });      // kol yok: yalnız bilekten öte zırh eldiven
    sagKol.position.set(0.06, -0.064, 0.108);
    sagKol.rotation.set(0.14, 0.53, -1.14);
    sagKol.scale.multiplyScalar(0.94);
    kilicGrup.add(sagKol);
    const kabza = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.26, 10), M.deri);
    kabza.position.set(0, 0.02, 0.02); kilicGrup.add(kabza);
    const topuz = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), M.kilic);
    topuz.position.set(0, -0.12, 0.02); kilicGrup.add(topuz);
    const balcak = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.036, 0.045), M.kilic);
    balcak.position.set(0, 0.15, 0.02); kilicGrup.add(balcak);
    // Çift ağızlı şövalye kılıcı namlusu + sivri uç
    const namlu = new THREE.Mesh(new THREE.BoxGeometry(0.072, 1.06, 0.022), M.kilic);
    namlu.position.set(0, 0.69, 0.02); kilicGrup.add(namlu);
    const oluk = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.86, 0.026), M.zirh);
    oluk.position.set(0, 0.62, 0.02); kilicGrup.add(oluk);
    const uc = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.22, 4), M.kilic);
    uc.rotation.y = PI / 4; uc.scale.set(1.05, 1, 0.36); uc.position.set(0, 1.33, 0.02); kilicGrup.add(uc);
    kilicGrup.position.set(0.42, -0.34, -0.78);
    kilicGrup.rotation.set(-0.32, 0.22, 0.18);
    fpsGrup.add(kilicGrup);

    // SOL KOL + ÇELİK ŞÖVALYE KALKANI
    kalkanGrup = new THREE.Group();
    // Kalkan arkasında tencere kapağı gibi dikey kulp: el kalkanı tam ortasından, kılıcı tuttuğu gibi (aynalanmış) kavrar.
    const KULP = { x: 0, y: 0.03, z: 0.07 };
    const kulp = [];
    kulp.push(p(O.sil(10), 0x3d2a1e, KULP.x, KULP.y, KULP.z, 0, 0, 0, 0.024, 0.2, 0.024));      // deri sarılı tutma çubuğu
    for (const dy of [-0.115, 0.115]) kulp.push(p(new THREE.BoxGeometry(0.05, 0.03, 0.075), 0x55585c, KULP.x, KULP.y + dy, 0.033));      // perçinli dayanaklar
    kalkanGrup.add(ag(kulp));
    const solKol = O.fpsElYap(-1, "zirh", { sadeceEl: true });
    solKol.position.set(KULP.x - 0.06, KULP.y - 0.084, KULP.z + 0.088);      // kılıç elinin kabzaya göre yerinin aynası
    solKol.rotation.set(0.14, -0.53, 1.14);
    solKol.scale.multiplyScalar(0.94);
    kalkanGrup.add(solKol);
    const kalkanGovde = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.045), M.zirh);
    kalkanGovde.position.set(0, 0.02, -0.02); kalkanGrup.add(kalkanGovde);
    const kalkanCerceve = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.61, 0.03), M.kilic);
    kalkanCerceve.position.set(0, 0.02, -0.025); kalkanGrup.add(kalkanCerceve);
    const kalkanGobek = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), M.kilic);
    kalkanGobek.scale.set(1, 1, 0.45); kalkanGobek.position.set(0, 0.04, -0.055); kalkanGrup.add(kalkanGobek);
    kalkanGrup.position.set(-0.46, -0.34, -0.72);
    kalkanGrup.rotation.set(0.08, 0.42, -0.06);
    fpsGrup.add(kalkanGrup);

    g.add(fpsGrup);
  }

  // Asker: gerçek oranlı (≈1.85 m) zincir zırhlı piyade. Göğüs zırhı O.govde ile örülmüş yuvarlak levha, üstünde dalgalı arma,
  // zincir etek, dizlik ve baldır zırhı, demir ayakkabı; silindir büyük miğfer + kubbe + vizör yarığı ve nefes delikleri.
  // Zırh parçaları metal malzemeyle, kumaş / deri / zincir ayrı mat malzemeyle çizilir. Kılıç kolu (kol) saldırıda döner.
  const ZINCIR = 0x55575a, DERI = 0x3a2a1f;
  let GOGUS = null, ASKER_MAT = null;
  function askerYap(M, seviye) {
    const g = new THREE.Group();
    const tunikR = TUNIK_RENK[Math.floor(Math.random() * TUNIK_RENK.length)];
    const zR = ZIRH_RENK[Math.floor(Math.random() * ZIRH_RENK.length)];
    if (!GOGUS) { GOGUS = O.govde([{ z: 0, w: 0.2, h: 0.13, y: 0 }, { z: 0.16, w: 0.215, h: 0.15, y: 0.01 }, { z: 0.34, w: 0.25, h: 0.165, y: 0.025 }, { z: 0.5, w: 0.27, h: 0.15, y: 0.02 }, { z: 0.6, w: 0.2, h: 0.11, y: 0.0 }], { n: 2.3, adim: 12, seg: 20 }); GOGUS.rotateX(-PI / 2); }
    const zr = [], ku = [];      // zr: metal zırh, ku: kumaş / deri / zincir
    for (const sx of [-0.12, 0.12]) {
      silL(ku, ZINCIR, sx, 0.74, 0, 0.085, 0.4, 0, 0, 10);      // zincir zırhlı uyluk
      kureL(zr, zR, sx, 0.52, 0.055, 0.075, 0.075, 0.06, 10);      // dizlik
      silL(zr, zR, sx, 0.3, 0.01, 0.068, 0.36, 0, 0, 10);      // baldır zırhı
      kureL(zr, zR, sx, 0.06, 0.06, 0.07, 0.05, 0.14, 10);      // demir ayakkabı
    }
    ku.push(p(new THREE.CylinderGeometry(0.24, 0.3, 0.34, 16, 1, true), ZINCIR, 0, 0.98, 0));      // zincir etek
    zr.push(p(GOGUS, zR, 0, 1.06, 0));      // yuvarlak göğüs / sırt zırhı
    kutu(ku, DERI, 0, 1.12, 0, 0.5, 0.06, 0.34);      // kemer
    kureL(zr, 0x8a7a55, 0, 1.12, 0.17, 0.035, 0.03, 0.015, 8);      // tokası
    for (const z0 of [0.18, -0.18]) {      // arma (önde ve arkada): kalçaya inen dalgalı kumaş
      const ar = new THREE.PlaneGeometry(0.34, 0.62, 4, 8), v = ar.attributes.position;
      for (let j = 0; j < v.count; j++) { const x = v.getX(j), y = v.getY(j); v.setZ(j, 0.018 * Math.sin(x * 14 + y * 5) + (y < -0.1 ? -0.03 * (y + 0.1) : 0)); }
      ar.computeVertexNormals(); ku.push(p(ar, tunikR, 0, 1.06, z0, 0, z0 < 0 ? PI : 0, 0));
    }
    for (const sx of [-0.32, 0.32]) { kureL(zr, zR, sx, 1.5, 0, 0.13, 0.1, 0.13, 12); kureL(zr, zR, sx, 1.43, 0, 0.11, 0.07, 0.12, 12); }      // katmanlı omuzluk
    silL(ku, ZINCIR, 0, 1.6, 0, 0.075, 0.1, 0, 0, 10);      // zincir boyunluk
    silL(zr, zR, 0, 1.74, 0, 0.13, 0.27, 0, 0, 16);      // büyük miğfer
    kureL(zr, zR, 0, 1.875, 0, 0.13, 0.07, 0.13, 16);      // miğfer kubbesi
    kutu(zr, 0x0c0d0e, 0, 1.77, 0.126, 0.2, 0.024, 0.02);      // vizör yarığı
    for (let k = -2; k <= 2; k++) kutu(zr, 0x0c0d0e, k * 0.03 + 0.02, 1.68, 0.127, 0.012, 0.012, 0.01);      // nefes delikleri
    kutu(zr, zR, 0, 1.74, 0.13, 0.02, 0.27, 0.015);      // ön sırt
    if (seviye >= 2) { kutu(ku, 0x8f221e, 0, 1.96, -0.02, 0.05, 0.14, 0.24); kureL(zr, 0xa08a58, 0, 1.9, 0, 0.03, 0.03, 0.03, 8); }      // şövalye sorgucu
    // sol kol: aşağıda; ağırda kalkan tutar
    silL(ku, ZINCIR, -0.36, 1.25, 0.02, 0.06, 0.32, 0.12, 0.08, 10); silL(zr, zR, -0.38, 0.98, 0.08, 0.055, 0.28, 0.3, 0.05, 10); kureL(zr, zR, -0.39, 0.83, 0.14, 0.06, 0.06, 0.07, 10);
    if (!ASKER_MAT) { const z = M.zirh.clone(); z.vertexColors = true; z.color.set(0xffffff); ASKER_MAT = { z, k: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.12, side: THREE.DoubleSide }) }; }
    const zMat = ASKER_MAT.z, kMat = ASKER_MAT.k;
    const zm = ag(zr, true, zMat), km = ag(ku, true, kMat); g.add(zm, km);

    // Kılıç kolu (saldırı animasyonu için ayrı grup): zincir üst kol, zırhlı ön kol, eldiven, haçlı kılıç
    const kol = new THREE.Group();
    kol.position.set(0.36, 1.42, 0);
    const kz = [], kk = [];
    silL(kk, ZINCIR, 0, -0.16, 0.04, 0.06, 0.3, 0.25, 0, 10);
    silL(kz, zR, 0, -0.38, 0.17, 0.055, 0.26, 0.85, 0, 10);
    kureL(kz, zR, 0, -0.47, 0.32, 0.065, 0.06, 0.07, 10);
    kutu(kk, DERI, 0, -0.47, 0.36, 0.035, 0.035, 0.14);      // kabza
    kutu(kz, 0x8d8f92, 0, -0.47, 0.44, 0.2, 0.03, 0.03);      // balçak
    kutu(kz, 0xb8bcc2, 0, -0.47, 0.88, 0.05, 0.016, 0.86);      // namlu
    kol.add(ag(kz, true, zMat), ag(kk, true, kMat));
    g.add(kol);

    // Sol elde kalkan (seviye 2+): boyalı ahşap, metal kenar ve göbek
    if (seviye >= 2) {
      const k = [];
      kutu(k, tunikR, 0, 0, 0, 0.44, 0.6, 0.04); kutu(k, zR, 0, 0, -0.005, 0.47, 0.63, 0.03); kureL(k, zR, 0, 0.02, 0.03, 0.07, 0.07, 0.03, 10);
      const km2 = ag(k, true, kMat); km2.position.set(-0.38, 1.05, 0.24); km2.rotation.y = 0.25; g.add(km2);
    }
    return { g, kol };
  }

  let M_CACHE = null;
  function askerDogur() {
    if (!M_CACHE) return;
    const agir = dalga >= 2 && Math.random() < 0.38;
    const sev = agir ? 2 : 1;
    const { g, kol } = askerYap(M_CACHE, sev);
    const serit = (Math.floor(Math.random() * 3) - 1) * 1.45;
    g.position.set(serit, 0, -24 - Math.random() * 6);
    grup.add(g);
    dusmanlar.push({
      g, kol, x: serit, z: g.position.z, can: sev === 2 ? 2 : 1, maksCan: sev === 2 ? 2 : 1,
      hiz: (3.2 + dalga * 0.28 + Math.random() * 0.5) * (O.Z().zor ? 1.15 : O.Z().kolay ? 0.82 : 1),
      durum: "yuru", t: 0, vurdu: false, sersem: 0
    });
  }

  function kilicSavur(yon) {
    if (bitti || savurma.t > 0.05) return;
    savurma = { t: 0.34, yon, vurdu: false };
    O.cal("hokeyVur", 0.72, yon === 0 ? 0.85 : 1.05);
  }

  // Bir askere kılıç değdi: hasar, geri itme, puan
  function askerVur(d) {
    d.can -= 1; d.sersem = 0.35; d.z -= 1.35; d.vurT = 0.4;
    O.parAt(d.x, 1.35, d.z + 1.35, 12, 0xffd27a, 4.5, 0.11);
    O.cal("aracCarp", 0.62, 1.25 + Math.random() * 0.2);
    O.sarsinti(0.18);
    if (d.can <= 0) {
      d.durum = "olu"; d.t = 0;
      kesilen++; kombo++;
      skor += 25 + Math.min(50, kombo * 5);
      if (kesilen % 5 === 0) dalga++;
      O.cal("nakavt", 0.55, 1.1);
    } else if (d.durum === "hazirlan") { d.durum = "yuru"; d.t = 0; }
  }
  // Namlu boyunca 9 nokta: savrulurken (uç hızı VURUS_HIZ üstü) gövdesine değen her asker bir kez vurulur
  function namluTara(dt) {
    kilicGrup.updateWorldMatrix(true, false);
    const uc = kilicGrup.localToWorld(_b.set(0, 1.4, 0.02));
    const hiz = ucOnce ? uc.distanceTo(ucOnce) / Math.max(dt, 1e-3) : 0;
    ucOnce = (ucOnce || new THREE.Vector3()).copy(uc);
    savurSesT -= dt;
    if (hiz > VURUS_HIZ * 1.3 && savurSesT <= 0 && savurma.t <= 0) { O.cal("hokeyVur", 0.55, 1); savurSesT = 0.35; }      // elle savurma sesi
    if (hiz < VURUS_HIZ) return;
    for (const d of dusmanlar) {
      if (d.durum === "olu" || d.vurT > 0) continue;
      for (let i = 0; i <= 8; i++) {
        kilicGrup.localToWorld(_a.set(0, 0.25 + i * 0.145, 0.02));
        if (_a.y > 0.3 && _a.y < 2.0 && Math.hypot(_a.x - d.x, _a.z - d.z) < NAMLU_R) { askerVur(d); break; }
      }
    }
  }
  // Kamerada elin yeri (fpsGrup yerel): bilek omuza göre; dirsek-bilek çizgisi namlunun eğimi
  function elYeri(h, yon, gen, oran) {
    if (!h || h.g < 0.4) return null;
    const k = (h.x - h.sx) / gen * yon, vv = (h.sy - h.y) / (gen * oran), on = h.z && h.ez ? sinirla((h.ez - h.z) / gen, 0, 1.2) : 0;
    const fx = h.x - h.ex, fy = (h.ey - h.y) * oran;
    return { x: yon * (0.3 + k * 0.42), y: sinirla(-0.12 + vv * 0.3, -0.56, 0.4), z: -0.62 - on * 0.3, egim: Math.atan2(fx, Math.max(0.02, fy)), on, kalk: vv };
  }

  function hudYaz() {
    hud("⚔ " + skor + "   🛡 " + Math.max(0, Math.round(can)) + "%   💀 " + kesilen + "   " + T("Dalga") + " " + dalga);
  }

  return {
    id: "sovalye",
    ad: "Şövalye Kılıcı",
    elSerbest: true,
    elGerek: true,
    ipucu: "Kılıç sağ elinde, kalkan sol elinde: elin nereye giderse onlar da gider. Kılıcı askere değdirerek savur. Sol elini göğsüne kaldırınca kalkan saldırıyı engeller.",
    ogretici: [
      { tr: "Sağ elini askere doğru savur: kılıç darbesi", a: PZ.onde, b: PZ.direR, efekt: "⚔️", sonuc: "Yaklaşan şövalyeleri kesersin" },
      { tr: "Elini yukarıdan aşağı indir: ağır darbe", a: PZ.yukari, b: PZ.onde, efekt: "💥", sonuc: "Zırhlı askerlerin savunmasını kırar" },
      { tr: "Sol elini göğsüne kaldır: çelik kalkan", a: PZ.onde, b: PZ.yukari, efekt: "🛡️", sonuc: "Düşman kılıcını engelleyip sersemletirsin" }
    ],
    kur() {
      grup = grupYap();
      M_CACHE = malzemeSeti();
      kaleKur(grup, M_CACHE);
      fpsSilahKur(grup, M_CACHE);
    },
    ac() {
      grup.visible = true;
      O.zeminGoster(false);
      hudSifirla();
      for (const d of dusmanlar) grup.remove(d.g);
      dusmanlar = [];
      can = 100; skor = 0; kombo = 0; dalga = 1; kesilen = 0; sure = 0; dogmaT = 0.6;
      kalkanAcik = false; savurma = { t: 0, yon: 0, vurdu: false };
      elHedef.sag = elHedef.sol = null; ucOnce = null; bitti = false;
      O.fov(64);
      O.hPoz.set(0, 1.72, 2.85);
      O.hBak.set(0, 1.52, -4.5);
      hudYaz();
    },
    kapat() {
      grup.visible = false;
      O.zeminGoster(true);
      for (const d of dusmanlar) grup.remove(d.g);
      dusmanlar = [];
    },
    bekle(dt) {
      const zm = O.zaman();
      alevGuncelle(dt, zm);
      O.hPoz.set(0, 1.72, 2.85);
      O.hBak.set(0, 1.52, -4.5);
    },
    guncelle(dt) {
      if (bitti) return 0;
      sure += dt;
      const zm = O.zaman();
      alevGuncelle(dt, zm);
      isiklar.forEach((l, i) => { l.intensity = 4.2 + Math.sin(zm * 13 + i * 3) * 0.65; });

      // Klavye kontrolleri (kamera yokken veya ek olarak)
      if (!O.kameraKontrol()) {
        elHedef.sag = elHedef.sol = null;
        kalkanAcik = !!(O.tus.s || O.tus.ArrowDown);
        if (O.tus.a || O.tus.ArrowLeft) kilicSavur(-1);
        else if (O.tus.d || O.tus.ArrowRight) kilicSavur(1);
        else if (O.tus.w || O.tus.ArrowUp || O.tus[" "]) kilicSavur(0);
      }

      // Kılıç savurma animasyonu ve vuruş penceresi
      if (savurma.t > 0) {
        savurma.t -= dt;
        const p_ = 1 - Math.max(0, savurma.t / 0.34);
        const yay = Math.sin(p_ * PI);
        if (savurma.yon === 0) {
          kilicGrup.position.set(0.18, -0.10 - yay * 0.32, -0.82 - yay * 0.45);
          kilicGrup.rotation.set(-0.25 - yay * 1.45, 0.05, 0.05);
        } else {
          const y = savurma.yon;
          kilicGrup.position.set(0.32 * y - y * yay * 0.82, -0.26, -0.82 - yay * 0.42);
          kilicGrup.rotation.set(-0.45 - yay * 0.65, y * (0.3 - yay * 1.65), y * (0.35 + yay * 0.95));
        }
      } else if (elHedef.sag) {      // kamera: kılıç sağ ele doğrudan bağlı
        const e = elHedef.sag, y = us(dt, 22);
        kilicGrup.position.lerp(_a.set(e.x, e.y, e.z), y);
        kilicGrup.rotation.x += (-0.45 - e.on * 0.7 - kilicGrup.rotation.x) * y;
        kilicGrup.rotation.y += (0.1 - kilicGrup.rotation.y) * y;
        kilicGrup.rotation.z += (sinirla(-e.egim, -1.6, 1.6) - kilicGrup.rotation.z) * y;
      } else {
        const nefes = Math.sin(zm * 2.8) * 0.014;
        kilicGrup.position.lerp(new THREE.Vector3(0.42, -0.34 + nefes, -0.78), us(dt, 14));
        kilicGrup.rotation.x += (-0.32 - kilicGrup.rotation.x) * us(dt, 14);
        kilicGrup.rotation.y += (0.22 - kilicGrup.rotation.y) * us(dt, 14);
        kilicGrup.rotation.z += (0.18 - kilicGrup.rotation.z) * us(dt, 14);
      }

      // Kalkan pozisyonu
      const kHedef = elHedef.sol ? _a.set(elHedef.sol.x, elHedef.sol.y, elHedef.sol.z)      // kamera: kalkan sol ele bağlı, el kalkanın ortasında
        : kalkanAcik ? _a.set(-0.14, -0.12, -0.58) : _a.set(-0.46, -0.34, -0.72);
      kalkanGrup.position.lerp(kHedef, us(dt, elHedef.sol ? 22 : 16));
      kalkanGrup.rotation.y += ((kalkanAcik ? 0.08 : 0.42) - kalkanGrup.rotation.y) * us(dt, 16);

      dusmanlar.forEach(d => { d.vurT = Math.max(0, (d.vurT || 0) - dt); });
      namluTara(dt);

      // Düşman doğurma
      dogmaT -= dt;
      const canliSay = dusmanlar.filter(d => d.durum !== "olu").length;
      if (dogmaT <= 0 && canliSay < Math.min(5, 2 + Math.floor(dalga * 0.7))) {
        askerDogur();
        dogmaT = Math.max(1.15, 2.55 - dalga * 0.16);
      }

      // Düşman yapay zekâsı ve çatışma
      for (let i = dusmanlar.length - 1; i >= 0; i--) {
        const d = dusmanlar[i];
        d.t += dt;
        if (d.durum === "olu") {
          d.g.rotation.x += (-PI / 2 - d.g.rotation.x) * us(dt, 8);
          d.g.position.y += (0.18 - d.g.position.y) * us(dt, 8);
          if (d.t > 1.3) { grup.remove(d.g); dusmanlar.splice(i, 1); }
          continue;
        }
        if (d.sersem > 0) {
          d.sersem -= dt;
          d.g.position.set(d.x, 0, d.z);
          d.g.rotation.x = -0.25 * (d.sersem / 0.35);
          continue;
        }
        d.g.rotation.x *= Math.exp(-dt * 10);
        if (d.durum === "yuru") {
          d.z += d.hiz * dt;
          d.x += (0 - d.x) * Math.min(1, dt * 0.45);
          d.g.position.set(d.x, Math.abs(Math.sin(zm * 7 + i)) * 0.05, d.z);
          d.kol.rotation.x = Math.sin(zm * 7 + i) * 0.22;
          if (d.z >= DUR_Z) { d.durum = "hazirlan"; d.t = 0; d.vurdu = false; O.cal("boksHazir", 0.6, 0.82); }
        } else if (d.durum === "hazirlan") {
          // Kılıcı yukarı kaldırır — oyuncuya kalkan veya kesme fırsatı verir
          d.kol.rotation.x = sinirla(-d.t * 2.6, -1.65, 0);
          if (d.t > (O.Z().kolay ? 0.9 : O.Z().zor ? 0.55 : 0.72)) { d.durum = "vur"; d.t = 0; }
        } else if (d.durum === "vur") {
          d.kol.rotation.x = -1.65 + Math.min(1, d.t / 0.16) * 2.4;
          if (!d.vurdu && d.t > 0.11) {
            d.vurdu = true;
            if (kalkanAcik) {
              O.cal("guard", 1, 0.92);
              O.parAt(-0.1, 1.58, 2.0, 12, 0xdce6f5, 4, 0.1);
              d.sersem = 0.65; d.z -= 1.0; d.durum = "yuru"; d.t = 0;
              skor += 10;
            } else {
              can -= Math.round((14 + dalga * 2) * O.Z().hasar);
              O.cal("aracCarp", 0.75, 0.78);
              O.flas(); O.sarsinti(0.32); kombo = 0;
            }
          }
          if (d.t > 0.42) { d.durum = "yuru"; d.t = 0; d.z -= 0.7; }
        }
      }

      if (can <= 0 && !bitti) {
        bitti = true;
        O.bitir(skor, { baslik: "⚔ " + T("Savaş Sona Erdi"), satir: "💀 " + kesilen + "  •  " + T("Dalga") + " " + dalga });
      }
      O.hPoz.set(0, 1.72, 2.85);
      O.hBak.set(0, 1.52, -4.5);
      hudYaz();
      return 0;
    },
    tus(k, asagi) {
      if (!asagi) return;
      if (k === "a" || k === "ArrowLeft") kilicSavur(-1);
      else if (k === "d" || k === "ArrowRight") kilicSavur(1);
      else if (k === "w" || k === "ArrowUp" || k === " ") kilicSavur(0);
    },
    dokun(x, y, bas) {
      if (!bas) { kalkanAcik = false; return; }
      if (y > 0.74) { kalkanAcik = true; return; }
      if (y < 0.34) kilicSavur(0);
      else kilicSavur(x < 0.5 ? -1 : 1);
    },
    poz(P) {      // iki el doğrudan: sağ bilek kılıcı, sol bilek kalkanı taşır; sol el göğüs hizasına kalkınca kalkan savunur
      if (!P || !P.var) { elHedef.sag = elHedef.sol = null; return; }
      const gen = Math.max(P.tgen || P.gen || 0.2, 0.05), oran = P.oran || 1;
      elHedef.sag = elYeri(P.sag, 1, gen, oran);
      elHedef.sol = elYeri(P.sol, -1, gen, oran);
      kalkanAcik = !!elHedef.sol && elHedef.sol.kalk > -0.55;
    },
    onizle() {
      this.ac();
      askerDogur();
      if (dusmanlar[0]) { dusmanlar[0].z = -4.2; dusmanlar[0].g.position.z = -4.2; }
    }
  };
}
