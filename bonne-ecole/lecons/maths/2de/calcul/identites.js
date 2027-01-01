import { tableau } from '../../../../js/schemas.js';
import { fig, P, T, poly } from '../../_outils.js';
export default {
  but: 'Développer et factoriser avec les trois identités remarquables.',
  tuto: [
    { t: 'Le carré d’une somme', texte: '$(a + b)^2 = a^2 + 2ab + b^2$\n\nLe carré de côté $a + b$ contient **quatre** morceaux.\n\n$(x + 3)^2 = x^2 + 6x + 9$', schema: fig(250, 205, [P([[50, 30], [150, 30], [150, 130], [50, 130]]), P([[150, 30], [200, 30], [200, 130], [150, 130]], 'jaune'), P([[50, 130], [150, 130], [150, 180], [50, 180]], 'jaune'), P([[150, 130], [200, 130], [200, 180], [150, 180]], 'rose'), T(100, 86, 'a²'), T(175, 86, 'ab'), T(100, 161, 'ab'), T(175, 161, 'b²'), T(100, 21, 'a', 'bleu'), T(175, 21, 'b', 'bleu'), T(36, 86, 'a', 'bleu'), T(36, 161, 'b', 'bleu')], 'Un carré de côté a + b, coupé en a², deux fois ab, et b²'),
      dit: 'Regarde ce grand carré. Son côté vaut a plus b. Dedans, il y a a au carré, b au carré, et deux rectangles a b. N’oublie jamais ces deux rectangles : c’est le double produit.' },
    { t: 'Les deux autres', texte: 'À connaître dans les deux sens :', schema: tableau([['Factorisé', 'Développé'], ['$(a + b)^2$', '$a^2 + 2ab + b^2$'], ['$(a - b)^2$', '$a^2 - 2ab + b^2$'], ['$(a + b)(a - b)$', '$a^2 - b^2$']]),
      dit: 'Trois identités à savoir par cœur. Dans la deuxième, seul le double produit est négatif. Le b au carré reste positif, puisque c’est un carré. Dans la troisième, le double produit a disparu.' },
    { t: 'Développer', texte: '$(2x - 5)^2$, avec $a = 2x$ et $b = 5$ :\n\n$(2x)^2 - 2 \\times 2x \\times 5 + 5^2$\n\n$= 4x^2 - 20x + 25$',
      dit: 'Avec deux x moins cinq au carré, a vaut deux x tout entier. Son carré, c’est quatre x au carré. Le double produit : deux fois deux x fois cinq, vingt x. Et vingt-cinq. Écris toujours a et b avant de commencer.' },
    { t: 'Factoriser', texte: '$9x^2 + 24x + 16$\n\nDeux carrés : $(3x)^2$ et $4^2$.\n\nDouble produit : $2 \\times 3x \\times 4 = 24x$. Il convient !\n\n$9x^2 + 24x + 16 = (3x + 4)^2$',
      dit: 'Pour factoriser, cherche deux carrés aux extrémités. Neuf x au carré, c’est trois x au carré. Seize, quatre au carré. Puis vérifie le double produit : vingt-quatre x. Oui ! S’il ne convient pas, ce n’est pas une identité.' },
    { t: 'Choisir la bonne forme', texte: 'Pour $f(x) = (x - 2)^2 - 9$ :\n\n- **développée** : $x^2 - 4x - 5$, pour calculer $f(0)$ ;\n- **factorisée** : $(x - 5)(x + 1)$, pour résoudre $f(x) = 0$.',
      dit: 'Une même expression a plusieurs visages. La forme développée donne vite f de zéro. La forme factorisée permet de résoudre f de x égale zéro. En seconde, on te demandera de choisir la forme la plus adaptée.' },
  ],
  retenir: ['$(a + b)^2 = a^2 + 2ab + b^2$', '$(a - b)^2 = a^2 - 2ab + b^2$', '$(a + b)(a - b) = a^2 - b^2$', 'Forme **factorisée** pour résoudre $= 0$, **développée** pour calculer en 0.'],
  exos: [
    h => { const a = h.entier(3, 9), s = h.signe(); return { type: 'choix', q: `Développe $(x ${s > 0 ? '+' : '-'} ${a})^2$.`, choix: [`$${poly([1, 2 * s * a, a * a])}$`, `$${poly([1, 0, s * a * a])}$`, `$${poly([1, s * a, a * a])}$`, `$${poly([1, 2 * s * a, -a * a])}$`], bon: 0, aide: 'Pense au double produit.', explique: `$2 \\times x \\times ${a} = ${2 * a}x$ et $${a}^2 = ${a * a}$.` }; },
    { type: 'trous', q: 'Complète : (5x − 2)²', texte: '= ({5x|5x²|25x})² − 2 × 5x × {2|4|−2} + 2² = 25x² − {20x|10x|20} {+ 4|− 4}', aide: 'a = 5x et b = 2.', explique: 'Le carré de $b$ est toujours positif.' },
    { type: 'paires', q: 'Relie les expressions égales.', paires: [['$(x + 4)^2$', '$x^2 + 8x + 16$'], ['$(x - 4)^2$', '$x^2 - 8x + 16$'], ['$(x + 4)(x - 4)$', '$x^2 - 16$'], ['$(x + 2)(x + 8)$', '$x^2 + 10x + 16$']], aide: 'Regarde le terme en $x$.', explique: 'Le double produit est $8x$ ou $-8x$.' },
    { type: 'choix', q: 'Factorise $x^2 - 14x + 49$.', choix: ['$(x - 7)^2$', '$(x + 7)^2$', '$(x + 7)(x - 7)$', '$(x - 14)^2$'], bon: 0, aide: '$49 = 7^2$', explique: '$2 \\times 7 \\times x = 14x$, avec un signe moins.' },
    h => { const a = h.entier(2, 5), b = h.entier(6, 9); return { type: 'saisie', q: `$(${a}x + ${b})^2 = ${a * a}x^2 + ?\\,x + ${b * b}$. Quel nombre manque ?`, bon: 2 * a * b, aide: 'Le double produit.', explique: `$2 \\times ${a} \\times ${b} = ${2 * a * b}$.` }; },
    { type: 'choix', q: 'Laquelle **n’est pas** le développement d’un carré ?', choix: ['$x^2 + 6x + 36$', '$x^2 + 12x + 36$', '$4x^2 + 4x + 1$', '$x^2 - 2x + 1$'], bon: 0, aide: 'Vérifie le double produit.', explique: 'Pour $(x + 6)^2$, il faudrait $12x$.' },
    { type: 'saisie', q: 'Calcule de tête $103^2$.', bon: 10609, aide: '$(100 + 3)^2$', explique: '$10\\,000 + 600 + 9 = 10\\,609$.' },
    { type: 'choix', q: 'Pour résoudre $(x + 1)^2 - 4 = 0$, quelle forme choisir ?', choix: ['$(x + 3)(x - 1)$', '$x^2 + 2x - 3$', '$(x + 1)^2 - 4$'], bon: 0, aide: 'Un produit nul…', explique: 'Forme factorisée : solutions −3 et 1.' },
    { type: 'choix', q: 'Écris en une seule fraction : $\\frac{1}{x} + \\frac{1}{x + 1}$, pour $x > 0$.', choix: ['$\\frac{2x + 1}{x(x + 1)}$', '$\\frac{2}{2x + 1}$', '$\\frac{2}{x(x + 1)}$', '$\\frac{1}{2x + 1}$'], bon: 0, aide: 'Dénominateur commun : $x(x + 1)$.', explique: '$\\frac{x + 1}{x(x + 1)} + \\frac{x}{x(x + 1)}$.' },
  ],
};
