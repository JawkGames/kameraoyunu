// Paylaşılan, yalnız çağıran sahne tarafından etkinleştirilen yüzey aşınması.
// sRGB renk + doğrusal yükseklik (R) / pürüzlülük (G): iki küçük, döşenebilir doku.
const BOY = 256;
const tarifler = {
  denizCelik: { seed: 8459, base: [221,232,234], stain: [117,118,106], edge: [170,133,101], core: [119,84,62], wear: [254,248,227], limit:.64, rough: 178, type: 0 },
  tankGovde: { seed: 7129, base: [224,223,205], stain: [127,112,91], edge: [177,139,103], core: [93,84,64], wear: [255,247,218], limit:.57, rough: 191, type: 1 },
  tankPalet: { seed: 1151, base: [175,172,152], stain: [137,114,84], edge: [198,170,123], core: [116,87,57], wear: [242,231,192], limit:.52, rough: 210, type: 2 },
  tankTas: { seed: 637, base: [225,221,204], stain: [157,151,132], edge: [153,151,136], core: [117,111,99], wear: [248,243,223], limit:.58, rough: 225, type: 3 },
  patikaOdun: { seed: 22037, base: [228,220,200], stain: [162,148,122], edge: [179,164,137], core: [137,112,78], wear: [246,232,198], limit:.68, rough: 228, type: 8 },
  sehirCephe: { seed: 39341, base: [249,245,236], stain: [211,204,192], edge: [221,213,200], core: [183,178,166], wear: [249,246,230], limit:.72, rough: 234, type: 4 },
  pistAsfalt: { seed: 51823, base: [74,77,82], stain: [52,54,58], edge: [92,94,98], core: [44,45,48], wear: [110,113,118], limit:.66, rough: 214, type: 5 },
  pistBeton: { seed: 28109, base: [176,172,165], stain: [132,128,120], edge: [152,148,140], core: [112,108,101], wear: [194,190,183], limit:.68, rough: 222, type: 6 },
  servisCelik: { seed: 64217, base: [62,67,74], stain: [46,49,54], edge: [128,96,74], core: [156,162,168], wear: [182,186,192], limit:.76, rough: 148, type: 7 },
  kaucukLastik: { seed: 41077, base: [34,36,40], stain: [52,50,47], edge: [62,61,58], core: [22,23,26], wear: [78,76,72], limit:.74, rough: 224, type: 9 },
  fircaMetal: { seed: 73121, base: [176,181,188], stain: [126,132,140], edge: [204,208,214], core: [96,102,110], wear: [222,226,232], limit:.78, rough: 108, type: 10 },
  toprakCakil: { seed: 55103, base: [118,104,84], stain: [78,68,54], edge: [148,136,116], core: [64,56,46], wear: [164,154,136], limit:.66, rough: 234, type: 11 },
  duvarTugla: { seed: 31991, base: [142,134,124], stain: [98,92,84], edge: [164,158,148], core: [76,72,66], wear: [180,174,164], limit:.70, rough: 226, type: 12 },
  ahsapPlaka: { seed: 47219, base: [128,96,68], stain: [84,62,42], edge: [152,118,86], core: [62,46,32], wear: [166,136,104], limit:.72, rough: 204, type: 13 },
};
const clamp = n => Math.max(0, Math.min(1,n));
const mix = (a,b,f) => a + (b-a)*f;
const smooth = (a,b,x) => { const t = clamp((x-a)/(b-a)); return t*t*(3-2*t); };
const wrap = (x,p) => ((x % p)+p)%p;
function hash(x,y,s) {
  let h = Math.imul(x+1, 374761393) ^ Math.imul(y+5,668265263) ^ Math.imul(s, 1442695041);
  h = Math.imul(h ^ h >>> 13, 1274126177);
  return ((h ^ h >>> 16) >>> 0) / 4294967295;
}
function noise(x,y,px,py,s) {
  x*=px; y*=py;
  const ix=Math.floor(x), iy=Math.floor(y);
  const u=smooth(0,1,x-ix), v=smooth(0,1,y-iy);
  const a=wrap(ix,px), b=wrap(ix+1,px), c=wrap(iy,py), d=wrap(iy+1,py);
  return mix(mix(hash(a,c,s),hash(b,c,s),u),mix(hash(a,d,s),hash(b,d,s),u),v);
}

export function asinmaPikselleri(tur) {
  const t=tarifler[tur];
  if(!t) throw new RangeError('Bilinmeyen yüzey: '+tur);
  const color=new Uint8ClampedArray(BOY*BOY*4), data=new Uint8ClampedArray(color.length);
  for(let y=0,i=0;y<BOY;y++) for(let x=0;x<BOY;x++,i+=4) {
    const u=(x+.5)/BOY, v=(y+.5)/BOY, s=t.seed;
    const coarse=noise(u,v,5,4,s), mid=noise(u,v,12,13,s+1), grit=noise(u,v,37,41,s+3);
    const grain=hash(x,y,s+8);
    const streak=noise(u+(mid-.5)*.027,v,39,7,s+5);
    const warp=noise(u+(grit-.5)*.035,v+(mid-.5)*.08,14,10,s+9);
    const flake=coarse*.42+warp*.40+grit*.18;
    const wetness=t.type===0 ? .23 : t.type===2 ? .77 : t.type===4 ? .26 : .45;
    const stain=clamp(smooth(.36,.83,coarse*.49+mid*.20+streak*.31)*(.49+wetness) + (mid-.5)*.10);
    const rim=smooth(t.limit-.027,t.limit+.028,flake);
    const chip=smooth(t.limit+.013,t.limit+.067,flake);
    const scratch=noise(u+.05*Math.sin(6.2831853*v),v,7,89,s+13);
    const cut=smooth(.82,.96,scratch)*smooth(.40,.79,mid)*(.42+grit*.32);
    const salt=t.type===0 ? smooth(.55,.87,mid*.40+streak*.38+grit*.22)*smooth(.26,.74,1-coarse)*.44 : 0;
    // Dış cephede yağmur akıntısı düşey ilerler. Renk farkı tortudan gelir, gölge dokuda yok.
    const akinti=t.type===4?smooth(.50,.83,streak*.58+mid*.26+coarse*.16)*.16:0;
    const lif=t.type===8 ? (noise(u+(mid-.5)*.049,v,13,88,s+17)-.5)*18 + (streak-.5)*26 : 0;
    const fleck=(grit-.5)*10+(grain-.5)*5+lif;
    for(let c=0;c<3;c++){
      let a=mix(t.base[c]+fleck,t.stain[c]+fleck,clamp(stain+akinti));
      a=mix(a,t.edge[c]+fleck,rim*.82);
      a=mix(a,t.core[c]+fleck,chip*.91);
      color[i+c]=mix(a,t.wear[c]+fleck,clamp(cut*(1-chip*.6)+salt));
    }
    const relief=128+lif*.31+(mid-.5)*(t.type===3?51:17)+(grit-.5)*17+(grain-.5)*9-rim*10-chip*24-cut*15;
    data[i]=relief; data[i+1]=t.rough+stain*31+chip*22+(grit-.5)*13-cut*17;
    data[i+2]=0; color[i+3]=data[i+3]=255;
  }
  return {color,data,boy:BOY};
}

const cache=new WeakMap();
export function yuzeyDokulari(THREE, tur, tekrar=1) {
  let textures=cache.get(THREE);
  if(!textures) { textures=new Map(); cache.set(THREE,textures); }
  const key=tur+'|'+tekrar;
  if(textures.has(key)) return textures.get(key);
  const {color,data,boy}=asinmaPikselleri(tur);
  const tex=(p, srgb=false)=>{
    const t=new THREE.DataTexture(new Uint8Array(p.buffer),boy,boy);
    t.name=tur+(srgb?' · renk':' · yükseklik & pürüz');
    if(srgb) t.colorSpace=THREE.SRGBColorSpace;
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.minFilter=THREE.LinearMipmapLinearFilter; t.magFilter=THREE.LinearFilter;
    t.generateMipmaps=true; t.anisotropy=4; t.repeat.set(tekrar,tekrar); t.needsUpdate=true;
    return t;
  };
  const map=tex(color,true), fizik=tex(data);
  const sonuc={map,roughnessMap:fizik,bumpMap:fizik};
  textures.set(key,sonuc);
  return sonuc;
}

// Hizalı, dikişsiz PBR seti: sRGB albedo, tangent-space OpenGL +Y normal, doğrusal roughness ve gerekirse metalness.
const pbrCache=new WeakMap();
export function pbrSeti(THREE, tur, tekrarX=1, tekrarY=tekrarX) {
  let textures=pbrCache.get(THREE);
  if(!textures){ textures=new Map(); pbrCache.set(THREE,textures); }
  const key=tur+'|'+tekrarX+'|'+tekrarY;
  if(textures.has(key)) return textures.get(key);
  const t=tarifler[tur];
  if(!t) throw new RangeError('Bilinmeyen PBR yüzeyi: '+tur);
  const N=BOY, albedo=new Uint8ClampedArray(N*N*4), rough=new Uint8ClampedArray(N*N*4), metal=new Uint8ClampedArray(N*N*4), height=new Float32Array(N*N);
  const hasMetal = t.type === 7 || t.type === 10;
  for(let y=0,p=0,i=0;y<N;y++) for(let x=0;x<N;x++,p++,i+=4) {
    const u=(x+.5)/N, v=(y+.5)/N, s=t.seed;
    const coarse=noise(u,v,4,4,s), mid=noise(u,v,12,12,s+1), fine=noise(u,v,32,32,s+3), grit=noise(u,v,64,64,s+7);
    const grain=hash(x,y,s+11);
    const chipNoise=noise(u+(fine-.5)*.02,v+(mid-.5)*.02,10,10,s+13);
    const wearBand=noise(u,v,2,8,s+17);
    if(t.type===5) {
      // pistAsfalt: sıkı 2-6mm bazalt agregası + silik lastik izi lekesi
      const agg=fine*.5+grit*.35+grain*.15;
      const stone=smooth(.52,.82,agg);
      const rubber=smooth(.42,.78,coarse*.55+wearBand*.25+mid*.20)*.34;
      const flecks=(grain-.5)*14+(grit-.5)*12;
      for(let c=0;c<3;c++){
        let col=mix(t.base[c],t.wear[c],stone*.42)+flecks;
        col=mix(col,t.core[c],rubber);
        albedo[i+c]=col;
      }
      height[p]=agg*.75+mid*.25-rubber*.18;
      const r=clamp((t.rough/255)+((agg-.5)*.09)-rubber*.14+(coarse-.5)*.06);
      rough[i]=rough[i+1]=rough[i+2]=Math.round(r*255);
    } else if(t.type===6) {
      // pistBeton: kalıp izi, ince gözenek, mineral tortusu
      const streak=noise(u,v,18,5,s+5);
      const stain=smooth(.40,.84,coarse*.5+streak*.3+mid*.2)*.48;
      const pore=smooth(.78,.95,fine*.6+grit*.4)*.28;
      const joint=Math.min(u,1-u)<.012||Math.min(v,1-v)<.012 ? 0.22 : 0;
      const fleck=(grain-.5)*8+(grit-.5)*8;
      for(let c=0;c<3;c++){
        let col=mix(t.base[c],t.stain[c],clamp(stain+pore*.6+joint))+fleck;
        albedo[i+c]=col;
      }
      height[p]=(mid-.5)*.4+(fine-.5)*.3-pore*.5-joint*.7;
      const r=clamp((t.rough/255)+stain*.08+pore*.1+(grit-.5)*.06);
      rough[i]=rough[i+1]=rough[i+2]=Math.round(r*255);
    } else if(t.type===7) {
      // servisCelik: toz boyalı antrasit çelik, mikro pütür, seyrek açık metal sıyrık ve pas beneği
      const scuff=smooth(.81,.95,chipNoise*.65+fine*.35)*smooth(.45,.8,mid);
      const rust=smooth(.86,.97,noise(u,v,16,16,s+23))*smooth(.5,.85,coarse)*.55;
      const dimple=(grit-.5)*.5+(grain-.5)*.25;
      for(let c=0;c<3;c++){
        let col=mix(t.base[c],t.stain[c],coarse*.35)+dimple*10;
        col=mix(col,t.edge[c],rust);
        col=mix(col,t.core[c],scuff*.88);
        albedo[i+c]=col;
      }
      height[p]=dimple*.25-scuff*.28-rust*.16;
      const r=clamp((t.rough/255)+rust*.28-scuff*.26+(mid-.5)*.08);
      rough[i]=rough[i+1]=rough[i+2]=Math.round(r*255);
      const mVal=Math.round(clamp(scuff*.92)*255);
      metal[i]=metal[i+1]=metal[i+2]=mVal;
    } else if(t.type===9) {
      // kaucukLastik: kauçuk mikro dokusu, ince sırt kanalları ve tozlu aşınma
      const groove=Math.sin((u*12+Math.abs(v-.5)*2.4)*Math.PI*2);
      const rib=smooth(-.25,.35,groove);
      const dust=smooth(.55,.88,coarse*.5+mid*.3+fine*.2)*.35;
      const micro=(grit-.5)*8+(grain-.5)*5;
      for(let c=0;c<3;c++){
        let col=mix(t.core[c],t.base[c],rib*.75+.25)+micro;
        col=mix(col,t.stain[c],dust);
        albedo[i+c]=col;
      }
      height[p]=rib*.55+(grit-.5)*.22+(fine-.5)*.18;
      const r=clamp((t.rough/255)+dust*.08-rib*.06+(grit-.5)*.06);
      rough[i]=rough[i+1]=rough[i+2]=Math.round(r*255);
    } else if(t.type===10) {
      // fircaMetal: yönlü fırçalanmış metal, ince çizikler ve yüksek metalness
      const brush=noise(u,v,4,64,s+19)*.65+noise(u,v,8,32,s+29)*.35;
      const scratch=smooth(.86,.97,noise(u,v,24,6,s+31))*.5;
      for(let c=0;c<3;c++){
        let col=mix(t.stain[c],t.base[c],brush*.7+.25)+(grain-.5)*6;
        col=mix(col,t.wear[c],scratch);
        albedo[i+c]=col;
      }
      height[p]=(brush-.5)*.32-scratch*.25;
      const r=clamp((t.rough/255)+(brush-.5)*.16-scratch*.14+(coarse-.5)*.08);
      rough[i]=rough[i+1]=rough[i+2]=Math.round(r*255);
      const mVal=Math.round(clamp(0.86+(brush-.5)*.12)*255);
      metal[i]=metal[i+1]=metal[i+2]=mVal;
    } else if(t.type===11) {
      // toprakCakil: çakıl, toprak ve mineral taneleri
      const pebble=smooth(.58,.86,fine*.55+grit*.45);
      const damp=smooth(.45,.82,coarse*.6+mid*.4)*.45;
      const speck=(grain-.5)*14+(grit-.5)*12;
      for(let c=0;c<3;c++){
        let col=mix(t.base[c],t.stain[c],damp)+speck;
        col=mix(col,t.edge[c],pebble*.55);
        albedo[i+c]=col;
      }
      height[p]=pebble*.62+(mid-.5)*.45+(grit-.5)*.25;
      const r=clamp((t.rough/255)-damp*.14+pebble*.06+(grit-.5)*.05);
      rough[i]=rough[i+1]=rough[i+2]=Math.round(r*255);
    } else if(t.type===12) {
      // duvarTugla: yatay/düşey derzli mimari beton/tuğla bloklar
      const row=Math.floor(v*8), colIdx=Math.floor((u+(row%2)*.5)*4);
      const fu=(u+(row%2)*.5)*4-colIdx, fv=v*8-row;
      const mortar=(fu<.045||fu>.955||fv<.08||fv>.92)?1:0;
      const blockTone=hash(colIdx%4,row%8,s+37);
      const weather=smooth(.42,.85,coarse*.5+mid*.35+fine*.15)*.4;
      for(let c=0;c<3;c++){
        let col=mix(t.base[c],t.edge[c],blockTone*.55)+(grit-.5)*10;
        col=mix(col,t.stain[c],weather);
        if(mortar) col=mix(col,t.core[c],.75);
        albedo[i+c]=col;
      }
      height[p]=mortar ? -.45 : (mid-.5)*.3+(fine-.5)*.25+(blockTone-.5)*.15;
      const r=clamp((t.rough/255)+mortar*.08+weather*.06+(grit-.5)*.05);
      rough[i]=rough[i+1]=rough[i+2]=Math.round(r*255);
    } else if(t.type===13) {
      // ahsapPlaka: doğal damarlı ahşap tahtalar
      const plank=Math.floor(u*5), pu=u*5-plank;
      const seam=(pu<.035||pu>.965)?1:0;
      const ring=Math.sin((pu*14+noise(u,v,6,18,s+41)*4.2+plank*2.1)*Math.PI*2)*.5+.5;
      const tone=hash(plank,1,s+43);
      for(let c=0;c<3;c++){
        let col=mix(t.stain[c],t.base[c],ring*.55+tone*.35)+(grain-.5)*7;
        if(seam) col=mix(col,t.core[c],.82);
        albedo[i+c]=col;
      }
      height[p]=seam ? -.55 : (ring-.5)*.28+(fine-.5)*.16;
      const r=clamp((t.rough/255)+seam*.12-(ring-.5)*.09+(coarse-.5)*.08);
      rough[i]=rough[i+1]=rough[i+2]=Math.round(r*255);
    } else {
      const f=coarse*.5+mid*.3+fine*.2;
      for(let c=0;c<3;c++) albedo[i+c]=mix(t.stain[c],t.base[c],f);
      height[p]=f;
      rough[i]=rough[i+1]=rough[i+2]=t.rough;
    }
    albedo[i+3]=rough[i+3]=metal[i+3]=255;
  }
  // OpenGL +Y tangent-space normal map from seamless central differences
  const normal=new Uint8ClampedArray(N*N*4);
  const strength = t.type===5 ? 1.8 : t.type===11 ? 2.1 : t.type===12 ? 1.7 : t.type===6 ? 1.35 : t.type===9 ? 1.6 : 1.1;
  for(let y=0,i=0;y<N;y++) for(let x=0;x<N;x++,i+=4) {
    const hL=height[y*N+wrap(x-1,N)], hR=height[y*N+wrap(x+1,N)];
    const hD=height[wrap(y+1,N)*N+x], hU=height[wrap(y-1,N)*N+x];
    const nx=(hL-hR)*strength, ny=(hD-hU)*strength, nz=1;
    const inv=1/Math.hypot(nx,ny,nz);
    normal[i]=Math.round((nx*inv*.5+.5)*255);
    normal[i+1]=Math.round((ny*inv*.5+.5)*255);
    normal[i+2]=Math.round((nz*inv*.5+.5)*255);
    normal[i+3]=255;
  }
  const makeTex=(buf,name,srgb=false)=>{
    const tex=new THREE.DataTexture(new Uint8Array(buf.buffer),N,N);
    tex.name=name;
    if(buf===normal)tex.userData.normalHaritasi=true;
    if(srgb) tex.colorSpace=THREE.SRGBColorSpace;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    tex.minFilter=THREE.LinearMipmapLinearFilter; tex.magFilter=THREE.LinearFilter;
    tex.generateMipmaps=true; tex.anisotropy=4; tex.repeat.set(tekrarX,tekrarY); tex.needsUpdate=true;
    return tex;
  };
  const sonuc={
    map: makeTex(albedo, tur+' · albedo (sRGB)', true),
    normalMap: makeTex(normal, tur+' · normal (+Y)', false),
    roughnessMap: makeTex(rough, tur+' · roughness', false),
  };
  if(hasMetal) sonuc.metalnessMap = makeTex(metal, tur+' · metalness', false);
  textures.set(key,sonuc);
  return sonuc;
}

// Ortak dünya-uzayı triplanar mikro-yüzey dokusu (R: albedo/ton, G: mikro kabartı, B: pürüzlülük kırılımı)
const triCache=new WeakMap();
export function triplanarDetayDokusu(THREE) {
  if(triCache.has(THREE)) return triCache.get(THREE);
  const N=BOY, buf=new Uint8ClampedArray(N*N*4);
  for(let y=0,i=0;y<N;y++) for(let x=0;x<N;x++,i+=4) {
    const u=(x+.5)/N, v=(y+.5)/N;
    const c=noise(u,v,4,4,901), m=noise(u,v,12,12,907), f=noise(u,v,32,32,911), g=noise(u,v,64,64,919);
    const grain=hash(x,y,929);
    const albedoVar=clamp(c*.44+m*.30+f*.18+grain*.08);
    const bumpVal=clamp(m*.35+f*.40+g*.20+grain*.05);
    const roughVar=clamp(c*.52+f*.28+g*.20);
    buf[i]=Math.round(albedoVar*255);
    buf[i+1]=Math.round(bumpVal*255);
    buf[i+2]=Math.round(roughVar*255);
    buf[i+3]=255;
  }
  const tex=new THREE.DataTexture(buf,N,N);
  tex.name='triplanar · mikro detay';
  tex.colorSpace=THREE.NoColorSpace;
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.minFilter=THREE.LinearMipmapLinearFilter; tex.magFilter=THREE.LinearFilter;
  tex.generateMipmaps=true; tex.anisotropy=4; tex.needsUpdate=true;
  triCache.set(THREE,tex);
  return tex;
}
