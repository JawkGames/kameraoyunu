// Interactive Game — BOWLING (1 kişi) ve BOWLING DÜELLOSU (2 kişi)
// Yumruklarını sağa sola çevirerek nişan al. Güç çubuğu gidip gelir: ellerini kaldırınca topu fırlatırsın. Ortada bırakmak en iyisi.
// 5 tur, her turda 2 atış. Strike ve spare bonus verir. 2 kişi: sırayla oynanır, toplamı yüksek olan kazanır.
import ortakKur from "./yeniOrtak.js";
import { sporAg, sporMat } from "./spor-dokulari.js";
const ELDE_BOY = .48, ELDE_Y = -.28, ELDE_Z = -.82;
const GOZ_Y = 1.64, GOZ_GERI = 1.3;
export function bowlingElDurusu(faz, t = 0, nesne = null) {
  const el = (konum,donus) => ({konum,donus});
  if (faz === "hazir") return {tutus:"bowling", nesne, poz:[
    el([-.177,-.353,-.647],[.39,-.59,-.27]),
    el([ .139,-.226,-.648],[.19, .68, .18])
  ]};
  // Sağ el topu takip edip omuz hizasına çıkar; sol destek eli geri çekilir.
  const u=Math.max(0,Math.min(1,t/.55)), sal=faz==="yuru"?(1-u)*Math.min(1,u*7+.24):0;
  return {tutus:"bowling", nesne:null, poz:[
    el([-.245,-.408,-.46],[.22,-.28,-.17]),
    el([ .245-sal*.10,-.407+sal*.36,-.47-sal*.30],[.19+sal*.44,.24+sal*.19,.14])
  ]};
}
export default function bowlingKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, oyuncuYeni, surus, girdiOku, kamYeni, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const AD = O.oyuncuAdlari, KARE = 5, Z0 = -4.2, ZP = 18, GENIS = 2.1, TR = 0.45;

  // Profil boyunca kesintisiz lobut ve boyuna oturan iki kırmızı şerit.
  let pinGeo;
  const pinMat=sporMat(O,"boya",{roughness:.51,bumpScale:.004});
  function pinYap() {
    if (!pinGeo) {
      const profil = [[0,0],[0.15,0],[0.185,0.02],[0.208,0.11],[0.25,0.26],[0.256,0.37],
        [0.237,0.47],[0.18,0.59],[0.134,0.68],[0.113,0.76],[0.112,0.84],[0.13,0.91],
        [0.165,0.99],[0.169,1.06],[0.147,1.13],[0.095,1.174],[0,1.19]];
      const forme = new THREE.LatheGeometry(profil.map(([x,y]) => new THREE.Vector2(x,y)),32);
      const l = [p(forme,0xfff9ef)];
      for (const [y,r] of [[0.722,0.126],[0.819,0.113]]) {
        l.push(p(O.simit(r,0.013,PI*2,30),0xa5443e,0,y,0,PI/2,0,0,1,1,2.35));
      }
      pinGeo = birlestir(l,true);
    }
    const pin = new THREE.Mesh(pinGeo,pinMat);
    pin.castShadow = true;
    return pin;
  }

  function topYap(renk) {
    const top = new THREE.Group(), yuzey = new THREE.SphereGeometry(TR,80,56);
    const pos = yuzey.attributes.position, renkler = [], ton = new THREE.Color();
    const baz = new THREE.Color(renk).lerp(new THREE.Color(0x2c3a40),.68), mor = new THREE.Color(0x182a37), acik = new THREE.Color(0x9aa19b);
    const delikler = [[-0.11,0.30,-0.315],[0.11,0.30,-0.315],[0,0.13,-0.43]].map(a => new THREE.Vector3(...a).normalize());
    const v = new THREE.Vector3();
    for (let i=0; i<pos.count; i++) {
      v.fromBufferAttribute(pos,i).normalize();
      const t = Math.sin(8*v.y+3*v.x+3*Math.sin(5*v.z+2*v.y));
      ton.copy(baz).lerp(mor,0.36+0.36*t).lerp(acik,Math.pow(Math.abs(t),15)*0.10);
      for (const n of delikler) {
        const d = n.distanceTo(v);
        if (d<0.165) {
          ton.set(0x161a19);
          v.multiplyScalar(TR*(0.83+d));
          pos.setXYZ(i,v.x,v.y,v.z);
          break;
        }
      }
      ton.toArray(renkler,renkler.length);
    }
    yuzey.setAttribute("color", new THREE.Float32BufferAttribute(renkler,3));
    yuzey.computeVertexNormals();
    const m = new THREE.Mesh(yuzey,sporMat(O,"boya",{roughness:.32,bumpScale:.003,envMapIntensity:.55}));
    m.scale.setScalar(.76); m.position.y = TR*.76; m.castShadow = true; top.add(m);
    const delik = new THREE.CircleGeometry(0.064,24);
    const mat = new THREE.MeshBasicMaterial({ color:0x282c2b });
    for (const n of delikler) {
      const ic = new THREE.Mesh(delik,mat);
      ic.position.copy(n).multiplyScalar(TR-0.003);
      ic.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),n);
      m.add(ic);
    }
    return top;
  }

  function oyun(iki) {
    let grup, ks = [], kamB = kamYeni(), pinler = [], top, eldeTop, ok, faz, fazT, aktif, kare, atis, puan, mesaj, mesajT, bitti, bitisT, bitirildi, topS, yer, kalanOnce;
    function dunya(g) {
      const zem = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), K.cevre.yuzey("salon", 200, 200, 0x7b838e)); zem.rotation.x = -PI / 2; zem.position.y = -0.05; g.add(zem);
      const doku = O.dokuYap(512, 2048, (c,w,h) => {
        c.fillStyle = "#774128"; c.fillRect(0,0,w,h);
        for (let i=0;i<20;i++) {
          const x = i*w/20;
          for (let j=-1;j<6;j++) {
            const y = j*370 + i*133%370;
            c.fillStyle = ["#a6815b","#c8a774","#bc9a70","#d2b17c"][(i*3+j+4)%4];
            c.fillRect(x,y,w/20-0.65,369);
            c.strokeStyle = "#72371527";
            for (let k=1;k<10;k++) {
              const u = x + k*2.5;
              c.beginPath(); c.moveTo(u,y);
              c.bezierCurveTo(u+5,y+90,u-6,y+220,u,y+370); c.stroke();
            }
          }
        }
        // Tekerlekli bakım ve yağlama izleri, bir yana yığılmayan meşe damarları.
        for(let j=0;j<190;j++){
          const x=(15+j*179.3)%(w-20), y=130+j*j*149%(h-170);
          c.strokeStyle=j%6===0 ? "#71492a25" : "#fff4d317"; c.lineWidth=.38+j%4*.32;
          c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+Math.sin(j)*1.4,y+21,x+Math.sin(j*2)*4,y+14+j%33); c.stroke();
        }
        c.fillStyle = "#443b35";
        for (let i=-3; i<=3; i++) {
          const x=w/2+i*58,y=h*0.32-Math.abs(i)*33;
          c.beginPath(); c.moveTo(x,y+34); c.lineTo(x-10,y); c.lineTo(x+10,y); c.fill();
          c.beginPath(); c.arc(x,0.13*h,4,0,PI*2); c.fill();
        }
        c.fillRect(0,h*0.068,w,9);
      });
      const pist = new THREE.Mesh(new THREE.PlaneGeometry(GENIS * 2, 30), new THREE.MeshStandardMaterial({ map: doku, roughness: 0.29, metalness: 0.02 })); pist.rotation.x = -PI / 2; pist.position.set(0, 0.01, 10); K.cevre.kaplama.uygula(pist.material, "tahta"); g.add(pist);
      const o = [], par = [];
      kutu(o, 0x282b2d, -GENIS - 0.5, 0.0, 10, 0.9, 0.2, 30); kutu(o, 0x282b2d, GENIS + 0.5, 0.0, 10, 0.9, 0.2, 30);
      kutu(o, 0x524b3c, -GENIS - 1.15, 0.35, 10, 0.45, 0.7, 30); kutu(o, 0x524b3c, GENIS + 1.15, 0.35, 10, 0.45, 0.7, 30);
      kutu(par, 0x9f9a81, -GENIS - 1.15, 0.74, 10, 0.14, 0.08, 30); kutu(par, 0x9f9a81, GENIS + 1.15, 0.74, 10, 0.14, 0.08, 30);
      kutu(o, 0x303638, 0, 1.8, 26, 10.5, 3.6, 0.8); kutu(o, 0x505355, 0, 3.85, 25.5, 9.6, 0.9, 0.5);
      kutu(par, 0xbca570, 0, 3.85, 25.2, 8.6, 0.32, 0.12);
      kutu(o, R.kirmizi, -3.6, 0.45, ZP + 1.5, 0.35, 0.9, 5.4); kutu(o, R.kirmizi, 3.6, 0.45, ZP + 1.5, 0.35, 0.9, 5.4);
      // Sabit lobutları dört kulvar için tek seferde çiz.
      const sabit = new THREE.InstancedMesh(pinYap().geometry, pinMat, 40);
      const matris = new THREE.Matrix4();
      let no = 0;
      // Komşu kulvarlar, tavan kemerleri ve lobut makinesinin ışıklı alınlığı.
      for (const yan of [-1,1]) {
        const neon = yan<0 ? 0xb8bfba : 0xc9b895;
        for (const dx of [10.2,16.7]) {
          const komsu = pist.clone(); komsu.position.x = yan*dx; g.add(komsu);
          for (const k of [-1,1]) {
            kutu(o,0x363d3b,yan*dx+k*2.45,0.1,10,0.62,0.2,30);
            kutu(par,neon,yan*dx+k*2.45,0.23,10,0.09,0.04,30);
          }
          for (const [x,z] of pinDiz()) {
            sabit.setMatrixAt(no++,matris.makeTranslation(yan*dx+x,0,z));
          }
        }
        for (let i=0;i<6;i++) {
          const z = 1+i*4.6;
          kutu(o,0x525a5a,yan*5.3,4.65,z,0.25,9.3,0.3);
          kutu(par,neon,yan*5.13,4.2,z,0.09,8.4,0.14);
          kutu(o,0x59615e,yan*4.33,7.38,z,0.35,3.22,0.35,0,0,-yan*0.63);
          kutu(par,neon,yan*4.28,7.35,z-0.19,0.13,3.22,0.1,0,0,-yan*0.63);
          kutu(o,0x434748,yan*1.7,8.65,z,3.45,0.3,0.32);
          kutu(par,0xffde89,yan*1.7,8.48,z,2.65,0.06,0.22);
        }
        for (let i=0;i<4;i++) {
          const x = yan*(2.35+0.6*i);
          for (const k of [-1,1]) kutu(par,neon,x,2.3+k*0.26,25.4,0.16,0.74,0.08,0,0,yan*k*0.7);
        }
        for (let i=0;i<26;i++) kutu(par,neon,yan*3.25,0.42,-4+i*1.1,0.46,0.09,0.59);
      }
      kutu(par,0xffe2b0,0,2.48,25.32,3.4,0.08,0.06);      // pano üstü LED çizgi
      g.add(sabit);
      // Parke yanındaki top rafları ve pin makinesinin havalandırma panelleri.
      for (const yan of [-1, 1]) {
        const x = yan * (GENIS + 4.3);
        for (const y of [0.33, 0.83]) {
          kutu(o, 0x586076, x, y, 6.6, 1.18, 0.12, 3.7);
          for (let i = 0; i < 5; i++) kureL(o, [0x3d5963, 0x74494c, 0x746146, 0x3f5c55, 0x585667][i],
            x, y + 0.33, 5.15 + i * 0.69, 0.28, 0.28, 0.28, 12);
        }
        for (const z of [4.77, 8.42]) kutu(o, 0x3c4254, x, 0.64, z, 1.2, 1.28, 0.11);
        for (let j = 0; j < 7; j++) kutu(o, 0x586279, yan * 3.36, 1.36 + j * 0.23, 25.54, 2.06, 0.07, 0.09);
      }
      const tesis = [];
      for (const yan of [-1,1]) {
        const x=yan*(GENIS+.52);
        for(let j=0;j<18;j++) {
          const z=-3.9+j*1.53;
          kutu(tesis,0x686867,x,.107,z,.68,.022,.041);
          silL(tesis,0x858782,x-.23,.126,z,.022,.018,0,0,8);
          silL(tesis,0x858782,x+.23,.126,z,.022,.018,0,0,8);
        }
        K.cevre.boruL(tesis,0x7d817b,yan*5.32,1.1,24.9,yan*5.32,7.74,24.9,.045);
        K.cevre.boruL(tesis,0x7d817b,yan*5.32,7.74,24.9,yan*5.32,7.74,-3.4,.045);
      }
      kutu(tesis,0x4b5252,0,.77,24.59,8.2,1.52,.36);
      kutu(tesis,0x292c2e,0,.24,24.36,6.7,.54,.09);
      for(let j=-13;j<=13;j++) kutu(tesis,0x525955,j*.27,1.11,24.34,.028,.63,.043);
      const salon=[], camKure=new THREE.SphereGeometry(.28,14,10);
      for(const yan of [-1,1]){
        kutu(salon,0x30231a,yan*5.45,2.9,9.7,.36,6.9,31);
        kutu(salon,0x614630,yan*5.22,.44,9.7,.17,.87,31);
        for(let j=0;j<8;j++){
          const x=yan*2.7,z=-2.7+j*3.8;
          kutu(tesis,0x665545,x,5.51,z,.036,2.44,.036);
          kutu(tesis,0x715b43,x,4.36,z,.24,.15,.24);
          par.push(p(camKure,0xffca8e,x,4.10,z));
          if(j%2===0){kutu(salon,0x584030,yan*4.52,.43,z,1.19,.85,2.47);kutu(salon,0x795d43,yan*4.38,.88,z,1,.17,2.33);}
        }
      }
      g.add(sporAg(O,salon,"ceviz",{},false));
      g.add(sporAg(O,o,"boya"),sporAg(O,tesis,"metal"),ag(par,false,O.mParlak));
      ok = new THREE.Mesh(new THREE.PlaneGeometry(0.125, 22), new THREE.MeshBasicMaterial({ color: 0xbca570, transparent: true, opacity: 0.46 })); ok.rotation.x = -PI / 2; ok.position.set(0, 0.04, 6.8); g.add(ok);
    }
    function pinDiz() { const k = []; for (let r = 0; r < 4; r++) for (let c = 0; c <= r; c++) k.push([(c - r / 2) * 0.78, ZP + r * 0.9]); return k; }
    function pinSifirla(hepsi) {
      pinDiz().forEach((q, i) => { const pn = pinler[i]; if (hepsi || pn.ayakta) { pn.ayakta = true; pn.g.visible = true; pn.g.position.set(q[0], 0, q[1]); pn.g.rotation.set(0, 0, 0); pn.x = q[0]; pn.z = q[1]; pn.dusT = 0; } else pn.g.visible = false; });
    }
    function yaz() {
      const pc = (iki ? ks.map((_, i) => puan[i]) : [puan[0]]), pm = Math.round(Math.abs(Math.sin(topS)) * 10);
      const cubuk = "▓".repeat(pm) + "░".repeat(10 - pm), ikon = faz === "hazir" ? "  🎳 " + cubuk : "";
      if (iki) { O.solYaz(AD[0] + " 🎳 " + pc[0] + (aktif === 0 ? " ◀" : "")); O.sagYaz(AD[1] + " 🎳 " + pc[1] + (aktif === 1 ? " ◀" : "")); hud(T("Tur") + " " + (kare + 1) + "/" + KARE + ikon + (mesajT > 0 ? "   " + mesaj : "")); }
      else hud(T("Tur") + " " + (kare + 1) + "/" + KARE + "   🎳 " + pc[0] + ikon + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function sahne_(dt) {
      const zm = O.zaman();
      ks.forEach((s, i) => { const on = i === aktif && !bitti; s.g.position.set(on ? s.aim : (i ? 4.6 : -4.6), 0, on ? Z0 - 1.3 : Z0 - 1.5); s.g.rotation.y = 0; });
      top.visible = faz === "yuru" && !bitti;
      if (faz === "hazir") top.children[0].rotation.x = 0;
      ok.visible = faz === "hazir";
      ok.position.x = ks[aktif].aim;
      pinler.forEach(pn => { if (pn.dusT > 0) { pn.dusT -= dt; const t = 1 - Math.max(0, pn.dusT) / 0.6; pn.g.rotation.set(pn.dz * PI / 2 * t, 0, -pn.dx * PI / 2 * t); pn.g.position.x += pn.dx * dt * 1.4; pn.g.position.z += pn.dz * dt * 1.4; pn.g.position.y = Math.sin(t * PI) * 0.35; } });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => surucuDurus(q, ks[i], i ? ks[i].D : O.D, i === aktif && faz === "hazir" ? 0 : 1));
      // Sırayla oynanan tek kulvar: izleyici/omuz kamerası değil, atan kişinin bakışı.
      const a=ks[aktif].aim;
      kamB.poz.set(a,GOZ_Y,Z0-GOZ_GERI); kamB.bak.set(a,.84,ZP);
      O.hPoz.copy(kamB.poz); O.hBak.copy(kamB.bak);
    }
    function at() {
      const s = ks[aktif]; if (faz !== "hazir" || fazT > 0 || bitti) return;
      const pm = Math.abs(Math.sin(topS)); yer = { x: s.aim, z: Z0, hook: (pm - 0.7) * 2.2, v: 13 + pm * 6, ilk: s.aim, t: 0 }; faz = "yuru"; fazT = 0; O.cal("bowlingAt", 0.65, 0.9 + pm * 0.2);
    }
    function dusur(pn, dx, dz) { if (!pn.ayakta) return; pn.ayakta = false; const l = Math.hypot(dx, dz) || 1; pn.dx = dx / l; pn.dz = dz / l; pn.dusT = 0.6; }
    function topAdim(dt) {
      yer.t += dt; yer.z += yer.v * dt; const u = Math.max(0, (yer.z - Z0) / (ZP - Z0)); yer.x = yer.ilk + yer.hook * u * u;
      // Görsel bırakma animasyonu pin hesabına girmez; gerçek konum yer.x / yer.z olarak kalır.
      const p=Math.min(1,yer.t/.22), q=p*p*(3-2*p), b=ELDE_BOY+(1-ELDE_BOY)*q, r=TR*.76;
      top.scale.setScalar(b);
      const ilkY=GOZ_Y+ELDE_Y-.03, ilkZ=Z0-GOZ_GERI-ELDE_Z-.01;
      top.position.set(yer.ilk+(yer.x-yer.ilk)*q,r+(ilkY-r)*(1-p*p)-r*b,ilkZ+(yer.z-ilkZ)*q);
      top.children[0].rotation.x += dt * yer.v / TR * q;
      if (Math.abs(yer.x) > GENIS - 0.1 && yer.z < ZP - 1) { yer.x = Math.sign(yer.x) * (GENIS + 0.3); top.position.x = yer.x; yer.hook = 0; yer.ilk = yer.x; if (!yer.oluk) { yer.oluk = true; O.cal("duvarCarp", 0.4, 0.7); } }
      if (!yer.oluk) pinler.forEach(pn => {
        if (!pn.ayakta) return; const dx = pn.x - yer.x, dz = pn.z - yer.z;
        if (dx * dx + dz * dz < (TR + (iki?0.26:O.Z().kolay?0.48:O.Z().zor?0.16:0.26)) ** 2) { dusur(pn, dx || 0.1, 0.5 + Math.abs(dz)); O.cal("lobutDevril", 0.75, 0.92 + Math.random() * 0.18); pinler.forEach(q => { if (q.ayakta && Math.hypot(q.x - pn.x, q.z - pn.z) < 1.0 && Math.random() < 0.72) dusur(q, q.x - pn.x + (Math.random() - 0.5) * 0.4, q.z - pn.z + 0.3); }); }
      });
      if (yer.z > ZP + 4) { faz = "bekle"; fazT = 1.3; top.visible = false; if (!yer.oluk) pinler.forEach(pn => { if (pn.ayakta) pn.g.visible = true; }); }
    }
    return {
      id: iki ? "bowling2" : "bowling", esi: iki ? "bowling" : undefined, ad: iki ? "Bowling Düellosu" : "Bowling", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: false,
      ipucu: iki ? "Sağa sola adım atıp nişan alın; güç çubuğu ortadayken kolunuzu aşağıdan öne savurup topu fırlatın. Sırayla oynanır, 5 turun toplamı yüksek olan kazanır" : "Sağa sola adım atıp nişan al; güç çubuğu ortadayken kolunu aşağıdan öne savurup topu fırlat. 5 turda mümkün olduğunca çok lobut devir; strike ve spare bonus verir",
      ogretici: [
        { tr: "Sağa sola adım at: nişan al", a: { ...PZ.duz, x: -0.3 }, b: { ...PZ.duz, x: 0.3 }, efekt: "🎯↔️", sonuc: "" },
        { tr: "Güç çubuğu ortadayken kolunu aşağıdan öne savur", a: { yan: true, kol: -0.9, x: 0.1 }, b: { yan: true, kol: 1.9, x: 0.1 }, efekt: "⬆️🎳", sonuc: "Top fırlar" },
        { tr: "Lobutları devir", a: PZ.duz, b: PZ.duz, efekt: "🎳💥", sonuc: "Hepsini devirirsen strike" },
        { tr: "5 turun toplamı kazanır", a: PZ.duz, b: PZ.duz, efekt: "🏆🎳", sonuc: iki ? "Sırayla oynanır" : "Strike ve spare bonus verir" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); pinler = []; pinDiz().forEach(q => { const g = pinYap(); grup.add(g); pinler.push({ g, x: q[0], z: q[1], ayakta: true, dusT: 0, dx: 0, dz: 0 }); });
        top = topYap(R.mavi); grup.add(top);
        // Aynı topun paylaşılan geometrili kopyası, yalnızca oyuncunun elinde çizilir.
        eldeTop = top.clone(); eldeTop.scale.setScalar(ELDE_BOY);
        eldeTop.position.set(0,ELDE_Y-TR*.76*ELDE_BOY,ELDE_Z);
        eldeTop.rotation.set(-.13,PI,0);
        ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = new THREE.Group(); grup.add(s.g); ks.push(s); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        ks.forEach((s, i) => Object.assign(s, { x: 0, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, aim: 0, arm: true, en: { onc: null, e: 0 } }));
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 0, 0, 0.68, PI));
        aktif = 0; kare = 0; atis = 0; puan = [0, 0]; mesaj = ""; mesajT = 0; bitti = false; bitirildi = false; bitisT = 0; faz = "hazir"; fazT = 1.0; topS = 0; yer = { x: 0, z: Z0, hook: 0, v: 0, ilk: 0, t: 0 }; kalanOnce = 10;
        pinSifirla(true); top.visible = true; O.fov(60); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      fpsOyuncu() { return aktif ?? 0; },
      fpsPoz(i) { return bitti || i!==aktif ? {tutus:"bowling",nesne:null,poz:[{gizle:true},{gizle:true}]} : bowlingElDurusu(faz,yer?.t,eldeTop); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; if (iki) { const k = puan[0] === puan[1] ? -1 : puan[0] > puan[1] ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🎳 " + puan[0] + "  •  🎳 " + puan[1] }); } else O.bitir(puan[0], { baslik: T("Oyun bitti!"), satir: "🎳 " + puan[0] }); }
          return 0;
        }
        mesajT = Math.max(0, mesajT - dt); fazT = Math.max(0, fazT - dt); topS += dt * 2.4;
        const s = ks[aktif], sal = s.salla || 0; ks.forEach(q => surus(q, dt, { vmax: 0, don: 0 }, iki)); ks.forEach(q => { q.x = 0; q.z = 0; q.salla = 0; });
        if (faz === "hazir") {
          if (O.kameraKontrol()) { if (s.kamT > 0) s.aim += (sinirla(-s.kayH, -1, 1) * (GENIS - 0.6) - s.aim) * us(dt, 5); if (sal > 0) at(); }      // yana adım: nişan • kolu aşağıdan savur: atış
          else { s.aim = sinirla(s.aim - s.dir * 2.4 * dt, -GENIS + 0.6, GENIS - 0.6); if (s.elH < 0.5) s.arm = true; if (s.arm && s.elH > 0.78 && s.el > 0.55) { s.arm = false; at(); } }
        } else if (faz === "yuru") topAdim(dt);
        else if (faz === "bekle" && fazT <= 0) {
          const ayakta = pinler.filter(pn => pn.ayakta).length, dusen = kalanOnce - ayakta; kalanOnce = ayakta;
          let pt = dusen; if (atis === 0 && ayakta === 0) { pt += 5; mesaj = "💥 " + T("Strike!"); mesajT = 1.8; O.cal("kazan", 0.8); } else if (atis === 1 && ayakta === 0) { pt += 3; mesaj = "✨ " + T("Spare!"); mesajT = 1.8; O.cal("kazan", 0.6); } else if (dusen === 0) { mesaj = T("Oluk!"); mesajT = 1.4; O.cal("yanlis", 0.4); } else { mesaj = "🎳 +" + dusen; mesajT = 1.2; }
          puan[aktif] += pt; pinler.forEach(pn => { if (!pn.ayakta) pn.g.visible = false; });
          if (atis === 0 && ayakta > 0) { atis = 1; faz = "hazir"; fazT = 0.7; top.visible = true; }
          else {
            atis = 0; kalanOnce = 10; pinSifirla(true); const son = !iki || aktif === 1;
            if (iki) { aktif = 1 - aktif; if (aktif === 0) kare++; } else kare++;
            if (kare >= KARE) { bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); } else { faz = "hazir"; fazT = 0.7; top.visible = true; }
          }
        }
        sahne_(dt); yaz();
        return 0;
      },
      tus(k) { const t = String(k); const ok1 = iki ? (aktif === 0 ? (t === "w" || t === " ") : (t === "ArrowUp" || t === "Enter")) : (t === " " || t === "ArrowUp" || t === "w" || t === "Enter"); if (ok1) at(); },
      dokun() { if (!iki) at(); },
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(ks[i], H, dt || 0.033); }); }
        else girdiOku(ks[0], P, dt || 0.033);
      },
      onizle() { this.ac(); ks[0].aim = 0.5; pinler.forEach((pn, i) => { if (i === 0 || i === 2 || i === 5) dusur(pn, i % 2 ? 1 : -1, 1); }); faz = "hazir"; sahne_(0.3); pinler.forEach(pn => { pn.dusT = 0.2; }); sahne_(0.1); yaz(); O.hPoz.set(iki ? -0.56 : 1.1,1.62,12.8); O.hBak.set(0,0.8,18.2); top.scale.setScalar(1); top.position.set(iki ? 0.52 : 0.02,0,15.48); top.visible = true; ok.visible = false; }
    };
  }
  return [oyun(false), oyun(true)];
}
