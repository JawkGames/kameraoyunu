# iOS App Store imzası (Mac'siz, cihaz gerekmeden) — GitHub Actions çalıştırır
#   python scripts/ios-imza.py olustur <klasor>  -> dağıtım sertifikası + App Store profili oluşturur, dosyaları klasöre yazar
#   python scripts/ios-imza.py sil <klasor>      -> derlemeden sonra sertifikayı iptal eder, profili siler (Apple'da birikmesin)
import os, sys, base64, json, subprocess, time
sys.path.insert(0, os.path.dirname(__file__))
from asc import istek

PAKET = "com.jawk.kameraoyunu"  # YER TUTUCU
adim, kat = sys.argv[1], sys.argv[2]
os.makedirs(kat, exist_ok=True)
kayit = os.path.join(kat, "imza.json")

if adim == "olustur":
    anahtar, csr = os.path.join(kat, "dagitim.key"), os.path.join(kat, "dagitim.csr")
    subprocess.run(["openssl", "req", "-new", "-newkey", "rsa:2048", "-nodes", "-keyout", anahtar, "-out", csr, "-subj", "/CN=GitHub CI/C=TR"], check=True)
    csr_icerik = "".join(l for l in open(csr).read().splitlines() if "-----" not in l)
    sert = istek("POST", "/v1/certificates", {"data": {"type": "certificates", "attributes": {"certificateType": "DISTRIBUTION", "csrContent": csr_icerik}}})["data"]
    open(os.path.join(kat, "dagitim.cer"), "wb").write(base64.b64decode(sert["attributes"]["certificateContent"]))
    paket = istek("GET", f"/v1/bundleIds?filter[identifier]={PAKET}&limit=5")["data"]
    paket_id = next(p["id"] for p in paket if p["attributes"]["identifier"] == PAKET)
    ad = f"CI AppStore {int(time.time())}"
    prof = istek("POST", "/v1/profiles", {"data": {"type": "profiles", "attributes": {"name": ad, "profileType": "IOS_APP_STORE"},
           "relationships": {"bundleId": {"data": {"type": "bundleIds", "id": paket_id}},
                             "certificates": {"data": [{"type": "certificates", "id": sert["id"]}]}}}})["data"]
    open(os.path.join(kat, "profil.mobileprovision"), "wb").write(base64.b64decode(prof["attributes"]["profileContent"]))
    json.dump({"sertifika": sert["id"], "profil": prof["id"], "profil_adi": ad, "profil_uuid": prof["attributes"]["uuid"]}, open(kayit, "w"))
    with open(os.environ.get("GITHUB_ENV", os.devnull), "a") as f:
        f.write(f"IOS_PROFIL_ADI={ad}\nIOS_PROFIL_UUID={prof['attributes']['uuid']}\n")
    print("sertifika + profil hazır:", ad)

if adim == "sil" and os.path.exists(kayit):
    k = json.load(open(kayit))
    istek("DELETE", f"/v1/profiles/{k['profil']}", dur=False)
    istek("DELETE", f"/v1/certificates/{k['sertifika']}", dur=False)
    print("geçici sertifika ve profil silindi")
