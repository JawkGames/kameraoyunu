// Interactive Game — MASA HOKEYİ (1 kişi, robota karşı) ve HOKEY DÜELLOSU (2 kişi)   (v5.153)
// Salondaki masa hokeyi (beyaz masa, kırmızı çizgiler, ışıklı kenar). Her oyuncunun bir tokmağı var:
//  • Gövdeni sağa sola YATIR: tokmak o yana kayar (yalnız yatarak).
//  • Kollarını YUKARI kaldır: tokmak ileri atılır; kollar havada kalırsa ileride bekler, indirince geri gelir.
//    İleride beklerken de yatarak sağa sola gider. Orta çizgiyi geçemez.
//  • Kolları ne kadar hızlı kaldırırsan tokmak o kadar hızlı atılır: o kadar sert vurur.
//  • Disk tokmağın neresine değerse o yöne seker (sağ kenarından vurursan sağa doğru gider).
// 5 golü ilk atan ya da süre bitince önde olan kazanır. 2 kişide ekran ikiye bölünür, herkes kendi ucundan bakar.
import ortakKur from "./yeniOrtak.js";
import { sporAg } from "./spor-dokulari.js";
export default function hokeyKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, sinirla } = O;
  const { us, kutu, silL, kureL, ag, grupYap, oyuncuYeni, girdiOku, kamYeni, hud, hudSifirla, PZ } = K;
  const T = s => O.t(s);
  const AD = O.oyuncuAdlari, GX = 3.0, GZ = 5.2, KALE = 1.05, SR = 0.42, PR = 0.3, HEDEF = 5, ILERI = 2.6, YER = -2.3;
  const KAM_Y = 1.5, KAM_GERI = 1.35, KAM_EGIM = Math.tan(0.227), TOPUZ_Y = 0.45, KAM_FOV = 60;
  // Kamera önü katmanında topuzun yeri: kameradan topuza açı eksi bakış eğimi, 0.5 birim uzakta (katman ve oyun kamerası aynı 60° görüş)
  const TOPUZ_ACI = Math.atan((KAM_Y - TOPUZ_Y) / KAM_GERI) - Math.atan(KAM_EGIM), TOPUZ_EKRAN = [0, -0.5 * Math.sin(TOPUZ_ACI), -0.5 * Math.cos(TOPUZ_ACI)];
  // GX / GZ: oyun alanının yarı eni / yarı boyu • SR tokmak, PR disk yarıçapı • ILERI: tokmağın atılınca gittiği yol • YER: salon zemini

  function tokmakYap(renk) {
    const g = new THREE.Group(), l = [], taban=[];
    silL(taban, 0x38383a, 0, 0.025, 0, SR, 0.047, 0, 0, 40);
    silL(l, renk, 0, 0.081, 0, SR*.979, 0.092, 0, 0, 40); silL(l, new THREE.Color(renk).multiplyScalar(0.8).getHex(), 0, 0.13, 0, SR * 0.8, 0.04, 0, 0, 22);
    silL(l, renk, 0, 0.26, 0, 0.15, 0.26, 0, 0, 14); kureL(l, renk, 0, 0.42, 0, 0.19, 0.13, 0.19, 12);
    for (const [y,r,ton] of [[0.049,0.403,0x162043],[0.124,0.35,0x9caaa9],[0.17,0.188,0x253971],[0.48,0.146,0xffffff]]) {
      l.push(O.p(O.simit(r,0.016,PI*2,32),ton,0,y,0,PI/2));
    }
    for (let j=0;j<16;j++) {
      const a=j*PI/8;
      kutu(l,0x1e243d,0.15*Math.sin(a),0.25,0.15*Math.cos(a),0.016,0.122,0.015,a);
    }
    silL(l,0xbab8af,0,0.543,0,0.074,0.015);
    g.add(sporAg(O,l,"boya"),sporAg(O,taban,"kaucuk")); return g;
  }
  function diskYap() {
    const l = [];
    silL(l,0x343637,0,0.05,0,PR,0.10,0,0,36);
    silL(l,0x854d48,0,0.11,0,PR*0.89,0.03,0,0,36);
    l.push(O.p(O.simit(0.17,0.023,PI*2,32),0x744640,0,0.12,0,PI/2));
    silL(l,0x6f4740,0,0.129,0,0.08,0.012);
    return sporAg(O,l,"kaucuk",{bumpScale:0.009});
  }
  function masaDoku() {      // fotoğraftaki gibi: beyaz, kırmızı orta çizgi ve daireler, hava delikleri
    return O.dokuYap(512, 896, (c, w, h) => {
      const buz = c.createLinearGradient(0,0,0,h);
      buz.addColorStop(0,"#cabfba"); buz.addColorStop(.18,"#d5d9d7");
      buz.addColorStop(.8,"#dbdeda"); buz.addColorStop(1,"#b9c7cb");
      c.fillStyle=buz; c.fillRect(0,0,w,h);
      // Sızdırmaz akrilik üzerindeki solmuş geçiş izleri ve kenarlardaki tezgâh sürtünmesi.
      for (let i=0;i<225;i++) {
        const x=7+i*131.73%(w-14), y=6+i*i*77.17%(h-12);
        c.strokeStyle=i%3 ? "#64777813" : "#eceeea55"; c.lineWidth=.45+i%4*.22;
        c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+7*Math.sin(i),y+(i%9),x+Math.cos(i)*19,y+(i%4)*11); c.stroke();
      }
      c.strokeStyle="#3b4b524b"; c.lineWidth=4; c.strokeRect(4,4,w-8,h-8);
      for (const y of [0,h]) {
        c.strokeStyle = y ? "#405c71" : "#953f40"; c.lineWidth=3;
        for (let j=-2;j<=2;j++) {
          const x = w/2+j*21, dy = y ? -1 : 1;
          c.beginPath(); c.moveTo(x-7,y+dy*62); c.lineTo(x,y+dy*72); c.lineTo(x+7,y+dy*62); c.stroke();
        }
      }
      c.fillStyle = "rgba(48,73,126,.56)"; for (let y = 14; y < h; y += 16) for (let x = 14; x < w; x += 16) { c.beginPath(); c.arc(x, y, 1.6, 0, 6.28); c.fill(); }
      c.strokeStyle = "#a04f49"; c.lineWidth = 6;
      c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
      c.beginPath(); c.arc(w / 2, h / 2, 58, 0, 6.28); c.stroke(); c.fillStyle = "#a04f49"; c.beginPath(); c.arc(w / 2, h / 2, 20, 0, 6.28); c.fill();
      c.strokeStyle = "#526d7e"; c.lineWidth = 4;
      c.beginPath(); c.arc(w/2,h/2,68,0,PI*2); c.stroke();
      for (const y of [h * 0.3, h * 0.7]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      for (const [x, y] of [[w * 0.28, h * 0.17], [w * 0.72, h * 0.17], [w * 0.28, h * 0.83], [w * 0.72, h * 0.83]]) { c.beginPath(); c.arc(x, y, 42, 0, 6.28); c.stroke(); }
      for (const y of [0, h]) { c.beginPath(); c.arc(w / 2, y, 110, 0, 6.28); c.stroke(); }
    });
  }
  function masaSahne(g) {
    const masa = new THREE.Mesh(new THREE.PlaneGeometry(GX * 2, GZ * 2), new THREE.MeshStandardMaterial({ map: masaDoku(), roughness: 0.30, envMapIntensity:.46 })); masa.rotation.x = -PI / 2; masa.receiveShadow = true; g.add(masa);
    const o = [], kara = [], aksesuar=[];
    // ışıklı kenarlar (kalenin önü açık), siyah köşe parçaları, skor sayacı
    for (const yan of [-1, 1]) kutu(o, 0x1f2124, yan * (GX + 0.18), 0.14, 0, 0.36, 0.5, GZ * 2 + 0.72);
    for (const sz of [-1, 1]) for (const yan of [-1, 1]) kutu(o, 0x1f2124, yan * (GX + KALE) / 2, 0.14, sz * (GZ + 0.18), GX - KALE, 0.5, 0.36);
    kutu(o, 0x2a2c30, 0, -0.38, 0, GX * 2 + 0.7, 0.55, GZ * 2 + 0.7);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kutu(kara, 0x1d1f24, sx * (GX + 0.2), 0.2, sz * (GZ + 0.2), 0.62, 0.62, 0.62);
    for (const sz of [-1, 1]) { kutu(kara, 0x1d1f24, 0, -0.1, sz * (GZ + 0.62), KALE * 2 + 0.4, 0.5, 0.5); kutu(kara, 0x1d1f24, GX * 0.55, 0.32, sz * (GZ + 0.25), 1.5, 0.3, 0.3); kutu(o, R.kirmizi, GX * 0.55, 0.5, sz * (GZ + 0.25), 0.22, 0.08, 0.22); }
    // sehpa ve salon
    kutu(o, 0x2b2420, 0, -0.75, 0, GX * 2 + 3.4, 0.22, GZ * 2 + 2.6); for (const sx of [-1, 1]) for (const sz of [-1, 1]) kutu(o, 0x1e1f22, sx * (GX + 1.3), (YER - 0.75) / 2 - 0.1, sz * (GZ + 0.9), 0.3, -YER - 0.85, 0.3);
    // Arka buz haznesi, gömülü hedef ağzı, çelik cıvata ve koruyucu köşe levhaları.
    for(const yan of [-1,1]){
      const z=yan*(GZ+.61);
      kutu(aksesuar,0x4b5358,0,.03,z,KALE*2+.35,.60,.09);
      kutu(kara,0x1f2327,0,.12,z-.01*yan,KALE*2-.08,.30,.08);
      for(const x of [-KALE-.13,KALE+.13]) {
        kutu(aksesuar,0x596166,x,.19,z,.11,.55,.18);
        for(const y of [.08,.37]) silL(aksesuar,0x9da0a0,x,y,z+yan*.101,.038,.024,PI/2);
      }
      for(const sx of [-1,1]) for(let j=0;j<10;j++){
        const xx=sx*(GX+.362), zz=-4.72+j*1.01;
        kutu(aksesuar,0x7c8789,xx,.073,zz,.013,.018,.33);
        silL(aksesuar,0x737b7d,xx,.24,zz,.033,.021,0,PI/2,10);
      }
    }
    const led = [], lambalar = [[],[]];
    for (const yan of [-1,1]) {
      const ton = yan<0 ? 0x75c3ce : 0x59aabc;
      for (const sx of [-1,1]) {
        const x = sx*(GX+0.18);
        kutu(led,ton,x,0.402,yan*2.6,0.125,0.027,5.09);
        kutu(led,ton,sx*2.03,0.403,yan*5.38,1.94,0.029,0.096);
        for (let j=0;j<9;j++) kutu(led,ton,sx*3.86,-0.62,yan*(0.36+j*0.63),0.48,0.05,0.21,sx*yan*0.46);
        silL(kara,0x64749b,x,0.526,yan*5.4,0.2,0.028);
        silL(led,ton,x,0.547,yan*5.4,0.137,0.022);
        kutu(o,0x1c1d20,sx*4.27,-0.47,yan*3.7,0.28,0.42,5.2);
        kutu(led,ton,sx*4.27,-0.25,yan*3.7,0.09,0.035,5.05);
      }
      kutu(led,ton,0,0.16,yan*5.83,2.24,0.046,0.12);
      for (let j=0;j<HEDEF;j++) {
        const x = -1.43-j*0.32;
        silL(kara,0x0d1634,x,0.435,yan*5.36,0.142,0.09);
        const lampe = new THREE.Mesh(new THREE.CylinderGeometry(0.105,0.105,0.03,16),
          new THREE.MeshBasicMaterial({color:ton,toneMapped:false}));
        lampe.position.set(x,0.494,yan*5.36);
        g.add(lampe); lambalar[yan<0?0:1].push(lampe);
      }
    }
    g.add(sporAg(O,o,"boya"),sporAg(O,kara,"kaucuk"),sporAg(O,aksesuar,"metal"),ag(led,false,O.mParlak));
    const hali = O.dokuYap(256,256,(c,w,h) => {
      c.fillStyle="#252826"; c.fillRect(0,0,w,h);
      for(let j=0;j<5200;j++){
        const x=j*97.73%w,y=j*j*139.16%h, kenar=j%3;
        c.fillStyle=["#6c6e6042","#111b2055","#9d967022"][kenar];
        c.fillRect(x,y,.35+j%4*.41,1+j%3*.36);
        if(x>w-2)c.fillRect(x-w,y,.37+j%4*.41,1+j%3*.36);
        if(y>h-2)c.fillRect(x,y-h,.37+j%4*.41,1+j%3*.36);
      }
      c.fillStyle="#1e24233c";c.fillRect(0,0,1.5,h);c.fillRect(0,0,w,1.5);
    },20,20);
    O.kaliteDokuKaydet?.(hali);
    const zem = new THREE.Mesh(new THREE.PlaneGeometry(100,100), new THREE.MeshStandardMaterial({map:hali,roughness:0.96,envMapIntensity:.12}));
    zem.rotation.x=-PI/2; zem.position.y=YER; zem.receiveShadow=true; g.add(zem);
    const d=[], par=[];
    for (const yon of [-1,1]) {
      kutu(d,0x2b2622,0,2.4,yon*15,42,10,0.5);      // koyu ahşap lambri
      for (let j=-5;j<=5;j++) {
        const x=j*3.3, ton = j%2 ? 0xffd9a0 : 0xd9a76a;      // sıcak duvar ışıkları
        kutu(d,0x3a312a,x,1.6,yon*14.6,3,7.5,0.26);
        for (let k=0;k<3;k++) kutu(par,ton,x-0.72+k*0.72,1.48,yon*14.4,0.12,3.9,0.09,0,0,-0.36);
      }
      for (let j=-3;j<=3;j++) {
        const x=j*3.1;
        kutu(d,0x2a2420,x,-1.57,yon*11,2.94,1.33,2.4);
        kutu(d,0x5a2f2a,x,-0.17,yon*12,2.94,1.5,0.47);      // deri koltuk sırtı
        kutu(par,0x9d7957,x,-0.91,yon*9.76,2.87,0.08,0.07);
      }
    }
    const cerceve=[], cam=[];
    for(const yan of [-1,1]){
      for(let j=0;j<8;j++){
        const z=-10.7+j*3.05;
        kutu(cerceve,0x25343e,yan*7.2,2.9,z,.20,9.25,.16);
        for(let k=0;k<3;k++)kutu(cam,[0x516c78,0x638392,0x597784][(j+k)%3],yan*7.24,1+k*2.45,z+1.52,.06,2.30,2.92);
      }
      for(const h of [-.30,2.22,4.66,7.12])kutu(cerceve,0x29373e,yan*7.14,h,0,.14,.16,22.1);
    }
    for(const z of [-6.2,0,6.2]){
      kutu(cerceve,0x313c42,0,5.31,z,9.8,.26,.31);
      kutu(cerceve,0x313c42,0,4.24,z,3.2,.24,.54);
      kutu(par,0xe7ddc6,0,4.09,z,3.04,.035,.42);
    }
    g.add(sporAg(O,cerceve,"metal",{},false),sporAg(O,cam,"cam",{roughness:.33},false));
    g.add(sporAg(O,d,"ceviz"),ag(par,false,O.mParlak));
    return lambalar;
  }

  function oyun(iki) {
    let lambalar, grup, ks = [], kamB = [kamYeni(), kamYeni()], disk, pv, sure, bitti, bitisT, bitirildi, gol, dur, mesaj, mesajT, bot;
    // oyuncu i: 0 yakın uç (z < 0, +z'ye bakar), 1 uzak uç (z > 0, -z'ye bakar)
    const yon = i => i ? -1 : 1, taban = i => yon(i) * -(GZ - 0.75), sinirZ = i => yon(i) * -(PR + SR + 0.05);
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure));
      if (iki) { O.solYaz(AD[0] + " 🏒 " + gol[0]); O.sagYaz(AD[1] + " 🏒 " + gol[1]); hud("⏱ " + sn + (mesajT > 0 ? "   " + mesaj : "")); } else hud("⏱ " + sn + "   🏒 " + gol[0] + " - " + gol[1] + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function oyuncuDurus(q, s, D) {      // masanın ucunda ayakta: kolu tokmakta, atılınca uzanır
      O.durusSifir(D); const u = s.ileri || 0;
      D.rKolX = D.lKolX = 0.9 + u * 0.6; D.rDirX = D.lDirX = 0.5 - u * 0.4; D.lKolZ = -0.12; D.rKolZ = 0.12; D.govdeX = 0.18 + u * 0.15; D.govdeY = 0; D.basX = 0.1;
      O.durusUygula(q, D);
    }
    function sahne_(dt) {
      lambalar.forEach((sira,i) => sira.forEach((m,j) => { m.visible = j < gol[i]; }));
      ks.forEach((s, i) => { s.g.position.set(s.x, 0, s.z); s.kok.position.set(s.x * 0.85, YER, yon(i) * -(GZ + 1.7)); s.kok.rotation.y = i ? 0 : PI; });
      if (bot) bot.g.position.set(bot.x, 0, bot.z);
      disk.position.y = 0.01;
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => oyuncuDurus(q, ks[i], i ? ks[i].D : O.D));
      // Birinci şahıs: göz tokmağın arkasında ve üstünde (KAM_Y, KAM_GERI), bakış KAM_EGIM kadar aşağı.
      // Tokmak topuzu ekranda hep aynı yerde kalır; sağ el kamera önünde topuzu kavrar (fps-ekipman.js tokmak).
      ks.forEach((s, i) => { const y = yon(i); kamB[i].poz.set(s.x, KAM_Y, s.z - y * KAM_GERI); kamB[i].bak.set(s.x, KAM_Y - KAM_EGIM * 10, s.z - y * KAM_GERI + y * 10); });
      if (!iki) { O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { O.hPoz.set(10.9, 10.9, 0); O.hBak.set(0, 0, 0); O.ikiTakip({ x: ks[0].x, z: ks[0].z }, { x: ks[1].x, z: ks[1].z }, { y: 6.2, geri: 5, ileri: 4, hep: true, bol: true, kameralar: kamB }); }
    }
    function merkez(kim) {
      // v5.154: her tur başında disk ortadan bir oyuncuya doğru atılır (gol yiyene; ilk turda rastgele)
      const hedef = kim === 0 || kim === 1 ? kim : (Math.random() < 0.5 ? 0 : 1);
      disk.position.set(0, 0.01, 0); pv.x = (Math.random() - 0.5) * 2.4; pv.z = yon(hedef) * -4.2;
      ks.forEach((s, i) => { s.x = 0; s.z = taban(i); s.vx = s.vz = 0; s.ileri = 0; });
      if (bot) { bot.x = 0; bot.z = taban(1); bot.vx = bot.vz = 0; }
    }
    // tokmak - disk çarpışması: değme noktasının yönünde seker (kenarından vurulan disk o yana gider), tokmağın hızı kadar sert
    function vur(t) {
      const dx = disk.position.x - t.x, dz = disk.position.z - t.z, d = Math.hypot(dx, dz) || 0.001;
      if (d >= SR + PR) return;
      const nx = dx / d, nz = dz / d; disk.position.x = t.x + nx * (SR + PR); disk.position.z = t.z + nz * (SR + PR);
      const rel = (pv.x - t.vx) * nx + (pv.z - t.vz) * nz;
      if (rel < 0) {
        pv.x -= 1.95 * rel * nx; pv.z -= 1.95 * rel * nz; const sp = Math.hypot(pv.x, pv.z);
        if (sp < 2.5) { pv.x = nx * 2.5; pv.z = nz * 2.5; }
        if (!t.sesT || O.zaman() - t.sesT > 0.12) { t.sesT = O.zaman(); O.cal("hokeyVur", 0.4 + Math.min(0.4, sp / 40), 0.9 + Math.min(sp / 40, 0.4)); O.parAt(disk.position.x, 0.2, disk.position.z, 3, 0xffffff, 2, 0.06); }
      }
    }
    // oyuncunun tokmağı: x yalnız gövde yatışıyla; kollar yukarı = ileri (kaldırış hızı = atılış hızı), indirince geri
    function tokmak(s, i, dt) {
      const kam = O.kameraKontrol() && s.kamT > 0, y = yon(i), ox = s.x, oz = s.z;
      const yat = kam ? s.yatH : s.tusX || 0, hx = sinirla(-y * yat * 1.25, -1, 1) * (GX - SR - 0.05);      // ekranda sağa yatınca tokmak ekranın sağına
      s.x += (hx - s.x) * us(dt, 9);
      const yukari = kam ? (s.elH > 0.62 ? 1 : s.elH < 0.42 ? 0 : s.yukari || 0) : (s.tusYukari ? 1 : 0);
      if (yukari && !s.yukari) { s.atHiz = kam ? sinirla(4 + (s.kalkHiz || 0) * 4.5, 5, 22) : 14; O.cal("tokmakKay", 0.45, 0.95 + Math.min(0.25, s.atHiz / 60)); }      // kollar ne kadar hızlı kalktıysa o kadar hızlı atılır
      s.yukari = yukari;
      const hz = yukari ? taban(i) + y * ILERI : taban(i), sp = yukari ? s.atHiz : 5;
      const fark = hz - s.z; s.z += Math.sign(fark) * Math.min(Math.abs(fark), sp * dt);
      s.z = y > 0 ? Math.min(s.z, sinirZ(i)) : Math.max(s.z, sinirZ(i));      // orta çizgiyi geçemez
      s.ileri = Math.abs(s.z - taban(i)) / ILERI;
      s.vx = (s.x - ox) / Math.max(dt, 1e-3); s.vz = (s.z - oz) / Math.max(dt, 1e-3);
    }
    return {
      id: iki ? "hokey2" : "hokey", esi: iki ? "hokey" : undefined, fpsPoz: i => O.ekipman.tokmak.poz(TOPUZ_EKRAN, Math.min(1, ks[i]?.ileri || 0), O.zaman()), ad: iki ? "Hokey Düellosu" : "Masa Hokeyi", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: false,
      ipucu: iki ? "Gövdenizi sağa sola yatırarak tokmağı götürün. Kollarınızı yukarı kaldırınca tokmak ileri atılır: ne kadar hızlı kaldırırsanız o kadar sert vurur. Diski rakibin kalesine sokun, 5 golü ilk atan kazanır" : "Gövdeni sağa sola yatırarak tokmağı götür. Kollarını yukarı kaldır: tokmak ileri atılır, ne kadar hızlı kaldırırsan o kadar sert vurur. Diski robotun kalesine sok",
      ogretici: [
        { tr: "Gövdeni sağa sola yatır: tokmak o yana gider", a: { ...PZ.duz, egim: -0.3 }, b: { ...PZ.duz, egim: 0.3 }, efekt: "🏒↔️", sonuc: "" },
        { tr: "Kollarını yukarı kaldır: tokmak ileri atılır", a: PZ.duz, b: PZ.yukari, efekt: "⬆️🏒", sonuc: "Hızlı kaldırırsan sert vurur" },
        { tr: "Kollar havada: tokmak ileride bekler", a: PZ.yukari, b: PZ.yukari, efekt: "🙌🏒", sonuc: "İndirince geri gelir" },
        { tr: "Diski rakibin kalesine sok", a: PZ.duz, b: PZ.duz, efekt: "🔴🥅", sonuc: "Kenarından vurursan o yana gider. 5 gol atan kazanır" }
      ],
      kur() {
        grup = grupYap(); lambalar = masaSahne(grup); disk = diskYap(); grup.add(disk); pv = { x: 0, z: 0 }; ks = []; const n = iki ? 2 : 1;
        for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = tokmakYap(i ? 0x2f7de1 : 0xe8283c); grup.add(s.g); s.kok = new THREE.Group(); grup.add(s.kok); ks.push(s); }
        if (!iki) { bot = { g: tokmakYap(0x2f7de1), x: 0, z: GZ - 0.75, vx: 0, vz: 0 }; grup.add(bot.g); } else bot = null;
      },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        ks.forEach((s, i) => Object.assign(s, { x: 0, z: taban(i), a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, vx: 0, vz: 0, ileri: 0, yukari: 0, atHiz: 10, kalkHiz: 0, oncElH: 0, tusX: 0, tusYukari: false, en: { onc: null, e: 0 } }));
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].kok, 0, 0, 0, 0.8, 0)); ch.forEach(q => { q.kok.visible = false; });      // v5.154: bu oyunda çocuk görünmez, yalnız araç
        const z = O.Z(); sure = z.kolay ? 120 : z.zor ? 90 : 100; gol = [0, 0]; dur = 0; mesaj = ""; mesajT = 0; bitti = false; bitirildi = false; bitisT = 0; merkez(-1); O.fov(KAM_FOV); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        const kazan = () => gol[0] === gol[1] ? -1 : gol[0] > gol[1] ? 0 : 1;
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) {
            bitirildi = true; const k = kazan();
            if (iki) O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🏒 " + gol[0] + " - " + gol[1] });
            else O.bitir(Math.max(0, gol[0] * 60 - gol[1] * 20 + (k === 0 ? 100 : 0)), { baslik: k === 0 ? "🏆 " + T("Kazandın!") : k < 0 ? T("Berabere") : T("Kaybettin"), satir: "🏒 " + gol[0] + " - " + gol[1] });
          }
          return 0;
        }
        sure -= dt; mesajT = Math.max(0, mesajT - dt); const h = Math.min(dt, 0.04);
        ks.forEach((s, i) => { s.kamT -= dt; tokmak(s, i, h); });
        if (dur > 0) { dur -= dt; if (dur <= 0) merkez(dur < -9 ? -1 : gol.sonYiyen); sahne_(dt); yaz(); return 0; }
        if (bot) {      // robot: diski kendi yarısında bekler, yaklaşınca atılır
          const z = O.Z(), sp = z.kolay ? 2.6 : z.zor ? 4.6 : 3.5, ox = bot.x, oz = bot.z, dz0 = disk.position.z;
          const tx = sinirla(dz0 > 0 ? disk.position.x : disk.position.x * 0.5, -GX + SR, GX - SR);
          const tz = dz0 > 0.4 && pv.z > -3 ? Math.max(sinirZ(1), Math.min(GZ - 0.75, dz0 + 0.35)) : GZ - 0.75;
          const dx = tx - bot.x, dz = tz - bot.z, dl = Math.hypot(dx, dz) || 1, st = Math.min(dl, (dz < 0 ? sp * 1.8 : sp) * h);
          bot.x += dx / dl * st; bot.z += dz / dl * st; bot.vx = (bot.x - ox) / h; bot.vz = (bot.z - oz) / h;
        }
        // disk: alt adımlarla hareket (hızlı vuruşta tokmağın içinden geçmesin)
        const N = 4;
        for (let k = 0; k < N; k++) {
          const hh = h / N; (bot ? [...ks, bot] : ks).forEach(vur);
          disk.position.x += pv.x * hh; disk.position.z += pv.z * hh;
          if (Math.abs(disk.position.x) > GX - PR) { disk.position.x = Math.sign(disk.position.x) * (GX - PR); pv.x *= -0.94; O.cal("hokeyBant", 0.4, 1.1); }
          const dz = disk.position.z;
          if (Math.abs(dz) > GZ - PR) {
            if (Math.abs(disk.position.x) < KALE - PR * 0.3) {
              if (Math.abs(dz) > GZ + PR) {
                const sk = dz > 0 ? 0 : 1; gol[sk]++; gol.sonYiyen = 1 - sk; O.cal(!iki && sk === 1 ? "masaGolYeme" : "masaGol", 0.85); O.parAt(disk.position.x, 0.6, dz, 24, sk ? R.mavi : R.kirmizi, 5, 0.14);
                mesaj = "🥅 " + (iki ? AD[sk] : (sk ? T("Robot") : T("Sen"))) + "!"; mesajT = 2; dur = 1.6; pv.x = pv.z = 0; if (gol[sk] >= HEDEF) { bitti = true; bitisT = 0; } break;
              }
            } else { disk.position.z = Math.sign(dz) * (GZ - PR); pv.z *= -0.94; O.cal("hokeyBant", 0.4, 1.1); }
          }
        }
        const f = Math.exp(-0.18 * h); pv.x *= f; pv.z *= f; const sp = Math.hypot(pv.x, pv.z); if (sp > 26) { pv.x *= 26 / sp; pv.z *= 26 / sp; }
        if (sure <= 0 && !bitti) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); mesaj = "⏰"; mesajT = 2; }
        sahne_(dt); yaz();
        return 0;
      },
      tus(k, bas) {
        const t = String(k), b = bas !== false;
        const s0 = ks[0], s1 = ks[1];
        if (t === "ArrowLeft" || t === "a") { const s = iki && t === "ArrowLeft" ? s1 : s0; if (s) s.tusX = b ? -1 : 0; }
        if (t === "ArrowRight" || t === "d") { const s = iki && t === "ArrowRight" ? s1 : s0; if (s) s.tusX = b ? 1 : 0; }
        if (t === "ArrowUp" || t === "w" || t === " ") { const s = iki && t === "ArrowUp" ? s1 : s0; if (s) { s.tusYukari = true; clearTimeout(s.tusZ); s.tusZ = setTimeout(() => { s.tusYukari = false; }, 450); } }
      },
      dokun() { if (ks[0]) { ks[0].tusYukari = true; clearTimeout(ks[0].tusZ); ks[0].tusZ = setTimeout(() => { ks[0].tusYukari = false; }, 450); } },
      poz(P, dt) {
        const oku = (s, H) => {
          girdiOku(s, H, dt || 0.033);
          const v = ((s.elH || 0) - (s.oncElH || 0)) / Math.max(dt || 0.033, 0.016); s.oncElH = s.elH || 0;      // kolların kalkış hızı (saniyede el yüksekliği)
          s.kalkHiz = Math.max(v, (s.kalkHiz || 0) * Math.exp(-(dt || 0.033) * 5));
        };
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) oku(ks[i], H); }); }
        else oku(ks[0], P);
      },
      onizle() { this.ac(); ks[0].x = -0.8; ks[0].z = -2.6; disk.position.set(0.4, 0.01, -1.4); if (bot) { bot.x = 0.8; bot.z = 3.4; } if (iki) { ks[1].x = 0.8; ks[1].z = 3.4; } sahne_(0.05); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
