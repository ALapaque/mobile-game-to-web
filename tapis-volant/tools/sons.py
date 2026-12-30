# python3 tools/sons.py <game-sound-effects>/public/sounds   Assemble les bruitages. Demande numpy et ffmpeg.
import os, subprocess, sys
import numpy as np
SR = 44100; FX = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'sounds'); rng = np.random.default_rng(14)
def load(path): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def norm(x, p=.9): return x * p / max(1e-6, np.abs(x).max())
def speed(x, r): return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
def band(x, lo=0, hi=22050):
    n = len(x) + 4096; F = np.fft.rfftfreq(n, 1 / SR); return np.fft.irfft(np.fft.rfft(x, n) / np.sqrt(1 + (F / hi) ** 4) / np.sqrt(1 + (lo / np.maximum(F, 1e-3)) ** 4), n)[:len(x)]
def fx(n, d=9, r=1, g=1, at=0, a=0, lo=0, hi=22050, fade=.5):   # a : début de l'extrait, at : place dans le mélange
    x = speed(load(n if n.startswith('/') else f'{FX}/{n}.mp3')[int(a * SR):], r); x = band(x, lo, hi)[:int(d * SR)].copy(); f = int(len(x) * fade); x[-f:] *= np.linspace(1, 0, f) ** 2; q = min(60, len(x)); x[:q] *= np.linspace(0, 1, q) if a else 1; return at, g, norm(x, 1)
def mix(*L, peak=.9, k=0):
    o = np.zeros(max(int(a * SR) + len(x) for a, _, x in L))
    for a, g, x in L: i = int(a * SR); o[i:i + len(x)] += x * g
    return norm(np.tanh(norm(o, 1) * k) if k else o, peak)
def echo(x, d, wet, hi=1800):   # l'écho sur les collines
    n = int(d * SR); ir = band(rng.normal(size=n) * np.exp(-np.arange(n) / SR * 5 / d), 60, hi); ir /= np.sqrt((ir ** 2).sum()); L = len(x) + n; y = np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L) * wet; y[:len(x)] += x; return norm(y)
def write(n, x): p = os.path.join(OUT, n + '.mp3'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '72k', p], input=x.astype(np.float32).tobytes(), check=True); print(n, round(len(x) / SR, 2), 's', os.path.getsize(p) // 1024, 'Ko')
C, F, O, I = 'casino-audio/', 'freesound/', 'opengameart/', 'impact-sounds/'; NOTE = os.path.join(HERE, '..', '..', 'compte-de-fees', 'sounds', 'note.mp3')
def note(step, at=0, g=1, d=1.6): return fx(NOTE, d, 2 ** (step / 12), g, at)
write('carte', mix(fx(C + 'card-slide-1', .2, 1.2)))
write('tourne', mix(fx(C + 'card-place-1', .2, 1.05), fx(C + 'card-slide-3', .12, 1.4, .4)))
write('jeton', mix(fx(C + 'chip-lay-1', .18, 1), fx(C + 'chip-lay-1', .18, 1.15, .8, .09)))
write('ramasse', mix(*[fx(C + 'chip-lay-1', .2, .9 + i * .06, .9 - i * .1, i * .055) for i in range(6)]))
write('toc', mix(fx(I + 'impactWood_medium_001', .16, 1.1, 1, hi=2200), fx(I + 'impactWood_medium_001', .16, 1.05, .8, .13, hi=2000)))
write('passe', mix(fx(C + 'card-slide-3', .25, .8, hi=5000)))
write('melange', mix(fx(C + 'card-shuffle', .8, 1.35, fade=.3)))
write('tour', mix(note(4, 0, .7, .8), note(9, .1, .8, 1.1)))
write('surgit', mix(fx(O + 'pop-2', .2, .85), fx('rpg-audio/bookFlip2', .4, 1.2, .5)))
write('vent', echo(mix(fx(O + 'whoosh-1', 1.2, .55, 1, lo=120, hi=3500), fx(O + 'whoosh-1', 1, .8, .5, .25, lo=200, hi=5000)), .8, .25, 3000))
write('mot', mix(fx(O + 'pop-2', .15, 1.3)))
write('tapis', echo(mix(*[fx(C + 'chip-lay-1', .25, .75 + i * .04, 1, i * .04) for i in range(9)], fx(O + 'drum-1', .5, .7, .8, .1, hi=500), k=1.5), .7, .2))
write('gagne', echo(mix(*[note(s, i * .1, .8) for i, s in enumerate([0, 3, 7, 12, 10, 12])], *[note(s, .7, .7, 2) for s in (0, 7, 12, 15)], fx(F + 'tambourine-1', .35, 1, .5, .7)), 1.2, .2, 6000))
write('perdu', echo(mix(*[note(s, i * .22, .8) for i, s in enumerate([3, 0, -5])]), 1.2, .25, 5000))
