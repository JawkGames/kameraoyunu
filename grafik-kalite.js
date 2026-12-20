// Gerçek çizim aralığını örnekler. Simülasyonun dt sınırı/oyun hızı bundan bağımsızdır.
export function kareButcesiKur({ enIyi = 0, enDusuk = 3 } = {}) {
  let sure, kare, gec, dusuk, iyi, bekle;
  function sifirla(ara = 0) {
    sure = kare = gec = dusuk = iyi = 0;
    bekle = ara;
  }
  sifirla();
  function olc(dt, kademe, etkin = true) {
    if (!etkin) { sifirla(); return kademe; }
    if (!Number.isFinite(dt) || dt <= 0) return kademe;
    const ornek = Math.min(dt, .5); // yalnız bir uzun takılma tüm pencereye hükmetmesin
    if (bekle > 0) { bekle -= ornek; return kademe; }
    sure += ornek;
    kare++;
    if (ornek > .0345) gec++;
    if (sure < 1.2) return kademe;
    const fps = kare / sure, gecPayi = gec / kare;
    sure = kare = gec = 0;
    dusuk = fps < 31 && gecPayi > .32 ? dusuk + 1 : 0;
    iyi = fps >= 55 && gecPayi < .025 ? iyi + 1 : 0;
    if (kademe < enDusuk && (dusuk >= 2 || (fps < 25 && gecPayi > .68))) {
      const adim = fps < 23 ? 2 : 1;
      sifirla(.8);
      return Math.min(enDusuk, kademe + adim);
    }
    if (kademe > enIyi && iyi >= 8) {
      sifirla(2.4);
      return kademe - 1;
    }
    return kademe;
  }
  return { olc, sifirla };
}

// Prosedürel DataTexture (pist PBR): Canvas kaynağı değildir. Renk lineer uzayda filtrelenir,
// normal vektörleri boyut küçüldükten sonra normalize edilir, roughness dokunulmadan ortalanır.
const SRGB_TABLO=Float32Array.from({length:256},(_,i)=>{
  const x=i/255;return x<=.04045 ? x/12.92 : ((x+.055)/1.055)**2.4;
});
const kodla=x=>255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055);
export function veriDokuKucult(kaynak,en,boy,{srgb=false,normal=false}={}) {
  const {data,width:w,height:h}=kaynak;
  if(!(data instanceof Uint8Array || data instanceof Uint8ClampedArray) || data.length!==w*h*4) return kaynak;
  const yeni=new Uint8Array(en*boy*4);
  for(let y=0,i=0;y<boy;y++) for(let x=0;x<en;x++,i+=4){
    const x0=Math.floor(x*w/en),x1=Math.floor((x+1)*w/en);
    const y0=Math.floor(y*h/boy),y1=Math.floor((y+1)*h/boy);
    const n=(x1-x0)*(y1-y0);let r=0,g=0,b=0,a=0;
    for(let v=y0;v<y1;v++)for(let u=x0;u<x1;u++){
      const s=(v*w+u)*4;
      r+=srgb?SRGB_TABLO[data[s]]:data[s];
      g+=srgb?SRGB_TABLO[data[s+1]]:data[s+1];
      b+=srgb?SRGB_TABLO[data[s+2]]:data[s+2];
      a+=data[s+3];
    }
    if(normal){
      const nx=2*r/(n*255)-1,ny=2*g/(n*255)-1,nz=2*b/(n*255)-1;
      const mag=Math.hypot(nx,ny,nz);
      r=(mag<.0001?.5:(nx/mag*.5+.5))*255;
      g=(mag<.0001?.5:(ny/mag*.5+.5))*255;
      b=(mag<.0001?1:(nz/mag*.5+.5))*255;
    }else{
      r=srgb?kodla(r/n):r/n;g=srgb?kodla(g/n):g/n;b=srgb?kodla(b/n):b/n;
    }
    yeni[i]=Math.round(r);yeni[i+1]=Math.round(g);yeni[i+2]=Math.round(b);yeni[i+3]=Math.round(a/n);
  }
  return {data:yeni,width:en,height:boy};
}

// Yalnız opt-in prosedürel çevre haritalarını küçült. Atlaslar, HUD, HDR ve fizik kuralları etkilenmez.
export function dokuButcesiKur(yuzeyOlcekle) {
  const dokular = new Map();
  let kademe = 0;
  const carpan = [1, 1, .5, .25];
  function uygula(doku, kayit) {
    const oran = carpan[kademe];
    if (kayit.oran === oran) return;
    const tam = kayit.tam;
    if(!kayit.surumler.has(oran)){
      const en=Math.max(1,Math.round(tam.width*oran)),boy=Math.max(1,Math.round(tam.height*oran));
      kayit.surumler.set(oran,doku.isDataTexture
        ?veriDokuKucult(tam,en,boy,{srgb:doku.colorSpace==="srgb",normal:doku.userData?.normalHaritasi===true})
        :yuzeyOlcekle(tam,en,boy));
    }
    const sonraki = kayit.surumler.get(oran);
    if (sonraki !== doku.image) {
      // r160 aynı GPU nesnesinin boyutu değiştirilemez; bir sonraki çizim yüklemeyi yeniden yapar.
      doku.dispose();
      doku.image = sonraki;
      doku.needsUpdate = true;
    }
    kayit.oran = oran;
  }
  function kaydet(doku) {
    if (!doku?.image?.width || !doku?.image?.height) return doku;
    if (!dokular.has(doku)) dokular.set(doku, { tam: doku.image, surumler: new Map([[1,doku.image]]), oran: 1 });
    uygula(doku, dokular.get(doku));
    return doku;
  }
  function ayarla(yeni) {
    kademe = yeni;
    for (const [doku,kayit] of dokular) uygula(doku,kayit);
  }
  return { kaydet, ayarla };
}
