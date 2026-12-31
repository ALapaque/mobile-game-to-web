#!/usr/bin/env python3
"""Fabrique sounds/*.mp3 et js/sounds.js.

  npm pack game-sound-effects@0.2.6 generaluser@1.47.1 (à décompresser chacun à part) ; npm i spessasynth_core@4.4.16
  python3 tools/sons.py game-sound-effects/public/sounds node_modules/spessasynth_core/dist/index.js generaluser/GeneralUser.sf2

Demande numpy, node et ffmpeg. La musique est écrite ici et jouée par tools/synthe.mjs. Auteurs : sounds/CREDITS.md
"""
import json, os, subprocess, sys, tempfile
import numpy as np
SR = 44100; SRC, LIB, SF2 = sys.argv[1:4]
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..'); used = set(); rng = np.random.default_rng(5)

def load(n):
    used.add(n); r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{SRC}/{n}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(float)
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

# ---------- partitions ----------
NM = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(s): return NM[s[0]] + s.count('#') + 12 * (int(s[-1]) + 1)
def line(txt, beat, v=96, leg=.9, tr=0, at=0):                    # « A4 C#5:2 r | … » : une croche par mot, « :n » en vaut n
    o = []
    for b, m in enumerate(txt.split('|')):
        p = 0
        for w in m.split():
            n, _, d = w.partition(':'); d = float(d or 1)
            if n != 'r': o.append((at + (b * 8 + p) * beat / 2, d * beat / 2 * leg, midi(n) + tr, v + (6 if p % 4 == 0 else 0)))
            p += d
        assert p == 8, (b, m, p)
    return o
def chords(cs, V, beat, hits, v=74, spread=.006):                 # hits : (croche, durée) dans chaque mesure
    return [((b * 8 + h) * beat / 2 + i * spread, d * beat / 2, m, v) for b, c in enumerate(cs) for h, d in hits for i, m in enumerate(V[c])]
def drums(bars, beat, pat, fill=8, fil=''):                       # pat : {note: '16 doubles-croches'}
    o = []
    for b in range(bars):
        for k, s in (FILL if fill and b % fill == fill - 1 else pat).items():
            o += [((b * 16 + i) * beat / 4, .1, k, {'x': 104, 'o': 78, '.': 52}[c]) for i, c in enumerate(s) if c != '-']
    return o
KICK, SNARE, HAT, OPEN, CRASH, TOMS, TAMB, SHAK, CLAP = 36, 38, 42, 46, 49, (50, 47, 45, 41), 54, 70, 39
FILL = {KICK: 'x---x---x---x---', SNARE: 'x-ooxxoo--------', 50: '--------xx------', 47: '----------xx----', 41: '------------xxxx'}
P = {}
# La route des vacances : surf et yéyé en la majeur, 32 mesures (AABA)
B1 = 60 / 166; A8 = 'A A F#m F#m D D E E '; C1 = (A8 + A8 + 'F#m F#m D D Bm Bm E E ' + 'A A F#m F#m D E A E').split()
V1 = {'A': (57, 61, 64, 69), 'F#m': (57, 61, 66, 69), 'D': (57, 62, 66, 69), 'E': (56, 59, 64, 68), 'Bm': (59, 62, 66, 71)}
R1 = {'A': 33, 'F#m': 30, 'D': 38, 'E': 28, 'Bm': 35}; walk = {33: (0, 0, 4, 4, 7, 7, 9, 7), 30: (0, 0, 3, 3, 7, 7, 10, 7), 38: (0, 0, 4, 4, 7, 7, 9, 7), 28: (0, 0, 4, 4, 7, 7, 10, 7), 35: (0, 0, 3, 3, 7, 7, 10, 7)}
def bass(cs, R, beat, w, v=104): return [((b * 8 + i) * beat / 2, beat * .42, R[c] + w(R[c])[i], v if i % 2 == 0 else v - 14) for b, c in enumerate(cs) for i in range(8)]
SURF = {KICK: 'x-----x-x-------', SNARE: '----x-x-----x---', HAT: 'x-o-x-o-x-o-x-o-', TAMB: '----o-------o---'}
P['route'] = dict(bars=32, beat=B1, parts=[dict(drum=1, vol=112, rev=26, notes=[(0, .3, CRASH, 84), (64 * B1, .3, CRASH, 90)] + drums(32, B1, SURF)),
    dict(prog=34, vol=118, rev=8, notes=bass(C1, R1, B1, lambda r: walk[r])),
    dict(prog=27, vol=74, rev=70, cho=30, notes=chords(C1, V1, B1, ((1, .5), (3, .5), (5, .5), (6, .4), (7, .5))))])
TH = ('E4 A4 C#5 E5:2 C#5 E5:2 | F#5 E5 C#5 A4:3 r:2 | F#4 A4 C#5 F#5:2 C#5 F#5:2 | G#5 F#5 E5 C#5:3 r:2 | D5 F#5 A5 F#5:2 D5 F#5:2 | A5 F#5 D5 B4:3 r:2 | '
      'B4 E5 G#5 B5:2 G#5 E5:2 | ')
SOLO = TH + 'D5 C#5 B4 G#4:3 r:2 | ' + TH + 'B5 A5 G#5 F#5 E5 D5 C#5 B4'
PONT = 'C#5:3 F#5:3 A5:2 | G#5:3 F#5 E5:2 C#5:2 | D5:3 F#5:3 A5:2 | F#5:6 r:2 | D5:3 F#5:3 B5:2 | A5:3 F#5 D5:2 B4:2 | E5 E5 r E5 E5 r E5 r | G#4 B4 D5 E5 G#5 B5 D6 E6'
FIN = ' | '.join(TH.split(' | ')[:5]) + ' | B5 G#5 E5 B4:3 r:2 | A4 C#5 E5 A5:2 E5 A5:2 | G#5 F#5 E5 D5 C#5 B4 A4 G#4'
P['theme'] = dict(bars=32, beat=B1, parts=[dict(prog=27, vol=122, rev=96, cho=20, notes=line(SOLO, B1, 112) + line(FIN, B1, 112, at=96 * B1)),
    dict(prog=27, vol=70, rev=90, notes=line(SOLO, B1, 90, tr=-12) + line(FIN, B1, 90, tr=-12, at=96 * B1)),
    dict(prog=18, vol=92, rev=50, cho=40, notes=line(PONT, B1, 100, at=64 * B1) + [((b * 8) * B1 / 2, B1 * 3.9, m, 54) for b, c in enumerate(C1) if b < 16 or b > 23 for m in V1[c][1:]]),
    dict(prog=66, vol=88, rev=50, notes=line(PONT, B1, 92, tr=-12, at=64 * B1) + line(FIN, B1, 76, tr=-12, at=96 * B1))])
# Le rond-point : mi mineur, plus rapide, 16 mesures
B2 = 60 / 182; C2 = 'Em Em Em Em C C B B Em Em Em Em Am C B B'.split(); V2 = {'Em': (52, 59, 64), 'C': (48, 55, 60), 'B': (47, 54, 59), 'Am': (45, 52, 57)}; R2 = {'Em': 28, 'C': 36, 'B': 35, 'Am': 33}
riff = lambda r: (0, 0, 3, 0, 5, 0, 6, 7) if r in (28, 33) else (0, 0, 4, 0, 7, 0, 6, 4)
MB = 'E4:3 G4:3 B4:2 | A#4:3 A4 G4:2 E4:2 | E4:3 G4:3 B4:2 | D5:2 C#5:2 C5:2 B4:2 | C5:3 E5:3 G5:2 | F#5:3 E5 C5:2 G4:2 | B4 B4 r B4 B4 r B4 r | D#5:2 F#5:2 A5:2 B5:2'
P['boss'] = dict(bars=16, beat=B2, parts=[dict(drum=1, vol=118, rev=30, notes=[(0, .3, CRASH, 96), (32 * B2, .3, CRASH, 96)] + drums(16, B2, {KICK: 'x---x---x---x---', 41: 'x-xx----x-xx----', 45: '----x-------x-x-', SNARE: '----x-------x---', TAMB: 'o-.-o-.-o-.-o-.-'})),
    dict(prog=34, vol=120, rev=8, notes=bass(C2, R2, B2, riff, 112)), dict(prog=29, vol=84, rev=40, notes=[(t, d, m + 12, v - 10) for t, d, m, v in bass(C2, R2, B2, riff, 104)]),
    dict(prog=61, vol=104, rev=50, notes=line(MB, B2, 104) + line(MB.replace('D5:2 C#5:2 C5:2 B4:2', 'E5:2 D5:2 C5:2 B4:2').replace('C5:3 E5:3 G5:2', 'A4:3 C5:3 E5:2').replace('F#5:3 E5 C5:2 G4:2', 'G5:3 E5 C5:2 G4:2'), B2, 108, at=32 * B2)),
    dict(prog=57, vol=100, rev=40, notes=chords(C2, V2, B2, ((0, 2.4), (3, 1), (6, 1)), 96, 0))])
# Le camping : ukulélé, basse ronde et sifflet, 16 mesures
B3 = 60 / 126; C3 = 'A F#m D E A F#m D E D E C#m F#m Bm E A E'.split(); V3 = {**{k: tuple(m + 3 * 0 for m in v) for k, v in V1.items()}, 'C#m': (56, 61, 64, 68)}; R3 = {**R1, 'C#m': 37}
MC = ('E5:2 C#5 E5 A5:3 r | G#5 A5 G#5 F#5 C#5:3 r | D5:2 F#5 A5 F#5:2 D5:2 | E5:3 D5 B4:3 r | E5:2 C#5 E5 A5:3 r | G#5 A5 G#5 F#5 C#5:3 r | A5:2 F#5 D5 F#5:2 A5:2 | G#5:6 r:2 | '
      'F#5:2 A5:2 F#5 D5:3 | G#5:2 B5:2 G#5 E5:3 | E5 G#5 E5 C#5 G#5:3 r | F#5 A5 F#5 C#5 A5:3 r | B4 D5 F#5 B5 A5:2 F#5:2 | E5 F#5 G#5 A5 B5:2 G#5:2 | A5:6 r:2 | r:8')
P['camping'] = dict(bars=16, beat=B3, parts=[dict(prog=24, bank=8, vol=112, rev=36, notes=[(t, d, m + 12, v) for t, d, m, v in chords(C3, V3, B3, ((0, 1), (2, .8), (3, .8), (5, .8), (6, 1), (7, .7)), 84, .009)]),
    dict(prog=32, vol=112, rev=12, notes=[((b * 8 + h) * B3 / 2, B3 * 1.3, R3[c] + (12 if R3[c] < 31 else 0) + k, 92) for b, c in enumerate(C3) for h, k in ((0, 0), (3, 7), (4, 7))]),
    dict(prog=78, vol=78, rev=80, notes=line(MC, B3, 80)), dict(prog=12, vol=58, rev=60, notes=line(MC, B3, 62, tr=-12)),
    dict(drum=1, vol=62, rev=20, notes=drums(16, B3, {SHAK: 'x-o-x-o-x-o-x-o-', 37: '----o-------o---'}, 0))])
# Petites phrases des bruitages
def J(name, dur, *parts): P['j_' + name] = dict(dur=dur, parts=[dict(prog=p, vol=110, rev=rev, notes=[(a, d, m, 104) for a, d, ms in n for m in (ms if isinstance(ms, tuple) else (ms,))]) for p, rev, n in parts])
J('gate', .9, (12, 40, [(0, .1, 69), (.07, .1, 73), (.14, .4, 76)])); J('bad', .9, (57, 20, [(0, .14, (58, 64)), (.15, .4, (57, 63))])); J('star', 1.7, (12, 60, [(i * .07, .3, m) for i, m in enumerate((69, 73, 76, 81, 85, 88))]), (61, 50, [(.42, .7, (69, 73, 76))]))
J('power', 1.2, (18, 40, [(i * .06, .1, m) for i, m in enumerate((57, 61, 64, 69))] + [(.24, .5, (69, 73, 76))])); J('level', 1.1, (12, 50, [(0, .1, 76), (.08, .1, 81), (.16, .4, 85)])); J('surgit', 1.1, (24, 50, [(.1 + i * .055, .4, m) for i, m in enumerate((69, 73, 76, 81))]))
J('win', 3.6, (61, 60, [(0, .14, (64, 69, 73)), (.18, .14, (64, 69, 73)), (.36, .14, (64, 69, 73)), (.54, .4, (66, 69, 74)), (.96, .16, (68, 71, 76)), (1.16, 1.3, (69, 73, 76, 81))]), (27, 80, [(1.16 + i * .09, .3, m) for i, m in enumerate((69, 73, 76, 81, 85, 88))]), (33, 10, [(0, .5, 33), (.54, .4, 38), (.96, .2, 40), (1.16, 1.2, 33)]))
J('lost', 3, (57, 50, [(0, .3, 64), (.34, .3, 63), (.68, .3, 62), (1.02, 1.1, (61, 57))]), (33, 10, [(1.02, 1, 33)])); J('fanfare', 1.8, (56, 50, [(0, .09, 69), (.12, .09, 69), (.24, .09, 69), (.36, .3, 76), (.7, .12, 73), (.86, .6, 76)]), (57, 50, [(.36, .3, 64), (.86, .6, 64)]), (117, 20, [(0, .1, 48), (.24, .1, 48), (.36, .2, 45), (.86, .3, 43)]))
J('horn', 2.2, (60, 90, [(0, .28, 57), (.3, .2, 64), (.52, 1.1, 69)]), (58, 60, [(0, .28, 45), (.3, .2, 52), (.52, 1.1, 57)])); J('go', 1.1, (27, 80, [(i * .06, .12, m) for i, m in enumerate((57, 61, 64, 69))] + [(.26, .5, (57, 64, 69, 73))])); J('ready', .7, (9, 40, [(0, .1, 88), (.06, .3, 93)])); J('heal', 1.3, (46, 70, [(i * .05, .4, m) for i, m in enumerate((69, 73, 76, 81, 85))]))
J('no', .5, (18, 5, [(0, .07, 57), (.09, .12, 52)]))
tmp = tempfile.mkdtemp(); todo = {}
for k, p in P.items():
    if 'bars' in p: p['len'] = p['bars'] * 4 * p['beat']; p['dur'] = p['len'] + 2.5
    todo[k] = dict(dur=p['dur'], parts=p['parts'])
json.dump(todo, open(f'{tmp}/p.json', 'w')); subprocess.run(['node', f'{HERE}/synthe.mjs', LIB, SF2, f'{tmp}/p.json', tmp], check=True, stdout=subprocess.DEVNULL)
raw = {k: np.fromfile(f'{tmp}/{k}.f32', np.float32).astype(float) for k in P}
def j(n, g=1, at=0): return (at, g, norm(fit(raw['j_' + n], 9, .25)))

# ---------- bruitages ----------
OG, FS, IM, RP, UI = 'opengameart/', 'freesound/', 'impact-sounds/', 'rpg-audio/', 'interface-sounds/'
B = {}
B['click'] = [mix(S(UI + 'click_002', .1, .9), S(IM + 'impactPlank_medium_000', .08, 1.5, g=.6))]
B['no'] = [mix(j('no'))]
B['cash'] = [mix(S(OG + 'cash-1', 1, 1), S(RP + 'handleCoins', .5, 1, g=.6))]
B['build'] = [mix(S(OG + 'hammer-1', .2, 1), S(OG + 'hammer-2', .2, 1.05, at=.16), S(OG + 'hammer-3', .25, .95, at=.32), j('level', .8, .45), k=1.2)]
B['ring'] = [mix(S(OG + 'phone_ring-1', 1.1, 1, fade=.15))]
B['star'] = [mix(j('star'))]
B['power'] = [mix(j('power'), S(OG + 'whoosh-2', .3, 1.2, g=.3))]
B['place'] = [mix(S(IM + 'footstep_grass_001', .2, 1), S(RP + 'cloth2', .25, 1.1, g=.8))]
B['level'] = [mix(j('level'), S(OG + 'cooking-1', .7, 1.1, g=.3))]
B['go'] = [mix(j('go'), S(OG + 'bicycle_horn-1', .5, 1.05, at=.3, g=.5))]
B['eau'] = [mix(S(OG + 'squish-1', .09, r, lo=300), S(OG + 'spray-1', .1, 1.4, g=.5, lo=800)) for r in (1.9, 2.1, 2.3)]
B['balle'] = [mix(S(OG + f'pop-{i}', .1, r), S(IM + 'impactSoft_medium_001', .07, 1.8, g=.6)) for i, r in ((1, 1.1), (2, 1.2), (4, 1.15))]
B['jet'] = [mix(S(OG + 'spray-1', .16, r, lo=250, fade=.7), S(OG + 'splash-1', .14, 1.6, g=.5)) for r in (.85, .95)]
B['melon'] = [mix(S(OG + 'whoosh-1', .22, .8), S(IM + 'impactPunch_medium_002', .16, .9, g=.8))]
B['fusee'] = [mix(S(OG + 'whoosh-3', .4, 1.4), S(OG + 'hiss-1', .35, 1.2, g=.5), S(OG + 'pop-3', .1, .7, g=.6))]
B['crash'] = [mix(S(FS + f'porcelain-{i}', .4, r, lo=250), S(IM + f'impactPlate_medium_00{i % 5}', .2, 1.1, g=.7), k=1.3) for i, r in ((1, 1.05), (2, 1), (3, 1.1), (4, .95), (5, 1.05))]
B['crashbig'] = [mix(S(FS + 'porcelain-1', .9, .7), S(FS + 'porcelain-3', .9, .8, at=.07, g=.8), S(IM + 'impactPlate_heavy_001', .5, .7), S(IM + 'impactPunch_heavy_001', .3, .7, g=.8), k=1.6)]
B['boom'] = [mix(S(OG + f'ground_slam-{i}', .7, 1.1), S(FS + 'firework-2', .5, .9, g=.5), S(IM + 'impactPunch_heavy_002', .3, .6), k=1.6) for i in (1, 2)]
B['splat'] = [mix(S(OG + f'squish-{i}', .35, .9), S(OG + 'splash-2', .4, 1.3, g=.6)) for i in (2, 3)]
B['tap'] = [mix(S(IM + f'impactPlate_light_00{i}', .07, 1.3)) for i in (0, 1, 2)]
B['coin'] = [mix(S(OG + 'ding-2', .28, r, lo=600, fade=.8), S(RP + 'metalClick', .08, 1.6, g=.3)) for r in (1.4, 1.5)]
B['gate'] = [mix(j('gate'), S(OG + 'whoosh-1', .25, 1.2, g=.35))]
B['bad'] = [mix(j('bad'))]
B['open'] = [mix(S(IM + 'impactTin_medium_001', .3, .9), S(OG + 'pop-3', .15, .8, at=.03), S(IM + 'impactMetal_light_002', .4, .9, at=.05, g=.5), S(RP + 'handleCoins2', .4, 1.1, at=.08, g=.4), k=1.3)]
B['plank'] = [mix(S(IM + 'impactWood_heavy_001', .4, 1.05), S(IM + 'impactPlank_medium_001', .35, 1.1, at=.04, g=.8), k=1.5)]
B['rush'] = [mix(S(OG + 'whoosh-3', .9, .8, attack=.02), S(FS + 'tire_skid-1', .5, 1.2, g=.25))]
B['hurt'] = [mix(S(IM + f'impactPunch_medium_00{i}', .2, 1.1)) for i in (0, 1, 3)]
B['parry'] = [mix(S(IM + 'impactWood_medium_002', .25, 1.2), S(IM + 'impactSoft_medium_002', .2, 1, g=.7))]
B['heal'] = [mix(j('heal'))]
B['down'] = [mix(S(IM + 'impactSoft_heavy_001', .4, .8), S(OG + 'slap-1', .2, .8, g=.5), S(IM + 'footstep_concrete_002', .2, .7, at=.15))]
B['horn'] = [mix(j('horn'))]
B['gel'] = [mix(S(OG + 'ice-1', .7, 1), S(OG + 'chime-1', .9, 1.4, g=.5), S(OG + 'spray-2', .5, 1, g=.4))]
B['wave'] = [mix(S(OG + 'ocean_wave-1', 1.6, 1.5, attack=.05), S(OG + 'splash-3', .8, .9, at=.2, g=.8))]
B['whistle'] = [mix(S(OG + 'steam_whistle-1', .8, 1.5, fade=.3))]
B['fanfare'] = [mix(j('fanfare'))]
B['shield'] = [mix(S(OG + 'magic-1', .8, 1, g=.5), S(IM + 'impactBell_heavy_002', .8, 1.5, g=.7))]
B['surgit'] = [mix(S(RP + 'bookFlip2', .4, 1.1, g=.6), S(OG + 'pop-3', .15, 1, at=.1, g=.6), j('surgit'))]
B['foule'] = [mix(S(OG + 'applause-1', 2.3, 1.05, fade=.6), S(OG + 'bicycle_horn-1', .5, 1.1, at=.4, g=.4), S(OG + 'bicycle_bell-1', .7, 1, at=.9, g=.3))]
B['roar'] = [mix(S(OG + 'roar-1', 1.2, .85), S(FS + 'porcelain-2', .7, .5, g=.25), k=1.3)]
B['slam'] = [mix(S(OG + 'ground_slam-3', .7, .9), S(IM + 'impactMining_001', .4, .7, g=.7), k=1.5)]
B['ready'] = [mix(j('ready'))]
B['win'] = [mix(j('win'))]
B['lost'] = [mix(j('lost'))]
B['firework'] = [mix(S(FS + 'firework-1', 1.8, 1, fade=.4))]

# ---------- écriture ----------
MARK = np.zeros(int(.1 * SR)); MARK[:40] = .9; HEAD = np.zeros(int(.1 * SR))
def save(name, x, rate): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', rate, f'{ROOT}/sounds/{name}.mp3'], input=x.astype(np.float32).tobytes(), check=True)
out, pos, idx = [HEAD, MARK], .1, {}
for k, vs in B.items():
    idx[k] = []
    for x in vs: idx[k].append([round(pos, 4), round(len(x) / SR, 4)]); out += [x, np.zeros(int(.06 * SR))]; pos += (len(x) + int(.06 * SR)) / SR
save('effets', np.concatenate(out), '80k')
def loop(k): n = int(P[k]['len'] * SR); x = raw[k]; o = x[:n].copy(); t = x[n:]; o[:len(t)] += t; return o      # la fin résonne sur le début
L = {k: loop(k) for k in ('route', 'theme', 'boss', 'camping')}; rms = lambda x: np.sqrt(np.mean(x ** 2))
L['theme'] *= .8 * rms(L['route']) / rms(L['theme']); top = np.abs(L['route'] + L['theme']).max(); soft = lambda x: np.tanh(x * 1.25) / np.tanh(1.25)
L['route'] = .85 * soft(L['route'] / top); L['theme'] = .85 * soft(L['theme'] / top)
for k, r in (('boss', 1.2), ('camping', .8)): L[k] = .9 * np.tanh(L[k] * r * rms(L['route']) / rms(L[k]))
for k, x in L.items(): save(k, np.concatenate([HEAD, MARK, x, x[:int(.3 * SR)]]), '80k'); print(k, 'rms %.3f crête %.2f' % (rms(x), np.abs(x).max()))
open(f'{ROOT}/js/sounds.js', 'w').write(f"// Écrit par tools/sons.py : position et durée (s) de chaque son dans sounds/effets.mp3, comptées depuis le repère.\nexport const LOOPS = {json.dumps({k: round(int(P[k]['len'] * SR) / SR, 5) for k in L})};\nexport const SOUNDS = {json.dumps(idx, separators=(',', ':'))};\n")
print(len(used), 'enregistrements ;', *sorted(used))
