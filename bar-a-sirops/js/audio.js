// Bruitages : enregistrements CC0, voir sounds/CREDITS.md.
const VOL = { verse: .8, verre: .35, glacons: .45, bulle: .5, bouchon: .6, servi: .5, gagne: .7, non: .7, surgit: .55, mouette: .3, feu: .5 }, buf = {}; let ac, on = true;
export const enable = v => { on = v; if (!v) ac?.suspend?.().catch(() => { }); };
export function wake() {
  if (!on) return;
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      for (const k in VOL) fetch(`sounds/${k}.mp3`).then(r => r.arrayBuffer()).then(d => new Promise((ok, ko) => { const p = ac.decodeAudioData(d, ok, ko); p?.catch?.(() => { }); })).then(b => { buf[k] = b; }).catch(() => { });
    }
    if (ac.state !== 'running') ac.resume().catch(() => { });
  } catch { ac = null; }
}
export const sleep = () => { ac?.suspend?.().catch(() => { }); };
function start(k, rate, after) { const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + after; s.buffer = buf[k]; s.playbackRate.value = rate; g.gain.value = VOL[k]; s.connect(g); g.connect(ac.destination); return { s, g: g.gain, t }; }
export function play(k, rate = 1, after = 0) { if (on && ac && buf[k]) { const { s, t } = start(k, rate * (.97 + Math.random() * .06), after); s.start(t); } }
/** Le filet qui coule : le son monte à mesure que le verre se remplit (from et to entre 0 et 1). */
export function pourSound(dur, from, to, after) {
  if (!on || !ac || !buf.verse) return; const { s, g, t } = start('verse', 1, after), v = VOL.verse, r = x => .85 + x * .75;
  s.playbackRate.setValueAtTime(r(from), t); s.playbackRate.linearRampToValueAtTime(r(to), t + dur);
  g.setValueAtTime(0, t); g.linearRampToValueAtTime(v, t + .05); g.setValueAtTime(v, t + dur - .05); g.linearRampToValueAtTime(0, t + dur + .09);
  s.start(t, Math.random() * Math.max(0, buf.verse.duration - (dur + .1) * 1.6)); s.stop(t + dur + .1);
}
