// Bruitages et musique : enregistrements CC0, assemblés par tools/sons.py (voir sounds/CREDITS.md).
const VOL = { note: .55, goutte: .5, pose: .3, mot: .7, bonus: .6, deja: .5, rate: .6, melange: .6, surgit: .5, indice: .5, gagne: .85 }, buf = {}, DEBUT = .1, FIN = 37.02307692;
let ac, on = true, tune = true, music, src, out;
export const enable = (s, m) => { on = s; tune = m; if (ac) tune ? start() : stop(); };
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
// Le fichier répète un peu de sa fin avant le début : la boucle tombe juste même si l'encodage décale le son.
function start() { if (!music || src) return; src = ac.createBufferSource(); src.buffer = music; src.loop = true; src.loopStart = DEBUT; src.loopEnd = FIN; src.connect(out); src.start(0, DEBUT); out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(.34, ac.currentTime, .8); }
function stop() { if (!src) return; const s = src; src = null; out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(0, ac.currentTime, .12); s.stop(ac.currentTime + .8); }
