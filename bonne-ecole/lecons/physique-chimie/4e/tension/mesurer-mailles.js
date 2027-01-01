import { tableau } from '../../../../js/schemas.js';
import { n, circuit } from '../../_outils.js';
const un = circuit([['G'], ['L:L1', 'L:L2']], 'Une pile et deux lampes en série');
export default {
  but: 'Mesurer une tension et utiliser les lois des tensions.',
  tuto: [
    { t: 'Le « 4,5 V » de la pile', texte: 'Sur une pile, on lit « 1,5 V » ou « 4,5 V ». C’est sa **tension**, en **volts** (V).\n\nC’est elle qui **pousse** le courant dans le circuit.',
      schema: tableau([['Générateur', 'Tension'], ['pile ronde', '1,5 V'], ['batterie de voiture', '12 V'], ['prise de la maison', '230 V']]),
      dit: 'Sur une pile, il est écrit un virgule cinq volt, ou quatre virgule cinq volts. C’est sa tension. C’est elle qui pousse le courant dans le circuit. Une prise de la maison, c’est deux cent trente volts : danger mortel.' },
    { t: 'Le voltmètre', texte: 'La tension existe **entre deux points**, même si aucun courant ne passe. On la mesure avec un **voltmètre**, branché **en dérivation** aux bornes du dipôle.\n\nBorne **V** du côté +, borne **COM** du côté −.',
      schema: circuit([['G'], ['L'], ['V']], 'Une pile, une lampe, et un voltmètre en dérivation aux bornes de la lampe'),
      dit: 'La tension se mesure entre deux points. L’appareil s’appelle un voltmètre. On le branche en dérivation, c’est-à-dire de chaque côté du dipôle, sans ouvrir le circuit. La borne V du côté plus, la borne COM du côté moins. Si l’appareil affiche un signe moins, tu as inversé les fils.' },
    { t: 'En série, les tensions s’ajoutent', texte: 'Dans une boucle en série, la tension du générateur est **la somme** des tensions des autres dipôles :\n\n$U_G = U_1 + U_2$\n\nC’est la **loi d’additivité**, ou loi des **mailles**.',
      schema: un,
      dit: 'Dans un circuit en série, la pile partage sa tension entre les dipôles. La tension du générateur est égale à la somme des tensions. Si la pile donne six volts, et que la première lampe en prend deux, il en reste quatre pour la deuxième. C’est la loi des mailles.' },
    { t: 'En dérivation, elles sont égales', texte: 'Deux dipôles en dérivation ont **la même tension** à leurs bornes :\n\n$U_G = U_1 = U_2$\n\nC’est pourquoi toutes les prises de la maison fournissent 230 V.',
      schema: circuit([['G'], ['L:L1'], ['L:L2']], 'Une pile et deux lampes en dérivation'),
      dit: 'En dérivation, c’est encore plus simple : la tension est la même partout, aux bornes de la pile, de la première lampe, et de la deuxième. Voilà pourquoi toutes les prises de la maison donnent la même tension : elles sont en dérivation.' },
    { t: 'Bien choisir sa lampe', texte: 'Sur une lampe est écrite sa tension **nominale** : celle qu’il lui faut pour briller normalement.\n\nTrop peu : elle brille mal (**sous-tension**). Trop : elle risque de griller (**surtension**).',
      dit: 'Sur le culot d’une lampe, on lit sa tension nominale. C’est celle qu’il lui faut pour briller normalement. Une lampe de six volts sur une pile de un virgule cinq volt brille à peine : elle est en sous-tension. Sur une batterie de douze volts, elle grille : surtension ! À toi.' },
  ],
  retenir: ['La **tension** se mesure en **volts** (V) avec un **voltmètre** en **dérivation**.', 'En **série**, les tensions s’**ajoutent** : $U_G = U_1 + U_2$.', 'En **dérivation**, les tensions sont **égales**.'],
  exos: [
    { type: 'paires', q: 'Relie.', paires: [['la tension', 'volt'], ['l’intensité', 'ampère'], ['l’énergie', 'joule']], aide: 'Voltmètre, ampèremètre...', explique: 'Tension en volts (V), intensité en ampères (A), énergie en joules (J).' },
    { type: 'choix', q: 'Comment brancher un voltmètre pour mesurer la tension d’une lampe ?', choix: ['En dérivation, aux bornes de la lampe', 'En série avec la lampe', 'À la place de la lampe', 'Sur un seul fil'], bon: 0, aide: 'Il mesure entre deux points.', explique: 'Le voltmètre se place de chaque côté du dipôle, sans ouvrir le circuit.' },
    h => { const a = h.un([2, 2.5, 3, 1.5]), g = h.un([6, 9, 12]); return { type: 'saisie', q: `Deux lampes en série. La pile fournit ${g} V. Aux bornes de L1, on mesure ${n(a)} V. Quelle est la tension aux bornes de L2 ?`, schema: un, unite: 'V', bon: n(g - a), aide: 'En série, les tensions s’ajoutent.', explique: `$U_2 = U_G - U_1$, soit $${g} - ${n(a)} = ${n(g - a)}$ V.` }; },
    h => { const g = h.un([4.5, 6, 9, 12]); return { type: 'saisie', q: `Deux lampes en dérivation sur un générateur de ${n(g)} V. Quelle est la tension aux bornes de L2 ?`, schema: circuit([['G'], ['L:L1'], ['L:L2']], 'Une pile et deux lampes en dérivation'), unite: 'V', bon: n(g), aide: 'En dérivation, les tensions sont...', explique: `En dérivation, les tensions sont égales : ${n(g)} V.` }; },
    { type: 'trous', q: 'Une lampe de 6 V.', texte: 'Sur une pile de 1,5 V, elle brille {mal|trop}. C’est une {sous-tension|surtension}.', aide: 'Compare 1,5 V et 6 V.', explique: '1,5 V est bien plus petit que 6 V : la lampe est en sous-tension.' },
    { type: 'choix', q: 'Quelle pile pour une lampe de 4,5 V ?', choix: ['4,5 V', '1,5 V', '12 V', '230 V'], bon: 0, aide: 'La tension nominale de la lampe.', explique: 'La lampe brille normalement quand elle reçoit sa tension nominale.' },
    h => { const k = h.un([2, 3, 4]), u = h.un([3, 1.5, 6]); return { type: 'saisie', q: `${k} lampes **identiques** sont en série sur un générateur de ${n(k * u)} V. Quelle est la tension aux bornes de chacune ?`, unite: 'V', bon: n(u), aide: 'Elles se partagent la tension à égalité.', explique: `$\\frac{${n(k * u)}}{${k}} = ${n(u)}$ V chacune.` }; },
    { type: 'choix', q: 'On mesure la tension aux bornes d’un interrupteur **ouvert**, en série avec une pile de 9 V et une lampe. On trouve :', choix: ['9 V', '0 V', '4,5 V', '18 V'], bon: 0, aide: 'La lampe est éteinte : sa tension est nulle.', explique: 'Aucun courant : 0 V aux bornes de la lampe. Loi des mailles : $9 = 0 + 9$. Toute la tension est aux bornes de l’interrupteur ouvert !' },
    { type: 'choix', q: 'Le voltmètre affiche −4,5 V. Pourquoi ?', choix: ['Les bornes V et COM sont inversées', 'La pile est vide', 'Le voltmètre est en série', 'La lampe est grillée'], bon: 0, aide: 'La valeur est bonne, mais le signe...', explique: 'Il suffit d’échanger les deux fils du voltmètre.' },
  ],
};
