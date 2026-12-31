# Fabrique les sons et la musique. Sources CC0 : voir sounds/CREDITS.md. Demande numpy et ffmpeg.
#   npm pack game-sound-effects@0.2.6   puis   python3 tools/sons.py package/public/sounds
import subprocess, sys, pathlib, numpy as np
SRC, OUT, SR = pathlib.Path(sys.argv[1]), pathlib.Path(__file__).parent.parent / 'sounds', 44100
rng = np.random.default_rng(5)
def sfx(f, rate=1.0, dur=None):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC / f'{f}.mp3', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, 'f4').astype(float); x = x[max(0, np.argmax(np.abs(x) > .02 * np.abs(x).max()) - 60):]; x /= np.abs(x).max()
    x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
    if dur: x = x[:int(dur * SR)].copy(); k = min(len(x), int(.05 * SR)); x[-k:] *= np.linspace(1, 0, k)
    return x
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def env(y, a=.002, r=.03): n = len(y); y = y * np.minimum(1, np.arange(n) / (a * SR)); k = min(n, int(r * SR)); y[-k:] *= np.linspace(1, 0, k); return y
def lame(m, dur=.9):  # marimba : une lame de bois, son octave double accordée et le choc de la mailloche
    t = np.arange(int(dur * SR)) / SR; f = hz(m); d = 5 + (m - 48) * .16
    return env(np.sin(2 * np.pi * f * t) * np.exp(-t * d) + .32 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * d * 3.2) + .1 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * d * 8) + .12 * rng.normal(size=len(t)) * np.exp(-t * 260))
def flute(m, dur):  # petite flûte de sureau
    t = np.arange(int(dur * SR)) / SR; f = hz(m); v = 1 + .005 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .25); ph = 2 * np.pi * f * np.cumsum(v) / SR; b = rng.normal(size=len(t)); b = np.convolve(b, np.ones(6) / 6, 'same')
    return env(np.sin(ph) + .22 * np.sin(2 * ph) + .07 * np.sin(3 * ph) + .1 * b * (.4 + np.exp(-t * 25)), .03, .05)
def corde(m, dur=.6):  # contrebasse pincée
    t = np.arange(int(dur * SR)) / SR; f = hz(m); return env(sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (4 + 2.5 * k)) for k, a in [(1, 1), (2, .5), (3, .28), (4, .12), (5, .06)]), .003)
def bec(f=900, d=.09):  # coup de bec dans un tronc creux
    t = np.arange(int(d * SR)) / SR; return env(np.sin(2 * np.pi * f * t) * np.exp(-t * 55) + .7 * np.sin(2 * np.pi * f * 2.42 * t) * np.exp(-t * 95) + .5 * np.sin(2 * np.pi * f * .5 * t) * np.exp(-t * 38) + .4 * rng.normal(size=len(t)) * np.exp(-t * 420), .0006, .02)
def oeuf(d=.05): t = np.arange(int(d * SR)) / SR; b = rng.normal(size=len(t)); return env((b - np.roll(b, 1)) * np.exp(-t * 90), .004, .01)
def mix(length, parts):
    o = np.zeros(int(length * SR))
    for at, g, x in parts: i = int(at * SR); x = x[:max(0, len(o) - i)]; o[i:i + len(x)] += g * x
    return o
def write(name, x, peak=.8, fade=True, rate='80k'):
    x = x * peak / np.abs(x).max()
    if fade: k = int(.02 * SR); x[-k:] *= np.linspace(1, 0, k)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', rate, OUT / f'{name}.mp3'], input=x.astype('f4').tobytes(), check=True)
OUT.mkdir(exist_ok=True); I, O, P = 'impact-sounds/', 'opengameart/', 'rpg-audio/'
write('bouge', sfx(I + 'impactWood_light_001', 1.35, .09), .5)
write('tourne', mix(.2, [(0, .7, sfx(I + 'impactWood_light_003', 1.05, .14)), (.035, .4, sfx(I + 'impactWood_light_000', 1.4, .1))]), .55)
write('pose', mix(.4, [(0, .9, sfx(I + 'impactWood_medium_001', .85, .3)), (0, .35, sfx(I + 'impactSoft_medium_001', .8, .3))]), .75)
write('tombe', mix(.6, [(0, .9, sfx(I + 'impactWood_heavy_002', .8, .5)), (0, .6, sfx(I + 'impactPlank_medium_002', .7, .4)), (.03, .3, sfx(I + 'impactSoft_heavy_001', .8, .4))]), .85)
write('toc', mix(.14, [(0, 1, bec()), (0, .3, sfx(I + 'impactWood_light_002', 1.2, .1))]), .8)
write('copeaux', mix(.8, [(0, .8, sfx(O + 'twig_snap-1', 1.1, .3)), (.1, .7, sfx(O + 'wood_chop-3', 1.3, .4)), (.2, .5, sfx(O + 'twig_snap-2', 1.25, .4)), (.06, .3, sfx(O + 'leaves-2', 1.2, .6))]), .75)
write('note', lame(74, .8), .7)
write('nid', mix(.5, [(0, .7, sfx(O + 'leaves-3', 1.3, .4)), (.05, .5, lame(79, .4)), (.12, .5, lame(74, .4))]), .6)
write('vol', mix(.5, [(k * .085, .8 - k * .1, sfx(O + 'wing_flap-1', 1.35, .16)) for k in range(4)]), .6)
write('surgit', mix(.6, [(0, .7, sfx(O + 'leaves-1', 1.15, .4)), (.02, .6, lame(67, .4)), (.09, .6, lame(74, .5))]), .65)
write('gland', mix(.7, [(0, .7, lame(81, .5)), (.09, .7, lame(86, .6)), (.2, .5, bec(1200)), (.33, .3, bec(1350)), (.41, .2, bec(1450))]), .65)
write('saison', mix(2, [(i * .075, .5, lame(m, 1)) for i, m in enumerate([62, 66, 69, 74, 78, 81, 86, 90])] + [(.6, .35, flute(81, .5)), (.6, .25, flute(74, .5)), (.6, .25, corde(38, .9))] + [(.75 + i * .06, .3, bec(800 + i * 40)) for i in range(7)]), .75)
write('gagne', mix(2.6, [(t, .5, lame(m, 1.2)) for t, m in [(0, 69), (.12, 74), (.24, 78), (.36, 81), (.6, 79), (.72, 81), (.84, 86), (.84, 74), (.84, 66)]] + [(.84, .4, flute(86, 1.1)), (.84, .25, flute(78, 1.1)), (.84, .5, corde(38, 1.2))] + [(1.1 + i * .055, .35, bec(850 + 25 * i)) for i in range(10)]), .8)
write('perdu', mix(1.8, [(i * .19, .5, lame(m, .7)) for i, m in enumerate([69, 65, 62, 57])] + [(.76, .6, corde(33, .9)), (.76, .5, sfx(P + 'creak1', .8, .9))]), .65)

# Musique : une gigue de sous-bois écrite pour ce jeu, à 6/8, ré mixolydien. Marimba, flûte de sureau, contrebasse, et le pic aux percussions.
T = 60 / 108 / 3; N = 6 * T   # croche, mesure
r, m_, s, l, d, f, q = 62, 64, 66, 67, 69, 71, 72
A = [[62, 0, 69, 66, 0, 69], [71, 0, 69, 66, 64, 62], [60, 0, 67, 64, 0, 67], [69, 0, 0, 67, 66, 64], [62, 66, 69, 74, 0, 71], [69, 0, 66, 67, 69, 71], [72, 0, 71, 69, 67, 64]]
A1, A2 = A + [[66, 0, 64, 64, 0, 0]], A[:6] + [[72, 71, 69, 67, 64, 60], [62, 0, 0, 62, 0, 0]]
Bm = [[(0, 74, 3), (3, 72, 2), (5, 71, 1)], [(0, 69, 3), (3, 66, 3)], [(0, 67, 2), (2, 69, 1), (3, 71, 3)], [(0, 69, 6)], [(0, 74, 3), (3, 76, 2), (5, 74, 1)], [(0, 72, 3), (3, 67, 3)], [(0, 69, 2), (2, 71, 1), (3, 72, 2), (5, 64, 1)], [(0, 62, 5)]]
CD, CC, CG, CA, CB = (38, 62, 66, 69), (36, 60, 64, 67), (43, 59, 62, 67), (33, 57, 64, 67), (35, 59, 62, 66)
HA, HB = [CD, CG, CC, CA, CD, CB, CC, CA], [CD, CB, CG, CD, CD, CC, CA, CD]; HA2 = HA[:6] + [CC, CD]
form = [('A', A1, HA, 0), ('A', A2, HA2, 1), ('B', Bm, HB, 0), ('B', Bm, HB, 1), ('A', A1, HA, 2), ('A', A2, HA2, 2)]; parts = []; b = 0
for kind, mel, ch, v in form:
    for i in range(8):
        t, h = b * N, ch[i]; b += 1
        if kind == 'A':
            for j, n in enumerate(mel[i]):
                if n: parts.append((t + j * T, .42 if j % 3 == 0 else .32, lame(n + 12, .8)))
                if n and v == 2: parts.append((t + j * T, .13, flute(n + 12, T * (1.8 if j < 5 and not mel[i][j + 1] else .9))))
                if n and v and j % 3 == 0: parts.append((t + j * T, .2, lame(n, .9)))
        else:
            for at, n, le in mel[i]: parts.append((t + at * T, .24, flute(n + 12, le * T * .95))); v and parts.append((t + at * T, .3, lame(n + 24, .7)))
            for j, k in enumerate((1, 2, 3, 2, 3, 2)): parts.append((t + j * T, .17, lame(h[k] + 12, .5)))
        parts += [(t, .55, corde(h[0], .7)), (t + 3 * T, .42, corde(h[0] + 7 if h[0] < 40 else h[0] - 5, .6))]
        parts += [(t + j * T, .11, lame(x, .5)) for j in (2, 5) for x in h[1:]] + [(t + j * T, .07 if j % 3 else .13, oeuf()) for j in range(6)]
        parts += [(t + 3 * T, .13, bec(760)), (t + 5 * T, .07, bec(980))]
        if i % 4 == 3: parts += [(t + 3 * T + k * T / 2, .06 + .015 * k, bec(820 + 30 * k)) for k in range(6)]
LEN = b * N; x = mix(LEN + 2, parts); Ln = int(LEN * SR); x[:len(x) - Ln] += x[Ln:]; x = x[:Ln]
for at, g in ((.043, .12), (.071, .09), (.113, .06)): x = x + g * np.roll(x, int(at * SR))
Q = int(.1 * SR); write('musique', np.concatenate([x[-Q:], x, x[:Q]]), .7, False, '64k'); print(round(.1 + LEN, 4))
