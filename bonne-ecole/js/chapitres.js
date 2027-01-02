// La page d'une matière : tous les chapitres de la classe, tous ouverts. L'enfant va droit à celui qu'il voit en cours.
import { lecons } from '../programme/index.js';
import { nbFaites, faite, escaleFinie } from './progres.js';
import { points } from './save.js';
import { nu } from './texte.js';
import { I } from './dessins.js';
export const COURT = ['Cours', 'Exercices', 'Défi'], FAIT = '<svg viewBox="0 0 24 24" class="i" aria-hidden="true"><path d="M5 12.500 10 17.500 19.500 7"/></svg>';
/** Ce que l'on cherche, sans accents ni majuscules. */
export const simple = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[’']/g, ' ');
/** ouvert : l'identifiant d'une leçon dont le chapitre s'affiche déplié. dans : ce qui suit l'adresse d'une leçon citée par un autre cahier. */
export function liste(e, M, c, ouvert, dans) {
  const toutes = lecons(M, c); let no = 0;
  return M.plan[c].parties.map(q => `<section class="partie"><h2>${q.nom}</h2>${q.chapitres.map(ch => {
    no++; const l = toutes.filter(x => x.chapitre === ch), n = l.reduce((t, x) => t + nbFaites(e.faits[x.id]), 0), fini = escaleFinie(e, l);
    if (!l.length) return `<div class="chap bientot"><span class="no">${no}</span><span><b>${ch.titre}</b><small>Bientôt</small></span></div>`;
    return `<details class="chap${fini ? ' fini' : ''}"${l.some(x => x.id === ouvert) ? ' open' : ''} data-mots="${simple(nu([ch.titre, ch.notions, q.nom, ...l.map(x => x.titre)].join(' '))).replace(/"/g, '')}"><summary><span class="no">${fini ? FAIT : no}</span><span><b>${ch.titre}</b><small>${ch.notions}</small>${n && !fini ? `<span class="jauge" role="img" aria-label="${n} étape${n > 1 ? 's' : ''} sur ${l.length * 3}"><i style="width:${n / l.length / 3 * 100}%"></i></span>` : ''}</span>${I.suite}</summary>
      <div class="lecons">${l.map(x => { const f = e.faits[x.id]; return `<div class="lec"><h3>${x.titre}</h3>${faite(f, 2) ? etoiles(points(f)) : ''}<div class="choix3">${COURT.map((t, k) => { const ok = faite(f, k); return `<a href="#/lecon/${x.id}/${k}${dans(x.id)}" class="${ok ? 'ok' : ''}" aria-label="${x.titre}, ${t}${ok ? k ? `, ${k === 1 ? f.a : f.b} % au mieux` : ', lu' : ''}">${ok ? FAIT : [I.livre, I.haltere, I.eclair][k]}<span>${t}</span>${ok && k ? `<small>${k === 1 ? f.a : f.b} %</small>` : ''}</a>`; }).join('')}</div></div>`; }).join('')}</div></details>`;
  }).join('')}</section>`).join('');
}
export const etoiles = n => `<span class="ets" role="img" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 3">${[0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i < n ? 'on' : ''}" aria-hidden="true"><path d="M12 3l2.800 5.800 6.300.9-4.600 4.400 1.100 6.300L12 17.400 6.400 20.400 7.500 14.100 2.900 9.700 9.200 8.800Z"/></svg>`).join('')}</span>`;
