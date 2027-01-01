import { tableau } from '../../../../js/schemas.js';
import { fig, Q, T, py } from '../../_outils.js';
const tri = k => { const o = []; let x = 24; for (let m = 1; m <= k; m++) { for (let i = 0; i < m; i++) for (let j = 0; j <= i; j++) o.push(Q(x + j * 15 + (m - 1 - i) * 7.5, 30 + (4 - m + i) * 15)); o.push(T(x + (m - 1) * 7.5, 108, String(m * (m + 1) / 2), 'bleu')); x += m * 15 + 40; } return fig(340, 120, o, 'Des triangles de points : 1, 3, 6, 10'); };
export default {
  but: 'Comprendre ce qu’est une suite et calculer ses termes.',
  tuto: [
    { t: 'Des nombres numérotés', texte: 'Une **suite** est une liste ordonnée de nombres, infinie, que l’on numérote.\n\n$u_n$ se lit « u indice n » : c’est le terme de **rang** $n$.\n\n$u_n$ est un nombre, $(u_n)$ est toute la suite.', schema: tableau([['$n$', '0', '1', '2', '3'], ['$u_n$', '5', '8', '11', '14']]),
      dit: 'Une suite, c’est une file de nombres, et chacun porte un numéro. Le numéro s’appelle le rang, il s’écrit en petit, en bas. Ici, le terme de rang deux vaut onze. Attention, la file commence souvent au rang zéro.' },
    { t: 'Formule explicite', texte: 'On calcule directement n’importe quel terme à partir de $n$.\n\n$u_n = n^2 + 1$ donne $u_{10} = 101$.\n\nC’est comme une fonction, mais seulement pour $n$ **entier**.',
      dit: 'Première façon de définir une suite : une formule qui dépend de n. Tu veux le terme de rang dix ? Remplace n par dix. Pas besoin des précédents. C’est rapide et direct.' },
    { t: 'Par récurrence', texte: 'On donne le **premier terme**, et la règle pour passer d’un terme **au suivant**.\n\n$u_0 = 3$ et $u_{n+1} = 2u_n - 1$\n\n$u_1 = 2 \\times 3 - 1 = 5$\n\n$u_2 = 2 \\times 5 - 1 = 9$',
      dit: 'Deuxième façon : la récurrence. On donne le départ, et la recette pour fabriquer le suivant. C’est un jeu de dominos : chaque terme fait tomber le prochain. Pour avoir le centième, il faut passer par les quatre-vingt-dix-neuf autres.' },
    { t: 'Ne pas confondre', texte: '$u_{n+1}$ : le terme **suivant**.\n\n$u_n + 1$ : on ajoute 1 au terme.\n\nPour $u_n = 3n + 2$ :\n\n$u_{n+1} = 3(n + 1) + 2 = 3n + 5$',
      dit: 'Regarde bien où est le plus un. En bas, dans l’indice : c’est le terme d’après. Sur la ligne : on ajoute un au terme. Pour calculer u n plus un, remplace n par n plus un, avec des parenthèses.' },
    { t: 'D’un dessin à une suite', texte: 'Les **nombres triangulaires** : pour passer d’un triangle au suivant, on ajoute une rangée.\n\n$t_1 = 1$ et $t_{n+1} = t_n + n + 1$', schema: tri(4),
      dit: 'Un motif qui grandit donne une suite. Un point, trois, six, dix. Pour le triangle suivant, j’ajoute une rangée, qui a un point de plus que la précédente. Voilà une relation de récurrence, trouvée avec un dessin.' },
  ],
  retenir: ['**Explicite** : $u_n$ en fonction de $n$.', '**Récurrence** : premier terme, puis $u_{n+1}$ en fonction de $u_n$.', '$u_{n+1}$ n’est pas $u_n + 1$.'],
  exos: [
    h => { const a = h.entier(2, 6), b = h.signe() * h.entier(1, 9), k = h.entier(4, 12); return { type: 'saisie', q: `$u_n = ${a}n ${b < 0 ? '- ' + -b : '+ ' + b}$. Calcule $u_{${k}}$.`, bon: a * k + b, aide: `Remplace $n$ par ${k}.`, explique: `$${a} \\times ${k} ${b < 0 ? '- ' + -b : '+ ' + b} = ${a * k + b}$.` }; },
    h => { const a = h.entier(1, 4), b = h.entier(1, 5), u = h.entier(2, 3), v = u * a + b; return { type: 'saisie', q: `$u_0 = ${a}$ et $u_{n+1} = ${u}u_n + ${b}$. Calcule $u_2$.`, bon: u * v + b, aide: 'Calcule d’abord $u_1$.', explique: `$u_1 = ${v}$, puis $u_2 = ${u} \\times ${v} + ${b} = ${u * v + b}$.` }; },
    { type: 'paires', q: 'Pour $u_n = 2n + 1$, relie les expressions égales.', paires: [['$u_{n+1}$', '$2n + 3$'], ['$u_n + 1$', '$2n + 2$'], ['$u_{2n}$', '$4n + 1$'], ['$2u_n$', '$4n + 2$']], aide: 'Regarde ce qui est en indice.', explique: '$u_{n+1} = 2(n + 1) + 1 = 2n + 3$.' },
    { type: 'choix', q: 'Quelle définition est **par récurrence** ?', choix: ['$u_0 = 1$ et $u_{n+1} = u_n + 4$', '$u_n = 4n + 1$', '$u_n = n^2$', '$u_n = \\frac{1}{n + 1}$'], bon: 0, aide: 'Le terme suivant dépend du précédent.', explique: 'Les autres permettent un calcul direct.' },
    { type: 'saisie', q: 'Combien de points aura le **6e** triangle ?', schema: tri(4), bon: 21, aide: 'On ajoute 5, puis 6.', explique: '10 + 5 = 15, puis 15 + 6 = 21.' },
    { type: 'saisie', q: 'Dans la suite de Fibonacci, chaque terme est la somme des deux précédents : 1 ; 1 ; 2 ; 3 ; 5 ; 8… Quel est le **10e** nombre de la liste ?', bon: 55, aide: '13, 21…', explique: '1, 1, 2, 3, 5, 8, 13, 21, 34, 55.' },
    { type: 'saisie', q: 'Qu’affiche ce programme ?', schema: py('u = 2\nfor k in range(3):\n    u = 3 * u - 2\nprint(u)'), bon: 28, aide: 'La boucle calcule trois termes.', explique: '2, puis 4, puis 10, puis 28.' },
    { type: 'choix', q: 'Un étang contient 500 poissons. Chaque année, 20 % meurent, et on en ajoute 60. Quelle relation convient ?', choix: ['$u_{n+1} = 0,8u_n + 60$', '$u_{n+1} = 0,2u_n + 60$', '$u_{n+1} = u_n - 20 + 60$', '$u_{n+1} = 1,2u_n + 60$'], bon: 0, aide: 'Quel pourcentage survit ?', explique: 'Il reste 80 % des poissons, puis on ajoute 60.' },
    { type: 'choix', q: 'Suite de Syracuse : si $u_n$ est pair, $u_{n+1} = \\frac{u_n}{2}$ ; sinon, $u_{n+1} = 3u_n + 1$. En partant de 6, quels sont les termes suivants ?', choix: ['3, 10, 5, 16', '3, 9, 27, 81', '12, 6, 12, 6', '3, 10, 31, 94'], bon: 0, aide: '6 est pair, 3 est impair.', explique: '6 → 3 → 10 → 5 → 16. On croit que l’on finit toujours par 1, mais personne n’a su le prouver.' },
  ],
};
