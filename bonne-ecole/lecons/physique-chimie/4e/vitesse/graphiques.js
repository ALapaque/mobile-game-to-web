import { n, graphe } from '../../_outils.js';
const dt = (p, y = [0, 50, 10], x = [0, 5, 1]) => graphe({ x, y, nx: 'temps (h)', ny: 'distance (km)', courbes: [[p]], alt: 'Distance parcourue en fonction du temps : ' + p.map(([a, b]) => `${n(b)} km à ${n(a)} h`).join(', ') });
const vt = p => graphe({ x: [0, 10, 2], y: [0, 20, 5], nx: 'temps (s)', ny: 'vitesse (m/s)', courbes: [[p]], alt: 'Vitesse en fonction du temps : ' + p.map(([a, b]) => `${b} m/s à ${a} s`).join(', ') });
export default {
  but: 'Lire la distance, la vitesse et les pauses sur un graphique.',
  tuto: [
    { t: 'Le film du trajet', texte: 'Un graphique **distance-temps** raconte un trajet. Le temps se lit en bas, la distance parcourue sur le côté.\n\nIci : après 2 h, la randonneuse a fait 8 km.',
      schema: graphe({ x: [0, 4, 1], y: [0, 16, 4], nx: 'temps (h)', ny: 'distance (km)', courbes: [[[[0, 0], [4, 16]]]], points: [[2, 8, '']], alt: 'Une droite de 0 à 16 km en 4 h, avec un point à 2 h et 8 km' }),
      dit: 'Un graphique peut raconter un trajet, comme un film. En bas, le temps qui passe. Sur le côté, la distance parcourue. Pour lire, pars de deux heures en bas, monte jusqu’à la courbe, puis va vers la gauche : huit kilomètres.' },
    { t: 'La pente, c’est la vitesse', texte: '**Droite** qui passe par l’origine : la vitesse est **constante**.\n\nPlus la droite **monte vite**, plus la vitesse est grande. Un morceau **horizontal**, c’est une **pause**.',
      schema: dt([[0, 0], [2, 30], [3, 30], [5, 40]]),
      dit: 'Regarde ce trajet à vélo. D’abord, la droite monte vite : trente kilomètres en deux heures. Puis elle devient plate : le temps passe, mais la distance ne change pas. C’est une pause ! Ensuite, elle remonte, mais moins vite : le cycliste est fatigué.' },
    { t: 'Calculer sur le graphique', texte: 'Première partie : 30 km en 2 h.\n\n$v = \\frac{30}{2} = 15 \\text{ km/h}$\n\nDernière partie : de 30 à 40 km, entre 3 h et 5 h.\n\n$v = \\frac{40 - 30}{5 - 3} = \\frac{10}{2} = 5 \\text{ km/h}$',
      dit: 'Calculons les vitesses. Première partie : trente kilomètres en deux heures, donc quinze kilomètres par heure. Dernière partie : attention, on prend seulement ce qui a changé. De trente à quarante, cela fait dix kilomètres. De trois à cinq heures, cela fait deux heures. Dix divisé par deux, cinq kilomètres par heure.' },
    { t: 'Un autre graphique : vitesse-temps', texte: '==Lis toujours le nom de l’axe.== Ici, c’est la **vitesse** qui est sur le côté.\n\nElle monte : mouvement **accéléré**. Elle est plate : **uniforme**. Elle descend : **ralenti**.',
      schema: vt([[0, 0], [4, 15], [8, 15], [10, 0]]),
      dit: 'Attention au piège ! Sur ce graphique, l’axe vertical montre la vitesse, pas la distance. Quand la courbe monte, l’objet accélère. Quand elle est plate, il ne fait pas une pause : il roule à vitesse constante. Quand elle descend, il ralentit. Lis toujours le nom des axes ! À toi.' },
  ],
  retenir: ['Sur un graphique **distance-temps**, une droite montre une vitesse constante, et un plat montre une **pause**.', 'Plus la pente est forte, plus la vitesse est grande.', 'Sur un graphique **vitesse-temps**, un plat montre une vitesse **constante**.'],
  exos: [
    { type: 'saisie', q: 'Quelle distance a été parcourue au bout de 3 h ?', schema: dt([[0, 0], [5, 50]]), unite: 'km', bon: 30, aide: 'Pars de 3 h en bas et monte jusqu’à la droite.', explique: 'À 3 h, la droite est à 30 km.' },
    { type: 'saisie', q: 'Combien de temps la pause dure-t-elle ?', schema: dt([[0, 0], [1, 20], [3, 20], [5, 50]]), unite: 'h', bon: 2, aide: 'Cherche le morceau horizontal.', explique: 'Le plat va de 1 h à 3 h : $3 - 1 = 2$ h.' },
    h => { const v = h.un([10, 5, 8]), T = 4; return { type: 'saisie', q: 'Calcule la vitesse de ce cycliste.', schema: graphe({ x: [0, 4, 1], y: [0, v * 4, v], nx: 'temps (h)', ny: 'distance (km)', courbes: [[[[0, 0], [T, v * T]]]], alt: `Une droite de 0 à ${v * T} km en 4 h` }), unite: 'km/h', bon: v, aide: 'Choisis un point de la droite et divise.', explique: `En 4 h : ${4 * v} km. $v = \\frac{${4 * v}}{4} = ${v}$ km/h.` }; },
    { type: 'choix', q: 'Deux coureurs. La droite de Léa est plus raide que celle de Tom. Alors :', choix: ['Léa va plus vite', 'Tom va plus vite', 'ils vont à la même vitesse', 'Léa monte une côte'], bon: 0, aide: 'Pour la même durée, qui a fait plus de chemin ?', explique: 'Plus la droite est raide, plus la distance augmente vite. Le graphique ne montre pas le relief !' },
    { type: 'choix', q: 'Que fait la voiture entre 4 s et 8 s ?', schema: vt([[0, 0], [4, 10], [8, 10], [10, 0]]), choix: ['Elle roule à vitesse constante', 'Elle est à l’arrêt', 'Elle accélère', 'Elle freine'], bon: 0, aide: 'Lis le nom de l’axe vertical.', explique: 'C’est la vitesse qui est constante, à 10 m/s. La voiture avance toujours.' },
    { type: 'choix', q: 'Sur ce trajet, quand le cycliste est-il le plus rapide ?', schema: dt([[0, 0], [1, 10], [2, 40], [5, 50]]), choix: ['Entre 1 h et 2 h', 'Entre 0 h et 1 h', 'Entre 2 h et 5 h', 'Toujours pareil'], bon: 0, aide: 'Cherche la partie la plus raide.', explique: 'Entre 1 h et 2 h, il fait 30 km en 1 h : c’est la pente la plus forte.' },
    { type: 'saisie', q: 'Calcule la vitesse entre 2 h et 4 h.', schema: dt([[0, 0], [2, 10], [4, 50]]), unite: 'km/h', bon: 20, aide: 'Distance parcourue entre ces deux instants, divisée par la durée.', explique: '$v = \\frac{50 - 10}{4 - 2} = \\frac{40}{2} = 20$ km/h.' },
    { type: 'saisie', q: 'Calcule la vitesse moyenne sur tout le trajet, pause comprise.', schema: dt([[0, 0], [2, 30], [3, 30], [5, 50]]), unite: 'km/h', bon: 10, aide: 'Distance totale sur durée totale.', explique: '$v = \\frac{50}{5} = 10$ km/h.' },
    { type: 'paires', q: 'Sur un graphique **vitesse-temps**, relie.', paires: [['la courbe monte', 'accéléré'], ['la courbe est plate', 'uniforme'], ['la courbe descend', 'ralenti']], aide: 'L’axe vertical est la vitesse.', explique: 'La vitesse augmente, reste constante ou diminue.' },
  ],
};
