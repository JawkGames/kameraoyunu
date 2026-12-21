// Kamera Oyunu: iki bağımsız, birinci şahıs korku oyunu. Silah ve kan yok.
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

export function yolBul(harita, bas, son) {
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
      if(harita[b]?.[a]==='.' && !once.has(y)){once.set(y,queue[i]);queue.push([a,b]);}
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

function serbest(plan,x,z) {
  const r=.21;
  return [-r,r].every(dx=>[-r,r].every(dz=>plan.acik(Math.round((x+dx)/HUCRE),Math.round((z+dz)/HUCRE))));
}

function gorus(plan,a,b) {
  const n=Math.max(1,Math.ceil(mesafe(a,b)/.34));
  for(let i=1;i<=n;i++) if(!plan.acik(...hucre({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n})))return false;
  return true;
}

export function korkuAdim(plan,s,dt,gaz,don,kos=false) {
  if(s.son) return;
  const { klinik,harita }=plan, av=s.av;
  s.olay=''; s.sure=Math.max(0,s.sure-dt); s.gec=Math.max(0,s.gec-dt);
  if(s.sure<=0){s.son='sure';return;}
  s.a+=don*2.04*dt;
  const hiz=gaz*(klinik ? (kos?3.8:2.45) : 3.33);
  const ox=s.x,oz=s.z,sx=Math.sin(s.a)*hiz*dt,sz=Math.cos(s.a)*hiz*dt;
  if(serbest(plan,s.x+sx,s.z))s.x+=sx;
  if(serbest(plan,s.x,s.z+sz))s.z+=sz;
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
    av.yol=yolBul(harita,hucre(av),hedef);
    if(av.yol.length<2) {if(klinik)av.avI++;av.yol=mesafe(av,asama(plan,hedef))>.12?[hedef]:[];}
    else if(mesafe(av,asama(plan,av.yol[0]))<.12) av.yol.shift();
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

function dokuYap(O,kind,klinik) {
  const duvar=kind==='duvar', taban=kind==='taban';
  const d=O.dokuYap(320,320,(c,w,h)=>{
    const r=rng(klinik?(duvar?16714:31925):(duvar?16745:31251));
    c.fillStyle=duvar?(klinik?'#c3c8b9':'#96948a'):(klinik?'#b7b9ae':'#928c7d');
    c.fillRect(0,0,w,h);
    if(klinik&&(duvar||taban)) {
      const b=duvar?80:64;
      for(let y=0;y<h;y+=b)for(let x=0;x<w;x+=b){
        const q=Math.round(169+r()*42);
        c.fillStyle=`rgb(${q-5},${q+5},${q-11})`;c.fillRect(x+1,y+1,b-2,b-2);
        c.fillStyle='rgba(40,51,48,.27)'; c.fillRect(x,y,b,1.7);c.fillRect(x,y,1.7,b);
      }
    }
    if(klinik&&duvar){
      const q=rng(462187);
      // Dulled oil paint separates in broad sheets, exposing mineral plaster instead of repeated pixel speckles.
      for(let h1=0;h1<31;h1++){
        const x=q()*w,y=q()*h,size=3+q()**1.7*43,ps=[];
        for(let j=0;j<13;j++){
          const a=j/13*Math.PI*2,r=.54+q()*.59;
          ps.push([Math.cos(a)*size*r,Math.sin(a)*size*r*(.58+h1%5*.15)]);
        }
        for(const ux of [-w,0,w])for(const uy of [-h,0,h]){
          if(Math.abs(x+ux-w*.5)>w*.5+size||Math.abs(y+uy-h*.5)>h*.5+size)continue;
          c.beginPath();for(const [xx,yy] of ps)c.lineTo(x+ux+xx,y+uy+yy);c.closePath();
          c.fillStyle=h1%4?'rgba(115,111,101,.74)':'rgba(195,190,169,.80)';c.fill();
          c.strokeStyle=h1%3?'rgba(220,217,195,.67)':'rgba(81,87,82,.71)';c.lineWidth=.58+size*.013;c.stroke();
          if(h1%2===0){
            c.strokeStyle='rgba(73,81,76,.52)';c.lineWidth=.65;c.beginPath();
            const [a,b]=ps[h1%ps.length];c.moveTo(x+ux+a,y+uy+b);
            c.lineTo(x+ux+a*.61+4,y+uy+b*1.37-4);c.lineTo(x+ux+a*.82+8,y+uy+b*1.95-9);c.stroke();
          }
        }
      }
    }
    for(let j=0;j<49;j++){
      const x=r()*w,y=r()*h,b=5+r()*46;
      for(const u of [-w,0,w])for(const v of [-h,0,h]){
        const d=c.createRadialGradient(x+u,y+v,0,x+u,y+v,b);
        d.addColorStop(0,j%4?'rgba(37,40,34,.24)':'rgba(233,222,193,.31)');d.addColorStop(1,'rgba(84,76,63,0)');
        c.fillStyle=d;c.fillRect(x+u-b,y+v-b,2*b,2*b);
      }
    }
    for(let j=0;j<3800;j++){
      c.fillStyle=j%3?'rgba(42,45,42,.15)':'rgba(243,238,219,.25)';
      c.fillRect(r()*w,r()*h,.4+r()*2.3,.5+r()*2.4);
    }
    if(duvar)for(let j=0;j<115;j++){
      const x=r()*w,y=r()*h,h1=r()**2*83;
      c.strokeStyle=j%5?'rgba(67,64,50,.20)':'rgba(84,63,41,.34)';c.lineWidth=.4+r()*1.9;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-1,y+h1*.36,x+(r()-.5)*5,y+h1);c.stroke();
    }
  },duvar?.033:.043,duvar?.033:.043);
  O.kaliteDokuKaydet?.(d);return d;
}

export function malzemeler(O,klinik) {
  const {THREE}=O;
  const pbrDuvar=O.pbrSeti?.(klinik ? "pistBeton" : "duvarTugla", 1, 1);
  const pbrTaban=O.pbrSeti?.("pistBeton", 1, 1);
  const dogal=k=>{
    const map=dokuYap(O,k,klinik);
    const pbr=k==='duvar' ? pbrDuvar : pbrTaban;
    return pbr
      ? new THREE.MeshStandardMaterial({vertexColors:true,map,normalMap:pbr.normalMap,normalScale:new THREE.Vector2(klinik?.55:.85,klinik?.55:.85),roughnessMap:pbr.roughnessMap,roughness:.90,envMapIntensity:.14})
      : new THREE.MeshStandardMaterial({vertexColors:true,map,bumpMap:map,bumpScale:klinik?.021:.038,roughness:.92,envMapIntensity:.11});
  };
  const demir=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.66,metalness:.38,envMapIntensity:.24});
  const detay=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:.05,envMapIntensity:.14});
  O.triplanarPbrUygula?.(demir, { olcek: 0.9, ton: 0.14, puruz: 0.24, kabarti: 0.028, ao: 0.14, anahtar: "korkuDemir" });
  O.triplanarPbrUygula?.(detay, { olcek: 0.55, ton: 0.16, puruz: 0.22, kabarti: 0.032, ao: 0.16, anahtar: "korkuDetay" });
  return {duvar:dogal('duvar'),taban:dogal('taban'),demir,detay,ahsap:klinik?null:O.pbrSeti?.("ahsapPlaka",1,1),
    lamba:new THREE.MeshBasicMaterial({vertexColors:true}), ince:new THREE.BoxGeometry(1,1,1)};
}

export function mekanKur(O,plan,yuz) {
  const {THREE,p,kure,sil,birlestir}=O, {klinik:k,liste,acik}=plan, r=rng(k?329917:71921);
  const grup=new THREE.Group(), duvar=[],doser=[],met=[],det=[],lamb=[], hedefler=[], aksesuar=[];
  const kutu=(l,c,x,y,z,w,h,d,ry=0)=>l.push(p(yuz.ince,c,x,y,z,0,ry,0,w,h,d));
  const boru=(l,c,x,y,z,r,uz,rx,rz)=>l.push(p(sil(10),c,x,y,z,rx,0,rz,r,uz,r));
  const toplu=(l,mat,dokulu=false)=>{if(!l.length)return;const m=new THREE.Mesh(birlestir(l,dokulu),mat);m.receiveShadow=true;grup.add(m);};
  const fon=k ? [0x8c918b,0x90968f,0x93988f] : [0x6b6961,0x746e66,0x706b60];
  const panel=(yazi,altsatir,x,y,z,ry,renk=0x8da99c,b=.91)=>{
    const map=O.dokuYap(256,96,(c,w,h)=>{
      c.fillStyle=k?'#292d2a':'#272923';c.fillRect(0,0,w,h);
      c.strokeStyle='#858777';c.lineWidth=4;c.strokeRect(5,5,w-10,h-10);
      c.fillStyle='#dddac0';c.font='bold 30px sans-serif';c.textAlign='center';c.fillText(yazi,w/2,41,w-16);
      c.fillStyle='#b1bca9';c.font='16px monospace';c.fillText(altsatir,w/2,71,w-20);
    });
    const m=new THREE.Mesh(new THREE.PlaneGeometry(b,b*.375),new THREE.MeshStandardMaterial({map,emissive:renk,emissiveIntensity:k?.24:.10,roughness:.83}));
    m.position.set(x,y,z);m.rotation.y=ry;grup.add(m);
  };
  const tavanLamba=(x,z,duz,tip)=>{
    const c=tip==='cikis'?0xa2dfba:k?0xc6d9d5:0xffd290;
    kutu(met,0x544f43,x,2.737,z,1.22,.097,.32,duz?0:Math.PI/2);
    kutu(lamb,c,x,2.679,z,1.04,.027,.114,duz?0:Math.PI/2);
    if(!k)kutu(met,0x5a4f35,x,2.65,z,1.13,.029,.024,duz?0:Math.PI/2);
    hedefler.push({x,z,c,tip});
  };
  // Kapak referansından; bunlar yalnız görsel, grid ve geçiş açıklıkları değişmez.
  const travers=(x,z,ry)=>{
    kutu(aksesuar,0x554631,x,.001,z,1.11,.033,.168,ry);
    for(const side of [-1,1])
      kutu(det,0x6f6a60,x+Math.cos(ry)*side*.43,.022,z-Math.sin(ry)*side*.43,.125,.025,.086,ry);
  };
  const ray=(x,z,ry,uz)=>{
    for(const side of [-1,1]){
      const a=x+Math.cos(ry)*side*.43,b=z-Math.sin(ry)*side*.43;
      kutu(met,0x63584b,a,.042,b,.077,.065,uz,ry);
      kutu(met,0x83725d,a,.077,b,.103,.017,uz,ry);
    }
  };
  const sedye=(x,z,ry)=>{
    const box=(l,c,x0,y,z0,w,h,d)=>kutu(l,c,x+Math.cos(ry)*x0+Math.sin(ry)*z0,y,z+Math.cos(ry)*z0-Math.sin(ry)*x0,w,h,d,ry);
    box(met,0x76817e,0,.45,0,.53,.066,1.58);
    box(det,0xa09e8d,0,.78,0,.55,.144,1.65);
    box(det,0xb5ad97,0,.84,-.56,.43,.085,.40);
    for(const side of [-1,1]){
      for(const t of [-1,1]) {
        box(met,0x727f7a,side*.223,.37,t*.68,.048,.68,.048);
        box(det,0x434b47,side*.223,.102,t*.68,.071,.14,.14);
        box(met,0x737f7b,side*.256,.93,t*.61,.039,.25,.048);
      }
      box(met,0x8c9690,side*.256,1.05,0,.031,.046,1.27);
    }
  };
  function arsivDolabi(x,z,dx,dz,sira) {
    const ry=dx?Math.PI/2:0;
    const b=(l,c,a,y,dep,w,h,d)=>kutu(l,c,x+dz*a-dx*dep,y,z+dx*a-dz*dep,w,h,d,ry);
    // Odaların kenarından oynamayı gerektirmeyen sabit dosya rafı; koridorun ortası boş.
    b(met,0x5a6460,0,.99,0,.88,1.86,.18); b(det,0x262f2b,0,1.11,.102,.76,1.51,.023);
    for(const y of [.33,.76,1.18,1.61,1.92]){
      b(met,0x717970,0,y,.07,.85,.051,.38);
      b(det,0x848a7b,0,y-.023,.252,.81,.028,.026);
    }
    for(const x0 of [-.42,.42]) b(met,0x657168,x0,.99,.093,.047,1.84,.353);
    const dosya=[0xb9aa86,0xa68c70,0xada183,0x817c66,0xc3b999];
    for(let j=0;j<3;j++)for(let i=0;i<11;i++){
      if((i+j*3+sira)%7===0)continue;
      const dx2=-.345+i*.066, h=.14+.02*((i*j+i+3*j)%7), y=[.33,.76,1.18][j];
      b(det,dosya[(i+j*3+sira)%5],dx2,y+.029+h*.5,.165+(i%3)*.018,.049,h,.172);
      if(i%3===0) b(det,0xd2cab2,dx2,y+.042+h*.24,.259+(i%3)*.018,.037,.021,.008);
    }
    for(let j=0;j<2;j++) b(det,0x857e69,j*.28-.2,.13,.13,.257,.145,.35);
  }
  // Kapalı hacim: sadece walkable grid, hissedilen modüller 2,65 m.
  for(let ix=0;ix<liste.length;ix++) {
    const [gx,gz]=liste[ix], {x,z}=asama(plan,[gx,gz]), s=HUCRE,f=fon[ix%fon.length];
    const dogu=acik(gx+1,gz), bati=acik(gx-1,gz), kuzey=acik(gx,gz-1), guney=acik(gx,gz+1), ayrim=[dogu,bati,kuzey,guney].filter(Boolean).length>=3;
    const zeminsiz=plan.zeminYok?.(gx,gz);      // uçurum hücresi: taban ve zemin süsü yok, duvarlar var
    if(!zeminsiz)kutu(doser,k ? ix%3?0x8b9289:0x818d87 : ix%3?0x5f5b54:0x676456,x,-.064,z,s,.12,s);
    kutu(doser,k?0x797c74:0x54514c,x,TAVAN+.04,z,s,.13,s);
    if(!k && !zeminsiz) {
      if((kuzey||guney)&&!(dogu||bati)){
        ray(x,z,0,s+.018);
        for(let o=-1;o<=1;o++)travers(x,z+o*.86,0);
      }else if((dogu||bati)&&!(kuzey||guney)){
        ray(x,z,Math.PI/2,s+.018);
        for(let o=-1;o<=1;o++)travers(x+o*.86,z,Math.PI/2);
      }else{
        let noktalar=[];
        for(const [dx,dz] of ADIMLAR) if(acik(gx+dx,gz+dz)) noktalar.push([dx,dz]);
        if(noktalar.length===2&&noktalar[0][0]!==-noktalar[1][0]){
          const [a,b]=noktalar;
          for(const side of [-1,1]) {
            const ax=-a[1]*side*.43,az=a[0]*side*.43,bx=b[1]*side*.43,bz=-b[0]*side*.43;
            const v=(X,Z)=>new THREE.Vector3(x+X,.071,z+Z);
            const q=new THREE.QuadraticBezierCurve3(v(a[0]*s/2+ax,a[1]*s/2+az),v(ax+bx,az+bz),v(b[0]*s/2+bx,b[1]*s/2+bz));
            met.push(p(new THREE.TubeGeometry(q,9,.042,5,false),0x887961));
          }
        }
      }
    }
    for(let j=0;j<4;j++){
      const [dx,dz]=ADIMLAR[j];
      if(acik(gx+dx,gz+dz)) continue;
      const ry=dx?Math.PI/2:0, X=x+dx*s*.5, Z=z+dz*s*.5;
      kutu(duvar,f,X,1.435,Z,s+.022,2.91,.13,ry);
      const inX=X-dx*.094,inZ=Z-dz*.094;
      kutu(met,k?0x65796f:0x53534a,inX,.125,inZ,s,.25,.06,ry);
      if(k){
        if((ix===2 || ix%9===4) && (j===0 || j===1)) {
          const X0=inX-dx*.067,Z0=inZ-dz*.067;
          kutu(met,0x646f6a,X0,1.80,Z0,1.20,1.39,.071,ry);
          kutu(lamb,0x879eaa,X0-dx*.042,1.81,Z0-dz*.042,1.08,1.24,.012,ry);
          for(const y of [1.37,1.8,2.21]) kutu(met,0x4c5d60,X0-dx*.067,y,Z0-dz*.067,1.12,.043,.045,ry);
          for(const n of [-.36,0,.36])kutu(met,0x515d60,X0+dz*n-dx*.068,1.81,Z0+dx*n-dz*.068,.041,1.24,.046,ry);
          kutu(det,0x8a8e83,X0-dx*.081,1.16,Z0-dz*.081,1.33,.075,.19,ry);
        }
        if((ix===3||ix%17===5) && (j===0||j===1)) sedye(x+dx*.93,z+dz*.93,dx?0:Math.PI/2);
        kutu(duvar,0x728b81,inX,.58,inZ,s,.89,.06,ry);
        kutu(met,0x768b82,inX,1.025,inZ,s,.05,.035,ry);
        if((ix+j)%11===0) {
          // Müşahede camı çerçevesi ve eski kablolu çağrı paneli.
          kutu(met,0x515753,inX-dx*.046,1.63,inZ-dz*.046,1.05,.77,.04,ry);
          kutu(det,0x737669,inX-dx*.071,1.63,inZ-dz*.071,.96,.66,.035,ry);
          kutu(met,0x4e534f,inX-dx*.099,1.63,inZ-dz*.099,.025,.68,.036,ry);
        }
      } else {
        const y=2.34+(j%2)*.18;
        kutu(met,0x71573d,inX,y,inZ,s,.09,.14,ry);
        if(ix%3===0){
          const gx=dx?inX:inX+.5,gz=dx?inZ+.5:inZ;
          boru(met,0x403f37,gx,1.77,gz,.07,1.55,0,0);
        }
        if((ix+j)%8===0) {
          kutu(met,0x5e5546,inX-dx*.026,1.50,inZ-dz*.026,.42,.52,.08,ry);
          kutu(lamb,0xd08e58,inX-dx*.089,1.555,inZ-dz*.089,.042,.044,.012,ry);
        }
      }
      // Yakın görüşte malzeme ölçeğini veren, duvardan çok az çıkan işlevsel dekor.
      const ilk = (ix<6 && (ix*3+j)%5<=1), donus = ayrim && (ix+2*j)%4===0;
      if(ilk || donus) {
        const kaz = (l,renk,a,y,der,w,h,b) =>
          kutu(l,renk,inX+dz*a-dx*der,y,inZ+dx*a-dz*der,w,h,b,ry);
        if(k) {
          const a=(ix+j)%2?.57:-.51;
          if((ix+3*j)%3===0) {
            // Eski emaye servis ızgarası: mat çerçeve, karanlık iç boşluk, eşit fakat eskimiş lameller.
            kaz(met,0x6d756e,a,1.98,.033,.58,.40,.051);
            kaz(det,0x3d4741,a,1.98,.069,.51,.31,.014);
            for(let b=0;b<5;b++)kaz(met,[0x717970,0x778079,0x5b645d][b%3],a,1.86+b*.054,.085,.50,.023,.023);
            for(const b of [-.24,.24])kaz(det,0x9a9b8a,a+b,2.14,.065,.016,.016,.022);
          } else {
            // Abonman priz kasası ve soluk yön çizgileri. Etkileşim/ışık kaynağı değil.
            kaz(det,0x9b9a89,a,.47,.033,.27,.13,.048);
            for(const g of [-.064,.06]){
              kaz(det,0x69726b,a+g,.47,.068,.064,.063,.013);
              for(const n of [-.016,.016])kaz(det,0x3e453d,a+g+n,.471,.082,.011,.022,.01);
            }
            for(let b=0;b<3;b++)kaz(det,[0xa9ad9a,0x929988,0xb0ad94][b],a+b*.19,1.185,.038,.14+b*.07,.035+(b%2)*.013,.013);
          }
          for(let b=0;b<5;b++){
            const f=.05+r()*.21;
            kaz(det,[0x738173,0x8e8b76,0xa5a794][b%3],a+(r()-.5)*.58,.15+r()*.19,.061,f,.013,.011);
          }
        } else {
          const a=(ix+j)%3===0?.43:-.39;
          if((ix+3*j)%3===0){
            const px=inX+dz*a-dx*.097,pz=inZ+dx*a-dz*.097;
            boru(met,0x7c674c,px,1.32,pz,.079,1.84,0,0);
            for(const y of [.59,1.28,2.09]){
              kaz(met,0x49473d,a,y,.10,.22,.066,.116);
              boru(met,0x93785b,px,y,pz,.102,.062,0,0);
            }
            boru(met,0x7b6147,px+dz*.22,2.21,pz+dx*.22,.074,.48,dx?Math.PI/2:0,dx?0:Math.PI/2);
          } else {
            kaz(met,0x675849,a,1.4,.043,.56,.44,.064);
            kaz(det,0x716a59,a,1.4,.083,.50,.379,.019);
            for(const b of [-.213,.213])for(const y of [1.249,1.551])kaz(met,0x98907d,a+b,y,.096,.019,.019,.014);
            kaz(met,0x383931,a+.15,1.394,.10,.032,.122,.023);
            kaz(det,0x85704a,a-.14,1.50,.103,.133,.033,.018);
          }
          for(let b=0;b<6;b++){
            const f=.07+r()*.15;
            kaz(det,[0x746345,0x8d7955,0x5f5140][b%3],a-.17+b*.10,.155+r()*.083,.061,f,.008+r()*.018,.01);
          }
        }
      }
      if(r()<.57){
        const taraf=(r()-.5)*1.4;
        const cx=inX+dz*taraf-dx*.037,cz=inZ+dx*taraf-dz*.037, b=.09+r()*.50;
        kutu(det,k?0x6e7c72:0x605344,cx,.22+r()*.33,cz,b,.015+r()*.025,.009,ry);
      }
    }
    if(ix%5===0 || ayrim) tavanLamba(x,z,dogu||bati,'gecis');
    if(!k && !zeminsiz && !plan.sadeKoridor && (ix===1 || ix===2 || (ix%3===0 && (ayrim || (dogu&&bati) || (kuzey&&guney))))) {
      const yan = dogu && bati && !(kuzey&&guney), B = HUCRE*.5-.115;
      // Taşıyıcı kemer ve zemine oturan aşınmış drenaj: gölgeden ayrı bir mekân ölçeği.
      const rot=yan?Math.PI/2:0;
      kutu(aksesuar,0x695240,x,2.64,z,HUCRE-.12,.26,.27,rot);
      for(const u of [-1,1]){
        const X=x+(yan?0:u*B), Z=z+(yan?u*B:0);
        kutu(aksesuar,0x6c5440,X,1.32,Z,.205,2.65,.23,rot);
        const sap=p(yuz.ince,0x775c43,X-(yan?0:u*.24),2.34,Z-(yan?u*.24:0),0,rot,-u*.79,.136,.68,.22);
        aksesuar.push(sap);
        kutu(det,0x8b765b,X,.74,Z-.011,.156,.032,.225,yan?Math.PI/2:0);
      }
      kutu(met,0x514940,x+.38,.004,z-.23,.47,.021,.70);
      for(let j=0;j<7;j++)kutu(det,0x30302a,x+.38,.018,z-.49+j*.088,.405,.005,.038);
    }
    if(k && (ix===0||ix===5||ix%13===9)) {
      const duvarYonu=[[1,0],[-1,0],[0,-1],[0,1]].find(([dx,dz])=>!acik(gx+dx,gz+dz));
      if(duvarYonu){const [dx,dz]=duvarYonu;arsivDolabi(x+dx*1.18,z+dz*1.18,dx,dz,ix);}
    }
    if(k && (ix===2 || (ayrim && ix%8===0))) {
      const w=ADIMLAR.find(([dx,dz])=>!acik(gx+dx,gz+dz));
      if(w){
        const [dx,dz]=w, X=x+dx*1.19,Z=z+dz*1.19,ry=dx?Math.PI/2:0;
        // Kapalı servis nişi, arkadaki çizgili muşamba ve boş askı.
        kutu(met,0x66736a,X,1.24,Z,.84,2.21,.09,ry);
        kutu(det,0x404b45,X-dx*.062,1.26,Z-dz*.062,.72,2.05,.03,ry);
        const a=-.20;
        for(let j=0;j<12;j++){
          const b=a+j*.037;const arka=.09+Math.sin(j*1.9)*.013;
          const renk=[0x8e988a,0x778378,0x9a9c8d][j%3];
          kutu(det,renk,X+dz*b-dx*arka,1.59+j*.007,Z+dx*b-dz*arka,.041,1.38-j*.024,.026,ry);
        }
        kutu(met,0x7b8174,X-dx*.082,2.285,Z-dz*.082,.76,.055,.035,ry);
      }
    }
    if(ix%6===0 && !zeminsiz){
      // Yalnız kenardaki eşya. Dolaşım çizgisine taşmaz.
      const yon=ADIMLAR.find(([dx,dz])=>!acik(gx+dx,gz+dz));
      if(yon){
        const [dx,dz]=yon, X=x+dx*1.0,Z=z+dz*1.0,ry=dx?Math.PI/2:0;
        if(k) {
          kutu(met,0x53534f,X,.43,Z,.82,.08,.27,ry);
          kutu(det,0x84877b,X,.52,Z,.79,.11,.29,ry);
          for(const d of [-.29,.29])kutu(met,0x51534b,X+dz*d,.22,Z+dx*d,.045,.44,.16,ry);
        } else {
          kutu(det,0x675e4c,X,.18,Z,.53,.36,.32,ry);kutu(met,0x7b6a55,X,.38,Z,.55,.034,.35,ry);
        }
      }
    }
    if(!k && ix%4===0 && !zeminsiz) {
      // Zemindeki kırık koruyucu boyalar (yönlenme, ancak hazır navigasyon çizgisi değil).
      kutu(det,0x9b8147,x,-.002,z,.28,.012,.073);
      kutu(det,0x494039,x+.13,.001,z,.08,.013,.074);
    }
  }
  function yuzBul(c) {
    const [gx,gz]=c;
    return ADIMLAR.find(([dx,dz])=>!acik(gx+dx,gz+dz))||[0,-1];
  }
  const cikis=asama(plan,plan.cikis), [ex,ez]=yuzBul(plan.cikis);
  const eX=cikis.x+ex*(HUCRE*.5-.15),eZ=cikis.z+ez*(HUCRE*.5-.15),eR=ex?Math.PI/2:0;
  kutu(met,0x434942,eX,1.05,eZ,1.35,2.11,.15,eR);
  kutu(det,k?0x72827b:0x526058,eX-ex*.105,.99,eZ-ez*.105,1.117,1.98,.045,eR);
  kutu(met,0x423c30,eX-ex*.134,1.03,eZ-ez*.134,.58,.09,.036,eR);
  panel(...(plan.cikisYazi||(k?['DANIŞMA','EVRAK TESLİM']:['ACİL ÇIKIŞ','3 SİGORTA'])),eX-ex*.17,2.29,eZ-ez*.17,Math.atan2(-ex,-ez),0x82ba90,1.11);
  const kilitM=new THREE.MeshBasicMaterial({color:0xa56f4a});
  const kilit=new THREE.Mesh(yuz.ince,kilitM);
  kilit.scale.set(.24,.041,.06);kilit.rotation.y=eR;kilit.position.set(eX-ex*.167,2.08,eZ-ez*.167);grup.add(kilit);
  tavanLamba(cikis.x,cikis.z,false,'cikis');
  if(!k){
    const bas=asama(plan,plan.giris);
    if(!plan.girisPanelYok)panel('SERVİS GALERİSİ','SİGORTA HATLARI A / B / C',bas.x+1.25,1.8,bas.z+.86,-Math.PI/2,0xb09360,1.23);
  } else {
    // Kırık vitrin çizgisi ve başvuru bankosu, geçiş koridorundan geride.
    const {x,z}=asama(plan,plan.giris);
    kutu(det,0x81887c,x-1.00,.55,z+.45,.38,1.12,1.15);
    kutu(met,0x888b78,x-.99,1.12,z+.45,.43,.08,1.28);
    for(let i=0;i<4;i++) kutu(det,[0xaa9878,0xbeb39b,0x908c71,0xb7a386][i],x-1.04+i*.024,1.168+i*.018,z+.64-i*.052,.238,.018,.30,-.09+i*.146);
    kutu(det,0xb0a68a,x-1.09,1.172,z+.21,.19,.023,.213,.17);
    // Wheeled infusion stand sits behind the counter, not on the crossing line.
    boru(met,0x8b9183,x-.95,1.01,z+.95,.026,2,0,0);
    kutu(met,0x828c7f,x-.95,1.99,z+.95,.26,.027,.038);
    for(const side of [-1,1]){
      kutu(det,0x3c463e,x-.95+side*.11,.075,z+.95,.10,.113,.086);
      kutu(met,0x768278,x-.95,1.81,z+.95+side*.076,.042,.175,.091);
    }
    panel('B BLOK','ARŞİV / MÜŞAHEDE',x-1.236,1.72,z+.88,Math.PI/2,0x85a293,1.02);
    // İlk bakışta mekânı tanıtan sedye ve buzlu bölme; açık hücre merkezinden uzak.
    sedye(x-.96,z+1.26,0);
    kutu(met,0x69756f,x-1.249,1.90,z+2.03,.064,1.26,1.23);
    kutu(lamb,0x829494,x-1.208,1.90,z+2.03,.019,1.13,1.12);
    for(const t of [-.37,0,.37])kutu(met,0x545d58,x-1.189,1.90,z+2.03+t,.028,1.13,.045);
    kutu(met,0x545d58,x-1.183,1.88,z+2.03,.029,.047,1.13);
  }

  const objeler=plan.koli.map((c,i)=>{
    const {x,z}=asama(plan,c), [dx,dz]=yuzBul(c), rot=dx?Math.PI/2:0;
    const X=x+dx*.79,Z=z+dz*.79;
    const g=new THREE.Group(), raf=[], obje=[];
    if(k){
      kutu(raf,0x5c6259,X,.4,Z,.74,.055,.48,rot);
      kutu(raf,0x6f776a,X,.83,Z,.76,.073,.49,rot);
      const off=dx?0:.28,dof=dx?.28:0;
      for(const s of [-1,1])kutu(raf,0x595e56,X+s*off,.423,Z+s*dof,.07,.83,.08,rot);
      kutu(obje,0x886d4f,X,.895,Z,.36,.063,.26,rot+.15);
      kutu(obje,0xaaa799,X,.933,Z,.33,.02,.24,rot+.11);
      kutu(obje,0xd9c8a9,X,.949,Z,.23,.025,.17,rot+.15);
      for(let j=0;j<4;j++)kutu(obje,0x827d65,X-.048+j*.026,.965,Z,.004,.007,.099,.15);
    } else {
      kutu(raf,0x6e675a,X,.44,Z,.54,.82,.38,rot);
      kutu(raf,0x4a4840,X,.866,Z,.57,.062,.40,rot);
      kutu(obje,0xbd9470,X,.915,Z,.35,.061,.12,rot);
      for(let j=0;j<2;j++)kutu(obje,0xe1bb75,X,.965,Z+(j-.5)*.11,.29,.045,.046,rot);
    }
    const m=new THREE.Mesh(birlestir(raf),yuz.detay);m.receiveShadow=true;grup.add(m);
    g.add(new THREE.Mesh(birlestir(obje),yuz.detay));
    const pilot=new THREE.Mesh(yuz.ince,new THREE.MeshBasicMaterial({color:k?0xc1dfcc:0xf3b268}));
    pilot.scale.set(.128,.019,.10);pilot.position.set(X-dx*.07,.999,Z-dz*.07);g.add(pilot);grup.add(g);
    const sx=x+dx*(HUCRE*.5-.092),sz=z+dz*(HUCRE*.5-.092);
    panel(k?['GİRİŞ KAYDI','GÖZLEM','GECE DEFTERİ'][i]:'PANO '+['A','B','C'][i],k?'YAKLAŞ • DUR':'SİGORTAYI AL',sx-dx*.014,1.7,sz-dz*.014,Math.atan2(-dx,-dz),k?0x9ab8a9:0xcd9158,1.15);
    const pL=new THREE.PointLight(k?0xa3ceb5:0xffb975,k?5.0:6.0,3.5,2);
    pL.position.set(x,1.46,z);grup.add(pL);
    return {g,pL};
  });

  toplu(duvar,yuz.duvar,true);toplu(doser,yuz.taban,true);
  if(aksesuar.length){
    const ahsap=new THREE.MeshStandardMaterial({vertexColors:true,map:yuz.ahsap?.map,normalMap:yuz.ahsap?.normalMap,
      roughnessMap:yuz.ahsap?.roughnessMap,roughness:.96,envMapIntensity:.07});
    toplu(aksesuar,ahsap,true);
  }
  toplu(met,yuz.demir);toplu(det,yuz.detay);toplu(lamb,yuz.lamba);
  // Düşük bütçeli, geri dönüşümlü aydınlatma: fiziksel lambalar görünür; en yakın üçü gerçek ışık açar.
  const isiklar=Array.from({length:3},()=>{const l=new THREE.PointLight(0xffffff,13,6.9,2);grup.add(l);return l;});
  const fener=new THREE.SpotLight(k?0xf4e5bc:0xffb367,k?38:13.5,k?11:9.6,k?.82:.67,k?.65:.91,k?1.45:1.78);
  fener.position.y=1.77;fener.target.position.set(0,1.44,8);grup.add(fener,fener.target);
  // Gaz lambası elde tutulduğundan asıl ışık tek bir yumuşak, sıcak hacimdir.
  const yakin=new THREE.PointLight(k?0xa6b7b0:0xffab60,k?2.3:15.5,k?4:6.0,2);
  grup.add(yakin);
  grup.add(new THREE.AmbientLight(k?0x9aa4a2:0x858189,k?.53:.085));
  // Gözcü: hastanede başlıklı palto silüeti; labirentte uzun kollu, pençeli, yüzsüz gölge (golgeYap).
  let beden, canlandir=null;
  if(!k){ const gl=golgeYap(O); beden=gl.g; canlandir=gl.canlandir; grup.add(beden); }
  else {
    // Eski gözcü gövdesi gibi bu da yalnız görsel; yaklaşma/işitme hesabı aynı.
    beden=new THREE.Group(); const siluet=[];
    const acikM=k?0x4a4b42:0x35312a, kenarM=k?0x2b2e28:0x25231f;
    const paltoKesit=[[.38,.28,.16],[.58,.33,.18],[.97,.28,.19],[1.27,.29,.19],
      [1.51,.38,.185],[1.61,.29,.14],[1.67,.16,.12]];
    const paltoP=[],paltoC=[],paltoI=[],N=32;
    const c=new THREE.Color(acikM), koyu=new THREE.Color(kenarM);
    for(let q=0;q<paltoKesit.length;q++){
      const [y,w,d]=paltoKesit[q];
      for(let j=0;j<N;j++){
        const a=j/N*Math.PI*2, kat=Math.cos(a*8+.65*q)*(.014+(1-q/6)*.018)+Math.sin(a*3+q*.4)*.022;
        paltoP.push(Math.cos(a)*(w+kat),y+(q===0?.052*Math.sin(a*5)+.033*Math.cos(a*11):0),Math.sin(a)*(d+kat));
        c.setHex(acikM).lerp(koyu,.25+.24*Math.cos(a*8+.65*q));
        c.toArray(paltoC,paltoC.length);
        if(q){const n=q*N+j,m=q*N+(j+1)%N;paltoI.push(n-N,n,m,m,m-N,n-N);}
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(paltoP,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(paltoC,3));geo.setIndex(paltoI);geo.computeVertexNormals();
    const paltoM=yuz.detay.clone();paltoM.side=THREE.DoubleSide;
    beden.add(new THREE.Mesh(geo,paltoM));
    siluet.push(p(kure(18),acikM,0,1.80,0,.10,0,-.08,.168,.214,.15),
      p(kure(12),0x121511,0,1.78,.103,0,0,-.08,.109,.126,.055));
    for(const side of [-1,1]){
      siluet.push(p(kure(12),acikM,side*.33,1.32,0,-.16,0,side*.21,.095,.32,.11),
        p(kure(12),kenarM,side*.414,1.00,.07,-.32,0,side*.08,.078,.228,.084),
        p(kure(12),0x23231d,side*.431,.794,.115,0,0,side*.10,.062,.115,.074),
        p(sil(9),kenarM,side*.128,.32,0,0,0,side*.12,.098,.56,.085),
        p(kure(12),0x1c201c,side*.159,.112,.042,0,0,0,.103,.087,.151));
    }
    beden.add(new THREE.Mesh(birlestir(siluet),yuz.detay));grup.add(beden);
  }
  return {grup,hedefler,isiklar,fener,yakin,beden,canlandir,kilitM,objeler};
}

// Labirentin gölgesi: uzun kollu, pençeli, yüzsüz, simsiyah insansı (kullanıcı görseli). ~2,05 m, hafif kambur.
// Kemik grupları: kalça → diz, omuz → dirsek → bilek → parmak boğumları. canlandir(faz, hiz, durum) her karede çağrılır:
// durum 'yuru' (adım + sarkan kollar), 'isik' (ışıkta kalınca kollar yüze kalkar), 'saldir' (pençeler öne açılır).
export function golgeYap(O) {
  const {THREE,p,kure,kapsul,birlestir}=O;
  // Siluet: ışık almayan simsiyah gövde, çevresinde kenarları dağıtan duman lekeleri; yüz, kas, iz yok, ne olduğu seçilmez.
  const mat=new THREE.MeshBasicMaterial({color:0x010102});
  const RENK=0xffffff, TIRNAK=0x3a3a3a;
  const g=new THREE.Group(), ag=(l,parent)=>{const m=new THREE.Mesh(birlestir(l),mat);m.castShadow=true;parent.add(m);return m;};
  const grupYap=(parent,x,y,z)=>{const q=new THREE.Group();q.position.set(x,y,z);parent.add(q);return q;};
  const govde=grupYap(g,0,.93,0);
  // gövde: kalçadan boyuna, bel ince, göğüs dar, omuz düşük (O.govde z boyunca örer, dikeye çevrilir)
  const tg=O.govde([{z:0,w:.15,h:.11,y:0},{z:.14,w:.14,h:.1,y:-.01},{z:.26,w:.115,h:.085,y:0},{z:.46,w:.17,h:.11,y:.02},
    {z:.6,w:.2,h:.11,y:.035},{z:.68,w:.15,h:.085,y:.03},{z:.74,w:.06,h:.055,y:.02}],{n:2.4,adim:14,seg:22});
  tg.rotateX(-Math.PI/2);
  const ust=grupYap(govde,0,0,0); ust.rotation.x=.24;
  ag([p(tg,RENK,0,0,0),
    p(kure(12),RENK,0,.47,.07,0,0,0,.13,.09,.06),      // göğüs kafesi çıkıntısı
    p(kure(10),RENK,0,.03,-.02,0,0,0,.155,.12,.12)],ust);
  const boyun=grupYap(ust,0,.72,-.01);
  const kafa=grupYap(boyun,0,.1,.03); kafa.rotation.x=-.18;
  ag([p(kapsul(.038,.12),RENK,0,.02,0,.25,0,0)],boyun);
  ag([p(kure(20),RENK,0,.13,.02,0,0,0,.105,.142,.122),      // uzun, yüzsüz yumurta kafa
    p(kure(14),RENK,0,.1,.075,0,0,0,.088,.07,.07),      // kaş-elmacık hacmi: yüz yok, yalnız kabartı
    p(kure(10),RENK,0,.02,.06,0,0,0,.06,.05,.06)],kafa);
  const kol=[], bacak=[];
  for(const yon of [-1,1]){
    // kol: omuzdan dizin altına kadar sarkar
    const omuz=grupYap(ust,yon*.215,.63,-.01); omuz.rotation.z=yon*.13;
    ag([p(kure(10),RENK,0,0,0,0,0,0,.065,.06,.06),p(kapsul(.042,.42),RENK,0,-.25,0)],omuz);
    const dirsek=grupYap(omuz,0,-.5,0);
    ag([p(kure(8),RENK,0,0,0,0,0,0,.042,.042,.042),p(kapsul(.034,.42),RENK,0,-.24,0)],dirsek);
    const bilek=grupYap(dirsek,0,-.48,0);
    ag([p(kure(10),RENK,0,-.06,.005,0,0,0,.05,.085,.026)],bilek);      // avuç
    const parmak=[];
    for(let f=0;f<5;f++){
      const bas=f===4, bx=bas?-yon*.045:(-1.5+f)*.024*-yon, ilk=grupYap(bilek,bx,bas?-.06:-.13,bas?.02:.005);
      ilk.rotation.set(bas?.3:.12,0,bas?yon*.6:(f-1.5)*.05*yon);
      const boy=bas?[.07,.06]:[.11,.1,.08];
      let ana=ilk; const bog=[];
      boy.forEach((L,j)=>{
        const r=.012-j*.0025;
        ag([p(kapsul(r,L),RENK,0,-L/2-r,0)].concat(j===boy.length-1?[p(O.koni(8),TIRNAK,0,-L-r*2-.03,.004,Math.PI,0,0,r*.9,.06,r*.9)]:[]),ana);
        bog.push(ana);
        if(j<boy.length-1){ana=grupYap(ana,0,-L-r*2,0);}
      });
      parmak.push(bog);
    }
    kol.push({omuz,dirsek,bilek,parmak,yon});
    // bacak: ince, diz hafif kırık
    const kalca=grupYap(govde,yon*.1,-.02,0);
    ag([p(kapsul(.07,.34),RENK,0,-.22,0)],kalca);
    const diz=grupYap(kalca,0,-.45,0); diz.rotation.x=.16;
    ag([p(kure(8),RENK,0,0,.01,0,0,0,.055,.05,.055),p(kapsul(.05,.36),RENK,0,-.22,0)],diz);
    const ayak=grupYap(diz,0,-.44,0);
    ag([p(kure(10),RENK,0,-.03,.06,0,0,0,.055,.032,.12)],ayak);
    bacak.push({kalca,diz,ayak,yon});
  }
  let seg=0;
  let canlandir=function(faz=0,hiz=1,durum='yuru',dt=1/60){
    seg+=dt;
    const s=Math.sin(faz*5), c=Math.cos(faz*5), egil=durum==='isik'?.42:durum==='saldir'?.1:.24;
    ust.rotation.x+=(egil-ust.rotation.x)*Math.min(1,dt*6);
    bacak.forEach(b=>{const k=b.yon*s*hiz;b.kalca.rotation.x=-.05+k*.42;b.diz.rotation.x=.16+Math.max(0,-k)*.6;b.ayak.rotation.x=-k*.2;});
    kafa.rotation.z=Math.sin(seg*.7)*.05+(Math.sin(seg*3.1)>.96?.35*Math.sin(seg*40):0);      // ara sıra irkilen baş
    kol.forEach((k,i)=>{
      let ox,oz,dr,br,kv;
      if(durum==='isik'){ox=-1.9;oz=k.yon*.35;dr=-1.7;br=.5;kv=.9;}      // ışıktan yüzünü kapar
      else if(durum==='saldir'){ox=-1.45-.15*Math.sin(seg*20);oz=k.yon*.55;dr=-.35;br=-.25;kv=.15;}      // pençeler öne açık
      else{ox=-k.yon*s*hiz*.18+.06;oz=k.yon*.13;dr=-.12-.06*c*hiz;br=.05;kv=.5+.12*Math.sin(seg*2+i);}
      const y=Math.min(1,dt*9);
      k.omuz.rotation.x+=(ox-k.omuz.rotation.x)*y; k.omuz.rotation.z+=(oz-k.omuz.rotation.z)*y;
      k.dirsek.rotation.x+=(dr-k.dirsek.rotation.x)*y; k.bilek.rotation.x+=(br-k.bilek.rotation.x)*y;
      k.parmak.forEach((b,f)=>b.forEach((q,j)=>{const t=(j?kv*.9:kv*.6)+.08*Math.sin(seg*6+f+j);q.rotation.x+=(t-q.rotation.x)*y;}));      // kıvrık pençeler
    });
  }
  // duman lekeleri: kemiklere bağlı yumuşak siyah sprite'lar, titreyerek büyüyüp küçülür (kenar belirsizleşir)
  const duman=[];
  if(typeof document!=='undefined'){
    const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d');
    const gr=x.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(0,0,0,.92)'); gr.addColorStop(.45,'rgba(0,0,0,.6)'); gr.addColorStop(1,'rgba(0,0,0,0)');
    x.fillStyle=gr; x.fillRect(0,0,64,64);
    const tx=new THREE.CanvasTexture(c);
    const koy=(par,x0,y0,z0,b)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false,fog:true}));m.position.set(x0,y0,z0);m.scale.setScalar(b);par.add(m);duman.push({m,b,f:Math.random()*9});};
    for(const [y0,b] of [[.08,.5],[.3,.55],[.5,.6],[.66,.45]]) koy(ust,0,y0,0,b);
    koy(kafa,0,.13,.01,.42); koy(kafa,0,.22,-.02,.3);
    kol.forEach(k=>{koy(k.omuz,0,-.2,0,.28);koy(k.dirsek,0,-.22,0,.22);koy(k.bilek,0,-.12,0,.2);});
    bacak.forEach(b=>{koy(b.kalca,0,-.22,0,.3);koy(b.diz,0,-.22,0,.24);});
  }
  const canlan=canlandir;
  canlandir=(faz,hiz,durum,dt=1/60)=>{
    canlan(faz,hiz,durum,dt);
    duman.forEach(d=>{d.f+=dt*(2.2+d.b*3);d.m.scale.setScalar(d.b*(.85+.25*Math.sin(d.f)));d.m.material.opacity=.7+.3*Math.sin(d.f*1.7+1);});
  };
  canlandir(0,0,'yuru',1);
  return {g,canlandir,kafa,kol};
}

export default function geceKorku(O) {
  const {THREE}=O,T=s=>O.t(s), EKSEN=['G','D','K','B'];
  function oyun(klinik,iki) {
    const id=(klinik?'terkedilmishastane':'karanliklabirent')+(iki?'2':'');
    const plan=korkuPlan(klinik), num=plan.koli.length;
    let grup,sahne=[],ks=[],kam=[],sonYazi='',sonKur=false;
    const gorev=klinik?'Üç kaydı incele ve danışmaya dön. Koşmak gürültü yapar.':'Üç sigortayı al, acil çıkışı aç ve gölgeden uzak dur.';
    const isim=klinik?(iki?'Hastaneden Çıkış':'Terk Edilmiş Hastane'):(iki?'Labirent Yarışı':'Karanlık Labirent');
    const poz=(s,H,dt)=>{
      if(!H?.var||!H.sol||!H.sag)return;
      s.ad=O.adimHiz(s.adD,H,dt);s.egim=O.yatis(H);s.kam=.36;
    };
    const tusBas=(ok,hf,i)=>i===0&&iki?!!(O.tus[hf]||O.tus[hf.toUpperCase()]):i===1?!!O.tus[ok]:
      !!(O.tus[ok]||O.tus[hf]||O.tus[hf.toUpperCase()]);
    function kumanda(s,i,dt) {
      const g=Number(tusBas('ArrowUp','w',i))-Number(tusBas('ArrowDown','s',i));
      // +Z'ye bakarken pozitif dünya açısı ekranda sola döner.
      const don=Number(tusBas('ArrowLeft','a',i))-Number(tusBas('ArrowRight','d',i));
      const hizli=klinik&&(iki?(i===0?O.tus.q:O.tus.End):!!O.tus.Shift);
      if(g||don)return [g,don,hizli];
      if(O.kameraKontrol()){
        s.kam=Math.max(0,s.kam-dt);
        if(s.kam>0)return [kis((s.ad-.12)/1.30,0,1),-s.egim,s.ad>1.86];
        return [0,0,false];
      }
      const q=O.isaretci;
      if(q?.basili && (!iki || Number(q.x>=.5)===i)) {
        const x=iki?(q.x*2)%1:q.x;
        const d=x<.35?.81:x>.65?-.81:0;
        return [d?0:q.y>.77?-.60:1,d,klinik&&q.y<.25];
      }
      return [0,0,false];
    }
    function yaz() {
      const h=s=>((s.son==='cikis'?'✓ ':s.son?'✕ ':'')+(klinik?T('Kayıt'):T('Sigorta'))+' '+s.top+'/'+num+' · '+('♡'.repeat(s.can)));
      O.solYaz(h(ks[0]));
      if(iki)O.sagYaz(h(ks[1])); else O.sagYaz(EKSEN[((Math.round(ks[0].a/(Math.PI/2))%4)+4)%4]);
      O.sureBar(Math.max(...ks.map(s=>s.sure/s.tam)));
      const s=ks[0];
      const w=s.tam-s.sure<4 ? T(klinik?'Üç kayıt. Dosyanın yanında dur.':'Üç sigorta. Sonra acil çıkış.') : iki ? (klinik?T('Yavaş ilerle • Evrak başında dur'):T('İlk çıkan kazanır')) :
        s.top===num ? T(klinik?'Danışmaya dön':'Acil çıkışı bul') :
        s.alT>.03 ? T('Dosya inceleniyor')+' '+Math.floor(100*s.alT)+'%' :
        klinik&&s.gurultu>.46?T('Duyuldu! Dur ve bekle.'):'';
      if(w!==sonYazi){sonYazi=w;O.durumYaz(w);}
    }
    function goruntu() {
      ks.forEach((s,i)=>{
        const v=sahne[i], a=s.a, fx=Math.sin(a),fz=Math.cos(a), y=1.62+Math.sin(s.iz*7.14)*Math.min(.024,(s.adimHiz||0)*.009);
        kam[i].poz.set(v.grup.position.x+s.x,y,s.z);kam[i].bak.set(v.grup.position.x+s.x+fx*8,y-.22,s.z+fz*8);
        if(klinik) {
          v.fener.position.set(s.x+fx*.14,1.67,s.z+fz*.14);
          v.fener.target.position.set(s.x+fx*7,1.43,s.z+fz*7);
          v.fener.intensity=38*(s.gec>3.6?.66:1);
          v.yakin.position.set(s.x,y+.15,s.z);
        } else {
          // Kamera +Z'ye bakarken sol taraf +X: gaz lambasının alevi sol bileğin önünde.
          const lx=fz*.31, lz=-fx*.31, x=s.x+fx*.43+lx, z=s.z+fz*.43+lz;
          const alev=1+.031*Math.sin(s.iz*8.4+s.sure*13)+.018*Math.sin(s.sure*21.7);
          const kisilma=s.gec>3.6?.68:1;
          v.yakin.position.set(x,y-.30,z); v.yakin.intensity=15.5*alev*kisilma;
          v.fener.position.copy(v.yakin.position);
          v.fener.target.position.set(s.x+fx*5.8,y-.54,s.z+fz*5.8);
          v.fener.intensity=13.5*alev*kisilma;
        }
        if((s.isikT||0)<=0 || !s.yakinL){
          s.isikT=.27;
          const aday=v.hedefler.map(l=>[l,mesafe(s,l)]);
          s.yakinL=(klinik?aday:aday.filter(([l,uzak])=>uzak<8&&gorus(plan,s,l))).sort((a,b)=>a[1]-b[1]).slice(0,3);
        }
        v.isiklar.forEach((l,k)=>{
          const q=s.yakinL[k]?.[0];
          if(!q){ if(klinik)l.visible=false; else l.intensity=0; return; }
          l.visible=true;l.position.set(q.x,2.54,q.z);
          if(klinik){l.color.setHex(q.c);l.intensity=12.5+(q.tip==='cikis'?4:0);}
          else {
            const cikis=q.tip==='cikis';
            l.color.setHex(cikis?0x94baaa:0xb99d86);
            l.intensity=cikis?6.2:1.15;
            l.distance=cikis?4.1:2.9;
          }
        });
        v.objeler.forEach((a,j)=>{a.g.visible=!s.alindi[j];a.pL.visible=a.g.visible;});
        v.kilitM.color.setHex(s.top===num?0x7fd7a8:0xb67c54);
        const av=s.av;
        v.beden.visible=klinik?av.uyan<2:s.top>0;
        v.beden.position.set(av.x,Math.sin(av.adim*9)*.031,av.z);
        v.beden.rotation.set(Math.sin(av.adim*5)*.031,av.a,Math.sin(av.adim*8)*.019);
        v.canlandir?.(av.adim,av.yol.length?1:.15,'yuru',1/60);
        if(v.canlandir)v.beden.rotation.set(0,av.a,0);
      });
      O.hPoz.copy(kam[0].poz);O.hBak.copy(kam[0].bak);
      if(iki) {
        const p=kam[0].poz,q=kam[1].poz;
        O.ikiTakip({x:p.x,z:p.z},{x:q.x,z:q.z},{hep:true,bol:true,kameralar:kam,y:1.63,geri:0,ileri:6});
      }
    }
    function bitir(k){
      if(sonKur)return;sonKur=true;
      const s=ks[k<0?0:k];
      const mesaj=s.son==='cikis'?T(klinik?'Kayıtlar kurtarıldı':'Acil çıkışa ulaştın'):s.son==='yakalandi'?T('Gölge yolunu kesti'):T('Süre doldu!');
      const puan=s.top*100+(s.son==='cikis'?350+Math.floor(s.sure):0);
      O.cal(s.son==='cikis'?'basari':'sureBitti',.51,.83);
      O.tehlike(0);
      O.bitir(puan,{baslik:iki?(k<0?T('Berabere'):T(k===0?'Sol oyuncu kazandı':'Sağ oyuncu kazandı')):mesaj,
        satir:iki?ks.map(x=>x.top+'/'+num).join('  •  '):puan+' '+T('puan')});
    }
    return {
      id,esi:iki?id.slice(0,-1):undefined,ad:isim,ikiKisi:iki,elSerbest:true,ayakGerek:true,amac:gorev,
      ipucu:gorev+' Yerinde yürü, yana eğilerek dön. Klavye: '+(iki?'WASD / oklar.':'oklar veya WASD.')+(klinik?' İncelemek için dosyanın yanında dur.':''),
      ogretici:[
        {tr:'Yerinde yürü',a:O.PZ.duz,b:O.PZ.bacSag,efekt:'↑',sonuc:'Koridorda ileri ilerlersin'},
        {tr:'Sağa ya da sola eğil',a:O.PZ.duz,b:O.PZ.direL,efekt:'↶',sonuc:'Bakış yönün değişir'},
        {tr:klinik?'Dosyanın yanında kıpırdamadan dur':'Parlayan sigorta kutusuna yaklaş',a:O.PZ.duz,b:O.PZ.duz,efekt:klinik?'▤':'⊡',
          sonuc:klinik?'Sayı tamamlandığında danışmaya dön':'Üçü tamamlandığında acil çıkışı bul'}
      ],
      kur() {
        grup=new THREE.Group();grup.visible=false;O.sahne.add(grup);
        const yuz=malzemeler(O,klinik);
        for(let i=0;i<(iki?2:1);i++){
          const v=mekanKur(O,plan,yuz);v.grup.position.x=i*58;grup.add(v.grup);
          sahne.push(v); kam.push({poz:new THREE.Vector3(),bak:new THREE.Vector3()});
        }
      },
      ac() {
        grup.visible=true;O.zeminGoster(false);O.oyuncular().forEach(x=>{x.kok.visible=false;});
        sonKur=false; sonYazi='\0';ks=sahne.map(()=>korkuDurum(plan,O.Z().kolay,O.Z().zor));O.fov(69);O.kamHiz(12);
        goruntu();yaz();
      },
      kapat(){grup.visible=false;O.zeminGoster(true);O.oyuncular().forEach(x=>{x.kok.visible=true;});O.tehlike(0);O.sureBar(null);O.kamHiz(4);},
      bekle(){goruntu();},tus(){},dokun(){},
      poz(P,dt){if(!ks.length)return;(iki?O.ikiP():[P]).forEach((H,i)=>poz(ks[i],H,dt||.033));},
      guncelle(dt){
        if(sonKur)return 0;
        ks.forEach((s,i)=>{
          if(s.son)return;
          s.isikT=(s.isikT||0)-dt;
          korkuAdim(plan,s,dt,...kumanda(s,i,dt));
          if(s.olay==='adim'&&(!iki||i===0))O.cal('adim',klinik?.19+s.gurultu*.16:.22,.76);
          if(s.olay==='bul'){O.cal('kapiAc',.42,1.1);s.gurultu=kis(s.gurultu+.4,0,1);}
          if(s.olay==='yakalandi'){O.cal('duvarCarp',.42,.72);if(!iki)O.sarsinti(.13);}
        });
        O.tehlike(!iki?Math.max(0,(ks[0].gec-3.85)*1.3):0);
        goruntu();yaz();
        const k=ks.findIndex(s=>s.son==='cikis');
        if(k>=0)bitir(k);
        else if(ks.every(s=>s.son))bitir(!iki?0:ks[0].top===ks[1].top?-1:ks[0].top>ks[1].top?0:1);
        return 0;
      },
      onizle(){this.ac();},
    };
  }
  // Karanlık Labirent 1P labirent.js'te (görevli bölüm); burada 2P Labirent Yarışı ve hastane.
  return [oyun(false,true),oyun(true,false),oyun(true,true)];
}
