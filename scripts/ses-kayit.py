#!/usr/bin/env python3
"""Oyunun bütün sesleri: gerçek kayıtlardan kesilir (Freesound, hepsi CC0 1.0). Sentez ses YOKTUR.
  python scripts/ses-kayit.py [ad ...]    kayıtları indirir (~/.cache/kameraoyunu-ses), keser, yüksekliği eşitler; assets/ses/, ses-liste.js ve SESLER.md üretilir.
Yeni ses / değiştirme = TABLO'da tek satır. NumPy, SciPy, FFmpeg gerekir.
Satır: ad: (tür, seviye dB, [kayıt ...], açıklama). kayıt: kimlik ya da (kimlik, {seçenek}).
  tür: "e" kısa ses (mp3), "d" kesintisiz döngü (ogg), "m" müzik (ogg)
  seçenek: n = kayıttaki kaçıncı vuruş (0'dan), bas = başlangıç sn, sn = en uzun süre, son = sönme sn, perde = hız çarpanı, alt / ust = süzgeç Hz, kat = [(kimlik, gecikme, dB, {seçenek})] üstüne eklenen kayıt"""
import json, os, re, subprocess, sys, html, time
from pathlib import Path
import numpy as np
from scipy import signal
KOK = Path(__file__).resolve().parent.parent; CEP = Path.home() / ".cache/kameraoyunu-ses"; HZ = 44100
TABLO = {
  # --- Arayüz ve ortak ---
  "tikla": ("e", -20, [268108], "Düğme"),
  "yanlis": ("e", -18, [391965], "Olmadı: ahşap vuruş"),
  "elmas": ("e", -19, [(878614, {"sn": 1.1, "son": .6})], "Elmas toplama"),
  "bonus": ("e", -18, [(562196, {})], "Görev adımı tamam"),
  "basari": ("e", -17, [(331867, {"sn": 4.5, "son": 1.6})], "Çıkışı bulma: kısa orkestra"),
  "kazan": ("e", -17, [(182571, {"sn": 4.2, "son": 1.6}), (32260, {"sn": 4, "son": 1.6})], "Kazanma: gerçek kalabalık"),
  "kaybet": ("e", -15, [(430978, {"sn": 2.6, "son": 1.4})], "Kaybetme: derin vuruş"),
  "sureBitti": ("e", -18, [(54047, {"sn": 1.3, "son": .3})], "Süre bitti: salon kornası"),
  "geriSayim": ("e", -20, [391650], "Geri sayım"),
  "dudukKisa": ("e", -19, [538422], "Hakem düdüğü"),
  "dudukUzun": ("e", -18, [(414208, {})], "Yarış başlangıç kornası"),
  "kalp": ("e", -16, [22440], "Kalp atışı"),
  "adim": ("e", -21, [166509, 690006, (521590, {"n": 0, "sn": .45}), (521590, {"n": 2, "sn": .45})], "Beton zeminde bot adımı"),
  "adimToprak": ("e", -21, [487862, 487864, 223153], "Toprakta koşu adımı"),
  "zipla": ("e", -21, [391551, (320144, {"sn": .8})], "Sıçrama: kumaş hareketi"),
  "savur": ("e", -19, [60013, 59988, 420668], "Hızlı savurma"),
  # --- Boks ---
  "yumruk": ("e", -13, [348242, 348243, 560328, 560327], "Yumruk"),
  "torbaVur": ("e", -14, [(497916, {"n": 0, "sn": .6}), 766865, 118401], "Kum torbasına vuruş"),
  "guard": ("e", -16, [507131, (637251, {"sn": .6})], "Eldivene gelen yumruk"),
  "zil": ("e", -17, [(871008, {"sn": 3.2, "son": 1.2})], "Boks zili"),
  "nakavt": ("e", -14, [(417994, {"kat": [(400590, .5, -7, {"sn": 3.6, "son": 1.6})]})], "Yere düşme + kalabalık"),
  "egilme": ("e", -21, [349698], "Yana kaçış"),
  "ortamBoks": ("d", -31, [(192589, {"sn": 24})], "Boks salonu"),
  # --- Şövalye ---
  "kilicSavur": ("e", -18, [507466, 60024], "Kılıç savurma"),
  "kilicVur": ("e", -15, [733887, 568170, 275159], "Kılıcın zırha değmesi"),
  "kalkan": ("e", -14, [370203, (523760, {"sn": 1.1})], "Kalkanla kesme"),
  "zirhDus": ("e", -15, [(505669, {"kat": [(417994, .05, -2, {"sn": 1.2})]})], "Zırhlı askerin düşmesi"),
  "darbeAl": ("e", -14, [(334169, {"kat": [(276600, .02, 0, {"sn": .8})]})], "Oyuncunun yediği darbe"),
  "ortamKale": ("d", -27, [(47835, {"sn": 9})], "Meşaleler"),
  # --- Araçlar ---
  "arabaMotor": ("d", -19, [(141459, {"sn": 7})], "Otomobil, yolda sabit devir"),
  "motorMotor": ("d", -19, [(148868, {"sn": 6})], "250 cc motosiklet, sürüş"),
  "kartMotor": ("d", -19, [(398675, {"sn": 6})], "Küçük benzinli motor"),
  "tankMotor": ("d", -18, [(572294, {"sn": 14})], "Tank motoru"),
  "tankPalet": ("d", -19, [(329800, {"sn": 8})], "T-26 paleti"),
  "dizelMotor": ("d", -19, [(187564, {"sn": 8})], "Dizel iş makinesi"),
  "kaza": ("e", -12, [(237375, {"sn": 3.6, "son": 1.2}), (592388, {})], "Araba kazası"),
  "aracCarp": ("e", -15, [151624, 434781], "Hafif çarpma"),
  "hizBonus": ("e", -17, [(271337, {"sn": 1.8, "son": .7})], "Patinajla kalkış"),
  "bayrak": ("e", -19, [428337, 428336], "Bayrak"),
  # --- Tank Savaşı ---
  "tankAtes": ("e", -11, [(127845, {"sn": 3.4, "son": 1.6})], "Tank topu"),
  "patlama": ("e", -11, [(587193, {}), (587194, {}), (563010, {"sn": 4, "son": 1.6})], "Patlama"),
  "robotEz": ("e", -14, [(703248, {"sn": 2, "son": .8}), 530209], "Ezilen robot"),
  "metalCarp": ("e", -14, [640204, 693582, 244983], "Ağır metal vuruş"),
  "teneke": ("e", -18, [94127], "Metal parça"),
  "ortamSavas": ("d", -27, [(344887, {"sn": 14})], "Meydanda sert rüzgâr"),
  # --- Kepçe ---
  "kumKaz": ("e", -16, [560957, 651293, 651292], "Toprak kazma"),
  "kepceDolu": ("e", -16, [(569745, {"sn": 1.8, "son": .7})], "Kovaya dolan taş toprak"),
  "kumDok": ("e", -15, [(567249, {"sn": 3.2, "son": 1.1}), (567250, {"sn": 3.2, "son": 1.1})], "Kasaya dökülen taş"),
  "kamyonFren": ("e", -17, [(801435, {"sn": 1.8, "son": .6})], "Havalı fren"),
  "bolumTamam": ("e", -18, [(131930, {"sn": 1.5, "son": .5})], "Kamyon dolu: korna"),
  "ortamSantiye": ("d", -28, [(193351, {"sn": 28})], "Şantiye"),
  # --- Dinozordan Kaç ---
  "dinoAdim": ("e", -14, [(813056, {"sn": 1.2, "son": .6, "ust": 900}), (813053, {"sn": 1.2, "son": .6, "ust": 900})], "Ağır adım"),
  "dinoIsir": ("e", -12, [(147527, {"sn": 2.6, "son": .8}), (233284, {})], "Dinozor kükremesi"),
  "kosuCarp": ("e", -15, [500283, (500901, {"sn": 1.3, "son": .4})], "Sandığa / kütüğe çarpma"),
  "kosuZipla": ("e", -20, [391551, 493505], "Sıçrama"),
  "ortamOrman": ("d", -27, [(385280, {"sn": 30})], "Orman, kuşlar"),
  # --- Kayak, Kürek ---
  "karKay": ("d", -22, [(612665, {"sn": 8})], "Karda kayma"),
  "ruzgar": ("d", -23, [(459981, {"sn": 16})], "Sert rüzgâr"),
  "rampa": ("e", -18, [(243400, {})], "Rampadan uçuş"),
  "kayakCarp": ("e", -15, [167080, 167081], "Kara düşme"),
  "kayakInis": ("e", -18, [167076], "Karlı iniş"),
  "kurek": ("e", -18, [316598, (480840, {"sn": 1.4, "son": .5})], "Kürek"),
  "sandalCarp": ("e", -15, [434782, 434783], "Kayaya çarpan tekne"),
  "girdap": ("e", -16, [(442773, {})], "Büyük su sıçraması"),
  "ortamNehir": ("d", -24, [(433589, {"sn": 24})], "Akan nehir"),
  # --- Yamaç, İp Cambazı, Ağla Salınış ---
  "halka": ("e", -18, [683101], "Halkadan geçiş"),
  "kusCarp": ("e", -17, [428337, 428336], "Kanopi çırpması"),
  "ruzgarItme": ("e", -20, [349698, 243400], "Rüzgâr darbesi"),
  "ipAdim": ("e", -21, [502511, 377552], "Gerilen ip"),
  "asagiDus": ("e", -17, [(243400, {"perde": .7, "kat": [(417994, 1.1, 0, {"sn": 1.2})]})], "Düşüş"),
  "ortamCati": ("d", -26, [(567387, {"sn": 30})], "Terastan kent"),
  "ortamDag": ("d", -24, [(403051, {"sn": 22})], "Dağ rüzgârı"),
  # --- Denizaltı ---
  "denizaltiMotor": ("d", -20, [(187564, {"sn": 8, "ust": 480, "perde": .8})], "Boğuk tekne motoru"),
  "ortamDeniz": ("d", -24, [(504641, {"sn": 26})], "Su altı"),
  "inciAl": ("e", -18, [(539819, {"sn": 1.2, "son": .5, "kat": [(735168, 0, -6, {"sn": 1})]})], "Toplama"),
  "suAltiCarp": ("e", -14, [470084], "Su altında çarpma"),
  "mayinPatla": ("e", -11, [519008, (124544, {"sn": 4, "son": 1.6})], "Su altı patlaması"),
  # --- Masa Hokeyi, Bowling ---
  "hokeyVur": ("e", -15, [(118604, {"n": 0, "sn": .35, "son": .1}), (118604, {"n": 2, "sn": .35, "son": .1}), (118604, {"n": 4, "sn": .35, "son": .1})], "Gerçek masa hokeyi vuruşu"),
  "hokeyBant": ("e", -18, [(118604, {"n": 1, "sn": .3, "son": .1}), (118604, {"n": 3, "sn": .3, "son": .1})], "Diskin kenara çarpması"),
  "tokmakKay": ("e", -23, [60030], "Tokmağın kayması"),
  "masaGol": ("e", -16, [(401773, {"kat": [(462362, .15, -4, {"sn": 2.8, "son": 1.2})]})], "Gol + alkış"),
  "masaGolYeme": ("e", -16, [342538], "Yenen gol"),
  "ortamBar": ("d", -27, [(243373, {"sn": 30})], "Bar kalabalığı"),
  "bowlingAt": ("e", -15, [(128969, {"sn": 2.4, "son": .6}), (441862, {})], "Yuvarlanan top"),
  "lobutDevril": ("e", -13, [766871, 514385], "Devrilen lobutlar"),
  "ortamBowling": ("d", -27, [(389592, {"sn": 20})], "Bowling salonu"),
  "duvarCarp": ("e", -16, [118401], "Duvara çarpma"),
  # --- Labirent, Hastane ---
  "kapiAc": ("e", -17, [(398749, {"sn": 2.8, "son": .6}), 400327], "Gıcırdayan kapı"),
  "kolCek": ("e", -15, [(94120, {"kat": [(94121, .35, 0, {})]})], "Demir kol"),
  "salterTak": ("e", -15, [404049], "Sigorta"),
  "vanaDon": ("e", -17, [(861827, {}), (119468, {"sn": 2.4, "son": .6})], "Paslı vana"),
  "kopru": ("e", -17, [(543625, {"sn": 2.4, "son": .6})], "Sürüklenen demir"),
  "kapakAc": ("e", -15, [452620, (734641, {})], "Metal kapak"),
  "kilitAc": ("e", -17, [(208805, {"sn": 2.2})], "Kilit açma"),
  "buhar": ("d", -21, [(365071, {"sn": 5})], "Buhar kaçağı"),
  "korkuCiglik": ("e", -10, [(587354, {}), (712416, {})], "Korkutma"),
  "gerilimYanki": ("e", -15, [(441342, {}), (271945, {"sn": 3.6, "son": 1.4})], "Gerilim vuruşu"),
  "gokGurultu": ("e", -14, [475094, (165908, {"sn": 6, "son": 2})], "Gök gürültüsü"),
  "ortamLabirent": ("d", -24, [(583474, {"sn": 34})], "Karanlık dehliz"),
  "ortamHastane": ("d", -25, [(164662, {"sn": 24, "kat": [(125064, 0, -9, {"sn": 20})]})], "Eski havalandırma, floresan"),
  # --- Müzik ---
  "muzikMenu": ("m", -20, [387223], "Menü: orkestra gerilimi"),
  "muzikOyun": ("m", -20, [155139], "Hareketli, karanlık"),
  "muzikSakin": ("m", -21, [671900], "Sakin"),
  "muzikSavas": ("m", -20, [594223], "Savaş, sinematik"),
  "muzikDavul": ("m", -20, [459561], "Taiko davulları"),
  "muzikYaris": ("m", -20, [560759], "Sokak yarışı"),
}
KLASOR = {"e": ("efekt", "mp3"), "d": ("dongu", "ogg"), "m": ("muzik", "ogg")}
def kos(*a, **k): return subprocess.run(a, check=True, capture_output=True, **k).stdout
def bilgi(kid):
  f = CEP / f"{kid}.json"
  if not f.exists():
    CEP.mkdir(parents=True, exist_ok=True); time.sleep(2.5); t = kos("curl", "-sL", "--retry", "8", "--retry-delay", "15", "--retry-all-errors", "-f", "-m", "60", f"https://freesound.org/s/{kid}/").decode(errors="replace")
    g = lambda k: html.unescape(re.search(r'data-sound-id="%s".*?%s="([^"]*)"' % (kid, k), t, re.S)[1])
    lis = re.search(r'https?://creativecommons\.org/(publicdomain/zero|licenses/[a-z+-]+)', t); lis = lis[1] if lis else "?"
    if lis != "publicdomain/zero": raise SystemExit(f"{kid}: lisans CC0 değil ({lis})")
    f.write_text(json.dumps({"ad": g("data-title"), "kul": g("data-username"), "mp3": g("data-mp3").replace("-lq.mp3", "-hq.mp3")}))
  return json.loads(f.read_text())
def oku(kid):
  b = bilgi(kid); f = CEP / f"{kid}.mp3"
  if not f.exists(): f.write_bytes(kos("curl", "-sL", "-f", "--retry", "4", "-m", "120", b["mp3"]))
  return np.frombuffer(kos("ffmpeg", "-v", "error", "-i", str(f), "-ac", "2", "-ar", str(HZ), "-f", "f32le", "-"), np.float32).reshape(-1, 2).astype(np.float64)
zarf = lambda x, sn=.01: np.sqrt(signal.convolve((x ** 2).mean(1), np.ones(int(HZ * sn)) / int(HZ * sn), "same").clip(0))
db = lambda v: 20 * np.log10(max(v, 1e-9))
def suz(x, s):
  if s.get("perde"): n = int(len(x) / s["perde"]); i = np.linspace(0, len(x) - 1, n); x = np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
  for k, t in (("alt", "high"), ("ust", "low")):
    if s.get(k): x = signal.sosfiltfilt(signal.butter(2, s[k], t, fs=HZ, output="sos"), x, axis=0)
  return x
def vuruslar(x):      # kayıttaki ayrı vuruşların başlangıçları
  z = zarf(x, .012); esik = z.max() * .22; L, son = [], -HZ
  for i in np.flatnonzero((z[1:] >= esik) & (z[:-1] < esik)):
    if i - son > .14 * HZ: L.append(i); son = i
  return L
def kisa(kid, s):
  x = suz(oku(kid), s); z = zarf(x); 
  if "n" in s: L = vuruslar(x); a = L[s["n"] % len(L)] - int(.012 * HZ); sonraki = [i for i in L if i > a + .1 * HZ]; b = sonraki[0] - int(.02 * HZ) if sonraki else len(x)
  elif "bas" in s: a, b = int(s["bas"] * HZ), len(x)
  else: D = np.flatnonzero(z > z.max() * .03); a, b = D[0] - int(.008 * HZ), D[-1] + int(.05 * HZ)
  x = x[max(0, a):b]; x = x[:int(s.get("sn", 6) * HZ)].copy(); f = min(len(x), int(s.get("son", .06) * HZ)); x[-f:] *= np.cos(np.linspace(0, np.pi / 2, f))[:, None] ** 2; g = min(len(x), 90); x[:g] *= np.linspace(0, 1, g)[:, None]
  for k, t, d, o in s.get("kat", []): y = kisa(k, o); y *= np.sqrt((x ** 2).max() / max((y ** 2).max(), 1e-12)) * 10 ** (d / 20); i = int(t * HZ); n = max(len(x), i + len(y)); x = np.pad(x, ((0, n - len(x)), (0, 0))); x[i:i + len(y)] += y
  return x
def dongu(kid, s):      # en düzgün parça seçilir, sonu başına karıştırılır: dikiş duyulmaz
  x = suz(oku(kid), s); c = int(.9 * HZ); n = min(int(s.get("sn", 10) * HZ), len(x) - c - int(.3 * HZ)); 
  if n < 2 * HZ: c = int(len(x) * .12); n = len(x) - c - int(.06 * HZ)
  h = int(.1 * HZ); m = len(x) // h; e = np.log(np.sqrt((x[:m * h] ** 2).mean(1).reshape(m, h).mean(1)) + 1e-5); w = (n + c) // h; med = np.median(e)
  i = min(range(0, max(1, m - w)), key=lambda i: e[i:i + w].std() + .5 * np.ptp(e[i:i + w]) * .3 + .35 * abs(e[i:i + w].mean() - med)) * h; y = x[i:i + n + c].copy(); k = np.linspace(0, np.pi / 2, c)[:, None]
  y[:c] = y[:c] * np.sin(k) + y[n:n + c] * np.cos(k); y = y[:n]
  for kk, t, d, o in s.get("kat", []): z = dongu(kk, {**o, "sn": min(o.get("sn", 9e9), n / HZ)}); z = np.tile(z, (int(np.ceil(n / len(z))), 1))[:n]; y += z * np.sqrt((y ** 2).mean() / max((z ** 2).mean(), 1e-12)) * 10 ** (d / 20)
  return y
def seviye(x, hedef, tur):      # kısa seste en güçlü 100 ms, döngü / müzikte bütün parça; taşan uç yumuşakça bastırılır
  r = zarf(x, .1).max() if tur == "e" else np.sqrt((x ** 2).mean()); x = x * 10 ** ((hedef - db(r)) / 20); t = .84; a = np.abs(x); return np.where(a > t, np.sign(x) * (t + (.97 - t) * np.tanh((a - t) / (.97 - t))), x)
def yaz(x, yol, tur):
  yol.parent.mkdir(parents=True, exist_ok=True); mono = tur == "e" or np.corrcoef(x[:, 0], x[:, 1])[0, 1] > .995; d = (x.mean(1, keepdims=True) if mono else x).astype(np.float32)
  kod = ["-c:a", "libmp3lame", "-q:a", "3"] if yol.suffix == ".mp3" else ["-c:a", "libvorbis", "-q:a", "3" if tur == "d" else "4"]
  subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(HZ), "-ac", str(d.shape[1]), "-i", "-", "-map_metadata", "-1", *kod, str(yol)], input=d.tobytes(), check=True)
def main():
  yalniz = set(sys.argv[1:]); liste, md = {}, []
  for ad, (tur, dbs, L, not_) in TABLO.items():
    kl, uz = KLASOR[tur]; yollar = []
    for i, k in enumerate(L):
      kid, s = k if isinstance(k, tuple) else (k, {}); yol = KOK / "assets/ses" / kl / f"{ad}{i + 1 if len(L) > 1 else ''}.{uz}"; yollar.append(yol.relative_to(KOK).as_posix())
      if not yalniz or ad in yalniz:
        x = kisa(kid, s) if tur == "e" else dongu(kid, s) if tur == "d" else oku(kid); x = seviye(x, dbs, tur); yaz(x, yol, tur); print(f"{ad}{i + 1} {len(x) / HZ:.2f}s", flush=True)
      for q in [kid] + [z[0] for z in s.get("kat", [])]: b = bilgi(q); md.append(f"| `{ad}` | `{yol.relative_to(KOK).as_posix()}` | [{b['ad'].replace('|', '/')}](https://freesound.org/s/{q}/) | {b['kul']} | {not_} |")
    for e in (KOK / "assets/ses" / kl).glob(f"{ad}[0-9]*.{uz}"):      # satırdan çıkan kaydın dosyası kalmasın
      if e.relative_to(KOK).as_posix() not in yollar and re.fullmatch(ad + r"\d*", e.stem): e.unlink()
    liste[ad] = yollar if len(yollar) > 1 else yollar[0]
  (KOK / "ses-liste.js").write_text("// scripts/ses-kayit.py üretir, elle yazılmaz. Ses adı → dosya (dizi: her çalışta başka biri). Kaynaklar SESLER.md\nexport const SES_YOL = Object.freeze({\n" + ",\n".join(f"  {a}: {json.dumps(y)}" for a, y in liste.items()) + "\n});\n")
  (KOK / "SESLER.md").write_text("# Ses kaynakları\n\nBütün sesler gerçek kayıttır: Freesound, **CC0 1.0** (ticari kullanım serbest, isim yazma zorunluluğu yok). `scripts/ses-kayit.py` üretir; bu dosya da oradan yazılır.\n\n| Ses | Dosya | Kayıt | Kaydeden | Kullanım |\n|---|---|---|---|---|\n" + "\n".join(md) + "\n")
if __name__ == "__main__": main()
