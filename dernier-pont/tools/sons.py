#!/usr/bin/env python3
"""Fabrique sounds/*.mp3 et js/sounds.js à partir d'enregistrements CC0.

  npm pack game-sound-effects@0.2.6 && tar xzf game-sound-effects-0.2.6.tgz
  python3 tools/sons.py package/public/sounds

Demande numpy et ffmpeg. Sources et auteurs : sounds/CREDITS.md
"""
import json, os, subprocess, sys, tempfile
import numpy as np
SR, SRC = 44100, sys.argv[1]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); used, rng = set(), np.random.default_rng(7)

def load(n):
    used.add(n); r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{SRC}/{n}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).astype(float)
def band(x, lo=0, hi=22050):                       # filtre doux
    n = len(x) + 4096; F = np.fft.rfftfreq(n, 1 / SR); H = np.ones_like(F)
    if lo: H *= 1 / np.sqrt(1 + (lo / np.maximum(F, 1e-3)) ** 4)
    if hi < 22050: H *= 1 / np.sqrt(1 + (F / hi) ** 4)
    return np.fft.irfft(np.fft.rfft(x, n) * H, n)[:len(x)]
def speed(x, r): return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
def fit(x, d, fade=.5, attack=.002):               # coupe à d secondes et éteint en douceur
    n = min(len(x), int(d * SR)); x = x[:n].copy(); f = int(n * fade); a = int(attack * SR)
    if f: x[-f:] *= np.linspace(1, 0, f) ** 2
    if a: x[:a] *= np.linspace(0, 1, a)
    return x
def drive(x, k): return np.tanh(x * k) / np.tanh(k)  # sature un peu : les graves s'entendent sur un téléphone
def norm(x, p=1): return x * p / max(1e-6, np.abs(x).max())
def S(n, d=9, r=1, at=0, g=1, lo=0, hi=22050, fade=.5, start=0, k=0, attack=.002):
    x = fit(speed(load(n)[int(start * SR):], r), d, fade, attack)
    if lo or hi < 22050: x = band(x, lo, hi)
    x = norm(x)
    return (at, g, drive(x, k) if k else x)
def mix(*L, peak=.9, k=0):
    o = np.zeros(max(int(a * SR) + len(x) for a, g, x in L))
    for a, g, x in L: i = int(a * SR); o[i:i + len(x)] += x * g
    o = norm(o); return norm(drive(o, k) if k else o, peak)
def sub(f0, f1, d, g=1, at=0): t = np.arange(int(d * SR)) / SR; f = f1 + (f0 - f1) * np.exp(-t * 14); return (at, g, drive(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5 / d), 1.8))
A4 = lambda m: 440 * 2 ** ((m - 69) / 12)
def mallet(m, d=.7, g=1, at=0, bright=1):          # marimba
    t = np.arange(int(d * SR)) / SR; f = A4(m); x = np.sin(2 * np.pi * f * t) * np.exp(-t * 6 / d) + .38 * bright * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 22 / d) + .16 * bright * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 60 / d)
    x[:60] *= np.linspace(0, 1, 60); return (at, g, x)
def brass(m, d, g=1, at=0, hi=2200):
    t = np.arange(int(d * SR)) / SR; f = A4(m); x = sum((((f * c * t) % 1) * 2 - 1) for c in (1, 1.006, .995)) / 3; e = np.minimum(1, t / .03) * np.minimum(1, (d - t) / min(.15, d / 2)); return (at, g, band(x, 60, hi) * e)

OG, FS, IM, SF, RP, UI = 'opengameart/', 'freesound/', 'impact-sounds/', 'sci-fi-sounds/', 'rpg-audio/', 'interface-sounds/'
B = {}
B['shot0'] = [mix(S(OG + f'gunshot-{i}', .3, r, lo=140, fade=.8), S(UI + 'click_001', .05, 1.2, g=.35), k=1.6) for i, r in ((2, 1.12), (3, 1.2))]
B['shot1'] = [mix(S(OG + 'turret-2', .1, r), S(OG + 'gunshot-3', .13, 1.45 * r, g=.6, lo=250, fade=.8), k=1.5) for r in (1, 1.08)]
B['shot2'] = [mix(S(OG + 'gunshot-4', .55, r, lo=80, fade=.8), S(OG + 'ground_slam-3', .28, .9, g=.55), S(OG + 'reload-3', .16, 1, at=.3, g=.14), k=2.2) for r in (.84, .9)]
B['shot3'] = [mix(S(OG + 'gunshot-1', .2, r, lo=120, fade=.8), S(IM + 'impactMetal_heavy_002', .1, 1.3, g=.35), k=1.8) for r in (1.02, 1.1)]
B['shot4'] = [mix(S(SF + 'thrusterFire_003', .75, 1.25, fade=.85, g=.8), S(OG + 'whoosh-4', .7, .62, g=.55), S(OG + 'drum-3', .4, 1, g=.8), k=1.6)]
B['shot5'] = [mix(S(OG + 'turret-3', .085, r, start=st, fade=.6), S(OG + 'gunshot-1', .09, 1.5, g=.5, lo=300, fade=.8), k=1.6) for r, st in ((1.0, .0), (1.06, .5))]
B['zdie'] = [mix(S(OG + f'squish-{q}', .3, r), S(OG + f'zombie-{z}', .42, p, g=.75, lo=150, fade=.7), S(IM + f'impactPunch_heavy_00{q - 1}', .2, 1.3, g=.5)) for q, r, z, p in ((1, .9, 3, 1.05), (3, 1, 5, .95), (4, .85, 3, .82), (5, 1.05, 4, 1.35), (1, 1.15, 5, 1.2))]
B['bigdie'] = [mix(S(OG + 'roar-4', .8, .8), S(OG + 'squish-2', .5, .7, g=.6), sub(120, 45, .5, .8, .12), k=1.5)]
B['groan'] = [mix(S(OG + f'zombie-{z}', 1.5, r, lo=120, hi=5000, fade=.4)) for z, r in ((1, .92), (2, 1), (4, .88), (2, .8), (3, .7), (5, .72))]
B['sdie'] = [mix(S(IM + f'impactPunch_heavy_00{i}', .3, 1.15, k=2.5), S(RP + 'cloth1', .25, 1.2, g=.4), S(OG + f'pop-{i + 1}', .2, .7, g=.3)) for i in (0, 1, 3)]
B['splat'] = [mix(S(OG + 'splash-5', .5, .85), S(OG + 'squish-2', .4, .8, at=.02, g=.8), S(OG + 'bubbles-3', .26, .8, at=.15, g=.4))]
B['ice'] = [mix(S(OG + 'ice-4', .8), S(IM + 'impactGlass_medium_001', .4, 1.1, g=.7))]
B['boom'] = [mix(S(SF + 'explosionCrunch_003', 1.3, r, k=2), S(OG + 'gunshot-4', .4, .6, g=.6), sub(130, 38, .8, .9), S(SF + 'lowFrequency_explosion_001', .9, 1.2, g=.6), k=1.8) for r in (1, .85)]
B['slam'] = [mix(S(OG + 'ground_slam-1', .45, .9), S(IM + 'impactPlate_heavy_004', .5, .8, g=.7), sub(110, 36, .6, 1), S(SF + 'explosionCrunch_001', .7, 1, g=.4), k=2)]
B['crash'] = [mix(S(IM + 'impactWood_heavy_003', .3, 1, k=2), S(IM + 'impactPlank_medium_002', .3, .9, at=.03, g=.8), S(OG + 'car_crash-2', .8, 1.1, g=.6), k=1.5)]
B['good'] = [mix(*[mallet(m, .6, at=i * .06) for i, m in enumerate(c)], S(OG + 'pop-2', .15, g=.25)) for c in ((74, 78, 81, 86), (76, 79, 83, 88))]
B['bad'] = [mix(S(UI + 'error_006', .48, .9), mallet(50, .5, .7, 0), mallet(49, .6, .7, .12), S(IM + 'impactSoft_heavy_000', .3, .8, g=.6))]
B['power'] = [mix(S(OG + 'magic-2', 1.1), S('digital-audio/phaserUp3', .46, .8, g=.35, hi=3000), *[mallet(m, .5, .5, .05 + i * .055) for i, m in enumerate((62, 69, 74, 78, 81))])]
B['whoosh'] = [mix(S(OG + 'whoosh-4', .9, .85))]
B['slot'] = [mix(S(OG + 'reload-1', .49, 1), S(RP + 'metalLatch', .25, 1, at=.2, g=.9), S(IM + 'impactMetal_heavy_001', .36, 1, at=.3, g=1, k=1.5), *[mallet(m, .8, .45, .34 + i * .06) for i, m in enumerate((74, 81, 86))])]
B['shield'] = [mix(S(OG + 'chime-4', 1, .9), S(SF + 'forceField_002', .9, 1.3, g=.8), S(OG + 'magic-4', 1.2, 1.3, g=.35))]
B['guard'] = [mix(S(IM + 'impactBell_heavy_001', .9, .75), S(IM + 'impactPlate_heavy_002', .5, .8, g=.8), S(SF + 'forceField_000', .9, 1, g=.5))]
B['rage'] = [mix(S(OG + 'roar-4', .8, 1.05), S(SF + 'thrusterFire_001', .9, 1.2, g=.45, fade=.8), S(OG + 'drum-3', .7, .9, g=.8), k=1.8)]
t = np.arange(int(2.2 * SR)) / SR; jet = norm(band(load(SF + 'thrusterFire_002')[:len(t)], 90, 6000)) * np.exp(-((t - .8) / .5) ** 2); air = speed(load(OG + 'airplane-2'), 1.6)[:len(t)] * np.exp(-((t - .9) / .55) ** 2)
B['jet'] = [mix((0, 1, jet), (0, .8, norm(air)), S(OG + 'whoosh-1', 1.6, .8, at=.3, g=.4), k=1.6)]
B['wind'] = [mix(S(OG + 'wind-4', 2.4, 1.25, start=4, attack=.3), S(OG + 'whoosh-1', 2, .7, g=.45))]
B['beam'] = [mix(S(OG + 'electric-1', 2.6, .8, lo=100, fade=.15, attack=.05), S(SF + 'laserLarge_002', .8, .7, g=.6), (0, .3, np.sign(np.sin(2 * np.pi * 73.4 * np.arange(int(2.6 * SR)) / SR)) * .5))]
B['roll'] = [mix(S(SF + 'thrusterFire_003', 1.7, .7, hi=500, fade=.5, attack=.1), *[S(IM + f'impactTin_medium_00{i % 5}', .2, .6, at=.1 + i * .22, g=.5 * .9 ** i) for i in range(7)])]
B['jump'] = [mix(S(OG + 'whoosh-1', 1.1, 1.1), S(OG + 'roar-5', .76, 1, g=.7))]
B['blink'] = [mix(S(OG + 'magic-1', 1, 1.25, fade=.7), S(OG + 'whoosh-4', .5, 1.2, g=.5))]
B['drain'] = [mix((0, 1, fit(norm(speed(load(OG + 'magic-4'), 1.2)[::-1]), .7, .2, .1)), S(OG + 'heartbeat-1', .5, 1.4, g=.8, k=3))]
B['tick'] = [mix(S(UI + 'select_002', .04))]
B['click'] = [mix(S(UI + 'click_003', .05), mallet(74, .18, .35), S(OG + 'pop-1', .1, 1.1, g=.4))]
B['coin'] = [mix(S(RP + 'handleCoins2', .32, 1.05), S(OG + 'ding-1', .45, 1.1, g=.6))]
B['cash'] = [mix(S(OG + 'cash-1', 1.2), S(RP + 'handleCoins', .7, g=.6))]
B['land'] = [mix(S(IM + f'footstep_concrete_00{i}', .15, .9), S(IM + f'impactSoft_heavy_00{i}', .2, 1.2, g=.8)) for i in (0, 1, 2)]
hit = lambda at=0, g=.6: S(OG + 'sting-4', 2.2, 1.1, at=at, g=g, k=2)
B['cryRoar'] = [mix(S(OG + 'roar-1', 2.2, .95, k=1.5), hit(), k=1.4)]
B['cryBeast'] = [mix(S(OG + 'roar-3', 2.4, 1.15, k=2.5), S(OG + 'roar-4', .8, .7, at=.1, g=.5), hit(), k=1.4)]
B['cryLaugh'] = [mix(S(OG + 'laugh-1', 1.9, .85), hit(0, .5), k=1.2)]
B['cryScream'] = [mix(S(OG + 'scream-1', 1.7, .85), S(OG + 'zombie-2', 1.5, .9, g=.5), hit(), k=1.3)]
B['cryMachine'] = [mix(S(OG + 'electric-1', 1.6, .6, g=.6), S(OG + 'roar-2', 2.2, .9, g=1, k=2), S(IM + 'impactPlate_heavy_000', .5, .6), hit(), k=1.4)]
B['cryGhost'] = [mix(S(FS + 'wolf_howl-2', 2.6, 1.15, start=.2), S(OG + 'laugh-2', 2, .8, g=.35), hit(0, .5))]
def crash(at, d=1.6, g=.3): x = band(rng.standard_normal(int(d * SR)), 3500) * np.exp(-np.arange(int(d * SR)) / SR * 3.2); return (at, g, norm(x))
B['won'] = [mix(*[mallet(m, .7, .8, i * .12) for i, m in enumerate((74, 78, 81, 86))], *[mallet(m, 1.5, .6, .62) for m in (74, 78, 81, 86, 90)], *[brass(m, 1.3, .22, .62) for m in (50, 57, 62, 66)], S(OG + 'drum-3', .7, at=.62, g=.9), crash(.62), S(OG + 'applause-1', 2.4, at=.7, g=.3, attack=.3))]
B['lost'] = [mix(*[mallet(m, .9, .8, i * .24, .5) for i, m in enumerate((69, 65, 62, 58))], mallet(50, 1.6, .9, .98, .4), brass(38, 1.4, .3, .98, 700), S(OG + 'drum-4', .75, .8, at=.98, g=.9))]

# ---------- une seule piste pour tous les effets ----------
GAP, x, idx = int(.06 * SR), [np.zeros(int(.1 * SR))], {}
MARK = np.zeros(int(.2 * SR)); MARK[0:12] = 1; x.append(MARK); pos = len(MARK)      # impulsion repère : corrige le décalage ajouté par chaque décodeur mp3
LEVEL = {'tick': .5, 'click': .6, 'land': .5, 'groan': .7}
for name, L in B.items():
    idx[name] = []
    for v in L: v = np.nan_to_num(v) * LEVEL.get(name, 1); idx[name].append([round(pos / SR, 4), round(len(v) / SR, 4)]); x += [v, np.zeros(GAP)]; pos += len(v) + GAP
sfx = np.concatenate(x)

# ---------- musique : ré mineur, 116 à la noire, 16 mesures ; la piste du boss se superpose à la piste de base ----------
BPM = 116; q = 60 / BPM; bar = 4 * q; N = 16; total = int(N * bar * SR)
def put(o, at, g, s):                              # ce qui dépasse de la fin revient au début : boucle parfaite
    i = int(at * SR) % total; k = np.arange(len(s)) + i; np.add.at(o, k % total, s * g)
kick = mix(S(OG + 'drum-3', .35, 1.15), sub(150, 48, .28, .8), k=1.6); snare = mix(S(OG + 'drum-1', .3, 1), (0, .6, band(rng.standard_normal(int(.18 * SR)), 1400) * np.exp(-np.arange(int(.18 * SR)) / SR * 26)), k=1.5)
hat = lambda d: band(rng.standard_normal(int(d * SR)), 7000) * np.exp(-np.arange(int(d * SR)) / SR * 5 / d); tom = S(OG + 'drum-2', .45, .9)[2]
CH = [(38, (62, 65, 69)), (38, (62, 65, 69)), (34, (62, 65, 70)), (36, (60, 64, 67)), (38, (62, 65, 69)), (41, (60, 65, 69)), (43, (62, 67, 70)), (45, (61, 64, 69))]
base, boss = np.zeros(total), np.zeros(total); MEL = [(0, 74), (1.5, 77), (2, 76), (3, 74), (4, 69), (6, 72), (7, 74), (8, 70), (9.5, 74), (10, 77), (11, 81), (12, 79), (13.5, 76), (14, 73), (15, 76)]
for b in range(N):
    root, tri = CH[b % 8]; T0 = b * bar
    for e in range(8):
        n = root + (12 if e in (3, 6) else 0); _, _, s = brass(n, q * .42, hi=650); put(base, T0 + e * q / 2, .34 if e % 2 else .42, s)
        put(base, T0 + e * q / 2, .05 if e % 2 else .025, norm(hat(.05)))
        a = tri[(0, 1, 2, 1, 0, 2, 1, 2)[e]] + (12 if e % 4 == 2 else 0); put(base, T0 + e * q / 2, .13, mallet(a, .45, bright=.7)[2])
        for h in (0, .25): put(boss, T0 + (e / 2 + h) * q, .075 if h else .1, norm(hat(.04)))
        put(boss, T0 + e * q / 2, .3, brass(root + (12 if e % 2 else 0), q * .3, hi=1400)[2])
    for k in (0, 2, 2.5): put(base, T0 + k * q, .5, kick)
    for k in (1, 3): put(base, T0 + k * q, .34, snare)
    for k in (.5, 1.5, 3.5): put(boss, T0 + k * q, .45, kick)
    for k in (0, .75, 1.5): [put(boss, T0 + k * q, .13, brass(m, q * .5, hi=2600)[2]) for m in (tri if k else tri + (root + 12,))]
    if b % 4 == 3: [put(o, T0 + (2 + i / 2) * q, .3, speed(tom, 1.35 - i * .14)) for i in range(4) for o in (base, boss)]
    if b % 8 == 0: put(boss, T0, .12, crash(0, 2)[2])
for r in range(2):                                  # le thème arrive aux mesures 5 à 8 de chaque moitié
    for t0, m in MEL: at = (r * 8 + 4) * bar + t0 * q; put(base, at, .2, mallet(m, .9)[2]); put(boss, at, .12, brass(m - 12, q * .8, hi=3000)[2])
    for t0, m in ((0, 62), (1, 65), (1.5, 69), (4, 62), (5, 69), (5.5, 67), (8, 65), (9, 70), (12, 64), (13, 67), (14, 72)): put(base, r * 8 * bar + t0 * q, .13, mallet(m + 12, .7, bright=.6)[2])
base, boss = drive(norm(base), 1.7) * .7, drive(norm(boss), 1.8) * .7
def loop(o): return np.concatenate([np.zeros(int(.1 * SR)), MARK, o, o[:int(.3 * SR)]])

def save(name, x, rate):
    with tempfile.NamedTemporaryFile(suffix='.raw') as f:
        f.write(np.clip(x, -1, 1).astype(np.float32).tobytes()); f.flush()
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', f.name, '-c:a', 'libmp3lame', '-b:a', rate, '-map_metadata', '-1', f'{ROOT}/sounds/{name}.mp3'], check=True)
save('effets', sfx, '96k'); save('musique', loop(base), '80k'); save('boss', loop(boss), '80k')
with open(f'{ROOT}/js/sounds.js', 'w') as f:
    f.write(f"// Écrit par tools/sons.py : position et durée (s) de chaque son dans sounds/effets.mp3, comptées depuis le repère.\nexport const LOOP = {N * bar:.5f};\nexport const SOUNDS = {json.dumps(idx, separators=(',', ':'))};\n")
json.dump(sorted(used), open('/tmp/used.json', 'w')); print(len(used), 'sources', round(len(sfx) / SR, 1), 's')
for n, x in (('base', base), ('boss', boss)): print(n, 'rms', round(float(np.sqrt((x ** 2).mean())), 3))
for n, L in B.items(): print(n, [round(float(np.sqrt((v ** 2).mean())), 2) for v in L], end=' ')
