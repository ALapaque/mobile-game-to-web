import { tableau } from '../../../../js/schemas.js';
import { fig, P, T } from '../../_outils.js';
export default {
  but: 'Factoriser, surtout avec a² − b².',
  tuto: [
    { t: 'Le terme qui disparaît', texte: 'Développons :\n\n$(a + b)(a - b) = a^2 - ab + ab - b^2$\n\nLes deux termes du milieu **s’annulent** :\n\n$(a + b)(a - b) = a^2 - b^2$', schema: fig(325, 165, [P([[20, 20], [140, 20], [140, 100], [100, 100], [100, 140], [20, 140]]), P([[100, 100], [140, 100], [140, 140], [100, 140]], 'blanc'), T(60, 84, 'a² − b²'), T(120, 125, 'b²'), P([[158, 20], [318, 20], [318, 100], [158, 100]], 'teinte'), T(240, 66, 'même aire'), T(240, 120, 'longueur a + b', 'bleu'), T(240, 142, 'largeur a − b', 'rouge'), T(80, 160, 'côté a', 'bleu')], 'Un carré de côté a, privé d’un carré de côté b, a la même aire qu’un rectangle de côtés a + b et a − b'),
      dit: 'Voici une petite merveille. Développe a plus b, fois a moins b. Le moins a b et le plus a b se détruisent ! Il reste a au carré moins b au carré. On l’appelle une identité remarquable.' },
    { t: 'Développer en une ligne', texte: '$(x + 7)(x - 7) = x^2 - 49$\n\n$(3x + 2)(3x - 2) = (3x)^2 - 2^2$\n\n$(3x + 2)(3x - 2) = 9x^2 - 4$\n\nAttention : c’est $3x$ **tout entier** qui est au carré.',
      dit: 'Grâce à elle, tu développes en une seule ligne. X plus sept, x moins sept : x au carré moins quarante-neuf. Et avec trois x, tout est au carré : le trois aussi ! Neuf x au carré.' },
    { t: 'Factoriser', texte: 'À l’envers, cela sert à **factoriser** une différence de deux carrés.\n\n$x^2 - 81 = x^2 - 9^2 = (x + 9)(x - 9)$\n\n$25x^2 - 1 = (5x + 1)(5x - 1)$', schema: tableau([['Carrés à connaître', ''], ['1 ; 4 ; 9 ; 16', '$1^2$ à $4^2$'], ['25 ; 36 ; 49', '$5^2$ à $7^2$'], ['64 ; 81 ; 100', '$8^2$ à $10^2$'], ['121 ; 144', '$11^2$ et $12^2$']]),
      dit: 'Et voici l’usage préféré des examinateurs : factoriser. X au carré moins quatre-vingt-un. Quatre-vingt-un, c’est neuf au carré. Donc x plus neuf, fois x moins neuf. Il faut reconnaître les carrés : apprends-les par cœur.' },
    { t: 'Ou un facteur commun', texte: 'Cherche **d’abord** un facteur commun. Ce peut être une parenthèse entière !\n\n$(x + 1)(x + 4) + 3(x + 1)$\n\n$= (x + 1)(x + 4 + 3)$\n\n$= (x + 1)(x + 7)$',
      dit: 'Avant tout, cherche un facteur commun. Ici, x plus un apparaît deux fois. On le met devant, et on range le reste entre crochets ou parenthèses. X plus quatre, plus trois, cela fait x plus sept.' },
    { t: 'Calculer de tête', texte: '$101 \\times 99 = (100 + 1)(100 - 1)$\n\n$= 10\\,000 - 1 = 9\\,999$',
      dit: 'Et pour épater tes amis : cent un fois quatre-vingt-dix-neuf. C’est cent plus un, fois cent moins un. Dix mille moins un : neuf mille neuf cent quatre-vingt-dix-neuf. Sans calculatrice !' },
  ],
  retenir: ['$(a + b)(a - b) = a^2 - b^2$', 'Pour factoriser : d’abord un **facteur commun**, sinon $a^2 - b^2$.', '$(3x)^2 = 9x^2$, et pas $3x^2$.'],
  exos: [
    h => { const a = h.entier(2, 12); return { type: 'choix', q: `Développe $(x + ${a})(x - ${a})$.`, choix: [`$x^2 - ${a * a}$`, `$x^2 + ${a * a}$`, `$x^2 - ${2 * a}x - ${a * a}$`, `$x^2 - ${2 * a + (a === 2 ? 1 : 0)}$`], bon: 0, aide: 'Les termes en $x$ s’annulent.', explique: `$x^2 - ${a}^2 = x^2 - ${a * a}$.` }; },
    { type: 'paires', q: 'Relie chaque expression à sa forme factorisée.', paires: [['$x^2 - 16$', '$(x + 4)(x - 4)$'], ['$x^2 - 4$', '$(x + 2)(x - 2)$'], ['$x^2 - 4x$', '$x(x - 4)$'], ['$4x^2 - 1$', '$(2x + 1)(2x - 1)$']], aide: 'Différence de carrés, ou facteur commun ?', explique: 'Dans $x^2 - 4x$, le facteur commun est $x$. Les autres sont des différences de carrés.' },
    { type: 'choix', q: 'Laquelle est une **différence de deux carrés** ?', choix: ['$x^2 - 36$', '$x^2 + 36$', '$x^2 - 36x$', '$x^2 - 6$'], bon: 0, aide: '36 est le carré de…', explique: '$x^2 - 6^2$. Une somme de carrés ne se factorise pas ainsi, et 6 n’est pas le carré d’un entier.' },
    { type: 'saisie', q: 'Calcule de tête : $52 \\times 48$', bon: 2496, aide: '$(50 + 2)(50 - 2)$', explique: '$2\\,500 - 4 = 2\\,496$.' },
    { type: 'choix', q: 'Factorise $49x^2 - 9$.', choix: ['$(7x + 3)(7x - 3)$', '$(49x + 9)(49x - 9)$', '$(7x - 3)^2$', '$(7x + 9)(7x - 1)$'], bon: 0, aide: '$49x^2 = (7x)^2$', explique: '$a = 7x$ et $b = 3$.' },
    { type: 'choix', q: 'Factorise $(x + 2)(3x + 1) - 5(x + 2)$.', choix: ['$(x + 2)(3x - 4)$', '$(x + 2)(3x + 6)$', '$-5(x + 2)(3x + 1)$', '$(x + 2)(3x + 1)$'], bon: 0, aide: 'Le facteur commun est $(x + 2)$.', explique: '$(x + 2)(3x + 1 - 5) = (x + 2)(3x - 4)$.' },
    { type: 'choix', q: 'Combien vaut $(5x)^2$ ?', choix: ['$25x^2$', '$5x^2$', '$10x$', '$25x$'], bon: 0, aide: '$5x \\times 5x$', explique: 'Le 5 et le $x$ sont tous les deux au carré.' },
    h => { const a = h.entier(21, 60); return { type: 'saisie', q: `Sans calculatrice : $${a}^2 - ${a - 1}^2$`, bon: 2 * a - 1, aide: `$(${a} + ${a - 1})(${a} - ${a - 1})$`, explique: `$${2 * a - 1} \\times 1 = ${2 * a - 1}$.` }; },
    { type: 'choix', q: 'Factorise $(x + 3)^2 - 25$.', choix: ['$(x + 8)(x - 2)$', '$(x + 3)(x - 25)$', '$(x + 28)(x - 22)$', '$(x - 2)^2$'], bon: 0, aide: '$a = x + 3$ et $b = 5$.', explique: '$(x + 3 + 5)(x + 3 - 5) = (x + 8)(x - 2)$.' },
  ],
};
