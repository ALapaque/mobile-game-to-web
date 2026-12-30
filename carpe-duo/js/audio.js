// Bruitages et musique : enregistrements CC0, assemblés par tools/sons.py (voir sounds/CREDITS.md).
const VOL = { prend: .55, clac: .7, coince: .6, melange: .7, pose: .55, plouf: .5, harpe: .5, gagne: .75, arrive: .7, miam: .35, surgit: .6, coa: .3, coin: .22, grillon: .2, retour: .5 }, buf = {}, LOOP = 76.8;
let ac, on = true, tune = true, music, out, timer, next = 0;
export const enable = (s, m) => { on = s; tune = m; if (ac) { m ? start() : stop(); } };
const load = k => fetch(`sounds/${k}.mp3`).then(r => r.arrayBuffer()).then(d => new Promise((ok, ko) => { const p = ac.decodeAudioData(d, ok, ko); p?.catch?.(() => { }); })).catch(() => null);
export function wake() {
  if (!on && !tune) return;
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
      for (const k in VOL) load(k).then(b => { buf[k] = b; }); load('musique').then(b => { music = b; if (tune) start(); });
    }
    if (ac.state !== 'running') ac.resume().catch(() => { });
  } catch { ac = null; }
}
export const sleep = () => { ac?.suspend?.().catch(() => { }); };
export function play(k, rate = 1, after = 0, vol = 1) {
  if (!on || !ac || !buf[k]) return;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate; g.gain.value = VOL[k] * vol; s.connect(g); g.connect(ac.destination); s.start(ac.currentTime + after);
}
// La fin du morceau résonne par-dessus son début : la boucle ne s'entend pas.
let live = [];
function start() { if (!music || timer) return; next = ac.currentTime + .1; out.gain.cancelScheduledValues(ac.currentTime); out.gain.setValueAtTime(0, ac.currentTime); out.gain.linearRampToValueAtTime(.42, ac.currentTime + 2.5); queue(); timer = setInterval(queue, 4000); }
function queue() { if (next > ac.currentTime + 10) return; const s = ac.createBufferSource(); s.buffer = music; s.connect(out); s.start(next); next += LOOP; live.push(s); if (live.length > 2) live.shift(); }
function stop() { clearInterval(timer); timer = null; const l = live; live = []; out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(0, ac.currentTime, .15); setTimeout(() => l.forEach(s => { try { s.stop(); } catch { /* déjà fini */ } }), 700); }
