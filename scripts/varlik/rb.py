"""Microsoft Rocketbox avatarı (MIT) → GLB. Kullanım: bpy'li python rb.py <Ad> <cikti.glb>
Kaynak klasörü: $RB/<Ad>/Export/<Ad>.fbx + Textures (rb deposundan inmiş). Yüz kemikleri başa birleşir; parlaklık haritası pürüze çevrilir."""
import bpy, sys, os, tempfile
import numpy as np
RB = os.environ.get("RB", "/home/claude/kaynak/rb"); ad, cikti = sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.wm.fbx_import(filepath=f"{RB}/{ad}/Export/{ad}.fbx")
ag = [o for o in bpy.data.objects if o.type == "MESH"]; rig = next(o for o in bpy.data.objects if o.type == "ARMATURE")
for o in list(bpy.data.objects):
    if o.type not in ("MESH", "ARMATURE"): bpy.data.objects.remove(o)
# Yüz kemikleri → baş
YUZ = [b.name for b in rig.data.bones if b.parent and (lambda p: any(q == "Bip01 Head" for q in p))([x.name for x in b.parent_recursive])]
for o in ag:
    vg = o.vertex_groups; bas = vg.get("Bip01 Head") or vg.new(name="Bip01 Head"); ix = {vg[n].index for n in YUZ if n in vg}
    if ix:
        for v in o.data.vertices:
            w = sum(g.weight for g in v.groups if g.group in ix)
            if w > 0: bas.add([v.index], w, "ADD")
        for n in YUZ:
            if n in vg: vg.remove(vg[n])
bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode="EDIT")
for n in YUZ:
    e = rig.data.edit_bones.get(n)
    if e: rig.data.edit_bones.remove(e)
bpy.ops.object.mode_set(mode="OBJECT")
T = f"{RB}/{ad}/Textures"; tmp = tempfile.mkdtemp(); dosya = {f.lower(): f for f in os.listdir(T)}
def yukle(f, renk="sRGB"):
    im = bpy.data.images.load(f"{T}/{f}"); im.colorspace_settings.name = renk; return im
def puruz(f):      # parlaklık → (0, pürüz, metal 0)
    im = yukle(f, "Non-Color"); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); s = a.reshape(-1, 4)[:, :3].mean(1); p = np.clip(.92 - .62 * s ** .8, .28, .95); b = np.ones((w * h, 4), np.float32); b[:, 0] = 1; b[:, 1] = p; b[:, 2] = 0
    y = bpy.data.images.new(f + "_r", w, h); y.colorspace_settings.name = "Non-Color"; y.pixels.foreach_set(b.ravel()); y.filepath_raw = f"{tmp}/{f}.png"; y.file_format = "PNG"; y.save(); return y
for m in {s.material for o in ag for s in o.material_slots if s.material}:
    nt = m.node_tree; eski = {n.image.name.split(".")[0].lower(): n for n in nt.nodes if n.type == "TEX_IMAGE" and n.image}; al = {}
    for k in eski:
        for t in ("color", "normal", "specular"):
            if t in k: al[t] = next((dosya[f] for f in dosya if f.startswith(k)), None)
    kok = m.name.lower().split(".")[0]
    for t in ("color", "normal", "specular"):
        if not al.get(t): al[t] = next((dosya[f] for f in dosya if f.startswith(kok) and t in f), None)
    nt.nodes.clear(); o = nt.nodes.new("ShaderNodeOutputMaterial"); b = nt.nodes.new("ShaderNodeBsdfPrincipled"); nt.links.new(b.outputs[0], o.inputs[0]); b.inputs["Metallic"].default_value = 0; b.inputs["Roughness"].default_value = .8
    if al["color"]:
        c = nt.nodes.new("ShaderNodeTexImage"); c.image = yukle(al["color"]); nt.links.new(c.outputs[0], b.inputs["Base Color"])
        if "opacity" in al["color"].lower(): nt.links.new(c.outputs[1], b.inputs["Alpha"]); m.surface_render_method = "DITHERED"
    if al["specular"]:
        r = nt.nodes.new("ShaderNodeTexImage"); r.image = puruz(al["specular"]); s = nt.nodes.new("ShaderNodeSeparateColor"); nt.links.new(r.outputs[0], s.inputs[0]); nt.links.new(s.outputs[1], b.inputs["Roughness"]); nt.links.new(s.outputs[2], b.inputs["Metallic"])
    if al["normal"]:
        n = nt.nodes.new("ShaderNodeTexImage"); n.image = yukle(al["normal"], "Non-Color"); k = nt.nodes.new("ShaderNodeNormalMap"); nt.links.new(n.outputs[0], k.inputs["Color"]); nt.links.new(k.outputs[0], b.inputs["Normal"])
    print(ad, m.name, al)
os.makedirs(os.path.dirname(cikti), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=cikti, export_format="GLB", export_animations=False, export_skins=True, export_image_format="AUTO", export_yup=True, export_apply=False)
print("yazıldı", cikti, os.path.getsize(cikti) // 1024, "KB", "kemik", len(rig.data.bones), "köşe", sum(len(o.data.vertices) for o in ag))
