import { n } from '../../_outils.js';
export default {
  but: 'Utiliser PV = nRT avec les bonnes unités.',
  tuto: [
    { t: 'Le modèle', texte: 'Un gaz est **parfait** si ses molécules sont des **points** (volume négligeable) **sans interaction** entre elles.\n\nC’est une bonne approximation à **faible pression**. Elle échoue à haute pression ou près de la liquéfaction.',
      dit: 'Un gaz parfait est un modèle. On imagine des molécules minuscules, qui ne s’attirent pas et ne se repoussent pas : elles se contentent de rebondir. L’air qui t’entoure se comporte presque ainsi.' },
    { t: 'La température absolue', texte: 'La **température thermodynamique** se mesure en **kelvins** :\n\n$T \\text{ (K)} = \\theta \\text{ (°C)} + 273$ (273,15 précisément)\n\nElle mesure l’**agitation**. À 0 K, l’agitation est minimale. 20 °C = **293 K**.',
      dit: 'Pour les gaz, on utilise les kelvins. On ajoute deux cent soixante-treize aux degrés Celsius. Le zéro absolu est la température la plus basse possible : l’agitation y est minimale. Il n’y a donc jamais de température négative en kelvins.' },
    { t: 'L’équation d’état', texte: '$P \\times V = n \\times R \\times T$\n\nP en **Pa**, V en **m³**, n en mol, T en **K**.\n\n$R = 8,31 \\text{ J/(mol·K)}$',
      dit: 'Une seule équation relie tout : P V égale n R T. Les unités sont impitoyables : des pascals, des mètres cubes, des moles et des kelvins. C’est là que se cachent presque toutes les erreurs.' },
    { t: 'Un calcul', texte: '1,0 mol à 20 °C sous $1,0 \\times 10^{5}$ Pa :\n\n$V = \\frac{1,0 \\times 8,31 \\times 293}{1,0 \\times 10^{5}} \\approx 0,024 \\text{ m³}$, soit **24 L**.\n\nOn retrouve le volume molaire !',
      dit: 'Calculons le volume d’une mole d’air à vingt degrés. Huit virgule trente et un, fois deux cent quatre-vingt-treize, divisé par cent mille : zéro virgule zéro vingt-quatre mètre cube, soit vingt-quatre litres. C’est exactement le volume molaire que tu utilises depuis la première.' },
    { t: 'Comparer deux états', texte: 'Même quantité de gaz : $\\frac{P_1 V_1}{T_1} = \\frac{P_2 V_2}{T_2}$\n\nT constante : loi de **Mariotte**.\n\nV constant : $P$ est proportionnelle à $T$. ==En kelvins !== De 20 °C à 40 °C, la pression ne double pas : elle augmente de 7 %.',
      dit: 'Si la quantité de gaz ne change pas, P V sur T est constant. À température constante, on retrouve Mariotte. À volume constant, la pression est proportionnelle à la température, mais en kelvins. Passer de vingt à quarante degrés ne double pas la pression ! À toi.' },
  ],
  retenir: ['$P \\times V = n \\times R \\times T$ : **Pa, m³, mol, K**.', '$T \\text{ (K)} = \\theta \\text{ (°C)} + 273$', 'Gaz fermé : $\\frac{P V}{T}$ est **constant**.'],
  exos: [
    h => { const t = h.un([0, 27, 100, -73, 20]); return { type: 'saisie', q: `Convertis ${t < 0 ? '−' + -t : t} °C en kelvins (ajoute 273).`, unite: 'K', bon: t + 273, aide: 'Une simple addition.', explique: `$${t} + 273 = ${t + 273}$ K.` }; },
    { type: 'paires', q: 'Quelle unité dans PV = nRT ?', paires: [['pression', 'Pa'], ['volume', 'm³'], ['température', 'K'], ['quantité', 'mol']], aide: 'Pas de litres ni de degrés Celsius.', explique: 'Ce sont les unités du système international.' },
    { type: 'choix', q: 'Un gaz parfait est un gaz dont les molécules :', choix: ['n’interagissent pas entre elles', 'sont immobiles', 'sont toutes identiques à l’eau', 'occupent tout le volume'], bon: 0, aide: 'Des points qui s’ignorent.', explique: 'Pas d’interactions, et un volume propre négligeable.' },
    h => { const k = h.un([2, 3, 1.5]), P = h.un([1, 2]); return { type: 'saisie', q: `Un gaz est chauffé de 300 K à ${n(300 * k)} K dans un récipient rigide. Sa pression était de ${P} bar. Quelle est-elle maintenant ?`, unite: 'bar', bon: n(P * k), aide: 'P est proportionnelle à T.', explique: `$${P} \\times \\frac{${n(300 * k)}}{300} = ${n(P * k)}$ bar.` }; },
    { type: 'saisie', q: 'Quelle quantité de gaz y a-t-il dans 0,0831 m³ à 300 K sous 300 000 Pa ($R = 8,31$) ?', unite: 'mol', bon: 10, aide: '$n = \\frac{P V}{R T}$.', explique: '$\\frac{300 000 \\times 0,0831}{8,31 \\times 300} = 10$ mol.' },
    { type: 'choix', q: 'Un gaz passe de 27 °C à 127 °C à pression constante. Son volume est multiplié par :', choix: ['1,33', '4,7', '2', '1,0'], bon: 0, aide: 'Convertis en kelvins.', explique: '$\\frac{400}{300} \\approx 1,33$.' },
    { type: 'saisie', q: 'Un gaz : 2 bar, 6 L, 300 K. Il passe à 3 bar et 450 K. Quel est son nouveau volume ?', unite: 'L', bon: 6, aide: '$\\frac{P V}{T}$ est constant.', explique: '$\\frac{2 \\times 6}{300} \\times \\frac{450}{3} = 6$ L : les deux effets se compensent.' },
    { type: 'choix', q: 'Pourquoi le modèle échoue-t-il dans une bouteille à 500 bar ?', choix: ['Les molécules sont si proches qu’elles interagissent', 'Le gaz n’a plus de température', 'R change de valeur', 'Il n’y a plus de molécules'], bon: 0, aide: 'Relis les deux hypothèses.', explique: 'Ni les interactions, ni le volume propre des molécules ne sont plus négligeables.' },
  ],
};
