import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs/promises";
import { YENI_GOREVLER, YENI_SOZ, yeniGorev } from "../../yeni-portfoy.js";
test("v0.17 has ten unique mission families and a single partner-key lookup", () => {
  assert.equal(Object.keys(YENI_GOREVLER).length,10);
  for(const [id,entry] of Object.entries(YENI_GOREVLER)){
    assert.match(id,/^[a-z]+$/);
    assert.strictEqual(yeniGorev(id+"2"),entry);
    assert.ok(entry.guc>0 && entry.guc<=1);
    assert.ok(entry.puan[0]>0 && entry.puan[1]>entry.puan[0] && entry.puan[2]>entry.puan[1]);
  }
  assert.equal(yeniGorev("gokart2"),undefined);
  assert.equal(YENI_SOZ["Yeni görev"],"New mission");
});
test("all new mode scenes get an authored atmosphere and the mobile web pack has all imports", async () => {
  const [atmosphere, pack] = await Promise.all(["atmosfer.js","scripts/hazirla.js"].map(p=>fs.readFile(new URL("../.."+"/"+p,import.meta.url),"utf8")));
  for(const {tema} of Object.values(YENI_GOREVLER)) assert.match(atmosphere,new RegExp("  "+tema+": \\{"));
  assert.ok(pack.includes('"servis-kurallari.mjs"'));
  for(const path of ["yeni-portfoy", "gece-korku", "hava-operasyonlari", "liman-atolye", "servis-gorevleri", "gerilim-ambiyans"]){
    assert.ok(pack.includes('"'+path+'.js"'),path);
  }
});
