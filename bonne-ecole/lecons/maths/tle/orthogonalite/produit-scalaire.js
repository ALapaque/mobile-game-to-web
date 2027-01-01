import { n, par } from '../../_outils.js';
import { cube, seg, fl } from '../espace/_figures.js';
import { tableau } from '../../../../js/schemas.js';
export default {
  but: 'Utiliser le produit scalaire et le vecteur normal dans l’espace.',
  tuto: [
    { t: 'Une coordonnée de plus', texte: 'En repère **orthonormé** :\n\n$\\vec{u} \\cdot \\vec{v} = xx\' + yy\' + zz\'$\n\n$‖\\vec{u}‖ = \\sqrt{x^2 + y^2 + z^2}$\n\nLa formule $‖\\vec{u}‖ ‖\\vec{v}‖\\cos\\theta$ reste vraie.',
      dit: 'Le produit scalaire se prolonge tout seul dans l’espace. On ajoute z fois z prime. La norme aussi : x carré, plus y carré, plus z carré, sous la racine. C’est Pythagore appliqué deux fois.' },
    { t: 'Orthogonal, perpendiculaire', texte: 'Deux droites sont **orthogonales** si leurs vecteurs directeurs ont un produit scalaire nul.\n\n**Perpendiculaires** : orthogonales **et** sécantes.\n\n(AB) et (CG) sont orthogonales, sans se croiser.', schema: cube([seg('A', 'B', 'bleu'), seg('C', 'G', 'rouge')], 'Un cube avec AB en bleu et CG en rouge'),
      dit: 'Une nuance de vocabulaire. Orthogonales : les directions font un angle droit, même si les droites ne se rencontrent pas. Perpendiculaires : en plus, elles se coupent. Dans ce cube, la bleue et la rouge sont orthogonales, pas perpendiculaires.' },
    { t: 'Droite et plan', texte: 'Une droite est orthogonale à un plan si elle est orthogonale à **deux droites sécantes** de ce plan.\n\nElle l’est alors à **toutes** les droites du plan.',
      dit: 'Pour vérifier qu’un poteau est bien vertical, tu regardes dans deux directions. Deux suffisent, si elles sont sécantes. Une seule ne suffit pas : le poteau pourrait pencher. Et ensuite, il est orthogonal à toutes les droites du sol.' },
    { t: 'Le vecteur normal', texte: 'Un vecteur $\\vec{n}$ non nul est **normal** à un plan s’il est orthogonal à deux vecteurs non colinéaires de ce plan.\n\nPlan dirigé par (1 ; 0 ; 2) et (0 ; 1 ; −1), $\\vec{n}(-2 ; 1 ; 1)$ :\n\n$-2 + 0 + 2 = 0$ et $0 + 1 - 1 = 0$',
      dit: 'Le vecteur normal, c’est l’antenne plantée droit sur le plan. Pour vérifier, deux produits scalaires, avec deux vecteurs du plan non colinéaires. Les deux sont nuls ? C’est un vecteur normal.' },
    { t: 'Comparer des plans', texte: 'Tout se lit sur les vecteurs normaux.', schema: tableau([['Plans', 'Vecteurs normaux'], ['parallèles', 'colinéaires'], ['perpendiculaires', 'orthogonaux'], ['sécants', 'non colinéaires']]),
      dit: 'Un plan est difficile à manipuler. Son vecteur normal, lui, est simple. Deux plans sont parallèles si leurs antennes ont la même direction. Perpendiculaires, si leurs antennes sont orthogonales.' },
  ],
  retenir: ['$\\vec{u} \\cdot \\vec{v} = xx\' + yy\' + zz\'$ en repère orthonormé.', 'Vecteur normal : orthogonal à **deux** vecteurs non colinéaires du plan.', 'Plans parallèles : vecteurs normaux **colinéaires**.'],
  exos: [
    h => { const u = [0, 1, 2].map(() => h.entier(-4, 5)), v = [0, 1, 2].map(() => h.entier(-4, 5)), r = u.reduce((s, x, i) => s + x * v[i], 0); return { type: 'saisie', q: `Calcule $\\vec{u} \\cdot \\vec{v}$ pour $\\vec{u}(${u.join(' ; ')})$ et $\\vec{v}(${v.join(' ; ')})$.`, bon: r, aide: '$xx\' + yy\' + zz\'$', explique: `${u.map((x, i) => `${i ? par(x) : n(x)} × ${par(v[i])}`).join(' + ')} = ${n(r)}.` }; },
    h => { const [a, b, c, d] = h.un([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11]]), s = h.signe(); return { type: 'saisie', q: `Calcule la norme de $\\vec{u}(${a} ; ${s * b} ; ${c})$ en repère orthonormé.`, bon: d, aide: '$\\sqrt{x^2 + y^2 + z^2}$', explique: `$\\sqrt{${a * a} + ${b * b} + ${c * c}} = \\sqrt{${d * d}} = ${d}$.` }; },
    { type: 'choix', q: 'Dans un cube, deux droites orthogonales qui ne se coupent pas sont…', choix: ['orthogonales, mais pas perpendiculaires', 'perpendiculaires', 'parallèles'], bon: 0, aide: 'Perpendiculaires : il faut un point commun.', explique: 'C’est le cas de (AB) et (CG).' },
    { type: 'choix', q: 'Lequel est normal au plan dirigé par (1 ; 1 ; 0) et (0 ; 0 ; 1) ?', choix: ['(1 ; −1 ; 0)', '(1 ; 1 ; 1)', '(0 ; 0 ; 1)', '(1 ; 1 ; 0)'], bon: 0, aide: 'Deux produits scalaires nuls.', explique: '1 − 1 + 0 = 0 et 0 + 0 + 0 = 0.' },
    { type: 'saisie', q: '$\\vec{u}(1 ; 2 ; -1)$ et $\\vec{v}(3 ; m ; 7)$ sont orthogonaux. Que vaut $m$ ?', bon: 2, aide: '$3 + 2m - 7 = 0$', explique: '$2m = 4$.' },
    { type: 'choix', q: 'Deux plans ont pour vecteurs normaux (2 ; −1 ; 3) et (−4 ; 2 ; −6). Ils sont…', choix: ['parallèles', 'perpendiculaires', 'sécants sans être perpendiculaires'], bon: 0, aide: 'Divise les coordonnées.', explique: 'On multiplie par −2 : vecteurs colinéaires.' },
    { type: 'choix', q: 'Cube ABCDEFGH de côté 1. Que vaut $\\vec{AG} \\cdot \\vec{BD}$ ? Repère : A origine, B(1 ; 0 ; 0), D(0 ; 1 ; 0), E(0 ; 0 ; 1).', schema: cube([fl('A', 'G'), fl('B', 'D', 'bleu')], 'Le cube avec les vecteurs AG et BD'), choix: ['0', '1', '−1', '$\\sqrt{6}$'], bon: 0, aide: '$\\vec{AG}(1 ; 1 ; 1)$ et $\\vec{BD}(-1 ; 1 ; 0)$', explique: '−1 + 1 + 0 = 0 : les droites sont orthogonales.' },
    { type: 'choix', q: 'Une droite est orthogonale à **une** droite d’un plan. Est-elle orthogonale au plan ?', choix: ['Pas forcément', 'Oui, toujours', 'Non, jamais'], bon: 0, aide: 'Combien de droites faut-il ?', explique: 'Il en faut deux, sécantes.' },
    { type: 'saisie', q: '$‖\\vec{u}‖ = 2$, $‖\\vec{v}‖ = 5$ et $\\vec{u} \\cdot \\vec{v} = -5$. Combien mesure l’angle entre $\\vec{u}$ et $\\vec{v}$ ?', unite: '°', bon: 120, aide: '$\\cos\\theta = \\frac{-5}{2 \\times 5}$', explique: '$\\cos\\theta = -\\frac{1}{2}$.' },
  ],
};
