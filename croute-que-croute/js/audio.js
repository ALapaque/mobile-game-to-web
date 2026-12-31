// Enregistrements CC0 (voir sounds/CREDITS.md), plus trois bruits fabriqués ici : pinceau, marteau, tube pressé.
const VOL = { cloche: .7, gagne: .7, pop: .35, rate: .6, surgit: .5, touche: .5, tambour: .8, debut: .6 }, buf = {}; let ac, on = true, bruit, poil;
export const enable = v => { on = v; if (!v) sleep(); };
export function wake() {
  if (!on) return;
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      for (const k in VOL) fetch(`sounds/${k}.mp3`).then(r => r.arrayBuffer()).then(d => new Promise((ok, ko) => { const p = ac.decodeAudioData(d, ok, ko); p?.catch?.(() => { }); })).then(b => { buf[k] = b; }).catch(() => { });
      bruit = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const c = bruit.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume().catch(() => { });
  } catch { ac = null; }
}
export const sleep = () => { ac?.suspend?.().catch(() => { }); };
export function play(k, rate = 1, after = 0) {
  if (!on || !ac || !buf[k]) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate * (.97 + Math.random() * .06); g.gain.value = VOL[k]; s.connect(g); g.connect(ac.destination); s.start(ac.currentTime + after);
}
function souffle(type, f, q) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = bruit; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(ac.destination); s.start(0, Math.random()); return { s, b, g }; }
/** Le pinceau frotte d'autant plus fort que le doigt va vite. v : 0 à 1. */
export function frotte(v) {
  if (!on || !ac) return; poil ??= souffle('bandpass', 1900, .8);
  poil.g.gain.setTargetAtTime(v * .11, ac.currentTime, .03); poil.b.frequency.setTargetAtTime(1300 + v * 1700, ac.currentTime, .05);
}
export function marteau() {
  if (!on || !ac) return; const t = ac.currentTime;
  for (const [f, v, d] of [[190, .8, .16], [420, .35, .07]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + .03); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d); }
  const n = souffle('bandpass', 1400, 1); n.g.gain.setValueAtTime(.5, t); n.g.gain.exponentialRampToValueAtTime(.001, t + .05); n.s.stop(t + .06);
}
export function gicle() {
  if (!on || !ac) return; const t = ac.currentTime, n = souffle('bandpass', 500, 3), o = ac.createOscillator(), g = ac.createGain();
  o.frequency.value = 23; g.gain.value = 260; o.connect(g); g.connect(n.b.frequency); o.start(t); o.stop(t + 1); n.b.frequency.setValueAtTime(420, t); n.b.frequency.linearRampToValueAtTime(1100, t + .8);
  n.g.gain.setValueAtTime(.0001, t); n.g.gain.linearRampToValueAtTime(.8, t + .04); n.g.gain.linearRampToValueAtTime(.35, t + .6); n.g.gain.linearRampToValueAtTime(0, t + .9); n.s.stop(t + 1);
}
