import { tableau } from '../../../../js/schemas.js';
import { inter } from './_figures.js';
export default {
  but: 'Connaître les ensembles de nombres et les intervalles.',
  tuto: [
    { t: 'Des poupées russes', texte: 'Chaque ensemble est **inclus** dans le suivant :\n\n$\\N \\subset \\Z \\subset \\text{D} \\subset \\Q \\subset \\R$', schema: tableau([['Ensemble', 'Contient', 'Exemple'], ['$\\N$', 'entiers naturels', '7'], ['$\\Z$', 'entiers relatifs', '−3'], ['$\\text{D}$', 'décimaux', '0,25'], ['$\\Q$', 'fractions', '$\\frac{1}{3}$'], ['$\\R$', 'tous les réels', '$\\sqrt{2}$, $\\pi$']]),
      dit: 'Les ensembles de nombres s’emboîtent comme des poupées russes. Les naturels dans les relatifs, les relatifs dans les décimaux, puis les rationnels, puis les réels. Sept est naturel, mais aussi relatif, décimal, rationnel et réel.' },
    { t: 'Deux résultats célèbres', texte: '$\\frac{1}{3}$ est rationnel mais **pas décimal** : 0,333… ne s’arrête jamais.\n\n$\\sqrt{2}$ n’est même pas rationnel : aucune fraction n’est égale à $\\sqrt{2}$. On dit qu’il est **irrationnel**.',
      dit: 'Un tiers n’est pas décimal : si c’était a sur dix puissance n, alors dix puissance n serait un multiple de trois. Impossible, la somme de ses chiffres vaut un. Et racine de deux n’est même pas une fraction. Les Grecs en ont été bouleversés.' },
    { t: 'Les intervalles', texte: 'L’ensemble des réels $x$ tels que $-1 \\leq x < 3$ se note $[-1 ; 3[$.\n\nCrochet **vers l’intérieur** : la borne est comprise. **Vers l’extérieur** : elle ne l’est pas.', schema: inter(-3, 5, [[-1, 3, 1, 0]], 'L’intervalle de moins 1 compris à 3 exclu'),
      dit: 'Tous les réels entre moins un et trois forment un intervalle. Le crochet, c’est comme un bras. S’il entoure la borne, elle est dedans. S’il lui tourne le dos, elle est dehors. Ici, moins un est dedans, trois est dehors.' },
    { t: 'L’infini', texte: '$x \\geq 2$ s’écrit $[2 ; +\\infty[$.\n\n$x < 1$ s’écrit $]{-\\infty} ; 1[$.\n\nDu côté de l’infini, le crochet est **toujours** ouvert.', schema: inter(-3, 5, [[2, null, 1, 1]], 'L’intervalle de 2 compris à plus l’infini'),
      dit: 'Quand il n’y a pas de limite, on écrit l’infini. Ce n’est pas un nombre, on ne l’atteint jamais. C’est pourquoi le crochet, de ce côté-là, est toujours ouvert.' },
    { t: 'Réunion et intersection', texte: '$I \\cap J$ : dans $I$ **et** dans $J$.\n\n$I \\cup J$ : dans $I$ **ou** dans $J$ (ou les deux).\n\n$[0 ; 4] \\cap [2 ; 6] = [2 ; 4]$\n\n$[0 ; 4] \\cup [2 ; 6] = [0 ; 6]$',
      dit: 'L’intersection, c’est la partie commune : dans l’un et dans l’autre. La réunion, c’est tout ce qui est couvert par au moins l’un des deux. Dessine-les l’un au-dessus de l’autre, tu verras tout de suite.' },
  ],
  retenir: ['$\\N \\subset \\Z \\subset \\text{D} \\subset \\Q \\subset \\R$', 'Crochet vers l’intérieur : borne **comprise**. Côté infini : toujours **ouvert**.', '$\\cap$ : et. $\\cup$ : ou.'],
  exos: [
    { type: 'paires', q: 'Relie chaque nombre au **plus petit** ensemble qui le contient.', paires: [['$\\sqrt{9}$', '$\\N$'], ['$-5$', '$\\Z$'], ['$0,7$', '$\\text{D}$'], ['$\\frac{2}{3}$', '$\\Q$'], ['$\\pi$', '$\\R$']], aide: 'Simplifie d’abord $\\sqrt{9}$.', explique: '$\\sqrt{9} = 3$ est un entier naturel.' },
    { type: 'choix', q: 'Quel intervalle correspond à $-2 < x \\leq 5$ ?', choix: ['$]{-2} ; 5]$', '$[-2 ; 5]$', '$[-2 ; 5[$', '$]{-2} ; 5[$'], bon: 0, aide: 'Quelle borne est comprise ?', explique: '−2 est exclu, 5 est compris.' },
    { type: 'choix', q: 'Quel intervalle est représenté ?', schema: inter(-4, 4, [[-3, 1, 0, 1]], 'Un intervalle entre moins 3 exclu et 1 compris'), choix: ['$]{-3} ; 1]$', '$[-3 ; 1[$', '$[-3 ; 1]$', '$]{-3} ; 1[$'], bon: 0, aide: 'Regarde le sens des crochets.', explique: 'Le crochet en −3 tourne le dos à l’intervalle, celui en 1 l’entoure.' },
    { type: 'choix', q: 'Vrai ou faux : $\\frac{6}{3} \\in \\N$', choix: ['Vrai', 'Faux'], fixe: 1, bon: 0, aide: 'Simplifie.', explique: '$\\frac{6}{3} = 2$.' },
    h => { const a = h.entier(-5, 0), b = a + h.entier(2, 4), c = b + h.entier(1, 4), d = c + h.entier(1, 4); return { type: 'choix', q: `Détermine $[${a} ; ${c}] \\cap [${b} ; ${d}]$.`, choix: [`$[${b} ; ${c}]$`, `$[${a} ; ${d}]$`, `$[${a} ; ${b}]$`, `$[${c} ; ${d}]$`], bon: 0, aide: 'La partie commune.', explique: `Il faut être plus grand que ${b} et plus petit que ${c}.` }; },
    { type: 'saisie', q: 'Combien d’**entiers** contient l’intervalle $[-2 ; 4[$ ?', bon: 6, aide: 'Écris-les. 4 est-il compris ?', explique: '−2, −1, 0, 1, 2, 3 : six entiers.' },
    { type: 'choix', q: 'Que vaut $]{-\\infty} ; 3] \\cap [3 ; +\\infty[$ ?', choix: ['seulement le nombre 3', 'l’ensemble vide', '$\\R$', '$]3 ; 3[$'], bon: 0, aide: 'Quel nombre est dans les deux ?', explique: 'Seul 3 est à la fois inférieur ou égal à 3 et supérieur ou égal à 3.' },
    { type: 'choix', q: '$1,41 < \\sqrt{2} < 1,42$. Quelle est l’amplitude de cet encadrement ?', choix: ['0,01', '0,1', '1,415', '1'], bon: 0, aide: 'La distance entre les deux bornes.', explique: '1,42 − 1,41 = 0,01, soit $10^{-2}$.' },
    { type: 'choix', q: 'Laquelle de ces affirmations est **fausse** ?', choix: ['Tout réel est rationnel', 'Tout entier est décimal', 'Tout décimal est rationnel', 'Certains rationnels ne sont pas décimaux'], bon: 0, aide: 'Pense à $\\sqrt{2}$.', explique: '$\\sqrt{2}$ est réel mais pas rationnel.' },
  ],
};
