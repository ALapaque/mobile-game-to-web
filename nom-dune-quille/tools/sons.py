# Fabrique les sons. Bruits CC0 : voir sounds/CREDITS.md. L'accordéon et la boule qui roule sont calculés.
# python3 nom-dune-quille/tools/sons.py <paquet game-sound-effects>/public/sounds
import subprocess, sys, pathlib, numpy as np
SFX, OUT, SR = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'sounds', 44100
rng = np.random.default_rng(4)
def sfx(f, rate=1.0, a=0, b=None):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SFX / f'{f}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, 'f4').astype(float)[int(a * SR):int(b * SR) if b else None]; x = x / np.abs(x).max(); return np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
def acc(m, d):  # une anche d'accordéon musette : trois voix légèrement désaccordées
    t = np.arange(int(d * SR)) / SR; f = 440 * 2 ** ((m - 69) / 12); x = sum(sum(np.sin(2 * np.pi * f * k * t * 2 ** (c / 1200) + k * c) * [1, .6, .5, .35, .3, .2, .16, .1][k - 1] for k in range(1, 9) if f * k < 15000) for c in (-9, 0, 9))
    return x / 5 * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .05)
def mix(l, parts):
    o = np.zeros(int(l * SR))
    for at, g, x in parts: i = int(at * SR); x = x[:max(0, len(o) - i)]; o[i:i + len(x)] += g * x
    return o
def write(n, x, peak=.8):
    x = x * peak / np.abs(x).max(); k = min(len(x), int(.03 * SR)); x[-k:] *= np.linspace(1, 0, k)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', OUT / f'{n}.mp3'], input=x.astype('f4').tobytes(), check=True)
W = 'impact-sounds/impactWood_'
t = np.arange(int(.3 * SR)) / SR; bruit = np.convolve(rng.normal(size=len(t)), np.ones(60) / 60, 'same')
write('roule', bruit * (t / .3) ** 1.5 * (1 + .5 * np.sin(2 * np.pi * 34 * t)), .5)
for i in range(3): write(f'quille{i + 1}', mix(.7, [(0, 1, sfx(f'{W}heavy_00{i}')), (0, .7, sfx(f'{W}light_00{i}', 1.2)), (.11 + .02 * i, .4, sfx(f'{W}light_00{i + 1}', 1.4)), (.21, .25, sfx(f'{W}light_00{i + 2}', 1.5)), (.29, .13, sfx(f'{W}light_00{i}', 1.6))]))
write('releve', sfx(f'{W}light_003', .85), .6)
write('touche', sfx(f'{W}light_001', 1.3), .5)
write('surgit', mix(.45, [(0, .9, sfx(f'{W}medium_002', .9)), (.02, .3, acc(72, .09)), (.1, .35, acc(79, .16))]), .6)
write('aboie', sfx('opengameart/dog-1'))
write('tic', sfx('opengameart/clock_tick-3'))
write('cloche', mix(1.6, [(0, 1, sfx('opengameart/bell-1')), (.28, 1, sfx('opengameart/bell-1')), (.56, 1, sfx('opengameart/bell-1'))]))
write('foule', sfx('opengameart/crowd-1', 1, 0, 4) * np.interp(np.arange(4 * SR - 1), [0, .3 * SR, 2 * SR, 4 * SR], [0, 1, 1, 0]))
write('joker', mix(.75, [(0, .6, acc(72, .1)), (.09, .6, acc(76, .1)), (.18, .7, acc(79, .1)), (.27, .8, acc(84, .4))]), .6)
write('bof', mix(.9, [(0, .7, acc(63, .24)), (.26, .7, acc(62, .24)), (.52, .8, acc(60, .36))]), .6)
B = .2  # croche de valse
def valse(mel, bas, l): return mix(l, [(b * B, .75, acc(m, d * B)) for b, m, d in mel] + [(b * B, .5, acc(m, .8 * B * (2 if k == 0 else 1))) for b, ms, k in bas for m in ms] + [(b * B, .35, sfx(f'{W}medium_001')) for b, _, k in bas if k == 0])
def tps(b, g, ac): return [(b, (g,), 0), (b + 2, ac, 1), (b + 4, ac, 1)]
write('depart', valse([(0, 79, 1), (1, 81, 1), (2, 79, 1), (3, 76, 1), (4, 79, 1), (5, 84, 2.6)], tps(0, 48, (60, 64)), 1.7))
write('carton', valse([(0, 72, 1), (1, 76, 1), (2, 79, 1), (3, 84, 2), (5, 83, 1), (6, 84, 1), (7, 86, 1), (8, 88, 3.5)], tps(0, 48, (60, 64)) + [(6, (43,), 0), (8, (48, 60, 64, 67), 0)], 2.5))
write('gagne', valse([(0, 79, 2), (2, 76, 1), (3, 79, 1), (4, 84, 2), (6, 83, 2), (8, 81, 1), (9, 79, 1), (10, 77, 2), (12, 79, 1), (13, 81, 1), (14, 83, 1), (15, 84, 1), (16, 86, 1), (17, 83, 1), (18, 84, 5)], tps(0, 48, (60, 64)) + tps(6, 43, (59, 65)) + tps(12, 43, (59, 65)) + [(18, (48, 60, 64, 67), 0)], 5.2))
