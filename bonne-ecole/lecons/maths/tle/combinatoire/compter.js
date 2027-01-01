import { tableau } from '../../../../js/schemas.js';
import { n, binom } from '../../_outils.js';
const fact = k => k < 2 ? 1 : k * fact(k - 1);
export default {
  but: 'Compter sans tout écrire : listes, ordres, choix.',
  tuto: [
    { t: 'Ou, et', texte: '- **Ou** (cas séparés) : on **ajoute**.\n- **Et** (étapes successives) : on **multiplie**.\n\n3 entrées, 4 plats, 2 desserts : $3 \\times 4 \\times 2 = 24$ menus.',
      dit: 'Dénombrer, c’est compter sans faire la liste. Deux principes suffisent. Des cas qui s’excluent : j’ajoute. Des choix qui se suivent : je multiplie. Au restaurant, trois entrées, quatre plats, deux desserts : vingt-quatre menus possibles.' },
    { t: 'Les k-uplets', texte: 'Un $k$-**uplet** est une liste **ordonnée** de $k$ éléments, où les **répétitions** sont permises.\n\nDans un ensemble à $n$ éléments, il y en a $n^k$.\n\nCode de 4 chiffres : $10^4 = 10\\,000$.',
      dit: 'Un code de carte bancaire : quatre chiffres, l’ordre compte, et on peut répéter. Dix choix pour le premier, dix pour le deuxième, et ainsi de suite. Dix puissance quatre. Voilà un k-uplet.' },
    { t: 'Sans répétition', texte: 'Un podium de 3 parmi 8 coureurs :\n\n$8 \\times 7 \\times 6 = 336$\n\nRanger **tous** les $n$ éléments : c’est une **permutation**. Il y en a\n\n$n! = n \\times (n - 1) \\times \\ldots \\times 2 \\times 1$',
      dit: 'Si on ne peut pas répéter, à chaque étape il reste un choix de moins. Huit, sept, six. Et si on range tout le monde, on descend jusqu’à un : c’est la factorielle, notée avec un point d’exclamation. Par convention, factorielle zéro vaut un.' },
    { t: 'Les combinaisons', texte: 'Choisir $k$ éléments **sans ordre** : c’est une **combinaison**. Leur nombre se lit « $k$ parmi $n$ » :\n\n$' + binom('n', 'k') + ' = \\frac{n!}{k!(n - k)!}$\n\n3 délégués parmi 8 : $\\frac{8 \\times 7 \\times 6}{3 \\times 2 \\times 1} = 56$.',
      dit: 'Choisir une équipe, ce n’est pas faire un podium. L’ordre ne compte plus. Chaque équipe de trois a été comptée six fois, autant que de façons de ranger trois personnes. Je divise donc par six. Cinquante-six.' },
    { t: 'Quelle méthode ?', texte: 'Deux questions à se poser.', schema: tableau([['Ordre ?', 'Répétition ?', 'Nombre'], ['oui', 'oui', '$n^k$'], ['oui', 'non', '$n(n-1)\\ldots$'], ['non', 'non', '$' + binom('n', 'k') + '$']]),
      dit: 'Devant un problème, pose deux questions. L’ordre compte-t-il ? Peut-on répéter ? Un code : oui, oui. Un podium : oui, non. Une main de cartes, une équipe : non, non. Presque tous les exercices se règlent ainsi.' },
  ],
  retenir: ['**Ou** : j’ajoute. **Et** : je multiplie.', 'Listes avec répétition : $n^k$. Permutations : $n!$.', 'Choix sans ordre : $' + binom('n', 'k') + ' = \\frac{n!}{k!(n - k)!}$.'],
  exos: [
    h => { const k = h.entier(4, 6); return { type: 'saisie', q: `De combien de façons peut-on ranger ${k} livres sur une étagère ?`, bon: fact(k), aide: 'Ranger tous les éléments : une permutation.', explique: `$${k}! = ${n(fact(k))}$.` }; },
    h => { const a = h.entier(5, 9), k = h.entier(2, 3), r = fact(a) / fact(k) / fact(a - k); return { type: 'saisie', q: `Combien d’équipes de ${k} personnes peut-on former parmi ${a} ?`, bon: r, aide: 'L’ordre ne compte pas.', explique: k === 2 ? `$\\frac{${a} \\times ${a - 1}}{2} = ${r}$.` : `$\\frac{${a} \\times ${a - 1} \\times ${a - 2}}{6} = ${r}$.` }; },
    { type: 'paires', q: 'Relie chaque situation à l’outil.', paires: [['un code à 4 chiffres', '$n^k$'], ['ranger toute une file', '$n!$'], ['une main de 5 cartes', '$' + binom('n', 'k') + '$'], ['un podium de 3 coureurs', '$n(n-1)(n-2)$']], aide: 'Ordre ? Répétition ?', explique: 'Une main de cartes n’a pas d’ordre.' },
    { type: 'saisie', q: 'Combien de mots de 3 lettres (même sans signification) peut-on écrire avec les lettres A, B, C, D, si on peut **répéter** ?', bon: 64, aide: '4 choix pour chaque lettre.', explique: '$4^3 = 64$.' },
    { type: 'saisie', q: 'Calcule $\\frac{10!}{8!}$.', bon: 90, aide: 'Presque tout se simplifie.', explique: '$10 \\times 9 = 90$.' },
    { type: 'saisie', q: 'Un club compte 5 femmes et 4 hommes. Combien de comités formés de **2 femmes et 1 homme** ?', bon: 40, aide: 'Choisir les femmes, **et** choisir l’homme.', explique: '10 × 4 = 40.' },
    { type: 'saisie', q: 'Combien l’ensemble formé de 5 éléments a-t-il de **parties** (sous-ensembles) ?', bon: 32, aide: 'Pour chaque élément : dedans ou dehors ?', explique: '$2^5 = 32$, avec l’ensemble vide et l’ensemble entier.' },
    { type: 'saisie', q: 'Combien y a-t-il d’**anagrammes** du mot MATHS ?', bon: 120, aide: 'Cinq lettres toutes différentes.', explique: '$5! = 120$.' },
    { type: 'choix', q: 'On tire 2 cartes **en même temps** dans un jeu de 32. Combien de tirages possibles ?', choix: ['$\\frac{32 \\times 31}{2}$', '$32 \\times 31$', '$32^2$', '$32!$'], bon: 0, aide: 'En même temps : pas d’ordre.', explique: 'C’est « 2 parmi 32 », soit 496.' },
  ],
};
