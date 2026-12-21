// Liman Vinci / Ayırma Hattı: paylaşılan sanayi paleti, ayrı oyunsal durum makineleri.
import ortakKur from "./yeniOrtak.js";
import { sporAg, sporMat } from "./spor-dokulari.js";

const BAY = [-4.7, 0, 4.7], BAY_NO = ["01", "02", "03"], KANAL = [-3.45, 0, 3.45];
const PLAN = [[0, 2], [1, 0], [2, 1], [0, 1], [2, 0], [1, 2]];
const ETIKET = [
  { ad: "A", simge: "△", renk: 0x92604a, isaret: 0xc88c70 },
  { ad: "B", simge: "□", renk: 0x4d6879, isaret: 0x7daeca },
  { ad: "C", simge: "◇", renk: 0x716848, isaret: 0xcbb679 },
];
const KASA_Y = 1.74, UST = 5.87, TAVAN = 6.84, BEKLE_Y = 2.93;
const GIRIS = -11.8, CIZGI = 1.8, PENCERE = -4.3, CIKIS = 7.8;
const clamp = (n,a,b) => Math.max(a, Math.min(b,n));
const toward = (x,y,step) => x + Math.sign(y-x) * Math.min(Math.abs(y-x), step);
const ease = v => v*v*(3-2*v);
const noise = n => { const x = Math.sin(n * 44.17 + 6.22) * 14874.324; return x - Math.floor(x); };

export const LIMAN_HEDEF = 4, AYIRMA_HEDEF = 8;
export const vincDurum = () => ({ x: 0, y: BEKLE_Y, vx: 0, n: 0, hatalar: 0, skor: 0, tut: false, kalkti: false, kilit: 0, bekle: 0, sonuc: "" });
const plan = s => PLAN[s.n % PLAN.length];
export function vincAdim(s, dt, yon, inis, tolerans = .62) {
  if (s.n >= LIMAN_HEDEF) return "";
  s.kilit = Math.max(0, s.kilit - dt);
  const [kaynak, hedef] = plan(s);
  if (s.bekle > 0) { s.bekle = Math.max(0, s.bekle - dt); return ""; }
  const hareket = s.tut && s.y < 1.94 ? 0 : s.y < 2.08 ? 1.32 : 4.4;
  s.vx = toward(s.vx, yon * hareket, dt * (yon === 0 ? 23 : 16));
  s.x = clamp(s.x + s.vx * dt, -5.9, 5.9);
  s.y = clamp(s.y + inis * 3.08 * dt, KASA_Y, UST);
  if (s.tut && s.y > 2.43) s.kalkti = true;
  if (s.y > KASA_Y + .025 || inis >= 0 || s.kilit > 0) return "";
  if (!s.tut) {
    if (Math.abs(s.x - BAY[kaynak]) > tolerans || Math.abs(s.vx) > .55) return "";
    s.x = BAY[kaynak]; s.vx = 0; s.tut = true; s.kalkti = false; s.kilit = .30; return "alindi";
  }
  if (!s.kalkti || Math.abs(s.vx) > .55) return "";
  const fark = Math.abs(s.x - BAY[hedef]);
  if (fark > tolerans) {
    // Aşağıda beklerken her karede ceza verme. Önce tekrar kaldırmak gerekir.
    s.kalkti = false; s.hatalar++; s.skor = Math.max(0,s.skor - 2); return "hiza";
  }
  s.x = BAY[hedef]; s.vx = 0; s.tut = false; s.kalkti = false;
  s.n++; s.bekle = .92; s.kilit = .92; s.y = BEKLE_Y;
  s.skor += fark < .22 ? 15 : 10;
  return fark < .22 ? "tam" : "teslim";
}

const KODLAR = [1, 0, 2, 0, 1, 2, 1, 2, 0, 2, 1, 0, 0, 2, 1, 0, 1, 2];
export const ayirmaDurum = () => ({ t: 0, hazir: 0, sayac: 0, paketler: [], kanal: 1, enerji: 0, n: 0, skor: 0, hatalar: 0, seri: 0, sonuc: "" });
const siradaki = s => s.paketler.find(p => !p.puanlandi && p.secim === null);
export function paketOnay(s) {
  const p = siradaki(s);
  if (!p || p.secim !== null || p.z < PENCERE || p.z >= CIZGI) return "bekle";
  p.secim = s.kanal; p.zKilit = p.z; return "kilit";
}
export function ayirmaAdim(s, dt, hizK = 1) {
  s.t += dt;
  const olay = [];
  const hiz = (3.1 + Math.min(1.3, s.t * .039)) * hizK;
  // Aynı zaman çizelgesi, aynı etiket sırası: rakibin başarısı akışını hızlandırmaz.
  if (s.t >= s.hazir) {
    const id = s.sayac++;
    s.paketler.push({ id, tip: KODLAR[id % KODLAR.length], z: GIRIS, x: 0, secim: null, puanlandi: false, vurus: 0 });
    s.hazir += 3.10 / Math.sqrt(hizK);
  }
  for (const p of s.paketler) {
    p.z += hiz * dt;
    if (!p.puanlandi && p.z >= CIZGI) {
      p.puanlandi = true;
      if (p.secim === p.tip) {
        // Stencil üzerinden geçerken doğru kol seçimi onaylanır.
        const hizli = p.zKilit >= .40;
        const puan = 10 + Math.min(5, s.seri) * 2 + (hizli ? 3 : 0);
        s.n++; s.skor += puan; s.seri++; p.vurus = 1;
        olay.push(hizli ? "zaman" : "dogru");
      } else {
        s.seri = 0; s.hatalar++; p.vurus = -1;
        olay.push(p.secim === null ? "kacti" : "yanlis");
      }
    }
    if (p.secim !== null && p.z >= CIZGI) {
      p.x = KANAL[p.secim] * ease(clamp((p.z - CIZGI)/(CIKIS - CIZGI),0,1));
    }
  }
  s.paketler = s.paketler.filter(p => p.z < CIKIS + 1.35);
  return olay;
}

const YAZILAR = {
  vinc: {
    ad: ["Liman Vinci", "Liman Vinç Düellosu"],
    ip: "Yana eğilerek vinci sür. Eller aşağı: indir. Eller başın üstünde: kaldır. Konteyneri numaralı yuvaya bırak.",
    yardim: "A/D veya ←/→: vinç. W/S veya ↑/↓: kaldır/indir.",
    adim: ["Yana eğil: vinç ray üzerinde kayar", "Konteynerin üzerinde dur ve ellerini indir", "Ellerini kaldır, konteyneri hedefe taşı", "Hedefe hizalan, ellerini indir ve yükü bırak"],
    hedef: "Liman sevkiyatı tamamlandı",
    mesaj: { alindi: "Yük kilitlendi", hiza: "Hiza dışında. Kaldır ve tekrar dene.", tam: "Tam merkez +15", teslim: "Konteyner teslim +10" },
  },
  hat: {
    ad: ["Ayırma Hattı", "Ayırma Düellosu"],
    ip: "Kolinin harfini takip et. Yana eğilerek kanalı seç ve koli çizgiler arasındayken ellerini kaldır.",
    yardim: "A/S/D veya ←/↓/→: kanal. W/↑ veya Boşluk: yönlendir.",
    adim: ["Kolinin etiketini kanaldaki harfle eşleştir", "Sola veya sağa eğil: kanal değişir", "Sarı çizgiler arasında ellerini kaldır: onayla", "Art arda doğru koliler seri puanı kazandırır"],
    hedef: "Sevkiyat sıralandı",
    mesaj: { bekle: "Koli iki çizgiye girmeli", kilit: "Kanal kilitlendi", dogru: "Doğru kanal", zaman: "Son anda! +3", yanlis: "Yanlış kanal", kacti: "Koli kaçtı" },
  },
  ortak: ["Süre doldu!", "Berabere", "kazandı!", "Alım", "Hedef", "Kanal", "Teslim", "Hata"],
};
export { YAZILAR as LIMAN_YAZILAR };

export default function limanAtolye(O) {
  const K = ortakKur(O);
  const { THREE, PI } = O;
  const { kutu, silL, grupYap, PZ, us } = K;
  const C = K.cevre, t = O.t, ad = O.oyuncuAdlari;
  const kmetal = (l, opts={}) => sporAg(O,l,"metal",opts);
  const kboya = (l, opts={}) => sporAg(O,l,"boya",opts);
  const kbeton = (l, opts={}) => sporAg(O,l,"beton",opts);
  const lak = 0xc6ad72, siyah = 0x252a2a, ray = 0x535a5b, kiremit = 0x624037;
  const paintFlat = (hex,alpha=1) => new THREE.MeshBasicMaterial({ color:hex, transparent:alpha<1, opacity:alpha, depthWrite:alpha===1, toneMapped:false });
  const yer = (w,h,m,x=0,y=.001,z=0) => {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w,h),m); o.rotation.x = -PI/2; o.position.set(x,y,z); o.receiveShadow = true; return o;
  };
  const paslanmaz = (l,x,y,z,w,h,d) => kutu(l, ray, x,y,z,w,h,d);
  const onGrup = (g,x,y,z) => { const a = new THREE.Group(); a.position.set(x,y,z); g.add(a); return a; };
  const matEtiket = new Map();
  function plakaMat(yazi, renk, saydam=false) {
    const k = yazi + ":" + renk + ":" + saydam;
    if (matEtiket.has(k)) return matEtiket.get(k);
    const d = O.dokuYap(256,128,(c,w,h) => {
      const bg = '#' + new THREE.Color(renk).getHexString();
      if (!saydam) {
        c.fillStyle = "#242b2e"; c.fillRect(0,0,w,h);
        c.fillStyle = bg; c.fillRect(0,0,8,h); c.fillRect(w-8,0,8,h);
        c.strokeStyle = "rgba(233,225,202,.43)"; c.lineWidth = 3; c.strokeRect(16,10,w-32,h-20);
      }
      c.fillStyle = saydam ? bg : "#f1e9d3";
      c.font = "bold " + (yazi.length > 5 ? 37 : yazi.length > 3 ? 50 : 76) + "px system-ui, sans-serif";
      c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(yazi,w/2,h/2+2,w-31);
      if (!saydam) {
        c.fillStyle = "#7d8584";
        for (const x of [25,w-25]) for (const y of [21,h-21]) { c.beginPath(); c.arc(x,y,2.6,0,PI*2); c.fill(); }
      }
    });
    O.kaliteDokuKaydet?.(d);
    const m = new THREE.MeshBasicMaterial({ map:d, toneMapped:false, transparent:saydam, depthWrite:!saydam, side:THREE.FrontSide });
    matEtiket.set(k,m); return m;
  }
  function levha(g,yazi,renk,w,h,x,y,z) {
    const a = new THREE.Mesh(new THREE.PlaneGeometry(w,h),plakaMat(yazi,renk));
    a.position.set(x,y,z); g.add(a); return a;
  }
  function disCeviri(g) {
    // Motor sahnesi kapatılırken karaktere dokunmaz; bu iki makine oyuncu bedeni taşımaz.
    const ks = g.ikiKisi ? O.oyuncular() : [O.karakter()];
    ks.forEach(q => { if (q?.kok) q.kok.visible = false; });
  }
  function modelKutusu(tip, uzun) {
    const a = new THREE.Group(), o = [], m = [], k = ETIKET[tip];
    if (!uzun) {
      const kabuk=[0xb99a70,0x9aa2a0,0xa2997a][tip], bant=[0x987653,0x61747a,0xb89e68][tip];
      kutu(o,kabuk,0,0,0,1.17,.78,1.0);
      kutu(o,bant,0,.394,0,.146,.014,1.016);
      kutu(o,bant,0,.405,.371,1.16,.011,.115);
      if(tip===2) kutu(o,bant,0,.405,-.369,1.16,.011,.094);
      kutu(o,0x706457,0,0,.501,.035,.77,.012);
      if(tip===1) for(const x of [-.49,.49]) kutu(o,0x64757b,x,0,.510,.10,.76,.016);
      const kart = kboya(o,{ roughness:.95, metalness:0, bumpScale:.018 });
      a.add(kart);
      const d = yer(.92,.65,plakaMat(k.ad+" "+k.simge,k.isaret),0,.409,-.04); a.add(d);
      levha(a,k.ad,k.isaret,.39,.25,0,.075,.511);
    } else {
      const w = 3.48, h = 1.68, d = 2.10;
      kutu(o,k.renk,0,0,0,w-.12,h-.11,d-.12);
      for(let i=0;i<14;i++) kutu(o,k.renk,(i-6.5)*.23,.835,0,.071,.062,1.91);
      for (const z of [-.997,.997]) {
        for (let i=0;i<15;i++) kutu(o,k.renk,(i-7)*.220,0,z,.052,1.51,.083);
        for (const y of [-.824,.824]) kutu(m,0x73776e,0,y,z,3.47,.066,.11);
      }
      for (const x of [-1.69,1.69]) {
        for (const z of [-.997,.997]) kutu(m,0x505a56,x,0,z,.14,1.66,.13);
        for (let i=-2;i<=2;i++) kutu(o,k.renk,x,0,i*.331,.087,1.47,.043);
      }
      for (const x of [-1.69,1.69]) for (const y of [-.80,.80]) for (const z of [-.98,.98]) {
        kutu(m,0x8a8b77,x,y,z,.15,.12,.21);
        kutu(m,0x2c3537,x,y+.064,z,.068,.014,.082);
      }
      for (const x of [-1.35,1.34]) { kutu(m,0x555b53,x,-.04,1.053,.051,1.46,.045); kutu(m,0x808176,x-.088,-.14,1.084,.26,.056,.036); }
      for (let i=0;i<8;i++) {
        const x=(noise(i+tip*7)-.5)*3.05, y=-.63+noise(i+39)*.19;
        kutu(o, i%2?0x774933:0x6b5443,x,y,.996,.14+noise(i+10)*.28,.018+noise(i+5)*.08,.028);
      }
      a.add(kboya(o), kmetal(m,{roughness:.64}));
      levha(a,BAY_NO[tip],k.isaret,1.30,.56,0,.23,1.08);
      a.add(yer(1.42,.62,plakaMat(BAY_NO[tip],k.isaret),0,.879,0));
    }
    return a;
  }
  function limanAlan(g, iki) {
    const gen = iki ? 32 : 21, o = [], m = [], b = [];
    const kiyiMat=sporMat(O,"beton",{vertexColors:false,color:0x858581,roughness:.76,metalness:.08,envMapIntensity:.55});
    const kiyi = yer(gen+24,24,kiyiMat,0,0,3);
    const islak=O.dokuYap(256,128,(c,w,h)=>{
      for(let i=0;i<32;i++){
        const x=noise(i+88)*w,y=noise(i+249)*h,r=8+noise(i+912)*19;
        const grad=c.createRadialGradient(x,y,1,x,y,r);
        grad.addColorStop(0,i%3===0?"rgba(214,174,109,.26)":"rgba(136,157,172,.27)");
        grad.addColorStop(.56,"rgba(93,122,140,.13)");
        grad.addColorStop(1,"rgba(80,120,140,0)");
        c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2);
      }
    });
    const wet=yer(gen+21,21,new THREE.MeshBasicMaterial({map:islak,transparent:true,depthWrite:false}),0,.012,3);
    wet.renderOrder=1;g.add(wet);
    const deniz = yer(170,140,C.suMalzeme(C.suDoku(9,7),{ color:0x38555e, roughness:.34, metalness:.26, bumpScale:.055, envMapIntensity:.62 }),0,-.8,-79);
    const ripple=O.dokuYap(512,192,(c,w,h) => {
        for (let i=0;i<600;i++){
          const x=noise(i+5)*w,y=noise(i+117)*h,l=2+noise(i+311)*24;
          c.strokeStyle=i%4? "rgba(195,220,216,.12)" : "rgba(41,56,74,.24)";
          c.beginPath(); c.moveTo(x,y); c.lineTo(x+l,y+.25); c.stroke();
        }
    });
    O.kaliteDokuKaydet?.(ripple);
    const su = new THREE.Mesh(new THREE.PlaneGeometry(140,48),
      new THREE.MeshBasicMaterial({map:ripple,transparent:true,opacity:.77,depthWrite:false,color:0x98b4b4}));
    su.rotation.x=-PI/2; su.position.set(0,-.79,-33);
    g.add(deniz,su,kiyi);
    kutu(b,0x6d6c64,0,-.71,-8.72,gen+24,1.50,.42);
    kutu(m,0x414443,0,.12,-8.28,gen+20,.18,.13);
    const dockLights=[], poleRust=[];
    for(const x of [-gen*.78,gen*.78]){
      for(const z of [-14.3,-21]){
        for(const side of [-1,1]){
          C.boruL(poleRust,0x706553,x+side*1.8,-.84,z,x+side*1.8,10.9,z,.13);
          C.boruL(m,0x555752,x+side*1.8,4.8,z,x-side*1.8,10.7,z,.073);
        }
        C.boruL(poleRust,0x837253,x-2.8,10.80,z,x+2.8,10.80,z,.14);
        for(const d of [-1.55,1.55]){
          kutu(m,0x4b514f,x+d,10.49,z,.30,.22,.35);
          kutu(dockLights,0xe9bb79,x+d,10.39,z,.24,.044,.28);
        }
      }
    }
    for(let j=0;j<30;j++){
      const x=(j-14.5)*1.51,z=-8.13;
      kutu(o,j%3===2?0x8e734c:0xb7a069,x,.011,z,.72,.008,.12,0,(j%2)*.33,0);
    }
    g.add(kboya(poleRust),K.ag(dockLights,false,new THREE.MeshBasicMaterial({vertexColors:true})));
    for (let x=-gen/2-8;x<=gen/2+8;x+=2.65) {
      kutu(b,0x7a7770,x,.19,-8.65,.56,.38,.90);
      kutu(m,0x414343,x,.35,-8.63,.31,.64,.37);
      kutu(m,0x303634,x,-.24,-8.97,.92,.64,.19);
    }
    // Raked bow and narrowed stern: upper deck, salt line and the gangway face the working dock.
    const hull=new THREE.Shape();
    const hat=[[-31,.8],[-28,3.4],[-23,4.51],[21,4.51],[29,2.98],[33,-.10],[28,-3.14],[20,-4.51],[-25,-4.51],[-31,-2.15]];
    hat.forEach(([x,z],i)=>i?hull.lineTo(x,z):hull.moveTo(x,z)); hull.closePath();
    const hullGeo=new THREE.ExtrudeGeometry(hull,{depth:2.32,bevelEnabled:false});
    hullGeo.rotateX(-PI/2);
    const gemi=new THREE.Mesh(hullGeo,sporMat(O,"boya",{vertexColors:false,color:0x62777d,roughness:.73}));
    gemi.position.set(0,-1.28,-33.15); gemi.receiveShadow=true; g.add(gemi);
    for(let i=0;i<hat.length;i++){
      const [x,a]=hat[i],[x1,b]=hat[(i+1)%hat.length], z=-33.15-a,z1=-33.15-b;
      C.boruL(m,0x838985,x,1.06,z,x1,1.06,z1,.089);
      C.boruL(o,0x795244,x,-.31,z,x1,-.31,z1,.084);
      if (i%2===0) C.boruL(o,0xc1c9bd,x,-.744,z+.24,x1,-.744,z1+.24,.029);
    }
    for(const x of [-18.2,14.6]){
      C.boruL(m,0x555c55,x,.43,-8.71,x-2.1,1.07,-28.66,.034);
      C.boruL(m,0x77796a,x+.47,.40,-8.74,x+3.9,1.09,-28.69,.026);
    }
    for(let i=0;i<42;i++){
      const x=(noise(i+554)-.5)*(gen+23),z=-9.5-noise(i+109)*9.2, j=.35+noise(i+3)*1.5;
      kutu(o,i%5===0?0x8b9e9a:0x718d8d,x,-.779,z,j,.005,.019,0,(i%5-2)*.031,0);
    }
    for (let i=0;i<13;i++) {
      const x=-26+i*4.30;
      for (let j=0;j<1+(i*13%3);j++) {
        const h=1.57+j*1.72,z=-31.55-(i%2)*1.65;
        kutu(o,ETIKET[(i+j)%3].renk,x,h,z,4.20,1.65,3.5);
        for (let q=0;q<6;q++) kutu(m,0x5d6159,x-1.62+q*.649,h,z+1.76,.05,1.60,.025);
      }
    }
    kutu(b,0xa6a59a,-23,4.7,-35.5,5.75,8,5.2);
    kutu(m,0x496069,-23,7.4,-32.86,5,.58,.06);
    kutu(b,0xd0c8b0,-23,8.75,-35.45,6.0,.30,5.40);
    C.boruL(m,0x67695d,-24,8.90,-35.5,-24,12.0,-35.5,.083);
    for (const x of [-gen/2-6,gen/2+6]) {
      C.lambaL(m,x,2.5,5.3);
      for (let z=-5;z<10;z+=1.9) kutu(o,0xb29c68,x,.055,z,.082,.022,.88);
      for (let i=0;i<3;i++) {
        kutu(b,0x76756d,x+(x>0?2:-2),.27,-6+i*1.45,1.77,.53,.78);
        kutu(o,kiremit,x+(x>0?2:-2),1.08,-6+i*1.45,1.60,1.08,.70);
      }
    }
    for (let i=0;i<34;i++) {
      const x=(noise(i+662)-.50)*(gen+14),z=-6+15*noise(i+12);
      kutu(b,0x807b70,x,.009,z,.18+noise(i+45)*.5,.008,.08+noise(i+5)*.31,0,(i%5)*.41);
    }
    g.add(kbeton(b),kmetal(m),kboya(o));
  }

  function vincIstasyon(g,cx) {
    const a = onGrup(g,cx,0,0), b=[], m=[], y=[], f=[];
    // Sabit köprü, çift portal ayağı ve alt servis rayı.
    for (const x of [-6.95,6.95]) for (const z of [-2.16,1.76]) {
      kutu(b,0x777269,x,.22,z,1.10,.44,1.47);
      kutu(y,0x8d784b,x,3.31,z,.63,6.33,.68,0,0,x<0?-0.046:.046);
      kutu(m,0x444b4d,x,.72,z,.76,.13,.82);
      C.boruL(m,ray,x,.9,z,x*.92,6.44,z,.065);
      for (let i=0;i<5;i++) kutu(f,siyah,x-.22+i*.107,.49,z+.354,.049,.32,.017,0,0,-.44);
      for (let i=0;i<4;i++) kutu(m,0x63675c,x-.33+i*.212,.77,z+.39,.034,.024,.023);
    }
    for (const z of [-2.16,1.76]) {
      kutu(y,0x978051,0,6.98,z,14.33,.54,.39);
      paslanmaz(m,0,6.63,z,14.41,.15,.52);
      paslanmaz(m,0,7.29,z,14.23,.10,.45);
      for (let i=0;i<12;i++) {
        const x=-6.4+i*1.16;
        kutu(m,0x62675f,x,6.99,z+.20,.062,.48,.026);
      }
    }
    for (const x of [-6.78,6.78]) {
      kutu(m,0x494e4a,x,6.83,-.17,.36,.39,4.34);
      kutu(f,lak,x,.024,0,.094,.024,6.55);
    }
    for (let i=0;i<20;i++) {
      const x=(i-9.5)*.686;
      kutu(f,0xa89364,x,.023,3.67,.47,.018,.101);
      kutu(f,0x7d725c,x,.022,-3.67,.48,.016,.073);
    }
    for (let i=0;i<23;i++) {
      const x=-6.7+i*.60;
      for (const z of [-1.65,1.65]) kutu(m,0x75766e,x,.029,z,.13,.032,.088);
    }
    a.add(kbeton(b),kmetal(m),kboya(y),kboya(f));
    const isaretler = BAY.map((x,i) => {
      const q = onGrup(a,x,.062,0), r=[], k=ETIKET[i];
      for (const z of [-1.27,1.27]) {
        kutu(r,0x6d6c61,0,-.024,z,3.98,.052,.085);
        for (const x0 of [-1.75,1.75]) kutu(r,k.isaret,x0,.017,z,.42,.025,.11);
      }
      for (const x0 of [-1.98,1.98]) kutu(r,k.isaret,x0,.007,0,.07,.014,2.55);
      q.add(kboya(r));
      q.add(yer(2.06,.82,plakaMat(BAY_NO[i],k.isaret),0,.021,2.26));
      const aim = yer(3.82,2.30,paintFlat(0x85a8a0,.25),0,.008,0); q.add(aim); aim.visible = false;
      return aim;
    });
    const portal = onGrup(a,0,6.76,0), ula = [], det=[];
    kutu(ula,0x857243,0,0,0,1.51,.52,2.45);
    for (const z of [-1.77,1.49]) {
      kutu(ula,0xb29257,0,0,z,1.89,.30,.52);
      for (const i of [-1,1]) silL(det,0x303b41,i*.62,.26,z,.18,.13,PI/2);
    }
    kutu(det,0x505759,0,-.23,.05,.79,.15,1.21);
    kutu(ula,0x67654e,.27,.29,.29,.63,.43,.75);
    kutu(det,0x323531,.29,.47,1.16,.38,.057,.34);
    kutu(ula,0xac7841,.29,.53,1.16,.14,.14,.16);
    portal.add(kboya(ula),kmetal(det));
    const halat = [-1,1].map(k=>{
      const o=new THREE.Mesh(new THREE.CylinderGeometry(.032,.032,1,6),new THREE.MeshStandardMaterial({ color:0x2d3537, metalness:.45,roughness:.54 }));
      o.position.z=k*.58; a.add(o); return o;
    });
    const kafa = onGrup(a,0,2.85,0), alt = [], karanlik=[];
    kutu(alt,0xa18d58,0,.12,0,1.32,.18,1.08);
    kutu(alt,0x93814a,0,.075,0,3.48,.15,.35);
    for (const x of [-1.64,1.64]) {
      kutu(alt,0x766044,x,.085,0,.25,.17,1.98);
      for (const z of [-.86,.86]) kutu(karanlik,0x3b484c,x,-.104,z,.17,.19,.33);
    }
    for (let i=0;i<10;i++) kutu(karanlik,0x353939,(i-4.5)*.315,.085,.192,.089,.10,.013,0,0,-.38);
    kafa.add(kboya(alt),kmetal(karanlik));
    const kasalar=ETIKET.map((_, i) => { const o=modelKutusu(i,true); o.visible=false; a.add(o); return o; });
    const stok=Array.from({length:LIMAN_HEDEF},(_, i) => { const o=modelKutusu(PLAN[i][1],true); o.visible=false; a.add(o); return o; });
    const nişan = new THREE.Mesh(new THREE.RingGeometry(.28,.349,24),paintFlat(0xefe1a2,.78));
    nişan.rotation.x = -PI/2; nişan.position.y = .072; a.add(nişan);
    return { cx, a, portal, kafa, halat, kasalar, stok, nişan, isaretler };
  }

  function atölyeAlan(g, iki) {
    const gen = iki ? 30 : 22, o=[],m=[],b=[], l=[];
    g.add(yer(gen+26,67,C.yuzey("tas",gen+26,67,0xc9c2b5),0,0,-8));
    kutu(b,0x6d6f69,0,3.28,-16.7,gen+4,6.6,.34);
    kutu(b,0x6f7169,0,1.21,-16.46,gen+4,2.42,.24);
    for (let i=0;i<=gen+4;i++) {
      const x=i-(gen+4)/2;
      if (i%4!==0) kutu(m,0x7b8986,x,4.08,-16.476,.071,4.74,.076);
      else {
        kutu(m,0x555f60,x,4.48,-16.17,.23,8.94,.34);
        kutu(b,0x8c8a7e,x,.63,-16.21,.54,1.26,.61);
      }
    }
    for (const x of iki ? [-7.2,7.2] : [0]) {
      kutu(b,0x8f8b79,x,6.48,-16.81,10.5,.34,.71);
      for(let j=0;j<12;j++) kutu(m,j%3===0?0x858e86:0x5e6f70,x+(j-5.5)*.51,6.98,-16.783,.43,.53,.06);
      kutu(o,0x3b4548,x,2.20,-16.25,5.9,4.32,.18);
      for (let j=0;j<16;j++) kutu(m,0x657476,x,.17+j*.245,-16.105,5.84,.078,.08);
      for (const y of [4.52,4.69]) kutu(m,0x4d5859,x,y,-16.15,6.18,.057,.12);
      kutu(l,0xe6d5a6,x,5.65,-16.16,3.7,.15,.14);
    }
    for (const side of [-1,1]) {
      const x=side*(gen/2+1.35);
      // The shell and inset high-set panes bound the shelving aisle instead of exposing the floor edge.
      kutu(b,0x73766c,x+side*2.06,2.68,-1.4,.37,5.42,30.2);
      kutu(m,0x6b7671,x+side*1.87,4.52,-3.3,.15,.13,25.7);
      for(let i=0;i<12;i++) {
        const z=-14.17+i*2.21;
        if(i%3!==2) kutu(m,0x7c9089,x+side*1.86,5.03,z,.076,.60,1.96);
        kutu(o,0x696e65,x+side*1.71,2.63,z,.126,5.19,.083);
      }
      for (let i=0;i<6;i++) {
        const z=-12+i*4.12;
        kutu(m,0x556065,x,3.72,z,.27,7.44,.31);
        for (const dx of [-.92,.92]) kutu(o,0x74786e,x+dx,2.75,z, .059,5.5,2.75);
        for (const y of [.46,1.92,3.37]) cutShelves(m,o,x,y,z,i);
      }
    }
    for (const z of [-14.32,-12.77]){
      kutu(m,0x626b6b,0,7.08,z,gen+6,.20,.18);
      kutu(m,0x666d67,0,7.90,z,gen+6,.16,.12);
      for(let j=-gen/2-2;j<gen/2+2;j+=2.32) C.boruL(m,0x676e6a,j,7.10,z,j+1.96,7.84,z,.036);
      for(const x of iki?[-7.48,7.48]:[0]){
        kutu(m,0x4a5352,x,6.8,z,4.40,.24,.26);
        kutu(l,0xfff1c7,x,6.655,z,4.15,.035,.14);
      }
    }
    for (let i=0;i<54;i++) {
      const x=(noise(i+65)-.5)*(gen+4),z=-14+29*noise(i+81);
      kutu(b,i%4===0?0x777773:0x89847a,x,.008,z,.12+noise(i+12)*.80,.014,.05+noise(i+34)*.47,0,i,0);
    }
    for (const z of [-15.2,10.4]) {
      for (let x=-gen/2+1;x<gen/2;x+=.69) kutu(o,0xaa935c,x,.018,z,.37,.016,.10);
    }
    g.add(kbeton(b),kmetal(m),kboya(o),K.ag(l,false,new THREE.MeshStandardMaterial({color:0xd8c7a1,emissive:0xcfbf96,emissiveIntensity:.70,roughness:.64})));
  }
  function cutShelves(m,o,x,y,z,i) {
    kutu(m,0x746950,x,y,z,1.93,.16,2.64);
    kutu(m,0x353d3f,x,y+.035,z-1.32,1.99,.088,.059);
    for (const dz of [-.76,.18,.74]) {
      const q=.50+noise(i*13+y+dz)*.38;
      kutu(o,dz<0?0x90704d:0x928274,x,y+.43,z+dz,1.30,q,.45+noise(y+dz)*.15);
    }
  }

  function hatIstasyon(g,cx) {
    const a=onGrup(g,cx,0,0), b=[],m=[],o=[],lastik=[];
    // Yellow extractor mouths and maintenance walkway dressing sit behind each existing chute.
    const sac=[], hurda=[];
    for(let i=0;i<KANAL.length;i++){
      const x=KANAL[i],e=ETIKET[i];
      for(const yan of [-1,1]){
        kutu(sac,0x9a7b35,x+yan*.82,1.51,9.31,.19,1.18,.21,0,0,yan*.24);
        kutu(m,0x565c5c,x+yan*.89,1.45,9.46,.086,1.2,.09,0,0,yan*.24);
      }
      kutu(sac,0xc09b47,x,2.091,9.21,1.87,.14,.28);
      kutu(sac,e.renk,x,.91,9.55,1.77,.51,.095);
      kutu(m,0x7b7766,x,.633,9.6,1.80,.085,.092);
      for(let j=0;j<12;j++){
        const sx=x+(noise(j+i*47)-.5)*1.29,sz=9.02+noise(j+i*19+189)*.38, y0=.68+noise(j*3+45)*.13;
        kutu(hurda,[0x777877,0x786455,0x596467][j%3],sx,y0,sz,.08+noise(j+19)*.16,.05+noise(j+127)*.07,.10+noise(j+91)*.18,(j%3)*.28,j*.49,(j%5)*.24);
      }
    }
    a.add(kboya(sac),kmetal(hurda));
    // Güç muhafazası, gerçek rulolu yataklar ve dağıtım kanalları.
    const y = 1.23, cizgiler = [];
    kutu(m,0x424e50,0,.77,-5.25,2.42,.24,13.66);
    kutu(lastik,0x353b3b,0,y-.023,-5.25,2.12,.053,13.78);
    for (const k of [-1,1]) {
      kutu(m,0x7c837d,k*1.14,y+.07,-5.32,.111,.27,13.75);
      for (let j=0;j<6;j++) {
        const z=-11.27+j*2.41;
        kutu(m,0x656c64,k*.95,.47,z,.13,.94,.17);
        kutu(b,0x7b7c74,k*.96,.061,z,.36,.12,.27);
        kutu(m,0x666b6b,k*1.3,.06,z,.083,.114,.11);
      }
    }
    for (let j=0;j<29;j++) {
      const z=-11.94+j*.46;
      silL(m,j%4===0?0x747a7d:0x565d5e,0,y-.07,z,.073,2.11,0,PI/2,9);
      if (j%5===0) kutu(o,0x696347,0,.676,z,2.2,.15,.28);
    }
    for (const z of [PENCERE,CIZGI]) {
      cizgiler.push(yer(2.27,.091,paintFlat(0xd8b965),0,y+.029,z));
      for (const k of [-1,1]) {
        kutu(o,0x9b8551,k*1.25,1.48,z,.27,.38,.28);
        kutu(m,0x333a3c,k*1.25,1.57,z-.148,.13,.11,.036);
      }
    }
    a.add(...cizgiler);
    // Diverter plate pivots above the roller surface; no toy-colored arrows.
    const q=onGrup(a,0,y+.03,2.11), ma=[], md=[];
    kutu(ma,0x5b6366,0,.035,.28,1.75,.073,.62);
    kutu(ma,0x657270,0,.022,.50,1.66,.064,.08);
    for (const x of [-.63,.63]) kutu(md,0xb7a66c,x,.081,.36,.19,.017,.55,0,0,.13);
    q.add(kmetal(ma),kboya(md));
    const lampalar = [];
    // A unified transfer deck under the diverter, then three non-overlapping branch conveyors.
    for (let j=0;j<6;j++) {
      const u0=j/11,u1=(j+1)/11, z=CIZGI+(u0+u1)*.5*(CIKIS-CIZGI);
      const deck=1.69+2*3.45*ease(u1), step=(CIKIS-CIZGI)/11;
      kutu(lastik,0x4c5352,0,y-.14*(u0+u1)*.5,z,deck,.077,step+.019);
      kutu(m,0x6b7575,0,y-.14*(u0+u1)*.5+.046,z,deck-.09,.018,.033);
      for (const yan of [-1,1]) kutu(m,0x676f6d,yan*(deck/2+.01),y+.077,z,.046,.12,step+.01);
    }
    KANAL.forEach((x,i)=>{
      const e=ETIKET[i];
      // Chute ends are physically separate; matching letter and shape are visible even without color.
      for (let j=6;j<11;j++) {
        const u0=j/11,u1=(j+1)/11, mid=(u0+u1)*.5;
        const x0=x*ease(u0), x1=x*ease(u1), dx=x1-x0, dz=(CIKIS-CIZGI)/11, rot=Math.atan2(dx,dz), v=x*ease(mid), z=CIZGI+mid*(CIKIS-CIZGI);
        kutu(lastik,i===1?0x464c4c:0x555852,v,y-.14*mid,z,1.74,.074,Math.hypot(dx,dz)+.06,0,rot,0);
        for (const k of [-1,1]) {
          const d=k*.90;
          kutu(m,0x646a6b,v+Math.cos(rot)*d,y+.09-.14*mid,z-Math.sin(rot)*d,.054,.177,Math.hypot(dx,dz)+.06,0,rot,0);
        }
      }
      kutu(b,0x868377,x,.39,8.0,2.30,.72,1.68);
      for(const f of [-1,1]){
        kutu(m,0x626968,x+f*.96,.84,8.17,.074,.27,1.66);
        kutu(o,0x8e8171,x+f*.91,.49,8.55,.091,.84,.63);
      }
      kutu(o,e.renk,x,.77,9.2,2.16,.53,.16);
      kutu(m,0x4e5557,x,1.42,9.35,.16,2.48,.21);
      kutu(m,0x525c5a,x,2.43,9.43,1.85,.27,.11);
      levha(a,e.ad+" "+e.simge,e.isaret,1.8,.71,x,2.42,9.506);
      a.add(yer(1.32,.63,plakaMat(e.ad+" "+e.simge,e.isaret),x,.026,10.42));
      const lm=new THREE.Mesh(new THREE.BoxGeometry(1.64,.068,.096),paintFlat(e.isaret));
      lm.position.set(x,2.868,9.479); a.add(lm); lampalar.push(lm);
    });
    // Side service walkway, inspection rings and maintenance panel.
    const yürü = [];
    for (const x of [-5.75,5.75]) {
      kutu(b,0x73736b,x,.121,-1.92,1.55,.24,21.87);
      kutu(lastik,0x6e6b61,x,.242,-1.92,1.46,.029,21.87);
      for (let j=0;j<16;j++) kutu(yürü,lak,x-.63,.253,-12+j*1.42,.072,.017,.65);
      kutu(o,0x616b66,x,1.02,-9.3,1.18,1.69,.90);
      kutu(m,0x4b5657,x,1.09,-8.826,1.06,1.39,.071);
      for (let j=0;j<5;j++) kutu(m,0x758280,x,.48+j*.079,-8.778,.76,.039,.024);
      kutu(o,0x9a8752,x-.37,1.53,-8.77,.14,.15,.041);
      for (let i=0;i<10;i++) kutu(m,0x777d70,x+.70,.17,-11.75+i*2.13,.045,.053,.18);
    }
    a.add(kbeton(b),kmetal(m),kboya(o),sporAg(O,lastik,"kaucuk"),kboya(yürü));
    const paket = Array.from({length:5},() => ETIKET.map((_,ti) => { const o=modelKutusu(ti,false); o.visible=false; a.add(o); return o; }));
    // Gate lies between the two paint lines; preview/game drives its intensity.
    const gate=yer(2.04,CIZGI-PENCERE,paintFlat(0xafa077,.10),0,y+.045,(CIZGI+PENCERE)/2); a.add(gate);
    const status = new THREE.Mesh(new THREE.BoxGeometry(2.07,.064,.070),paintFlat(0xe0c175));
    status.position.set(0,y+.21,CIZGI); a.add(status);
    return { cx,a,q,paket,lampalar,gate,status };
  }

  function oyun(mod,iki) {
    const vinc=mod==="vinc", yaz=YAZILAR[mod], hedef=vinc?LIMAN_HEDEF:AYIRMA_HEDEF, MAX=vinc?98:53;
    let g, oyuncular, kalan, tamam, sonT, bitti, tolerans, hizK, sonHud="", dugmeler=null;
    let pointerGirdileri=[];
    const duz=PZ.duz, yuk=PZ.yukari;
    const n=iki?2:1, rayYeri=(i)=>iki?(i?7.48:-7.48):0;
    const adimlar=yaz.adim.map((tr,i)=>({tr,a:[PZ.direL,duz,yuk,duz][i],b:[PZ.direR,yuk,duz,duz][i],efekt:["↔","↓","↑","✓"][i],sonuc:""}));
    function gorusYap() {
      const y=vinc?13.8:16.3, z=vinc?15.6:16.8;
      const aspect=O.kamera.aspect||1, dar=O.dar;
      const oran=dar?clamp(.83/aspect,1,1.85):1;
      const k=(iki?1.39:1)*oran;
      O.hPoz.set(0,y*k,z*k);
      O.hBak.set(0,vinc?2.65:.77,vinc?-1.32:-2.37);
    }
    function tuslar(i) {
      const w=O.tus, p=pointerGirdileri[i];
      const sol=(i?!!w.ArrowLeft:!!(w.a||w.A||(!iki&&w.ArrowLeft)))|| !!p?.sol;
      const sag=(i?!!w.ArrowRight:!!(w.d||w.D||(!iki&&w.ArrowRight)))||!!p?.sag;
      const yukari=(i?!!w.ArrowUp:!!(w.w||w.W||(!iki&&w.ArrowUp)))||!!p?.yuk;
      const asagi=(i?!!w.ArrowDown:!!(w.s||w.S||(!iki&&w.ArrowDown)))||!!p?.asagi;
      return [Number(sag)-Number(sol),Number(yukari)-Number(asagi),sol||sag||yukari||asagi];
    }
    function pozOku(q,H,dt) {
      if (!q?.girdi || !H?.var || !H.sol || !H.sag) return;
      const sol=O.elYuk(H,H.sol), sag=O.elYuk(H,H.sag), yay=us(dt||.033,10);
      const x=O.yatis(H); q.girdi.x += ((Number.isFinite(x)?x:0)-q.girdi.x)*yay;
      q.girdi.t=.32;
      if (sol === null || sag === null) { q.girdi.y=0; q.girdi.bas=false; return; }
      q.girdi.y=sol>.87&&sag>.87?1:sol<.18&&sag<.18?-1:0;
      q.girdi.bas=sol>.82&&sag>.82;
    }
    function dugmePanel() {
      if (dugmeler || typeof document==="undefined" || !globalThis.matchMedia?.("(pointer: coarse)").matches) return;
      const root=document.createElement("div");
      root.style.cssText="display:none;position:fixed;bottom:max(12px,env(safe-area-inset-bottom));left:0;right:0;box-sizing:border-box;padding:0 max(12px,env(safe-area-inset-right)) 0 max(12px,env(safe-area-inset-left));justify-content:space-around;gap:5px;z-index:33;pointer-events:none;";
      const temel="min-width:clamp(34px,10vw,44px);min-height:44px;padding:0 7px;border:1px solid #7a827b;border-radius:8px;background:#1e292be9;color:#eee6cd;font:700 15px system-ui;touch-action:none;pointer-events:auto;box-sizing:border-box;";
      for(let i=0;i<n;i++){
        const panel=document.createElement("div"); panel.style.cssText="display:flex;gap:3px;";
        const p=pointerGirdileri[i];
        const spec=vinc?[["←","sol","Sol"],["→","sag","Sağ"],["↑","yuk","Kaldır"],["↓","asagi","İndir"]]:[["A",0,"Kanal A"],["B",1,"Kanal B"],["C",2,"Kanal C"],["✓",3,"Onayla"]];
        for(const [text,k,label] of spec){
          const d=document.createElement("button"); d.type="button"; d.textContent=text; d.style.cssText=temel;
          d.setAttribute("aria-label", (iki?ad[i]+" · ":"")+t(label));
          if(vinc){
            d.onpointerdown=e=>{ e.preventDefault(); d.setPointerCapture(e.pointerId); p[k]=true; };
            d.onpointerup=d.onpointercancel=d.onlostpointercapture=()=>{p[k]=false;};
          } else d.onclick=()=>{ if(k===3) sec(i); else if(oyuncular?.[i]) oyuncular[i].s.kanal=k; };
          panel.appendChild(d);
        }
        root.appendChild(panel);
      }
      document.body.appendChild(root); dugmeler=root;
    }
    function dugmeGoster(gor) { if(dugmeler) { const v=gor?"flex":"none"; if(dugmeler.style.display!==v) dugmeler.style.display=v; } }
    function bilgi(q,olay) {
      if (!olay || q.s.sonuc===olay&&q.mesajT>.80) return;
      q.s.sonuc=olay; q.mesajT=olay==="bekle"?.83:1.50;
      if (["tam","teslim","dogru","zaman"].includes(olay)) O.cal(vinc?"kepceDolu":"kagitAl",.45,1+q.i*.08);
      else if (["alindi","kilit"].includes(olay)) O.cal("gerilimMetalTik",.35,1+q.i*.08);
      else if (["kacti","yanlis","hiza"].includes(olay)) O.cal(vinc?"aracCarp":"gerilimMetalTik",.36,.78);
    }
    function sec(i) { if(!vinc && !bitti && oyuncular?.[i]) bilgi(oyuncular[i],paketOnay(oyuncular[i].s)); }
    function vincCiz(q) {
      const { s,m }=q, [k,h]=plan(s), alttas=s.bekle>0;
      const x=s.x, y=s.y;
      m.portal.position.x=x; m.kafa.position.set(x,y+.18,0);
      for(const r of m.halat){ r.position.x=x; r.position.y=(TAVAN+y+.31)/2; r.scale.y=Math.max(.08,TAVAN-y-.31); }
      m.isaretler.forEach((o,j)=>{
        o.visible=s.n<hedef&&(j===h||!s.tut&&j===k);
        o.material.color.setHex(j===h?0x91b5a1:0xcbac6c);
        o.material.opacity=j===h?(s.tut?.36:.23):.28;
      });
      m.kasalar.forEach((o,j)=>{
        o.visible=s.n<hedef && !alttas && j===h;
        if(o.visible) o.position.set(s.tut?x:BAY[k],s.tut?y-KASA_Y/2:KASA_Y/2,0);
      });
      m.stok.forEach((o,j)=>{
        o.visible=j<s.n;
        if(o.visible){
          if(alttas && j===s.n-1) o.position.set(x,KASA_Y/2,0);
          else o.position.set(j%2?3.1:-3.1,KASA_Y/2+(j>=2?KASA_Y:0),-5.85);
        }
      });
      m.nişan.position.x=x; m.nişan.position.z=1.74;
      const e=Math.abs(x-BAY[s.tut?h:k]);
      m.nişan.material.color.setHex(e<tolerans?0xcde5b6:0xddd6b6);
    }
    function hatCiz(dt,q) {
      const { s,m }=q;
      const p=s.paketler.find(v=>!v.puanlandi);
      const pV=p && p.z>=PENCERE && p.z<CIZGI;
      m.gate.material.opacity=pV?(p.secim===null?.25:.11):.08;
      m.status.material.color.setHex(pV?p.secim===null?0xe2c474:0x9bc8b1:s.seri?0x729a89:0x8d8269);
      const hedefK=p?.secim??s.kanal;
      m.q.rotation.y+=(.37*(hedefK-1)-m.q.rotation.y)*us(dt,8);
      m.lampalar.forEach((o,i)=>{o.material.color.setHex(i===hedefK?ETIKET[i].isaret:0x454744);});
      for(const kutular of m.paket) kutular.forEach(k=>{k.visible=false;});
      for(const v of s.paketler){
        const o=m.paket[v.id%m.paket.length][v.tip], son=clamp((v.z-CIKIS)/1.35,0,1);
        o.visible=true; o.position.set(v.x,1.73-.14*clamp((v.z-CIZGI)/(CIKIS-CIZGI),0,1)-son*.62,v.z);
        o.rotation.y=v.z>CIZGI&&v.secim!==null?(v.secim-1)*Math.sin(Math.PI*clamp((v.z-CIZGI)/(CIKIS-CIZGI),0,1))*.42:0;
        o.rotation.x=son*.14;
      }
    }
    function yazHud() {
      const y=oyuncular.map(({s})=>{
        if(vinc) {
          const [k,h]=plan(s), he=s.tut?h:k;
          return s.n+"/"+hedef+" · "+s.skor+(s.n>=hedef?"":"  |  "+t(s.tut?"Hedef":"Alım")+": "+BAY_NO[he]);
        }
        const p=siradaki(s);
        return s.n+"/"+hedef+" · "+s.skor+"  |  "+t("Kanal")+": "+ETIKET[s.kanal].ad+(p&&p.z>=PENCERE?"  ●":"");
      });
      const sonuc=oyuncular.filter(q=>q.mesajT>0&&q.s.sonuc).map(q=>(iki?ad[q.i]+": ":"")+t(yaz.mesaj[q.s.sonuc]));
      const klavye=!O.kameraKontrol() && !dugmeler && !sonuc.length && MAX-kalan<8;
      const ust=Math.max(0,Math.ceil(kalan))+"s"+(iki?"":"  |  "+y[0])+(sonuc.length?"  •  "+sonuc.join("  ·  "):klavye?"  •  "+t(yaz.yardim):"");
      if(sonHud!==ust) { O.durumYaz(ust); sonHud=ust; }
      if(iki){ O.solYaz(ad[0]+"  "+y[0]); O.sagYaz(ad[1]+"  "+y[1]); }
      O.sureBar(iki?null:clamp(kalan/MAX,0,1));
    }
    function ciz(dt) {
      gorusYap(); oyuncular.forEach(q=>vinc?vincCiz(q):hatCiz(dt,q));
    }
    function sonucGoster() {
      const s=oyuncular.map(q=>q.s), kaz=s[0].skor===s[1]?.skor?-1:s[0].skor>(s[1]?.skor??0)?0:1;
      const durum=t(tamam?yaz.hedef:"Süre doldu!");
      if(iki) {
        O.bitir(1,{baslik:kaz<0?t("Berabere"):ad[kaz]+" "+t("kazandı!"),
          satir:durum+"  •  "+ad[0]+" "+s[0].skor+"  •  "+ad[1]+" "+s[1].skor});
      } else {
        O.bitir(s[0].skor,{baslik:durum,
          satir:durum+"  •  "+t("Teslim")+": "+s[0].n+"/"+hedef+"  •  "+t("Hata")+": "+s[0].hatalar});
      }
    }
    const id=(vinc?"limanvinci":"ayirmahatti");
    return {
      id:id+(iki?"2":""), esi:iki?id:undefined, ad:yaz.ad[iki?1:0], ikiKisi:iki,
      elSerbest:true, elGerek:true, ayakGerek:false,
      ipucu:yaz.ip, ogretici:adimlar,
      kur(){
        g=grupYap();
        (vinc?limanAlan:atölyeAlan)(g,iki);
        oyuncular=Array.from({length:n},(_,i)=>({i,m:(vinc?vincIstasyon:hatIstasyon)(g,rayYeri(i))}));
        pointerGirdileri=Array.from({length:n},()=>({}));
        dugmePanel();
      },
      ac(){
        g.visible=true; O.zeminGoster(false); disCeviri(this);
        kalan=MAX; bitisReset(); sonHud="";
        const z=O.Z(); tolerans=z.kolay?.82:z.zor?.50:.66;
        hizK=z.kolay?.88:z.zor?1.10:1;
        oyuncular.forEach(q=>{
          q.s=vinc?vincDurum():ayirmaDurum();
          if(!vinc) ayirmaAdim(q.s,0,hizK);
          q.girdi={x:0,y:0,t:0,bas:false,birakti:true};
          q.mesajT=0;
        });
        for(const p of pointerGirdileri) for(const k in p) p[k]=false;
        O.fov(58); ciz(.016); yazHud(); dugmeGoster(!O.kameraKontrol());
      },
      kapat(){ g.visible=false; O.zeminGoster(true); dugmeGoster(false); },
      bekle(dt){ ciz(dt); dugmeGoster(!O.kameraKontrol()); },
      guncelle(dt) {
        if(bitti){ sonT+=dt; if(sonT>=1.2&&sonT-dt<1.2) sonucGoster(); ciz(dt); return 0; }
        kalan=Math.max(0,kalan-dt);
        const kamera=O.kameraKontrol(); dugmeGoster(!kamera);
        oyuncular.forEach(q=>{
          const {s,girdi,i}=q; q.mesajT=Math.max(0,q.mesajT-dt); girdi.t-=dt;
          const pose=kamera&&girdi.t>0;
          if(vinc) {
            const [klx,kly,bas]=tuslar(i);
            const x=bas?klx:pose?clamp(girdi.x*1.72,-1,1):0;
            const y=bas?kly:pose?girdi.y:0;
            const olay=vincAdim(s,dt,Math.abs(x)<.08?0:x,y,tolerans);
            bilgi(q,olay);
          } else {
            if(pose){
              if(!girdi.bas) { s.kanal=girdi.x<-.22?0:girdi.x>.22?2:1; girdi.birakti=true; }
              else if(girdi.birakti) { girdi.birakti=false; sec(i); }
            }
            for(const olay of ayirmaAdim(s,dt,hizK)) bilgi(q,olay);
          }
        });
        tamam=oyuncular.some(q=>q.s.n>=hedef);
        if(tamam || kalan<=0) {
          bitti=true; sonT=0; dugmeGoster(false);
          O.cal(tamam?"bolumTamam":"sureBitti",.52);
        }
        ciz(dt); yazHud(); return 0;
      },
      tus(key){
        if(vinc || bitti) return;
        const k=String(key).toLowerCase();
        if(iki ? k==="w"||k===" " : ["w","arrowup"," ","enter"].includes(k)) { sec(0);return; }
        if(iki && ["arrowup","enter"].includes(k)) { sec(1);return; }
        const a=["a","s","d"].indexOf(k),b=["arrowleft","arrowdown","arrowright"].indexOf(k);
        if(a>=0) oyuncular[0].s.kanal=a;
        if(b>=0) oyuncular[iki?1:0].s.kanal=b;
      },
      poz(H,dt){
        if(kameraVarsa() && iki){ const ps=O.ikiP(); oyuncular.forEach((q,i)=>pozOku(q,ps[i],dt)); }
        else if(kameraVarsa()) pozOku(oyuncular[0],H,dt);
      },
      onizle(){
        this.ac(); dugmeGoster(false); kalan=MAX-16;
        oyuncular.forEach(({s},i)=>{
          if(vinc) Object.assign(s,{n:i+1,tut:true,kalkti:true,x:i?-1.49:1.78,y:4.06,skor:(i+1)*10});
          else {
            Object.assign(s,{kanal:i?2:0,n:i+2,skor:34+i*12,paketler:[
              {id:0,tip:i?2:0,z:-1.4,x:0,secim:null,puanlandi:false},
              {id:1,tip:1,z:-6.9,x:0,secim:null,puanlandi:false},
              {id:2,tip:i?0:2,z:6.35,x:i?-2.8:2.8,secim:i?0:2,puanlandi:true}
            ]});
          }
        });
        ciz(.09); yazHud();
      }
    };
    function bitisReset() { tamam=false; sonT=0; bitti=false; }
    function kameraVarsa() { return O.kameraKontrol(); }
  }
  return [oyun("vinc",false),oyun("vinc",true),oyun("hat",false),oyun("hat",true)];
}
