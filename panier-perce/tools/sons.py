# Fabrique les sons du jeu. Bruits : paquet npm game-sound-effects 0.2.6 (sons CC0 de Kenney). Orgue de stade, pigeon et filet : calculés ici.
# python3 panier-perce/tools/sons.py <dossier du paquet>/public/sounds      Demande numpy et ffmpeg.
import subprocess, sys, pathlib, numpy as np
SRC, OUT, SR = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'sounds', 44100
rnd = np.random.default_rng(7)
def load(n, rate=1.0, d=9):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC / f'{n}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, 'f4'); x = x / np.abs(x).max(); x = x[max(0, np.argmax(np.abs(x) > .04) - 40):]
    x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)[:int(d * SR)]; f = len(x) // 3; x[-f:] *= np.linspace(1, 0, f) ** 1.5; return x
def mix(parts):
    o = np.zeros(max(int(a * SR) + len(x) for a, _, x in parts))
    for a, g, x in parts: i = int(a * SR); o[i:i + len(x)] += g * x
    return o
def write(name, x, peak=.85):
    x = np.concatenate([x * peak / np.abs(x).max(), np.zeros(int(.04 * SR))])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '96k', OUT / f'{name}.mp3'], input=x.astype('f4').tobytes(), check=True); print(name, round(len(x) / SR, 2))
def T(d): return np.arange(int(d * SR)) / SR
def env(t, a, r): d = t[-1]; return np.minimum(1, t / a) * np.minimum(1, (d - t) / r)
def band(d, lo, hi):  # bruit filtré
    n = int(d * SR); f = np.fft.rfftfreq(n, 1 / SR); s = np.fft.rfft(rnd.standard_normal(n)); s *= np.exp(-(np.log(np.maximum(f, 1) / np.sqrt(lo * hi)) / np.log(hi / lo) * 1.6) ** 2); x = np.fft.irfft(s, n); return x / np.abs(x).max()
def thump(f0, f1, d): t = T(d); f = f1 + (f0 - f1) * np.exp(-t * 45); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6 / d)
def orgue(m, d):  # tirettes 16', 8', 5 1/3', 4', 2 2/3', léger vibrato
    t = T(d); f = 440 * 2 ** ((m - 69) / 12); p = 2 * np.pi * f * t + .22 * np.sin(2 * np.pi * 6.3 * t)
    x = sum(g * np.sin(k * p) for k, g in [(.5, .55), (1, 1), (1.5, .45), (2, .6), (3, .3), (4, .22), (6, .1)]); return (np.tanh(x * .55) + .12 * band(d, 1500, 6000) * np.exp(-t * 160)) * env(t, .006, .05)
def roucoule(f, d):  # « rou » du pigeon : grave, roulé
    t = T(d); g = f * (1 + .16 * np.sin(np.pi * t / d)); p = 2 * np.pi * np.cumsum(g) / SR; r = .55 + .45 * np.sin(2 * np.pi * 25 * t); return (np.sin(p) + .35 * np.sin(2 * p) + .12 * np.sin(3 * p) + .05 * band(d, 300, 1200)) * r * env(t, .05, .1)
I = 'impact-sounds/impact'
t = T(.3); chute = band(.3, 1800, 7500) * np.exp(-((t - .05) / .075) ** 2) + .55 * band(.3, 900, 3800) * np.exp(-((t - .15) / .06) ** 2)
write('filet', mix([(0, 1, chute), (.02, .35, load('rpg-audio/cloth3', 1.6, .2))]))
write('rebond', mix([(0, 1, thump(230, 92, .2)), (0, .4, load(I + 'Soft_medium_001', 1.1, .15)), (0, .12, band(.03, 1500, 5000))]))
write('arceau', mix([(0, .8, load(I + 'Metal_light_002', .72, .4)), (0, .5, thump(200, 110, .12)), (.004, .35, load(I + 'Tin_medium_001', .9, .3))]))
write('planche', mix([(0, 1, load(I + 'Plank_medium_002', .8, .3)), (0, .6, thump(180, 95, .16))]))
write('barre', mix([(0, 1, load(I + 'Metal_medium_002', 1.1, .35)), (0, .4, thump(210, 120, .1))]))
write('tire', mix([(0, .7, band(.16, 500, 2600) * env(T(.16), .03, .12)), (0, .5, load('rpg-audio/cloth1', 1.7, .15))]))
write('dechire', mix([(0, 1, load('rpg-audio/cloth4', 1.1, .3)), (.02, .6, load('rpg-audio/knifeSlice', .8, .25))]))
write('surgit', mix([(0, .8, load('rpg-audio/bookFlip2', 1.2, .3)), (.05, .5, load(I + 'Wood_light_001', 1.1, .15))]))
write('plume', mix([(0, .7, orgue(84, .07)), (.06, .8, orgue(91, .13))]), .6)
write('note', orgue(60, .2), .7)
write('pigeon', mix([(0, .7, roucoule(300, .2)), (.24, 1, roucoule(350, .42)), (.7, .7, roucoule(290, .24))]))
write('vol', mix([(k * .085, .9 - k * .1, band(.07, 350, 1700) * env(T(.07), .015, .05)) for k in range(7)]))
# Phrases originales pour orgue de stade
def chant(notes, u): return mix([(a * u, g, orgue(m, d * u)) for a, d, g, *ms in notes for m in ms])
write('gagne', chant([(0, .9, .6, 60, 64), (1, .9, .6, 64, 67), (2, .9, .6, 67, 72), (3, 1.8, .7, 69, 72, 77), (5, .9, .7, 67, 72, 76), (6, .7, .7, 71, 74, 79), (7, .7, .7, 71, 74, 79), (8, 5, .8, 72, 76, 79, 84), (8, 5, .7, 48)], .115))
write('perdu', chant([(0, 1.6, .7, 63, 67), (2, 1.6, .7, 62, 65), (4, 1.6, .7, 60, 63), (6, 4, .8, 55, 59, 62), (6, 4, .5, 43)], .12))
