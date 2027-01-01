"""Enregistre la voix des leçons : lecons/<id>.js devient voix/<id>.bin.

  python3 bonne-ecole/tools/voix.py <modèle> <whisper> [matière ou début d'identifiant…]

Demande : pip install voxcpm sherpa-onnx onnxruntime numpy num2words, ffmpeg, node, et les deux modèles décrits en haut de entre-chien-et-loup/tools/voix.py.
tools/timbre-fr.flac, timbre-en.flac et timbre-es.flac donnent les voix (créées de toutes pièces, elles n'imitent personne).
Chaque morceau est réécouté par whisper ; un mot seul mal compris n'est pas gardé, la voix du téléphone le dira. Seuls les textes changés sont refaits.
Sans enregistrement, la leçon marche quand même : le téléphone la lit avec sa propre voix.
Format du .bin : longueur de l'index (4 octets), index JSON { empreinte: [début, longueur] }, puis les mp3 bout à bout.
"""
import json, os, re, struct, subprocess, sys, time, unicodedata
import numpy as np, sherpa_onnx as s, torch
from num2words import num2words
if not hasattr(torch.jit, 'script'): torch.jit.script = lambda f, *a, **k: f
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELE, WHISPER, *FILTRE = sys.argv[1:]
SR, DEBIT = 48000, '40k'
TON = {'fr': 'professeure chaleureuse, claire et posée', 'en': 'clear, slow and friendly teacher, British accent', 'es': 'profesora clara, pausada y amable, acento de España'}
TEXTES = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"""
import {{ MATIERES, CLASSES, lecons }} from '{ICI}/programme/index.js'; import {{ morceaux }} from '{ICI}/js/voix.js';
const filtre = {json.dumps(FILTRE)}, r = {{}};
for (const M of MATIERES) for (const c of CLASSES) for (const l of lecons(M, c)) {{
  if (filtre.length && !filtre.some(f => l.id.startsWith(f))) continue;
  const D = (await import(`{ICI}/lecons/${{l.id}}.js`)).default, o = r[l.id] = {{}}, met = (t, L) => {{ for (const m of morceaux(t, L || M.langue)) o[m.k] = [m.l, m.t]; }};
  const mots = (t, L) => {{ for (const m of String(t || '').matchAll(/\\[\\[(.+?)\\]\\]/g)) met(`[[${{m[1]}}]]`, L); for (const m of String(t || '').matchAll(/class="mot" lang="(\\w+)">(.+?)<\\/span>/g)) met(`[[${{m[2]}}]]`, m[1]); }};
  for (const p of D.tuto) {{ met(p.dit || p.texte); mots(p.texte); mots(p.schema); }}
  D.retenir.forEach(t => mots(t)); for (const x of D.exos) if (typeof x === 'object') {{ if (x.ecoute) met(`[[${{x.ecoute}}]]`, x.langue); mots(x.explique, x.langue); }}
}}
process.stdout.write(JSON.stringify(r), () => process.exit(0));"""]))

def deja(id, o):
    F = f'{ICI}/voix/{id}.bin'
    if not os.path.exists(F): return {}
    b = open(F, 'rb').read(); n = struct.unpack('>I', b[:4])[0]; return {k: b[4 + n + d:4 + n + d + t] for k, (d, t) in json.loads(b[4:4 + n]).items() if k in o}
if os.environ.get('LOT'):   # LOT=3/40 : la troisième part sur quarante de ce qui reste à dire, pour enregistrer sur plusieurs machines (.github/workflows/voix.yml)
    i, n = map(int, os.environ['LOT'].split('/')); parts = [[0, []] for _ in range(n)]; reste = {id: sum(len(t) + 15 for k, (l, t) in o.items() if k not in g) for id, o in TEXTES.items() for g in [deja(id, o)]}
    for id in sorted((x for x in reste if reste[x]), key=lambda x: (-reste[x], x)): p = min(parts, key=lambda p: p[0]); p[0] += reste[id]; p[1].append(id)
    TEXTES = {id: TEXTES[id] for id in parts[i - 1][1]}; print(f'{len(TEXTES)} leçons, {parts[i - 1][0]} signes', flush=True)


def mots(t): return ''.join(re.findall('[a-z0-9]+', ''.join(c for c in unicodedata.normalize('NFD', t.lower()) if not unicodedata.combining(c))))
def lettres(t, l):
    """Whisper écrit « -2 » ou « 2e » ce que la voix dit en lettres : on remet les mots avant de comparer."""
    t = re.sub(r'[-−](?=\d)', {'fr': 'moins ', 'en': 'minus ', 'es': 'menos '}[l], re.sub(r'(?<=\d)[ \u202f](?=\d{3})', '', t)); t = re.sub(r'\b(\d+)(?:e|ème)\b', lambda m: num2words(int(m[1]), lang=l, to='ordinal'), t)
    return re.sub(r'\d+', lambda m: num2words(int(m[0]), lang=l), t)
def ecart(a, b, l):
    a, b = mots(lettres(a, l)), mots(lettres(b, l)); p = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        q = [i]
        for j, y in enumerate(b, 1): q.append(min(p[j] + 1, q[-1] + 1, p[j - 1] + (x != y)))
        p = q
    return p[-1] / max(1, len(a))


def charge():
    global V, R
    from voxcpm import VoxCPM
    torch.set_num_threads(os.cpu_count()); V = VoxCPM.from_pretrained(MODELE, load_denoiser=False, optimize=False, device='cpu'); w = WHISPER + '/small-'
    if os.path.exists(MODELE + '/dit.onnx'):   # facultatif, trois fois plus rapide : voir entre-chien-et-loup/tools/voix.py
        import onnxruntime as o; so = o.SessionOptions(); so.intra_op_num_threads = os.cpu_count(); S = o.InferenceSession(MODELE + '/dit.onnx', so); noms = {i.name for i in S.get_inputs()}
        V.tts_model.feat_decoder.estimator.forward = lambda *a: torch.from_numpy(S.run(None, {n: v.numpy() for n, v in zip(['x', 'mu', 't', 'cond', 'dt'], a) if n in noms})[0])
        for q in V.tts_model.feat_decoder.estimator.parameters(): q.data = q.data.new_empty(0)      # ses poids ne servent plus : de la mémoire rendue
    R = {l: s.OfflineRecognizer.from_whisper(encoder=w + 'encoder.int8.onnx', decoder=w + 'decoder.int8.onnx', tokens=w + 'tokens.txt', language=l, num_threads=4) for l in {m[0] for o in TEXTES.values() for m in o.values()}}


def entend(x, l):
    x = np.concatenate([np.zeros(12000, np.float32), x, np.zeros(24000, np.float32)])
    y = np.interp(np.arange(0, len(x), SR / 16000), np.arange(len(x)), np.convolve(x, np.ones(3) / 3, 'same')).astype(np.float32); st = R[l].create_stream(); st.set_option('max_tokens_per_second', '25'); st.accept_waveform(16000, y); R[l].decode_stream(st); return st.result.text.strip()
def bords(x):
    f = np.flatnonzero(np.abs(x) > .012); return x[max(0, f[0] - int(.04 * SR)):f[-1] + int(.12 * SR)] if len(f) else x[:0]


def bouts(t):
    """Des groupes de phrases de moins de 160 signes : la voix reste stable."""
    r = ['']
    for p in re.findall(r'[^.!?]+[.!?]*\s*', t):
        if r[-1] and len(r[-1]) + len(p) > 160: r.append('')
        r[-1] += p
    return [p.strip() for p in r if p.strip()]
def dit(l, t):
    mieux = None
    for essai in range(4):
        torch.manual_seed(7 + essai); d = re.sub(r'^(?![-−]\d)[^\w«¿¡(]+', '', t).replace('’', "'"); d += '' if re.search(r'[.!?:,]$', d) else '.'
        x = bords(np.asarray(V.generate(text=f'({TON[l]}){d}', reference_wav_path=f'{ICI}/tools/timbre-{l}.flac', cfg_value=2.0, inference_timesteps=10, max_len=60 + len(d) * 2), dtype=np.float32))
        if not len(x): continue
        lu = entend(x, l); e = ecart(t, lu, l) + max(0, len(x) / SR / (len(t) * .1 + 1.2) - 1)   # une fin qui traîne compte comme une faute
        if mieux is None or e < mieux[0]: mieux = (e, x, lu)
        if e < (.05, .1, .15, 9)[essai]: break
    return mieux
def mp3(x):
    x = x / max(1e-6, np.sqrt((x[np.abs(x) > .02] ** 2).mean())) * .13; x = np.tanh(x * 1.1) / 1.1
    n = int(.012 * SR); x[:n] *= np.linspace(0, 1, n); x[-4 * n:] *= np.linspace(1, 0, 4 * n)
    return subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '24000', '-b:a', DEBIT, '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=x.astype('<f4').tobytes(), capture_output=True, check=True).stdout


def ecrit(F, garde):
    d, index = 0, {}
    for k, m in garde.items(): index[k] = [d, len(m)]; d += len(m)
    j = json.dumps(index, separators=(',', ':')).encode(); os.makedirs(os.path.dirname(F), exist_ok=True); open(F, 'wb').write(struct.pack('>I', len(j)) + j + b''.join(garde.values()))


if __name__ == '__main__':
    charge(); t0 = time.time(); total = 0
    for id, o in TEXTES.items():
        F = f'{ICI}/voix/{id}.bin'; garde = deja(id, o)
        for k, (l, t) in o.items():
            if k in garde: continue
            xs = []; pire = 0
            for p in bouts(t):
                e, x, lu = dit(l, p); pire = max(pire, e); total += len(x) / SR; xs += [x, np.zeros(int(.35 * SR), np.float32)]
                if e > .12: print(f'  à réécouter {e:.2f} {l} {p}  ->  {lu}', flush=True)
            if pire > .5: print(f'  pas gardé : {t}', flush=True); continue
            garde[k] = mp3(np.concatenate(xs[:-1])); ecrit(F, garde)      # au fur et à mesure : on peut arrêter et reprendre
        print(f'{id} : {len(garde)} sur {len(o)} morceaux, {round(os.path.getsize(F) / 1000)} Ko ; {round(total)} s de voix en {round(time.time() - t0)} s', flush=True)
