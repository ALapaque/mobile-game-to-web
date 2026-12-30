// Règles, sans affichage. Rôles : 'mouton' (le mot du groupe), 'loup' (un mot voisin, sans le savoir), 'renard' (aucun mot).
import { THEMES } from './mots.js';
export const MIN = 3, MAX = 12;
export const POINTS = { mouton: 3, intrus: 5, renard: 8 };
// Les moutons sont toujours plus nombreux que les intrus au départ.
export const maxIntrus = n => Math.floor((n - 1) / 2);
export const conseil = n => ({ loups: n < 7 ? 1 : n < 10 ? 2 : 3, renards: n < 5 ? 0 : 1 });
// Ramène un réglage dans les limites, sans toucher au rôle que l'on vient de changer.
export function borne(n, loups, renards, garde = 'loups') {
  const m = maxIntrus(n); loups = Math.min(m, Math.max(0, loups)); renards = Math.min(m, Math.max(0, renards));
  if (loups + renards > m) garde === 'loups' ? renards = m - loups : loups = m - renards;
  if (loups + renards === 0) garde === 'loups' ? renards = 1 : loups = 1;
  return { loups, renards };
}
const de = (n, hasard) => Math.floor(hasard() * n);
function melange(a, hasard) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = de(i + 1, hasard); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// Tire une paire jamais vue ; quand tout est vu, on oublie les plus anciennes.
export function tirer(themes, vus, hasard = Math.random) {
  const tout = themes.filter(k => THEMES[k]).flatMap(k => THEMES[k].paires), cle = p => p.join('/');
  const pool = tout.length ? tout : Object.values(THEMES).flatMap(x => x.paires);
  let reste = pool.filter(p => !vus.includes(cle(p)));
  if (!reste.length) { const recents = pool.map(cle).sort((a, b) => vus.lastIndexOf(b) - vus.lastIndexOf(a)).slice(0, Math.floor(pool.length / 3)); reste = pool.filter(p => !recents.includes(cle(p))); }
  const p = reste[de(reste.length, hasard)]; return { cle: cle(p), mots: hasard() < .5 ? [...p] : [p[1], p[0]] };
}
export function creer(n, loups, renards, mots, hasard = Math.random) {
  const roles = melange([...Array(loups).fill('loup'), ...Array(renards).fill('renard'), ...Array(n - loups - renards).fill('mouton')], hasard);
  // Le renard n'ouvre jamais le premier tour : il n'aurait rien entendu.
  const debut = melange(roles.map((_, i) => i).filter(i => roles[i] !== 'renard'), hasard)[0];
  return { phase: 'distribue', i: 0, mots, roles, morts: [], tour: 1, debut, cible: null, gagne: null };
}
export const vivants = p => p.roles.map((_, i) => i).filter(i => !p.morts.includes(i));
export const ordre = p => { const v = vivants(p), k = Math.max(0, v.indexOf(p.debut)); return [...v.slice(k), ...v.slice(0, k)]; };
export const reste = p => { const r = { mouton: 0, loup: 0, renard: 0 }; for (const i of vivants(p)) r[p.roles[i]]++; return r; };
export function tourSuivant(p, hasard = Math.random) { const v = vivants(p); p.tour++; p.phase = 'parole'; p.cible = null; p.debut = v[de(v.length, hasard)]; }
// Qui a gagné ? null tant que la partie continue.
export function issue(p) { const r = reste(p); return r.loup + r.renard === 0 ? { camp: 'mouton' } : r.mouton <= 1 ? { camp: 'intrus' } : null; }
export const gagnants = p => p.roles.map((r, i) => i).filter(i => p.gagne.camp === 'renard' ? i === p.gagne.qui : (p.roles[i] === 'mouton') === (p.gagne.camp === 'mouton'));

const nu = s => s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/^(le|la|les|l|un|une|des|du|de la|de l)\s+/, '').split(' ').map(m => m.length > 3 ? m.replace(/[sx]$/, '') : m).join('');
function ecart(a, b) { let l = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const m = [i]; for (let j = 1; j <= b.length; j++) m[j] = Math.min(l[j] + 1, m[j - 1] + 1, l[j - 1] + (a[i - 1] !== b[j - 1])); l = m; } return l[b.length]; }
// Accents, articles, pluriels et une faute de frappe sont pardonnés, sauf si la réponse est l'autre mot de la paire.
export function devine(texte, [bon, autre]) { const a = nu(texte), b = nu(bon); return !!a && (a === b || (a !== nu(autre) && b.length > 4 && ecart(a, b) <= 1)); }
