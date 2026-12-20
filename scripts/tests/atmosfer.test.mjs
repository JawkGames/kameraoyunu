import { test } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import atmosferKur from "../../atmosfer.js";

function playableAtmosphere() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0,0,1);
  const callbacks = [];
  const dokuYap = (_w, _h, paint) => {
    callbacks.push(paint);
    return new THREE.Texture();
  };
  const a = atmosferKur(THREE, scene, dokuYap);
  const changes = [];
  a.isikBagla(v => changes.push(v));
  const fog = () => ({ color: scene.fog.color.getHex(), near: scene.fog.near, far: scene.fog.far });
  return { a, fog, changes, callbacks };
}

test("deep-water fog is the same in 1P and 2P and doesn't persist", () => {
  const {a, fog, changes}=playableAtmosphere();
  const before=fog();
  a.sec("denizalti");
  const deep=fog();
  assert.equal(changes.at(-1),"sualti");
  assert(deep.near < before.near && deep.far < before.far);
  assert(deep.near>0 && deep.far>deep.near+20);
  a.sec("denizalti2");
  assert.deepEqual(fog(),deep);
  a.sec("kosu");
  assert.equal(changes.at(-1),"orman");
  assert.deepEqual(fog(),before);
});

test("tank adopts an exclusive overcast preset; cowboy and quarry still use arid daylight", () => {
  const {a,fog,changes,callbacks}=playableAtmosphere();
  a.sec("kovboy");
  const arid=fog();
  a.sec("tank");
  assert.equal(changes.at(-1),"savas");
  assert.notDeepEqual(fog(),arid);
  // Run only the pure overcast-drawing callback on a small Canvas-compatible target.
  let result;
  callbacks.at(-1)({
    createImageData: (w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    putImageData: image => { result=image.data; }
  },128,64);
  assert(result?.length===128*64*4);
  assert.equal(result[3],255);
  const row=32, start=row*128*4, end=start+127*4;
  assert(Math.abs(result[start]-result[end]) < 9, "sky panorama seam blends");
  a.sec("kepce");
  assert.equal(changes.at(-1),"col");
  assert.deepEqual(fog(),arid);
});
