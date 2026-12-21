import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { fpsKollarGerekir, fpsKollarKur } from '../../fps-kollar.js';

function cizerYap(en=804,boy=452) {
  const R={autoClear:true,info:{autoReset:true},agirlik:0,kareler:[],
    getViewport:v=>v.set(0,0,en,boy),
    clearDepth(){this.agirlik++;},
    render(s,k){this.kareler.push({s,k,autoClear:this.autoClear});}};
  return R;
}
test('araçta, menüde ve kendi el ekipmanı olan modlarda kol katmanı çizilmez',()=>{
  const fps=fpsKollarKur({THREE}),r=cizerYap();
  for(const id of ['gokart','park2','boks','sovalye','helikurtarma','tank'])
    assert.equal(fps.ciz(r,{id},'oyun',{},1),false);
  assert.equal(fps.ciz(r,{id:'kosu'},'menu',{},1),false);
  assert.equal(r.agirlik,0);
});
test('kollar gerçek bir yakın kamera katmanına çizilir; modeller ve UV paylaşılır',()=>{
  const fps=fpsKollarKur({THREE}),r=cizerYap(402,452);
  assert(fpsKollarGerekir('karanliklabirent2'));
  assert(fps.ciz(r,{id:'karanliklabirent2'},'oyun',{},1,1));
  const {s,k,autoClear}=r.kareler[0], [sol,sag]=s.children[0].children;
  assert.equal(autoClear,false);
  assert.equal(r.autoClear,true);
  assert.equal(r.info.autoReset,true);
  assert.equal(k.aspect,402/452);
  assert.equal(sol.scale.x,-1);
  assert.equal(sag.scale.x,1);
  let ucgen=0;
  for(let i=0;i<3;i++){
    const a=sol.children[i],b=sag.children[i];
    assert.equal(a.geometry,b.geometry);
    assert.equal(a.material,b.material);
    assert.equal(a.geometry.attributes.position.count,a.geometry.attributes.uv.count);
    assert(a.geometry.attributes.normal.array.every(Number.isFinite));
    ucgen+=a.geometry.index.count/3;
  }
  assert(ucgen*2<8400,'oyuncu başına kol bütçesi');
  s.updateMatrixWorld(true);k.updateMatrixWorld(true);
  // Her elin avuç merkezi dar bölünmüş görüntüde de çerçeve içinde olmalı.
  for(const kol of [sol,sag]){
    const p=new THREE.Vector3(0,0,-.066).applyMatrix4(kol.matrixWorld).project(k);
    assert(Math.abs(p.x)<1 && Math.abs(p.y)<1 && Math.abs(p.z)<1);
  }
});

test('el stilleri ve eldeki nesneler oyun ve oyuncu değişince ayrılır',()=>{
  const fps=fpsKollarKur({THREE}),r=cizerYap(402,452);
  const o={id:"karanliklabirent2"};
  fps.ciz(r,o,"oyun",{},1,1);
  const s=r.kareler[0].s, [kollar,nesneler]=s.children, [lamba,sopa]=nesneler.children;
  assert(lamba.visible&&!sopa.visible);
  assert(lamba.position.x<0);
  const lambaGeometri=kollar.children[0].children[1].geometry;
  fps.ciz(r,{id:"ip2",fpsPoz:()=>({tutus:"pole",egim:.28})},"oyun",{},1);
  assert(!lamba.visible&&sopa.visible);
  assert.equal(sopa.rotation.z,.28);
  assert.notEqual(kollar.children[0].children[1].geometry,lambaGeometri);
  assert(kollar.children[0].position.y < kollar.children[1].position.y);
  const top=new THREE.Group();
  fps.ciz(r,{id:"bowling2",fpsPoz:i=>i===1?{tutus:"bowling",nesne:top}:null},"oyun",{},1,1);
  assert.equal(top.parent,nesneler);
  fps.ciz(r,{id:"bowling2",fpsPoz:()=>({tutus:"bowling",nesne:null})},"oyun",{},1,0);
  assert.equal(top.parent,null);
  assert(!lamba.visible&&!sopa.visible);
  const zirh=fps.elYap(-1,"zirh");
  assert.equal(zirh.scale.x,-1);
  assert(zirh.children[2].material.metalness>.5);
});
