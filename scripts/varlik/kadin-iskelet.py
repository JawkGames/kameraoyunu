"""Hastanenin gezgini ("kadin"): iskeletsiz taramaya kemik + ağırlık verir, kan lekelerini çamur / küf rengine çevirir → ara/kadin.glb (model-tarif.mjs "kadin" bunu okur)
Kullanım: python kadin-iskelet.py <kaynak.glb>   (Sketchfab 03c5802f "Lady of the Asylum", CC BY)"""
import bpy, sys, numpy as np
from mathutils import Vector
from pathlib import Path
KAY = sys.argv[1]; CIK = Path(__file__).parent / "ara/kadin.glb"
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=KAY)
O = {o.name.split("_")[0].split(".")[0]: o for o in bpy.data.objects if o.type == "MESH"}; print(list(O))
govde, elbise, sac, goz = O["ScaryGirlMesh"], O["Dress"], O["Plane"], O["Eyes"]
for o in (govde, elbise, sac, goz):
    M = o.matrix_world.copy(); o.parent = None; o.matrix_world = M
bpy.ops.object.select_all(action="DESELECT")
for o in (govde, elbise, sac, goz): o.select_set(True)
bpy.context.view_layer.objects.active = govde; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in list(bpy.data.objects):
    if o.type != "MESH": bpy.data.objects.remove(o)
# ---- Kan yok: kırmızı → kuru çamur / küf; ten soluk gri ----
def boya(ad, f):
    im = bpy.data.materials[ad].node_tree; t = [n.image for n in im.nodes if n.type == "TEX_IMAGE"]; b = next(l.from_node.image for l in im.links if l.to_socket.name == "Base Color" and l.from_node.type == "TEX_IMAGE") if any(l.to_socket.name == "Base Color" and l.from_node.type == "TEX_IMAGE" for l in im.links) else t[0]
    a = np.empty(b.size[0] * b.size[1] * 4, np.float32); b.pixels.foreach_get(a); a = a.reshape(-1, 4); a[:, :3] = np.clip(f(a[:, :3]), 0, 1); b.pixels.foreach_set(a.ravel()); b.update(); b.pack()
def lum(c): return (c @ np.array([.3, .59, .11], np.float32))[:, None]
def kirmizi(c, a, b): r = c[:, :1] - np.maximum(c[:, 1:2], c[:, 2:3]); return np.clip((r - a) / (b - a), 0, 1)
def ten(c): k = kirmizi(c, .13, .34); L = lum(c); g = L * np.array([.90, .96, .98], np.float32); y = c * .30 + g * .70; koyu = np.power(L, 1.1) * np.array([.46, .42, .39], np.float32); return y * (1 - k) + koyu * k
def bez(c): k = kirmizi(c, .025, .13); L = lum(c); y = c * .55 + L * np.array([1.0, .97, .90], np.float32) * .45; ca = np.maximum(L, c[:, :1] * .62) * np.array([.66, .55, .42], np.float32); return (y * (1 - k) + ca * k) * .92
boya("Body", ten); boya("Dress", bez)
# ---- Kemikler (Blender z yukarı, yüz −y) ----
K = {"hips": ((0, -.02, .98), (0, -.02, 1.12), None), "spine": ((0, -.02, 1.12), (0, -.01, 1.34), "hips"), "chest": ((0, -.01, 1.34), (0, -.01, 1.59), "spine"), "neck": ((0, -.01, 1.59), (0, -.035, 1.71), "chest"), "head": ((0, -.035, 1.71), (0, -.05, 1.93), "neck")}
for y, s in (("L", 1), ("R", -1)):      # model +z'ye (Blender −y) bakar: sol el +x
    P = lambda a, b, c: (s * a, b, c)
    K |= {f"clav{y}": (P(.03, -.01, 1.575), P(.18, -.02, 1.545), "chest"), f"ust{y}": (P(.18, -.02, 1.545), P(.385, -.055, 1.335), f"clav{y}"), f"alt{y}": (P(.385, -.055, 1.335), P(.50, -.205, 1.205), f"ust{y}"), f"el{y}": (P(.50, -.205, 1.205), P(.558, -.305, 1.118), f"alt{y}"),
          f"p1{y}": (P(.545, -.335, 1.125), P(.543, -.381, 1.078), f"el{y}"), f"p2{y}": (P(.563, -.322, 1.115), P(.572, -.357, 1.05), f"el{y}"), f"p3{y}": (P(.570, -.297, 1.110), P(.587, -.32, 1.043), f"el{y}"), f"p4{y}": (P(.572, -.265, 1.110), P(.583, -.276, 1.052), f"el{y}"),
          f"but{y}": (P(.105, -.02, .94), P(.145, -.035, .50), "hips"), f"bal{y}": (P(.145, -.035, .50), P(.175, .005, .085), f"but{y}"), f"ayak{y}": (P(.175, .005, .085), P(.185, -.13, .02), f"bal{y}"), f"uc{y}": (P(.185, -.13, .02), P(.19, -.21, .015), f"ayak{y}")}
A = bpy.data.armatures.new("iskelet"); R = bpy.data.objects.new("iskelet", A); bpy.context.scene.collection.objects.link(R); bpy.context.view_layer.objects.active = R; bpy.ops.object.mode_set(mode="EDIT")
for ad, (b, u, ust) in K.items():
    e = A.edit_bones.new(ad); e.head, e.tail = b, u
    if ust: e.parent = A.edit_bones[ust]
bpy.ops.object.mode_set(mode="OBJECT")
bpy.ops.object.select_all(action="DESELECT"); govde.select_set(True); R.select_set(True); bpy.context.view_layer.objects.active = R; bpy.ops.object.parent_set(type="ARMATURE_AUTO")
def oku(o):
    n = len(o.data.vertices); W = np.zeros((n, len(K)), np.float32); ad = list(K); g2 = {g.index: ad.index(g.name) for g in o.vertex_groups if g.name in K}
    for v in o.data.vertices:
        for g in v.groups:
            if g.group in g2: W[v.index, g2[g.group]] = g.weight
    return W
def yaz(o, W):
    o.vertex_groups.clear(); W = W / np.maximum(W.sum(1, keepdims=True), 1e-6)
    for j, ad in enumerate(K):
        g = o.vertex_groups.new(name=ad)
        for i in np.nonzero(W[:, j] > .004)[0]: g.add([int(i)], float(W[i, j]), "REPLACE")
    if not any(m.type == "ARMATURE" for m in o.modifiers): m = o.modifiers.new("iskelet", "ARMATURE"); m.object = R
    o.parent = R
def kose(o): V = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get("co", V); return V.reshape(-1, 3)
ad = list(K); ix = ad.index; Wg = oku(govde); Vg = kose(govde); bos = Wg.sum(1) < .05; print("ağırlıksız köşe", bos.sum())
if bos.any():      # ısı yöntemi bağlanamayan adacıklar (tırnak, diş): en yakın ağırlıklı köşeden
    dolu = np.nonzero(~bos)[0]
    for i in np.nonzero(bos)[0]: Wg[i] = Wg[dolu[np.argmin(((Vg[dolu] - Vg[i]) ** 2).sum(1))]]
yaz(govde, Wg)
yum = lambda a, b, x: (lambda k: k * k * (3 - 2 * k))(np.clip((x - a) / (b - a), 0, 1))
# Elbise: üst bölüm bedenden (en yakın 6 köşe), etek kalça + bacaklara yumuşak dağılır (bacak arası yırtılmaz)
Ve = kose(elbise); We = np.zeros((len(Ve), len(K)), np.float32)
for i, v in enumerate(Ve):
    d = ((Vg - v) ** 2).sum(1); j = np.argpartition(d, 6)[:6]; w = 1 / (d[j] + 1e-4); We[i] = (Wg[j] * w[:, None]).sum(0) / w.sum()
k = yum(1.02, .86, Ve[:, 2]); bac = yum(.96, .42, Ve[:, 2]) * .78; sol = yum(-.17, .17, Ve[:, 0]); alt = yum(.62, .20, Ve[:, 2]) * .70; Wa = np.zeros_like(We); Wa[:, ix("hips")] = 1 - bac
for y, p in (("L", sol), ("R", 1 - sol)): Wa[:, ix("but" + y)] = bac * p * (1 - alt); Wa[:, ix("bal" + y)] = bac * p * alt
yaz(elbise, We * (1 - k[:, None]) + Wa * k[:, None])
Vs = kose(sac); Ws = np.zeros((len(Vs), len(K)), np.float32); a = yum(1.66, 1.38, Vs[:, 2]) * .62; Ws[:, ix("head")] = 1 - a; Ws[:, ix("chest")] = a; yaz(sac, Ws)
Wz = np.zeros((len(kose(goz)), len(K)), np.float32); Wz[:, ix("head")] = 1; yaz(goz, Wz)
# Eteğin altında kalan beden (baldır üstü) silinir: adım atarken elbiseden dışarı çıkmaz
import bmesh
b = bmesh.new(); b.from_mesh(govde.data); L = [f for f in b.faces if all(abs(v.co.x) < .25 and .20 < v.co.z < 1.40 for v in f.verts)]; bmesh.ops.delete(b, geom=L, context="FACES"); b.to_mesh(govde.data); b.free(); print("silinen yüz", len(L))
CIK.parent.mkdir(exist_ok=True); bpy.ops.export_scene.gltf(filepath=str(CIK), export_format="GLB", export_yup=True, export_animations=False, export_skins=True, export_image_format="AUTO"); print("yazıldı", CIK, CIK.stat().st_size // 1024, "KB")
