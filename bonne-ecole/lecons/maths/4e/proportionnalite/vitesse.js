import { tableau } from '../../../../js/schemas.js';
import { n, arr, repere } from '../../_outils.js';
export default {
  but: 'Calculer une vitesse moyenne, une distance ou une durée.',
  tuto: [
    { t: 'La vitesse moyenne', texte: 'Un train fait 450 km en 3 heures. En moyenne, il fait\n\n$450 \\div 3 = 150$ km en **1 heure**.\n\nSa vitesse moyenne est 150 km/h.',
      dit: 'Un train parcourt quatre cent cinquante kilomètres en trois heures. En une heure, il en fait donc trois fois moins : cent cinquante. C’est sa vitesse moyenne. Moyenne, parce qu’il a pu ralentir puis accélérer.' },
    { t: 'Une formule, trois usages', texte: '$v = \\frac{d}{t}$, donc $d = v \\times t$ et $t = \\frac{d}{v}$.\n\nL’unité t’aide : des km/h, ce sont des kilomètres **divisés** par des heures.', schema: tableau([['On cherche', 'Calcul'], ['la vitesse', '$d \\div t$'], ['la distance', '$v \\times t$'], ['la durée', '$d \\div v$']]),
      dit: 'Vitesse égale distance divisée par temps. Avec cette égalité, tu retrouves aussi la distance, et la durée. Si tu hésites, lis l’unité à voix haute : kilomètres par heure. Des kilomètres, divisés par des heures !' },
    { t: 'Le piège des minutes', texte: '1 h 30 min, ce n’est **pas** 1,30 h. C’est **1,5 h**, car 30 minutes sont une demi-heure.\n\nOn divise les minutes par 60 : $\\frac{45}{60} = 0,75$.', schema: tableau([['Minutes', 'Heures'], ['6', '0,1'], ['15', '0,25'], ['30', '0,5'], ['45', '0,75']]),
      dit: 'Voici l’erreur la plus fréquente. Une heure trente, ce n’est pas un virgule trente. Il y a soixante minutes dans une heure, pas cent. Trente minutes, c’est une demi-heure, donc un virgule cinq. Divise toujours les minutes par soixante.' },
    { t: 'Changer d’unité', texte: '$1$ m/s, c’est 3 600 m en une heure, soit **3,6 km/h**.\n\n- De m/s à km/h : $\\times 3,6$.\n- De km/h à m/s : $\\div 3,6$.\n\nUsain Bolt : 10,4 m/s, soit environ 37 km/h.',
      dit: 'Un mètre par seconde, cela paraît peu. Mais en une heure, il y a trois mille six cents secondes, donc trois kilomètres virgule six. Pour passer en kilomètres par heure, multiplie par trois virgule six. Dans l’autre sens, divise.' },
    { t: 'Une moyenne piégée', texte: 'Aller à 20 km/h sur 20 km, retour à 10 km/h. Vitesse moyenne ? Pas 15 !\n\nDistance totale : 40 km. Durée totale : 1 h + 2 h = 3 h.\n\n$40 \\div 3 \\approx 13,3$ km/h',
      dit: 'Aller à vingt, retour à dix. La moyenne, c’est quinze ? Non ! On passe plus de temps à rouler lentement. Prends toujours la distance totale, et divise par la durée totale. Ici, environ treize virgule trois.' },
  ],
  retenir: ['$v = \\frac{d}{t}$, $d = v \\times t$, $t = \\frac{d}{v}$', '30 min = **0,5 h**, 15 min = **0,25 h**.', '1 m/s = **3,6 km/h**.'],
  exos: [
    h => { const t = h.entier(2, 5), v = h.entier(4, 12) * 10; return { type: 'saisie', q: `Une voiture parcourt ${n(v * t)} km en ${t} heures. Quelle est sa vitesse moyenne ?`, unite: 'km/h', bon: v, aide: 'Combien de kilomètres en une seule heure ?', explique: `${n(v * t)} ÷ ${t} = ${v} km/h.` }; },
    { type: 'paires', q: 'Relie les durées égales.', paires: [['1 h 30 min', '1,5 h'], ['1 h 15 min', '1,25 h'], ['1 h 45 min', '1,75 h'], ['1 h 12 min', '1,2 h'], ['1 h 6 min', '1,1 h']], aide: 'Divise les minutes par 60.', explique: '6 minutes font 0,1 heure, donc 12 minutes font 0,2 heure.' },
    h => { const v = h.entier(3, 12) * 4, [t, d] = h.un([['30 minutes', .5], ['15 minutes', .25], ['1 h 30 min', 1.5], ['45 minutes', .75]]); return { type: 'saisie', q: `À vélo, on roule à ${v} km/h pendant ${t}. Quelle distance parcourt-on ?`, unite: 'km', bon: v * d, aide: `${t} = ${n(d)} h`, explique: `${v} × ${n(d)} = ${n(v * d)} km.` }; },
    h => { const v = h.un([40, 50, 60, 80]), t = h.entier(2, 6); return { type: 'saisie', q: `Combien d’heures faut-il pour faire ${v * t} km à ${v} km/h ?`, unite: 'h', bon: t, aide: 'Distance divisée par vitesse.', explique: `${v * t} ÷ ${v} = ${t} h.` }; },
    h => { const v = h.entier(2, 9) * 5; return { type: 'saisie', q: `Un objet avance à ${v} m/s. Cela fait combien de km/h ?`, unite: 'km/h', bon: arr(v * 3.6), aide: 'Multiplie par 3,6.', explique: `${v} × 3,6 = ${n(v * 3.6)} km/h.` }; },
    { type: 'saisie', q: 'Le graphique montre une randonnée. Quelle a été la vitesse moyenne pendant les **2 premières heures** ?', schema: repere({ x: [0, 5], y: [0, 16], py: 2, courbes: [[x => x < 2 ? 5 * x : x < 3 ? 10 : 10 + 2 * (x - 3), 'bleu']], nx: 'heures', ny: 'km', h: 250 }, 'De 0 à 2 heures : on atteint 10 km. Puis un plat d’une heure. Puis 14 km à 5 heures'), unite: 'km/h', bon: 5, aide: 'Quelle distance est faite à 2 heures ?', explique: '10 km en 2 h : 5 km/h. Ensuite, le plat montre une pause d’une heure.' },
    { type: 'choix', q: 'Un élève écrit : « 2 h 30 min = 2,30 h ». Combien cela fait-il vraiment ?', choix: ['2,5 h', '2,3 h', '2,6 h', '23 h'], bon: 0, aide: '30 minutes, c’est quelle part d’une heure ?', explique: '30 ÷ 60 = 0,5. Et 2,30 h voudrait dire 2 h 18 min.' },
    { type: 'saisie', q: 'Nina fait 12 km en 1 h à l’aller, puis les mêmes 12 km en 2 h au retour. Quelle est sa vitesse moyenne sur **tout le trajet** ?', unite: 'km/h', bon: 8, aide: 'Distance totale, durée totale.', explique: '24 km en 3 h : 8 km/h. Ce n’est pas la moyenne de 12 et 6.' },
    { type: 'saisie', q: 'Le tonnerre s’entend 6 secondes après l’éclair. Le son avance à 340 m/s. À quelle distance est l’orage ?', unite: 'm', bon: 2040, aide: 'Distance = vitesse × temps.', explique: '340 × 6 = 2 040 m, environ 2 km.' },
  ],
};
