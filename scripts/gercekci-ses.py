#!/usr/bin/env python3
"""Regenerate the original UI/score cues and the remastered ambience.

Requires numpy, scipy, FFmpeg and the source audio Git commit (e2f4fd6).
No external audio downloads. Run from any working directory.
"""
import argparse
import math
from pathlib import Path
import subprocess

import numpy as np
from scipy.signal import butter, sosfiltfilt

ROOT = Path(__file__).resolve().parents[1]
RATE = 44100
RNG = np.random.default_rng(1954)


def time(seconds):
    return np.arange(round(seconds * RATE)) / RATE


def filtered(x, lo, hi):
    sos = butter(2, (lo, hi), btype='bandpass', fs=RATE, output='sos')
    return sosfiltfilt(sos, x, axis=0)


def noise(t, lo, hi):
    y = filtered(RNG.normal(size=len(t)), lo, hi)
    return y / max(np.sqrt(np.mean(y*y)), 1e-7)


def body(t, hz, decay, bend=0, color=.24):
    # Polyharmonic, quickly damped body. No isolated pure beeps.
    p = 2*np.pi*(hz*t + bend*(1 - np.exp(-t*22))/22)
    return (np.sin(p) + color*np.sin(2*p+.19) + .065*np.sin(3*p+.53))*np.exp(-t*decay)


def metal(t, hz, decay, taps=.08):
    p = 2*np.pi*hz*t
    return (np.sin(p)*np.exp(-t*decay) + .38*np.sin(1.53*p+.23)*np.exp(-t*(decay+5))
            + .22*np.sin(2.18*p+.91)*np.exp(-t*(decay+9))
            + .13*np.sin(3.47*p+.14)*np.exp(-t*(decay+15))
            + taps*noise(t, 1050, 7200)*np.exp(-t*92))


def gate(y, fade_in=.003, fade_out=.052):
    y = y.copy()
    a, b = round(RATE*fade_in), round(RATE*fade_out)
    if a:
        ramp = np.linspace(0, 1, a)
        y[:a] *= ramp[:,None] if y.ndim == 2 else ramp
    if b:
        ramp = np.linspace(1, 0, b)
        y[-b:] *= ramp[:,None] if y.ndim == 2 else ramp
    return y


def mix_at(y, at, x, gain=1):
    i = round(RATE*at)
    n = min(len(x), len(y)-i)
    if n > 0:
        y[i:i+n] += gain*x[:n]


def impact(seconds, hz, decay, sand=.18):
    t = time(seconds)
    return gate(.54*body(t, hz, decay, bend=hz*.45) +
                sand*noise(t, 580, 2880)*np.exp(-t*(decay*2.6)) +
                .17*noise(t, 82, 580)*np.exp(-t*(decay*1.1)), .002, min(.06, seconds/3))


def cue(seconds, hz, notes, *, bright=False, heavy=False):
    y = impact(seconds, hz, 16 if heavy else 23, .2 if heavy else .12)
    for at, pitch, gain, decay in notes:
        t = time(max(.02, seconds-at))
        y0 = metal(t, pitch, decay, .027) if bright else body(t, pitch, decay, bend=2.6, color=.31)
        mix_at(y, at, gate(y0, .007, min((seconds-at)/3, .09)), gain)
    return gate(y, .003, min(.07, seconds/3))


def encode(rel, y, peak, bitrate='96k'):
    # Preserve the original asset's extension for WebAudio and Capacitor.
    path = ROOT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    divisor = max(np.max(np.abs(y)), .00001)
    pcm = (y * ((10 ** (peak/20))/divisor)).astype('<f4', copy=False)
    args = ['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-f', 'f32le',
            '-ar', str(RATE), '-ac', str(2 if pcm.ndim == 2 else 1), '-i', 'pipe:0', '-map_metadata', '-1']
    args += ['-c:a', 'libvorbis', '-q:a', '4'] if path.suffix == '.ogg' else ['-c:a', 'libmp3lame', '-b:a', bitrate]
    # Longer original music loops retain stereo; transient SFX stay mono.
    subprocess.run([*args, str(path)], input=pcm.tobytes(), check=True)


def original(rel, ref):
    raw = subprocess.check_output(['git', '-C', str(ROOT), 'show', f'{ref}:{rel}'])
    pcm = subprocess.check_output(['ffmpeg', '-nostdin', '-loglevel', 'error', '-i', 'pipe:0',
                                   '-vn', '-ar', str(RATE), '-ac', '1', '-f', 'f32le', 'pipe:1'], input=raw)
    return np.frombuffer(pcm, dtype='<f4').astype('float64')


def handle_oneshots():
    specs = {
        'tikla': (.126, 183, [(0.008, 674, .13, 37)], False, False, -11),
        'geriSayim': (.207, 155, [(0.017, 402, .24, 24)], False, False, -8.5),
        'dogru': (.41, 121, [(.032, 321, .18, 10), (.097, 481, .11, 11)], True, False, -8),
        'yanlis': (.34, 171, [(.048, 111, .28, 10)], False, True, -7),
        'basari': (.74, 97, [(.08, 219, .14, 6), (.21, 329, .13, 7), (.31, 440, .08, 7)], True, False, -7.5),
        'bonus': (.69, 113, [(.029, 252, .23, 9), (.107, 378, .14, 10), (.153, 566, .09, 10)], True, False, -7.5),
        'seviye': (1.05, 83, [(.026, 165, .24, 4.4), (.147, 247, .18, 4.6), (.34, 330, .14, 5.6)], True, True, -7),
        'kazan': (1.42, 69, [(.06, 146.8, .29, 3), (.25, 220, .19, 2.7), (.48, 293.7, .13, 3), (.53, 349.2, .11, 3)], False, True, -7),
        'kaybet': (.91, 101, [(.023, 147, .20, 4.8), (.165, 98, .26, 4.1)], False, True, -7.5),
        'sureBitti': (.72, 110, [(.028, 164, .26, 6), (.162, 111, .37, 6)], False, True, -8),
        'kalp': (.47, 90, [(.087, 121, .21, 10), (.15, 242, .10, 13)], False, True, -9),
    }
    for name, (seconds, hz, notes, bright, heavy, peak) in specs.items():
        encode(f'assets/ses/genel/{name}.mp3', cue(seconds, hz, notes, bright=bright, heavy=heavy), peak)
    # A dense stone/metal contact followed by distinct crystal resonances, rather than a coin jingle.
    gem = impact(.399, 167, 29, .22)
    t = time(.36)
    mix_at(gem, .013, gate(metal(t, 522, 14, .024), .008, .069), .37)
    mix_at(gem, .033, gate(metal(t, 786, 19, .031), .011, .06), .13)
    encode('assets/ses/elmaslar/elmas.mp3', gate(gem), -6.2)
    t = time(.31)
    lift = impact(.31, 104, 20, .25)
    lift += .095*noise(t, 220, 3400)*np.sin(np.pi*t/.31)**2
    encode('assets/ses/genel/zipla.mp3', gate(lift), -8)
    encode('assets/ses/oyunlar/ipucuBoing.mp3', cue(.31, 155, [(.049, 306, .12, 15)]), -9)

    # Dur-Kalk uses this cue as a structural timer. Keep original lengths; the final three beats
    # give the player the same warning window even when playback speed is adjusted by the game.
    phrase = np.zeros(round(3.60*RATE))
    for i, at in enumerate([.04, .41, .78, 1.15, 1.52, 1.89, 2.26, 2.63, 3.00, 3.37]):
        hit = impact(.18, 75 if i < 7 else 97 - 10*(i-7), 22, .13)
        mix_at(phrase, at, hit, .63 if i < 7 else .92)
        if i < 7:
            notes = [50, 57, 60] if i < 4 else [48, 55, 58]
            mix_at(phrase, at, key(time(.33), notes[i%3], 'felt'), .48)
    encode('assets/ses/oyunlar/durKalkSarki.mp3', gate(phrase, .006, .06), -7)
    encode('assets/ses/oyunlar/durKalkDur.mp3', cue(.36, 87, [(.067, 131, .22, 9)], heavy=True), -6.5)


def fabric_ambiences(ref):
    # Sound beds are real source textures kept from the licensed asset pack,
    # perspective-filtered with added original low/full-band texture as appropriate.
    settings = {
        'arabaMotor': (62, 2100, 68, 320, .19, -6.5),
        'motorMotor': (68, 3100, 82, 420, .11, -6),
        'ruzgar': (93, 2860, 154, 2050, .37, -9),
        'tankPalet': (59, 2950, 95, 620, .19, -6.5),
        'heliPervane': (51, 2800, 82, 490, .14, -6.5),
        'bisikletPedal': (110, 4300, 185, 2150, .13, -8.5),
        'suSikma': (170, 5840, 680, 3930, .18, -8),
        'ufoSes': (49, 1700, 96, 930, .35, -7.5),
        'trenCuf': (52, 3560, 145, 2350, .10, -7),
        'uzayMotor': (49, 2150, 74, 570, .34, -7.5),
        'dalgaDongu': (113, 5400, 218, 3600, .35, -8.5),
        'denizaltiMotor': (46, 1430, 71, 520, .22, -8),
        'balonAlev': (73, 4100, 170, 2330, .28, -7),
    }
    for name, (lo, hi, low_lo, low_hi, blend, peak) in settings.items():
        rel = f'assets/ses/oyunlar/{name}.ogg'
        x = filtered(original(rel, ref), lo, hi)
        t = np.arange(len(x))/RATE
        bed = noise(t, low_lo, low_hi)
        bed *= 1 + .19*np.sin(2*np.pi*(1.0 if name == 'bisikletPedal' else .53)*t + .6)
        x = x + bed*np.sqrt(np.mean(x*x))*blend
        # Smooth out loop seams with an equal-power-family complementary window.
        n = min(round(RATE*.16), len(x)//7)
        a = .5 - .5*np.cos(np.linspace(0, np.pi, n))
        x = np.concatenate((x[-n:]*(1-a) + x[:n]*a, x[n:-n]))
        encode(rel, x, peak)


def midi(n):
    return 440 * (2 ** ((n-69)/12))


def key(t, midi_n, color):
    f = midi(midi_n)
    p = 2*np.pi*f*t
    if color == 'warm':
        y = (.85*np.sin(p) + .29*np.sin(2*p+1.2)*np.exp(-t*2.0)
             + .085*np.sin(3.001*p+.3)*np.exp(-t*4) + .047*np.sin(5.01*p+.9)*np.exp(-t*9))
    else:
        y = (.65*np.sin(p+.2) + .24*np.sin(1.998*p+.7)*np.exp(-t*1.8)
             + .10*np.sin(3.018*p)*np.exp(-t*4) + .067*np.sin(4.047*p+.3)*np.exp(-t*5))
    return gate(y*np.exp(-t*(1.18 if color == 'warm' else 1.71)), .026, .22)


def score(scene):
    # 16-bar original underscore; minor seventh / suspended voicings, acoustic-like key attacks,
    # a soft detuned tonal bed and occasional muted pulse. The score is not a chiptune.
    bpm = {'menu': 73, 'oyun': 96, 'acikHava': 79}[scene]
    beat = 60/bpm
    seconds = 16 * 4 * beat
    out = np.zeros((round(seconds*RATE), 2))
    themes = {
        'menu': [(38, (53, 57, 60, 64)), (34, (53, 57, 58, 62)), (41, (53, 55, 57, 60)), (36, (52, 55, 59, 62))],
        'oyun': [(38, (53, 57, 60, 64)), (36, (55, 57, 62, 64)), (34, (53, 57, 58, 62)), (45, (55, 57, 60, 64))],
        'acikHava': [(43, (58, 62, 65, 69)), (39, (55, 58, 62, 65)), (46, (58, 60, 65, 67)), (41, (57, 60, 63, 67))],
    }
    t = time(4*beat)
    pan = [(.95,.55), (.59,.90), (.73,.95), (.94,.70)]
    for bar in range(16):
        start = 4*bar*beat
        low, stack = themes[scene][bar//2 % 4]
        pad_env = np.sin(np.pi*t/(4*beat))**1.65
        for slot, n in enumerate(stack):
            f = midi(n)
            p = np.array(pan[slot])
            bed = .035 * pad_env*(np.sin(2*np.pi*f*t+slot*.89) + .47*np.sin(2*np.pi*(f*1.0019)*t+slot*.41)
                                  + .12*np.sin(2*np.pi*f*2.001*t+.23))
            mix_at(out, start, bed[:,None]*p[None,:])
        for j in ([0., 1.75, 3.] if scene == 'oyun' else [0., 2.5]):
            h = time(min(1.65, (4-j)*beat))
            mix_at(out, start+j*beat, gate(body(h, midi(low), 2.6, 0.035, .24), .07, .19)[:,None]*np.array([.18,.18])[None,:])
        if scene == 'oyun':
            for j in [0, 2.5] if bar%2==0 else [0, 1.75, 3.25]:
                sample = impact(.24, 57, 13, .09)
                mix_at(out, start+j*beat, sample[:,None]*np.array([.16,.15])[None,:])
            for j in [1.0, 3.0]:
                h = time(.123)
                sh = gate(noise(h, 1110, 4400)*np.exp(-h*39), .006, .02)
                mix_at(out, start+j*beat+.012, sh[:,None]*np.array([.014,.019])[None,:])
        if scene != 'oyun' or bar%2 == 1:
            for idx, j in enumerate([.45, 1.7, 2.85] if bar%2 else [.62, 2.0]):
                tone = stack[(idx+(bar//2)+1)%4] + (12 if scene != 'oyun' else 0)
                h = time(1.82)
                pl = key(h, tone, 'warm' if scene == 'menu' else 'felt')
                mix_at(out, start+j*beat, pl[:,None]*np.array(pan[(idx+bar)%4])[None,:], .085 if scene == 'menu' else .106)
                mix_at(out, start+j*beat+.30, pl[:,None]*np.array(pan[(idx+bar+2)%4])[None,:], .020)
    out = filtered(out, 40, 7500)
    # Preserve a continuous background under menu changes; clip switches already cross-fade in-game.
    return gate(out, .14, .24)


def main():
    global RNG
    p = argparse.ArgumentParser()
    p.add_argument('--source-ref', default='e2f4fd6', help='Original licensed ambience Git revision')
    p.add_argument('--only', choices=['ui','ambience','score'])
    args = p.parse_args()
    if args.only in (None, 'ui'):
        RNG = np.random.default_rng(1954)
        handle_oneshots()
    if args.only in (None, 'ambience'):
        RNG = np.random.default_rng(1955)
        fabric_ambiences(args.source_ref)
    if args.only in (None, 'score'):
        RNG = np.random.default_rng(1956)
        for name, path in [('menu','assets/ses/muzik-menu.ogg'),('oyun','assets/ses/muzik-oyun.ogg'),('acikHava','assets/ses/muzik/acikHava.ogg')]:
            encode(path, score(name), -7.5)


if __name__ == '__main__':
    main()
