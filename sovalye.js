// Interactive Game — ORTAÇAĞ ŞÖVALYESİ: KILIÇ SAVAŞI (1P FPS)
// Boks gibi birinci şahıs görünüm: oyuncu görünmez, sadece zırhlı şövalye kolları, kılıç ve kalkan görünür.
// Gelen ortaçağ askerlerini sağ/sol/üst kılıç darbeleriyle kes; saldırı anında kalkan kaldırıp savun!
import ortakKur from "./yeniOrtak.js";
import { pbrSeti } from "./asinma-dokulari.js";

export default function sovalyeKur(O) {
  const K = ortakKur(O);
  const { THREE, PI, p, sil, kure, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, ag, grupYap, hud, hudSifirla, PZ } = K;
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

    // Ahşap savaş barikatları ve siperler
    for (const [bx, bz, ry] of [[-6.5, -10, 0.35], [6.8, -12, -0.3], [-7.2, -22, -0.2], [7.4, -24, 0.28]]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.15, 0.55), M.ahsap);
      bar.position.set(bx, 0.58, bz); bar.rotation.y = ry; bar.castShadow = bar.receiveShadow = true; g.add(bar);
    }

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
    // Meşale mangalları (sıcak ateş ışığı)
    alevler = []; isiklar = [];
    for (const [tx, tz] of [[-5.6, -4.5], [5.6, -4.5], [-6.2, -16], [6.2, -16]]) {
      const ayak = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 1.35, 10), M.zirh);
      ayak.position.set(tx, 0.675, tz); ayak.castShadow = true; g.add(ayak);
      const canak = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.24, 0.34, 10), M.zirh);
      canak.position.set(tx, 1.45, tz); g.add(canak);
      const alev = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.68, 8), M.alev);
      alev.position.set(tx, 1.88, tz); g.add(alev);
      alevler.push(alev);
      if (tz > -10) {
        const l = new THREE.PointLight(0xff8c36, 4.5, 18, 1.5);
        l.position.set(tx, 2.25, tz); g.add(l);
        isiklar.push(l);
      }
    }
  }

  function fpsSilahKur(g, M) {
    fpsGrup = new THREE.Group();
    fpsGrup.position.set(0, 1.72, 2.85);

    // SAĞ KOL + ŞÖVALYE KILICI (zırhlı eldiven, deri kabza, çelik balçak, çift ağızlı uzun kılıç)
    kilicGrup = new THREE.Group();
    // Avuç, mevcut kabzanın etrafında. Görsel el aynı grubun hareketini izler.
    const sagKol = O.fpsElYap(1, "zirh");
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
    // Bilek kalkanın arkasında kalır; manşet alt kenardan doğal biçimde görünür.
    const solKol = O.fpsElYap(-1, "zirh");
    solKol.position.set(-0.113, -0.216, 0.142);
    solKol.rotation.set(0.28, -0.66, 0.59);
    solKol.scale.multiplyScalar(0.96);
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

  function askerYap(M, seviye) {
    const g = new THREE.Group();
    const tunikR = TUNIK_RENK[Math.floor(Math.random() * TUNIK_RENK.length)];
    const zR = ZIRH_RENK[Math.floor(Math.random() * ZIRH_RENK.length)];
    const l = [];
    // Bacaklar + dizlik
    for (const sx of [-0.17, 0.17]) {
      silL(l, 0x2c2a29, sx, 0.42, 0, 0.095, 0.84, 0, 0, 8);
      kutu(l, zR, sx, 0.45, 0.06, 0.14, 0.16, 0.12);
    }
    // Zırhlı gövde + tunik
    kutu(l, tunikR, 0, 1.12, 0, 0.54, 0.68, 0.32);
    kutu(l, zR, 0, 1.24, 0.02, 0.56, 0.42, 0.35);
    // Omuzluklar (pauldrons)
    for (const sx of [-0.36, 0.36]) kureL(l, zR, sx, 1.38, 0, 0.16, 0.14, 0.16, 10);
    // Miğfer (greathelm) + vizör yarığı
    silL(l, zR, 0, 1.72, 0, 0.175, 0.34, 0, 0, 12);
    kutu(l, 0x121417, 0, 1.73, 0.155, 0.24, 0.045, 0.06);
    if (seviye >= 2) kutu(l, 0x8f221e, 0, 1.94, -0.02, 0.06, 0.18, 0.26); // şövalye sorgucu
    const govdeMesh = ag(l, true);
    g.add(govdeMesh);

    // Kılıç kolu (saldırı animasyonu için ayrı grup)
    const kol = new THREE.Group();
    kol.position.set(0.38, 1.35, 0);
    const kolMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.52, 8), M.zirh);
    kolMesh.position.set(0, -0.22, 0.12); kolMesh.rotation.x = 0.55; kol.add(kolMesh);
    const dKilic = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.95, 0.022), M.kilic);
    dKilic.position.set(0, -0.05, 0.58); dKilic.rotation.x = PI * 0.42; kol.add(dKilic);
    g.add(kol);

    // Sol elde kalkan (seviye 2+)
    if (seviye >= 2) {
      const k = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.05), M.zirh);
      k.position.set(-0.38, 1.12, 0.24); k.rotation.y = 0.25; g.add(k);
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
      alevler.forEach((a, i) => { a.scale.y = 0.85 + Math.sin(zm * 14 + i * 2) * 0.22; });
      O.hPoz.set(0, 1.72, 2.85);
      O.hBak.set(0, 1.52, -4.5);
    },
    guncelle(dt) {
      if (bitti) return 0;
      sure += dt;
      const zm = O.zaman();
      alevler.forEach((a, i) => { a.scale.y = 0.85 + Math.sin(zm * 15 + i * 2.1) * 0.25; });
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
      const kHedef = elHedef.sol ? _a.set(elHedef.sol.x, elHedef.sol.y + 0.12, elHedef.sol.z + 0.06)      // kamera: kalkan sol ele bağlı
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
