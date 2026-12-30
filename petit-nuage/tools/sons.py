# Fabrique les sons et la musique. Sources CC0 : voir sounds/CREDITS.md.
# python3 tools/sons.py <dossier VSCO-2-CE> <paquet game-sound-effects>/public/sounds
import subprocess, sys, pathlib, re, numpy as np
VS, SFX, OUT, SR = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), pathlib.Path(__file__).parent.parent / 'sounds', 44100
def read(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, 'f4').astype(float); x = x[max(0, np.argmax(np.abs(x) > .02 * np.abs(x).max()) - 60):]; return x / np.abs(x).max()
NOTE = dict(zip(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], range(12)))
def pitch(x, guess):  # hauteur vraie, cherchée à une octave près autour du nom du fichier
    y = x[2000:2000 + 32768]; s = np.abs(np.fft.rfft(y * np.hanning(len(y)), 1 << 18)); f = np.fft.rfftfreq(1 << 18, 1 / SR); best = None
    for o in (0, 12):
        h = 440 * 2 ** ((guess + o - 69) / 12); w = (f > h * .97) & (f < h * 1.03); v = s[w].max()
        if best is None or v > best[0] * 3: best = (v, 69 + 12 * np.log2(f[w][s[w].argmax()] / 440))
    return best[1]
def bank(d, pat):
    b = []
    for p in sorted((VS / d).iterdir()):
        q = re.search(pat, p.name)
        if q: x = read(p); b.append((pitch(x, NOTE[q[1]] + 12 * (int(q[2]) + 1)), x))
    print(d, [round(m, 1) for m, _ in b]); return b
HAR, GLO, FLU = bank('Strings/Harp', r'_([A-G]#?)(\d)_mf'), bank('Percussion/Glock', r'medium_([A-G]#?)(\d)'), bank('Woodwinds/Flute/stac', r'stac_([A-G]#?)(\d)_v2_rr1')
def n(b, m, dur=2.5):
    p, x = min(b, key=lambda q: abs(q[0] - m)); r = 2 ** ((m - p) / 12); y = np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)[:int(dur * SR)].copy()
    k = min(len(y), int(.12 * SR)); y[-k:] *= np.linspace(1, 0, k); return y
def voix(curve, dur, breath=.05):
    """La voix du nuage : une flûte dont la note glisse. curve : hauteurs MIDI réparties sur la durée."""
    p, x = min(FLU, key=lambda q: abs(q[0] - np.mean(curve))); c = int(.09 * SR); body = x[c:c + int(.12 * SR)]; k = int(dur * SR)
    m = np.interp(np.linspace(0, 1, k), np.linspace(0, 1, len(curve)), curve) + .25 * np.sin(np.arange(k) / SR * 2 * np.pi * 7); ph = np.cumsum(2 * np.pi * 440 * 2 ** ((m - 69) / 12) / SR)
    s = np.abs(np.fft.rfft(body * np.hanning(len(body)), 1 << 16)); f = np.fft.rfftfreq(1 << 16, 1 / SR); f0 = 440 * 2 ** ((p - 69) / 12); a = [s[(f > f0 * h * .96) & (f < f0 * h * 1.04)].max() for h in range(1, 7)]  # timbre mesuré sur la vraie flûte
    y = sum(v / a[0] * np.sin(ph * h) for h, v in enumerate(a, 1)); y += np.convolve(np.random.default_rng(3).normal(size=k), np.ones(6) / 6, 'same') * breath * np.abs(y).max()
    e = np.minimum(1, np.arange(k) / (.03 * SR)) * np.minimum(1, np.arange(k)[::-1] / (.08 * SR)); return y * e / np.abs(y).max()
def sfx(f, rate=1.0, dur=9):
    x = read(SFX / f'{f}.mp3'); x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)[:int(dur * SR)].copy(); k = min(len(x), int(.06 * SR)); x[-k:] *= np.linspace(1, 0, k); return x
def mix(length, parts):
    o = np.zeros(int(length * SR))
    for at, g, x in parts: i = int(at * SR); x = x[:max(0, len(o) - i)]; o[i:i + len(x)] += g * x
    return o
def write(name, x, peak=.8, fade=True, rate='96k'):
    x = x.copy(); x *= peak / np.abs(x).max()
    if fade: k = int(.04 * SR); x[-k:] *= np.linspace(1, 0, k)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', rate, OUT / f'{name}.mp3'], input=x.astype('f4').tobytes(), check=True)
def loop(x, w):  # fin fondue dans le début, pour tourner sans trou
    k = int(w * SR); y = x[:-k].copy(); y[:k] = y[:k] * np.linspace(0, 1, k) + x[-k:] * np.linspace(1, 0, k); return y
O = 'opengameart/'
write('voix1', voix([76, 81, 79], .22), .6); write('voix2', mix(.42, [(0, 1, voix([79, 83], .13)), (.17, 1, voix([83, 88, 86], .22))]), .6); write('voix3', voix([74, 72, 77], .3), .6)
write('content', mix(.75, [(0, .9, voix([79, 84], .14)), (.17, .9, voix([83, 86], .13)), (.33, 1, voix([86, 93, 91], .32))]), .65); write('triste', mix(.8, [(0, 1, voix([79, 74], .34)), (.4, .9, voix([75, 69], .38))]), .55); write('baille', voix([70, 79, 77, 65], .95, .1), .5)
write('non', mix(.4, [(0, 1, voix([72, 70], .14)), (.19, 1, voix([70, 67], .17))]), .6)
write('miam', mix(.95, [(0, .8, sfx(O + 'eat-2', 1.15, .4)), (.38, .8, sfx(O + 'eat-3', 1.2, .4))]), .6); write('gloup', sfx(O + 'drink-2', 1.2, .8), .6)
write('surgit', mix(.6, [(0, .6, sfx(O + 'pop-2')), (.02, .45, n(HAR, 67, .4)), (.08, .7, n(HAR, 74, .5)), (.08, .3, n(GLO, 86, .5))]), .65)
write('note', mix(.9, [(0, .8, n(GLO, 84, .9)), (0, .5, n(HAR, 72, .8))]), .6); write('pop', sfx(O + 'pop-1'), .55); write('mousse', sfx(O + 'squish-2', 1.3, .3), .5); write('goutte', sfx('freesound/drip-1', 1.1, .4), .6)
write('lampe', sfx(O + 'lever-1', 1.3, .3), .6); write('ronfle', sfx('freesound/snore-1', 1.35, 1.8), .4); write('boing', sfx(O + 'spring-2', 1.15, .5), .5); write('aie', mix(.5, [(0, .7, sfx(O + 'squish-4', 1.2)), (.03, 1, voix([84, 74], .2))]), .6)
write('eclair', mix(2.2, [(0, .5, sfx(O + 'electric-1', 1.2, .4)), (.08, 1, sfx(O + 'thunder-1', 1.25, 2.1))]), .6); write('vent', sfx(O + 'wind-2', 1.5, 1.1), .6); write('caisse', mix(.8, [(0, .5, sfx('rpg-audio/handleCoins', 1.1)), (.1, .6, n(GLO, 91, .7))]), .55)
write('tissu', sfx('rpg-audio/cloth2', 1.1, .5), .6); write('rideau', sfx(O + 'whoosh-4', 1, .5), .4)
write('niveau', mix(3.2, [(i * .09, .7, n(HAR, m)) for i, m in enumerate([60, 64, 67, 72, 76, 79, 84])] + [(.66, .5, n(HAR, m)) for m in (48, 60, 67)] + [(.66 + i * .08, .3, n(GLO, m)) for i, m in enumerate([84, 88, 91, 96])] + [(.7, .35, voix([84, 91], .3))]), .7)
write('perdu', mix(1.5, [(i * .16, .8, n(HAR, m)) for i, m in enumerate([72, 67, 64, 60])] + [(.5, .4, voix([76, 69], .4))]), .6)
write('douche', loop(sfx(O + 'water_flow-1', 1.3, 2.4), .4), .45, False, '64k')
# Musique : une berceuse en trois temps, harpe et glockenspiel
B = 60 / 92; CH = [(48, 64, 67, 72), (45, 60, 64, 69), (41, 60, 65, 69), (43, 59, 62, 67)] * 2 + [(41, 60, 65, 69), (40, 59, 64, 67), (38, 60, 65, 69), (43, 59, 65, 67)] + [(48, 64, 67, 72), (45, 60, 64, 69), (43, 59, 62, 65), (48, 60, 64, 67)]
MEL = [[(0, 79), (2, 76)], [(0, 81), (1, 79), (2, 76)], [(0, 77), (2, 81)], [(0, 79)], [(0, 79), (2, 84)], [(0, 83), (1, 81), (2, 76)], [(0, 77), (1, 76), (2, 77)], [(0, 74)], [(0, 81), (1, 84), (2, 81)], [(0, 79), (2, 76)], [(0, 77), (1, 81), (2, 77)], [(0, 74), (1, 79)], [(0, 79), (2, 76)], [(0, 81), (1, 79), (2, 76)], [(0, 74), (1, 77), (2, 71)], [(0, 72)]]
T = len(CH) * 3 * B; p = []
for i, (b, *c) in enumerate(CH):
    p += [(i * 3 * B, .55, n(HAR, b, 2.6))] + [((i * 3 + 1 + j * .5) * B, .26, n(HAR, m, 1.6)) for j, m in enumerate(c)] + [((i * 3 + t) * B, .34, n(HAR, m, 2.2)) for t, m in MEL[i]] + ([((i * 3 + MEL[i][0][0]) * B, .1, n(GLO, MEL[i][0][1] + 12, 1.6))] if i % 2 == 0 else [])
x = mix(T + 2.6, p); k = int(T * SR); x[:len(x) - k] += x[k:]; write('musique', x[:k], .5, False, '64k')
