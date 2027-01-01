import { tableau } from '../../../../js/schemas.js';
import { n } from '../../_outils.js';
export default {
  but: 'Convertir une vitesse et une durée sans se tromper.',
  tuto: [
    { t: 'Le sprinteur et le scooter', texte: 'Un sprinteur court à 10 m/s. Un scooter roule à 30 km/h. Qui gagne ?\n\nImpossible à dire tout de suite : les **unités sont différentes**. Il faut convertir.',
      dit: 'Un sprinteur court à dix mètres par seconde. Un scooter roule à trente kilomètres par heure. Qui gagne ? On ne peut pas comparer tout de suite, car les unités sont différentes. Il faut d’abord convertir.' },
    { t: 'Le raisonnement', texte: '10 m/s, c’est 10 m en 1 s.\n\nDans une heure, il y a **3 600 secondes**. Donc en 1 h : $10 \\times 3600 = 36000 \\text{ m}$, soit 36 km.\n\n==10 m/s = 36 km/h== : le sprinteur gagne !',
      dit: 'Dix mètres en une seconde. Combien en une heure ? Il y a trois mille six cents secondes dans une heure. Donc dix fois trois mille six cents : trente-six mille mètres. C’est trente-six kilomètres. Dix mètres par seconde, c’est donc trente-six kilomètres par heure. Le sprinteur bat le scooter !' },
    { t: 'Le raccourci', texte: 'De **m/s** vers **km/h** : on **multiplie par 3,6**.\n\nDe **km/h** vers **m/s** : on **divise par 3,6**.',
      schema: tableau([['m/s', 'km/h'], ['1', '3,6'], ['5', '18'], ['10', '36'], ['25', '90']]),
      dit: 'Voici le raccourci. De mètres par seconde vers kilomètres par heure, on multiplie par trois virgule six. Dans l’autre sens, on divise par trois virgule six. Un truc pour ne pas se tromper : en kilomètres par heure, le nombre est toujours le plus grand.' },
    { t: 'Les durées', texte: '1 h = 60 min = 3 600 s.\n\n2 h 30 min = **2,5 h** (et pas 2,30 h !)\n\n45 min = $\\frac{45}{60} = 0,75 \\text{ h}$',
      dit: 'Attention aux durées. Deux heures trente, c’est deux heures et demie, donc deux virgule cinq heures. Pas deux virgule trente ! Pour passer des minutes aux heures, on divise par soixante. Quarante-cinq minutes divisées par soixante : zéro virgule soixante-quinze heure.' },
    { t: 'Un exemple complet', texte: 'Un cycliste fait 9 km en 30 min. Vitesse en km/h ?\n\n30 min = 0,5 h\n\n$v = \\frac{d}{t} = \\frac{9}{0,5} = 18 \\text{ km/h}$\n\nEn m/s : $\\frac{18}{3,6} = 5 \\text{ m/s}$',
      dit: 'Un exemple complet. Un cycliste fait neuf kilomètres en trente minutes. Je convertis d’abord : trente minutes, c’est zéro virgule cinq heure. Neuf divisé par zéro virgule cinq, égale dix-huit kilomètres par heure. Et en mètres par seconde ? Dix-huit divisé par trois virgule six, égale cinq. À toi !' },
  ],
  retenir: ['m/s → km/h : **× 3,6**. km/h → m/s : **÷ 3,6**.', '1 h = 60 min = **3 600 s**.', '30 min = 0,5 h ; 15 min = 0,25 h ; 45 min = 0,75 h.'],
  exos: [
    { type: 'paires', q: 'Relie les durées égales.', paires: [['1 h 30 min', '1,5 h'], ['15 min', '0,25 h'], ['45 min', '0,75 h'], ['1 h', '3 600 s']], aide: 'Divise les minutes par 60.', explique: '30 min = 0,5 h, 15 min = 0,25 h, 45 min = 0,75 h.' },
    h => { const v = h.un([5, 10, 15, 20, 25, 30]); return { type: 'saisie', q: `Convertis ${v} m/s en km/h.`, unite: 'km/h', bon: n(v * 3.6), aide: 'Le nombre doit être plus grand : multiplie par 3,6.', explique: `$${v} \\times 3,6 = ${n(v * 3.6)}$ km/h.` }; },
    h => { const v = h.un([18, 36, 54, 72, 90, 108]); return { type: 'saisie', q: `Convertis ${v} km/h en m/s.`, unite: 'm/s', bon: n(v / 3.6), aide: 'Le nombre doit être plus petit : divise par 3,6.', explique: `$\\frac{${v}}{3,6} = ${n(v / 3.6)}$ m/s.` }; },
    { type: 'choix', q: 'Laquelle de ces vitesses est la plus grande ?', choix: ['20 m/s', '50 km/h', '15 m/s', '60 km/h'], bon: 0, aide: 'Convertis tout en km/h.', explique: '20 m/s = 72 km/h et 15 m/s = 54 km/h. La plus grande est 20 m/s.' },
    h => { const m = h.un([6, 12, 30, 15]), v = h.un([20, 40, 60]); return { type: 'saisie', q: `Un véhicule parcourt ${n(v * m / 60)} km en ${m} min. Calcule sa vitesse en km/h.`, unite: 'km/h', bon: v, aide: `Convertis : ${m} min = ${n(m / 60)} h.`, explique: `${m} min = ${n(m / 60)} h, donc $v = \\frac{${n(v * m / 60)}}{${n(m / 60)}} = ${v}$ km/h.` }; },
    { type: 'choix', q: 'Un élève écrit : « 2 h 15 min = 2,15 h ». Que vaut vraiment 2 h 15 min ?', choix: ['2,25 h', '2,15 h', '2,5 h', '2,75 h'], bon: 0, aide: '15 min, quelle part d’une heure ?', explique: '15 min est un quart d’heure : 0,25 h. Donc 2 h 15 min = 2,25 h.' },
    h => { const t = h.un([10, 20, 50]), d = h.un([50, 100, 200]); return { type: 'saisie', q: `Une coureuse fait ${d} m en ${t} s. Quelle est sa vitesse **en km/h** ?`, unite: 'km/h', bon: n(d / t * 3.6), aide: 'Calcule d’abord en m/s.', explique: `$v = \\frac{${d}}{${t}} = ${n(d / t)}$ m/s. Puis $${n(d / t)} \\times 3,6 = ${n(d / t * 3.6)}$ km/h.` }; },
    { type: 'choix', q: 'La vitesse est limitée à 50 km/h en ville. Une voiture y roule à 15 m/s. Est-elle en règle ?', choix: ['Non, elle roule à 54 km/h', 'Oui, 15 est plus petit que 50', 'Oui, elle roule à 42 km/h', 'Non, elle roule à 150 km/h'], bon: 0, aide: 'Convertis 15 m/s en km/h.', explique: '$15 \\times 3,6 = 54$ km/h : elle dépasse la limite.' },
  ],
};
