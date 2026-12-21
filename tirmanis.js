// Interactive Game — DAĞ TIRMANIŞI (1 kişi) ve TIRMANIŞ YARIŞI (2 kişi)
// v5.152: Elini kaldırıp KANAT GİBİ indir: tırmanıcı bir basamak yukarı ve o eli tarafına doğru biraz yana çıkar
// (sağ el: sağa doğru yukarı, sol el: sola doğru yukarı). Parmaklar doğrudan duvar yüzeyine tutunur.
// v5.166: dağa yalnız parmak uçları (hafif gömülü), diz ucu ve ayak ucu değer; gövde/etek/kafa duvardan PAY kadar uzak, eller öne uzanır.
// Taş: tırmanıcının bulunduğu yerde düşeceği çizgi yumuşakça parlar, bir süre bekler (eskisinin 2 katı), sonra düşer: yana kaçmak gerekir.
// Tırmanıcı büyük, yüzü duvara dönük; kolları oyuncunun kollarını aynen yapar, yukarı kalkan el duvarı tutar, bacaklar kendiliğinden basar.
// Zirvede siyah-beyaz damalı bitiş şeridi ve bayrağı. Yakalanırsan aşağı kayarsın. Zirveye önce ulaşan kazanır; süre bitince en yüksekte olan kazanır.
import ortakKur from "./yeniOrtak.js";
import { sporAg, sporMat } from "./spor-dokulari.js";
export default function tirmanisKur(O) {
  const K = ortakKur(O);
  const { THREE, R, PI, p, sil, kure, koni, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, koniL, ag, grupYap, camL, kayaL, bulutL, oyuncuYeni, surus, kamYeni, hud, hudSifirla, PZ } = K;
  const T = s => O.t(s);
  const AD = O.oyuncuAdlari, TEPE = 46, ADIM = 1.05, ADIM_SURE = 0.25, YAN = 1.25, KAYA = 4;
  function tasKatmani(en, yuk, der, s=22, t=17) {
    const geo=new THREE.SphereGeometry(1,s,t);
    O.N.puruzle(geo,[[.148,3.1],[.062,7.3],[.025,13.7]]);
    const pos=geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),b=1.0+.057*Math.sin(32*y+1.9*x+.7*z)+.092*Math.sin(9*y+3.1*z);
      pos.setXYZ(i,x*en*b,y*yuk,z*der*b);
    }
    geo.computeVertexNormals();
    return O.N.tonla(geo,(x,y,z,nx,ny)=>{
      const kat=0.78+.10*Math.max(0,ny)+.083*O.N.gurultu(x*1.94,y*2.36,z*2.19)+.057*Math.sin(y*38+x*4);
      return [kat*1.03,kat,kat*.94];
    });
  }
  const kayaAna=tasKatmani(1,1,1,15,11);
  const kayaMinik=tasKatmani(1,1,1,10,7);
  const kayaG=tasKatmani(.62,.57,.64);
  let kumTasiHarita;
  function kumTasiDokusu(iki){
    if(!kumTasiHarita) {
      const en=512,boy=512,tau=2*PI;
      let seed=209713;
      const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      const h=new Float32Array(en*boy), g=new Float32Array(32*32), m=new Float32Array(32*32);
      for(let i=0;i<g.length;i++){g[i]=rng();m[i]=rng();}
      const sample=(u,v,k,s)=>{
        const x=u*k, y=v*k, xi=Math.floor(x),yi=Math.floor(y),xx=x-xi,yy=y-yi;
        const xx2=xx*xx*(3-2*xx),yy2=yy*yy*(3-2*yy);
        const f=(a,b)=>s[((yi+b)%k+k)%k*32+((xi+a)%k+k)%k];
        return (f(0,0)*(1-xx2)+f(1,0)*xx2)*(1-yy2)+(f(0,1)*(1-xx2)+f(1,1)*xx2)*yy2;
      };
      const reng=new Uint8ClampedArray(en*boy*4);
      for(let y=0;y<boy;y++) for(let x=0;x<en;x++){
        const u=x/en,v=y/boy, i=y*en+x;
        const billur=sample(u,v,27,g), malz=.5*sample(u,v,4,g)+.3*sample(u,v,9,m)+.2*billur;
        const strata=v+Math.sin(u*tau)*.045+.023*Math.cos(tau*(2*u-v))+.012*Math.sin(tau*(6*u+2*v));
        const gecis = Math.sin(tau*(4*strata + .17*sample(u,v,6,m)));
        const ince = Math.sin(tau*(14*strata + .11*sample(u,v,9,g)));
        const dal=sample(u,v,8,m), zon=sample(u,v,22,g);
        const kalin=Math.pow(.5+.5*Math.sin(tau*(3*strata+.17*dal)),27);
        const kilcal=Math.pow(.5+.5*Math.cos(tau*(9*strata+.12*dal)),22);
        const dikey=Math.pow(.5+.5*Math.sin(tau*(4*u+.19*Math.cos(v*tau*2)+.22*dal)),56)*THREE.MathUtils.smoothstep(zon,.42,.83);
        const tabaka = .66+.19*gecis+.098*ince;
        const bosluk=Math.pow(Math.max(0,.76-sample(u,v,17,m)),4)*.22;
        const catlak=kalin*.22+kilcal*.10+dikey*.14;
        const c=malz-0.5;
        const k=1+tabaka*.13+c*.46+billur*.17-bosluk-catlak;
        const j=i*4;
        reng[j]=(137+c*24+ince*3)*k;
        reng[j+1]=(125+c*19+ince*2)*k;
        reng[j+2]=(107+c*17+ince*2)*k;
        reng[j+3]=255;
        h[i]=.58*malz+.07*gecis+.042*ince-bosluk-catlak*.71;
      }
      const ciz=fn=>O.dokuYap(en,boy,(ctx,w,height)=>{
        const im=ctx.createImageData(w,height);fn(im.data);ctx.putImageData(im,0,0);
      },1,1);
      const map=ciz(im=>im.set(reng));
      const normalMap=ciz(im=>{
        for(let y=0;y<boy;y++)for(let x=0;x<en;x++){
          const i=y*en+x,j=i*4, nx=(h[y*en+(x+1)%en]-h[y*en+(x+en-1)%en])*2.2,
            ny=(h[((y+boy-1)%boy)*en+x]-h[((y+1)%boy)*en+x])*2.2;
          const l=Math.hypot(nx,ny,1);im[j]=127.5+127.5*nx/l;im[j+1]=127.5+127.5*ny/l;im[j+2]=127.5+127.5/l;im[j+3]=255;
        }
      });
      const roughnessMap=ciz(im=>{for(let i=0;i<h.length;i++){const r=218+28*h[i];im[i*4]=r;im[i*4+1]=r;im[i*4+2]=r;im[i*4+3]=255;}});
      normalMap.colorSpace=roughnessMap.colorSpace=THREE.NoColorSpace;
      kumTasiHarita=[map,normalMap,roughnessMap];
    }
    const [map,normalMap,roughnessMap]=kumTasiHarita.map(d=>{
      const c=d.clone();c.source=new THREE.Source(d.image);c.repeat.set(iki?4.7:2.83,12.4);c.needsUpdate=true;O.kaliteDokuKaydet?.(c);return c;
    });
    return {map,normalMap,roughnessMap};
  }
  const BOY = 1.55;      // tırmanıcı ölçeği

  function sirtYap() { return new THREE.Group(); }      // tırmanıcının taşıyıcısı (çanta ve üstteki çubuk yok)
  // PlaneGeometry'nin iki üçgeninden parmağın altındaki yüzeyi örnekle.
  function duvarZ(geo,x,y){
    const {width:w,height:h,widthSegments:n,heightSegments:m}=geo.parameters;
    const u=sinirla((x/w+0.5)*n,0,n-0.0001), v=sinirla((0.5-(y-35)/h)*m,0,m-0.0001);
    const a=Math.floor(u), b=Math.floor(v), i=b*(n+1)+a, f=u-a, g=v-b;
    const pos=geo.attributes.position;
    const z=f+g<=1 ? pos.getZ(i)*(1-f-g)+pos.getZ(i+1)*f+pos.getZ(i+n+1)*g
      : pos.getZ(i+n+2)*(f+g-1)+pos.getZ(i+1)*(1-g)+pos.getZ(i+n+1)*(1-f);
    return z-0.2;
  }
  // v5.166 duruş: dağa yalnız parmak uçları (hafifçe içeri), diz ucu ve ayak ucu değer; gövde, etek ve kafa değmez.
  const PAY = 0.05, PARMAK_GIR = 0.03, DIZ_GIR = 0.01, AYAK_GIR = 0.015;      // dünya birimi
  const UST_KOL = 0.3, ON_KOL = Math.hypot(0.37, 0.016), PARMAK_ACI = Math.atan2(0.016, 0.37);
  const DIZ_UC = new THREE.Vector3(0, -0.02, -0.085), AYAK_UC = new THREE.Vector3(0, -0.4, -0.262);
  const v1=new THREE.Vector3(), v2=new THREE.Vector3(), S=new THREE.Vector3(), F=new THREE.Vector3(), E=new THREE.Vector3(), Pl=new THREE.Vector3(), u=new THREE.Vector3(), w=new THREE.Vector3();
  const nokta=new THREE.Vector3(), gTers=new THREE.Matrix4(), mm=new THREE.Matrix4(), mb=new THREE.Matrix4(), acilar=new THREE.Euler();
  // Gövde ve başın öne (duvara) en çok çıkan noktaları, eklem yerelinde; her çocuk için bir kez hesaplanır.
  function onNoktalar(q){
    if(q._tirOn && q._tirOn.c===q.cocuk) return q._tirOn.l;
    q.kok.updateMatrixWorld(true);
    const l=[];
    for(const [eklem,dur] of [[q.govde,[q.bas,q.solOmuz,q.sagOmuz]],[q.bas,[]]]){
      const bant=new Map(), ters=new THREE.Matrix4().copy(eklem.matrixWorld).invert();
      const gez=o=>{
        if(dur.includes(o) || !o.visible) return;
        if(o.isMesh){
          const pos=o.geometry.attributes.position; mm.multiplyMatrices(ters,o.matrixWorld);
          for(let i=0;i<pos.count;i++){
            v1.fromBufferAttribute(pos,i).applyMatrix4(mm); const k=Math.round(v1.y/0.06), e=bant.get(k);
            if(!e || v1.z<e.z) bant.set(k,v1.clone());
          }
        }
        o.children.forEach(gez);
      };
      eklem.children.forEach(gez);
      for(const v of bant.values()) l.push([eklem,v]);
    }
    q._tirOn={c:q.cocuk,l}; return l;
  }
  // Grup (dağ) koordinatında bir noktanın duvara uzaklığı (+ dışarıda, - içeride)
  const bosluk=(duvar,v)=>v.z-duvarZ(duvar,v.x,v.y);
  const eklemNokta=(m,yerel)=>v2.copy(yerel).applyMatrix4(m).applyMatrix4(gTers);
  function tirmanDurus(q, s, D, dt, duvar) {
    O.durusSifir(D); dt=dt||0.016;
    s.bacF += (s.bacHedef - s.bacF) * us(dt, 10);
    const f = s.bacF, kalk = Math.max(0, s.adimT) * 2;
    D.govdeX = 0.1; D.basX = 0.22; D.govdeY = 0; D.kalcaY = 0;      // gövde hafif geride, kafa ellere bakar
    if (s.sersem > 0) D.basY = Math.sin(O.zaman() * 30) * 0.25;
    q.solKalca.rotation.z = q.sagKalca.rotation.z = 0;
    O.durusUygula(q, D);
    // 1) Gövde, etek, kafa: duvardan PAY kadar uzakta dursun (çıkıntıya gelince geri çekilir)
    s.g.updateWorldMatrix(true,false); q.kok.updateMatrixWorld(true); gTers.copy(s.g.parent.matrixWorld).invert();
    let enAz=Infinity;
    for(const [e,v] of onNoktalar(q)) enAz=Math.min(enAz,bosluk(duvar,eklemNokta(e.matrixWorld,v)));
    const hedefZ=q.kok.position.z+PAY-enAz;
    if(s.kz==null) s.kz=hedefZ; else s.kz+=(hedefZ-s.kz)*us(dt,hedefZ>s.kz?25:6);
    q.kok.position.z=s.kz; q.kok.updateMatrixWorld(true);
    // 2) Bacaklar: diz ucu ve ayak ucu duvara değer. Yukarıdaki bacak dize doğru daha çok açılıp kalkar.
    for(let i=0;i<2;i++){
      const ust=i?q.sagKalca:q.solKalca, diz=i?q.sagDiz:q.solDiz, yuk=i?1-f:f;
      const dizGir=DIZ_GIR-kalk*yuk*0.25;      // adım atan bacak bir an duvardan kalkar
      const dene=(a,b)=>{ust.rotation.x=a; diz.rotation.x=b; ust.updateMatrix(); ust.matrixWorld.multiplyMatrices(q.kalca.matrixWorld,ust.matrix); diz.updateMatrix(); diz.matrixWorld.multiplyMatrices(ust.matrixWorld,diz.matrix);};
      const dizB=(a,b)=>{dene(a,b); return bosluk(duvar,eklemNokta(diz.matrixWorld,DIZ_UC))+dizGir;};
      const ayakB=(a,b)=>{dene(a,b); return bosluk(duvar,eklemNokta(diz.matrixWorld,AYAK_UC))+AYAK_GIR;};
      let acik=(0.12+0.4*yuk)*(i?1:-1), th=1.6, al=-1;
      for(let t=0;t<4;t++){ ust.rotation.z=acik; if(dizB(1.6,-1.6)<=0) break; acik*=0.55; }
      const dizCoz=()=>{ let lo=0, hi=1.6; if(dizB(hi,al)>0){th=hi;return;} for(let k=0;k<14;k++){const m=(lo+hi)/2; if(dizB(m,al)>0) lo=m; else hi=m;} th=hi; };
      const ayakCoz=()=>{ let lo=-2.6, hi=0.3; if(ayakB(th,hi)>0){al=hi;return;} for(let k=0;k<14;k++){const m=(lo+hi)/2; if(ayakB(th,m)>0) lo=m; else hi=m;} al=hi; };
      dizCoz(); ayakCoz(); dizCoz(); ayakCoz();
      if(i){D.rUst=th; D.rAlt=al;} else {D.lUst=th; D.lAlt=al;}
      dene(th,al);
    }
    // 3) Kollar: parmak uçları duvara hafifçe gömülür, el duvarda durur; dirsek dışarı-aşağı bakar (duvara girmez).
    for(let i=0;i<2;i++){
      const yon=i?1:-1, ad=i?"sag":"sol", taraf=i?"r":"l", omuz=q[ad+"Omuz"];
      nokta.setFromMatrixPosition(omuz.matrixWorld).applyMatrix4(gTers);
      const el=s.eller[i];
      if(!el.hazir || (s.ust[ad] && !el.uzaniyor)){
        const yukari=s.ust[ad];
        el.x=nokta.x+yon*(yukari?YAN/2:0.19);
        el.y=nokta.y+(yukari?ADIM/2:0.36);
        el.hazir=true;
      }
      el.uzaniyor=s.ust[ad];
      // El erişim sınırına gelince yüzey boyunca omza doğru kayar.
      const erisim0=(UST_KOL+ON_KOL)*BOY*0.97;
      for(let j=0;j<3;j++){
        const dz=duvarZ(duvar,el.x,el.y)-PARMAK_GIR-nokta.z;
        const erisim=Math.sqrt(Math.max(0.01,erisim0*erisim0-dz*dz));
        const dx=el.x-nokta.x, dy=el.y-nokta.y, d=Math.hypot(dx,dy);
        if(d<=erisim) break;
        el.x=nokta.x+dx*erisim/d; el.y=nokta.y+dy*erisim/d;
      }
      // Gövde yerelinde iki kemikli çözüm
      F.set(el.x,el.y,duvarZ(duvar,el.x,el.y)-PARMAK_GIR); s.g.parent.localToWorld(F); q.govde.worldToLocal(F);
      S.copy(omuz.position);
      mb.copy(q.govde.matrixWorld).invert().multiply(s.g.parent.matrixWorld);
      Pl.set(yon*0.5,-0.7,1).transformDirection(mb);      // dirsek: dışa, aşağı, duvardan geriye
      v1.subVectors(F,S); const d=sinirla(v1.length(),Math.abs(UST_KOL-ON_KOL)+0.01,UST_KOL+ON_KOL-0.001); v1.normalize(); F.copy(S).addScaledVector(v1,d);
      const a=(UST_KOL*UST_KOL+d*d-ON_KOL*ON_KOL)/(2*d), h=Math.sqrt(Math.max(0,UST_KOL*UST_KOL-a*a));
      Pl.addScaledVector(v1,-Pl.dot(v1)).normalize();
      E.copy(S).addScaledVector(v1,a).addScaledVector(Pl,h);
      u.subVectors(E,S).normalize(); w.subVectors(F,E).normalize();
      const bukum=Math.acos(sinirla(u.dot(w),-1,1));
      w.addScaledVector(u,-u.dot(w)); if(w.lengthSq()<1e-6) w.copy(Pl).negate(); w.normalize();
      // omuz ekseni: +y dirsekten omza, -z bükülme yönü (avuç), x = y × z
      v1.copy(u).negate(); v2.copy(w).negate(); E.crossVectors(v1,v2);
      mm.makeBasis(E,v1,v2); acilar.setFromRotationMatrix(mm,"XYZ");
      D[taraf+"KolX"]=acilar.x; D[taraf+"KolY"]=acilar.y; D[taraf+"KolZ"]=acilar.z;
      D[taraf+"DirX"]=Math.max(0,bukum-PARMAK_ACI); D[taraf+"DirZ"]=0;
    }
    O.durusUygula(q,D);
  }
  // ---------- görseller: yumuşak parıltı (düz yuvarlak / kare işaret yok) ----------
  const tuvalDoku = (w, h, ciz) => { const c = document.createElement("canvas"); c.width = w; c.height = h; ciz(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const parilti = tuvalDoku(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, "rgba(255,236,200,1)"); g.addColorStop(0.25, "rgba(255,140,90,.75)"); g.addColorStop(0.6, "rgba(255,70,50,.25)"); g.addColorStop(1, "rgba(255,40,40,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const sutun = tuvalDoku(64, 256, (c, w, h) => {      // düşüş çizgisi: aşağıda parlak, yukarı doğru silinen, kenarları bulanık ışık sütunu
    const d = c.createLinearGradient(0, h, 0, 0); d.addColorStop(0, "rgba(255,120,80,.85)"); d.addColorStop(0.5, "rgba(255,90,60,.35)"); d.addColorStop(1, "rgba(255,80,60,0)"); c.fillStyle = d; c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = "destination-in"; const y = c.createLinearGradient(0, 0, w, 0); y.addColorStop(0, "rgba(0,0,0,0)"); y.addColorStop(0.5, "rgba(0,0,0,1)"); y.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = y; c.fillRect(0, 0, w, h);
  });
  const isikMat = map => new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
  const dama = tuvalDoku(512,64,(c,w,h)=>{
    c.fillStyle="#434c49";c.fillRect(0,0,w,h);
    c.fillStyle="#b4b4a2";c.fillRect(0,2,w,3);c.fillRect(0,h-5,w,3);
    for(let j=0;j<22;j++){c.fillStyle=j%2?"#9a8460":"#4c5550";c.fillRect(j*24,8,18,5);c.fillRect(j*24,51,18,5);}
    c.font="bold 23px sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillStyle="#e1dece";c.fillText("▲        "+TEPE+" m        ▲",w/2,h/2);
  });
  const damaBayrak = tuvalDoku(256,160,(c,w,h)=>{
    c.fillStyle="#925c42";c.fillRect(0,0,w,h);c.fillStyle="#c1a88a";c.fillRect(0,3,w,4);c.fillRect(0,h-7,w,4);
    c.strokeStyle="#e0d9bd";c.lineWidth=7;c.beginPath();c.moveTo(w*.17,h*.7);c.lineTo(w*.46,h*.21);c.lineTo(w*.72,h*.67);
    c.lineTo(w*.83,h*.49);c.lineTo(w*.92,h*.7);c.stroke();
  });
  // Metal rota başlığı ve bez zirve sancağı.
  function zirveYap(en) {
    const g = new THREE.Group(), l = [];
    kutu(l, 0x727b78, -en / 2, TEPE + 0.6, 0.35, 0.16, 3.2, 0.16); kutu(l, 0x727b78, en / 2, TEPE + 0.6, 0.35, 0.16, 3.2, 0.16); kutu(l, 0x727b78, en / 2 + 1.2, TEPE + 1.6, 0.35, 0.1, 5.2, 0.1);
    for(const yan of [-1,1]){
      K.cevre.boruL(l,0x75776d,yan*en/2,TEPE-1.0,.33,yan*(en/2-.88),TEPE+1.34,.33,.052);
      for(const z of [-.2,.39])kutu(l,0x767a70,yan*en/2,TEPE-.96,z,.34,.105,.42);
    }
    g.add(sporAg(O,l,"metal"));
    const serit = new THREE.Mesh(new THREE.PlaneGeometry(en, 0.9), new THREE.MeshStandardMaterial({ map: dama, roughness: 0.7, side: THREE.DoubleSide })); serit.position.set(0, TEPE + 1.75, 0.38); g.add(serit);
    const bg = new THREE.PlaneGeometry(1.9, 1.2, 12, 1); bg.translate(0.95, 0, 0);
    const bayrak = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ map: damaBayrak, roughness: 0.7, side: THREE.DoubleSide })); bayrak.position.set(en / 2 + 1.2, TEPE + 3.55, 0.38); g.add(bayrak);
    g.userData.bayrak = bayrak; return g;
  }
  function bayrakDalgala(g, t) {
    const b = g.userData.bayrak, pos = b.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); pos.setZ(i, Math.sin(x * 3.2 - t * 6) * 0.12 * x / 1.9); }
    pos.needsUpdate = true;
  }

  function oyun(iki) {
    const kayaMat=sporMat(O,"beton",{color:0x857b70,vertexColors:true,roughness:.94,bumpScale:.016});
    let yuzey, grup, ks = [], kamB = [kamYeni(), kamYeni()], sure, bitti, bitisT, bitirildi, sonuc, mesaj, mesajT;
    const YAN_MAX = iki ? 3.6 : 4.6;      // bitiş şeridinin içinde kalır
    function dunya(g) {
      // Organik tabakalaşma: ortak albedo ve ondan bağımsız tangent-space normal / pürüz haritaları.
      const kayaYuzey=kumTasiDokusu(iki);
      const duvarGeo = new THREE.PlaneGeometry(iki ? 30 : 18, 90, iki ? 102 : 64, 260);
      const pos = duvarGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i);
        const damar = 0.22 + 0.18 * Math.sin(y * 1.2 + Math.sin(x * 1.6)) + 0.11 * Math.cos(x * 2.3 + y * 0.69);
        const s = Math.sin(y * 1.16 + x * 0.28 + Math.cos(x * 0.67) * 0.66);
        pos.setZ(i, -Math.max(0.02, damar + s * 0.14 + 0.29 * Math.pow(Math.abs(Math.sin(y * 1.9 + 0.26 * x + s * 0.4)), 3)));
      }
      duvarGeo.scale(1,1,0.18); yuzey=duvarGeo; duvarGeo.computeVertexNormals();
      const duvar = new THREE.Mesh(duvarGeo,
        new THREE.MeshStandardMaterial({ ...kayaYuzey,normalScale:new THREE.Vector2(.9,.9),roughness:.97,envMapIntensity:.19 }));
      duvar.position.set(0, 35, -0.2); duvar.receiveShadow = true; g.add(duvar);
      const yer = new THREE.Mesh(new THREE.PlaneGeometry(200, 60), K.cevre.yuzey("tas",200,60,0x959078)); yer.rotation.x = -PI / 2; yer.position.z = 15; g.add(yer);
      // Dağ eteklerine ortak çam ağaçları, kayalar ve yüksekliğe göre gökyüzü bulutları
      const dk = [];
      for (let i = 0; i < 14; i++) { const sx = i % 2 ? 1 : -1; camL(dk, sx * (12 + (i % 5) * 4.5), 2 + (i % 4) * 3.5, 1.3 + (i % 3) * 0.35); }
      for (let i = 0; i < 8; i++) kayaL(dk, (i % 2 ? 1 : -1) * (10 + i * 2), 2 + (i % 3) * 3, 1.4);
      for (let i = 0; i < 10; i++) bulutL(dk, (i % 2 ? 1 : -1) * (16 + (i % 3) * 7), 12 + i * 5.5, -14 - (i % 3) * 6, 1.6);
      for (const yan of [-1, 1]) {
        const kenar = iki ? 15.3 : 9.3;
        for (let i = 0; i < 18; i++) {
          const x = yan * (kenar + 2.2 + 0.41 * (i % 4)), y = 1.2 + i * 3.7, z = -1.35 - (i % 4) * 0.45;
          dk.push(p(kayaAna, [0x8c8379, 0x9a8d7c, 0x746d65][i % 3], x, y, z, 0.15 * i, -yan * 0.2, i % 3 * 0.22, 3.1 + i % 4 * 0.46, 3.1 + i % 3 * 0.64, 2.2));
        }
        K.cevre.evL(dk, yan * (kenar + 5), 7.6, 4.7, 2.5, 3.3, 0xc1a588, 0x8c6352);
      }
      // Kayaya gömülü çıkıntılar ve çatlak kökleri tırmanış yüzeyinin gerisinde kalır.
      const bitki = [], yontu=[];
      for (const merkez of iki ? [-5.5,5.5] : [0]) for (const yan of [-1,1]) {
        for (let j=0;j<20;j++) {
          const y = 1.1 + j*2.57 + yan*0.66;
          const x = merkez + yan*((iki ? 4.6 : 4.04) + 0.53*Math.sin(j*34+yan));
          const en = 1.1 + 0.51*Math.sin(j*5);
          for (let k=0;k<3;k++) {
            dk.push(p(kayaAna,[0x796957,0x958575,0x615b55][k],x+yan*k*0.43,y-k*0.35,-0.36,
              0.08,k*0.18,0.12*Math.sin(j),en-k*0.21,0.32+k*0.14,0.36));
          }
          if (j%3===2) continue;
          const xi=x-yan*.36;
          for(let k=0;k<7;k++){
            const a=k*2.39996,px=xi+Math.sin(a)*(.07+k*.025),py=y+.23-k*.14;
            K.cevre.boruL(bitki,[0x4c5440,0x626352,0x445140][k%3],xi,y+.19,0.035,px,py,.08,.008+k%3*.002);
            bitki.push(p(kure(9),[0x667256,0x7a8063,0x535b47][k%3],px,py,.067,.12,0,a,.055,.142,.027));
          }
          for(let a=0;a<4;a++) yontu.push(p(kayaMinik,[0x7e7d6a,0x747465,0x989080][a%3],xi+a*.083,y+.15+Math.sin(a)*.08,.054,
            .17*a,.08,.01,.16,.094,.056));
        }
      }
      const katman=[];
      for(const x0 of iki?[-11,11]:[-6.35,6.35])for(let j=0;j<26;j++){
        const y=.45+j*1.83,x=x0+Math.sin(j*2.41)*.83;
        katman.push(p(kayaAna,[0x788179,0x8c8f86,0x686d68,0x939087][j%4],x,y,-.31,.38,j*.42,.17,1.12+j%3*.27,.48+j%3*.16,.43));
        for(let k=0;k<3;k++)katman.push(p(kayaMinik,[0x9d9d8e,0x888d77,0xa3a397][k],x+(k-1)*.32,y+.20-k*.13,-.063,.19,.55*k,.27,.37,.12,.23));
      }
      g.add(sporAg(O,katman,"beton",{},false));
      g.add(ag(bitki,false,K.cevre.dogal),sporAg(O,yontu,"beton",{},false));
      g.add(ag(dk, false));
    }
    function tirmanisKur(i) {
      const s = oyuncuYeni(i); s.cx = iki ? (i ? 5.5 : -5.5) : 0; s.g = sirtYap(); grup.add(s.g);
      const z = zirveYap(iki ? 9 : 10); z.position.x = s.cx; grup.add(z); s.zirve = z;
      s.kayalar = [];
      for (let k = 0; k < KAYA; k++) {
        const m = new THREE.Mesh(kayaG, kayaMat); m.visible = false; m.castShadow = true; grup.add(m);
        const pr = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), isikMat(parilti)); pr.visible = false; grup.add(pr);
        const su = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 12), isikMat(sutun)); su.visible = false; grup.add(su);
        s.kayalar.push({ m, pr, su, y: 0, x: 0, a: false, faz: "", t: 0 });
      }
      return s;
    }
    // kanat çırpma: bir basamak yukarı + o yana doğru biraz yana (yon: -1 sol, 1 sağ)
    function kanat(s, i, yon) {
      if (s.bitirdi || s.sersem > 0 || bitti) return;
      s.son = yon;
      const el=s.eller[yon>0?1:0];
      if(!el.uzaniyor){
        el.x=s.cx+s.lx+yon*(0.315*BOY+YAN/2);
        el.y=s.y+1.05+1.31*BOY+ADIM/2;
        el.hazir=true;
      }
      // Yönü el belirler. Aynı karede iki el inerse tek ayak değiştir.
      if (s.adimT < ADIM_SURE) s.bacHedef = 1 - s.bacHedef;
      s.hy = Math.min(TEPE, s.hy + ADIM); s.hx = sinirla(s.hx + yon * YAN, -YAN_MAX, YAN_MAX);
      O.cal("tirmanAdim", 0.42, 0.95 + (s.hy % 3) * 0.08); s.adimT = ADIM_SURE;
    }
    function yaz() {
      const sn = Math.max(0, Math.ceil(sure)), h = k => Math.round(k.hy);
      if (iki) { O.solYaz(AD[0] + " 🧗 " + h(ks[0]) + " m"); O.sagYaz(AD[1] + " 🧗 " + h(ks[1]) + " m"); hud("⏱ " + sn + (mesajT > 0 ? "   " + mesaj : "")); } else hud("⏱ " + sn + "   🧗 " + h(ks[0]) + "/" + TEPE + " m" + (mesajT > 0 ? "   " + mesaj : ""));
    }
    function sahne_(dt) {
      const zm = O.zaman();
      ks.forEach((s, i) => {
        // yumuşak geçiş (yay): hamle başında yavaş kalkar, ortada hızlanır, yerine yavaşça oturur (~0.5 sn)
        const h = Math.min(dt, 0.05); s.vy += (38 * (s.hy - s.y) - 12.3 * s.vy) * h; s.y += s.vy * h; s.vx += (38 * (s.hx - s.lx) - 12.3 * s.vx) * h; s.lx += s.vx * h;
        s.g.position.set(s.cx + s.lx, s.y + 0.8, -0.04);
        bayrakDalgala(s.zirve, zm + i);
        s.kayalar.forEach(k => {
          k.m.visible = k.a && k.faz === "dus"; k.pr.visible = k.su.visible = k.a;
          if (!k.a) return;
          const x = s.cx + k.x, yak = k.faz === "uyar" ? 1 - k.t / k.sure : 1, nabiz = 0.75 + 0.25 * Math.sin(zm * (6 + yak * 10));
          k.pr.position.set(x, s.y + 1.7, 0.75); k.pr.scale.setScalar(0.8 + 0.5 * yak * nabiz); k.pr.material.opacity = 0.55 + 0.45 * nabiz;
          k.su.position.set(x, s.y + 1.7 + 6, 0.7); k.su.material.opacity = (0.35 + 0.5 * yak) * nabiz;
          if (k.faz === "dus") { k.m.position.set(x, k.y, 0.6); k.m.rotation.x += dt * 5; k.m.rotation.z += dt * 3; }
        });
      });
      const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => tirmanDurus(q, ks[i], i ? ks[i].D : O.D, dt, yuzey));
      if (!iki) { const s = ks[0]; kamB[0].poz.set(s.lx * 0.6, s.y + 2.4, 7.2); kamB[0].bak.set(s.lx * 0.6, s.y + 2.4, 0); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { ks.forEach((s, i) => { kamB[i].poz.set(s.cx + s.lx * 0.5, s.y + 2.6, 9); kamB[i].bak.set(s.cx + s.lx * 0.5, s.y + 2.6, 0); }); const my = Math.max(ks[0].y, ks[1].y); O.hPoz.set(0, my + 4, 16); O.hBak.set(0, my + 3, 0); O.ikiTakip({ x: ks[0].cx, z: 0 }, { x: ks[1].cx, z: 0 }, { y: 5, geri: 12, ileri: 0, hep: true, kameralar: kamB }); }
    }
    return {
      id: iki ? "tirmanis2" : "tirmanis", esi: iki ? "tirmanis" : undefined, ad: iki ? "Tırmanış Yarışı" : "Dağa Tırman", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: false,
      ipucu: iki ? "Elinizi kaldırıp kanat gibi indirin: o yana doğru yukarı çıkarsınız. Taşın düşeceği yer parlayınca oradan kaçın. Zirveye önce çıkan kazanır" : "Sağ elini kaldırıp kanat gibi indir: sağa doğru yukarı çıkarsın. Sol elinle sola doğru çıkarsın. Taşın düşeceği yer parlayınca oradan kaç. Zirveye ulaş",
      ogretici: [
        { tr: "Sağ elini kaldır, kanat gibi indir", a: { lu: -0.15, ll: -0.1, ru: 2.95, rl: 2.95 }, b: PZ.duz, efekt: "🧗↗️", sonuc: "Sağa doğru yukarı çıkarsın" },
        { tr: "Sol elini kaldır, kanat gibi indir", a: { lu: -2.95, ll: -2.95, ru: 0.15, rl: 0.1 }, b: PZ.duz, efekt: "↖️🧗", sonuc: "Sola doğru yukarı çıkarsın" },
        { tr: "Taşın düşeceği yer parlar: oradan kaç", a: PZ.duz, b: PZ.duz, efekt: "🪨✨↔️", sonuc: "Taş biraz bekleyip düşer" },
        { tr: "Zirveye ulaş", a: PZ.duz, b: PZ.duz, efekt: "🏁🏆", sonuc: iki ? "Önce çıkan kazanır" : "Yakalanırsan aşağı kayarsın" }
      ],
      kur() { grup = grupYap(); dunya(grup); ks = []; const n = iki ? 2 : 1; for (let i = 0; i < n; i++) ks.push(tirmanisKur(i)); },
      ac() {
        grup.visible = true; O.zeminGoster(false); hudSifirla(); const z = O.Z();
        ks.forEach((s, i) => { Object.assign(s, { kz: null, eller:[{},{}], bacF: 0, bacHedef: 0, ust: { sol: false, sag: false }, x: 0, z: 0, a: 0, v: 0, don: 0, el: 0, elH: 0, dir: 0, kamT: 0, hy: 0, y: 0, hx: 0, lx: 0, vy: 0, vx: 0, son: 0, sersem: 0, adimT: 0, bitirdi: false, kayaT: 3, en: { onc: null, e: 0 } }); s.kayalar.forEach(k => { k.a = false; }); });
        const ch = iki ? O.oyuncular() : [O.karakter()]; ch.forEach((q, i) => O.karakterTak(q, ks[i].g, 0, 0.25, 0.06, BOY, 0));      // yüzü duvara dönük
        sure = iki ? 70 : (z.kolay ? 80 : z.zor ? 55 : 65); bitti = false; bitirildi = false; bitisT = 0; sonuc = null; mesaj = ""; mesajT = 0; O.fov(60); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); (iki ? O.oyuncular() : [O.karakter()]).forEach(q => { q.solKalca.rotation.z = q.sagKalca.rotation.z = 0; }); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) {
            bitirildi = true;
            if (iki) { const a = ks[0].hy, b = ks[1].hy, k = sonuc !== null ? sonuc : Math.abs(a - b) < 0.5 ? -1 : a > b ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "🧗 " + Math.round(a) + " m  •  🧗 " + Math.round(b) + " m" }); }
            else { const k = ks[0]; O.bitir(Math.round(k.hy) + (k.bitirdi ? 100 + Math.round(sure * 3) : 0), { baslik: k.bitirdi ? T("Zirvedesin!") : T("Süre doldu!"), satir: "🧗 " + Math.round(k.hy) + " m" }); }
          }
          return 0;
        }
        sure -= dt; mesajT = Math.max(0, mesajT - dt); const z = O.Z(), UYARI = z.kolay ? 3.4 : z.zor ? 2.4 : 2.9;      // uyarı süresi: eskisinin ~2 katı
        ks.forEach((s, i) => {
          s.sersem = Math.max(0, s.sersem - dt); s.adimT = Math.max(0, s.adimT - dt);
          s.kayaT -= dt;
          if (s.kayaT <= 0 && !s.bitirdi) {      // tırmanıcının şu an olduğu yer parlar, taş beklemeden sonra oraya düşer
            s.kayaT = (z.kolay ? 4.4 : z.zor ? 2.6 : 3.4) + Math.random() * 1.6;
            const k = s.kayalar.find(q => !q.a); if (k) { Object.assign(k, { a: true, faz: "uyar", t: UYARI, sure: UYARI, x: s.hx }); O.cal("kayaUyar", 0.5); }
          }
          s.kayalar.forEach(k => {
            if (!k.a) return;
            if (k.faz === "uyar") { k.t -= dt; if (k.t <= 0) { k.faz = "dus"; k.y = s.y + 11; } return; }
            k.y -= 12 * dt;
            if (k.y <= s.y + 1.7 && k.y > s.y + 0.6 && !s.bitirdi && !k.vurdu) {
              k.vurdu = true;
              if (Math.abs(k.x - s.lx) < 0.95) { s.hy = Math.max(0, s.hy - 4); s.sersem = 0.9; O.cal("kayaCarp", 0.7); O.parAt(s.cx + s.lx, s.y + 1.2, 0.5, 14, 0xff6a3d, 4, 0.14); mesaj = (iki ? AD[i] + ": " : "") + "🪨 " + T("Yakalandın!"); mesajT = 1.2; }
              else O.cal("kayaSek", 0.4);
            }
            if (k.y < s.y - 6) { k.a = false; k.vurdu = false; }
          });
          if (s.hy >= TEPE && !s.bitirdi) { s.bitirdi = true; O.cal("kazan", 0.8); O.parAt(s.cx + s.lx, TEPE + 2, 0.5, 20, 0xffd23f, 6, 0.16); if (!bitti) { bitti = true; bitisT = 0; sonuc = i; } }
        });
        if (!bitti && sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); }
        sahne_(dt); yaz();
        return 0;
      },
      tus(k) {
        const t = String(k), d = (i, yon) => { const s = ks[i]; if (s) kanat(s, i, yon || (s.son === 1 ? -1 : 1)); };
        if (iki) { if (t === "a") d(0, -1); else if (t === "d") d(0, 1); else if (t === "w" || t === " ") d(0); if (t === "ArrowLeft") d(1, -1); else if (t === "ArrowRight") d(1, 1); else if (t === "ArrowUp" || t === "Enter") d(1); }
        else if (t === "ArrowLeft" || t === "a") d(0, -1); else if (t === "ArrowRight" || t === "d") d(0, 1); else if (t === " " || t === "ArrowUp" || t === "w" || t === "Enter") d(0);
      },
      dokun(x) { if (!iki && ks[0]) kanat(ks[0], 0, x < 0.5 ? -1 : 1); },
      poz(P, dt) {
        const oku = (s, H, i) => {
          // kanat: el başın üstüne çıkıp omuz altına inince (ekranın sağındaki el sağa doğru çıkarır)
          for (const [ad, w, yon] of [["sol", H.sol, -1], ["sag", H.sag, 1]]) {
            if (!(w.g > 0.4)) continue;
            if (w.y < H.by - (H.tgovde || 0.25) * 0.1) s.ust[ad] = true;
            else if (s.ust[ad] && w.y > w.sy + (H.tgovde || 0.25) * 0.15) { s.ust[ad] = false; kanat(s, i, yon); }
          }
        };
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) oku(ks[i], H, i); }); } else oku(ks[0], P, 0);
      },
      onizle() { this.ac(); ks.forEach((s, i) => { s.hy = 9 + i * 4; s.y = s.hy; s.hx = s.lx = 1.2; s.vy = s.vx = 0; s.son = 1; s.ust.sag=true; s.bacHedef = 1; const k = s.kayalar[0]; Object.assign(k, { a: true, faz: "uyar", t: 1, sure: 2.9, x: 1.2 }); }); sahne_(0.05); yaz(); }
    };
  }
  return [oyun(false), oyun(true)];
}
