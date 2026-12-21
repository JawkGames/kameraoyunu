#!/usr/bin/env python3
"""Karanlık Labirent (v0.32) görev sesleri: özgün fiziksel sentez (yalnız NumPy + FFmpeg).
Üretilen dosyalar assets/ses/oyunlar/ altına yazılır; çalışma anında yalnız bu MP3/OGG dosyaları kullanılır.
  korkuCiglik  kapak korkutması / yakalanma: tiz cızırtılı çığlık + metal vuruş + alçak darbe
  kolCek       paslı kolun çekilmesi: gıcırtı + mandal
  salterTak    seramik sigortanın yuvaya oturması: tık + kısa elektrik cızırtısı
  vanaDon      paslı vana çarkı: metal gıcırtı dizisi
  kopru        çelik ızgara kızağın tıkırtısı (kısa, tekrar çalınır)
  kapakAc      küçük çelik kapak menteşesi: gıcırtı + açılma tıkı
  kilitAc      eski kilit dili dönüşü
  buhar        patlak borudan buhar (döngü, OGG)
"""
import subprocess, tempfile, wave
from pathlib import Path
import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parents[1] / "assets/ses/oyunlar"
rng = np.random.default_rng(32)

def t(sn): return np.arange(int(SR * sn)) / SR
def zarf(n, a, d, egri=3.0):
    e = np.ones(n); ai = max(1, int(a * SR)); e[:ai] = np.linspace(0, 1, ai)
    di = max(1, int(d * SR)); e[-di:] *= np.linspace(1, 0, di) ** egri; return e
def gurultu(n): return rng.standard_normal(n)
def lp(x, k):      # basit tek kutuplu alçak geçiren (k: 0..1, küçük = daha boğuk)
    y = np.empty_like(x); a = 0.0
    for i, v in enumerate(x): a += k * (v - a); y[i] = a
    return y
def hp(x, k): return x - lp(x, k)
def rezonans(n, frekanslar, sonum):
    tt = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * sonum * (1 + i * 0.4)) / (1 + i) for i, f in enumerate(frekanslar))
def gicirti(sn, f0, f1, puruz=0.35):
    tt = t(sn); f = f0 + (f1 - f0) * (tt / sn) + 40 * np.sin(2 * np.pi * 7 * tt) * puruz
    faz = 2 * np.pi * np.cumsum(f) / SR; s = np.sign(np.sin(faz)) * 0.4 + np.sin(faz * 2) * 0.3 + np.sin(faz * 3.01) * 0.2
    titre = (np.sin(2 * np.pi * 23 * tt) > 0.2 - puruz) * 0.6 + 0.4
    return hp(s * titre, 0.2)
def norm(x, db):
    x = x - np.mean(x); m = np.max(np.abs(x)) or 1; return x / m * 10 ** (db / 20)
def yaz(ad, x, db=-6, ogg=False):
    x = norm(x, db)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f: yol = f.name
    with wave.open(yol, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    hedef = OUT / (ad + (".ogg" if ogg else ".mp3"))
    kod = ["-c:a", "libvorbis", "-q:a", "3"] if ogg else ["-c:a", "libmp3lame", "-b:a", "96k"]
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", yol, *kod, str(hedef)], check=True); Path(yol).unlink()

def korkuCiglik():
    n = int(SR * 1.5); tt = np.arange(n) / SR
    f = 900 + 1500 * np.exp(-tt * 3) + 120 * np.sin(2 * np.pi * 9 * tt)
    ciglik = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR + rng.random() * 6) / k for k in (1, 1.51, 2.03, 2.98))
    ciglik = np.tanh(ciglik * 2.5 + hp(gurultu(n), 0.5) * 0.8) * zarf(n, 0.01, 1.2, 2)
    vurus = rezonans(n, [143, 311, 587, 1123], 7) * 1.4
    darbe = lp(gurultu(n), 0.02) * np.exp(-tt * 9) * 6
    return ciglik + vurus + darbe
def kolCek():
    a = gicirti(0.55, 380, 210, 0.5) * zarf(int(SR * 0.55), 0.02, 0.15)
    b = np.zeros(int(SR * 0.4)); b[:int(SR * 0.4)] = rezonans(int(SR * 0.4), [220, 470, 990], 18) * 1.6 + lp(gurultu(int(SR * 0.4)), 0.05) * np.exp(-t(0.4) * 30) * 3
    return np.concatenate([a, b])
def salterTak():
    n = int(SR * 0.7); tt = np.arange(n) / SR
    tik = rezonans(n, [1800, 3300, 5200], 60) * 1.5
    cizirti = hp(gurultu(n), 0.6) * (np.sin(2 * np.pi * 100 * tt) > 0.3) * np.exp(-tt * 6) * 0.5 * (tt > 0.05)
    vizilti = np.sin(2 * np.pi * 100 * tt) * 0.25 * (tt > 0.08) * np.exp(-tt * 3)
    return tik + cizirti + vizilti
def vanaDon():
    parca = [gicirti(0.28, 520 + i * 40, 600 + i * 30, 0.6) * zarf(int(SR * 0.28), 0.03, 0.1) for i in range(4)]
    bos = np.zeros(int(SR * 0.06)); return np.concatenate([q for p in parca for q in (p, bos)])
def kopru():
    n = int(SR * 0.35); return rezonans(n, [260, 540, 910, 1600], 14) + lp(gurultu(n), 0.08) * np.exp(-t(0.35) * 25) * 2
def kapakAc():
    a = gicirti(0.45, 700, 420, 0.4) * zarf(int(SR * 0.45), 0.02, 0.2) * 0.8
    b = rezonans(int(SR * 0.3), [640, 1300, 2700], 22)
    return np.concatenate([b * 0.6, a])
def kilitAc():
    n = int(SR * 0.6); tt = np.arange(n) / SR
    return rezonans(n, [1200, 2400, 3900], 40) * (tt < 0.25) + np.roll(rezonans(n, [700, 1500, 2900], 30), int(SR * 0.28)) * 1.3
def buhar():
    n = int(SR * 4.0); g = hp(gurultu(n), 0.35); g = lp(g, 0.55)
    tt = np.arange(n) / SR; g *= 0.8 + 0.2 * np.sin(2 * np.pi * 0.7 * tt) * np.sin(2 * np.pi * 1.3 * tt)
    k = int(SR * 0.3); g[:k] = g[:k] * np.linspace(0, 1, k) + g[-k:] * np.linspace(1, 0, k); return g[:-k]      # dikişsiz döngü

if __name__ == "__main__":
    yaz("korkuCiglik", korkuCiglik(), -3); yaz("kolCek", kolCek(), -6); yaz("salterTak", salterTak(), -7)
    yaz("vanaDon", vanaDon(), -7); yaz("kopru", kopru(), -9); yaz("kapakAc", kapakAc(), -7); yaz("kilitAc", kilitAc(), -6)
    yaz("buhar", buhar(), -10, ogg=True)
