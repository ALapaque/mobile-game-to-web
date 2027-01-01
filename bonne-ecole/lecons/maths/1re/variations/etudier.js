import { repere, etude } from '../../_outils.js';
const f = x => x ** 3 - 3 * x + 1;
export default {
  but: 'Utiliser le signe de la dérivée pour trouver les variations.',
  tuto: [
    { t: 'Le lien magique', texte: 'Sur un **intervalle** :\n\n- $f\'(x) > 0$ : $f$ est **croissante** ;\n- $f\'(x) < 0$ : $f$ est **décroissante** ;\n- $f\'(x) = 0$ partout : $f$ est constante.',
      dit: 'La dérivée, c’est la pente. Pente positive, on monte. Pente négative, on descend. Tout simplement. Pour étudier une fonction, il suffit donc d’étudier le signe d’une autre, souvent plus simple.' },
    { t: 'Un exemple entier', texte: '$f(x) = x^3 - 3x + 1$\n\n$f\'(x) = 3x^2 - 3 = 3(x - 1)(x + 1)$\n\nRacines −1 et 1, positif à l’extérieur.', schema: etude(['−∞', '−1', '1', '+∞'], [['f′(x)', ['+', '0', '-', '0', '+']], { nom: 'f(x)', v: ['', '3', '−1', ''], s: ['+', '-', '+'] }], 'f′ positive, nulle en moins 1, négative, nulle en 1, positive. f monte jusqu’à 3, descend à moins 1, remonte'),
      dit: 'Toujours le même plan. Je dérive. Je factorise. Je fais le tableau de signes de la dérivée. Et dessous, une flèche qui monte pour chaque plus, une flèche qui descend pour chaque moins. Enfin, je calcule les valeurs aux sommets.' },
    { t: 'Le dessin confirme', texte: 'En −1, un maximum **local** : 3. En 1, un minimum **local** : −1.\n\n« Local » : seulement au voisinage. Plus loin, la courbe monte plus haut.', schema: repere({ x: [-3, 3], y: [-4, 5], courbes: [[f, 'bleu']], points: [[-1, 3], [1, -1]], h: 280 }, 'La courbe monte jusqu’à 3, descend à moins 1, puis remonte'),
      dit: 'Le dessin confirme le calcul. Une bosse en moins un, un creux en un. On dit maximum local, car ce n’est pas le plus haut point de toute la courbe, seulement de son quartier.' },
    { t: 'Attention au zéro', texte: 'À un extremum local (à l’intérieur de l’intervalle), $f\'(a) = 0$.\n\nMais $f\'(a) = 0$ **ne suffit pas** : il faut que $f\'$ **change de signe**.\n\n$x^3$ a une dérivée nulle en 0, sans extremum.',
      dit: 'Un piège classique. Dérivée nulle ne veut pas dire sommet. Pour x au cube, la dérivée s’annule en zéro, mais reste positive de chaque côté. La courbe fait une petite pause, puis continue de monter.' },
    { t: 'Paire ou impaire', texte: '**Paire** : $f(-x) = f(x)$. Courbe symétrique par rapport à l’**axe des ordonnées**.\n\n**Impaire** : $f(-x) = -f(x)$. Symétrique par rapport à l’**origine**.\n\nOn peut alors étudier seulement $x \\geq 0$.',
      dit: 'Certaines fonctions te font gagner du temps. Paire, comme le carré : un miroir vertical. Impaire, comme le cube : un demi-tour autour de l’origine. Étudie la moitié droite, et la gauche vient toute seule.' },
  ],
  retenir: ['$f\' > 0$ : croissante. $f\' < 0$ : décroissante.', 'Extremum local : $f\'$ s’annule **en changeant de signe**.', 'Paire : $f(-x) = f(x)$. Impaire : $f(-x) = -f(x)$.'],
  exos: [
    { type: 'choix', q: '$f\'(x) = 2x - 8$. Sur quel intervalle $f$ est-elle croissante ?', choix: ['$[4 ; +\\infty[$', '$]{-\\infty} ; 4]$', '$[8 ; +\\infty[$', '$\\R$'], bon: 0, aide: 'Quand $2x - 8$ est-il positif ?', explique: '$2x - 8 \\geq 0$ pour $x \\geq 4$.' },
    { type: 'choix', q: 'Voici le signe de la **dérivée** de $f$. En quelle valeur $f$ a-t-elle un maximum local ?', schema: etude(['−∞', '−2', '5', '+∞'], [['f′(x)', ['+', '0', '-', '0', '+']]], 'f′ positive, nulle en moins 2, négative, nulle en 5, positive'), choix: ['−2', '5', '0', 'aucune'], bon: 0, aide: 'Monter, puis descendre.', explique: 'La fonction monte avant −2, puis descend : c’est une bosse.' },
    { type: 'paires', q: 'Relie chaque fonction à sa parité.', paires: [['$x^4 + 1$', 'paire'], ['$x^3 - x$', 'impaire'], ['$x^2 + x$', 'ni l’une ni l’autre']], aide: 'Remplace $x$ par $-x$.', explique: 'Pour $x^2 + x$, on obtient $x^2 - x$ : ni égal, ni opposé.' },
    h => { const a = h.entier(1, 6); return { type: 'saisie', q: `$f(x) = x^2 - ${2 * a}x + 3$. En quelle valeur de $x$ la dérivée s’annule-t-elle ?`, bon: a, aide: `$f'(x) = 2x - ${2 * a}$`, explique: `$2x = ${2 * a}$, donc $x = ${a}$.` }; },
    { type: 'ordre', q: 'Remets dans l’ordre l’étude des variations d’une fonction.', bon: ['Calculer la dérivée', 'Factoriser la dérivée', 'Étudier son signe', 'Dresser le tableau de variations', 'Calculer les extremums'], aide: 'On passe de $f$ à $f\'$, puis on revient à $f$.', explique: 'La forme factorisée rend l’étude du signe facile.' },
    { type: 'choix', q: 'Voici la courbe de $f$. Quel est le signe de $f\'(0)$ ?', schema: repere({ x: [-3, 3], y: [-4, 5], courbes: [[f, 'bleu']], h: 270 }, 'Une courbe qui monte, descend entre moins 1 et 1, puis remonte'), choix: ['négatif', 'positif', 'nul'], bon: 0, aide: 'La courbe monte ou descend en 0 ?', explique: 'Elle descend. Ne confonds pas avec $f(0) = 1$, qui est positif.' },
    { type: 'saisie', q: '$f(x) = x^3 - 12x$ sur $[0 ; 5]$. Quel est son **minimum** ?', bon: -16, aide: '$f\'(x) = 3(x - 2)(x + 2)$', explique: '$f$ descend jusqu’à 2, puis monte. $f(2) = 8 - 24 = -16$.' },
    { type: 'choix', q: '$f\'(x) = (x - 1)^2$. Que se passe-t-il en 1 ?', choix: ['Pas d’extremum, $f$ continue de croître', 'Un maximum local', 'Un minimum local', '$f$ n’est pas définie'], bon: 0, aide: 'La dérivée change-t-elle de signe ?', explique: 'Un carré est toujours positif : pas de changement de signe.' },
    { type: 'choix', q: '$f(x) = \\frac{2x + 1}{x - 3}$ a pour dérivée $\\frac{-7}{(x - 3)^2}$. Alors $f$ est…', choix: ['décroissante sur $]{-\\infty} ; 3[$ et sur $]3 ; +\\infty[$', 'décroissante sur $\\R$', 'croissante avant 3, décroissante après', 'croissante sur $]3 ; +\\infty[$'], bon: 0, aide: '3 est une valeur interdite.', explique: 'La dérivée est négative, mais il faut traiter chaque intervalle séparément.' },
  ],
};
