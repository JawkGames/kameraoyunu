"""Oyun makinesi baskıları: üç uydurma oyun (NEON RUN, VOID NINE, DUST KING). ara/arkade-poz.bin konum haritasından atlasa boyanır."""
import json, math, random
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
ARA = Path(__file__).parent / "ara"; YAZI = Path("/home/claude/kaynak/yazi"); O = json.loads((ARA / "arkade-olcu.json").read_text()); W = O["W"]; sx, sy, sz = O["s"]
H = np.fromfile(ARA / "arkade-poz.bin", np.float32).reshape(W, W, 4); PX = 900                       # piksel / metre
def yz(ad, b): return ImageFont.truetype(str(YAZI / ad), b)
def gecis(w, h, D):
    y = np.linspace(0, 1, h)[:, None]; r = np.zeros((h, 3)); xs = [d[0] for d in D]
    for k in range(3): r[:, k] = np.interp(y[:, 0], xs, [d[1][k] for d in D])
    return Image.fromarray(np.repeat(r[:, None], w, 1).astype(np.uint8))
def parla(im, kat, r, guc=1.0):
    b = kat.filter(ImageFilter.GaussianBlur(r)); return ImageChops.add(im, b.point(lambda v: int(min(255, v * guc))))
def baslik(w, h, metin, font, boy, ust, alt, cizgi, golge=(0, 0, 0), kay=8, egim=0):
    """krom geçişli, kalın dış çizgili başlık → RGBA"""
    f = yz(font, boy); m = Image.new("L", (w, h)); d = ImageDraw.Draw(m); L = metin.split("\n"); y = 0; T = []
    for s in L: b = d.textbbox((0, 0), s, font=f); T.append((b[2] - b[0], b[3] - b[1], b[0], b[1]))
    top = sum(t[1] for t in T) + int(boy * .16) * (len(T) - 1); y = (h - top) // 2
    for s, t in zip(L, T): d.text(((w - t[0]) // 2 - t[2], y - t[3]), s, font=f, fill=255); y += t[1] + int(boy * .16)
    if egim: m = m.transform((w, h), Image.AFFINE, (1, egim, -egim * h / 2, 0, 1, 0), Image.BICUBIC)
    k = max(5, boy // 14) | 1; dis = m.filter(ImageFilter.MaxFilter(k)); dis2 = dis.filter(ImageFilter.MaxFilter(k))
    r = Image.new("RGBA", (w, h), (0, 0, 0, 0)); r.paste(golge + (255,), (kay, kay), dis2); r.paste((12, 10, 16, 255), (0, 0), dis2); r.paste(cizgi + (255,), (0, 0), dis)
    y0, y1 = (h - top) // 2, (h + top) // 2; g = gecis(w, h, [(0, ust[0]), (y0 / h, ust[0]), ((y0 + y1) / 2 / h - .004, ust[1]), ((y0 + y1) / 2 / h, alt[0]), (y1 / h, alt[1]), (1, alt[1])]); r.paste(g, (0, 0), m); return r
rnd = random.Random(5)
def zemin(w, G, D): return gecis(w, G, [(d[0] * .74, d[1]) for d in D] + [(1, D[-1][1])])
def neon(w, h):          # gün batımı, ızgara, sahil yolu, araba arkası
    G, h = h, int(h * .74); im = zemin(w, G, [(0, (14, 6, 40)), (.30, (72, 12, 96)), (.50, (214, 44, 110)), (.585, (255, 148, 72)), (.60, (255, 190, 90)), (.601, (26, 6, 46)), (1, (6, 2, 18))]); d = ImageDraw.Draw(im); uf = int(h * .60); R = int(w * .33); cx = w // 2
    g = gecis(2 * R, 2 * R, [(0, (255, 240, 130)), (.55, (255, 120, 70)), (1, (236, 30, 120))]); m = Image.new("L", (2 * R, 2 * R)); dm = ImageDraw.Draw(m); dm.ellipse((0, 0, 2 * R, 2 * R), fill=255)
    for i in range(7): y = int(R * (1.0 + i * .145)); dm.rectangle((0, y, 2 * R, y + int(R * (.022 + i * .013))), fill=0)
    im.paste(g, (cx - R, uf - int(R * 1.55)), m); isik = Image.new("RGB", (w, G)); isik.paste(g, (cx - R, uf - int(R * 1.55)), m); im = parla(im, isik, w // 14, .7); d = ImageDraw.Draw(im)
    for k, (c, hh) in enumerate([((58, 14, 84), .15), ((26, 6, 52), .09)]):
        P = [(0, uf)]; x = 0
        while x < w: x += rnd.randint(w // 22, w // 10); P.append((x, uf - int(h * hh * rnd.uniform(.25, 1)) * (0 if abs(x - cx) < w * .12 and k else 1)))
        d.polygon(P + [(w, uf)], fill=c)
    d.rectangle((0, uf, w, G), fill=(10, 3, 26)); z = Image.new("RGB", (w, G)); dz = ImageDraw.Draw(z)
    for i in range(-26, 27): dz.line((cx + i * w * .035, uf, cx + i * w * .72, G), fill=(34, 210, 255), width=max(2, w // 260))
    for i in range(1, 25): y = uf + int((G - uf) * (i / 24) ** 2.3); dz.line((0, y, w, y), fill=(34, 210, 255), width=max(2, w // 300))
    im = ImageChops.add(im, z.filter(ImageFilter.GaussianBlur(1))); im = parla(im, z, w // 60, .8); d = ImageDraw.Draw(im)
    a = w * .30; y = h * .80; g = [(-.95, .42), (-1, .05), (-.86, -.12), (-.62, -.56), (.62, -.56), (.86, -.12), (1, .05), (.95, .42)]; d.polygon([(cx + p[0] * a, y + p[1] * a) for p in g], fill=(9, 8, 14)); d.polygon([(cx + p[0] * a, y + p[1] * a) for p in [(-.55, -.50), (.55, -.50), (.70, -.14), (-.70, -.14)]], fill=(52, 20, 70))
    fr = Image.new("RGB", (w, G)); df = ImageDraw.Draw(fr)
    for s in (-1, 1): df.rounded_rectangle(sorted((cx + s * a * .42, cx + s * a * .90))[:1] + [y - a * .02] + sorted((cx + s * a * .42, cx + s * a * .90))[1:] + [y + a * .10], 6, fill=(255, 40, 60)); d.rectangle(sorted((cx + s * a * .58, cx + s * a * .92))[:1] + [y + a * .40] + sorted((cx + s * a * .58, cx + s * a * .92))[1:] + [y + a * .60], fill=(4, 3, 6))
    im = ImageChops.add(im, fr); return parla(im, fr, w // 30, 1.6)
def bosluk(w, h):        # halkalı gezegen, yıldızlar, gemi
    G, h = h, int(h * .74); im = zemin(w, G, [(0, (3, 6, 20)), (.5, (5, 24, 48)), (1, (2, 4, 14))]); n = np.random.default_rng(3); a = np.asarray(im).astype(np.float32); t = np.zeros((G, w), np.float32)
    for o in range(2, 7): s = 2 ** o; t += np.asarray(Image.fromarray((n.random((s * 2 + 1, s + 1)) * 255).astype(np.uint8)).resize((w, G), Image.BICUBIC), np.float32) / 255 / (o - .6)
    t = np.clip((t / t.max() - .52) * 3.2, 0, 1); a += t[..., None] * np.array([30, 110, 130]); a += (np.roll(t, w // 3, 1) ** 2)[..., None] * np.array([90, 20, 110]); im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); y = Image.new("RGB", (w, G)); d = ImageDraw.Draw(y)
    for _ in range(420): x, yy, r = rnd.random() * w, rnd.random() * G, rnd.choice([1, 1, 1, 2, 2, 3]); c = rnd.randint(140, 255); d.ellipse((x - r, yy - r, x + r, yy + r), fill=(c, c, 255))
    im = parla(ImageChops.add(im, y), y, 5, 1.2); R = int(w * .40); cx, cy = int(w * .56), int(h * .44); Y, X = np.mgrid[-R:R, -R:R] / R; r2 = X * X + Y * Y; Z = np.sqrt(np.clip(1 - r2, 0, 1)); L = np.clip(-X * .62 - Y * .5 + Z * .45, 0, 1); b = .5 + .5 * np.sin(Y * 19 + np.sin(X * 4) * .7 + Z * 2.2); c = (np.array([232, 146, 70]) * b[..., None] + np.array([120, 46, 60]) * (1 - b[..., None])) * (L[..., None] * 1.15 + .03)
    m = Image.fromarray((np.clip((1 - np.sqrt(r2)) * R * .7, 0, 1) * 255).astype(np.uint8)); g = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)); hal = Image.new("RGBA", (w, G)); dh = ImageDraw.Draw(hal)
    for i in range(26): k = 1.28 + i * .024; q = rnd.randint(70, 210); dh.ellipse((cx - R * k, cy - R * k * .22, cx + R * k, cy + R * k * .22), outline=(q, int(q * .86), int(q * .7), 255), width=max(2, w // 200))
    hal = hal.rotate(17, Image.BICUBIC, center=(cx, cy)); im.paste(hal, (0, 0), hal); im.paste(g, (cx - R, cy - R), m); on = np.asarray(hal).copy(); yy, xx = np.mgrid[0:G, 0:w]; on[(yy - cy) * math.cos(.297) - (-(xx - cx)) * math.sin(.297) * 1 < 0] = 0; on = Image.fromarray(on); im.paste(on, (0, 0), on); d = ImageDraw.Draw(im)
    S = w * .22; ox, oy = w * .36, h * .74; g2 = [(0, -1.5), (.16, -.7), (.22, -.1), (1.0, .62), (1.0, .82), (.26, .60), (.18, .86), (-.18, .86), (-.26, .60), (-1.0, .82), (-1.0, .62), (-.22, -.1), (-.16, -.7)]; don = lambda p: (ox + (p[0] * math.cos(.5) - p[1] * math.sin(.5)) * S, oy + (p[0] * math.sin(.5) + p[1] * math.cos(.5)) * S); d.polygon([don(p) for p in g2], fill=(196, 206, 214)); d.polygon([don(p) for p in g2 if p[0] <= 0.001] + [don((0, .86))], fill=(108, 122, 138)); d.polygon([don(p) for p in [(0, -1.0), (.09, -.6), (0, -.2), (-.09, -.6)]], fill=(20, 40, 60)); al = Image.new("RGB", (w, G)); da = ImageDraw.Draw(al)
    for s in (-.10, .10): da.polygon([don((s - .07, .86)), don((s + .07, .86)), don((s, 2.0))], fill=(80, 210, 255))
    return parla(ImageChops.add(im, al), al, w // 26, 1.5)
def kum(w, h):           # kanyon katmanları, dev güneş, motosikletli
    G, h = h, int(h * .74); im = zemin(w, G, [(0, (120, 26, 14)), (.30, (226, 92, 24)), (.55, (250, 176, 70)), (.62, (252, 206, 120)), (1, (120, 40, 16))]); d = ImageDraw.Draw(im); R = int(w * .30); cx, uf = int(w * .5), int(h * .62); d.ellipse((cx - R, uf - int(R * 1.75), cx + R, uf + int(R * .25)), fill=(255, 238, 190))
    for k, (c, hh) in enumerate([((196, 86, 40), .20), ((150, 52, 26), .15), ((96, 28, 18), .10), ((48, 14, 12), .06)]):
        yy = uf + int(k * h * .035); P = [(0, G), (0, yy - int(h * hh * rnd.uniform(.3, 1)))]; x = 0
        while x < w: g = rnd.randint(w // 14, w // 5); y = yy - int(h * hh * rnd.uniform(.05, 1)); P += [(x + g // 9, y), (x + g, y + rnd.randint(-6, 6))]; x += g + g // 8
        d.polygon(P + [(w, G)], fill=c)
    im2 = gecis(w, G - uf - int(h * .12), [(0, (206, 98, 40)), (.4, (160, 60, 26)), (1, (60, 18, 12))]); im.paste(im2, (0, uf + int(h * .12))); d = ImageDraw.Draw(im); r = w * .115; y = h * .86; a = (22, 8, 8)
    for x in (w * .27, w * .73): d.ellipse((x - r, y - r, x + r, y + r), fill=a); d.ellipse((x - r * .62, y - r * .62, x + r * .62, y + r * .62), fill=(190, 84, 36)); [d.line((x, y, x + math.cos(i * .785) * r * .7, y + math.sin(i * .785) * r * .7), fill=a, width=max(3, w // 200)) for i in range(8)]; d.ellipse((x - r * .2, y - r * .2, x + r * .2, y + r * .2), fill=a)
    q = lambda *P: d.polygon([(w * p[0], h * .86 + w * p[1]) for p in P], fill=a); q((.25, .0), (.40, -.115), (.60, -.12), (.70, -.01), (.60, .03), (.42, .055), (.34, .01)); q((.44, -.11), (.50, -.175), (.60, -.165), (.64, -.12)); q((.60, -.12), (.665, -.215), (.685, -.205), (.75, .0), (.72, .0)); q((.62, -.215), (.71, -.235), (.71, -.215), (.62, -.20)); q((.26, -.145), (.44, -.135), (.44, -.105), (.30, -.105))
    q((.355, -.14), (.36, -.27), (.42, -.345), (.49, -.335), (.50, -.28), (.60, -.225), (.64, -.225), (.63, -.20), (.585, -.195), (.475, -.245), (.45, -.15), (.56, -.14), (.55, .02), (.60, .035), (.60, .055), (.51, .05), (.50, -.09), (.38, -.10)); d.ellipse((w * .43, h * .86 - w * .43, w * .525, h * .86 - w * .335), fill=a); toz = Image.new("L", (w, G)); dt = ImageDraw.Draw(toz)
    for i in range(60): x = w * (.24 - i * .006) + rnd.randint(-20, 20); rr = 14 + i * 1.6; yy = h * .90 - i * rnd.uniform(0, 2.4); dt.ellipse((x - rr, yy - rr, x + rr, yy + rr), fill=130)
    im.paste((236, 168, 100), (0, 0), toz.filter(ImageFilter.GaussianBlur(w // 46))); return im
OYUN = {
  "A": dict(res=neon, ad="NEON\nRUN", tab="NEON RUN", font="Audiowide-Regular.ttf", boy=.21, ust=[(255, 250, 255), (120, 220, 255)], alt=[(40, 10, 90), (255, 80, 190)], ciz=(255, 60, 170), pan=(22, 8, 40), cz=[(255, 60, 170), (40, 210, 255)]),
  "B": dict(res=bosluk, ad="VOID\nNINE", tab="VOID NINE", font="Orbitron%5Bwght%5D.ttf", boy=.215, ust=[(255, 255, 255), (150, 220, 230)], alt=[(20, 70, 100), (90, 240, 230)], ciz=(20, 160, 170), pan=(6, 18, 28), cz=[(40, 220, 220), (240, 150, 70)]),
  "C": dict(res=kum, ad="DUST\nKING", tab="DUST KING", font="BlackOpsOne-Regular.ttf", boy=.23, ust=[(255, 246, 214), (255, 206, 90)], alt=[(196, 60, 20), (255, 160, 50)], ciz=(120, 20, 10), pan=(46, 14, 8), cz=[(255, 176, 60), (206, 50, 24)]) }
kod = H[..., 3].round().astype(int); X, Y, Z = H[..., 0], H[..., 1], H[..., 2]; print("kod dagilimi", {k: int((kod == k).sum()) for k in range(7)}); xm = np.abs(X[kod > 0]).max()
gur = np.random.default_rng(1); pur = np.asarray(Image.fromarray((gur.random((W // 2, W // 2)) * 255).astype(np.uint8)).resize((W, W), Image.BILINEAR), np.float32) / 255
def ornek(im, u, v):     # u, v 0..1 → renk (çift doğrusal)
    a = np.asarray(im.convert("RGB"), np.float32); h, w = a.shape[:2]; x = np.clip(u, 0, .9999) * (w - 1); y = np.clip(v, 0, .9999) * (h - 1); x0, y0 = x.astype(int), y.astype(int); fx, fy = (x - x0)[..., None], (y - y0)[..., None]; x1, y1 = np.minimum(x0 + 1, w - 1), np.minimum(y0 + 1, h - 1); return (a[y0, x0] * (1 - fx) + a[y0, x1] * fx) * (1 - fy) + (a[y1, x0] * (1 - fx) + a[y1, x1] * fx) * fy
for h, o in OYUN.items():
    w0, h0 = int(sz * PX), int(sy * PX); yan = o["res"](w0, h0); b = baslik(w0, int(h0 * .30), o["ad"], o["font"], int(o["boy"] * .80 * PX), o["ust"], o["alt"], o["ciz"], egim=.12); yan.paste(b, (0, int(h0 * .60)), b); yan.save(ARA / f"arkade-{h}-yan.png")
    tw, th = int(sx * PX * 1.4), int(.19 * PX * 1.4); tab = yan.crop((0, int(h0 * .30), w0, int(h0 * .30) + int(w0 * th / tw))).resize((tw, th), Image.LANCZOS).filter(ImageFilter.GaussianBlur(3)); t = baslik(tw, th, o["tab"], o["font"], int(th * .60), o["ust"], o["alt"], o["ciz"], egim=.12, kay=5); tab.paste(t, (0, 0), t)
    A = np.zeros((W, W, 3), np.float32) + 15; E = np.zeros((W, W, 3), np.float32); A += (pur[..., None] - .5) * 5; dis = np.abs(X) > xm - .012
    for k, s in ((1, 1), (2, -1)):
        m = (kod == k) & dis; u = .5 + s * (Z[m] + .055) / sz; A[m] = ornek(yan, u, 1 - Y[m] / sy)      # soldan bakınca ön (+Z) sağda
    on = (kod == 3); ust = on & (Y > 1.705) & (Y < 1.89) & (Z > -.07)
    if ust.any(): y0, y1 = Y[ust].min(), Y[ust].max(); print(h, "tabela y", round(float(y0), 3), round(float(y1), 3), "z", round(float(Z[ust].min()), 3), round(float(Z[ust].max()), 3)); c = ornek(tab, .5 + X[ust] / sx * 1.04, (y1 - Y[ust]) / (y1 - y0)); A[ust] = c * .5; E[ust] = c
    pan = (kod == 4) & (Y > .75) & (Y < 1.15) & (Z > 0)
    if pan.any(): zz = (Z[pan] - Z[pan].min()) / np.ptp(Z[pan]); xx = X[pan] / sx; c = np.array(o["pan"], np.float32) + 0 * xx[..., None]; q = np.sin((xx * 1.0 + zz * .55) * 26); c = np.where((q > .86)[..., None], np.array(o["cz"][0], np.float32) * .8, c); c = np.where(((q > .55) & (q < .70))[..., None], np.array(o["cz"][1], np.float32) * .7, c); A[pan] = c
    alin = on & (Y > .80) & (Y < 1.02) & (Z > sz * .5 - .12)      # kumanda panosunun ön yüzü
    if alin.any(): y0, y1 = Y[alin].min(), Y[alin].max(); c = ornek(yan.crop((0, int(h0 * .52), w0, int(h0 * .52) + int(w0 * .22))), .5 + X[alin] / sx, (y1 - Y[alin]) / max(1e-3, y1 - y0)); A[alin] = c * .8
    A[kod == 0] = 15; asn = np.clip((pur - .86) * 6, 0, 1)[..., None]; A = A * (1 - asn * .25) + 60 * asn * .10
    Image.fromarray(np.clip(A, 0, 255).astype(np.uint8)).save(ARA / f"arkade-{h}.png"); Image.fromarray(np.clip(E, 0, 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS).save(ARA / f"arkade-{h}-e.png")
