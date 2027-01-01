import { repere } from '../../_outils.js';
const nuage = (f, k, y, py, alt) => repere({ x: [0, k], y, py, points: [...Array(k + 1)].map((_, i) => [i, f(i)]), nx: 'n', ny: 'u', h: 230 }, alt);
export default {
  but: 'Étudier le sens de variation et deviner une limite.',
  tuto: [
    { t: 'Des points, pas une courbe', texte: 'On représente une suite par des **points** isolés ($n$ ; $u_n$).\n\nCroissante : $u_{n+1} \\geq u_n$ pour tout $n$.\n\nDécroissante : $u_{n+1} \\leq u_n$ pour tout $n$.', schema: nuage(x => .25 * x * x, 6, [0, 10], 2, 'Des points de plus en plus hauts'),
      dit: 'Le graphique d’une suite est un nuage de points. Il n’y a rien entre deux rangs. La suite est croissante si chaque point est plus haut que le précédent. Chaque terme, sans exception.' },
    { t: 'Méthode de la différence', texte: 'On étudie le **signe** de $u_{n+1} - u_n$.\n\nPour $u_n = n^2 - 3$ :\n\n$(n + 1)^2 - 3 - (n^2 - 3)$\n\n$= 2n + 1$\n\nC’est positif : la suite est **croissante**.',
      dit: 'La méthode principale : calcule le terme suivant moins le terme actuel. Si la différence est toujours positive, la suite monte. Toujours négative, elle descend. Ici, deux n plus un, toujours positif.' },
    { t: 'Deux autres méthodes', texte: '- Si $u_n = f(n)$ et si $f$ est croissante sur $[0 ; +\\infty[$, alors $(u_n)$ l’est aussi.\n- Si tous les termes sont **strictement positifs**, on compare $\\frac{u_{n+1}}{u_n}$ à **1**.',
      dit: 'Si la suite vient d’une fonction que tu connais, sers-toi de ses variations. Et si tous les termes sont positifs, compare le quotient à un. Plus grand que un : ça monte. C’est pratique avec des puissances.' },
    { t: 'Ni l’une ni l’autre', texte: '$u_n = (-1)^n$ vaut 1, −1, 1, −1…\n\nElle n’est ni croissante, ni décroissante.\n\nUne suite peut aussi être monotone **à partir d’un certain rang**.',
      dit: 'Toutes les suites ne sont pas sages. Moins un puissance n saute de un à moins un, sans jamais se décider. D’autres commencent par descendre, puis montent pour toujours : on dit alors à partir d’un certain rang.' },
    { t: 'Où va la suite ?', texte: 'Quand $n$ devient très grand, $u_n$ peut :\n\n- se rapprocher d’un nombre : $\\frac{1}{n}$ tend vers **0** ;\n- devenir aussi grand qu’on veut : $n^2$ tend vers $+\\infty$ ;\n- n’avoir **aucune limite** : $(-1)^n$.', schema: nuage(x => 3 - 2.5 * .6 ** x, 10, [0, 4], 1, 'Des points qui se rapprochent de la hauteur 3'),
      dit: 'Regarde au loin. Ces points montent, mais de moins en moins. Ils se rapprochent de trois : c’est la limite. D’autres suites montent sans plafond, vers l’infini. D’autres hésitent toujours, et n’ont pas de limite.' },
  ],
  retenir: ['Signe de $u_{n+1} - u_n$ : positif, **croissante** ; négatif, **décroissante**.', 'Termes positifs : on peut comparer $\\frac{u_{n+1}}{u_n}$ à 1.', 'Limite : un nombre, l’infini, ou **aucune**.'],
  exos: [
    { type: 'choix', q: '$u_{n+1} - u_n = -3$ pour tout $n$. La suite est…', choix: ['décroissante', 'croissante', 'constante', 'ni l’un ni l’autre'], bon: 0, aide: 'Quel est le signe ?', explique: 'Chaque terme est plus petit de 3 que le précédent.' },
    { type: 'paires', q: 'Relie chaque suite à son comportement quand $n$ devient très grand.', paires: [['$\\frac{5}{n}$', 'tend vers 0'], ['$3n + 1$', 'tend vers $+\\infty$'], ['$(-1)^n$', 'pas de limite'], ['$2 + \\frac{1}{n}$', 'tend vers 2'], ['$-n^2$', 'tend vers $-\\infty$']], aide: 'Essaie avec $n = 1000$.', explique: '$\\frac{1}{n}$ devient minuscule : $2 + \\frac{1}{n}$ se rapproche de 2.' },
    h => { const a = h.entier(2, 9); return { type: 'saisie', q: `$u_n = n^2 + ${a}n$. On trouve $u_{n+1} - u_n = 2n + ?$ Quel nombre manque ?`, bon: a + 1, aide: 'Développe $(n + 1)^2$.', explique: `$(n + 1)^2 - n^2 = 2n + 1$ et $${a}(n + 1) - ${a}n = ${a}$.` }; },
    { type: 'choix', q: 'Quel est le sens de variation de $u_n = \\frac{1}{n + 1}$ ?', choix: ['décroissante', 'croissante', 'constante'], bon: 0, aide: 'Le dénominateur augmente.', explique: '1 ; 0,5 ; 0,33… Les termes diminuent vers 0.' },
    { type: 'choix', q: 'Vers quelle valeur ces points semblent-ils se diriger ?', schema: nuage(x => 1 + 2.5 * .55 ** x, 9, [0, 4], 1, 'Des points qui descendent vers la hauteur 1'), choix: ['1', '0', '3,5', '$-\\infty$'], bon: 0, aide: 'Lis la hauteur des derniers points.', explique: 'Les points descendent et se collent à la hauteur 1.' },
    { type: 'choix', q: 'Étudie $u_n = n^2 - 8n$, en calculant $u_{n+1} - u_n = 2n - 7$.', choix: ['croissante à partir du rang 4', 'toujours croissante', 'toujours décroissante', 'décroissante à partir du rang 4'], bon: 0, aide: 'Quand $2n - 7$ est-il positif ?', explique: '$2n - 7 > 0$ dès que $n \\geq 4$.' },
    { type: 'choix', q: 'Pour $u_n = 3 \\times 2^n$, que vaut $\\frac{u_{n+1}}{u_n}$ ?', choix: ['2, donc croissante', '3, donc croissante', '$2^n$, donc croissante', '$\\frac{1}{2}$, donc décroissante'], bon: 0, aide: '$2^{n+1} = 2 \\times 2^n$', explique: 'Le quotient vaut 2, plus grand que 1, et les termes sont positifs.' },
    { type: 'choix', q: '« $u_0 < u_1 < u_2$, donc la suite est croissante. » Ce raisonnement est…', choix: ['faux : il faut le prouver pour tout $n$', 'juste', 'juste si $u_0 > 0$'], bon: 0, aide: 'Que se passe-t-il après $u_2$ ?', explique: 'Les premiers termes permettent une conjecture, pas une preuve.' },
  ],
};
