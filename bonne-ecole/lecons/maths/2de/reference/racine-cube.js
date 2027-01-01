import { repere } from '../../_outils.js';
import { tableau } from '../../../../js/schemas.js';
const r = (c, pts, alt, x, y) => repere({ x, y, courbes: c, points: pts }, alt);
export default {
  but: 'Connaître les fonctions racine carrée, cube et valeur absolue.',
  tuto: [
    { t: 'La racine carrée', texte: '$f(x) = \\sqrt{x}$, définie sur $[0 ; +\\infty[$.\n\nElle est **croissante**, mais de moins en moins vite.', schema: r([[Math.sqrt, 'bleu', 0, 9]], [[1, 1], [4, 2], [9, 3]], 'La courbe de la racine carrée passe par 1 et 1, 4 et 2, 9 et 3', [-1, 10], [-1, 4]),
      dit: 'La racine carrée n’existe que pour les nombres positifs. Elle monte toujours, mais de plus en plus doucement. Il faut passer de un à quatre pour gagner un, puis de quatre à neuf pour gagner encore un.' },
    { t: 'Le cube', texte: '$f(x) = x^3$, définie et **croissante** sur $\\R$.\n\n$(-2)^3 = -8$ : le cube **garde le signe**.\n\nLa courbe est symétrique par rapport à l’origine : la fonction est **impaire**.', schema: r([[x => x ** 3, 'bleu']], [[1, 1], [-1, -1]], 'La courbe du cube monte, avec un passage presque plat à l’origine', [-3, 3], [-4, 4]),
      dit: 'Le cube, lui, accepte tous les nombres, et il monte toujours. Un nombre négatif au cube reste négatif. Donc l’équation x au cube égale moins huit a une solution : moins deux. C’est bien différent du carré.' },
    { t: 'La valeur absolue', texte: '$|x| = x$ quand $x \\geq 0$\n\n$|x| = -x$ quand $x < 0$\n\nSa courbe est un **V**.', schema: r([[Math.abs, 'bleu']], [[0, 0], [3, 3], [-3, 3]], 'La courbe de la valeur absolue, en forme de V', [-4, 4], [-1, 4]),
      dit: 'La valeur absolue, c’est la distance à zéro. Sa courbe forme un V. À droite, c’est x. À gauche, c’est moins x, qui est positif puisque x est négatif. Ne t’y trompe pas : moins x n’est pas toujours négatif.' },
    { t: 'Trois sœurs', texte: 'Pour $x \\geq 0$, comparons $x$, $x^2$ et $x^3$.\n\nEntre 0 et 1 : $x^3 \\leq x^2 \\leq x$.\n\nAprès 1 : $x \\leq x^2 \\leq x^3$.', schema: r([[x => x, 'bleu', 0], [x => x * x, 'rouge', 0], [x => x ** 3, 'bleu', 0]], [[1, 1]], 'Trois courbes qui se croisent en 1', [-.25, 2], [-.25, 3]),
      dit: 'Compare x, son carré et son cube. Après un, plus l’exposant est grand, plus c’est grand. Mais entre zéro et un, c’est l’inverse ! Un demi, un quart, un huitième. Toutes les courbes se croisent en un.' },
    { t: 'Le résumé', texte: 'Cinq fonctions à reconnaître d’un coup d’œil.', schema: tableau([['$f(x)$', 'Définie sur', 'Variations'], ['$x^2$', '$\\R$', 'baisse, monte'], ['$\\frac{1}{x}$', '$x \\neq 0$', 'baisse, baisse'], ['$\\sqrt{x}$', '$x \\geq 0$', 'monte'], ['$x^3$', '$\\R$', 'monte'], ['$|x|$', '$\\R$', 'baisse, monte']]),
      dit: 'Voici ta boîte à outils. Carré, inverse, racine, cube, valeur absolue. Apprends leur forme et leurs variations. Presque toutes les fonctions que tu verras sont fabriquées avec elles.' },
  ],
  retenir: ['$\\sqrt{x}$ : définie pour $x \\geq 0$, croissante.', '$x^3$ : croissante sur $\\R$, garde le signe.', '$|x|$ : un V, minimum 0 en 0.'],
  exos: [
    h => { const a = h.signe() * h.entier(2, 5); return { type: 'saisie', q: `Résous $x^3 = ${a ** 3}$.`, bon: a, aide: 'Le cube garde le signe.', explique: `$(${a})^3 = ${a ** 3}$. C’est la seule solution.` }; },
    h => { const a = h.entier(2, 12); return { type: 'saisie', q: `Résous $\\sqrt{x} = ${a}$.`, bon: a * a, aide: 'Élève au carré.', explique: `$x = ${a}^2 = ${a * a}$.` }; },
    { type: 'paires', q: 'Relie chaque équation à son nombre de solutions.', paires: [['$x^2 = 7$', 'deux'], ['$x^3 = -7$', 'une seule'], ['$\\sqrt{x} = -7$', 'aucune'], ['$|x| = 0$', 'une seule, zéro']], aide: 'Pense aux courbes.', explique: 'Une racine carrée n’est jamais négative. Le cube prend toutes les valeurs une fois.' },
    { type: 'choix', q: 'Quelle fonction est représentée ?', schema: r([[x => x ** 3, 'bleu']], [], 'Une courbe qui monte de gauche à droite en passant par l’origine', [-3, 3], [-4, 4]), choix: ['$x^3$', '$x^2$', '$\\sqrt{x}$', '$|x|$'], bon: 0, aide: 'Elle prend des valeurs négatives.', explique: 'Seul le cube est négatif à gauche et positif à droite.' },
    { type: 'choix', q: 'Range $0,3$ ; $0,3^2$ ; $0,3^3$ dans l’ordre **croissant**.', choix: ['$0,3^3 < 0,3^2 < 0,3$', '$0,3 < 0,3^2 < 0,3^3$', '$0,3^2 < 0,3^3 < 0,3$'], bon: 0, aide: '0,3 est entre 0 et 1.', explique: '0,027 < 0,09 < 0,3.' },
    { type: 'choix', q: 'Résous $\\sqrt{x} \\leq 5$.', choix: ['$[0 ; 25]$', '$]{-\\infty} ; 25]$', '$[0 ; 5]$', '$[-25 ; 25]$'], bon: 0, aide: 'N’oublie pas l’ensemble de définition.', explique: '$x \\leq 25$, mais aussi $x \\geq 0$.' },
    { type: 'choix', q: 'Résous $|x| > 4$.', choix: ['$x < -4$ ou $x > 4$', '$x > 4$', '$-4 < x < 4$', '$x < 4$'], bon: 0, aide: 'À une distance de zéro de plus de 4.', explique: 'On est loin de zéro, d’un côté ou de l’autre.' },
    { type: 'choix', q: 'Pour quel nombre $x$ a-t-on $|x| = -x$ ?', choix: ['−6', '6', '1', 'jamais'], bon: 0, aide: 'Il faut que $-x$ soit positif.', explique: '$|-6| = 6 = -(-6)$.' },
  ],
};
