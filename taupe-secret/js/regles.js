// Règles, sans affichage. Une taupe parmi les agents : tous connaissent le lieu sauf elle.
import { PAQUETS, LIEUX } from './lieux.js';
export const MIN = 3, MAX = 12, TIMBRES = 16, DUREE = [3, 15];
export const POINTS = { agents: 1, taupe: 3 };
export const conseil = n => Math.min(10, Math.max(5, n + 2));
const de = (n, h) => Math.floor(h() * n);
export function melange(a, h = Math.random) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = de(i + 1, h); [a[i], a[j]] = [a[j], a[i]]; } return a; }
// La taupe et celui qui commence sont tirés sans lien entre eux : l'ordre ne dit rien.
export function creer(n, { paquets, vus = [], duree }, h = Math.random) {
  let pool = paquets.filter(k => PAQUETS[k]).flatMap(k => Object.keys(PAQUETS[k].lieux)); if (!pool.length) pool = Object.keys(LIEUX);
  const recents = vus.filter(v => pool.includes(v)).slice(-Math.floor(pool.length * .6)), neufs = pool.filter(v => !recents.includes(v));
  const lieu = neufs[de(neufs.length, h)], planche = melange([lieu, ...melange(pool.filter(v => v !== lieu), h).slice(0, TIMBRES - 1)], h);
  let tas = []; const roles = Array.from({ length: n }, () => { if (!tas.length) tas = melange([0, 1, 2, 3, 4, 5], h); return tas.pop(); });
  return { phase: 'distribue', i: 0, lieu, planche, taupe: de(n, h), roles, debut: de(n, h), duree: duree * 60, reste: duree * 60, cible: null, essai: null, gagne: null };
}
// Une seule accusation, un seul essai pour la taupe : l'un ou l'autre finit la partie.
export const accuser = (p, i) => i === p.taupe ? { camp: 'agents', par: 'lampe' } : { camp: 'taupe', par: 'erreur' };
export const deviner = (p, lieu) => lieu === p.lieu ? { camp: 'taupe', par: 'lieu' } : { camp: 'agents', par: 'lieu' };
export const gain = (p, i) => (i === p.taupe) === (p.gagne.camp === 'taupe') ? POINTS[p.gagne.camp] : 0;
