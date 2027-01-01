import { arbre, n, arr } from '../../_outils.js';
const A1 = arbre([['0,6', 'A', [['0,05', 'D'], ['0,95', '!D']]], ['0,4', '!A', [['0,1', 'D'], ['0,9', '!D']]]], 'Un arbre : machine A avec 0,6 puis défaut 0,05 ; autre machine 0,4 puis défaut 0,1');
export default {
  but: 'Utiliser la formule des probabilités totales.',
  tuto: [
    { t: 'L’usine', texte: '60 % des pièces viennent de la machine A, dont 5 % ont un défaut. Le reste vient de B, avec 10 % de défauts.\n\nOn prend une pièce. Quelle est la probabilité qu’elle ait un **défaut** ?', schema: A1,
      dit: 'Deux machines, deux qualités. Je prends une pièce au hasard dans la caisse. Peut-elle avoir un défaut ? Oui, mais il y a deux histoires possibles : elle vient de A et elle est ratée, ou elle vient de B et elle est ratée.' },
    { t: 'La formule', texte: 'On **ajoute** les chemins qui mènent à D :\n\n$P(D) = P(A \\cap D) + P(\\overline{A} \\cap D)$\n\n$= 0,6 \\times 0,05 + 0,4 \\times 0,1$\n\n$= 0,03 + 0,04 = 0,07$',
      dit: 'Le long d’un chemin, on multiplie. Entre les chemins, on ajoute. Zéro virgule zéro trois, plus zéro virgule zéro quatre : sept pour cent. C’est la formule des probabilités totales. Retiens : je multiplie, puis j’additionne.' },
    { t: 'Une partition', texte: 'Des événements forment une **partition** de l’univers s’ils sont incompatibles deux à deux, et si leur réunion est tout l’univers.\n\nPour $A_1$, $A_2$, $A_3$ :\n\n$P(B) = P(A_1 \\cap B) + P(A_2 \\cap B)$\n\n$\\,+ P(A_3 \\cap B)$',
      dit: 'La formule marche avec plus de deux branches, à une condition. Les cas ne doivent pas se chevaucher, et ils doivent tout couvrir. Comme un gâteau découpé en parts : aucune miette oubliée, aucune part comptée deux fois.' },
    { t: 'Remonter l’arbre', texte: 'La pièce a un défaut. Vient-elle de A ?\n\n$P_D(A) = \\frac{P(A \\cap D)}{P(D)}$\n\n$= \\frac{0,03}{0,07} = \\frac{3}{7} \\approx 0,43$',
      dit: 'Maintenant, l’enquête. La pièce est ratée : qui est coupable ? On remonte l’arbre : le chemin de A, divisé par le total. Trois septièmes. La machine A fabrique plus de pièces, mais la B est plus souvent responsable.' },
    { t: 'La méthode', texte: '1. **Nommer** les événements.\n2. Construire l’**arbre**, avec les probabilités de l’énoncé.\n3. Compléter : chaque nœud fait 1.\n4. Chemins : je **multiplie**, puis j’**ajoute**.\n5. « Sachant que » : je **divise**.',
      dit: 'Cinq étapes, et presque tous les exercices du bac y passent. Nommer, dessiner, compléter, multiplier puis ajouter, et diviser si la question contient sachant que. Lis l’énoncé lentement : chaque nombre a sa place sur l’arbre.' },
  ],
  retenir: ['Chemin : on **multiplie**. Entre chemins : on **ajoute**.', '$P(B) = P(A \\cap B) + P(\\overline{A} \\cap B)$', 'Remonter : $P_B(A) = \\frac{P(A \\cap B)}{P(B)}$.'],
  exos: [
    h => { const a = h.entier(2, 8), b = h.entier(1, 9), c = h.entier(1, 9), r = arr(a * b / 100 + (10 - a) * c / 100); return { type: 'saisie', q: 'Calcule $P(B)$.', schema: arbre([[n(a / 10), 'A', [[n(b / 10), 'B'], [n(1 - b / 10), '!B']]], [n(1 - a / 10), '!A', [[n(c / 10), 'B'], [n(1 - c / 10), '!B']]]], 'Un arbre à deux étages'), bon: r, aide: 'Deux chemins mènent à B.', explique: `${n(a / 10)} × ${n(b / 10)} + ${n(1 - a / 10)} × ${n(c / 10)} = ${n(r)}.` }; },
    { type: 'choix', q: 'Le long d’un chemin de l’arbre, on…', choix: ['multiplie les probabilités', 'ajoute les probabilités', 'prend la plus grande'], bon: 0, aide: 'A **et** B.', explique: 'On ajoute seulement entre des chemins différents.' },
    { type: 'saisie', q: '30 % des élèves viennent en bus : 10 % d’entre eux sont en retard. Parmi les autres, 5 % sont en retard. Quelle est la probabilité qu’un élève soit en **retard** ?', bon: .065, aide: '0,3 × 0,1 + …', explique: '0,03 + 0,7 × 0,05 = 0,03 + 0,035 = 0,065.' },
    { type: 'choix', q: 'Lesquels forment une **partition** des élèves d’un lycée ?', choix: ['seconde, première, terminale', 'filles, sportifs', 'première, terminale', 'lunettes, yeux bleus, autres'], bon: 0, aide: 'Pas de chevauchement, pas d’oubli.', explique: 'Chaque élève est dans un seul niveau. On peut être fille et sportive, ou avoir des lunettes et les yeux bleus.' },
    { type: 'trous', q: 'Un test détecte une maladie. 2 % des gens sont malades. Le test est positif chez 90 % des malades et 5 % des autres.', texte: 'Malade et positif : 0,02 × 0,9 = {0,018|0,18|0,92}. Sain et positif : {0,98|0,02|0,95} × 0,05 = 0,049. Au total, P(positif) = {0,067|0,031|0,95}.', aide: 'Deux chemins mènent à « positif ».', explique: '0,018 + 0,049 = 0,067.' },
    { type: 'choix', q: '$P(M \\cap T) = 0,018$ et $P(T) = 0,067$. La probabilité d’être malade (M), sachant que le test est positif (T), vaut environ…', choix: ['0,27', '0,9', '0,018', '0,73'], bon: 0, aide: 'On divise.', explique: '0,018 ÷ 0,067 ≈ 0,27 : seulement une personne positive sur quatre est vraiment malade.' },
    { type: 'saisie', q: 'Trois urnes sont choisies avec la même chance. Elles contiennent 10 %, 40 % et 70 % de boules rouges. Quelle est la probabilité de tirer une **rouge** ?', bon: .4, aide: '$\\frac{1}{3}$ pour chaque urne.', explique: '(0,1 + 0,4 + 0,7) ÷ 3 = 0,4.' },
    { type: 'saisie', q: '$P(A) = 0,5$, $P_A(B) = 0,6$ et $P(B) = 0,4$. Calcule $P_{\\overline{A}}(B)$.', bon: .2, aide: '$0,5 \\times 0,6 + 0,5 \\times x = 0,4$', explique: '$0,3 + 0,5x = 0,4$, donc $x = 0,2$.' },
  ],
};
