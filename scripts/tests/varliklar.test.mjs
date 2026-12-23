// Varlık bütünlüğü: koddaki her model / doku / gök adı tabloda ve diskte var mı, her modül içe aktarması bir dosyaya gidiyor mu?
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { MODEL } from "../../varlik-model.js";
import { AGAC } from "../../varlik-agac.js";
import { DOKU } from "../../varlik-doku.js";
import { GOK } from "../../varlik-gok.js";

const kok = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const var_ = y => fs.existsSync(path.join(kok, y));
const kodlar = ["index.html", ...fs.readdirSync(kok).filter(f => f.endsWith(".js"))].map(f => [f, fs.readFileSync(path.join(kok, f), "utf8")]);

test("tablodaki her varlığın dosyası var, tabloda olmayan dosya yok", () => {
  const M = { ...MODEL, ...AGAC }, eksik = [];
  for (const ad of Object.keys(M)) if (!var_(`assets/model/${ad}.glb`)) eksik.push(ad + ".glb");
  for (const [ad, d] of Object.entries(DOKU)) for (const h of ["r", "n", "a", ...(d.e ? ["e"] : [])]) if (!var_(`assets/doku/${ad}-${h}.webp`)) eksik.push(`${ad}-${h}.webp`);
  for (const ad of Object.keys(GOK)) if (!fs.readdirSync(path.join(kok, "assets/gok")).some(f => f.startsWith(ad))) eksik.push("gok/" + ad);
  assert.deepEqual(eksik, []);
  assert.deepEqual(fs.readdirSync(path.join(kok, "assets/model")).filter(f => f.endsWith(".glb") && !M[f.slice(0, -4)]), []);
});

test("koddaki model ve doku adları tabloda var", () => {
  const M = { ...MODEL, ...AGAC }, eksik = []; for (const [, k] of kodlar) for (const m of k.matchAll(/\bV\.sanal\(\s*"([^"]+)"/g)) M[m[1]] = {};      // oyunda kurulan modeller
  for (const [f, k] of kodlar) {
    for (const m of k.matchAll(/\bV\.(?:kopya|sacilim|model)\(\s*"([^"]+)"(?!\s*\+)/g)) if (!m[1].endsWith("-") && !M[m[1].split(":")[0]]) eksik.push(f + ": " + m[1]);
    for (const m of k.matchAll(/\bV\.(?:pbr|detay|notr)\((?:[\w.]+,\s*)?"([^"]+)"/g)) if (!DOKU[m[1]]) eksik.push(f + ": " + m[1]);
  }
  assert.deepEqual(eksik, []);
});

test("modül içe aktarmaları diskteki dosyalara gider", () => {
  const eksik = [];
  for (const [f, k] of kodlar) for (const m of k.matchAll(/(?:from|import)\s*\(?\s*"(\.\/[^"]+\.js)"/g)) if (!var_(m[1])) eksik.push(f + " → " + m[1]);
  assert.deepEqual(eksik, []);
});

test("mobil paket kök klasördeki bütün modülleri ve lib3'ü alır", () => {
  const h = fs.readFileSync(path.join(kok, "scripts/hazirla.js"), "utf8");
  assert.match(h, /readdirSync\(kok\)\.filter\(f => f\.endsWith\("\.js"\)\)/);
  assert.match(h, /cpSync\(path\.join\(kok, "lib3"\)/);
});

test("oyunun kullandığı hiçbir varlık git dışında kalmaz", () => {
  let d; try { d = execFileSync("git", ["ls-files", "--others", "--ignored", "--exclude-standard", "assets", "lib3"], { cwd: kok, encoding: "utf8" }); } catch { return; }      // git yoksa atla
  assert.equal(d.trim(), "");
});

test("yolu elle yazılan doku / model / gök dosyaları diskte var", () => {
  const eksik = [];
  for (const [f, k] of kodlar) for (const m of k.matchAll(/["'`](?:assets\/)?((?:doku|model|gok|oda)\/[\w-]+\.(?:webp|glb|bin))["'`]/g)) if (!var_("assets/" + m[1])) eksik.push(f + ": " + m[1]);
  assert.deepEqual(eksik, []);
});

test("Kaynaklar sayfası model kayıtlarıyla güncel (node scripts/varlik/kaynaklar.mjs)", async () => {
  const { uret } = await import("../varlik/kaynaklar.mjs");
  assert.equal(fs.readFileSync(path.join(kok, "kaynaklar.js"), "utf8"), uret());
});
