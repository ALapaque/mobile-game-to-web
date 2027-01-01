import { tableau } from '../../../../js/schemas.js';
import { n, arr } from '../../_outils.js';
import { tr } from './_figures.js';
const V = { 25: [.42, .91, .47], 35: [.57, .82, .7], 40: [.64, .77, .84], 50: [.77, .64, 1.19], 55: [.82, .57, 1.43] };
export default {
  but: 'Choisir entre cosinus, sinus et tangente pour calculer une longueur.',
  tuto: [
    { t: 'Trois côtés, trois noms', texte: 'On regarde depuis l’angle choisi, ici en C :\n\n- l’**hypoténuse**, face à l’angle droit ;\n- le côté **opposé**, en face de l’angle ;\n- le côté **adjacent**, qui le touche.', schema: tr('', 'adjacent', 'hypoténuse', 'opposé'),
      dit: 'Place-toi au coin de l’angle choisi. En face de toi, le côté opposé. À côté de toi, l’adjacent. Et le plus long, l’hypoténuse. Si tu changes d’angle, l’opposé et l’adjacent échangent leurs rôles.' },
    { t: 'Trois rapports', texte: '$\\cos \\widehat{C} = \\frac{\\text{adjacent}}{\\text{hypoténuse}}$\n\n$\\sin \\widehat{C} = \\frac{\\text{opposé}}{\\text{hypoténuse}}$\n\n$\\tan \\widehat{C} = \\frac{\\text{opposé}}{\\text{adjacent}}$\n\nPour s’en souvenir : **CAH SOH TOA**, qui se dit « casse-toi » !',
      dit: 'Trois rapports à connaître. Cosinus, adjacent sur hypoténuse. Sinus, opposé sur hypoténuse. Tangente, opposé sur adjacent. Et le mot magique, que des générations d’élèves se répètent : cah, soh, toa. Casse-toi !' },
    { t: 'Choisir le bon', texte: 'Entoure le côté **connu** et le côté **cherché**. Leurs noms décident.', schema: tableau([['Côtés en jeu', 'On prend'], ['adjacent, hypoténuse', 'cosinus'], ['opposé, hypoténuse', 'sinus'], ['opposé, adjacent', 'tangente']]),
      dit: 'Comment choisir ? Regarde les deux côtés qui t’intéressent : celui que tu connais, et celui que tu cherches. Le troisième ne sert à rien. Opposé et hypoténuse : c’est le sinus, sans hésiter.' },
    { t: 'Exemple avec le sinus', texte: 'BC = 10 m et $\\widehat{C} = 35°$. On cherche AB, le côté **opposé**.\n\n$\\sin 35° = \\frac{AB}{10}$\n\n$AB = 10 \\times \\sin 35° \\approx 5,7$ m', schema: tr('35°', '', '10 m', '?'),
      dit: 'Je connais l’hypoténuse, je cherche l’opposé. Donc sinus. Sinus de trente-cinq degrés égale A B sur dix. A B, c’est dix fois le sinus, environ cinq virgule sept mètres.' },
    { t: 'Exemple avec la tangente', texte: 'On est à 20 m d’un arbre, on voit son sommet sous un angle de 40°.\n\n$\\tan 40° = \\frac{h}{20}$\n\n$h = 20 \\times \\tan 40° \\approx 16,8$ m', schema: tr('40°', '20 m', '', 'h'),
      dit: 'Et voici comment on mesure un arbre sans y grimper. Tu recules de vingt mètres, tu mesures l’angle. Opposé et adjacent, donc tangente. La hauteur est vingt fois la tangente de quarante degrés, presque dix-sept mètres.' },
  ],
  retenir: ['**CAH SOH TOA** : cos = A/H, sin = O/H, tan = O/A.', 'On repère le côté **connu** et le côté **cherché**, puis on choisit.', 'Seulement dans un triangle **rectangle**, calculatrice en **degrés**.'],
  exos: [
    { type: 'paires', q: 'Dans ce triangle, relie chaque côté à son nom, vu depuis l’angle C.', schema: tr(), paires: [['[BC]', 'hypoténuse'], ['[AC]', 'côté adjacent'], ['[AB]', 'côté opposé']], aide: 'L’opposé ne touche pas le point C.', explique: '[BC] est face à l’angle droit, [AB] est face à l’angle C.' },
    { type: 'choix', q: 'Que vaut $\\sin \\widehat{C}$ ?', schema: tr('', '4', '5', '3'), choix: ['$\\frac{3}{5}$', '$\\frac{4}{5}$', '$\\frac{3}{4}$', '$\\frac{5}{3}$'], bon: 0, aide: 'SOH : opposé sur hypoténuse.', explique: 'Le côté opposé à C mesure 3, l’hypoténuse 5.' },
    { type: 'choix', q: 'On connaît AC et on cherche AB. Que choisir ?', schema: tr('50°', '8 cm', '', '?'), choix: ['la tangente', 'le sinus', 'le cosinus'], bon: 0, aide: 'AC est adjacent, AB est opposé.', explique: 'TOA : tangente = opposé sur adjacent.' },
    h => { const a = h.un([25, 35, 40, 50, 55]), l = h.entier(5, 20), s = V[a][0]; return { type: 'saisie', q: `Calcule AB. Prends $\\sin ${a}° \\approx ${n(s)}$`, schema: tr(a + '°', '', l + ' m', '?'), unite: 'm', bon: arr(l * s), aide: 'AB = hypoténuse × sinus.', explique: `${l} × ${n(s)} = ${n(l * s)} m.` }; },
    h => { const a = h.un([25, 35, 40, 50, 55]), l = h.entier(4, 20), t = V[a][2]; return { type: 'saisie', q: `Calcule AB. Prends $\\tan ${a}° \\approx ${n(t)}$`, schema: tr(a + '°', l + ' m', '', '?'), unite: 'm', bon: arr(l * t), aide: '$\\tan \\widehat{C} = \\frac{AB}{AC}$', explique: `${l} × ${n(t)} = ${n(l * t)} m.` }; },
    { type: 'choix', q: 'AB = 6 cm et $\\widehat{C} = 30°$. Comment calculer l’hypoténuse BC ?', schema: tr('30°', '', '?', '6 cm'), choix: ['$6 \\div \\sin 30°$', '$6 \\times \\sin 30°$', '$6 \\div \\cos 30°$', '$6 \\times \\tan 30°$'], bon: 0, aide: '$\\sin 30° = \\frac{6}{BC}$', explique: '$BC = 6 \\div 0,5 = 12$ cm : plus long que 6, c’est cohérent.' },
    { type: 'saisie', q: 'Une piste de ski de 800 m descend avec un angle de 30° par rapport à l’horizontale. Quel est le **dénivelé** ? On rappelle que $\\sin 30° = 0,5$.', schema: tr('30°', '', '800 m', '?'), unite: 'm', bon: 400, aide: 'Le dénivelé est opposé à l’angle.', explique: '800 × 0,5 = 400 m.' },
    { type: 'saisie', q: 'Depuis un bateau à 90 m du pied d’une falaise, on voit le haut sous un angle de 45°. Quelle est la hauteur de la falaise ? ($\\tan 45° = 1$)', unite: 'm', bon: 90, aide: 'Opposé et adjacent.', explique: '90 × 1 = 90 m. À 45°, le triangle rectangle est aussi isocèle.' },
  ],
};
