// The Next Door'daki gaz lambasının elde taşınan düşük maliyetli sürümü.
// Kaynak model: JawkGames/thenextdoor@f56f674 src/koy3d/lamba.js; torna profili ve silüet korunur.
export function fpsLambaYap(T) {
  const g=new T.Group();
  const demir=new T.MeshStandardMaterial({color:0x746052,roughness:.69,metalness:.58});
  const pirinc=new T.MeshStandardMaterial({color:0xa97840,roughness:.40,metalness:.58});
  const komur=new T.MeshStandardMaterial({color:0x262320,roughness:.81,metalness:.24});
  const cam=new T.MeshPhysicalMaterial({color:0xc88c49,roughness:.19,transparent:true,opacity:.23,side:T.DoubleSide,depthWrite:false,clearcoat:.66});
  const m=(geo,mat,x=0,y=0,z=0)=>{const a=new T.Mesh(geo,mat);a.position.set(x,y,z);g.add(a);return a;};
  const torna=(profil,mat,n=26)=>m(new T.LatheGeometry(profil.map(p=>new T.Vector2(...p)),n),mat);
  const boru=(xyz,r,mat,n=16)=>m(new T.TubeGeometry(new T.CatmullRomCurve3(xyz.map(p=>new T.Vector3(...p))),n,r,7),mat);
  boru([[-.092,-.165,0],[-.108,-.09,0],[-.073,-.014,0],[0,0,0],[.073,-.014,0],[.108,-.09,0],[.092,-.165,0]],.0038,pirinc,24);
  torna([[0,-.354],[.078,-.354],[.084,-.346],[.083,-.335],[.073,-.331],[.075,-.312],[.068,-.295],[.044,-.285],[.042,-.270],[0,-.270]],demir);
  torna([[0,-.153],[.075,-.153],[.078,-.145],[.053,-.128],[.052,-.108],[.041,-.101],[.047,-.091],[.045,-.084],[.022,-.079],[0,-.078]],demir);
  const halka=(r,y)=>m(new T.TorusGeometry(r,.0026,6,24),pirinc,0,y).rotation.x=Math.PI/2;
  for(const [r,y] of [[.084,-.343],[.077,-.313],[.057,-.277],[.076,-.151],[.054,-.128],[.046,-.092]])halka(r,y);
  for(const s of [-1,1]){
    boru([[s*.053,-.311,0],[s*.094,-.270,0],[s*.094,-.153,0],[s*.080,-.115,0],[s*.043,-.112,0]],.010,demir);
    boru([[s*.051,-.287,.018],[s*.047,-.259,.051],[s*.025,-.236,.066],[-s*.024,-.192,.057],[-s*.045,-.164,.036],[-s*.051,-.149,.016]],.0017,pirinc);
  }
  m(new T.CylinderGeometry(.010,.012,.012,12),pirinc,.044,-.287,.036).rotation.z=-.28;
  m(new T.CylinderGeometry(.009,.007,.014,12),pirinc,-.069,-.279,.012).rotation.z=Math.PI/2;
  torna([[.012,-.270],[.028,-.268],[.032,-.258],[.014,-.254],[.008,-.252]],pirinc);
  m(new T.BoxGeometry(.009,.010,.004),komur,0,-.251,0);
  torna([[.038,-.284],[.058,-.266],[.066,-.244],[.064,-.214],[.055,-.176],[.046,-.150]],cam,24).renderOrder=4;
  const alev=torna([[0,-.254],[.006,-.250],[.012,-.242],[.013,-.230],[.009,-.212],[.004,-.197],[0,-.191]],
    new T.MeshBasicMaterial({color:0xffae39,toneMapped:false}),13);
  alev.geometry.translate(0,.249,0);alev.position.y=-.249;
  const ic=torna([[0,-.250],[.004,-.246],[.008,-.236],[.004,-.219],[0,-.214]],new T.MeshBasicMaterial({color:0xffe5a4,toneMapped:false}),11);
  ic.geometry.translate(0,.249,0);ic.position.y=-.249;
  const isik=new T.PointLight(0xff9e47,.20,.84,1.62);isik.position.set(0,-.214,.07);g.add(isik);
  g.userData.salla=t=>{
    const f=1+.042*Math.sin(t*18)+.026*Math.sin(t*31.2);
    alev.scale.set(1-.25*(f-1),f,1);alev.rotation.z=Math.sin(t*7)*.05;
    ic.scale.y=f; isik.intensity=.22*f;
  };
  return g;
}
