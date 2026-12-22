#!/usr/bin/env python3
"""Terk Edilmiş Hastane sesleri: özgün sentez (NumPy + FFmpeg). Çıktı assets/ses/oyunlar/
  gokGurultu   uzak gök gürültüsü: çatırtı + yuvarlanan alçak uğultu (mono, ~4.6 sn)"""
import subprocess, tempfile, wave
from pathlib import Path
import numpy as np
SR = 44100; OUT = Path(__file__).resolve().parents[1] / "assets/ses/oyunlar"; rng = np.random.default_rng(77)
def suz(x, f0, f1):      # bant geçiren (FFT, yumuşak kenarlı)
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); k = 1 / (1 + (f0 / np.maximum(f, 1e-3)) ** 4) / (1 + (f / f1) ** 4); return np.fft.irfft(F * k, len(x))
def gokGurultu():
    n = int(SR * 4.6); t = np.arange(n) / SR; y = np.zeros(n)
    for _ in range(26):      # üst üste binen yuvarlanmalar
        b = rng.gamma(2.2, .42); g = rng.uniform(.35, 1.0) * np.exp(-b * .42); a = rng.uniform(.03, .16); d = rng.uniform(.35, 1.2); z = np.clip((t - b) / a, 0, 1) * np.exp(-np.maximum(t - b, 0) / d); y += g * z * suz(rng.standard_normal(n), rng.uniform(22, 38), rng.uniform(70, 230)) * 6
    c = suz(rng.standard_normal(n), 300, 2600) * np.exp(-t * 7) * (rng.random(n) > .35) * .55 + suz(rng.standard_normal(n), 120, 700) * np.exp(-t * 3.2) * 1.1
    y = np.tanh((y + c) * 1.1); return y * np.clip(t / .015, 0, 1) * np.clip((4.6 - t) / 1.4, 0, 1) ** 1.5
def yaz(ad, x, db=-4):
    x = (x - x.mean()) / np.abs(x).max() * 10 ** (db / 20)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f: yol = f.name
    with wave.open(yol, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", yol, "-c:a", "libmp3lame", "-b:a", "96k", str(OUT / (ad + ".mp3"))], check=True); Path(yol).unlink()
yaz("gokGurultu", gokGurultu())
