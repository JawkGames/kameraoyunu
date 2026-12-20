import test from 'node:test';
import assert from 'node:assert/strict';
import oyunlar, { korkuPlan,korkuDurum,korkuAdim,yolBul } from '../../gece-korku.js';

const perm=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
function simulasyon(p,s,son) {
  const h=2.65;
  let gezi=0, can=s.can, once=[Math.round(s.x/h),Math.round(s.z/h)];
  const rota=yolBul(p.harita,once,son);
  for(const [x,z] of rota.slice(1)) {
    for(let i=0;i<240&&!s.son;i++) {
      const dx=x*h-s.x,dz=z*h-s.z,d=Math.hypot(dx,dz);
      if(d<.025)break;
      let a=Math.atan2(dx,dz)-s.a; a=Math.atan2(Math.sin(a),Math.cos(a));
      const dt=1/55;
      if(Math.abs(a)>.018) korkuAdim(p,s,dt,0,Math.max(-1,Math.min(1,a/(dt*2.04))));
      else korkuAdim(p,s,dt,Math.min(1,d/(dt*(p.klinik?2.45:3.33))),0);
      gezi++;
      if(can!==s.can)return false;
    }
  }
  if(!s.son&&p.klinik)for(let i=0;i<60;i++) {korkuAdim(p,s,1/55,0,0); if(can!==s.can)return false;}
  return gezi>0;
}
function coz(k,zor=false) {
  const p=korkuPlan(k);
  for(const sira of perm){
    const s=korkuDurum(p,false,zor);
    let ariza=false;
    for(const i of sira) if(!simulasyon(p,s,p.koli[i])) {ariza=true;break;}
    if(!ariza){simulasyon(p,s,p.cikis);if(s.son==='cikis')return {sira,s};}
  }
  return null;
}

test('iki oyun ayrı harita, görev, süre ve ulaşılabilir hedefler taşır',()=>{
  const a=korkuPlan(false),b=korkuPlan(true);
  assert.notDeepEqual(a.harita,b.harita);
  assert.notDeepEqual(a.giris,a.cikis);
  assert.deepEqual(b.giris,b.cikis);
  for(const k of [a,b]){
    for(const hedef of [...k.koli,k.cikis,k.bekci]){
      const r=yolBul(k.harita,k.giris,hedef);
      assert.deepEqual(r.at(-1),hedef);
      assert(r.every(([x,z])=>k.acik(x,z)));
    }
  }
});

test('iki oyunun da gerçek hareket simülasyonu, normal ve zor modda çıkışa ulaşır',()=>{
  for(const k of [false,true])for(const zor of [false,true]){
    const r=coz(k,zor);assert(r,`Klinik=${k} Zor=${zor}: çözüm yok`);
    assert.equal(r.s.top,3);
    assert(r.s.sure>0);
  }
});

test('hastanede koşu gürültü yapar ve hareket eden oyuncu dosyayı hemen alamaz',()=>{
  const p=korkuPlan(true),s=korkuDurum(p);
  for(let i=0;i<17;i++)korkuAdim(p,s,1/60,1,0,true);
  assert(s.gurultu>.25);
  for(let i=0;i<60;i++)korkuAdim(p,s,1/60,0,0,false);
  assert(s.gurultu<.1);
  const [x,z]=p.koli[0];s.x=x*2.65;s.z=z*2.65;
  for(let i=0;i<25;i++)korkuAdim(p,s,1/60,0,0,false);
  assert.equal(s.top,0);
  for(let i=0;i<41;i++)korkuAdim(p,s,1/60,0,0,false);
  assert.equal(s.top,1);
});

test('duvar kapalıdır, süre biter ve 2P eşleri ayrı nesnelerdir',()=>{
  const plan=korkuPlan(false),s=korkuDurum(plan);
  s.a=Math.PI;
  for(let i=0;i<180;i++)korkuAdim(plan,s,1/60,1,0);
  assert(Math.round(s.z/2.65)===plan.giris[1]);
  s.sure=.01;korkuAdim(plan,s,1/60,0,0);
  assert.equal(s.son,'sure');
  const A=oyunlar({t:s=>s,PZ:{duz:{},bacSag:{},direL:{}}}),B=oyunlar({t:s=>s,PZ:{duz:{},bacSag:{},direL:{}}});
  assert.deepEqual(A.map(x=>x.ikiKisi),[false,true,false,true]);
  assert.deepEqual(A.map(x=>x.esi),[undefined,'karanliklabirent',undefined,'terkedilmishastane']);
  assert.notStrictEqual(A[0],B[0]);
});
