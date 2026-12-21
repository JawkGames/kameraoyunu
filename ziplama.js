// Interactive Game — BULUT ZIPLAMA (1 kişi) ve ZIPLAMA YARIŞI (2 kişi)
// Oyuncağın bulutlara değdikçe kendiliğinden zıplar. Gövdenle sağa sola yönlendir. Ellerini kaldır: süper zıplama (ara ara).
// Kırmızı yaylı bulut seni fırlatır, gri bulut ezilince kaybolur. Düşersen aşağıdaki bulutlara inebilirsin. 2 kişi: daha yükseğe çıkan kazanır.
import ortakKur from "./yeniOrtak.js";
import { sporAg, sporMat } from "./spor-dokulari.js";
export default function ziplamaKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, agacL, caliL, bulutL, oyuncuYeni, surus, girdiOku, kamYeni, hud, hudSifirla, PZ } = K;
  const T = s => O.t(s);
  const AD = O.oyuncuAdlari, YAVAS = 0.55, YARI = 5.2, SLOT = 34, G = 26, V0 = 13.2, VSUPER = 19.5, VYAY = 21;
  const BOY = 0.72 * 1.15, AYAK_Y = 0.15, INIS = 0.24;      // v5.171: çocuk %15 büyük, ayakları bulutun içine az gömülü; INIS: zıplarken çömelme süresi (sn)
  const tohum = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // Aynı fizik ölçüleriyle üç farklı işlev: normal ağ, akülü kırmızı itiş ve düşen bakım ızgarası.
  // Geometri yalnız bir kere hazırlanır; havuzdaki tüm temas yüzeyleri aynı modeli paylaşır.
  let koridorMat, panelGeo;
  function slotYap() {
    if (!panelGeo) {
      koridorMat=sporMat(O,"metal",{metalness:.34,roughness:.68,bumpScale:.013});
      panelGeo=[0,1,2].map(tip=>{
        const l=[], tint=[0x687778,0x9b4d3b,0x667078][tip];
        for(const yan of [-1,1]){
          l.push(p(O.yKutu(2.29,.155,.159,.027),0x555e61,0,.176,yan*.602));
          l.push(p(O.yKutu(.154,.155,1.22,.026),0x555e61,yan*1.066,.176,0));
        }
        for(const x of [-.77,0,.77])kutu(l,tip===1?0x854839:0x485456,x,.203,0,.065,.085,1.18);
        for(const yan of [-1,1]){
          kutu(l,tint,0,.253,yan*.645,2.2,.114,.121);
          kutu(l,tint,yan*1.092,.25,0,.127,.11,1.19);
          for(let j=-2;j<=2;j++){
            const x=j*.405;
            silL(l,0xa1a59d,x,.33,yan*.614,.036,.023,0,0,12);
            if(tip===1)kutu(l,0xca9874,x,.272,yan*.713,.263,.048,.02);
          }
          K.cevre.boruL(l,0x525b5d,yan*1.02,.11,.54,yan*.44,-.098,0,.036);
          K.cevre.boruL(l,0x525b5d,yan*1.02,.11,-.54,yan*.44,-.098,0,.036);
          if(tip===1){
            silL(l,0x554b45,yan*.48,-.183,0,.17,.16,0,0,22);
            l.push(p(O.simit(.13,.017,PI*2,28),0x9a5947,yan*.48,-.272,0,PI/2));
          }
          if(tip===2){
            kutu(l,0x323c40,yan*.985,.295,0,.036,.019,1.04);
            kutu(l,0xa38d64,yan*.94,.301,-.56,.072,.024,.23,yan*.14);
          }
        }
        const renk=tip===2?0x9e9f91:tip===1?0xbd765d:0x8b9b95;
        for(let x=-1;x<=1;x+=.16)kutu(l,renk,x,.294,0,.026,.022,1.058);
        for(const z of [-.44,-.22,0,.22,.44])kutu(l,0x75817d,0,.296,z,2.07,.022,.02);
        return O.birlestir(l,true);
      });
    }
    const g=new THREE.Group(), ms=panelGeo.map(geo=>{const m=new THREE.Mesh(geo,koridorMat);m.visible=false;m.receiveShadow=true;g.add(m); return m;});
    g.userData.ms=ms;return g;
  }

  let sisDoku,kutleGeo;
  function pusYap(){
    if(sisDoku)return sisDoku;
    sisDoku=O.dokuYap(256,128,(c,w,h)=>{
      const im=c.createImageData(w,h), cekirdek=[];
      for(let i=0;i<22;i++){
        const u=i/21,x=(.12+.76*u+Math.sin(i*41)*.037)*w,y=(.59+Math.sin(i*1.93)*.11)*h;
        cekirdek.push([x,y,w*(.078+i%5*.011),h*(.19+i%4*.037)]);
      }
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        let alpha=0;
        for(const [a,b,rx,ry] of cekirdek){
          const d=((x-a)/rx)**2+((y-b)/ry)**2;
          if(d<2.6)alpha=1-(1-alpha)*(1-Math.exp(-d*2.8)*.25);
        }
        const yumu=(.5+.5*Math.sin(x*.083+y*.082)*Math.sin(y*.125-x*.151))*.075+.9;
        const ind=(y*w+x)*4, t=1-y/h;
        im.data[ind]=209+t*35; im.data[ind+1]=219+t*28; im.data[ind+2]=224+t*25;
        im.data[ind+3]=alpha*yumu*225;
      }
      c.putImageData(im,0,0);
    });
    O.kaliteDokuKaydet?.(sisDoku);
    return sisDoku;
  }
  function yamacGeo(){
    if(kutleGeo)return kutleGeo;
    const r=new THREE.PlaneGeometry(253,156,122,48);
    r.rotateX(-PI/2);r.translate(0,0,-110);
    const pos=r.attributes.position;
    for(let j=0;j<pos.count;j++){
      const x=pos.getX(j),z=pos.getZ(j);
      const ileri=THREE.MathUtils.smoothstep(-z,37,71);
      const bosluk=Math.min(1,Math.abs(x+7*Math.sin(z*.04))/48);
      const sirt=.9+.20*Math.sin(x*.145-z*.077)+.10*Math.cos(x*.31+z*.215);
      const yatak=Math.exp(-Math.pow((z+104)/64,2));
      const dalga=(2.6*Math.sin(x*.119+z*.212)+1.18*Math.cos(z*.59+Math.sin(x*.68)*.66)+.52*Math.sin(x*1.73+z*.73))*bosluk;
      const dag=ileri*yatak*(Math.pow(bosluk,1.52)*(31+sirt*13+dalga)+4*Math.sin(z*.15)*.38);
      pos.setY(j,Math.max(-.032,dag-.027));
    }
    r.computeVertexNormals();
    kutleGeo=O.N.tonla(r,(x,y,z,nx,ny)=>{
      const bitki=THREE.MathUtils.smoothstep(ny,.32,.75)*(1-THREE.MathUtils.smoothstep(y,13,25));
      const tabaka=(.92+.068*Math.sin(y*2.9+x*.19+z*.07))*(.9+.16*O.N.gurultu(x*.13,y*.18,z*.15));
      return [tabaka*(.91-bitki*.18),tabaka*(.87-bitki*.083),tabaka*(.79-bitki*.147)];
    });
    return kutleGeo;
  }

  // Zıplayan çocuk duruşu: bulut / yerden sekerken önce çömelir (inisT), yükselirken kollar yukarı dizler toplanır,
  // inerken kollar yana açılır, bacaklar inişe uzanır. Gövdeyi yatırınca baş ve gövde o yana döner.
  function ziplaDurus(k, s, D, dt) {
    O.durusSifir(D);
    s.inisT = Math.max(0, (s.inisT || 0) - (dt || 0));
    const c = Math.min(1, s.inisT / INIS), h = 1 - c, y = sinirla(s.vy / V0, -1, 1), up = Math.max(0, y), dn = Math.max(0, -y);
    D.kalcaY = -0.3 * c; D.govdeX = -0.4 * c; D.basX = 0.3 * c;
    D.lKolX = D.rKolX = h * (up * 2.7 + dn * 0.5) - c * 0.5;
    D.lKolZ = -(h * (0.25 + dn * 1.0) + c * 0.35); D.rKolZ = -D.lKolZ;
    D.lDirX = D.rDirX = h * (0.25 + dn * 0.3) + c * 0.5;
    D.lUst = h * (up * 1.1 + dn * 0.35) + c * 1.15; D.rUst = h * (up * 0.5 + dn * 0.25) + c * 1.15;
    D.lAlt = -(h * (up * 1.6 + dn * 0.2) + c * 1.85); D.rAlt = -(h * (up * 1.0 + dn * 0.15) + c * 1.85);
    D.basY = -s.dir * 0.3; D.govdeY = -s.dir * 0.15;
    O.durusUygula(k, D);
  }

  function oyun(iki) {
    let grup, ks = [], kuslar = [], kamB = [kamYeni(), kamYeni()], sure, bitti, bitisT, bitirildi, mesaj, mesajT;
    function dunya(g) {
      const yer = new THREE.Mesh(new THREE.PlaneGeometry(220, 160), K.cevre.yuzey("tas",220,160,0x97978d)); yer.rotation.x = -PI / 2; yer.position.set(0,-.045,6); g.add(yer);
      const o=[];
      for(let j=0;j<10;j++){
        const x=-43+j*9.7+Math.sin(j*6.8)*1.6,z=-20-j%4*3.2+Math.sin(j*4.9)*2.0;
        if(j%3===1) K.cevre.camAgacParca(o,x,z,.91+j%3*.19);
        else (K.cevre.uzakCamL||K.cevre.camAgacParca)(o,x,z,.81+j%3*.22,j*.61);
        if(j%2===0) K.cevre.cayirL(o,x+.41,z+.22,.72);
      }
      kutu(o,0x918676,0,-.036,-12,94,.045,2.9);
      for(const yan of [-1,1]){
        const x=yan*17.8;
        kutu(o,0x777b73,x,1.22,-13.8,6,2.37,4.8);
        kutu(o,0x53605d,x,2.45,-13.8,6.25,.15,5.02);
        for(let j=0;j<8;j++)kutu(o,0x58635e,x-2.68+j*.76,1.29,-11.355,.041,2.04,.038);
        K.cevre.kasaL(o,x-yan*3.77,-12.4,.75,-.28*yan);
        for(let j=0;j<5;j++)K.cevre.boruL(o,0x716f61,x-yan*5.0,.31,-16.7+j*1.69,x-yan*5.0,1.14,-16.7+j*1.69,.030);
      }
      // Dağın ardında katmanlı servis tesisleri; çelik kılavuzları oynanış raylarından geride kalır.
      const alt=[], yapilar=[];
      for(const yan of [-1,1]){
        for(const x of iki?[yan*15.8,yan*1.25]:[yan*8.0]){
          kutu(alt,0x818478,x,.27,-4,1.54,.54,2.44); kutu(alt,0x6e7772,x-.61,.2,-2.8,.2,.4,.44);
          for(const z of [-4.47,-3.35]) kutu(yapilar,0x657170,x,61,z,.16,122,.16);
          for(let y=2.4;y<122;y+=4.2){
            kutu(yapilar,0x76807a,x,y,-3.91,.15,.127,1.19);
            K.cevre.boruL(yapilar,0x65716e,x,y,-4.47,x,y+4.2,-3.35,.045);
          }
        }
      }
      for(let y=4;y<122;y+=8.4){
        const en=iki?33:16;
        kutu(yapilar,0x67746f,0,y,-5.16,en,.13,.17);
        for(let x=-en/2+2;x<en/2-1;x+=2.3) K.cevre.boruL(yapilar,0x78847b,x,y-.04,-5.16,x+2.15,y+.63,-5.16,.029);
      }
      // Yumuşak siluetli bulutlar yalnız ufuk dokusudur: üçgen bulut modelleri ve zıplama nesneleri yok.
      const pusMat=new THREE.SpriteMaterial({map:pusYap(),color:0xffffff,transparent:true,depthWrite:false,opacity:.76});
      for(let kat=0;kat<3;kat++)for(let j=0;j<5;j++){
        const m=new THREE.Sprite(pusMat);
        m.position.set((j-2)*25+7*Math.sin(kat*2+j),24+kat*29+j%3*4,-72-j%4*10);
        m.scale.set(15+j%3*4.5,5.5+j%3*1.3,1);g.add(m);
      }
      const kayaMat=K.cevre.dogal.clone();kayaMat.color.setHex(0x969285);
      K.cevre.kaplama.uygula(kayaMat,"kaya","xy");
      const yamac=new THREE.Mesh(yamacGeo(),kayaMat);yamac.receiveShadow=true;g.add(yamac);
      for(const yan of [-1,1]){
        const x=yan*(iki?18.4:11.5);
        for(let d=0;d<7;d++){const y=2.75+d*5.4;
          for(const q of [-.81,.81])kutu(yapilar,0x424c50,x+q,y,-5.6,.19,5.5,.19);
          K.cevre.boruL(yapilar,0x5d534a,x-.81,y-2.6,-5.51,x+.81,y+2.6,-5.51,.072);
          kutu(yapilar,0x555d5d,x,y+2.48,-5.4,2.69,.19,2.0);
        }
        kutu(yapilar,0x743e32,x,39.72,-5.7,3.4,3.98,3.4);
      }
      g.add(ag(o,false),sporAg(O,alt,"beton"),sporAg(O,yapilar,"metal",{},false));
      kuslar = [0, 1, 2].map(i => {
        const kus = K.cevre.kusYap(i === 1 ? 0x6a7187 : 0xa9a8ad, 0xf0e8d6);
        kus.scale.setScalar(0.8 + i * 0.14); g.add(kus); return kus;
      });
    }
    function kuleKur(i) {
      const s = oyuncuYeni(i); s.cx = iki ? (i ? 8 : -8) : 0; s.g = new THREE.Group(); grup.add(s.g);      // v5.171: altındaki kırmızı / mavi kaide yok, çocuk kendisi zıplar
      s.pl = []; for (let k = 0; k < SLOT; k++) { const sl = slotYap(); sl.visible = false; grup.add(sl); s.pl.push({ g: sl, x: 0, y: 0, w: 2.3, t: 0, ph: 0, a: false, hx: 0 }); }
      const zem = []; kutu(zem, R.gri, 0, 0.0, 0, 2 * YARI + 2.4, 0.04, 2); s.zem = ag(zem); s.zem.position.x = s.cx; grup.add(s.zem);
      return s;
    }
    function uret(s) {
      for(const kayit of s.gecmis){
        if(kayit.kirik || kayit.y<s.camY-10 || kayit.y>s.camY+24 || s.pl.some(q=>q.a && q.y===kayit.y)) continue;
        const q=s.pl.find(q=>!q.a); if(!q) break;
        Object.assign(q,kayit,{a:true,kirik:false,kt:0}); q.g.visible=true; q.g.rotation.z=0;
        q.g.userData.ms.forEach((m,i)=>m.visible=i===q.t); q.g.scale.set(q.w/2.3,1,1.15);
      }
      while (s.ny < s.camY + 24) {
        const h = s.ny, gap = Math.min(3.1, 1.7 + h * 0.012 + s.rng() * 0.8), r = s.rng(), tip = h > 14 && r < 0.12 ? 1 : h > 20 && r < 0.3 ? 2 : 0, pl = s.pl.find(q => !q.a) || null;
        if (!pl) break; s.ny += gap;
        pl.a = true; pl.t = tip; pl.y = s.ny; pl.w = (tip === 2 ? 2.9 : 3.4)*(O.Z().kolay?1.35:O.Z().zor?0.8:1); pl.x = (s.rng() - 0.5) * 2 * (YARI - pl.w / 2 + 0.2); pl.hx = pl.x; pl.ph = s.rng() * 6.28; pl.mov = h > 38 && s.rng() < 0.4; pl.kirik = false;
        const {t,y,w,x,hx,ph,mov}=pl; s.gecmis.push({t,y,w,x,hx,ph,mov}); pl.g.visible = true; pl.g.userData.ms.forEach((m, i) => { m.visible = i === tip; }); pl.g.position.set(s.cx + pl.x, pl.y, 0); pl.g.scale.set(pl.w / 2.3, 1, 1.15);
      }
    }
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure)), hh = k => Math.round(k.y);
      if (iki) { O.solYaz(AD[0] + " ⬆ " + hh(ks[0]) + (ks[0].oldu ? " ✖" : "")); O.sagYaz(AD[1] + " ⬆ " + hh(ks[1]) + (ks[1].oldu ? " ✖" : "")); hud("⏱ " + sn + (mesajT > 0 ? "   " + mesaj : "")); }
      else hud("⏱ " + sn + "   ⬆ " + hh(ks[0]) + " m" + (ks[0].superT <= 0 ? "   ⚡" : "") + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function sahne_(dt) {
      const zm = O.zaman();
      for (let i = 0; i < kuslar.length; i++) {
        const kus = kuslar[i], a = zm * 0.61 + i * 2.1;
        kus.position.set(Math.sin(a) * 26, 11 + i * 13 + Math.sin(a * 1.3) * 2.2, -16 + Math.cos(a) * 9);
        kus.rotation.y = Math.atan2(26 * Math.cos(a), -9 * Math.sin(a));
        K.cevre.kusCirp(kus, zm * 8 + i);
      }
      ks.forEach((s, i) => {
        const hedef = Math.max(2, s.y + 0.8); s.camY += (hedef - s.camY) * Math.min(1, dt * 4);
        s.g.position.set(s.cx + s.x, s.y, 0.9); s.g.rotation.z = s.dir * -0.12; s.g.scale.set(1, 1 + Math.min(0.2, Math.abs(s.vy) * 0.01), 1); s.g.visible = !s.oldu;
        s.pl.forEach(q => { if (!q.a) return; if (q.mov) { q.x = q.hx + Math.sin(zm * 1.4 * YAVAS + q.ph) * 1.8; q.x = sinirla(q.x, -YARI + 1, YARI - 1); } q.g.position.set(s.cx + q.x, q.y, 0); if (q.kirik) { q.g.position.y -= (zm * 0 + q.kt) * 6; q.g.rotation.z += dt * 3; } if ((q.kirik && q.kt>1) || q.y < s.camY - 11 || q.y > s.camY+26) { q.a = false; q.g.visible = false; q.g.rotation.z = 0; } });
      });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => ziplaDurus(q, ks[i], i ? ks[i].D : O.D, dt));
      if (!iki) { const s = ks[0]; kamB[0].poz.set(s.x * 0.35, s.camY + 1.2, 11.5); kamB[0].bak.set(s.x * 0.35, s.camY + 1.6, 0); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }      // v5.154: kamera daha yakın
      else { ks.forEach((s, i) => { kamB[i].poz.set(s.cx + s.x * 0.3, s.camY + 1.2, 11); kamB[i].bak.set(s.cx + s.x * 0.3, s.camY + 1.6, 0); }); const my = Math.max(ks[0].camY, ks[1].camY); O.hPoz.set(0, my + 3, 30); O.hBak.set(0, my + 1.5, 0); O.ikiTakip({ x: ks[0].cx, z: 0 }, { x: ks[1].cx, z: 0 }, { y: 4, geri: 15, ileri: 0, hep: true, kameralar: kamB }); }
    }
    return {
      id: iki ? "ziplama2" : "ziplama", esi: iki ? "ziplama" : undefined, ad: iki ? "Zıplama Yarışı" : "Bulut Zıplama", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: false,
      ipucu: iki ? "Yana eğilerek bulutlara inin. Ellerinizi kaldırarak süper zıplayın. 60 saniye sonunda daha yüksekte olan kazanır." : "Karakterin bulutlara değince kendiliğinden zıplar: gövdeni sağa sola yatırarak yönlendir, ellerini kaldırıp süper zıpla. Kırmızı yaylı bulut fırlatır, gri bulut ezilince kaybolur",
      ogretici: [
        { tr: "Bulutlara değince kendiliğinden zıplar", a: PZ.duz, b: PZ.duz, efekt: "☁️⬆️", sonuc: "" },
        { tr: "Gövdeni sağa sola yatırarak yönlendir", a: { ...PZ.duz, egim: -0.3 }, b: { ...PZ.duz, egim: 0.3 }, efekt: "🎡↔️", sonuc: "Bulutun üstüne in" },
        { tr: "Ellerini kaldır: süper zıpla", a: PZ.yukari, b: PZ.duz, efekt: "⚡⬆️", sonuc: "Ara ara kullanılır" },
        { tr: "Olabildiğince yükseğe çık", a: PZ.duz, b: PZ.duz, efekt: "🚀🏆", sonuc: iki ? "Daha yükseğe çıkan kazanır" : "Gri bulut ezilince kaybolur" }
      ],
      kur() { grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) ks.push(kuleKur(i)); },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla();
        ks.forEach((s, i) => { Object.assign(s, { x: 0, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, y: 1.0, vy: V0, enY: 0, camY: 4, oldu: false, px: 0, superT: 0, arm: true, gecmis: [], ny: 0.3, rng: tohum(4242), en: { onc: null, e: 0 } }); s.pl.forEach(q => { q.a = false; q.g.visible = false; q.kirik = false; q.kt = 0; }); s.pl[0].a = true; const q0 = s.pl[0]; q0.t = 0; q0.y = 0.2; q0.x = 0; q0.hx = 0; q0.mov = false; q0.w = 2.6; q0.g.visible = true; q0.g.userData.ms.forEach((m, k) => { m.visible = k === 0; }); uret(s); });
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, AYAK_Y, 0, BOY, PI));
        sure = 60; bitti = false; bitirildi = false; bitisT = 0; mesaj = ""; mesajT = 0; O.fov(60); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; const a = ks[0].y, b = ks[iki ? 1 : 0].y; if (iki) { const k = Math.abs(a - b) < 0.5 ? -1 : a > b ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "⬆ " + Math.round(a) + " m  •  ⬆ " + Math.round(b) + " m" }); } else O.bitir(Math.round(a), { baslik: ks[0].oldu ? T("Düştün!") : T("Süre doldu!"), satir: "⬆ " + Math.round(a) + " m" }); }
          return 0;
        }
        sure -= dt; mesajT = Math.max(0, mesajT - dt); const dtc = Math.min(dt, 0.04) * YAVAS;      // ağır çekim: zıplama yüksekliği aynı, süzülerek (yön verecek vakit olur)
        ks.forEach((s, i) => {
          if (s.oldu) return; s.superT = Math.max(0, s.superT - dt); surus(s, dt, { vmax: 0, don: 0 }, iki); if (O.kameraKontrol() && s.kamT > 0) s.yonY = (s.yonY || 0) + (s.yatH - (s.yonY || 0)) * us(dt, 5), s.dir = s.yonY; s.x0 = s.x;      // kamerada gövdeyi yatırarak yön
          s.px = (s.px || 0) + s.dir * 9.5 * dtc; if (s.px > YARI + 0.5) s.px = -YARI - 0.5; else if (s.px < -YARI - 0.5) s.px = YARI + 0.5; s.x = s.px;
          if (s.elH < 0.5) s.arm = true; if (s.arm && s.superT <= 0 && s.elH > 0.78 && s.el > 0.55) { s.arm = false; s.superT = 2.6; s.vy = VSUPER; s.inisT = INIS; O.cal("superZipla", 0.65); O.parAt(s.cx + s.x, s.y, 0, 8, 0xffd23f, 4, 0.12); }
          const oy = s.y; s.vy -= G * dtc; s.y += s.vy * dtc;
          if (s.vy < 0) s.pl.forEach(q => {
            if (!q.a || q.kirik || s.vy>=0) return; const top = q.y + 0.35;
            if (oy >= top - 0.05 && s.y <= top && Math.abs(s.x - q.x) < q.w / 2 + 0.35) {
              if (q.t === 1) { s.vy = VYAY; O.cal("trambolin", 0.65); O.parAt(s.cx + s.x, top, 0, 10, R.kirmizi, 4, 0.12); mesaj = "🍄"; mesajT = 0.6; } else { s.vy = V0; O.cal("zipla", 0.3, 0.9 + Math.random() * 0.2); }
              s.y = top; s.inisT = INIS; if (q.t === 2) { s.gecmis.find(k=>k.y===q.y).kirik=true; q.kirik = true; q.kt = 0; O.cal("bulutPuf", 0.55); O.parAt(s.cx + q.x, q.y, 0, 6, 0x9aa3ad, 3, 0.1); }
            }
          });
          s.pl.forEach(q => { if (q.kirik) q.kt += dtc; });
          s.enY=s.y; uret(s);
          if(s.y<=0){s.y=0;s.vy=V0;s.inisT=INIS;O.cal("zipla",0.35);}
        });
        if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); }
        sahne_(dt); yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(ks[i], H, dt || 0.033); }); }
        else girdiOku(ks[0], P, dt || 0.033);
      },
      onizle() { this.ac(); ks.forEach(s => { s.y = 8; s.enY = 8; s.camY = 8; s.vy = 5; uret(s); }); sahne_(0.05); yaz(); if (!iki) { const s = ks[0]; O.hPoz.set(s.cx + s.x + 1.1, s.y + 1.9, 6.4); O.hBak.set(s.cx + s.x, s.y + 0.8, 0); } else { const a = ks[0], b = ks[1], mx = (a.cx + a.x + b.cx + b.x) / 2; O.hPoz.set(mx, a.y + 3, 13); O.hBak.set(mx, a.y + 0.8, 0); } }
    };
  }
  return [oyun(false), oyun(true)];
}
