// Salon ve parkur yüzeyleri. Renk, yükseklik ve pürüz ayrı; tüm oyunlar aynı doku havuzunu kullanır.
const TUR = {
  metal: { seed: 81, ph: 0, temp: [246,246,245], rough: .48, gum: .14, bump: .012, metal: .42 },
  boya:  { seed: 14, ph: 1, temp: [250,248,244], rough: .56, gum: .19, bump: .009, metal: .12 },
  beton: { seed: 59, ph: 2, temp: [235,230,219], rough: .93, gum: .55, bump: .022, metal: 0 },
  kaucuk:{ seed: 78, ph: 3, temp: [226,225,222], rough: .85, gum: .31, bump: .012, metal: 0 },
  dokuma:{ seed: 29, ph: 4, temp: [245,243,238], rough: .97, gum: .25, bump: .016, metal: 0 },
  ceviz: { seed: 25, ph: 5, temp: [245,238,227], rough: .59, gum: .28, bump: .012, metal: 0 },
  kabuk: { seed: 96, ph: 6, temp: [250,245,231], rough: .87, gum: .37, bump: .009, metal: 0 },
  cam:   { seed: 72, ph: 0, temp: [252,252,251], rough: .29, gum: .055, bump: .003, metal: .10 },
};
const cache = new WeakMap();
const cut = (a,b,t) => Math.min(b,Math.max(a,t));
const interp = (a,b,t) => a+(b-a)*t;
const rng = s => () => (s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296;

export function sporHaritalari(O, tur) {
  let set=cache.get(O); if(!set)cache.set(O,set=new Map());
  if(set.has(tur))return set.get(tur);
  const spec=TUR[tur]; if(!spec)throw new RangeError("Bilinmeyen spor yüzeyi: "+tur);
  const n=128,g=32,r=rng(spec.seed);
  const rast=new Float32Array(n*n), hucre=new Float32Array(g*g);
  for(let i=0;i<rast.length;i++)rast[i]=r();
  for(let i=0;i<hucre.length;i++)hucre[i]=r();
  const d=(x,y,or)=>{
    const f=x*or/n, h=y*or/n, a=Math.floor(f), b=Math.floor(h);
    const u=f-a, v=h-b, u2=u*u*(3-2*u), v2=v*v*(3-2*v);
    const get=(i,j)=>hucre[(j%or)*g+i%or];
    return interp(interp(get(a,b),get(a+1,b),u2),interp(get(a,b+1),get(a+1,b+1),u2),v2);
  };
  const sin=Math.sin, tau=Math.PI*2;
  const ar=Array.from({length:n*n},(_,i)=>{
    const x=i%n,y=(i/n)|0;
    const kusur=.58*d(x,y,5)+.31*d(x,y,13)+.11*d(x,y,27)-.5;
    const tane=rast[i]-.5;
    let desen=0;
    if(spec.ph===0)desen=sin(y*tau*26/n+0.11*sin(x*tau/n))*.14+tane*.16; // fırçalanmış çizgiler
    if(spec.ph===2)desen=(Math.max(0,tane-.15)*.48-Math.max(0,-tane-.39)*.75); // beton gözenek
    if(spec.ph===3)desen=.19*sin(x*tau*12/n)*sin(y*tau*12/n)+tane*.18; // kalıp yüzeyi
    if(spec.ph===4)desen=.24*(sin(x*tau*20/n)*.5+sin(y*tau*24/n+x*tau*20/n)*.36); // lif
    if(spec.ph===5)desen=.22*sin(tau*(y*13/n+0.4*sin(x*tau/n+y*tau/n)))+tane*.1; // kaplama damarları
    if(spec.ph===6)desen=tane*.12+(d(x,y,29)>.79?.22:0); // doğal kabuk kireci
    const ton=1+(kusur+desen*.43)*spec.gum-tane*.05;
    return [spec.temp[0]*ton,spec.temp[1]*ton,spec.temp[2]*ton,
      cut(0,255,123+desen*92+kusur*63+tane*10),cut(2,255,219+kusur*20+desen*30+tane*10)];
  });
  const ciz=kanal=>O.dokuYap(n,n,(ctx,w,h)=>{
    const im=ctx.createImageData(w,h);
    ar.forEach(([r,g,b,hi,rough],i)=>{
      if(kanal){im.data[i*4]=hi;im.data[i*4+1]=rough;im.data[i*4+2]=0;}
      else{im.data[i*4]=r;im.data[i*4+1]=g;im.data[i*4+2]=b;}
      im.data[i*4+3]=255;
    });
    ctx.putImageData(im,0,0);
  });
  const renk=ciz(0), fizik=ciz(1);
  fizik.colorSpace=O.THREE.NoColorSpace;
  O.kaliteDokuKaydet?.(renk); O.kaliteDokuKaydet?.(fizik);
  const a={renk,fizik};set.set(tur,a);return a;
}

export function sporMat(O,tur,ayar={}) {
  const t=TUR[tur], {renk,fizik}=sporHaritalari(O,tur);
  return new O.THREE.MeshStandardMaterial({vertexColors:true,map:renk,bumpMap:fizik,roughnessMap:fizik,
    roughness:t.rough,metalness:t.metal,bumpScale:t.bump,envMapIntensity:.23,...ayar});
}

// Birleştirilmiş mutlak UV'leri dünya ölçeğinde koru. Hareketli parçalar için yerel koordinat kullan.
export function sporAg(O,parca,tur,ayar={},golge=true) {
  const o=new O.THREE.Mesh(O.birlestir(parca,true),sporMat(O,tur,ayar));
  o.castShadow=golge;o.receiveShadow=true;return o;
}

// Büyük arka plan kütlesinde aynı aşınmış taş şekli. Ölçek/dönüş sahneye ait; süreksiz faset yok.
export function sporKayalik(O, adet=24, yuk=16) {
  const g=new O.THREE.SphereGeometry(1,adet,yuk);
  O.N.puruzle(g,[[.19,3],[.067,8],[.028,17]]);
  const pos=g.attributes.position;
  for(let j=0;j<pos.count;j++){
    const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j);
    const basamak=1+.066*Math.sin(19*y+1.6*x+.52*z)+.083*Math.sin(5*y+z);
    pos.setXYZ(j,x*basamak,y,z*basamak);
  }
  g.computeVertexNormals();
  return O.N.tonla(g,(x,y,z,_nx,ny)=>{
    const q=.71+.18*Math.max(0,ny)+.10*O.N.gurultu(x,y,z)+.045*Math.sin(17*y+2.1*z);
    return [q*1.04,q,q*.93];
  });
}
