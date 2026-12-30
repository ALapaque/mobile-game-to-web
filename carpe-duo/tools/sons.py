# python3 tools/sons.py <game-sound-effects>/public/sounds <dossier des KSHarp_*.wav, nommés A2.wav, D4.wav…>
# Assemble les bruitages et la musique. Demande numpy et ffmpeg.
import os, subprocess, sys
import numpy as np
SR = 44100; FX, HARP = sys.argv[1], sys.argv[2]; OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sounds'); rng = np.random.default_rng(3)
def load(path, ch=1):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True); return np.frombuffer(r.stdout, np.float32).astype(float).reshape(-1, ch).T
def speed(x, r): return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
def norm(x, p=.9): return x * p / max(1e-6, np.abs(x).max())
def band(x, lo=0, hi=22050):
    n = x.shape[-1] + 4096; F = np.fft.rfftfreq(n, 1 / SR); H = 1 / np.sqrt(1 + (F / hi) ** 4) / np.sqrt(1 + (lo / np.maximum(F, 1e-3)) ** 4); return np.fft.irfft(np.fft.rfft(x, n) * H, n)[..., :x.shape[-1]]
def fit(x, d, fade=.5):
    x = x[:int(d * SR)].copy(); f = int(len(x) * fade)
    if f: x[-f:] *= np.linspace(1, 0, f) ** 2
    return x
def fx(n, d=9, r=1, g=1, at=0, lo=0, hi=22050, fade=.5): return at, g, norm(fit(band(speed(load(f'{FX}/{n}.mp3')[0], r), lo, hi), d, fade), 1)
def mix(*L, peak=.9, k=0):   # k sature un peu : le bruit sec s'entend mieux sur un téléphone
    o = np.zeros(max(int(a * SR) + len(x) for a, _, x in L))
    for a, g, x in L: i = int(a * SR); o[i:i + len(x)] += x * g
    return norm(np.tanh(norm(o, 1) * k) if k else o, peak)
# La harpe : l'enregistrement le plus proche, transposé
STEP = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11); HAVE = {}
for f in os.listdir(HARP):
    if f[0] in STEP and f.endswith('.wav') and len(f) == 6:
        x = load(f'{HARP}/{f}')[0]; i = max(0, np.argmax(np.abs(x) > .04 * np.abs(x).max()) - 60); HAVE[12 * (int(f[1]) + 1) + STEP[f[0]]] = norm(x[i:], 1)
def midi(n): return 12 * (int(n[-1]) + 1) + STEP[n[0]] + (n[1] == '#')
def harp(n, d=5, g=1, at=0):
    m = midi(n) if isinstance(n, str) else n; k = min(HAVE, key=lambda q: abs(q - m)); return at, g, fit(speed(HAVE[k], 2 ** ((m - k) / 12)), d, .45)
def room(x, d=2.4, wet=.3):
    n = int(d * SR); t = np.arange(n) / SR; out = []
    for c in range(2): ir = band(rng.normal(size=n) * np.exp(-t * 4.6 / d), 180, 4200); ir /= np.sqrt((ir ** 2).sum()); L = len(x) + n; out.append(np.concatenate([x, np.zeros(n)]) + wet * np.fft.irfft(np.fft.rfft(x, L) * np.fft.rfft(ir, L), L))
    return np.array(out)
def write(name, x, rate='80k'):
    x = np.atleast_2d(x); p = os.path.join(OUT, name + '.mp3'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(len(x)), '-i', '-', '-b:a', rate, p], input=x.T.astype(np.float32).tobytes(), check=True); print(name, round(x.shape[1] / SR, 2), 's', os.path.getsize(p) // 1024, 'Ko')

C, I, OG = 'casino-audio/', 'impact-sounds/', 'opengameart/'
write('prend', mix(fx(C + 'chip-lay-1', .14, 1.05), fx(I + 'impactPlate_light_001', .1, 1.5, .3, lo=600), k=2.2))
write('clac', mix(fx(C + 'chips-collide-1', .2, .92), fx(I + 'impactWood_light_002', .14, 1.35, .7), fx(I + 'impactPlate_light_000', .16, 1.25, .35, lo=500), k=2.5))
write('coince', mix(fx(I + 'impactWood_medium_001', .2, .8, 1, hi=1500), fx(I + 'impactWood_light_000', .1, .8, .4, .07, hi=1800), k=2))
write('melange', mix(fx(C + 'dice-shake-1', 1, .9, .7), *[fx(C + f'chips-collide-{1 + i % 4}', .2, .85 + .07 * (i % 5), .35 + .3 * (i % 3) / 2, .05 + i * .085) for i in range(12)], k=2.5))
write('pose', mix(*[fx(C + f'chip-lay-{1 + i % 3}', .14, .85 + .06 * (i * 7 % 5), .6 + .4 * (i % 2), i * .047) for i in range(5)], k=2.2))
write('retour', mix(fx(C + 'card-slide-3', .3, 1.1, .8), fx(C + 'chip-lay-2', .14, 1.1, .7, .12)))
write('plouf', mix(fx(OG + 'splash-4', .34, .95), fx(OG + 'bubbles-2', .5, 1.1, .4, .12)))
write('miam', mix(fx(OG + 'bubbles-2', .25, 1.5)))
write('surgit', mix(fx(OG + 'bubbles-5', .35, 1.15, .6), fx(OG + 'pop-2', .2, .8, .9, .03), harp('A5', .9, .35, .05), harp('D6', 1, .3, .12)))
write('coa', mix(fx(OG + 'frog-1', .7, 1)))
write('coin', mix(fx('freesound/duck-1', .6, 1.05)))
write('grillon', mix(fx('opengameart/crickets-1', 3, 1, fade=.4)))
write('harpe', mix(harp('D5', 1.9), harp('A5', 1.5, .28)))
write('gagne', norm(room(mix(*[harp(n, 3.4, .6 + .05 * i, i * .085) for i, n in enumerate('D3 A3 D4 E4 F#4 A4 B4 D5 E5 F#5 A5 D6'.split())], harp('D3', 4, .8, 1.15), harp('A4', 4, .6, 1.15), harp('D5', 4, .8, 1.15), harp('F#5', 4, .8, 1.18)), 2, .3), .85), '96k')
write('arrive', norm(room(mix(fx(OG + 'splash-3', 1.3, 1, .55), *[harp(n, 2.4, .6, .3 + i * .13) for i, n in enumerate('A5 F#5 A5 D6'.split())]), 1.6, .3), .85), '96k')

# Musique : ré majeur sans demi-tons, 96 temps de 0,8 s ; la résonance dépasse la boucle
BEAT, N = .8, 96; notes = []
CH = [('D3', 'A3 D4 F#4 A4'), ('B2', 'F#3 B3 D4 F#4'), ('G2', 'D3 B3 D4 A4'), ('A2', 'E3 A3 B3 E4'), ('D3', 'A3 E4 F#4 A4'), ('B2', 'F#3 D4 E4 F#4'), ('G2', 'D3 G3 B3 D4'), ('A2', 'E3 A3 D4 E4')]
for bar in range(24):
    b, arp = CH[bar % 8]; t = bar * 4; arp = arp.split(); thin = bar // 8 == 1
    notes.append((t, b, .62)); pat = [(1, 0), (1.5, 1), (2, 2), (3, 3)] if not thin else [(1, 1), (2, 3)]
    if bar // 8 == 2: pat += [(2.5, 1), (3.5, 2)]
    notes += [(t + u, arp[i], .3 + .05 * (u % 1 == 0)) for u, i in pat]
SONG = '0 A5 1.5 F#5 2 E5 4 D5 6.5 E5 8 F#5 10 B5 12 A5 16 A5 17.5 B5 18 D6 20 B5 22 A5 24 F#5 25.5 E5 26 D5 28 E5 32 D6 36 B5 39 A5 40 F#5 44 E5 48 A5 52 F#5 54.5 E5 56 D5 60 B4 61 D5 62 E5 64 F#5 65 A5 66 B5 68 A5 69.5 F#5 70 E5 72 D5 73 E5 74 F#5 76 A5 78 E5 80 F#5 81.5 A5 82 D6 84 B5 85.5 A5 86 F#5 88 E5 90 D5 92 E5 93 D5 94 B4'.split()
notes += [(float(a), n, .62 + .1 * (float(a) % 4 == 0)) for a, n in zip(SONG[::2], SONG[1::2])]
dry = np.zeros(int((N * BEAT + 5) * SR))
for t, n, g in notes: _, _, x = harp(n, 4.8); i = int((t * BEAT + .02 + rng.random() * .018) * SR); x = x[:len(dry) - i]; dry[i:i + len(x)] += x * g * (.9 + rng.random() * .2)
m = room(norm(dry, 1), 3, .42); L = int(N * BEAT * SR); T = m.shape[1]
# l'eau et trois oiseaux, plus discrets ; l'eau est fondue sur elle-même puis coupée en fondu à la jointure
w = np.zeros((2, L + SR * 2)); w0 = band(norm(load(f'{FX}/{OG}water_flow-2.mp3')[0], 1), 250, 5000); X = SR; q = len(w0); env = np.ones(q); env[:X] = np.sin(np.linspace(0, np.pi / 2, X)); env[-X:] = np.cos(np.linspace(0, np.pi / 2, X))
for c in range(2):
    i = -c * 3 * SR
    while i < w.shape[1]: a, b = max(0, i), min(w.shape[1], i + q); w[c, a:b] += (w0 * env)[a - i:b - i]; i += q - X
F = SR * 2; w[:, :F] *= np.sin(np.linspace(0, np.pi / 2, F)); w[:, -F:] *= np.cos(np.linspace(0, np.pi / 2, F))
m = m / np.abs(m).max(); m[:, :w.shape[1]] += w[:, :T] * .085
for at, n, r, pan in ((21, 'bird-1', 1, .3), (49, 'bird-3', .95, .7), (66, 'bird-1', 1.08, .55)):
    x = norm(fit(speed(load(f'{FX}/{OG}{n}.mp3')[0], r), 3, .3), 1) * .05; i = at * SR; m[0, i:i + len(x)] += x * (1 - pan); m[1, i:i + len(x)] += x * pan
write('musique', norm(m, .85), '96k')
