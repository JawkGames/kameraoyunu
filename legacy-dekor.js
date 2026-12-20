// Görsel amaçlı ortak malzeme ve spor tesisi parçaları. Çarpışma ve kontrol içermiyor.
const P = {
  hali: { ton: [231,225,211], isotropik: true, puruz:.98, kabartma:.02 },
  kauçuk: { ton:[228,227,219], isotropik:true, puruz:.96, kabartma:.017 },
  ahsap: { ton:[246,229,200], isotropik:false, puruz:.57, kabartma:.018 },
  beton: { ton:[238,237,229], isotropik:true, puruz:.91, kabartma:.026 },
  boyaliCelik: { ton:[236,235,226], isotropik:true, puruz:.76, kabartma:.014 },
};
const kurulan = new WeakMap();
export function eskiSahneDekoru(O) {
  if(kurulan.has(O)) return kurulan.get(O);
  const {THREE,p,yKutu,sil,birlestir,PI}=O;
  const malzemeler=new Map(), maps=new Map();
  const hash=(x,y,n)=>{
    const v=Math.imul(x+311, 37783) ^ Math.imul(y+150, 92399) ^ Math.imul(n+1,99739);
    const w=Math.imul(v^v>>>13,0x45d9f3b); return ((w^w>>>16)>>>0)/4294967295;
  };
  function doku(tur, fizik) {
    const key=tur+":"+fizik; if(maps.has(key)) return maps.get(key);
    const ayar=P[tur];
    const t=O.dokuYap(128,128,(c,w,h)=>{
      const im=c.createImageData(w,h), a=im.data;
      for(let y=0,i=0;y<h;y++) for(let x=0;x<w;x++,i+=4) {
        const n=hash(x,y,2)-.5, p=hash(Math.floor(x/2),Math.floor(y/2),15)-.5;
        const ux=x/w*Math.PI*2, vy=y/h*Math.PI*2;
        const leke=Math.sin(ux*3+Math.sin(vy*3)*2)*Math.sin(vy*2-ux)+.45*Math.sin(vy*5+ux);
        let iz;
        if(tur==="ahsap") iz=10*Math.sin(ux*13+Math.sin(vy*2)*.6)+5*Math.sin(ux*29+Math.sin(vy)*1.35)+leke*5+n*6;
        else if(tur==="hali") iz=n*11+((x+y)%2?6:-6)+((y%4===0)?-4:2)+leke*4;
        else if(tur==="kauçuk") iz=n*19+p*17+leke*6;
        else if(tur==="beton") iz=n*12+p*14+leke*8-(p<-.39&&n<-.12?16:0);
        else iz=n*8+leke*6+((Math.abs(vy-1.06)<.08||Math.abs(vy-4.18)<.045)&&hash(Math.floor(x/7),3,30)>.72?-19:0);
        if(fizik){a[i]=126+iz*2; a[i+1]=232-iz*.45; a[i+2]=0;}
        else for(let u=0;u<3;u++) a[i+u]=ayar.ton[u]+iz;
        a[i+3]=255;
      }
      c.putImageData(im,0,0);
    },1,1);
    if(fizik) t.colorSpace=THREE.NoColorSpace;
    O.kaliteDokuKaydet?.(t); maps.set(key,t); return t;
  }
  function malzeme(tur,renk=0xffffff,kose=false) {
    const key=tur+":"+renk+":"+kose; if(malzemeler.has(key)) return malzemeler.get(key);
    const ayar=P[tur], phys=doku(tur,true);
    const mat=new THREE.MeshStandardMaterial({color:renk, vertexColors:kose,map:doku(tur,false),roughnessMap:phys,bumpMap:phys,bumpScale:ayar.kabartma,
      roughness:ayar.puruz, metalness:tur==="boyaliCelik"?.38:0,envMapIntensity:tur==="boyaliCelik"?.18:.24});
    malzemeler.set(key,mat); return mat;
  }
  const uvOnbellek=new WeakMap();
  // Standalone shared obstacles are already merged. Add planar UVs on a clone;
  // source geometry and client collision volumes remain unchanged.
  function dokuluGeo(g,karo=1.25){
    let set=uvOnbellek.get(g);
    if(!set){set=new Map();uvOnbellek.set(g,set);}
    if(set.has(karo)) return set.get(karo);
    const geo=g.clone(), pos=geo.getAttribute("position"), normal=geo.getAttribute("normal"), uv=new Float32Array(pos.count*2);
    for(let i=0;i<pos.count;i++){
      const ax=Math.abs(normal.getX(i)),ay=Math.abs(normal.getY(i)),az=Math.abs(normal.getZ(i));
      uv[i*2]=(ax>ay&&ax>az?pos.getZ(i):pos.getX(i))/karo;
      uv[i*2+1]=(ay>ax&&ay>az?pos.getZ(i):pos.getY(i))/karo;
    }
    geo.setAttribute("uv",new THREE.BufferAttribute(uv,2));
    set.set(karo,geo);return geo;
  }
  function parcali(l,tur,golge=false,karo=1.25) {
    const geo=birlestir(l,true);
    // The current merger projects 18 UV units per world unit; recover real tile size.
    const uv=geo.getAttribute("uv");
    for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)/(18*karo),uv.getY(i)/(18*karo));
    const m=new THREE.Mesh(geo,malzeme(tur,0xffffff,true)); m.castShadow=golge;m.receiveShadow=true;return m;
  }
  function yarisBitis(yari) {
    const l=[], c=[], Y=yari+0.5, H=yari>7?4.7:4.25;
    const kutu=(a,x,y,z,en,boy,der,renk,rz=0)=>a.push(p(yKutu(en,boy,der,.015),renk,x,y,z,0,0,rz));
    const kareN=Math.max(10,Math.round(yari*2.2)), kw=yari*2/kareN;
    for(let i=0;i<kareN;i++) for(let j=0;j<2;j++) kutu(c,-yari+(i+.5)*kw,.035,.35*j,kw-.011,.025,.34,(i+j)%2?0xd5d5cc:0x373835);
    for(const s of [-1,1]){
      kutu(c,s*Y,.16,0,.69,.32,.71,0x99978d);
      for(const dz of [-.23,.23]) kutu(l,s*Y,H/2,dz,.095,H,.095,0x535b62);
      for(let k=1;k<8;k++) kutu(l,s*Y,H*k/8,0,.1,.052,.54,0x868e92);
      for(let j=0;j<4;j++) kutu(l,s*Y,H*.39+j*.18,.235,.39,.083,.018,j%2===0?0xba9859:0x363839,-.22);
    }
    for(const dy of [0,.39]) for(const dz of [-.23,.23]) kutu(l,0,H+dy,dz,2*Y+.16,.085,.085,0x62686c);
    for(let i=0;i<Math.ceil(2*Y/.55);i++){
      const x=-Y+.28+i*.55;
      for(const dz of [-.23,.23]) kutu(l,x,H+.18,dz,.052,.662,.055,0x717b81,i%2?.65:-.65);
    }
    kutu(l,0,H+.03,.29,Math.min(4.65,yari),.61,.13,0x23292a);
    for(const x of [-1.6,1.6]) for(let i=0;i<3;i++) kutu(l,x+(i-1)*.115,H+.04,.367,.072,.165,.025,0xb5d0bb);
    const g=new THREE.Group(); g.add(parcali(l,"boyaliCelik",true),parcali(c,"beton",false));
    return g;
  }
  function sporArkasi(gen,z,tip="antrenman") {
    const c=[],l=[],cam=[];
    const koy=(a,x,y,z,en,boy,der,renk,rx=0)=>a.push(p(yKutu(en,boy,der,.015),renk,x,y,z,rx));
    const duvar=tip==="muzik"?0x53514a:tip==="ring"?0x434951:0x666b65;
    koy(c,0,2.9,z-.16,gen,5.8,.36,duvar);
    koy(c,0,.27,z+.035,gen,.54,.065,0x363733);
    for(let x=-gen/2+.25;x<gen/2;x+=1.9) {
      koy(l,x,2.84,z+.065,.085,5.7,.094,0x404645);
      if(tip==="muzik"||tip==="dans"){
        koy(l,x+.92,2.86,z+.092,1.53,4.15,.086,0x55564e);
        for(let i=0;i<6;i++) koy(l,x+.33+i*.23,2.87,z+.16,.076,4.01,.048,i%3===0?0x6d6758:0x626056);
      }
      if(tip==="ring") {
        for(let i=0;i<3;i++) koy(c,x+.76,.3+i*.31,z+.3+i*.4,1.72,.34,.7,(i+x)%2?0x555959:0x666969);
      } else if(tip==="antrenman") {
        koy(l,x+.93,3.94,z+.066,1.62,1.17,.11,0x353e40);
        koy(cam,x+.93,3.94,z+.127,1.48,1.01,.037,0x93aaa9);
        koy(l,x+.93,3.94,z+.16,.054,1.16,.077,0x484e4c);
        koy(l,x+.93,3.94,z+.16,1.55,.049,.077,0x484e4c);
      }
    }
    for(const y of [1.2,5.02]) koy(l,0,y,z+.1,gen,.09,.09,0x737476);
    const g=new THREE.Group();g.add(parcali(c,"beton"),parcali(l,tip==="muzik"?"ahsap":"boyaliCelik"));
    if(cam.length) g.add(parcali(cam,"boyaliCelik")); return g;
  }
  const d={malzeme,dokuluGeo,parcali,yarisBitis,sporArkasi};
  kurulan.set(O,d); return d;
}
