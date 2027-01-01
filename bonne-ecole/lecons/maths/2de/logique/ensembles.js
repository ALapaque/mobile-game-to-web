import { tableau } from '../../../../js/schemas.js';
import { fig, C, T, P, D } from '../../_outils.js';
const venn = (k, alt) => { const i = 'M170 37A70 70 0 0 1 170 153A70 70 0 0 1 170 37Z'; return fig(340, 190, [P([[6, 6], [334, 6], [334, 184], [6, 184]], k === 'ni' ? 'teinte' : 'blanc'), C(130, 95, 70, /a|u/.test(k) ? 'teinte' : 'blanc'), C(210, 95, 70, /b|u/.test(k) ? 'teinte' : 'blanc'), D(i, /[iu]/.test(k) && k !== 'ni' ? 'teinte' : k === 'a-' ? 'blanc' : ''), C(130, 95, 70), C(210, 95, 70), T(90, 100, 'A'), T(250, 100, 'B'), T(318, 28, 'E')], alt); };
export default {
  but: 'Manipuler les ensembles : et, ou, contraire.',
  tuto: [
    { t: 'Appartenir, être inclus', texte: '$x \\in A$ : l’**élément** $x$ est dans $A$.\n\n$A \\subset B$ : **tous** les éléments de $A$ sont dans $B$.\n\n$3 \\in \\N$, et $\\N \\subset \\Z$.',
      dit: 'Un ensemble, c’est un sac. Un élément est dans le sac : il appartient. Un sac entier est rangé dans un plus grand sac : il est inclus. Deux symboles différents, pour deux idées différentes.' },
    { t: 'Intersection : et', texte: '$A \\cap B$ : les éléments qui sont dans A **et** dans B.', schema: venn('i', 'Deux cercles : la partie commune est coloriée'),
      dit: 'L’intersection, c’est la partie commune. Être dans A et dans B en même temps. Le symbole ressemble à un pont. Si la partie commune est vide, on note un zéro barré : l’ensemble vide.' },
    { t: 'Réunion : ou', texte: '$A \\cup B$ : les éléments qui sont dans A **ou** dans B.\n\nEn maths, « ou » **inclut** les deux à la fois.', schema: venn('u', 'Deux cercles entièrement coloriés'),
      dit: 'La réunion, c’est tout ce qui est dans au moins un des deux. Attention : en mathématiques, ou ne veut pas dire l’un ou l’autre, comme fromage ou dessert. On peut être dans les deux !' },
    { t: 'Complémentaire', texte: 'Dans un ensemble E, $\\overline{A}$ contient tout ce qui **n’est pas** dans A.\n\nLe contraire de « A **et** B » est « pas A **ou** pas B ».\n\nLe contraire de « A **ou** B » est « pas A **et** pas B ».', schema: venn('ni', 'Tout est colorié sauf les deux cercles'),
      dit: 'Le complémentaire, c’est tout le reste. Et voici un piège de logique. Le contraire de : il est grand et blond ? C’est : il n’est pas grand, ou il n’est pas blond. Le et devient ou, le ou devient et.' },
    { t: 'Compter', texte: 'Card(A) est le nombre d’éléments.\n\nDans une classe, 18 élèves font de l’anglais, 12 de l’espagnol, 5 les deux.\n\n$18 + 12 - 5 = 25$ font au moins une des deux langues.',
      dit: 'Combien d’élèves étudient au moins une langue ? Dix-huit plus douze, trente. Mais les cinq qui font les deux ont été comptés deux fois. Je les retire une fois : vingt-cinq.' },
  ],
  retenir: ['$\\cap$ : **et**. $\\cup$ : **ou** (l’un, l’autre, ou les deux).', 'Nier : **et** devient **ou**, **ou** devient **et**.', 'Card$(A \\cup B)$ = Card$(A)$ + Card$(B)$ − Card$(A \\cap B)$.'],
  exos: [
    { type: 'choix', q: 'A contient 1, 2, 3 et 4. B contient 3, 4 et 5. Que contient $A \\cap B$ ?', choix: ['3 et 4', '1, 2, 3, 4 et 5', '1 et 2', 'seulement 5'], bon: 0, aide: 'Les éléments communs.', explique: '3 et 4 sont dans les deux.' },
    { type: 'choix', q: 'Que représente la partie coloriée ?', schema: venn('i', 'La partie commune des deux cercles'), choix: ['$A \\cap B$', '$A \\cup B$', '$\\overline{A}$', '$A \\subset B$'], bon: 0, aide: 'Et, ou ?', explique: 'Ce qui est dans A et dans B.' },
    { type: 'paires', q: 'Relie chaque phrase à son contraire.', paires: [['$x > 3$', '$x \\leq 3$'], ['$x < 3$', '$x \\geq 3$'], ['grand **et** rapide', 'pas grand **ou** pas rapide'], ['grand **ou** rapide', 'ni grand ni rapide']], aide: 'N’oublie pas le cas d’égalité.', explique: 'Le contraire de « strictement plus grand » est « plus petit ou égal ».' },
    { type: 'saisie', q: 'Dans un groupe de 30 personnes, 17 ont un chat, 14 un chien, 6 les deux. Combien n’ont **ni chat ni chien** ?', bon: 5, aide: 'Compte d’abord ceux qui en ont au moins un.', explique: '17 + 14 − 6 = 25, et 30 − 25 = 5.' },
    { type: 'choix', q: 'Quel symbole manque entre l’ensemble A, formé de 2 et 5, et l’ensemble $\\N$ ?', choix: ['$\\subset$', '$\\in$', '$\\cap$'], bon: 0, aide: 'Un élément, ou un ensemble ?', explique: 'A est un ensemble : il est **inclus** dans $\\N$.' },
    { type: 'choix', q: 'Quel est le contraire de « $x < 0$ ou $x > 5$ » ?', choix: ['$0 \\leq x \\leq 5$', '$0 < x < 5$', '$x > 0$ ou $x < 5$', '$x \\geq 0$ ou $x \\leq 5$'], bon: 0, aide: 'Ou devient et.', explique: '$x \\geq 0$ **et** $x \\leq 5$.' },
    { type: 'choix', q: 'Si $A \\subset B$, alors $A \\cap B$ est égal à…', choix: ['A', 'B', 'l’ensemble vide'], bon: 0, aide: 'Dessine un cercle dans un autre.', explique: 'Tous les éléments de A sont dans B : la partie commune est A tout entier.' },
    { type: 'saisie', q: 'Parmi les entiers de 1 à 20, combien sont pairs **ou** multiples de 5 ?', bon: 12, aide: '10 pairs, 4 multiples de 5, et les deux ?', explique: '10 et 20 sont comptés deux fois : 10 + 4 − 2 = 12.' },
  ],
};
