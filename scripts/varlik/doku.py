"""Yüzey dokuları: Poly Haven (ph) ve ambientCG (acg) CC0 fotoğraf taramalarını indirir, oyun için küçültüp webp yapar.
Kullanım: python scripts/varlik/doku.py [ad ad ...]   (ad verilmezse eksik olanlar üretilir)
Çıktı: assets/doku/<ad>-r.webp (renk) -n.webp (normal, GL) -a.webp (R: ortam gölgesi, G: pürüz, B: metal) -e.webp (ışıma, varsa)
       varlik-doku.js (gerçek ölçü, metre) ve LISANSLAR.md için kaynak satırları (scripts/varlik/kaynak-doku.json)
Yeni doku = TABLO'ya bir satır."""
import io, json, os, re, subprocess, sys, zipfile
from pathlib import Path
from PIL import Image, ImageChops

KOK = Path(__file__).resolve().parents[2]; CIK = KOK / "assets/doku"; CIK.mkdir(parents=True, exist_ok=True)
CACHE = Path(os.environ.get("VARLIK_CACHE", "/home/claude/kaynak/cache")); CACHE.mkdir(parents=True, exist_ok=True)
# ad: (kaynak, kimlik, piksel, ölçü_m (None: kaynaktan), ek ayar)
TABLO = {
  "ormanZemin": ("ph", "forest_leaves_02", 1024), "yosunKalin": ("acg", "Moss002", 512, 1.0), "yosun": ("ph", "forrest_ground_01", 1024), "patika": ("ph", "stony_dirt_path", 1024), "toprak": ("ph", "forest_ground_04", 1024),
  "kumDeniz": ("ph", "sand_03", 1024), "resifZemin": ("ph", "coral_ground_02", 1024), "resifKaya": ("ph", "coral_fort_wall_02", 1024), "resifTas": ("ph", "coral_mud_01", 1024),
  "cim": ("ph", "leafy_grass", 1024), "cimKaya": ("ph", "aerial_grass_rock", 1024),
  "asfalt": ("ph", "asphalt_02", 1024), "pist": ("ph", "asphalt_pit_lane", 1024),
  "kar": ("ph", "snow_02", 1024), "karIz": ("ph", "snow_01", 1024),
  "kaya": ("ph", "rock_face_03", 1024), "kayaYosun": ("ph", "aerial_rocks_02", 1024), "kayaGri": ("ph", "rock_boulder_dry", 1024), "kayaTabaka": ("ph", "cliff_side", 1024),
  "kaleDuvar": ("ph", "medieval_blocks_03", 1024), "tasDuvar": ("ph", "castle_wall_slates", 1024), "arnavut": ("ph", "cobblestone_floor_04", 1024), "tasDoseme": ("ph", "rock_tile_floor", 512),
  "beton": ("ph", "concrete_layers_02", 1024), "betonKirli": ("ph", "concrete_wall_003", 1024), "betonZemin": ("ph", "concrete_floor_02", 1024), "siva": ("ph", "grey_plaster", 512),
  "tugla": ("ph", "red_brick_03", 1024), "tuglaEski": ("ph", "factory_brick", 1024),
  "boyaSoyuk": ("ph", "peeling_painted_wall", 1024), "boyaMavi": ("ph", "blue_plaster_weathered", 1024), "sivaYosun": ("ph", "worn_mossy_plasterwall", 1024),
  "karoDama": ("ph", "floor_tiles_06", 1024), "karoGri": ("ph", "large_floor_tiles_02", 1024),
  "ahsapEski": ("ph", "old_wood_floor", 1024), "ahsapParke": ("ph", "wood_floor_worn", 1024), "ahsapAcik": ("ph", "laminate_floor_02", 1024), "kalas": ("ph", "weathered_planks", 1024),
  "pasliMetal": ("ph", "rusty_metal_04", 512), "pas": ("ph", "rust_coarse_01", 512), "yesilMetal": ("ph", "green_metal_rust", 512), "sacKaplama": ("ph", "metal_plate", 512), "oluklu": ("ph", "corrugated_iron", 512), "kepenk": ("ph", "painted_metal_shutter", 512),
  "balikSirti": ("ph", "herringbone_parquet", 2048), "lambri": ("ph", "wooden_panels", 1024), "vernik": ("ph", "lacquered_cherry_wood", 1024), "kadife": ("ph", "velour_velvet", 512), "serit": ("ph", "rectangular_parquet", 1024), "sivaDuz": ("ph", "painted_plaster_wall", 1024), "akcaagac": ("ph", "white_maple_veneer", 1024),
  "deri": ("ph", "brown_leather", 512), "deriKirmizi": ("ph", "leather_red_02", 512), "keten": ("ph", "rough_linen", 512), "hali": ("ph", "dirty_carpet", 512), "kaucuk": ("ph", "rubber_tiles", 512),
  "kum": ("ph", "coast_sand_01", 1024), "kumDalga": ("ph", "aerial_beach_01", 1024), "cakil": ("ph", "sandy_gravel_02", 1024), "molozZemin": ("ph", "rock_ground_02", 1024),
  "camur": ("ph", "brown_mud_03", 1024), "yanik": ("ph", "burned_ground_01", 1024), "kaziToprak": ("ph", "dirt_aerial_02", 1024), "kirmiziToprak": ("ph", "red_dirt_mud_01", 1024),
  "bitum": ("ph", "bitumen", 512), "catiBeton": ("ph", "gravel_concrete_03", 512), "kabuk": ("ph", "pine_bark", 512), "kabukMese": ("ph", "bark_brown_02", 512),
  "cephe1": ("acg", "Facade018B", 1024, 12), "cephe2": ("acg", "Facade019A", 1024, 12), "cephe3": ("acg", "Facade021B", 1024, 20), "cephe4": ("acg", "Facade022C", 1024, 20), "cephe5": ("acg", "Facade023C", 1024, 20), "cephe6": ("acg", "Facade024B", 1024, 20), "cephe7": ("acg", "Facade006", 1024, 20), "cephe8": ("acg", "Facade020B", 1024, 12),
  "ip": ("acg", "Rope001", 512, .25),
  "cakilGri": ("ph", "gravel_floor_02", 1024),
  # korku mekânları (labirent, hastane)
  "duvarSiva": ("ph", "damaged_plaster", 2048), "duvarBeton": ("ph", "concrete_wall_007", 1024), "boyaYesil": ("ph", "painted_concrete", 1024), "tavanBeton": ("ph", "dirty_concrete", 1024), "zeminBeton": ("ph", "concrete_floor_damaged_01", 1024),
  "karoBeyaz": ("ph", "long_white_tiles", 1024), "karoSiyah": ("ph", "worn_tile_floor", 1024), "tuglaKirik": ("ph", "broken_brick_wall", 1024), "molozIri": ("ph", "concrete_debris", 1024), "betonDemir": ("ph", "rebar_reinforced_concrete", 1024),
  "sivaCatlak": ("ph", "cracked_concrete_wall", 1024), "sivaYama": ("ph", "worn_plaster_wall", 2048), "tavanPanel": ("acg", "OfficeCeiling001", 1024, 1.2), "izgaraPas": ("ph", "metal_grate_rusty", 512),
}
def indir(url, hedef):
    if not hedef.exists() or hedef.stat().st_size < 500: subprocess.run(["curl", "-sL", "--retry", "3", "-m", "300", "-o", str(hedef), url], check=True)
    return hedef
def ph(kim, px):
    f = json.loads(indir(f"https://api.polyhaven.com/files/{kim}", CACHE / f"ph-{kim}.json").read_text()); boy = "2k" if px > 1024 else "1k"
    renkAd = [k for k in f if re.match(r"(diff|col|albedo)", k, re.I)]
    def al(*adlar):
        for a in adlar:
            if a in f and boy in f[a]:
                u = f[a][boy].get("jpg") or f[a][boy].get("png"); return Image.open(indir(u["url"], CACHE / u["url"].split("/")[-1]))
        return None
    bilgi = json.loads(indir(f"https://api.polyhaven.com/info/{kim}", CACHE / f"phi-{kim}.json").read_text()); olcu = [round(x / 1000, 3) for x in (bilgi.get("dimensions") or [2000, 2000])[:2]]
    arm = al("arm", "ARM"); ao, pur, met = (arm.convert("RGB").split() if arm else (al("AO"), al("Rough", "rough"), al("Metal", "metal")))
    return dict(r=al("Diffuse", *renkAd), n=al("nor_gl"), ao=ao, pur=pur, met=met, e=None, olcu=olcu, yazar=", ".join(bilgi.get("authors", {})), url=f"https://polyhaven.com/a/{kim}")
def acg(kim, px, olcu):
    z = zipfile.ZipFile(indir(f"https://ambientcg.com/get?file={kim}_{'2K' if px > 1024 else '1K'}-JPG.zip", CACHE / f"{kim}-{px}.zip"))
    def al(son):
        a = [n for n in z.namelist() if n.endswith(f"_{son}.jpg")]; return Image.open(io.BytesIO(z.read(a[0]))) if a else None
    return dict(r=al("Color"), n=al("NormalGL"), ao=al("AmbientOcclusion"), pur=al("Roughness"), met=al("Metalness"), e=al("Emission"), olcu=[olcu or 2] * 2, yazar="ambientCG", url=f"https://ambientcg.com/view?id={kim}")
# Renk düzeltme: ad → (doygunluk, (k, y, m) çarpan)
RENK = {"betonDemir": (.22, (1.02, .98, .90))}
def boya(im, ad):
    if ad not in RENK: return im
    from PIL import ImageEnhance; d, t = RENK[ad]; r, g, b = ImageEnhance.Color(im.convert("RGB")).enhance(d).split(); return Image.merge("RGB", [c.point(lambda v, k=k: min(255, int(v * k))) for c, k in zip((r, g, b), t)])
def tek(im, px, bos): return Image.new("L", (px, px), bos) if im is None else im.convert("L").resize((px, px), Image.LANCZOS)
def yap(ad):
    s = TABLO[ad]; kay, kim, px = s[:3]; d = ph(kim, px) if kay == "ph" else acg(kim, px, s[3] if len(s) > 3 else None)
    if d["r"] is None or d["n"] is None: raise SystemExit(f"{ad}: harita eksik {kim}")
    boya(d["r"].convert("RGB"), ad).resize((px, px), Image.LANCZOS).save(CIK / f"{ad}-r.webp", quality=82, method=6)
    d["n"].convert("RGB").resize((px, px), Image.LANCZOS).save(CIK / f"{ad}-n.webp", quality=84, method=6)
    q = px if px <= 512 else 512 if kay == "ph" else px
    Image.merge("RGB", (tek(d["ao"], q, 255), tek(d["pur"], q, 200), tek(d["met"], q, 0))).save(CIK / f"{ad}-a.webp", quality=80, method=6)
    if d["e"] is not None: d["e"].convert("RGB").resize((px, px), Image.LANCZOS).save(CIK / f"{ad}-e.webp", quality=78, method=6)
    return ad, dict(m=d["olcu"], e=1 if d["e"] is not None else 0, px=px, kaynak=d["url"], yazar=d["yazar"])
if __name__ == "__main__":
    kj = Path(__file__).with_name("kaynak-doku.json"); K = json.loads(kj.read_text()) if kj.exists() else {}
    ist = sys.argv[1:] or [a for a in TABLO if not (CIK / f"{a}-r.webp").exists() or a not in K]
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(3) as e:
        for ad, b in e.map(yap, ist): K[ad] = b; print(ad, b["m"], sum((CIK / f"{ad}-{h}.webp").stat().st_size for h in "rnae" if (CIK / f"{ad}-{h}.webp").exists()) // 1024, "KB", flush=True)
    K = {a: K[a] for a in TABLO if a in K}; kj.write_text(json.dumps(K, ensure_ascii=False, indent=1))
    (KOK / "varlik-doku.js").write_text("// scripts/varlik/doku.py üretir. m: dokunun gerçek dünyadaki ölçüsü (metre), e: ışıma haritası var mı.\nexport const DOKU = {\n" + ",\n".join(f'  {json.dumps(a, ensure_ascii=False)}: {{ m: {json.dumps(b["m"])}, e: {b["e"]} }}' for a, b in K.items()) + "\n};\n")
    print("toplam", sum(f.stat().st_size for f in CIK.glob("*.webp")) // 1024, "KB", len(K))
