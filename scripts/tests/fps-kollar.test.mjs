// Kamera önü kollar: hangi oyunda çizilir, parmak duruşları ve malzeme katmanı doğru mu?
import test from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { fpsKollarGerekir, fpsKollarKur, POZ } from "../../fps-kollar.js";
import { sahteO } from "./sahte-motor.mjs";

test("araçta ve kendi el ekipmanı olan oyunlarda ortak kol katmanı çizilmez", () => {
  for (const id of ["gokart", "kepce2", "boks", "sovalye", "denizalti", "tank", "araba", "motor2"]) assert.equal(fpsKollarGerekir(id), false, id);
  for (const id of ["kosu", "karanliklabirent2", "bowling", "yamac", "hokey2"]) assert.equal(fpsKollarGerekir(id), true, id);
  assert.equal(fpsKollarGerekir(undefined), false);
});

test("parmak duruşları beş parmağın üç boğumunu da verir", () => {
  for (const [ad, p] of Object.entries(POZ)) for (const k of ["bas", "isaret", "orta", "yuzuk", "serce"]) {
    assert.equal(p[k].length, 3, ad + " " + k);
    assert(p[k].every(a => a > -.3 && a < 1.7), ad + " " + k);
  }
});

test("kamera önü malzemesi: standart ve özel gölgelendirici ikisi de öne alınır, ikinci kez sarılmaz", () => {
  const F = fpsKollarKur(sahteO());
  const std = new THREE.MeshStandardMaterial(), ozel = new THREE.ShaderMaterial({ vertexShader: "void main(){ vec4 mvPosition = modelViewMatrix * vec4( position, 1. ); gl_Position = projectionMatrix * mvPosition; /*ON*/ }" });
  for (const m of [std, ozel]) {
    assert.equal(F.onMalzeme(m), m); const kez = m.onBeforeCompile; F.onMalzeme(m); assert.equal(m.onBeforeCompile, kez);
    const s = { uniforms: {}, vertexShader: m.isShaderMaterial ? m.vertexShader : "#include <common>\nvoid main(){\n#include <project_vertex>\n}", fragmentShader: "" };
    m.onBeforeCompile(s, null);
    assert.equal(s.vertexShader.split("uniform mat4 uFpsP").length, 2);
    assert.equal(s.vertexShader.split("gl_Position = uFpsP").length, 2);
    assert(s.uniforms.uFpsP);
  }
});
