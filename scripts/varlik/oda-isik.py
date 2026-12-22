"""Oda ışığını pişirir (Blender Cycles, işlemci). oda-dok.js çıktısından assets/oda/<ad>.bin + -h.webp (ışık haritası, log) + -y.webp (ışığın yönü).
Kullanım: python oda-isik.py <oda-ad.ham> <assets/oda> [--boy 2048] [--orn 96] [--ornk 256] [--hizli]"""
import bpy, sys, json, math, time, ctypes, glob, argparse
import numpy as np
from pathlib import Path
P = argparse.ArgumentParser(); P.add_argument("ham"); P.add_argument("cik"); P.add_argument("--boy", type=int, default=2048); P.add_argument("--orn", type=int, default=96); P.add_argument("--ornk", type=int, default=256); P.add_argument("--hizli", action="store_true"); P.add_argument("--sek", type=int, default=6); P.add_argument("--yog", type=float, default=0); P.add_argument("--kuru", action="store_true")
A = P.parse_args(); t0 = time.time(); B = Path(A.ham).read_bytes(); hn = int(np.frombuffer(B, np.uint32, 1)[0]); H = json.loads(B[4:4 + hn]); D0 = 4 + hn; f32 = lambda o, n: np.frombuffer(B, np.float32, n, D0 + o); u32 = lambda o, n: np.frombuffer(B, np.uint32, n, D0 + o)
if A.hizli: A.boy, A.orn, A.ornk = 1024, 24, 64
def log(*a): print(f"[{time.time() - t0:6.1f}s]", *a, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = "CYCLES"; C = S.cycles; C.device = "CPU"; C.max_bounces = A.sek; C.diffuse_bounces = A.sek; C.glossy_bounces = 0; C.transmission_bounces = 0; C.caustics_reflective = C.caustics_refractive = False; C.sample_clamp_indirect = 4; C.sample_clamp_direct = 24; C.use_adaptive_sampling = False; C.use_denoising = False; C.pixel_filter_type = "BOX"
try: C.use_light_tree = True
except Exception: pass
S.render.threads_mode = "AUTO"; w = bpy.data.worlds.new("w"); S.world = w; w.color = (0, 0, 0)
try: w.use_nodes = True; w.node_tree.nodes["Background"].inputs[1].default_value = 0
except Exception: pass
def ag(ad, V, F, uv=None, uvad="uv"):
    me = bpy.data.meshes.new(ad); n, m = len(V), len(F); me.vertices.add(n); me.vertices.foreach_set("co", V.astype(np.float32).ravel()); me.loops.add(m * 3); me.loops.foreach_set("vertex_index", F.astype(np.int32).ravel()); me.polygons.add(m); me.polygons.foreach_set("loop_start", np.arange(0, m * 3, 3, dtype=np.int32)); 
    if uv is not None: l = me.uv_layers.new(name=uvad); l.data.foreach_set("uv", uv[F.ravel()].astype(np.float32).ravel())
    me.update(); o = bpy.data.objects.new(ad, me); S.collection.objects.link(o); return o
res = []
for i, d in enumerate(H["doku"]):
    n = d["n"]; im = bpy.data.images.new(f"d{i}", n, n, float_buffer=True, is_data=True); a = np.ones((n * n, 4), np.float32); a[:, :3] = f32(d["of"], n * n * 3).reshape(-1, 3); im.pixels.foreach_set(a.ravel()); im.update(); res.append(im)
def malz(ad, renk, doku, isi, isiD):
    m = bpy.data.materials.new(ad); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); o = N.new("ShaderNodeOutputMaterial"); df = N.new("ShaderNodeBsdfDiffuse"); son = df
    def renkli(r, dk, hedef):
        if dk < 0: hedef.default_value = (*r, 1); return
        t = N.new("ShaderNodeTexImage"); t.image = res[dk]; t.interpolation = "Linear"; u = N.new("ShaderNodeUVMap"); u.uv_map = "uv"; mp = N.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (*H["doku"][dk]["tekrar"], 1); mp.inputs["Location"].default_value = (*H["doku"][dk]["kay"], 0); L.new(u.outputs[0], mp.inputs[0]); L.new(mp.outputs[0], t.inputs[0]); x = N.new("ShaderNodeVectorMath"); x.operation = "MULTIPLY"; x.inputs[1].default_value = r; L.new(t.outputs[0], x.inputs[0]); L.new(x.outputs[0], hedef)
    renkli([min(.9, c) for c in renk], doku, df.inputs["Color"])
    if max(isi) > 0: e = N.new("ShaderNodeEmission"); renkli(isi, isiD, e.inputs["Color"]); e.inputs["Strength"].default_value = 1; ad2 = N.new("ShaderNodeAddShader"); L.new(df.outputs[0], ad2.inputs[0]); L.new(e.outputs[0], ad2.inputs[1]); son = ad2
    L.new(son.outputs[0], o.inputs["Surface"]); return m
for i, q in enumerate(H["mesh"]):
    if q["saydam"]: continue
    V = f32(q["pos"], q["n"] * 3).reshape(-1, 3); F = u32(q["ix"], q["ni"]).reshape(-1, 3); uv = f32(q["uv"], q["n"] * 2).reshape(-1, 2) if q["uv"] >= 0 else None; o = ag(f"m{i}", V, F, uv); r = [c * (.55 if q["metal"] > .5 else 1) for c in q["renk"]]; o.data.materials.append(malz(f"m{i}", r, q["doku"], q["isi"], q["isiD"]))
for i, s in enumerate(H["isik"]):
    tur = {"nokta": "POINT", "spot": "SPOT", "alan": "AREA", "gunes": "SUN"}[s["tur"]]; l = bpy.data.lights.new(f"i{i}", tur); l.color = s["r"]; o = bpy.data.objects.new(f"i{i}", l); S.collection.objects.link(o); o.location = s["y"]
    if tur == "SUN": l.energy = s["I"]; l.angle = s.get("boy", .01)      # gunes: y ışığın geldiği yön (uzak nokta), h hedef; I: dik yüzeyde aydınlanma, boy: açısal çap (radyan)
    elif tur == "AREA": l.energy = s["I"] * math.pi * s["boy"] ** 2; l.size = s["boy"]
    else: l.energy = s["I"] * 4 * math.pi; l.shadow_soft_size = s.get("boy", .05)
    if tur == "SPOT": l.spot_size = math.radians(min(178, 2 * s["aci"])); l.spot_blend = s.get("yum", .4)
    if "h" in s: import mathutils; o.rotation_mode = "QUATERNION"; o.rotation_quaternion = (mathutils.Vector(s["h"]) - mathutils.Vector(s["y"])).to_track_quat("-Z", "Y")
log("sahne", len(H["mesh"]), "ağ", sum(q["ni"] for q in H["mesh"]) // 3, "üçgen")

# ---- Alıcılar: düz büyük parçalar haritaya, kalan köşeler tek tek
def bilesen(n, F):
    k = np.arange(n)
    while True:
        a = k[F].min(1); y = k.copy(); np.minimum.at(y, F[:, 0], a); np.minimum.at(y, F[:, 1], a); np.minimum.at(y, F[:, 2], a); y = y[y]
        if (y == k).all(): return k
        k = y
KUTU = np.array(H['kutu']) if H.get('kutu') else None; PAR = []; KV = []; KN = []; KI = []       # parça: (ağ, köşeler, üçgenler, u, v, normal, w, h)
for i, q in enumerate(H["mesh"]):
    q["harita"] = np.zeros(q["n"], bool)
    if not q["isikli"]: continue
    V = f32(q["pos"], q["n"] * 3).reshape(-1, 3); NN = f32(q["nor"], q["n"] * 3).reshape(-1, 3); F = u32(q["ix"], q["ni"]).reshape(-1, 3).astype(np.int64); k = bilesen(q["n"], F); e1, e2 = V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]; cr = np.cross(e1, e2); al = np.linalg.norm(cr, axis=1) / 2; fn = cr / np.maximum(al[:, None] * 2, 1e-12); fk = k[F[:, 0]]; sira = np.argsort(fk, kind="stable"); sn = np.flatnonzero(np.r_[True, np.diff(fk[sira]) > 0, True])
    for a, b in zip(sn[:-1], sn[1:]):
        t = sira[a:b]; ar = al[t].sum()
        if ar < .045: continue
        if KUTU is not None and ((V[F[t]].reshape(-1, 3).min(0) > KUTU[3:] + .06).any() or (V[F[t]].reshape(-1, 3).max(0) < KUTU[:3] - .06).any()): continue      # odanın dışında kalan yüz (duvar arkası)
        n = (fn[t] * al[t, None]).sum(0); nl = np.linalg.norm(n)
        if nl < .999 * ar: continue
        n /= nl; vi = np.unique(F[t]); vn = NN[vi]
        if (vn @ n).min() < .995: 
            if (vn @ -n).min() >= .995: n = -n
            else: continue
        c = V[vi]; g = V[F[t]]; kn = np.concatenate([g[:, 1] - g[:, 0], g[:, 2] - g[:, 1], g[:, 0] - g[:, 2]]); kl = np.linalg.norm(kn, axis=1); kn = kn[kl > kl.max() * .25] / kl[kl > kl.max() * .25][:, None]; kn = np.unique(np.round(kn * np.sign(kn[np.arange(len(kn)), np.abs(kn).argmax(1)])[:, None], 3), axis=0)[:60]; en_ = [np.ptp(c @ q) * np.ptp(c @ np.cross(n, q)) for q in kn]; u = kn[int(np.argmin(en_))]; u = u - n * (u @ n); u = u / np.linalg.norm(u); v = np.cross(n, u); x, y = c @ u, c @ v; w, h = np.ptp(x), np.ptp(y)
        if min(w, h) < .05: continue
        PAR.append(dict(ag=i, vi=vi, F=F[t], n=n, u=u, v=v, x0=x.min(), y0=y.min(), w=w, h=h)); q["harita"][vi] = True
    kal = np.flatnonzero(~q["harita"]); og = np.zeros((q["n"], 3)); ag2 = np.zeros(q["n"]); ct = V[F].mean(1); 
    for j in range(3): np.add.at(og, F[:, j], ct * al[:, None]); np.add.at(ag2, F[:, j], al)
    iç = og / np.maximum(ag2, 1e-12)[:, None] - V; il = np.linalg.norm(iç, axis=1); kay = iç * np.minimum(.25, .03 / np.maximum(il, 1e-9))[:, None]; KV.append((V + kay)[kal]); KN.append(NN[kal]); KI.append(np.stack([np.full(len(kal), i), kal], 1))
KV, KN, KI = np.concatenate(KV), np.concatenate(KN), np.concatenate(KI); KN = KN / np.maximum(np.linalg.norm(KN, axis=1), 1e-6)[:, None]
anah = np.concatenate([np.round(KV / .004), np.round(KN * 6)], 1).astype(np.int32); _, ilk, geri = np.unique(anah, axis=0, return_index=True, return_inverse=True); geri = geri.ravel(); UV_, UN = KV[ilk], KN[ilk]; alan = {}
for p in PAR: k = H["mesh"][p["ag"]]["ad"]; alan[k] = alan.get(k, 0) + p["w"] * p["h"]
log("alan", ", ".join(f"{k} {v:.0f}" for k, v in sorted(alan.items(), key=lambda q: -q[1])[:14])); log(len(PAR), "harita parçası", f"{sum(p['w'] * p['h'] for p in PAR):.0f} m²,", len(KV), "köşe →", len(UV_), "tekil")
# paketleme: yoğunluk (piksel / m) sığana dek aranır
W, PAY = A.boy, 3
def paketle(yg):
    L = sorted(range(len(PAR)), key=lambda i: -min(PAR[i]["w"], PAR[i]["h"])); x = y = sat = 0; R = {}
    for i in L:
        p = PAR[i]; a, b = max(2, math.ceil(p["w"] * yg)) + PAY * 2, max(2, math.ceil(p["h"] * yg)) + PAY * 2; don = b > a; a, b = (b, a) if don else (a, b)
        if a > W: return None
        if x + a > W: x = 0; y += sat; sat = 0
        if y + b > W: return None
        R[i] = (x, y, a, b, don); x += a; sat = max(sat, b)
    return R
lo, hi = 4., 160.
for _ in range(24):
    o = (lo + hi) / 2
    if paketle(o): lo = o
    else: hi = o
if A.kuru: raise SystemExit
YG = min(lo, A.yog or 1e9); R = paketle(YG); log("yoğunluk", round(YG, 1), "piksel/m")
hv, hf, huv, hn_, hT, hB = [], [], [], [], [], []; of = 0
for i, p in enumerate(PAR):
    x, y, a, b, don = R[i]; V = f32(H["mesh"][p["ag"]]["pos"], H["mesh"][p["ag"]]["n"] * 3).reshape(-1, 3)[p["vi"]]; s, t = (V @ p["u"] - p["x0"]) / p["w"], (V @ p["v"] - p["y0"]) / p["h"]; aw, bh = a - PAY * 2, b - PAY * 2
    px, py = (x + PAY + t * aw, y + PAY + s * bh) if don else (x + PAY + s * aw, y + PAY + t * bh); uv = np.stack([px / W, py / W], 1); p["uv"] = uv; yer = np.searchsorted(p["vi"], p["F"]); hv.append(V + p["n"] * .002); hf.append(yer + of); huv.append(uv); hn_.append(np.repeat(p["n"][None], len(V), 0)); hT.append(np.repeat(p["u"][None], len(V), 0)); hB.append(np.repeat(p["v"][None], len(V), 0)); of += len(V)
def alici(ad, V, F, uv, N, T, B_):
    o = ag(ad, V, F, uv, "isik"); o.visible_diffuse = o.visible_glossy = o.visible_shadow = o.visible_transmission = o.visible_volume_scatter = False; o.visible_camera = True; me = o.data; th = math.radians(45)
    for k in range(4):
        n = N if k == 0 else N * math.cos(th) + (T * math.cos((k - 1) * 2 * math.pi / 3) + B_ * math.sin((k - 1) * 2 * math.pi / 3)) * math.sin(th); a = me.attributes.new(f"n{k}", "FLOAT_VECTOR", "POINT"); a.data.foreach_set("vector", n.astype(np.float32).ravel())
    m = bpy.data.materials.new(ad); m.use_nodes = True; Nd, L = m.node_tree.nodes, m.node_tree.links; Nd.clear(); out = Nd.new("ShaderNodeOutputMaterial"); d = Nd.new("ShaderNodeBsdfDiffuse"); d.inputs["Color"].default_value = (1, 1, 1, 1); at = Nd.new("ShaderNodeAttribute"); at.attribute_name = "n0"; L.new(at.outputs["Vector"], d.inputs["Normal"]); L.new(d.outputs[0], out.inputs["Surface"]); im = Nd.new("ShaderNodeTexImage"); Nd.active = im; im.select = True; me.materials.append(m); return o, at, im
import hashlib
ARA = Path(A.ham).parent / "gecis"; ARA.mkdir(exist_ok=True); ANAH = hashlib.sha1(B).hexdigest()[:12]
def pisir(o, at, im, w, h, orn, kose):       # her geçiş diske de yazılır: yarıda kalan pişirme kaldığı yerden sürer
    son = []
    for k in range(4):
        nf = ARA / f"{H['ad']}-{ANAH}-{o.name}-{w}x{h}-{orn}-{k}.npy"
        if nf.exists(): son.append(np.load(nf)); log(o.name, "geçiş", k, "kayıttan"); continue
        r = bpy.data.images.new(f"{o.name}{k}", w, h, float_buffer=True, is_data=True, alpha=True); r.generated_color = (0, 0, 0, 0); im.image = r; at.attribute_name = f"n{k}"; C.samples = orn if k == 0 else max(8, orn // 3); C.seed = k * 7 + 1; bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
        S.render.bake.use_clear = True; S.render.bake.margin = 0 if kose else 2; bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, target="IMAGE_TEXTURES", save_mode="INTERNAL", margin=0 if kose else 2, use_clear=True); a = np.empty(w * h * 4, np.float32); r.pixels.foreach_get(a); a = a.reshape(h, w, 4); np.save(nf, a.astype(np.float16) if 0 else a); son.append(a); bpy.data.images.remove(r); log(o.name, "geçiş", k, "örnek", C.samples)
    return son
def oidn_bul():
    f = sorted(glob.glob(str(Path(sys.prefix) / "lib/python*/site-packages/bpy/lib/libOpenImageDenoise.so*"))); return ctypes.CDLL(f[0], mode=ctypes.RTLD_GLOBAL) if f else None
def gurultusuz(img):
    l = oidn_bul()
    if not l: log("OIDN yok"); return img
    v = ctypes.c_void_p; z = ctypes.c_size_t; l.oidnNewDevice.restype = v; l.oidnNewDevice.argtypes = [ctypes.c_int]; l.oidnCommitDevice.argtypes = [v]; l.oidnNewFilter.restype = v; l.oidnNewFilter.argtypes = [v, ctypes.c_char_p]; l.oidnSetSharedFilterImage.argtypes = [v, ctypes.c_char_p, v, ctypes.c_int, z, z, z, z, z]; l.oidnCommitFilter.argtypes = [v]; l.oidnExecuteFilter.argtypes = [v]; l.oidnGetDeviceError.argtypes = [v, ctypes.POINTER(ctypes.c_char_p)]; l.oidnGetDeviceError.restype = ctypes.c_int
    try: setb = l.oidnSetFilterBool
    except AttributeError: setb = l.oidnSetFilter1b
    setb.argtypes = [v, ctypes.c_char_p, ctypes.c_bool]; d = l.oidnNewDevice(1); l.oidnCommitDevice(d); f = l.oidnNewFilter(d, b"RT"); setb(f, b"hdr", True)
    try: seti = getattr(l, "oidnSetFilterInt", None) or l.oidnSetFilter1i; seti.argtypes = [v, ctypes.c_char_p, ctypes.c_int]; seti(f, b"maxMemoryMB", 1400)
    except AttributeError: pass
    a = np.ascontiguousarray(img, np.float32); o = np.zeros_like(a); h, w = a.shape[:2]; l.oidnSetSharedFilterImage(f, b"color", a.ctypes.data, 3, w, h, 0, 0, 0); l.oidnSetSharedFilterImage(f, b"output", o.ctypes.data, 3, w, h, 0, 0, 0); l.oidnCommitFilter(f); l.oidnExecuteFilter(f); e = ctypes.c_char_p(); k = l.oidnGetDeviceError(d, ctypes.byref(e)); log("OIDN", "tamam" if not k else e.value)
    for ad, n in (("oidnReleaseFilter", f), ("oidnReleaseDevice", d)): r_ = getattr(l, ad); r_.argtypes = [v]; r_.restype = None; r_(n)
    return o if not k else img
def yay(a, dolu, adim=40):       # boş pikselleri komşudan doldur (sızıntı ve gürültü süzgeci için)
    a = a.copy(); d = dolu.copy()
    for _ in range(adim):
        if d.all(): break
        t = np.zeros_like(a); s = np.zeros(d.shape, np.float32)
        for y, x in ((0, 1), (0, -1), (1, 0), (-1, 0)): m = np.roll(d, (y, x), (0, 1)); t += np.roll(a, (y, x), (0, 1)) * m[..., None]; s += m
        y = (~d) & (s > 0); a[y] = t[y] / s[y][:, None]; d |= y
    return a
LUM = np.array([.2126, .7152, .0722], np.float32)
def yon(L0, L, T, B_):          # üç eğik normalin farkından ışığın yatay geliş yönü (dünya)
    l0 = np.maximum(L0 @ LUM, 1e-5); gx = gy = 0
    for k in range(3): q = (L[k] @ LUM) / l0; gx = gx + q * math.cos(k * 2 * math.pi / 3); gy = gy + q * math.sin(k * 2 * math.pi / 3)
    k = 2 / 3 / math.sin(math.radians(45)); return T * (gx * k)[..., None] + B_ * (gy * k)[..., None]
DM = 3.
hv, hf, huv, hn_, hT, hB = [np.concatenate(z) for z in (hv, hf, huv, hn_, hT, hB)]; o, at, im = alici("harita", hv, hf, huv, hn_, hT, hB); ham = pisir(o, at, im, W, W, A.orn, False); dolu = ham[0][..., 3] > .5; log("dolu %", round(dolu.mean() * 100, 1)); ham = [gurultusuz(yay(h[..., :3], h[..., 3] > .5)) for h in ham]; bpy.data.objects.remove(o)
Tm, Bm = np.zeros((W, W, 3), np.float32), np.zeros((W, W, 3), np.float32)
for i, p in enumerate(PAR): x, y, a, b, _ = R[i]; Tm[y:y + b, x:x + a] = p["u"]; Bm[y:y + b, x:x + a] = p["v"]
Hr = np.maximum(ham[0], 0); Hy = yon(Hr, ham[1:], Tm, Bm)
nk = len(UV_); kw = 1024; kh = math.ceil(nk / kw); yard = np.where(np.abs(UN[:, 1:2]) < .9, np.array([[0, 1., 0]]), np.array([[1., 0, 0]])); T_ = np.cross(yard, UN); T_ /= np.linalg.norm(T_, axis=1)[:, None]; B2 = np.cross(UN, T_); e = .0008; c0 = UV_ + UN * .003; V4 = np.stack([c0 - T_ * e - B2 * e, c0 + T_ * e - B2 * e, c0 + T_ * e + B2 * e, c0 - T_ * e + B2 * e], 1).reshape(-1, 3); ix = np.arange(nk) * 4; F4 = np.stack([ix, ix + 1, ix + 2, ix, ix + 2, ix + 3], 1).reshape(-1, 3); px = np.arange(nk) % kw; py = np.arange(nk) // kw; uv4 = np.stack([np.stack([px, px + 1, px + 1, px], 1) / kw, np.stack([py, py, py + 1, py + 1], 1) / kh], 2).reshape(-1, 2); rp = lambda a: np.repeat(a, 4, 0)
o, at, im = alici("kose", V4, F4, uv4, rp(UN), rp(T_), rp(B2)); kh_ = pisir(o, at, im, kw, kh, A.ornk, True); kr = [np.maximum(a.reshape(-1, 4)[:nk, :3], 0) for a in kh_]
# köşe gürültüsü: ağ komşularının ortasından çok sapan köşe bastırılır, sonra hafif yumuşatılır
kn = []; bas = 0; yer = np.full(sum(q["n"] for q in H["mesh"]), -1, np.int64); on = np.cumsum([0] + [q["n"] for q in H["mesh"]]); yer[on[KI[:, 0]] + KI[:, 1]] = geri
for i, q in enumerate(H["mesh"]):
    if q["isikli"]: F = yer[on[i] + u32(q["ix"], q["ni"]).reshape(-1, 3).astype(np.int64)]; F = F[(F >= 0).all(1)]; kn += [F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]
kn = np.concatenate(kn); kn = np.unique(np.sort(kn[kn[:, 0] != kn[:, 1]], 1), axis=0); kn = np.concatenate([kn, kn[:, ::-1]]); kn = kn[(UN[kn[:, 0]] * UN[kn[:, 1]]).sum(1) > .3]; kn = kn[np.argsort(kn[:, 0], kind="stable")]; say = np.bincount(kn[:, 0], minlength=nk); bsl = np.r_[0, np.cumsum(say)][:-1]
def orta(a, tur=2):
    for _ in range(tur):
        l = a @ LUM; K = np.full((nk, 8), np.nan, np.float32)
        for j in range(8): m = say > j; K[m, j] = l[kn[bsl[m] + j, 1]]
        with np.errstate(all="ignore"): md = np.nanmedian(K, 1)
        md = np.where(np.isfinite(md), md, l); ust = md * 1.7 + .003; t = np.zeros_like(a); g_ = np.minimum(1, ust[kn[:, 0]] / np.maximum(l[kn[:, 1]], 1e-9)); np.add.at(t, kn[:, 0], a[kn[:, 1]] * g_[:, None]); s = say[:, None]; sp = (l > ust) & (say > 0); a[sp] = t[sp] / s[sp]; t = np.zeros_like(a); np.add.at(t, kn[:, 0], a[kn[:, 1]]); a = np.where(s > 0, a * .5 + .5 * t / np.maximum(s, 1), a)
    return a
kr = [orta(a) for a in kr]; Ky = yon(kr[0], kr[1:], T_, B2); KR = kr[0]
# ---- Yaz: log kodlu
tum = np.concatenate([KR[geri] @ LUM, (Hr @ LUM)[dolu]]); M = float(np.clip(np.percentile(np.concatenate([KR.max(1), Hr.max(2)[dolu]]), 99.95), 1, 64)); RG = 12.; ort = float(tum[tum > 1e-3].mean()); kod = lambda a: np.clip(np.log2(np.maximum(a, 1e-9) / M) / RG + 1, 0, 1); log("en parlak", round(M, 2), "ort", round(ort, 4), "ortalama", round(float(tum.mean()), 4))
from PIL import Image
cik = Path(A.cik); cik.mkdir(parents=True, exist_ok=True); g = yay(Hr, dolu, 6); Image.fromarray((kod(g) * 255 + .5).astype(np.uint8)).save(cik / f"{H['ad']}-h.webp", quality=93, method=6); yk = yay(np.clip(Hy / DM, -1, 1), dolu, 6); Image.fromarray(((yk * .5 + .5) * 255 + .5).astype(np.uint8)).resize((W // 2, W // 2), Image.BOX).save(cik / f"{H['ad']}-y.webp", quality=90, method=6)
kc = (kod(KR) * 255 + .5).astype(np.uint8); ky = np.clip(Ky / DM * 127, -127, 127).round().astype(np.int8); L, blok = [], []; gi = 0; ters = {}
for j, (m, v) in enumerate(KI): pass
hrt = {}
for i, p in enumerate(PAR): hrt.setdefault(p["ag"], []).append(p)
bas = 0
for i, q in enumerate(H["mesh"]):
    n = q["n"]; h = []
    if q.get("engel"): continue
    if not q["isikli"]: blok.append(np.zeros(n * 6, np.uint8).tobytes()); L.append(dict(n=n, h=[])); continue
    s = np.concatenate([[False], q["harita"], [False]]).astype(np.int8); a, b = np.flatnonzero(np.diff(s) == 1), np.flatnonzero(np.diff(s) == -1); h = [[int(x), int(y - x)] for x, y in zip(a, b)]; uv = np.zeros((n, 2), np.uint16)
    for p in hrt.get(i, []): uv[p["vi"]] = np.clip(p["uv"] * 65535 + .5, 1, 65535)
    kal = np.flatnonzero(~q["harita"]); m6 = np.zeros((n, 6), np.uint8); r = geri[bas:bas + len(kal)]; m6[kal, :3] = kc[r]; m6[kal, 3:] = ky[r].view(np.uint8); bas += len(kal); v = 0
    for x, sy in h: blok.append(m6[v:x].tobytes()); blok.append(uv[x:x + sy].tobytes()); v = x + sy
    blok.append(m6[v:].tobytes()); L.append(dict(n=n, h=h))
hd = json.dumps(dict(M=round(M, 4), R=RG, D=DM, ort=round(ort, 5), L=L), separators=(",", ":")).encode(); hd += b" " * (-len(hd) % 4); (cik / f"{H['ad']}.bin").write_bytes(b"ODA1" + np.uint32(len(hd)).tobytes() + hd + b"".join(blok)); log("bitti", [f"{f.name} {f.stat().st_size // 1024} KB" for f in sorted(cik.glob(H["ad"] + "*"))])
for f in ARA.glob(f"{H['ad']}-*.npy"): f.unlink()
