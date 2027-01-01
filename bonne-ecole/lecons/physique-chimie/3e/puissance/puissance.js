import { tableau } from '../../../../js/schemas.js';
import { n } from '../../_outils.js';
export default {
  but: 'Utiliser P = U × I et éviter les surcharges.',
  tuto: [
    { t: 'Des watts partout', texte: 'Sur un sèche-cheveux : « 2 000 W ». Sur une lampe LED : « 9 W ».\n\nLa **puissance** dit à quelle **vitesse** un appareil convertit l’énergie. Son unité est le **watt** (W).',
      schema: tableau([['Appareil', 'Puissance'], ['lampe LED', '9 W'], ['télévision', '100 W'], ['radiateur', '1 500 W'], ['four', '2 500 W']]),
      dit: 'Sur un sèche-cheveux, tu lis deux mille watts. Sur une lampe LED, neuf watts. C’est la puissance. Elle dit à quelle vitesse l’appareil convertit l’énergie. Les champions sont les appareils qui chauffent : four, radiateur, bouilloire.' },
    { t: 'La relation', texte: '$P = U \\times I$\n\n$P$ en **watts**, $U$ en **volts**, $I$ en **ampères**.\n\n1 kW = 1 000 W.',
      dit: 'La puissance est égale à la tension, multipliée par l’intensité. P égale U fois I. Des volts, multipliés par des ampères, donnent des watts. Et un kilowatt, c’est mille watts.' },
    { t: 'Deux calculs', texte: 'Une lampe de 12 V traversée par 2 A : $P = 12 \\times 2 = 24 \\text{ W}$.\n\nUn radiateur de 1 840 W sur 230 V : $I = \\frac{P}{U} = \\frac{1840}{230} = 8 \\text{ A}$.',
      dit: 'Une lampe de douze volts traversée par deux ampères : vingt-quatre watts. Dans l’autre sens, l’intensité est la puissance divisée par la tension. Un radiateur de mille huit cent quarante watts, sur deux cent trente volts : huit ampères.' },
    { t: 'La multiprise', texte: 'Une multiprise supporte au maximum **16 A**, soit sur 230 V :\n\n$P = 230 \\times 16 = 3 680 \\text{ W}$\n\nLes puissances des appareils branchés **s’ajoutent**. Au-delà : les fils chauffent, risque d’**incendie**.',
      dit: 'Application pratique. Une multiprise supporte seize ampères. Deux cent trente fois seize : trois mille six cent quatre-vingts watts au maximum. Un four de deux mille cinq cents watts, plus un radiateur de mille cinq cents : quatre mille watts, c’est trop ! Les fils chauffent, et c’est l’incendie. Heureusement, le disjoncteur coupe. À toi !' },
  ],
  retenir: ['$P = U \\times I$ : watts, volts, ampères.', '1 kW = 1 000 W.', 'Sur une multiprise, les puissances **s’ajoutent** : 3 680 W au maximum sous 230 V et 16 A.'],
  exos: [
    { type: 'choix', q: 'Quel appareil a la plus grande puissance ?', choix: ['Un four électrique', 'Une lampe LED', 'Un chargeur de téléphone', 'Un réveil'], bon: 0, aide: 'Lequel chauffe ?', explique: 'Un four demande environ 2 500 W, une lampe LED 9 W, un chargeur de 5 à 30 W.' },
    h => { const U = h.un([6, 12, 24, 230]), I = h.un([0.5, 2, 3]); return { type: 'saisie', q: `Un appareil fonctionne sous ${U} V et ${n(I)} A. Calcule sa puissance.`, unite: 'W', bon: n(U * I), aide: '$P = U \\times I$.', explique: `$P = ${U} \\times ${n(I)} = ${n(U * I)}$ W.` }; },
    h => { const p = h.un([1.5, 2.2, 0.8, 3.68]); return { type: 'saisie', q: `Convertis ${n(p)} kW en watts.`, unite: 'W', bon: Math.round(p * 1000), aide: '1 kW = 1 000 W.', explique: `$${n(p)} \\times 1000 = ${n(p * 1000)}$ W.` }; },
    { type: 'paires', q: 'Relie.', paires: [['watt', 'puissance'], ['volt', 'tension'], ['ampère', 'intensité'], ['joule', 'énergie']], aide: 'P = U × I.', explique: 'Puissance en watts, tension en volts, intensité en ampères, énergie en joules.' },
    h => { const I = h.un([2, 4, 5, 10]); return { type: 'saisie', q: `Un appareil de ${n(230 * I)} W est branché sur 230 V. Quelle intensité le traverse ?`, unite: 'A', bon: I, aide: '$I = \\frac{P}{U}$.', explique: `$I = \\frac{${n(230 * I)}}{230} = ${I}$ A.` }; },
    h => { const a = h.un([['un four', 2500], ['un lave-linge', 2200], ['une bouilloire', 2000]]), b = h.un([['un radiateur', 1500], ['un grille-pain', 900], ['un fer à repasser', 2400]]), s = a[1] + b[1], ok = s <= 3680; return { type: 'choix', q: `On branche ${a[0]} (${n(a[1])} W) et ${b[0]} (${n(b[1])} W) sur une multiprise limitée à 3 680 W. Est-ce sans danger ?`, choix: [ok ? 'Oui' : 'Non', ok ? 'Non' : 'Oui'], bon: 0, aide: 'Additionne les puissances.', explique: `$${n(a[1])} + ${n(b[1])} = ${n(s)}$ W : ${ok ? 'en dessous de la limite.' : 'c’est au-dessus de la limite, les fils chaufferaient.'}` }; },
    { type: 'choix', q: 'Une lampe porte « 12 V, 24 W ». Quelle intensité la traverse quand elle brille normalement ?', choix: ['2 A', '0,5 A', '288 A', '12 A'], bon: 0, aide: 'Divise la puissance par la tension.', explique: '$I = \\frac{24}{12} = 2$ A.' },
    h => { const R = h.un([10, 20, 50]), I = h.un([2, 3]); return { type: 'saisie', q: `Une résistance de ${R} Ω est traversée par ${I} A. Quelle puissance reçoit-elle ?`, unite: 'W', bon: R * I * I, aide: 'Trouve d’abord U avec la loi d’Ohm.', explique: `$U = ${R} \\times ${I} = ${R * I}$ V, puis $P = ${R * I} \\times ${I} = ${R * I * I}$ W.` }; },
  ],
};
