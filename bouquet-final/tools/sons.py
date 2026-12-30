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
write('prend', mix(fx(C + 'card-slide-3', .14, 1.35)))
write('pose', mix(fx(C + 'card-place-1', .22, 1.1), fx(I + 'impactSoft_medium_001', .12, 1.2, .4)))
write('glisse', mix(fx(C + 'card-slide-1', .22, 1.15)))
write('melange', mix(fx(C + 'card-shuffle', 1.1, 1.25, fade=.3)))
write('compte', mix(note(0, d=.9), fx(C + 'chip-lay-1', .1, 1.2, .5)))
write('multi', mix(fx(F + 'tambourine-1', .35, 1, .8), note(0, .0, .8, .9), note(7, .03, .6, .9)))
write('fois', mix(fx(I + 'impactBell_heavy_000', .9, 1.6, .5), note(0, 0, .8), note(4, .05, .7), note(7, .1, .7), note(12, .15, .8), k=1.5))
write('siffle', mix(fx(F + 'matchstick-1', .5, 1.2, .5, lo=800), fx(O + 'whoosh-1', .8, 1.5, 1, .05, lo=300)))
write('boum', echo(mix(fx(F + 'firework-3', .45, .95), fx(F + 'firework-3', .4, .5, .8, hi=260), k=2), 1.6, .5))
write('gros', echo(mix(fx(F + 'firework-3', .6, .75), fx(O + 'drum-1', .6, .6, .7, hi=300), fx(F + 'firework-3', .8, .36, 1, hi=200), k=2.5), 2.4, .6))
write('crepite', mix(fx(F + 'firework-2', 1.3, 1.1, 1, 0, 3.2, lo=500, fade=.6)))
write('surgit', mix(fx(O + 'pop-2', .2, .85), fx('rpg-audio/bookFlip2', .4, 1.2, .5)))
write('caisse', mix(fx('rpg-audio/handleCoins', .5, 1.1, .8), note(7, .02, .5, .7), note(12, .1, .6, .9)))
write('refus', mix(fx(I + 'impactWood_medium_001', .2, .8, 1, hi=1500), fx(I + 'impactWood_medium_001', .2, .7, .8, .11, hi=1300)))
write('foule', mix(fx(O + 'applause-1', 3, 1, .8, fade=.6), fx(O + 'crowd-1', 2.5, 1.1, .5, fade=.6)))
write('gagne', echo(mix(*[note(s, i * .11, .8) for i, s in enumerate([-5, 0, 4, 7, 4, 7, 12])], *[note(s, .85, .7, 2) for s in (0, 4, 7, 12)]), 1.4, .2, 6000))
write('perdu', echo(mix(*[note(s, i * .26, .8) for i, s in enumerate([0, -2, -5, -9])]), 1.4, .25, 5000))
