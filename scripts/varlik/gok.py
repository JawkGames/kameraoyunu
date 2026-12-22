"""Gökyüzü ve ortam ışığı: Poly Haven CC0 360° HDR fotoğraflarını tek webp'ye çevirir.
Kodlama: piksel = (hdr * poz / 4) ^ (1/2.2) → oyunda (piksel ^ 2.2) * 4 ile geri açılır (0..4 aralığı, güneş diski ayrı ışıktır).
Güneş yönü / rengi / şiddeti fotoğraftan ölçülür, varlik-gok.js'e yazılır. Kullanım: python scripts/varlik/gok.py [ad ...]"""
import json, math, os, subprocess, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image
KOK = Path(__file__).resolve().parents[2]; CIK = KOK / "assets/gok"; CIK.mkdir(parents=True, exist_ok=True)
CACHE = Path(os.environ.get("VARLIK_CACHE", "/home/claude/kaynak/cache"))
# ad: (kimlik, genişlik, alt yarı kaç dereceden sonra bulanık, hedef gök parlaklığı)
TABLO = {
  "sisliCam": ("misty_pines", 4096, 14, 1.0), "karSafak": ("stierberg_sunrise", 4096, 12, .8), "golSafak": ("lakeside_dawn", 4096, 6, .7),
  "aksam": ("evening_road_01_puresky", 4096, 2, .85), "sehirAksam": ("sunset_jhbcentral", 4096, 10, .8), "gunduzBulut": ("kloofendal_48d_partly_cloudy_puresky", 4096, 2, 1.0),
  "kapali": ("overcast_soil_puresky", 4096, 2, .8), "tasOcagi": ("quarry_cloudy", 4096, 10, 1.0), "pistBulut": ("skidpan", 4096, 6, 1.0),
  "gunBatimi": ("the_sky_is_on_fire", 4096, 3, .55), "alacaMor": ("qwantani_dusk_2_puresky", 4096, 2, .5),
  "dagVadi": ("table_mountain_1", 4096, 20, 1.0), "dagBulut": ("table_mountain_1_puresky", 4096, 2, 1.0), "col": ("goegap", 4096, 16, 1.0),
  "salonBar": ("warm_bar", 1024, 60, .5), "salonGuresh": ("wrestling_gym", 1024, 60, .7), "salonDans": ("dancing_hall", 1024, 60, .5), "tunel": ("concrete_tunnel_02", 512, 60, .4), "harabeOda": ("abandoned_tiled_room", 1024, 60, .5), "studyo": ("studio_small_09", 1024, 60, .7),
}
def indir(u, h):
    if not h.exists() or h.stat().st_size < 1000: subprocess.run(["curl", "-sL", "--retry", "3", "-m", "500", "-o", str(h), u], check=True)
    return h
def yap(ad):
    kim, en, altB, hedef = TABLO[ad]; boy = "4k" if en > 2048 else "2k" if en > 1024 else "1k"
    f = json.loads(indir(f"https://api.polyhaven.com/files/{kim}", CACHE / f"ph-{kim}.json").read_text()); u = f["hdri"][boy]["hdr"]["url"]
    bilgi = json.loads(indir(f"https://api.polyhaven.com/info/{kim}", CACHE / f"phi-{kim}.json").read_text())
    H = cv2.imread(str(indir(u, CACHE / u.split("/")[-1])), cv2.IMREAD_UNCHANGED)[:, :, ::-1].astype(np.float32)
    k = cv2.resize(H, (1024, 512), interpolation=cv2.INTER_AREA); L = k @ np.array([.2126, .7152, .0722], np.float32)
    th = (np.arange(512) + .5) / 512 * math.pi; dw = np.sin(th)[:, None] * (math.pi / 512) * (2 * math.pi / 1024)
    ust = L[:256]; poz = hedef / max(1e-4, float(np.median(ust)))
    # güneş: en parlak nokta çevresi (ölçüm), çok parlak pikseller
    bl = cv2.GaussianBlur(L[:300], (0, 0), 3); y, x = np.unravel_index(int(bl.argmax()), bl.shape); esik = max(8 / poz, float(np.percentile(ust, 99.7)))
    yy, xx = np.mgrid[0:512, 0:1024]; dx = np.minimum(abs(xx - x), 1024 - abs(xx - x)); m = (np.hypot(dx * np.sin(th)[yy], yy - y) < 26) & (L > esik)
    el = math.pi / 2 - th[y]; az = (x + .5) / 1024 * 2 * math.pi
    # three.js equirect: u = atan(dir.z, dir.x) / 2pi + 0.5
    a = az - math.pi; yon = [math.cos(a) * math.cos(el), math.sin(el), math.sin(a) * math.cos(el)]
    E = (k * dw[:, :, None] * m[:, :, None]).sum((0, 1)) * poz; gE = float(E @ np.array([.2126, .7152, .0722])); renk = (E / max(1e-6, E.max())).tolist() if gE > .02 else [1, .97, .93]
    g = np.minimum(k * poz, 4); gokE = (g[:256] * dw[:256, :, None] * np.cos(th[:256])[:, None, None]).sum((0, 1)); alt = g[300:].reshape(-1, 3).mean(0); ufuk = g[236:256].reshape(-1, 3).mean(0)
    I = cv2.resize(H, (en, en // 2), interpolation=cv2.INTER_AREA) * poz
    # ufkun altı: altB dereceye kadar net, sonra gittikçe bulanık (görünmez, dosya küçülür; ortam ışığı için ortalama renk korunur)
    y0 = en // 4 + int(altB / 180 * (en // 2)); alt2 = I[y0:].copy()
    if len(alt2) > 8:
        kb = cv2.resize(np.minimum(I, 4), (64, 32), interpolation=cv2.INTER_AREA); kb = cv2.resize(cv2.GaussianBlur(kb, (0, 0), 1.2), (en, en // 2), interpolation=cv2.INTER_CUBIC)[y0:]
        w = np.clip(np.arange(len(alt2)) / max(1, en // 40), 0, 1)[:, None, None]; I[y0:] = alt2 * (1 - w) + kb * w
    e = np.clip(np.clip(I, 0, 4) / 4, 0, 1) ** (1 / 2.2); r = np.random.default_rng(3).uniform(-.5, .5, e.shape[:2])[:, :, None]
    Image.fromarray(np.clip(e * 255 + r * .8, 0, 255).astype(np.uint8)).save(CIK / f"{ad}.webp", quality=84, method=6)
    q = lambda v: [round(float(t), 3) for t in v]
    return dict(gunes=q(yon), renk=q(renk), siddet=round(gE, 2), gokE=q(gokE), ufuk=q(ufuk), alt=q(alt), kaynak=f"https://polyhaven.com/a/{kim}", yazar=", ".join(bilgi.get("authors", {})))
if __name__ == "__main__":
    kj = Path(__file__).with_name("kaynak-gok.json"); K = json.loads(kj.read_text()) if kj.exists() else {}
    for ad in sys.argv[1:] or [a for a in TABLO if a not in K or not (CIK / f"{a}.webp").exists()]:
        K[ad] = yap(ad); print(ad, K[ad]["gunes"], K[ad]["siddet"], K[ad]["renk"], "gok", K[ad]["gokE"], (CIK / f"{ad}.webp").stat().st_size // 1024, "KB", flush=True)
    K = {**{a: K[a] for a in TABLO if a in K}, **{a: b for a, b in K.items() if a not in TABLO and "deger" in b}}; kj.write_text(json.dumps(K, ensure_ascii=False, indent=1))
    (KOK / "varlik-gok.js").write_text("// scripts/varlik/gok.py üretir. gunes: güneşin yönü (fotoğraftan), renk / siddet: güneş ışığı, ufuk / alt: ortalama renkler (doğrusal).\nexport const GOK = {\n" + ",\n".join(f'  {a}: {{ gunes: {json.dumps(b["gunes"])}, renk: {json.dumps(b["renk"])}, siddet: {b["siddet"]}, gokE: {json.dumps(b["gokE"])}, ufuk: {json.dumps(b["ufuk"])}, alt: {json.dumps(b["alt"])} }}' for a, b in ((a, b.get("deger", b)) for a, b in K.items())) + "\n};\n")
