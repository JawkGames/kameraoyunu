// Interactive Game — UÇURTMA (1 kişi) ve UÇURTMA YARIŞI (2 kişi)
// Yerinde yürü: uçurtma ileri uçar. Yumrukları yana çevir: sağa sola. Eller yukarı: yüksel, aşağı: alçal.
// Altın halkalardan geç, kuşlara çarpma. 2 kişi: iki uçurtma yan yana, çok halka toplayan kazanır.
import ortakKur from "./yeniOrtak.js";
import { kiyisalSu } from "./tekne.js";
export default function ucurtmaKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, agacL, caliL, bulutL, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const AD = O.oyuncuAdlari, N = 26, ADIM = 9, YMIN = 1.5, YMAX = 11, XMAX = 6;

  function ucurtmaYap(renk) {
    const g=new THREE.Group(),l=[], kumas=[], kenar=[[0,3.54],[1.27,2.42],[0,1],[-1.27,2.42]];
    for(let i=0;i<4;i++){
      const [x,y]=kenar[i], [u,v]=kenar[(i+1)%4];
      const geo=new THREE.BufferGeometry();
      geo.setAttribute("position",new THREE.Float32BufferAttribute([x,y,0,u,v,0,0,2.42,-0.19,x,y,0,0,2.42,-0.19,u,v,0],3));
      geo.setAttribute("uv",new THREE.Float32BufferAttribute([0,0,1,0,.5,1,0,0,.5,1,1,0],2));
      geo.computeVertexNormals(); kumas.push(p(geo,i%2?0xc8b08a:renk));
      K.cevre.boruL(l,0xfff3bb,x,y,0,u,v,0,0.026);
      K.cevre.boruL(l,0x813919,x,y,0,0,2.42,-0.19,0.02);
      kureL(l,0xff512b,x,y,0,0.066,0.07,0.065,12);
    }
    for(const j of [-1,1]) K.cevre.boruL(l,0xfff4d9,j*0.9,2.42,0,j*0.14,0.42,0,0.013);
    const d=O.dokuYap(64,64,(c,w,h)=>{c.fillStyle="#dad7ce";c.fillRect(0,0,w,h);for(let i=0;i<64;i+=2){c.fillStyle="#99968f55";c.fillRect(i,0,1,h);c.fillRect(0,i,w,1);}c.strokeStyle="#8d8a80";c.lineWidth=2;c.strokeRect(1,1,62,62);});
    const sail=O.mKumas.clone(); sail.map=d; sail.side=THREE.DoubleSide; sail.emissive.setHex(0x97816a);sail.emissiveIntensity=.18;
    const model=new THREE.Group(),cloth=ag(kumas,true,sail);
    cloth.geometry.setAttribute("uv",new THREE.Float32BufferAttribute(kumas.flatMap(q=>Array.from(q.geo.attributes.uv.array)),2));
    model.add(ag(l,false,K.cevre.dogal),cloth);g.add(model);
    let parent=g;
    for(let i=0;i<6;i++){
      const a=[],k=new THREE.Group();
      K.cevre.boruL(a,0xffedd9,0,0,0,0,-0.35,0,0.018);
      for(const j of [-1,1]) a.push(p(koni(12),i%2?0x9b4639:0x887a62,j*0.105,-0.32,0,0,0,j*1.35,0.104,0.23,0.045));
      k.add(ag(a));k.position.y=i?-0.35:1;parent.add(k);parent=k;
    }
    g.userData.kuyruk=g.children[1];return g;
  }

  function oyun(iki) {
    let grup, ks = [], kamB = [kamYeni(), kamYeni()], sure, bitti, bitisT, bitirildi, mesaj, mesajT, halk = [], kus = [], tt;
    function dunya(g) {
      const uzunluk = N * ADIM + 170;
      const zemin = new THREE.Mesh(new THREE.PlaneGeometry(200, uzunluk), K.cevre.yuzey("cim", 200, uzunluk, 0xb2be9b));
      zemin.rotation.x = -PI / 2; zemin.position.z = N * ADIM / 2; zemin.receiveShadow = true; g.add(zemin);
      const o = [], patika = [];
      const deniz=new THREE.Mesh(new THREE.PlaneGeometry(164,uzunluk),kiyisalSu(O,4,18,{color:0x476f7a,bumpScale:.035}));
      deniz.rotation.x=-PI/2;deniz.position.set(111,.026,N*ADIM/2);g.add(deniz);
      for(let i=0;i<24;i++){const z=i*11.4,x=29+Math.sin(i*.79)*4;
        o.push(p(K.cevre.tasGeo,i%2?0xa49b87:0x8e887a,x,-.02,z,.14,i*.35,.08,4.4,1.95+i%3*.51,7.2));
        K.cevre.cayirL(o,x-5.3,z,.79);K.cevre.cayirL(o,x-6.5,z+1.4,.92);
        kutu(patika,0xa69d87,x-1,.012,z,8,.018,12);}

      for (let i = -5; i < N; i++) {
        const z = i * ADIM;
        const x = 7 + Math.sin(i * 0.29) * 4.5;
        kutu(patika, i % 3 ? 0xad9878 : 0xb5a183, x, 0.022, z + ADIM / 2, 2.4, 0.039, ADIM + 0.35, (Math.sin((i + 1) * 0.29) - Math.sin(i * 0.29)) * 4.5 / ADIM);
        if (i % 3 === 0) {
          const tx = i % 2 ? -21 : 24;
          K.cevre.evL(o, tx, z, 4.3 + i % 2, 2.65, 3.8, i % 2 ? 0xc1a180 : 0x768479, 0x675347, tx > 0 ? -PI / 2 : PI / 2);
          K.cevre.kasaL(o, tx * 0.86, z + 1.7, 0.67);
        }
        if (i % 2 === 0) for (const yan of [-1, 1]) {
          K.cevre.cayirL(o, yan * (8.1 + Math.sin(i) * 2), z, 0.88);
          if (i % 4 === 0) K.cevre.kayaL(o, yan * 13, z + 3.5, 0.7);
        }
      }
      const yol = ag(patika, false, K.cevre.dogal.clone());
      K.cevre.kaplama.uygula(yol.material, "toprak"); g.add(yol);
      for (let i = 0; i < 40; i++) { const sx = i % 2 ? 1 : -1, tx = sx * (10 + (i * 5 % 11)), tz = i * 6.5; agacL(o, tx, tz, 1.15 + (i % 3) * 0.25); if (i % 3 === 0) caliL(o, sx * 7.5, tz + 2, 1.0); }
      for (let i=0;i<19;i++){const side=i%2?1:-1;
        for(let j=0;j<4;j++) o.push(p(K.cevre.tasGeo,[0x727363,0x7c7a66,0x6d7466,0x83816d][j],side*(31+j*6+Math.sin(i*4)*4),-1.8+j*1.25,i*17+j*2,0,i*0.7+j*1.2,0,8+j*3,3+j*1.4,13+j*3));
      }
      for(let i=-6;i<=6;i++) kutu(o,i%2?0x756c58:0xb2a58f,i*1.1,0.075,N*ADIM+6,1.11,.15,1.9);
      g.add(ag(o,false,K.cevre.dogal));
    }
    function nesneler() {
      halk = []; kus = [];
      const sk = []; for (let i = 0; i < (iki ? 2 : 1); i++) sk.push(i);
      const yap = s => { const g = new THREE.Group(); const l = [p(O.simit(1.4,0.055,PI*2,36),0xbba581,0,0,0)]; for (let k = 0; k < 4; k++) { const a = k * PI/2; l.push(p(O.simit(1.4,0.074,0.23,8),0xf2d194,0,0,0,0,0,a)); } g.add(ag(l,false,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.61,emissive:0xb79050,emissiveIntensity:.29}))); return g; };
      for (let i = 1; i <= N; i++) for (let s = 0; s < (iki ? 2 : 1); s++) {
        const g = yap(); grup.add(g); const rx = ((i * 37 + s * 11) % 100) / 100 * 2 - 1, ry = ((i * 53 + s * 29) % 100) / 100;
        halk.push({ s, g, z: i * ADIM, x: rx * (XMAX - 1.5), y: 2.5 + ry * (YMAX - 4.5), al: false });
      }
      for (let i = 2; i <= N; i += 2) for (let s = 0; s < (iki ? 2 : 1); s++) {
        const g = K.cevre.kusYap(i % 4 ? 0x76869b : 0x956746, 0xe1d2ad); grup.add(g);
        const rx = ((i * 71 + s * 13) % 100) / 100 * 2 - 1, ry = ((i * 29 + s * 7) % 100) / 100;
        kus.push({ s, g, z: i * ADIM + ADIM / 2, x0: rx * XMAX, y: 2 + ry * (YMAX - 3), ph: i });
      }
    }
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure));
      if (iki) { O.solYaz(AD[0] + " ⭕ " + ks[0].pu); O.sagYaz(AD[1] + " ⭕ " + ks[1].pu); hud("⏱ " + sn + (mesajT > 0 ? "   " + mesaj : "")); }
      else hud("⏱ " + sn + "   ⭕ " + ks[0].pu + "   🪁 " + Math.round(ks[0].z) + " m" + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function sahne_(dt) {
      ks.forEach(s => { s.g.position.set(s.x, s.y, s.z);
        let k=s.g.children[0].userData.kuyruk;
        for(let i=0;k;i++,k=k.children[1]){k.rotation.x=i?0.09:1.04;k.rotation.z=0.22*Math.sin(tt*5-i*0.85);}
        s.g.rotation.set(-0.2+0.04*Math.sin(tt*3),0,s.egim || 0); });
      halk.forEach(h => { h.g.visible = !h.al; h.g.position.set(h.x, h.y, h.z); h.g.rotation.y = tt * 0.8; });
      kus.forEach(b => { b.g.position.set(b.x, b.y, b.z); b.g.rotation.z = Math.sin(tt * 9 + b.ph) * 0.5; b.g.rotation.y = Math.PI; K.cevre.kusCirp(b.g, tt * 13 + b.ph); });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => surucuDurus(q, ks[i], i ? ks[i].D : O.D, 1));
      if (!iki) { kamAyarla(kamB[0], { x: ks[0].x * 0.7, z: ks[0].z, a: 0 }, 8.4, ks[0].y+3.4, 10, ks[0].y-1.25); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { ks.forEach((s, i) => kamAyarla(kamB[i], { x: s.x * 0.7, z: s.z, a: 0 }, 8.4, s.y+3.4, 10, s.y-1.25)); const zz = Math.min(ks[0].z, ks[1].z); O.hPoz.set(0, 9, zz - 11); O.hBak.set(0, 5, zz + 12); O.ikiTakip({ x: ks[0].x, z: ks[0].z }, { x: ks[1].x, z: ks[1].z }, { y: 6, geri: 7, ileri: 10, hep: true, kameralar: kamB }); }
    }
    return {
      id: iki ? "ucurtma2" : "ucurtma", esi: iki ? "ucurtma" : undefined, ad: iki ? "Uçurtma Yarışı" : "Uçurtma", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Yerinde yürüyerek uçurtmayı ilerletin, yumruklarınızı yana çevirerek yönlendirin, ellerinizi yukarı kaldırarak yükselin. Altın halkalardan geçin, kuşlara çarpmayın. Çok halka toplayan kazanır" : "Yerinde yürüyerek uçurtmayı ilerlet, yumruklarını yana çevirerek yönlendir, ellerini yukarı kaldırarak yüksel. Altın halkalardan geç, kuşlara çarpma",
      ogretici: [
        { tr: "Yerinde yürü: uçurtma ileri uçar", a: PZ.onde, b: PZ.onde, efekt: "🪁🚶", sonuc: "" },
        { tr: "Yumruklarını yana çevir: sağa sola", a: PZ.direL, b: PZ.direR, efekt: "🪁↔️", sonuc: "" },
        { tr: "Ellerini kaldır: yüksel", a: PZ.yukari, b: PZ.onde, efekt: "🪁⬆️", sonuc: "Eller aşağıda alçalırsın" },
        { tr: "Altın halkalardan geç", a: PZ.onde, b: PZ.onde, efekt: "⭕✨", sonuc: "Kuşlara çarpma" }
      ],
      kur() { grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = new THREE.Group(); s.g.add(ucurtmaYap(iki?O.boya(i):0xbb5946)); grup.add(s.g); ks.push(s); } nesneler(); },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla(); const z = O.Z();
        ks.forEach((s, i) => Object.assign(s, { x: iki ? (i ? 2.5 : -2.5) : 0, y: 5, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0.5, dir: 0, kamT: 0, pu: 0, egim: 0, vur: 0, hiz: 0 }));
        halk.forEach(h => h.al = false);
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 0, 0, 0.35, PI));
        sure = iki ? 60 : (z.kolay ? 75 : z.zor ? 50 : 60); bitti = false; bitirildi = false; bitisT = 0; mesaj = ""; mesajT = 0; tt = 0; O.fov(66); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("ruzgar", 0); },
      bekle(dt) { tt += dt; sahne_(dt); },
      guncelle(dt) {
        tt += dt;
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.6 && !bitirildi) { bitirildi = true; O.sesDongu("ruzgar", 0); if (iki) { const a = ks[0].pu, b = ks[1].pu; O.bitir(1, { baslik: a === b ? T("Berabere") : "🏆 " + AD[a > b ? 0 : 1] + " " + T("kazandı!"), satir: "⭕ " + a + "  •  ⭕ " + b }); } else O.bitir(ks[0].pu * 10 + Math.round(ks[0].z / 4), { baslik: ks[0].z >= N * ADIM ? T("Karşıya ulaştın!") : T("Süre doldu!"), satir: "⭕ " + ks[0].pu + "  🪁 " + Math.round(ks[0].z) + " m" }); }
          return 0;
        }
        sure -= dt; mesajT = Math.max(0, mesajT - dt);
        ks.forEach((s, i) => {
          surus(s, dt, { vmax: 4.2, don: 0, yurume: true, yurumeK: 0.5 }, iki); s.a = 0; /* kollar ipte: iki bacak tam hız */ s.vur = Math.max(0, s.vur - dt);
          const hz = (s.vur > 0 ? 0.3 : 1);
          s.z += Math.max(0.8, s.v) * hz * dt * 1.15;
          s.x = sinirla(s.x - s.dir * 6 * dt, -XMAX, XMAX); s.egim = (s.egim || 0) + (-s.dir * 0.5 - (s.egim || 0)) * Math.min(1, dt * 6);
          s.y = sinirla(s.y + (s.elH - 0.45) * 9 * dt, YMIN, YMAX);
        });
        halk.forEach(h => { if (h.al) return; const s = ks[h.s]; if (Math.abs(s.z - h.z) < 0.9 && Math.hypot(s.x - h.x, s.y - h.y) < 1.7) { h.al = true; s.pu++; O.cal("halka", 0.6, 0.92 + Math.min(s.pu, 10) * 0.04); O.parAt(h.x, h.y, h.z, 8, 0xffd23f, 3, 0.1); } });
        kus.forEach(b => { b.x = b.x0 + Math.sin(tt * 1.4 * O.Z().hiz + b.ph) * 2.2; const s = ks[b.s]; if (s.vur <= 0 && Math.abs(s.z - b.z) < 0.9 && Math.hypot(s.x - b.x, s.y - b.y) < 1.3) { s.vur = 1.2; s.pu = Math.max(0, s.pu - 1); O.cal("kusCarp", 0.65); O.parAt(b.x, b.y, b.z, 8, 0xffffff, 3, 0.1); mesaj = (iki ? AD[b.s] + ": " : "") + "🐦 -1"; mesajT = 1.2; } });
        O.sesDongu("ruzgar", 0.09, 0.95);
        const biten = ks.some(s => s.z >= N * ADIM);
        if (sure <= 0 || biten) { sure = Math.max(0, sure); bitti = true; bitisT = 0; O.cal(biten ? "kazan" : "sureBitti", 0.8); }
        sahne_(dt); yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(ks[i], H, dt || 0.033); }); }
        else girdiOku(ks[0], P, dt || 0.033);
      },
      onizle() { this.ac(); ks.forEach((s, i) => { s.z = 30 + i * 4; s.y = 6; s.egim = 0.3 * (i ? -1 : 1); }); sahne_(0.05); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
