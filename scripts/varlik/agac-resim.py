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
        d = s.evaluate("([a,b,w,h,y])=>cek(a,b,w,h,y)", [kay, B[kay], W, H, yp]); im = np.asarray(Image.open(io.BytesIO(base64.b64decode(d.split(",", 1)[1]))).convert("RGBA")).astype(np.float32) / 255
        a = im[..., 3]; rgb = im[..., :3]; k = np.dstack([rgb * a[..., None], a]); k = cv2.resize(k, (W * 3, H), interpolation=cv2.INTER_AREA); a = k[..., 3]; rgb = k[..., :3] / np.maximum(a, 1e-3)[..., None]; rgb = tasir(rgb, (a > .3).astype(np.float32)); a = np.clip(a * 1.25, 0, 1)
        h = KOK / f"assets/doku/resim-{ad}.webp"; Image.fromarray((np.clip(np.dstack([rgb, a]), 0, 1) * 255).astype(np.uint8), "RGBA").save(h, quality=82, alpha_quality=85, method=6, exact=True); print(ad, h.stat().st_size // 1024, "KB")
    b.close()
