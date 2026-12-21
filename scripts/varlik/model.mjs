// Modeller: TARİF tablosundaki her satırı indirir, düzenler, sadeleştirir, sıkıştırır → assets/model/<ad>.glb
//   node scripts/varlik/model.mjs [ad ...]      (ad verilmezse eksikler)
// Kaynaklar: "ph:<kimlik>" Poly Haven (CC0), "obj:<uid>" Sketchfab CC-BY / CC0 (Objaverse arşivi), "yerel:<yol>" bu klasördeki Blender betiklerinin çıktısı.
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process"; import { fileURLToPath } from "node:url";
import { NodeIO, Document } from "@gltf-transform/core"; import { ALL_EXTENSIONS, EXTTextureWebP } from "@gltf-transform/extensions";
import { metalRough, dedup, prune, weld, simplify, textureCompress, meshopt, flatten, join, transformMesh, unpartition, dequantize, cloneDocument, getBounds, resample, unweld } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer"; import draco3d from "draco3dgltf"; import sharp from "sharp"; import * as T from "three";
import { TARIF } from "./model-tarif.mjs";
const BU = path.dirname(fileURLToPath(import.meta.url)), KOK = path.resolve(BU, "../.."), CIK = path.join(KOK, "assets/model"), CACHE = process.env.VARLIK_CACHE || "/home/claude/kaynak/cache", OBJ = process.env.OBJ_KOK || "/home/claude/kaynak/obj";
fs.mkdirSync(CIK, { recursive: true }); fs.mkdirSync(CACHE, { recursive: true });
await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "draco3d.decoder": await draco3d.createDecoderModule(), "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const indir = (u, h) => { if (!fs.existsSync(h) || fs.statSync(h).size < 200) { fs.mkdirSync(path.dirname(h), { recursive: true }); execFileSync("curl", ["-sL", "--retry", "3", "-m", "500", "-o", h, u]); } return h; };
async function kaynakAl(k) {      // → { doc, lisans }
  const [tur, id] = [k.slice(0, k.indexOf(":")), k.slice(k.indexOf(":") + 1)];
  if (tur === "ph") {
    const f = JSON.parse(fs.readFileSync(indir("https://api.polyhaven.com/files/" + id, `${CACHE}/ph-${id}.json`))), b = JSON.parse(fs.readFileSync(indir("https://api.polyhaven.com/info/" + id, `${CACHE}/phi-${id}.json`))), coz = kaynakAl.coz || "1k", g = f.gltf[coz].gltf, kl = `${CACHE}/m-${id}${coz === "1k" ? "" : "-" + coz}`;
    const ana = indir(g.url, `${kl}/${id}.gltf`); for (const [y, d] of Object.entries(g.include)) indir(d.url, `${kl}/${y}`);
    return { doc: await io.read(ana), lisans: { ad: b.name, yazar: Object.keys(b.authors || {}).join(", "), url: "https://polyhaven.com/a/" + id, lisans: "CC0" } };
  }
  if (tur === "obj") {
    const s = JSON.parse(execFileSync("python3", ["-c", `import sqlite3,json,sys\nr=sqlite3.connect("${OBJ}/dizin.db").execute("select uid,ad,lis,kisi,url,yol from m where uid like ?",["${id}%"]).fetchone()\nprint(json.dumps(r))`]).toString());
    return { doc: await io.read(indir("https://huggingface.co/datasets/allenai/objaverse/resolve/main/" + s[5], `${OBJ}/glb/${s[0]}.glb`)), lisans: { ad: s[1], yazar: s[3], url: s[4], lisans: s[2] === "cc0" ? "CC0" : "CC BY 4.0" } };
  }
  const y = path.resolve(BU, id); return { doc: await io.read(y), lisans: kaynakAl.lisans ? (await kaynakAl(kaynakAl.lisans)).lisans : null };
}
const M4 = a => new T.Matrix4().fromArray(a), rad = d => d * Math.PI / 180;
const tri = d => { let n = 0; for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) n += (p.getIndices()?.getCount() ?? p.getAttribute("POSITION").getCount()) / 3; return Math.round(n); };
// yasla: { kisa: "z", uzun: "y", ters: [x, y, z] } → köşe dağılımının en kısa ve en uzun eksenini dünya eksenlerine oturtur (eğik kaydedilmiş kalkan, kılıç)
function hizala(L, y) {
  const o = new T.Vector3(), v = new T.Vector3(), e = [], V = []; for (const q of L) { const p = q.p.getAttribute("POSITION"); for (let i = 0; i < p.getCount(); i++) { p.getElement(i, e); V.push(v.fromArray(e).applyMatrix4(q.m).clone()); o.add(V[V.length - 1]); } } o.multiplyScalar(1 / V.length);
  let A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], E = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; for (const p of V) { const d = p.sub(o).toArray(); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) A[i][j] += d[i] * d[j]; }
  for (let t = 0; t < 60; t++) { let [i, j] = [0, 1]; for (const [a, b] of [[0, 2], [1, 2]]) if (Math.abs(A[a][b]) > Math.abs(A[i][j])) [i, j] = [a, b]; if (Math.abs(A[i][j]) < 1e-12) break; const f = .5 * Math.atan2(2 * A[i][j], A[j][j] - A[i][i]), c = Math.cos(f), s = Math.sin(f), R = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; R[i][i] = R[j][j] = c; R[i][j] = s; R[j][i] = -s; const m = (P, Q) => P.map(r => Q[0].map((_, k) => r.reduce((t2, x, n) => t2 + x * Q[n][k], 0))), tr = P => P[0].map((_, k) => P.map(r => r[k])); A = m(m(tr(R), A), R); E = m(E, R); }
  const sira = [0, 1, 2].sort((a, b) => A[a][a] - A[b][b]), ek = i => new T.Vector3(E[0][i], E[1][i], E[2][i]), ax = { x: 0, y: 1, z: 2 }, H = [null, null, null], t = y.ters || [1, 1, 1]; H[ax[y.kisa || "z"]] = ek(sira[0]); if (y.uzun) H[ax[y.uzun]] = ek(sira[2]);
  if (!y.uzun) { const k = ax[y.kisa || "z"], n = H[k], g = new T.Vector3(0, 1, 0); g.addScaledVector(n, -g.dot(n)).normalize(); H[k === 1 ? 2 : 1] = g; } for (let i = 0; i < 3; i++) if (H[i]) H[i].multiplyScalar(t[i]); const b = H.findIndex(x => !x); H[b] = H[(b + 1) % 3].clone().cross(H[(b + 2) % 3]);
  const M = new T.Matrix4().makeBasis(H[0], H[1], H[2]).transpose(); for (const q of L) q.m.premultiply(M); console.log("  yasla", H.map(h => h.toArray().map(x => +x.toFixed(2))).join(" | "));
}
// İskeletsiz model: her ağ, adına göre bir parçaya (grup) girer; dönüşümler köşelere işlenir, aynı malzemeliler birleşir.
function parcala(doc, a) {
  const kok = doc.getRoot(), sahne = kok.getDefaultScene() || kok.listScenes()[0], L = [], onM = new T.Matrix4();
  { const [rx, ry, rz] = (a.don || [0, 0, 0]).map(rad); onM.makeRotationFromEuler(new T.Euler(rx, ry, rz, "YXZ")); }
  const gez = (n, ust, yol) => { const ad = yol + "/" + n.getName(), m = M4(n.getMatrix()).premultiply(ust); if (n.getMesh() && !(a.sil && a.sil.test(ad)) && !(a.tut && !a.tut.test(ad))) for (const p of n.getMesh().listPrimitives()) { const mt = p.getMaterial(); if (a.silMat && a.silMat.test(mt?.getName() || "")) continue; if (a.tutMat && !a.tutMat.test(mt?.getName() || "")) continue; L.push({ p, m: m.clone().premultiply(onM), ad: ad + "|" + (mt?.getName() || "") }); } n.listChildren().forEach(c => gez(c, m, ad)); };
  sahne.listChildren().forEach(n => gez(n, new T.Matrix4(), ""));
  if (a.yasla) hizala(L, a.yasla); if (a.yerlestir) for (const q of L) a.yerlestir(q, T);
  const parca = Object.entries(a.parca || {}); for (const q of L) q.g = (parca.find(([, r]) => r.test(q.ad)) || ["govde"])[0];
  const kutu = new T.Box3(), v = new T.Vector3(), kv = new Map();
  for (const q of L) { const pa = q.p.getAttribute("POSITION"), e = []; q.P = new Float32Array(pa.getCount() * 3); const kb = kv.get(q.g) || new T.Box3(); for (let i = 0; i < pa.getCount(); i++) { pa.getElement(i, e); v.fromArray(e).applyMatrix4(q.m).toArray(q.P, i * 3); kutu.expandByPoint(v); kb.expandByPoint(v); } kv.set(q.g, kb); }
  if (!L.length) throw new Error("ağ kalmadı");
  const b = a.kutuParca ? kv.get(a.kutuParca) : kutu, s = b.getSize(new T.Vector3()), o = b.getCenter(new T.Vector3()); let k = a.olcek || 1; if (a.boy) k = a.boy / s[a.eksen || "y"]; if (a.enb) k = a.enb / Math.max(s.x, s.y, s.z);
  const kay = new T.Vector3(-o.x, a.taban === "orta" ? -o.y : a.taban === "ust" ? -b.max.y : -b.min.y, -o.z); if (a.merkezsiz || a.parcaTaban) kay.set(0, 0, 0); if (a.otele) kay.add(new T.Vector3(...a.otele).multiplyScalar(1 / k));
  const buf = kok.listBuffers()[0] || doc.createBuffer(), yS = doc.createScene("sahne"), nm = new T.Matrix3(), grup = new Map(), bilgi = {};
  for (const q of L) { let G = grup.get(q.g); if (!G) { const kb = kv.get(q.g), c = kb.getCenter(new T.Vector3()).add(kay).multiplyScalar(k), piv = q.g === "govde" ? new T.Vector3() : a.mil?.[q.g] ? new T.Vector3(...a.mil[q.g]) : c; if (a.parcaTaban && q.g !== "govde") piv.y = a.parcaTaban === 2 ? (kb.min.y + kay.y) * k : 0; G = { ad: q.g, piv, mat: new Map() }; grup.set(q.g, G); bilgi[q.g] = { m: piv.toArray().map(x => +x.toFixed(4)), e: kb.getSize(new T.Vector3()).multiplyScalar(k).toArray().map(x => +x.toFixed(4)) }; } const mt = q.p.getMaterial(); (G.mat.get(mt) || G.mat.set(mt, []).get(mt)).push(q); }
  for (const G of grup.values()) { const mesh = doc.createMesh(G.ad);
    for (const [mt, qs] of G.mat) { let n = 0; for (const q of qs) n += q.p.getAttribute("POSITION").getCount(); const P = new Float32Array(n * 3), N = new Float32Array(n * 3), uv = qs.some(q => q.p.getAttribute("TEXCOORD_0")) ? new Float32Array(n * 2) : null, C = a.renkKose && qs.some(q => q.p.getAttribute("COLOR_0")) ? new Float32Array(n * 3).fill(1) : null, I = []; let of = 0; const e = [];
      for (const q of qs) { const c = q.p.getAttribute("POSITION").getCount(), na = q.p.getAttribute("NORMAL"), ua = q.p.getAttribute("TEXCOORD_0"), ca = q.p.getAttribute("COLOR_0"), ters = q.m.determinant() < 0; nm.getNormalMatrix(q.m);
        for (let i = 0; i < c; i++) { v.fromArray(q.P, i * 3).add(kay).multiplyScalar(k).sub(G.piv).toArray(P, (of + i) * 3); if (na) { na.getElement(i, e); v.fromArray(e).applyMatrix3(nm).normalize().toArray(N, (of + i) * 3); } if (uv && ua) { ua.getElement(i, e); uv[(of + i) * 2] = e[0]; uv[(of + i) * 2 + 1] = e[1]; } if (C && ca) { ca.getElement(i, e); C.set(e.slice(0, 3), (of + i) * 3); } }
        const ix = q.p.getIndices(), t = ix ? ix.getArray() : Uint32Array.from({ length: c }, (_, i) => i); for (let i = 0; i + 2 < t.length; i += 3) ters ? I.push(of + t[i], of + t[i + 2], of + t[i + 1]) : I.push(of + t[i], of + t[i + 1], of + t[i + 2]);
        if (!na) { const A = new T.Vector3(), B = new T.Vector3(), Cc = new T.Vector3(); for (let i = I.length - t.length; i < I.length; i += 3) { A.fromArray(P, I[i] * 3); B.fromArray(P, I[i + 1] * 3).sub(A); Cc.fromArray(P, I[i + 2] * 3).sub(A); B.cross(Cc); for (let j = 0; j < 3; j++) { N[I[i + j] * 3] += B.x; N[I[i + j] * 3 + 1] += B.y; N[I[i + j] * 3 + 2] += B.z; } } for (let i = of; i < of + c; i++) v.fromArray(N, i * 3).normalize().toArray(N, i * 3); }
        of += c; }
      const at = (t, ar) => doc.createAccessor().setType(t).setArray(ar).setBuffer(buf), pr = doc.createPrimitive().setAttribute("POSITION", at("VEC3", P)).setAttribute("NORMAL", at("VEC3", N)).setIndices(at("SCALAR", new Uint32Array(I))).setMaterial(mt); if (uv) pr.setAttribute("TEXCOORD_0", at("VEC2", uv)); if (C) pr.setAttribute("COLOR_0", at("VEC3", C)); mesh.addPrimitive(pr); }
    yS.addChild(doc.createNode(G.ad).setMesh(mesh).setTranslation(G.piv.toArray())); }
  for (const s0 of kok.listScenes()) if (s0 !== yS) s0.dispose(); kok.setDefaultScene(yS); return { olcu: s.multiplyScalar(k).toArray().map(x => +x.toFixed(3)), parca: bilgi };
}
// Yumuşak normal (konumu aynı köşeler ortaklaşır): sadeleştirmeden sonra
function normalHesapla(doc) { for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const P = p.getAttribute("POSITION").getArray(), I = p.getIndices().getArray(), n = P.length / 3, es = new Map(), kim = new Int32Array(n); for (let i = 0; i < n; i++) { const k = P[i * 3].toFixed(4) + "," + P[i * 3 + 1].toFixed(4) + "," + P[i * 3 + 2].toFixed(4); if (!es.has(k)) es.set(k, i); kim[i] = es.get(k); }
  const N = new Float32Array(n * 3), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(); for (let i = 0; i < I.length; i += 3) { a.fromArray(P, I[i] * 3); b.fromArray(P, I[i + 1] * 3).sub(a); c.fromArray(P, I[i + 2] * 3).sub(a); b.cross(c); for (let j = 0; j < 3; j++) { const q = kim[I[i + j]] * 3; N[q] += b.x; N[q + 1] += b.y; N[q + 2] += b.z; } } for (let i = 0; i < n; i++) { a.fromArray(N, kim[i] * 3).normalize(); if (kim[i] === i) continue; a.toArray(N, i * 3); } for (let i = 0; i < n; i++) if (kim[i] === i) { a.fromArray(N, i * 3).normalize().toArray(N, i * 3); }
  p.setAttribute("NORMAL", doc.createAccessor().setType("VEC3").setArray(N).setBuffer(doc.getRoot().listBuffers()[0])); } }
async function yap(ad) {
  const a = TARIF[ad]; if (!a) throw new Error("tarif yok: " + ad); kaynakAl.coz = a.coz; kaynakAl.lisans = a.lisansKay; const { doc, lisans } = await kaynakAl(a.kay), kok = doc.getRoot(); doc.setLogger({ debug() { }, info() { }, warn() { }, error: console.error });
  const once = tri(doc); await doc.transform(dequantize(), metalRough());
  if (!a.anim) for (const x of kok.listAnimations()) x.dispose();
  let bilgi = null; if (!a.iskelet) bilgi = parcala(doc, a); else for (const n of kok.listNodes()) if (n.getMesh() && a.sil?.test(n.getName())) n.dispose();
  if (a.iskelet && a.animTut) for (const x of kok.listAnimations()) if (!a.animTut.test(x.getName())) x.dispose();
  for (const m of kok.listMeshes()) for (const p of m.listPrimitives()) for (const s of p.listSemantics()) if (s === "TANGENT" || /TEXCOORD_[1-9]/.test(s) || s.startsWith("COLOR_") && !a.renkKose) p.setAttribute(s, null);
  for (const m of kok.listMaterials()) { const d = a.mat?.(m, m.getName(), T); if (a.dokusuz?.test(m.getName())) { m.setBaseColorTexture(null).setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null); } if (a.normalsiz) m.setNormalTexture(null); }
  if (a.normalYeni) for (const m of kok.listMeshes()) for (const p of m.listPrimitives()) p.setAttribute("NORMAL", null);
  await doc.transform(prune({ keepAttributes: false, keepLeaves: !!a.iskelet }), dedup(), weld());
  const n1 = tri(doc), hedef = a.tri || n1;
  // izin: doku / normal dikişlerini de aşarak sadeleştir (parça parça kaydedilmiş, normalde küçülmeyen modeller)
  if (a.izin && n1 > hedef * 1.05) for (const m of kok.listMeshes()) for (const p of m.listPrimitives()) { const ix = Uint32Array.from(p.getIndices().getArray()), [y] = MeshoptSimplifier.simplify(ix, Float32Array.from(p.getAttribute("POSITION").getArray()), 3, Math.min(ix.length, Math.max(12, Math.floor(ix.length * hedef / n1 / 3) * 3)), a.izin, ["Permissive", "Prune"]); if (y.length) p.setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint32Array(y)).setBuffer(kok.listBuffers()[0])); else m.removePrimitive(p); }
  else if (n1 > hedef * 1.05) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: hedef / n1, error: a.hata ?? .01, lockBorder: false }));
  // Uzak kademeler: aynı ağların sadeleştirilmiş kopyaları (_L1, _L2 adlı düğümler; V.sacilim ve V.kopya kullanır)
  if (a.kademe) { const sh = kok.getDefaultScene(), taban = sh.listChildren().slice(), n2 = tri(doc); let i = 0; for (const t of a.kademe) { i++; for (const n of taban) { const m = n.getMesh(), y = doc.createMesh(m.getName() + "_L" + i); for (const p of m.listPrimitives()) { const pa = p.getAttribute("POSITION").getArray(), ix = Uint32Array.from(p.getIndices().getArray()), of = Math.min(ix.length, Math.max(12, Math.floor(ix.length * Math.min(1, t / n2) / 3) * 3)); const [yi] = (a.kaba ? MeshoptSimplifier.simplifySloppy : MeshoptSimplifier.simplify)(ix, Float32Array.from(pa), 3, of, a.kaba ? null : a.kademeHata ?? .08, ...(a.kaba ? [] : [["Permissive", "Prune"]])); if (!yi.length) continue; const q = p.clone().setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint32Array(yi)).setBuffer(kok.listBuffers()[0])); y.addPrimitive(q); } sh.addChild(doc.createNode(n.getName() + "_L" + i).setMesh(y).setTranslation(n.getTranslation())); } } }
  if (a.normalYeni) normalHesapla(doc, a.normalYeni === 1 ? 180 : a.normalYeni);
  if (a.anim) await doc.transform(resample());
  const px = a.doku || 1024; await doc.transform(textureCompress({ encoder: sharp, targetFormat: "webp", resize: [px, px], quality: a.kal || 82, slots: /^(?!normalTexture)/ }), textureCompress({ encoder: sharp, targetFormat: "webp", resize: [a.dokuN || px, a.dokuN || px], quality: 86, slots: /^normalTexture/ }));
  if (a.griBoya) for (const m of kok.listMaterials()) { if (!a.griBoya.test(m.getName())) continue; m.setName("@boya"); m.setBaseColorFactor([1, 1, 1, 1]); const t = m.getBaseColorTexture(); if (!t) { m.setBaseColorFactor([.62, .62, .62, 1]); continue; } const g = await sharp(Buffer.from(t.getImage())).removeAlpha().greyscale().toColourspace("srgb").raw().toBuffer({ resolveWithObject: true }), h = new Uint32Array(256); for (let i = 0; i < g.data.length; i += g.info.channels) h[g.data[i]]++; let n = 0, p = 255; const top = g.data.length / g.info.channels * .45; for (let i = 255; i >= 0; i--) { n += h[i]; if (n > top) { p = i; break; } } const k = 205 / Math.max(24, p); t.setImage(new Uint8Array(await sharp(Buffer.from(t.getImage())).removeAlpha().greyscale().linear(k, 0).toColourspace("srgb").webp({ quality: 84 }).toBuffer())).setMimeType("image/webp"); }
  if (a.ek) await a.ek(doc, T, sharp);
  await doc.transform(prune({ keepLeaves: !!a.iskelet }), dedup(), unpartition(), meshopt({ encoder: MeshoptEncoder, level: "medium", quantizePosition: a.iskelet ? 16 : 14, quantizeTexcoord: 14 }));
  for (const p of [kok, ...kok.listMeshes(), ...kok.listMaterials(), ...kok.listNodes()]) p.setExtras({}); kok.getAsset().copyright = lisans ? `${lisans.ad} / ${lisans.yazar} / ${lisans.lisans}` : "Jawk"; kok.getAsset().generator = "kameraoyunu";
  const h = path.join(CIK, ad + ".glb"); await io.write(h, doc); const son = tri(doc);
  console.log(ad.padEnd(18), `${once}→${son} üçgen`, (fs.statSync(h).size / 1024 | 0) + "KB", bilgi ? JSON.stringify(bilgi) : "", kok.listAnimations().map(x => x.getName()).join());
  return { ...(bilgi || {}), kaynak: lisans, ucgen: son };
}
const kj = path.join(BU, "kaynak-model.json"), K = fs.existsSync(kj) ? JSON.parse(fs.readFileSync(kj)) : {}; const ist = process.argv.slice(2), L = ist.length ? ist : Object.keys(TARIF).filter(a => !K[a] || !fs.existsSync(path.join(CIK, a + ".glb")));
for (const ad of L) try { K[ad] = await yap(ad); } catch (e) { console.log("HATA", ad, e.message.slice(0, 400)); if (process.env.IZ) console.log(e.stack); }
const S = {}; for (const a in TARIF) if (K[a]) S[a] = K[a]; fs.writeFileSync(kj, JSON.stringify(S, null, 1));
fs.writeFileSync(path.join(KOK, "varlik-model.js"), "// scripts/varlik/model.mjs üretir. olcu: en, yükseklik, boy (metre); parca: ayrı parçaların mil noktası (m) ve ölçüsü (e). kesik: yaprak gibi delikli dokuda alfa eşiği.\nexport const MODEL = {\n" + Object.entries(S).map(([a, b]) => `  ${JSON.stringify(a)}: ${JSON.stringify({ ...(b.olcu ? { olcu: b.olcu } : {}), ...(b.parca && Object.keys(b.parca).length > 1 ? { parca: b.parca } : {}), ...(TARIF[a].kesik ? { kesik: TARIF[a].kesik } : {}), ...(TARIF[a].oyun || {}) })}`).join(",\n") + "\n};\n");
const by = L2 => L2.reduce((t, a) => t + (fs.existsSync(path.join(CIK, a + ".glb")) ? fs.statSync(path.join(CIK, a + ".glb")).size : 0), 0); console.log("toplam", Object.keys(S).length, "model", (by(Object.keys(S)) / 1048576).toFixed(1), "MB");
