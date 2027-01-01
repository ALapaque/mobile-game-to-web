import { tableau } from '../../../../js/schemas.js';
import { fig, P, Q, L, T, n, arr } from '../../_outils.js';
/** Un triangle et son image par l'homothétie de centre O et de rapport k. */
const ho = (k, O, p, alt, l = 330, hh = 210) => { const q = p.map(([x, y]) => [O[0] + k * (x - O[0]), O[1] + k * (y - O[1])]); return fig(l, hh, [p.map((a, i) => L(...(k < 0 ? a : O), ...(k > 1 || k < 0 ? q[i] : a), 'tirets')), P(p), P(q, 'jaune'), Q(...O, 'O', -4, 20)], alt); };
export default {
  but: 'Agrandir ou réduire une figure à partir d’un point.',
  tuto: [
    { t: 'Le projecteur', texte: 'Une **homothétie** agrandit ou réduit une figure à partir d’un **centre** O.\n\nChaque point s’éloigne de O, le long d’une droite. Ici, on multiplie les distances par 2 : le **rapport** est 2.', schema: ho(2, [25, 170], [[95, 145], [150, 165], [120, 100]], 'Un triangle et son image deux fois plus grande, à partir du point O'),
      dit: 'Imagine une lampe de poche au point O, et l’ombre d’un objet sur un mur. Chaque point avance tout droit, en s’éloignant de la lampe. Si les distances à O sont multipliées par deux, le rapport est deux.' },
    { t: 'Entre 0 et 1 : on réduit', texte: 'Avec un rapport $\\frac{1}{2}$, chaque point se rapproche à mi-chemin de O. La figure est **réduite**.', schema: ho(.5, [25, 180], [[190, 130], [300, 170], [240, 40]], 'Un triangle et son image deux fois plus petite'),
      dit: 'Et si le rapport est un demi ? Chaque point vient se placer au milieu du chemin vers O. La figure rapetisse. Entre zéro et un, on réduit. Au-dessus de un, on agrandit.' },
    { t: 'Un rapport négatif', texte: 'Avec un rapport négatif, l’image passe **de l’autre côté** de O, et elle est retournée.\n\nRapport −1 : c’est la symétrie centrale.', schema: ho(-1.5, [190, 100], [[225, 60], [285, 85], [265, 35]], 'Un triangle et son image de l’autre côté de O, une fois et demie plus grande'),
      dit: 'Le rapport peut même être négatif ! Alors l’image traverse le point O, et se retrouve de l’autre côté, tête en bas. C’est la figure du papillon. Avec moins un, on retrouve la symétrie centrale.' },
    { t: 'L’effet sur la figure', texte: 'Par une homothétie de rapport $k$ positif :', schema: tableau([['Ce qu’on regarde', 'Effet'], ['les angles', 'inchangés'], ['les longueurs', '$\\times k$'], ['les aires', '$\\times k^2$'], ['les droites', 'restent parallèles']]),
      dit: 'Que se passe-t-il ? Les angles ne changent pas : même forme. Les longueurs sont multipliées par k. Et les aires ? Par k au carré ! Si tu doubles les longueurs, l’aire est multipliée par quatre. C’est le piège du brevet.' },
    { t: 'Construire', texte: 'Image de M par l’homothétie de centre O et de rapport 3 : on trace la demi-droite [OM), et on place M′ tel que OM′ = 3 × OM.\n\nO, M et M′ sont **alignés**.',
      dit: 'Pour construire, trace la demi-droite qui part de O et passe par M. Mesure O M. Multiplie par trois. Reporte. Les trois points sont toujours alignés, c’est la clé pour repérer une homothétie.' },
  ],
  retenir: ['Homothétie : un **centre** et un **rapport**. O, M et M′ sont **alignés**.', 'Longueurs $\\times k$, aires $\\times k^2$ (pour $k$ positif), angles **inchangés**.', 'Rapport négatif : l’image est de l’**autre côté** du centre.'],
  exos: [
    { type: 'paires', q: 'Relie chaque rapport à son effet.', paires: [['3', 'agrandit, même côté'], ['0,5', 'réduit, même côté'], ['−2', 'agrandit, autre côté'], ['−1', 'symétrie centrale']], aide: 'Regarde le signe, puis la taille.', explique: 'Le signe donne le côté, la distance à zéro donne la taille.' },
    h => { const o = h.entier(2, 9), k = h.un([2, 3, 4, 1.5, .5]); return { type: 'saisie', q: `OM = ${o} cm. M′ est l’image de M par l’homothétie de centre O et de rapport ${n(k)}. Combien mesure OM′ ?`, unite: 'cm', bon: arr(o * k), aide: 'On multiplie la distance à O.', explique: `${o} × ${n(k)} = ${n(o * k)} cm.` }; },
    { type: 'choix', q: 'La figure jaune est l’image de la bleue par une homothétie de centre O. Quel est le rapport ?', schema: ho(.5, [25, 180], [[190, 130], [300, 170], [240, 40]], 'Un triangle et son image plus petite'), choix: ['0,5', '2', '−0,5', '−2'], bon: 0, aide: 'La jaune est plus petite, et du même côté de O.', explique: 'Les points jaunes sont à mi-chemin entre O et les points bleus.' },
    h => { const a = h.entier(3, 9), k = h.entier(2, 4); return { type: 'saisie', q: `Une figure a une aire de ${a} cm². Quelle est l’aire de son image par une homothétie de rapport ${k} ?`, unite: 'cm²', bon: a * k * k, aide: 'L’aire est multipliée par le **carré** du rapport.', explique: `${a} × ${k}² = ${a} × ${k * k} = ${a * k * k} cm².` }; },
    { type: 'choix', q: 'OA = 4 cm et OA′ = 10 cm, avec O, A, A′ alignés et A′ du même côté que A. Quel est le rapport ?', choix: ['2,5', '0,4', '6', '−2,5'], bon: 0, aide: '$\\frac{OA\'}{OA}$', explique: '10 ÷ 4 = 2,5.' },
    { type: 'choix', q: 'Un angle de 40° est transformé par une homothétie de rapport 3. Son image mesure…', choix: ['40°', '120°', '43°', '360°'], bon: 0, aide: 'La forme change-t-elle ?', explique: 'Les angles sont conservés, sinon la figure serait déformée.' },
    { type: 'saisie', q: 'Une image a une aire **9 fois** plus grande que la figure de départ. Quel est le rapport positif de l’homothétie ?', bon: 3, aide: '$k^2 = 9$', explique: '$k = 3$ : les longueurs sont triplées.' },
    { type: 'saisie', q: 'Un segment de 6 cm a pour image un segment de 15 cm par une homothétie de rapport positif. Un autre segment de 8 cm est transformé. Quelle est la longueur de son image ?', unite: 'cm', bon: 20, aide: 'Cherche le rapport.', explique: '15 ÷ 6 = 2,5, et 8 × 2,5 = 20 cm.' },
  ],
};
