// Labirent Yarışı ve Terk Edilmiş Hastane'nin kuralları (plan, durum, adım): çizim yok. Görünen dünya korku-mekan.js + galeri-sahne.js / hastane-sahne.js, oyun döngüsü korku-oyun.js. Silah ve kan yok.
export const ADIMLAR = [[0,1],[1,0],[0,-1],[-1,0]], HUCRE = 2.65, TAVAN = 2.85;
const kis = (v,a,b) => Math.min(b,Math.max(a,v));
const anahtar = (x,z) => x+":"+z;
const rng = seed => () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
const mesafe = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const asama = (p,c) => ({ x:c[0]*HUCRE, z:c[1]*HUCRE });
const hucre = p => [Math.round(p.x/HUCRE),Math.round(p.z/HUCRE)];
const ayni = (a,b) => a[0]===b[0] && a[1]===b[1];

function labirent() {
  const r=rng(771123), w=11,h=13, a=Array.from({length:h},()=>Array(w).fill('#'));
  const stack=[[1,1],[1,3]]; a[1][1]=a[2][1]=a[3][1]='.';
  while(stack.length) {
    const [x,z]=stack.at(-1);
    const k=ADIMLAR.filter(([dx,dz])=>a[z+dz*2]?.[x+dx*2]==='#' && x+dx*2>0 && x+dx*2<w-1 && z+dz*2>0 && z+dz*2<h-1);
    if(!k.length) {stack.pop();continue;}
    const [dx,dz]=k[Math.floor(r()*k.length)];
    a[z+dz][x+dx]=a[z+dz*2][x+dx*2]='.'; stack.push([x+dx*2,z+dz*2]);
  }
  // Yan geçitler: kovalamaca tek çıkmaz koridora mahkûm olmaz.
  for(const [x,z] of [[2,5],[4,7],[6,6]]) a[z][x]='.';
  return a.map(row=>row.join(''));
}

const HASTANE = [
  '#############',
  '#...#...#...#',
  '#...#...#...#',
  '#..........##',
  '#.###.###.###',
  '#...#.#.....#',
  '#...#.#.....#',
  '#...........#',
  '#.###.###.#.#',
  '#...#.....#.#',
  '#...###.###.#',
  '#...........#',
  '#############'
];

// engelli(x, z, x2, z2): iki komşu hücre arası eşyayla kapalıysa true
export function yolBul(harita, bas, son, engelli) {
  const hedef = son&&anahtar(...son), queue=[bas], once = new Map([[anahtar(...bas),null]]);
  for(let i=0;i<queue.length;i++) {
    const [x,z]=queue[i], k=anahtar(x,z);
    if(k===hedef) {
      const sonuc=[queue[i]];
      let q=once.get(k);
      while(q) {sonuc.push(q);q=once.get(anahtar(...q));}
      return sonuc.reverse();
    }
    for(const [dx,dz] of ADIMLAR) {
      const a=x+dx,b=z+dz, y=anahtar(a,b);
      if(harita[b]?.[a]==='.' && !once.has(y) && !engelli?.(x,z,a,b)){once.set(y,queue[i]);queue.push([a,b]);}
    }
  }
  return son ? [] : queue;
}

export function korkuPlan(klinik=false) {
  const harita=klinik?HASTANE:labirent(), giris=klinik?[1,3]:[1,1], liste=yolBul(harita,giris);
  const acik=(x,z)=>harita[z]?.[x]==='.';
  const ana=[1,11], koli=klinik?[[2,1],[10,6],[2,9]]:[liste[10],liste[22],liste[40]];
  return { klinik, harita, acik, giris, liste, cikis:klinik?giris:ana, koli, bekci:klinik?[11,11]:liste[Math.floor(liste.length*.79)] };
}

export function korkuDurum(plan, kolay=false, zor=false) {
  const s={...asama(plan,plan.giris),a:0,ad:0,girdi:0,egim:0,kam:0,adD:{},can:kolay?4:3,
    sure:plan.klinik?158:176,top:0,alindi:plan.koli.map(()=>false),ara:0,gurultu:0,gec:0,iz:0,alT:0,olay:'',son:'',
    av:{...asama(plan,plan.bekci),a:0,t:0,adim:0,yol:[],avI:0,uyan:!plan.klinik?0:5},
    zorluk:kolay?.82:zor?1.18:1};
  s.tam=s.sure; return s;
}

// Eşyanın kapattığı hücre araları (gözcü yatağın, masanın içinden yürümez): plan.engel değişince bir kez hesaplanır
function kapali(plan) {
  if(!plan.engel?.length) return undefined;
  if(plan._kap?.e!==plan.engel) {
    const K=new Set(), r=.24, dolu=(x,z)=>plan.engel.some(e=>Math.abs(x*HUCRE-e.x)<e.w+r&&Math.abs(z*HUCRE-e.z)<e.d+r);
    for(const [x,z] of plan.liste) for(const [dx,dz] of ADIMLAR) if(plan.acik(x+dx,z+dz)) for(let i=1;i<=24;i++) if(dolu(x+dx*i/24,z+dz*i/24)){K.add(x+":"+z+":"+(x+dx)+":"+(z+dz));break;}
    plan._kap={e:plan.engel,f:(x,z,a,b)=>K.has(x+":"+z+":"+a+":"+b)};
  }
  return plan._kap.f;
}
const gozcuYol=(plan,bas,son)=>{const y=yolBul(plan.harita,bas,son,kapali(plan));return y.length?y:yolBul(plan.harita,bas,son);};

// plan.engel: duvar dibindeki eşyaların kutuları { x, z, w, d } (yarı ölçü). Zaten içindeyse (dar yer) engel sayılmaz, kimse sıkışıp kalmaz.
function serbest(plan,x,z,x0=x,z0=z) {
  const r=.21, ic=(e,a,b)=>Math.abs(a-e.x)<e.w+r&&Math.abs(b-e.z)<e.d+r;
  if(plan.engel?.some(e=>ic(e,x,z)&&!ic(e,x0,z0))) return false;
  return [-r,r].every(dx=>[-r,r].every(dz=>plan.acik(Math.round((x+dx)/HUCRE),Math.round((z+dz)/HUCRE))));
}

function gorus(plan,a,b) {
  const n=Math.max(1,Math.ceil(mesafe(a,b)/.34));
  for(let i=1;i<=n;i++) if(!plan.acik(...hucre({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n})))return false;
  return true;
}

export function korkuAdim(plan,s,dt,gaz,don,kos=false) {
  if(s.son) return;
  const { klinik }=plan, av=s.av;
  s.olay=''; s.sure=Math.max(0,s.sure-dt); s.gec=Math.max(0,s.gec-dt);
  if(s.sure<=0){s.son='sure';return;}
  s.a+=don*2.04*dt;
  const hiz=gaz*(klinik ? (kos?3.8:2.45) : 3.33);
  const ox=s.x,oz=s.z,sx=Math.sin(s.a)*hiz*dt,sz=Math.cos(s.a)*hiz*dt;
  if(serbest(plan,s.x+sx,s.z,s.x,s.z))s.x+=sx;
  if(serbest(plan,s.x,s.z+sz,s.x,s.z))s.z+=sz;
  const ilerle=Math.hypot(s.x-ox,s.z-oz);
  s.adimHiz=ilerle/Math.max(dt,.001);
  s.iz+=ilerle; if(s.iz>.88){s.iz%=.88;s.olay='adim';}
  s.gurultu=kis(s.gurultu+(ilerle>.005?(kos?1.06:.11):-.59)*dt,0,1);
  const alin=plan.koli.findIndex((q,i)=>!s.alindi[i]&&mesafe(s,asama(plan,q))<.86);
  if(alin>=0 && (!klinik || s.adimHiz<.45)) {
    s.ara+=dt;
    if(!klinik||s.ara>1.0){s.alindi[alin]=true;s.top++;s.ara=0;s.olay='bul';}
  } else s.ara=Math.max(0,s.ara-dt*4);
  s.alT=alin<0?0:s.ara;
  if(s.top===plan.koli.length&&mesafe(s,asama(plan,plan.cikis))<.7){s.son='cikis';return;}
  av.uyan=Math.max(0,av.uyan-dt);
  const aktif=klinik ? av.uyan<=0 : s.top>0;
  if(!aktif) return;
  av.t-=dt;
  if(av.t<=0 && (av.yol.length<2 || mesafe(av,asama(plan, av.yol[0]))<.08)) {
    av.t=.33;
    const hedef=klinik && s.gurultu<.47 && (mesafe(s,av)>3.6||!gorus(plan,av,s))
      ? [[11,11],[9,7],[10,3],[5,3],[5,9]][av.avI%5] : hucre(s);
    av.yol=gozcuYol(plan,hucre(av),hedef);
    if(av.yol.length<2) {if(klinik)av.avI++;av.yol=mesafe(av,asama(plan,hedef))>.12?[hedef]:[];}
    else if(mesafe(av,asama(plan,av.yol[0]))<.12 || (mesafe(av,s)<HUCRE*1.02 && mesafe(av,asama(plan,av.yol[1]))<HUCRE*.99)) av.yol.shift();      // dibindeki oyuncuya giderken hücre ortasına geri dönmez (ileri geri sallanmasın)
  }
  if(av.yol.length) {
    const q=asama(plan,av.yol[0]), d=mesafe(av,q);
    const v=(klinik ? (s.gurultu>.47?2.12:1.01) : 1.57 + s.top*.13)*s.zorluk;
    if(d<.035){av.yol.shift();}
    else {const m=Math.min(d,dt*v);av.a=Math.atan2(q.x-av.x,q.z-av.z);av.x+=(q.x-av.x)*m/d;av.z+=(q.z-av.z)*m/d;av.adim+=m;}
  }
  if(s.gec<=0 && mesafe(s,av)<.51 && gorus(plan,s,av)) {
    s.can--; s.gec=4.2; s.olay='yakalandi'; s.gurultu=0;
    Object.assign(s,asama(plan,plan.giris));s.a=0;
    Object.assign(av,asama(plan,plan.bekci),{yol:[],t:0,uyan:klinik?4:0});
    if(s.can===0)s.son='yakalandi';
  }
}
