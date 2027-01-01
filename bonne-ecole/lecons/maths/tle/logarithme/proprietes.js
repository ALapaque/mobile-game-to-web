import { repere } from '../../_outils.js';
export default {
  but: 'Calculer avec le logarithme népérien.',
  tuto: [
    { t: 'La question inverse', texte: 'Pour $a > 0$, $\\ln a$ est l’**unique** nombre dont l’exponentielle vaut $a$ :\n\n$e^{\\ln a} = a$\n\nEt pour tout $x$ : $\\ln(e^x) = x$.\n\n$\\ln 1 = 0$ et $\\ln e = 1$.', schema: repere({ x: [-3, 5], y: [-3, 5], courbes: [[Math.exp, 'rouge'], [Math.log, 'bleu', .03, 5], [x => x, 'bleu']] }, 'La courbe rouge de exp et la courbe bleue de ln, symétriques par rapport à la droite y = x'),
      dit: 'Le logarithme répond à la question : quel exposant faut-il mettre sur e pour obtenir a ? C’est la machine à remonter l’exponentielle. Les deux courbes sont des reflets l’une de l’autre, dans le miroir de la droite y égale x.' },
    { t: 'Attention au domaine', texte: '$\\ln x$ n’existe que pour $x > 0$, car une exponentielle est toujours **strictement positive**.\n\nMais $\\ln x$ peut être **négatif** : si $0 < x < 1$, alors $\\ln x < 0$.',
      dit: 'Ne mélange pas les deux. Ce qu’on met dans le logarithme doit être strictement positif. Ce qui en sort peut être négatif. Logarithme de zéro : interdit. Avant de résoudre une équation, écris toujours les conditions.' },
    { t: 'Le produit devient somme', texte: '$\\ln(ab) = \\ln a + \\ln b$\n\n$\\ln\\frac{a}{b} = \\ln a - \\ln b$\n\n$\\ln(a^n) = n\\ln a$\n\n$\\ln\\sqrt{a} = \\frac{1}{2}\\ln a$',
      dit: 'Voilà son super pouvoir : transformer les multiplications en additions. Les divisions en soustractions. Les puissances en multiplications. C’est pour cela qu’il a été inventé, il y a quatre siècles, pour aider les astronomes dans leurs calculs.' },
    { t: 'Résoudre', texte: '$e^x = 5$ : $x = \\ln 5$.\n\n$\\ln x = 2$ : $x = e^2$.\n\n$\\ln(x - 1) = \\ln 3$ : $x - 1 = 3$, donc $x = 4$ (et $4 > 1$).\n\n$\\ln$ est **strictement croissante** : elle garde l’ordre.',
      dit: 'Une exponentielle te gêne ? Applique le logarithme. Un logarithme te gêne ? Applique l’exponentielle. L’un défait l’autre. Et comme les deux sont croissantes, les inégalités gardent leur sens.' },
    { t: 'Trouver un seuil', texte: 'À partir de quel $n$ a-t-on $0,9^n \\leq 0,1$ ?\n\n$n\\ln(0,9) \\leq \\ln(0,1)$\n\n$\\ln(0,9) < 0$ : en divisant, l’inégalité **change de sens**.\n\n$n \\geq \\frac{\\ln(0,1)}{\\ln(0,9)} \\approx 21,9$ : $n = 22$.',
      dit: 'L’inconnue est en exposant : le logarithme la fait descendre. Ensuite, on divise par logarithme de zéro virgule neuf. Alerte ! Il est négatif, donc l’inégalité se retourne. C’est le piège numéro un du bac.' },
  ],
  retenir: ['$e^{\\ln a} = a$ pour $a > 0$, et $\\ln(e^x) = x$.', '$\\ln(ab) = \\ln a + \\ln b$ et $\\ln(a^n) = n\\ln a$', '$\\ln a < 0$ quand $0 < a < 1$.'],
  exos: [
    h => { const k = h.signe() * h.entier(2, 9); return { type: 'saisie', q: `Calcule $\\ln(e^{${k}})$.`, bon: k, aide: 'Le logarithme défait l’exponentielle.', explique: `$\\ln(e^x) = x$.` }; },
    { type: 'paires', q: 'Relie les expressions égales.', paires: [['$\\ln 2 + \\ln 5$', '$\\ln 10$'], ['$\\ln 12 - \\ln 4$', '$\\ln 3$'], ['$3\\ln 2$', '$\\ln 8$'], ['$\\ln 1$', '0']], aide: 'Produit, quotient, puissance.', explique: '$3\\ln 2 = \\ln(2^3)$.' },
    { type: 'choix', q: 'Résous $e^x = 7$.', choix: ['$x = \\ln 7$', '$x = e^7$', '$x = \\frac{7}{e}$', 'aucune solution'], bon: 0, aide: 'Applique le logarithme.', explique: '$\\ln(e^x) = \\ln 7$.' },
    { type: 'choix', q: 'Pour quels $x$ l’expression $\\ln(2x - 6)$ existe-t-elle ?', choix: ['$x > 3$', '$x \\geq 3$', '$x > 0$', '$x \\neq 3$'], bon: 0, aide: '$2x - 6 > 0$', explique: 'Strictement : $\\ln 0$ n’existe pas.' },
    h => { const a = h.un([2, 3, 5]), k = h.entier(2, 4); return { type: 'saisie', q: `Écris $\\ln ${a ** k}$ sous la forme $k\\ln ${a}$. Combien vaut $k$ ?`, bon: k, aide: `${a ** k} est une puissance de ${a}.`, explique: `$${a ** k} = ${a}^${k}$.` }; },
    { type: 'choix', q: 'Laquelle de ces égalités est **fausse** ?', choix: ['$\\ln(2 + 3) = \\ln 2 + \\ln 3$', '$\\ln 6 = \\ln 2 + \\ln 3$', '$\\ln 9 = 2\\ln 3$', '$\\ln\\frac{1}{2} = -\\ln 2$'], bon: 0, aide: 'C’est le **produit** qui devient somme.', explique: '$\\ln 2 + \\ln 3 = \\ln 6$, et non $\\ln 5$.' },
    { type: 'saisie', q: 'Résous $\\ln x + \\ln(x - 3) = \\ln 10$.', bon: 5, aide: '$x(x - 3) = 10$, avec $x > 3$.', explique: '$x^2 - 3x - 10 = 0$ donne 5 et −2. Seul 5 convient.' },
    { type: 'choix', q: 'Résous $n\\ln(0,5) \\leq \\ln(0,01)$.', choix: ['$n \\geq \\frac{\\ln(0,01)}{\\ln(0,5)}$', '$n \\leq \\frac{\\ln(0,01)}{\\ln(0,5)}$', '$n \\geq \\ln(0,02)$', '$n \\leq \\ln(0,005)$'], bon: 0, aide: 'Quel est le signe de $\\ln(0,5)$ ?', explique: 'On divise par un nombre négatif : le sens change.' },
    { type: 'saisie', q: '1 000 € placés à 5 % par an. Après combien d’années dépasse-t-on 2 000 € ? ($\\ln 2 \\approx 0,693$ et $\\ln 1,05 \\approx 0,0488$)', bon: 15, aide: '$1,05^n > 2$', explique: '$\\frac{0,693}{0,0488} \\approx 14,2$ : il faut 15 années entières.' },
  ],
};
