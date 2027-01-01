import { tableau } from '../../../../js/schemas.js';
import { n, irr, sur, pgcd } from '../../_outils.js';
export default {
  but: 'Résoudre une équation produit et l’équation x² = a.',
  tuto: [
    { t: 'Rappel : le premier degré', texte: '$7x - 5 = 3x + 9$\n\n$4x = 14$\n\n$x = \\frac{14}{4} = \\frac{7}{2}$\n\nLes $x$ d’un côté, les nombres de l’autre, puis on divise.',
      dit: 'Un petit rappel. Je rassemble les x d’un côté, les nombres de l’autre. Quatre x égale quatorze. Je divise par quatre, et je simplifie : sept demis. Une fraction est une réponse parfaite.' },
    { t: 'Un produit nul', texte: 'Si un produit est **nul**, alors **au moins un** des facteurs est nul.\n\n$(x - 3)(x + 5) = 0$\n\nDonc $x - 3 = 0$ **ou** $x + 5 = 0$.\n\nDeux solutions : 3 et −5.',
      dit: 'Je multiplie deux nombres et je trouve zéro. Que peux-tu dire ? L’un des deux vaut zéro, forcément ! Alors soit x moins trois est nul, soit x plus cinq est nul. Cela donne deux solutions : trois, et moins cinq.' },
    { t: 'Ne développe pas !', texte: 'L’équation $(2x + 1)(x - 4) = 0$ est déjà prête.\n\n$2x + 1 = 0$ donne $x = -\\frac{1}{2}$.\n\n$x - 4 = 0$ donne $x = 4$.\n\nEt si elle n’est pas factorisée, on **factorise** d’abord.',
      dit: 'Surtout, ne développe pas : tu perdrais l’avantage. Chaque parenthèse donne sa petite équation. Et si l’expression n’est pas encore factorisée, c’est le moment de chercher un facteur commun, ou une différence de carrés.' },
    { t: 'x² = a', texte: '$x^2 = 25$ a **deux** solutions : 5 et −5, car $(-5)^2 = 25$ aussi.\n\n$x^2 = 7$ : $\\sqrt{7}$ et $-\\sqrt{7}$.\n\n$x^2 = 0$ : une seule, 0.\n\n$x^2 = -4$ : **aucune**, un carré n’est jamais négatif.', schema: tableau([['$x^2 = a$', 'Solutions'], ['$a > 0$', '$\\sqrt{a}$ et $-\\sqrt{a}$'], ['$a = 0$', '0'], ['$a < 0$', 'aucune']]),
      dit: 'Quel nombre a pour carré vingt-cinq ? Cinq. Mais aussi moins cinq ! N’oublie jamais la solution négative. Et x au carré égale moins quatre ? Impossible, car un carré n’est jamais négatif.' },
    { t: 'Penser au contexte', texte: 'Un carré a une aire de 36 cm². $x^2 = 36$ donne 6 et −6.\n\nMais un côté est **positif** : le côté mesure 6 cm.',
      dit: 'Dans un problème, relis la question à la fin. Une longueur ne peut pas être négative. L’équation donne deux solutions, mais une seule a du sens ici. C’est à toi de choisir.' },
  ],
  retenir: ['$A \\times B = 0$ quand $A = 0$ **ou** $B = 0$.', '$x^2 = a$ avec $a > 0$ : **deux** solutions, $\\sqrt{a}$ et $-\\sqrt{a}$.', 'On **factorise** pour obtenir un produit nul.'],
  exos: [
    h => { const a = h.entier(4, 9), x = h.entier(2, 9), b = h.entier(1, 9), c = h.entier(2, a - 1); return { type: 'saisie', q: `Résous $${a}x + ${b} = ${c}x + ${(a - c) * x + b}$.`, bon: x, aide: `Enlève $${c}x$ des deux côtés.`, explique: `$${a - c === 1 ? '' : a - c}x = ${(a - c) * x}$, donc $x = ${x}$.` }; },
    h => { const a = h.entier(1, 9), b = h.entier(1, 9) ; const c = a === b ? b % 9 + 1 : b; return { type: 'choix', q: `Quelles sont les solutions de $(x - ${a})(x + ${c}) = 0$ ?`, choix: [`${a} et −${c}`, `−${a} et ${c}`, `${a} et ${c}`, `−${a} et −${c}`], bon: 0, aide: `$x - ${a} = 0$ ou $x + ${c} = 0$`, explique: `$x = ${a}$ ou $x = -${c}$.` }; },
    { type: 'paires', q: 'Relie chaque équation à ses solutions.', paires: [['$x^2 = 9$', '3 et −3'], ['$x^2 = -9$', 'aucune'], ['$x^2 = 0$', '0 seulement'], ['$2x = 9$', '4,5 seulement'], ['$x^2 = 3$', '$\\sqrt{3}$ et $-\\sqrt{3}$']], aide: 'Un carré n’est jamais négatif.', explique: 'Si $a$ est positif, $x^2 = a$ a deux solutions opposées.' },
    { type: 'choix', q: 'Un élève écrit : « $(x - 2)(x - 6) = 5$ donc $x - 2 = 5$ ou $x - 6 = 5$ ». Qu’en penses-tu ?', choix: ['C’est faux : la règle ne marche qu’avec 0', 'C’est juste', 'Il fallait écrire « et »'], bon: 0, aide: 'Deux nombres dont le produit fait 5 : lesquels ?', explique: 'Il y a beaucoup de façons d’obtenir 5. Seul zéro oblige un facteur à être nul.' },
    h => { const a = h.entier(2, 5), b = h.un([1, 3, 7, 9, 11]); const g = pgcd(a, b) > 1 ? 1 : b; return { type: 'saisie', q: `L’équation $(${a}x - ${g})(x + 1) = 0$ a deux solutions. L’une est −1. Quelle est **l’autre** ?`, bon: sur(g, a), aide: `$${a}x - ${g} = 0$`, explique: `$${a}x = ${g}$, donc $x = ${irr(g, a)}$.` }; },
    { type: 'choix', q: 'Résous $x^2 - 49 = 0$.', choix: ['7 et −7', '7 seulement', '49 et −49', '24,5'], bon: 0, aide: 'Factorise, ou écris $x^2 = 49$.', explique: '$(x + 7)(x - 7) = 0$ : deux solutions.' },
    { type: 'choix', q: 'Résous $x^2 = 6x$.', choix: ['0 et 6', '6 seulement', '0 seulement', '$\\sqrt{6}$ et $-\\sqrt{6}$'], bon: 0, aide: 'Passe tout à gauche et factorise.', explique: '$x^2 - 6x = x(x - 6) = 0$, donc $x = 0$ ou $x = 6$. En divisant par $x$, on perdrait la solution 0.' },
    { type: 'saisie', q: 'Un triangle rectangle a deux côtés de l’angle droit égaux à $x$. Son aire est 32 cm². Combien vaut $x$ ?', unite: 'cm', bon: 8, aide: '$\\frac{x \\times x}{2} = 32$', explique: '$x^2 = 64$, donc 8 ou −8. Une longueur est positive : 8 cm.' },
    { type: 'saisie', q: 'Je pense à un nombre positif. Je lui ajoute 3, j’élève au carré, je trouve 100. Quel est ce nombre ?', bon: 7, aide: '$(x + 3)^2 = 100$', explique: '$x + 3 = 10$ ou $x + 3 = -10$. On trouve 7 ou −13, et le nombre est positif.' },
  ],
};
