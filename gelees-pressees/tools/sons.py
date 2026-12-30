"""Refait sounds/*.mp3 : python3 sons.py <dossier public/sounds du paquet npm game-sound-effects 0.2.6>. Demande ffmpeg et numpy."""
import os, subprocess, sys
import numpy as np
SR, SRC, OUT = 44100, sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sounds')
def load(n, d=9, r=1, lo=None):
    f = ['-af', f'lowpass=f={lo}'] if lo else []
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{SRC}/{n}.mp3', *f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
    x = np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)[:int(d * SR)].copy(); f = len(x) // 3; x[-f:] *= np.linspace(1, 0, f) ** 2; return x / np.abs(x).max()
def bar(m, d=.9):
    t = np.arange(int(d * SR)) / SR; f = 440 * 2 ** ((m - 69) / 12); x = np.sin(2 * np.pi * f * t) * np.exp(-t * 6 / d) + .3 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 24 / d) + .1 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 60 / d); x[:50] *= np.linspace(0, 1, 50); return x
def mix(name, *L):
    o = np.zeros(max(int(a * SR) + len(x) for a, g, x in L))
    for a, g, x in L: o[int(a * SR):int(a * SR) + len(x)] += g * x
    o = np.tanh(o / np.abs(o).max() * 1.2) / np.tanh(1.2) * .85
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', '-map_metadata', '-1', f'{OUT}/{name}.mp3'], input=o.astype(np.float32).tobytes(), check=True)
O, I = 'opengameart/', 'impact-sounds/'
mix('prend', (0, 1, load(O + 'pop-4', r=.8)), (0, .5, load(O + 'squish-5', .16, 1.25)))
mix('choc', (0, 1, load(I + 'impactWood_light_002', .16, .75, 1800)), (0, .5, load(O + 'squish-4', .14, 1.1, 2500)))
mix('sort', (0, .8, load(O + 'squish-1', r=1.05)), (.13, 1, load(O + 'pop-1', r=.95)), (.17, .35, load(O + 'bubbles-3')))
mix('surgit', (0, 1, load(O + 'pop-2', r=.8)), *[(.03 + i * .05, .5, bar(m, .5)) for i, m in enumerate((72, 79, 84))])
mix('note', (0, 1, bar(72)))
mix('craque', (0, 1, load(O + 'ice-4', .8)), (0, .5, load(I + 'impactGlass_light_001', .4, 1.1)))
mix('miam', (0, 1, load(O + 'eat-1')), (.42, .6, load(O + 'squish-3', r=.9)))
mix('tic', (0, 1, load(O + 'clock_tick-3')))
mix('gagne', *[(i * .095, .7, bar(m, 1.2)) for i, m in enumerate((67, 72, 76, 79, 84))], *[(.6, .5, bar(m, 1.6)) for m in (72, 76, 79, 88)], (.55, .25, load(O + 'chime-2')), (0, .2, load(O + 'bubbles-2')))
mix('perdu', *[(i * .2, .8, bar(m, 1.1)) for i, m in enumerate((67, 63, 60))], (.62, .5, load(O + 'squish-2', r=.7)))
