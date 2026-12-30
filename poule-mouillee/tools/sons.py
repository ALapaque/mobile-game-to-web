# Fabrique les sons, la pluie et la musique. Sources CC0 : voir sounds/CREDITS.md. Demande numpy et ffmpeg.
#   npm pack game-sound-effects@0.2.6   puis   python3 tools/sons.py package/public/sounds
import subprocess, sys, pathlib, numpy as np
SRC, OUT, SR = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'sounds', 44100
rng = np.random.default_rng(3)
def sfx(f, rate=1.0, dur=None):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC / f'{f}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, 'f4').astype(float); x = x[max(0, np.argmax(np.abs(x) > .02 * np.abs(x).max()) - 60):]; x /= np.abs(x).max()
    x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
    if dur: x = x[:int(dur * SR)].copy(); k = min(len(x), int(.05 * SR)); x[-k:] *= np.linspace(1, 0, k)
    return x
def ton(m, dur, harm, att=.005, dec=3.0, vib=0):
    t = np.arange(int(dur * SR)) / SR; f = 440 * 2 ** ((m - 69) / 12); ph = 2 * np.pi * f * t + vib * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t * 4)
    x = sum(a * np.sin(h * ph) * np.exp(-dec * (h ** .5) * t) for h, a in harm); x *= np.minimum(1, t / att); k = min(len(x), int(.03 * SR)); x[-k:] *= np.linspace(1, 0, k); return x
marimba = lambda m, d=.7: ton(m, d, [(1, 1), (4, .28), (9.2, .06)], .002, 6)
basse = lambda m, d: ton(m, d, [(1, 1), (2, .45), (3, .2)], .008, 3.2)
orgue = lambda m, d: ton(m, d, [(1, .7), (2, .5), (3, .3), (4, .2)], .006, 1.5)
sifflet = lambda m, d: ton(m, d, [(1, 1), (2, .10), (3, .04)], .03, .5, .22)
def mix(length, parts):
    o = np.zeros(int(length * SR))
    for at, g, x in parts: i = int(at * SR); x = x[:max(0, len(o) - i)]; o[i:i + len(x)] += g * x
    return o
def write(name, x, peak=.8, fade=True, rate='80k'):
    x = x * peak / np.abs(x).max()
    if fade: k = int(.04 * SR); x[-k:] *= np.linspace(1, 0, k)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', rate, OUT / f'{name}.mp3'], input=x.astype('f4').tobytes(), check=True)
def boucle(x, L):
    L = int(L * SR); x = x.copy(); q = x[L:]; x = x[:L]; x[:len(q)] += q; P = int(.1 * SR); return np.concatenate([x[-P:], x, x[:P]])
I, O, F, R, C = 'impact-sounds/', 'opengameart/', 'freesound/', 'rpg-audio/', 'casino-audio/'
write('saut', mix(.5, [(0, .7, sfx(O + 'spring-2', 1.5, .3)), (0, .3, sfx(R + 'cloth1', 1.3, .3))]), .6)
write('pose', mix(.6, [(0, .8, sfx(O + 'splash-2', 1.5, .5)), (0, .4, sfx(I + 'footstep_carpet_000', 1, .2))]), .6)
write('note', marimba(72, .9), .7)
write('surgit', mix(.5, [(0, .7, sfx(R + 'cloth3', 1.2, .3)), (.05, .4, marimba(79, .4))]), .6)
write('klaxon1', sfx(O + 'car_horn-1', 1.15, .55), .6)
write('klaxon2', sfx(O + 'bicycle_horn-1', 1, .7), .6)
write('freine', sfx(F + 'tire_skid-2', 1.15, .7), .6)
write('arrose', mix(1.9, [(0, 1, sfx(O + 'splash-4', .9, 1.7)), (0, .6, sfx(O + 'splash-1', .75, 1.2)), (0, .5, sfx(I + 'impactSoft_heavy_000', .9, .4))]), .9)
write('caquete', sfx(F + 'chicken-2', 1.1, 1.5), .8)
write('caquete2', sfx(F + 'chicken-1', 1.1, .7), .7)
write('content', sfx(F + 'chicken-3', 1.05, 1.2), .7)
write('parapluie', mix(.6, [(0, .7, sfx(O + 'whoosh-2', 1.3, .3)), (.08, .9, sfx(R + 'dropLeather', 1.2, .4))]), .8)
write('grains', mix(1.1, [(0, .8, sfx(R + 'handleCoins', 1.3, .8)), (.1, .5, sfx(C + 'chips-handle-1', 1.2, .6))]), .6)
write('barriere', mix(.4, [(0, .8, sfx(I + 'impactPlank_medium_001', 1.3, .3)), (0, .3, sfx(I + 'impactMetal_light_001', 1, .3))]), .6)
write('essuie', mix(.6, [(0, .8, sfx(O + 'whoosh-1', .8, .5)), (.05, .3, sfx(O + 'splash-3', 1.4, .4))]), .5)
write('tonnerre', sfx(O + 'thunder-1', .9, 4), .7)
write('touche', sfx('ui-audio/click3', 1, .15), .5)
write('gagne', mix(2.8, [(t, .5, marimba(m, 1.2)) for t, m in [(0, 67), (.12, 71), (.24, 74), (.36, 79), (.6, 76), (.72, 79), (.84, 83), (.84, 86)]] + [(t, .3, sifflet(m, d)) for t, m, d in [(0, 79, .3), (.36, 83, .3), (.84, 86, 1.2)]] + [(.84, .6, basse(43, 1.4))]))
p = sfx(O + 'rain-1', 1, 9.0); f = int(1.0 * SR); L = 8 * SR; q = p[:L + f].copy(); q[:f] *= np.sqrt(np.linspace(0, 1, f)); q[L:] *= np.sqrt(np.linspace(1, 0, f)); write('pluie', boucle(q, 8), .7, False)
# Musique : un petit ska écrit pour ce jeu. Orgue à contretemps, basse, sifflement, marimba.
B = 60 / 150; N = 24
ACC = {'G': (43, [59, 62, 67]), 'Em': (40, [59, 64, 67]), 'C': (48, [60, 64, 67]), 'D': (38, [57, 62, 66]), 'Am': (45, [57, 60, 64]), 'Bm': (47, [59, 62, 66])}
G = ['G', 'Em', 'C', 'D', 'G', 'Em', 'Am', 'D'] + ['C', 'D', 'Bm', 'Em', 'C', 'D', 'G', 'G'] + ['G', 'Em', 'C', 'D', 'G', 'Em', 'D', 'G']
A = [[(0, 74, 1), (1, 79, .5), (2, 78, .5), (2.5, 79, 1)], [(0, 76, 1.5), (2, 71, 1)], [(0, 72, .5), (.5, 74, .5), (1, 76, 1), (2.5, 79, .5), (3, 76, 1)], [(0, 74, 2)],
     [(0, 74, 1), (1, 79, .5), (2, 78, .5), (2.5, 79, 1)], [(0, 83, 1.5), (2, 79, 1)]]
A1 = A + [[(0, 81, 1), (1, 79, .5), (2, 76, .5), (2.5, 72, 1)], [(0, 74, 2)]]; A2 = A + [[(0, 81, .5), (1, 78, .5), (2, 74, .5), (3, 78, .5)], [(0, 79, 2)]]
M = [[(0, 76, .5), (.5, 79, .5), (1.5, 84, .5), (2.5, 79, .5)], [(0, 78, .5), (.5, 81, .5), (1.5, 86, .5), (2.5, 81, .5)], [(0, 74, .5), (.5, 78, .5), (1.5, 83, .5), (2.5, 78, .5)], [(0, 76, .5), (.5, 79, .5), (1.5, 83, .5), (2.5, 79, .5)],
     [(0, 84, .5), (1, 79, .5), (2, 76, .5), (3, 79, .5)], [(0, 81, .5), (1, 78, .5), (2, 74, .5), (3, 72, .5)], [(0, 71, .5), (.5, 74, .5), (1, 79, 1)], []]
parts = []; tac = sfx(I + 'footstep_carpet_002', 1.6, .12); boum = sfx(O + 'drum-1', .8, .3)
for i in range(N):
    t = i * 4 * B; b, ch = ACC[G[i]]; s = i // 8
    for q, m in ((0, b), (1, b + 7), (2, b + 12 if b < 44 else b), (3, b + 7)): parts.append((t + q * B, .5, basse(m, B * .95)))
    for q in range(4):
        for m in ch: parts.append((t + (q + .5) * B, .13, orgue(m, .11)))
        parts.append((t + (q + .5) * B, .16, tac))
    parts.append((t + 2 * B, .35, boum))
    for q, m, d in ((A1, M, A2)[s])[i % 8]:
        if s == 1: parts += [(t + q * B, .34, marimba(m, .6)), (t + q * B, .12, marimba(m - 12, .6))]
        else: parts += [(t + q * B, .24, sifflet(m, d * B * .92))] + ([(t + q * B, .2, marimba(m - 12, .5))] if s == 2 else [])
LEN = N * 4 * B; x = mix(LEN + 1.5, parts); d = int(.11 * SR); x = x + .12 * np.roll(x, d); write('musique', boucle(x, LEN), .6, False, '64k'); print('fin de boucle', .1 + LEN)
