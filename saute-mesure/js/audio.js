// Lecture de la musique et des bruitages. La musique donne l'heure au jeu (voir `position`).
import { save } from './save.js';
import { SONS } from './sons.js';
const VOL = { saut: .22, pose: .16, pile: .3, cloche: .5, peau: .5, porte: .4, note: .55, surgit: .22, crac: .9, clic: .5, page: .5, non: .5, reprise: .5, gagne: .9, tenue: .6 };
let ac, fx, out, calm, src, from = 0, at = 0, bank; const music = {}, order = [];
const start = b => { const x = b.getChannelData(0); let i = 0; while (i < b.sampleRate * .3 && Math.abs(x[i]) < .3) i++; return i / b.sampleRate + .1; };   // le repère, puis 0,1 s
const get = async n => { const d = await (await fetch(`sounds/${n}.mp3`)).arrayBuffer(), b = await new Promise((ok, ko) => { const p = ac.decodeAudioData(d, ok, ko); p?.catch?.(() => { }); }); return { b, o: start(b) }; };
export function wake() {
  if (!save.sound && !save.music) return; try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -7; lim.knee.value = 5; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .14; lim.connect(ac.destination);
      fx = ac.createGain(); fx.connect(lim); out = ac.createGain(); out.gain.value = .8; calm = ac.createBiquadFilter(); calm.type = 'lowpass'; calm.frequency.value = 18000; out.connect(calm); calm.connect(lim); get('effets').then(b => { bank = b; }).catch(() => { });
    } if (ac.state !== 'running') ac.resume().catch(() => { });
  } catch { ac = null; }
}
export const ready = () => !!ac && ac.state === 'running';
export const sleep = () => { ac?.suspend?.().catch(() => { }); };
export const resume = () => ac?.resume?.().catch(() => { });
/** Charge un morceau. Deux au plus restent en mémoire : décodés, ils pèsent lourd. */
export function load(id) {
  if (!ac || !save.music) return Promise.resolve(false); if (!music[id]) { music[id] = get(id); music[id].catch(() => { delete music[id]; }); }
  order.splice(0, order.length, id, ...order.filter(k => k !== id)); while (order.length > 2) delete music[order.pop()]; return music[id].then(() => true, () => false);
}
export async function play(id, sec, soft) {
  stop(); if (!ac || !save.music || ac.state !== 'running') return false; let m; try { m = await music[id]; } catch { } if (!m || src) return false;
  src = ac.createBufferSource(); src.buffer = m.b; src.connect(out); at = ac.currentTime + .06; from = sec; out.gain.cancelScheduledValues(0); out.gain.setValueAtTime(soft ? .42 : .8, ac.currentTime); calm.frequency.cancelScheduledValues(0); calm.frequency.setValueAtTime(soft ? 2600 : 18000, ac.currentTime); src.start(at, m.o + sec); return true;
}
/** Seconde du morceau que l'on entend en ce moment, ou null sans musique. */
export const position = () => { if (!src || ac.state !== 'running') return null; const l = ac.outputLatency > 0 ? ac.outputLatency : ac.baseLatency || 0; return from + ac.currentTime - at - Math.min(.3, l) - save.decal / 1000; };
export function stop(fall) {
  if (!src) return; const s = src, n = ac.currentTime; src = null; try { if (fall) { s.playbackRate.setValueAtTime(1, n); s.playbackRate.linearRampToValueAtTime(.35, n + .45); out.gain.setValueAtTime(out.gain.value, n); out.gain.linearRampToValueAtTime(0, n + .45); s.stop(n + .46); } else s.stop(); } catch { }
}
export function sfx(k, rate = 1, vol = 1) {
  if (!ac || !save.sound || !bank || ac.state !== 'running') return; const [a, d] = SONS[k], s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bank.b; s.playbackRate.value = rate; g.gain.value = VOL[k] * vol; s.connect(g); g.connect(fx); s.onended = () => g.disconnect(); s.start(0, bank.o + a, d);
}
