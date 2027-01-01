import { tableau } from '../../../../js/schemas.js';
import { n } from '../../_outils.js';
export default {
  but: 'Choisir une méthode d’analyse et appliquer la loi de Kohlrausch.',
  tuto: [
    { t: 'Plusieurs outils', texte: 'Pour trouver une quantité ou une concentration **sans détruire** l’échantillon :',
      schema: tableau([['Espèce', 'Mesure'], ['colorée', 'absorbance (Beer-Lambert)'], ['ions', 'conductivité (Kohlrausch)'], ['gaz', 'pression, volume, température'], ['acide ou base', 'pH']]),
      dit: 'Comment connaître une concentration ? Cela dépend de l’espèce. Si elle est colorée, on mesure l’absorbance. Si ce sont des ions, la conductivité. Si c’est un gaz, sa pression et son volume. Et si c’est un acide, son pH. Ce sont des mesures physiques : l’échantillon n’est pas détruit.' },
    { t: 'La conductivité', texte: 'Les **ions** permettent au courant de passer dans une solution. Sa **conductivité** $\\sigma$, en **S/m** (siemens par mètre), augmente avec leur concentration.\n\nElle se mesure avec un **conductimètre**.',
      dit: 'L’eau pure conduit très mal le courant. Ce sont les ions dissous qui le transportent. Plus il y en a, mieux la solution conduit. C’est ce que mesure la conductivité, sigma, en siemens par mètre.' },
    { t: 'La loi de Kohlrausch', texte: '$\\sigma = \\sum \\lambda_i \\times [X_i]$\n\n$\\lambda_i$ : **conductivité molaire ionique** de chaque ion, en $\\text{S·m²/mol}$.\n\n==Concentrations en mol/m³== : 1 mol/L = 1000 mol/m³.',
      schema: tableau([['Ion', 'λ (mS·m²/mol)'], ['H₃O⁺', '35,0'], ['HO⁻', '19,8'], ['Cl⁻', '7,6'], ['Na⁺', '5,0']]),
      dit: 'Chaque ion participe, avec sa propre efficacité, lambda. On additionne : lambda fois concentration, pour chaque ion. Les champions sont H trois O plus et H O moins. Attention au piège : la concentration doit être en moles par mètre cube. Il faut donc multiplier par mille les moles par litre.' },
    { t: 'Un calcul', texte: 'NaCl à $2,0 \\times 10^{-3}$ mol/L, soit 2,0 mol/m³.\n\n$\\sigma = 5,0 \\times 2,0 + 7,6 \\times 2,0 = 25,2 \\text{ mS/m}$\n\nPour une solution d’un seul soluté **peu concentrée** : $\\sigma = k \\times C$. On peut donc doser par **étalonnage**.',
      dit: 'Du sel, à deux millimoles par litre, c’est deux moles par mètre cube. Cinq fois deux, plus sept virgule six fois deux : vingt-cinq virgule deux millisiemens par mètre. Et comme tout est proportionnel à la concentration, on peut tracer une droite d’étalonnage, exactement comme avec l’absorbance.' },
    { t: 'Les spectres, pour identifier', texte: '**Infrarouge** : les groupes caractéristiques (O‑H large vers 3300, C=O vers 1700 cm⁻¹).\n\n**UV-visible** : la valeur de $\\lambda_{max}$ est une signature de l’espèce.',
      dit: 'Pour savoir de quelle espèce il s’agit, on enregistre un spectre. L’infrarouge montre les groupes caractéristiques. L’ultraviolet visible donne la longueur d’onde la plus absorbée, qui est une signature. On les combine souvent. À toi !' },
  ],
  retenir: ['**Kohlrausch** : $\\sigma = \\sum \\lambda_i \\times [X_i]$, concentrations en **mol/m³**.', '1 mol/L = **1000 mol/m³**, et 1 mmol/L = 1 mol/m³.', 'Un seul soluté peu concentré : $\\sigma = k \\times C$.', 'Seuls les **ions** conduisent.'],
  exos: [
    { type: 'paires', q: 'Quelle mesure pour quelle espèce ?', paires: [['permanganate (violet)', 'absorbance'], ['sel dissous', 'conductivité'], ['dihydrogène', 'pression']], aide: 'Colorée, ionique ou gazeuse ?', explique: 'On choisit une grandeur qui dépend de la concentration de l’espèce.' },
    { type: 'choix', q: 'Quelle solution ne conduit presque pas ?', choix: ['eau sucrée', 'eau salée', 'acide chlorhydrique', 'soude'], bon: 0, aide: 'Cherche celle qui ne contient pas d’ions.', explique: 'Le sucre (saccharose) se dissout en molécules, pas en ions.' },
    h => { const c = h.un([0.005, 0.02, 0.0015, 0.1]); return { type: 'saisie', q: `Convertis ${n(c)} mol/L en mol/m³.`, unite: 'mol/m³', bon: n(c * 1000), aide: '1 m³ = 1 000 L.', explique: `$${n(c)} \\times 1000 = ${n(c * 1000)}$ mol/m³.` }; },
    h => { const c = h.un([1, 2, 5, 10]), [f, a, b] = h.un([['NaCl', 5, 7.6], ['HCl', 35, 7.6], ['NaOH', 5, 19.8]]); return { type: 'saisie', q: `Solution de $\\ch{${f}}$ à ${c} mmol/L. Les deux ions ont $\\lambda = ${n(a)}$ et $${n(b)}$ mS·m²/mol. Calcule $\\sigma$ en mS/m.`, unite: 'mS/m', bon: n((a + b) * c), aide: `${c} mmol/L = ${c} mol/m³.`, explique: `$(${n(a)} + ${n(b)}) \\times ${c} = ${n((a + b) * c)}$ mS/m.` }; },
    { type: 'choix', q: 'À la même concentration, pourquoi HCl conduit-il mieux que NaCl ?', choix: ['$\\ch{H3O^+}$ a une conductivité molaire bien plus grande que $\\ch{Na^+}$', 'HCl donne plus d’ions', 'HCl est coloré', 'NaCl ne se dissout pas'], bon: 0, aide: 'Compare les λ.', explique: '35,0 contre 5,0 mS·m²/mol ; l’ion chlorure est commun aux deux.' },
    h => { const k = h.un([12.6, 10]), C = h.un([2, 3, 5]); return { type: 'saisie', q: `La droite d’étalonnage est $\\sigma = ${n(k)} \\times C$ (σ en mS/m, C en mmol/L). On mesure $\\sigma = ${n(k * C)}$ mS/m. Calcule C.`, unite: 'mmol/L', bon: C, aide: 'Divise.', explique: `$\\frac{${n(k * C)}}{${n(k)}} = ${C}$ mmol/L.` }; },
    { type: 'saisie', q: 'Solution de $\\ch{CaCl2}$ à 1,0 mmol/L. $\\lambda(\\ch{Ca^2+}) = 11,9$ et $\\lambda(\\ch{Cl^-}) = 7,6$ mS·m²/mol. Calcule $\\sigma$.', unite: 'mS/m', bon: 27.1, aide: 'Il y a deux ions chlorure par calcium.', explique: '$11,9 \\times 1,0 + 7,6 \\times 2,0 = 27,1$ mS/m.' },
    { type: 'choix', q: 'Un liquide a une large bande vers 3300 cm⁻¹ et aucune vers 1700 cm⁻¹. Il peut s’agir :', choix: ['du propan-1-ol', 'de la propanone', 'de l’acide propanoïque', 'du propanal'], bon: 0, aide: 'O‑H oui, C=O non.', explique: 'Un alcool : O‑H sans C=O.' },
  ],
};
