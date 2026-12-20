import { test } from "node:test";
import assert from "node:assert/strict";
import { CEPHE_SIRA, PANO, PIT_SIRA, PIT_BAS, PIT_SON,
  cepheYeni, cepheAdim, fenerYeni, fenerAdim, fenerRota, pitYeni, pitAdim, pitTaraf } from "../../servis-kurallari.mjs";

const bos = { x:0, y:0, is:false, taraf:0 };
const dt = 1/60;
test("cephede doğru panelde beklemeden puan çıkmaz; yeni oyuncunun panelleri bağımsız",()=>{
  const A=cepheYeni(), B=cepheYeni();
  for(let i=0;i<200;i++)cepheAdim(A,{...bos,is:true},dt);
  assert.equal(A.puan,0);
  for(let i=0;i<8000&&!A.bitti;i++){
    const [x,y]=PANO[CEPHE_SIRA[A.adim]];
    cepheAdim(A,{x:Math.abs(x-A.x)<.08?0:Math.sign(x-A.x),
      y:Math.abs(y-A.y)<.06?0:Math.sign(y-A.y),is:true},dt);
    assert.ok(i*dt<48);
  }
  assert.ok(A.bitti);assert.equal(A.puan,600);
  assert.equal(B.puan,0);assert.deepEqual(B.kir,PANO.map(()=>1));
});
test("fenerde isabetsiz kilit azalır; dört ters yönlü rota ayrı ayrı puanlanır",()=>{
  const A=fenerYeni();
  fenerAdim(A,{...bos,x:1},.3);
  assert.equal(A.kilit,0);
  A.kilit=1; fenerAdim(A,{...bos,x:1},.2);assert.ok(A.kilit<1);
  for(let i=0;i<3240&&!A.bitti;i++){
    const {aci}=fenerRota(A);
    fenerAdim(A,{...bos,x:Math.max(-1,Math.min(1,(aci-A.aci)*12))},dt);
  }
  assert.ok(A.bitti);assert.equal(A.gemi,4);assert.ok(A.puan>=475);
  const B=fenerYeni();
  for(let i=0;i<3240&&!B.bitti;i++){
    const {aci}=fenerRota(B);
    fenerAdim(B,{...bos,x:aci<=0?1:-1},dt);
  }
  assert.ok(B.bitti);assert.equal(B.puan,0);
});
test("pit yalnız doğru yanda ve yeşil aralıkta yeni hareketi kabul eder; 12 kilitlenme servis bitirir",()=>{
  const A=pitYeni();
  pitAdim(A,{taraf:pitTaraf(A)},dt);assert.equal(A.somun,0);assert.ok(A.hata>0);
  while(A.faz<PIT_BAS+.02)pitAdim(A,{taraf:pitTaraf(A)},dt);
  assert.equal(A.somun,0);
  pitAdim(A,{taraf:-pitTaraf(A)},dt);assert.equal(A.somun,0);
  for(let i=0;i<42*60&&!A.bitti;i++){
    const bas=A.faz>=PIT_BAS+.012&&A.faz<PIT_SON-dt&&A.bekle<=0;
    pitAdim(A,{taraf:bas?pitTaraf(A):0},dt);
  }
  assert.ok(A.bitti);assert.equal(A.adim,PIT_SIRA.length);assert.equal(A.puan,300);
});
