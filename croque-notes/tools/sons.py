# Fabrique sounds/orchestre.mp3 et js/sons.js : une note enregistrée toutes les 4 demi-tons par instrument, plus les bruitages.
#   apt-get install fluidsynth fluid-soundfont-gm ; npm pack game-sound-effects@0.2.6 && tar xzf game-sound-effects-*.tgz
#   SFX=chemin/vers/package/js python3 croque-notes/tools/sons.py
import base64, json, os, re, struct, subprocess, tempfile
import numpy as np
SR, SFX, OUT = 44100, os.environ['SFX'], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SF = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
# nom : (programme, notes, durée tenue, durée gardée, force, volume, fondu)
INST = {'piano': (0, range(34, 95, 4), 2.6, 2.6, 92, .5, .5), 'tuba': (58, range(26, 51, 4), .9, .95, 90, .5, .12), 'accordeon': (21, range(56, 85, 4), 1.3, 1.35, 84, .34, .15), 'clarinette': (71, range(64, 85, 4), 2.3, 2.35, 84, .36, .2)}
DRUM = {'grosse': (36, .35, .6), 'caisse': (40, .3, .4), 'charley': (42, .12, .28), 'tambourin': (54, .25, .3), 'triangle': (81, .9, .3), 'cymbale': (49, 1.6, .5)}
def var(n):
    b = [n & 127]; n >>= 7
    while n: b.append(n & 127 | 128); n >>= 7
    return bytes(b[::-1])
def render(notes, prog=None):                       # notes : (hauteur, durée, force), une toutes les 5 s
    ch, d = (9, b'') if prog is None else (0, bytes([0, 0xC0, prog])); wait = 0
    for p, dur, v in notes: d += var(wait) + bytes([0x90 | ch, p, v]) + var(int(dur * 1000)) + bytes([0x80 | ch, p, 0]); wait = 5000 - int(dur * 1000)
    d += var(3000) + b'\xff\x2f\x00'; mid = b'MThd' + struct.pack('>IHHH', 6, 0, 1, 500) + b'MTrk' + struct.pack('>I', len(d)) + d
    with tempfile.TemporaryDirectory() as t:
        open(t + '/a.mid', 'wb').write(mid); subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '.8', '-r', str(SR), '-F', t + '/a.wav', SF, t + '/a.mid'], check=True, capture_output=True)
        return decode(['-i', t + '/a.wav'])
def decode(args, data=None): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', *args, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], input=data, capture_output=True, check=True).stdout, np.float32).copy()
def cut(x, dur, fade, level):                       # part de l'attaque, finit en fondu, volume égalisé
    a = np.argmax(np.abs(x) > np.abs(x).max() * .02); x = x[max(0, a - 40):][:int(dur * SR)].copy(); f = min(len(x), int(fade * SR)); x[-f:] *= np.linspace(1, 0, f) ** 1.5; x[:30] *= np.linspace(0, 1, 30)
    w = x[:int(.3 * SR)]; return np.clip(x * level * .42 / max(1e-6, np.sqrt((w ** 2).mean()) * 2.2), -.95, .95) if level else x
def sfx(name, dur, level, rate=1., at=0): x = decode(['-f', 'mp3', '-i', '-'], base64.b64decode(re.search(r'\] = "([^"]+)"', open(f'{SFX}/{name}.js').read())[1])); x = x[int(at * SR):]; x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x).astype(np.float32); x = cut(x, dur, min(.3, dur * .4), 0); return x * level / np.abs(x).max()
parts, table, at = [np.zeros(int(.1 * SR), np.float32)], {}, .1
parts[0][0:40] = .9                                 # impulsion repère : donne le début exact après décodage
def put(key, x):
    global at
    table[key] = [round(at, 4), round(len(x) / SR, 3)]; n = int(np.ceil((len(x) / SR + .06) * 100)) * SR // 100; parts.append(np.pad(x, (0, n - len(x)))); at += n / SR
for k, (prog, notes, hold, dur, force, level, fade) in INST.items():
    x = render([(p, hold, force) for p in notes], prog)
    for i, p in enumerate(notes): put(f'{k}{p}', cut(x[int(i * 5 * SR):int((i * 5 + 4.9) * SR)], dur if k != 'piano' else (2.6 if p < 80 else 1.8), fade, level))
x = render([(p, .5, 100) for p, _, _ in DRUM.values()])
for i, (k, (p, dur, level)) in enumerate(DRUM.items()): y = cut(x[int(i * 5 * SR):int((i * 5 + 4.9) * SR)], dur, dur * .5, 0); put(k, y * level / np.abs(y).max())
for k, a in {'croque1': ('opengameart/eat-1', .5, .7), 'croque2': ('opengameart/eat-3', .5, .7), 'rot': ('freesound/burp-2', 1, .6), 'bravo': ('opengameart/applause-1', 3.2, .5), 'surgit': ('opengameart/pop-3', .3, .5, .8), 'aie': ('impact-sounds/impactWood_heavy_001', .5, .7, .8), 'clic': ('impact-sounds/impactWood_light_001', .15, .5, 1.2)}.items(): put(k, sfx(*a))
x = np.concatenate(parts); assert abs(len(x) / SR - at) < .01
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '72k', OUT + '/sounds/orchestre.mp3'], input=x.astype(np.float32).tobytes(), check=True)
open(OUT + '/js/sons.js', 'w').write('// Écrit par tools/sons.py : [début, durée] de chaque son dans sounds/orchestre.mp3\nexport const SONS = ' + json.dumps(table).replace('"', "'") + ';\n')
print(round(at, 1), 's', os.path.getsize(OUT + '/sounds/orchestre.mp3') // 1024, 'Ko', len(table), 'sons', 'crête', np.abs(x).max())
for k, (a, d) in table.items(): y = x[int(a * SR):int((a + d) * SR)]; print(k, d, 'crête %.2f rms %.3f' % (np.abs(y).max(), np.sqrt((y[:int(.3 * SR)] ** 2).mean())), end=' | ')
