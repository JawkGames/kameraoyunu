// Oyun havaları (atmosfer.js TEMA): her oyunun gökyüzü, ışığı ve sisi tutarlı mı?
import test from "node:test";
import assert from "node:assert/strict";
import { TEMA, oyunTemasi } from "../../atmosfer.js";
import { GOK } from "../../varlik-gok.js";

const OYUNLAR = ["kosu", "sovalye", "araba", "motor", "boks", "kayak", "kano", "tank", "kepce", "gokart", "denizalti", "hokey", "bowling", "ipcambazi", "karanliklabirent", "terkedilmishastane", "aglasalinis", "yamac"];

test("her oyunun kendi havası var; iki kişilik sürüm aynı havayı kullanır", () => {
  for (const id of OYUNLAR) {
    assert(TEMA[oyunTemasi(id)], id);
    assert.equal(oyunTemasi(id + "2"), oyunTemasi(id), id);
  }
  assert.equal(oyunTemasi("ip2"), oyunTemasi("ipcambazi"));
  assert.notEqual(oyunTemasi("tank"), oyunTemasi("kepce"));
});

test("sis, güneş ve gök değerleri geçerli", () => {
  for (const [ad, t] of Object.entries(TEMA)) {
    if (t.gok) assert(GOK[t.gok], ad + " gök fotoğrafı"); else if (t.su) assert(t.su.kayip.length === 3 && t.su.derin.length === 3 && t.su.yuzey > 0, ad + " su kipi"); else assert.equal(t.renkler?.length, 3, ad);
    assert(t.sis.yakin > 0 && t.sis.uzak > t.sis.yakin + 10, ad + " sis");
    assert(t.g.poz > 0 && t.g.poz < 4, ad + " pozlama");
    if (t.gunes?.yon) { assert.equal(t.gunes.yon.length, 3); assert(t.gunes.yon[1] > 0, ad + " güneş ufkun üstünde"); }
    if (t.golge) assert(t.golge[0] < t.golge[1] && t.golge[1] < t.golge[2], ad + " gölge kademeleri");
  }
});

test("su altı sisi kısa, açık havadakinden yakın", () => {
  assert(TEMA.sualti.sis.uzak < TEMA.orman.sis.uzak);
  assert(TEMA.tunel.karanlik && TEMA.klinik.karanlik);
});
