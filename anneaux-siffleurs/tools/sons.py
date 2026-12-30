"""Refait sounds/*.mp3 : python3 sons.py <dossier public/sounds du paquet npm game-sound-effects 0.2.6>. Demande ffmpeg et numpy."""
import os, subprocess, sys
import numpy as np
SR, SRC, OUT = 44100, sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sounds')
rng = np.random.default_rng(4)
def load(n, d=9, r=1):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{SRC}/{n}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
    x = np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x); on = np.argmax(np.abs(x) > .02 * np.abs(x).max()); x = x[on:on + int(d * SR)].copy(); f = max(1, len(x) // 3); x[-f:] *= np.linspace(1, 0, f) ** 2; return x / np.abs(x).max()
def lame(m, d=.9):   # lamelle de kalimba
    t = np.arange(int(d * SR)) / SR; f = 440 * 2 ** ((m - 69) / 12); x = np.sin(2 * np.pi * f * t) * np.exp(-t * 5 / d) + .35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 9 / d) + .16 * np.sin(2 * np.pi * f * 6.27 * t) * np.exp(-t * 45 / d); x[:60] *= np.linspace(0, 1, 60); return x
def souffle(d, lo, hi, env):   # bruit filtré : sifflement, glissement dans le sable
    n = int(d * SR); F = np.fft.rfft(rng.normal(size=n)); f = np.fft.rfftfreq(n, 1 / SR); F *= np.exp(-((np.log(np.maximum(f, 1)) - np.log((lo * hi) ** .5)) / np.log(hi / lo) * 2) ** 2); x = np.fft.irfft(F, n); return x / np.abs(x).max() * env(np.linspace(0, 1, n))
def mix(name, *L, vol=.85):
    o = np.zeros(max(int(a * SR) + len(x) for a, g, x in L))
    for a, g, x in L: o[int(a * SR):int(a * SR) + len(x)] += g * x
    o = np.tanh(o / np.abs(o).max() * 1.2) / np.tanh(1.2) * vol
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', '-map_metadata', '-1', f'{OUT}/{name}.mp3'], input=o.astype(np.float32).tobytes(), check=True)
O, R, I = 'opengameart/', 'rpg-audio/', 'impact-sounds/'
arc, pique = lambda t: np.sin(np.pi * t) ** 1.3, lambda t: np.minimum(1, t * 14) * (1 - t) ** 1.6
mix('cran', (0, 1, load(O + 'clock_tick-3', .05, 1.3)))
mix('ouvre', (0, .8, load(R + 'metalLatch', .3, 1.25)), (.03, .55, load(I + 'impactMetal_light_002', .5, 1.5)))
mix('note', (0, 1, lame(72)))
mix('file', (0, 1, souffle(.75, 900, 4200, lambda t: arc(t) * (.6 + .4 * np.sin(t * 40)))), (.02, .3, souffle(.5, 3500, 9000, arc)))
mix('siffle', (0, 1, souffle(.42, 3800, 10000, pique)), (0, .55, load(I + 'impactWood_medium_001', .16, .8)))
mix('bute', (0, 1, load(I + 'impactWood_light_002', .14, 1.15)))
mix('coupe', (0, 1, load(R + 'metalClick', .3)), (.07, .8, load(I + 'impactMetal_light_000', .5, 1.2)))
mix('reveil', *[(i * .08, .8, lame(m, .6)) for i, m in enumerate((67, 74, 79))])
mix('gagne', *[(i * .1, .7, lame(m, 1.3)) for i, m in enumerate((65, 69, 72, 77, 81))], *[(.62, .45, lame(m, 1.8)) for m in (65, 72, 77, 84)], (.6, .16, souffle(.5, 4000, 9000, lambda t: arc(t) * (np.sin(t * 90) > 0))))
mix('perdu', *[(i * .2, .8, lame(m, 1.2)) for i, m in enumerate((69, 65, 62))], (.6, .4, souffle(.6, 3500, 9000, pique)))
def monte(d, a, b): t = np.arange(int(d * SR)) / SR; f = a * (b / a) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** .8
mix('pousse', (0, .8, monte(.24, 260, 780)), (.16, .5, lame(84, .5)), (.05, .3, souffle(.35, 2500, 8000, arc)))
mix('eclot', (0, 1, load(O + 'ice-4', .3, 1.3)), *[(.16 + i * .09, .6, lame(m, .45)) for i, m in enumerate((84, 88, 91))])
