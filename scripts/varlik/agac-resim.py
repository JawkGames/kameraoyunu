"""Ağaçların uzak kademe resimleri (3 açı yan yana) → assets/doku/resim-<ad>.webp. python scripts/varlik/agac-resim.py [ad ...]"""
import base64, http.server, io, json, sys, threading
from pathlib import Path
import numpy as np, cv2
from PIL import Image
from playwright.sync_api import sync_playwright
from yaprak import tasir
BU = Path(__file__).resolve().parent; KOK = BU.parents[1]; NM = "/home/claude/qa/node_modules/"
class S(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p): p = p.split("?")[0]; return NM + p[3:] if p.startswith("/n/") else str(KOK) + p[2:] if p.startswith("/r/") else str(BU / "agac-resim.html")
    def log_message(self, *a): pass
S.extensions_map = {**S.extensions_map, ".js": "application/javascript"}
sv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), S); threading.Thread(target=sv.serve_forever, daemon=True).start()
B = json.loads((BU / "kaynak-agac.json").read_text()); EK = {"ladinKar1": ("ladin1", "ladinKar"), "ladinKar2": ("ladin2", "ladinKar")}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--no-sandbox"]); s = b.new_page(); s.on("pageerror", lambda e: print("HATA", e)); s.goto(f"http://127.0.0.1:{sv.server_port}/"); s.wait_for_function("window.hazir", timeout=60000)
    for ad in sys.argv[1:] or [*B, *EK]:
        kay, yp = EK.get(ad, (ad, None)); H = 512 if B[kay]["boy"] > 4 else 256; W = 256 if H == 512 else 256
        d = s.evaluate("([a,b,w,h,y])=>cek(a,b,w,h,y)", [kay, B[kay], W, H, yp]); ac = lambda u: np.asarray(Image.open(io.BytesIO(base64.b64decode(u.split(",", 1)[1]))).convert("RGBA")).astype(np.float32) / 255
        im = ac(d["renk"]); dr = ac(d["der"]); go = np.frombuffer(base64.b64decode(d["go"]), np.uint8).reshape(im.shape[:2]).astype(np.float32) / 255; a = im[..., 3]; rgb = im[..., :3]
        # Ortam gölgesi: iç taraf koyu, dış öbekler aydınlık; ortalama parlaklık korunur
        dol = a > .5; g = cv2.GaussianBlur(go * a, (0, 0), 1.6) / np.maximum(cv2.GaussianBlur(a, (0, 0), 1.6), 1e-3); g = .45 * go + .55 * g; g = np.clip((g - np.percentile(g[dol], 4)) / (np.percentile(g[dol], 96) - np.percentile(g[dol], 4) + 1e-4), 0, 1); isik = .34 + .92 * g ** .85; isik /= isik[dol].mean(); rgb = rgb * np.clip(isik ** .5, .45, 1.25)[..., None]      # sRGB değerde karekök ≈ doğrusal çarpım
        # Normal: yumuşatılmış derinlikten öbek kabartısı (x sağ, y yukarı, z kameraya)
        z = 1 - (dr[..., 0] + dr[..., 1] / 255); z = np.where(dol, z, 0); w = dol.astype(np.float32); ort = lambda q, s: cv2.GaussianBlur(q * w, (0, 0), s) / np.maximum(cv2.GaussianBlur(w, (0, 0), s), 1e-3); mpp = B[kay]["boy"] * 1.02 / (H * 2); zm = ort(z, 5) * 100; zk = ort(z, 14) * 100; zz = .62 * zm + .38 * zk; k0 = cv2.GaussianBlur(w, (0, 0), 16) * 1.1; zz = zz + k0
        gx = cv2.Sobel(zz, cv2.CV_32F, 1, 0, ksize=5) / 128 / mpp; gy = -cv2.Sobel(zz, cv2.CV_32F, 0, 1, ksize=5) / 128 / mpp; n = np.dstack([-gx, -gy, np.ones_like(gx) * .9]); n[..., 1] += .18; n /= np.linalg.norm(n, axis=2, keepdims=True); n = tasir(n, w)
        k = np.dstack([rgb * a[..., None], a]); k = cv2.resize(k, (W * 3, H), interpolation=cv2.INTER_AREA); a = k[..., 3]; rgb = k[..., :3] / np.maximum(a, 1e-3)[..., None]; rgb = tasir(rgb, (a > .3).astype(np.float32)); a = np.clip(a * 1.25, 0, 1)
        h = KOK / f"assets/doku/resim-{ad}.webp"; Image.fromarray((np.clip(np.dstack([rgb, a]), 0, 1) * 255).astype(np.uint8), "RGBA").save(h, quality=82, alpha_quality=85, method=6, exact=True)
        h2 = KOK / f"assets/doku/resim-{ad}-n.webp"; n = cv2.resize(n, (W * 3 // 2, H // 2), interpolation=cv2.INTER_AREA); Image.fromarray((np.clip(n * .5 + .5, 0, 1) * 255).astype(np.uint8), "RGB").save(h2, quality=80, method=6); print(ad, h.stat().st_size // 1024, "+", h2.stat().st_size // 1024, "KB", flush=True)
    b.close()
