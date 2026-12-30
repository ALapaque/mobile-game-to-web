#!/usr/bin/env python3
"""Fabrique sounds/*.mp3 et js/sounds.js.

  npm pack game-sound-effects@0.2.6 && tar xzf game-sound-effects-0.2.6.tgz
  python3 tools/sons.py package/public/sounds dossier-des-instruments

Le second dossier contient acoustic_guitar_steel.js, acoustic_bass.js, clarinet.js, accordion.js et violin.js,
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

OG, FS, IM, RP, UI, MJ = 'opengameart/', 'freesound/', 'impact-sounds/', 'rpg-audio/', 'interface-sounds/', 'music-jingles/'
B = {}
B['coin'] = [mix(S(OG + 'ding-2', .32, 1.5, lo=600, fade=.8), S(RP + 'metalClick', .08, 1.6, g=.25))]
B['step'] = [mix(S(IM + f'footstep_concrete_00{i}', .12, 1.15)) for i in range(4)]
B['jump'] = [mix(S(OG + 'whoosh-1', .32, 1.35, g=.8), S(RP + f'cloth{i}', .22, 1.3, g=.7)) for i in (1, 3)]
B['roll'] = [mix(S(OG + 'whoosh-4', .4, 1.1, g=.7), S(RP + 'cloth2', .3, 1), S(IM + 'footstep_carpet_001', .16, .8, at=.1, g=.8))]
B['lane'] = [mix(S(OG + 'whoosh-1', .18, r, lo=200)) for r in (1.8, 2)]
B['land'] = [mix(S(IM + f'impactSoft_medium_00{i}', .2, 1), S(IM + f'footstep_concrete_00{i}', .15, .9, g=.7)) for i in (0, 2)]
B['wood'] = [mix(S(IM + f'footstep_wood_00{i}', .18, .95), S(IM + 'impactWood_light_001', .12, .8, g=.35)) for i in (0, 2)]
B['bump'] = [mix(S(IM + 'impactPunch_medium_001', .3, 1), S(IM + 'impactWood_medium_002', .3, .9, g=.7), k=1.5)]
B['crash'] = [mix(S(IM + 'impactWood_heavy_001', .6, .85), S(OG + 'dishes-2', .9, 1, at=.06, g=.5), S(IM + 'impactTin_medium_001', .6, .8, at=.03, g=.6), S(IM + 'impactPunch_heavy_001', .3, .8, g=.8), S(IM + 'impactPlank_medium_003', .4, .8, at=.22, g=.4), k=1.7)]
B['smash'] = [mix(S(IM + 'impactWood_heavy_002', .5, 1.05), S(IM + 'impactPlank_medium_001', .4, 1.1, at=.05, g=.7), k=1.6)]
B['honk'] = [mix(S(FS + f'duck-{i}', .75, r, lo=150, fade=.25), k=1.4) for i, r in ((1, .72), (2, .7), (3, .74))]
B['wings'] = [mix(S(OG + 'wing_flap-1', .8, 1.1), S(OG + 'leaves-2', .5, 1.2, g=.3))]
B['horn'] = [mix(S(OG + 'bicycle_horn-1', .7, 1))]
B['bell'] = [mix(S(OG + 'bicycle_bell-1', .9, 1.05))]
B['power'] = [mix(S(OG + 'magic-2', 1, 1.1, g=.7), S(OG + 'chime-1', .9, 1.2, g=.6))]
B['magnet'] = [mix(S(OG + 'magic-4', .9, 1), S(OG + 'ding-1', .5, 1.2, g=.4))]
B['spring'] = [mix(S(OG + 'spring-2', .6, 1.1), S(OG + 'pop-2', .15, 1, g=.4))]
B['kite'] = [mix(S(OG + 'whoosh-3', 1.2, .7), S(OG + 'wind-2', 1.8, 1.2, g=.6, fade=.6, attack=.1), S(RP + 'cloth4', .4, 1, g=.6))]
B['shield'] = [mix(S(OG + 'magic-1', .9, 1, g=.7), S(IM + 'impactBell_heavy_002', .8, 1.6, g=.5))]
B['fizzle'] = [mix(S(UI + 'minimize_006', .35, .9), S(OG + 'whoosh-1', .3, .8, g=.4))]
B['click'] = [mix(S(UI + 'click_002', .1, .9), S(IM + 'impactWood_light_002', .08, 1.4, g=.6))]
B['no'] = [mix(S(UI + 'error_004', .3, .9, hi=5000))]
B['cash'] = [mix(S(OG + 'cash-1', 1.1, 1), S(RP + 'handleCoins', .5, 1, g=.5))]
B['wear'] = [mix(S(OG + 'zipper-1', .4, 1.2, g=.6), S(RP + 'cloth3', .4, 1), S(OG + 'chime-2', .9, 1.2, at=.2, g=.5))]
B['tick'] = [mix(S(UI + 'tick_002', .04, 1))]
gt = lambda ms, at, d=.5, g=.5: [N('acoustic_guitar_steel', m, d, g, at + i * .012) for i, m in enumerate(ms)]
B['done'] = [mix(*gt((57, 64, 69, 73), 0, .2), N('clarinet', 76, .1, .7, 0), N('clarinet', 81, .1, .7, .13), N('clarinet', 85, .35, .8, .26), *gt((57, 64, 69, 73, 76), .26, .9))]
B['record'] = [mix(*[N('accordion', m, d, .7, a) for m, a, d in ((69, 0, .12), (73, .14, .12), (76, .28, .12), (81, .42, .2), (78, .66, .12), (81, .8, .9))], *gt((57, 64, 69, 73), 0, .3), *gt((50, 57, 62, 66), .42, .3), *gt((57, 64, 69, 73, 76), .8, 1.2), S(OG + 'applause-1', 2.2, 1, at=.7, g=.25, fade=.6))]
B['lost'] = [mix(*[N('clarinet', m, d, .8, a) for m, a, d in ((76, 0, .22), (75, .26, .22), (74, .52, .22), (73, .78, .7))], *gt((52, 59, 62, 68), 0, .3, .4), N('acoustic_bass', 45, .8, .9, 1.45), *gt((57, 60, 66, 69), 1.45, .9))]
B['surgit'] = [mix(S(RP + 'bookFlip2', .4, 1.1, g=.6), S(OG + 'pop-3', .15, 1, at=.1, g=.6), *[N('acoustic_guitar_steel', m, .5, .6, .1 + i * .055) for i, m in enumerate((69, 73, 76, 81))])]
B['foule'] = [mix(S(OG + 'applause-1', 2.4, 1.05, g=.8, fade=.6), *[N('accordion', m, d, .5, a) for m, a, d in ((69, 0, .1), (73, .12, .1), (76, .24, .1), (81, .36, .5))], S(FS + 'duck-1', .3, 1, at=.7, g=.3), S(FS + 'rooster-2', 1.2, 1.1, at=.5, g=.3))]
B['rooster'] = [mix(S(FS + 'rooster-1', 2, 1, fade=.3))]
B['gull'] = [mix(S(OG + 'seagull-1', 1.8, 1, fade=.4), S(OG + 'ocean_wave-1', 2.6, 1, g=.35, fade=.5, attack=.3))]
B['cricket'] = [mix(S(OG + 'crickets-2', 2.4, 1.1, fade=.4, attack=.1), S(FS + 'bee-1', 1.4, 1, at=.3, g=.4, attack=.15))]
B['firework'] = [mix(S(FS + 'firework-1', 2.2, 1, fade=.4))]

# ---------- musique : jazz manouche en la mineur, 32 mesures (AABA) ; le thème se pose par-dessus la pompe ----------
BPM = 208; beat = 60 / BPM; bar = 4 * beat; BARS = 32; L = int(BARS * bar * SR)
def put(o, s):
    at, g, x = s; i = int(at * SR) % L; x = x * g
    while len(x): n = min(len(x), L - i); o[i:i + n] += x[:n]; x = x[n:]; i = 0      # la fin déborde sur le début : boucle parfaite
V = {'Am6': ((57, 60, 66, 69), (45, 52)), 'Dm6': ((57, 59, 65, 69), (38, 45)), 'E7': ((56, 59, 62, 68), (40, 47)), 'A7': ((57, 61, 64, 67), (45, 40)), 'B7': ((57, 63, 66, 71), (47, 42))}
A = 'Am6 Am6 Dm6 Dm6 E7 E7 Am6 '; CH = (A + 'E7 ' + A + 'A7 ' + 'Dm6 Dm6 Am6 Am6 B7 B7 E7 E7 ' + A + 'E7').split()
base, lead = np.zeros(L), np.zeros(L)
for b, c in enumerate(CH):
    ch, bs = V[c]; t = b * bar
    for q in range(4):
        at = t + q * beat; off = q % 2; last = b % 8 == 7 and q == 3
        for i, m in enumerate(ch): put(base, N('acoustic_guitar_steel', m, .3 if last else .075 if off else .13, .34 if off else .2, at + i * (.004 if off else .008), .05))
        if not off: put(base, N('acoustic_bass', bs[q // 2], beat * 1.5, 1.25, at, .06))
        elif q == 3 and CH[(b + 1) % 32] != c: put(base, N('acoustic_bass', V[CH[(b + 1) % 32]][1][0] + (1 if b % 2 else -1), beat * .8, .8, at, .05))
        for k, g in ((0, .16 if off else .07), (2 / 3, .05)):                         # balais
            n = int(.09 * SR); put(base, (at + k * beat, g, band(rng.standard_normal(n), 3000, 9000) * np.exp(-np.arange(n) / SR * (45 if k else 30))))
NM = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(s): return NM[s[0]] + (1 if '#' in s else 0) + 12 * (int(s[-1]) + 1)
A16 = 'E5 A5 C6 B5 A5:2 E5:2 | F#5 E5 D#5 E5 C5:2 A4:2 | D5 F5 A5 G#5 A5:2 F5:2 | B5 A5 F5 D5 r:4 | G#5 B5 D6 C6 B5:2 G#5:2 | F5 E5 D5 B4 G#4:2 B4:2 | '
TUNE = (A16 + 'C5 E5 A5 C6 E6:3 C6 | B5:2 G#5:2 r:4 | ' + A16 + 'A5 G#5 A5 B5 C6:2 A5:2 | G5 E5 C#5 A4 r:4 | '
        'F5:3 E5 D5:2 A4:2 | D5 F5 A5 B5 A5:4 | E5:3 D5 C5:2 A4:2 | C5 E5 F#5 A5 E5:4 | D#5:3 F#5 A5:2 B5:2 | C6 B5 A5 F#5 D#5:4 | E5 G#5 B5 D6 E6:2 D6:2 | C6 B5 G#5 F5 E5:4 | '
        + A16 + 'A5:2 E5:2 C5:2 E5:2 | A4:2 r:6').split(' | ')
assert len(TUNE) == BARS
for b, line in enumerate(TUNE):
    p = 0; who = ['clarinet', 'accordion', 'violin', 'clarinet'][b // 8]
    for tok in line.split():
        n, _, d = tok.partition(':'); d = int(d or 1); sw = lambda e: (e // 2 + (2 / 3 if e % 2 else 0)) * beat
        if n != 'r':
            m = midi(n); at = b * bar + sw(p); ln = sw(p + d) - sw(p); acc = 1 if p % 2 == 0 else .82
            put(lead, N(who, m, ln * (.92 if d < 4 else .85), {'clarinet': .62, 'accordion': .5, 'violin': .55}[who] * acc, at, .06))
            if b >= 24: put(lead, N('accordion', m - 12, ln * .85, .26 * acc, at, .05))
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
for n, o in (('pompe', base), ('theme', lead)): save(n, np.concatenate([HEAD, MARK, o, o[:int(.3 * SR)]]), '96k')
open(f'{ROOT}/js/sounds.js', 'w').write(f"// Écrit par tools/sons.py : position et durée (s) de chaque son dans sounds/effets.mp3, comptées depuis le repère.\nexport const LOOP = {L / SR:.5f};\nexport const SOUNDS = {json.dumps(idx, separators=(',', ':'))};\n")
print(len(used), 'enregistrements ;', *sorted(used))
