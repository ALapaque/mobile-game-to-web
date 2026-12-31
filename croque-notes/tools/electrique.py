# Fabrique sounds/electrique.mp3 et js/sons-electrique.js : guitares saturées, basse, grosse batterie et synthés des morceaux metal et pop.
# Les guitares partent de cordes propres de FluidR3 GM, passées dans un ampli calculé ici. Les synthés et une partie de la batterie sont entièrement calculés.
#   apt-get install fluidsynth fluid-soundfont-gm ; pip install numpy scipy ; python3 croque-notes/tools/electrique.py
import json, os, struct, subprocess, tempfile
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly
SR, OUT, SF = 44100, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'), '/usr/share/sounds/sf2/FluidR3_GM.sf2'
rng = np.random.default_rng(7)
def var(n):
    b = [n & 127]; n >>= 7
    while n: b.append(n & 127 | 128); n >>= 7
    return bytes(b[::-1])
def render(chords, prog, dur, drums=False, bank=0):       # chords : liste d'accords, un toutes les 4 s
    ch = 9 if drums else 0; d = b'\0' + bytes([0xC0 | ch, prog]); wait = 0
    for ps in chords:
        for i, p in enumerate(ps): d += var(wait if i == 0 else 0) + bytes([0x90 | ch, p, 112])
        for i, p in enumerate(ps): d += var(int(dur * 1000) if i == 0 else 0) + bytes([0x80 | ch, p, 0])
        wait = 4000 - int(dur * 1000)
    d += var(3000) + b'\xff\x2f\0'; mid = b'MThd' + struct.pack('>IHHH', 6, 0, 1, 500) + b'MTrk' + struct.pack('>I', len(d)) + d
    with tempfile.TemporaryDirectory() as t:
        open(t + '/a.mid', 'wb').write(mid); subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '.8', '-r', str(SR), '-F', t + '/a.wav', SF, t + '/a.mid'], check=True, capture_output=True)
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', t + '/a.wav', '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
    return [x[int(i * 4 * SR):int((i * 4 + 3.9) * SR)] for i in range(len(chords))]
F = lambda x, kind, f, n=2: sosfilt(butter(n, f, kind, fs=SR, output='sos'), x)
def bell(x, f, q, g):                                     # correction en cloche
    w = 2 * np.pi * f / SR; A = 10 ** (g / 40); a = np.sin(w) / 2 / q; c = -2 * np.cos(w); a0 = 1 + a / A; return sosfilt([[(1 + a * A) / a0, c / a0, (1 - a * A) / a0, 1, c / a0, (1 - a / A) / a0]], x)
def amp(x, gain, tight=130, top=5200):                    # préampli à deux étages, puis baffle
    x = x / np.abs(x).max(); x = bell(F(x, 'highpass', tight), 900, .7, 6); y = resample_poly(x, 4, 1); y = np.tanh(y * gain + .12) - np.tanh(.12); y = np.tanh(y * 3.2); y = resample_poly(y, 1, 4)[:len(x)]
    y = F(F(y, 'highpass', 75), 'lowpass', top, 4); return bell(bell(bell(y, 120, 1, 3), 480, .9, -5), 2700, 1, 4)
def shape(x, dur, fade, rms=None, peak=None, win=.25):
    a = np.argmax(np.abs(x) > np.abs(x).max() * .04); x = x[max(0, a - 30):][:int(dur * SR)].copy(); x[:30] *= np.linspace(0, 1, 30); f = min(len(x), int(fade * SR)); x[-f:] *= np.linspace(1, 0, f) ** 1.5
    x *= rms / np.sqrt((x[:int(win * SR)] ** 2).mean()) if rms else peak / np.abs(x).max(); return np.tanh(x / .9) * .9
parts, table, at = [np.zeros(int(.1 * SR))], {}, .1; parts[0][:40] = .9
def put(key, x):
    global at
    table[key] = [round(at, 4), round(len(x) / SR, 3)]; n = int(np.ceil((len(x) / SR + .06) * 100)) * SR // 100; parts.append(np.pad(x, (0, n - len(x)))); at += n / SR

# Guitares : accord ouvert (fondamentale, quinte, octave), corde étouffée, soliste
low = range(31, 46, 3)
for p, x in zip(low, render([[p, p + 7, p + 12] for p in low], 27, 2.6)): put(f'mur{p}', shape(amp(x, 16), 2.2, .5, rms=.15))
for p, x in zip(low, render([[p, p + 7] for p in low], 28, .5)): t = np.arange(len(x)) / SR; put(f'etouffe{p}', shape(bell(amp(x * np.exp(-t * 9), 14, 90, 4200), 110, .8, 5), .24, .1, rms=.16, win=.12))
high = range(58, 91, 4)
for p, x in zip(high, render([[p] for p in high], 27, 2.4)):
    t = np.arange(len(x)) / SR; v = t + np.clip(t - .25, 0, .4) / .4 * .00032 * np.sin(2 * np.pi * 5.4 * t); y = np.interp(v * SR, np.arange(len(x)), x); y = amp(y * np.exp(t * 1.1), 11, 220, 6200); e = np.concatenate([np.zeros(int(.21 * SR)), y])[:len(y)] * .22; put(f'solo{p}', shape(y + e, 1.7, .5, rms=.12))
# Basse au médiator, un peu saturée
for p, x in zip(range(28, 48, 4), render([[p] for p in range(28, 48, 4)], 34, 1.2)): put(f'basse{p}', shape(F(x, 'lowpass', 900) / np.abs(x).max() + .3 * amp(x, 5, 60, 3000), .9, .2, rms=.13))
# Synthés : ondes en dents de scie désaccordées, sans repliement
def saw(f, t, det): return sum(sum(np.sin(2 * np.pi * f * 2 ** (c / 1200) * h * t + rng.random() * 6.28) / h for h in range(1, int(min(40, 9000 / f)) + 1)) for c in det)
def sweep(x, a, b, k):                                    # filtre qui se referme
    n = len(x); y = np.zeros(n); s = 256; bands = [F(x, 'lowpass', f) for f in np.geomspace(max(b, 80), a, 6)]; e = np.exp(-np.arange(n) / SR * k) * 5; i = np.minimum(4, e.astype(int)); r = e - i; B = np.array(bands); j = np.arange(n); return B[i, j] * (1 - r) + B[i + 1, j] * r
hz = lambda p: 440 * 2 ** ((p - 69) / 12)
for p in range(52, 80, 5): t = np.arange(int(2.2 * SR)) / SR; x = F(saw(hz(p), t, [-9, 0, 8]), 'lowpass', 2300) * np.minimum(1, t / .06); put(f'nappe{p}', shape(x, 2.1, .5, rms=.07, win=1))
for p in range(56, 93, 4): t = np.arange(int(1.1 * SR)) / SR; x = sweep(saw(hz(p), t, [-7, 6]), 8000, hz(p) * 1.6, 7) * np.exp(-t * 2.6) + .5 * np.sin(2 * np.pi * hz(p) * t) * np.exp(-t * 3); put(f'synthe{p}', shape(x, 1, .3, rms=.11))
for p in range(28, 53, 4): t = np.arange(int(.8 * SR)) / SR; x = sweep(saw(hz(p), t, [-5, 5]), 2600, 220, 9) + 1.2 * np.sin(2 * np.pi * hz(p) * t); put(f'synbasse{p}', shape(np.tanh(x * .8) * np.exp(-t * 1.5), .7, .15, rms=.13))
# Batterie
def kick(f0, f1, drop, click, dur): t = np.arange(int(dur * SR)) / SR; return np.sin(2 * np.pi * (f1 * t + (f0 - f1) / drop * (1 - np.exp(-t * drop)))) * np.exp(-t * 4.5 / dur) + click * F(rng.standard_normal(len(t)), 'highpass', 2500) * np.exp(-t * 260)
kit = dict(zip([36, 38, 40, 41, 45, 49, 52, 46, 42], [None] * 9)); kit = dict(zip(kit, render([[p] for p in kit], 16, 1.5, True)))
norm = lambda x: x / np.abs(x).max()
def tail(n, k, f): t = np.arange(n) / SR; return F(rng.standard_normal(n), 'bandpass', f) * np.exp(-t * k)
def mix(*xs): o = np.zeros(max(len(x) for x in xs)); [o.__setitem__(slice(0, len(x)), o[:len(x)] + x) for x in xs]; return o
put('kickm', shape(np.tanh(1.8 * mix(kick(190, 52, 45, .5, .3), .35 * norm(kit[36])[:int(.25 * SR)])), .28, .1, peak=.85))
put('clairem', shape(np.tanh(1.7 * mix(norm(kit[40])[:int(.4 * SR)], .5 * kick(330, 190, 60, 0, .16), .45 * norm(tail(int(.4 * SR), 11, [900, 7500])))), .36, .15, peak=.72))
put('kickp', shape(kick(150, 48, 32, .25, .34), .32, .12, peak=.8))
clap = np.zeros(int(.3 * SR)); [clap.__setitem__(slice(int(d * SR), None), clap[int(d * SR):] + tail(len(clap) - int(d * SR), k, [900, 5200])) for d, k in ((0, 160), (.011, 160), (.022, 18))]; put('clap', shape(clap, .28, .1, peak=.55))
put('crash', shape(kit[49], 1.7, .8, peak=.42)); put('chine', shape(kit[52], 1.1, .6, peak=.42)); put('ouvert', shape(kit[46], .32, .15, peak=.26)); put('ferme', shape(kit[42], .1, .04, peak=.26))
put('tom1', shape(mix(norm(kit[45]), .6 * kick(200, 110, 25, 0, .3)), .34, .15, peak=.62)); put('tom2', shape(mix(norm(kit[41]), .6 * kick(150, 78, 25, 0, .34)), .38, .15, peak=.66))
t = np.arange(int(1.8 * SR)) / SR; put('monte', shape(F(rng.standard_normal(len(t)), 'highpass', 1500) * (t / 1.8) ** 2.2, 1.8, .02, peak=.32))
x = np.concatenate(parts).astype(np.float32); assert abs(len(x) / SR - at) < .02
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k', OUT + '/sounds/electrique.mp3'], input=x.tobytes(), check=True)
open(OUT + '/js/sons-electrique.js', 'w').write('// Écrit par tools/electrique.py : [début, durée] de chaque son dans sounds/electrique.mp3\nexport const SONS = ' + json.dumps(table).replace('"', "'") + ';\n')
print(round(at, 1), 's', os.path.getsize(OUT + '/sounds/electrique.mp3') // 1024, 'Ko', len(table), 'sons, crête', round(float(np.abs(x).max()), 2), 'nan', np.isnan(x).any())
for k, (a, d) in table.items(): y = x[int(a * SR):int((a + d) * SR)]; print(k, '%.2f/%.3f' % (np.abs(y).max(), np.sqrt((y ** 2).mean())), end=' ')
