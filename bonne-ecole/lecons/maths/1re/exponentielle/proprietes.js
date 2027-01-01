import { repere, etude } from '../../_outils.js';
import { tableau } from '../../../../js/schemas.js';
export default {
  but: 'Calculer avec l’exponentielle.',
  tuto: [
    { t: 'Sa propre dérivée', texte: 'Il existe une **seule** fonction dérivable sur $\\R$ telle que\n\n$f\' = f$ et $f(0) = 1$\n\nC’est l’**exponentielle**, notée $\\exp(x)$ ou $e^x$.',
      dit: 'Imagine une fonction dont la pente est toujours égale à la hauteur. Plus elle est haute, plus elle monte vite. Il n’en existe qu’une seule qui passe par un en zéro. C’est la fonction exponentielle, peut-être la plus importante de toutes.' },
    { t: 'Le nombre e', texte: '$e = \\exp(1) \\approx 2,718$\n\nOn écrit $e^x$, car elle obéit aux règles des **puissances** :', schema: tableau([['Règle', 'Exemple'], ['$e^{x+y} = e^x e^y$', '$e^2 \\times e^3 = e^5$'], ['$e^{-x} = \\frac{1}{e^x}$', '$e^{-1} = \\frac{1}{e}$'], ['$e^{x-y} = \\frac{e^x}{e^y}$', '$\\frac{e^7}{e^2} = e^5$'], ['$(e^x)^n = e^{nx}$', '$(e^2)^3 = e^6$']]),
      dit: 'Le nombre e vaut environ deux virgule sept cent dix-huit. Comme pi, ses décimales ne s’arrêtent jamais. Et la bonne nouvelle : e puissance x suit toutes les règles que tu connais sur les puissances. Produit : on ajoute les exposants.' },
    { t: 'Sa courbe', texte: '- Toujours **strictement positive**.\n- Strictement **croissante** sur $\\R$.\n- $e^0 = 1$.', schema: repere({ x: [-4, 3], y: [-1, 8], courbes: [[Math.exp, 'bleu'], [x => x + 1, 'rouge', -2, 3]], points: [[0, 1], [1, Math.E, 'e', -12, 2]], h: 300 }, 'La courbe de l’exponentielle et sa tangente en 0'),
      dit: 'Regarde la courbe. À gauche, elle rase l’axe, sans jamais le toucher. Elle reste toujours positive. En zéro, elle vaut un, et sa tangente a pour pente un. À droite, elle s’envole.' },
    { t: 'Équations', texte: 'Comme elle est strictement croissante :\n\n$e^a = e^b$ équivaut à $a = b$\n\n$e^a < e^b$ équivaut à $a < b$\n\n$e^{2x - 1} = e^5$ donne $x = 3$.',
      dit: 'Puisque la fonction monte toujours, deux exponentielles sont égales seulement si les exposants sont égaux. On peut donc enlever les e des deux côtés. Et si tu vois un tout seul, écris-le e puissance zéro.' },
    { t: 'La dériver', texte: '$(e^x)\' = e^x$\n\n$(e^{ax + b})\' = a\\,e^{ax + b}$\n\n$(xe^x)\' = e^x + xe^x = (1 + x)e^x$', schema: etude(['−∞', '−1', '+∞'], [['1 + x', ['-', '0', '+']], ['eˣ', ['+', '', '+']], ['dérivée', ['-', '0', '+']]], 'Le signe de la dérivée est celui de 1 + x'),
      dit: 'Dériver l’exponentielle, c’est facile : elle ne change pas. Avec a x plus b dans l’exposant, a descend devant. Dans une étude, factorise toujours par l’exponentielle. Comme elle est positive, elle ne change pas le signe.' },
  ],
  retenir: ['$(e^x)\' = e^x$ et $(e^{ax+b})\' = a\\,e^{ax+b}$.', '$e^{x+y} = e^x e^y$ et $e^{-x} = \\frac{1}{e^x}$.', '$e^x > 0$ pour **tout** réel $x$.'],
  exos: [
    h => { const a = h.entier(2, 9), b = h.signe() * h.entier(1, 6); return { type: 'saisie', q: `$e^{${a}} \\times e^{${b}} = e^?$ Quel est l’exposant ?`, bon: a + b, aide: 'On ajoute les exposants.', explique: `$${a} + ${b < 0 ? `(${b})` : b} = ${a + b}$.` }; },
    { type: 'paires', q: 'Relie les expressions égales.', paires: [['$e^0$', '$1$'], ['$e^{-2}$', '$\\frac{1}{e^2}$'], ['$(e^3)^2$', '$e^6$'], ['$e^3 \\times e^2$', '$e^5$'], ['$\\frac{e^3}{e^2}$', '$e$']], aide: 'Les règles des puissances.', explique: 'Puissance de puissance : on multiplie les exposants.' },
    { type: 'choix', q: 'Quel est le signe de $e^{-5}$ ?', choix: ['positif', 'négatif', 'nul'], bon: 0, aide: '$e^{-5} = \\frac{1}{e^5}$', explique: 'Une exponentielle est toujours strictement positive.' },
    h => { const a = h.entier(2, 5), x = h.entier(-3, 5), b = h.entier(1, 6); return { type: 'saisie', q: `Résous $e^{${a}x + ${b}} = e^{${a * x + b}}$.`, bon: x, aide: 'Les exposants sont égaux.', explique: `$${a}x + ${b} = ${a * x + b}$ donne $x = ${x}$.` }; },
    { type: 'choix', q: 'Dérive $f(x) = e^{3x - 1}$.', choix: ['$3e^{3x - 1}$', '$e^{3x - 1}$', '$(3x - 1)e^{3x - 2}$', '$3e^3$'], bon: 0, aide: '$a\\,e^{ax + b}$', explique: 'Le 3 descend devant, l’exponentielle ne change pas.' },
    { type: 'choix', q: 'Résous $e^x = 1$.', choix: ['$x = 0$', '$x = 1$', '$x = \\frac{1}{e}$', 'aucune solution'], bon: 0, aide: '$1 = e^0$', explique: '$e^x = e^0$ donne $x = 0$.' },
    { type: 'choix', q: 'Dérive $f(x) = (2x + 1)e^x$.', choix: ['$(2x + 3)e^x$', '$2e^x$', '$(2x + 1)e^x$', '$(2x + 2)e^x$'], bon: 0, aide: '$u\'v + uv\'$', explique: '$2e^x + (2x + 1)e^x = (2x + 3)e^x$.' },
    { type: 'choix', q: 'Résous $(x - 4)e^x = 0$.', choix: ['$x = 4$', '$x = 0$ ou $x = 4$', '$x = -4$', 'aucune solution'], bon: 0, aide: 'Produit nul. L’exponentielle peut-elle être nulle ?', explique: '$e^x$ n’est jamais nul, donc $x - 4 = 0$.' },
    { type: 'choix', q: 'Simplifie $\\frac{e^{2x} + e^x}{e^x}$.', choix: ['$e^x + 1$', '$e^{2x} + 1$', '$2e^x$', '$e^{2x}$'], bon: 0, aide: 'Divise chaque terme.', explique: '$\\frac{e^{2x}}{e^x} = e^x$ et $\\frac{e^x}{e^x} = 1$.' },
  ],
};
