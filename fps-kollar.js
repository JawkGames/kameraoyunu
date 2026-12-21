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

function modelKur(T) {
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
      [x+ac*.60,-.015,z-l*.54,r*.93,r*.88],[x+ac*.84,-.027,z-l*.74,r*.80,r*.81],
      [x+ac,-.036,z-l*.86,r*.64,r*.68],[x+ac,-.040,z-l*.91,r*.34,r*.39],[x+ac,-.041,z-l*.93,.0004,.0004]],14);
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

export function fpsKollarKur({THREE:T}) {
  const sahne=new T.Scene(), kamera=new T.PerspectiveCamera(60,1,.035,2);
  const kok=new T.Group();sahne.add(kok);
  const geo=modelKur(T);
  const mats=[
    new T.MeshStandardMaterial({name:"Önkol kumaşı",vertexColors:true,roughness:.86}),
    new T.MeshStandardMaterial({name:"Eldiven derisi",vertexColors:true,roughness:.73}),
    new T.MeshStandardMaterial({name:"Eklem pedi",vertexColors:true,roughness:.41,metalness:.16})
  ];
  const kollar=[-1,1].map(y=>{
    const g=new T.Group();g.scale.x=y;
    geo.forEach((v,i)=>{const m=new T.Mesh(v,mats[i]);g.add(m);});
    kok.add(g);return g;
  });
  const ana=new T.DirectionalLight(0xffe9d1,1.48), kenar=new T.DirectionalLight(0xbad4ff,.73);
  ana.position.set(-1.2,2.8,-.7);kenar.position.set(1,.6,.5);
  const ortam=new T.HemisphereLight(0xd9e7ef,0x51473a,1.18);
  sahne.add(ana,kenar,ortam);
  const goruntu=new T.Vector4(), yum=[{l:0,r:0,ls:0,rs:0},{l:0,r:0,ls:0,rs:0}];
  function sifirla(){ yum.forEach(d=>{d.l=d.r=d.ls=d.rs=0;}); }
  function ciz(cizer,oyun,durum,D,zaman,i=0,gunes) {
    if(durum!=="oyun"||!fpsKollarGerekir(oyun?.id))return false;
    cizer.getViewport(goruntu);
    const en=goruntu.z/Math.max(1,goruntu.w);
    if(kamera.aspect!==en){kamera.aspect=en;kamera.updateProjectionMatrix();}
    const yakin=en<1.25, hareket=oyun.id.startsWith("kosu"), d=yum[i];
    d.l+=(clamp(-(D?.lKolX||0),-.55,1.2)-d.l)*.20;
    d.r+=(clamp(-(D?.rKolX||0),-.55,1.2)-d.r)*.20;
    d.ls+=(clamp(D?.lKolZ||0,-.75,.75)-d.ls)*.18;
    d.rs+=(clamp(D?.rKolZ||0,-.75,.75)-d.rs)*.18;
    const faz=zaman*(hareket?9.7:2.8);
    const sal=Math.sin(faz)*(hareket?.014:.004);
    const kalk=Math.cos(faz*2)*(hareket?.009:.003);
    for(let j=0;j<2;j++) {
      const yon=j?1:-1, yuk=j?d.r:d.l, yan=j?d.rs:d.ls, kol=kollar[j];
      kol.position.set(yon*(clamp(en*.177,.126,.333)+yan*.022),
        -.255+yuk*.077+kalk+yon*sal,-.464-yuk*.054+yon*sal);
      kol.rotation.set(.30+yuk*.49+yon*sal*4,yon*(yakin?.21:.30),-yon*(.10+yan*.12));
      kol.scale.set(yon,1,1);
    }
    // Karanlık sahnede kollar ışıldamaz; malzemeler ayrı kamera geçişinde dünyaya gölge düşürmez.
    ana.intensity=clamp(.40+(gunes?.intensity??1)*.54,.50,1.68);
    ortam.intensity=clamp(.51+(gunes?.intensity??1)*.33,.57,1.25);
    const otomatik=cizer.autoClear, sayac=cizer.info.autoReset;
    cizer.autoClear=false;cizer.info.autoReset=false;
    try { cizer.clearDepth();cizer.render(sahne,kamera); }
    finally{ cizer.autoClear=otomatik;cizer.info.autoReset=sayac; }
    return true;
  }
  return {ciz,sifirla};
}
