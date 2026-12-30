#!/usr/bin/env python3
"""Joue les morceaux et fabrique les bruitages : sounds/*.mp3 et js/sons.js.

  python3 tools/sons.py <VSCO-2-CE> <game-sound-effects>/public/sounds [nom du morceau ou « effets », tous par défaut]

La musique suit js/morceaux.js : chaque saut, cloche, timbale ou porte y est joué par l'orchestre, à l'instant exact. Demande numpy, node et ffmpeg.
Sources, toutes en CC0 : sounds/CREDITS.md
"""
import json, pathlib, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
VS, SFX, HERE, SR = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), pathlib.Path(__file__).resolve().parent.parent, 44100
rng = np.random.default_rng(7); PC = {n: i for i, n in enumerate('C C# D D# E F F# G G# A A# B'.split())}
def read(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-t', '6', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(r, 'f4').astype(float); x = x[max(0, int(np.argmax(np.abs(x) > .015 * np.abs(x).max())) - 40):]; return x / np.abs(x).max()
def lag(x):                                        # temps que met l'attaque : la note part d'autant plus tôt
    e = np.convolve(np.abs(x[:int(.35 * SR)]), np.ones(220) / 220, 'same'); return min(.07, np.argmax(e > .45 * e.max()) / SR)
def f0(x, cls):                                    # hauteur mesurée ; le nom du fichier ne donne que la note, l'octave varie selon les instruments
    s = x[3000:3000 + 32768]; n = 1 << 17; F = np.abs(np.fft.rfft(s * np.hanning(len(s)), n)); f = np.fft.rfftfreq(n, 1 / SR); best = (-1, 60)
    for o in range(1, 9):
        m = cls + 12 * o; h = 440 * 2 ** ((m - 69) / 12)
        if h < 28 or h > 5000: continue
        def pk(k): w = (f > h * k * .975) & (f < h * k * 1.025); return F[w].max() if w.any() else 0
        sc = pk(1) * 1.2 + pk(2) + pk(3) * .8 + pk(4) * .5 - 1.1 * (pk(.5) + pk(1.5) + pk(2.5) * .5)
        if sc > best[0]: w = (f > h * .97) & (f < h * 1.03); k = 2 if pk(2) > 3 * pk(1) else 1; w = (f > h * k * .97) & (f < h * k * 1.03); best = (sc, 69 + 12 * np.log2(f[w][F[w].argmax()] / k / 440))
    return best[1]
BANKS = {'tp': ('Brass/Trumpet/stac', r'_([A-G]#?)\d_v3_rr1'), 'tpL': ('Brass/Trumpet/sus', r'_([A-G]#?)\d_v3'), 'tb': ('Brass/Tenor Trombone/stac', r'_([A-G]#?)\d_v3_rr1'), 'tbL': ('Brass/Tenor Trombone/sus', r'_([A-G]#?)\d_v2'),
         'tu': ('Brass/Tuba/stac', r'_([A-G]#?)\d_v2_rr1'), 'cor': ('Brass/F Horn/stac', r'_([A-G]#?)\d_v2_rr1'), 'cl': ('Woodwinds/Clarinet/stac', r'_([A-G]#?)\d_v3_rr1'), 'clL': ('Woodwinds/Clarinet/susLong', r'_([A-G]#?)\d_v3'),
         'fl': ('Woodwinds/Flute/stac', r'_([A-G]#?)\d_v3_rr1'), 'flL': ('Woodwinds/Flute/susvib', r'_([A-G]#?)\d'), 'pic': ('Woodwinds/Piccolo', r'_([A-G]#?)\d_stac'), 'glo': ('Percussion/Glock', r'_([A-G]#?)\d'), 'xyl': ('Percussion/Xylo', r'_([A-G]#?)\d'),
         'mar': ('Percussion/Marimba', r'_([A-G]#?)\d'), 'bas': ('Strings/Solo Contrabass/Pizz', r'_([A-G]#?)\d_v1_rr1'), 'piz': ('Strings/Violin Section/Pizz', r'_([A-G]#?)\d_v\d_rr1'), 'vnL': ('Strings/Violin Section/susVib', r'_([A-G]#?)\d_v\d'), 'hp': ('Strings/Harp', r'_([A-G]#?)\d'), 'timb': ('', '')}
bank, hits = {}, {}
def load(k):
    if k in bank: return bank[k]
    d, pat = BANKS[k]; fs = [(p, re.search(pat, p.name)) for p in sorted((VS / d).rglob('*.wav'))]; fs = [(p, PC[q[1]]) for p, q in fs if q]
    with ThreadPoolExecutor(8) as ex: xs = list(ex.map(lambda a: read(a[0]), fs))
    bank[k] = [(f0(x, c), x, lag(x)) for x, (_, c) in zip(xs, fs)]; print(' ', k, sorted(round(float(b[0]), 1) for b in bank[k])); return bank[k]
def note(k, m, d, rel=.08):
    p, x, a = min(load(k), key=lambda q: abs(q[0] - m)); r = 2 ** ((m - p) / 12); n = int(min(len(x) / r - 2, (d + rel + a) * SR)); y = np.interp(np.arange(n) * r, np.arange(len(x)), x); k2 = min(n, int(rel * SR)); y[-k2:] *= np.linspace(1, 0, k2) ** 1.5; return y, a / r
P1, PV = 'VSCO 1 Percussion/drums/', 'VSCO 1 Percussion/'
HITS = {'gc': P1 + 'bass/bdrum_muted_fff_1', 'gc2': P1 + 'bass/bdrum_ff_1', 'cc': P1 + 'snare/drum1/snare1_f_1', 'cc2': P1 + 'snare/drum1/snare1_ff_2', 'ccp': P1 + 'snare/drum1/snare1_mp_1', 'rim': P1 + 'snare/drum1/snare1_rimshot_f', 'clic': P1 + 'snare/drum1/snare1_click2',
        'clash': PV + 'varMetal/Cymbals/clash/crash_hit_ff_loose', 'etouf': PV + 'varMetal/Cymbals/clash/crash_hit_ff_tight', 'ride': PV + 'varMetal/Cymbals/susp/susp_hit_woodmall_mf', 'monte': PV + 'varMetal/Cymbals/susp/susp_hit_softmall_roll2_cresc', 'tri': PV + 'varMetal/triangle/1/triangle1_hit_mp', 'trim': PV + 'varMetal/triangle/1/triangle1_hit_mp_muted1',
        'cow': PV + 'varMetal/various/cowbell_mf_1', 'ago': PV + 'varMetal/various/agogoBell_f_1', 'ago2': PV + 'varMetal/various/agogoBell3_f_1', 'gui': PV + 'varWood/guiro_long', 'guis': PV + 'varWood/guiro_short', 'clav': PV + 'varWood/claves_mf', 'mara': PV + 'varWood/maraca1', 'mara2': PV + 'varWood/maraca2', 'tamb': PV + 'varWood/tambourine_Down', 'tambu': PV + 'varWood/tambourine_up', 'fouet': PV + 'varWood/slapstick1',
        'con': P1 + 'other/ethnic/congo/open/ethnicHighOpen_hit_f_1', 'con2': P1 + 'other/ethnic/congo/open/ethnicLowOpen_hit_f_1', 'bon': P1 + 'other/Bongos/HighBongo1', 'bon2': P1 + 'other/Bongos/LowBongo1', 'tim': 'Percussion/Timpani/Timpani3_Hit_v4_rr1_Sum', 'tim2': 'Percussion/Timpani/Timpani2_Hit_v4_rr1_Sum', 'flex': PV + 'varMetal/various/flexatone1', 'vibra': PV + 'varWood/vibraslap1', 'arbre': PV + 'varMetal/various/bell_tree_scrape1'}
def hit(k, d=2.5, r=1):
    if k not in hits: x = read(VS / (HITS[k] + '.wav')); hits[k] = (x, min(.02, lag(x)))
    x, a = hits[k]; x = x[:int(d * r * SR)]; y = np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x); f = min(len(y), int(.05 * SR)); y[-f:] *= np.linspace(1, 0, f); return y, a / r
def band(x, lo=0, hi=22050):
    n = len(x) + 4096; F = np.fft.rfftfreq(n, 1 / SR); H = np.ones_like(F)
    if lo: H /= np.sqrt(1 + (lo / np.maximum(F, 1e-3)) ** 4)
    if hi < 22050: H /= np.sqrt(1 + (F / hi) ** 4)
    return np.fft.irfft(np.fft.rfft(x, n) * H, n)[:len(x)]
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def env(n, a=.004, r=.03): e = np.ones(n); i, j = min(n, int(a * SR)), min(n, int(r * SR)); e[:i] = np.linspace(0, 1, i); e[-j:] *= np.linspace(1, 0, j); return e
def kick(): t = np.arange(int(.3 * SR)) / SR; return np.sin(2 * np.pi * (46 * t + 110 * .03 * (1 - np.exp(-t / .03)))) * np.exp(-t / .11) + .3 * np.exp(-t / .003) * rng.standard_normal(len(t))
def saw(m, d): t = np.arange(int(d * SR)) / SR; f = hz(m); return sum(np.sin(2 * np.pi * f * k * t) / k * np.exp(-t * k * 1.7) for k in range(1, 12)) * env(len(t))
def organ(m, d): t = np.arange(int(d * SR)) / SR; f = hz(m); return sum(g * np.sin(2 * np.pi * f * k * t + k + .004 * k * np.sin(2 * np.pi * 5.2 * t)) for k, g in ((.5, .35), (1, 1), (2, .6), (3, .3), (4, .35), (6, .12), (8, .12))) / 2.6 * env(len(t), .02, .09)
ROOM = [band(rng.standard_normal(int(1.3 * SR)) * np.exp(-np.arange(int(1.3 * SR)) / SR / .26), 250, 6500) for _ in 'gd']; ROOM = [r / np.sqrt((r ** 2).sum()) for r in ROOM]

CH = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10)}
def chord(c): q = re.match(r'([A-G]#?)(m|7)?', c); return PC[q[1]], [PC[q[1]] + i for i in CH[q[2] or '']]
def near(pcs, m): return min((p % 12 + 12 * o for p in pcs for o in range(2, 9)), key=lambda x: abs(x - m))
def midi(s): return PC[s[:-1]] + 12 * (int(s[-1]) + 1)
# Pour chaque morceau : thèmes A et B (notes en demi-temps), accords, instruments de chaque phrase de 8 mesures
SCORES = {
 'defile': dict(style='marche', forme='ABBA', lead=['cl', 'tp', 'fl', 'tp'], A='G4:2 C5:2 E5:2 C5:2 | D5:2 E5 F5 E5:4 | G5:2 E5:2 C5:2 E5:2 | D5:3 E5 D5:4 | A4:2 D5:2 F5:2 D5:2 | B4:2 C5 D5 G4:4 | C5:2 E5:2 G5:2 E5 D5 | C5:4 r:4', ca='C G C G Dm G C C',
   B='A5:3 G5 F5:2 A5:2 | G5:3 F5 E5:2 G5:2 | F5:3 E5 D5:2 F5:2 | E5:6 r:2 | A5:3 G5 F5:2 A5:2 | G5:2 C6:2 E5:2 G5:2 | F5:2 D5:2 B4:2 D5:2 | C5:2 E5 F5 G5:4', cb='F C Dm Am F C G C'),
 'balcons': dict(style='ska', forme='ABAB', lead=['tp', 'cl', 'tp', 'tp'], A='A4 D5:2 F#5:2 E5 D5:2 | B4 D5:2 G5:2 F#5 E5:2 | C#5 E5:2 A5:2 G5 F#5 E5 | F#5:3 D5:3 r:2 | A4 D5:2 F#5:2 E5 D5:2 | B4 D5:2 G5:2 A5 B5:2 | A5:2 G5:2 E5:2 C#5:2 | D5:3 D5:3 r:2', ca='D G A D D G A D',
   B='B5:3 A5:3 F#5:2 | G5:3 F#5:3 E5:2 | F#5:3 E5:3 D5:2 | E5:6 r:2 | B5:3 A5:3 F#5:2 | G5:3 A5:3 B5:2 | C#6:2 B5:2 A5:2 G5:2 | A5:4 r:4', cb='Bm Em Bm A Bm G A A'),
 'clochettes': dict(style='cumbia', forme='AABA', lead=['cl', 'tp', 'fl', 'tp'], A='r E5 A5 B5 C6:2 B5 A5 | G#5:2 B5:2 E5:4 | r D5 F5 A5 C6:2 B5 A5 | G#5:2 A5 B5 C6:4 | C6:2 A5:2 E5:2 C5 E5 | D5:2 G5:2 B5:2 A5 G5 | A5:2 F5:2 C5:2 F5 A5 | G#5:2 F5:2 E5:4', ca='Am E7 Dm E7 Am G F E7',
   B='E5:2 G5 E5 C5:2 G5:2 | F5:2 A5 F5 D5:2 A5:2 | G5:2 B5 G5 D5:2 B5:2 | C6:2 B5 A5 G5:4 | A5:2 C6 A5 F5:2 C6:2 | G5:2 C6 G5 E5:2 C6:2 | B5:2 A5 G#5 F5:2 D5:2 | E5:4 E5 F#5 G#5:2', cb='C Dm G C F C E7 E7'),
 'valse': dict(style='valse', forme='ABABAB', lead=['cl', 'fl', 'vnL', 'pic', 'tp', 'tp'], A='B4:2 E5:2 G5:2 | F#5:4 E5:2 | D#5:2 F#5:2 A5:2 | G5:6 | C6:2 B5:2 A5:2 | B5:4 G5:2 | F#5:2 G5 F#5 D#5:2 | E5:6', ca='Em Em B7 Em Am Em B7 Em',
   B='D5:2 G5:2 B5:2 | A5:4 G5:2 | F#5:2 A5:2 C6:2 | B5:6 | E6:4 D6:2 | C6:4 B5:2 | A5:2 B5 A5 F#5:2 | G5:4 D#5:2', cb='G G D G C Am D B7'),
 'orgues': dict(style='electro', forme='ABAB', lead=['tp', 'vnL', 'cl', 'tp'], A='D5:3 E5 F5:2 A5:2 | G5:3 F5 E5:4 | C5:3 D5 E5:2 G5:2 | F5:3 E5 D5:4 | A#4:3 C5 D5:2 F5:2 | E5:3 F5 G5:4 | A5:2 G5 F5 E5:2 C#5:2 | D5:6 r:2', ca='Dm C C Dm A# C A Dm',
   B='F5:4 A5:4 | C6:6 A#5:2 | A5:4 F5:4 | G5:8 | A#5:4 D6:4 | C6:4 A5:4 | A#5:2 A5:2 G5:2 E5:2 | A5:8', cb='F C Dm C A# F Gm A'),
 'final': dict(style='tutti', forme='ABABA', lead=['tp', 'fl', 'vnL', 'tp', 'tp'], A='G5 G5 A#5 G5 D6:2 C6 A#5 | A5:2 F5:2 C5:2 F5:2 | G5 G5 A#5 G5 D#6:2 D6 C6 | D6:4 D5:4 | D#6:2 D6 C6 A#5:2 G5:2 | C6:2 A#5 A5 G5:2 D#5:2 | D5:2 F#5:2 A5:2 C6:2 | A#5 A5 G5:2 G5:4', ca='Gm F D# D7 D# Cm D7 Gm',
   B='A#5:4 D6:4 | C6:3 A#5 A5:4 | G5:4 A#5:4 | A5:3 G5 F5:4 | D#5:4 G5:4 | D5:4 A#5:4 | A5:2 A#5:2 C6:2 A5:2 | D6:8', cb='A# F Gm F D# Gm D7 D7'),
}
PAN = {'tp': .15, 'tpL': .15, 'tb': -.3, 'tbL': -.3, 'tu': 0, 'cor': -.35, 'cl': -.15, 'clL': -.15, 'fl': .25, 'flL': .25, 'pic': .35, 'glo': .3, 'xyl': .35, 'mar': .25, 'bas': 0, 'piz': -.3, 'vnL': -.25, 'hp': .4}
def play(m, w):
    q = SCORES[m['id']]; bpm, M = m['bpm'], m['mesure']; bt = 60 / bpm; bars = len(m['piste']); L = int((bars * M * bt + 2.6) * SR); o, wet, side = np.zeros((2, L)), np.zeros((2, L)), np.ones(L)
    def put(y, at, g, pan=0, rev=.25, a=0):
        i = int(round((at * bt - a) * SR)); 
        if i < 0: y = y[-i:]; i = 0
        y = y[:max(0, L - i)] * g; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        for c, k in ((0, l), (1, r)): o[c, i:i + len(y)] += y * k; wet[c, i:i + len(y)] += y * k * rev
    def N(k, n, at, d, g, rel=.08, rev=.3): y, a = note(k, n, d * bt, rel); put(y, at, g, PAN.get(k, 0), rev, a)
    def D(k, at, g, pan=0, r=1, d=2.5, rev=.2): y, a = hit(k, d, r); put(y, at, g, pan, rev, a)
    def lead(k, n, at, d, g):
        if k in ('vnL',): N(k, n, at, d * .95, g * .9, .12)
        elif d >= 1 and k + 'L' in BANKS: N(k + 'L', n, at, d * .9, g * .8, .1)
        else: N(k, n, at, min(d, .9), g)
    line = ''.join(m['piste']); T = {p: q[p].split(' | ') for p in 'AB'}; C = {'A': q['ca'].split(), 'B': q['cb'].split()}; flying = lambda t: any(f['x0'] <= t < f['x1'] for f in w['flies']); st = q['style']; ch_at = {}; tune = {}
    for b in range(bars):
        t0 = b * M; body = 0 < b < bars - 1; s = (b - 1) // 8 if body else 0; s = min(s, len(q['forme']) - 1); k8 = (b - 1) % 8; part = q['forme'][s]; c = C[part][k8] if body else C['A'][-1]; root, pcs = chord(c); ch_at[b] = (root, pcs)
        en = [.55, .8, .75, 1, .9, 1][s] if body else .6; fly = flying(t0 + M / 2); empty = set(m['piste'][b]) <= {'.', '*'} and b not in (0, bars - 1); mid = [near([p], 60) for p in pcs]; low = near([root], 36); fifth = near([root + 7], 33)
        if b == bars - 1:                          # accord final
            for n in mid: N('tb', n - 0, t0, 1, .4); N('tp', n + 12, t0, 1, .35)
            D('clash', t0, .5); D('gc2', t0, .9); D('tim', t0, .7); N('tu', low, t0, 1.5, .9); [N('glo', n + 24, t0 + i * .125, 2, .25) for i, n in enumerate(mid)]; continue
        if b == 0:                                 # levée : la mesure se compte
            for i in range(M): D('clic', t0 + i, .5); D('gc', t0 + i, .35 + .1 * i)
            for i in range(4): D('ccp', t0 + M - 1 + i / 4, .2 + .1 * i, .1)
            D('monte', t0 + M - 2.4 / bt / 1, .16) if False else None
            if st in ('electro', 'tutti'): [N('hp', n + 12 * o2, t0 + M - 2 + (i + 3 * o2) / 4, 1, .25) for o2 in range(2) for i, n in enumerate(mid[:3])]
            continue
        p = 0; theme = T[part][k8] if part in T else ''
        for tok in theme.split():                  # le thème
            n, _, d = tok.partition(':'); d = int(d or 1) / 2
            if n != 'r':
                n = midi(n); tune[t0 + p] = n; ld = q['lead'][s]; g = .5 * (1.08 if p % 1 == 0 else .92); lead(ld, n + (12 if ld == 'pic' else 0), t0 + p, d, g * (.55 if ld == 'pic' else 1))
                if en >= .8: lead('cl' if ld != 'cl' else 'fl', n - 12 if ld != 'cl' else n, t0 + p, d, .25)
                if en >= 1: lead('pic', n + 12, t0 + p, min(d, .5), .16); N('xyl', n + 12, t0 + p, .5, .16)
            p += d
        assert abs(p - M) < 1e-6, (m['id'], part, k8, p)
        last = k8 == 7 or empty
        if fly:                                    # en vol : grand orgue et harpe
            for n in mid: put(organ(n, M * bt * .98), t0, .12, -.2, .5); put(organ(n + 12, M * bt * .98), t0, .06, .3, .5)
            put(organ(low, M * bt * .98), t0, .2, 0, .3); arp = mid + [mid[0] + 12] + mid[::-1] + [mid[0] - 12 + 12]
            for i in range(M * 4): N('hp', arp[i % len(arp)] + 12, t0 + i / 4, .6, .26, rev=.5)
        if st == 'marche':
            for i in (0, 2): N('tu', low if i == 0 else fifth, t0 + i, .55, .95, rev=.15); D('gc', t0 + i, .8)
            for i in (1, 3): [N('cor', n, t0 + i, .3, .22) for n in mid]; D('etouf', t0 + i, .13 * en, .3, d=.3)
            if en > .7: [N('tb', n - 12, t0 + i + .5, .25, .14) for i in range(4) for n in mid[:2]]
            pat = [1, 0, .4, .4, 1, 0, .4, 0, 1, 0, .4, .4, 1, .5, .6, .7] if not last else [1, .4, .5, .5, 1, .4, .5, .5, 1, .6, .7, .7, 1, .8, .9, 1]
            for i, v in enumerate(pat):
                if v: D('cc' if v > .9 else 'ccp', t0 + i / 4, .3 * v * (.6 + .5 * en), .12, d=.25)
        elif st == 'ska':
            for i, n in enumerate((low, near([pcs[1]], low + 3), fifth + (0 if fifth > low else 12), near([pcs[1]], low + 3))): N('bas', n, t0 + i, .8, .95, rev=.08); N('tu', n, t0 + i, .4, .35, rev=.1)
            for i in range(4): [N('cor', n, t0 + i + .5, .2, .2, .05) for n in mid]; [N('piz', n + 12, t0 + i + .5, .3, .2) for n in mid]; D('mara', t0 + i, .25, -.4); D('mara2', t0 + i + .5, .35, -.4); D('gc', t0 + i, .55 if i % 2 == 0 else .3)
            for i in (1, 3): D('rim', t0 + i, .33, .1, d=.3)
            if last: [D('cc', t0 + 2 + i / 4, .2 + .025 * i, .1, d=.3) for i in range(8)]
        elif st == 'cumbia':
            for x, n in ((0, low), (2, fifth), (3, near([pcs[1]], fifth))): N('bas', n, t0 + x, .9, 1.05, rev=.08)
            for i in range(4):
                D('gui', t0 + i, .2, .4, 1.25, .28) if i % 2 == 0 else D('guis', t0 + i, .24, .4); D('guis', t0 + i + .5, .2, .4); D('gc', t0 + i, .5 if i % 2 == 0 else .25); [N('mar', n + (12 if i % 2 else 0), t0 + i + .5, .4, .28) for n in mid]
            for x, h in ((1, 'con'), (1.5, 'con2'), (3, 'con'), (3.5, 'con2'), (2.75, 'bon')): D(h, t0 + x, .36, -.35, d=.4)
            for i in range(4): D('cow', t0 + i, .13 * en, .25, d=.2)
            if last: [D('bon' if i % 2 else 'bon2', t0 + 2 + i / 4, .28 + .03 * i, -.2, d=.3) for i in range(8)]
        elif st == 'valse':
            N('bas', low, t0, 1.2, 1.05, rev=.1); D('gc', t0, .6)
            for i in (1, 2): [N('piz', n, t0 + i, .5, .34) for n in mid]; D('tamb', t0 + i, .16 * en, .3, d=.2); en > .7 and [N('cor', n, t0 + i, .3, .13) for n in mid]
            D('tri', t0, .14, .5, d=1)
            if en >= .9: N('tu', low, t0, .8, .5); [N('hp', n + 12, t0 + i / 2, .8, .22) for i, n in enumerate([mid[0], mid[1], mid[2], mid[0] + 12, mid[2], mid[1]])]
            if last: [D('ccp', t0 + 1 + i / 4, .15 + .03 * i, .1, d=.2) for i in range(8)]
        else:
            fast = st == 'tutti'
            for i in range(4):
                if not (fly and i % 2): put(kick(), t0 + i, .8, 0, .02); j = int((t0 + i) * bt * SR); n = int(.2 * SR); side[j:j + n] = np.minimum(side[j:j + n], np.linspace(.45, 1, len(side[j:j + n])))
                if i % 2: D('cc2', t0 + i, .32, .05, d=.35); D('etouf', t0 + i, .1, .3, d=.2)
                D('tambu', t0 + i + .5, .2 * en, .4, d=.2); D('mara', t0 + i + .25, .16, -.4); D('mara', t0 + i + .75, .16, -.4)
                if not fly: put(saw(low + (12 if i % 2 else 0), .42 * bt), t0 + i + .5, .26, 0, .05); put(saw(low, .22 * bt), t0 + i + .25, .16, 0, .05); [N('tb', n - 12, t0 + i + .5, .22, .16) for n in mid] if en > .7 else None
            N('tu', low, t0, .5, .7); N('tu', low, t0 + 2.5, .4, .6)
            if fast: [N('piz', mid[i % len(mid)] + 12, t0 + i / 4, .2, .2) for i in range(16)]; [D('ago' if x % 1 else 'ago2', t0 + x, .12, .35, d=.3) for x in (0, .75, 1.5, 2.5, 3.25)]
            if last: [D('cc', t0 + 2 + i / 4, .16 + .035 * i, .1, d=.3) for i in range(8)]
        if k8 == 0: D('clash', t0, .3, .2)
        if empty: D('tim', t0 + M - 1, .5); D('tim2', t0 + M - .5, .5)
    # Les accents : ce que fait le tambour, l'orchestre le souligne
    for c in w['cues']:
        t, k = c['t'], c['k']; root, pcs = ch_at[int(t // M)]; around = [v for x, v in tune.items() if abs(x - t) < .3]; top = near(pcs, around[0] if around else 74)
        if k == 'saut':
            g = .2 if flying(t) else .3
            for n in (top, near(pcs, top - 4), near(pcs, top - 8)): N('tp', n, t, .28, g * .8, .06)
            N('tb', near(pcs, 55), t, .28, g, .06); D('cc', t, .3, .1, d=.3); D('etouf', t, .16, .25, d=.35)
        elif k == 'cloche': [N('glo', near(pcs, n), t + e, 2, .5 - e * 1.5, rev=.5) for n, e in ((91, 0), (96, .06))]; D('tri', t, .22, .4, d=1.5)
        elif k == 'peau': D('tim', t, 1.1); D('tim2', t, .7); D('gc2', t, .7); [N('hp', near(pcs, 60 + i * 4), t + .1 + i * .07, 1, .3, rev=.5) for i in range(9)]
        elif k == 'porte': D('arbre', t, .3, .3, d=2); D('clash', t, .28); D('flex', t, .1, -.3, d=.8)
        elif k == 'vol': D('clash', t, .4); [N('hp', near(pcs, 55 + i * 3), t - .75 + i * .06, 1, .3, rev=.5) for i in range(12)]
    for s in w['stars']: [N('glo', near(ch_at[int(s['x'] // M)][1], 88 + i * 4), s['x'] + i * .125, 1.5, .13, rev=.6) for i in range(3)]
    n = L + len(ROOM[0]); wet = np.array([np.fft.irfft(np.fft.rfft(wet[c], n) * np.fft.rfft(ROOM[c], n), n)[:L] for c in (0, 1)]) * 1.1
    x = np.array([band(o[c] * side + wet[c], 32) for c in (0, 1)]); e = np.sqrt(np.convolve((x ** 2).mean(0), np.ones(2205) / 2205, 'same')); gain = 1 / (1 + (e / np.percentile(e, 90)) ** 2 * .5); x *= gain
    x = x / np.percentile(np.abs(x), 99.7) * .8; x = np.tanh(x * 1.05) * .88; x[:, -int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR)); return x
MARK = np.zeros(int(.1 * SR)); MARK[:40] = .9; HEAD = np.zeros(int(.1 * SR))    # une impulsion repère donne le début exact, quel que soit le décodeur
def write(name, x, rate):
    x = np.atleast_2d(x); x = np.concatenate([np.repeat([np.concatenate([HEAD, MARK])], len(x), 0), x], 1)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(len(x)), '-i', '-', '-b:a', rate, '-metadata', 'title=Saute-Mesure', str(HERE / f'sounds/{name}.mp3')], input=x.T.astype('f4').tobytes(), check=True)

def sfx(f, d=3, r=1, g=1, at=0): x = read(SFX / f'{f}.mp3'); x = np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)[:int(d * SR)]; k = max(1, len(x) // 3); x[-k:] *= np.linspace(1, 0, k); return at, g, x
def vs(k, d=2, r=1, g=1, at=0): return at, g, hit(k, d, r)[0]
def nt(k, m, d, g=1, at=0): return at, g, note(k, m, d)[0]
def mix(*L, peak=.85): o = np.zeros(max(int(a * SR) + len(x) for a, _, x in L)); [o.__setitem__(slice(int(a * SR), int(a * SR) + len(x)), o[int(a * SR):int(a * SR) + len(x)] + g * x) for a, g, x in L]; return o / np.abs(o).max() * peak
def effects():
    OG, IM = 'opengameart/', 'impact-sounds/'; B = {
     'saut': mix(vs('bon', .16, 1.1, .7), vs('ccp', .12, 1.2, .4)), 'pose': mix(vs('bon2', .16, .9, .8), sfx(IM + 'impactWood_light_001', .1, 1, .4)),
     'pile': mix(nt('glo', 91, .5, .8), vs('trim', .2, 1, .3)), 'cloche': mix(nt('glo', 96, 1, 1), nt('glo', 103, .8, .5, .05), vs('tri', .8, 1.2, .3)),
     'peau': mix(vs('tim', .9, 1.2, 1), sfx(OG + 'spring-2', .5, 1.2, .35)), 'porte': mix(vs('arbre', 1.2, 1.2, 1), sfx(OG + 'whoosh-3', .7, 1.2, .5)),
     'note': mix(*[nt('glo', m, .9, .8, i * .06) for i, m in enumerate((84, 88, 91, 96))]), 'surgit': mix(sfx('rpg-audio/bookFlip2', .3, 1.2, .7), sfx(OG + 'pop-3', .15, 1.1, .5, .06)),
     'crac': mix(vs('fouet', .4, .9, .9), vs('etouf', .8, .8, .7), sfx(IM + 'impactWood_heavy_001', .5, .9, .9), nt('tu', 34, .5, .7, .06), sfx(IM + 'impactPlank_medium_003', .4, 1, .5, .12), sfx(OG + 'spring-2', .7, .8, .35, .1)),
     'clic': mix(vs('clic', .12, 1.2, 1)), 'page': mix(vs('mara', .15, 1, .8), sfx(OG + 'whoosh-1', .25, 1.4, .5)), 'non': mix(nt('tu', 41, .12, 1), nt('tu', 38, .2, 1, .13)), 'reprise': mix(*[vs('clic', .1, 1.3, .8, i * .09) for i in range(3)]),
     'gagne': mix(*[nt('tp', m, d, .5, a) for a, d, ms in ((0, .1, (67, 72, 76)), (.14, .1, (67, 72, 76)), (.28, .1, (67, 72, 76)), (.42, .9, (72, 76, 79))) for m in ms], vs('clash', 2.4, 1, .6, .42), vs('gc2', 1, 1, .8, .42), *[nt('glo', m, 1.4, .5, .5 + i * .07) for i, m in enumerate((84, 88, 91, 96, 100))], sfx(OG + 'applause-1', 3.2, 1, .45, .5)),
     'tenue': mix(sfx(OG + 'zipper-1', .3, 1.3, .6), *[nt('xyl', m, .4, .7, .15 + i * .07) for i, m in enumerate((72, 76, 79, 84))])}
    pos, idx, out = 0, {}, []
    for k, x in B.items(): idx[k] = [round(pos, 4), round(len(x) / SR, 4)]; out += [x, np.zeros(int(.06 * SR))]; pos += (len(x) + int(.06 * SR)) / SR
    write('effets', np.concatenate(out), '80k'); (HERE / 'js/sons.js').write_text('// Écrit par tools/sons.py : place et durée (s) de chaque bruitage dans sounds/effets.mp3, après le repère.\nexport const SONS = ' + json.dumps(idx) + ';\n')

data = json.loads(subprocess.run(['node', '--input-type=module', '-e', f"import {{ MORCEAUX }} from '{HERE}/js/morceaux.js'; import {{ build }} from '{HERE}/js/regles.js'; console.log(JSON.stringify(MORCEAUX.map(m => ({{ ...m, w: build(m) }}))));"], capture_output=True, check=True, text=True).stdout)
want = sys.argv[3:]
for m in data:
    if not want or m['id'] in want: x = play(m, m['w']); write(m['id'], x, '96k'); print(m['id'], round(x.shape[1] / SR, 1), 's')
if not want or 'effets' in want: effects()
