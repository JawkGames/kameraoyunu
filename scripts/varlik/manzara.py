"""Pencere / kapı arkası manzarası: gök fotoğrafından (HDR) düz perspektif kesit, hafif mercek bulanıklığıyla.
python manzara.py <ad> <dosya.hdr> --yon 200 --egim 4 --gen 78 --en 1536 --boy 640 --poz 1.4 --bulanik 3   → assets/doku/manzara-<ad>.webp"""
import argparse, cv2, numpy as np
from pathlib import Path
P = argparse.ArgumentParser(); P.add_argument("ad"); P.add_argument("hdr"); [P.add_argument("--" + a, type=float, default=d) for a, d in (("yon", 0), ("egim", 0), ("gen", 78), ("en", 1536), ("boy", 640), ("poz", 1), ("bulanik", 3), ("doygun", 1))]; P.add_argument("--kalite", type=int, default=84); P.add_argument("--silindir", action="store_true"); A = P.parse_args()      # --silindir: geniş kesit (90°+), yatay açı eşit aralıklı
h = cv2.imread(A.hdr, cv2.IMREAD_UNCHANGED).astype(np.float32); H, W = h.shape[:2]; en, boy = int(A.en), int(A.boy); f = .5 * en / np.tan(np.radians(A.gen) / 2)
x, y = np.meshgrid(np.arange(en) + .5 - en / 2, np.arange(boy) + .5 - boy / 2); e = np.radians(A.egim); d = np.stack([x, -y * np.cos(e) + f * np.sin(e), y * np.sin(e) + f * np.cos(e)], -1); d /= np.linalg.norm(d, axis=-1, keepdims=True)
lon = np.arctan2(d[..., 0], d[..., 2]) + np.radians(A.yon); lat = np.arcsin(np.clip(d[..., 1], -1, 1)); 
if A.silindir: g_ = np.radians(A.gen); lon = x / en * g_ + np.radians(A.yon); lat = np.arctan(-y / en * g_) + np.radians(A.egim)
u = (lon / (2 * np.pi) % 1) * W - .5; v = (.5 - lat / np.pi) * H - .5
h = np.concatenate([h, h[:, :8]], 1); r = cv2.remap(h, u.astype(np.float32), v.astype(np.float32), cv2.INTER_LINEAR); r = np.minimum(r, 60)
if A.bulanik > 0: n = int(A.bulanik * 2) * 2 + 3; k = np.zeros((n, n), np.float32); g = np.hypot(*np.meshgrid(np.arange(n) - n // 2, np.arange(n) - n // 2)); k = np.clip(A.bulanik + .5 - g, 0, 1).astype(np.float32); r = cv2.filter2D(r, -1, k / k.sum(), borderType=cv2.BORDER_REPLICATE)
r *= A.poz * .18 / np.exp(np.log(r.mean(-1) + 1e-4).mean()); r = np.maximum(r, 0); g = r.mean(-1, keepdims=True); r = np.maximum(g + (r - g) * A.doygun, 0); r = r * (1 + r / 9) / (1 + r); s = np.where(r < .0031308, r * 12.92, 1.055 * np.clip(r, 1e-6, None) ** (1 / 2.4) - .055)
from PIL import Image
o = Path(__file__).resolve().parents[2] / "assets/doku" / f"manzara-{A.ad}.webp"; Image.fromarray((np.clip(s, 0, 1)[..., ::-1] * 255 + .5).astype(np.uint8)).save(o, quality=A.kalite, method=6); print(o.name, o.stat().st_size // 1024, "KB")
