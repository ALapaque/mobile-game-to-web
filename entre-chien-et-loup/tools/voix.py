"""Enregistre la voix du narrateur : js/recits.js devient voix/voix.bin (des mp3 bout à bout) et voix/index.json.

  python3 entre-chien-et-loup/tools/voix.py <modèle> [whisper]

Demande : pip install voxcpm soundfile sherpa-onnx numpy, ffmpeg, node, et deux modèles téléchargés :
  modèle  = huggingface.co/openbmb/VoxCPM2 (Apache 2.0). Dans son config.json, « dtype » à float32 et « max_length » à 1024 : cinq fois plus vite sans carte graphique
  whisper = asr-models/sherpa-onnx-whisper-small, dans les releases GitHub de k2-fsa/sherpa-onnx (réécoute chaque phrase : les mal comprises sont redites, puis listées)
tools/timbre.flac donne le timbre, et la consigne entre parenthèses donne le jeu. Seules les phrases changées sont refaites.
Pour un autre jeu : JEU=mauvais-quart-dheure, dont tools/voix.json donne le nom de la voix, les consignes et les prononciations.
LOT=n limite le nombre de passages, REFAIRE="clé clé" en redit certains, SEUL=motif n'en prend que certains.
"""
import hashlib, json, os, re, subprocess, sys, time, unicodedata
import numpy as np, sherpa_onnx as s, soundfile as sf, torch
if not hasattr(torch.jit, 'script'): torch.jit.script = lambda f, *a, **k: f
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if os.environ.get('JEU'): ICI = os.path.join(os.path.dirname(ICI), os.environ['JEU'])
MODELE, WHISPER = (sys.argv[1:] + ['', ''])[:2]
DEBIT, NOM, GRAINE = '40k', 'C', 7        # NOM change quand on change de voix, pour tout redire
# Le jeu : premier motif reconnu dans la clé
JEU = [(r'\.intro\.0', 'voix basse, en confidence, mystérieux'), (r'\.intro\.2', 'presque murmuré, grave, menaçant'), (r'\.intro\.', 'conteur captivant, posé, inquiétant'),
  (r'\.nuits\.', 'à voix basse, inquiétant, suspense'), (r'\.aubes\.', 'conteur, calme, un peu ironique'), (r'\.village\.', 'conteur, soulagé, chaleureux'), (r'\.loups\.', 'conteur, sombre, sourire inquiétant'),
  (r'^(mort|mortAussi|chagrin|tir|chasse)\.', 'triste, grave, retenu'), (r'^(loups?|yeux)\.', 'murmure tendu, plein de suspense'), (r'^(berger|voyante|herboriste|loups?)(Fin)?\.', 'murmure doux et mystérieux'),
  (r'^(vote|temps)\.', 'ferme, solennel'), (r'^estLoup\.', 'frisson, révélation'), (r'^fin', 'conteur, grandiose'), (r'', 'conteur, voix chaude, complice')]
PAQUET = 6                                # les prénoms sont dits par paquets, puis découpés
DIRE = {}                                 # ce que la voix lit de travers : texte affiché -> texte dit
TEXTES, OMBRE, LENT, PAUSE = 'recits', 0, 1, 0                # OMBRE : la même voix, tant de demi-tons plus bas, glissée dessous ; LENT : ralenti sans changer la hauteur ; PAUSE : secondes ajoutées entre deux phrases (demandent pip install librosa)
if os.path.exists(ICI + '/tools/voix.json'): reglage = json.load(open(ICI + '/tools/voix.json')); NOM, TEXTES, JEU, DIRE = (reglage[k] for k in ('nom', 'textes', 'jeu', 'dire')); OMBRE, LENT, PAUSE = (reglage.get(k, d) for k, d in (('ombre', 0), ('lent', 1), ('pause', 0)))
textes = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"import * as M from '{ICI}/js/{TEXTES}.js'; const {{ repliques, propre = t => t }} = M; console.log(JSON.stringify(Object.fromEntries(Object.entries(repliques()).map(([k, t]) => [k, [propre(t), /\\{{/.test(t)]]))))"]))
PEINE = {k: 1 if v[1] else .1 for k, v in textes.items()}; textes = {k: v[0] for k, v in textes.items()}   # une phrase mal séparée ne gêne que si un son doit s'y glisser
SR = 48000

def phrases(t): return [p.strip() for p in re.findall(r'[^.!?…]+[.!?…]+', t)]
def silences(x, mini=.09):
    n = int(SR * .01); e = np.sqrt(np.array([(x[i:i + n] ** 2).mean() for i in range(0, len(x) - n, n)]) + 1e-12); calme = e < max(.004, e.max() * .03); r, i = [], 0
    while i < len(calme):
        j = i
        while j < len(calme) and calme[j]: j += 1
        if (j - i) * .01 >= mini and i > 0 and j < len(calme): r.append((i * .01, j * .01))
        i = max(j, i + 1)
    return r
def coupes(x, ph):
    """Les silences qui séparent les phrases : longs, et près de l'endroit attendu. Rien si la voix n'a pas assez respiré."""
    if len(ph) == 1: return []
    D, tr, n = len(x) / SR, silences(x), len(ph) - 1
    if len(tr) < n: return None
    but = np.cumsum([len(p) for p in ph]) / sum(len(p) for p in ph) * D; cout = lambda a, k: abs(sum(tr[k]) / 2 - but[a]) / D * 4 - min(tr[k][1] - tr[k][0], .8) * 2
    B = [[(cout(0, k), None) for k in range(len(tr))]]
    for a in range(1, n): B.append([min(((B[a - 1][z][0] + cout(a, k), z) for z in range(k)), default=(1e9, None)) for k in range(len(tr))])
    k = min(range(len(tr)), key=lambda z: B[-1][z][0]); r = []
    if B[-1][k][0] > 1e8: return None
    for a in range(n - 1, -1, -1): r.append(tr[k]); k = B[a][k][1]
    return r[::-1]
def mots(t): return ''.join(re.findall('[a-z0-9]+', ''.join(c for c in unicodedata.normalize('NFD', t.lower()) if not unicodedata.combining(c))))
def ecart(a, b):
    a, b = mots(a), mots(b); p = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        q = [i]
        for j, y in enumerate(b, 1): q.append(min(p[j] + 1, q[-1] + 1, p[j - 1] + (x != y)))
        p = q
    return p[-1] / max(1, len(a))

def charge():
    global V, R
    from voxcpm import VoxCPM
    torch.set_num_threads(os.cpu_count()); V = VoxCPM.from_pretrained(MODELE, load_denoiser=False, optimize=False, device='cpu'); w = WHISPER + '/small-'
    if os.path.exists(MODELE + '/dit.onnx'):              # facultatif : le décodeur exporté avec torch.onnx.export, trois fois plus rapide et même résultat
        import onnxruntime as o; so = o.SessionOptions(); so.intra_op_num_threads = os.cpu_count(); S = o.InferenceSession(MODELE + '/dit.onnx', so); noms = {i.name for i in S.get_inputs()}
        V.tts_model.feat_decoder.estimator.forward = lambda *a: torch.from_numpy(S.run(None, {n: v.numpy() for n, v in zip(['x', 'mu', 't', 'cond', 'dt'], a) if n in noms})[0])
        for q in V.tts_model.feat_decoder.estimator.parameters(): q.data = q.data.new_empty(0)      # ses poids ne servent plus : un giga de mémoire rendu
    R = s.OfflineRecognizer.from_whisper(encoder=w + 'encoder.int8.onnx', decoder=w + 'decoder.int8.onnx', tokens=w + 'tokens.txt', language='fr', num_threads=4) if WHISPER else None
def entend(x):
    if not R: return ''
    y = np.interp(np.arange(0, len(x), SR / 16000), np.arange(len(x)), np.convolve(x, np.ones(3) / 3, 'same')).astype(np.float32); st = R.create_stream(); st.set_option('max_tokens_per_second', '25'); st.accept_waveform(16000, y); R.decode_stream(st); return st.result.text.strip()
def bords(x):
    f = np.flatnonzero(np.abs(x) > .012); return x[max(0, f[0] - int(.03 * SR)):f[-1] + int(.12 * SR)] if len(f) else x[:0]
def dit(texte, jeu, essai):
    torch.manual_seed(GRAINE + essai); t = DIRE.get(texte, texte).replace('’', "'")
    return bords(np.asarray(V.generate(text=f'({jeu}){t}', reference_wav_path=ICI + '/tools/timbre.flac', cfg_value=2.0, inference_timesteps=10, max_len=60 + len(t) * 2), dtype=np.float32))
def etire(x, c):
    """Ralentit la réplique et allonge ses silences. Rend aussi les coupes, déplacées d'autant."""
    if LENT != 1: import librosa; x = librosa.effects.time_stretch(x, rate=LENT); c = [t / LENT for t in c]
    if not PAUSE or not c: return x, [round(t, 2) for t in c]
    b = [0, *(int(t * SR) for t in c), len(x)]; bouts = []
    for i, (u, v) in enumerate(zip(b, b[1:])):
        y = x[u:v].copy(); n = min(len(y) // 4, int(.03 * SR))
        if i: y[:n] *= np.linspace(0, 1, n); bouts.append(np.zeros(int(PAUSE * SR), np.float32))
        if i < len(c): y[-n:] *= np.linspace(1, 0, n)
        bouts.append(y)
    return np.concatenate(bouts), [round(t + PAUSE * (i + 1) - .1, 2) for i, t in enumerate(c)]
def mp3(x):
    if OMBRE:
        import librosa
        g = librosa.effects.pitch_shift(x, sr=SR, n_steps=OMBRE); f = np.fft.rfft(g); f *= 1 / (1 + (np.fft.rfftfreq(len(g), 1 / SR) / 1500) ** 4); g = np.fft.irfft(f, len(g)); d = int(.018 * SR); x = (x + .5 * np.concatenate([np.zeros(d), g])[:len(x)]).astype(np.float32)
    x = x / max(1e-6, np.sqrt((x[np.abs(x) > .02] ** 2).mean())) * .13; x = np.tanh(x * 1.1) / 1.1     # même force partout
    n = int(.012 * SR); x[:n] *= np.linspace(0, 1, n); x[-4 * n:] *= np.linspace(1, 0, 4 * n)
    return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '24000', '-b:a', DEBIT, '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=x.astype('<f4').tobytes(), capture_output=True, check=True).stdout

def replique(k):
    """Une réplique : jusqu'à quatre essais, on garde la mieux comprise qui respire entre ses phrases."""
    t, ph, mieux = textes[k], phrases(textes[k]), None; jeu = next(j for m, j in JEU if re.search(m, k))
    for essai in range(4):
        x = dit(t, jeu, essai); c = coupes(x, ph) if len(x) else None
        if not len(x): continue
        lu = entend(x); e = ecart(t, lu) if R else 0; note = e + (PEINE[k] if c is None else 0) + max(0, len(x) / SR / (len(t) * .09 + 1) - 1)
        if mieux is None or note < mieux[0]: mieux = (note, x, c, e, lu)
        print(f'    {k} {essai} {note:.2f} {lu}', flush=True)
        if note < (.13, .2, .3, 9)[essai]: break
    _, x, c, e, lu = mieux; return [(k, x, [round(min(a + .12, (a + b) / 2 + .05), 2) for a, b in c or []], e, lu)]
def paquet(ks):
    """Des prénoms dits à la suite, puis séparés. Ceux qu'on ne reconnaît pas sont rendus au tour suivant, dans un autre ordre."""
    x = dit(' '.join(textes[k] for k in ks), 'grave, posé, avec une longue pause entre chaque prénom', paquet.tour); c = coupes(x, [textes[k] for k in ks]) if len(x) else None; r = []
    if c is None: return r
    b = [0] + [sum(z) / 2 for z in c] + [len(x) / SR]
    for k, u, v in zip(ks, b, b[1:]):
        y = bords(x[int(u * SR):int(v * SR)]); lu = entend(np.concatenate([np.zeros(4000, np.float32), y, np.zeros(8000, np.float32)])) if len(y) else ''; r.append((k, y, [], ecart(textes[k], lu) if len(y) > .2 * SR else 9, lu))
    return r

if __name__ == '__main__':
    F, J = ICI + '/voix/voix.bin', ICI + '/voix/index.json'; garde = {}; h = lambda t: hashlib.sha1(f'{NOM} {t}'.encode()).hexdigest()[:8]
    if os.path.exists(J):
        b = open(F, 'rb').read()
        for k, v in json.load(open(J)).items():
            if k in textes and v[3] == h(textes[k]) and k not in os.environ.get('REFAIRE', '').split(): garde[k] = (b[v[0]:v[0] + v[1]], *v[2:])
    reste = [k for k in textes if k not in garde and re.search(os.environ.get('SEUL', ''), k)]; print(len(garde), 'gardées,', len(reste), 'à dire', flush=True)
    def ecrit():
        o, index, bout = 0, {}, []
        for k in textes:
            if k in garde: m, *d = garde[k]; index[k] = [o, len(m), *d]; o += len(m); bout.append(m)
        open(F, 'wb').write(b''.join(bout)); json.dump(index, open(J, 'w'), separators=(',', ':')); print(len(index), 'répliques,', round(sum(v[2] for v in index.values()) / 60, 1), 'min,', round(o / 1e6, 2), 'Mo', flush=True)
    def range_(l, seuil=9):
        for k, x, c, e, lu in l:
            if e > seuil: continue
            x, c = etire(x, c)
            garde[k] = (mp3(x), round(len(x) / SR, 2), h(textes[k]), *([c] if c else []))
            if e > .12 or (len(phrases(textes[k])) > 1 and not c): print(f'  à réécouter {e:.2f} {k} : {textes[k]}  ->  {lu}  {c}', flush=True)
    charge(); lot = int(os.environ.get('LOT', 10 ** 6)); t0 = time.time(); fait = 0
    for k in [k for k in reste if not k.startswith('n.')]:
        if fait >= lot: break
        range_(replique(k)); fait += 1
        if fait % 3 == 0: print(round(time.time() - t0), 's', fait, end=' '); ecrit()
    noms = [k for k in reste if k.startswith('n.')]; secours = {}
    for paquet.tour in range(5):
        np.random.default_rng(paquet.tour).shuffle(noms)
        for i in range(0, len(noms), PAQUET):
            if fait >= lot: break
            l = paquet(noms[i:i + PAQUET]); range_(l, .26); fait += 1
            for r in l:
                if r[3] < secours.get(r[0], (0, 0, 0, 8))[3]: secours[r[0]] = r
            if fait % 10 == 0: print(round(time.time() - t0), 's', end=' '); ecrit()
        noms = [k for k in noms if k not in garde]
    range_([secours[k] for k in noms if k in secours]); ecrit()
