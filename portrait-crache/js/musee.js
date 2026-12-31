// La salle du musée : les pièces s'installent au fil des votes, et le mur garde une tache par question jouée.
// Tout ne dépend que de ce que la table voit déjà (votes passés, questions finies), jamais du contenu d'un vote.
import { ART, PEINTURES, tache } from './dessins.js';
import { play } from './audio.js';
const pieces = document.getElementById('pieces'), mur = document.getElementById('mur');
// Dessin, x en %, hauteur en % de l'écran, accroche : le plafond ou le sol. Dans l'ordre où ils arrivent.
const PLAN = [['palmier', 8, 17, 0], ['buste', 91, 21, 0], ['mobile', 91, 13, 1], ['dino', 27, 23, 0], ['lustre', 9, 12, 1], ['armure', 71, 22, 0], ['vase', 50, 16, 0]];
export const TOUT = PLAN.length;
const els = PLAN.map(([n, x, h, haut], i) => {
  const e = document.createElement('span'); e.className = 'piece' + (haut ? ' plafond' : ''); e.innerHTML = `<svg viewBox="${ART[n][0]}">${ART[n][1]}</svg>`;
  e.style.cssText = `left:${x}%;height:${h}%;--k:${i * 60}ms;z-index:${n === 'dino' ? 0 : 1}`; pieces.append(e); return e;
});
const TACHES = [[12, 24], [90, 40], [30, 52], [72, 17], [6, 48], [94, 62], [48, 30], [22, 10], [80, 52], [55, 60], [38, 14], [66, 38]];
let gen = 0, poses = 0;
export function installe(n, salles = 0, fete = false) {
  const g = ++gen; let k = 0;
  els.forEach((e, i) => { if (i >= n) e.classList.remove('la'); else if (!e.classList.contains('la')) setTimeout(() => { if (g !== gen) return; e.classList.add('la'); play('surgit', .9 + i * .05); }, 250 + 110 * k++); });
  pieces.classList.toggle('fete', fete);
  if (salles !== poses) { poses = salles; mur.innerHTML = Array.from({ length: Math.min(salles, TACHES.length) }, (_, i) => `<i style="left:${TACHES[i][0]}%;top:${TACHES[i][1]}%;--t:${88 + i * 37 % 70}px">${tache(PEINTURES[i % PEINTURES.length], i + 20)}</i>`).join(''); }
}
