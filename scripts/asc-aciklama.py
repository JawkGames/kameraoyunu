# Mağaza açıklamasını (magaza/ios-aciklama.json) en yeni iOS sürümüne yazar (GitHub Actions, aciklama-ios.yml).
# Sürüm Apple'da inceleme bekliyorsa: incelemeden geri çekilir, açıklama yazılır, aynı derlemeyle hemen yeniden incelemeye gönderilir.
import os, sys, time, importlib.util
sys.path.insert(0, os.path.dirname(__file__))
from asc import istek

def yukle(ad, dosya):
    sp = importlib.util.spec_from_file_location(ad, os.path.join(os.path.dirname(__file__), dosya)); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
G, Y = yukle("asc_gonder", "asc-gonder.py"), yukle("asc_yukle", "asc-yukle.py")

s = G.surumler()[0]; ad = s["attributes"]["versionString"]; G.log("sürüm", ad, G.durum(s))
geri = False
if G.durum(s) in ("WAITING_FOR_REVIEW", "READY_FOR_REVIEW", "IN_REVIEW"):
    for rs in istek("GET", f"/v1/reviewSubmissions?filter[app]={G.APP_ID}&filter[platform]=IOS&limit=10")["data"]:
        if rs["attributes"]["state"] in ("WAITING_FOR_REVIEW", "IN_REVIEW", "UNRESOLVED_ISSUES"):
            istek("PATCH", f"/v1/reviewSubmissions/{rs['id']}", {"data": {"type": "reviewSubmissions", "id": rs["id"], "attributes": {"canceled": True}}})
            G.log("incelemeden geri çekildi:", rs["id"]); geri = True
    for i in range(40):      # düzenlenebilir olana kadar (en çok ~10 dk)
        time.sleep(15); s = next(x for x in G.surumler() if x["id"] == s["id"]); G.log("durum", G.durum(s))
        if G.durum(s) in G.DUZENLENIR: break
    else: G.log("::error::Sürüm düzenlenebilir olmadı"); sys.exit(1)
elif G.durum(s) not in G.DUZENLENIR:
    G.log(f"::error::{ad} sürümü {G.durum(s)}: açıklama değiştirilemez"); sys.exit(1)
Y.aciklama(s["id"])
if geri:
    for i in range(20):      # eski inceleme kaydı kapanmadan yenisi açılamayabilir
        try: G.incelemeye_gonder(s); break
        except SystemExit: time.sleep(30)
    G.log(f"GÖNDERİLDİ: {ad} yeni açıklamayla yeniden App Store incelemesinde")
print("bitti")
