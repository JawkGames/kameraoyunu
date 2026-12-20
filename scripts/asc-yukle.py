# App Store Connect'e ekran görüntülerini yükler (GitHub Actions çalıştırır)
#   magaza/ios/0*.png  -> düzenlenebilir iOS sürümü (ios.yml gönderirken de çağırır), en-US, 6.9" iPhone ekran görüntüleri
#   magaza/ios/iap-kilit.png -> "tum_oyunlar" satın alma ürünü inceleme görüntüsü
import os, sys, glob, json, hashlib, urllib.request
sys.path.insert(0, os.path.dirname(__file__))
from asc import istek

APP_ID = "6843907287"
IAP_ID = "6843909003"
KAT = os.path.join(os.path.dirname(__file__), "..", "magaza", "ios")

def yukle(tur, iliski, iliski_tur, iliski_id, dosya):
    veri = open(dosya, "rb").read()
    rez = istek("POST", "/v1/" + tur, {"data": {"type": tur, "attributes": {"fileName": os.path.basename(dosya), "fileSize": len(veri)},
               "relationships": {iliski: {"data": {"type": iliski_tur, "id": iliski_id}}}}})["data"]
    for op in rez["attributes"]["uploadOperations"]:
        parca = veri[op["offset"]: op["offset"] + op["length"]]
        r = urllib.request.Request(op["url"], method=op["method"], data=parca, headers={h["name"]: h["value"] for h in op["requestHeaders"]})
        urllib.request.urlopen(r).read()
    istek("PATCH", f"/v1/{tur}/{rez['id']}", {"data": {"type": tur, "id": rez["id"],
          "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(veri).hexdigest()}}})
    print("yüklendi:", os.path.basename(dosya))

def gorseller(surum_id, iap=False):
    "magaza/ios/0*.png -> verilen sürümün en-US 6.9\" iPhone ekran görüntüleri (eskiler silinir); iap=True ise satın alma görüntüsü de"
    yerel = next(l for l in istek("GET", f"/v1/appStoreVersions/{surum_id}/appStoreVersionLocalizations")["data"] if l["attributes"]["locale"] == "en-US")
    setler = istek("GET", f"/v1/appStoreVersionLocalizations/{yerel['id']}/appScreenshotSets")["data"]
    set_ = next((s for s in setler if s["attributes"]["screenshotDisplayType"] == "APP_IPHONE_67"), None)
    if set_:      # eskileri sil, yenileri sırayla yükle
        for g in istek("GET", f"/v1/appScreenshotSets/{set_['id']}/appScreenshots")["data"]:
            istek("DELETE", f"/v1/appScreenshots/{g['id']}")
    else:
        set_ = istek("POST", "/v1/appScreenshotSets", {"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": "APP_IPHONE_67"},
               "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": yerel["id"]}}}}})["data"]
    for f in sorted(glob.glob(os.path.join(KAT, "0*.png"))):
        yukle("appScreenshots", "appScreenshotSet", "appScreenshotSets", set_["id"], f)
    # Satın alma ürünü inceleme görüntüsü
    dosya = os.path.join(KAT, "iap-kilit.png")
    if iap and os.path.exists(dosya):
        yukle("inAppPurchaseAppStoreReviewScreenshots", "inAppPurchaseV2", "inAppPurchases", IAP_ID, dosya)

def aciklama(surum_id):
    "magaza/ios-aciklama.json -> sürümün açıklaması (dil kodu en-US, tr ...; dosyada olmayan diller olduğu gibi kalır)"
    metin = json.load(open(os.path.join(KAT, "..", "ios-aciklama.json"), encoding="utf-8"))
    for l in istek("GET", f"/v1/appStoreVersions/{surum_id}/appStoreVersionLocalizations?limit=50")["data"]:
        dil = l["attributes"]["locale"]; m = metin.get(dil) or metin.get(dil.split("-")[0])
        if not m: print("açıklama dosyada yok, eski kaldı:", dil); continue
        istek("PATCH", f"/v1/appStoreVersionLocalizations/{l['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": l["id"], "attributes": {"description": m}}})
        print("açıklama güncellendi:", dil)

if __name__ == "__main__":      # elle (magaza-ios.yml): düzenlenebilir sürüme yükle
    surumler = istek("GET", f"/v1/apps/{APP_ID}/appStoreVersions?filter[platform]=IOS&limit=5")["data"]
    surum = next(s for s in surumler if s["attributes"]["appStoreState"] in ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED"))
    gorseller(surum["id"], iap=True)
    print("bitti")
