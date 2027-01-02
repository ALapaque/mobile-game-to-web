// Le parcours d'une matière pour une classe : une île par partie du programme, une escale par chapitre, un phare à l'arrivée.
// On voit toujours d'où l'on part, où l'on est et où cela finit.
import { lecons } from '../programme/index.js';
import { nbFaites, faite, escaleFinie, suivante, ETAPES } from './progres.js';
import { points } from './save.js';
import { visage } from './pince.js';
import { I } from './dessins.js';
export const LARGE = 350;
const s = (w, h, c) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${c}</svg>`;
const DECOR = {
  palmier: s(92, 112, '<path fill="#b9783f" d="M42 108C40 76 44 56 52 36L60 40C53 60 51 80 54 108Z"/><path fill="#1fa35f" d="M56 38C36 18 14 22 4 40 24 32 40 34 56 38ZM56 38C64 12 84 12 90 28 76 26 66 30 56 38ZM56 38C34 36 22 50 22 68 34 52 44 44 56 38ZM56 38C76 36 88 48 88 64 78 50 68 44 56 38Z"/><path fill="#14824a" d="M56 38C48 18 56 6 68 2 68 16 64 28 56 38Z"/><circle cx="52" cy="42" r="5" fill="#7b4a22"/><circle cx="61" cy="43" r="5" fill="#7b4a22"/>'),
  parasol: s(92, 96, '<path stroke="#8a5a33" stroke-width="5" stroke-linecap="round" d="M50 24 42 92"/><path fill="#ff5a4d" d="M6 46C10 12 74 -4 90 34Z"/><path fill="#fff" d="M26 43C26 24 40 12 52 12 46 22 44 30 44 41ZM62 38C66 28 62 18 52 12 72 10 84 20 90 34Z"/>'),
  chateau: s(92, 78, '<path fill="#f0b95a" d="M8 74V38H14V44H20V38H26V44H32V38H38V52H54V38H60V44H66V38H72V44H78V38H84V74Z"/><path fill="#d99a35" d="M40 74V62A6 6 0 0 1 52 62V74Z"/><path stroke="#8a5a33" stroke-width="3" d="M46 52V16"/><path fill="#2f9bff" d="M46 16 68 24 46 32Z"/>'),
  bateau: s(100, 88, '<path fill="#fff" d="M48 8V60H14Z"/><path fill="#ffc61a" d="M54 20V60H82Z"/><path fill="#d3422f" d="M6 64H94L82 82H18Z"/><path fill="#a62d1d" d="M14 76H86L82 82H18Z"/>'),
  corail: s(84, 88, '<path fill="none" stroke="#ff6f91" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" d="M42 84V48M42 62 20 46V24M42 54 64 38V14M20 38 8 28M64 28 76 22M42 48V22"/>'),
  algue: s(64, 96, '<path fill="none" stroke="#1ca77a" stroke-width="9" stroke-linecap="round" d="M20 92C6 74 32 62 18 42 8 26 22 18 20 6"/><path fill="none" stroke="#12805b" stroke-width="9" stroke-linecap="round" d="M44 92C58 78 34 66 46 50 54 40 46 32 46 26"/>'),
  poisson: s(88, 56, '<path fill="#ffb01f" d="M60 28 84 8C78 22 78 34 84 48Z"/><path fill="#ffb01f" d="M4 28C18 0 52 2 66 28 52 54 18 56 4 28Z"/><path fill="#fff" d="M32 9C38 20 38 36 32 47L42 46C47 34 47 22 42 10Z"/><circle cx="18" cy="24" r="4" fill="#16212e"/>'),
  etoile: s(64, 62, '<path fill="#ff8a3d" stroke="#ff8a3d" stroke-width="8" stroke-linejoin="round" d="M32 8 39 24 57 26 43 38 47 55 32 46 17 55 21 38 7 26 25 24Z"/><g fill="#ffd0a6"><circle cx="32" cy="22" r="2.500"/><circle cx="32" cy="33" r="3"/><circle cx="22" cy="30" r="2"/><circle cx="42" cy="30" r="2"/></g>'),
  rocher: s(92, 62, '<path fill="#8796a8" d="M4 58C4 34 20 30 28 32 32 8 62 6 66 26 82 24 90 40 88 58Z"/><path fill="#a9b6c5" d="M28 32C32 8 62 6 66 26 52 20 40 24 28 32Z"/>'),
  glace: s(96, 78, '<path fill="#fff" d="M8 72 30 20 46 38 60 8 90 72Z"/><path fill="#b9dcf5" d="M60 8 90 72H56L66 46Z"/><path fill="#b9dcf5" d="M30 20 38 72H24Z"/>'),
  meduse: s(72, 90, '<path fill="#c58bff" d="M6 40C6 -6 66 -6 66 40 58 34 54 46 46 40 40 34 32 34 26 40 18 46 14 34 6 40Z"/><path fill="none" stroke="#a365ea" stroke-width="5" stroke-linecap="round" d="M20 48C14 60 26 66 18 82M36 46C42 60 30 68 36 86M52 48C58 60 46 66 54 82"/>'),
};
const PHARE = s(150, 210, '<path fill="#ffe9a3" opacity=".75" d="M75 52 0 22V76ZM75 52 150 22V76Z"/><path fill="#8796a8" d="M10 206C14 176 44 172 58 182 78 166 128 172 140 206Z"/><path fill="#fff" d="M54 70H96L106 186H44Z"/><path fill="#e0354a" d="M52 92H98L101 120H49ZM47 148H103L106 178H44Z"/><path fill="#16324f" d="M48 64H102V72H48Z"/><path fill="#ffd23f" d="M58 40H92V64H58Z"/><path fill="#e0354a" d="M52 42C54 22 96 22 98 42Z"/><circle cx="75" cy="22" r="5" fill="#16324f"/><path fill="#16324f" d="M67 186V168A8 8 0 0 1 83 168V186Z"/>');
const MONDES = [['plage', ['palmier', 'parasol', 'chateau']], ['lagon', ['poisson', 'bateau', 'etoile']], ['recif', ['corail', 'algue', 'poisson']], ['falaise', ['rocher', 'etoile', 'palmier']], ['profond', ['meduse', 'algue', 'corail']], ['pole', ['glace', 'bateau', 'rocher']]];
const COFFRE = ouvert => `<svg viewBox="0 0 70 62" aria-hidden="true">${ouvert ? '<path fill="#8a4b1f" d="M6 24 12 4H58L64 24Z"/><path fill="#5d2f10" d="M8 24H62V32H8Z"/><g fill="#ffd23f"><circle cx="22" cy="25" r="7"/><circle cx="36" cy="21" r="8"/><circle cx="49" cy="26" r="7"/></g>' : '<path fill="#a65d2a" d="M6 30V22A16 16 0 0 1 22 6H48A16 16 0 0 1 64 22V30Z"/>'}<path fill="#a65d2a" d="M6 30H64V58H6Z"/><path fill="#ffc61a" d="M6 28H64V34H6ZM29 28H41V43H29Z"/><path fill="#7a3f17" d="M33 33H37V39H33Z"/></svg>`;
const ICONE = [I.livre, I.haltere, I.eclair];
/** Les points du parcours, du départ au phare. Rend le HTML et les coordonnées de chaque étape. */
export function trace(e, M, c) {
  const P = M.plan[c], toutes = lecons(M, c), va = suivante(e, M, c); let pas = 0, no = 0, deco = 0; const total = P.parties.reduce((t, q) => t + q.chapitres.length, 0);
  const html = P.parties.map((q, i) => {
    const [monde, objets] = MONDES[i % 6], pts = [[LARGE / 2, 0]], h = []; let y = 96;
    const objet = (x, y) => { const o = DECOR[objets[deco++ % 3]]; h.push(`<span class="objet" style="${x > LARGE / 2 ? 'left:0' : 'right:0'};top:${y}px">${o}</span>`); };
    for (const ch of q.chapitres) {
      no++; const l = toutes.filter(x => x.chapitre === ch);
      if (!l.length) {   // pas encore écrite : une petite bouée, pour voir le chemin qui reste
        const g = no % 2, x = g ? 52 : LARGE - 52; pts.push([x, y + 30]);
        h.push(`<div class="bouee" style="left:${x - 22}px;top:${y + 8}px">${no}</div><div class="avenir ${g ? '' : 'd'}" style="top:${y}px"><b>${ch.titre}</b><small>${ch.notions}</small></div>`); y += 86; continue;
      }
      const n = l.reduce((t, x) => t + nbFaites(e.faits[x.id]), 0), fini = escaleFinie(e, l), ici = l.some(x => x.id === va?.l.id);
      h.push(`<section class="escale${fini ? ' finie' : ''}" style="top:${y}px"><small>Escale ${no} sur ${total}</small><h3>${ch.titre}</h3><span class="jauge"><i style="width:${n / l.length / 3 * 100}%"></i></span><small>${fini ? 'Terminée' : `${n} étape${n > 1 ? 's' : ''} sur ${l.length * 3}`}</small></section>`); pts.push([LARGE / 2, y + 50]); y += 148;
      l.forEach((x, j) => {
        if (l.length > 1) { h.push(`<p class="nomlecon" style="top:${y}px">${x.titre}</p>`); y += 44; }
        ETAPES.forEach((E, k) => {
          const f = e.faits[x.id], ok = faite(f, k), libre = ok || k === 0 || faite(f, k - 1), moi = ici && va.l.id === x.id && va.k === k, X = LARGE / 2 + Math.round(Math.sin((pas++ + .4) * 1.05) * 74); pts.push([X, y + 42]);
          if (k === 1) objet(X, y - 14);
          h.push(`<button type="button" class="noeud ${ok ? 'ok' : libre ? 'libre' : 'ferme'}${moi ? ' moi' : ''}" data-l="${x.id}" data-k="${k}" style="left:${X - 41}px;top:${y}px" aria-label="${x.titre}, ${E.nom}${ok ? ', faite' : libre ? '' : ', à débloquer'}">${ok || libre ? ICONE[k] : I.cadenas}</button>`);
          if (k === 2 && ok) h.push(`<span class="etoiles" style="left:${X - 41}px;top:${y + 82}px">${etoiles(points(f))}</span>`);
          if (moi) h.push(`<span class="ici" style="left:${X > LARGE / 2 ? X - 128 : X + 44}px;top:${y - 8}px">${visage(e)}</span>`);
          y += 112;
        });
      });
      pts.push([LARGE / 2, y + 30]); h.push(`<button type="button" class="coffre${fini ? ' ouvert' : ''}" data-coffre="${ch.titre}" data-sorte="${l.every(x => x.citee) ? 'cite' : e.coffres[`${M.id}/${c}/${ch.id}`] ? 'gagne' : ''}" style="top:${y - 4}px" aria-label="Coffre de l’escale${fini ? ', ouvert' : ''}">${COFFRE(fini)}</button>`); y += 108;
    }
    y += 24; pts.push([LARGE / 2, y]);
    let d = `M${pts[0]}`; for (let k = 1; k < pts.length; k++) { const [a, b] = pts[k - 1], [x, z] = pts[k], m = (b + z) / 2; d += `C${a} ${m} ${x} ${m} ${x} ${z}`; }
    return `<div class="monde ${monde}"><h2><small>Île ${i + 1} sur ${P.parties.length}</small>${q.nom}</h2><div class="sentier" style="height:${y}px"><svg class="fil" viewBox="0 0 ${LARGE} ${y}" width="${LARGE}" height="${y}" aria-hidden="true"><path d="${d}"/><path class="pas" d="${d}"/></svg>${h.join('')}</div></div>`;
  }).join('');
  return `${html}<div class="monde arrivee">${PHARE}<h2><small>Arrivée</small>Le phare : ton année de ${M.nom.toLowerCase()} est finie</h2></div>`;
}
export const etoiles = n => `<span class="ets" role="img" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 3">${[0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i < n ? 'on' : ''}" aria-hidden="true"><path d="M12 3l2.800 5.800 6.300.9-4.600 4.400 1.100 6.300L12 17.400 6.400 20.400 7.500 14.100 2.900 9.700 9.200 8.800Z"/></svg>`).join('')}</span>`;
