"""Denizaltının taban rengi: siyah gövde boyası araştırma sarısına, sarı şeritler siyaha döner; firma yazısı silinip kurgu ad (MERCAN) yazılır.
node uvmaske.mjs kaynak.glb ara/denizalti-maske.png 2048 5374,1600 ; python3 denizalti-boya.py kaynak-renk.jpg ara/denizalti-r.png"""
import sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
K = 2; im = Image.open(sys.argv[1]).convert("RGB"); N = im.size[0]; im = im.resize((N * K, N * K), Image.LANCZOS)
a = np.asarray(im).astype(np.float32) / 255; mx, mn = a.max(2), a.min(2); sat = (mx - mn) / np.maximum(mx, 1e-3); lum = a @ np.float32([.3, .59, .11])
S = lambda x0, x1, v: np.clip((v - x0) / (x1 - x0), 0, 1) ** 2 * (3 - 2 * np.clip((v - x0) / (x1 - x0), 0, 1))
sari = (sat > .62) & (a[..., 0] > .35) & (a[..., 1] > .28) & (a[..., 2] < .32)
# Gövde levhaları: modelin UV adaları (uvmaske.mjs); burun içi ve tank yuvaları olduğu gibi kalır
g = (np.asarray(Image.open("ara/denizalti-maske.png").convert("L").resize((N * K, N * K))) > 127).astype(np.uint8); kutu = np.zeros_like(g)
for x0, y0, x1, y1 in [(0, 0, 537, 510), (0, 700, 345, 962), (756, 782, 950, 872)]: kutu[y0 * K:y1 * K, x0 * K:x1 * K] = 1
g &= kutu; g = cv2.dilate(g, np.ones((9, 9), np.uint8)); G = cv2.GaussianBlur(g.astype(np.float32), (0, 0), 1.)[..., None]
# Eski yazıyı ve oku sil (çevredeki siyah boyayla)
yazi = np.zeros((N * K, N * K), np.uint8)
for p in [[(268, 112), (352, 98), (354, 111), (270, 127)], [(302, 121), (322, 121), (322, 141), (302, 141)], [(272, 370), (355, 388), (353, 401), (270, 383)], [(306, 362), (327, 362), (327, 383), (306, 383)]]: cv2.fillPoly(yazi, [np.int32([(x * K, y * K) for x, y in p])], 1)
renkli = ((sat > .10) & (lum > .17) & ~sari).astype(np.uint8) & yazi; renkli = cv2.dilate(renkli, np.ones((7, 7), np.uint8)) & yazi
b8 = (a * 255).astype(np.uint8); b8 = cv2.inpaint(b8, renkli, 5, cv2.INPAINT_TELEA); a = b8.astype(np.float32) / 255; mx, mn = a.max(2), a.min(2); sat = (mx - mn) / np.maximum(mx, 1e-3); lum = a @ np.float32([.3, .59, .11])
rng = np.random.default_rng(7)
def gur(s, k=1.):      # yumuşak gürültü -1..1
    q = rng.normal(size=(N * K // s + 2, N * K // s + 2)).astype(np.float32); q = cv2.resize(q, (N * K, N * K), interpolation=cv2.INTER_CUBIC); return q / np.abs(q).max() * k
yk = S(.40, .75, sat)[..., None] * (a[..., 0] > .3)[..., None]; cz = S(.24, .52, lum)[..., None] * (1 - yk); asinma = S(.165, .26, lum)[..., None] * (1 - yk) * (1 - cz)
sariB = np.float32([.90, .60, .045]); siyahB = np.float32([.075, .078, .085]); kir = np.float32([.30, .235, .12]); cizgi = np.float32([.10, .105, .11]); ton = 1 + (gur(64, .06) + gur(17, .035))[..., None]
y = sariB * ton; y = y * (1 - asinma * .42) + kir * asinma * .42; siyahY = siyahB + (1 - S(.62, .90, mx))[..., None] * np.float32([.10, .085, .05]); y = y * (1 - yk) + siyahY * yk; y = y * (1 - cz) + cizgi * cz
# Kenar kiri: levha kenarına ve yanlara doğru koyulaşan yosun / kir
kn = cv2.distanceTransform(g, cv2.DIST_L2, 5); kn = np.exp(-kn / 26.) * (.55 + gur(40, .45) + gur(9, .25)); kn = np.clip(kn, 0, 1)[..., None]; y = y * (1 - kn * .42) + np.float32([.16, .15, .07]) * kn * .42; lk = np.clip(gur(90, 1.3) * .6 + gur(14, .8) * .5 - .18, 0, 1)[..., None]; y = y * (1 - lk * .26) + np.float32([.24, .21, .10]) * lk * .26
o = a * (1 - G) + y * G; out = Image.fromarray((np.clip(o, 0, 1) * 255).astype(np.uint8)); fn = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def yaz(metin, boy, ort, aci, ayna, renk=(22, 24, 27)):      # ayna: "d" dikey, "y" yatay çevrili UV
    f = ImageFont.truetype(fn, boy); w = int(f.getlength(metin)) + 12; t = Image.new("RGBA", (w, int(boy * 1.5)), renk + (0,)); ImageDraw.Draw(t).text((6, int(boy * .12)), metin, font=f, fill=renk + (255,)); t = t.transpose(Image.FLIP_TOP_BOTTOM if ayna == "d" else Image.FLIP_LEFT_RIGHT).rotate(aci, expand=True, resample=Image.BICUBIC)
    al = np.asarray(t.split()[3]).astype(np.float32) / 255; al *= np.clip(1.15 - np.abs(rng.normal(size=al.shape)) * .16, 0, 1); t.putalpha(Image.fromarray((al * 255).astype(np.uint8))); out.paste(t, (int(ort[0] * K - t.size[0] / 2), int(ort[1] * K - t.size[1] / 2)), t)
yaz("MERCAN 1", 27, (327, 128), 9.5, "d"); yaz("MERCAN 1", 27, (327, 371), -9.5, "y")
out.save(sys.argv[2]); Image.fromarray((np.clip(np.concatenate([a, o], 1), 0, 1) * 255).astype(np.uint8)).resize((2000, 1000)).save("/tmp/dok/boya.jpg"); out.crop((60, 40, 1110, 1020)).save("/tmp/dok/boya2.jpg")
