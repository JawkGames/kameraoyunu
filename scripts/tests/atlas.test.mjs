import { test } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import cocukKit from "../../cocuk.js";
import atlas from "../../karakterler/zipir.js";
import first from "../../karakterler/poncik.js";
import { LISTE, yukle } from "../../karakterler/hepsi.js";

test("Atlas keeps saved ids and the existing avatar animation contract", async () => {
  assert.equal(LISTE[0].id, "zipir");
  assert.equal((await yukle("zipir")).ad, "Atlas");
  const kit = cocukKit({ THREE, PI: Math.PI, KALCA_Y: .84 });
  const a = kit.cocukYap(atlas);
  const b = kit.cocukYap(atlas);
  assert.equal(a.cocuk.id, "zipir");
  assert.equal(a.cinsiyet, "erkek");
  const names = ["bas", "govde", "kalca", "solOmuz", "sagOmuz", "solDirsek", "sagDirsek", "solKalca", "sagKalca", "solDiz", "sagDiz"];
  for (const n of names) assert(a[n]?.isGroup, n);
  assert.equal(a.eller.length, 2);
  for (const hand of a.eller) { assert.equal(hand.kapali.visible, true); assert.equal(hand.parmak.visible, false); }
  assert.equal(a.solDirsek.position.y, -.30);
  assert.equal(a.sagDiz.position.y, -.40);
  const head = a.bas.children[0];
  assert.equal(head.geometry, b.bas.children[0].geometry);
  let n = 0;
  a.kok.traverse(o => {
    if (!o.isMesh) return;
    n++;
    assert(o.geometry.attributes.uv);
    for(const v of o.geometry.attributes.position.array) assert(Number.isFinite(v));
    for(const v of o.geometry.attributes.normal.array) assert(Number.isFinite(v));
    for(const i of o.geometry.index.array) assert(i < o.geometry.attributes.position.count);
  });
  assert(n >= 32 && n <= 54);
  let disposed = false;
  head.geometry.addEventListener("dispose", () => { disposed = true; });
  const joints = names.map(n => a[n]);
  kit.soy(a);
  assert.equal(a.bas.position.y, .88);
  assert.equal(a.bas.children.length, 0);
  assert.equal(a.gozler, null);
  assert.equal(disposed, false);
  kit.giydir(a, atlas);
  names.forEach((n, i) => assert.equal(a[n], joints[i]));
  assert.equal(a.bas.children[0].geometry,b.bas.children[0].geometry);
  assert(first);
});
