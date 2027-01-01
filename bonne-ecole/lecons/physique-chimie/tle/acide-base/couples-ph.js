import { n } from '../../_outils.js';
export default {
  but: 'Reconnaître un échange de proton et passer de la concentration au pH.',
  tuto: [
    { t: 'Un échange de proton', texte: 'Selon **Brønsted** :\n\nun **acide** peut **céder** un ion $\\ch{H^+}$ ;\n\nune **base** peut en **capter** un.\n\n$\\ch{CH3COOH} = \\ch{CH3COO^-} + \\ch{H^+}$',
      dit: 'En première, tu as vu des échanges d’électrons. Ici, c’est un proton qui change de main, l’ion H plus. Un acide peut le donner. Une base peut le prendre. C’est la définition de Brønsted.' },
    { t: 'Les couples', texte: 'Un acide et sa base **conjuguée** forment un **couple** acide/base :\n\n$\\ch{CH3COOH}/\\ch{CH3COO^-}$ ; $\\ch{NH4^+}/\\ch{NH3}$\n\nL’eau est **amphotère** : elle est dans deux couples, $\\ch{H3O^+}/\\ch{H2O}$ et $\\ch{H2O}/\\ch{HO^-}$.',
      dit: 'Quand un acide perd son proton, il devient sa base conjuguée. Les deux forment un couple. L’eau est spéciale : elle peut être une base, et devenir H trois O plus. Ou un acide, et devenir H O moins. On dit qu’elle est amphotère.' },
    { t: 'La réaction acide-base', texte: 'L’acide d’un couple cède $\\ch{H^+}$ à la base d’un **autre** couple :\n\n$\\ch{HCOOH} + \\ch{NH3} \\to \\ch{HCOO^-} + \\ch{NH4^+}$\n\nL’ion $\\ch{H^+}$ ==n’apparaît pas== dans l’équation finale.',
      dit: 'Une réaction acide-base met en jeu deux couples. L’acide de l’un donne son proton à la base de l’autre. Ici, l’acide méthanoïque donne son proton à l’ammoniac. Comme les électrons en première, le proton n’apparaît pas dans l’équation finale.' },
    { t: 'Le pH', texte: '$\\text{pH} = -\\log([\\ch{H3O^+}])$ et $[\\ch{H3O^+}] = 10^{-\\text{pH}}$\n\nla concentration étant en **mol/L**.\n\n$[\\ch{H3O^+}] = 1,0 \\times 10^{-3}$ mol/L : pH = **3,0**.\n\n==Un point de pH en moins : 10 fois plus acide.==',
      dit: 'Le pH mesure la concentration en ions oxonium, H trois O plus. C’est l’opposé du logarithme décimal de cette concentration. Dix puissance moins trois mole par litre donne un pH de trois. Attention, l’échelle est logarithmique : quand le pH baisse de un, la solution est dix fois plus acide.' },
    { t: 'Un calcul', texte: 'Solution à $[\\ch{H3O^+}] = 2,5 \\times 10^{-4}$ mol/L :\n\n$-\\log(2,5 \\times 10^{-4}) \\approx 3,6$\n\nÀ l’inverse, pour pH = 5,2 :\n\n$10^{-5,2} \\approx 6,3 \\times 10^{-6}$ mol/L',
      dit: 'À la calculatrice, tape moins log de deux virgule cinq fois dix puissance moins quatre : trois virgule six. Dans l’autre sens, avec un pH de cinq virgule deux, calcule dix puissance moins cinq virgule deux. Le pH se mesure avec un pH-mètre, qu’il faut étalonner avant usage. À toi !' },
  ],
  retenir: ['**Acide** : cède $\\ch{H^+}$. **Base** : capte $\\ch{H^+}$.', 'L’eau est **amphotère** : $\\ch{H3O^+}/\\ch{H2O}$ et $\\ch{H2O}/\\ch{HO^-}$.', '$\\text{pH} = -\\log([\\ch{H3O^+}])$ et $[\\ch{H3O^+}] = 10^{-\\text{pH}}$', 'Un point de pH : un facteur **10**.'],
  exos: [
    { type: 'paires', q: 'Trouve la base conjuguée de chaque acide.', paires: [['CH₃COOH', 'CH₃COO⁻'], ['NH₄⁺', 'NH₃'], ['H₂O', 'HO⁻'], ['H₃O⁺', 'H₂O']], aide: 'Enlève un H⁺.', explique: 'On retire un H et une charge positive.' },
    { type: 'choix', q: 'Un acide de Brønsted est une espèce qui peut :', choix: ['céder un ion $\\ch{H^+}$', 'capter un ion $\\ch{H^+}$', 'céder un électron', 'capter un électron'], bon: 0, aide: 'Proton, pas électron.', explique: 'L’échange d’électrons, c’est l’oxydoréduction.' },
    h => { const k = h.entier(1, 11); return { type: 'saisie', q: `$[\\ch{H3O^+}] = 1,0 \\times 10^{-${k}}$ mol/L. Quel est le pH ?`, bon: k, aide: '$-\\log(10^{-x}) = x$.', explique: `$-\\log(1,0 \\times 10^{-${k}}) = ${k}$.` }; },
    { type: 'choix', q: 'L’ion hydrogénocarbonate $\\ch{HCO3^-}$ peut céder ou capter un proton. Il est :', choix: ['amphotère', 'neutre', 'oxydant', 'indicateur coloré'], bon: 0, aide: 'Comme l’eau.', explique: 'Il appartient aux couples $\\ch{H2CO3}/\\ch{HCO3^-}$ et $\\ch{HCO3^-}/\\ch{CO3^2-}$.' },
    { type: 'choix', q: 'Le pH passe de 5 à 2. La concentration en $\\ch{H3O^+}$ est multipliée par :', choix: ['1 000', '3', '30', '100'], bon: 0, aide: 'Un facteur 10 par point.', explique: '$10^{5 - 2} = 1000$.' },
    h => { const c = h.un([2, 3, 5, 8]), k = h.entier(2, 5), v = Math.round(-Math.log10(c * 10 ** -k) * 10) / 10; return { type: 'saisie', q: `$[\\ch{H3O^+}] = ${c} \\times 10^{-${k}}$ mol/L. Calcule le pH, **arrondi au dixième**.`, bon: n(v), aide: 'Touche log, sans oublier le signe moins.', explique: `$-\\log(${c} \\times 10^{-${k}}) \\approx ${n(v)}$.` }; },
    { type: 'choix', q: 'Produits de la réaction entre $\\ch{HCOOH}$ et $\\ch{HO^-}$ :', choix: ['$\\ch{HCOO^-}$ et $\\ch{H2O}$', '$\\ch{HCOO^-}$ et $\\ch{H3O^+}$', '$\\ch{CO2}$ et $\\ch{H2}$', '$\\ch{HCOOH2^+}$ et $\\ch{O^2-}$'], bon: 0, aide: 'L’acide donne son proton à HO⁻.', explique: '$\\ch{HCOOH} + \\ch{HO^-} \\to \\ch{HCOO^-} + \\ch{H2O}$.' },
    { type: 'choix', q: 'Calcule $[\\ch{H3O^+}]$ d’un soda de pH 2,5.', choix: ['$3,2 \\times 10^{-3}$ mol/L', '$2,5$ mol/L', '$0,40$ mol/L', '$3,2 \\times 10^{-2}$ mol/L'], bon: 0, aide: '$10^{-2,5}$.', explique: '$10^{-2,5} \\approx 3,2 \\times 10^{-3}$ mol/L.' },
    { type: 'choix', q: 'On dilue 100 fois une solution d’acide chlorhydrique de pH 2. Le nouveau pH est :', choix: ['4', '0', '3', '200'], bon: 0, aide: 'La concentration est divisée par $10^2$.', explique: '$10^{-2}$ devient $10^{-4}$ mol/L : pH = 4. Le pH se rapproche de 7.' },
  ],
};
