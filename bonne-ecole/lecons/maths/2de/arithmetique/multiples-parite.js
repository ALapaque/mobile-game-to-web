import { tableau } from '../../../../js/schemas.js';
import { py } from '../../_outils.js';
export default {
  but: 'Démontrer avec des multiples, des pairs et des impairs.',
  tuto: [
    { t: 'Écrire, pour prouver', texte: '$\\N$ : les entiers naturels (0, 1, 2…). $\\Z$ : les entiers relatifs.\n\n$a$ est un **multiple** de $b$ s’il existe un entier $k$ tel que $a = kb$.\n\n$42 = 6 \\times 7$ : 42 est un multiple de 7.',
      dit: 'Au lycée, les mots deviennent des égalités. Dire que a est un multiple de b, c’est dire qu’il existe un entier k tel que a égale k fois b. Cette traduction est la clé de toutes les démonstrations d’arithmétique.' },
    { t: 'Pair, impair', texte: '**Pair** : $n = 2k$. **Impair** : $n = 2k + 1$, avec $k$ entier.\n\n$17 = 2 \\times 8 + 1$ est impair.', schema: tableau([['Nombre', 'S’écrit', '$k$'], ['26', '$2 \\times 13$', '13'], ['17', '$2 \\times 8 + 1$', '8'], ['$4p + 2$', '$2(2p + 1)$', '$2p + 1$']]),
      dit: 'Un nombre pair s’écrit deux k. Un nombre impair, deux k plus un. Pour prouver qu’une expression est paire, il suffit donc de mettre deux en facteur. Comme pour quatre p plus deux.' },
    { t: 'Somme de multiples', texte: 'Si $x$ et $y$ sont des multiples de $a$ :\n\n$x = ka$ et $y = k\'a$\n\n$x + y = ka + k\'a = (k + k\')a$\n\n$k + k\'$ est un entier : $x + y$ est un **multiple de** $a$.',
      dit: 'Première démonstration à connaître. Deux multiples de a. J’écris chacun avec son entier à lui : k, et k prime. Attention, deux lettres différentes ! J’additionne, je factorise par a. C’est fini : la somme est un multiple de a.' },
    { t: 'Le carré d’un impair', texte: 'Soit $n = 2k + 1$.\n\n$n^2 = 4k^2 + 4k + 1$\n\n$n^2 = 2(2k^2 + 2k) + 1$\n\nC’est de la forme $2K + 1$ : $n^2$ est **impair**.',
      dit: 'Deuxième démonstration du programme. Je pars de deux k plus un, je développe le carré. Je remets deux en facteur dans les deux premiers termes. Il reste plus un. C’est la forme d’un nombre impair. Un exemple ne suffirait jamais : ici, c’est vrai pour tous.' },
    { t: 'Avec Python', texte: '**a % b** donne le **reste** de la division de $a$ par $b$. Reste nul : $a$ est un multiple de $b$.', schema: py('def multiple(a, b):\n    return a % b == 0\n\nprint(multiple(42, 7))  # True'),
      dit: 'En Python, le signe pourcent ne veut pas dire pour cent. Il donne le reste de la division. Si le reste est zéro, a est un multiple de b. La fonction répond vrai ou faux.' },
  ],
  retenir: ['Multiple de $b$ : $a = kb$ avec $k$ **entier**.', 'Pair : $2k$. Impair : $2k + 1$.', 'Une démonstration part de la **forme générale**, jamais d’un exemple.'],
  exos: [
    { type: 'choix', q: 'Comment écrire « $n$ est un multiple de 5 » ?', choix: ['$n = 5k$, avec $k$ entier', '$n = k + 5$, avec $k$ entier', '$5 = nk$, avec $k$ entier', '$n = 5k + 1$, avec $k$ entier'], bon: 0, aide: 'Traduis la définition.', explique: '$5 = nk$ dirait que $n$ est un **diviseur** de 5.' },
    { type: 'paires', q: '$k$ est un entier. Relie chaque écriture à sa nature.', paires: [['$2k$', 'pair'], ['$2k + 1$', 'impair'], ['$3k$', 'multiple de 3'], ['$10k$', 'multiple de 10']], aide: 'Repère le facteur.', explique: '$10k$ est aussi pair, mais « multiple de 10 » est plus précis.' },
    { type: 'ordre', q: 'Montre que la somme de deux impairs est paire.', bon: ['$a = 2k + 1$ et $b = 2m + 1$', '$a + b = 2k + 2m + 2$', '$a + b = 2(k + m + 1)$', 'Donc $a + b$ est pair'], aide: 'On factorise par 2 à la fin.', explique: '$k + m + 1$ est un entier, donc la forme $2K$ est bien obtenue.' },
    h => { const b = h.entier(6, 15), q = h.entier(7, 19), r = h.entier(1, b - 1); return { type: 'saisie', q: `Quel est le plus grand multiple de ${b} inférieur ou égal à ${b * q + r} ?`, bon: b * q, aide: `Divise ${b * q + r} par ${b}.`, explique: `${b * q + r} = ${b} × ${q} + ${r}. Le multiple cherché est ${b * q}.` }; },
    { type: 'choix', q: 'Un élève écrit : « 3 et 5 sont impairs, $3 + 5 = 8$ est pair, donc la somme de deux impairs est toujours paire ». Que lui dire ?', choix: ['Un exemple ne prouve rien', 'C’est une preuve correcte', 'La conclusion est fausse'], bon: 0, aide: 'A-t-il traité tous les cas ?', explique: 'La conclusion est vraie, mais il faut la prouver avec $2k + 1$ et $2m + 1$.' },
    { type: 'choix', q: '$n$ est pair. Que peut-on dire de $n^2$ ?', choix: ['C’est un multiple de 4', 'Il est impair', 'C’est un multiple de 8', 'On ne peut rien dire'], bon: 0, aide: '$n = 2k$', explique: '$n^2 = 4k^2$. Avec $n = 2$, $n^2 = 4$ n’est pas un multiple de 8.' },
    { type: 'choix', q: '$n$ est un entier. Le nombre $n(n + 1)$ est…', choix: ['toujours pair', 'toujours impair', 'pair seulement si $n$ est pair'], bon: 0, aide: 'Deux entiers qui se suivent : que dire de leur parité ?', explique: 'L’un des deux est forcément pair. C’est un raisonnement par **disjonction des cas**.' },
    { type: 'saisie', q: 'Que renvoie ce programme ?', schema: py('def reste(a, b):\n    return a % b\n\nprint(reste(47, 6))'), bon: 5, aide: '47 = 6 × 7 + …', explique: '47 = 6 × 7 + 5 : le reste est 5.' },
    { type: 'choix', q: 'Quelle fraction est **irréductible** ?', choix: ['$\\frac{35}{48}$', '$\\frac{35}{49}$', '$\\frac{51}{48}$', '$\\frac{26}{39}$'], bon: 0, aide: '35 = 5 × 7 ; 51 = 3 × 17 ; 39 = 3 × 13.', explique: 'Les autres se simplifient par 7, par 3 et par 13.' },
  ],
};
