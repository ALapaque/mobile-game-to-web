#!/usr/bin/env python3
"""Fabrique sounds/*.mp3 et js/sounds.js.

  npm pack game-sound-effects@0.2.6 && tar xzf game-sound-effects-0.2.6.tgz
  python3 tools/sons.py package/public/sounds dossier-des-instruments

Le second dossier contient trumpet.js, tuba.js, trombone.js et clarinet.js,
pris dans gleitz/midi-js-soundfonts (FluidR3_GM, fichiers *-mp3.js). Demande numpy et ffmpeg. Auteurs : sounds/CREDITS.md
"""
import base64, json, os, re, subprocess, sys
import numpy as np
SR, SRC, INST = 44100, sys.argv[1], sys.argv[2]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); rng = np.random.default_rng(3); used = set()

def decode(args, data=None):
    r = subprocess.run(['ffmpeg', '-v', 'error', *args, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], input=data, capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(float)
def load(n): used.add(n); return decode(['-i', f'{SRC}/{n}.mp3'])
def band(x, lo=0, hi=22050):
    n = len(x) + 4096; F = np.fft.rfftfreq(n, 1 / SR); H = np.ones_like(F)
    if lo: H *= 1 / np.sqrt(1 + (lo / np.maximum(F, 1e-3)) ** 4)
    if hi < 22050: H *= 1 / np.sqrt(1 + (F / hi) ** 4)
    return np.fft.irfft(np.fft.rfft(x, n) * H, n)[:len(x)]
def norm(x, p=1): return x * p / max(1e-6, np.abs(x).max())
def fit(x, d, fade=.5, attack=.002):
    n = min(len(x), int(d * SR)); x = x[:n].copy(); f = int(n * fade); a = int(attack * SR)
    if f: x[-f:] *= np.linspace(1, 0, f) ** 2
    if a: x[:a] *= np.linspace(0, 1, a)
    return x
def trim(x): i = np.argmax(np.abs(x) > .02 * np.abs(x).max()); return x[max(0, i - 40):]
def S(n, d=9, r=1, at=0, g=1, lo=0, hi=22050, fade=.5, start=0, attack=.002):
    x = trim(load(n))[int(start * SR):]; x = np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
    x = fit(x, d, fade, attack); return (at, g, norm(band(x, lo, hi) if lo or hi < 22050 else x))
def mix(*L, peak=.85, k=0):
    o = np.zeros(max(int(a * SR) + len(x) for a, g, x in L))
    for a, g, x in L: i = int(a * SR); o[i:i + len(x)] += x * g
    o = norm(o); return norm(np.tanh(o * k), peak) if k else norm(o, peak)

bank = {}
def note(inst, m):                                  # une note enregistrée de l'instrument
    if inst not in bank: bank[inst] = dict(re.findall(r'"([A-G]b?\d)":\s*"data:audio/mp3;base64,([^"]+)"', open(f'{INST}/{inst}.js').read()))
    if (inst, m) not in bank:
        name = 'C Db D Eb E F Gb G Ab A Bb B'.split()[m % 12] + str(m // 12 - 1)
        bank[inst, m] = decode(['-f', 'mp3', '-i', '-'], base64.b64decode(bank[inst][name]))
    return bank[inst, m]
def N(inst, m, d, g=1, at=0, rel=.09):
    x = note(inst, m); n = min(len(x), int((d + rel) * SR)); x = x[:n].copy(); r = min(n, int(rel * SR)); x[-r:] *= np.linspace(1, 0, r); return (at, g, x)

OG, FS, IM, RP, UI = 'opengameart/', 'freesound/', 'impact-sounds/', 'rpg-audio/', 'interface-sounds/'
def whistle(ds, g=.5):                              # sifflet à bille : deux fréquences proches, hachées par la bille
    L, at = [], 0
    for d in ds:
        t = np.arange(int(d * SR)) / SR; am = .55 + .45 * np.sin(2 * np.pi * 38 * t + 1.5 * np.sin(2 * np.pi * 5 * t)); x = (np.sin(2 * np.pi * 2350 * t) + .8 * np.sin(2 * np.pi * 2790 * t) + .12 * rng.standard_normal(len(t))) * am
        e = np.minimum(1, t / .012) * np.minimum(1, (d - t) / .03); L.append((at, g, band(x * e, 900, 7000))); at += d + .07
    return L
B = {}
B['kick'] = [mix(S(IM + f'impactSoft_heavy_00{i}', .22, 1.15), S(IM + 'impactPunch_medium_002', .16, 1.1, g=.7), S(IM + f'footstep_grass_00{i}', .15, 1, g=.35), k=1.5) for i in (0, 2)]
B['air'] = [mix(S(OG + 'whoosh-1', .5, .8, lo=150))]
B['bounce'] = [mix(S(IM + f'impactSoft_medium_00{i}', .14, 1.1), S(IM + f'footstep_grass_00{i}', .12, .9, g=.4)) for i in (1, 3)]
B['net'] = [mix(S(RP + 'cloth3', .5, .8), S(OG + 'whoosh-4', .4, .9, g=.6), S(RP + 'cloth1', .35, 1.2, at=.08, g=.6))]
B['post'] = [mix(S(IM + 'impactMetal_heavy_002', .8, .9), S(IM + 'impactBell_heavy_000', 1, .75, g=.55), k=1.2)]
B['save'] = [mix(S(IM + 'impactPunch_heavy_002', .25, 1.1), S(RP + 'cloth2', .3, 1.1, g=.6), k=1.4)]
B['wall'] = [mix(S(IM + 'impactSoft_heavy_003', .25, .9), S(IM + 'impactPunch_medium_000', .2, .9, g=.6), k=1.4)]
B['hay'] = [mix(S(OG + 'leaves-1', .5, 1, g=.9), S(IM + 'impactSoft_medium_002', .2, .8))]
B['tarp'] = [mix(S(RP + 'cloth4', .5, .7), S(IM + 'impactSoft_heavy_001', .3, .7, g=.9))]
B['corn'] = [mix(S(OG + 'ding-2', .4, 1.4, lo=500, fade=.8), S(OG + 'ding-2', .5, 1.78, at=.07, lo=500, fade=.8))]
B['pass'] = [mix(S(IM + 'impactSoft_medium_004', .14, 1.2), S(OG + 'pop-3', .15, 1.1, at=.02, g=.5), N('clarinet', 77, .08, .5, .04), N('clarinet', 81, .16, .5, .13))]
B['surgit'] = [mix(S(RP + 'bookFlip2', .35, 1.1, g=.6), S(OG + 'pop-3', .15, 1, at=.08, g=.7), *[N('clarinet', m, .07, .45, .08 + i * .06) for i, m in enumerate((72, 77, 81, 84))])]
crowd = lambda at, g, d=2.6: S(OG + 'crowd-1', d, 1.05, at=at, g=g, fade=.6, attack=.06)
B['goal'] = [mix(crowd(0, .8, 3), S(OG + 'applause-1', 2.8, 1, at=.25, g=.5, fade=.6), S(FS + r, 1.6, 1.05, at=.35, g=.45), *[N('trumpet', m, d, .34, a) for m, a, d in ((72, .05, .09), (77, .17, .09), (81, .29, .09), (84, .41, .45))], *[N('trombone', m, d, .3, a) for m, a, d in ((60, .05, .09), (65, .17, .09), (69, .29, .09), (72, .41, .45))]) for r in ('rooster-2', 'rooster-3')]
B['ooh'] = [mix(S(FS + f'gasp-{i}', 1, .85, g=.8), crowd(0, .22, 1.3), N('trombone', 58, .16, .35, .1), N('trombone', 57, .16, .35, .3), N('trombone', 56, .4, .35, .5)) for i in (1, 2)]
B['start'] = [mix(*whistle([.42]))]
B['end'] = [mix(*whistle([.16, .16, .6]))]
B['cluck'] = [mix(S(FS + f'chicken-{i}', .8, 1.05, fade=.3)) for i in (1, 2, 3)]
for k, f, d, r in (('mouton', OG + 'sheep-1', 1.1, 1.1), ('cochon', FS + 'pig-2', .9, 1.1), ('vache', OG + 'cow-1', 1.5, 1.15), ('grenouille', OG + 'frog-1', .9, 1), ('chat', OG + 'cat-1', 1, 1.05), ('ours', OG + 'roar-2', 1.1, 1.05), ('renard', OG + 'dog-2', .7, 1.35)): B[k] = [mix(S(f, d, r, fade=.35))]
B['lapin'] = [mix(S(OG + 'spring-2', .5, 1.3), S(OG + 'pop-2', .12, 1.4, g=.5))]
B['click'] = [mix(S(UI + 'click_002', .1, .9), S(IM + 'impactWood_light_002', .08, 1.4, g=.6))]
B['no'] = [mix(S(UI + 'error_004', .3, .9, hi=5000))]
B['cash'] = [mix(S(OG + 'cash-1', 1.1, 1), S(FS + 'chicken-2', .5, 1.2, at=.2, g=.3))]
B['wear'] = [mix(S(OG + 'zipper-1', .4, 1.2, g=.5), S(RP + 'cloth3', .4, 1), S(OG + 'chime-2', .9, 1.2, at=.2, g=.5))]
br = lambda ns, w='trumpet', g=.4: [N(w, m, d, g, a) for m, a, d in ns]
B['win'] = [mix(*br(((72, 0, .1), (72, .15, .1), (77, .3, .22), (81, .6, .1), (77, .75, .1), (84, .9, .9))), *br(((69, 0, .1), (69, .15, .1), (72, .3, .22), (77, .6, .1), (72, .75, .1), (81, .9, .9)), g=.3), *br(((41, 0, .2), (48, .3, .2), (41, .6, .2), (41, .9, .8)), 'tuba', .9), *br(((60, .3, .2), (65, .9, .8), (69, .9, .8)), 'trombone', .3), crowd(.5, .5, 3), S(FS + 'rooster-1', 1.8, 1, at=1.3, g=.45))]
B['lost'] = [mix(*br(((72, 0, .22), (71, .28, .22), (70, .56, .22), (69, .84, .8))), *br(((60, 0, .22), (59, .28, .22), (58, .56, .22), (57, .84, .8)), 'trombone', .35), *br(((41, .84, .7),), 'tuba', .9), S(FS + 'chicken-3', .7, .9, at=1.7, g=.3))]

# ---------- musique : fanfare de village en fa majeur, 16 mesures ; la mélodie se pose par-dessus la marche ----------
BPM = 138; beat = 60 / BPM; bar = 4 * beat; BARS = 16; L = int(BARS * bar * SR)
def put(o, s):
    at, g, x = s; i = int(at * SR) % L; x = x * g
    while len(x): n = min(len(x), L - i); o[i:i + n] += x[:n]; x = x[n:]; i = 0      # la fin déborde sur le début : boucle parfaite
V = {'F': ((57, 60, 65), (41, 36)), 'C7': ((58, 60, 64), (36, 43)), 'Bb': ((58, 62, 65), (46, 41)), 'G7': ((59, 62, 65), (43, 38))}
CH = 'F F C7 C7 C7 C7 F F Bb Bb F F G7 C7 F F'.split()
base, lead = np.zeros(L), np.zeros(L); hum = lambda: rng.uniform(-.006, .006)
def snare(d, g): n = int(d * SR); t = np.arange(n) / SR; return g * (band(rng.standard_normal(n), 1200, 9000) * np.exp(-t * 30) + .5 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 45))
def bass(g): n = int(.35 * SR); t = np.arange(n) / SR; return g * np.sin(2 * np.pi * (52 * t + 22 * (1 - np.exp(-t * 28)) / 28)) * np.exp(-t * 11)
for b, c in enumerate(CH):
    ch, bs = V[c]; t = b * bar
    for q in range(4):
        at = t + q * beat
        if q % 2 == 0: put(base, N('tuba', bs[q // 2], beat * .7, 1.15, at + .004, .06)); put(base, (at, .9, bass(.8)))
        else:
            for m in ch: put(base, N('trombone', m, .11, .27, at + abs(hum()), .05))
            put(base, (at, .34, snare(.18, .5)))
        put(base, (at + beat / 2, .16, snare(.1, .5)))
        if b % 4 == 3 and q == 3:
            for k in range(4): put(base, (at + k * beat / 4, .12 + k * .06, snare(.1, .5)))
NM = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(s): return NM[s[0]] - (1 if 'b' in s else 0) + 12 * (int(s[-1]) + 1)
TUNE = ('C5 F5 A5:2 A5 G5 F5:2 | A5:2 C6:2 A5:4 | G5 E5 C5:2 E5 G5 Bb5:2 | A5:2 G5:2 r:4 | C5 E5 G5:2 G5 F5 E5:2 | G5:2 Bb5:2 G5:4 | A5 G5 F5:2 C5:2 E5:2 | F5:4 r:4 | '
        'D5 F5 Bb5:2 Bb5 A5 G5:2 | D6:2 C6 Bb5 G5:4 | C5 F5 A5:2 A5 G5 F5:2 | C6:2 Bb5 A5 F5:4 | G5 B5 D6:2 D6 C6 B5:2 | C6 Bb5 G5 E5 C5:4 | F5 A5 C6:2 A5:2 G5:2 | F5:2 C5:2 F5:4').split(' | ')
assert len(TUNE) == BARS
SCALE = [0, 2, 4, 5, 7, 9, 10]
def third(m):                                       # la tierce au-dessous, dans la gamme
    k = m - 3; return k if (k - 5) % 12 in (0, 2, 4, 5, 7, 9, 11, 10) else k - 1
for b, line in enumerate(TUNE):
    p = 0
    for tok in line.split():
        n, _, d = tok.partition(':'); d = int(d or 1)
        if n != 'r':
            m = midi(n); at = b * bar + p * beat / 2 + hum(); ln = d * beat / 2; acc = 1 if p % 4 == 0 else .82
            put(lead, N('trumpet', m, ln * (.7 if d < 3 else .85), .5 * acc, at, .06)); put(lead, N('trumpet', third(m), ln * .7, .24 * acc, at + .006, .06))
            if b >= 8: put(lead, N('clarinet', m + 12, ln * .75, .22 * acc, at, .05))
        p += d
    assert p == 8, (b, p)
def room(o):                                       # petite pièce : quelques échos courts, en boucle eux aussi
    w = sum(np.roll(o, int(t * SR)) * g for t, g in ((.019, .3), (.031, .24), (.047, .2), (.071, .15), (.103, .1))); return o + .5 * band(w, 200, 5000)
base, lead = room(base), room(lead); top = np.abs(base + lead).max(); base *= .85 / top; lead *= .85 / top

MARK = np.zeros(int(.1 * SR)); MARK[:40] = .9; HEAD = np.zeros(int(.1 * SR))
def save(name, x, rate):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', rate, f'{ROOT}/sounds/{name}.mp3'], input=x.astype(np.float32).tobytes(), check=True)
out, pos, idx = [HEAD, MARK], .1, {}
for k, vs in B.items():
    idx[k] = []
    for x in vs: idx[k].append([round(pos, 4), round(len(x) / SR, 4)]); out += [x, np.zeros(int(.06 * SR))]; pos += (len(x) + int(.06 * SR)) / SR
save('effets', np.concatenate(out), '96k')
for n, o in (('marche', base), ('theme', lead)): save(n, np.concatenate([HEAD, MARK, o, o[:int(.3 * SR)]]), '96k')
open(f'{ROOT}/js/sounds.js', 'w').write(f"// Écrit par tools/sons.py : position et durée (s) de chaque son dans sounds/effets.mp3, comptées depuis le repère.\nexport const LOOP = {L / SR:.5f};\nexport const SOUNDS = {json.dumps(idx, separators=(',', ':'))};\n")
print(len(used), 'enregistrements ;', *sorted(used))
