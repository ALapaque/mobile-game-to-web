// Sons fabriqués à la volée avec Web Audio : aucun fichier à charger.
import { save } from './save.js';
let ac, out, noise; const last = {};
export function wake() {
  if (!save.sound) return;
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createGain(); out.gain.value = .5; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * .6, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume().catch(() => { });
  } catch { ac = null; }
}
export const sleep = () => { ac?.suspend?.().catch(() => { }); };
function env(v, t, at = 0) { const g = ac.createGain(), n = ac.currentTime + at; g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + t); g.connect(out); return g; }
function tone(f0, f1, t, v, type = 'square', at = 0) { const o = ac.createOscillator(), n = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f0, n); o.frequency.exponentialRampToValueAtTime(f1, n + t); o.connect(env(v, t, at)); o.start(n); o.stop(n + t); }
function hiss(f, t, v, type = 'lowpass') { const s = ac.createBufferSource(), q = ac.createBiquadFilter(); s.buffer = noise; s.playbackRate.value = .8 + Math.random() * .4; q.type = type; q.frequency.value = f; s.connect(q); q.connect(env(v, t)); s.start(0, Math.random() * .2, t); }
const S = {
  shot: [.07, w => { hiss([2400, 3200, 1500, 2600, 700, 3000][w], w === 2 || w === 4 ? .14 : .05, .13); tone(w === 4 ? 160 : 420, 90, .05, .04); }],
  zdie: [.045, () => tone(150 + Math.random() * 90, 50, .11, .1, 'sawtooth')],
  sdie: [.09, () => tone(620, 170, .16, .13, 'triangle')],
  good: [0, () => [523, 659, 880].forEach((f, i) => tone(f, f, .13, .13, 'triangle', i * .06))],
  bad: [0, () => { tone(260, 110, .3, .16, 'sawtooth'); }],
  gun: [0, () => [392, 523, 659, 784].forEach((f, i) => tone(f, f, .15, .11, 'square', i * .06))],
  boom: [.08, () => { hiss(420, .5, .6); tone(110, 32, .4, .35, 'sine'); }],
  slam: [0, () => { hiss(260, .45, .8); tone(80, 28, .4, .5, 'sine'); }],
  boss: [0, () => { tone(70, 105, .9, .3, 'sawtooth'); tone(74, 60, 1.1, .2, 'sawtooth', .1); }],
  power: [0, () => { [330, 440, 554, 659, 880].forEach((f, i) => tone(f, f * 1.02, .2, .1, 'triangle', i * .05)); tone(120, 520, .45, .09, 'sawtooth'); hiss(1800, .4, .08, 'highpass'); }],
  land: [.05, () => { tone(210, 80, .09, .14, 'sine'); }],
  whoosh: [0, () => { hiss(900, .45, .22, 'bandpass'); tone(180, 620, .4, .07, 'sine'); }],
  slot: [0, () => { hiss(2600, .12, .3); tone(140, 60, .2, .3, 'sine'); [784, 1175].forEach((f, i) => tone(f, f, .22, .1, 'square', .05 + i * .07)); }],
  shield: [0, () => { tone(260, 780, .4, .12, 'sine'); tone(520, 1560, .5, .06, 'triangle', .05); }],
  rage: [0, () => { tone(90, 260, .5, .22, 'sawtooth'); hiss(600, .5, .25); }],
  jet: [0, () => { hiss(500, .6, .6); tone(420, 90, 1.1, .1, 'sawtooth'); }],
  tick: [.028, a => { tone(900 + (a || 0) * 500, 900 + (a || 0) * 500, .04, .05); }],
  coin: [.05, () => { tone(988, 988, .06, .09); tone(1319, 1319, .16, .09, 'square', .06); }],
  won: [0, () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, .2, .14, 'triangle', i * .11))],
  lost: [0, () => [392, 330, 262, 196].forEach((f, i) => tone(f, f * .97, .28, .14, 'triangle', i * .17))],
};
export function play(k, a) {
  if (!ac || !save.sound || ac.state !== 'running') return;
  const [gap, f] = S[k], n = ac.currentTime; if (n - (last[k] ?? -9) < gap) return; last[k] = n; f(a);
}
