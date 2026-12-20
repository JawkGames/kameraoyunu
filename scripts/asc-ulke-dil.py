# App Store ülke ve dil ayarları (GitHub Actions, ulke-dil-ios.yml).
#   python scripts/asc-ulke-dil.py ulke  -> uygulamayı ve "tüm oyunlar" satın almasını Çin anakarası (CHN) dışındaki tüm ülkelerde açar,
#                                            hangi dillerin sayfası olduğunu yazdırır. İncelemedeki sürümü etkilemez.
# CHN dışarıda: Çin'de oyun satmak için devletin oyun lisansı (ISBN / GRN) gerekir, olmadan Apple reddeder.
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from asc import istek

APP_ID, IAP_ID = "6843907287", "6843909003"
HARIC = {"CHN"}
def log(*a): print(*a, file=sys.stderr, flush=True)

def hepsi(yol):
    v, y = [], yol
    while y:
        r = istek("GET", y)
        v += r["data"]; y = (r.get("links") or {}).get("next", "").replace("https://api.appstoreconnect.apple.com", "") or None
    return v

def ulkeler():
    return [t["id"] for t in hepsi("/v1/territories?limit=200")]

def uygulama_ulke(tum):
    av = istek("GET", f"/v1/apps/{APP_ID}/appAvailabilityV2", dur=False)
    hedef = [t for t in tum if t not in HARIC]
    if not av or not av.get("data"):
        loc = [{"type": "territoryAvailabilities", "id": f"${{t{i}}}", "attributes": {"available": True}, "relationships": {"territory": {"data": {"type": "territories", "id": t}}}} for i, t in enumerate(hedef)]
        istek("POST", "/v2/appAvailabilities", {"data": {"type": "appAvailabilities", "attributes": {"availableInNewTerritories": True},
            "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}, "territoryAvailabilities": {"data": [{"type": "territoryAvailabilities", "id": x["id"]} for x in loc]}}}, "included": loc})
        log("uygulama: erişilebilirlik yeni kuruldu,", len(hedef), "ülke"); return
    av = av["data"]; log("uygulama: yeni ülkelerde otomatik =", av["attributes"].get("availableInNewTerritories"))
    ta = hepsi(f"/v2/appAvailabilities/{av['id']}/territoryAvailabilities?limit=200&include=territory")
    acik = [x for x in ta if x["attributes"].get("available")]
    log(f"uygulama: önce {len(acik)}/{len(ta)} ülkede açık")
    ac, hata = 0, []
    for x in ta:
        t = x["relationships"]["territory"]["data"]["id"]
        if x["attributes"].get("available") or t in HARIC: continue
        r = istek("PATCH", f"/v1/territoryAvailabilities/{x['id']}", {"data": {"type": "territoryAvailabilities", "id": x["id"], "attributes": {"available": True}}}, dur=False)
        if r is None: hata.append(t)
        else: ac += 1
    log(f"uygulama: {ac} ülke yeni açıldı, açılamayan: {hata or 'yok'}")
    for x in ta:
        cs = x["attributes"].get("contentStatuses") or []
        if any(c != "AVAILABLE" for c in cs): log("  durum", x["relationships"]["territory"]["data"]["id"], cs)

def iap_ulke(tum):
    hedef = [t for t in tum if t not in HARIC]
    r = istek("GET", f"/v2/inAppPurchases/{IAP_ID}/inAppPurchaseAvailability?include=availableTerritories&limit[availableTerritories]=50", dur=False)
    if r and r.get("data"):
        once = hepsi(f"/v1/inAppPurchaseAvailabilities/{r['data']['id']}/availableTerritories?limit=200")
        log(f"satın alma: önce {len(once)} ülkede açık")
    istek("POST", "/v1/inAppPurchaseAvailabilities", {"data": {"type": "inAppPurchaseAvailabilities", "attributes": {"availableInNewTerritories": True},
        "relationships": {"inAppPurchase": {"data": {"type": "inAppPurchases", "id": IAP_ID}},
                          "availableTerritories": {"data": [{"type": "territories", "id": t} for t in hedef]}}}})
    log(f"satın alma: {len(hedef)} ülkede açık")

def diller():
    v = istek("GET", f"/v1/apps/{APP_ID}/appStoreVersions?filter[platform]=IOS&limit=5")["data"]
    for s in v:
        loc = [l["attributes"]["locale"] for l in istek("GET", f"/v1/appStoreVersions/{s['id']}/appStoreVersionLocalizations?limit=50")["data"]]
        log("sürüm", s["attributes"]["versionString"], s["attributes"].get("appStoreState"), "diller:", loc)
    for ai in istek("GET", f"/v1/apps/{APP_ID}/appInfos")["data"]:
        loc = [l["attributes"]["locale"] for l in istek("GET", f"/v1/appInfos/{ai['id']}/appInfoLocalizations?limit=50")["data"]]
        log("uygulama bilgisi", ai["attributes"].get("appStoreState") or ai["attributes"].get("state"), "diller:", loc)

if __name__ == "__main__":
    if sys.argv[1] == "ulke":
        tum = ulkeler(); log("Apple ülke sayısı:", len(tum))
        uygulama_ulke(tum); iap_ulke(tum); diller()
    print("bitti")
