import { tableau } from '../../../../js/schemas.js';
export default {
  but: 'Distinguer fort et faible, et utiliser la constante d’acidité.',
  tuto: [
    { t: 'Fort ou faible ?', texte: 'Un acide **fort** réagit **totalement** avec l’eau : $[\\ch{H3O^+}] = C$, donc $\\text{pH} = -\\log(C)$.\n\nUn acide **faible** réagit **partiellement** : c’est un équilibre, $[\\ch{H3O^+}] < C$.\n\n==Fort ne veut pas dire concentré !==',
      dit: 'Un acide fort donne tous ses protons à l’eau. Un acide faible n’en donne qu’une partie. Attention au vocabulaire : fort n’a rien à voir avec concentré. Un acide fort peut être très dilué, et un acide faible très concentré.' },
    { t: 'Le comparer', texte: 'Deux solutions à 0,010 mol/L :\n\n$\\ch{HCl}$ (fort) : pH = 2,0.\n\n$\\ch{CH3COOH}$ (faible) : pH = 3,4, donc $[\\ch{H3O^+}] = 4 \\times 10^{-4}$ mol/L : seulement 4 % des molécules ont réagi.',
      dit: 'À la même concentration, l’acide chlorhydrique a un pH de deux, l’acide éthanoïque de trois virgule quatre. Il libère donc bien moins d’ions oxonium. Seules quatre molécules sur cent ont réagi.' },
    { t: 'Le produit ionique de l’eau', texte: 'Dans **toute** solution aqueuse, à 25 °C :\n\n$K_e = [\\ch{H3O^+}] \\times [\\ch{HO^-}] = 1,0 \\times 10^{-14}$\n\nSolution neutre : $[\\ch{H3O^+}] = [\\ch{HO^-}] = 10^{-7}$, pH = 7.\n\nBase forte de concentration C : $\\text{pH} = 14 + \\log(C)$.',
      dit: 'Dans toute solution aqueuse, le produit des concentrations en H trois O plus et H O moins vaut dix puissance moins quatorze. Si l’un augmente, l’autre diminue. Dans l’eau pure, ils sont égaux : dix puissance moins sept chacun. Voilà pourquoi le pH neutre est sept.' },
    { t: 'La constante d’acidité', texte: '$K_A = \\frac{[\\ch{A^-}] \\times [\\ch{H3O^+}]}{[\\ch{AH}]}$ et $\\text{p}K_A = -\\log(K_A)$\n\nPlus $\\text{p}K_A$ est **petit**, plus l’acide est **fort** parmi les faibles.',
      schema: tableau([['Couple', 'pKA'], ['HF / F⁻', '3,2'], ['CH₃COOH / CH₃COO⁻', '4,8'], ['NH₄⁺ / NH₃', '9,2']]),
      dit: 'Pour un acide faible, la constante d’équilibre avec l’eau s’appelle la constante d’acidité, K A. Comme pour le pH, on utilise souvent son logarithme : le p K A. Plus le p K A est petit, plus l’acide cède facilement son proton.' },
    { t: 'Trouver KA', texte: 'Acide éthanoïque, $C = 0,010$ mol/L, pH = 3,4 :\n\n$[\\ch{H3O^+}] = [\\ch{A^-}] = 4,0 \\times 10^{-4}$\n\n$[\\ch{AH}] = 0,010 - 0,0004 = 0,0096$\n\n$K_A = \\frac{(4,0 \\times 10^{-4})^2}{0,0096} \\approx 1,7 \\times 10^{-5}$',
      dit: 'Calculons K A à partir d’un pH. Trois virgule quatre donne quatre fois dix puissance moins quatre mole par litre d’ions oxonium, et autant d’ions éthanoate. Il reste presque tout l’acide. On remplace, et on trouve un virgule sept fois dix puissance moins cinq, soit un p K A de quatre virgule huit. À toi !' },
  ],
  retenir: ['Acide **fort** : réaction totale avec l’eau, $\\text{pH} = -\\log(C)$.', '$K_e = [\\ch{H3O^+}] \\times [\\ch{HO^-}] = 10^{-14}$ à 25 °C.', '$K_A = \\frac{[\\ch{A^-}] \\times [\\ch{H3O^+}]}{[\\ch{AH}]}$ et $\\text{p}K_A = -\\log(K_A)$', 'Petit $\\text{p}K_A$ : acide **plus fort**.'],
  exos: [
    { type: 'choix', q: 'Un acide fort est un acide :', choix: ['qui réagit totalement avec l’eau', 'très concentré', 'de pH toujours égal à 1', 'qui ne réagit pas avec l’eau'], bon: 0, aide: 'Fort n’est pas concentré.', explique: 'Son taux d’avancement final vaut 1.' },
    h => { const k = h.un([1, 2, 3, 4]); return { type: 'saisie', q: `Quel est le pH d’une solution d’acide fort à $1,0 \\times 10^{-${k}}$ mol/L ?`, bon: k, aide: '$[\\ch{H3O^+}] = C$.', explique: `$-\\log(10^{-${k}}) = ${k}$.` }; },
    { type: 'ordre', q: 'Range du plus fort au plus faible : pKA de HF 3,2 ; HCOOH 3,8 ; CH₃COOH 4,8 ; NH₄⁺ 9,2.', bon: ['HF', 'HCOOH', 'CH₃COOH', 'NH₄⁺'], aide: 'Petit pKA : plus fort.', explique: 'L’ordre des pKA croissants est l’ordre des forces décroissantes.' },
    h => { const k = h.entier(8, 13); return { type: 'saisie', q: `$[\\ch{HO^-}] = 1,0 \\times 10^{-${14 - k}}$ mol/L à 25 °C. Quel est le pH ?`, bon: k, aide: '$[\\ch{H3O^+}] = \\frac{10^{-14}}{[\\ch{HO^-}]}$.', explique: `$[\\ch{H3O^+}] = 10^{-14 + ${14 - k}} = 10^{-${k}}$, donc pH = ${k}.` }; },
    { type: 'choix', q: 'Deux solutions à 0,010 mol/L : A de pH 2,0 et B de pH 3,4. On en déduit que :', choix: ['A est un acide fort, B un acide faible', 'A est plus concentrée', 'B est un acide fort', 'B est une base'], bon: 0, aide: '$-\\log(0,010) = 2$.', explique: 'Pour A, tout a réagi. Pour B, le pH est plus grand que 2 : réaction partielle.' },
    { type: 'saisie', q: '$K_A = 1,0 \\times 10^{-5}$. Calcule $\\text{p}K_A$.', bon: 5, aide: 'Opposé du logarithme.', explique: '$-\\log(1,0 \\times 10^{-5}) = 5$.' },
    { type: 'saisie', q: 'Une solution de soude (base forte) est à 0,010 mol/L. Quel est son pH ?', bon: 12, aide: '$14 + \\log(0,010)$.', explique: '$14 + \\log(0,010) = 12$.' },
    { type: 'choix', q: 'Un acide faible à 0,10 mol/L a un pH de 3,0. Son taux d’avancement final est :', choix: ['1 %', '10 %', '3 %', '100 %'], bon: 0, aide: '$\\tau = \\frac{[\\ch{H3O^+}]}{C}$.', explique: '$\\frac{10^{-3}}{0,10} = 0,01$, soit 1 %.' },
  ],
};
