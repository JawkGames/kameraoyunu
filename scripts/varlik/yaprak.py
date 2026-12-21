"""Yaprak dalı fotoğrafları (EZ-Tree deposu, MIT) → assets/doku/yaprak-*.webp: renk ayarı, saydam yerlere renk taşırma (koyu / beyaz kenar olmasın)."""
import subprocess, sys
from pathlib import Path
import numpy as np, cv2
from PIL import Image
KOK = Path(__file__).resolve().parents[2]; C = Path("/home/claude/kaynak")
def al(f):
    h = C / f"yaprak-{f}.png"
    if not h.exists(): subprocess.run(["curl", "-sL", "-o", str(h), f"https://media.githubusercontent.com/media/dgreenheck/ez-tree/main/src/app/public/textures/leaves/{f}.png"], check=True)
    return np.asarray(Image.open(h).convert("RGBA")).astype(np.float32) / 255
def tasir(rgb, a):      # saydam pikselleri en yakın dolu renkle doldur
    m = (a < .5).astype(np.uint8); d, et = cv2.distanceTransformWithLabels(m, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); ys, xs = np.where(m == 0); lab = np.zeros(et.max() + 1, int); lab[et[ys, xs]] = np.arange(len(ys)); k = lab[et]; return rgb[ys[k], xs[k]]
def hsv(rgb, dh=0, ds=1, dv=1):
    h = cv2.cvtColor(rgb.astype(np.float32), cv2.COLOR_RGB2HSV); h[..., 0] = (h[..., 0] + dh) % 360; h[..., 1] = np.clip(h[..., 1] * ds, 0, 1); h[..., 2] = np.clip(h[..., 2] * dv, 0, 1); return cv2.cvtColor(h, cv2.COLOR_HSV2RGB)
def yaz(ad, rgb, a, px=512):
    rgb = tasir(rgb, a); im = np.dstack([rgb, a]); im = Image.fromarray((np.clip(im, 0, 1) * 255).astype(np.uint8), "RGBA").resize((px, px), Image.LANCZOS); im.save(KOK / f"assets/doku/yaprak-{ad}.webp", quality=84, alpha_quality=90, method=6, exact=True); print(ad, (KOK / f"assets/doku/yaprak-{ad}.webp").stat().st_size // 1024, "KB")
if __name__ == "__main__":
  p = al("pine"); yaz("cam", hsv(p[..., :3], 6, .62, .80), p[..., 3]); yaz("ladin", hsv(p[..., :3], 14, .60, .62), p[..., 3])
  # Karlı dal: dalın üstünde biriken kar (yaprak yoğunluğunun yumuşatılmış hâlinden)
  y = cv2.GaussianBlur(p[..., 3], (0, 0), 5); g = cv2.GaussianBlur(np.random.default_rng(4).random(y.shape).astype(np.float32), (0, 0), 7); g = (g - g.min()) / (g.max() - g.min()); k = np.clip((y - .52 + (g - .5) * .55) * 3.2, 0, 1)[..., None]
  kab = np.clip(.84 + (cv2.GaussianBlur(y, (0, 0), 2) - np.roll(y, 6, 0))[..., None] * .55, .62, 1); rgb = hsv(p[..., :3], 14, .55, .55) * (1 - k) + np.array([.93, .96, 1.0]) * kab * k; yaz("ladinKar", rgb.astype(np.float32), np.clip(np.maximum(p[..., 3], k[..., 0] * (y > .35)), 0, 1))
  o = al("oak"); yaz("mese", hsv(o[..., :3], -6, .72, .74), o[..., 3]); q = al("ash"); yaz("disbudak", hsv(q[..., :3], -8, .70, .78), q[..., 3]); a = al("aspen"); yaz("kavak", hsv(a[..., :3], 42, .62, .72), a[..., 3])
