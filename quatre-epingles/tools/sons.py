# Fabrique les sons du jeu à partir du paquet npm game-sound-effects 0.2.6 (sons CC0 de Kenney). Demande numpy et ffmpeg.
# python3 tools/sons.py <dossier du paquet>/public/sounds
import subprocess, sys, pathlib, numpy as np
SRC, OUT, SR = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'sounds', 44100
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
I, R = 'impact-sounds/impact', 'rpg-audio/'
BASE = 70  # la corde pincée enregistrée est un si bémol
def pizz(n, g=1, at=0): return at, g, load('music-jingles/jingles_PIZZI16', 2 ** ((n - BASE) / 12))
write('pince', pizz(70)[2])
write('tire', mix([(0, .5, load(R + 'metalClick', 1.7, .06)), (.01, .8, load(R + 'drawKnife2', 1.9, .22))]))
write('bute', mix([(0, 1, load(I + 'Metal_light_002', 1.25, .2)), (.012, .7, load(I + 'Wood_light_001', .8, .15)), (.09, .35, load(I + 'Metal_light_000', 1.6, .15))]))
write('plante', mix([(0, 1, load(I + 'Soft_medium_001', 1.5, .1)), (0, .5, load(R + 'metalClick', 2.1, .05))]))
write('bouton', mix([(0, .9, load('casino-audio/chip-lay-1', 1.1, .2)), (.09, .7, load('casino-audio/chip-lay-2', 1.3, .2)), (.16, .4, load('casino-audio/chip-lay-3', 1.4, .2))]))
write('tissu', mix([(0, 1, load(R + 'cloth1')), (.16, .7, load(R + 'cloth3', .9))]))
write('cintre', mix([(0, .8, load(I + 'Metal_light_004', 1.1, .3)), (.1, .3, load(I + 'Metal_light_004', 1.25, .3))]))
write('casse', mix([(0, 1, load(I + 'Metal_light_001', .8, .3)), (.05, .6, load(R + 'dropLeather', 1, .3))]))
# Deux petites phrases originales, en cordes pincées
write('gagne', mix([pizz(n, g, t * .115) for t, n, g in [(0, 63, .7), (1, 67, .7), (2, 70, .8), (3, 72, .7), (4, 75, 1), (4, 58, .8), (6, 70, .6), (7, 72, .7), (8, 77, .9), (10, 79, 1), (10, 63, .9), (10, 67, .7), (10, 51, .9)]]))
write('perdu', mix([pizz(n, g, t * .17) for t, n, g in [(0, 67, .8), (1, 65, .8), (2, 62, .8), (3.4, 58, 1), (3.4, 46, .9)]]))
