import { droite, tableau } from '../../../../js/schemas.js';
import { sur, F, irr, n, arr, pgcd } from '../../_outils.js';
export default {
  but: 'Calculer la probabilité d’un événement et de son contraire.',
  tuto: [
    { t: 'Le vocabulaire', texte: 'On lance un dé.\n\n- Les **issues** : 1, 2, 3, 4, 5, 6.\n- Un **événement** : une condition, comme « obtenir un nombre pair ». Il est réalisé par les issues 2, 4 et 6.',
      dit: 'Remettons les mots en place. Une issue, c’est un résultat possible : il y en a six pour un dé. Un événement, c’est une condition. Obtenir un nombre pair est réalisé par trois issues : deux, quatre et six.' },
    { t: 'La formule', texte: 'Quand toutes les issues ont **la même chance** :\n\n$P(A) = \\frac{\\text{nombre d’issues favorables}}{\\text{nombre total d’issues}}$\n\n$P(\\text{pair}) = \\frac{3}{6} = \\frac{1}{2}$',
      dit: 'Quand toutes les issues ont la même chance, on compte. En haut, les issues favorables. En bas, toutes les issues. On note P de A, la probabilité de l’événement A. Pour un nombre pair : trois sur six, un demi.' },
    { t: 'Entre 0 et 1', texte: 'Une probabilité est toujours **entre 0 et 1**.\n\nImpossible : 0. Certain : 1.\n\nSi tu trouves 1,3 ou −0,2, il y a une erreur !', schema: droite({ de: 0, a: 1, pas: .25, points: [[0, 'impossible'], [1, 'certain'], [.5, 'une chance sur deux']] }),
      dit: 'Une probabilité se place toujours entre zéro et un. Zéro, c’est impossible. Un, c’est certain. Si tu trouves plus que un, arrête-toi et cherche l’erreur, car c’est impossible.' },
    { t: 'Le contraire', texte: 'Le **contraire** de A, noté $\\overline{A}$, est réalisé quand A ne l’est pas.\n\n$P(\\overline{A}) = 1 - P(A)$\n\nProbabilité de ne pas faire 6 : $1 - \\frac{1}{6} = \\frac{5}{6}$',
      dit: 'L’événement contraire se note avec une barre au-dessus. Il pleut, ou il ne pleut pas : à eux deux, ils font un. Pour ne pas obtenir de six, calcule un moins un sixième. Cinq sixièmes. C’est souvent le chemin le plus court.' },
    { t: 'Expérience et hasard', texte: 'On lance une pièce. La **fréquence** de « pile » bouge beaucoup au début, puis se rapproche de 0,5.', schema: tableau([['Lancers', 'Piles', 'Fréquence'], ['10', '7', '0,7'], ['100', '56', '0,56'], ['1 000', '507', '0,507']]),
      dit: 'Lance une pièce dix fois : sept piles, c’est possible. Mille fois : tu seras tout près de la moitié. Plus on recommence, plus la fréquence se rapproche de la probabilité. Mais la pièce n’a pas de mémoire : après cinq piles, face n’est pas plus probable !' },
  ],
  retenir: ['$P(A) = \\frac{\\text{issues favorables}}{\\text{issues totales}}$, si elles ont toutes la même chance.', '$P(\\overline{A}) = 1 - P(A)$', 'Sur un très grand nombre d’essais, la **fréquence** se rapproche de la probabilité.'],
  exos: [
    h => { const [r, b, v] = [h.entier(2, 6), h.entier(2, 6), h.entier(1, 5)], t = r + b + v; return { type: 'saisie', q: `Une urne contient ${r} boules rouges, ${b} bleues et ${v} ${v > 1 ? 'vertes' : 'verte'}. On en tire une au hasard. Probabilité d’avoir une **rouge** ?`, bon: sur(r, t), aide: 'Combien de boules en tout ?', explique: `${r} rouges sur ${t} boules : $${F(r, t)}${pgcd(r, t) > 1 ? ' = ' + irr(r, t) : ''}$.` }; },
    { type: 'paires', q: 'On lance un dé à 6 faces. Relie chaque événement à son **contraire**.', paires: [['obtenir un nombre pair', 'obtenir un nombre impair'], ['obtenir 6', 'ne pas obtenir 6'], ['obtenir moins de 3', 'obtenir 3 ou plus'], ['obtenir au plus 4', 'obtenir 5 ou 6']], aide: 'Le contraire : toutes les issues qui restent.', explique: 'Ensemble, les deux événements couvrent toutes les issues.' },
    h => { const p = h.entier(5, 95) / 100; return { type: 'saisie', q: `$P(A) = ${n(p)}$. Calcule $P(\\overline{A})$.`, bon: arr(1 - p), aide: 'La somme des deux vaut 1.', explique: `$1 - ${n(p)} = ${n(1 - p)}$.` }; },
    { type: 'choix', q: 'Jade a obtenu « face » 6 fois de suite avec une pièce équilibrée. Au prochain lancer…', choix: ['face et pile ont autant de chances', 'pile est plus probable', 'face est plus probable'], bon: 0, aide: 'La pièce se souvient-elle ?', explique: 'Chaque lancer est indépendant des précédents : la pièce n’a pas de mémoire.' },
    { type: 'choix', q: 'Lequel **ne peut pas** être une probabilité ?', choix: ['$\\frac{5}{4}$', '$\\frac{1}{100}$', '$0$', '$0,999$'], bon: 0, aide: 'Entre 0 et 1.', explique: '$\\frac{5}{4} = 1,25$ dépasse 1.' },
    { type: 'saisie', q: 'On tire une carte dans un jeu de 32 cartes. Il y a 4 as et 8 cœurs, dont l’as de cœur. Probabilité de tirer **un as ou un cœur** ?', bon: '11/32', aide: 'Ne compte pas l’as de cœur deux fois.', explique: '4 + 8 − 1 = 11 cartes favorables, donc $\\frac{11}{32}$.' },
    { type: 'saisie', q: 'Une urne contient des boules blanches et noires, 20 en tout. La probabilité de tirer une blanche est 0,35. Combien y a-t-il de boules **noires** ?', bon: 13, aide: 'Commence par la probabilité de tirer une noire.', explique: '$1 - 0,35 = 0,65$, et 0,65 × 20 = 13.' },
    { type: 'choix', q: 'Un dé lancé 6 000 fois donne 1 980 fois le 6. Que penser ?', choix: ['Il est sans doute truqué', 'C’est normal', 'Le 6 ne sortira plus'], bon: 0, aide: 'Combien de 6 attend-on environ ?', explique: 'On attend environ 1 000 fois le 6. Sur autant de lancers, un tel écart n’est pas dû au hasard.' },
    { type: 'saisie', q: 'Pour gagner, il faut **ne pas** tomber sur un multiple de 4, avec une roue de 12 cases numérotées de 1 à 12. Probabilité de gagner ?', bon: '3/4', aide: 'Les multiples de 4 : 4, 8 et 12.', explique: '$1 - \\frac{3}{12} = \\frac{9}{12} = \\frac{3}{4}$.' },
  ],
};
