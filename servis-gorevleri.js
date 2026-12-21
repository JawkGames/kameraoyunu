import ortakKur from "./yeniOrtak.js";
import { sporAg, sporMat, sporKayalik } from "./spor-dokulari.js";
import { CEPHE_SIRA, PANO, PIT_SIRA, PIT_DONGU, PIT_BAS, PIT_SON, sinir,
  cepheYeni, cepheAdim, fenerYeni, fenerAdim, fenerRota, pitYeni, pitAdim, pitTaraf } from "./servis-kurallari.mjs";

export default function servisGorevleri(O) {
  const K = ortakKur(O), C = K.cevre, T = O.t, { THREE } = O, { PI } = Math;
  const mat = (t, color, opts = {}) => sporMat(O, t, { color, vertexColors: false, ...opts });
  const sabit = (g, d, t) => { if (d.length) g.add(sporAg(O, d, t, {}, false)); };
  const kutu = K.kutu, sil = K.silL;
  const ekle = (g, geo, m, x, y, z) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x,y,z); g.add(mesh); return mesh;
  };
  const levha = (g, en, boy, m, x, y, z) => ekle(g, new THREE.PlaneGeometry(en, boy), m, x, y, z);
  const halka = (r, w, c) => new THREE.Mesh(new THREE.TorusGeometry(r,w,8,36),
    new THREE.MeshBasicMaterial({ color:c, transparent:true, opacity:.92 }));
  const renkler = { hazir:0x80dcbd, bekle:0xf5be75, hata:0xe47a64, sol:0x819eae };
  const mod = ["cephebakimi", "fenernobeti", "pitservisi"];
  const arkaX = [30, 145, 32];
  const sureler = [48, 54, 42];
  const minimal = () => ({ x:0, y:0, is:false, taraf:0 });
  const adlar = ["Cephe Bakımı", "Deniz Feneri Nöbeti", "Pit Servisi"];
  const yardim = [
    "Gövdenle yana yönel, sol elini kaldırıp indirerek yüksekliği ayarla; sağ elin omuz hizasında temizlik yapar. Klavye: yön tuşları ve Boşluk.",
    "Gövdeni yana yatırarak projektörü geminin işaretine çevir ve üzerinde tut. Klavye: sol ve sağ.",
    "Yeşil aralıkta ekranda gösterilen elini kısa süre kaldır. Her dokunuştan sonra elini indir. Klavye: sol ve sağ.",
  ];
  const ciftAdlar = ["Cephe Bakımı Yarışı", "Deniz Feneri Yarışı", "Pit Servisi Yarışı"];
  const ciftNot = "Klavye: P1 WASD ve F, P2 yön tuşları ve Enter.";
  const mobilNot = [
    "Dokunmatik: panelin üzerinde parmağını basılı tut",
    "Dokunmatik: geminin işaretini basılı tut",
    "Dokunmatik: doğru anda gösterilen ekran yarısına dokun",
  ];
  const etiket = [(s)=>`${s.adim}/6`, (s)=>`${s.gemi}/4  •  ${Math.floor(s.kilit/2.15*100)}%`,
    (s)=>`${s.adim}/4  •  ${s.somun}/3  •  ${pitTaraf(s)<0?T("Sol"):T("Sağ")}`];

  function cephe(g, _, iki) {
    const metal = [], beton = [], uzak = [];
    const camD = O.dokuYap(384, 256, (c,w,h) => {
      const gr = c.createLinearGradient(0,0,w*.84,h);
      gr.addColorStop(0,"#b8c1ca");gr.addColorStop(.17,"#d7c2a0");gr.addColorStop(.50,"#677a85");gr.addColorStop(1,"#344b60");
      c.fillStyle=gr;c.fillRect(0,0,w,h);
      // Different building profiles, inset dark glass, and a sloping street reflected far below.
      for(let i=0;i<23;i++){
        const x=i*w/22, y=h*(.39+.31*(Math.sin(i*15.79)*.5+.5)), bw=w*(.036+(i%4)*.007);
        c.fillStyle=["#657785","#4e5e6d","#637075","#858b88"][i%4];c.fillRect(x,y,bw,h-y);
        c.fillStyle="#9b9f9b";c.fillRect(x,y,bw,2);c.fillRect(x+bw-2,y,2,h-y);
        for(let j=1;j<15;j++){
          const fy=y+(h-y)*j/15;
          c.fillStyle=j%5===0?"rgba(201,180,149,.62)":"rgba(36,53,68,.45)";
          c.fillRect(x+2,fy,bw-4,1.5);
        }
      }
      const glow=c.createRadialGradient(w*.22,h*.29,0,w*.22,h*.29,w*.55);
      glow.addColorStop(0,"rgba(247,201,137,.68)");glow.addColorStop(.42,"rgba(222,192,149,.21)");glow.addColorStop(1,"rgba(220,185,122,0)");
      c.fillStyle=glow;c.fillRect(0,0,w,h);
      c.fillStyle="rgba(222,234,235,.18)";c.fillRect(w*.36,0,2,h);
      c.strokeStyle="rgba(184,215,231,.24)";c.beginPath();c.moveTo(0,h*.56);c.lineTo(w,h*.70);c.stroke();
    });
    const kirD = O.dokuYap(160, 128, (c,w,h) => {
      const gr = c.createLinearGradient(0,0,0,h);
      gr.addColorStop(0,"rgba(137,146,135,.09)");gr.addColorStop(1,"rgba(94,94,82,.89)");
      c.fillStyle=gr;c.fillRect(0,0,w,h);
      for(let i=0;i<425;i++) {
        const x=(Math.sin(i*49.13)+1)*w/2, y=(Math.sin(i*66.49)+1)*h/2;
        c.fillStyle=i%2?"rgba(173,169,152,.22)":"rgba(56,54,48,.41)";
        c.fillRect(x,y,1+i%2,5+i%49);
      }
    });
    const ortakCam = mat("cam", 0xcbdbe9, { map:camD, roughness:.21, metalness:.22, emissive:0x365065, emissiveIntensity:.32 });
    const kir = [], isik = [];
    for(const [x,y] of PANO) {
      levha(g,3.21,2.48,ortakCam,x,y,0);
      kir.push(levha(g,3.15,2.42,new THREE.MeshBasicMaterial({
        map:kirD,transparent:true,depthWrite:false, color:0xcfbb91 }),x,y,.023));
      const led = new THREE.MeshBasicMaterial({color:renkler.sol});
      ekle(g,new THREE.BoxGeometry(.23,.045,.072),led,x+1.39,y-1.12,.076); isik.push(led);
    }
    // Extended storeys beyond the six-part work area.
    for(const y of [-6.75,-4.15,-1.55,6.25,8.85]) for(const x of [-6.6,-3.3,0,3.3,6.6]) levha(g,3.21,2.50,ortakCam,x,y,-.025);
    for(const x of [-6.6,6.6]) for(const y of [1.05,3.65])levha(g,3.21,2.50,ortakCam,x,y,-.025);
    for (let x=-8.25;x<=8.25;x+=3.3) kutu(metal,0x454e50,x,1.65,.039,.104,17.4,.17);
    for (let i=0;i<8;i++) kutu(metal,0x505b63,0,-8.05+i*2.60,.058,16.5,.102,.16);
    kutu(beton,0x6b7270,0,-8.5,-1,17.35,1.1,2); kutu(beton,0x69716e,0,10.2,-1,17.35,.64,2);
    kutu(beton,0x696f6b,0,-35,-9,18,46,17.6);
    kutu(beton,0x464945,0,-51,18,170,.45,145);
    // Scaffold and worn guard rails. Only the near front rail is lowered below the working sightline.
    kutu(metal,0x696155,0,-1.03,2.48,10,.19,1.72);
    for(let i=0;i<27;i++) kutu(metal,i%4===0?0x7c775f:0x585c57,-4.77+i*.365,-.919,2.49,.036,.036,1.66);
    for(const x of [-4.83,4.83,0])kutu(metal,0x696455,x,-.57,3.25,.065,.87,.061);
    for(const y of [-.56,-.23])kutu(metal,0x6e6d60,0,y,3.28,9.70,.057,.062);
    for(const x of [-4.84,4.84]){
      kutu(metal,0x8b7d61,x,-.18,2.55,.06,.275,1.63);
      for(const z of [1.66,3.3]){kutu(metal,0x787b70,x,-.51,z,.071,.98,.081);sil(metal,0x414c52,x,4.4,z,.022,9.5,0,0,12);}
      kutu(metal,0x584e39,x,-.65,1.82,.35,.54,.35);
    }
    for(const x of [-4.9,4.9]){
      kutu(metal,0x596267,x,-.31,2.45,.28,.69,.23);
      kutu(metal,0xb18144,x,-.071,2.48,.32,.18,.31);
      for(let j=0;j<4;j++)kutu(metal,0x333c40,x-.14+j*.086,-.08,2.646,.026,.14,.026,0,0,-.35);
      C.boruL(metal,0x5f686e,x,-.03,2.68,x+.19,8.76,2.68,.028);
      C.boruL(metal,0xbc965a,x+.094,-.03,2.67,x+.266,8.76,2.67,.011);
    }
    for(let i=0;i<18;i++){
      const x = (i%2?-1:1)*(13 + i%6*4.9 + (i>>2)*1.72), z=18-i*7.4;
      const h=23+(i*13%28);
      kutu(uzak, [0x505d62,0x617072,0x525b60,0x696960][i%4],x,-51+h/2,z,4+i%3*2.2,h,5+i%4);
      for(let j=0;j<9;j++)kutu(uzak,0x6b7979,x,-50+j*(h-1)/9,z+2.52+i%4*.5,2.5+i%3*1.35,.085,.043);
    }
    sabit(g,beton,"beton");sabit(g,metal,"metal");sabit(g,uzak,"beton");
    const aim = halka(.33,.017,renkler.bekle);g.add(aim);
    const hedef = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(3.04,2.27)),
      new THREE.LineBasicMaterial({color:renkler.bekle,transparent:true,opacity:.9}));g.add(hedef);
    // Short squeegee head, in-scene feedback rather than an oversized pointer sprite.
    const kol = [], bau = new THREE.Group();
    kutu(kol,0x52544d,0,-.12,.13,.057,.55,.065,0,0,.29);
    kutu(kol,0x46494b,0,.11,.065,.54,.05,.10);
    kutu(kol,0x9f9a7f,0,.137,.065,.55,.026,.095);
    sabit(bau,kol,"metal");g.add(bau);
    return { kamera:[iki?[.22,4.0,12.65]:[1.58,4.05,10.85],[0,1.95,0]], ciz(s, girdi, zaman) {
      const n = CEPHE_SIRA[s.adim]; hedef.visible=n!==undefined;
      if (n!==undefined) {
        const [x,y]=PANO[n]; hedef.position.set(x,y,.042);
        hedef.material.color.set(girdi.is&&Math.abs(s.x-x)<1.3&&Math.abs(s.y-y)<.94?renkler.hazir:renkler.bekle);
      }
      for(let i=0;i<PANO.length;i++){
        kir[i].visible=s.kir[i]>.001; kir[i].material.opacity=s.kir[i];
        isik[i].color.set(s.kir[i]===0?renkler.hazir:n===i?renkler.bekle:renkler.sol);
      }
      aim.position.set(s.x,s.y,.17); aim.material.color.set(girdi.is?renkler.hazir:renkler.bekle);
      bau.position.set(s.x, s.y+(girdi.is?Math.sin(zaman*14)*.09:0),.17);
    }};
  }

  function fener(g, _, iki) {
    const beton=[], metal=[], cam=[], kayalar=[];
    const deniz=C.suDoku(12,30);
    const su=levha(g,260,350,C.suMalzeme(deniz,{color:0x637887}),0,-3.9,-105); su.rotation.x=-PI/2;
    const kaya=sporKayalik(O,16,12);
    for(let i=0;i<18;i++){
      const x=(i-7)*1.57, z=(i%5)*1.37 + 2;
      kayalar.push(O.p(kaya,[0x5c615e,0x666962,0x66675e][i%3],x,-4.2,z,.18,i*.59,.18,2.7+i%3*1.2,2.1+i%4*.42,2.7));
    }
    for(let i=0;i<18;i++){
      const x=-(i*3.33+8.8)+Math.sin(i*.91)*2.25, z=-(i*4.8+5.0)+Math.cos(i*1.81)*2.3;
      const taban=-6.1+Math.sin(i*.83)*.86;
      kayalar.push(O.p(kaya,[0x505957,0x5a6364,0x606865,0x5c6157][i%4],x,taban,z,
        .12*Math.cos(i),i*.93,.27*Math.sin(i*2.23),4.7+i*.32,2.8+i*.27+Math.sin(i*2)*.41,6.6+i*.49));
      if(i%2===0)kayalar.push(O.p(kaya,0x60645d,x+3.61,taban-1.13,z+.75,.24,i*.53,.19,3.6+i*.19,2.3,5.2+i*.28));
    }
    const rock=C.dogal.clone();C.kaplama.uygula(rock,"kaya","zy");g.add(K.ag(kayalar,false,rock));
    sil(beton,0x9b9d92,0,-3.02,1,2.9,1.9,0,0,36);
    for(let i=0;i<7;i++)sil(beton,[0x99958b,0x9c9a91,0x827771,0x8c8e82][i%4],0,-1.55+i*.57,1,1.75-i*.083,.574,0,0,36);
    for(const y of [2.16,2.28])sil(metal,0x5c6263,0,y,1,1.53,.11,0,0,32);
    sil(beton,0x8b8e86,0,3.79,1,1.25,.28,0,0,36);
    sil(metal,0x545e61,0,4.02,1,1.11,.19,0,0,30);
    const go = new THREE.Mesh(new THREE.ConeGeometry(1.18,.62,36),mat("metal",0x697172));go.position.set(0,4.42,1);g.add(go);
    for(let j=0;j<12;j++) {
      const a=j*PI/6;
      sil(metal,0x697475,Math.cos(a)*1.18,3.07,1+Math.sin(a)*1.18,.037,1.42,0,0,10);
      sil(metal,0x626862,Math.cos(a)*1.52,2.51,1+Math.sin(a)*1.52,.025,.56,0,0,10);
    }
    const rail = halka(1.52,.022,0x879492);rail.rotation.x=PI/2;rail.position.set(0,2.77,1);g.add(rail);
    sil(cam,0x58737d,0,3.05,1,1.145,1.36,0,0,36);
    g.add(K.ag(cam,false,new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.37,roughness:.21,metalness:.12,depthWrite:false})));
    sabit(g,beton,"beton");sabit(g,metal,"metal");
    const far=115, coneGeo = new THREE.ConeGeometry(10.7,far,32,1,true);
    coneGeo.translate(0,-far/2,0); coneGeo.rotateX(PI/2);
    const beam = ekle(g,coneGeo,new THREE.ShaderMaterial({
      transparent:true,depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending,
      uniforms:{parlak:{value:.18}},
      vertexShader:"varying float iler; void main(){iler=clamp(-position.z/115.0,0.0,1.0);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:"varying float iler; uniform float parlak; void main(){gl_FragColor=vec4(.87,.83,.62,(1.0-iler)*parlak);}"
    }),0,3.06,-.25);
    const optik=new THREE.Group(), bronz=mat("metal",0xb6935c,{metalness:.61,roughness:.42});
    const glass=new THREE.MeshPhysicalMaterial({color:0xebc383,transparent:true,opacity:.47,roughness:.28,
      metalness:.18,clearcoat:.61,side:THREE.DoubleSide,depthWrite:false,emissive:0x8f5927,emissiveIntensity:.36});
    ekle(optik,new THREE.CylinderGeometry(.32,.40,.13,24),bronz,0,-.46,0);
    ekle(optik,new THREE.CylinderGeometry(.36,.32,.10,24),bronz,0,.43,0);
    for(let i=0;i<11;i++){
      const y=-.41+i*.077,r=.298+.14*Math.sin(i*PI/10);
      const ring=ekle(optik,new THREE.TorusGeometry(r,.026,6,28),i%3===0?bronz:glass,0,y,0);
      ring.rotation.x=PI/2;
    }
    ekle(optik,new THREE.SphereGeometry(.18,16,10),new THREE.MeshBasicMaterial({color:0xffe9b8}),0,0,0);
    const cage=[];
    for(let j=0;j<4;j++){
      const a=j*PI/2+PI*.25;sil(cage,0x7f7359,Math.cos(a)*.43,0,Math.sin(a)*.43,.015,.89,0,0,9);
    }
    sabit(optik,cage,"metal");g.add(optik);
    const gemi=new THREE.Group(), ust=[];
    // Cross sections taper to the stem and transom; all bands share the same continuous hull.
    const profil=[
      [-3.3,.38,-.34],[-2.85,.65,-.58],[-2.0,.81,-.66],[-.6,.85,-.70],[.94,.82,-.63],
      [1.86,.68,-.54],[2.48,.50,-.37],[3.01,.27,-.16],[3.52,.043,.14],
    ];
    const bant = [[.29,1],[.12,1],[-.09,.94],[-.55,.62]];
    const vtx=[], hullColors=[], ix=[], ton=[0x8d968b,0x5b696d,0x62514a,0x473e3b];
    for(const [x,w,govdeAlt] of profil) for(let j=0;j<bant.length;j++) {
      const [y,z]=bant[j], col=new THREE.Color(ton[j]);
      for(const yan of [-1,1]){
        vtx.push(x, j===3?govdeAlt:y,yan*w*z);
        hullColors.push(col.r,col.g,col.b);
      }
    }
    for(let i=0;i<profil.length-1;i++){
      const base=i*8, next=base+8;
      for(let j=0;j<3;j++)for(const k of [0,1]){
        const a=base+j*2+k,b=next+j*2+k,c=b+2,d=a+2;
        if(k)ix.push(a,c,b,a,d,c);else ix.push(a,b,c,a,c,d);
      }
      ix.push(base,base+1,next+1,base,next+1,next);
      const a=base+6,b=next+6;ix.push(a,b,b+1,a,b+1,a+1);
    }
    ix.push(0,2,3,0,3,1,2,4,5,2,5,3,4,6,7,4,7,5);
    const hulGeo=new THREE.BufferGeometry();
    hulGeo.setAttribute("position",new THREE.Float32BufferAttribute(vtx,3));
    hulGeo.setAttribute("color",new THREE.Float32BufferAttribute(hullColors,3));
    hulGeo.setIndex(ix);hulGeo.computeVertexNormals();
    const hulMat=new THREE.MeshStandardMaterial({vertexColors:true,color:0xffffff,
      roughness:.62,metalness:.34,side:THREE.DoubleSide,envMapIntensity:.45});
    O.triplanarPbrUygula?.(hulMat, { olcek: 0.75, ton: 0.14, puruz: 0.22, kabarti: 0.026, ao: 0.10, anahtar: "gemiGovde" });
    ekle(gemi,hulGeo,hulMat,0,0,0);
    const kupeste=[];
    for(let i=0;i<profil.length;i++) {
      const [x,w]=profil[i];
      for(const yan of [-1,1]){
        const z=yan*w*.96;
        C.boruL(kupeste,0x748082,x,.28,z,x,.58,z,.022);
        if(i+1<profil.length){
          const [nx,nw]=profil[i+1];C.boruL(kupeste,0x748082,x,.58,z,nx,.58,yan*nw*.96,.021);
        }
      }
    }
    sabit(gemi,kupeste,"metal");
    kutu(ust,0x9a9d91,-1.4,.74,0,1.75,1.02,1.31);
    kutu(ust,0x485c64,-1.35,1.03,.674,1.36,.22,.028);
    kutu(ust,0x7a7d6e,-1.45,1.30,0,1.98,.13,1.45);
    sil(ust,0x4d595c,-1.65,1.74,0,.038,.92,0,0,12);
    for(let j=0;j<3;j++)kutu(ust,0x756654,.09+j*.69,.41,0,.59,.32,1.22);
    sabit(gemi,ust,"metal");
    const lamba = ekle(gemi,new THREE.SphereGeometry(.11,12,10),new THREE.MeshBasicMaterial({color:0xfbe7a5}),-1.6,2.04,0);
    g.add(gemi);
    const isaret=halka(1.26,.069,renkler.bekle);g.add(isaret);
    const bas=halka(.68,.067,renkler.sol);g.add(bas);
    const cak = ekle(gemi,new THREE.SphereGeometry(.17,12,9),new THREE.MeshBasicMaterial({color:0xf9daa3}),1.88,1.04,0);
    const izGeo=new THREE.BufferGeometry(), izUz=19;
    izGeo.setAttribute("position",new THREE.Float32BufferAttribute([
      -2.95,-.06,-.35,-2.95,-.06,.35,-izUz,-.06,6.4,-izUz,-.06,-6.4
    ],3));
    izGeo.setAttribute("uv",new THREE.Float32BufferAttribute([.47,0,.53,0,1,1,0,1],2));
    izGeo.setIndex([0,1,2,0,2,3]);
    const iz=ekle(gemi,izGeo,new THREE.ShaderMaterial({
      transparent:true, depthWrite:false, side:THREE.DoubleSide,
      uniforms:{t:{value:0}},
      vertexShader:"varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:"varying vec2 q;uniform float t;void main(){float a=abs((q.x-.5)*2.);float r=exp(-pow((a-q.y*.64)*19.,2.)); float f=.4+.6*cos(q.y*56.-t*6.+q.x*49.);gl_FragColor=vec4(.72,.8,.78,(1.-q.y)*(.18*r*f+.037));}",
    }),0,-.19,0);
    return {kamera:[[iki?0:4.55,8.9,12.9],[0,-1.7,-38]],ciz(s, _, zaman){
      const {aci,uzak}=fenerRota(s), rota=Math.sin(aci)*uzak,z=-Math.cos(aci)*uzak;
      gemi.visible=!s.bitti; isaret.visible=!s.bitti;
      gemi.position.set(rota,-3.7+Math.sin(zaman*2.2)*.10,z);
      gemi.rotation.y=s.gecis%2?PI:0; gemi.rotation.z=Math.sin(zaman*1.2)*.023;
      gemi.scale.set(1+(.15*(s.gecis%3)),1+(.1*(s.gecis%2)),1+(.21*(s.gecis%3))); iz.material.uniforms.t.value=zaman;
      cak.visible=Math.sin(zaman*2.4)>.5;
      lamba.material.color.set(s.dogru?0xe2ffde:Math.sin(zaman*4)>.0?0xffe7a5:0x8e775d);
      isaret.position.set(rota,.19,z);isaret.material.color.set(s.dogru?renkler.hazir:renkler.bekle);
      isaret.scale.setScalar(uzak/36);
      beam.rotation.y=-s.aci; beam.material.uniforms.parlak.value=s.dogru?.28:.17;
      optik.position.set(Math.sin(s.aci)*.24,3.06,1-Math.cos(s.aci)*.24);optik.rotation.y=-s.aci;
      bas.position.set(Math.sin(s.aci)*uzak,.19,-Math.cos(s.aci)*uzak); bas.scale.setScalar(uzak/50);
      deniz.offset.y=zaman*.033; deniz.offset.x=zaman*.013;
    }};
  }

  function pit(g, i, iki) {
    const metal=[], beton=[], boya=[], lamba=[];
    kutu(beton,0x75777a,0,-.305,-.65,12,.56,15.6);
    kutu(beton,0x666763,0,2.4,-7.9,12.1,5.5,.52);
    for(const yan of [-1,1]){
      kutu(beton,0x575d5e,yan*6.07,2.4,-3.55,.39,5.54,9.3);
      for(const z of [1.1,-3.03,-7.42]){
        kutu(metal,0x4f5555,yan*5.9,2.35,z,.28,5.18,.38);
        kutu(metal,0x434a4e,yan*5.66,.11,z,.66,.13,.82);
      }
      kutu(metal,0x5d615f,yan*5.72,4.95,-2.9,.18,.22,10.23);
      kutu(boya,0xb29863,yan*2.72,.001,0,.067,.012,7.02);
      kutu(boya,0x867752,yan*2.89,.005,-3.24,.29,.011,.073);
      kutu(boya,0x867752,yan*2.89,.005,3.27,.29,.011,.073);
      for(const z of [-6.3,-3.8,-1.25]){
        kutu(metal,0x4c5757,yan*5.07,.71,z,1.04,1.49,1.32);
        kutu(metal,0x625d50,yan*5.07,1.43,z,1.09,.13,1.41);
        for(let j=0;j<4;j++) {
          kutu(boya,0x5a655e,yan*4.529,.23+j*.262,z,.044,.202,1.18);
          kutu(metal,0x8f9183,yan*4.494,.273+j*.262,z,.036,.023,.51);
        }
      }
    }
    for(const z of [-6.13,-2.95,.28]){
      kutu(metal,0x4a4b45,0,4.92,z,11.62,.19,.19);
      for(const x of [-3.52,3.52]){
        kutu(metal,0x606563,x,4.16,z,2.57,.24,.26);
        kutu(lamba,0xe2e4d8,x,4.018,z,2.4,.047,.17);
      }
    }
    // Wall fire-proof access door, slatted extraction and spare wheel rack.
    kutu(metal,0x42494a,1.55,1.2,-7.58,2.18,2.42,.14);
    kutu(boya,0x596162,1.55,1.17,-7.474,1.95,2.25,.056);
    kutu(metal,0xa5ada3,2.22,1.16,-7.425,.25,.033,.048);
    for(let j=0;j<14;j++)kutu(metal,0x4c5657,1.55,3.1+j*.082,-7.57,2.3,.04,.11);
    for(const y of [.16,1.01,1.82]){
      kutu(metal,0x484d4b,-3.36,y,-7.03,3.64,.14,1.01);
      if(y>1.1)continue;
      for(let j=0;j<4;j++){
        const x=-4.64+j*.85; sil(metal,0x3e4144,x,y+.38,-7.12,.343,.28,0,PI/2,26);
        sil(metal,0x929490,x+.149,y+.38,-7.12,.234,.022,0,PI/2,24);
      }
    }
    kutu(metal,0x7e8185,0,.021,-.04,3.6,.036,4.72);
    kutu(metal,0x50565a,0,.045,-.04,3.41,.019,4.45);
    for(const yan of [-1,1]){
      const r=yan*3.53;
      kutu(boya,0x484c55,r,.016,-.05,1.05,.017,3.33);
      kutu(boya,0x74605b,r,.028,-1.64,1.05,.041,.12);
      kutu(boya,0x74605b,r,.028,1.54,1.05,.041,.12);
      for(let j=0;j<16;j++)kutu(metal,[0x535d67,0x515a5c,0x55585d][j%3],r,.028,j*.21-1.61,.99,.018,.065);
    }
    for (let j=0;j<12;j++) {
      const x=-1.58+j*.287;
      kutu(boya,0xc0a46b,x,.058,-2.15,.117,.008,.29,0,.46,0);
      kutu(boya,0xc0a46b,x,.058,2.08,.117,.008,.29,0,-.46,0);
    }
    kutu(boya,0x899488,0,.017,3.65,5.35,.013,.07);
    for(const x of [-1.4,1.4]){
      kutu(metal,0x6b6c64,x,.06,0,.61,.085,4.30);
      kutu(boya,0xa39164,x,.11,0,.61,.027,4.13);
    }
    for(const yan of [-1,1]){
      const x=yan*4.52,z=1.73;
      kutu(boya,yan<0?0x633c37:0x4b5761,x,.71,z, .83,1.21,.65);
      kutu(metal,0x777d83,x,1.36,z,.89,.105,.74);
      for(let j=0;j<5;j++){
        kutu(metal,0x555d63,x,.36+j*.173,z+.339,.69,.12,.037);
        kutu(metal,0x9aa4aa,x,.387+j*.173,z+.364,.29,.024,.042);
      }
      for(const z1 of [2.19,2.73]){
        sil(metal,0x53585c,x,.12,z1,.089,.058,0,0,13);
        C.boruL(metal,0x474d50,x,.083,z1,x-.79*yan,.062,z1+.17,.022);
      }
      for(const z1 of [-2.82,-2.12]){
        sil(metal,0x3a4046,x,.37,z1,.347,.216,0,PI*.5,24);
        sil(metal,0xa2a4a6,x-yan*.121,.37,z1,.218,.033,0,PI*.5,22);
        for(let j=0;j<5;j++){
          const a=j*PI*.4;
          C.boruL(metal,0x6b7073,x-yan*.148,.37,z1,x-yan*.148,.37+.195*Math.sin(a),z1+.195*Math.cos(a),.016);
        }
      }
    }
    // Tire chalk and dull oil scars bleed into the concrete, outside the working markers.
    const scars=[];
    for(let j=0;j<42;j++){
      const x=Math.sin(j*4.52)*5.68,z=Math.sin(j*6.2)*6.7;
      if(Math.abs(x)<1.8)continue;
      kutu(scars,[0x424b54,0x64594f,0x5a5c5d][j%3],x,.002,z,.13+.62*(j%5)/5,.007,.065+.22*(j%6)/6,0,j*.61,0);
    }
    g.add(K.ag(scars,false,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.69,metalness:.11,transparent:true,opacity:.37})));
    sabit(g,beton,"beton");sabit(g,metal,"metal");sabit(g,boya,"boya");
    g.add(K.ag(lamba,false,new THREE.MeshBasicMaterial({vertexColors:true})));
    const spotD=O.dokuYap(96,96,(c,w,h)=>{
      const d=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
      d.addColorStop(0,"rgba(196,218,239,.47)");d.addColorStop(.36,"rgba(186,207,231,.27)");
      d.addColorStop(.75,"rgba(162,190,217,.09)");d.addColorStop(1,"rgba(158,183,211,0)");
      c.fillStyle=d;c.fillRect(0,0,w,h);
    });
    const spotM=new THREE.MeshBasicMaterial({map:spotD,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      opacity:.63, color:0xc6d9f8});
    for(const z of [-5.7,-2.63,.57,3.4])for(const x of [-3,3]){
      const v=levha(g,5.8,4.36,spotM,x,.066,z);v.rotation.x=-PI/2;
    }
    const araba = C.arabaYap(i?0x314f68:0x923d2d,"spor");
    araba.scale.setScalar(1.41);araba.position.y=.16;g.add(araba);
    const aerokit=[];
    for(const x of [-.49,.49])kutu(aerokit,0x383e42,x,.92,1.46,.067,.18,.21,0,0,0);
    kutu(aerokit,0x4b4d51,0,1.03,1.47,1.68,.062,.31,0,0,0);
    for(const x of [-.83,.83])kutu(aerokit,0x404448,x,1.03,1.47,.048,.137,.33);
    for(const x of [-.32,.32]){
      sil(aerokit,0x979a95,x,.36,1.81,.059,.125,PI/2,0,20);
      sil(aerokit,0x343a3c,x,.36,1.877,.044,.009,PI/2,0,20);
    }
    sabit(araba,aerokit,"metal");
    const teker = araba.userData.tekerler.map(({m},j) => {
      const x=m.position.x*1.41,z=m.position.z*1.41, y=m.position.y*1.41+.16, yan=Math.sign(x);
      const porya=new THREE.Group(), pad=[];
      sil(pad,0x525859,0,0,0,.229,.088,0,PI*.5,30);
      sil(pad,0xb4b6b3,yan*.053,0,0,.257,.039,0,PI*.5,32);
      sil(pad,0x575c5c,yan*.081,0,0,.12,.037,0,PI*.5,22);
      kutu(pad,0x8a4539,-yan*.012,.093,-.199,.15,.18,.15);
      for(let k=0;k<14;k++){
        const a=k*PI/7;
        sil(pad,0x596063,yan*.077,Math.cos(a)*.203,Math.sin(a)*.203,.012,.008,0,PI*.5,7);
        if(k<5){
          const b=k*PI*.4;
          sil(pad,0x898d90,yan*.107,Math.cos(b)*.079,Math.sin(b)*.079,.021,.036,0,PI*.5,9);
        }
      }
      sabit(porya,pad,"metal");
      porya.position.set(x-yan*.10,y,z);porya.visible=false;g.add(porya);
      const lamba=halka(.32,.029,renkler.sol);
      lamba.position.set(x+Math.sign(x)*.39,.99,z);lamba.rotation.x=-PI/2;g.add(lamba);
      return {x,z,lamba,m,j,porya,basX:m.position.x};
    });
    const panel=new THREE.Group();panel.position.set(0,.63,3.25);panel.rotation.x=-.40;g.add(panel);
    ekle(panel,new THREE.BoxGeometry(3.35,.46,.138),mat("metal",0x252e31),0,0,-.035);
    const led=renk=>new THREE.MeshBasicMaterial({color:renk});
    ekle(panel,new THREE.BoxGeometry(2.91,.081,.028),led(0x768083),0,0,.028);
    const l=2.91, yesX=(PIT_BAS+PIT_SON)/(2*PIT_DONGU);
    ekle(panel,new THREE.BoxGeometry(l*(PIT_SON-PIT_BAS)/PIT_DONGU,.087,.035),led(renkler.hazir),l*(yesX-.5),0,.038);
    const saat=ekle(panel,new THREE.BoxGeometry(.076,.162,.05),led(0xefefe2),-1.45,0,.076);
    const yonIsik=[-1,1].map(x=>ekle(panel,new THREE.BoxGeometry(.22,.069,.041),led(renkler.sol),x*1.39,.138,.043));
    const alet=new THREE.Group(), pa=[];
    kutu(pa,0x303735,0,0,0,.24,.25,.43);
    kutu(pa,0x8e7650,0,-.049,.018,.17,.27,.40);
    kutu(pa,0x424d4c,0,-.21,.16,.123,.31,.185,.18);
    sil(pa,0x91988e,0,0,-.29,.063,.15,PI/2,0,18);
    sil(pa,0x555f61,0,0,-.401,.039,.13,PI/2,0,14);
    sabit(alet,pa,"metal");g.add(alet);
    return {kamera:[[iki?.34:1.95,7.82,8.29],[0,.22,-.21]],ciz(s, _, zaman){
      const o=PIT_SIRA[s.adim]; const uygun=s.faz>=PIT_BAS&&s.faz<=PIT_SON;
      saat.position.x=l*(s.faz/PIT_DONGU-.5);
      saat.material.color.set(s.hata>0?renkler.hata:uygun?0xe1ffe7:0xefefe2);
      yonIsik.forEach((a,j)=>a.material.color.set(s.bitti?renkler.hazir:pitTaraf(s)===(j?1:-1)?renkler.bekle:renkler.sol));
      teker.forEach(({m,lamba,j,porya,basX})=>{
        const i=PIT_SIRA.indexOf(j);
        lamba.material.color.set(i<s.adim?renkler.hazir:o===j?(uygun?renkler.hazir:renkler.bekle):renkler.sol);
        lamba.material.opacity=o===j?.94:i<s.adim?.72:.38;
        lamba.scale.setScalar(o===j?1.02+.058*Math.sin(zaman*5):.86);
        const servis=o===j, ayrik=servis?Math.min(1,Math.abs(s.somun)*1.1+.65):0;
        m.position.x=basX+Math.sign(basX)*.58*ayrik;
        m.rotation.x=servis?s.somun*PI/3:0;
        porya.visible=servis;
      });
      alet.visible=o!==undefined;
      if(o!==undefined){
        alet.position.set(teker[o].x+Math.sign(teker[o].x)*.78,.65+Math.sin(s.faz*PI/PIT_DONGU)*.07,teker[o].z);
        alet.rotation.y=Math.sign(teker[o].x)*PI/2;
      }
    }};
  }

  const hazirla = [cepheYeni,fenerYeni,pitYeni], sim = [cepheAdim,fenerAdim,pitAdim], dekor = [cephe,fener,pit];
  function oyun(n, iki) {
    const id=mod[n]+(iki?"2":""), adet=iki?2:1;
    let grup, sahneler, durumlar, kalan, toplamZ, bitisT, tamam, girdi, basinclar;
    let kameraIzi = [], gizlenen=[];
    const kameralar=Array.from({length:adet},K.kamYeni);
    const isaretKam=new THREE.PerspectiveCamera(), ndc=new THREE.Vector2(), isin=new THREE.Raycaster();
    const hedefNokta=new THREE.Vector3(), isaretDuzlem=new THREE.Plane(new THREE.Vector3(0,0,1),0);
    function dokunNokta(i,p,derinlik) {
      const k=kameralar[i];
      isaretKam.position.copy(k.poz);isaretKam.lookAt(k.bak);
      isaretKam.aspect=O.kamera.aspect/(iki?2:1);isaretKam.fov=O.kamera.fov;
      isaretKam.updateProjectionMatrix();isaretKam.updateMatrixWorld();
      ndc.set((iki?p.x*2-i:p.x)*2-1,1-p.y*2);
      isin.setFromCamera(ndc,isaretKam);
      isaretDuzlem.constant=-derinlik;
      return isin.ray.intersectPlane(isaretDuzlem,hedefNokta);
    }
    const muzikZaman=()=>O.zaman();
    const temizle=()=>{for(const [g,v] of gizlenen) g.visible=v; gizlenen=[];};
    const tuslar = [["a","d","w","s","f"],["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Enter"]];
    const tuSec = (i,j) => iki ? !!O.tus[tuslar[i][j]] : !!(O.tus[tuslar[0][j]] || O.tus[tuslar[1][j]] || (j===4 && O.tus[" "]));
    const zor = (v,k) => Math.abs(v)<k?0:Math.sign(v)*sinir((Math.abs(v)-k)/(1-k),0,1);
    function pozAl(H,i){
      if (!H || H.var===false) { kameraIzi[i]=null; return; }
      const sol=O.elYuk(H,H.sol), sag=O.elYuk(H,H.sag);
      if(n===1){ kameraIzi[i]={ g:{x:zor(O.yatis(H)*2,.09),y:0,is:false,taraf:0}, t:toplamZ }; return; }
      const eski=kameraIzi[i]?.g?.taraf || 0;
      const l=sol!==null&&sol>=(eski===-1?.60:.73), r=sag!==null&&sag>=(eski===1?.60:.73);
      kameraIzi[i]={g:{ x:n===0?zor(O.yatis(H)*2,.08):0,
        y:n===0&&sol!==null?zor((sol-.43)*2.3,.21):0,
        is:n===0&&sag!==null&&sag>.61&&sag<1.25,
        taraf:l===r?0:l?-1:1 },t:toplamZ};
    }
    function girdiAl(i,dt){
      const x=Number(tuSec(i,1))-Number(tuSec(i,0));
      const y=Number(tuSec(i,2))-Number(tuSec(i,3));
      const bas=basinclar[i]; bas.t=Math.max(0,bas.t-dt);
      if(x || y || tuSec(i,4) || bas.t>0) {
        return {x,y,is:tuSec(i,4),taraf:bas.t>0?bas.taraf:x};
      }
      const p=O.isaretci;
      const alan=!iki?0:p.x<.5?0:1;
      if (p.basili && alan===i) {
        const nx=(iki?p.x*2-i:p.x)*2-1;
        if(n===0){
          const s=durumlar[i], nokta=dokunNokta(i,p,0);
          if(!nokta)return minimal();
          const tx=sinir(nokta.x-(iki?(i?1:-1)*arkaX[n]:0),-4.4,4.4),ty=sinir(nokta.y,.45,4.35);
          return {x:sinir((tx-s.x)*3,-1,1),y:sinir((ty-s.y)*3,-1,1),is:true,taraf:0};
        }
        if(n===1){
          const s=durumlar[i], rota=fenerRota(s), z=-Math.cos(rota.aci)*rota.uzak;
          const nokta=dokunNokta(i,p,z);
          if(!nokta)return minimal();
          const x=nokta.x-(iki?(i?1:-1)*arkaX[n]:0), aci=Math.atan2(x,-z);
          return { x:sinir((aci-s.aci)*8,-1,1),y:0,is:false,taraf:0 };
        }
        return {x:0,y:0,is:false,taraf:nx<0?-1:1};
      }
      const iz=kameraIzi[i];
      if (O.kameraKontrol()&&iz&&toplamZ-iz.t<.34) return iz.g;
      return minimal();
    }
    function ciz() {
      sahneler.forEach((s,i)=>s.ciz(durumlar[i],girdi[i],muzikZaman()));
      const [a,b]=durumlar;
      O.solYaz(iki?"P1  "+a.puan:T("Skor")+"  "+a.puan);
      O.sagYaz(iki?"P2  "+b.puan:Math.max(0,Math.ceil(kalan))+" s");
      O.sureBar(kalan/sureler[n]);
      K.hud(iki?"P1  "+etiket[n](a)+"   /   P2  "+etiket[n](b):etiket[n](a));
      O.hPoz.copy(kameralar[0].poz);O.hBak.copy(kameralar[0].bak);
      if(iki)O.ikiTakip({x:-arkaX[n],z:0},{x:arkaX[n],z:0},{y:8,geri:9,ileri:6,bol:true,hep:true,kameralar});
    }
    function sifir(){
      tamam=false;bitisT=null;toplamZ=0;kalan=sureler[n];
      kameraIzi=Array(adet).fill(null);girdi=Array.from({length:adet},minimal);
      durumlar=Array.from({length:adet},hazirla[n]);basinclar=Array.from({length:adet},()=>({t:0,taraf:0}));
    }
    return {
      id, esi:iki?mod[n]:undefined, ad:iki?ciftAdlar[n]:adlar[n], ikiKisi:iki, elSerbest:true, elGerek:n!==1, ayakGerek:false, oturarak:true,
      ipucu:yardim[n],
      ogretici:[
        {tr:["İşaretli panele nişan al","Projektörü gemiye çevir","Göstergedeki yeşil aralığı bekle"][n],
          a:K.PZ.duz,b:K.PZ.yana,efekt:["▣","⌁","▮"][n],sonuc:""},
        {tr:["Sağ elini omuz hizasında tut","Işığı geminin üzerinde tut","Gösterilen elini kaldır, sonra indir"][n],
          a:K.PZ.duz,b:K.PZ.direk,efekt:["↗","⊙","↔"][n],sonuc:""},
        {tr:mobilNot[n],a:K.PZ.duz,b:K.PZ.duz,efekt:"◉",sonuc:iki?ciftNot:""},
      ],
      kur(){
        grup=K.grupYap();sahneler=Array.from({length:adet},(_,i)=>{
          const g=new THREE.Group(), x=iki?(i?1:-1)*arkaX[n]:0;
          g.position.x=x;grup.add(g);const s=dekor[n](g,i,iki);
          kameralar[i].poz.set(...s.kamera[0]);kameralar[i].poz.x+=x;
          kameralar[i].bak.set(...s.kamera[1]);kameralar[i].bak.x+=x;
          return s;
        });
      },
      ac(){
        temizle();gizlenen=O.oyuncular().map(k=>[k.kok,k.kok.visible]);
        for(const [g] of gizlenen)g.visible=false;
        grup.visible=true;O.zeminGoster(false);O.fov(n===0?(iki?54:45):n===1?(iki?65:49):49);
        K.hudSifirla();sifir();ciz();
      },
      kapat(){grup.visible=false;temizle();O.zeminGoster(true);O.sureBar(null);},
      bekle(){ciz();},
      guncelle(dt){
        if(tamam)return 0;
        dt=sinir(dt,0,.10);
        if (bitisT!==null) {
          bitisT+=dt;
          if(bitisT>.7){
            tamam=true;O.sureBar(null);
            const [a,b]=durumlar, skor=iki?Math.max(a.puan,b.puan):a.puan;
            const kazan=n===1?a.gemi===4:a.bitti;
            const baslik=iki?(a.puan===b.puan?T("Berabere"):(a.puan>b.puan?"P1":"P2")+" "+T("kazandı!")):
              kazan?T("Görev tamam!"):T("Görev sona erdi");
            O.bitir(skor,{baslik,satir:iki?`P1: ${a.puan}  /  P2: ${b.puan}`:`${T("Skor")}: ${a.puan}`});
          }
          return 0;
        }
        kalan=Math.max(0,kalan-dt);toplamZ+=dt;
        durumlar.forEach((s,i)=>{
          girdi[i]=girdiAl(i,dt); const once=s.puan;
          sim[n](s,girdi[i],dt);
          if(s.puan>once)O.cal(n===0?"tikla":n===1?"gerilimFenerSinyal":"gerilimMetalTik",n===1?.43:.37, n===0?.72:1);
        });
        if(kalan===0||durumlar.every(s=>s.bitti))bitisT=0;
        ciz(); return 0;
      },
      tus(k) {
        if(n!==2)return;
        for(let i=0;i<adet;i++){
          const set=iki?tuslar[i].slice(0,2):["a","d","ArrowLeft","ArrowRight"];
          const ix=set.indexOf(k);
          if(ix>=0)basinclar[i]={t:.08,taraf:ix%2?1:-1};
        }
      },
      dokun(x){
        if(n!==2)return;
        const i=iki&&x>=.5?1:0,nx=(iki?x*2-i:x);
        basinclar[i]={t:.08,taraf:nx<.5?-1:1};
      },
      poz(P){ if(iki)O.ikiP().forEach((p,i)=>pozAl(p,i)); else pozAl(P,0); },
      onizle(){this.ac(); ciz();}
    };
  }
  return mod.flatMap((_,i)=>[oyun(i,false),oyun(i,true)]);
}
