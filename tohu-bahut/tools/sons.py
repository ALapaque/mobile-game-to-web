# Fabrique sounds/*.mp3 et js/banque.js. Enregistrements CC0 (voir sounds/CREDITS.md) ; les trois voix sont synthétisées ici.
# python3 tools/sons.py <VCSL> <VSCO-2-CE>     (demande numpy, scipy, ffmpeg et node)
import subprocess, sys, pathlib, re, json, numpy as np
from scipy.signal import butter, sosfilt
VC, VS, HERE, SR = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), pathlib.Path(__file__).parent.parent, 44100
DEB = json.loads(subprocess.run(['node', HERE / 'tools/verifier.mjs', 'notes'], capture_output=True, check=True, text=True).stdout)
DEB = {k: {int(m): d for m, d in v.items()} for k, v in DEB.items()}
rng = np.random.default_rng(4)
def read(p, seuil=.02):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, 'f4').astype(float); return x[max(0, np.argmax(np.abs(x) > seuil * np.abs(x).max()) - 40):]
NOTE = dict(zip(['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], range(12)))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def f0(x, nom, bois):  # hauteur réelle : le nom du fichier donne la note, pas toujours l'octave
    a = x[int(.08 * SR):int(.08 * SR) + 32768]; s = np.abs(np.fft.rfft(a * np.hanning(len(a)), 1 << 18)); f = np.fft.rfftfreq(1 << 18, 1 / SR); best = (0, 0)
    pic = lambda h: s[(f > h * .97) & (f < h * 1.03)].max(initial=0)
    for o in (0, 12, 24):
        h = hz(nom + o); sc = pic(h) if bois else sum(pic(h * k) / k ** .5 for k in (1, 2, 3, 4)) - .9 * sum(pic(h * k) for k in (.5, 1.5))
        if sc > best[0]: w = (f > h * .97) & (f < h * 1.03); best = (sc, 69 + 12 * np.log2(f[w][s[w].argmax()] / 440))
    return best[1]
def passe(x, lo=None, hi=None): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos') if lo and hi else butter(2, lo or hi, 'high' if lo else 'low', fs=SR, output='sos'), x)
def sat(x, g): x = x / np.abs(x).max(); return np.tanh(x * g) / np.tanh(g)   # un peu de grain : les graves s'entendent sur un téléphone
def banque(dossier, motif, bois=False, ecart=0):
    b = []
    for p in sorted(dossier.rglob('*.wav')):
        q = re.search(motif, str(p.relative_to(dossier)))
        if q: x = read(p); b.append((f0(x, NOTE[q[1]] + 12 * (int(q[2]) + 1), bois), x, p.name))
    b.sort(key=lambda q: q[0]); print(motif, ' '.join(f'{q[0]:.2f}' for q in b)); return b
def choisir(b, notes, saut=2.6):  # le moins d'échantillons possible, chacun à moins de `saut` demi-tons
    out = []
    for m, d in sorted(notes.items()):
        near = [q for q in out if abs(q[0] - m) <= saut]
        if not near: ok = [q for q in b if q[0] - m <= saut and q[0] >= m - .6] or [min(b, key=lambda q: abs(q[0] - m))]; out.append(max(ok, key=lambda q: q[0]) if ok else None)
    r = []
    for h, x, n in out:
        L = max([d * 2 ** ((m - h) / 12) for m, d in notes.items() if abs(m - h) == min(abs(m - q[0]) for q in out)] or [.3]) + .25; r.append((h, x, L))
    return r
# ---- voix : une source riche en harmoniques, filtrée par les résonances de la bouche
def voix(m, d, forme, n=1, vib=.18, att=.03, sexe=1.0, souffle=.004):
    t = np.arange(int(d * SR)) / SR; y = np.zeros(len(t))
    for v in range(n):
        ph, rate = rng.uniform(0, 6.28), rng.uniform(4.9, 5.7); cents = (0 if n == 1 else (v - (n - 1) / 2) * .11)
        mv = m + cents + vib * np.clip((t - .18) / .3, 0, 1) * np.sin(2 * np.pi * rate * t + ph) - .7 * np.exp(-t / .022) + .03 * np.sin(2 * np.pi * 1.1 * t + ph)
        F = hz(mv); phase = 2 * np.pi * np.cumsum(F) / SR + ph; k = 1
        while hz(m) * k < 9000:
            fk = F * k; g = np.zeros(len(t))
            for (f, a, bw) in forme(t): g += a / (1 + ((fk - f * sexe) / (bw * .5)) ** 2)
            y += g * k ** -.55 * np.sin(phase * k + k * k * .3); k += 1
    y += souffle * np.abs(y).max() * 6 * passe(rng.standard_normal(len(t)), 2500, 7000)
    return y * np.clip(t / att, 0, 1) ** .7
mel = lambda a, b, u: a + (b - a) * u
A = [(820, 1, 110), (1220, .6, 130), (2900, .22, 200), (3900, .12, 260)]; OU = [(370, 1, 90), (820, .4, 110), (2700, .09, 200), (3600, .05, 260)]; D = [(300, .8, 90), (1750, .35, 160), (2800, .2, 220), (3700, .08, 260)]
O = [(480, 1, 90), (860, .7, 110), (2500, .14, 200), (3100, .1, 240)]; M = [(240, .7, 90), (950, .06, 160), (2200, .03, 220), (3000, .01, 260)]
def glisse(a, b, t0, tau): return lambda t: [tuple(mel(p, q, np.clip((t - t0) / tau, 0, 1)) for p, q in zip(x, y)) for x, y in zip(a, b)]
def dou(m, d): y = voix(m, d, glisse(D, OU, .012, .06), 1, .1, .008); b = passe(rng.standard_normal(len(y)), 2500, 6500) * np.exp(-np.arange(len(y)) / SR / .006); return y / np.abs(y).max() + .12 * b
def bom(m, d):
    def f(t): o, u = np.clip((t - .015) / .05, 0, 1), np.clip((t - .2) / .12, 0, 1); return [tuple(mel(mel(q, p, o), q, u) for p, q in zip(x, y)) for x, y in zip(O, M)]
    y = voix(m, d, f, 1, .06, .012, .92, .002); return sat(y, 1.4) * np.exp(-np.arange(len(y)) / SR / .75)
def aah(m, d): return voix(m, d, lambda t: A, 3, .2, .16, 1, .006)
# ---- les seize objets
def coup(d, m, L, hi=None): x = read(next(d.rglob(m))); x = x[:int(L * SR)].copy(); x /= np.abs(x).max(); x *= np.minimum(1, (len(x) - np.arange(len(x))) / (.35 * len(x))); return x
G = {}
k1, k2 = coup(VC, 'BDrumNew_hit_v5_rr1_Sum.wav', .5), coup(VC, 'bdrum_muted_ff_rr1.wav', .4); n = min(len(k1), len(k2)); tk = np.arange(n) / SR
G['valise'] = [(0, sat(k1[:n] * .7 + k2[:n] * .6 + .5 * np.sin(2 * np.pi * (62 * tk + 5 * (1 - np.exp(-tk / .03)))) * np.exp(-tk / .12), 2.2) * np.exp(-tk / .16), .5)]
G['seau'] = [(0, coup(VC, 'Snare3M_HitSN_v4_rr1_Mid.wav', .32), .32)]
G['reveil'] = [(0, passe(coup(VC, 'HiHat_HitC_v3_rr1_Mid.wav', .14), 350), .14), (1, passe(coup(VC, 'HiHat_HitO_rr1_Mid.wav', .45), 350), .45)]
c = [coup(VC, f'Clap_rr{i}.wav', .3) for i in (1, 2, 3)]; n = min(map(len, c)); G['livre'] = [(0, sum(q[:n] for q in c), .3)]
bk = lambda k, b, **o: G.__setitem__(k, choisir(b, DEB[k], **o))
bk('bonbonne', [(h, sat(x, 1.5), n) for h, x, n in banque(VS, r'BKCtbss_Pizz_([A-G]#?)(\d)')])
bk('machine', banque(VC, r'Marimba_hit_Outrigger_([A-G]#?)(\d)_med', True))
bk('radio', banque(VC, r'Super64/Sustains/Normal/.*_([A-G]#?)(\d)\.wav'))
bk('lampe', banque(VC, r'EWHarp_Normal_([A-G]#?)(\d)_v3'))
bk('theiere', banque(VC, r'Alto Recorder/SusVib/.*_([A-G]#?)(\d)_', True))
bk('arrosoir', banque(VS, r'Trumpet_stac_([A-G]#?)(\d)_v2')); 
bk('gramophone', banque(VC, r'BrettTenor_Vib_Main_([A-G]#?)(\d)'))
bk('boule', banque(VC, r'glock_medium_([A-G]#?)(\d)', True))
bk('coucou', banque(VC, r'StdOcarina_Sus_([A-G]#?)(\d)\.', True))
def chante(k, f, pas=3):
    ms, r = sorted(DEB[k]), []; m = ms[0] + 1
    while m - 1 <= ms[-1]:
        L = max([d * 2 ** ((q - m) / 12) for q, d in DEB[k].items() if abs(q - m) <= 1.5] or [0])
        if L: r.append((m, f(m, L + .3), L + .3))
        m += pas
    G[k] = r
chante('poupee', dou); chante('portrait', aah); chante('nain', bom)
# ---- niveaux, assemblage. Un clic au début du fichier donne l'instant zéro : chaque navigateur décale le mp3 à sa façon.
def aigu(x): return passe(passe(x, 250), None, 9000)
CIBLE = dict(valise=.30, seau=.13, reveil=.07, livre=.10, bonbonne=.095, machine=.10, radio=.1, lampe=.10, theiere=.085, arrosoir=.105, gramophone=.105, boule=.055, poupee=.115, portrait=.055, nain=.12, coucou=.115)
js = '// Écrit par tools/sons.py. Pour chaque objet : volume, puis [hauteur réelle, début (s), durée (s)] de chaque échantillon après le clic.\nexport const BANQUE = {\n'
for k, L in G.items():
    parts, at, mk = [np.zeros(int(.3 * SR))], .3, []
    parts[0][int(.05 * SR)] = 1; parts[0][int(.05 * SR) + 1] = -1
    for h, x, d in L:
        x = x[:int(d * SR)].copy(); f = min(len(x), int(.06 * SR)); x[-f:] *= np.linspace(1, 0, f); e = (x if k == 'valise' else aigu(x))[:int(.35 * SR)]; x *= .16 / np.sqrt((e ** 2).mean())
        mk.append([round(float(h), 2), round(at - .05, 4), round(len(x) / SR, 3)]); parts += [x, np.zeros(int(.08 * SR))]; at += len(x) / SR + int(.08 * SR) / SR
    y = np.concatenate(parts); p = np.abs(y[int(.1 * SR):]).max(); q = .85 / p; y[int(.1 * SR):] *= q; y[:int(.1 * SR)] *= .95
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', HERE / f'sounds/{k}.mp3'], input=y.astype('f4').tobytes(), check=True)
    js += f'  {k}: {json.dumps([round(CIBLE[k] / .16 / q, 3), mk])},\n'; print(k, len(L), 'éch.', round(len(y) / SR, 1), 's')
(HERE / 'js/banque.js').write_text(js + '};\n')
