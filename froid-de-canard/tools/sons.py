#!/usr/bin/env python3
"""Fabrique sounds/*.mp3 et js/sounds.js.

  npm pack game-sound-effects@0.2.6 && tar xzf game-sound-effects-0.2.6.tgz
  python3 tools/sons.py package/public/sounds dossier-des-instruments

Le second dossier contient oboe.js, celesta.js, pizzicato_strings.js, accordion.js, glockenspiel.js, tuba.js, french_horn.js et timpani.js,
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
B = {}
B['pas'] = [mix(S(IM + f'footstep_snow_00{i}', .16, 1.05)) for i in range(4)]
B['bois'] = [mix(S(OG + f'wood_chop-{i}', .25, 1.1), S(IM + f'impactWood_medium_00{i}', .16, 1, g=.5), k=1.2) for i in (1, 2, 4)]
B['glace'] = [mix(S(IM + f'impactGlass_light_00{i}', .25, 1.1, g=.6), S(IM + f'impactMining_00{i}', .2, 1.2, g=.7)) for i in (0, 2, 3)]
B['pierre'] = [mix(S(IM + f'impactMining_00{i}', .28, .95), k=1.3) for i in (0, 1, 4)]
B['metal'] = [mix(S(IM + f'impactMetal_medium_00{i}', .25, 1.05, g=.7), S(IM + f'impactTin_medium_00{i}', .2, 1, g=.6)) for i in (0, 2, 3)]
B['tissu'] = [mix(S(IM + f'impactSoft_medium_00{i}', .18, 1.1), S(RP + f'cloth{i + 1}', .2, 1.3, g=.6)) for i in (0, 2)]
B['cassebois'] = [mix(S(IM + 'impactPlank_medium_001', .4, 1), S(IM + 'impactWood_heavy_002', .4, 1.1, g=.8), S(OG + 'twig_snap-1', .3, 1, at=.03, g=.6), k=1.5), mix(S(IM + 'impactPlank_medium_003', .4, 1.1), S(IM + 'impactWood_heavy_000', .4, 1.15, g=.8), S(OG + 'twig_snap-2', .3, 1, at=.02, g=.6), k=1.5)]
B['casseglace'] = [mix(S(IM + f'impactGlass_heavy_00{i}', .7, 1), S(OG + f'ice-{i + 1}', .6, 1, g=.7), S(IM + 'impactMining_002', .3, .8, g=.6), k=1.4) for i in (0, 2)]
B['cassepierre'] = [mix(S(IM + 'impactMining_003', .5, .7), S(IM + 'impactPunch_heavy_002', .3, .8, g=.6), S(OG + 'dig-1', .5, 1, at=.05, g=.6), k=1.6)]
B['cassemetal'] = [mix(S(IM + 'impactMetal_heavy_001', .6, 1, g=.7), S(IM + 'impactTin_medium_004', .4, .9, at=.05), S(IM + 'impactPlate_medium_002', .4, 1, at=.1, g=.5), k=1.4)]
B['prend'] = [mix(S(OG + f'pop-{i}', .14, 1.3), S(IM + 'impactWood_light_002', .08, 1.5, g=.25)) for i in (2, 3)]
B['verse'] = [mix(S(IM + 'impactWood_light_001', .09, 1.3), S(OG + 'ding-2', .16, 1.8, lo=800, g=.3))]
B['tinte'] = [mix(S(IM + 'impactMetal_light_002', .3, 1.2), S(IM + 'impactMining_002', .15, 1.4, g=.5))]
B['bati'] = [mix(S(OG + 'hammer-2', .2, 1.1), S(OG + 'hammer-3', .2, 1.1, at=.14), S(IM + 'impactPlank_medium_002', .4, 1, at=.28, g=.8), *[N('glockenspiel', m, .5, .5, .34 + i * .07) for i, m in enumerate((77, 81, 84, 89))], *[N('oboe', m, .12 if i < 2 else .5, .6, .34 + i * .14) for i, m in enumerate((69, 72, 77))])]
B['surgit'] = [mix(S(RP + 'bookFlip2', .3, 1.1, g=.5), S(OG + 'pop-3', .15, 1, at=.06, g=.6), *[N('celesta', m, .5, .7, .08 + i * .06) for i, m in enumerate((74, 77, 81, 86))])]
B['coin'] = [mix(S(FS + f'duck-{i}', .5, r, lo=200, fade=.3), k=1.2) for i, r in ((1, 1.05), (2, 1), (3, 1.08))]
B['aie'] = [mix(S(FS + 'duck-2', .3, 1.35, lo=200), S(IM + 'impactPunch_medium_001', .2, 1, g=.8), k=1.4)]
B['touche'] = [mix(S(IM + f'impactSoft_heavy_00{i}', .2, 1.3), S(IM + f'footstep_snow_00{i}', .15, 1, g=.8), k=1.3) for i in (0, 2)]
B['fond'] = [mix(S(IM + 'footstep_snow_001', .25, .8), S(OG + 'squish-2', .25, 1.2, g=.5), S(OG + 'pop-4', .15, 1, at=.03, g=.7)), mix(S(IM + 'footstep_snow_003', .25, .8), S(OG + 'squish-3', .25, 1.2, g=.5), S(OG + 'pop-2', .15, .9, at=.03, g=.7))]
B['marron'] = [mix(S(OG + 'pop-1', .12, .8), S(OG + 'whoosh-1', .22, 1.6, g=.5), S(FS + 'matchstick-2', .25, 1.5, g=.3))]
B['dard'] = [mix(S(OG + 'whoosh-3', .3, 1.5, g=.7), S(IM + 'impactGlass_light_001', .12, 1.5, g=.4))]
B['boum'] = [mix(S(OG + 'ground_slam-2', .9, 1), S(IM + 'impactSoft_heavy_003', .4, .7, g=.8), k=1.6)]
B['general'] = [mix(S(OG + 'roar-2', 1.8, .8, g=.7), S(OG + 'wind-2', 1.8, .9, g=.4), *[N('french_horn', m, .5 if i < 2 else 1, .8, i * .3) for i, m in enumerate((50, 50, 57))], *[N('timpani', 38, .5, 1, i * .3) for i in range(3)])]
B['alerte'] = [mix(S(OG + 'bell-2', 1.1, .9), S(OG + 'bell-2', 1.1, .9, at=.5, g=.9), S(OG + 'wind-1', 2, 1, g=.4, attack=.4))]
B['blizzard'] = [mix(S(OG + 'wind-2', 5, .8, fade=.5, attack=.8), S(OG + 'wind-3', 5, .9, g=.6, fade=.5, attack=.8))]
B['feu'] = [mix(S(FS + 'matchstick-3', .6, 1), S(OG + 'campfire-1', 1.6, 1, at=.25, g=.7, attack=.1), S(OG + 'whoosh-4', .5, .7, at=.2, g=.6))]
B['charge'] = [mix(S(IM + 'impactWood_light_000', .1, .9), S(FS + 'frying_sizzle-1', .3, 1.2, g=.4))]
B['soupe'] = [mix(S(OG + 'drink-2', .7, 1), S(OG + 'bubbles-2', .7, 1, g=.4), N('celesta', 77, .5, .5, .5), N('celesta', 81, .6, .5, .6))]
B['train'] = [mix(S(OG + 'steam_whistle-1', 2.6, 1, fade=.3))]
B['vapeur'] = [mix(S(OG + 'hiss-2', .5, .8, g=.8), S(IM + 'impactMetal_heavy_003', .2, .7, g=.5))]
B['etape'] = [mix(*[N('oboe', m, d, .8, a) for m, a, d in ((74, 0, .12), (77, .13, .12), (81, .26, .4))], *[N('celesta', m, .7, .5, .26 + i * .03) for i, m in enumerate((74, 77, 81, 86))])]
B['sauve'] = [mix(S(OG + 'ice-3', .5, 1, g=.6), S(OG + 'wing_flap-1', .6, 1.2, at=.2, g=.6), *[N('oboe', m, d, .8, .3 + a) for m, a, d in ((69, 0, .14), (74, .15, .14), (77, .3, .14), (81, .45, .7))], *[N('glockenspiel', m, .8, .4, .75 + i * .05) for i, m in enumerate((86, 89, 93))])]
B['victoire'] = [mix(*[N('french_horn', m, d, .8, a) for m, a, d in ((62, 0, .16), (62, .18, .16), (65, .36, .16), (69, .54, .3), (65, .9, .16), (69, 1.08, .16), (74, 1.26, 1.5))], *[N('timpani', 38 + (i % 2) * 7, .4, .9, a) for i, a in enumerate((0, .36, .54, .9, 1.26))], *[N('glockenspiel', m, 1, .4, 1.3 + i * .07) for i, m in enumerate((74, 77, 81, 86, 89))], S(OG + 'applause-1', 2.4, 1, at=1.2, g=.2, fade=.6))]
B['tombe'] = [mix(*[N('oboe', m, d, .8, a) for m, a, d in ((74, 0, .25), (73, .3, .25), (72, .6, .25), (69, .9, .9))], S(FS + 'duck-3', .6, .7, at=1.3, g=.5), N('tuba', 38, .8, .8, 1))]
B['draisine'] = [mix(S(OG + 'chain-2', .6, 1), S(OG + 'bell-4', .8, 1.2, g=.5), *[S(IM + f'impactMetal_light_00{i}', .15, .8, at=.3 + i * .22, g=.6) for i in range(4)])]
B['clic'] = [mix(S(UI + 'click_002', .1, .9), S(IM + 'impactWood_light_002', .08, 1.4, g=.6))]
B['non'] = [mix(S(UI + 'error_004', .3, .9, hi=5000))]
B['coffre'] = [mix(S(OG + 'unlock-2', .4, 1), S(RP + 'creak2', .5, 1.2, at=.1, g=.5), S(RP + 'handleCoins', .5, 1, at=.25), *[N('glockenspiel', m, .6, .5, .3 + i * .07) for i, m in enumerate((81, 86, 89, 93))])]

# ---------- musique : une valse d'hiver en ré mineur, 32 mesures. Le célesta et les pizzicati au chaud, le hautbois (le canard) dehors ----------
NM = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def midi(s): return NM[s[0]] + (1 if '#' in s else 0) + 12 * (int(s[-1]) + 1)
def pose(o, s):
    at, g, x = s; i = int(at * SR) % len(o); x = x * g
    while len(x): n = min(len(x), len(o) - i); o[i:i + n] += x[:n]; x = x[n:]; i = 0      # la fin déborde sur le début : boucle parfaite
beat = 60 / 118; bar = 3 * beat; L = int(32 * bar * SR); doux, theme = np.zeros(L), np.zeros(L)
V = {'Dm': (38, 62, 65, 69), 'Gm': (43, 62, 67, 70), 'A7': (45, 61, 64, 67), 'Bb': (46, 62, 65, 70), 'F': (41, 60, 65, 69), 'C': (48, 60, 64, 67), 'Am': (45, 60, 64, 69)}
CH = 'Dm Dm Gm A7 Dm Bb Gm A7 F C Dm Am Bb F Gm A7 Dm Dm Gm A7 Dm Bb A7 Dm Bb C F Dm Gm A7 Dm Dm'.split()
for b, c in enumerate(CH):
    r, *ch = V[c]; t = b * bar; pose(doux, N('pizzicato_strings', r, .5, 1.1, t)); pose(theme, N('tuba', r, beat * .8, .34, t, .08))
    for q in (1, 2):
        for m in ch: pose(doux, N('pizzicato_strings', m, .3, .3, t + q * beat))
        for m in ch: pose(theme, N('accordion', m, beat * .45, .13, t + q * beat, .05))
    for i, k in enumerate((0, 1, 2, 1, 2, 1)): pose(doux, N('celesta', ch[k] + 12, .8, .34 if i % 2 == 0 else .22, t + i * beat / 2 + .008 * (i % 2)))
TUNE = 'A4:2 D5:2 E5:2 | F5:3 E5 D5:2 | G5:2 F5:2 D5:2 | E5:4 r:2 | A4:2 D5:2 F5:2 | D5:3 F5 A#5:2 | A#5:2 A5:2 G5:2 | A5:6 | C6:3 A5 F5:2 | G5:3 E5 C5:2 | F5:3 D5 A4:2 | C5:4 A4:2 | D5:2 F5:2 A#5:2 | A5:3 G5 F5:2 | G5:2 A#5:2 D6:2 | C#6:4 r:2 | D6:2 A5:2 F5:2 | E5 F5 E5 D5 A4:2 | G5:3 A5 A#5:2 | A5:4 E5:2 | F5:2 D5:2 A4:2 | A#4:2 D5:2 F5:2 | E5:3 C#5 A4:2 | D5:6 | D5:3 F5 A#5:2 | C6:3 A#5 G5:2 | A5:4 C6:2 | F5:4 D5:2 | G5 A5 A#5:2 G5:2 | A5:2 C#5:2 E5:2 | D5:6 | r:6'.split(' | ')
assert len(TUNE) == 32
for b, line in enumerate(TUNE):
    p = 0
    for tok in line.split():
        n, _, d = tok.partition(':'); d = int(d or 1)
        if n != 'r': pose(theme, N('oboe', midi(n), d * beat / 2 * .93, .62 if p else .7, b * bar + p * beat / 2, .07)); (b // 8) % 2 and pose(theme, N('glockenspiel', midi(n) + 12, .5, .13, b * bar + p * beat / 2))
        p += d
    assert p == 6, (b, p)
# Le Général : marche lourde, 16 mesures à quatre temps
bt = 60 / 140; LB = int(64 * bt * SR); boss = np.zeros(LB)
for b, r in enumerate([38, 38, 46, 45] * 2 + [43, 43, 38, 38, 46, 43, 45, 45]):
    r -= 12 if r > 44 else 0; t = b * 4 * bt
    for i, k in enumerate((0, 0, 7, 0, 0, 3 if b % 4 < 2 else 4, 7, 0)): pose(boss, N('tuba', r + k, bt * .4, .8 if i % 4 == 0 else .55, t + i * bt / 2, .05))
    for q in (0, 1.5, 2, 3): pose(boss, N('timpani', 38 if r < 43 else 45, .4, .9 if q == 0 else .5, t + q * bt))
    for q in (1, 3):
        for m in (r + 24, r + 27 if b % 4 != 2 else r + 28, r + 31): pose(boss, N('pizzicato_strings', m, .25, .45, t + q * bt))
for b, line in enumerate('D4:3 D4 F4:2 E4:2|D4:4 A3:4|A#3:3 D4 F4:2 G4:2|E4:6 A3:2|D4:3 D4 F4:2 E4:2|A4:4 F4:4|G4:3 F4 D4:2 A#3:2|C#4:6 r:2|G4:3 G4 A#4:2 A4:2|G4:4 D4:4|F4:3 F4 A4:2 G4:2|F4:4 D4:4|A#3:2 D4:2 F4:2 A#4:2|A4:2 G4:2 D4:4|C#4:2 E4:2 G4:2 A4:2|C#5:6 r:2'.split('|')):
    p = 0
    for tok in line.split():
        n, _, d = tok.partition(':'); d = int(d or 1)
        if n != 'r': pose(boss, N('french_horn', midi(n), d * bt / 2 * .9, .75, (b * 4 + p / 2) * bt, .08))
        p += d
    assert p == 8, (b, p)
def salle(o): w = sum(np.roll(o, int(t * SR)) * g for t, g in ((.023, .3), (.041, .26), (.067, .2), (.097, .16), (.139, .12), (.19, .08))); return o + .6 * band(w, 200, 5000)
doux, theme, boss = salle(doux), salle(theme), salle(boss); top = np.abs(doux + theme).max(); doux *= .85 / top; theme *= .85 / top; boss = norm(np.tanh(norm(boss) * 1.3), .85)

MARK = np.zeros(int(.1 * SR)); MARK[:40] = .9; HEAD = np.zeros(int(.1 * SR))
def save(name, x, rate):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', rate, f'{ROOT}/sounds/{name}.mp3'], input=x.astype(np.float32).tobytes(), check=True)
out, pos, idx = [HEAD, MARK], .1, {}
for k, vs in B.items():
    idx[k] = []
    for x in vs: idx[k].append([round(pos, 4), round(len(x) / SR, 4)]); out += [x, np.zeros(int(.06 * SR))]; pos += (len(x) + int(.06 * SR)) / SR
save('effets', np.concatenate(out), '96k')
for n, o in (('doux', doux), ('theme', theme), ('general', boss)): save(n, np.concatenate([HEAD, MARK, o, o[:int(.3 * SR)]]), '96k')
open(f'{ROOT}/js/sounds.js', 'w').write(f"// Écrit par tools/sons.py : position et durée (s) de chaque son dans sounds/effets.mp3, comptées depuis le repère.\nexport const LOOP = {{ doux: {L / SR:.5f}, theme: {L / SR:.5f}, general: {LB / SR:.5f} }};\nexport const SOUNDS = {json.dumps(idx, separators=(',', ':'))};\n")
rows = '\n'.join(f"| {n} | {'Kenney, kenney.nl' if n.split('/')[0] in ('impact-sounds', 'rpg-audio', 'interface-sounds') else 'Freesound' if n.startswith('free') else 'OpenGameArt'} |" for n in sorted(used))
open(f'{ROOT}/sounds/CREDITS.md', 'w').write(f"""# Provenance des sons

## Bruitages (CC0 1.0, sans attribution obligatoire)

Réunis dans le paquet npm `game-sound-effects` 0.2.6, puis coupés et mélangés par `tools/sons.py`.

| Enregistrement | Origine |
| --- | --- |
{rows}

## Musique

Morceaux originaux écrits pour le jeu (`tools/sons.py`), joués avec les instruments enregistrés de FluidR3 GM (Frank Wen), licence [Creative Commons Attribution 3.0](https://creativecommons.org/licenses/by/3.0/us/), dans la version de [gleitz/midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts) : hautbois, célesta, pizzicati, accordéon, glockenspiel, tuba, cor et timbales. Les notes ont été coupées, mélangées et compressées.
""")
print(len(used), 'enregistrements')
