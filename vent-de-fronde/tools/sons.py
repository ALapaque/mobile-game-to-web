# Fabrique les sons et la musique. Sources CC0 : voir sounds/CREDITS.md. Demande numpy et ffmpeg.
#   npm pack game-sound-effects@0.2.6   puis   python3 tools/sons.py package/public/sounds
import subprocess, sys, pathlib, numpy as np
SRC, OUT, SR = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'sounds', 44100
rng = np.random.default_rng(7)
def sfx(f, rate=1.0, dur=None):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC / f'{f}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, 'f4').astype(float); x = x[max(0, np.argmax(np.abs(x) > .02 * np.abs(x).max()) - 60):]; x /= np.abs(x).max()
    x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
    if dur: x = x[:int(dur * SR)].copy(); k = min(len(x), int(.05 * SR)); x[-k:] *= np.linspace(1, 0, k)
    return x
def corde(m, dur=1.0, doux=.5):  # clavecin : corde pincée calculée (Karplus-Strong), doublée à l'octave
    def une(m):
        f = 440 * 2 ** ((m - 69) / 12); N = SR / f; n = int(dur * SR); L = int(N); fr = N - L - .5
        if fr < 0: L -= 1; fr += 1
        b = rng.uniform(-1, 1, L); b = (1 - doux) * b + doux * np.roll(b, 1); y = np.zeros(n + L + 2); y[:L] = b
        # calcul par blocs d'une période
        c = (1 - fr) / (1 + fr); g = .996; prev_in = prev_out = last = 0.0
        for i in range(L, n):
            z = g * .5 * (y[i - L] + last); last = y[i - L]; o = c * z + prev_in - c * prev_out; prev_in, prev_out = z, o; y[i] = o
        y = y[:n]; k = min(n, int(.06 * SR)); y[-k:] *= np.linspace(1, 0, k); return y / np.abs(y).max()
    return une(m) + .45 * une(m + 12)
cache = {}
def K(m, dur): 
    k = (m, round(dur, 2)); cache.setdefault(k, None)
    if cache[k] is None: cache[k] = corde(*k)
    return cache[k]
def mix(length, parts):
    o = np.zeros(int(length * SR))
    for at, g, x in parts: i = int(at * SR); x = x[:max(0, len(o) - i)]; o[i:i + len(x)] += g * x
    return o
def write(name, x, peak=.8, fade=True, rate='80k'):
    x = x * peak / np.abs(x).max()
    if fade: k = int(.04 * SR); x[-k:] *= np.linspace(1, 0, k)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', rate, OUT / f'{name}.mp3'], input=x.astype('f4').tobytes(), check=True)
I, O, R = 'impact-sounds/', 'opengameart/', 'rpg-audio/'
write('tend', sfx(R + 'creak1', 1.2, .5), .5)
write('lache', mix(.6, [(0, .9, sfx(O + 'whoosh-3', 1.1, .5)), (0, .6, sfx(O + 'spring-2', 1.3, .4))]), .7)
write('bois', sfx(I + 'impactWood_medium_002', 1, .4), .7)
write('bois2', mix(.6, [(0, .8, sfx(I + 'impactPlank_medium_001', .95, .5)), (.02, .6, sfx(O + 'twig_snap-1', 1, .4))]), .8)
write('pierre', mix(.6, [(0, .9, sfx(I + 'impactMining_002', .85, .5)), (0, .4, sfx(I + 'impactSoft_heavy_001', 1, .4))]), .75)
write('verre', sfx(I + 'impactGlass_heavy_002', 1.05, .7), .65)
write('sol', sfx(I + 'impactSoft_heavy_000', 1, .4), .7)
write('boum', mix(1.4, [(0, 1, sfx('sci-fi-sounds/lowFrequency_explosion_001', 1.2, 1.3)), (0, .6, sfx(I + 'impactPlate_heavy_002', .8, .5)), (.03, .35, sfx(O + 'ground_slam-1', 1, 1))]), .9)
write('rat', sfx(O + 'squish-3', 1.5, .3), .5)
write('ouste', mix(.6, [(0, .7, sfx(O + 'pop-2', .9, .3)), (.03, .5, sfx('freesound/monkey-1', 1.9, .4))]), .6)
write('coupe', mix(.4, [(0, .7, sfx(R + 'knifeSlice', 1.1, .35)), (.05, .5, sfx(O + 'pop-3', 1.2, .2))]), .7)
write('fonce', sfx(O + 'whoosh-4', 1.35, .5), .7)
write('surgit', mix(.6, [(0, .8, sfx(O + 'page_turn-2', 1.1, .5)), (.06, .22, K(79, .5))]), .6)
write('note', K(72, .7), .6)
write('saute', sfx(O + 'pop-1', 1.1, .25), .4)
write('gagne', mix(2.6, [(t, .5, K(m, 1.2)) for t, m in [(0, 67), (.13, 72), (.26, 76), (.39, 79), (.65, 76), (.78, 84), (.78, 76), (.78, 60), (.80, 72)]] + [(t, .5, sfx(O + 'drum-1', 1, .4)) for t in (0, .39, .78)] + [(.78, .3, sfx('freesound/tambourine-1', 1, .7))]))
write('perdu', mix(1.8, [(i * .24, .6, K(m, 1)) for i, m in enumerate([67, 65, 63, 62])] + [(.72, .5, K(43, 1))]), .6)
# Musique : une bourrée à deux temps, écrite pour ce jeu. Clavecin, tambour et tambourin.
B = 60 / 126
A = [[(0, 74, 1), (1, 79, .5), (1.5, 81, .5)], [(0, 83, 1), (1, 81, .5), (1.5, 79, .5)], [(0, 81, 1), (1, 78, .5), (1.5, 74, .5)], [(0, 79, 1.5), (1.5, 74, .5)],
     [(0, 76, .5), (.5, 78, .5), (1, 79, .5), (1.5, 76, .5)], [(0, 74, 1), (1, 71, .5), (1.5, 74, .5)], [(0, 72, .5), (.5, 71, .5), (1, 69, .5), (1.5, 74, .5)]]
A1, A2 = A + [[(0, 69, 1.5), (1.5, 74, .5)]], A[:6] + [[(0, 72, .5), (.5, 71, .5), (1, 69, .5), (1.5, 66, .5)], [(0, 67, 2)]]
C = [[(0, 83, 1), (1, 83, .5), (1.5, 81, .5)], [(0, 79, .5), (.5, 81, .5), (1, 83, 1)], [(0, 84, 1), (1, 83, .5), (1.5, 81, .5)], [(0, 81, 1.5), (1.5, 78, .5)],
     [(0, 79, .5), (.5, 78, .5), (1, 76, .5), (1.5, 74, .5)], [(0, 76, 1), (1, 79, 1)], [(0, 74, .5), (.5, 72, .5), (1, 71, .5), (1.5, 69, .5)], [(0, 67, 2)]]
HA = [(43, 59, 62), (43, 59, 62), (38, 54, 57), (43, 59, 62), (48, 60, 64), (43, 59, 62), (45, 60, 64), (38, 54, 57)]; HA2 = HA[:6] + [(38, 54, 60), (43, 59, 62)]
HC = [(43, 59, 62), (40, 59, 64), (45, 60, 64), (38, 54, 57), (40, 55, 59), (48, 60, 64), (38, 54, 60), (43, 59, 62)]
bars = list(zip(A1 + A2 + C + C + A1 + A2, HA + HA2 + HC + HC + HA + HA2)); parts = []; DR, TB = sfx(O + 'drum-1', .9, .4), sfx('freesound/tambourine-1', 1.1, .25)
for i, (mel, h) in enumerate(bars):
    t = i * 2 * B; part = i // 8
    parts += [(t + q * B + rng.uniform(0, .008), .5 * rng.uniform(.85, 1), K(m - (12 if part == 3 else 0), .45 + d * B)) for q, m, d in mel]
    parts += [(t, .42, K(h[0], .9)), (t + B, .2, K(h[1], .5)), (t + B + .012, .2, K(h[2], .5))]
    if part in (1, 2, 3, 5): parts += [(t, .32, DR), (t + 1.5 * B, .14, DR)]
    if part in (2, 3, 5): parts += [(t + B, .09, TB), (t + 1.5 * B, .05, TB)]
LEN = len(bars) * 2 * B; x = mix(LEN + 2, parts); L = int(LEN * SR); x[:len(x) - L] += x[L:]; x = x[:L]; d = int(.09 * SR); x = x + .12 * np.roll(x, d) + .07 * np.roll(x, 2 * d + 500)
P = int(.1 * SR); write('musique', np.concatenate([x[-P:], x, x[:P]]), .6, False, '64k'); print('boucle', .1, .1 + LEN)
