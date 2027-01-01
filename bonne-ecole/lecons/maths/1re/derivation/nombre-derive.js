import { repere, n, poly } from '../../_outils.js';
const f = x => .5 * x * x, R = (c, pts, alt, x = [-2, 4], y = [-2, 7]) => repere({ x, y, courbes: c, points: pts, h: 300 }, alt);
const dr = (a, m) => [x => f(a) + m * (x - a), 'rouge'];
export default {
  but: 'Comprendre le nombre dérivé et la tangente.',
  tuto: [
    { t: 'Une vitesse moyenne', texte: 'Le **taux de variation** de $f$ entre $a$ et $b$ est\n\n$\\frac{f(b) - f(a)}{b - a}$\n\nC’est la **pente** de la droite qui joint les deux points, la **sécante**.', schema: R([[f, 'bleu'], dr(1, 2)], [[1, .5, 'A', 10, 15], [3, 4.5, 'B', -12, -6]], 'Une courbe et la droite qui passe par deux de ses points A et B'),
      dit: 'Tu roules cent kilomètres en deux heures : cinquante de moyenne. C’est un taux de variation ! La différence des images, divisée par la différence des x. Sur le dessin, c’est la pente de la droite rouge, qui coupe la courbe en deux points.' },
    { t: 'Vers l’instant', texte: 'On rapproche B de A : $b = a + h$, avec $h$ de plus en plus proche de 0.\n\nSi $\\frac{f(a + h) - f(a)}{h}$ se rapproche d’un nombre, c’est le **nombre dérivé**, noté $f\'(a)$.',
      dit: 'Mais le compteur de la voiture, lui, donne la vitesse à l’instant même. Pour l’obtenir, on rapproche les deux points, de plus en plus. Le taux se stabilise vers un nombre : c’est le nombre dérivé. On le note f prime de a.' },
    { t: 'Un calcul complet', texte: '$f(x) = x^2$ en $a = 3$ :\n\n$\\frac{(3 + h)^2 - 9}{h} = \\frac{6h + h^2}{h} = 6 + h$\n\nQuand $h$ tend vers 0 : $f\'(3) = 6$.',
      dit: 'Calculons, pour le carré, en trois. Je développe : neuf plus six h plus h au carré. Le neuf disparaît. Je simplifie par h : il reste six plus h. Quand h devient minuscule, il reste six. F prime de trois égale six.' },
    { t: 'La tangente', texte: 'La **tangente** en A est la droite qui passe par A, de pente $f\'(a)$. Près de A, elle se confond avec la courbe.\n\n$y = f(a) + f\'(a)(x - a)$', schema: R([[f, 'bleu'], dr(2, 2)], [[2, 2, 'A', 14, 10]], 'Une courbe et sa tangente au point A'),
      dit: 'Quand B rejoint A, la sécante devient la tangente. Elle frôle la courbe. Si tu zoomes très fort, tu ne vois plus la différence. Son équation : f de a, plus f prime de a, fois x moins a.' },
    { t: 'Une approximation', texte: 'Pour $h$ petit :\n\n$f(a + h) \\approx f(a) + f\'(a)h$\n\n$3,02^2 \\approx 9 + 6 \\times 0,02 = 9,12$\n\nValeur exacte : 9,1204.',
      dit: 'Puisque la tangente colle à la courbe, elle sert à calculer de tête. Trois virgule zéro deux au carré ? Neuf, plus six fois zéro virgule zéro deux : neuf virgule douze. L’erreur est minuscule.' },
  ],
  retenir: ['Taux de variation : pente de la **sécante**.', '$f\'(a)$ : limite du taux, pente de la **tangente**.', 'Tangente : $y = f(a) + f\'(a)(x - a)$.'],
  exos: [
    { type: 'saisie', q: '$f(x) = x^2$. Calcule le taux de variation entre 1 et 4.', bon: 5, aide: '$\\frac{f(4) - f(1)}{4 - 1}$', explique: '$\\frac{16 - 1}{3} = 5$.' },
    { type: 'paires', q: 'Une voiture parcourt $d(t)$ kilomètres en $t$ heures. Relie.', paires: [['$\\frac{d(3) - d(1)}{2}$', 'vitesse moyenne entre 1 h et 3 h'], ['$d\'(3)$', 'vitesse à l’instant 3 h'], ['$d(3)$', 'distance parcourue en 3 h']], aide: 'Dérivé : à un instant.', explique: 'Le nombre dérivé d’une distance est une vitesse instantanée.' },
    { type: 'saisie', q: 'Lis $f\'(2)$ sur ce graphique : la tangente au point A est en rouge.', schema: R([[f, 'bleu'], dr(2, 2)], [[2, 2, 'A', 14, 10]], 'Une courbe et sa tangente en A, qui passe par 1 et 0, et par 2 et 2'), bon: 2, aide: 'De combien monte la droite rouge quand on avance de 1 ?', explique: 'Elle passe par (1 ; 0) et (2 ; 2) : pente 2.' },
    { type: 'choix', q: 'Pour une fonction $f$, on trouve $\\frac{f(1 + h) - f(1)}{h} = 4 - 3h$. Que vaut $f\'(1)$ ?', choix: ['4', '1', '−3', '4 − 3h'], bon: 0, aide: '$h$ tend vers 0.', explique: '$4 - 3h$ se rapproche de 4.' },
    { type: 'choix', q: 'La tangente au point d’abscisse $a$ est **horizontale**. Alors…', choix: ['$f\'(a) = 0$', '$f(a) = 0$', '$a = 0$', '$f\'(a) = 1$'], bon: 0, aide: 'Quelle est la pente d’une horizontale ?', explique: 'La pente est nulle, donc le nombre dérivé aussi.' },
    h => { const a = h.entier(-3, 4), b = h.entier(-5, 6), m = h.signe() * h.entier(2, 5); return { type: 'choix', q: `$f(${a}) = ${b}$ et $f'(${a}) = ${m}$. Quelle est l’équation de la tangente au point d’abscisse ${n(a)} ?`, choix: [`$y = ${poly([m, b - m * a])}$`, `$y = ${poly([m, b + m * a + (a ? 0 : 1)])}$`, `$y = ${poly([-m, b - m * a])}$`, `$y = ${poly([m, b - m * a + 3 * m])}$`], bon: 0, aide: '$y = f(a) + f\'(a)(x - a)$', explique: `$y = ${b} ${m < 0 ? '- ' + -m : '+ ' + m}(x ${a < 0 ? '+ ' + -a : '- ' + a})$.` }; },
    { type: 'saisie', q: '$f(5) = 10$ et $f\'(5) = 3$. Donne une valeur approchée de $f(5,1)$.', bon: 10.3, aide: '$f(a) + f\'(a)h$, avec $h = 0,1$.', explique: '$10 + 3 \\times 0,1 = 10,3$.' },
    { type: 'choix', q: 'La fonction racine carrée n’est **pas dérivable en 0**. Pourquoi ?', choix: ['Le taux $\\frac{\\sqrt{h}}{h} = \\frac{1}{\\sqrt{h}}$ devient infini', 'Elle n’est pas définie en 0', 'Sa tangente y est horizontale', 'Elle est négative en 0'], bon: 0, aide: 'Simplifie $\\frac{\\sqrt{h}}{h}$.', explique: 'La courbe part à la verticale : sa pente n’est pas un nombre.' },
    { type: 'choix', q: 'Que se passe-t-il pour $|x|$ en 0 ?', schema: R([[Math.abs, 'bleu']], [], 'Une courbe en V', [-4, 4], [-1, 4]), choix: ['Un angle : pas de nombre dérivé', 'Le nombre dérivé vaut 0', 'Le nombre dérivé vaut 1'], bon: 0, aide: 'Compare la pente à gauche et à droite.', explique: 'Pente −1 à gauche, 1 à droite : le taux ne se stabilise pas vers un seul nombre.' },
  ],
};
