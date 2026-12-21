// Interactive Game — DENİZALTI (1 kişi) ve DENİZALTI YARIŞI (2 kişi)
// Araştırma denizaltısıyla denizin dibinde parlayan elmasları topla. Dik dur: denizaltı ilerler. Yumruklar yönü çevirir.
// Ellerini kaldır: yüksel, indir: dal. Dikenli mayınlara ve kayalara çarpma! 2 kişi: elmasları paylaşırsınız, çok elmas toplayan kazanır.
import ortakKur from "./yeniOrtak.js";
import { yuzeyDokulari } from "./asinma-dokulari.js";
export default function denizaltiKur(O) {
  const K = ortakKur(O);
  const { THREE, PI, p, sil, kure, birlestir, sinirla } = O;
  const { us, kutu, silL, kureL, ag, grupYap, oyuncuYeni, surus, girdiOku, kamYeni, kamAyarla, hud, hudSifirla, surucuDurus, PZ } = K;
  const T = s => O.t(s);
  const SINIR = 58, AD = O.oyuncuAdlari, YMAX = 30;
  const KAYA = [[-18, -12, 12, 9], [22, -22, 14, 14], [30, 20, 10, 7], [-32, 24, 16, 16], [4, 28, 9, 6], [-8, -38, 11, 10], [42, -2, 9, 6], [-44, -16, 11, 8], [12, 2, 7, 5]];
  const yukH = (x, z) => { let h = 0; for (const [tx, tz, r, th] of KAYA) { const d = Math.hypot(x - tx, z - tz); if (d < r) h = Math.max(h, th * (1 - d / r)); } return h; };

  const mat = (props={}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .81, envMapIntensity: .035, ...props });
  const pas = mat({roughness:.84,metalness:.12});
  const karanlikCam = mat({roughness:.24, metalness:.18,envMapIntensity:.16});
  const lampMat = new THREE.MeshBasicMaterial({vertexColors:true, toneMapped:false});
  let kayaBump, tabanMat, kayaMat, optic, yipranmisCelik, enkazMat;
  // Mevcut parçaların ölçülerini koru; gövdedeki dikey tuz çizgileri ve oksit yalnız malzeme.
  function dokuluGemi(l) {
    yipranmisCelik ||= mat({roughness:.97,metalness:.19, ...yuzeyDokulari(THREE,'denizCelik'),bumpScale:.016});
    const geo=O.birlestir(l,true);
    const poz=geo.attributes.position, uv=geo.attributes.uv, renk=geo.attributes.color;
    const oksit = new THREE.Color(0x675044);
    // Tüpün kıvrımında projeksiyon çevrilmesin: boyuna göre u, gerçek yüksekliğe göre v.
    // Z'ye hafifçe X eklemek sağ ve sol tarafta izlerin birebir kopyalanmasını önler.
    for(let i=0;i<poz.count;i++){
      const x=poz.getX(i), y=poz.getY(i), z=poz.getZ(i);
      uv.setXY(i,z*.42+x*.17,y*.56+x*.13);
      const dikis=Math.max(0,1-4*Math.min(Math.abs(z+1.60),Math.abs(z-.71)));
      const iz=Math.max(0,Math.sin(6*x+3*y+z)*Math.sin(5*y-4*z));
      const agirlik=dikis*iz*.74;
      renk.setXYZ(i,THREE.MathUtils.lerp(renk.getX(i),oksit.r,agirlik),
        THREE.MathUtils.lerp(renk.getY(i),oksit.g,agirlik),THREE.MathUtils.lerp(renk.getZ(i),oksit.b,agirlik));
    }
    const mesh=new THREE.Mesh(geo,yipranmisCelik);
    mesh.receiveShadow=true;
    return mesh;
  }
  const kayalikAg = [];
  function kayaDokusu() {
    return kayaBump ||= O.dokuYap(256,256,(c,w,h)=>{
      const img=c.createImageData(w,h);
      for(let y=0,i=0;y<h;y++) for(let x=0;x<w;x++,i+=4){
        const n = Math.sin(x*.17+y*.21)*Math.sin(y*.24-x*.13)*13 + Math.sin(y*.56+Math.sin(x*.19)*3)*12 + Math.sin(x*.93+y*1.04)*7;
        img.data[i]=img.data[i+1]=img.data[i+2]=123+n; img.data[i+3]=255;
      }
      c.putImageData(img,0,0);
    }, 2, 2);
  }
  // Wreck surfaces share one textured draw, with the skin torn at both ribs and along the beam.
  function enkazYap(x, y, z, yaw, buyuk=1) {
    const tum=[],metal=[], g=new THREE.Group(), n=15, m=18;
    const renkler=[0x6d5948,0x423f34,0x604637,0x3d4238,0x735943];
    const profile=(t,a)=>{
      const r=.78+.88*Math.sin(t*PI)**.74, h=.33+.79*Math.sin(t*PI)**.78;
      return [Math.cos(a)*r+.18*Math.sin(t*PI*2),.31+Math.sin(a)*h,t*9.6-4.8];
    };
    const P=[], V=[], C=[], I=[], tone=new THREE.Color();
    for(let j=0;j<=n;j++)for(let k=0;k<=m;k++){
      const t=j/n, a=k/m*PI*1.68-PI*.34;
      const q=profile(t,a);q[2]+=(j===0||j===n)?.32*Math.sin(k*1.46+j):0;
      P.push(...q);V.push(t*3,k/m*1.7);tone.set(renkler[(j+3*k+(j*k%3))%renkler.length]).toArray(C,C.length);
      if(j<n&&k<m&&(j>2||k<6||k>10)&&(k<7||k>10||j%5<2)&&(j<11||k>2||k%2===0)){
        const v=j*(m+1)+k;I.push(v,v+1,v+m+1,v+1,v+m+2,v+m+1);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(V,2));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.setIndex(I);geo.computeVertexNormals();
    enkazMat ||= mat({...yuzeyDokulari(THREE,'denizCelik'),side:THREE.DoubleSide,bumpScale:.049,roughness:.88,metalness:.26});
    const kabuk=new THREE.Mesh(geo,enkazMat);kabuk.name='Yırtık paslı gövde';g.add(kabuk);
    for(let j=1;j<9;j++){
      const t=j/9;
      for(let k=1;k<13;k++){
        if((j*3+k)%9===0) continue;
        const q=profile(t,(k-1)/13*PI*1.69-PI*.34), a=profile(t,k/13*PI*1.69-PI*.34);
        K.cevre.boruL(metal,renkler[(j+k*2)%5],...q,...a,.043+(j%2)*.014);
      }
      for(const s of [-1,1]){
        const q=profile(t,s<0?PI*.98:PI*.03);
        if(j%2!==0) tum.push(p(O.simit(.14,.027,PI*2,12),0x867159,q[0]+s*.015,q[1],q[2],0,PI/2,0));
      }
    }
    for(const s of [-1,1]){
      for(let i=0;i<4;i++){
        const z0=-3.5+i*2.12;
        kutu(metal,renkler[(i+3)%5],s*(1.36+i*.07),-.14+i*.05,z0,.29,.06,1.53,0,s*(i*.16+.10),-.19*s);
        boruBag(metal,0x766857,s*.48,.32,z0,s*1.52,.15,z0-.39,.044);
      }
    }
    kutu(metal,0x584940,0,-.23,.3,.29,.29,8.57);
    kutu(metal,0x6d5744,0,.06,1.73,1.76,.073,3.54,0,.10,.09);
    for(const s of [-1,1]) {
      const q=new THREE.CatmullRomCurve3([[s*.7,.52,-2.8],[s*1.52,.89,-1.25],[s*2.23,.20,.85],[s*2.81,-.23,2.02]].map(p=>new THREE.Vector3(...p)));
      tum.push(p(new THREE.TubeGeometry(q,12,.032,6,false),0x443e32));
    }
    const donanim=new THREE.Mesh(birlestir(metal,true),enkazMat);g.add(donanim,ag(tum,false,pas));
    g.position.set(x,y,z);g.rotation.set(-.05,yaw,-.13);g.scale.setScalar(buyuk);return g;
  }
  function boruBag(l,renk,x1,y1,z1,x2,y2,z2,r){K.cevre.boruL(l,renk,x1,y1,z1,x2,y2,z2,r);}
  function optik() {
    if(optic) return optic;
    const shader=new THREE.ShaderMaterial({
      uniforms:{pik:{value:new THREE.Color(0x8cc6d3)}},
      vertexShader:`
        varying vec2 tex; varying vec3 vn,vp;
        void main(){tex=uv;vec4 m=modelViewMatrix*vec4(position,1.0);vn=normalMatrix*normal;vp=m.xyz;gl_Position=projectionMatrix*m;}
      `,
      fragmentShader:`
        uniform vec3 pik; varying vec2 tex; varying vec3 vn,vp;
        void main(){
          float u=tex.x, v=tex.y;
          float akis=smoothstep(0.0,.42,v)*pow(v,.72);
          float lif=.89+.11*cos(u*43.9823+v*15.);
          float kenar=smoothstep(.03,.46,abs(dot(normalize(vn),normalize(vp))));
          gl_FragColor=vec4(pik,akis*lif*(.24+.76*kenar)*.46);
          #include <colorspace_fragment>
        }
      `,
      transparent:true, side:THREE.DoubleSide, depthWrite:false, blending:THREE.AdditiveBlending
    });
    // Y=+height/2 is the cone tip. Rotate to point along the boat's forward axis.
    const shape=new THREE.ConeGeometry(3.1,24,25,1,true).rotateX(-PI/2).translate(0,0,12);
    return optic={shader,shape};
  }

  // Survey submersible: built-up matte sections, service skids and contrasting role markers.
  function denizaltiYap(renk) {
    const g = new THREE.Group(), l = [], kas = [], cam = [], isik = [];
    const govde = O.govde([{ z: -2.75, w: 0.3, h: 0.3, y: 0 }, { z: -2.18, w: 0.65, h: 0.56, y: 0 }, { z: -1.2, w: 0.98, h: 0.86, y: 0 }, { z: 0.6, w: 1.02, h: 0.87, y: 0 }, { z: 1.45, w: 0.93, h: 0.84, y: 0 }, { z: 1.8, w: 0.78, h: 0.73, y: 0 }], { n: 2.2 });
    l.push(p(govde, 0x526269, 0, 0, 0));
    l.push(p(govde, 0x2c3338, 0, -0.29, 0, 0, 0, 0, 0.99, 0.71, 0.998));
    const kule = O.govde([{ z: -0.8, w: 0.08, h: 0.25, y: 1.02 }, { z: -0.48, w: 0.31, h: 0.35, y: 1.09 }, { z: 0.35, w: 0.3, h: 0.32, y: 1.09 }, { z: 0.77, w: 0.11, h: 0.25, y: 1.01 }], { n: 2.8, adim: 16, seg: 20 });
    l.push(p(kule, 0x394851, 0, 0, 0));
    silL(l, 0x3d4b4d, -0.11, 1.53, -0.13, 0.045, 0.39);
    kutu(l, 0x596462, -0.11, 1.72, -0.07, 0.085, 0.07, 0.18);
    silL(kas, 0x677373, 0.07, 1.51, 0.15, 0.022, 0.42);
    cam.push(p(kure(24), 0x132832, 0, 0.02, 1.8, 0, 0, 0, 0.737, 0.692, 0.46));
    kas.push(p(O.simit(0.75, 0.061, PI * 2, 32), 0x5b6768, 0, 0.02, 1.79));
    for (const [z,r] of [[-1.55,.855],[-.57,.968],[.72,.995]]) {
      kas.push(p(O.simit(r,.021,PI*2,38),0x293238,0,0,z,0,0,0,1,.87,1));
    }
    for (let n=0;n<16;n++){
      const a=n*PI/8; kureL(kas,0x71807b,Math.cos(a)*.745,.02+Math.sin(a)*.743,1.847,.027,.027,.024,7);
    }
    for (const s of [-1, 1]) {
      kutu(l, 0x53636b, s * 0.41, 1.14, 0.04, 0.65, 0.078, 0.45, 0, 0, s * 0.06);
      kutu(l, 0x313c40, s * 0.57, 0, -2.27, 0.92, 0.084, 0.52, 0, s * .25, 0);
      kureL(kas, 0x313d3d, s * 0.99, -0.29, 0.21, 0.17, 0.19, 1.31, 15);
      kutu(kas, 0x5d6968, s * .76, -.88, .13, .14, .09, 3.15);
      for(const z of [-.85,.88]){
        K.cevre.boruL(kas,0x394747,s*.56,-.52,z,s*.76,-.9,z,.06);
        kutu(kas,renk,s*.98,-.17,z,.042,.13,.28,0,0,-s*.22);
        kas.push(p(O.simit(.153,.021,PI*2,17),0x707b7b,s*.991,.17,z,0,PI/2));
        kas.push(p(sil(15),0x15272c,s*1.006,.17,z,0,0,PI/2,.134,.045,.134));
      }
      kureL(kas,0x566569,s*.60,-.33,1.36,.18,.17,.26,13);
      kureL(isik,0xcfedf1,s*.60,-.33,1.58,.115,.115,.065,12);
      kureL(isik,renk,s*.92,.27,-1.38,.06,.052,.085,10);
    }
    // Basınç tüpleri, flanşlar, koruma kızakları ve bakım hortumları.
    for(const s of [-1,1]){
      kureL(l,0x52656b,s*1.07,.34,-.65,.192,.196,1.19,19);
      for(const z of [-1.22,-.13]) {
        kas.push(p(O.simit(.187,.023,PI*2,22),0x6c7974,s*1.07,.34,z));
        K.cevre.boruL(kas,0x7a8a87,s*.91,.44,z,s*1.12,.23,z,.023);
      }
      K.cevre.boruL(kas,0x546868,s*.76,-.84,1.66,s*.75,-.59,2.07,.063);
      K.cevre.boruL(kas,0x546868,s*.75,-.59,2.07,s*.46,-.46,2.18,.05);
      for(let j=0;j<6;j++)kutu(kas,0x222e30,s*.72,.58,-1.52+j*.111,.12,.023,.052,0,0,-s*.48);
    }
    kutu(l,0x303a3d,0,.48,-2.27,.075,.74,.58); kutu(l,0x303a3d,0,-.47,-2.27,.075,.65,.52);
    kas.push(p(O.simit(.51,.062,PI*2,29),0x65716f,0,0,-2.69));
    kas.push(p(O.simit(.51,.034,PI*2,29),0x3a4748,0,0,-2.42));
    for(let n=0;n<6;n++){
      const a=n*PI/3; K.cevre.boruL(kas,0x515d5c,Math.cos(a)*.51,Math.sin(a)*.51,-2.42,Math.cos(a)*.51,Math.sin(a)*.51,-2.69,.026);
    }
    const kanat = []; for (let i=0;i<5;i++) kutu(kanat,0x737567,0,0,0,.81,.067,.047,0,.35,i*PI*2/5);
    silL(kanat,0x8a8470,0,0,0,.087,.145,PI/2);
    const perv = ag(kanat,false, pas); perv.position.z = -2.66; g.userData.perv = perv;
    g.add(dokuluGemi(l),ag(kas,false,pas),ag(cam,false,karanlikCam),ag(isik,false,lampMat),perv);
    const far = new THREE.SpotLight(0xb8dde0, 245, 37, .40, .87, 1.28);
    far.position.set(0,-.33,1.72); far.target.position.set(0,-5.8,18);
    g.add(far,far.target);
    const rims = new THREE.PointLight(0xb1c7c7,27,9,2); rims.position.set(-1.85,2.55,-2.9); g.add(rims);
    const opt=optik();
    for(const side of [-1,1]) {
      const beam=new THREE.Mesh(opt.shape,opt.shader);
      beam.position.set(side*.60,-.33,1.60);beam.rotation.set(.29,side*.177,0);
      g.add(beam);
    }
    const iz=pervaneKabarcigi(); g.add(iz); g.userData.iz=iz;
    return g;
  }

  function seyirBaligi(i) {
    const g=new THREE.Group(), s=[];
    const ton=[0x7a8b8b,0x6d8085,0x8a9c9f][i%3], koyu=[0x334754,0x405352,0x394b55][i%3];
    const bovde=O.govde([{z:-.93,w:.036,h:.065,y:0},{z:-.66,w:.102,h:.126,y:0},{z:-.2,w:.18,h:.218,y:.02},{z:.22,w:.17,h:.22,y:.012},{z:.57,w:.13,h:.149,y:-.005},{z:.78,w:.054,h:.065,y:-.009}],{n:2,adim:16,seg:14});
    s.push(p(bovde,ton,0,0,0,0,PI/2));
    kureL(s,koyu,-.03,.07,0,.66,.16,.152,15);
    for(const j of [-1,1]){
      kureL(s,0x172f34,.501,.053,.119*j,.036,.037,.025,8);
      kureL(s,0xb3b19c,.506,.053,.115*j,.039,.04,.012,8);
      s.push(p(kure(9),koyu,-.13,-.103,.13*j,.27*j,.12*j,.24,.25,.028,.083));
    }
    const fin=new THREE.BufferGeometry();
    fin.setAttribute("position",new THREE.Float32BufferAttribute([0,0,0,-.49,.32,0,-.33,.02,0,0,0,0,-.33,.02,0,-.47,-.27,0],3));fin.computeVertexNormals();
    const m=mat({side:THREE.DoubleSide});
    s.push(p(fin,koyu,.12,.185,0,0,0,0,.62,.56,1));
    g.add(ag(s,false,m)); g.userData.kuyruk=new THREE.Group();g.userData.kuyruk.position.x=-.85;
    g.userData.kuyruk.add(ag([p(fin,koyu,0,0,0)],false,m));g.add(g.userData.kuyruk);
    return g;
  }

  const tasOcagi = (r,h,seed) => {
    const pos=[], cols=[], ix=[], A=62, L=26, renk1=new THREE.Color(0x52605d), renk2=new THREE.Color(0x293938), c=new THREE.Color();
    for(let j=0;j<=L;j++){
      const v=j/L, asagi=1-v;
      for(let i=0;i<=A;i++){
        const a=i/A*PI*2;
        const teras=.88 + .09*Math.cos(v*15.4) + .08*Math.sin(v*27.8+a*2.6);
        const en=Math.pow(asagi,.87)*teras*(.97+.17*Math.sin(a*5+seed)+.09*Math.sin(a*9+v*7+seed)+.062*Math.cos(a*17-v*8));
        const kat=.50+.30*Math.cos(v*23+a*3)+.16*Math.sin(a*14+v*53)+.04*Math.cos(v*177+a*17);
        const x=r*(Math.cos(a)*en*(.84+.16*Math.cos(a+seed)) + .13*v*Math.sin(seed*3));
        const z=r*(Math.sin(a)*en*(.86+.14*Math.sin(a+seed))+.13*v*Math.cos(seed*2));
        const y=h*(v*(.94+.075*Math.cos(a*4+seed)*Math.sin(PI*v)+.045*Math.sin(a*8+v*39))) - .36;
        pos.push(x,y,z);
        c.copy(renk2).lerp(renk1, Math.max(0,Math.min(1,v*.29+kat*.69))).toArray(cols,cols.length);
        if(i&&j){const n=j*(A+1)+i,b=n-A-2;ix.push(b,n-1,n,b,n,b+1);}
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
    geo.setAttribute("color",new THREE.Float32BufferAttribute(cols,3)); geo.setIndex(ix);
    geo.setAttribute("uv",new THREE.Float32BufferAttribute(Array.from({length:(L+1)*(A+1)*2},(_,i)=>i%2?Math.floor(i/2/(A+1))/L:(i/2%(A+1))/A),2));
    geo.computeVertexNormals();return geo;
  };
  function yosun(s,x,y,z,h,seed){
    // Irregular tapered blades around a shared holdfast; no saturated corals.
    for(let j=0;j<4;j++){
      const lens = .55+(.09*((j+seed)%5)), cols=[],ind=[],v=[],mid=seed*.283+j*2.36;
      const c=new THREE.Color(j%2?0x415447:0x586752);
      for(let k=0;k<=12;k++){
        const t=k/12, cx=x+Math.cos(mid)*(.10+t*t*.76)*h, cz=z+Math.sin(mid)*(.10+t*t*.71)*h;
        const w=h*(.035+.091*Math.sin(PI*t))*Math.pow(1-t,.59);
        for(const sign of [-1,1]){
          v.push(cx-Math.sin(mid)*sign*w,y+t*h*lens,cz+Math.cos(mid)*sign*w);
          c.clone().multiplyScalar(.58+.23*t+.22*Math.sin(k*.84+j)**2).toArray(cols,cols.length);
        }
        if(k)ind.push(k*2-2,k*2-1,k*2,k*2,k*2-1,k*2+1);
      }
      const b=new THREE.BufferGeometry();b.setAttribute("position",new THREE.Float32BufferAttribute(v,3));b.setIndex(ind);b.computeVertexNormals();b.setAttribute("color",new THREE.Float32BufferAttribute(cols,3));b.userData.ton=true;
      s.push(p(b,0xffffff,0,0,0));
    }
  }

  function mayinYap() { const l = [], C = K.cevre; kureL(l, 0x2e3338, 0, 0, 0, 0.8, 0.8, 0.8, 18); silL(l, 0x23272b, 0, 0, 0, 0.82, 0.08, 0, 0, 24); for (let i = 0; i < 10; i++) { const a = i * 2.4, b = (i / 10) * 3.1 - 1.55; const x = Math.cos(a) * Math.cos(b), y = Math.sin(b), z = Math.sin(a) * Math.cos(b); C.boruL(l, 0x6a5a3a, x * 0.75, y * 0.75, z * 0.75, x * 1.02, y * 1.02, z * 1.02, 0.06); kureL(l, 0x8a7448, x * 1.04, y * 1.04, z * 1.04, 0.08, 0.08, 0.08, 8); } silL(l, 0x3a3f44, 0, -1.3, 0, 0.02, 1.0); return ag(l); }      // deniz mayını: koyu çelik gövde, pirinç tetik boynuzları, zincir

  const izGeo=new THREE.BufferGeometry();
  izGeo.setAttribute("position",new THREE.Float32BufferAttribute(new Float32Array(60),3));
  izGeo.setAttribute("seed",new THREE.Float32BufferAttribute(Array.from({length:20},(_,i)=>i/20),1));
  function pervaneKabarcigi() {
    const material=new THREE.ShaderMaterial({
      uniforms:{t:{value:0},speed:{value:0}},
      vertexShader:`
        uniform float t,speed; attribute float seed; varying float life;
        void main(){
          float a=fract(seed+t*(.64+speed*.055));
          vec3 p=vec3(sin(seed*215.425+a*5.0)*(.11+a*.44), a*(.85+.39*seed)+cos(seed*29.0)*.19,-2.74-a*(.50+speed*.31));
          vec4 m=modelViewMatrix*vec4(p,1.0);
          life=(1.0-a)*smoothstep(0.0,.15,a)*(.2+.8*smoothstep(.2,3.,speed));
          gl_PointSize=clamp((11.0+15.0*seed)/max(2.0,-m.z),1.0,4.0);
          gl_Position=projectionMatrix*m;
        }`,
      fragmentShader:`
        varying float life;
        void main(){
          float d=length(gl_PointCoord-.5), ring=smoothstep(.10,.28,d)*(1.0-smoothstep(.35,.49,d));
          gl_FragColor=vec4(.55,.73,.76,life*ring*.66);
          #include <colorspace_fragment>
        }`,
      transparent:true,depthWrite:false
    });
    const m=new THREE.Points(izGeo,material);m.frustumCulled=false;return m;
  }

  let kopekBaligiParcalari;
  function kopekBaligiYap() {
    if(!kopekBaligiParcalari) {
      // Forward is +X. The lighter underside and healed scars belong to the model,
      // not to the shared environmental lights or to the collision volume.
      const kesit=[[-5.0,.14,.17,.21,.04],[-4.5,.21,.26,.28,.02],[-3.7,.37,.39,.39,.00],[-2.8,.59,.57,.51,.01],[-1.8,.91,.78,.69,.03],[-.55,1.20,.99,.79,.03],[.7,1.36,1.16,.97,.02],[1.77,1.29,1.08,.91,.015],[2.68,1.10,.86,.73,.014],[3.41,.79,.67,.57,.04],[4.17,.56,.47,.40,.097],[4.73,.36,.30,.27,.154],[5.09,.15,.14,.12,.18],[5.23,.012,.025,.021,.17]];
      const N=54, D=44;
      function yuzey(x,a,ofs=0){
        let j=0;
        while(j+2<kesit.length&&x>kesit[j+1][0])j++;
        const p=kesit[j],q=kesit[j+1],t=Math.max(0,Math.min(1,(x-p[0])/(q[0]-p[0])));
        function lerp(k){
          const a=kesit[Math.max(0,j-1)], d=kesit[Math.min(j+2,kesit.length-1)];
          const u=t*t,v=u*t;
          return (2*v-3*u+1)*p[k]+(v-2*u+t)*(q[k]-a[k])*.49+(-2*v+3*u)*q[k]+(v-u)*(d[k]-p[k])*.49;
        }
        const h=Math.cos(a), z=Math.sin(a), r=lerp(1), y=h>=0?lerp(2):lerp(3);
        return [x,lerp(4)+(y+ofs)*h,(r+ofs)*z];
      }
      const skin=mat({roughness:.65,envMapIntensity:.11,side:THREE.DoubleSide});
      O.triplanarPbrUygula?.(skin,{olcek:3.8,ton:.19,puruz:.16,kabarti:.014,ao:.08,anahtar:"kopekbaligiDeri"});
      const go=0x34474c, flank=0x70878a, below=0xa6a99c;
      const darkA=new THREE.Color(go), medium=new THREE.Color(flank), pale=new THREE.Color(below), c=new THREE.Color();
      const pos=[], col=[], idx=[];
      for(let i=0;i<=N;i++){
        const x=-5+i/N*10.23;
        for(let n=0;n<=D;n++){
          const a=n/D*PI*2, h=Math.cos(a);
          pos.push(...yuzey(x,a));
          const g=0.06*Math.sin(x*12+a*6)+.04*Math.sin(x*21+a*13)+.035*Math.sin(x*53-a*17);
          const alt=THREE.MathUtils.smoothstep(-h,.22+g,.62+g);
          c.copy(darkA).lerp(medium,Math.max(0,1-Math.max(0,h)*.96)).lerp(pale,alt)
            .multiplyScalar(.91+g+.09*Math.cos(x*5+a*4)).toArray(col,col.length);
          if(i&&n){const a=i*(D+1)+n,b=a-D-2;idx.push(b,b+1,a,b,a,a-1);}
        }
      }
      const meshGeo=(v,i,cols)=>{
        const b=new THREE.BufferGeometry();
        b.setAttribute("position",new THREE.Float32BufferAttribute(v,3));
        b.setAttribute("color",new THREE.Float32BufferAttribute(cols,3));
        if(i.length)b.setIndex(i);b.computeVertexNormals();return b;
      };
      const l=[p(meshGeo(pos,idx,col),0xffffff,0,0,0)], kuyruk=[];
      l[0].geo.userData.ton=true;
      function yuzgec(contour,middle,spineAxis,depth,rimColor,innerColor) {
        const color=new THREE.Color(), rim=new THREE.Color(rimColor), root=new THREE.Color(innerColor), ps=[],ci=[],is=[];
        for(let s=0;s<2;s++){
          const k=s*(contour.length+1);
          for(const [i,z] of [...contour,middle].entries()){
            const v=z.slice();
            if(i===contour.length)v[spineAxis]+=(s?-.6:1)*depth;
            ps.push(...v);
            color.copy(i===contour.length?root:rim).multiplyScalar(i===contour.length?1:(.80+.17*((i%6)/6))).toArray(ci,ci.length);
            if(i<contour.length) {
              const e=k+((i+1)%contour.length), mid=k+contour.length;
              if(s)is.push(k+i,e,mid);else is.push(e,k+i,mid);
            }
          }
        }
        const m=meshGeo(ps,is,ci);m.userData.ton=true;
        return p(m,0xffffff,0,0,0);
      }
      l.push(yuzgec([[1.16,1.03,0],[.94,1.48,0],[.51,2.18,0],[-.14,2.91,0],[-.63,3.14,0],[-.48,2.54,0],[-.54,2.1,0],[-.87,1.66,0],[-1.69,.77,0],[-.85,.80,0]],[-.23,1.63,0],2,.135,0x304851,0x536976));
      l.push(yuzgec([[-2.75,.47,0],[-3.04,.80,0],[-3.56,1.37,0],[-3.61,.96,0],[-3.96,.66,0],[-4.57,.20,0],[-3.44,.29,0]],[-3.54,.65,0],2,.06,0x2f4c55,0x5b737b));
      for(const a of [-1,1]){
        l.push(yuzgec([[2.13,-.31,.92*a],[1.86,-.53,1.40*a],[1.12,-.85,2.40*a],[.01,-1.14,3.25*a],[-.76,-1.24,3.53*a],[-.53,-1.04,2.59*a],[-.35,-.83,1.78*a],[-.57,-.55,1.04*a],[.41,-.43,1.07*a]], [.47,-.69,1.84*a],1,.16,0x304751,0x6d8187));
        l.push(yuzgec([[-2.38,-.35,.48*a],[-2.57,-.59,.95*a],[-3.18,-.79,1.38*a],[-3.05,-.55,.98*a],[-3.59,-.23,.38*a]],[-2.88,-.54,.75*a],1,.07,0x3f5660,0x6d7d7b));
      }
      // The crescent tail turns left/right like a shark; movement stays cosmetic.
      kuyruk.push(yuzgec([[.49,.06,0],[-.01,.34,0],[-.58,1.13,0],[-1.70,2.22,0],[-2.07,2.32,0],[-1.72,1.85,0],[-1.51,1.28,0],[-1.48,.58,0],[-1.11,.16,0],[-.87,-.34,0],[-1.03,-.86,0],[-1.48,-1.52,0],[-.87,-1.31,0],[-.40,-.87,0],[-.10,-.42,0]],[-.77,.12,0],2,.12,0x344f59,0x597079));
      const koyu = [], acik = [];
      const polylines=(pairs,base,colr,thick=.015)=>{
        const pts=pairs.map(([x,a])=>new THREE.Vector3(...yuzey(x,a,.029)));
        if(pts.length<2)return;
        const tube=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),Math.max(8,pts.length*4),thick,5,false);
        base.push(p(tube,colr,0,0,0));
      };
      // Five branchial slits on each side sweep with the body. Jaw is small, closed-looking off axis.
      for(const side of [-1,1]){
        for(let k=0;k<5;k++){
          const x=2.02-k*.222;
          polylines([[x+.14,side*1.13],[x+.04,side*1.36],[x-.018,side*1.70],[x+.045,side*1.95],[x+.16,side*2.16]],koyu,0x253940,k===0?.023:.017);
        }
        const mouth=[[4.93,side*2.25],[4.47,side*2.17],[3.92,side*2.04],[3.26,side*1.91],[3.12,side*1.88]];
        polylines(mouth,koyu,0x1e3236,.026);
        polylines(mouth.map(([x,a])=>[x,a+side*.075]),acik,0x8a9288,.014);
        const [ex,ey,ez]=yuzey(3.72,side*1.28,.029);
        kureL(koyu,0x263941,ex,ey,ez,.193,.114,.056,14);
        kureL(koyu,0x08181d,ex+.018,ey+.013,ez+side*.042,.113,.068,.038,16);
        kureL(acik,0x667c80,ex+.056,ey+.043,ez+side*.065,.022,.018,.012,9);
        polylines([[4.78,side*1.51],[4.54,side*1.49],[4.45,side*1.47]],koyu,0x283b40,.016);
      }
      // Jagged, asymmetrical healed marks, narrow edges plus multiple independent offsets.
      const izler=[
        [[3.49,1.15],[3.39,1.29],[3.42,1.44],[3.32,1.58],[3.21,1.68],[3.23,1.81],[3.12,1.93]],
        [[3.67,1.21],[3.61,1.37],[3.65,1.53],[3.53,1.69],[3.55,1.83],[3.45,1.90]],
        [[3.88,1.23],[3.81,1.40],[3.85,1.48],[3.78,1.59]],
        [[4.04,-1.03],[3.99,-1.13],[4.03,-1.24],[3.96,-1.33],[3.99,-1.44],[3.88,-1.52]],
        [[.40,-1.15],[.08,-1.33],[-.20,-1.39],[-.53,-1.61],[-.88,-1.66],[-1.1,-1.80]],
        [[-.07,1.25],[-.20,1.34],[-.45,1.38],[-.64,1.51],[-.97,1.59],[-1.17,1.73]]
      ];
      for(let j=0;j<izler.length;j++){
        const line=izler[j];
        polylines(line.map(([x,a])=>[x-.011,a+.021]),koyu,0x3e5154,.037);
        polylines(line,acik,j%2?0x9aada1:0xb2bdad,.026);
      }
      kopekBaligiParcalari=[birlestir(l),birlestir(kuyruk),birlestir(koyu),birlestir(acik),skin];
    }
    const [govde,kuyruk,landmarks,scars,skin]=kopekBaligiParcalari;
    const g=new THREE.Group();
    g.add(new THREE.Mesh(govde,skin),new THREE.Mesh(landmarks,skin),new THREE.Mesh(scars,skin));
    g.kuyruk=new THREE.Mesh(kuyruk,skin);g.kuyruk.position.x=-4.97;g.add(g.kuyruk);
    g.name="Denizaltı / Köpekbalığı";g.visible=false;
    return g;
  }

  function oyun(iki) {
    let kopekBaligi, baliklar, mola, hedefNo;
    function canlilar(g){
      baliklar=Array.from({length:18},(_,i)=>{
        const m=seyirBaligi(i);
        m.scale.setScalar(.72+i%3*.26);g.add(m);return m;
      });
      kopekBaligi=kopekBaligiYap();g.add(kopekBaligi);
    }
    function gecis(dt){
      const t=O.zaman();
      baliklar.forEach((m,i)=>{
        const a=t*0.27+i%6*0.09+Math.floor(i/6)*2.1;
        const r=14+Math.floor(i/6)*10+i%3*1.3;
        m.position.set(Math.sin(a)*r,7+Math.floor(i/6)*4+Math.sin(t+i)*1.2,Math.cos(a)*r-10);
        m.rotation.y=a;m.userData.kuyruk.rotation.y=Math.sin(t*6+i)*.34;
      });
      for(const s of subs) s.sallan=Math.max(0,s.sallan-dt);
      if(!kopekBaligi.visible){
        mola-=dt;if(mola>0)return;
        const s=subs[hedefNo++%subs.length];
        kopekBaligi.yon=s.x>0?-1:1;
        kopekBaligi.position.set(s.x-23*kopekBaligi.yon,s.y,sinirla(s.z+Math.cos(s.a)*s.v*2,-SINIR,SINIR));
        kopekBaligi.rotation.y=kopekBaligi.yon>0?0:PI;kopekBaligi.visible=true;
      }
      const v=kopekBaligi.position;
      v.x+=kopekBaligi.yon*10*dt;
      v.y=Math.max(yukH(v.x,v.z)+1.6,v.y+Math.cos(t*2)*dt);
      kopekBaligi.kuyruk.rotation.y=Math.sin(t*3)*.32;
      kopekBaligi.rotation.x=.055*Math.sin(t*2.2);
      kopekBaligi.rotation.z=.04*Math.sin(t*2.7);
      for(const s of subs){
        if(!s.sallan && ((s.x-v.x)/6)**2+((s.y-v.y)/2.5)**2+((s.z-v.z)/3)**2<1){
          s.sallan=1.8; O.cal("suAltiCarp",0.46);
          O.parAt(s.x,s.y,s.z,16,0x98eeff,3,0.15);
        }
      }
      if(Math.abs(v.x)>SINIR+9){kopekBaligi.visible=false;mola=O.Z().kolay?16:O.Z().zor?6:10;}
    }

    let grup, subs = [], kamB = [kamYeni(), kamYeni()], elmaslar = [], mayin = [], puan = [0, 0], sure, bitti, bitisT, bitirildi;
    const rastgele = () => { for (let i = 0; i < 30; i++) { const a = Math.random() * 6.28, r = 8 + Math.random() * (SINIR - 14), x = Math.cos(a) * r, z = Math.sin(a) * r, y = 3 + Math.random() * 24; if (y > yukH(x, z) + 2) return [x, y, z]; } return [0, 15, 10]; };
    let denizKari;
    function dunya(g) {
      if (!tabanMat) {
        const map=O.dokuYap(512,512,(c,w,h)=>{
          const img=c.createImageData(w,h);
          const tau=PI*2;
          for(let y=0,i=0;y<h;y++) for(let x=0;x<w;x++,i+=4){
            const u=x/w*tau, v=y/h*tau;
            const kaba=Math.sin(u*3+v*2)*Math.sin(v*5-u*2)*2.8 + Math.cos(u*10+v*13+2*Math.sin(u*2-v*5))*2.3;
            const dalga=Math.sin(v*21+u*5+Math.sin(u*3)*2+Math.cos(v*3)*1.5)*1.8;
            const ince=(Math.sin(x*127.1+y*311.7)*43758.5453)%1*4 + Math.sin(u*53-v*67)*1.8;
            const a=kaba+dalga+ince;
            img.data[i]=104+2.22*a; img.data[i+1]=107+2.19*a; img.data[i+2]=98+2.04*a; img.data[i+3]=255;
          }
          c.putImageData(img,0,0);
        },42,42);
        tabanMat=new THREE.MeshStandardMaterial({map, bumpMap:map,bumpScale:.31, color:0x7a887e, vertexColors:true, roughness:.98,envMapIntensity:.012});
        kayaMat=mat({bumpMap:kayaDokusu(),bumpScale:.76,roughness:.94,envMapIntensity:.04});
      }
      const geo=new THREE.PlaneGeometry(480,480,100,100).rotateX(-PI/2);
      const a=geo.attributes.position, renk=[], c=new THREE.Color();
      for(let i=0;i<a.count;i++){
        const x=a.getX(i), z=a.getZ(i), d=Math.hypot(x,z);
        const q=.5+.5*Math.sin(x*.21+Math.sin(z*.14)*1.5)*Math.cos(z*.19+x*.07);
        const v=.58+.24*q+.12*Math.cos(z*.27+x*.31)**2;
        a.setY(i,-.31-.36*Math.sin(x*.14+z*.06)**2-.19*Math.sin(z*.24-x*.07)**2-Math.min(8,Math.max(0,d-SINIR)*.11));
        c.setRGB(v*.92,v*1.02,v*.97).toArray(renk,renk.length);
      }
      geo.setAttribute("color",new THREE.Float32BufferAttribute(renk,3));geo.computeVertexNormals();
      const zem=new THREE.Mesh(geo,tabanMat); zem.receiveShadow=true; g.add(zem);
      // Near rock silhouettes preserve the established navigable footprint. Extra ridges only beyond the map.
      const ars=[...KAYA,[-68,6,21,23],[-30,71,23,19],[67,37,21,24],[58,-66,20,27],[-72,-50,19,26],[9,-70,19,15],[3,85,27,27]];
      for(let i=0;i<ars.length;i++){
        const [x,z,r,h]=ars[i];
        kayalikAg[i] ||= tasOcagi(r,h,i+.173);
        const ka=new THREE.Mesh(kayalikAg[i],kayaMat);
        ka.position.set(x, i<KAYA.length ? 0 : -3.3,z);g.add(ka);
      }
      const o=[], yesil=[], C=K.cevre, N=O.N;
      for (let n=0;n<150;n++) {
        const a=n*2.399963, r=4+((n*.618033)%1)*(SINIR+12), x=Math.cos(a)*r, z=Math.sin(a)*r;
        const h=yukH(x,z);
        if(h>1.3) continue;
        const seed=(n*.117)%1, s=.23+1.32*seed**2;
        if(n%3!==1) {
          if(N?.kayaL) N.kayaL(o,x,-.62,z,s*1.25,s*.66,s*.90,n%2?0x44504d:0x585c56,false);
          else C.kayaL(o,x,z,s,-.5,false);
        }
        if(n%6===0 || n%11===3) yosun(yesil,x,-.66,z,1.45+seed*2.5,n);
      }
      // Buried close wreck remains below the same travel envelope; larger fragments are beyond the turn boundary.
      g.add(enkazYap(20,-.17,-6,.14),enkazYap(-67,3.7,-33,-.82,3.1),enkazYap(61,1.9,38,.62,2.75));
      for(let n=0;n<38;n++){
        const a=n*2.399963,r=1.8+(n%13)*.49,x=20+Math.cos(a)*r,z=-6+Math.sin(a)*r;
        N?.kayaL?.(o,x,-.55,z,.44+n%7*.11,.24,.37+n%5*.09,n%3?0x70756c:0x3e4a46,false);
        if(n%4===0)yosun(yesil,x,-.52,z,.75+(n%7)*.19,173+n);
      }
      g.add(ag(o,false,mat({roughness:.95})),ag(yesil,false,mat({side:THREE.DoubleSide,roughness:1})));
      let seed=4173;
      const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      const pts=[], ns=[];
      for(let i=0;i<1450;i++){pts.push((rnd()-.5)*150,rnd()*43,(rnd()-.5)*150);ns.push(rnd());}
      const pt=new THREE.BufferGeometry();
      pt.setAttribute("position",new THREE.Float32BufferAttribute(pts,3));
      pt.setAttribute("vary",new THREE.Float32BufferAttribute(ns,1));
      const pm=new THREE.ShaderMaterial({
        uniforms:{t:{value:0}},
        vertexShader:`
          uniform float t; attribute float vary; varying float op; varying float seed;
          void main(){
            vec3 p=position; seed=vary;
            p.x+=sin(t*.19+vary*24.0)*.58;
            p.y=mod(p.y-t*(.06+.16*vary)+430.0,43.0);
            p.z+=cos(t*.12+vary*16.0)*.87;
            vec4 m=modelViewMatrix*vec4(p,1.0);
            float d=-m.z;
            op=smoothstep(1.8,7.5,d)*(1.0-smoothstep(21.0,51.0,d))*(.17+.39*vary);
            gl_PointSize=clamp((17.0+22.0*vary)/max(3.0,d),1.0,3.5);
            gl_Position=projectionMatrix*m;
          }`,
        fragmentShader:`
          varying float op; varying float seed;
          void main(){
            float g=1.0-smoothstep(.08,.5,length(gl_PointCoord-.5));
            gl_FragColor=vec4(mix(vec3(.37,.55,.58),vec3(.66,.72,.61),seed),g*op);
            #include <colorspace_fragment>
          }`,
        transparent:true,depthWrite:false
      });
      denizKari=new THREE.Points(pt,pm);denizKari.frustumCulled=false;g.add(denizKari);
    }

    function yaz() { const sn = Math.max(0, Math.ceil(sure)); if (iki) { O.solYaz(AD[0] + " 💎 " + puan[0]); O.sagYaz(AD[1] + " 💎 " + puan[1]); hud("⏱ " + sn); } else hud("⏱ " + sn + "   💎 " + puan[0] + "   ⬇ " + Math.round(YMAX - subs[0].y) + " m"); }
    function sahne_(dt) {
      const zm = O.zaman();
      if(denizKari) denizKari.material.uniforms.t.value=zm;
      subs.forEach((s, i) => { s.g.position.set(s.x, s.y, s.z); s.g.rotation.set(-s.vy * 0.05, s.a, s.sal * 0.2 + Math.sin(s.sallan*11)*s.sallan*0.36); s.g.userData.perv.rotation.z += (2.5 + Math.abs(s.v || 0) * 2.2) * Math.min(dt || 0.016, 0.05); const u=s.g.userData.iz.material.uniforms; u.t.value=zm; u.speed.value=Math.abs(s.v || 0); });
      elmaslar.forEach((c, i) => { c.m.visible = c.canli; c.m.position.y = c.y + Math.sin(zm * 2.5 + i) * 0.15; c.m.rotation.y = zm * .35 + i * .9; });
      mayin.forEach(m => { m.m.position.set(m.x, m.y + Math.sin(zm * 1.5 + m.ph) * 0.4, m.z); m.m.rotation.y = zm * 0.5; });
      const ks = iki ? O.oyuncular() : [O.karakter()]; ks.forEach((q, i) => surucuDurus(q, subs[i], i ? subs[i].D : O.D, subs[i].sersem > 0 ? 1 : 0));
      if (!iki) { kamAyarla(kamB[0], subs[0], 7.4, subs[0].y + 1.95, 7.5, subs[0].y - .60); O.hPoz.copy(kamB[0].poz); O.hBak.copy(kamB[0].bak); }
      else { subs.forEach((s, i) => kamAyarla(kamB[i], s, 7.6, s.y + 2.18, 7.5, s.y - .58)); O.hPoz.set(0, 60, 50); O.hBak.set(0, 8, 0); O.ikiTakip({ x: subs[0].x, z: subs[0].z }, { x: subs[1].x, z: subs[1].z }, { y: 16, geri: 9, ileri: 6, hep: true, bol: true, kameralar: kamB }); }
    }
    function elmasKoy(c) { const [x, y, z] = rastgele(); c.x = x; c.y = y; c.z = z; c.canli = true; c.bekle = 0; c.m.position.set(x, y, z); }
    return {
      id: iki ? "denizalti2" : "denizalti", esi: iki ? "denizalti" : undefined, ad: iki ? "Denizaltı Yarışı" : "Denizaltı", ikiKisi: iki, elSerbest: true, elGerek: true, ayakGerek: true,
      ipucu: iki ? "Dik durun, yumruklarla dönün, ellerinizi kaldırıp yükselin, indirip dalın. Elmasları paylaşıyorsunuz: çok elmas toplayan kazanır" : "Dik dur: denizaltı gider, yumruklarınla dön. Ellerini kaldır: yüksel, indir: dal. Elmasları topla, mayınlara ve kayalara çarpma",
      ogretici: [
        { tr: "Sağ ayağını sağa aç: araç ileri gider", a: PZ.bacKapa, b: PZ.bacSag, efekt: "🚢💨", sonuc: "Ne kadar açarsan o kadar hızlı, ayaklar bitişikken durur" },
        { tr: "Sol ayağını sola aç: araç geri gider", a: PZ.bacKapa, b: PZ.bacSol, efekt: "⬅️", sonuc: "Geri giderken yavaştır" },
        { tr: "Yumruklarını direksiyon gibi çevir", a: PZ.direL, b: PZ.direR, efekt: "🎡↪️", sonuc: "Denizaltı sağa sola döner" },
        { tr: "Ellerini yukarı kaldır: yüksel, indir: dal", a: PZ.yukari, b: PZ.duz, efekt: "⬆️⬇️", sonuc: "Kayaların altından ve üstünden geç" },
        { tr: "Parlayan elmasları topla", a: PZ.onde, b: PZ.onde, efekt: "💎✨", sonuc: iki ? "Çok elmas toplayan kazanır" : "Dikenli mayınlara çarpma" }
      ],
      kur() {
        grup = grupYap(); dunya(grup); canlilar(grup); subs = []; const n = iki ? 2 : 1;
        for (let i = 0; i < n; i++) { const s = oyuncuYeni(i); s.g = denizaltiYap(i === 1 ? 0x8ec9d5 : 0xd6a674); grup.add(s.g); subs.push(s); }
        elmaslar = []; for (let i = 0; i < 12; i++) { const m = O.elmasYap(1.40, 0.19); grup.add(m); elmaslar.push({ m, x: 0, y: 0, z: 0, canli: true, bekle: 0 }); }
        mayin = []; for (let i = 0; i < 6; i++) { const m = mayinYap(); grup.add(m); mayin.push({ m, x: 0, y: 0, z: 0, dx: 0, dz: 0, ph: i }); }
      },
      ac() {
        grup.visible = true; O.oyuncular().forEach(k => { k.kok.visible = false; }); O.zeminGoster(false); hudSifirla();
        subs.forEach((s, i) => Object.assign(s, { x: iki ? (i ? 5 : -5) : 0, z: -40, a: 0, y: 14, vy: 0, v: 0, don: 0, el: 0, elH: 0.4, dir: 0, kamT: 0, sersem: 0, sal: 0, en: { onc: null, e: 0 } }));
        mola=5; hedefNo=0; kopekBaligi.visible=false; subs.forEach(s=>s.sallan=0); gecis(0); elmaslar.forEach(elmasKoy); mayin.forEach(m => { const [x, y, z] = rastgele(); m.x = x; m.y = y; m.z = z; const a = Math.random() * 6.28; m.dx = Math.cos(a); m.dz = Math.sin(a); }); puan = [0, 0];
        const z = O.Z(); sure = iki ? 70 : (z.kolay ? 85 : z.zor ? 62 : 74); bitti = false; bitirildi = false; bitisT = 0; O.fov(iki?66:60); sahne_(0.016); yaz();
      },
      kapat() { grup.visible = false; O.zeminGoster(true); O.sesDongu("denizaltiMotor", 0); },
      bekle(dt) { sahne_(dt); },
      guncelle(dt) {
        if (bitti) {
          bitisT += dt; sahne_(dt);
          if (bitisT > 1.8 && !bitirildi) { bitirildi = true; O.sesDongu("denizaltiMotor", 0); if (iki) { const k = puan[0] === puan[1] ? -1 : puan[0] > puan[1] ? 0 : 1; O.bitir(1, { baslik: k < 0 ? T("Berabere") : "🏆 " + AD[k] + " " + T("kazandı!"), satir: "💎 " + puan[0] + "  •  💎 " + puan[1] }); } else O.bitir(puan[0] * 10, { baslik: T("Süre doldu!"), satir: "💎 " + puan[0] }); }
          return 0;
        }
        sure -= dt; gecis(dt);
        subs.forEach((s, i) => {
          s.sersem = Math.max(0, s.sersem - dt);
          surus(s, dt, { vmax: (iki ? 6.4 : 7.0) * (s.sersem > 0 ? 0.4 : 1), don: 1.3 }, iki);
          const hv = (s.el - 0.4) * 9; s.vy += (hv - s.vy) * us(dt, 3); s.y = sinirla(s.y + s.vy * dt, 0, YMAX);
          s.sal += (s.dir - s.sal) * us(dt, 4);
          const zem = yukH(s.x, s.z) + 1.3; if (s.y < zem) { s.y = zem; if (s.vy < -1.5 && s.sersem <= 0) { O.cal("suAltiCarp", 0.6); s.sersem = 0.7; } s.vy = Math.max(0, s.vy); s.v *= 0.9; }
          K.sinirKay(s, SINIR, dt);      // kenarda takılmaz: burnu içeri bükülür, akıp gider
        });
        if (iki) { const a = subs[0], b = subs[1], dx = b.x - a.x, dz = b.z - a.z, dy = b.y - a.y, d = Math.hypot(dx, dz) || 1; if (d < 3.2 && Math.abs(dy) < 2.2) { const it = (3.2 - d) / 2; a.x -= dx / d * it; a.z -= dz / d * it; b.x += dx / d * it; b.z += dz / d * it; } }
        elmaslar.forEach(c => {
          if (!c.canli) { c.bekle += dt; if (c.bekle > 1.4) elmasKoy(c); return; }
          subs.forEach((s, i) => { if (c.canli && (s.x - c.x) ** 2 + (s.y - c.y) ** 2 + (s.z - c.z) ** 2 < 2.2 * 2.2) { c.canli = false; c.bekle = 0; puan[i]++; O.cal("inciAl", 0.6, 0.92 + Math.min(puan[i], 12) * 0.03); O.parAt(c.x, c.y, c.z, 8, 0xc8dfd9, 3.5, 0.1); } });
        });
        mayin.forEach(m => {
          m.x += m.dx * 1.6 * O.Z().hiz * dt; m.z += m.dz * 1.6 * O.Z().hiz * dt; const d = Math.hypot(m.x, m.z); if (d > SINIR - 4) { m.dx = -m.x / d; m.dz = -m.z / d; }
          subs.forEach(s => { if (s.sersem <= 0 && (s.x - m.x) ** 2 + (s.y - m.y) ** 2 + (s.z - m.z) ** 2 < 2.4 * 2.4) { s.sersem = 1.3; s.v *= 0.2; s.vy = -3; O.cal("mayinPatla", 0.65); O.parAt(m.x, m.y, m.z, 14, 0xb58c61, 5, 0.13); m.dx = -m.dx; m.dz = -m.dz; } });
        });
        O.sesDongu("denizaltiMotor", 0.2, 0.78 + Math.abs(subs[0].v) * 0.045);
        if (sure <= 0) { sure = 0; bitti = true; bitisT = 0; O.cal("sureBitti", 0.8); hud("⏰ " + T("Süre doldu!")); }
        sahne_(dt); if (!bitti) yaz();
        return 0;
      },
      tus() {}, dokun() {},
      poz(P, dt) {
        if (iki) { const [Lp, Rp] = O.ikiP(); [Lp, Rp].forEach((H, i) => { if (H.var) girdiOku(subs[i], H, dt || 0.033); }); }
        else girdiOku(subs[0], P, dt || 0.033);
      },
      onizle() {
        this.ac(); const a = subs[0]; a.x = -6; a.z = -26; a.y = 12; a.a = 0.3; a.vy = 1;
        elmaslar.forEach((c, i) => { c.x = -6 + Math.sin(0.3) * (8 + i * 4) + (i % 2 ? 3 : -3); c.z = -26 + Math.cos(0.3) * (8 + i * 4); c.y = 10 + (i % 3) * 2.5; c.m.position.set(c.x, c.y, c.z); });
        mayin[0].x = 2; mayin[0].y = 12; mayin[0].z = -16;
        if (iki) { const b = subs[1]; b.x = 6; b.z = -28; b.y = 9; b.a = -0.2; }
        puan = [3, iki ? 2 : 0]; sahne_(0.05); yaz();
        if (iki) { O.hPoz.set(-3.5, 15.0, -45); O.hBak.set(0.4, 10.5, -24); }
      }
    };
  }
  return [oyun(false), oyun(true)];
}
