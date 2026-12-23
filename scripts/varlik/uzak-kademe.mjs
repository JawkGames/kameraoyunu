// Var olan modellere dördüncü kademe (_L3) ekler: en uzak sürümün (_L2) çok sade kopyası. Yüzlerce örneği aynı anda görünen kayalar için
// (denizaltı, yamaç). Kullanım: node scripts/varlik/uzak-kademe.mjs <üçgen> <model...>   (model yeniden üretilirse bu da yeniden çalıştırılır)
import path from "node:path"; import { fileURLToPath } from "node:url";
import { NodeIO } from "@gltf-transform/core"; import { ALL_EXTENSIONS } from "@gltf-transform/extensions"; import { prune, dedup } from "@gltf-transform/functions"; import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder }), KOK = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../assets/model"), [hedef, ...L] = process.argv.slice(2);
for (const ad of L) {
  const h = path.join(KOK, ad + ".glb"), doc = await io.read(h), kok = doc.getRoot(), D = kok.listNodes().filter(n => /_L[23]$/.test(n.getName()) && n.getMesh()); for (const n of D.filter(n => /_L3$/.test(n.getName()))) n.dispose();
  const L2 = D.filter(n => /_L2$/.test(n.getName())), say = n => n.getMesh().listPrimitives().reduce((t, p) => t + p.getIndices().getCount() / 3, 0), top = L2.reduce((t, n) => t + say(n), 0); let son = 0;
  for (const n of L2) {
    const m = doc.createMesh(n.getMesh().getName().replace(/_L2$/, "") + "_L3"); for (const p of n.getMesh().listPrimitives()) {
      const ix = Uint32Array.from(p.getIndices().getArray()), po = p.getAttribute("POSITION"), P = new Float32Array(po.getCount() * 3), e = []; for (let i = 0; i < po.getCount(); i++) P.set(po.getElement(i, e), i * 3);
      const [y] = MeshoptSimplifier.simplify(ix, P, 3, Math.max(12, Math.floor(ix.length * hedef / top / 3) * 3), .5, ["Permissive", "Prune"]); if (!y.length) continue; son += y.length / 3;
      const yeni = new Map(), sir = []; for (const i of y) if (!yeni.has(i)) { yeni.set(i, sir.length); sir.push(i); } const q = p.clone().setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint16Array([...y].map(i => yeni.get(i)))).setBuffer(kok.listBuffers()[0]));      // yalnız kullanılan köşeler
      for (const s of p.listSemantics()) { const a = p.getAttribute(s), b = doc.createAccessor().setType(a.getType()).setNormalized(a.getNormalized()).setArray(new (a.getArray().constructor)(sir.length * a.getElementSize())).setBuffer(kok.listBuffers()[0]); sir.forEach((k, j) => b.setElement(j, a.getElement(k, []))); q.setAttribute(s, b); } m.addPrimitive(q); }
    const y = doc.createNode(n.getName().replace(/_L2$/, "_L3")).setMesh(m).setTranslation(n.getTranslation()).setRotation(n.getRotation()).setScale(n.getScale()); const ust = n.getParentNode(); ust ? ust.addChild(y) : kok.getDefaultScene().addChild(y);
  }
  await doc.transform(prune({ keepLeaves: true, keepAttributes: true })); await io.write(h, doc); console.log(ad.padEnd(14), top + " → " + son + " üçgen");
}
