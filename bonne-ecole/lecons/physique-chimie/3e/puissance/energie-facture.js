import { n } from '../../_outils.js';
export default {
  but: 'Calculer une énergie avec E = P × t, en joules et en kilowattheures.',
  tuto: [
    { t: 'Puissance ou énergie ?', texte: 'Un sèche-cheveux puissant, utilisé 5 minutes, peut consommer **moins** qu’une petite box internet allumée toute l’année.\n\nL’énergie dépend de la **puissance** et de la **durée**.',
      dit: 'Un sèche-cheveux est très puissant, mais tu l’utilises cinq minutes. La box internet est peu puissante, mais elle reste allumée toute l’année. À la fin, c’est peut-être elle qui consomme le plus ! L’énergie dépend de la puissance, et de la durée.' },
    { t: 'La relation', texte: '$E = P \\times t$\n\nP en **watts** et t en **secondes** : E en **joules** (J).\n\nP en **kilowatts** et t en **heures** : E en **kilowattheures** (kWh).',
      dit: 'L’énergie est égale à la puissance, multipliée par la durée. Avec des watts et des secondes, on trouve des joules. Avec des kilowatts et des heures, on trouve des kilowattheures. C’est l’unité de ta facture d’électricité.' },
    { t: 'Deux calculs', texte: 'Une lampe de 10 W pendant 1 min :\n\n$E = 10 \\times 60 = 600 \\text{ J}$\n\nUn radiateur de 2 kW pendant 3 h :\n\n$E = 2 \\times 3 = 6 \\text{ kWh}$',
      dit: 'Une lampe de dix watts allumée une minute, c’est-à-dire soixante secondes : six cents joules. Un radiateur de deux kilowatts pendant trois heures : six kilowattheures. Choisis l’unité selon la question.' },
    { t: 'D’une unité à l’autre', texte: '1 kWh, c’est 1 000 W pendant 3 600 s :\n\n$1000 \\times 3600 = 3 600 000 \\text{ J}$\n\n==1 kWh = 3 600 000 J==',
      dit: 'Un kilowattheure, combien cela fait-il de joules ? Mille watts pendant trois mille six cents secondes : trois millions six cent mille joules. Le joule est donc bien trop petit pour une facture !' },
    { t: 'La facture', texte: 'Prix = énergie (kWh) × prix du kWh.\n\nAvec un kWh à 0,20 €, le radiateur précédent coûte $6 \\times 0,20 = 1,20$ €.\n\nLes **veilles** (télé, box, chargeurs) comptent aussi : elles durent 24 h sur 24.',
      dit: 'Pour trouver le prix, on multiplie l’énergie en kilowattheures par le prix d’un kilowattheure. Imaginons vingt centimes. Six kilowattheures coûtent un euro vingt. Et n’oublie pas les appareils en veille : ils consomment peu, mais jour et nuit. À toi de faire les comptes !' },
  ],
  retenir: ['$E = P \\times t$', 'W et **s** donnent des **joules**. kW et **h** donnent des **kWh**.', '1 kWh = 3 600 000 J.'],
  exos: [
    h => { const P = h.un([10, 60, 100]), t = h.un([20, 30, 60]); return { type: 'saisie', q: `Une lampe de ${P} W reste allumée ${t} s. Calcule l’énergie convertie.`, unite: 'J', bon: P * t, aide: 'Watts × secondes = joules.', explique: `$E = ${P} \\times ${t} = ${n(P * t)}$ J.` }; },
    h => { const P = h.un([1.5, 2, 2.5]), t = h.un([2, 4, 6]); return { type: 'saisie', q: `Un radiateur de ${n(P)} kW fonctionne ${t} h. Calcule l’énergie en kWh.`, unite: 'kWh', bon: n(P * t), aide: 'Kilowatts × heures = kilowattheures.', explique: `$E = ${n(P)} \\times ${t} = ${n(P * t)}$ kWh.` }; },
    { type: 'choix', q: 'Le kilowattheure est une unité :', choix: ['d’énergie', 'de puissance', 'de durée', 'de tension'], bon: 0, aide: 'Une puissance multipliée par une durée...', explique: 'kW × h : c’est une énergie, comme le joule.' },
    h => { const P = h.un([100, 200, 500, 800]), t = h.un([2, 5, 10]); return { type: 'saisie', q: `Un appareil de ${P} **W** fonctionne ${t} h. Calcule l’énergie en kWh.`, unite: 'kWh', bon: n(P * t / 1000), aide: `Convertis : ${P} W = ${n(P / 1000)} kW.`, explique: `$E = ${n(P / 1000)} \\times ${t} = ${n(P * t / 1000)}$ kWh.` }; },
    h => { const P = h.un([1000, 1500, 2000]), m = h.un([1, 2, 5]); return { type: 'saisie', q: `Une bouilloire de ${n(P)} W fonctionne ${m} min. Calcule l’énergie en joules.`, unite: 'J', bon: P * m * 60, aide: `${m} min = ${m * 60} s.`, explique: `$E = ${n(P)} \\times ${m * 60} = ${n(P * m * 60)}$ J.` }; },
    h => { const e = h.un([5, 12, 30, 50]), p = h.un([0.2, 0.25]); return { type: 'saisie', q: `Le kWh coûte ${n(p).padEnd(4, '0')} €. Combien coûtent ${e} kWh ?`, unite: '€', bon: n(e * p), aide: 'Énergie × prix du kWh.', explique: `$${e} \\times ${n(p).padEnd(4, '0')} = ${n(e * p)}$ €.` }; },
    { type: 'choix', q: 'Qui consomme le plus en un an ?', choix: ['Une box de 10 W allumée tout le temps : 87,6 kWh', 'Un sèche-cheveux de 2 kW, 20 h par an : 40 kWh', 'Une télé de 100 W, 300 h par an : 30 kWh'], bon: 0, aide: 'Un an, c’est 8 760 heures.', explique: 'Box : $0,01 \\times 8760 = 87,6$ kWh. La durée compte autant que la puissance.' },
    { type: 'choix', q: 'Un téléphone stocke 0,015 kWh dans sa batterie. En joules, cela fait :', choix: ['54 000 J', '15 J', '240 000 000 J', '0,9 J'], bon: 0, aide: 'Multiplie par 3 600 000.', explique: '$0,015 \\times 3 600 000 = 54 000$ J.' },
    h => { const P = h.un([2, 1.5]), h1 = h.un([4, 6]), j = h.un([30, 20]); return { type: 'saisie', q: `Un radiateur de ${n(P)} kW fonctionne ${h1} h par jour pendant ${j} jours. Le kWh coûte 0,20 €. Quel est le coût ?`, unite: '€', bon: n(P * h1 * j * .2), aide: 'Durée totale, puis énergie, puis prix.', explique: `Durée : $${h1} \\times ${j} = ${h1 * j}$ h. Énergie : $${n(P)} \\times ${h1 * j} = ${n(P * h1 * j)}$ kWh. Prix : $${n(P * h1 * j)} \\times 0,20 = ${n(P * h1 * j * .2)}$ €.` }; },
  ],
};
