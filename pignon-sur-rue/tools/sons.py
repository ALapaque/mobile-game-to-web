# Fabrique les sons et la musique. Sources CC0 : voir sounds/CREDITS.md. Demande numpy et ffmpeg.
#   npm pack game-sound-effects@0.2.6   puis   python3 tools/sons.py package/public/sounds
import subprocess, sys, pathlib, numpy as np
SRC, OUT, SR = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'sounds', 44100
rng = np.random.default_rng(11)
def sfx(f, rate=1.0, dur=None):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC / f'{f}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, 'f4').astype(float); x = x[max(0, np.argmax(np.abs(x) > .02 * np.abs(x).max()) - 60):]; x /= np.abs(x).max()
    x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
    if dur: x = x[:int(dur * SR)].copy(); k = min(len(x), int(.05 * SR)); x[-k:] *= np.linspace(1, 0, k)
    return x
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def cloche(m, dur=1.6):  # cloche de carillon : partiels d'une cloche fondue, tierce mineure comprise
    t = np.arange(int(dur * SR)) / SR; f = hz(m); y = sum(a * np.sin(2 * np.pi * f * r * t + p) * np.exp(-t * d) for r, a, d, p in [(.5, .35, 1.6, 0), (1, 1, 2.6, .3), (1.19, .45, 3.4, 1), (1.5, .28, 4.2, 2), (2, .7, 4.6, .5), (2.51, .2, 7, 0), (3.01, .22, 8, 1), (4.1, .16, 12, 0)])
    y *= np.minimum(1, t / .002); k = int(.05 * SR); y[-k:] *= np.linspace(1, 0, k); return y / np.abs(y).max()
def tuyau(m, dur):  # flûte d'orgue de Barbarie
    t = np.arange(int(dur * SR)) / SR; f = hz(m); v = 1 + .004 * np.sin(2 * np.pi * 5.5 * t); ph = 2 * np.pi * f * np.cumsum(v) / SR
    y = np.sin(ph) + .32 * np.sin(2 * ph) + .22 * np.sin(3 * ph) + .06 * np.sin(5 * ph); y += .05 * rng.normal(size=len(t)) * np.exp(-t * 40)
    return y * np.minimum(1, t / .018) * np.minimum(1, (dur - t) / .03) / 1.5
def basse(m, dur=.5):
    t = np.arange(int(dur * SR)) / SR; f = hz(m); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 7) * np.minimum(1, t / .004) * np.minimum(1, (dur - t) / .03)
def mix(length, parts):
    o = np.zeros(int(length * SR))
    for at, g, x in parts: i = int(at * SR); x = x[:max(0, len(o) - i)]; o[i:i + len(x)] += g * x
    return o
def write(name, x, peak=.8, fade=True, rate='80k'):
    x = x * peak / np.abs(x).max()
    if fade: k = int(.04 * SR); x[-k:] *= np.linspace(1, 0, k)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', rate, OUT / f'{name}.mp3'], input=x.astype('f4').tobytes(), check=True)
OUT.mkdir(exist_ok=True); I, O, P, F = 'impact-sounds/', 'opengameart/', 'rpg-audio/', 'freesound/'
write('pose', mix(.5, [(0, .9, sfx(I + 'impactMining_002', .8, .4)), (0, .7, sfx(I + 'impactSoft_heavy_001', .9, .4)), (.05, .25, sfx(I + 'impactWood_medium_002', 1, .3))]), .8)
write('lache', mix(.45, [(0, .8, sfx(O + 'whoosh-3', 1.25, .4)), (0, .5, sfx(P + 'metalClick', 1.1, .2))]), .6)
def cri():  # cri roulé de la grue cendrée
    t = np.arange(int(.55 * SR)) / SR; f = 560 + 260 * np.sin(np.pi * np.minimum(1, t / .4)) ; ph = 2 * np.pi * np.cumsum(f) / SR; y = sum(np.sin(k * ph) / k ** .8 for k in range(1, 9)); am = .55 + .45 * np.sign(np.sin(2 * np.pi * 27 * t)) * .8
    am = np.convolve(am, np.ones(260) / 260, 'same'); return y * am * np.minimum(1, t / .03) * np.minimum(1, (.55 - t) / .12)
write('grue', cri(), .45)
write('surgit', mix(.6, [(0, .8, sfx(O + 'page_turn-2', 1.1, .5)), (.06, .2, cloche(84, .5))]), .6)
write('note', cloche(72, 1.1), .6)
write('gel', mix(1.3, [(0, .7, sfx(O + 'ice-2', 1.1, .6)), (.05, .4, cloche(88, 1.1)), (.16, .4, cloche(91, 1)), (.27, .4, cloche(96, 1))]), .65)
write('vent', sfx(O + 'whoosh-5', .8, .8), .7)
write('cloche', cloche(76, .7), .6)
write('marteau', mix(.5, [(0, .8, sfx(O + 'hammer-1', 1.1, .25)), (.2, .8, sfx(O + 'hammer-2', 1.15, .25))]), .7)
write('caisse', mix(1.1, [(0, .8, sfx('casino-audio/chips-handle-3', 1, .7)), (.12, .7, sfx('casino-audio/chips-collide-2', 1, .5)), (.3, .7, sfx('casino-audio/chips-stack-4', 1, .6))]), .75)
write('jeton', sfx('casino-audio/chip-lay-2', 1.05, .3), .6)
write('toit', mix(1.3, [(0, .9, sfx(I + 'impactMining_002', .65, .6)), (0, .7, sfx(I + 'impactPlank_medium_001', .8, .5)), (.05, .5, cloche(67, 1.2))]), .8)
write('grince', mix(1, [(0, .9, sfx(P + 'creak1', .75, .9)), (.2, .5, sfx(P + 'creak2', .8, .7))]), .7)
write('tombe', mix(2, [(0, .5, sfx(O + 'ground_slam-1', .9, 1)), (.45, .9, sfx(O + 'ground_slam-3', .8, 1.3))] + [(.1 + i * .13 + rng.uniform(0, .05), .5, sfx(I + f'impactMining_00{i % 5}', rng.uniform(.6, .9), .4)) for i in range(9)]), .9)
write('parapluie', mix(.7, [(0, .7, sfx(P + 'cloth2', 1.2, .3)), (.05, .6, sfx(O + 'pop-2', .8, .3)), (.2, .5, sfx(O + 'pop-3', .9, .3)), (.33, .4, sfx(O + 'pop-2', 1, .3))]), .6)
write('gagne', mix(3, [(t, .5, cloche(m, 1.8)) for t, m in [(0, 67), (.14, 72), (.28, 76), (.42, 79), (.7, 76), (.84, 79), (.98, 84), (.98, 72), (.98, 60)]] + [(t, .28, tuyau(m, d)) for t, m, d in [(.42, 67, .25), (.7, 67, .13), (.84, 71, .13), (.98, 72, .9), (.98, 76, .9)]] + [(1, .22, sfx(O + 'applause-1', 1, 1.9))]))
write('perdu', mix(1.7, [(i * .2, .5, tuyau(m, .19 if i < 3 else .7)) for i, m in enumerate([67, 65, 63, 60])] + [(.6, .5, basse(36, .8))]), .55)
# Musique : une valse d'orgue de Barbarie et de carillon, écrite pour ce jeu. Trois temps, fa majeur.
B = 60 / 152
A = [[(0, 72, 1), (1, 77, 1), (2, 81, 1)], [(0, 84, 2), (2, 82, 1)], [(0, 81, 1), (1, 79, 1), (2, 77, 1)], [(0, 79, 3)], [(0, 70, 1), (1, 74, 1), (2, 79, 1)], [(0, 82, 2), (2, 81, 1)], [(0, 79, 1), (1, 76, 1), (2, 74, 1)]]
A1, A2 = A + [[(0, 72, 3)]], A[:6] + [[(0, 79, 1), (1, 74, 1), (2, 76, 1)], [(0, 77, 3)]]
C = [[(0, 77, 1.5), (1.5, 76, .5), (2, 77, 1)], [(0, 81, 2), (2, 77, 1)], [(0, 74, 1.5), (1.5, 73, .5), (2, 74, 1)], [(0, 79, 3)], [(0, 76, 1.5), (1.5, 74, .5), (2, 76, 1)], [(0, 82, 1), (1, 79, 1), (2, 76, 1)], [(0, 77, 1), (1, 79, 1), (2, 81, 1)], [(0, 84, 3)]]
fa, sib, do, rem, solm = (41, 60, 65, 69), (46, 58, 62, 65), (36, 58, 64, 67), (38, 57, 62, 65), (43, 58, 62, 67)
HA, HC = [fa, fa, fa, do, solm, solm, do, do], [fa, rem, sib, solm, do, do, fa, do]; HA2 = HA[:7] + [fa]
bars = list(zip(A1 + A2 + C + C + A1 + A2, HA + HA2 + HC + HC + HA + HA2)); parts = []; TB = sfx(F + 'tambourine-1', 1.2, .2)
for i, (mel, h) in enumerate(bars):
    t, part = i * 3 * B, i // 8
    for q, m, d in mel:
        if part != 3: parts.append((t + q * B, .30 if part != 1 else .22, tuyau(m, d * B * .92)))
        if part in (1, 3, 5): parts.append((t + q * B, .34, cloche(m + (12 if part != 3 else 0), 1.4)))
        if part == 2: parts.append((t + q * B, .14, tuyau(m - (3 if m % 12 in (0, 5, 10) else 4), d * B * .9)))
    parts.append((t, .5, basse(h[0], .6))); parts += [(t + k * B, .075, tuyau(n, B * .45)) for k in (1, 2) for n in h[1:]]
    if part in (2, 4, 5): parts += [(t + B, .06, TB), (t + 2 * B, .06, TB)]
LEN = len(bars) * 3 * B; x = mix(LEN + 2, parts); L = int(LEN * SR); x[:len(x) - L] += x[L:]; x = x[:L]; d = int(.07 * SR); x = x + .14 * np.roll(x, d) + .08 * np.roll(x, 2 * d + 700)
Q = int(.1 * SR); write('musique', np.concatenate([x[-Q:], x, x[:Q]]), .6, False, '64k'); print('boucle', .1, .1 + LEN)
