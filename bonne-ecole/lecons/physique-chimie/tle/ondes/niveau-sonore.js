export default {
  but: 'Passer de l’intensité sonore au niveau en décibels et calculer une atténuation.',
  tuto: [
    { t: 'L’intensité sonore', texte: '$I = \\frac{P}{S}$ : puissance reçue par unité de surface, en **W/m²**.\n\nL’oreille entend de $10^{-12}$ W/m² (seuil d’audibilité, $I_0$) à environ 1 W/m² (douleur) : un rapport de ==mille milliards== !',
      dit: 'L’intensité sonore est la puissance reçue par mètre carré. L’oreille est extraordinaire : entre le son le plus faible qu’elle perçoit et le seuil de douleur, le rapport est de mille milliards. Pour manier des nombres pareils, on utilise un logarithme.' },
    { t: 'Le niveau en décibels', texte: '$L = 10 \\times \\log(\\frac{I}{I_0})$, avec $I_0 = 1,0 \\times 10^{-12} \\text{ W/m²}$\n\n$I = 1,0 \\times 10^{-5}$ : $L = 10 \\times \\log(10^{7}) = 70 \\text{ dB}$\n\nÀ l’inverse : $I = I_0 \\times 10^{L/10}$.',
      dit: 'Le niveau sonore est dix fois le logarithme de l’intensité divisée par l’intensité de référence. Pour dix puissance moins cinq watt par mètre carré, le rapport est dix puissance sept : soixante-dix décibels.' },
    { t: 'Des règles simples', texte: 'Intensité **× 2** : **+ 3 dB**.\n\nIntensité **× 10** : **+ 10 dB**.\n\nCe sont les **intensités** qui s’additionnent, jamais les décibels.',
      dit: 'Deux règles à retenir. Si l’intensité double, on ajoute trois décibels, car dix log de deux vaut à peu près trois. Si elle est multipliée par dix, on ajoute dix décibels. Deux sources de soixante décibels en font donc soixante-trois.' },
    { t: 'L’atténuation', texte: '**Géométrique** : le son s’étale sur une sphère, $I = \\frac{P}{4\\pi r^2}$. Distance **× 2** : $I$ divisée par 4, **− 6 dB**.\n\n**Par absorption** : un matériau absorbe une partie du son.\n\n$A = L_{avant} - L_{après} = 10 \\times \\log(\\frac{I_{avant}}{I_{après}})$',
      dit: 'Pourquoi entend-on moins bien de loin ? Le son s’étale sur une sphère de plus en plus grande. Quand la distance double, l’intensité est divisée par quatre, et on perd six décibels. C’est l’atténuation géométrique. Un mur ou un casque absorbent aussi le son : c’est l’atténuation par absorption. À toi !' },
  ],
  retenir: ['$L = 10 \\times \\log(\\frac{I}{I_0})$, avec $I_0 = 10^{-12}$ W/m².', 'Intensité × 2 : **+ 3 dB**. × 10 : **+ 10 dB**.', 'Distance × 2 : **− 6 dB**.', 'On additionne les **intensités**, pas les décibels.'],
  exos: [
    h => { const k = h.entier(3, 9); return { type: 'saisie', q: `Calcule le niveau sonore pour $I = 1,0 \\times 10^{-${k}}$ W/m².`, unite: 'dB', bon: 10 * (12 - k), aide: '$10 \\times \\log(\\frac{I}{10^{-12}})$.', explique: `$10 \\times \\log(10^{${12 - k}}) = ${10 * (12 - k)}$ dB.` }; },
    { type: 'choix', q: 'L’intensité est multipliée par 10. Le niveau sonore :', choix: ['augmente de 10 dB', 'est multiplié par 10', 'augmente de 1 dB', 'double'], bon: 0, aide: '$\\log(10) = 1$.', explique: '$10 \\times \\log(10) = 10$ dB de plus.' },
    h => { const L = h.un([60, 70, 85]); return { type: 'saisie', q: `Une machine fait ${L} dB. Combien font **quatre** machines identiques ?`, unite: 'dB', bon: L + 6, aide: 'Deux doublements.', explique: `$${L} + 3 + 3 = ${L + 6}$ dB.` }; },
    h => { const L = h.un([80, 92, 74]), d = h.un([1, 2, 5]); return { type: 'saisie', q: `On mesure ${L} dB à ${d} m d’une source. Combien à ${4 * d} m, en champ libre ?`, unite: 'dB', bon: L - 12, aide: 'La distance double deux fois.', explique: `$${L} - 6 - 6 = ${L - 12}$ dB.` }; },
    { type: 'saisie', q: 'Un casque fait passer le niveau de 95 dB à 70 dB. Quelle est l’atténuation ?', unite: 'dB', bon: 25, aide: 'Soustrais.', explique: '$95 - 70 = 25$ dB.' },
    { type: 'choix', q: 'Une atténuation de 30 dB signifie que l’intensité est divisée par :', choix: ['1 000', '30', '3', '300'], bon: 0, aide: '$10^{30/10}$.', explique: '$10^{3} = 1000$.' },
    { type: 'choix', q: 'Un instrument fait 80 dB, un autre 60 dB. Ensemble, environ :', choix: ['80 dB', '140 dB', '70 dB', '83 dB'], bon: 0, aide: 'Le second est 100 fois moins intense.', explique: '$10 \\times \\log(10^{8} + 10^{6}) \\approx 80,04$ dB : il est masqué.' },
    { type: 'choix', q: 'L’exposition à 80 dB est limitée à 8 h par jour. À 83 dB, l’intensité double. La durée équivalente est :', choix: ['4 h', '7 h 42', '16 h', '2 h'], bon: 0, aide: 'Même énergie reçue.', explique: 'Intensité double, donc durée divisée par 2. À 86 dB : 2 h.' },
  ],
};
