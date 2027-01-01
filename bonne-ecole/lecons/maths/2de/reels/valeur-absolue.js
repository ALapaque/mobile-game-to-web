import { tableau } from '../../../../js/schemas.js';
import { n, fig, L, T, Q } from '../../_outils.js';
import { inter } from './_figures.js';
export default {
  but: 'Comprendre la valeur absolue comme une distance.',
  tuto: [
    { t: 'La distance à zéro', texte: '$|x|$ est la **distance** entre $x$ et 0.\n\n$|5| = 5$ et $|-5| = 5$\n\nUne distance n’est jamais négative.', schema: fig(340, 90, [L(8, 45, 334, 45), ...[-5, 0, 5].map(v => [L(170 + v * 28, 40, 170 + v * 28, 50), T(170 + v * 28, 74, n(v))]), Q(30, 45), Q(310, 45), L(30, 32, 170, 32, 'rouge'), L(170, 32, 310, 32, 'bleu'), T(100, 24, '5', 'rouge'), T(240, 24, '5', 'bleu')], 'Moins 5 et 5 sont tous les deux à la distance 5 de zéro'),
      dit: 'La valeur absolue, c’est une distance. À quelle distance de zéro se trouve moins cinq ? À cinq. Et cinq ? À cinq aussi. Une distance est toujours positive, donc une valeur absolue aussi.' },
    { t: 'La distance entre deux nombres', texte: 'La distance entre $a$ et $b$ est $|a - b|$.\n\nEntre −2 et 5 : $|-2 - 5| = |-7| = 7$.\n\nL’ordre n’a pas d’importance : $|a - b| = |b - a|$.',
      dit: 'Pour la distance entre deux nombres, je soustrais, et je prends la valeur absolue. Entre moins deux et cinq, sept. Que je parte d’un côté ou de l’autre, la distance est la même, comme entre deux villes.' },
    { t: 'Lire |x − 3| ≤ 2', texte: '« La distance entre $x$ et **3** est au plus **2**. »\n\n$x$ est entre $3 - 2$ et $3 + 2$ :\n\n$x \\in [1 ; 5]$', schema: inter(-1, 7, [[1, 5, 1, 1]], 'L’intervalle de 1 à 5, centré en 3', [[3, 'centre']]),
      dit: 'Le secret, c’est de lire à voix haute. La distance entre x et trois est inférieure ou égale à deux. Donc pars de trois, recule de deux, avance de deux. X est entre un et cinq. Pas de calcul compliqué !' },
    { t: 'La formule', texte: '$|x - a| \\leq r$ signifie $x \\in [a - r ; a + r]$.\n\n$a$ est le **centre**, $r$ le **rayon**.\n\nAttention : $|x + 4| = |x - (-4)|$, le centre est **−4**.',
      dit: 'En général : le centre est a, le rayon est r. Le piège, c’est le plus. X plus quatre, c’est x moins moins quatre. Donc le centre est moins quatre. Transforme toujours en soustraction.' },
    { t: 'Dans l’autre sens', texte: 'Pour $[2 ; 10]$ :\n\n- centre : $\\frac{2 + 10}{2} = 6$ ;\n- rayon : $\\frac{10 - 2}{2} = 4$.\n\nDonc $|x - 6| \\leq 4$.\n\nEt une racine carrée cache une valeur absolue : $\\sqrt{x^2} = |x|$.',
      dit: 'À l’envers : je connais l’intervalle. Le centre est la moyenne des bornes, le rayon est la moitié de la longueur. Et une dernière chose : la racine carrée de x au carré, ce n’est pas x. C’est la valeur absolue de x. Essaie avec moins trois !' },
  ],
  retenir: ['$|a - b|$ : **distance** entre $a$ et $b$.', '$|x - a| \\leq r$ signifie $x \\in [a - r ; a + r]$.', '$\\sqrt{x^2} = |x|$'],
  exos: [
    h => { const a = h.entier(2, 20); return { type: 'saisie', q: `Calcule $|${-a}|$.`, bon: a, aide: 'Une distance est positive.', explique: `${n(-a)} est à la distance ${a} de zéro.` }; },
    h => { const a = h.entier(-9, -1), b = h.entier(1, 9); return { type: 'saisie', q: `Quelle est la distance entre ${n(a)} et ${b} ?`, bon: b - a, aide: `$|${a} - ${b}|$`, explique: `$|${a - b}| = ${b - a}$.` }; },
    { type: 'paires', q: 'Relie chaque inéquation à son intervalle.', paires: [['$|x - 5| \\leq 1$', '$[4 ; 6]$'], ['$|x - 1| \\leq 5$', '$[-4 ; 6]$'], ['$|x + 5| \\leq 1$', '$[-6 ; -4]$'], ['$|x| \\leq 5$', '$[-5 ; 5]$']], aide: 'Centre, puis rayon.', explique: '$|x + 5| = |x - (-5)|$ : le centre est −5.' },
    { type: 'choix', q: 'Comment lire $|x - 7| \\leq 3$ ?', choix: ['La distance entre $x$ et 7 est au plus 3', 'La distance entre $x$ et 3 est au plus 7', '$x$ est plus petit que 10', '$x$ est plus petit que 3'], bon: 0, aide: '7 est le centre.', explique: '$x$ est donc entre 4 et 10.' },
    h => { const c = h.entier(-4, 6), r = h.entier(1, 5); return { type: 'choix', q: `Quelle inéquation correspond à $[${c - r} ; ${c + r}]$ ?`, choix: [`$|x ${c < 0 ? '+ ' + -c : '- ' + c}| \\leq ${r}$`, `$|x ${c < 0 ? '- ' + -c : '+ ' + (c || 1)}| \\leq ${r}$`, `$|x ${c < 0 ? '+ ' + -c : '- ' + c}| \\leq ${2 * r}$`], bon: 0, aide: 'Le centre est le milieu de l’intervalle.', explique: `Centre ${n(c)}, rayon ${r}.` }; },
    { type: 'choix', q: 'Combien vaut $\\sqrt{(-8)^2}$ ?', choix: ['8', '−8', '64', '4'], bon: 0, aide: 'Calcule le carré d’abord.', explique: '$\\sqrt{64} = 8$, et c’est bien $|-8|$.' },
    { type: 'choix', q: 'Quelles sont les solutions de $|x - 2| = 6$ ?', choix: ['−4 et 8', '8 seulement', '−6 et 6', '4 et 8'], bon: 0, aide: 'Les nombres à la distance 6 de 2.', explique: '2 − 6 = −4 et 2 + 6 = 8.' },
    { type: 'choix', q: 'Une pièce doit mesurer 50 mm, à 0,2 mm près. Comment l’écrire, avec $x$ la longueur ?', choix: ['$|x - 50| \\leq 0,2$', '$|x - 0,2| \\leq 50$', '$|x + 50| \\leq 0,2$', '$|x| \\leq 50,2$'], bon: 0, aide: 'Le centre est la valeur idéale.', explique: '$x$ est entre 49,8 et 50,2 mm.' },
    { type: 'saisie', q: 'Combien l’équation $|x + 3| = -2$ a-t-elle de solutions ?', bon: 0, aide: 'Une distance peut-elle être négative ?', explique: 'Aucune : une valeur absolue n’est jamais négative.' },
  ],
};
