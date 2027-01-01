import { tableau } from '../../../../js/schemas.js';
import { n, plus } from '../../_outils.js';
export default {
  but: 'Résoudre des équations, même avec un quotient.',
  tuto: [
    { t: 'Quatre familles', texte: 'Avant de calculer, reconnais la famille.', schema: tableau([['Équation', 'Méthode'], ['$ax + b = cx + d$', 'isoler $x$'], ['$A \\times B = 0$', 'un facteur nul'], ['$x^2 = a$', '$\\sqrt{a}$ et $-\\sqrt{a}$'], ['$\\frac{A}{B} = k$', 'ôter le quotient']]),
      dit: 'Devant une équation, ne te jette pas sur les calculs. Demande-toi d’abord : de quelle famille est-elle ? Premier degré, produit nul, x au carré égale a, ou quotient. À chaque famille sa méthode.' },
    { t: 'Se ramener à un produit nul', texte: '$x^2 = 5x$\n\nOn ne divise **pas** par $x$, qui pourrait être nul.\n\n$x^2 - 5x = 0$\n\n$x(x - 5) = 0$\n\nSolutions : **0** et **5**.',
      dit: 'X au carré égale cinq x. Diviser par x ? Interdit, car x peut valoir zéro, et tu perdrais une solution. Passe tout à gauche, factorise, et applique la règle du produit nul. Zéro et cinq.' },
    { t: 'La valeur interdite', texte: 'Dans $\\frac{2x + 1}{x - 3}$, le dénominateur ne doit pas être nul.\n\n$x - 3 = 0$ pour $x = 3$ : c’est une **valeur interdite**.\n\nL’ensemble de définition est $\\R$ privé de 3.',
      dit: 'On ne divise jamais par zéro. Donc, avant tout, cherche quand le dénominateur s’annule. Ici, pour x égale trois. Cette valeur est interdite : elle ne pourra jamais être solution.' },
    { t: 'Équation quotient', texte: '$\\frac{2x + 1}{x - 3} = 4$, avec $x \\neq 3$.\n\nOn multiplie par $x - 3$ :\n\n$2x + 1 = 4(x - 3)$\n\n$2x + 1 = 4x - 12$\n\n$13 = 2x$, donc $x = 6,5$. Ce n’est pas 3 : on la garde.',
      dit: 'Une fois la valeur interdite notée, je multiplie des deux côtés par le dénominateur. Il reste une équation du premier degré. Je trouve six virgule cinq. Dernière étape obligatoire : vérifier que ce n’est pas la valeur interdite.' },
    { t: 'Isoler une lettre', texte: 'La même technique sert en physique.\n\n$U = RI$ donne $R = \\frac{U}{I}$.\n\n$V = \\pi r^2 h$ donne $h = \\frac{V}{\\pi r^2}$.',
      dit: 'Résoudre, c’est aussi isoler une lettre dans une formule. Tu veux la résistance ? Divise par l’intensité. Tu veux la hauteur d’un cylindre ? Divise par pi r au carré. En physique, tu feras cela toute l’année.' },
  ],
  retenir: ['On ne divise **jamais** par une expression qui peut être nulle.', 'Quotient : d’abord la **valeur interdite**.', '$\\frac{A}{B} = 0$ quand $A = 0$ et $B \\neq 0$.'],
  exos: [
    { type: 'choix', q: 'Quelle est la valeur interdite de $\\frac{x + 5}{2x - 8}$ ?', choix: ['4', '−5', '8', '−4'], bon: 0, aide: 'Quand le **dénominateur** est-il nul ?', explique: '$2x - 8 = 0$ pour $x = 4$.' },
    h => { const a = h.entier(2, 7), c = a + h.entier(1, 5), x = h.entier(-6, 6), b = h.entier(-9, 9); return { type: 'saisie', q: `Résous $${a}x ${plus(b || 1)} = ${c}x ${plus((b || 1) + (a - c) * x)}$.`, bon: x, aide: `Enlève $${a}x$ des deux côtés.`, explique: `On trouve $x = ${n(x)}$.` }; },
    { type: 'paires', q: 'Relie chaque équation à ses solutions.', paires: [['$x^2 = 16$', '−4 et 4'], ['$x(x - 4) = 0$', '0 et 4'], ['$x^2 = -16$', 'aucune'], ['$4x = 16$', '4'], ['$\\frac{x}{4} = 16$', '64']], aide: 'Reconnais la famille.', explique: 'Chaque équation a sa méthode.' },
    { type: 'choix', q: 'Résous $x^2 = 3x$.', choix: ['0 et 3', '3', '$\\sqrt{3}$ et $-\\sqrt{3}$', '0'], bon: 0, aide: 'Ne divise pas par $x$.', explique: '$x(x - 3) = 0$.' },
    { type: 'saisie', q: 'Résous $\\frac{x - 6}{x + 1} = 0$.', bon: 6, aide: 'Un quotient est nul quand son numérateur est nul.', explique: '$x - 6 = 0$, et 6 n’est pas la valeur interdite, −1.' },
    { type: 'saisie', q: 'Résous $\\frac{3x}{x - 2} = 5$.', bon: 5, aide: '$3x = 5(x - 2)$, avec $x \\neq 2$.', explique: '$3x = 5x - 10$, donc $2x = 10$ et $x = 5$.' },
    { type: 'choix', q: 'Résous $\\frac{x^2 - 4}{x - 2} = 0$.', choix: ['−2 seulement', '−2 et 2', '2 seulement', 'aucune solution'], bon: 0, aide: 'Le numérateur s’annule en −2 et en 2.', explique: '2 est une valeur interdite : on la rejette.' },
    { type: 'choix', q: 'On sait que $d = vt$. Exprime $t$.', choix: ['$t = \\frac{d}{v}$', '$t = \\frac{v}{d}$', '$t = dv$', '$t = d - v$'], bon: 0, aide: 'Divise des deux côtés par $v$.', explique: '$\\frac{d}{v} = \\frac{vt}{v} = t$.' },
    { type: 'choix', q: '$3x - 2y = 6$. Exprime $y$ en fonction de $x$.', choix: ['$y = \\frac{3}{2}x - 3$', '$y = 3x - 6$', '$y = -\\frac{3}{2}x + 3$', '$y = \\frac{2}{3}x + 2$'], bon: 0, aide: '$-2y = 6 - 3x$', explique: 'On divise par −2 : $y = -3 + \\frac{3}{2}x$.' },
  ],
};
