# Fabrique les sons du jeu à partir du paquet npm game-sound-effects 0.2.6 (sons CC0 de Kenney).
# python3 tools/sons.py <dossier du paquet>/public/sounds
import subprocess, sys, pathlib, numpy as np
SRC, OUT, SR = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'sounds', 44100
rng = np.random.default_rng(7)
def load(n, rate=1.0):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC / f'{n}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, 'f4'); x = x[np.argmax(np.abs(x) > .02):]          # pas de silence au début
    return np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
def mix(length, parts):
    o = np.zeros(int(length * SR))
    for at, gain, x in parts:
        i = int(at * SR); x = x[:len(o) - i]; o[i:i + len(x)] += gain * x
    return o
def write(name, x, peak=.85):
    n = int(.03 * SR); x = x.copy(); x[-n:] *= np.linspace(1, 0, n); x *= peak / np.abs(x).max()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '112k', OUT / f'{name}.mp3'], input=x.astype('f4').tobytes(), check=True)
I = 'impact-sounds/impact'
for k in range(3):  # poser : un carreau qui claque, avec du corps
    write(f'pose{k + 1}', mix(.4, [(0, .9, load(f'{I}Plate_light_00{k}', .92)), (.004, .8, load(f'{I}Soft_medium_00{k}'))]))
write('prise', mix(.16, [(0, 1, load(f'{I}Plate_light_003', 1.35))]), .6)
write('refus', mix(.3, [(0, 1, load(f'{I}Generic_light_001', .7)), (.07, .7, load(f'{I}Generic_light_002', .6))]), .7)
for v in range(2):  # casser : un choc, puis une pluie d'éclats de plus en plus fins
    p = [(0, 1, load(f'{I}Plate_heavy_00{v * 4}')), (0, .6, load(f'{I}Mining_00{v + 2}'))]
    for j in range(20):
        at = .03 + .62 * rng.random() ** 1.5; kind = ['Plate_medium', 'Plate_light', 'Glass_light'][rng.integers(3)]
        p.append((at, .55 * (1 - at) ** 2 * (.5 + rng.random() / 2), load(f'{I}{kind}_00{rng.integers(5)}', .9 + 1.1 * rng.random())))
    write(f'casse{v + 1}', mix(1.1, p))
write('note', mix(.6, [(0, 1, load(f'{I}Glass_medium_004'))]))
write('or', mix(1, [(0, .8, load('opengameart/bell-3')), (0, .35, load(f'{I}Glass_medium_003', 1.5))]), .7)
write('surgit', mix(.5, [(k * .055, .5 + k * .17, load(f'interface-sounds/drop_00{k % 2 + 2}', .8 * 1.26 ** k)) for k in range(4)] + [(.16, .5, load(f'{I}Plate_light_002', 1.1))]))
write('gagne', load('music-jingles/jingles_STEEL02')); write('perdu', load('music-jingles/jingles_STEEL01'))
