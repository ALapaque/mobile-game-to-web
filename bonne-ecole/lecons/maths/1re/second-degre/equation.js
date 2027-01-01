import { tableau } from '../../../../js/schemas.js';
import { repere, n, poly } from '../../_outils.js';
export default {
  but: 'Résoudre une équation du second degré.',
  tuto: [
    { t: 'Trois écritures', texte: 'Une fonction du second degré s’écrit $f(x) = ax^2 + bx + c$, avec $a \\neq 0$.', schema: tableau([['Forme', 'Exemple'], ['développée', '$2x^2 - 4x - 6$'], ['canonique', '$2(x - 1)^2 - 8$'], ['factorisée', '$2(x + 1)(x - 3)$']]),
      dit: 'Une même fonction, trois costumes. La forme développée, avec a, b et c. La forme canonique, qui montre le sommet de la parabole. La forme factorisée, qui montre les racines, c’est-à-dire les valeurs où la fonction s’annule.' },
    { t: 'Le discriminant', texte: 'Pour $ax^2 + bx + c = 0$, on calcule\n\n$\\Delta = b^2 - 4ac$\n\nPour $2x^2 - 4x - 6$ :\n\n$\\Delta = (-4)^2 - 4 \\times 2 \\times (-6) = 64$',
      dit: 'Voici l’outil magique : le discriminant, que l’on note delta. B au carré, moins quatre a c. Attention aux signes : b vaut moins quatre, et son carré vaut seize. Puis plus quarante-huit. Soixante-quatre.' },
    { t: 'Trois cas', texte: 'Le **signe** de $\\Delta$ donne le nombre de solutions.', schema: tableau([['$\\Delta$', 'Solutions réelles'], ['$\\Delta > 0$', '$\\frac{-b - \\sqrt{\\Delta}}{2a}$ et $\\frac{-b + \\sqrt{\\Delta}}{2a}$'], ['$\\Delta = 0$', '$\\frac{-b}{2a}$'], ['$\\Delta < 0$', 'aucune']]),
      dit: 'Delta positif : deux solutions. Nul : une seule. Négatif : aucune solution réelle, car on ne peut pas prendre sa racine carrée. Dans notre exemple, racine de soixante-quatre, c’est huit. On trouve moins un et trois.' },
    { t: 'D’où ça vient', texte: 'On fait apparaître un carré :\n\n$ax^2 + bx + c$\n\n$= a[(x + \\frac{b}{2a})^2 - \\frac{\\Delta}{4a^2}]$\n\nSi $\\Delta \\geq 0$, c’est une différence de deux carrés, que l’on factorise.',
      dit: 'La formule ne tombe pas du ciel. On force l’apparition d’un carré. Il reste une différence de deux carrés si delta est positif, et tu sais factoriser cela. Si delta est négatif, c’est une somme de deux choses positives : elle ne peut pas s’annuler.' },
    { t: 'Aller plus vite', texte: 'Si $x_1$ et $x_2$ sont les racines :\n\n$x_1 + x_2 = -\\frac{b}{a}$ et $x_1 x_2 = \\frac{c}{a}$\n\n$x^2 - 7x + 6$ : 1 est racine **évidente**, le produit vaut 6, donc l’autre est 6.',
      dit: 'Ne sors pas delta pour rien ! Essaie d’abord un, moins un, deux. Si tu trouves une racine évidente, le produit des racines te donne l’autre. Et s’il manque b ou c, une simple factorisation suffit.' },
  ],
  retenir: ['$\\Delta = b^2 - 4ac$', '$\\Delta > 0$ : $x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}$. $\\Delta < 0$ : aucune solution réelle.', 'Somme des racines $-\\frac{b}{a}$, produit $\\frac{c}{a}$.'],
  exos: [
    h => { const a = h.entier(1, 3), b = h.signe() * h.entier(1, 7), c = h.signe() * h.entier(1, 5), d = b * b - 4 * a * c; return { type: 'saisie', q: `Calcule le discriminant de $${poly([a, b, c])}$.`, bon: d, aide: '$b^2 - 4ac$', explique: `$${b < 0 ? `(${b})` : b}^2 - 4 \\times ${a} \\times ${c < 0 ? `(${c})` : c} = ${d}$.` }; },
    { type: 'paires', q: 'Relie chaque discriminant au nombre de solutions.', paires: [['$\\Delta = 25$', 'deux solutions'], ['$\\Delta = 0$', 'une seule solution'], ['$\\Delta = -9$', 'aucune solution']], aide: 'Regarde le signe.', explique: 'La racine carrée de −9 n’existe pas dans $\\R$.' },
    h => { const a = h.entier(1, 5), b = h.entier(1, 6) + a; return { type: 'choix', q: `Résous $${poly([1, -(a + b), a * b])} = 0$.`, choix: [`${a} et ${b}`, `${n(-a)} et ${n(-b)}`, `${n(-a)} et ${b}`, `${a + b} et ${a * b === a + b ? a * b + 1 : a * b}`], bon: 0, aide: `Deux nombres de somme ${a + b} et de produit ${a * b}.`, explique: `${a} + ${b} = ${a + b} et ${a} × ${b} = ${a * b}.` }; },
    { type: 'choix', q: 'Résous $2x^2 + 3x - 2 = 0$.', choix: ['−2 et $\\frac{1}{2}$', '2 et $-\\frac{1}{2}$', '−4 et 1', 'aucune solution'], bon: 0, aide: '$\\Delta = 9 + 16$', explique: '$\\sqrt{25} = 5$ : $\\frac{-3 - 5}{4} = -2$ et $\\frac{-3 + 5}{4} = \\frac{1}{2}$.' },
    { type: 'choix', q: 'Combien cette fonction a-t-elle de racines, et que dire de $\\Delta$ ?', schema: repere({ x: [-3, 4], y: [-1, 6], courbes: [[x => .6 * (x - .5) ** 2 + 1, 'bleu']], h: 250 }, 'Une parabole entièrement au-dessus de l’axe'), choix: ['aucune, $\\Delta < 0$', 'une, $\\Delta = 0$', 'deux, $\\Delta > 0$'], bon: 0, aide: 'Coupe-t-elle l’axe horizontal ?', explique: 'La parabole ne touche jamais l’axe des abscisses.' },
    { type: 'saisie', q: '1 est racine de $3x^2 - 10x + 7$. Quelle est l’**autre** racine ? Réponds par une fraction.', bon: '7/3', aide: 'Le produit des racines est $\\frac{c}{a}$.', explique: 'Le produit vaut $\\frac{7}{3}$, et une racine vaut 1.' },
    { type: 'choix', q: 'Quelle est la méthode la plus rapide pour $5x^2 - 15x = 0$ ?', choix: ['Factoriser par $5x$', 'Calculer $\\Delta$', 'Diviser par $x$', 'Chercher la forme canonique'], bon: 0, aide: 'Il n’y a pas de terme constant.', explique: '$5x(x - 3) = 0$ : 0 et 3. Diviser par $x$ ferait perdre la solution 0.' },
    { type: 'saisie', q: 'Un rectangle a une aire de 84 m² et sa longueur dépasse sa largeur de 5 m. Quelle est sa **largeur** ?', unite: 'm', bon: 7, aide: '$x(x + 5) = 84$', explique: '$x^2 + 5x - 84 = 0$, $\\Delta = 361 = 19^2$. La solution positive est $\\frac{-5 + 19}{2} = 7$.' },
    { type: 'saisie', q: 'Pour quelle valeur positive de $m$ l’équation $x^2 + mx + 9 = 0$ a-t-elle **une seule** solution ?', bon: 6, aide: '$\\Delta = 0$', explique: '$m^2 - 36 = 0$, donc $m = 6$.' },
  ],
};
