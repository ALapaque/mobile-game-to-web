// Le narrateur : une voix enregistrée d'avance (voix/), donc la même sur tous les téléphones, et sans réseau.
// La synthèse vocale de Safari n'est pas utilisée : ses voix changent d'un iPhone à l'autre et rien ne garantit qu'elle parle.
import { tampon } from './prenoms.js';
const VOL = { vent: .5, grillons: .35, feu: .4, chouette: .45, chouette2: .45, hurle: .6, coq: .5, tir: .9, corbeau: .5, roulement: .6, page: .5, tambour: .8, cloche: .6, volet: .5, porte: .6, touche: .35, gagne: .6,
  glas: .7, douze: .7, violon: .55, peur: .6, lueur: .35, pas: .8, neige: .9, clous: .7, grince: .7, coeur: .8, orage: .9, pluie: .3, horloge: .7, foule: .3, grogne: .5, ronfle: .8, brindille: .8, souffle: .5, vaisselle: .7, casse: .8,
  // Les musiques : une seconde de rab de chaque côté, pour que la boucle ne s'entende pas
  m_conte: .5, m_nuit: .6, m_aube: .45, m_verdict: .5 };
let ac, fond, orchestre, morceau, on = true, index, voix, parole, boucles = []; const buf = {};
export let etat = 'vide';   // vide, charge, prete, absente
export const bruits = v => { on = v; if (fond) fond.gain.value = v ? 1 : 0; };
export const enMarche = () => ac?.state === 'running';
const decode = d => new Promise((ok, ko) => { const p = ac.decodeAudioData(d, ok, ko); p?.catch?.(ko); });
/** À appeler pendant un toucher : iOS n'ouvre le son qu'à ce moment. */
export function reveille() {
  try {
    if (!ac) {
      // Sans cette ligne, le bouton silencieux de l'iPhone coupe la voix
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }
      ac = new (window.AudioContext || window.webkitAudioContext)(); fond = ac.createGain(); fond.gain.value = on ? 1 : 0; fond.connect(ac.destination); orchestre = ac.createGain(); orchestre.connect(fond);
      for (const k in VOL) fetch(`sounds/${k}.mp3`).then(r => r.arrayBuffer()).then(decode).then(b => { buf[k] = b; }).catch(() => { });
    }
    if (ac.state !== 'running') return ac.resume().catch(() => { });
  } catch { ac = null; etat = 'absente'; }
  return Promise.resolve();
}
export const endors = () => { ac?.suspend?.().catch(() => { }); };
let demande;
/** Va chercher toute la voix d'un coup : la partie ne doit plus dépendre du réseau ensuite. */
export function charge() {
  if (etat === 'prete') return Promise.resolve(true);
  return demande ??= (async () => {
    etat = 'charge';
    try { const [i, v] = await Promise.all([fetch('voix/index.json').then(r => r.ok ? r.json() : Promise.reject()), fetch('voix/voix.bin').then(r => r.ok ? r.arrayBuffer() : Promise.reject())]); index = i; voix = v; etat = 'prete'; return true; } catch { etat = 'absente'; return false; } finally { demande = null; }
  })();
}
export function joue(k, apres = 0, force = 1) {
  if (!ac || !buf[k]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; g.gain.value = VOL[k] * force; s.connect(g); g.connect(fond); s.start(ac.currentTime + apres); return s;
}
/** La même note, plus haute à chaque fenêtre qui s'allume. */
export function note(i) { const s = joue('lueur'); if (s) s.playbackRate.value = 2 ** ([0, 3, 5, 7, 10, 12, 15, 17][i % 8] / 12); }
/** Fond sonore en boucle, qui se croise avec lui-même pour cacher la reprise. */
export function ambiance(...noms) {
  boucles.forEach(b => { b.fin = true; clearTimeout(b.t); try { b.g.gain.setTargetAtTime(0, ac.currentTime, .6); } catch { } }); boucles = []; if (!ac) return;
  for (const k of noms) {
    const b = { g: ac.createGain() }; b.g.gain.value = 0; b.g.gain.setTargetAtTime(1, ac.currentTime, 1.200); b.g.connect(fond); boucles.push(b);
    const tour = () => { if (b.fin) return; if (!buf[k] || !enMarche()) { b.t = setTimeout(tour, 400); return; } const d = Math.max(4, buf[k].duration), s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime; s.buffer = buf[k]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(VOL[k], t + 1.500); g.gain.setValueAtTime(VOL[k], t + d - 1.600); g.gain.linearRampToValueAtTime(0, t + d - .05); s.connect(g); g.connect(b.g); s.start(t); b.t = setTimeout(tour, (d - 1.600) * 1000); };
    tour();
  }
}
/** La musique, une à la fois. Elle se fait discrète dès que le narrateur parle. */
export function musique(nom) {
  if (!ac || morceau?.nom === nom) return; const t = ac.currentTime;
  if (morceau) { const m = morceau; clearTimeout(m.t); m.g.gain.setTargetAtTime(0, t, .7); setTimeout(() => { try { m.s?.stop(); } catch { } }, 4000); }
  morceau = null; if (!nom) return; const m = morceau = { nom, g: ac.createGain() }; m.g.gain.value = 0; m.g.connect(orchestre);
  const part = () => { if (morceau !== m) return; const b = buf['m_' + nom]; if (!b) { m.t = setTimeout(part, 500); return; } const s = m.s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 1; s.loopEnd = b.duration - 1; s.connect(m.g); s.start(0, 1); m.g.gain.setTargetAtTime(VOL['m_' + nom], ac.currentTime, 1.500); }; part();
}
const baisse = v => orchestre?.gain.setTargetAtTime(v ? .42 : 1, ac.currentTime, v ? .25 : .9);
export const duree = cle => index?.[cle]?.[2] || 0;
export function tais() { if (parole) { const p = parole; parole = null; try { p.onended = null; p.stop(); } catch { } baisse(false); } }
/** Dit une réplique, et répond quand elle est finie. Si le téléphone s'interrompt, elle reprend où elle en était.
 *  phrase(i) prévient au début de chaque phrase. silences[i] : secondes laissées après la phrase i, et fait(i) ce qui s'y passe. */
export async function dit(cle, { phrase, silences = {}, fait } = {}) {
  const e = index?.[cle]; if (!ac || !e) throw new Error('pas de voix : ' + cle);
  const b = await decode(voix.slice(e[0], e[0] + e[1])); tais(); const fins = [...(e[4] || []), b.duration], g = ac.createGain(); g.gain.value = 1.900; g.connect(ac.destination); baisse(true);
  return new Promise(ok => {
    const passe = (i, quand) => {
      const s = ac.createBufferSource(), de = i ? fins[i - 1] : 0; s.buffer = b; s.connect(g); parole = s; s.start(quand, de, Math.max(.01, fins[i] - de));
      s.onended = () => { if (parole !== s) return; const p = silences[i] || 0; if (p) fait?.(i); if (i === fins.length - 1) { baisse(false); return attente(p, s, () => { parole = null; ok(); }); } passe(i + 1, ac.currentTime + p); if (p > .4) { baisse(false); attente(p - .3, parole, () => { baisse(true); phrase?.(i + 1); }); } else phrase?.(i + 1); };
    };
    phrase?.(0); passe(0, 0);
  });
}
/** Dit un prénom enregistré au micro. */
export async function cite(x) {
  if (!ac) throw new Error('pas de son'); const b = tampon(ac, x); tais(); baisse(true);
  return new Promise(ok => { const s = parole = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = 1.9; s.connect(g); g.connect(ac.destination); s.start(); attente(b.duration + .05, s, () => { parole = null; baisse(false); ok(); }); });
}
/** Attend sur l'horloge du son, qui s'arrête avec lui. */
function attente(s, qui, f) { const fin = ac.currentTime + s, t = () => { if (parole !== qui) return; ac.currentTime >= fin ? f() : setTimeout(t, 60); }; t(); }
