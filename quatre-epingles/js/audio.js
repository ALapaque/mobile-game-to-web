// Bruitages : enregistrements CC0, voir sounds/CREDITS.md.
const VOL = { pince: .4, tire: .32, bute: .6, plante: .3, bouton: .6, tissu: .7, cintre: .45, casse: .6, gagne: .7, perdu: .6 }, buf = {}; let ac, on = true;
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
export function play(k, rate = 1, after = 0, vol = 1) { if (!on || !ac || !buf[k]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = rate; g.gain.value = VOL[k] * vol; s.connect(g); g.connect(ac.destination); s.start(ac.currentTime + after); }
// Une suite d'épingles bien tirées monte la gamme pentatonique.
const SCALE = [0, 2, 4, 7, 9]; export const note = n => { const k = Math.min(n, 14); play('pince', 2 ** ((SCALE[k % 5] + 12 * Math.floor(k / 5) - 7) / 12)); };
