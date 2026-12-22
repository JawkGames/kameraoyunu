"""Oda 360° görüntüsü (oda-gok.js çıktısı) → assets/gok/<ad>.webp ve varlik-gok.js satırı. python oda-gok.py <oda-ad-gok.ham> <gok adı> <guc>   (TEMA.guc aynı değer olmalı)"""
import sys, json, re, numpy as np
from pathlib import Path
from PIL import Image
KOK = Path(__file__).resolve().parents[2]; b = Path(sys.argv[1]).read_bytes(); N, _ = np.frombuffer(b, np.uint32, 2); F = np.maximum(np.frombuffer(b, np.float32, N * N * 18, 8).reshape(6, N, N, 3)[:, ::-1], 0); ad, g = sys.argv[2], float(sys.argv[3]); H, W = 1024, 2048
import cv2
t, p = np.meshgrid((np.arange(W) + .5) / W * 2 * np.pi - np.pi, np.pi / 2 - (np.arange(H) + .5) / H * np.pi); D = np.stack([np.cos(p) * np.cos(t), np.sin(p), np.cos(p) * np.sin(t)], 2); a = np.zeros((H, W, 3), np.float32); en = np.abs(D).argmax(2)
for i, (y, u) in enumerate([((1, 0, 0), (0, 1, 0)), ((-1, 0, 0), (0, 1, 0)), ((0, 1, 0), (0, 0, -1)), ((0, -1, 0), (0, 0, 1)), ((0, 0, 1), (0, 1, 0)), ((0, 0, -1), (0, 1, 0))]):
    y, u = np.array(y, float), np.array(u, float); s_ = np.cross(y, u); m = (en == i // 2) & ((D @ y) > 0); z = np.where(m, D @ y, 1); mx = ((D @ s_) / z * .5 + .5) * N + .5; my = (.5 - (D @ u) / z * .5) * N + .5; f = cv2.copyMakeBorder(F[i], 1, 1, 1, 1, cv2.BORDER_REPLICATE); q = cv2.remap(f, np.where(m, mx, 0).astype(np.float32), np.where(m, my, 0).astype(np.float32), cv2.INTER_LINEAR); a[m] = q[m]
print("en parlak", a.max(), "ortalama", a.mean((0, 1)).round(4)); v = np.clip(a / (4 * g), 0, 1) ** (1 / 2.2); Image.fromarray((v * 255 + .5).astype(np.uint8)).save(KOK / f"assets/gok/{ad}.webp", quality=92, method=6)
o = lambda y0, y1: [round(float(x) / g, 3) for x in a[int(H * y0):int(H * y1)].mean((0, 1))]; r = dict(gunes=[0, 1, 0], renk=[1.0, 1.0, 1.0], siddet=0.0, gokE=o(0, .3), ufuk=o(.4, .55), alt=o(.6, 1)); f = KOK / "varlik-gok.js"; s = f.read_text(); satir = f"  {ad}: {{ " + ", ".join(f"{k}: {json.dumps(x)}" for k, x in r.items()) + " }"
s = re.sub(rf"\n  {ad}: \{{[^\n]*\}}(,?)", lambda m: "\n" + satir + m[1], s) if re.search(rf"\n  {ad}: ", s) else re.sub(r"\n\};\s*$", ",\n" + satir + "\n};\n", s); f.write_text(s)
k = Path(__file__).parent / "kaynak-gok.json"; j = json.loads(k.read_text()); j[ad] = {"kaynak": "kendi odamızın içinden çekildi (oda-gok.js)", "lisans": "özgün", "deger": r}; k.write_text(json.dumps(j, ensure_ascii=False, indent=1)); print("tamam", (KOK / f"assets/gok/{ad}.webp").stat().st_size // 1024, "KB")
