// Les quatre pièces de la maison et ce que l'on y trouve.
import { ART } from './dessins.js';
/** set : [dessin, x %, hauteur %, bas %, façon d'arriver]. « sol » se lève, « fil » descend, « mur » s'ouvre. */
export const PIECES = [
  { id: 'faim', nom: 'Cuisine', mur: '#ffc548', mur2: '#f7b22c', sol: '#fff3dc', sol2: '#e8664c', plinthe: '#fffaf0', encre: '#5b2a0c', fond: '#e8553c', bord: '#b23423', vue: [31, 14, 25, 'arche'],
    set: [['cuisiniere', 84, 35, 25], ['frigo', 13, 42, 25], ['suspension', 71, 22, 0, 'fil'], ['bocaux', 85, 12, 61, 'mur'], ['fruits', 95, 19, 7], ['horloge', 11, 11, 70, 'mur'], ['piments', 51, 22, 0, 'fil'], ['poeles', 40, 14, 44, 'mur']] },
  { id: 'bain', nom: 'Salle de bain', mur: '#35bfae', mur2: '#28a898', sol: '#ffe3ea', sol2: '#ffc2d2', plinthe: '#fffaf0', encre: '#073f45', fond: '#0f6f78', bord: '#07484f', vue: [67, 14, 25, 'hublot'],
    set: [['baignoire', 47, 27, 26], ['lavabo', 90, 33, 23], ['canard', 13, 11, 15], ['fougere', 37, 23, 0, 'fil'], ['miroir', 92, 20, 57, 'mur'], ['echelle', 8, 40, 25], ['flacons', 88, 17, 6], ['marine', 13, 12, 68, 'mur']] },
  { id: 'jeu', nom: 'Salon', mur: '#ff8468', mur2: '#f47155', sol: '#a8482f', sol2: '#8f3823', plinthe: '#fff0dc', encre: '#4a1420', fond: '#b52f4c', bord: '#7f1a35', vue: [41, 14, 26, 'carre'],
    set: [['fauteuil', 83, 29, 23], ['gramophone', 14, 34, 24], ['cerfvolant', 75, 26, 0, 'fil'], ['cheval', 14, 20, 6], ['ballonCadre', 15, 16, 62, 'mur'], ['lampadaire', 58, 41, 27], ['cactus', 94, 20, 6], ['arc', 34, 10, 47, 'mur']] },
  { id: 'dodo', nom: 'Chambre', mur: '#7a63dc', mur2: '#6b52cc', sol: '#45319a', sol2: '#392784', plinthe: '#cfc0ff', encre: '#1d1258', fond: '#2f2380', bord: '#1a1254', vue: [38, 14, 26, 'hublot'],
    set: [['lit', 73, 32, 24], ['chevet', 13, 32, 24], ['lune', 73, 27, 0, 'fil'], ['ours', 91, 18, 5], ['fusee', 12, 16, 62, 'mur'], ['telescope', 38, 33, 27], ['etoiles', 55, 20, 0, 'fil'], ['coucou', 57, 17, 46, 'mur']] },
];
const MOTIF = {
  faim: p => `<pattern id="m0" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M20 6v28M6 20h28" stroke="${p.mur2}" stroke-width="5" stroke-linecap="round"/></pattern>`,
  bain: p => `<pattern id="m1" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M0 0H34M0 0V34" stroke="${p.mur2}" stroke-width="5"/></pattern>`,
  jeu: p => `<pattern id="m2" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M0 0h20v44H0Z" fill="${p.mur2}"/></pattern>`,
  dodo: p => `<pattern id="m3" width="56" height="56" patternUnits="userSpaceOnUse"><path d="M14 6l3 7l7 3l-7 3l-3 7l-3-7l-7-3l7-3Z" fill="${p.mur2}"/><circle cx="42" cy="42" r="5" fill="${p.mur2}"/></pattern>`,
};
const SOL = {
  faim: p => `<pattern id="s0" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M0 0h30v30H0ZM30 30h30v30H30Z" fill="${p.sol2}"/></pattern>`,
  bain: p => `<pattern id="s1" width="36" height="36" patternUnits="userSpaceOnUse"><circle cx="18" cy="18" r="13" fill="${p.sol2}"/></pattern>`,
  jeu: p => `<pattern id="s2" width="120" height="48" patternUnits="userSpaceOnUse"><path d="M0 2H120M0 26H120M34 2V26M92 26V50" stroke="${p.sol2}" stroke-width="4"/></pattern>`,
  dodo: p => `<pattern id="s3" width="90" height="36" patternUnits="userSpaceOnUse"><path d="M0 2H90M0 20H90M22 2V20M66 20V38" stroke="${p.sol2}" stroke-width="4"/></pattern>`,
};
const TAPIS = { faim: ['#4bab98', '#8fe0cb'], bain: ['#ff8fb0', '#ffc4d6'], jeu: ['#ffc83d', '#ffe39a'], dodo: ['#ff8fb0', '#ffd0df'] };
export function piece(p, i) {
  const [x, y, h, forme] = p.vue, [t, u] = TAPIS[p.id];
  return `<section class="piece" style="--mur:${p.mur};--plinthe:${p.plinthe};--sol:${p.sol}" aria-label="${p.nom}">
<svg class="fond"><defs>${MOTIF[p.id](p)}</defs><rect width="100%" height="100%" fill="url(#m${i})"/></svg><div class="plancher"><svg><defs>${SOL[p.id](p)}</defs><rect width="100%" height="100%" fill="url(#s${i})"/></svg></div>
<div class="vue ${forme}" style="left:${x}%;top:${y}%;height:${h}%"><i class="astre"></i><i class="vol"></i><i class="vol b"></i><b></b></div>
<svg class="tapis" viewBox="0 0 300 80" preserveAspectRatio="none"><ellipse cx="150" cy="42" rx="148" ry="37" fill="#1b1040" opacity=".2"/><ellipse cx="150" cy="38" rx="146" ry="36" fill="${t}"/><ellipse cx="150" cy="38" rx="122" ry="27" fill="none" stroke="${u}" stroke-width="6" stroke-dasharray="16 12"/></svg>
${p.set.map(([k, x, h, b, how = 'sol'], j) => `<span class="pop ${how}" style="left:${x}%;height:${h}%;${how === 'fil' ? '' : `bottom:${b}%;`}--t:${-j * 1.3}s;z-index:${how === 'sol' ? 30 - b : 1}">${ART[k]()}</span>`).join('')}</section>`;
}
/** Le ciel de la fenêtre suit l'heure du téléphone : [haut, bas, encre des astres]. */
export function ciel(h) { const K = [[0, '#141a4d', '#2f3a86'], [5.500, '#2f3a86', '#8a6bbd'], [7, '#6fa8f0', '#ffc8a0'], [9, '#4fa9f5', '#c4ecff'], [17, '#4fa9f5', '#c4ecff'], [19, '#5a6fd0', '#ff9d6b'], [21, '#232c70', '#5a4fa0'], [24, '#141a4d', '#2f3a86']]; const i = Math.max(1, K.findIndex(k => k[0] > h)), [a, b, c] = K[i - 1], [d, e, f] = K[i], t = (h - a) / (d - a), mix = (p, q) => '#' + [1, 3, 5].map(j => Math.round(parseInt(p.slice(j, j + 2), 16) * (1 - t) + parseInt(q.slice(j, j + 2), 16) * t).toString(16).padStart(2, '0')).join(''); return [mix(b, e), mix(c, f), h < 6.500 || h > 20]; }

/** Repas : [nom, prix, faim, joie, effet, niveau]. */
export const REPAS = { rosee: ['Rosée', 0, 8, 0], fraise: ['Fraise', 4, 14, 1], carotte: ['Carotte', 5, 17, 0], fromage: ['Fromage', 8, 24, 1], piment: ['Piment', 9, 12, 8, 'orage'], glace: ['Glace', 11, 18, 6, 'neige'], crepe: ['Crêpe', 13, 34, 3], pizza: ['Pizza', 18, 46, 4], sucette: ['Sucette', 20, 14, 18, 'arc'], gateau: ['Gâteau', 26, 55, 12, 'fete'] };
/** Vestiaire : [id, rayon, nom, prix, niveau]. */
export const VESTIAIRE = [
  ['pompon', 'tete', 'Bonnet', 40, 1], ['fleur', 'tete', 'Couronne de fleurs', 60, 1], ['paille', 'tete', 'Chapeau de paille', 90, 2], ['helice', 'tete', 'Casquette à hélice', 130, 3], ['toque', 'tete', 'Toque', 160, 4], ['parapluie', 'tete', 'Parapluie', 210, 5], ['girouette', 'tete', 'Girouette', 260, 6], ['hautdeforme', 'tete', 'Haut-de-forme', 320, 7], ['pirate', 'tete', 'Tricorne', 420, 9], ['couronne', 'tete', 'Couronne', 900, 12],
  ['rondes', 'yeux', 'Lunettes rondes', 50, 1], ['soleilV', 'yeux', 'Lunettes de soleil', 90, 2], ['coeurs', 'yeux', 'Lunettes cœurs', 140, 4], ['moustache', 'yeux', 'Moustache', 180, 5], ['etoilesV', 'yeux', 'Lunettes étoiles', 260, 7], ['monocle', 'yeux', 'Monocle', 380, 9],
  ['noeud', 'cou', 'Nœud papillon', 45, 1], ['echarpe', 'cou', 'Écharpe', 80, 2], ['cravate', 'cou', 'Cravate', 120, 3], ['collier', 'cou', 'Collier de fleurs', 170, 5], ['cape', 'dos', 'Cape', 350, 8], ['medaille', 'cou', 'Médaille', 600, 11],
  ['barbe', 'teinte', 'Barbe à papa', 80, 2], ['menthe', 'teinte', 'Menthe', 80, 2], ['citron', 'teinte', 'Citron', 120, 4], ['lilas', 'teinte', 'Lilas', 160, 6], ['couchant', 'teinte', 'Coucher de soleil', 300, 8], ['nuit', 'teinte', 'Minuit', 500, 10],
];
