"""Kamera Oyunu gerçek WebGL portföy smoke; Playwright Python + Chromium ister.

Normal menu girişleri: --menu taksi,gokart (kamera yoksa Devam ve klavye).
Deterministik sahne kontrolü: --ids all. --revision HEAD önceki sürümü dosyalardan okur.
Destek: --out /tmp/kamera-qa [--capture] [--chromium /path/to/browser] --quality 2.
Üretim kodu test kancası veya Playwright bağımlılığı içermez.
"""
import argparse
import base64
import functools
import http.server
import json
from pathlib import Path
import subprocess
import threading
from urllib.parse import unquote, urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PARSER = argparse.ArgumentParser(description=__doc__)
PARSER.add_argument("--ids", default="all")
PARSER.add_argument("--menu", default="")
PARSER.add_argument("--tour", default="",
    help="Menüden gerçek geri sayım, kare ve ses denetimi yapılacak oyun kimlikleri")
PARSER.add_argument("--viewport", default="804x452", help="Oyun penceresi (ör. 844x390)")
PARSER.add_argument("--phone", action="store_true", help="Dokunmatik mobil Chrome taklidi; fiziksel cihaz değildir")
PARSER.add_argument("--quality", type=int, choices=range(4), default=2)
PARSER.add_argument("--out", type=Path, default=Path("/tmp/kamera-qa"))
PARSER.add_argument("--chromium")
PARSER.add_argument("--revision")
PARSER.add_argument("--capture", action="store_true")
PARSER.add_argument("--gallery", action="store_true", help="Kartsız yatay kare: gerçek sahnenin aktif görünümü")
PARSER.add_argument("--include-hidden", action="store_true")
PARSER.add_argument("--batch", type=int, default=6)
PARSER.add_argument("--scale", type=int, default=1)
ARGS = PARSER.parse_args()
ARGS.out.mkdir(parents=True, exist_ok=True)
try:
    VIEW_W,VIEW_H=map(int,ARGS.viewport.lower().split("x"))
    if min(VIEW_W,VIEW_H)<280: raise ValueError()
except ValueError:
    PARSER.error("--viewport genişlikxyükseklik olmalı (her iki kenar en az 280)")
MODULE = ROOT / "node_modules/three/build/three.module.min.js"
if not MODULE.is_file():
    PARSER.error("Three.js modülü eksik (npm ci).")

HOOK = r"""
window.portfoyListe = () => TUM_OYUNLAR.map(o=>({id:o.id,ad:t(o.ad),iki:!!o.ikiKisi,gizli:!!o.gizli,
  menu:OYUNLAR.includes(o)}));
window.portfoyDurum=()=>({id:aktif?.id,durum,kalite,bolT,duk:!!durdu(),
  fog:sahne.fog?.color?.getHexString(),gunes:gunes.color.getHexString(),version:SURUM,
  kuvvet:rendererStats(),kamera:kamera.position.toArray()});
window.portfoySes=()=>({kip:sesModu,ctx:sesCtx?.state,ortam:Object.keys(sesDonguler).filter(x=>x.startsWith("gerilim")),
  bekle:geriSayT,aktif:aktif?.id,oyun:durum,puan:[$("skor")?.textContent,$("elmas")?.textContent]});
function rendererStats(){const r=cizer.info;return {calls:r.render.calls,triangles:r.render.triangles,textures:r.memory.textures};}
window.portfoyBaslangic=()=>{geriSayT=0;geriSayYaz("");if (durum==="oyun"){durumYaz("");ipucuT=0;}};
window.portfoyCiz=(id,kapak=false,save=false)=>{
  const o=TUM_OYUNLAR.find(o=>o.id===id);
  if(!o) throw Error("Bilinmeyen oyun: "+id);
  let rnd=0xA53F9D2D;
  const eski=Math.random;Math.random=()=>((rnd=(Math.imul(1664525,rnd)+1013904223)>>>0)/4294967296);
  try{
    modGec(o);durum="oyun";geriSayT=0;
    const dt=1/60;
    if(kapak && o.onizle) o.onizle();
    const n=kapak?8:80;
    for(let k=0;k<n;k++){
      zaman+=dt;
      if(o.yerlesik) {if(!kapak)oyunGuncelle(dt);}
      else if(kapak) o.bekle?.(dt);
      else o.guncelle?.(dt);
      if(ikiTakipIstek) ikiKamGuncelle(ikiTakipIstek,dt,.4,innerWidth,innerHeight);
    }
    if(o.yerlesik) dinoGuncelle(0.016);
    durusUygula();elmasCiz();parGuncelle(dt,0);
    kamPoz.copy(hPoz);kamBak.copy(hBak);kamera.position.copy(kamPoz);kamera.lookAt(kamBak);
    kamera.fov=hFov;kamera.updateProjectionMatrix();sahne.updateMatrixWorld(true);
    // Bölünmüş ekran iki ayrı render çağrısı yapıyor; son yarının değil tüm karenin toplamını ölç.
    const once=cizer.info.autoReset;cizer.info.autoReset=false;cizer.info.reset();
    try {
      if(kapak){
        // Galeri için de iki oyuncunun sahnesi doğru kadrajdan üretilir.
        boyutla();
        if(ikiTakipIstek) ekranCiz(dt,1);
        else kameraCiz(kamera);
      } else ekranCiz(dt,1);
      const bilgi=portfoyDurum();
      return {...bilgi,png:save?tuval.toDataURL("image/webp",.87):null};
    } finally {cizer.info.autoReset=once;}
  }finally{Math.random=eski;durum="menu";isaretci.basili=false;ikiTakipIstek=null;}
};
"""
if ARGS.revision:
    subprocess.run(["git", "rev-parse", "--verify", ARGS.revision+"^{commit}"], check=True, cwd=ROOT, stdout=subprocess.DEVNULL)
    archive = subprocess.check_output(["git", "ls-tree", "-r", "--name-only", ARGS.revision], cwd=ROOT).decode().splitlines()
    archived = set(archive)
else:
    archived = set()

class Serve(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        name = unquote(urlsplit(self.path).path).lstrip("/") or "index.html"
        if name == "index.html" or (ARGS.revision and name in archived):
            data = (subprocess.check_output(["git","show",ARGS.revision+":"+name],cwd=ROOT)
                    if ARGS.revision else (ROOT/name).read_bytes())
            if name == "index.html":
                tail = b"requestAnimationFrame(dongu);\n</script>\n</body>"
                if data.count(tail) != 1:
                    self.send_error(500, "Oyunun son modül etiketi değişmiş"); return
                data = data.replace(tail, HOOK.encode()+b"\n"+tail)
            self.send_response(200)
            self.send_header("Content-Type",self.guess_type(name))
            self.send_header("Content-Length",str(len(data)))
            self.end_headers()
            self.wfile.write(data)
            return
        try:
            super().do_GET()
        except (BrokenPipeError, ConnectionResetError):
            pass
    def log_message(self,*_): pass

server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Serve,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
HOME=f"http://127.0.0.1:{server.server_port}/?ikonCek&kalite={ARGS.quality}"
FLAGS=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--disable-dev-shm-usage"]
if ARGS.chromium: FLAGS.append("--no-sandbox")
FIXTURE={"igDil":"tr","ig_cocuk1":"zipir","ig_cocuk2":"poncik","ig_dogum":"1991","ig_guvenlik":"1",
         "ig_zSec":"1","ig_ilk":"1","ig_tum":"1","ig_ses":"0","ig_muzik":"0","ig_grafik":str(ARGS.quality)}
rows=[]
def save_rows():
    (ARGS.out/"sonuc.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding="utf-8")
def new_page(browser, menu_mode=1, unlocked=(), aud=False):
    w,h=(VIEW_W,VIEW_H) if not ARGS.gallery else (384,216)
    c=browser.new_context(viewport={"width":w,"height":h},device_scale_factor=ARGS.scale,locale="tr-TR",
                          has_touch=ARGS.phone,is_mobile=ARGS.phone)
    prefs={**FIXTURE, "ig_mod":str(menu_mode), **{"ig_acik_"+i:"1860000000000" for i in unlocked}}
    if aud: prefs.update({"ig_audio_mode":"all","ig_ses":"1","ig_muzik":"1"})
    c.add_init_script(f"const prefs={json.dumps(prefs)};for(const [k,v] of Object.entries(prefs))localStorage.setItem(k,v);")
    page=c.new_page(); errors=[]; missing=[]; toplam=[]; ag=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("console",lambda m:errors.append(m.text) if ("Shader Error" in m.text or "GL_INVALID" in m.text) else (toplam.append(m.text) if m.type in ("error","warning") else None))
    page.on("requestfailed",lambda r:ag.append([r.url,r.failure]))
    page.on("response",lambda r:missing.append(r.url) if (r.status>=400 and r.url.startswith("http://127.0.0.1")) else None)
    page.route("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js",
               lambda r:r.fulfill(path=str(MODULE),content_type="application/javascript",headers={"Access-Control-Allow-Origin":"*"}))
    page.route("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/vision_bundle.mjs",
               lambda r:r.fulfill(path=str(ROOT/"node_modules/@mediapipe/tasks-vision/vision_bundle.mjs"),content_type="application/javascript",headers={"Access-Control-Allow-Origin":"*"}))
    page.goto(HOME,wait_until="domcontentloaded",timeout=35000)
    try:
        page.wait_for_function("typeof window.portfoyListe === 'function' && document.querySelector('.oyunKart')",timeout=100000,polling=250)
    except Exception as e:
        raise RuntimeError(f"Modül kurulamadı: {errors}; kaynaklar: {missing}; konsol: {toplam[-8:]}; ağ: {ag[-8:]}") from e
    # İlk kullanıcı ekranının açılması yukarıdaki DOM ve modül ile doğrulandı;
    # headless Chromium yazılım çizicide kaplamanın animasyon beklemesini atla.
    page.evaluate("document.getElementById('yukleme')?.remove()")
    return c,page,errors,missing
def clean(e):
    return list(dict.fromkeys(e))
try:
    with sync_playwright() as p:
        flags={"args":FLAGS}
        if ARGS.chromium: flags["executable_path"]=ARGS.chromium
        browser=p.chromium.launch(**flags)
        ctx,page,errors,missing=new_page(browser)
        all_modes=page.evaluate("portfoyListe()")
        (ARGS.out/"modlar.json").write_text(json.dumps(all_modes,ensure_ascii=False,indent=2),encoding="utf-8")
        if ARGS.ids=="all":
            ids=[x["id"] for x in all_modes if ARGS.include_hidden or (x["menu"] and not x["gizli"])]
        else:
            ids=[x.strip() for x in ARGS.ids.split(",") if x.strip()]
        if not ids: ctx.close()
        for j in range(0,len(ids),ARGS.batch):
            if j: ctx,page,errors,missing=new_page(browser)
            for id in ids[j:j+ARGS.batch]:
                errors.clear(); missing.clear()
                try:
                    info=page.evaluate("([id,c,g])=>window.portfoyCiz(id,g,c)",[id,ARGS.capture or ARGS.gallery,ARGS.gallery])
                    png=info.pop("png")
                    if png:
                        kind,data=png.split(",",1)
                        suffix=".webp" if "webp" in kind else ".png"
                        (ARGS.out/(id+suffix)).write_bytes(base64.b64decode(data))
                    ok=not errors and not missing and info["kuvvet"]["calls"]>0 and info["kuvvet"]["triangles"]>0
                    row={"mode":id,"kind":"scene","passed":ok,"errors":clean(errors),"missing":clean(missing),**info}
                except Exception as e:
                    row={"mode":id,"kind":"scene","passed":False,"errors":clean([str(e)]+errors),"missing":clean(missing)}
                rows.append(row);save_rows()
                print(row,flush=True)
            ctx.close()
        for id in [x.strip() for x in ARGS.menu.split(",") if x.strip()]:
            mode=next(x for x in all_modes if x["id"]==id)
            layout=2 if mode["iki"] else 1
            ctx,page,errors,missing=new_page(browser,layout,[id])
            try:
                button=page.locator("#kartlar .oyunKart:visible").filter(has=page.get_by_text(mode["ad"],exact=True)).first
                button.click(timeout=20000)
                page.locator("#devam").click(timeout=20000)
                page.wait_for_function("id=>oyunBilgi().oyun===id && oyunBilgi().durum==='oyun'",arg=id,timeout=20000)
                page.evaluate("portfoyBaslangic()")
                page.keyboard.down("ArrowUp"); page.wait_for_timeout(650); page.keyboard.up("ArrowUp")
                info=page.evaluate("portfoyDurum()")
                if ARGS.capture: page.screenshot(path=ARGS.out/("menu-"+id+".png"),timeout=26000)
                page.locator("#ev").click(timeout=16000)
                if page.locator("#ckEvetB").is_visible():
                    page.locator("#ckEvetB").click(timeout=16000)
                page.locator("#hub").wait_for(state="visible",timeout=16000)
                row={"mode":id,"kind":"menu","passed":not errors and not missing,"errors":clean(errors),"missing":clean(missing),**info}
            except Exception as e:
                row={"mode":id,"kind":"menu","passed":False,"errors":clean([str(e)]+errors),"missing":clean(missing)}
            rows.append(row);save_rows();print(row,flush=True);ctx.close()
        for id in [x.strip() for x in ARGS.tour.split(",") if x.strip()]:
            mode=next(x for x in all_modes if x["id"]==id)
            ctx,page,errors,missing=new_page(browser,2 if mode["iki"] else 1,[id],aud=True)
            try:
                card=page.locator(f'#kartlar .oyunKart[data-oyun="{id}"]:visible')
                assert card.locator(".yeniGorevRozeti").inner_text().strip(), "Yeni görev etiketi boş"
                card.click(timeout=20000)
                if ARGS.phone:
                    page.wait_for_function("()=>document.fullscreenElement || document.getElementById('kilitDugme').getBoundingClientRect().width || document.querySelector('#devam')",timeout=20000)
                    lib=page.locator("#kilitDugme")
                    if lib.is_visible(): lib.click(timeout=12000)
                page.locator("#devam").click(timeout=20000)
                page.wait_for_function("id=>{const d=portfoySes();return d.aktif===id && d.oyun==='oyun' && d.bekle<=0 && d.ortam.length===1}",arg=id,timeout=50000,polling=180)
                started=page.evaluate("portfoySes()")
                if ARGS.phone:
                    page.touchscreen.tap(VIEW_W//2,VIEW_H//2)
                else:
                    page.keyboard.down("ArrowRight");page.wait_for_timeout(350);page.keyboard.up("ArrowRight")
                page.wait_for_timeout(300)
                info=page.evaluate("portfoyDurum()")
                if mode["iki"] and id not in {"limanvinci2","ayirmahatti2"}: assert info["bolT"]>.1,"2P bölünmüş görünüm açılmadı"
                page.locator("#sesBtn").click(timeout=20000)
                assert page.evaluate("portfoySes().kip")=="effects","ilk dokunuş efektleri açık bırakmadı"
                page.locator("#sesBtn").click(timeout=20000)
                page.wait_for_function("portfoySes().ortam.length===0 && portfoySes().kip==='mute'",timeout=20000)
                page.locator("#sesBtn").click(timeout=20000)
                page.wait_for_function("portfoySes().ortam.length===1 && portfoySes().kip==='all'",timeout=25000)
                if ARGS.capture: page.screenshot(path=ARGS.out/("tur-"+id+".png"),timeout=26000)
                page.locator("#ev").click(timeout=16000)
                yes=page.locator("#ckEvetB")
                if yes.is_visible(): yes.click(timeout=16000)
                page.locator("#hub").wait_for(state="visible",timeout=16000)
                page.wait_for_function("portfoySes().ortam.length===0",timeout=16000)
                row={"mode":id,"kind":"tour","passed":not errors and not missing,"errors":clean(errors),"missing":clean(missing),"ambient":started["ortam"],**info}
            except Exception as e:
                row={"mode":id,"kind":"tour","passed":False,"errors":clean([str(e)]+errors),"missing":clean(missing)}
            rows.append(row);save_rows();print(row,flush=True);ctx.close()
        browser.close()
finally:
    server.shutdown()
fail=[r["mode"] for r in rows if not r["passed"]]
print(f"{len(rows)-len(fail)}/{len(rows)} kontrol geçti. Başarısız: {fail}. Fiziksel kamera/FPS testi değil.",flush=True)
raise SystemExit(bool(fail))
