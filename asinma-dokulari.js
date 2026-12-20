// Paylaşılan, yalnız çağıran sahne tarafından etkinleştirilen yüzey aşınması.
// sRGB renk + doğrusal yükseklik (R) / pürüzlülük (G): iki küçük, döşenebilir doku.
const BOY = 256;
const tarifler = {
  denizCelik: { seed: 8459, base: [221,232,234], stain: [117,118,106], edge: [170,133,101], core: [119,84,62], wear: [254,248,227], limit:.64, rough: 178, type: 0 },
  tankGovde: { seed: 7129, base: [224,223,205], stain: [127,112,91], edge: [177,139,103], core: [93,84,64], wear: [255,247,218], limit:.57, rough: 191, type: 1 },
  tankPalet: { seed: 1151, base: [175,172,152], stain: [137,114,84], edge: [198,170,123], core: [116,87,57], wear: [242,231,192], limit:.52, rough: 210, type: 2 },
  tankTas: { seed: 637, base: [225,221,204], stain: [157,151,132], edge: [153,151,136], core: [117,111,99], wear: [248,243,223], limit:.58, rough: 225, type: 3 },
  sehirCephe: { seed: 39341, base: [249,245,236], stain: [211,204,192], edge: [221,213,200], core: [183,178,166], wear: [249,246,230], limit:.72, rough: 234, type: 4 },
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
    const fleck=(grit-.5)*10+(grain-.5)*5;
    for(let c=0;c<3;c++){
      let a=mix(t.base[c]+fleck,t.stain[c]+fleck,clamp(stain+akinti));
      a=mix(a,t.edge[c]+fleck,rim*.82);
      a=mix(a,t.core[c]+fleck,chip*.91);
      color[i+c]=mix(a,t.wear[c]+fleck,clamp(cut*(1-chip*.6)+salt));
    }
    const relief=128+(mid-.5)*(t.type===3?51:17)+(grit-.5)*17+(grain-.5)*9-rim*10-chip*24-cut*15;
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
