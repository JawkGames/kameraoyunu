// Kapaklardaki şehir çevre yolu. Ortak yarış 1P/2P dekoru; çarpışma yok.
export default function sehirPistiKur(O,C){
  const {THREE,p,birlestir,PI}=O, B=78;
  let ofisDoku, camgob;
  const rnd=(n)=>((Math.imul(n+7181,2654435761)>>>0)%65521)/65521;
  function ofisMalzeme(){
    if(camgob) return camgob;
    ofisDoku=O.dokuYap(256,256,(ctx,w,h)=>{
      const pan=32,kat=32;
      for(let y=0;y<8;y++)for(let x=0;x<8;x++){
        const f=rnd(y*37+x*33),a=x*pan,b=y*kat;
        ctx.fillStyle="#55606a";ctx.fillRect(a,b,pan,kat);
        ctx.fillStyle="#252f38";ctx.fillRect(a+2,b+2,pan-4,kat-6);
        ctx.fillStyle=f>.81?"#af9977":f>.52?"#566c7e":"#344755";ctx.fillRect(a+3,b+4,pan-6,kat-10);
        ctx.fillStyle=f>.81?"#d3bb90":"#668397";ctx.fillRect(a+4,b+5,pan-8,Math.floor(3+f*4));
        if(f>.81){ctx.fillStyle="#625747";ctx.fillRect(a+7,b+13,2,10);ctx.fillRect(a+18,b+13,2,10);}
        ctx.fillStyle="#28343f";ctx.fillRect(a+3,b+23,pan-6,2);
      }
    });
    O.kaliteDokuKaydet?.(ofisDoku);
    camgob=new THREE.MeshStandardMaterial({vertexColors:true,map:ofisDoku,
      emissive:0x9aaec0,emissiveMap:ofisDoku,emissiveIntensity:.28,metalness:.22,roughness:.64,envMapIntensity:.31});
    return camgob;
  }
  function camKuleYap(g,l,w,h,d){
    const geo=new THREE.BoxGeometry(w,h,d);
    const uv=geo.attributes.uv;
    // Sabit pencere ölçeği: yüksek gökdelende cam tek kareye esnemez.
    for(let f=0;f<6;f++)for(let j=0;j<4;j++){
      const i=f*4+j;
      uv.setXY(i,uv.getX(i)*Math.max(1,Math.round((f<2?d:w)/12)),uv.getY(i)*Math.max(1,Math.round(h/18)));
    }
    // Doku yalnız cephelere ait. Çatı ve temel ayrı kaplama.
    const idx=Array.from(geo.index.array).filter((_,i)=>i<12||i>=24);
    geo.clearGroups();geo.setIndex(idx);l.push(p(geo,0xffffff));
  }
  function ekle(grup,yari,motor){
    const x=yari+.94, kutu=C.kutu, beton=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,envMapIntensity:.19});
    O.triplanarPbrUygula?.(beton,{olcek:.57,ton:.18,puruz:.22,kabarti:.024,ao:.17,anahtar:"otoyolBeton"});
    const kopru=C.kayanSerit(l=>{
      for(let z=-72;z<=0;z+=8){
        for(const side of [-1,1]){
          const a=x*side;
          kutu(l,0x706c65,a,.30,z,.54,.59,7.98);
          kutu(l,0x9a9b93,a,.64,z,.49,.13,7.98);
          kutu(l,0x59656b,a,.98,z,.09,.084,7.98);
          kutu(l,0x565d60,a,.80,z,.11,.459,.11);
          if(!motor&&side>0){
            kutu(l,0x737773,a+.23,1.88,z,.17,2.44,7.94);
            for(const y of [1.34,1.95,2.65])kutu(l,0x4c5354,a+.13,y,z,.06,.06,7.92);
            kutu(l,0x585b56,a+.13,1.87,z+3.89,.09,2.50,.17);
          }else if(motor&&z%16===0){
            kutu(l,0x564d48,a-side*.28,.40,z,.058,.228,2.68);
            for(let k=0;k<3;k++)kutu(l,0xa47761,a-side*.321,.40,z-.83+k*.833,.025,.20,.33,PI/36);
          }
        }
        if(z%24===0){
          const a= -x-1.17;
          C.boruL(l,0x68747c,a,0,z,a,6.35,z,.077);
          C.boruL(l,0x69757b,a,6.35,z,a+1.55,6.42,z,.053);
          kutu(l,0xaaa38b,a+1.55,6.38,z,.34,.115,.56);
        }
      }
      if(!motor){
        for(const z of [-68,-39,-11]){
          const a= -x-3.21;
          kutu(l,0x62696a,a,5.55,z,4.4,.57,27.8);
          kutu(l,0x444f59,a+1.7,5.12,z,.36,.53,27.8);
          kutu(l,0x858680,a,2.51,z,.58,5.0,.99);
          kutu(l,0x747b7d,a+2.07,6.24,z,.28,1.0,27.8);
        }
      }
    },80,beton,40);
    grup.add(kopru.g);
    const binalar=new THREE.Group();
    const kuleDizi=[[0,13,16,8,11],[12,19,24,9,12],[27,12,30,10,10],
      [41,18,36,10,13],[56,24,20,10,11],[69,16,41,11,12]];
    for(const side of [-1,1]){
      // Uzak binalar yavaş akarak yakındaki korkulukların parallax'ını vurgular.
      const l=[], kabuk=[];
      for(const [iz,of,h,w,d] of kuleDizi){
        const xx=side*(x+of+9*rnd(iz+(side+1)*15)),zz=-iz;
        const hw=h*(.74+rnd(iz+side*7)*.48),parca=[];
        camKuleYap(binalar,parca,w,hw,d);
        parca[0].x=xx;parca[0].y=hw*.5;parca[0].z=zz;
        l.push(parca[0]);
        kutu(kabuk,0x5c6162,xx,hw-.06,zz,w+.13,.145,d+.12);
        kutu(kabuk,0x4d555b,xx+w*.10,hw+.41,zz+d*.1,w*.36,.87,d*.37);
      }
      const geo=birlestir(l,true), kap=birlestir(kabuk);
      for(const dz of [12,-B+12,-2*B+12,-3*B+12]){
        const t=new THREE.Mesh(geo,ofisMalzeme()), k=new THREE.Mesh(kap,beton);
        t.position.z=k.position.z=dz; binalar.add(t,k);
      }
    }
    grup.add(binalar);
    let mesafe=0;
    return {sifirla(){mesafe=0;binalar.position.z=0;kopru.sifirla();},
      uzakKaydir(adim){mesafe=(mesafe+adim*.41)%B;binalar.position.z=mesafe;}};
  }
  return {ekle};
}
