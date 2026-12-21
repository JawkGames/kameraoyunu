import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { fpsEkipmanKur } from '../../fps-ekipman.js';
import { fpsKollarKur } from '../../fps-kollar.js';

test('eldeki aletler kol katmanında çizilir, eller alete oturur ve geometri sonludur',()=>{
  const E=fpsEkipmanKur(THREE), F=fpsKollarKur({THREE});
  const r={autoClear:true,info:{autoReset:true},getViewport:v=>v.set(0,0,800,450),clearDepth(){},render(){}};
  const pozlar={kano:E.kurek.poz(.8,0,1),kayak:E.kayak.poz(.3,2,.2),yamac:E.parasut.poz(1,-.5,3),hokey:E.tokmak.poz([0,-.21,-.45],.5,1)};
  for(const [id,q] of Object.entries(pozlar)){
    assert(F.ciz(r,{id,fpsPoz:()=>q},'oyun',{},1,0),id);
    for(const p of q.poz) if(!p.gizle) assert(p.konum.every(Number.isFinite)&&p.konum[2]<0,id);
    q.nesne?.traverse(o=>{ if(o.geometry) assert(o.geometry.attributes.position.array.every(Number.isFinite),id); });
  }
});
