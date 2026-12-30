// Sons : enregistrements CC0 et voix du nuage, voir sounds/CREDITS.md.
const VOL = { voix1: .3, voix2: .3, voix3: .3, content: .34, triste: .28, baille: .3, non: .3, miam: .8, gloup: .7, surgit: .55, note: .5, pop: .6, mousse: .5, goutte: .5, lampe: .7, ronfle: .3, boing: .6, aie: .5, eclair: .55, vent: .5, caisse: .6, tissu: .7, rideau: .3, niveau: .7, perdu: .5, douche: .5, musique: .3 }, buf = {};
let ac, out, on = true, tune = true, loading, loops = {};
const want = { musique: false, douche: false };
export const enable = (s, m) => { on = s; tune = m; if (!on && !tune) ac?.suspend?.().catch(() => { }); else if (ac) wake(); sync(); };
export function load() {
  const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (loading || !O) return; loading = true;
  for (const k in VOL) fetch(`sounds/${k}.mp3`).then(r => r.arrayBuffer()).then(d => new Promise((ok, ko) => { const p = new O(1, 1, 44100).decodeAudioData(d, ok, ko); p?.catch?.(() => { }); })).then(b => { buf[k] = b; if (k in want) sync(); }).catch(() => { });
}
export function wake() {
  if (!on && !tune) return;
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); out = ac.createDynamicsCompressor(); out.threshold.value = -10; out.ratio.value = 10; out.attack.value = .003; out.release.value = .15; out.connect(ac.destination); ac.onstatechange = sync; }
    if (ac.state !== 'running') ac.resume().then(sync).catch(() => { });
  } catch { ac = null; }
}
export const sleep = () => { ac?.suspend?.().catch(() => { }); };
export function play(k, { rate = 1, after = 0, vol = 1, vary = .05 } = {}) {
  if (!on || !ac || ac.state !== 'running' || !buf[k]) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate * (1 + (Math.random() - .5) * vary); g.gain.value = VOL[k] * vol; s.connect(g); g.connect(out); s.onended = () => g.disconnect(); s.start(ac.currentTime + after);
}
/** Sons qui tournent en boucle : la musique et l'eau. */
export const boucle = (k, v) => { if (want[k] !== v) { want[k] = v; sync(); } };
function sync() {
  if (!ac || ac.state !== 'running') return;
  for (const k in want) { const go = want[k] && (k === 'musique' ? tune : on), l = loops[k], t = ac.currentTime;
    if (go && !l && buf[k]) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(VOL[k], t + (k === 'musique' ? 1.5 : .08)); s.connect(g); g.connect(out); s.start(); loops[k] = { s, g }; }
    else if (!go && l) { l.g.gain.cancelScheduledValues(t); l.g.gain.setValueAtTime(l.g.gain.value, t); l.g.gain.linearRampToValueAtTime(0, t + .25); l.s.stop(t + .3); delete loops[k]; } }
}
const GAMME = [0, 2, 4, 7, 9];
export const note = (step, after = 0) => play('note', { rate: 2 ** ((GAMME[step % 5] + 12 * Math.floor(step / 5)) / 12), after, vary: 0 });
export const parle = () => play('voix' + (1 + Math.floor(Math.random() * 3)), { vary: .16 });
