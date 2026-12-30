# Fabrique les sons et la musique. Sources CC0 : voir sounds/CREDITS.md.
# python3 tools/sons.py <dossier des .wav de VSCO 2 CE> <paquet game-sound-effects>/public/sounds
import subprocess, sys, pathlib, re, numpy as np
VS, SFX, OUT, SR = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), pathlib.Path(__file__).parent.parent / 'sounds', 44100
def read(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, 'f4').astype(float); return x[max(0, np.argmax(np.abs(x) > .02 * np.abs(x).max()) - 60):]
NOTE = dict(zip(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], range(12)))
def pitch(x, guess):  # les fichiers sont nommés une octave trop bas ; on mesure le reste
    s = np.abs(np.fft.rfft(x[2000:2000 + 32768] * np.hanning(len(x[2000:2000 + 32768])), 1 << 18)); f = np.fft.rfftfreq(1 << 18, 1 / SR)
    h = 440 * 2 ** ((guess + 12 - 69) / 12); w = (f > h * .97) & (f < h * 1.03); return 69 + 12 * np.log2(f[w][s[w].argmax()] / 440)
def bank(pat):
    b = []
    for p in sorted(VS.iterdir()):
        q = re.search(pat, p.name)
        if q: x = read(p); x /= np.abs(x).max(); b.append((pitch(x, NOTE[q[1]] + 12 * (int(q[2]) + 1)), x))
    print(pat, [round(m, 1) for m, _ in b]); return b
MAR, GLO, BAS, PIZ = bank(r'^Marimba.*_([A-G]#?)(\d)_loud'), bank(r'^glock_medium_([A-G]#?)(\d)'), bank(r'^BKC.*_([A-G]#?)(\d)_v'), bank(r'^VlnEns.*_([A-G]#?)(\d)_v')
SHK = read(next(VS.glob('shake1*'))); SHK /= np.abs(SHK).max()
def n(b, m, dur=2.5):
    p, x = min(b, key=lambda q: abs(q[0] - m)); r = 2 ** ((m - p) / 12); y = np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)[:int(dur * SR)].copy()
    k = min(len(y), int(.12 * SR)); y[-k:] *= np.linspace(1, 0, k); return y
def sfx(f, rate=1.0):
    x = read(SFX / f'{f}.mp3'); x /= np.abs(x).max(); return np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
def mix(length, parts):
    o = np.zeros(int(length * SR))
    for at, g, x in parts: i = int(at * SR); x = x[:max(0, len(o) - i)]; o[i:i + len(x)] += g * x
    return o
def write(name, x, peak=.8, fade=True, rate='96k'):
    x = x.copy(); x *= peak / np.abs(x).max()
    if fade: k = int(.05 * SR); x[-k:] *= np.linspace(1, 0, k)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', rate, OUT / f'{name}.mp3'], input=x.astype('f4').tobytes(), check=True)
write('note', mix(.7, [(0, 1, n(MAR, 72, .7)), (0, .25, n(PIZ, 72, .7))]))
write('goutte', sfx('opengameart/bubbles-3'), .5)
write('pose', sfx('freesound/porcelain-1', 1.25), .6)
write('mot', mix(1.5, [(i * .075, .8, n(MAR, m)) for i, m in enumerate([72, 76, 79, 84])] + [(i * .075, .4, n(PIZ, m)) for i, m in enumerate([60, 64, 67, 72])] + [(.3, .16, n(GLO, 96))]))
write('bonus', mix(1.3, [(0, .5, sfx('opengameart/bubbles-2')), (.05, .5, n(GLO, 91)), (.16, .5, n(GLO, 96))]), .6)
write('deja', mix(.45, [(0, 1, n(MAR, 67, .4)), (.11, 1, n(MAR, 67, .4))]), .6)
write('rate', mix(.7, [(0, 1, n(MAR, 57, .5)), (.13, 1, n(MAR, 53, .5)), (0, .6, n(PIZ, 57, .5)), (.13, .6, n(PIZ, 53, .5))]), .7)
write('melange', mix(1.1, [(0, .7, sfx('opengameart/splash-1')), (.05, .5, sfx('freesound/porcelain-5', 1.3)), (.25, .4, sfx('freesound/porcelain-1', 1.5)), (.3, .5, sfx('opengameart/splash-2'))]), .6)
write('surgit', mix(.6, [(0, .7, sfx('opengameart/bubbles-5', 1.1)), (0, .6, n(PIZ, 67, .3)), (.07, .8, n(PIZ, 74, .5)), (.07, .45, n(MAR, 74, .5))]), .65)
write('indice', mix(1.4, [(i * .06, .5, n(GLO, m)) for i, m in enumerate([84, 88, 91, 96])]), .5)
write('gagne', mix(3.6, [(t, .8, n(MAR, m)) for t, m in [(0, 67), (.14, 72), (.28, 76), (.42, 79), (.7, 76), (.84, 79), (.98, 84), (.98, 76)]] + [(t, .7, n(BAS, m)) for t, m in [(0, 36), (.42, 43), (.98, 36)]] + [(.98, .5, n(PIZ, m)) for m in (60, 64, 67, 72)] + [(.98 + i * .07, .25, n(GLO, m)) for i, m in enumerate([84, 88, 91, 96, 100])]))
# Musique : un air de cuisine en do, marimba et cordes pincées, légèrement balancé
B, SW = 60 / 104, .62; at = lambda b: (int(b * 2) // 2 + (SW if int(b * 2) % 2 else 0)) * B
CH = [('C', 36, (60, 64, 67)), ('Am', 33, (60, 64, 69)), ('Dm', 38, (62, 65, 69)), ('G', 31, (59, 62, 67))] * 2 + [('F', 41, (60, 65, 69)), ('C', 36, (60, 64, 67)), ('D7', 38, (60, 66, 69)), ('G', 43, (59, 62, 67))] + [('C', 36, (60, 64, 67)), ('Am', 33, (60, 64, 69)), ('G', 31, (59, 62, 65)), ('C', 36, (60, 64, 67))]
MEL = [[(0, 76), (1, 79), (1.5, 76), (2.5, 72)], [(0, 76), (1, 72), (1.5, 69)], [(0, 74), (.5, 77), (1.5, 81), (2.5, 77)], [(0, 74), (1.5, 71), (2, 67)],
       [(0, 76), (1, 79), (1.5, 76), (2.5, 72)], [(0, 81), (1, 79), (1.5, 76)], [(0, 77), (.5, 76), (1.5, 74), (2.5, 69)], [(0, 71), (.5, 74), (1.5, 79)],
       [(.5, 81), (1.5, 84), (2.5, 81)], [(.5, 79), (1.5, 76), (2.5, 79)], [(0, 78), (1, 81), (1.5, 78), (2.5, 74)], [(0, 79), (1.5, 74)],
       [(0, 76), (1, 79), (1.5, 76), (2.5, 72)], [(0, 81), (.5, 79), (1.5, 76), (2.5, 72)], [(0, 74), (.5, 77), (1.5, 71), (2.5, 74)], [(0, 72)]]
LEN = 64 * B; parts = []; rng = np.random.default_rng(3)
for i, (c, m) in enumerate(zip(CH, MEL)):
    b = i * 4; h = lambda: rng.uniform(-.006, .008)
    parts += [(at(b + q) + max(0, h()), .62 * rng.uniform(.85, 1), n(MAR, p, 1.6)) for q, p in m] + [(at(b), .55, n(BAS, c[1], 1)), (at(b + 2), .42, n(BAS, c[1] + 7 if c[1] < 40 else c[1] - 5, .9))]
    parts += [(at(b + q) + abs(h()) + .004 * k, .13, n(PIZ, p, .6)) for q in (1, 3) for k, p in enumerate(c[2])] + [(at(b + q), .035 if q % 1 else .06, SHK[:int(.2 * SR)]) for q in (0, .5, 1, 1.5, 2, 2.5, 3, 3.5)]
    if i % 4 == 3: parts += [(at(b + 2.5 + .5 * k), .07, n(GLO, p, 2)) for k, p in enumerate([91, 96])]
x = mix(LEN + 3, parts); L = int(LEN * SR); x[:len(x) - L] += x[L:]; x = x[:L]
d = int(.11 * SR); x = x + .1 * np.roll(x, d) + .06 * np.roll(x, 2 * d + 700)          # un peu de pièce autour
P = int(.1 * SR); write('musique', np.concatenate([x[-P:], x, x[:P]]), .6, False, '80k'); print('boucle', .1, .1 + LEN)
