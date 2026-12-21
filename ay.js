// Interactive Game — AY ARACI (1 kişi) ve AY YARIŞI (2 kişi)
// Ay yüzeyinde oyuncak keşif aracıyla parlayan kristalleri topla. Sağ ayağını sağa aç: araç gider. Yumruklar direksiyondur.
// Ellerini hızla yukarı kaldır: araç zıplar (Ay'da yerçekimi az!). Kraterlere düşme, meteor gölgelerinden kaç.
// 2 kişi: aynı kristalleri paylaşırsınız, süre bitince çok kristal toplayan kazanır.
import { yuzeyDokulari } from "./asinma-dokulari.js";
import ortakKur from "./yeniOrtak.js";
export default function ayKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, ufukDekor, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const SINIR = 56, AD = O.oyuncuAdlari;
  const KRATER = [[-10, -14, 3.2], [14, -8, 2.8], [-22, 8, 3.4], [8, 16, 3.0], [26, 20, 2.8], [-12, 30, 3.2], [30, -26, 3.4], [-34, -22, 3.0], [0, -34, 3.2], [-4, 2, 2.6], [20, 38, 3.0], [-40, 20, 2.8]];

  function aracYap(renk) {
    const g = new THREE.Group(), l = [], par = [];
    if(renk?.oyuncu==null)renk=new THREE.Color(renk).lerp(new THREE.Color(0xbcb8ab),.70).getHex();
    l.push(p(O.yKutu(1.58, 0.52, 2.76, 0.14), renk, 0, 0.9, 0)); kutu(l, renk, 0, 1.18, -0.2, 1.4, 0.16, 1.8); kutu(l, R.gri, 0, 0.7, 0, 1.2, 0.2, 3.0);
    kutu(l, 0x26324a, -1.45, 1.45, -0.5, 1.2, 0.05, 1.1, 0, 0, 0.35); kutu(l, 0x26324a, 1.45, 1.45, -0.5, 1.2, 0.05, 1.1, 0, 0, -0.35); silL(l, R.gri, -0.8, 1.2, -0.5, 0.04, 0.7, 0, PI / 2 - 0.35, 5); silL(l, R.gri, 0.8, 1.2, -0.5, 0.04, 0.7, 0, -PI / 2 + 0.35, 5);
    silL(l, R.gri, 0.5, 1.6, -1.0, 0.04, 0.9, 0, 0, 5); kureL(l, R.beyaz, 0.5, 2.1, -1.0, 0.35, 0.12, 0.35, 8);
    silL(l, R.gri, -0.5, 1.5, 0.9, 0.03, 1.0, 0, 0, 5); kutu(l, renk, -0.35, 1.9, 0.9, 0.5, 0.3, 0.04);
    for (const sx of [-1, 1]) for (const z of [-1.1, 0, 1.1]) { K.cevre.tekerTak(g, sx * 0.95, 0.4, z, 0.4, 0.34, 0x8e8f89, "arazi"); kutu(l, R.gri, sx * 0.7, 0.55, z, 0.4, 0.08, 0.1); }
    kureL(par, 0xfff6c0, -0.4, 0.95, 1.4, 0.12, 0.12, 0.06, 8); kureL(par, 0xfff6c0, 0.4, 0.95, 1.4, 0.12, 0.12, 0.06, 8);
    for (const yan of [-1, 1]) {
      const egim = yan * -0.35;
      for (let panel = 0; panel < 4; panel++) for (let j = 0; j < 3; j++) {
        const x = (panel - 1.5) * 0.267;
        kutu(l, (panel + j) % 2 ? 0x1c2a44 : 0x243552, yan * 1.45 + x * Math.cos(egim), 1.486 + x * Math.sin(egim), -0.82 + j * 0.326, 0.247, 0.018, 0.305, 0, 0, egim);
      }
      kutu(l, 0xa8894a, yan * 0.76, 0.95, 0.89, 0.11, 0.25, 0.81);
      kutu(l, 0x2a2c30, yan * 0.76, 0.78, 0.13, 0.13, 0.16, 0.59);
      kutu(l, 0xe4eafa, yan * 0.58, 1.07, -1.363, 0.18, 0.15, 0.043);
    }
    kutu(l, 0x26374d, 0, 0.94, 1.39, 0.54, 0.25, 0.067);
    silL(l, 0xd9dfe1, 0.47, 2.05, -1.0, 0.31, 0.11, 0.28, 0.32, 22);
    for (const yan of [-1, 1]) {
      for (const z of [-1.03, 0, 1.03]) {
        K.cevre.boruL(l, 0x3a3c40, yan * 0.6, 0.64, z - 0.31, yan * 0.86, 0.4, z, 0.042);
        K.cevre.boruL(l, 0x9c8a5c, yan * 0.54, 0.73, z + 0.25, yan * 0.86, 0.4, z, 0.033);
      }
      kutu(l, 0x2d3035, yan * 0.83, 1.063, -0.84, 0.19, 0.34, 0.71);
      for (let j = 0; j < 5; j++) kutu(l, 0xa8894a, yan * 0.954, 1.058, -1.065 + j * 0.109, 0.034, 0.23, 0.049);
    }
    for(const side of [-1,1]){
      K.cevre.boruL(l,0xa6a49b,side*.68,1.06,.98,side*.52,1.88,.45,.044);
      K.cevre.boruL(l,0xb5b3aa,side*.52,1.88,.45,side*.59,1.76,-.68,.047);
      K.cevre.boruL(l,0x989994,side*.59,1.76,-.68,side*.76,1.08,-1.02,.045);
      kutu(l,0x343c3e,side*.56,1.18,1.36,.29,.22,.094);
      kutu(par,0xe9f9ff,side*.56,1.18,1.415,.227,.135,.017);
      kutu(l,0xb29964,side*.81,.88,-.27,.24,.27,.45);
      for(let j=0;j<5;j++)kutu(l,0x494b48,side*.942,.771+j*.05,-.27,.014,.014,.38);
    }
    K.cevre.boruL(l,0xbdbcb1,-.52,1.88,.45,.52,1.88,.45,.043);
    K.cevre.arkaDonanim(l, 0, 0.96, -1.37, 1.43, 0x9c3a2a);
    const metal=K.cevre.dogal.clone();Object.assign(metal,yuzeyDokulari(THREE,"denizCelik"),{roughness:.84,metalness:.42,bumpScale:.014});
    const shell=new THREE.Mesh(birlestir(l,true),metal);shell.castShadow=true;shell.receiveShadow=true;
    const uv=shell.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/24,uv.getY(i)/24);
    g.add(shell, ag(par, false, O.mParlak)); return g;
  }
  function oyun(iki) {
    let grup, araclar = [], kamB = [kamYeni(), kamYeni()], kris = [], met = [], puan = [0, 0], sure, bitti, bitisT, bitirildi, metT, nokta = [];
    const rastgele = () => { for (let i = 0; i < 20; i++) { const a = Math.random() * 6.28, r = 8 + Math.random() * (SINIR - 12), x = Math.cos(a) * r, z = Math.sin(a) * r; if (!KRATER.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr + 1.8)) return [x, z]; } return [5, 5]; };
    function dunya(g) {
      const doku = O.dokuYap(512, 512, (c, w, h) => {
        c.fillStyle = "#8b8784"; c.fillRect(0, 0, w, h);
        for (let i = 0; i < 2600; i++) { c.fillStyle = Math.random() > 0.5 ? "rgba(60,62,70,.22)" : "rgba(220,222,230,.2)"; c.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 2 + Math.random() * 4); }
        for(let i=0;i<2400;i++){const x=i*43.173%w,y=i*i*7.177%h,r=.54+i%7*.27;c.fillStyle=i%3?"#524d4b44":"#c4bab255";c.fillRect(x,y,r,1.2*r);}
      });
      doku.wrapS = doku.wrapT = THREE.RepeatWrapping; doku.repeat.set(12, 12);
      const ground=new THREE.PlaneGeometry(136,136,144,144).rotateX(-PI/2),v=ground.attributes.position,colors=[],c=new THREE.Color();
      for(let i=0;i<v.count;i++){
        const x=v.getX(i),z=v.getZ(i);let y=0,shade=1;
        const n=Math.sin(x*.36+z*.12)*Math.cos(z*.27-x*.21)+.28*Math.sin(x*1.9+z*1.6);
        for(const [cx,cz,r] of KRATER){const dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz)/r*(1+.06*Math.sin(Math.atan2(dz,dx)*3+cx));if(d>1.62)continue;
          y+=-.82*Math.max(0,1-d*d)+.32*Math.exp(-((d-.97)**2)/.036);
          shade=Math.min(shade,.48+d*.43);
        }
        v.setY(i,y+.036*n);c.setRGB(shade+.067*n,shade*.98+.05*n,shade*.96+.041*n).toArray(colors,colors.length);
      }
      ground.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));ground.computeVertexNormals();
      const m=new THREE.Mesh(ground,new THREE.MeshStandardMaterial({map:doku,vertexColors:true,roughness:1}));m.receiveShadow=true;g.add(m);
      const ayPbr=O.pbrSeti?.("toprakCakil", 40, 40);
      const out=new THREE.Mesh(new THREE.PlaneGeometry(500,500).rotateX(-PI/2),ayPbr
        ? new THREE.MeshStandardMaterial({color:0x96918b,map:doku,normalMap:ayPbr.normalMap,normalScale:new THREE.Vector2(.75,.75),roughnessMap:ayPbr.roughnessMap,roughness:1})
        : new THREE.MeshStandardMaterial({color:0x7c7671,map:doku,roughness:1}));out.position.y=-1.13;g.add(out);
      const dn = K.cevre.gezegen("dunya", 22);
      dn.position.set(-43,25,105); dn.rotation.y = 1.4; g.add(dn);
      const o = [];
      // Çarpma havzasının çevresindeki püskürük kaya parçaları.
      for (const [x, z, r] of KRATER) {
        for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + x; o.push(p(K.cevre.tasGeo, i%2?0x73768c:0xb4b6be,x+Math.cos(a)*r*1.18,0.18,z+Math.sin(a)*r*1.18,a,x,0,0.38,0.29,0.43)); }      // kenarda birkaç taş
      }
      for (let i = 0; i < 70; i++) { const a = i * 2.39, r = 8 + (i * 7.31 % 1) * (SINIR + 20); const x = Math.cos(a) * r, z = Math.sin(a) * r; if (KRATER.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr + 1.5)) continue; K.cevre.kayaL(o,x,z,0.6+i%4*0.23,-0.08,false); }
      // Ay istasyonu: bağlantı tüneli, basınç kapağı, anten ve güneş paneli dizisi.
      const ux = -26, uz = -54;
      for (const x of [ux - 5.6, ux + 5.6]) {
        silL(o, 0xd0ccc1, x, 1.65, uz, 1.65, 5.8, 0, PI / 2, 20);
        for (const dx of [-1.8, 1.8]) silL(o, 0x849093, x + dx, 1.65, uz, 1.68, 0.21, 0, PI / 2, 20);
        for (const dx of [-0.96, 0, 0.96]) kutu(o, 0x426271, x + dx, 1.82, uz + 1.55, 0.72, 0.49, 0.17);
      }
      silL(o, 0x9caaa7, ux, 1.22, uz, 0.94, 7.5, 0, PI / 2, 14);
      kutu(o, 0x5a6b6b, ux, 0.55, uz + 0.95, 2.6, 0.18, 2.5);
      for (const yan of [-1, 1]) {
        const x = ux + yan * 11.1;
        kutu(o, 0x747e82, x, 1.52, uz, 0.21, 3.04, 0.21);
        kutu(o, 0x454c55, x, 2.85, uz, 5.5, 0.17, 3.05, 0, -0.34);
        for (let i = -2; i <= 2; i++) kutu(o, i % 2 ? 0x486288 : 0x586b90, x + i, 2.99, uz, 0.94, 0.11, 2.8, 0, -0.34);
      }
      silL(o, 0xb3b7ba, ux - 5.6, 4.5, uz, 0.08, 2.75, 0, 0, 8);
      kureL(o, 0xcacac2, ux - 5.6, 5.62, uz, 0.85, 0.16, 0.85, 16);

      for(let i=0;i<19;i++){const a=i*PI*2/19,r=102+(i%4)*9;
        for(let j=0;j<3;j++)o.push(p(K.cevre.tasGeo,[0x6b6864,0x79716a,0x676668][j],Math.sin(a)*r+j*6,-3-j*.7,Math.cos(a)*r+j*4,.03,a-j*.42,0,17+j*5,4+i%5+j,21+j*3));
      }
      g.add(ag(o,false,K.cevre.dogal));
    }
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure));
      if (iki) { O.solYaz(AD[0] + " 💎 " + puan[0]); O.sagYaz(AD[1] + " 💎 " + puan[1]); hud("⏱ " + sn); } else hud("⏱ " + sn + "   💎 " + puan[0]);
    }
    function sahne_(dt) {
      const zm = O.zaman();
      araclar.forEach((s, i) => { s.g.position.set(s.x, s.y + (s.y < 0.01 ? Math.abs(s.v) > 0.5 ? Math.sin(zm * 22 + i) * 0.02 : 0 : 0), s.z); s.g.rotation.set(s.y > 0.02 ? -s.vy * 0.04 : 0, s.a, s.sal * 0.5); if (s.y < 0.08) K.cevre.tekerDondur(s.g, s.v * dt); });
      kris.forEach((k, i) => { k.m.position.y = 0.2 + Math.sin(zm * 2.4 + i) * 0.12; k.m.visible = k.canli; });
      met.forEach(m => { m.m.visible = m.t > 0; if (m.t > 0) { const k = 1 - m.t / 1.4; m.m.scale.setScalar(0.5 + k * 2.5); m.m.material.opacity = 0.2 + k * 0.4; m.roket.position.y = Math.max(0.6, m.t * 22); m.roket.visible = true; } else m.roket.visible = false; });
      const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((k, i) => surucuDurus(k, araclar[i], i ? araclar[i].D : O.D, araclar[i].sersem > 0 ? 1 : 0));
      if (!iki) { kamAyarla(kamB[0], araclar[0], 9, 6.8, 6, 0.8); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { kamAyarla(kamB[0], araclar[0], 9, 7.2, 5, 0.8); kamAyarla(kamB[1], araclar[1], 9, 7.2, 5, 0.8); O.hPoz.set(0, 36, 30); O.hBak.set(0, 0, 0); O.ikiTakip({ x: araclar[0].x, z: araclar[0].z }, { x: araclar[1].x, z: araclar[1].z }, { y: 8.5, geri: 9, ileri: 5, hep: true, bol: true, kameralar: kamB }); }
    }
    function kristalKoy(k) { const [x, z] = rastgele(); k.x = x; k.z = z; k.canli = true; k.m.position.x = x; k.m.position.z = z; k.bekle = 0; }
    function meteorKur(m) {
      const hd = araclar[Math.floor(Math.random() * araclar.length)], a = Math.random() * 6.28, r = 3 + Math.random() * 12;
      m.x = sinirla(hd.x + Math.cos(a) * r, -SINIR + 3, SINIR - 3); m.z = sinirla(hd.z + Math.sin(a) * r, -SINIR + 3, SINIR - 3); m.t = 1.4; m.m.position.set(m.x, 0.06, m.z); m.roket.position.x = m.x; m.roket.position.z = m.z;
    }
    return {
      id: iki ? "ay2" : "ay", esi: iki ? "ay" : undefined, ad: iki ? "Ay Yarışı" : "Ay Gezgini", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Dik durun, yumruklarla dönün, ellerinizi hızla kaldırıp zıplayın. Parlayan kristalleri paylaşıyorsunuz: çok toplayan kazanır" : "Dik dur: araç gider, yumruklarınla dön. Ellerini hızla kaldır: zıpla. Kristalleri topla, kraterlere ve meteor gölgelerine dikkat",
      ogretici: [
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🛰️💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Sol ayağını sola aç: araç geri gider", a: PZ.bacKapa, b: PZ.bacSol, efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Araç sağa sola döner" },
        { tr: "Ellerini hızla kaldır: araç zıplar", a: PZ.yukari, b: PZ.duz, efekt: "⬆️🌑", sonuc: "Kraterlerin üstünden atla" },
        { tr: "Elmasları topla", a: PZ.onde, b: PZ.onde, efekt: "💎✨", sonuc: iki ? "Çok kristal toplayan kazanır" : "Meteor gölgelerinden kaç" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); araclar = []; const n = iki ? 2 : 1;
        for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = aracYap(iki ? O.boya(i) : 0xe51127); grup.add(s.g); araclar.push(s); }
        kris = []; for (let i = 0; i < 13; i++) { const m = O.elmasYap(); grup.add(m); kris.push({ m, x: 0, z: 0, canli: true, bekle: 0 }); }
        met = []; for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), new THREE.MeshBasicMaterial({ color: 0xff3b3b, transparent: true, opacity: 0.4, depthWrite: false })); m.rotation.x = -PI / 2; const rl = []; rl.push(p(K.cevre.tasGeo,0x7a5b46,0,0,0,0,i,0,0.9,1,0.87)); kureL(rl, 0xff8a3d, 0, 0.7, 0, 0.5, 1.2, 0.5, 6); const rk = ag(rl, false); grup.add(m, rk); met.push({ m, roket: rk, t: 0, x: 0, z: 0 }); }
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        araclar.forEach((s, i) => Object.assign(s, { x: iki ? (i ? 5 : -5) : 0, z: -46, a: 0, y: 0, vy: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, sersem: 0, krater: null, sal: 0, zipT: 0, en: { onc: null, e: 0 } }));
        const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((k, i) => { O.karakterTak(k, araclar[i].g, 0, 1.15, -0.1, 0.5, PI); k.kok.visible = false; });      // v5.155: yalnız araç görünür
        kris.forEach(kristalKoy); met.forEach(m => { m.t = 0; }); puan = [0, 0]; metT = 3;
        const z = O.Z(); sure = iki ? 70 : (z.kolay ? 80 : z.zor ? 58 : 68); bitti = false; bitirildi = false; bitisT = 0; O.fov(64); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("arabaMotor", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("arabaMotor", 0); if (iki) { const k = puan[0] === puan[1] ? -1 : puan[0] > puan[1] ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "💎 " + puan[0] + "  •  💎 " + puan[1] }); } else O.bitir(puan[0] * 10, { baslik: T("Süre doldu!"), satir: "💎 " + puan[0] }); }
          return 0;
        }
        sure -= dt;
        araclar.forEach((s, i) => {
          s.sersem = Math.max(0, s.sersem - dt);
          if (s.sersem > 0) { s.v *= Math.exp(-dt * 6); s.don = 0; s.x += Math.sin(s.a) * s.v * dt; s.z += Math.cos(s.a) * s.v * dt; }
          else surus(s, dt, { vmax: iki ? 7.6 : 8.2, don: 1.6 }, iki);
          // zıplama
          s.zipT -= dt;
          if (s.y <= 0.001 && s.sersem <= 0 && s.zipT <= 0 && s.elH > 0.78 && s.el > 0.55) { s.vy = 6.4; s.zipT = 0.6; O.cal("ayZipla", 0.6); }
          if (s.y > 0 || s.vy > 0) { s.vy -= 8.5 * dt; s.y += s.vy * dt; if (s.y <= 0) { s.y = 0; s.vy = 0; O.cal("ayInis", 0.45); O.parAt(s.x, 0.15, s.z, 5, 0xd0d2da, 2, 0.11); } }
          s.sal += ((s.dir * Math.min(1, Math.abs(s.v) / 6)) - s.sal) * us(dt, 5);
          // krater
          if (s.y < 0.35) for (const [x, z, r] of KRATER) { if (Math.hypot(s.x - x, s.z - z) < r * 0.82 && s.sersem <= 0 && s.krater !== x + ":" + z) { s.krater = x + ":" + z; s.sersem = 0.55; s.v *= 0.45; O.cal("kraterSarsinti", 0.65); O.parAt(s.x, 0.3, s.z, 8, 0x9a9ca3, 3, 0.12); } }
          if (!KRATER.some(([x, z, r]) => Math.hypot(s.x - x, s.z - z) < r)) s.krater = null;
          K.sinirKay(s, SINIR, dt);      // kenarda takılmaz: burnu içeri bükülür, akıp gider
          if (Math.abs(s.v) > 1 && s.y < 0.05 && Math.random() < dt * 14) O.parAt(s.x - Math.sin(s.a) * 1.6, 0.1, s.z - Math.cos(s.a) * 1.6, 1, 0xc4c6ce, 1, 0.1);
        });
        if (iki) { const a = araclar[0], b = araclar[1], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1; if (d < 2.6 && Math.abs(a.y - b.y) < 1) { const it = (2.6 - d) / 2; a.x -= dx / d * it; a.z -= dz / d * it; b.x += dx / d * it; b.z += dz / d * it; if (Math.abs(a.v) + Math.abs(b.v) > 3 && (!a.acT || O.zaman() - a.acT > 0.5)) { a.acT = O.zaman(); O.cal("aracCarp", 0.45); } } }
        kris.forEach(k => {
          if (!k.canli) { k.bekle += dt; if (k.bekle > 1.5) kristalKoy(k); return; }
          araclar.forEach((s, i) => { if (k.canli && Math.hypot(s.x - k.x, s.z - k.z) < 2.0 && s.y < 1.4) { k.canli = false; k.bekle = 0; puan[i]++; O.cal("ayKristal", 0.6, 0.92 + Math.min(puan[i], 12) * 0.03); O.parAt(k.x, 0.8, k.z, 8, 0x7ff3ff, 3.5, 0.1); } });
        });
        metT -= dt; if (metT <= 0) { const m = met.find(q => q.t <= 0); if (m) { meteorKur(m); metT = (iki ? 2.2 : 2.6) * (O.Z().zor ? 0.7 : O.Z().kolay ? 1.55 : 1); } else metT = 0.5; }
        met.forEach(m => { if (m.t <= 0) return; m.t -= dt; if (m.t <= 0) { O.parAt(m.x, 0.4, m.z, 14, 0xff8a3d, 5, 0.14); O.sarsinti && O.sarsinti(0.25); O.cal("patlama", 0.4); araclar.forEach(s => { if (s.y < 0.5 && Math.hypot(s.x - m.x, s.z - m.z) < 3.0 && s.sersem <= 0) { s.sersem = 1.6; s.v = 0; } }); } });
        O.sesDongu("arabaMotor", 0.15, 0.45 + Math.abs(araclar[0].v) * 0.05);
        if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); hud("⏰ " + T("Süre doldu!")); }
        sahne_(dt); if (!bitti) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(araclar[i], H, dt || 0.033); }); }
        else girdiOku(araclar[0], P, dt || 0.033);
      },
      onizle() {
        this.ac(); const a = araclar[0]; a.x = -8; a.z = -26; a.a = 0.35; a.y = 1.3; a.v = 6;
        kris.forEach((k, i) => { const t = i / kris.length * 6.28; k.x = -8 + Math.cos(t) * (6 + i % 3 * 4) + 6; k.z = -18 + Math.sin(t) * 8; k.m.position.x = k.x; k.m.position.z = k.z; });
        if (iki) { const b = araclar[1]; b.x = 6; b.z = -24; b.a = -0.3; }
        met[0].x = -2; met[0].z = -14; met[0].t = 0.8; met[0].m.position.set(-2, 0.06, -14); met[0].roket.position.x = -2; met[0].roket.position.z = -14;
        puan = [3, iki ? 2 : 0]; sahne_(0.05); yaz();
        if (iki) { O.hPoz.set(-3.8, 7.2, -43); O.hBak.set(-0.5, 1.35, -24); }
      }
    };
  }
  return [oyun(false), oyun(true)];
}
