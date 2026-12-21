import { fpsLambaYap } from "./fps-lamba.js";
// Kamera önü modeli: tek geometri seti, sol/sağ ve bölünmüş ekranda paylaşılır.
// Kumaş, eldiven ve sert pedler ayrı UV'li malzemelerdir; son doku geçişi bunları değiştirebilir.
const ARAC_VE_OZEL = new Set([
  "araba","motor","gokart","taksi","park","tank","itfaiye","kepce","sumo","cim",
  "gazete","tren","tekne","denizalti","uzay","ay","balon","kano","kus","ucurtma",
  "yilan","pence","kule","hafiza","dusman","boks","sovalye",
  "helikurtarma","yamac","limanvinci","ayirmahatti","fenernobeti"
]);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

export function fpsKollarGerekir(id) {
  return !!id && !ARAC_VE_OZEL.has(id.replace(/2$/, ""));
}

// Parmak eksenine dik eliptik halkalar; X/y çapları ve merkez her eklemde değişir.
// Ayrı uç halkaları ve UV dikişi, kapsül gibi aynı kalınlıkta parmaklar oluşmasını önler.
function kesitAg(T, profil, n, dalga = () => 1) {
  const P=[], UV=[], I=[];
  const yol=[0];
  for(let i=1;i<profil.length;i++) {
    const a=profil[i-1], b=profil[i];
    yol.push(yol[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]));
  }
  for(let i=0;i<profil.length;i++) {
    const [x,y,z,w,h]=profil[i], a=profil[Math.max(0,i-1)], b=profil[Math.min(profil.length-1,i+1)];
    const t=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    const sx=new T.Vector3(0,1,0).cross(t).normalize();
    const sy=t.clone().cross(sx);
    for(let j=0;j<=n;j++) {
      const rad=(j%n)*Math.PI*2/n, u=Math.cos(rad)*w, v=Math.sin(rad)*h, d=dalga(i,rad);
      P.push(x+d*(sx.x*u+sy.x*v),y+d*(sx.y*u+sy.y*v),z+d*(sx.z*u+sy.z*v));
      UV.push(j/n,yol[i]/yol.at(-1));
      if(i&&j) {
        const q=(i-1)*(n+1)+j-1, r=q+n+1;
        I.push(q,q+1,r,r,q+1,r+1);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("uv",new T.Float32BufferAttribute(UV,2));
  g.setIndex(I);g.computeVertexNormals();
  const normal=g.getAttribute("normal"), v=new T.Vector3();
  for(let k=0;k<profil.length;k++) {
    const i=k*(n+1); v.set(normal.getX(i)+normal.getX(i+n),normal.getY(i)+normal.getY(i+n),normal.getZ(i)+normal.getZ(i+n)).normalize();
    normal.setXYZ(i,v.x,v.y,v.z);normal.setXYZ(i+n,v.x,v.y,v.z);
  }
  return g;
}

function paket(T, parcalar) {
  const p=[],n=[],u=[],c=[],ix=[],renk=new T.Color();
  for(const [g,r] of parcalar) {
    const a=g.attributes, of=p.length/3; renk.set(r);
    for(let i=0;i<a.position.count;i++) {
      p.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));
      n.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));
      u.push(a.uv.getX(i),a.uv.getY(i));c.push(renk.r,renk.g,renk.b);
    }
    for(let i=0;i<g.index.count;i++)ix.push(g.index.getX(i)+of);
    g.dispose();
  }
  const g=new T.BufferGeometry();
  for(const [ad,dizi,boy] of [["position",p,3],["normal",n,3],["uv",u,2],["color",c,3]])
    g.setAttribute(ad,new T.Float32BufferAttribute(dizi,boy));
  g.setIndex(ix);g.computeBoundingSphere();return g;
}

function modelKur(T, kivrim) {
  const kumas=[],deri=[],ped=[];
  const ekle=(l,r,p,n,d)=>l.push([kesitAg(T,p,n,d),r]);
  const oval=(l,r,x,y,z,a,b,c)=>l.push([new T.SphereGeometry(1,12,8).scale(a,b,c).translate(x,y,z),r]);
  // Önkol dirsekten bileğe daralır; dirsek çevresinde gerilen ve büzülen kumaş.
  ekle(kumas,0x41483d,[
    [.058,-.055,.405,.073,.064],[.052,-.051,.358,.077,.066],[.041,-.043,.309,.073,.059],
    [.029,-.038,.255,.069,.054],[.018,-.034,.208,.061,.052],[.013,-.027,.185,.063,.052],
    [.008,-.026,.163,.056,.049],[.005,-.022,.142,.058,.047],[.002,-.020,.119,.050,.045],
    [0,-.016,.082,.044,.039],[0,-.013,.052,.042,.037]
  ],24,(i,a)=>1+.038*Math.sin(3*a+i*.55)+.027*Math.cos(7*a-i*.8));
  ekle(kumas,0x3b4138,[[0,-.013,.076,.045,.041],[0,-.011,.038,.043,.039],[0,-.011,.028,.041,.037]],24);
  for(let i=0;i<4;i++) {
    const z=.070-i*.009;
    ekle(kumas,0x55594a,[[0,-.012,z+.002,.044-i*.0005,.040-i*.0006],[0,-.012,z-.0005,.046-i*.0005,.0415-i*.0006],[0,-.012,z-.002,.044-i*.0005,.040-i*.0006]],20);
  }
  ekle(kumas,0x626554,[[.048,.001,.395,.0015,.0013],[.034,.016,.315,.0015,.0013],[.026,.012,.245,.0015,.0013],[.016,.016,.154,.0014,.0012],[.013,.026,.08,.0013,.0012]],7);
  // Avuç bilekten genişler, parmak köklerinde tekrar daralır. Ped yuvası üstte.
  ekle(deri,0x6b6855,[[0,-.011,.046,.036,.032],[-.002,-.007,.015,.039,.027],[-.004,-.006,-.020,.046,.023],
    [-.003,-.006,-.064,.048,.023],[-.002,-.009,-.086,.046,.022],[-.002,-.014,-.103,.034,.019],[-.002,-.016,-.116,.006,.004]],24);
  oval(deri,0x4b493a,-.016,-.023,-.026,.031,.012,.042);
  oval(ped,0x534f44,.002,.011,-.066,.046,.012,.027);
  // İşaret, orta, yüzük ve serçe: farklı boy, farklı eklem açısı ve uca doğru daralan deri.
  const parmak=[
    [-.034,-.087,.081,.0120,-.004],
    [-.010,-.098,.087,.0121,.000],
    [.014,-.097,.077,.0115,-.001],
    [.036,-.084,.061,.0100,.008]
  ];
  for(let j=0;j<4;j++) {
    const [x,z,l,r,ac]=parmak[j];
    ekle(deri,0x77725b,[[x,-.007,z,r*1.04,r*.99],[x+ac*.26,-.008,z-l*.28,r,r*.91],
      [x+ac*.60,-.015-kivrim*.016,z-l*(.54-kivrim*.04),r*.93,r*.88],
      [x+ac*.84,-.027-kivrim*.028,z-l*(.74-kivrim*.15),r*.80,r*.81],
      [x+ac,-.036-kivrim*.026,z-l*(.86-kivrim*.33),r*.64,r*.68],
      [x+ac,-.040-kivrim*.018,z-l*(.91-kivrim*.42),r*.34,r*.39],
      [x+ac,-.041-kivrim*.013,z-l*(.93-kivrim*.49),.0004,.0004]],14);
    oval(ped,0x525047,x,.014,z-.004,r*.91,.007,.014);
    oval(deri,0x8c8369,x+ac*.54,-.006,z-l*.45,r*.75,.004,l*.11);
  }
  // Başparmak dıştan yana açılıp avucun içine kıvrılır, eklem ve ucun silüeti ayrıdır.
  ekle(deri,0x79745b,[[-.032,-.010,-.025,.020,.017],[-.055,-.015,-.038,.017,.014],
    [-.068,-.020,-.060,.015,.012],[-.074,-.029,-.084,.012,.011],[-.074,-.041,-.098,.010,.009],
    [-.072,-.045,-.105,.006,.006],[-.071,-.047,-.108,.0004,.0004]],15);
  oval(deri,0x8a8266,-.064,-.013,-.053,.011,.008,.018);
  oval(ped,0x49483b,.031,.019,.022,.012,.005,.021);
  return [paket(T,kumas),paket(T,deri),paket(T,ped)];
}

const STIL = {
  normal: { renk:[0xdeddda,0xbabec0,0xbebeb6],kivrim:.17 },
  kosu:   { renk:[0x909baf,0x8b929e,0x85888e],kivrim:.62 },
  bowling:{ renk:[0xa5b7d1,0xadb3bc,0x7e838b],kivrim:.10 },
  pole:   { renk:[0xb0a396,0xb0a89a,0x8f8b85],kivrim:.86 },
  lamba:  { renk:[0x999283,0xb8aa99,0xa28e78],kivrim:.94 },
  klinik: { renk:[0xa8bac3,0xaabcca,0xa9aead],kivrim:.30 },
  tirman: { renk:[0xbaab8c,0xc3b8a4,0xa08866],kivrim:.68 },
  salin:  { renk:[0x929ea5,0x9aafb1,0xa6b8b8],kivrim:.91 },
  sorf:   { renk:[0x2c3a40,0xc6a184,0x37474f],kivrim:.22 },
  motor:  { renk:[0x25272b,0x1d1f23,0x3c4048],kivrim:.96 },
  zirh:   { renk:[0x565754,0x626461,0x9b9d99],kivrim:1,metal:true }
};
const TEMA={kosu:"kosu",bowling:"bowling",ipcambazi:"pole",ip:"pole",karanliklabirent:"lamba",
  terkedilmishastane:"klinik",tirmanis:"tirman",cephebakimi:"tirman",aglasalinis:"salin",pitservisi:"tirman",sorf:"sorf"};

function dengeSopasi(T){
  const g=new T.Group();
  const tahta=new T.MeshStandardMaterial({color:0x8f7250,roughness:.69});
  const kaucuk=new T.MeshStandardMaterial({color:0x414544,roughness:.89});
  const celik=new T.MeshStandardMaterial({color:0x7b837e,roughness:.54,metalness:.61});
  const parca=(mat,r,e,w,x)=>{
    const m=new T.Mesh(new T.CylinderGeometry(r,e,w,12),mat);
    m.rotation.z=Math.PI*.5;m.position.x=x;g.add(m);
  };
  parca(tahta,.013,.013,2.08,0);
  for(const i of [-1,1]){
    parca(kaucuk,.017,.017,.12,i*.216);parca(celik,.014,.015,.044,i*1.025);
  }
  return g;
}

export function fpsKollarKur({THREE:T}) {
  const sahne=new T.Scene(), kamera=new T.PerspectiveCamera(60,1,.035,2);
  const kok=new T.Group(), ekipman=new T.Group();sahne.add(kok,ekipman);
  const bellek=new Map();
  function kaynak(ad){
    if(!STIL[ad])ad="normal";
    if(!bellek.has(ad)){
      const d=STIL[ad], tip=["Önkol kumaşı","Eldiven derisi","Eklem pedi"];
      bellek.set(ad,{
        geo:modelKur(T,d.kivrim),
        mats:d.renk.map((renk,i)=>new T.MeshStandardMaterial({name:tip[i],color:renk,vertexColors:!d.metal,
          roughness:d.metal?[.69,.55,.40][i]:[.86,.73,.41][i],
          metalness:d.metal?[.42,.47,.72][i]:[0,0,.16][i]}))
      });
    }
    return bellek.get(ad);
  }
  function elYap(yon,ad="normal",{sadeceEl=false}={}){
    const g=new T.Group(), {geo,mats}=kaynak(ad); g.scale.x=yon;
    for(let i=sadeceEl?1:0;i<geo.length;i++)g.add(new T.Mesh(geo[i],mats[i]));
    return g;
  }
  const kollar=[elYap(-1),elYap(1)];kok.add(...kollar);
  const lamba=fpsLambaYap(T), sopa=dengeSopasi(T), tutma=new T.Vector3();
  ekipman.add(lamba,sopa);lamba.visible=sopa.visible=false;
  let elde=null, kullanim="";
  const ana=new T.DirectionalLight(0xffe9d1,1.48), kenar=new T.DirectionalLight(0xbad4ff,.73);
  ana.position.set(-1.2,2.8,-.7);kenar.position.set(1,.6,.5);
  const ortam=new T.HemisphereLight(0xd9e7ef,0x51473a,1.18);
  sahne.add(ana,kenar,ortam);
  const goruntu=new T.Vector4(), yum=[{l:0,r:0,ls:0,rs:0},{l:0,r:0,ls:0,rs:0}];
  function sifirla(){ yum.forEach(d=>{d.l=d.r=d.ls=d.rs=0;}); }
  function ciz(cizer,oyun,durum,D,zaman,i=0,gunes) {
    if(durum!=="oyun"||!fpsKollarGerekir(oyun?.id))return false;
    const q=oyun.fpsPoz?.(i), ad=q?.tutus||TEMA[oyun.id.replace(/2$/,"")]||"normal";
    if(kullanim!==ad){
      const k=kaynak(ad);
      kollar.forEach(g=>g.children.forEach((m,j)=>{m.geometry=k.geo[j];m.material=k.mats[j];}));
      kullanim=ad;
    }
    const yeniElde=q?.nesne||null;
    if(elde!==yeniElde){
      elde?.removeFromParent();elde=yeniElde;if(elde)ekipman.add(elde);
    }
    cizer.getViewport(goruntu);
    const en=goruntu.z/Math.max(1,goruntu.w);
    if(kamera.aspect!==en){kamera.aspect=en;kamera.updateProjectionMatrix();}
    const yakin=en<1.25, hareket=ad==="kosu", d=yum[i], egil=clamp(q?.egil||0,0,1);
    d.l+=(clamp(-(D?.lKolX||0),-.55,1.2)-d.l)*.20;
    d.r+=(clamp(-(D?.rKolX||0),-.55,1.2)-d.r)*.20;
    d.ls+=(clamp(D?.lKolZ||0,-.75,.75)-d.ls)*.18;
    d.rs+=(clamp(D?.rKolZ||0,-.75,.75)-d.rs)*.18;
    const faz=zaman*(hareket?9.7:2.8),sal=Math.sin(faz)*(hareket?.022*(1-egil*.68):.004);
    const kalk=Math.cos(faz*2)*(hareket?.011*(1-egil*.66):.003);
    const sopaEgi=clamp(q?.egim||0,-.49,.49), gen=clamp(en*.17,.115,.29);
    lamba.visible=ad==="lamba";sopa.visible=ad==="pole"&&!q?.dusuyor;
    if(sopa.visible){
      sopa.position.set(0,-.235,-.602);sopa.rotation.z=sopaEgi;
      sopa.scale.x=clamp(en*.86,.63,1);
    }
    for(let j=0;j<2;j++) {
      const yon=j?1:-1, yuk=j?d.r:d.l, yan=j?d.rs:d.ls, kol=kollar[j], p=q?.poz?.[j];
      kol.visible=!p?.gizle;kol.scale.set(yon,1,1);
      kol.position.set(yon*(gen+yan*.022)-yon*.04*egil,
        -.263+yuk*.071+kalk+yon*sal+.042*egil,-.465-yuk*.056+yon*sal-.027*egil);
      const kosuRoll = hareket ? -yon * (Math.PI * 0.5) : 0;
      const salEgim = hareket ? 2.6 : 5;
      kol.rotation.set(.27+yuk*.43+yon*sal*salEgim+egil*.14,yon*(yakin?.18:.28),kosuRoll-yon*(.105+yan*.12));
      if(ad==="lamba"&&j===0){
        kol.position.set(-gen,-.058+sal,-.50);kol.rotation.set(.19,-.30,.30);
        // Kulp kapalı parmakların altında sabit; gövde adımlarla bu noktanın etrafında sallanır.
        tutma.set(-.006,-.040,-.100).applyEuler(kol.rotation).add(kol.position);
        lamba.position.copy(tutma);lamba.rotation.set(.025*Math.sin(zaman*3.2),-.29,.044*Math.sin(zaman*5.7));
        lamba.scale.setScalar(yakin?.74:.83);lamba.userData.salla(zaman);
      } else if(ad==="pole"&&!q?.dusuyor){
        const x=yon*.216*sopa.scale.x;
        kol.position.set(x*Math.cos(sopaEgi),sopa.position.y+x*Math.sin(sopaEgi)+.018,sopa.position.z+.104);
        kol.rotation.set(.14,yon*.08,sopaEgi-yon*.19);
      } else if(ad==="pole"&&q?.dusuyor){
        kol.position.set(yon*gen*1.18,-.19+yon*sal,-.46);
        kol.rotation.set(.57,yon*-.28,-yon*.49);
      } else if(ad==="tirman"||ad==="salin"){
        const yukari=ad==="salin"?.12:.058;
        kol.position.y+=yukari+yuk*.06;kol.rotation.x+=.18+yuk*.31;
      } else if(ad==="sorf"){
        const eg=clamp(q?.egim||0,-1,1), hv=clamp(q?.hava||0,0,1), sr=q?.sersem?Math.sin(zaman*22)*.035:0;
        const dalga=Math.sin(zaman*3.2+j*1.6)*.014;
        kol.position.set(yon*(gen*1.12+hv*.03)-eg*.04, -.235-yon*eg*.075+hv*.11+dalga+sr, -.45-hv*.04);
        kol.rotation.set(.18+hv*.34+dalga*2.2, yon*(yakin?.28:.42)-eg*.12, -yon*(.34+hv*.14)-eg*.22);
      }
      if(p?.konum)kol.position.fromArray(p.konum);
      if(p?.donus)kol.rotation.set(...p.donus);
    }
    ana.intensity=clamp(.40+(gunes?.intensity??1)*.54,.50,1.68);
    ortam.intensity=clamp(.51+(gunes?.intensity??1)*.33,.57,1.25);
    const otomatik=cizer.autoClear, sayac=cizer.info.autoReset;
    cizer.autoClear=false;cizer.info.autoReset=false;
    try { cizer.clearDepth();cizer.render(sahne,kamera); }
    finally{ cizer.autoClear=otomatik;cizer.info.autoReset=sayac; }
    return true;
  }
  return {ciz,sifirla,elYap};
}
