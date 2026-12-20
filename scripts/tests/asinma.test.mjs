import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from 'three';

const shaderSource = await readFile(new URL('../../asinma-dokulari.js',import.meta.url),'utf8');
const {asinmaPikselleri,yuzeyDokulari}=await import('data:text/javascript;base64,'+Buffer.from(shaderSource).toString('base64'));
const root = new URL('../../',import.meta.url);
const yuzeyler=['denizCelik','tankGovde','tankPalet','tankTas','sehirCephe','patikaOdun'];

test('Doku setleri kendine özgü, kararlı ve döşenebilir', ()=>{
  const ilk=yuzeyler.map(t=>asinmaPikselleri(t));
  const meanEdge=(a,b,n)=>{
    let fark=0, yerel=0;
    for(let i=0;i<n;i++){
      if(b){fark+=Math.abs(a[i*4]-a[((n-1)*n+i)*4]);yerel+=Math.abs(a[i*4]-a[(n+i)*4]);}
      else{fark+=Math.abs(a[i*n*4]-a[(i*n+n-1)*4]);yerel+=Math.abs(a[i*n*4]-a[(i*n+1)*4]);}
    }
    assert.ok(fark/n < yerel/n+4, 'Döşeme ek yerinde belirgin bir çizgi yok');
  };
  for (const [i,t] of yuzeyler.entries()){
    const {color,data,boy}=ilk[i];
    assert.equal(color.length,boy*boy*4);
    assert.deepEqual(color,asinmaPikselleri(t).color);
    meanEdge(color,true,boy); meanEdge(color,false,boy);
    assert.notEqual(data[0],data[1]); // yükseklik/pürüzlülük kanalları ayrıdır
    assert.equal(color[3],255);
    for (let j=0;j<i;j++) assert.notDeepEqual(color,ilk[j].color);
  }
});

test('Doğru renk uzayı, mipmap ve paylaşılan yüzey haritaları', ()=>{
  const sample=yuzeyDokulari(THREE,'tankGovde',.075);
  assert.equal(sample,yuzeyDokulari(THREE,'tankGovde',.075));
  assert.notEqual(sample.map,yuzeyDokulari(THREE,'tankGovde',.13).map);
  assert.equal(sample.map.colorSpace,THREE.SRGBColorSpace);
  assert.equal(sample.bumpMap.colorSpace,THREE.NoColorSpace);
  assert.equal(sample.bumpMap,sample.roughnessMap);
  assert.deepEqual(sample.map.repeat.toArray(),[.075,.075]);
  assert.equal(sample.map.wrapS,THREE.RepeatWrapping);
  assert.equal(sample.map.generateMipmaps,true);
});

test('Mobil hazırlık iki sahnenin yeni yüzey modülünü de içeriyor',async ()=>{
  const s=await readFile(new URL('scripts/hazirla.js',root),'utf8');
  assert.match(s,/"asinma-dokulari\.js"/);
});
