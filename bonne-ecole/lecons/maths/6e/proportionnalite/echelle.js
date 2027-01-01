import { tableau } from '../../../../js/schemas.js';
import { fig, L, T, Q, n, arr } from '../../_outils.js';
const carte = (d, e) => fig(320, 150, ['<path class="trait" style="fill:#e6f3dc;stroke:#b9ccd8" d="M10 10H310V140H10Z"/><path style="fill:none;stroke:#9fd4e6;stroke-width:12" d="M10 110C80 60 150 150 310 70"/>', L(70, 50, 240, 110, 'rouge tirets'), Q(70, 50, 'École'), Q(240, 110, 'Plage', 6, 24), T(170, 66, d, 'rouge'), T(300, 32, e, '', 'end')], `Une carte à l’échelle ${e}, deux lieux distants de ${d}`);
export default {
  but: 'Passer d’un plan à la réalité grâce à l’échelle.',
  tuto: [
    { t: 'Le monde en petit', texte: 'Sur un plan, tout est réduit **de la même façon**. Les longueurs du plan sont **proportionnelles** aux longueurs réelles.\n\nÀ l’échelle 1/100, **1 cm** sur le plan représente **100 cm** en vrai, donc 1 m.', schema: tableau([['Sur le plan', 'En vrai'], ['1 cm', '100 cm = 1 m'], ['3 cm', '3 m'], ['4,5 cm', '4,5 m']]),
      dit: 'Un plan, c’est le monde en petit. Toutes les longueurs sont réduites de la même façon : c’est donc de la proportionnalité. À l’échelle un centième, un centimètre sur le plan représente cent centimètres en vrai, c’est-à-dire un mètre.' },
    { t: 'Lire une échelle', texte: '1/25 000 se lit : 1 cm sur la carte représente **25 000 cm** en vrai.\n\n$25\\,000$ cm = 250 m. Voilà qui est plus parlant !', schema: tableau([['Échelle', '1 cm représente'], ['1/100', '1 m (une maison)'], ['1/25 000', '250 m (une randonnée)'], ['1/100 000', '1 km (une région)'], ['1/1 000 000', '10 km (la France)']]),
      dit: 'Sur une carte de randonnée, tu lis : un sur vingt-cinq mille. Cela veut dire qu’un centimètre représente vingt-cinq mille centimètres. C’est peu parlant ? Convertis : deux cent cinquante mètres. Maintenant, tu sais combien tu vas marcher.' },
    { t: 'De la carte au terrain', texte: 'Sur la carte au 1/25 000, l’école et la plage sont à 6 cm.\n\n1 cm représente 250 m, donc 6 cm représentent $6 \\times 250 = 1\\,500$ m, soit ==1,5 km==.', schema: carte('6 cm', '1/25 000'),
      dit: 'Sur la carte, il y a six centimètres entre l’école et la plage. Chaque centimètre représente deux cent cinquante mètres. Je multiplie : six fois deux cent cinquante, mille cinq cents mètres. Un kilomètre et demi !' },
    { t: 'Du terrain à la carte', texte: 'Dans l’autre sens, on **divise**. Une chambre de 4 m de long, au 1/50 :\n\n4 m = 400 cm, et $400 \\div 50 = 8$ cm sur le plan.',
      dit: 'Et dans l’autre sens ? Tu veux dessiner ta chambre, longue de quatre mètres, à l’échelle un cinquantième. Convertis d’abord en centimètres : quatre cents. Puis divise par cinquante : huit centimètres sur ton plan.' },
    { t: 'L’agrandissement', texte: 'Une échelle peut aussi **agrandir**. Pour dessiner une fourmi de 4 mm à l’échelle 10, on multiplie par 10 : 40 mm.\n\nUne échelle plus petite que 1 réduit ; plus grande que 1, elle agrandit.',
      dit: 'Une échelle peut aussi agrandir. Pour bien voir une fourmi de quatre millimètres, on la dessine dix fois plus grande : quarante millimètres. C’est toujours la même idée : on multiplie toutes les longueurs par le même nombre.' },
  ],
  retenir: ['Échelle 1/200 : **1 cm** sur le plan représente **200 cm** en vrai.', 'Du plan au réel, on **multiplie**. Du réel au plan, on **divise**.', 'On met les deux longueurs **dans la même unité** avant de calculer.'],
  exos: [
    { type: 'paires', q: 'Que représente 1 cm à chaque échelle ?', paires: [['1/100', '1 m'], ['1/1 000', '10 m'], ['1/25 000', '250 m'], ['1/100 000', '1 km']], aide: 'Convertis les centimètres en mètres : divise par 100.', explique: '100 cm = 1 m ; 1 000 cm = 10 m ; 25 000 cm = 250 m ; 100 000 cm = 1 000 m.' },
    h => { const d = h.entier(2, 9); return { type: 'saisie', q: `Sur un plan à l’échelle 1/100, un mur mesure ${d} cm. Combien de **mètres** mesure-t-il en vrai ?`, unite: 'm', bon: d, aide: '1 cm représente 1 m.', explique: `${d} × 100 = ${n(d * 100)} cm, soit ${d} m.` }; },
    h => { const d = h.entier(3, 9); return { type: 'saisie', q: 'Quelle est la distance réelle, en **mètres** ?', schema: carte(d + ' cm', '1/10 000'), unite: 'm', bon: d * 100, aide: '1 cm représente 10 000 cm, soit 100 m.', explique: `${d} × 100 = ${d * 100} m.` }; },
    { type: 'choix', q: 'Quelle carte montre le plus de **détails** ?', choix: ['1/10 000', '1/100 000', '1/1 000 000'], bon: 0, aide: 'Sur laquelle 1 cm représente-t-il la plus petite distance ?', explique: 'Au 1/10 000, 1 cm représente seulement 100 m : les rues y sont bien visibles.' },
    h => { const d = h.entier(2, 9), e = h.un([50, 20]); return { type: 'saisie', q: `Une pièce mesure ${d} m de long. Combien de **centimètres** mesure-t-elle sur un plan à l’échelle 1/${e} ?`, unite: 'cm', bon: arr(d * 100 / e), aide: 'Convertis d’abord en centimètres.', explique: `${d} m = ${d * 100} cm, et ${d * 100} ÷ ${e} = ${n(d * 100 / e)} cm.` }; },
    { type: 'choix', q: 'Sur un plan, 5 cm représentent 10 m. Quelle est l’échelle ?', choix: ['1/200', '1/2', '1/20', '1/2 000'], bon: 0, aide: 'Combien de centimètres réels pour **1 cm** ?', explique: '10 m = 1 000 cm pour 5 cm, donc 200 cm pour 1 cm : 1/200.' },
    { type: 'saisie', q: 'Une maquette de voiture est à l’échelle 1/18. Elle mesure 25 cm. Combien de **mètres** mesure la vraie voiture ?', unite: 'm', bon: 4.5, aide: 'Multiplie, puis convertis.', explique: '25 × 18 = 450 cm, soit 4,5 m.' },
    { type: 'saisie', q: 'Une puce de 3 mm est dessinée à l’échelle 20. Combien de **centimètres** mesure-t-elle sur le dessin ?', unite: 'cm', bon: 6, aide: 'Ici, on agrandit.', explique: '3 × 20 = 60 mm, soit 6 cm.' },
  ],
};
