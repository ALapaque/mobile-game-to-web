# Fabrique les sons. Sources CC0 : voir sounds/CREDITS.md. Demande numpy et ffmpeg.
#   npm pack game-sound-effects@0.2.6   puis   python3 tools/sons.py package/public/sounds
import subprocess, sys, pathlib, numpy as np
SRC, OUT, SR = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'sounds', 44100
rng = np.random.default_rng(7)
def sfx(f, rate=1.0, dur=None):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC / f'{f}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, 'f4').astype(float); x = x[max(0, np.argmax(np.abs(x) > .02 * np.abs(x).max()) - 60):]; x = x / np.abs(x).max()
    x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
    if dur: x = x[:int(dur * SR)].copy(); k = min(len(x), int(.05 * SR)); x[-k:] *= np.linspace(1, 0, k)
    return x
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def env(y, a=.002, r=.03): n = len(y); y = y * np.minimum(1, np.arange(n) / (a * SR)); k = min(n, int(r * SR)); y[-k:] *= np.linspace(1, 0, k); return y
def temps(d): return np.arange(int(d * SR)) / SR
def bois(f, d=.09):  # le tic-tac : un petit bloc de bois creux
    t = temps(d); return env(np.sin(2 * np.pi * f * t) * np.exp(-t * 60) + .6 * np.sin(2 * np.pi * f * 2.6 * t) * np.exp(-t * 110) + .5 * rng.normal(size=len(t)) * np.exp(-t * 500), .0005, .02)
def pouet(m, d=.3):  # tuba de fanfare de village
    t = temps(d); f = hz(m) * (1 - .03 * np.exp(-t * 30)); ph = 2 * np.pi * np.cumsum(f) / SR; return env(sum(np.sin(ph * k) / k ** 1.25 for k in range(1, 9)) * (.75 + .25 * np.exp(-t * 9)), .015, .06)
def cloche(m, d=.7): t = temps(d); f = hz(m); return env(np.sin(2 * np.pi * f * t) * np.exp(-t * 6) + .3 * np.sin(2 * np.pi * f * 3.9 * t) * np.exp(-t * 16), .002)
def mix(length, parts):
    o = np.zeros(int(length * SR))
    for at, g, x in parts: i = int(at * SR); x = x[:max(0, len(o) - i)]; o[i:i + len(x)] += g * x
    return o
def write(name, x, peak=.8, fade=True):
    x = x * peak / np.abs(x).max()
    if fade: k = int(.02 * SR); x[-k:] *= np.linspace(1, 0, k)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', OUT / f'{name}.mp3'], input=x.astype('f4').tobytes(), check=True)
OUT.mkdir(exist_ok=True); S, I, O, FR = 'sci-fi-sounds/', 'impact-sounds/', 'opengameart/', 'freesound/'
write('tic', bois(1500), .9)
write('toc', bois(1080), .9)
t = temps(1.6); grave = np.sin(2 * np.pi * (34 * t + 90 * (1 - np.exp(-t * 9)) / 9)) * np.exp(-t * 3.2)
write('boum', np.tanh(1.7 * mix(1.9, [(0, 1, sfx(S + 'explosionCrunch_000', .85)), (0, .8, sfx(S + 'lowFrequency_explosion_000', 1.1)), (0, 1.1, grave), (.03, .5, sfx(I + 'impactSoft_heavy_002', .7))])), .97)
write('flac', mix(1.1, [(0, 1, sfx(O + 'squish-1', .75)), (.09, .7, sfx(O + 'squish-3', .9)), (.24, .5, sfx(O + 'squish-4', .8)), (0, .5, sfx(S + 'slime_000', .9)), (.42, .3, sfx(O + 'squish-2', 1.2)), (.6, .25, sfx(O + 'pop-2', .7))]), .85)
write('allume', sfx(FR + 'matchstick-1', 1, 1.1), .85)
g = temps(3.2); b = rng.normal(size=len(g)); b = b - np.convolve(b, np.ones(9) / 9, 'same'); crep = np.zeros(len(g))
for i in rng.integers(0, len(g) - 400, 150): crep[i:i + 260] += rng.uniform(.3, 1.6) * rng.normal(size=260) * np.exp(-np.arange(260) / 40)
x = b * (.32 + .08 * np.sin(2 * np.pi * 5 * g / 3.2 * 3)) + crep; k = int(.2 * SR); y = x[:-k].copy(); y[:k] = y[:k] * np.linspace(0, 1, k) ** .5 + x[-k:] * np.linspace(1, 0, k) ** .5
write('meche', y, .6, False)
t = temps(.9); f = 1500 + 1100 * (t / .9) ** .6; write('siffle', env((np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * rng.normal(size=len(t))) * (.4 + .6 * t / .9), .06, .25), .6)
write('couic', mix(.35, [(0, 1, sfx(O + 'squish-5', 1.4, .3))]), .6)
write('pop', sfx(O + 'pop-1', 1.1, .25), .6)
write('touche', bois(700, .06), .5)
write('surgit', mix(.6, [(0, .8, sfx(O + 'leaves-1', 1.15, .4)), (.02, .5, cloche(72, .4)), (.09, .5, cloche(79, .5))]), .65)
write('debut', mix(.95, [(0, .5, pouet(50, .15)), (.17, .5, pouet(50, .15)), (.34, .5, pouet(55, .5)), (.34, .4, cloche(79)), (.34, .3, cloche(83))]), .7)
write('gagne', mix(2.3, [(a, .45, pouet(m, d)) for a, m, d in [(0, 55, .16), (.18, 59, .16), (.36, 62, .16), (.54, 67, .32), (.9, 62, .16), (1.08, 67, .95)]] + [(a, .22, pouet(m, d)) for a, m, d in [(.54, 59, .32), (1.08, 59, .95), (1.08, 62, .95)]] + [(1.08 + i * .07, .3, cloche(79 + n, .6)) for i, n in enumerate([0, 4, 7, 12, 16, 12, 16, 19])]), .8)
