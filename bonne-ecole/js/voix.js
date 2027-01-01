// La voix des leçons. D'abord l'enregistrement (voix/<leçon>.bin) ; s'il manque, la voix du téléphone prend le relais, aussi sans réseau.
// Un texte à dire peut mêler les langues : « En anglais, on dit [[she plays]]. » Chaque morceau a sa langue et son enregistrement.
import { nu } from './texte.js';
const LOCALE = { fr: 'fr-FR', en: 'en-GB', es: 'es-ES' }, ICI = new URL('../', import.meta.url), CACHE = 'bonne-ecole-voix';
export const empreinte = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (const c of s) { const k = c.codePointAt(0); a = Math.imul(a ^ k, 2654435761); b = Math.imul(b ^ k, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (b >>> 0).toString(16).padStart(8, '0') + (a >>> 0).toString(16).padStart(8, '0'); };
/** Découpe un texte en morceaux d'une seule langue : [{ t, l, k }]. k nomme l'enregistrement. */
export const morceaux = (texte, langue = 'en') => String(texte).split(/\[\[(.+?)\]\]/).map((t, i) => ({ t: nu(t), l: i % 2 ? langue : 'fr' })).filter(m => /[\p{L}\p{N}]/u.test(m.t)).map(m => ({ ...m, k: empreinte(m.l + ' ' + m.t) }));
export const contexte = () => ac;
let ac, son = {}, lecon = null, tour = 0, source = null;
/** À appeler pendant un toucher : iOS n'ouvre le son qu'à ce moment. */
export function reveille() {
  // « playback » : le bouton silencieux de l'iPhone ne coupe pas la leçon
  try { if (!ac) { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { } ac = new (window.AudioContext || window.webkitAudioContext)(); } if (ac.state !== 'running') ac.resume().catch(() => { }); } catch { ac = null; }
}
/** Prépare l'enregistrement d'une leçon. Il reste sur le téléphone une fois reçu. */
export async function prepare(id) {
  lecon = id; son = {}; const u = new URL(`voix/${id}.bin`, ICI).href;
  try {
    const c = await globalThis.caches?.open(CACHE).catch(() => null), net = fetch(u, { cache: 'no-cache' }).then(r => { if (!r.ok) throw r.status; c?.put(u, r.clone()); return r; });
    const r = navigator.onLine ? await net.catch(e => e === 404 ? null : c?.match(u)) : await c?.match(u); net.catch(() => { }); if (!r || lecon !== id) return;
    const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0), index = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n)));
    if (lecon === id) son = Object.fromEntries(Object.entries(index).map(([k, [o, l]]) => [k, b.slice(4 + n + o, 4 + n + o + l)]));
  } catch { /* pas d'enregistrement : la voix du téléphone */ }
}
const voixDe = l => { const v = speechSynthesis.getVoices().filter(v => v.lang.replace('_', '-').startsWith(l)), lo = LOCALE[l]; return v.find(v => v.lang.replace('_', '-') === lo && /premium|enhanced|améliorée/i.test(v.name)) || v.find(v => v.lang.replace('_', '-') === lo) || v[0]; };
const jouer = (b, mien) => new Promise((ok, ko) => { const p = ac.decodeAudioData(b.slice(0), d => { if (mien !== tour) return ok(); source = ac.createBufferSource(); source.buffer = d; source.connect(ac.destination); source.onended = ok; source.start(); }, ko); p?.catch?.(ko); });
const parler = (m, lent) => new Promise(ok => {
  if (!globalThis.speechSynthesis) return ok(); const u = new SpeechSynthesisUtterance(m.t), v = voixDe(m.l); u.lang = LOCALE[m.l]; if (v) u.voice = v; u.rate = lent ? .7 : .95;
  const fin = () => { clearTimeout(t); ok(); }, t = setTimeout(fin, 4000 + m.t.length * 160); u.onend = u.onerror = fin; speechSynthesis.speak(u);   // certains téléphones n'annoncent jamais la fin
});
export function tais() { tour++; try { source?.stop(); } catch { } source = null; try { speechSynthesis.cancel(); } catch { } }
/** Lit un texte jusqu'au bout. Rend vrai s'il n'a pas été interrompu. */
export async function dis(texte, { langue = 'en', lent = false } = {}) {
  tais(); const mien = tour; reveille();
  for (const m of morceaux(texte, langue)) {
    if (mien !== tour) return false;
    if (son[m.k] && ac && !lent) await jouer(son[m.k], mien).catch(() => parler(m, lent)); else await parler(m, lent);
  }
  return mien === tour;
}
/** Un mot étranger seul : il se dit dans sa langue. */
export const mot = (t, langue, lent) => dis(`[[${t}]]`, { langue, lent });
