import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import * as THREE from "three";

const source = await readFile(new URL("../../spor-dokulari.js",import.meta.url),"utf8");
const {sporHaritalari,sporMat} = await import("data:text/javascript;base64,"+Buffer.from(source).toString("base64"));

function fixture(){
  const tracked=[];
  const O={THREE,kaliteDokuKaydet:t=>tracked.push(t),
    dokuYap(w,h,draw){
      const canvas={width:w,height:h};
      draw({createImageData:(x,y)=>({data:new Uint8ClampedArray(x*y*4)}),putImageData:i=>canvas.pixels=i.data},w,h);
      const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;return t;
    },
    birlestir:(p,uv)=>({p,uv})};
  return {O,tracked};
}
test("sport/industrial PBR surfaces reuse textures within engine instance and register quality budget",()=>{
  const {O,tracked}=fixture(), x=sporHaritalari(O,"metal"), y=sporHaritalari(O,"metal");
  assert.equal(x,y);
  assert.deepEqual(tracked,[x.renk,x.fizik]);
  assert.equal(x.renk.colorSpace,THREE.SRGBColorSpace);
  assert.equal(x.fizik.colorSpace,THREE.NoColorSpace);
  assert.equal(x.renk.image.width,128);
  assert.equal(x.fizik.image.height,128);
  assert.deepEqual(x.renk.image.pixels,sporHaritalari(fixture().O,"metal").renk.image.pixels);
  assert.notDeepEqual(x.renk.image.pixels,sporHaritalari(O,"beton").renk.image.pixels);
  assert.throws(()=>sporHaritalari(O,"bilinmiyor"),RangeError);
});
test("sport materials preserve local visual adjustments without mutating the shared maps",()=>{
  const {O}=fixture();
  const pembe=sporMat(O,"boya",{roughness:.29,color:0xa07762});
  const basic=sporMat(O,"boya");
  assert.notEqual(pembe,basic);
  assert.equal(pembe.map,basic.map);
  assert.equal(pembe.roughnessMap,pembe.bumpMap);
  assert.equal(pembe.vertexColors,true);
  assert.equal(pembe.roughness,.29);
  assert.equal(basic.roughness,.56);
  assert.equal(basic.color.getHex(),0xffffff);
});
