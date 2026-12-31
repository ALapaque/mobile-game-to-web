"""Enregistre la voix du narrateur : js/recits.js devient voix/voix.bin (des mp3 bout à bout) et voix/index.json.

  python3 entre-chien-et-loup/tools/voix.py [modèle] [whisper]

Demande : pip install sherpa-onnx numpy phonemizer-fork espeakng-loader, ffmpeg, node, et deux archives des releases GitHub de k2-fsa/sherpa-onnx, décompressées :
  modèle  = tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11
  whisper = asr-models/sherpa-onnx-whisper-small  (réécoute chaque phrase : les moins bien comprises sont redites, puis listées)
Seules les phrases changées sont refaites : les autres sont reprises de voix.bin.
"""
import concurrent.futures as cf, hashlib, json, os, re, subprocess, sys, tempfile, unicodedata
import numpy as np, sherpa_onnx as s
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELE, WHISPER = (sys.argv[1:] + ['', ''])[:2]
PAS, DEBIT = 16, '32k'
# Le timbre : { voix du modèle: part }, d'abord pour la couleur de la voix, puis pour son rythme. NOM change quand on change de voix, pour tout redire.
NOM, TIMBRE, RYTHME = 'B', {6: .55, 9: .45}, {6: .4, 9: .6}
VITESSE = {'n': 1.0, 'intro': 1.15, 'defaut': 1.12}
# Ce que la voix lit de travers : texte affiché -> texte dit
DIRE = {'Agathe.': 'Agate.', 'Agnès.': 'Agnesse.', 'Aymeric.': 'Émeric.', 'Esther.': 'Estère.', 'Esteban.': 'Estébane.', 'Éthan.': 'Étane.', 'Inès.': 'Inesse.', 'Jonathan.': 'Jonatan.', 'Hassan.': 'Assane.', 'Mathys.': 'Matisse.', 'Ophélie.': 'Ofélie.', 'Matteo.': 'Matéo.', 'Noah.': 'Noa.', 'Théo.': 'Téo.', 'Sam.': 'Samme.'}
textes = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"import {{ repliques }} from '{ICI}/js/recits.js'; console.log(JSON.stringify(repliques()))"]))

def melange():
    """Écrit le timbre choisi à la place de la voix 0, dans une copie de voice.bin."""
    b = open(MODELE + '/voice.bin', 'rb').read(); n, a1, a2, m, c1, c2 = (int(v) for v in np.frombuffer(b[:48], '<i8')); f = np.frombuffer(b[48:], '<f4').copy()
    for bloc, parts in ((f[:n * a1 * a2].reshape(n, -1), TIMBRE), (f[n * a1 * a2:].reshape(m, -1), RYTHME)): bloc[0] = sum(p * bloc[i] for i, p in parts.items())
    open(VOICE, 'wb').write(b[:48] + f.astype('<f4').tobytes())
VOICE = os.path.join(tempfile.gettempdir(), 'narrateur-voice.bin')

def charge():
    global T, R
    d = MODELE + '/'
    m = s.OfflineTtsModelConfig(num_threads=1, supertonic=s.OfflineTtsSupertonicModelConfig(d + 'duration_predictor.int8.onnx', d + 'text_encoder.int8.onnx', d + 'vector_estimator.int8.onnx', d + 'vocoder.int8.onnx', d + 'tts.json', d + 'unicode_indexer.bin', VOICE))
    T = s.OfflineTts(s.OfflineTtsConfig(model=m))
    w = WHISPER + '/small-'
    R = s.OfflineRecognizer.from_whisper(encoder=w + 'encoder.int8.onnx', decoder=w + 'decoder.int8.onnx', tokens=w + 'tokens.txt', language='fr', num_threads=1) if WHISPER else None

def mots(t):
    t = ''.join(c for c in unicodedata.normalize('NFD', t.lower()) if not unicodedata.combining(c))
    return re.findall('[a-z0-9]+', t)
def son(t):
    global B
    if 'B' not in globals():
        import espeakng_loader as l; from phonemizer.backend import EspeakBackend; from phonemizer.backend.espeak.wrapper import EspeakWrapper as W
        W.set_library(l.get_library_path()); W.set_data_path(l.get_data_path()); B = EspeakBackend('fr-fr', with_stress=False, language_switch='remove-flags')
    return B.phonemize([t.lower()], strip=True)[0].replace(' ', '').translate(str.maketrans('ɛɔɑɹːœ', 'eoaʁ\0ə')).replace('\0', '').replace('̃', 'n')
def ecart(a, b, net=lambda t: ''.join(mots(t))):
    a, b = net(a), net(b); p = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        q = [i]
        for j, y in enumerate(b, 1): q.append(min(p[j] + 1, q[-1] + 1, p[j - 1] + (x != y)))
        p = q
    return p[-1] / max(1, len(a))

def dit(cle, texte):
    seul = cle.startswith('n.')         # un prénom seul est plus difficile : plus d'essais, et on compare aussi les sons
    g = s.GenerationConfig(); g.sid = 0; g.num_steps = PAS; g.silence_scale = .2; g.extra = {'lang': 'fr'}
    v = VITESSE['n' if cle.startswith('n.') else 'intro' if '.intro.' in cle else 'defaut']
    mieux = None
    for essai in range(12 if seul else 5):
        g.speed = v - .02 * (essai % 5)
        a = T.generate((DIRE.get(texte, texte) if not seul or essai % 2 == 0 else DIRE.get(texte, texte)[:-1] + ' !').replace('’', "'").replace('…', '.'), g); x = np.array(a.samples, dtype=np.float32)
        fort = np.flatnonzero(np.abs(x) > .012)       # silences du début et de la fin
        if not len(fort): continue
        x = x[max(0, fort[0] - int(.03 * a.sample_rate)):fort[-1] + int(.12 * a.sample_rate)]
        if not R: return x, a.sample_rate, 0, ''
        st = R.create_stream(); st.set_option('max_tokens_per_second', '25'); st.accept_waveform(a.sample_rate, x); R.decode_stream(st); lu = st.result.text.strip(); e = ecart(texte, lu)
        if seul: e = min(e, ecart(texte, lu, son))
        if mieux is None or e < mieux[2]: mieux = (x, a.sample_rate, e, lu)
        if e < .06: break
    if mieux is None: raise ValueError('rien à entendre pour ' + texte)
    return mieux

def fait(kv):
    x, sr, e, lu = dit(*kv)
    x = x / max(1e-6, np.sqrt((x[np.abs(x) > .02] ** 2).mean())) * .13; x = np.tanh(x * 1.1) / 1.1     # même force partout
    n = int(.012 * sr); x[:n] *= np.linspace(0, 1, n); x[-4 * n:] *= np.linspace(1, 0, 4 * n)
    mp3 = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-ar', '24000', '-b:a', DEBIT, '-map_metadata', '-1', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=x.astype('<f4').tobytes(), capture_output=True, check=True).stdout
    return kv[0], mp3, len(x) / sr, e, lu

if __name__ == '__main__':
    F, J = ICI + '/voix/voix.bin', ICI + '/voix/index.json'; vieux, garde = {}, {}
    if os.path.exists(J):
        b = open(F, 'rb').read()
        for k, (o, n, d, h) in json.load(open(J)).items():
            if not k in os.environ.get('REFAIRE', '').split(): vieux[k] = (b[o:o + n], d, h)
    h = lambda t: hashlib.sha1(f'{NOM} {t}'.encode()).hexdigest()[:8]
    for k, t in textes.items():
        if k in vieux and vieux[k][2] == h(t): garde[k] = vieux[k]
    reste = [(k, t) for k, t in textes.items() if k not in garde]; limite = int(os.environ.get('LOT', len(reste))); print(len(garde), 'gardées,', len(reste), 'à dire')
    melange()
    def ecrit():
        o, index, bout = 0, {}, []
        for k in textes:
            if k in garde: m, d, x = garde[k]; index[k] = [o, len(m), d, x]; o += len(m); bout.append(m)
        open(F, 'wb').write(b''.join(bout)); json.dump(index, open(J, 'w'), separators=(',', ':'))
        print(len(index), 'répliques,', round(sum(v[2] for v in index.values()) / 60, 1), 'min,', round(o / 1e6, 2), 'Mo', flush=True)
    with cf.ProcessPoolExecutor(os.cpu_count(), initializer=charge) as ex:
        attendus = {ex.submit(fait, kv): kv[0] for kv in reste[:limite]}
        for i, f in enumerate(cf.as_completed(attendus), 1):
            try: k, mp3, d, e, lu = f.result()
            except ValueError as x: print('  raté', attendus[f], x, flush=True); continue
            garde[k] = (mp3, round(d, 2), h(textes[k]))
            if e > .12: print(f'  à réécouter {e:.2f} {k} : {textes[k]}  ->  {lu}', flush=True)
            if i % 40 == 0: ecrit()
    ecrit()
