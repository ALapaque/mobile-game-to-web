import { repere, L } from '../../_outils.js';
import { tableau } from '../../../../js/schemas.js';
export default {
  but: 'Valeur moyenne et intégration par parties.',
  tuto: [
    { t: 'La valeur moyenne', texte: 'La **valeur moyenne** de $f$ sur $[a ; b]$ :\n\n$m = \\frac{1}{b - a}\\int_a^b f(x)\\,dx$\n\nC’est la hauteur du **rectangle** qui a la même aire.', schema: repere({ x: [0, 4], y: [0, 5], courbes: [[x => x * x / 3 + .5, 'bleu'], [() => 41 / 18, 'rouge']], dedans: (X, Y) => L(X(4), Y(0), X(4), Y(41 / 18), 'rouge') + L(X(0), Y(0), X(0), Y(41 / 18), 'rouge') + L(X(0), Y(0), X(4), Y(0), 'rouge'), h: 240 }, 'Une courbe bleue et un rectangle rouge, de même aire entre 0 et 4'),
      dit: 'Comment faire la moyenne d’une infinité de valeurs, comme la température sur une journée ? On calcule l’aire, et on l’étale en un rectangle de même largeur. Sa hauteur est la moyenne.' },
    { t: 'Un exemple', texte: 'Moyenne de $x^2$ sur $[0 ; 3]$ :\n\n$\\frac{1}{3}\\int_0^3 x^2\\,dx = \\frac{1}{3} \\times 9 = 3$\n\nCe n’est **pas** la moyenne de $f(0)$ et $f(3)$, qui vaut 4,5.',
      dit: 'L’intégrale vaut neuf, la largeur trois, la moyenne trois. Et non quatre et demi ! La fonction passe plus de temps dans les petites valeurs. Il faut donc bien tenir compte de toute la courbe.' },
    { t: 'L’intégration par parties', texte: 'On part de $(uv)\' = u\'v + uv\'$, et on intègre :\n\n$\\int_a^b u\'v = [uv]_a^b - \\int_a^b uv\'$\n\n$[uv]_a^b$ signifie $u(b)v(b) - u(a)v(a)$.',
      dit: 'Comment intégrer un produit ? On renverse la formule de dérivation du produit. On échange une intégrale contre une autre, que l’on espère plus simple. Le crochet veut dire : valeur en b, moins valeur en a.' },
    { t: 'Un exemple complet', texte: '$\\int_0^1 xe^x\\,dx$ : on choisit $v = x$ et $u\' = e^x$.\n\nAlors $v\' = 1$ et $u = e^x$.\n\n$[xe^x]_0^1 - \\int_0^1 e^x\\,dx$\n\n$= e - (e - 1) = 1$',
      dit: 'Je dérive x, qui devient un : le produit disparaît ! J’intègre l’exponentielle, qui ne change pas. Il reste e, moins l’intégrale de l’exponentielle, e moins un. Résultat : un. Élégant.' },
    { t: 'Que dériver ?', texte: 'On dérive ce qui se **simplifie**.', schema: tableau([['Produit', 'On dérive'], ['$x \\times e^x$', '$x$'], ['$x \\times \\cos x$', '$x$'], ['$x \\times \\ln x$', '$\\ln x$'], ['$\\ln x = 1 \\times \\ln x$', '$\\ln x$']]),
      dit: 'Avec une exponentielle ou un cosinus, dérive le polynôme : il perd un degré. Avec un logarithme, dérive le logarithme, car on ne connaît pas sa primitive par cœur. Et s’il est seul, multiplie par un : l’astuce est célèbre.' },
  ],
  retenir: ['Valeur moyenne : $\\frac{1}{b - a}\\int_a^b f(x)\\,dx$.', '$\\int_a^b u\'v = [uv]_a^b - \\int_a^b uv\'$', 'On dérive le **polynôme** devant $e^x$, le **logarithme** devant $x$.'],
  exos: [
    h => { const k = h.entier(1, 4), b = h.entier(2, 6); return { type: 'saisie', q: `Quelle est la valeur moyenne de $f(x) = ${2 * k}x$ sur $[0 ; ${b}]$ ?`, bon: k * b, aide: 'Intégrale divisée par la longueur.', explique: `$\\frac{1}{${b}} \\times ${k * b * b} = ${k * b}$.` }; },
    { type: 'saisie', q: '$\\int_2^7 f(x)\\,dx = 30$. Quelle est la valeur moyenne de $f$ sur [2 ; 7] ?', bon: 6, aide: 'L’intervalle a pour longueur 5.', explique: '30 ÷ 5 = 6.' },
    { type: 'paires', q: 'Intégration par parties : que dérive-t-on dans chaque produit ?', paires: [['$xe^x$', '$x$'], ['$x^3\\ln x$', '$\\ln x$'], ['$x^2\\sin x$', '$x^2$']], aide: 'On dérive ce qui se simplifie.', explique: 'Le logarithme disparaît quand on le dérive.' },
    { type: 'choix', q: 'Que signifie $[x^2]_1^3$ ?', choix: ['$9 - 1 = 8$', '$1 - 9 = -8$', '$3 - 1 = 2$', '$9 + 1 = 10$'], bon: 0, aide: 'Le haut moins le bas.', explique: '$3^2 - 1^2$.' },
    { type: 'trous', q: 'Calcule l’intégrale de ln x entre 1 et e.', texte: 'On écrit 1 × ln x. On dérive {ln x|1}, qui devient {1/x|x}. On intègre 1, qui devient {x|0|ln x}. Le crochet vaut {e|1|0}, et l’autre intégrale e − 1. Résultat : {1|e|0}.', aide: '$[x\\ln x]_1^e - \\int_1^e 1\\,dx$', explique: '$e - (e - 1) = 1$.' },
    { type: 'choix', q: '$\\int_0^{\\pi} x\\sin x\\,dx$, avec $v = x$ et $u\' = \\sin x$. Que vaut $u$ ?', choix: ['$-\\cos x$', '$\\cos x$', '$\\sin x$', '$\\frac{x^2}{2}$'], bon: 0, aide: 'Une primitive de $\\sin x$.', explique: '$(-\\cos x)\' = \\sin x$.' },
    { type: 'choix', q: 'Calcule $\\int_0^{\\pi} x\\sin x\\,dx$.', choix: ['$\\pi$', '$2$', '$-\\pi$', '$\\pi - 2$'], bon: 0, aide: '$[-x\\cos x]_0^{\\pi} + \\int_0^{\\pi} \\cos x\\,dx$', explique: 'Le crochet vaut $\\pi$, et l’intégrale de $\\cos$ vaut $\\sin\\pi - \\sin 0 = 0$.' },
    { type: 'choix', q: 'Pour tout $n$, $u_n = \\int_0^1 x^n e^x\\,dx$. Sur [0 ; 1], $0 \\leq x^ne^x \\leq e\\,x^n$. Donc $u_n$ tend vers…', choix: ['0', '1', 'e', '$+\\infty$'], bon: 0, aide: '$\\int_0^1 e\\,x^n\\,dx = \\frac{e}{n + 1}$', explique: '$0 \\leq u_n \\leq \\frac{e}{n + 1}$ : théorème des gendarmes.' },
  ],
};
