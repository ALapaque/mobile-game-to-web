// Lecture des sons : enregistrements préparés par tools/sons.py, décodés une fois au chargement.
import { save } from './save.js';
import { SOUNDS, LOOP } from './sounds.js';

// [volume, délai minimal entre deux (s), variation de hauteur, importance 0 à 2]
const MIX = {
  shot0: [.3, .06, .07], shot1: [.26, .05, .06], shot2: [.42, .09, .06], shot3: [.32, .06, .05], shot4: [.42, .12, .06], shot5: [.24, .045, .05],
  zdie: [.42, .05, .14], bigdie: [.7, .1, .06, 1], groan: [.34, .6, .12], sdie: [.55, .09, .08, 1], splat: [.6, .06, .1, 1], ice: [.6, .06, .1, 1],
  boom: [.75, .09, .08, 1], slam: [.85, .12, .05, 2], crash: [.75, .1, .06, 2], land: [.35, .05, .12], jump: [.7, .2, .05, 2], roll: [.6, .3, .04, 1], beam: [.45, .5, .02, 1], wind: [.6, .5, .03, 1], blink: [.55, .2, .05, 1], drain: [.5, .15, .05, 1], guard: [.65, .3, .02, 2],
  good: [.6, .05, 0, 2], bad: [.65, .05, 0, 2], power: [.6, .05, 0, 2], whoosh: [.5, .05, .04, 2], slot: [.75, .05, 0, 2], shield: [.6, .1, 0, 2], rage: [.7, .1, 0, 2], jet: [.7, .3, .03, 2], tick: [.3, .03, 0, 1], click: [.45, .04, .02, 2], coin: [.55, .05, .04, 2], cash: [.65, .05, .02, 2], won: [.9, 1, 0, 2], lost: [.85, 1, 0, 2],
};
const CRY = [.95, .5, 0, 2], DUCK = { boom: .55, slam: .6, slot: .5, power: .6, good: .7, jet: .6 };
let ac, fx, tune, calm, low, high, want = 'menu', playing = 0, nextGroan = 0; const buf = {}, off = {}, last = {}, turn = {};

// Le décodage se fait hors du fil principal, avant même le premier toucher.
const get = async n => {
  const data = await (await fetch(`sounds/${n}.mp3`)).arrayBuffer(), O = window.OfflineAudioContext || window.webkitOfflineAudioContext, d = new O(1, 1, 44100);
  const b = await new Promise((ok, ko) => { const p = d.decodeAudioData(data, ok, ko); p?.catch?.(() => { }); }), x = b.getChannelData(0);
  let i = 0; while (i < b.sampleRate * .3 && Math.abs(x[i]) < .3) i++;      // l'impulsion repère donne le début exact, quel que soit le navigateur
  off[n] = i / b.sampleRate; buf[n] = b;
};
get('effets').catch(() => { }).then(() => Promise.all([get('musique'), get('boss')])).then(startMusic).catch(() => { });

export function wake() {
  if (!save.sound && !save.music) return;
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .16; lim.connect(ac.destination);
      fx = ac.createGain(); fx.gain.value = .8; fx.connect(lim);
      tune = ac.createGain(); tune.gain.value = 1; calm = ac.createBiquadFilter(); calm.type = 'lowpass'; calm.frequency.value = 700; tune.connect(calm); calm.connect(lim);
      low = ac.createGain(); high = ac.createGain(); low.gain.value = high.gain.value = 0; low.connect(tune); high.connect(tune); startMusic();
    }
    if (ac.state !== 'running') ac.resume().catch(() => { });
    music();
  } catch { ac = null; }
}
export const sleep = () => { ac?.suspend?.().catch(() => { }); };

// Deux pistes synchronisées : la base, et la couche du boss qui monte par-dessus.
let started = false;
function startMusic() {
  if (!ac || started || !buf.boss || !buf.musique) return; started = true; const at = ac.currentTime + .05;
  for (const [n, g] of [['musique', low], ['boss', high]]) { const s = ac.createBufferSource(), a = off[n] + .2; s.buffer = buf[n]; s.loop = true; s.loopStart = a; s.loopEnd = a + LOOP; s.connect(g); s.start(at, a); }
  music();
}
const to = (p, v, t) => { const n = ac.currentTime; p.cancelScheduledValues(n); p.setTargetAtTime(v, n, t); };
export function music(mode) {                    // menu, run, boss, pause ou off
  if (mode) want = mode; if (!ac) return; const on = save.music ? 1 : 0;
  const [a, b, f] = { menu: [.34, 0, 1100], run: [.34, 0, 14000], boss: [.34, .36, 16000], pause: [.2, 0, 450], off: [0, 0, 500] }[want];
  to(low.gain, a * on, want === 'off' ? .12 : .35); to(high.gain, b * on, .3); to(calm.frequency, f, .3);
}
export function play(k, x = 0, rate = 1) {
  if (!ac || !save.sound || ac.state !== 'running' || !buf.effets) return;
  const L = SOUNDS[k], [vol, gap, vary, rank = 0] = MIX[k] || CRY, n = ac.currentTime;
  if (!L || n - (last[k] ?? -9) < gap || playing > (rank === 2 ? 30 : rank ? 22 : 15)) return; last[k] = n;
  const [at, d] = L[turn[k] = ((turn[k] ?? 0) + 1) % L.length], s = ac.createBufferSource(), g = ac.createGain();
  s.buffer = buf.effets; s.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * vary); g.gain.value = vol * (rank ? 1 : .85 + Math.random() * .3); s.connect(g);
  if (ac.createStereoPanner && x) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-.7, Math.min(.7, x / 6)); g.connect(p); p.connect(fx); } else g.connect(fx);
  playing++; s.onended = () => { playing--; g.disconnect(); }; s.start(0, off.effets + at, d);
  const q = k.startsWith('cry') ? .3 : DUCK[k]; if (q) { const p = tune.gain; p.cancelScheduledValues(n); p.setTargetAtTime(q, n, .02); p.setTargetAtTime(1, n + (q < .4 ? 1.2 : .25), .25); }
}
// grognements de la horde, plus fréquents quand elle approche
export function groans(zombies) {
  if (!ac || ac.currentTime < nextGroan || !zombies.length) return; const z = zombies[Math.floor(Math.random() * zombies.length)]; if (z.z < -34) return;
  nextGroan = ac.currentTime + Math.max(.7, 2.6 - zombies.length * .05) * (.6 + Math.random() * .8); play('groan', z.x);
}
