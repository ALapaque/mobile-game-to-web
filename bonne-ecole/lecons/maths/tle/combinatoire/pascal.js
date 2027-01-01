import { fig, T, C, binom, py } from '../../_outils.js';
const c = (a, b) => b === 0 || b === a ? 1 : c(a - 1, b - 1) + c(a - 1, b);
const tri = (N, alt, marque = () => '', cache = () => false) => fig(340, N * 34 + 16, [...Array(N)].map((_, i) => [...Array(i + 1)].map((_, k) => { const x = 170 + (k - i / 2) * 46, y = 26 + i * 34; return [marque(i, k) ? C(x, y - 5, 15, marque(i, k)) : '', T(x, y, cache(i, k) ? '?' : String(c(i, k)), k === 0 || k === i ? '' : 'bleu')]; })), alt);
export default {
  but: 'Utiliser le triangle de Pascal et ses propriétés.',
  tuto: [
    { t: 'Un triangle célèbre', texte: 'Chaque nombre est la **somme des deux** qui sont au-dessus de lui.\n\nLigne $n$, place $k$ (en partant de 0) : c’est $' + binom('n', 'k') + '$.', schema: tri(6, 'Le triangle de Pascal, de la ligne 0 à la ligne 5', (i, k) => i === 4 && k === 2 ? 'jaune' : i === 3 && (k === 1 || k === 2) ? 'teinte' : ''),
      dit: 'Des uns sur les bords, et chaque nombre est la somme des deux du dessus. Trois et trois, six. Ce triangle contient tous les nombres de combinaisons. Attention, on commence à compter à zéro : le six est sur la ligne quatre, place deux.' },
    { t: 'La relation de Pascal', texte: '$' + binom('n', 'k') + ' + ' + binom('n', 'k+1') + ' = ' + binom('n+1', 'k+1') + '$\n\n**Preuve** : dans un groupe de $n + 1$ personnes, regarde Zoé. Soit elle est choisie, soit elle ne l’est pas. On **ajoute** les deux cas.',
      dit: 'Pourquoi cette addition ? Imagine un groupe avec Zoé. Les équipes qui la contiennent : il reste k personnes à choisir parmi les n autres. Celles qui ne la contiennent pas : k plus une personnes parmi les n autres. Deux cas séparés, donc on ajoute.' },
    { t: 'La symétrie', texte: '$' + binom('n', 'k') + ' = ' + binom('n', 'n-k') + '$\n\nChoisir 8 personnes sur 10 qui viennent, c’est choisir les **2** qui restent.\n\n$' + binom('10', '8') + ' = ' + binom('10', '2') + ' = 45$',
      dit: 'Le triangle est symétrique. Choisir ceux qui partent, ou ceux qui restent, c’est le même choix. Donc huit parmi dix égale deux parmi dix. Utilise toujours le plus petit des deux : le calcul est bien plus court.' },
    { t: 'La somme d’une ligne', texte: '$1 + 4 + 6 + 4 + 1 = 16 = 2^4$\n\nLa somme de la ligne $n$ vaut $2^n$ : c’est le nombre de **parties** d’un ensemble à $n$ éléments.',
      dit: 'Additionne une ligne : tu trouves toujours une puissance de deux. Normal. On compte les parties à zéro élément, à un élément, à deux éléments, et ainsi de suite. Au total, toutes les parties. Et pour chaque élément, il y a deux possibilités : dedans ou dehors.' },
    { t: 'En Python', texte: 'On construit chaque ligne à partir de la précédente.', schema: py('def ligne(n):\n    L = [1]\n    for i in range(n):\n        M = [1]\n        for k in range(i):\n            s = L[k] + L[k+1]\n            M.append(s)\n        M.append(1)\n        L = M\n    return L\n\nprint(ligne(4))\n# [1, 4, 6, 4, 1]'),
      dit: 'Le triangle se programme bien. On part d’une ligne, on met un un au début, on ajoute les voisins deux à deux, on met un un à la fin. Et on recommence. Aucune factorielle à calculer.' },
  ],
  retenir: ['$' + binom('n', 'k') + ' + ' + binom('n', 'k+1') + ' = ' + binom('n+1', 'k+1') + '$', '$' + binom('n', 'k') + ' = ' + binom('n', 'n-k') + '$', 'Somme de la ligne $n$ : $2^n$.'],
  exos: [
    { type: 'saisie', q: 'Quel nombre manque dans ce triangle de Pascal ?', schema: tri(6, 'Le triangle de Pascal, avec un nombre caché sur la dernière ligne', (i, k) => i === 5 && k === 2 ? 'jaune' : '', (i, k) => i === 5 && k === 2), bon: 10, aide: 'Ajoute les deux nombres du dessus.', explique: '4 + 6 = 10.' },
    { type: 'saisie', q: 'La ligne 6 commence par 1 ; 6 ; 15 ; 20. Quel est le nombre **suivant** ?', bon: 15, aide: 'Le triangle est symétrique.', explique: '1, 6, 15, 20, 15, 6, 1.' },
    { type: 'paires', q: 'Relie chaque coefficient à sa valeur.', paires: [['$' + binom('7', '0') + '$', '1'], ['$' + binom('7', '1') + '$', '7'], ['$' + binom('7', '2') + '$', '21'], ['$' + binom('7', '3') + '$', '35']], aide: '$\\frac{7 \\times 6}{2}$ pour la place 2.', explique: 'Une seule façon de ne rien choisir, 7 façons de choisir un élément.' },
    h => { const a = h.entier(20, 60); return { type: 'saisie', q: `Calcule $${binom(a, a - 1)}$.`, bon: a, aide: 'Choisir tous les éléments sauf un.', explique: `C’est égal à $${binom(a, 1)} = ${a}$.` }; },
    { type: 'saisie', q: 'Combien vaut la somme $1 + 7 + 21 + 35 + 35 + 21 + 7 + 1$ ?', bon: 128, aide: 'C’est une ligne entière du triangle.', explique: '$2^7 = 128$.' },
    { type: 'choix', q: '$' + binom('12', '5') + ' + ' + binom('12', '6') + '$ est égal à…', choix: ['$' + binom('13', '6') + '$', '$' + binom('12', '11') + '$', '$' + binom('24', '11') + '$', '$' + binom('13', '5') + '$'], bon: 0, aide: 'La relation de Pascal.', explique: 'On passe à la ligne 13, et on garde la plus grande des deux places.' },
    { type: 'choix', q: 'Combien y a-t-il de chemins de 5 lancers de pièce qui donnent exactement 2 « pile » ?', choix: ['10', '5', '25', '32'], bon: 0, aide: 'Choisir la place des 2 « pile » parmi 5.', explique: '$\\frac{5 \\times 4}{2} = 10$.' },
    { type: 'saisie', q: 'Une ligne du triangle a pour somme 1 024. Quel est son **numéro** ?', bon: 10, aide: '$2^? = 1024$', explique: '$2^{10} = 1024$.' },
  ],
};
