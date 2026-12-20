# App Store Connect API ortak yardımcıları (JWT + istek). Anahtarlar GitHub Secrets'tan gelir.
import os, sys, time, json, urllib.request, urllib.error
import jwt

API = "https://api.appstoreconnect.apple.com"

def token():
    simdi = int(time.time())
    return jwt.encode({"iss": os.environ["ASC_ISSUER_ID"], "iat": simdi, "exp": simdi + 1100, "aud": "appstoreconnect-v1"},
                      os.environ["ASC_KEY_P8"], algorithm="ES256", headers={"kid": os.environ["ASC_KEY_ID"], "typ": "JWT"})

def istek(yontem, yol, govde=None, dur=True):
    r = urllib.request.Request(API + yol, method=yontem, data=json.dumps(govde).encode() if govde else None,
                               headers={"Authorization": "Bearer " + token(), "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(r) as c:
            m = c.read(); return json.loads(m) if m else {}
    except urllib.error.HTTPError as e:
        print("HATA", yontem, yol, e.code, e.read().decode()[:1500])
        if dur: sys.exit(1)
        return None
