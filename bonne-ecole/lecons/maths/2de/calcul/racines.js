import { tableau } from '../../../../js/schemas.js';
import { fig, P, T } from '../../_outils.js';
export default {
  but: 'Calculer avec des racines carrées et des puissances.',
  tuto: [
    { t: 'Rappel', texte: 'Pour $a \\geq 0$, $\\sqrt{a}$ est le nombre **positif** dont le carré est $a$.\n\n$\\sqrt{49} = 7$ et $(\\sqrt{5})^2 = 5$\n\n$\\sqrt{-4}$ n’existe pas dans $\\R$.',
      dit: 'La racine carrée de a, c’est le nombre positif qui, au carré, donne a. Racine de quarante-neuf, sept. Et pas moins sept, même si son carré est aussi quarante-neuf : une racine est toujours positive.' },
    { t: 'Produit et quotient', texte: 'Pour $a$ et $b$ positifs :\n\n$\\sqrt{ab} = \\sqrt{a} \\times \\sqrt{b}$\n\n$\\sqrt{\\frac{a}{b}} = \\frac{\\sqrt{a}}{\\sqrt{b}}$, avec $b \\neq 0$.\n\n**Preuve** : $(\\sqrt{a} \\times \\sqrt{b})^2 = ab$, et ce nombre est positif.',
      dit: 'La racine d’un produit est le produit des racines. La preuve est courte : élève racine de a fois racine de b au carré. Tu trouves a b. Et c’est un nombre positif. C’est donc bien la racine de a b.' },
    { t: 'Mais pas la somme !', texte: '$\\sqrt{9 + 16} = \\sqrt{25} = 5$\n\n$\\sqrt{9} + \\sqrt{16} = 3 + 4 = 7$\n\nEn général, $\\sqrt{a + b} \\neq \\sqrt{a} + \\sqrt{b}$.', schema: fig(240, 130, [P([[40, 25], [40, 105], [147, 105]]), T(28, 70, '3', 'bleu'), T(93, 124, '4', 'bleu'), T(105, 58, '5', 'rouge', 'start')], 'Un triangle rectangle 3, 4, 5 : l’hypoténuse est plus courte que la somme des deux autres côtés'),
      dit: 'Attention, rien de tel avec l’addition ! Racine de vingt-cinq, c’est cinq. Mais trois plus quatre, c’est sept. Pense au triangle rectangle : couper en diagonale est plus court que de suivre les deux côtés.' },
    { t: 'Simplifier', texte: 'On cherche le plus grand **carré parfait** qui divise le nombre.\n\n$\\sqrt{72} = \\sqrt{36 \\times 2} = 6\\sqrt{2}$\n\n$\\sqrt{50} + \\sqrt{18} = 5\\sqrt{2} + 3\\sqrt{2} = 8\\sqrt{2}$',
      dit: 'Pour simplifier, cherche un carré parfait caché dans le nombre. Soixante-douze, c’est trente-six fois deux. Donc six racine de deux. Une fois simplifiées, les racines s’additionnent comme des x.' },
    { t: 'Les puissances', texte: 'Pour $n$ et $p$ entiers relatifs :', schema: tableau([['Règle', 'Exemple'], ['$a^n a^p = a^{n+p}$', '$2^5 \\times 2^{-3} = 2^2$'], ['$\\frac{a^n}{a^p} = a^{n-p}$', '$\\frac{3^2}{3^5} = 3^{-3}$'], ['$(a^n)^p = a^{np}$', '$(5^2)^3 = 5^6$'], ['$(ab)^n = a^n b^n$', '$(2x)^3 = 8x^3$']]),
      dit: 'Les règles sur les puissances restent vraies avec des exposants négatifs. On ajoute pour un produit, on soustrait pour un quotient, on multiplie pour une puissance de puissance. Et dans deux x au cube, le deux aussi est au cube.' },
  ],
  retenir: ['$\\sqrt{ab} = \\sqrt{a}\\sqrt{b}$, mais $\\sqrt{a + b} \\neq \\sqrt{a} + \\sqrt{b}$.', 'Simplifier : faire sortir un **carré parfait**.', '$(ab)^n = a^n b^n$'],
  exos: [
    h => { const a = h.entier(2, 7), b = h.un([2, 3, 5, 6, 7]); return { type: 'saisie', q: `$\\sqrt{${a * a * b}} = ?\\,\\sqrt{${b}}$ Quel nombre entier manque ?`, bon: a, aide: `${a * a * b} = ? × ${b}`, explique: `$\\sqrt{${a * a} \\times ${b}} = ${a}\\sqrt{${b}}$.` }; },
    { type: 'paires', q: 'Relie les nombres égaux.', paires: [['$\\sqrt{12}$', '$2\\sqrt{3}$'], ['$\\sqrt{18}$', '$3\\sqrt{2}$'], ['$\\sqrt{20}$', '$2\\sqrt{5}$'], ['$\\sqrt{45}$', '$3\\sqrt{5}$'], ['$\\sqrt{27}$', '$3\\sqrt{3}$']], aide: 'Cherche 4 ou 9 dans chaque nombre.', explique: '$12 = 4 \\times 3$, $18 = 9 \\times 2$, $20 = 4 \\times 5$…' },
    { type: 'choix', q: 'Quelle égalité est **fausse** ?', choix: ['$\\sqrt{4 + 9} = 2 + 3$', '$\\sqrt{4 \\times 9} = 2 \\times 3$', '$(\\sqrt{7})^2 = 7$', '$\\sqrt{\\frac{9}{4}} = \\frac{3}{2}$'], bon: 0, aide: 'Une somme ne se sépare pas.', explique: '$\\sqrt{13} \\approx 3,6$, et pas 5.' },
    { type: 'choix', q: 'Simplifie $(3x)^2$.', choix: ['$9x^2$', '$3x^2$', '$6x$', '$6x^2$'], bon: 0, aide: 'Le 3 aussi est au carré.', explique: '$3^2 \\times x^2 = 9x^2$.' },
    { type: 'choix', q: 'Calcule $\\sqrt{48} - \\sqrt{12}$.', choix: ['$2\\sqrt{3}$', '$6$', '$\\sqrt{36}$', '$4\\sqrt{3}$'], bon: 0, aide: 'Simplifie chaque racine.', explique: '$4\\sqrt{3} - 2\\sqrt{3} = 2\\sqrt{3}$.' },
    h => { const a = h.entier(-6, 6), b = h.entier(-6, -1); return { type: 'saisie', q: `$\\frac{x^{${a}}}{x^{${b}}} = x^?$ Quel est l’exposant ?`, bon: a - b, aide: 'On soustrait. Attention au signe.', explique: `$${a} - (${b}) = ${a - b}$.` }; },
    { type: 'saisie', q: 'Calcule $(2\\sqrt{5})^2$.', bon: 20, aide: '$2^2 \\times (\\sqrt{5})^2$', explique: '$4 \\times 5 = 20$.' },
    { type: 'choix', q: 'Écris $\\frac{1}{\\sqrt{2}}$ sans racine au dénominateur.', choix: ['$\\frac{\\sqrt{2}}{2}$', '$\\frac{2}{\\sqrt{2}}$', '$\\frac{1}{2}$', '$\\sqrt{2}$'], bon: 0, aide: 'Multiplie en haut et en bas par $\\sqrt{2}$.', explique: '$\\frac{1 \\times \\sqrt{2}}{\\sqrt{2} \\times \\sqrt{2}} = \\frac{\\sqrt{2}}{2}$.' },
    { type: 'saisie', q: 'Quelle est la plus petite puissance $n$ telle que $2^n > 1000$ ?', bon: 10, aide: '$2^5 = 32$. Continue à doubler.', explique: '$2^9 = 512$ et $2^{10} = 1024$.' },
  ],
};
