// Profil ekranındaki ortam karakter modellerinden tamamen bağımsızdır.
import { yuzeyDokulari } from "./asinma-dokulari.js";

export function profilStudyosu(O) {
  const { THREE, p, birlestir, dokuYap } = O, { PI } = Math;
  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color(0x161c20);
  const kutu = new THREE.BoxGeometry(1,1,1), parcalar = [], metal = [], isiklar = [];
  const ekle=(l,renk,x,y,z,w,h,d,ry=0)=>l.push(p(kutu,renk,x,y,z,0,ry,0,w,h,d));
  const ag=(l,mat)=>{const m=new THREE.Mesh(birlestir(l),mat);sahne.add(m);return m;};
  const beton=new THREE.MeshStandardMaterial({color:0x777a77,roughness:.95,bumpScale:.016,envMapIntensity:.16,
    ...yuzeyDokulari(THREE,"sehirCephe",2)});
  const zemin=new THREE.Mesh(new THREE.PlaneGeometry(18,14),beton);
  zemin.rotation.x=-PI/2; zemin.position.z=-.6; sahne.add(zemin);
  const duvar=new THREE.Mesh(new THREE.PlaneGeometry(18,6.6),beton);
  duvar.position.set(0,3.25,3.3); duvar.rotation.y=PI; sahne.add(duvar);
  for(const yon of [-1,1]){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(12,6.6),beton);
    m.position.set(yon*7,3.25,-1.5);m.rotation.y=-yon*PI/2;sahne.add(m);
  }
  // Temiz tanıtım stüdyosu: koyu akustik panolar, yatay bağlantı profili, sade ışık şeritleri.
  const panelDoku = dokuYap(128,128,(c,w,h)=>{
    c.fillStyle="#b8b7b0";c.fillRect(0,0,w,h);
    for(let j=0;j<h;j+=4)for(let i=0;i<w;i+=4){
      c.fillStyle=(i+j)%8?"#b2b1ad":"#c2c1ba";c.fillRect(i,j,3,3);
    }
  },18,12);
  const panel=new THREE.Mesh(new THREE.PlaneGeometry(8.2,3.05),new THREE.MeshStandardMaterial({
    color:0x414848,map:panelDoku,roughness:.9,envMapIntensity:.13}));
  panel.position.set(0,2.17,3.25); panel.rotation.y=PI;sahne.add(panel);
  ekle(metal,0x292c2e,0,.13,3.23,16,.25,.10);
  for(const y of [.62,3.68])ekle(metal,0x202729,0,y,3.19,8.55,.12,.14);
  for(const x of [-4.19,-2.1,0,2.1,4.19])ekle(metal,0x2b3233,x,2.17,3.19,.058,3.02,.11);
  for(const x of [-4.6,4.6]){
    ekle(metal,0x292f32,x,2.13,3.13,.20,3.58,.22);
    ekle(isiklar,0x9eb9bc,x,2.13,3.003,.065,2.82,.035);
  }
  // Yanlarda saklama bankı; çocuk yatağı/oyuncak kutusu yok.
  for(const x of [-5.6,5.6]){
    ekle(parcalar,0x665f54,x,.54,2.18,1.95,.20,.84);
    for(const dx of [-.78,.78])ekle(metal,0x303436,x+dx,.26,2.16,.12,.52,.63);
    ekle(parcalar,0x373d41,x,.90,2.45,1.72,.32,.37);
  }
  const benchMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.83,envMapIntensity:.18});
  const metalMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.54,metalness:.52,envMapIntensity:.32});
  O.triplanarPbrUygula?.(benchMat, { olcek: 0.8, ton: 0.12, puruz: 0.18, kabarti: 0.022, ao: 0.12, anahtar: "studyoBank" });
  O.triplanarPbrUygula?.(metalMat, { olcek: 1.2, ton: 0.10, puruz: 0.18, kabarti: 0.016, ao: 0.08, anahtar: "studyoMetal" });
  ag(parcalar,benchMat);
  ag(metal,metalMat);
  ag(isiklar,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
  const platPbr=O.pbrSeti?.("pistBeton", 2, 2);
  const platform=new THREE.Mesh(new THREE.CircleGeometry(3.5,64),platPbr
    ? new THREE.MeshStandardMaterial({color:0x4b4f4c,map:platPbr.map,normalMap:platPbr.normalMap,normalScale:new THREE.Vector2(.6,.6),roughnessMap:platPbr.roughnessMap,roughness:.86,envMapIntensity:.24})
    : new THREE.MeshStandardMaterial({color:0x353936,roughness:.86,envMapIntensity:.2}));
  platform.rotation.x=-PI/2; platform.position.y=.006;sahne.add(platform);
  const hat=new THREE.Mesh(new THREE.RingGeometry(3.48,3.5,64),new THREE.MeshBasicMaterial({color:0x696d67}));
  hat.rotation.x=-PI/2;hat.position.y=.007;sahne.add(hat);
  sahne.add(new THREE.HemisphereLight(0xd8e2e7,0x7d7469,1.18));
  const ana=new THREE.DirectionalLight(0xffe9d4,2.12);ana.position.set(-4,5,-4);sahne.add(ana);
  const dolgu=new THREE.DirectionalLight(0xc4e2eb,.7);dolgu.position.set(4,3,-2);sahne.add(dolgu);
  const kenar=new THREE.DirectionalLight(0xc9dfe6,.35);kenar.position.set(.5,3,5);sahne.add(kenar);
  return sahne;
}
