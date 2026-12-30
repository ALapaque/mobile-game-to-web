// L'orchestre : un métronome qui programme chaque note un peu en avance, à l'échantillon près.
import { AMBIANCES, OBJETS } from './musique.js';
import { BANQUE } from './banque.js';
export const PLACES = 7, VIDE = '-------.0.-';
const AVANCE = .16, sons = {};
let ac, sortie, piece, minuteur, prochain = 0, pas = 0, t0 = 0, amb = 0, rangs = Array(PLACES).fill(null), solo = -1, fete = -1, attente = false;
export const file = [];                       // ce qui doit bouger à l'écran, et quand
export const horloge = () => ac ? ac.currentTime - Math.min(.25, ac.outputLatency || ac.baseLatency || 0) : 0;
export const pasCourant = () => pas, ambiance = () => amb, enMarche = () => !!minuteur && ac?.state === 'running';
export let surPas = () => { }; export const ecoute = f => { surPas = f; };

/* ---------- état : « 7 objets . muets . solo » en texte, pour garder, rejouer et partager ---------- */
export const lireEtat = s => { const m = /^([0-9a-f-]{7})\.([0-9a-f]{1,2})\.([0-6-])$/.exec(s); if (!m) return null; const o = [...m[1]].map(c => c === '-' ? null : parseInt(c, 16)), p = o.filter(x => x != null); if (new Set(p).size !== p.length) return null; const so = m[3] === '-' ? -1 : +m[3]; return { o, muet: parseInt(m[2], 16) & 127, solo: so >= 0 && o[so] != null ? so : -1 }; };
export const etat = () => rangs.map(r => r ? r.o.toString(16) : '-').join('') + '.' + rangs.reduce((s, r, i) => s | (r?.muet ? 1 << i : 0), 0).toString(16) + '.' + (solo < 0 ? '-' : solo);
/** Met la scène dans cet état. Un objet déjà présent garde sa place dans la musique, même s'il change de rang. */
export function poser(s, quand) {
  const n = lireEtat(s); if (!n) return; const t = quand ?? ac?.currentTime ?? 0, old = rangs, temps = AMBIANCES[amb].temps;
  rangs = n.o.map((o, i) => { if (o == null) return null; const r = old.find(x => x?.o === o) || { o, depuis: quand != null ? pas : Math.ceil(pas / temps) * temps, gain: null }; r.muet = !!(n.muet >> i & 1); return r; });
  solo = n.solo; for (const r of old) if (r && !rangs.includes(r) && r.gain) { r.gain.gain.setTargetAtTime(0, t, .03); const g = r.gain; setTimeout(() => g.disconnect(), 900); }
  rangs.forEach((r, i) => { if (r?.gain) r.gain.gain.setTargetAtTime(vol(r, i), t, .02); });
}
const vol = (r, i) => r.muet || (solo >= 0 && solo !== i) ? 0 : 1;

/* ---------- sons ---------- */
function salle(c) { const n = c.sampleRate * 1.1, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { y += (Math.random() * 2 - 1 - y) * .45; d[i] = i < 400 ? 0 : y * (1 - i / n) ** 3.5; } } return b; }
function table(c) {
  const lim = c.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 8; lim.attack.value = .002; lim.release.value = .16; lim.knee.value = 8;
  const m = c.createGain(); m.gain.value = .7; m.connect(lim); lim.connect(c.destination); const v = c.createConvolver(); v.buffer = salle(c); const g = c.createGain(); g.gain.value = .22; v.connect(g); g.connect(m); return [m, v];
}
const charger = k => fetch(`sounds/${k}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(d => new Promise((ok, ko) => { const p = ac.decodeAudioData(d, ok, ko); p?.catch?.(ko); })).then(b => {
  const x = b.getChannelData(0), fin = Math.min(x.length, b.sampleRate * .2); let m = 0, at = 0; for (let i = 0; i < fin; i++) if (Math.abs(x[i]) > m) { m = Math.abs(x[i]); at = i; } sons[k] = { b, z: at / b.sampleRate };
});
let chargement;
/** Appelé au premier toucher : l'iPhone n'autorise le son qu'à ce moment. */
export function reveiller() {
  if (!ac) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }   // sinon l'interrupteur silencieux coupe la musique
    ac = new (window.AudioContext || window.webkitAudioContext)(); [sortie, piece] = table(ac); charge();
  }
  if (ac.state !== 'running') ac.resume().catch(() => { });
  return chargement;
}
function charge() { chargement = Promise.allSettled(OBJETS.filter(k => !sons[k]).map(charger)).then(r => { if (r.some(x => x.status === 'rejected')) chargement = null; }); }
export const manque = () => ac && !chargement ? (charge(), true) : false;
export const dormir = () => ac?.suspend().catch(() => { });
function rang(c, r, i, out, rev) { const g = c.createGain(), p = c.createStereoPanner?.(); g.gain.value = vol(r, i); const x = (i < 3 ? (i - 1) * .3 : (i - 4.5) * .22); if (p) { p.pan.value = r.o < 1 || r.o === 4 || r.o === 14 ? 0 : x; g.connect(p); } const f = p || g; f.connect(out); const s = c.createGain(); s.gain.value = r.o < 1 || r.o === 4 ? .12 : r.o < 4 ? .5 : 1; f.connect(s); s.connect(rev); return g; }
const LENT = [6, 10, 13, 15];   // attaque douce : ils partent un rien plus tôt pour tomber sur le temps
/** Une note : l'échantillon le plus proche, ramené à la bonne hauteur, coupé à la bonne durée. */
function note(c, o, h, t, d, v, out) {
  const k = OBJETS[o], s = sons[k]; if (!s) return; const [vo, ech] = BANQUE[k], e = ech.reduce((a, b) => Math.abs(b[0] - h) < Math.abs(a[0] - h) ? b : a), taux = o < 4 ? 1 : 2 ** ((h - e[0]) / 12);
  const src = c.createBufferSource(), g = c.createGain(), fin = Math.min(o < 4 ? e[2] : d, e[2] / taux); src.buffer = s.b; src.playbackRate.value = taux; const tenu = o === 6 || (o > 7 && o !== 11 && o !== 14), rel = tenu ? .07 : .22; if (LENT.includes(o)) t -= .03;
  g.gain.setValueAtTime(vo * v, t); if (o > 3) { const f = Math.max(.03, tenu ? fin - .02 : Math.max(fin, .35)); g.gain.setValueAtTime(vo * v, t + f); g.gain.setTargetAtTime(0, t + f, rel / 3); }
  src.connect(g); g.connect(out); src.start(t, s.z + e[1], e[2]);
}
const temps = (a, p) => p * a.dt + (p % 2 ? a.swing * a.dt : 0);
function jouer(c, p, base, rs, out, rev, voir) {
  const a = AMBIANCES[amb], q = p % a.total, t = base + temps(a, p);
  rs.forEach((r, i) => {
    if (!r || p < r.depuis) return; let n = a.jeu[r.o][q], d = n?.d;
    if (!n && p === r.depuis && r.o > 3) for (let b = 1; b < 14 && b <= q && !n; b++) { const m = a.jeu[r.o][q - b]; if (m) { if (m.d - b >= a.temps) { n = m; d = m.d - b; } break; } }   // entre au milieu d'une note tenue
    if (!n) return; if (!r.gain || r.ctx !== c) { r.gain = rang(c, r, i, out, rev); r.ctx = c; }
    n.n.forEach(h => note(c, r.o, h, t, d * a.dt * .96, n.v * (r.o < 4 ? .94 + Math.random() * .12 : 1) / (n.n.length > 1 ? 1.5 : 1), r.gain)); voir?.({ t, i, o: r.o, d: d * a.dt, v: n.v });
  });
  // Le bouquet d'un secret : cloches et cuivres sur les accords du morceau
  if (fete >= 0 && p >= fete) {
    const m = Math.floor((p - fete) / a.pas), nb = a.temps === 2 ? 8 : 4; if (m >= nb) { fete = -1; return; }
    const N = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 }, ch = a.accords[Math.floor(q / a.pas)].split(' ').slice(0, 3).map(x => N[x]).sort((x, y) => x - y), j = q % a.pas, k = a.temps === 2 ? j : j / 2;
    if (Number.isInteger(k)) note(c, 11, 84 + ch[k % 3] + 12 * (Math.floor(k / 3) % 2), t, .5, .9, out);
    if (j === 0 || j === a.pas - a.temps) ch.forEach(x => note(c, 9, 60 + x + (x < 4 ? 12 : 0), t, a.dt * a.temps * .8, .55, out));
    if (j % a.temps === 0) note(c, 3, 0, t, .3, .6, out); if (m === nb - 1 && j >= a.pas / 2) note(c, 1, 0, t, .3, .3 + .6 * j / a.pas, out);
  }
}
function battre() {
  if (!ac || ac.state !== 'running') return; const a = AMBIANCES[amb];
  if (attente) { t0 = ac.currentTime + .08; pas = 0; attente = false; }
  if (t0 + temps(a, pas) < ac.currentTime - .3) t0 = ac.currentTime + .05 - temps(a, pas);          // la page a dormi : on reprend sans rattraper
  while (t0 + temps(a, pas) < ac.currentTime + AVANCE) { const t = t0 + temps(a, pas); surPas(pas, t); jouer(ac, pas, t0, rangs, sortie, piece, x => file.push(x)); if (pas % a.temps === 0) file.push({ t, bat: pas / a.temps }); pas++; }
}
export function demarrer() { if (minuteur) return; attente = true; minuteur = setInterval(battre, 25); battre(); }
export function repartir() { rangs.forEach(r => { if (r) r.depuis = 0; }); pas = 0; attente = true; fete = -1; file.length = 0; }
export function arreter() { clearInterval(minuteur); minuteur = 0; file.length = 0; fete = -1; }
export function changer(a) { rangs.forEach(r => { if (r?.gain) { const g = r.gain; g.gain.setTargetAtTime(0, ac.currentTime, .05); setTimeout(() => g.disconnect(), 600); r.gain = null; } }); amb = a; repartir(); }
/** Lance le bouquet à la mesure suivante ; rend sa durée d'attente et sa longueur en secondes. */
export function bouquet() { const a = AMBIANCES[amb]; fete = Math.ceil((pas + 1) / a.pas) * a.pas; return [Math.max(0, t0 + temps(a, fete) - (ac?.currentTime || 0)), a.dt * a.pas * (a.temps === 2 ? 8 : 4)]; }
/** Pour les mesures (tools/mesurer.mjs) : rend la boucle dans un tampon. */
export async function rendre(s, a, avecFete) {
  await reveiller(); const old = [rangs, amb, solo, fete], A = AMBIANCES[a], n = lireEtat(s), c = new OfflineAudioContext(2, Math.ceil(44100 * (A.total * A.dt + 1.5)), 44100), [out, rev] = table(c); amb = a; solo = -1; fete = avecFete ? 0 : -1; const rs = n.o.map(o => o == null ? null : { o, depuis: 0, muet: false });
  for (let p = 0; p < A.total; p++) jouer(c, p, .05, rs, out, rev); [rangs, amb, solo, fete] = old; return c.startRendering();
}
