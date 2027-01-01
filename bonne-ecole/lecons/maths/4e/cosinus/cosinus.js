import { tableau } from '../../../../js/schemas.js';
import { fig, P, T, droit, arc, n, arr } from '../../_outils.js';
/** Triangle rectangle en A, angle en C. */
const tr = (ang, adj, hyp, opp = '') => fig(310, 190, [P([[50, 150], [50, 40], [250, 150]]), droit([50, 40], [50, 150], [250, 150]), arc([50, 150], [250, 150], [50, 40], '', 46), ang ? T(182, 142, ang, 'rouge') : '', T(36, 166, 'A'), T(44, 33, 'B'), T(266, 164, 'C'), T(150, 174, adj, 'bleu'), T(160, 84, hyp, 'rouge', 'start'), T(40, 98, opp, '', 'end')], 'Un triangle ABC rectangle en A, avec l’angle en C marqué');
const ct = v => Math.cos(v * Math.PI / 180), a2 = v => arr(v, 2), a1 = v => arr(v, 1);
export default {
  but: 'Utiliser le cosinus pour trouver une longueur ou un angle.',
  tuto: [
    { t: 'Les côtés d’un angle', texte: 'Dans un triangle **rectangle**, on choisit un angle aigu, ici en C.\n\n- L’**hypoténuse** : en face de l’angle droit.\n- Le côté **adjacent** : il touche l’angle choisi, sans être l’hypoténuse.', schema: tr('', 'adjacent', 'hypoténuse'),
      dit: 'Dans un triangle rectangle, choisis un angle aigu. Deux côtés le touchent. Le plus long, c’est l’hypoténuse. L’autre s’appelle le côté adjacent, c’est-à-dire voisin. Si tu changes d’angle, le côté adjacent change aussi !' },
    { t: 'Un rapport qui ne change pas', texte: 'Agrandis le triangle : les longueurs changent, mais le rapport $\\frac{\\text{adjacent}}{\\text{hypoténuse}}$ reste **le même**.\n\nIl ne dépend que de l’angle. On l’appelle le **cosinus**.\n\n$\\cos \\widehat{C} = \\frac{AC}{BC}$',
      dit: 'Si tu agrandis le triangle, tous les côtés grandissent ensemble. Le rapport entre l’adjacent et l’hypoténuse ne bouge pas. Il ne dépend que de l’angle. Ce nombre s’appelle le cosinus, et ta calculatrice le connaît par cœur.' },
    { t: 'Trouver l’adjacent', texte: 'BC = 10 cm et $\\widehat{C} = 40°$.\n\n$\\cos 40° = \\frac{AC}{10}$\n\n$AC = 10 \\times \\cos 40° \\approx 7,7$ cm', schema: tr('40°', '?', '10 cm'),
      dit: 'Premier usage : trouver le côté adjacent. Cosinus de quarante degrés égale A C sur dix. Donc A C, c’est dix fois cosinus de quarante, environ sept virgule sept. Vérifie que ta calculatrice est bien en degrés !' },
    { t: 'Trouver l’hypoténuse', texte: 'AC = 6 cm et $\\widehat{C} = 40°$.\n\n$\\cos 40° = \\frac{6}{BC}$\n\n$BC = \\frac{6}{\\cos 40°} \\approx 7,8$ cm\n\nL’hypoténuse est la plus longue : on **divise**.', schema: tr('40°', '6 cm', '?'),
      dit: 'Deuxième usage : trouver l’hypoténuse. Cette fois, on divise six par le cosinus. Environ sept virgule huit. C’est cohérent, car l’hypoténuse doit être plus longue que six.' },
    { t: 'Trouver l’angle', texte: 'AC = 5 et BC = 8 : $\\cos \\widehat{C} = \\frac{5}{8} = 0,625$.\n\nLa touche **arccos** (ou $\\cos^{-1}$) fait le chemin inverse : $\\widehat{C} \\approx 51°$.', schema: tableau([['Angle', 'Cosinus'], ['0°', '1'], ['30°', '0,87 environ'], ['60°', '0,5'], ['90°', '0']]),
      dit: 'Troisième usage : trouver l’angle. Cinq huitièmes, zéro virgule six cent vingt-cinq. Quel angle a ce cosinus ? La touche arc cosinus répond : environ cinquante et un degrés. Et remarque : plus l’angle est grand, plus le cosinus est petit.' },
  ],
  retenir: ['$\\cos(\\text{angle}) = \\frac{\\text{côté adjacent}}{\\text{hypoténuse}}$, dans un triangle **rectangle**.', 'Un cosinus d’angle aigu est toujours **entre 0 et 1**.', 'Pour retrouver l’angle : touche **arccos**.'],
  exos: [
    { type: 'choix', q: 'DEF est rectangle en E. Quel est le côté **adjacent** à l’angle $\\widehat{D}$ ?', choix: ['[DE]', '[DF]', '[EF]'], bon: 0, aide: 'Il contient le point D, et ce n’est pas l’hypoténuse.', explique: 'L’hypoténuse est [DF]. Le côté adjacent à D est [DE].' },
    { type: 'choix', q: 'Que vaut $\\cos \\widehat{C}$ ?', schema: tr('', '12', '13', '5'), choix: ['$\\frac{12}{13}$', '$\\frac{5}{13}$', '$\\frac{13}{12}$', '$\\frac{5}{12}$'], bon: 0, aide: 'Adjacent sur hypoténuse.', explique: 'Le côté adjacent à C est [AC] : 12. L’hypoténuse est 13.' },
    h => { const a = h.un([25, 35, 50, 55, 65]), l = h.entier(5, 12), c = a2(ct(a)); return { type: 'saisie', q: `Calcule AC. Prends $\\cos ${a}° \\approx ${n(c)}$.`, schema: tr(a + '°', '?', l + ' cm'), unite: 'cm', bon: arr(l * c, 4), aide: 'AC = hypoténuse × cosinus.', explique: `${l} × ${n(c)} = ${n(l * c)} cm.` }; },
    { type: 'choix', q: 'AC = 7 cm et $\\widehat{C} = 35°$. Comment trouver l’hypoténuse BC ?', choix: ['$7 \\div \\cos 35°$', '$7 \\times \\cos 35°$', '$\\cos 35° \\div 7$'], bon: 0, aide: '$\\cos 35° = \\frac{7}{BC}$', explique: 'L’hypoténuse doit dépasser 7 : on divise par un nombre plus petit que 1.' },
    { type: 'choix', q: 'Camille trouve $\\cos \\widehat{A} = 1,4$. Que lui dis-tu ?', choix: ['C’est impossible', 'L’angle est très petit', 'L’angle est obtus'], bon: 0, aide: 'Compare l’adjacent et l’hypoténuse.', explique: 'L’hypoténuse est le plus long côté : le rapport reste plus petit que 1. Camille a dû inverser les deux.' },
    { type: 'saisie', q: 'L’hypoténuse mesure 14 cm et le côté adjacent 7 cm. Combien mesure l’angle ? Regarde : $\\cos 60° = 0,5$.', unite: '°', bon: 60, aide: 'Calcule 7 ÷ 14.', explique: '7 ÷ 14 = 0,5, donc l’angle mesure 60°.' },
    { type: 'saisie', q: 'Une rampe fait un angle de 60° avec le sol. Elle mesure 4 m. Quelle longueur occupe-t-elle **au sol** ?', schema: tr('60°', '? au sol', '4 m'), unite: 'm', bon: 2, aide: '$\\cos 60° = 0,5$', explique: '4 × 0,5 = 2 m.' },
    { type: 'choix', q: 'L’angle passe de 20° à 70°. Son cosinus…', choix: ['diminue', 'augmente', 'ne change pas'], bon: 0, aide: '$\\cos 0° = 1$ et $\\cos 90° = 0$.', explique: 'Plus l’angle aigu est grand, plus son cosinus est petit : environ 0,94 puis 0,34.' },
    { type: 'saisie', q: 'Un câble part du haut d’un mât et s’attache au sol à 6 m du pied. Il fait un angle de 53° avec le sol. Quelle est sa longueur ? Prends $\\cos 53° = 0,6$.', unite: 'm', bon: 10, aide: 'Le câble est l’hypoténuse.', explique: '$6 \\div 0,6 = 10$ m.' },
  ],
};
