# App Store'a yayın için gönderim (GitHub Actions çalıştırır, ios.yml)
#   python scripts/asc-gonder.py surum            -> düzenlenebilir App Store sürümünü bulur; yoksa (son sürüm yayında) yeni sürüm açar (1.0 -> 1.1).
#                                                   Sürüm numarasını yazdırır; derleme MARKETING_VERSION olarak bunu kullanır.
#   python scripts/asc-gonder.py gonder <surum> <derleme_no>
#                                                -> derlemenin işlenmesini bekler, sürüme bağlar, onaydan sonra kendiliğinden yayına alır
#                                                   (AFTER_APPROVAL) ve incelemeye gönderir (TestFlight değil).
import os, sys, time
sys.path.insert(0, os.path.dirname(__file__))
from asc import istek

APP_ID = "6843907287"
IAP_ID = "6843909003"
DUZENLENIR = ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED", "INVALID_BINARY")
BEKLIYOR = ("WAITING_FOR_REVIEW", "IN_REVIEW", "PENDING_DEVELOPER_RELEASE", "PROCESSING_FOR_APP_STORE", "PENDING_APPLE_RELEASE", "READY_FOR_REVIEW")
YENILIK = {"tr": "Hata düzeltmeleri ve iyileştirmeler.", "en": "Bug fixes and improvements."}

def log(*a): sys.stdout.flush(); print(*a, file=sys.stderr, flush=True)

def surumler():
    v = istek("GET", f"/v1/apps/{APP_ID}/appStoreVersions?filter[platform]=IOS&limit=20")["data"]
    return sorted(v, key=lambda s: s["attributes"].get("createdDate") or "", reverse=True)

def durum(s): return s["attributes"].get("appStoreState") or s["attributes"].get("appVersionState")

def artir(v):
    p = [int(x) for x in v.split(".")] + [0]
    return f"{p[0]}.{p[1] + 1}"

def surum_bul():
    v = surumler()
    for s in v: log("sürüm", s["attributes"]["versionString"], durum(s))
    for s in v:
        if durum(s) in DUZENLENIR: return s
    if v and durum(v[0]) in BEKLIYOR:
        log(f"::error::{v[0]['attributes']['versionString']} sürümü şu an Apple'da ({durum(v[0])}). Yeni sürüm gönderilemez; önce o bitmeli.")
        sys.exit(1)
    yeni = artir(v[0]["attributes"]["versionString"]) if v else "1.0"
    s = istek("POST", "/v1/appStoreVersions", {"data": {"type": "appStoreVersions",
        "attributes": {"platform": "IOS", "versionString": yeni, "releaseType": "AFTER_APPROVAL"},
        "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}}})["data"]
    log("yeni sürüm açıldı:", yeni)
    for l in istek("GET", f"/v1/appStoreVersions/{s['id']}/appStoreVersionLocalizations?limit=50")["data"]:
        dil = l["attributes"]["locale"].split("-")[0]
        istek("PATCH", f"/v1/appStoreVersionLocalizations/{l['id']}", {"data": {"type": "appStoreVersionLocalizations", "id": l["id"],
              "attributes": {"whatsNew": YENILIK.get(dil, YENILIK["en"])}}}, dur=False)
    return s

def gonder(surum_no, derleme_no):
    s = next((x for x in surumler() if x["attributes"]["versionString"] == surum_no and durum(x) in DUZENLENIR), None)
    if not s: log(f"::error::{surum_no} düzenlenebilir sürüm bulunamadı"); sys.exit(1)
    # 1) Derleme Apple'da işlenene kadar bekle (en çok 75 dk)
    derleme = None
    for i in range(90):
        b = istek("GET", f"/v1/builds?filter[app]={APP_ID}&filter[version]={derleme_no}&filter[preReleaseVersion.version]={surum_no}&limit=1", dur=False)
        b = (b or {}).get("data") or []
        if b:
            ds = b[0]["attributes"]["processingState"]; log("derleme", derleme_no, ds)
            if ds == "VALID": derleme = b[0]; break
            if ds in ("FAILED", "INVALID"): log("::error::Apple derlemeyi reddetti:", ds); sys.exit(1)
        else: log("derleme henüz görünmüyor", derleme_no)
        time.sleep(50)
    if not derleme: log("::error::Derleme 75 dk içinde işlenmedi"); sys.exit(1)
    # 2) Derlemeyi sürüme bağla, onaydan sonra kendiliğinden yayına alınsın
    istek("PATCH", f"/v1/appStoreVersions/{s['id']}/relationships/build", {"data": {"type": "builds", "id": derleme["id"]}})
    istek("PATCH", f"/v1/appStoreVersions/{s['id']}", {"data": {"type": "appStoreVersions", "id": s["id"], "attributes": {"releaseType": "AFTER_APPROVAL"}}}, dur=False)
    log("derleme sürüme bağlandı")
    # 3) Mağaza ekran görüntüleri (magaza/ios/0*.png) bu sürüme
    import importlib.util
    sp = importlib.util.spec_from_file_location("asc_yukle", os.path.join(os.path.dirname(__file__), "asc-yukle.py")); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
    m.gorseller(s["id"]); log("ekran görüntüleri yüklendi")
    m.aciklama(s["id"])      # mağaza açıklaması: magaza/ios-aciklama.json
    incelemeye_gonder(s)
    log(f"GÖNDERİLDİ: {surum_no} ({derleme_no}) App Store incelemesinde; onaylanınca kendiliğinden yayına çıkar.")

IAP_ILK = "FIRST_NON_CONSUMABLE_MUST_BE_SUBMITTED_ON_VERSION"

def iap_gonder():
    "Satın alma ürünü (tum_oyunlar) incelemeye. İlk ürün sürümle aynı anda gönderilmeli: sürüm taslak incelemedeyken çağrılır."
    iap = istek("GET", f"/v2/inAppPurchases/{IAP_ID}", dur=False)
    st = iap and iap["data"]["attributes"].get("state"); log("satın alma ürünü durumu:", st)
    if st != "READY_TO_SUBMIT": return True
    r = istek("POST", "/v1/inAppPurchaseSubmissions", {"data": {"type": "inAppPurchaseSubmissions",
          "relationships": {"inAppPurchaseV2": {"data": {"type": "inAppPurchases", "id": IAP_ID}}}}}, dur=False)
    if r is None: log("::warning::Satın alma ürünü incelemeye eklenemedi"); return False
    log("satın alma ürünü incelemeye eklendi"); return True

def incelemeye_gonder(s):
    # Taslak inceleme (yoksa aç) -> sürümü ekle -> satın alma ürününü ekle -> gönder
    acik = istek("GET", f"/v1/reviewSubmissions?filter[app]={APP_ID}&filter[platform]=IOS&filter[state]=READY_FOR_REVIEW&limit=5")["data"]
    rs = acik[0] if acik else istek("POST", "/v1/reviewSubmissions", {"data": {"type": "reviewSubmissions", "attributes": {"platform": "IOS"},
         "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}}})["data"]
    istek("POST", "/v1/reviewSubmissionItems", {"data": {"type": "reviewSubmissionItems", "relationships": {
          "reviewSubmission": {"data": {"type": "reviewSubmissions", "id": rs["id"]}},
          "appStoreVersion": {"data": {"type": "appStoreVersions", "id": s["id"]}}}}}, dur=False)      # zaten ekliyse hata verir, sorun değil
    if not iap_gonder():      # satın alma ürünü eklenemediyse göndermez, uyarır (Apple reddeder)
        log("::error::GÖNDERİLMEDİ: 'tum_oyunlar' satın alma ürünü incelemeye eklenemedi. App Store Connect'te sürüm sayfasından elle ekleyip gönder."); sys.exit(1)
    istek("PATCH", f"/v1/reviewSubmissions/{rs['id']}", {"data": {"type": "reviewSubmissions", "id": rs["id"], "attributes": {"submitted": True}}})

if __name__ == "__main__":
    if sys.argv[1] == "surum": print(surum_bul()["attributes"]["versionString"])
    elif sys.argv[1] == "gonder": gonder(sys.argv[2], sys.argv[3])
