import { tableau } from '../../../../js/schemas.js';
import { fig, P, poly2, n, arr } from '../../_outils.js';
const rect = (L, l) => fig(300, 150, poly2([[50, 25], [250, 25], [250, 115], [50, 115]], { cotes: [L, l] }), `Un rectangle de ${L} sur ${l}`);
const equerre = (a, b, c, d) => fig(310, 200, poly2([[40, 20], [150, 20], [150, 100], [250, 100], [250, 170], [40, 170]], { cotes: [a, '', '', c, d, b] }), 'Une figure en forme de L');
export default {
  but: 'Convertir des longueurs et calculer le tour d’une figure.',
  tuto: [
    { t: 'Faire le tour', texte: 'Le **périmètre**, c’est la longueur du tour d’une figure. Une fourmi qui marche sur le bord fait exactement cette distance.\n\nIci : $5 + 3 + 5 + 3 = 16$ cm.', schema: rect('5 cm', '3 cm'),
      dit: 'Le périmètre, c’est la longueur du tour. Imagine une fourmi qui marche sur le bord, et qui revient à son point de départ. Pour ce rectangle : cinq, plus trois, plus cinq, plus trois. Seize centimètres.' },
    { t: 'Des formules pour aller vite', texte: 'Rectangle : $2 \\times (\\text{longueur} + \\text{largeur})$\n\nCarré : $4 \\times \\text{côté}$\n\nPour tout autre polygone, on **additionne les côtés**.',
      dit: 'Pour aller plus vite, il y a des formules. Le rectangle : j’ajoute la longueur et la largeur, puis je double. Le carré : quatre fois le côté. Et pour toutes les autres figures, on additionne les côtés, tout simplement.' },
    { t: 'La même unité', texte: 'On ne peut ajouter que des longueurs écrites dans la **même unité**. D’une unité à la suivante, on multiplie ou on divise par 10.',
      schema: tableau([['Unité', 'En mètres'], ['1 km', '1 000 m'], ['1 dm', '0,1 m'], ['1 cm', '0,01 m'], ['1 mm', '0,001 m']]),
      dit: 'Attention : on ajoute seulement des longueurs écrites dans la même unité. Un mètre, c’est dix décimètres, cent centimètres, ou mille millimètres. Un kilomètre, c’est mille mètres. Avant tout calcul, regarde les unités !' },
    { t: 'Le côté caché', texte: 'Parfois, une longueur manque. On la **déduit** des autres.\n\nEn bas : 9 cm. En haut à gauche : 5 cm. Il reste donc $9 - 5 = 4$ cm pour l’autre côté horizontal. De même à droite : $7 - 3 = 4$ cm.', schema: equerre('5', '7', '3', '9'),
      dit: 'Parfois, il manque une longueur. Il faut la déduire des autres, comme un détective. En bas, la figure mesure neuf centimètres. En haut à gauche, cinq. Il reste donc quatre centimètres pour le côté caché. Ne l’oublie pas quand tu fais le tour !' },
    { t: 'Seulement le bord', texte: 'Quand on colle deux figures, le trait commun **disparaît** du tour.\n\nDeux carrés de 3 cm collés : le tour fait $6 + 3 + 6 + 3 = 18$ cm, et pas $12 + 12$.', schema: fig(220, 120, [P([[20, 20], [110, 20], [110, 110], [20, 110]]), P([[110, 20], [200, 20], [200, 110], [110, 110]], 'jaune')], 'Deux carrés collés par un côté'),
      dit: 'Dernier piège : deux carrés collés. Le périmètre de chacun est douze. Mais ensemble, cela ne fait pas vingt-quatre ! Le trait du milieu n’est plus sur le bord. La fourmi ne passe pas par là. Le tour mesure dix-huit centimètres.' },
  ],
  retenir: ['Le **périmètre** est la longueur du tour de la figure.', 'Rectangle : $2 \\times (L + l)$. Carré : $4 \\times c$.', 'Avant d’additionner, on met toutes les longueurs dans la **même unité**.'],
  exos: [
    h => { const L = h.entier(5, 12), l = h.entier(2, L - 1); return { type: 'saisie', q: 'Calcule le périmètre de ce rectangle.', schema: rect(L + ' cm', l + ' cm'), unite: 'cm', bon: 2 * (L + l), aide: 'Quatre côtés : deux longueurs et deux largeurs.', explique: `2 × (${L} + ${l}) = ${2 * (L + l)} cm.` }; },
    { type: 'paires', q: 'Relie les longueurs égales.', paires: [['2,5 m', '250 cm'], ['2,5 cm', '25 mm'], ['2,5 km', '2 500 m'], ['2,5 dm', '25 cm']], aide: '1 m = 100 cm, 1 cm = 10 mm, 1 km = 1 000 m.', explique: 'On multiplie par 100, par 10, par 1 000, puis par 10.' },
    h => { const a = h.entier(11, 99) * 10; return { type: 'saisie', q: `Convertis : ${a} cm = … m`, unite: 'm', bon: arr(a / 100), aide: 'Il faut 100 cm pour faire 1 m.', explique: `${a} ÷ 100 = ${n(a / 100)}.` }; },
    h => { const c = h.entier(12, 48) / 2; return { type: 'saisie', q: `Un carré a un périmètre de ${n(4 * c)} cm. Combien mesure son côté ?`, unite: 'cm', bon: c, aide: 'Les quatre côtés sont égaux.', explique: `${n(4 * c)} ÷ 4 = ${n(c)} cm.` }; },
    { type: 'saisie', q: 'Calcule le périmètre de cette figure, en cm.', schema: equerre('5', '8', '3', '10'), unite: 'cm', bon: 36, aide: 'Le petit côté vertical mesure 8 − 3.', explique: 'On fait le tour : 5 + 5 + 5 + 3 + 10 + 8 = 36 cm.' },
    { type: 'saisie', q: 'Un rectangle mesure 1,2 m de long et 45 cm de large. Quel est son périmètre, **en centimètres** ?', unite: 'cm', bon: 330, aide: 'Convertis d’abord 1,2 m en centimètres.', explique: '1,2 m = 120 cm. Puis 2 × (120 + 45) = 330 cm.' },
    { type: 'choix', q: 'On découpe un petit carré dans le **coin** d’une feuille rectangulaire. Que devient le périmètre ?', choix: ['Il ne change pas', 'Il diminue', 'Il augmente'], bon: 0, aide: 'Fais le tour avec le doigt : quels traits perds-tu, lesquels gagnes-tu ?', explique: 'On perd deux côtés du petit carré, mais on en gagne deux autres, de même longueur. L’aire, elle, diminue.' },
    h => { const L = h.entier(8, 15), l = h.entier(3, 7), p = 2; return { type: 'saisie', q: `Un jardin rectangulaire de ${L} m sur ${l} m est entouré d’un grillage, sauf une porte de ${p} m. Combien de mètres de grillage faut-il ?`, unite: 'm', bon: 2 * (L + l) - p, aide: 'Calcule le tour, puis enlève la porte.', explique: `2 × (${L} + ${l}) = ${2 * (L + l)}, et ${2 * (L + l)} − ${p} = ${2 * (L + l) - p} m.` }; },
    { type: 'choix', q: 'Un rectangle a un périmètre de 20 cm et une longueur de 7 cm. Quelle est sa largeur ?', choix: ['3 cm', '13 cm', '6 cm', '6,5 cm'], bon: 0, aide: 'La moitié du tour, c’est une longueur et une largeur.', explique: '20 ÷ 2 = 10, et 10 − 7 = 3 cm.' },
  ],
};
