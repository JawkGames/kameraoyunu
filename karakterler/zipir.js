// The old id is kept for saved character selections. New identity and rig visuals only.
const FACE = new URL('../assets/karakter/atlas-yuz.webp', import.meta.url).href;

export default {
  id: "zipir", ad: "Atlas", cinsiyet: "erkek",
  ozelGiydir({ THREE, K }) {
    const pack = atlasKaynak(THREE);
    K.bas.position.y = 0.699;
    const put = (parent, geo, mat, x = 0, y = 0, z = 0) => {
      const o = new THREE.Mesh(geo, mat); o.position.set(x,y,z);
      o.castShadow = true; o.receiveShadow = true;
      o.userData.cocuk = true; o.userData.paylasilanGeo = true;
      parent.add(o); return o;
    };
    const { skin, face, shirt, collar, pants, seam, rubber, shoe, metal, cloth, sleeve, arm, lowerArm, torso, hips, thigh, calf, boot, sole, head, ear, helix, neck, fingers, open, closed, cuff, lace, strap, zip, dart } = pack;
    put(K.govde, torso, shirt); put(K.govde, collar, cloth);
    put(K.govde, neck, skin, 0, .578, .005);
    put(K.govde, seam, cloth); put(K.govde, seam, cloth).scale.x=-1;
    put(K.govde, zip, cloth); put(K.govde, dart, metal,0,.448,-.143); put(K.govde, strap, metal, 0,.018,-.131);
    put(K.kalca, hips, pants);
    put(K.bas, head, face);
    for (const s of [-1,1]) {
      const e=put(K.bas, ear, skin,s*.085,-.016,.004); e.rotation.z=-s*.13;
      const h=put(K.bas, helix, skin,s*.092,-.013,-.005); h.rotation.y=s*.24;
      const shoulder=s<0?K.solOmuz:K.sagOmuz, elbow=s<0?K.solDirsek:K.sagDirsek;
      const hip=s<0?K.solKalca:K.sagKalca, knee=s<0?K.solDiz:K.sagDiz;
      put(shoulder, sleeve, shirt,-s*.049); put(shoulder, arm, skin,-s*.018);
      put(shoulder, cuff, cloth,-s*.018);
      put(elbow, lowerArm, skin);
      const wrist=put(elbow, closed, skin,0,-.231,-.001);
      const palm=put(elbow, open, skin,0,-.245,-.001);
      const grip=put(elbow, fingers, skin,-s*.029,-.243,-.013); grip.rotation.z=s*.48;
      palm.visible=false;
      K.eller.push({kapali:wrist,parmak:palm});
      put(hip, thigh, pants);
      put(knee, calf, pants);
      put(knee, boot, shoe); put(knee, sole, rubber);
      for(let i=0;i<3;i++) {
        const tie=put(knee, lace, cloth,0,-.328-i*.009,-.051-i*.020);
        tie.rotation.z=(i%2===0?1:-1)*.13;
      }
    }
  }
};

let kaynak;
// Rings are [height, half-width, forward-depth, back-depth, center-x, center-z].
// Existing shoulder/elbow/hip/knee transforms remain the sole animation drivers.
function atlasKaynak(T) {
  if(kaynak) return kaynak;
  const tau=2*Math.PI;
  const basic=(color,roughness,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,envMapIntensity:.46,...extra});
  const canvasMap=(type)=>{
    if(typeof document==='undefined') return null;
    const c=document.createElement('canvas'); c.width=c.height=128;
    const cx=c.getContext('2d'); if(!cx) return null;
    const d=cx.createImageData(128,128);
    let seed=983645;
    for(let i=0;i<d.data.length;i+=4){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const x=(i/4)%128,y=(i/512)|0,n=(seed>>>24)/255-.5;
      const wave=type==='cloth'?Math.sin(x*Math.PI/2)*.10+Math.sin(y*Math.PI/2)*.08:Math.sin((x+y)*.25)*.08;
      const k=128+56*(n+wave); d.data.set([k,k,k,255],i);
    }
    cx.putImageData(d,0,0);
    const t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping;
    t.repeat.set(type==='cloth'?5:2,type==='cloth'?4:2);t.anisotropy=4;
    return t;
  };
  const textile=canvasMap('cloth'), pores=canvasMap('skin');
  const bump=(map,scale)=> map?{bumpMap:map,bumpScale:scale}:{};
  const skin=basic(0xb88062,.56,0,bump(pores,.0024));
  const shirt=basic(0x3c4c42,.82,0,bump(textile,.007));
  const cloth=basic(0x232c29,.88,0,bump(textile,.004));
  const pants=basic(0x353b41,.84,0,bump(textile,.005));
  const shoe=basic(0x242b2b,.70,0,bump(textile,.004));
  const rubber=basic(0x191e20,.89); const metal=basic(0x69756c,.39,.42);
  const face=basic(0xc48e71,.60,0,bump(pores,.002));
  if(typeof document!=='undefined'){
    new T.TextureLoader().load(FACE,t=>{
      t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
      face.map=t;face.color.setHex(0xffffff);face.needsUpdate=true;
    },undefined,()=>{});
  }
  function surface(rows,segments=24,slices=22,{n=2,fold=0,front=null}={}){
    // Monotone Y; Hermite interpolation across section dimensions, not through joint centers.
    const pos=[],uv=[],ind=[];
    const ease=(a,b,c,d,t)=>{
      const m=(c-a)*.46,n=(d-b)*.46,t2=t*t,t3=t2*t;
      return (2*t3-3*t2+1)*b+(t3-2*t2+t)*m+(-2*t3+3*t2)*c+(t3-t2)*n;
    };
    const signed=(v)=>Math.sign(v)*Math.pow(Math.abs(v),2/n);
    for(let j=0;j<=slices;j++){
      const f=j/slices*(rows.length-1),k=Math.min(rows.length-2,Math.floor(f)),a=rows[k],b=rows[k+1],t=f-k;
      const y=a[0]+t*(b[0]-a[0]);
      const val=(i)=>ease(rows[Math.max(0,k-1)][i]??0,a[i]??0,b[i]??0,rows[Math.min(rows.length-1,k+2)][i]??0,t);
      const w=Math.max(.00025,val(1)),fwd=Math.max(.00025,val(2)),back=Math.max(.00025,val(3)),cx=val(4),cz=val(5);
      for(let i=0;i<=segments;i++){
        const u=i/segments, angle=u*tau-Math.PI, c=Math.cos(angle), si=Math.sin(angle);
        const ridge=1+fold*Math.sin(angle*5+f*1.8)*Math.sin(f*Math.PI/2)**2;
        const x=cx+w*signed(si)*ridge;
        let z=cz-(c>=0?fwd:back)*signed(c)*ridge;
        if(front&&c>0)z-=front(x,y)*c;
        pos.push(x,y,z); uv.push(u,(y-rows[0][0])/(rows.at(-1)[0]-rows[0][0]));
        if(i&&j){const v=j*(segments+1)+i;ind.push(v-segments-2,v-1,v-segments-1,v,v-segments-1,v-1);}
      }
    }
    const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ind);g.computeVertexNormals();return g;
  }
  const ell=(x,y,z)=>new T.SphereGeometry(1,20,16).scale(x,y,z);
  const band=(r,t,wy=1)=>new T.TorusGeometry(r,t,8,30).rotateX(Math.PI/2).scale(1,1,wy);
  const line=(coords,r)=>new T.TubeGeometry(new T.CatmullRomCurve3(coords.map(v=>new T.Vector3(...v))),14,r,6,false);
  const q=(x,y,a,b,wx,wy)=>Math.exp(-(((x-a)/wx)**2+((y-b)/wy)**2));
  const torso=surface([[.012,.198,.130,.111],[.040,.208,.134,.122],[.113,.182,.124,.113],[.204,.184,.137,.119],[.32,.216,.152,.141],[.421,.254,.156,.140],[.460,.284,.136,.126],[.501,.249,.116,.109],[.534,.151,.092,.103],[.545,.069,.072,.075],[.557,.001,.001,.001]],38,40,{n:2.25,fold:.024});
  const collar=surface([[.533,.105,.089,.088],[.540,.102,.087,.084],[.549,.081,.073,.072],[.558,.073,.070,.069]],28,11);
  const hips=surface([[-.098,.001,.001,.001],[-.066,.129,.095,.089],[-.033,.192,.111,.114],[.014,.207,.121,.119],[.069,.197,.106,.109],[.089,.001,.001,.001]],28,20,{n:2.35});
  const neck=surface([[-.053,.080,.079,.073],[-.015,.066,.068,.060],[.043,.055,.051,.048],[.073,.060,.055,.059],[.080,.001,.001,.001]],26,17);
  const seam=line([[-.069,.539,-.058],[-.105,.473,-.120],[-.12,.34,-.135],[-.119,.112,-.114],[-.125,.04,-.117]],.0024);
  const strap=new T.BoxGeometry(.072,.020,.011);
  const zip=line([[0,.049,-.137],[0,.16,-.138],[0,.30,-.151],[0,.420,-.159],[0,.483,-.140],[0,.536,-.099]],.0028);
  const dart=new T.BoxGeometry(.007,.024,.006);
  const sleeve=surface([[-.144,.001,.001,.001],[-.130,.068,.065,.063],[-.089,.076,.073,.071],[-.031,.083,.078,.075],[.027,.076,.069,.071],[.045,.056,.048,.053],[.059,.015,.016,.016],[.063,.001,.001,.001]],24,22,{n:2.18,fold:.018});
  const cuff=surface([[-.132,.068,.066,.064],[-.120,.072,.069,.067],[-.110,.074,.070,.069]],20,7);
  const arm=surface([[-.335,.001,.001,.001],[-.316,.043,.043,.041],[-.267,.050,.052,.046],[-.202,.061,.065,.051],[-.150,.066,.064,.056],[-.088,.066,.064,.056],[-.068,.001,.001,.001]],24,22,{n:2.05});
  const lowerArm=surface([[-.246,.001,.001,.001],[-.225,.031,.032,.029],[-.172,.035,.037,.033],[-.11,.048,.047,.043],[-.056,.055,.050,.044],[-.002,.045,.044,.043],[.021,.001,.001,.001]],24,26);
  const thigh=surface([[-.443,.001,.001,.001],[-.419,.064,.061,.061],[-.365,.070,.072,.061],[-.250,.083,.084,.071],[-.151,.096,.105,.087],[-.047,.100,.105,.103],[.028,.069,.082,.075],[.058,.001,.001,.001]],28,34,{n:2.17,fold:.046});
  const calf=surface([[-.324,.061,.058,.061],[-.301,.061,.063,.058],[-.252,.059,.058,.057],[-.2,.067,.061,.072],[-.124,.070,.070,.079],[-.056,.068,.072,.075],[.005,.066,.070,.066],[.035,.001,.001,.001]],28,32,{n:2.21,fold:.052});
  const boot=surface([[-.421,.001,.001,.001,0,-.052],[-.405,.066,.107,.089,0,-.045],[-.392,.069,.115,.094,0,-.046],[-.369,.067,.112,.090,0,-.042],[-.351,.063,.098,.080,0,-.031],[-.325,.062,.061,.070,0,.001],[-.299,.052,.058,.061,0,.004],[-.277,.001,.001,.001]],30,26,{n:2.5});
  const sole=surface([[-.430,.001,.001,.001,0,-.052],[-.427,.065,.109,.083,0,-.052],[-.413,.071,.117,.093,0,-.048],[-.398,.067,.118,.093,0,-.044],[-.393,.001,.001,.001,0,-.044]],28,12,{n:2.65});
  const lace=new T.CapsuleGeometry(.0029,.060,4,10).rotateZ(Math.PI/2);
  const fingers=new T.CapsuleGeometry(.012,.047,5,10);
  const closed=ell(.036,.049,.029),open=new T.BufferGeometry();
  const openParts=[ell(.038,.037,.019).translate(0,-.023,0)];
  for(let i=0;i<4;i++){const x=(i-1.5)*.017, l=.034+.009*(1.5-Math.abs(i-1.5));openParts.push(new T.CapsuleGeometry(.008,l,3,8).rotateZ((i-1.5)*.115).translate(x,-.045-l/2,-.002));}
  let x0=0;const pv=[],nv=[],uvs=[],iv=[];
  for(const g of openParts){const a=g.attributes;pv.push(...a.position.array);nv.push(...a.normal.array);uvs.push(...a.uv.array);for(const i of g.index.array)iv.push(i+x0);x0+=a.position.count;g.dispose();}
  open.setAttribute('position',new T.Float32BufferAttribute(pv,3));open.setAttribute('normal',new T.Float32BufferAttribute(nv,3));open.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));open.setIndex(iv);
  const head=surface([[-.126,.001,.001,.001,0,-.037],[-.115,.048,.055,.045,0,-.024],[-.092,.061,.066,.069,0,-.010],[-.060,.073,.073,.083,0,0],[-.025,.082,.075,.091,0,.000],[.012,.087,.079,.097,0,.000],[.051,.085,.079,.095,0,.002],[.087,.078,.076,.087,0,.002],[.112,.066,.057,.075,0,.003],[.130,.046,.034,.053,0,.004],[.144,.001,.001,.001,0,.004]],64,56,{n:2.22,front:(x,y)=>.032*q(x,y,0,-.020,.023,.029)+.012*q(x,y,0,.013,.019,.056)-.008*q(Math.abs(x),y,.036,.012,.024,.018)+.007*q(x,y,0,-.067,.048,.016)+.011*q(Math.abs(x),y,.056,-.033,.026,.036)});
  const ear=ell(.015,.033,.012),helix=ell(.007,.018,.007);
  return kaynak={skin,face,shirt,collar,pants,seam,rubber,shoe,metal,cloth,sleeve,arm,lowerArm,torso,hips,thigh,calf,boot,sole,head,ear,helix,neck,fingers,open,closed,cuff,lace,strap,zip,dart};
}
