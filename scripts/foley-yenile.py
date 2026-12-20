#!/usr/bin/env python3
"""Rebuild Kamera Oyunu physical foley/short cues (not music tracks).

Install NumPy, SciPy and FFmpeg in the authoring environment only. The output
MP3s are the sole runtime inputs. The three CC0 source previews are documented
in SESLER.md; pass a directory containing their ID-named MP3s to --recordings.
Uses the exact previous decoded durations via Git, even if the cue remixes
strike times within the sample. No file touched outside the explicitly named set.
"""
import argparse
import hashlib
from pathlib import Path
import subprocess
import tempfile
import zlib

import numpy as np
from scipy.signal import butter, sosfiltfilt

ROOT = Path(__file__).resolve().parents[1]
DIR = "assets/ses/oyunlar"
SR = 44100

# name, sound recipe, material/profile, variation, output peak dBFS
SYNTH = [
    ("kosuCarp1", "impact", "earth", 0, -6.7), ("kosuCarp2", "impact", "earth", 1, -6.7),
    ("halka", "air", "gate", 0, -8.4),
    ("kusCarp1", "impact", "cloth", 0, -7.0), ("kusCarp2", "impact", "cloth", 1, -7.0),
    ("topSek1", "impact", "turf", 0, -7.4), ("topSek2", "impact", "turf", 1, -7.4),
    ("trambolin", "net", "steel", 0, -7.0),
    ("duvarCarp", "impact", "mat", 0, -6.2),
    ("ipTakil", "trip", "mat", 0, -6.9),
    ("yakalandi", "signal", "caught", 0, -8.2),
    ("saklambacBasla", "signal", "start", 0, -8.7),
    ("aramaBasla", "signal", "search", 0, -8.5),
    ("sicakPing", "signal", "heat", 0, -11.0),
    ("bulundu", "signal", "found", 0, -7.5),
    ("kepceDolu", "latch", "bucket", 0, -7.5),
    ("bolumTamam", "latch", "lift", 0, -7.5),
    ("parkTamam", "latch", "brake", 0, -8.0),
    ("hafizaNota1", "memory", "wood", 0, -8.2),
    ("hafizaNota2", "memory", "wood", 1, -8.2),
    ("hafizaNota3", "memory", "wood", 2, -8.2),
    ("hafizaHata", "signal", "wrong", 0, -7.8),
    ("pelusTut1", "latch", "carton", 0, -8.0), ("pelusTut2", "latch", "carton", 1, -8.0),
    ("penceTut", "latch", "grip", 0, -7.9),
    ("odulBirak", "tray", "carton", 0, -6.6),
    ("penceTur", "latch", "payout", 0, -7.5),
    ("superZipla", "air", "lift", 0, -7.6),
    ("bulutPuf", "air", "cloud", 0, -9.1),
    ("asagiDus", "air", "fall", 0, -8.2),
    ("blokKoy1", "slabs", "place", 0, -7.1), ("blokKoy2", "slabs", "place", 1, -7.1),
    ("blokKes", "slabs", "edge", 0, -7.5),
    ("kuleYikil", "slabs", "scatter", 0, -6.4),
    ("kuleMukemmel", "slabs", "align", 0, -6.7),
    ("hokeyVur1", "rinks", "striker", 0, -7.0), ("hokeyVur2", "rinks", "striker", 1, -7.0),
    ("hokeyBant", "rinks", "rail", 0, -7.1),
    ("tokmakKay", "rinks", "glide", 0, -9.2),
    ("masaGol", "rinks", "score", 0, -6.8), ("masaGolYeme", "rinks", "concede", 1, -6.8),
    ("vagonEkle", "latch", "rail", 0, -7.3),
    ("inciAl", "water", "shell", 0, -8.5),
    ("ayKristal", "impact", "mineral", 0, -7.8),
    ("sorfTopla", "water", "spray", 0, -8.1),
    ("kagitAl", "air", "paper", 0, -7.9),
    ("atesSondu", "air", "steam", 0, -8.5),
]

RECORDS = {
    # id, author, verified original preview digest, source onset seconds, bandpass, output peak dBFS
    "bowlingAt": ("128969", "driftworks", "c15957d39488ce0167ee9d92d8c61b24b8683ebfa2b8ad5aa0cec15c4dc99578", .030, 44, 5650, -6.7),
    "lobutDevril1": ("766871", "ZusIsKing", "85f2e27b68cbb2b547defd619c9ded895a41ccabe6f34b3ba46825156b0c99d9", .005, 62, 7250, -6.0),
    "lobutDevril2": ("441856", "Yarmonics", "78bee755f862968117ee920b726c4224c067ad2ac6af2c15b8b30aba9cd07f49", .825, 68, 6850, -6.6),
}
# modal frequencies, gain and damping (s^-1) of small structures and impulse tissue.
MATERIALS = {
    "earth": [(85,.65,25),(142,.29,27),(255,.23,42),(474,.12,91),(1011,.06,115)],
    "cloth": [(108,.33,43),(181,.42,46),(341,.21,61),(733,.06,120)],
    "turf": [(97,.65,44),(154,.4,42),(229,.20,67),(490,.13,103)],
    "mat": [(68,.7,19),(132,.37,31),(231,.34,42),(529,.13,84),(982,.055,94)],
    "concrete": [(76,.8,28),(159,.54,37),(263,.30,43),(697,.11,63),(1423,.08,98)],
    "carton": [(115,.46,36),(262,.40,41),(453,.20,72),(835,.14,95),(1594,.12,99)],
    "steel": [(129,.36,29),(229,.46,35),(551,.31,43),(951,.14,65),(1563,.19,46),(2637,.08,84)],
    "wood": [(141,.24,38),(341,.67,35),(634,.36,44),(1073,.13,74),(1867,.12,100)],
    "resin": [(216,.40,47),(479,.50,44),(731,.31,39),(1231,.22,71),(2511,.16,96)],
    "mineral": [(171,.32,25),(478,.58,27),(720,.26,39),(1217,.19,54),(2309,.09,73)],
}
CONTACT = {
    # broad band of contact grit, amount and decay
    "earth": (110,1660,.43,33), "cloth": (180,1950,.53,49),
    "turf": (140,2220,.25,42), "mat": (112,1810,.23,38),
    "concrete":(173,5250,.29,49), "carton":(390,5100,.37,60),
    "steel":(790,7280,.39,63), "wood":(430,5390,.39,60),
    "resin":(580,6190,.33,71), "mineral":(270,6120,.26,49),
}


def pad(sec):
    return np.zeros(max(24, round(sec * SR)), dtype=np.float64)


def tline(n):
    return np.arange(n) / SR


def envelope_gate(x, a=.002, b=.038):
    a, b = min(round(a*SR), len(x)//3), min(round(b*SR),len(x)//3)
    if a > 1:
        x[:a] *= .5 - .5*np.cos(np.linspace(0,np.pi,a))
    if b > 1:
        x[-b:] *= .5 + .5*np.cos(np.linspace(0,np.pi,b))
    return x


def bp(x, lo, hi):
    return sosfiltfilt(butter(2, (lo,hi), "bandpass", fs=SR, output="sos"), x)


def bipolar_noise(rng, n, lo, hi):
    x = bp(rng.normal(size=n), lo, hi)
    return x / max(.0001, np.sqrt(np.mean(x*x)))


def add(out, sample, time=0, gain=1):
    i = round(time*SR)
    n = min(len(sample), len(out)-i)
    if n > 0:
        out[i:i+n] += sample[:n]*gain


def panel(rng, sec, mat, size=1, compression=1):
    x = pad(sec)
    t = tline(len(x))
    lo,hi,no,nd = CONTACT[mat]
    x += no * bipolar_noise(rng,len(t),lo,hi)*np.exp(-nd*t)
    for hz,gain,damp in MATERIALS[mat]:
        phi = rng.uniform(-.24,.24)
        x += gain*np.sin(2*np.pi*hz*(1+phi*.082)*t/size+phi)*np.exp(-t*damp/compression)
    # Wool/rubber contacts have a slower rise than a bare steel or acrylic strike.
    rise = .0045 if mat in ("cloth","turf","mat") else .0018
    return envelope_gate(x,rise, .033)


def scrape(rng, sec, ranges, curve=(1, .58, .22), crackles=0):
    x = pad(sec)
    t = tline(len(x))
    u=t/(len(t)/SR)
    for j,(lo,hi) in enumerate(ranges):
        # shifts spectrum continuously without pitch-sliding an oscillator
        sw = 1 if len(ranges)==1 else (1-u if j==0 else .28+u)
        x += bipolar_noise(rng,len(t),lo,hi) * sw * curve[j]
    x *= np.sin(np.pi*u)**1.48
    for _ in range(crackles):
        when = rng.uniform(sec*.14,sec*.82)
        burst = bipolar_noise(rng,200,900,6800)*np.exp(-tline(200)*2800)
        add(x, burst, when, rng.uniform(.015,.091))
    return envelope_gate(x,.002,.027)


def cover_room(rng, x, length=.063, gain=.06, low=400, high=5200):
    # Short sparse reflections, without a stereo delay for moving FX.
    copy = bp(x.copy(), low, high)
    for frac,c in ((.31,.52),(.55,-.24),(.91,.30)):
        add(x,copy,length*frac,gain*c)
    return x


def render(name, recipe, variant, v, length):
    rng = np.random.default_rng(zlib.crc32(name.encode("utf-8")) ^ 0x90D7AF31)
    dur = length / SR
    x = np.zeros(length)
    cap = lambda sec: min(sec, dur)
    if recipe == "impact":
        spec = {
            "earth": (.91, "earth", .21, .13, (160,1650),(370,4450)),
            "cloth": (.82, "cloth", .16, .25, (175,1950),(600,3900)),
            "turf": (.70, "turf", .135, .09, (105,1050),(420,2290)),
            "mat": (1.13, "mat", .24, .09, (190,1550),(570,2760)),
            "mineral": (.77, "mineral", .42, .22, (390,2900),(1200,6700)),
        }[variant]
        size, mat, strike, friction, a, b = spec
        add(x,panel(rng,cap(strike),mat,size+v*.075,1+v*.08),.002,.85)
        add(x,scrape(rng,cap(.24),(a,b),crackles=2+(variant=="mineral")*5),.014,friction)
        if variant in ("earth","mineral"):
            add(x,panel(rng,cap(.11),"mat" if variant=="earth" else "mineral",size*1.19),.075+v*.009,.16)
        cover_room(rng,x,gain=.08)
    elif recipe == "air":
        win, a, b, sc = {
            "gate": (.28,(95,1320),(520,3510),.24), "lift": (.41,(53,740),(309,2240),.35),
            "cloud": (.31,(97,1030),(416,2150),.09), "fall": (.35,(85,890),(236,3350),.18),
            "paper": (.32,(620,4020),(980,6700),.12), "steam": (.69,(1050,4160),(2170,6950),.075),
        }[variant]
        move = scrape(rng,cap(win),(a,b),curve=(1,.43,.19),crackles=9 if variant in ("paper","gate","steam") else 2)
        if variant == "fall":
            move *= np.linspace(.98,.39,len(move))
        elif variant == "lift":
            move *= np.linspace(.37,1.27,len(move))
        add(x,move,0,.83)
        add(x,panel(rng,cap(.13),"carton" if variant=="paper" else "cloth",0.76+sc),cap(win)*.51,sc)
    elif recipe == "net":
        add(x,panel(rng,cap(.20),"turf",1.05),.003,.82)
        add(x,scrape(rng,cap(.23),((160,1380),(620,3980)),crackles=9),.016,.47)
        add(x,panel(rng,cap(.18),"steel",1.29,1.12),.059,.22)
        add(x,panel(rng,cap(.11),"mat",.91),.124,.19)
        cover_room(rng,x,gain=.11)
    elif recipe == "trip":
        add(x,scrape(rng,cap(.16),((210,2260),(660,5400)),crackles=8),.0,.64)
        add(x,panel(rng,cap(.16),"mat",.92),cap(.041),.80)
        add(x,scrape(rng,cap(.17),((180,1980),(720,3200)),crackles=4),cap(.077),.31)
    elif recipe == "memory":
        f = (212, 264, 436)[v]
        t = tline(length)
        p = 2*np.pi*f*t
        x += .65*np.sin(p)*np.exp(-t*9) + .20*np.sin(p*2.75+.04)*np.exp(-t*23) + .071*np.sin(p*4.64+.16)*np.exp(-t*27)
        add(x,panel(rng,cap(.095),"wood",.9+v*.23),0,.32)
        cover_room(rng,x,gain=.10)
    elif recipe == "signal":
        # Recognition is established through cadence, not a glissando/jingle.
        events = {
            "caught": ((0,1.44,.83),(.115,1.27,.46)),
            "start": ((0,1.24,.53),(.20,.97,.91)),
            "search": ((0,.90,.81),(.073,1.10,.47)),
            "heat": ((0,.81,.55),),
            "found": ((0,.89,.68),(.090,1.27,.90)),
            "wrong": ((0,1.22,.84),(.124,1.46,.33)),
        }[variant]
        for when,size,strength in events:
            add(x,panel(rng,cap(.22),"wood" if variant in ("heat","start") else "mat",size,1.22),when,strength)
            add(x,panel(rng,cap(.105),"steel",size*.77),when+.012,strength*.18)
        cover_room(rng,x,gain=.095,low=170)
    elif recipe == "latch":
        # Differences are physical: handbrake ratchet, coupler, tray lever or small parcel.
        events = {
            "bucket": [(0,"concrete",1.20,.7),(.056,"steel",1.13,.47),(.104,"earth",1.33,.36)],
            "lift": [(0,"steel",1.34,.57),(.064,"steel",.90,.81),(.142,"mat",1.36,.25)],
            "brake": [(0,"steel",.70,.41),(.027,"steel",.84,.44),(.061,"resin",1.03,.38),(.099,"steel",1.06,.56)],
            "carton": [(0,"steel",.84,.49),(.031,"carton",.83,.74),(.060,"cloth",1.07,.38)],
            "grip": [(0,"steel",.74,.51),(.037,"resin",1.0,.69),(.068,"steel",.79,.41)],
            "payout": [(0,"carton",1.0,.53),(.065,"steel",.88,.68),(.121,"steel",1.17,.58),(.164,"mat",1.02,.40)],
            "rail": [(0,"steel",1.42,.91),(.036,"steel",.88,.57),(.092,"steel",1.03,.40),(.138,"concrete",1.16,.42)],
        }[variant]
        for when,mat,size,gain in events:
            add(x,panel(rng,cap(.145),mat,size+v*.15),when+v*.004,gain)
        add(x,scrape(rng,cap(.17),((630,2080),(1250,4890)),crackles=5),.003,.10 if variant=="carton" else .16)
        cover_room(rng,x,gain=.12 if variant=="rail" else .07)
    elif recipe == "tray":
        add(x,panel(rng,cap(.21),"carton",1.13),0,.87)
        add(x,panel(rng,cap(.21),"steel",1.18),.021,.39)
        add(x,panel(rng,cap(.21),"mat",1.00),.086,.43)
        cover_room(rng,x,gain=.10)
    elif recipe == "slabs":
        events = {
            "place": [(0,"concrete",1.23,.79),(.028,"steel",1.02,.31),(.059,"earth",1.02,.26)],
            "edge": [(0,"concrete",.91,.72),(.030,"steel",.72,.41),(.070,"concrete",.86,.29)],
            "scatter": [(0,"concrete",1.30,.84),(.046,"concrete",.91,.65),(.089,"steel",.90,.43),(.138,"concrete",1.04,.56),(.214,"earth",1.08,.62),(.285,"concrete",.73,.33),(.331,"mat",.98,.29)],
            "align": [(0,"concrete",1.37,.88),(.023,"steel",.77,.54),(.05,"mat",1.43,.44)],
        }[variant]
        for when,mat,size,gain in events:
            add(x,panel(rng,cap(.21),mat,size+v*.11,1.22),when+v*.005,gain)
        add(x,scrape(rng,cap(.23),((160,1450),(750,5220)),crackles=12),.012,.39 if variant in ("scatter","edge") else .23)
        cover_room(rng,x,gain=.14)
    elif recipe == "rinks":
        events = {
            "striker": [(0,"resin",.83,.84),(.019,"steel",.77,.31)],
            "rail": [(0,"wood",1.13,.63),(.016,"resin",.94,.58)],
            "glide": [],
            "score": [(0,"resin",.93,.84),(.033,"steel",1.12,.47),(.083,"mat",1.0,.61),(.159,"carton",.94,.23)],
            "concede": [(0,"resin",1.16,.78),(.041,"wood",1.36,.58),(.081,"steel",1.18,.45),(.164,"mat",1.13,.32)],
        }[variant]
        for when,mat,size,gain in events:
            add(x,panel(rng,cap(.17),mat,size-v*.064),when,gain)
        if variant=="glide":
            add(x,scrape(rng,cap(.28),((1760,4190),(740,2700)),crackles=4),.003,.50)
        cover_room(rng,x,gain=.105,low=255)
    elif recipe == "water":
        add(x,scrape(rng,cap(.29),((130,1580),(760,4300)),crackles=19),.002,.62)
        add(x,panel(rng,cap(.17),"mineral" if variant=="shell" else "mat",.86),.026,.54)
        add(x,scrape(rng,cap(.16),((330,2250),(2100,6210)),crackles=9),.121,.22)
    else:
        raise RuntimeError(recipe)
    return envelope_gate(x, .0015, .039)


def decode(source):
    pcm = subprocess.check_output(
        ["ffmpeg","-nostdin","-loglevel","error","-i",str(source),"-vn","-ac","1","-ar",str(SR),"-f","f32le","pipe:1"],
    )
    return np.frombuffer(pcm,dtype="<f4").astype(np.float64)


def ref_samples(path,ref):
    # A seekable input lets FFmpeg honour the previous MP3's encoder-delay/padding headers.
    data = subprocess.check_output(["git","-C",str(ROOT),"show",f"{ref}:{path}"])
    with tempfile.NamedTemporaryFile(suffix=".mp3") as temp:
        temp.write(data)
        temp.flush()
        return decode(temp.name)


def encode(path,x,peak):
    x=np.asarray(x,dtype=np.float64)
    x=x*(10**(peak/20))/max(.00001,np.max(np.abs(x)))
    assert np.isfinite(x).all()
    destination = ROOT / path
    with tempfile.NamedTemporaryFile(suffix=".mp3",dir=destination.parent) as temp:
        subprocess.run(
            ["ffmpeg","-nostdin","-loglevel","error","-y","-f","f32le","-ar",str(SR),"-ac","1","-i","pipe:0","-map_metadata","-1","-codec:a","libmp3lame","-b:a","96k",temp.name],
            input=x.astype("<f4").tobytes(),check=True,
        )
        # Copy bytes only after a correct encode, retaining the tracked file's permissions.
        destination.write_bytes(Path(temp.name).read_bytes())


def render_recording(directory,name,length,metadata):
    ident, author, digest, onset, lo, hi, _peak = metadata
    src = directory / (ident+".mp3")
    if hashlib.sha256(src.read_bytes()).hexdigest() != digest:
        raise ValueError(f"{ident}: not the CC0 source preview expected ({author})")
    x = bp(decode(src),lo,hi)
    start = round(onset * SR)
    y = np.pad(x[start:start+length], (0, max(0,length-len(x)+start)))
    # Tail fades within the original length, and small room tails stay audible.
    return envelope_gate(y.copy(), .003 if name == "bowlingAt" else .0017, .090 if name == "bowlingAt" else .067)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-ref", default="f1fa084", help="Git revision with the previous (duration reference) effect files")
    parser.add_argument("--recordings", type=Path, help="Directory containing official Freesound previews for the 3 CC0 bowling sounds")
    parser.add_argument("--only", choices=("foley","bowling"), help="Regenerate one subset")
    args = parser.parse_args()
    if not args.recordings and args.only != "foley":
        parser.error("--recordings is required for bowling; use --only foley without downloaded files")
    if args.only != "bowling":
        for name,recipe,variant,v,peak in SYNTH:
            path=f"{DIR}/{name}.mp3"
            length=len(ref_samples(path,args.source_ref))
            encode(path,render(name,recipe,variant,v,length),peak)
    if args.only != "foley":
        for name,metadata in RECORDS.items():
            path=f"{DIR}/{name}.mp3"
            length=len(ref_samples(path,args.source_ref))
            encode(path,render_recording(args.recordings,name,length,metadata),metadata[-1])


if __name__=="__main__":
    main()
