#!/usr/bin/env python3
"""Offline physical sound-design generator for the five scene ambience loops.

Requires NumPy and FFmpeg only while authoring. No recorded/sourced audio or
network service. The shipped game uses eight pre-encoded assets.
"""
from pathlib import Path
import subprocess
import tempfile

import numpy as np

SR = 32000
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "ses" / "oyunlar"


def tline(seconds):
    return np.arange(round(seconds * SR), dtype=np.float64) / SR


def seed(value):
    return np.random.default_rng(value)


def band(rng, t, lo, hi, slope=.0):
    """Periodic broad-band turbulence, constructed in a circular time domain."""
    f = np.fft.rfftfreq(len(t), 1 / SR)
    w = np.fft.rfft(rng.standard_normal(len(t)))
    curve = (1 - np.exp(-((f / lo)**2))) * np.exp(-((f / hi)**2))
    if slope:
        curve *= (1 + (f / max(25, lo))**2)**(-slope / 2)
    x = np.fft.irfft(w * curve, len(t))
    return rms1(x)


def air_mode(rng, t, center, width):
    """A resonant chamber of noisy air. No pure oscillator or harmony."""
    f = np.fft.rfftfreq(len(t), 1 / SR)
    w = np.fft.rfft(rng.standard_normal(len(t)))
    w *= np.exp(-.5 * ((f - center) / width)**2)
    return rms1(np.fft.irfft(w, len(t)))


def rms1(x):
    return x / max(np.sqrt(np.mean(x*x)), .000001)


def cycle(t, turns, phase=0):
    return np.sin(2 * np.pi * turns * t / (len(t) / SR) + phase)


def periodic_motor(t, hz, phase=.2):
    cycles = round(len(t) * hz / SR)
    return cycle(t, cycles, phase)


def put(x, clip, seconds, gain=1):
    # Even an echo crossing the loop break wraps correctly into the beginning.
    i = round(seconds * SR)
    np.add.at(x, (np.arange(len(clip)) + i) % len(x), clip * gain)


def gentle(clip, start=.006, end=.07):
    a, b = min(round(SR * start), len(clip) // 3), min(round(SR * end), len(clip) // 3)
    if a > 1:
        clip[:a] *= .5 - .5 * np.cos(np.linspace(0, np.pi, a))
    if b > 1:
        clip[-b:] *= .5 + .5 * np.cos(np.linspace(0, np.pi, b))
    return clip


def enclosure_hit(rng, sec, resonances, grain, *, size=1, damping=1):
    t = tline(sec)
    lo, hi, amount, decay = grain
    noise = band(rng, t, lo, hi, .18) * np.exp(-t * decay) * amount
    x = noise
    for hz, gain, damp in resonances:
        x += gain*np.sin(2*np.pi*hz*t/size+rng.uniform(-.2,.2))*np.exp(-t*damp/damping)
    return gentle(x, .0017, .045)


PIPE = ((171,.53,29), (342,.21,24), (583,.26,38), (917,.14,54), (1481,.08,57))
METAL = ((146,.19,41), (471,.55,27), (784,.34,39), (1100,.13,53), (2084,.12,67))
FIBER = ((91,.32,20), (199,.49,27), (359,.21,35), (761,.11,60), (1307,.063,74))


def maze():
    t = tline(13.25)
    r = seed(9075)
    flow = .81 + .17*cycle(t, 2, .27) + .095*cycle(t, 5, -.35)
    pressure = air_mode(r,t,47,15)*.20 + air_mode(r,t,96,19)*.15 + band(r,t,44,258,.67)*.13
    x = pressure*.72 + band(r,t,164,931,.36)*flow*.33 + band(r,t,415,2430,.47)*.083
    for i, (when,gain) in enumerate(((1.36,.25),(4.93,.16),(8.41,.13),(11.7,.22))):
        drip = enclosure_hit(r,.27,PIPE,(420,4700,.30,72),size=.70+i*.06,damping=1.17)
        put(x,drip,when,gain); put(x,drip,when+.047,gain*.26); put(x,drip,when+.112,gain*.13)
    return x


def hospital():
    t = tline(12.60)
    r = seed(1522)
    flutter = .76 + .13*cycle(t,4,.4) + .08*cycle(t,9,1.1)
    x = flutter * (band(r,t,111,811,.32)*.27 + band(r,t,320,1960,.55)*.14)
    x += .095*periodic_motor(t,50)*(1+.08*cycle(t,3,.71))
    x += .033*periodic_motor(t,100,.48) + .023*periodic_motor(t,151,.14)
    x += .16*air_mode(r,t,72,14) + .13*air_mode(r,t,192,22) + .024*band(r,t,833,2843,.86)
    for i, when in enumerate((2.35,7.13,10.77)):
        rattle = enclosure_hit(r,.22,METAL,(370,4355,.32,58),size=1.37+i*.09,damping=.81)
        put(x,rattle,when,.104);put(x,rattle,when+.043,.05);put(x,rattle,when+.106,.014)
    return x


def rooftop():
    t = tline(14.00)
    r = seed(1718)
    great_gusts = .72 + .24*cycle(t,3,.60) + .13*cycle(t,6,.83) + .062*cycle(t,11,-.6)
    wind = band(r,t,127,1480,.34)*.37 + band(r,t,488,4614,.80)*.29
    x = great_gusts*wind + band(r,t,38,181,.54)*.16 + band(r,t,80,510,.31)*.08
    wire = air_mode(r,t,737,49)*.57 + air_mode(r,t,1218,74)*.43
    x += wire*.083*(great_gusts-.29) + .027*band(r,t,1600,7520,.71)
    return x


def harbor():
    t = tline(14.75)
    r = seed(4893)
    waves = (.55 + .37*cycle(t,5,.36) + .08*cycle(t,9,.80))**1.36
    x = waves*(band(r,t,178,1530,.58)*.38 + band(r,t,458,4170,.61)*.32)
    x += .15*band(r,t,47,312,.59) + .059*air_mode(r,t,81,17)
    x += .034*periodic_motor(t,48,.47) * (.87+.093*cycle(t,2,-.2))
    for i, when in enumerate((2.27,7.28,10.68,13.31)):
        contact=enclosure_hit(r,.35,METAL,(525,4690,.25,63),size=1.21+i*.071,damping=1.25)
        put(x,contact,when,.154-i*.014);put(x,contact,when+.089,.025);put(x,contact,when+.167,.026)
    return x


def beacon():
    t = tline(15.20)
    r = seed(7177)
    swell = .64 + .27*cycle(t,3,-.9) + .12*cycle(t,7,.34)
    x = swell*(band(r,t,91,1130,.53)*.38 + band(r,t,314,2660,.81)*.15)
    x += band(r,t,39,273,.56)*.18 + air_mode(r,t,103,22)*.093
    x += .027*air_mode(r,t,299,24)*cycle(t,4,.6) + .047*band(r,t,623,3710,.72)
    # Low sea foam rather than another horn; the fog beacon cue is a separate triggered sound.
    return x


def metal_tick():
    r=seed(459)
    x=enclosure_hit(r,.23,METAL,(970,6960,.39,105),size=.81)
    y=enclosure_hit(r,.12,FIBER,(137,2440,.18,82),size=1.02)
    put(x,y,.033,.29)
    return gentle(x,.002,.049)


def fog_signal():
    r=seed(5780)
    t=tline(.92)
    u=t/.92
    # Low compressed, damped harmonic to read as a single marine fog signal.
    p=2*np.pi*(149*t + 3.5*(1-np.exp(-t*7))/7)
    fog = (.53*np.sin(p)+.23*np.sin(p*2+.21)+.081*np.sin(p*3+.77))*(np.sin(np.pi*u)**1.34)*np.exp(-t*1.16)
    fog += .12*band(r,t,97,440,.33)*(np.sin(np.pi*u)**2)*np.exp(-t*2.3)
    return gentle(fog,.036,.129)


def enclosed_echo():
    r=seed(1206)
    t=tline(.53)
    x=np.zeros(len(t))
    p=enclosure_hit(r,.29,PIPE,(212,3290,.39,46),size=1.43,damping=.91)
    put(x,p,.006,.91);put(x,p,.053,.26);put(x,p,.124,.22);put(x,p,.207,.11)
    x += .028 * band(r,t,68,783,.67) * (np.sin(np.pi*t/.53)**2)
    return gentle(x,.0025,.103)


def encode(name, audio, peak_db):
    x = audio - np.mean(audio)
    v = np.max(np.abs(x))
    if not (np.isfinite(v) and v>0):
        raise ValueError(f"empty audio: {name}")
    x *= ((10 ** (peak_db / 20)) / v)
    dest = OUT / name
    args = ["-c:a","libvorbis","-q:a","3"] if dest.suffix==".ogg" else ["-c:a","libmp3lame","-b:a","80k"]
    with tempfile.TemporaryDirectory(dir=OUT) as scratch:
        tmp = Path(scratch)/name
        subprocess.run(["ffmpeg","-nostdin","-loglevel","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","pipe:0",
                        "-map_metadata","-1",*args,str(tmp)],input=x.astype("<f4").tobytes(),check=True)
        tmp.replace(dest)
    print(name, len(x)/SR, round(float(np.sqrt(np.mean(x*x))),3), dest.stat().st_size)


def main():
    for name, recipe, pk in (
        ("gerilimLabirent.ogg", maze, -8.8), ("gerilimHastane.ogg", hospital, -9.0),
        ("gerilimCati.ogg", rooftop, -8.7), ("gerilimLiman.ogg", harbor, -8.9), ("gerilimFener.ogg", beacon, -9.4),
        ("gerilimMetalTik.mp3", metal_tick, -7.8), ("gerilimFenerSinyal.mp3", fog_signal, -8.6),
        ("gerilimYanki.mp3", enclosed_echo, -8.2),
    ):
        encode(name,recipe(),pk)


if __name__=="__main__":
    main()
