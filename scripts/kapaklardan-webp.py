"""Generate 420x280 menu art and an indexed 3×3 gallery from authorized contact sheets.

Usage: python scripts/kapaklardan-webp.py <directory containing a.png … m.png> <catalog JSON>
The catalog is the browser QA inventory (scripts/qa-portfoy.py --ids '').
Pillow is only used to crop/re-encode finished illustrations.
"""
import html
import json
from pathlib import Path
import sys
from PIL import Image, ImageOps

A = {
    "a": "sovalye karanliklabirent terkedilmishastane aglasalinis helikurtarma yamac limanvinci ayirmahatti cephebakimi",
    "b": "fenernobeti denizalti sorf tekne kano yuzme ay uzay balon",
    "c": "araba motor gokart taksi park tank itfaiye gazete tren",
    "d": "kosu kus kayak ipcambazi tirmanis ucurtma ziplama saklambac yilan",
    "e": "vurus kaleci boks kungfu bowling hokey kirma ip dans",
    "f": "pitservisi kepce cim sumo kule pence hafiza duvar durkalk",
    "g": "dusman davul kovboy okcu karanliklabirent2 terkedilmishastane2 araba2 bowling2 kosu2",
    "h": "motor2 gokart2 park2 kepce2 cim2 sumo2 tren2 ay2 balon2",
    "i": "denizalti2 sorf2 kano2 yuzme2 kayak2 ip2 tirmanis2 ucurtma2 ziplama2",
    "j": "dans2 hafiza2 hokey2 kule2 pence2 yilan2 dusman2 durkalk2 uzay2",
    "k": "aglasalinis2 helikurtarma2 yamac2 limanvinci2 ayirmahatti2 cephebakimi2 fenernobeti2 pitservisi2 boks-alternatif",
}
REPLACEMENTS = {
    "l": "tekne hokey hokey2 hafiza hafiza2 - - kano2 tren2",
    "m": "tren okcu dusman dusman2 ziplama ziplama2 - - -",
}
THEMES = ["Kale, korku ve kurtarma","Deniz, gökyüzü ve uzay","Yol ve araçlar",
          "Açık hava ve denge","Spor ve hareket","Atölye ve endüstri","Refleks ve düellolar",
          "İkili araç yarışları","İkili doğa ve su","İkili stüdyo ve parkur","İkili görevler"]

root = Path(__file__).resolve().parent.parent
sheets = Path(sys.argv[1])
modes = {v["id"]:v for v in json.loads(Path(sys.argv[2]).read_text()) if v["menu"] and not v["gizli"]}
if set(x for s in A.values() for x in s.split()) != set(modes)|{"boks-alternatif"}:
    raise ValueError("3×3 eşlemesi güncel oyun kataloğuyla eşleşmiyor.")

folder = root/"assets/ui/kapak-foto"
folder.mkdir(parents=True, exist_ok=True)
tiles = {}
for sheet, cells in (A|REPLACEMENTS).items():
    source = sheets/(sheet+".png")
    if sheet in REPLACEMENTS and not source.is_file():
        continue
    with Image.open(source) as image:
        w,h=image.size
        for i,id in enumerate(cells.split()):
            if id=="-":continue
            y,x=divmod(i,3)
            x0,x1=round(w*x/3),round(w*(x+1)/3)
            y0,y1=round(h*y/3),round(h*(y+1)/3)
            crop=image.crop((x0+5,y0+5,x1-5,y1-5)).convert("RGB")
            tiles[id]=ImageOps.fit(crop,(420,280),Image.Resampling.LANCZOS)
konum = {}
for sheet, cells in A.items():
    atlas = Image.new("RGB", (1260,840))
    for i,id in enumerate(cells.split()):
        y,x=divmod(i,3)
        atlas.paste(tiles[id], (x*420,y*280))
        if id in modes: konum[id] = [sheet,x,y]
    atlas.save(folder/(sheet+".webp"),"WEBP",quality=82,method=6)
(root/"assets/ui/kapak-foto-listesi.js").write_text(
    "// Her kartın kendi 3×3 WebP sayfası ve hücresi.\n"
    "export const fotoKapakKonumlari = "+json.dumps(konum,ensure_ascii=False,separators=(",",":"))+";\n",encoding="utf8")
top='''<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Kamera Oyunu | Kapak Albümü</title><style>
:root{color-scheme:dark;background:#111719;color:#e5eceb;font:16px system-ui,sans-serif}body{max-width:1200px;margin:auto;padding:24px 14px}header{padding-bottom:10px;border-bottom:1px solid #3a5353}h1{line-height:1.1}p{color:#b2c4c1}a{color:#a7e0d5}section{margin:30px 0 48px}h2{font-size:1.1rem}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}figure{margin:0;background:#192325;overflow:hidden;border-radius:8px}img{width:100%;height:auto;display:block}figcaption{padding:6px;line-height:1.2;font-size:clamp(.56rem,1.5vw,.94rem)}small{opacity:.72}
</style><header><a href="./index.html">← Oyunun menüsü</a><h1>Kamera Oyunu · Kapak Albümü</h1><p>57 tek kişilik ve 41 çift kişilik kart için ayrı sahne illüstrasyonları. Her sayfada 3×3 görsel. Bunlar oyun içi ekran görüntüsü değil, sahnelerden üretilen kapaklardır.</p></header>'''
pages = [top]
for theme, (sheet, ids) in zip(THEMES,A.items()):
    pages += [f'<section><h2>{html.escape(theme)} · <a href="assets/ui/kapak-foto/{sheet}.webp">3×3 sayfayı aç</a></h2>',
              f'<img loading="lazy" decoding="async" width="1260" height="840" src="assets/ui/kapak-foto/{sheet}.webp" alt="{html.escape(theme)}: sırayla dokuz kapak"><div class="grid">']
    for id in ids.split():
        v=modes.get(id,{"ad":"Boks (alternatif kapak)","iki":False})
        caption=html.escape(v["ad"])
        label=" · 2 kişilik" if v["iki"] else ""
        pages += [f'<figure><figcaption>{caption}<small>{label}</small></figcaption></figure>']
    pages += ['</div></section>']
(root/"kapaklar.html").write_text("\n".join(pages),encoding="utf8")
print(f"{len(modes)} oyun; {len(list(folder.glob('*.webp')))} dosya; {sum(x.stat().st_size for x in folder.glob('*.webp')):,} bayt")
