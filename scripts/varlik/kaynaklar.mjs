// node scripts/varlik/kaynaklar.mjs : kaynak-model.json → kaynaklar.js (ayarlardaki "Kaynaklar" sayfası). Yeni model eklenince çalıştırılır; varliklar.test.mjs güncelliğini denetler.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const kok = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
export function uret() {
  const K = JSON.parse(fs.readFileSync(path.join(kok, "scripts/varlik/kaynak-model.json"), "utf8")), g = new Map();
  for (const { kaynak: k } of Object.values(K)) if (/^CC BY/.test(k.lisans)) g.set(k.url, [k.ad.trim(), k.yazar.trim(), k.url.split("/").pop()]);
  const L = [...g.values()].sort((a, b) => a[1].localeCompare(b[1], "en") || a[0].localeCompare(b[0], "en"));
  const mit = fs.readFileSync(path.join(kok, "lib3/LICENSE-three"), "utf8").split(/\n\s*\n/).slice(2).map(p => p.replace(/\s+/g, " ").trim()).filter(Boolean);
  return "// scripts/varlik/kaynaklar.mjs üretir, elle yazılmaz\n// CC BY 4.0 modeller: [ad, yapımcı, Sketchfab kimliği]\nexport const MODELLER = [\n" + L.map(x => "  " + JSON.stringify(x)).join(",\n") + "\n];\nexport const MIT = " + JSON.stringify(mit) + ";\n";
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { fs.writeFileSync(path.join(kok, "kaynaklar.js"), uret()); console.log("kaynaklar.js yazıldı"); }
