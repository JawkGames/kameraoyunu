"""Taranmış yoğun modeli az üçgenli ağa pişirir: sadeleştir → yeni UV → renk + normal + ortam gölgesi dokusu. Dikişleri çok parçalı taramalar (müze taraması mercan, batık) böylece bozulmadan küçülür.
<bpy python> pisir.py kaynak.glb cikti.glb ucgen piksel [sil=adRegex] [kes=x0,y0,z0,x1,y1,z1 (glTF ekseni, içi silinir)]... [kesif="y < .1 and abs(x) > .4" (python koşulu, doğru olan köşe silinir)] [puruz=.8] [metal=0] [tur=EMIT: ışıksız (unlit) kaynak] [ao=24] [uzat=.02] [voksel=0]"""
import bpy, sys, re, math, os
from mathutils import Vector
A = [a for a in sys.argv[1:] if "=" not in a]; E = [a.split("=", 1) for a in sys.argv[1:] if "=" in a]; ek = dict(E); kay, cik, tri, px = A[0], A[1], int(A[2]), int(A[3])
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=kay); S = bpy.context.scene
M = [o for o in S.objects if o.type == "MESH"]
if ek.get("sil"): 
    for o in list(M):
        if re.search(ek["sil"], o.name + "|" + "|".join(m.name for m in o.data.materials if m)): M.remove(o); bpy.data.objects.remove(o)
bpy.ops.object.select_all(action="DESELECT")
for o in M: o.select_set(True)
bpy.context.view_layer.objects.active = M[0]; bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM"); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
if len(M) > 1: bpy.ops.object.join()
Y = bpy.context.view_layer.objects.active; Y.name = "yuksek"; bb = [Vector(c) for c in Y.bound_box]; mn = Vector([min(c[i] for c in bb) for i in range(3)]); mx = Vector([max(c[i] for c in bb) for i in range(3)]); boy = max(mx - mn); print("kutu (glTF x,y,z)", [round(v, 3) for v in (mn.x, mn.z, -mx.y)], [round(v, 3) for v in (mx.x, mx.z, -mn.y)], "üçgen", len(Y.data.polygons))
import bmesh
def kes(o):
    L = [list(map(float, v.split(","))) for k, v in E if k == "kes"]; F = compile(ek["kesif"], "kesif", "eval") if ek.get("kesif") else None
    if not L and not F: return
    b = bmesh.new(); b.from_mesh(o.data); at = []
    for v in b.verts:
        x, y, z = v.co.x, v.co.z, -v.co.y
        if any(q[0] <= x <= q[3] and q[1] <= y <= q[4] and q[2] <= z <= q[5] for q in L) or F and eval(F, {"x": x, "y": y, "z": z, "abs": abs, "max": max, "min": min}): at.append(v)
    bmesh.ops.delete(b, geom=at, context="VERTS"); b.to_mesh(o.data); b.free()
kes(Y)
L = Y.copy(); L.data = Y.data.copy(); L.name = "alcak"; S.collection.objects.link(L); bpy.ops.object.select_all(action="DESELECT"); L.select_set(True); bpy.context.view_layer.objects.active = L
b = bmesh.new(); b.from_mesh(L.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=boy * 1e-5)
# Kopuk küçük parçalar (tarama gürültüsü) atılır
b.verts.ensure_lookup_table(); gor = set(); ada = []
for v in b.verts:
    if v.index in gor: continue
    y = [v]; gor.add(v.index); i = 0
    while i < len(y):
        for e in y[i].link_edges:
            w = e.other_vert(y[i])
            if w.index not in gor: gor.add(w.index); y.append(w)
        i += 1
    ada.append(y)
enb = max(len(a) for a in ada); bmesh.ops.delete(b, geom=[v for a in ada if len(a) < enb * float(ek.get("ada", ".004")) for v in a], context="VERTS"); b.to_mesh(L.data); b.free()
while L.data.uv_layers: L.data.uv_layers.remove(L.data.uv_layers[0])
if float(ek.get("voksel", 0)): m = L.modifiers.new("v", "REMESH"); m.mode = "VOXEL"; m.voxel_size = boy * float(ek["voksel"]); bpy.ops.object.modifier_apply(modifier="v")
n = sum(len(p.vertices) - 2 for p in L.data.polygons); m = L.modifiers.new("d", "DECIMATE"); m.ratio = min(1, tri / n); m.use_collapse_triangulate = True; bpy.ops.object.modifier_apply(modifier="d"); print("alçak", len(L.data.polygons))
for p in L.data.polygons: p.use_smooth = True
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.uv.smart_project(angle_limit=math.radians(float(ek.get("aci", "62"))), island_margin=float(ek.get("pay", ".0025")), area_weight=.2); bpy.ops.object.mode_set(mode="OBJECT")
def res(ad, renk): i = bpy.data.images.new(ad, px, px, alpha=False, float_buffer=False); i.colorspace_settings.name = "sRGB" if renk else "Non-Color"; return i
R, N, O = res("renk", 1), res("normal", 0), res("ao", 0); mt = bpy.data.materials.new("pisik"); mt.use_nodes = True; nt = mt.node_tree; bs = next(x for x in nt.nodes if x.type == "BSDF_PRINCIPLED"); L.data.materials.clear(); L.data.materials.append(mt)
T = {}
for ad, i in (("r", R), ("n", N), ("o", O)): t = nt.nodes.new("ShaderNodeTexImage"); t.image = i; T[ad] = t
S.render.engine = "CYCLES"; S.cycles.device = "CPU"; S.render.bake.use_selected_to_active = True; S.render.bake.cage_extrusion = boy * float(ek.get("uzat", ".02")); S.render.bake.max_ray_distance = boy * float(ek.get("isin", ".05")); S.render.bake.margin = 6
# Kaynak metal görünmesin: renk pişirme yalnız taban rengini alır
for m0 in Y.data.materials:
    if m0 and m0.use_nodes:
        for x in m0.node_tree.nodes:
            if x.type == "BSDF_PRINCIPLED":
                for g in ("Metallic",):
                    for l in list(x.inputs[g].links): m0.node_tree.links.remove(l)
                    x.inputs[g].default_value = 0
def pisir(tur, t, orn, **k):
    for x in nt.nodes: x.select = False
    T[t].select = True; nt.nodes.active = T[t]; S.cycles.samples = orn; bpy.ops.object.select_all(action="DESELECT"); Y.select_set(True); L.select_set(True); bpy.context.view_layer.objects.active = L; bpy.ops.object.bake(type=tur, **k)
pisir("EMIT", "r", 2) if ek.get("tur") == "EMIT" else pisir("DIFFUSE", "r", 2, pass_filter={"COLOR"}); pisir("NORMAL", "n", 2); S.world = S.world or bpy.data.worlds.new("w"); S.world.light_settings.distance = boy * float(ek.get("aoUzak", ".12")); pisir("AO", "o", int(ek.get("ao", 24)))
nt.links.new(T["r"].outputs[0], bs.inputs["Base Color"]); nm = nt.nodes.new("ShaderNodeNormalMap"); nt.links.new(T["n"].outputs[0], nm.inputs["Color"]); nt.links.new(nm.outputs[0], bs.inputs["Normal"]); bs.inputs["Roughness"].default_value = float(ek.get("puruz", ".8")); bs.inputs["Metallic"].default_value = float(ek.get("metal", "0"))
g = bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree"); g.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat"); gn = nt.nodes.new("ShaderNodeGroup"); gn.node_tree = g; nt.links.new(T["o"].outputs[0], gn.inputs["Occlusion"])
bpy.data.objects.remove(Y); L.name = "govde"; os.makedirs(os.path.dirname(os.path.abspath(cik)), exist_ok=True); bpy.ops.export_scene.gltf(filepath=cik, export_format="GLB", export_image_format="AUTO", export_yup=True, export_apply=True); print("yazıldı", cik, os.path.getsize(cik) // 1024, "KB")
