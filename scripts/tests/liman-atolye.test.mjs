import assert from "node:assert/strict";
import test from "node:test";
import { vincDurum, vincAdim, ayirmaDurum, ayirmaAdim, paketOnay, LIMAN_HEDEF, AYIRMA_HEDEF } from "../../liman-atolye.js";


function alt(s) {
  let olay = "";
  for (let i=0;i<100;i++) olay = vincAdim(s, .02, 0, -1) || olay;
  return olay;
}
function ust(s) {
  for (let i=0;i<39;i++) vincAdim(s,.02,0,1);
}

test("portable hoist requires stationary pickup, a lift, and a stationary assigned bay", () => {
  const s=vincDurum();
  assert.equal(alt(s),"");
  s.x=-4.7;
  assert.equal(alt(s),"alindi");
  assert.equal(s.tut,true);
  assert.equal(s.n,0);
  s.x=4.7;
  assert.equal(alt(s),"","Dragging at contact height cannot award a delivery");
  ust(s);
  s.x=0;
  assert.equal(alt(s),"hiza");
  assert.equal(s.hatalar,1);
  assert.equal(alt(s),"","Leaving the control lowered does not repeat a failed placement");
  assert.equal(s.hatalar,1);
  ust(s);
  s.x=4.7;
  assert.equal(alt(s),"tam");
  assert.equal(s.n,1); assert.equal(s.skor,15);
});

test("crane has four finite inbound transfers and three-star precision is attainable", () => {
  const s=vincDurum();
  const jobs=[[-4.7,4.7],[0,-4.7],[4.7,0],[-4.7,0]];
  jobs.forEach(([a,b])=>{
    s.x=a;
    assert.equal(alt(s),"alindi");
    ust(s);
    s.x=b;
    assert.equal(alt(s),"tam");
  });
  assert.equal(s.n,LIMAN_HEDEF); assert.equal(s.skor,60);
  assert.equal(vincAdim(s,10,1,-1),"");
});

test("warehouse does not accept early choices, does not recycle an expired box, and uses scores only at crossing", () => {
  const s=ayirmaDurum();
  assert.equal(paketOnay(s),"bekle");
  ayirmaAdim(s,.02);
  assert.equal(paketOnay(s),"bekle");
  const first=s.paketler[0];
  while(!first.puanlandi) ayirmaAdim(s,.02);
  assert.equal(s.hatalar,1);
  const second=s.paketler.find(q=>q.id===1);
  while(second.z< -4.2) ayirmaAdim(s,.02);
  assert.equal(first.secim,null);
  s.kanal=second.tip;
  assert.equal(paketOnay(s),"kilit");
  assert.equal(second.secim,second.tip);
  assert.equal(paketOnay(s),"bekle");
  assert.equal(s.skor,0);
  while(!second.puanlandi) ayirmaAdim(s,.02);
  assert.equal(s.skor,10);
});

test("warehouse wrong channel drops streak; accurate unbroken routing hits quota and three stars", () => {
  const s=ayirmaDurum();
  let t=0;
  while(s.n<AYIRMA_HEDEF&&t<53) {
    const hedef=s.paketler.find(v=>!v.puanlandi&&v.secim===null);
    if(hedef&&hedef.z>=.42&&hedef.z<1.8) {
      s.kanal=hedef.id===1?(hedef.tip+1)%3:hedef.tip;
      assert.equal(paketOnay(s),"kilit");
      if(hedef.id===2) assert.equal(s.seri,0);
    }
    ayirmaAdim(s,.02,1);
    t+=.02;
  }
  assert.equal(s.n,AYIRMA_HEDEF);
  assert.equal(s.hatalar,1);
  assert.ok(s.skor>=118,s.skor);
});

test("independent rival conveyor lanes retain identical fair order and progression", () => {
  const a=ayirmaDurum(), b=ayirmaDurum();
  for(let i=0;i<700;i++) {
    const p=a.paketler.find(v=>!v.puanlandi&&v.secim===null&&v.z>=-.5);
    if(p){a.kanal=p.tip;paketOnay(a);}
    ayirmaAdim(a,.03,1); ayirmaAdim(b,.03,1);
  }
  assert.deepEqual(a.paketler.map(p=>[p.id,p.tip,p.z]),b.paketler.map(p=>[p.id,p.tip,p.z]));
  assert.ok(a.n>0); assert.equal(b.n,0);
});
