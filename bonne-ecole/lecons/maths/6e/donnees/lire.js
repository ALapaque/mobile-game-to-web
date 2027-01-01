import { tableau } from '../../../../js/schemas.js';
import { barres, secteurs, repere } from '../../_outils.js';
const sport = [['Foot', 9], ['Judo', 4], ['Danse', 6], ['Tennis', 5]];
const temp = [[8, 4], [10, 8], [12, 13], [14, 15], [16, 14], [18, 9]];
const ligne = t => v => { for (let i = 1; i < t.length; i++) if (v <= t[i][0]) { const [a, b] = [t[i - 1], t[i]]; return a[1] + (b[1] - a[1]) * (v - a[0]) / (b[0] - a[0]); } return NaN; };
const courbe = repere({ x: [8, 18], y: [0, 16], px: 2, py: 4, h: 210, courbes: [[ligne(temp), 'rouge']], points: temp.map(([x, y]) => [x, y]), nx: 'heure', ny: '°C' }, 'La température de 8 h à 18 h : 4, 8, 13, 15, 14, 9 degrés');
const lieu = tableau([['', 'Cantine', 'Maison'], ['6eA', '18', '7'], ['6eB', '15', '11']]);
export default {
  but: 'Lire, compléter et comparer des tableaux, des diagrammes et des courbes.',
  tuto: [
    { t: 'Le tableau à double entrée', texte: 'On croise une **ligne** et une **colonne**. 18 élèves de 6eA mangent à la cantine.\n\nOn peut ajouter des **totaux** : en 6eA, $18 + 7 = 25$ élèves.', schema: lieu,
      dit: 'Voici un tableau à double entrée. Pour le lire, on croise une ligne et une colonne, comme à la bataille navale. Ligne sixième A, colonne cantine : dix-huit élèves. On peut aussi ajouter les nombres d’une ligne pour avoir un total.' },
    { t: 'Le diagramme en barres', texte: 'La **hauteur** de chaque barre donne le nombre. On lit sur l’axe de gauche.\n\nAvant de lire, on regarde de combien en combien avance l’axe : ici, de 2 en 2.', schema: barres(sport, 2, 'Foot 9, judo 4, danse 6, tennis 5', { titre: 'élèves' }),
      dit: 'Dans un diagramme en barres, c’est la hauteur qui parle. Plus la barre est haute, plus le nombre est grand. Un réflexe : regarde d’abord l’axe de gauche. Ici, il avance de deux en deux. La barre du foot monte entre huit et dix : neuf élèves.' },
    { t: 'Le diagramme circulaire', texte: 'Le disque entier représente **tout le monde**, soit 100 %. Plus la part est grande, plus c’est fréquent.\n\nUn demi-disque, c’est 50 % ; un quart, c’est 25 %.', schema: secteurs([['À pied', 50], ['En bus', 25], ['À vélo', 15], ['En voiture', 10]], 'À pied 50 %, en bus 25 %, à vélo 15 %, en voiture 10 %'),
      dit: 'Le diagramme circulaire ressemble à une pizza. La pizza entière, c’est tout le monde. Une moitié, c’est cinquante pour cent. Un quart, vingt-cinq pour cent. Il montre très bien les proportions, mais pas les nombres d’élèves.' },
    { t: 'La courbe', texte: 'Une courbe montre une **évolution**, souvent dans le temps. À 12 h, on monte jusqu’à la courbe, puis on va à gauche : 13 °C.\n\nLa courbe monte, puis redescend : il a fait le plus chaud à 14 h.', schema: courbe,
      dit: 'Une courbe raconte une histoire : celle d’une grandeur qui change. Pour lire la température à midi, pars de douze sur l’axe du bas, monte jusqu’à la courbe, puis va vers la gauche. Tu lis treize degrés. Et le point le plus haut, c’est le moment le plus chaud.' },
    { t: 'Garder l’œil critique', texte: 'Un graphique peut **tromper**. Si l’axe ne commence pas à 0, une petite différence paraît énorme.\n\nPose-toi toujours trois questions : que compte-t-on ? De combien avance l’axe ? Commence-t-il à 0 ?', schema: tableau([['Je veux montrer…', 'Je choisis…'], ['des nombres à comparer', 'des barres'], ['des parts d’un tout', 'un diagramme circulaire'], ['une évolution', 'une courbe']]),
      dit: 'Un dernier conseil : garde l’œil critique. Un graphique peut tromper, sans mentir ! Si l’axe ne commence pas à zéro, une toute petite différence a l’air énorme. Alors demande-toi toujours ce que l’on compte, et comment avance l’axe.' },
  ],
  retenir: ['Dans un tableau, on **croise** la ligne et la colonne.', 'Avant de lire un graphique, on regarde **de combien avance l’axe** et s’il commence à 0.', 'Barres : comparer. Circulaire : voir des parts. Courbe : suivre une évolution.'],
  exos: [
    { type: 'saisie', q: 'Combien d’élèves font de la danse ?', schema: barres(sport, 2, 'Diagramme en barres des sports', { titre: 'élèves' }), unite: 'élèves', bon: 6, aide: 'Suis le haut de la barre vers la gauche.', explique: 'La barre « Danse » s’arrête exactement à 6.' },
    { type: 'saisie', q: 'Combien d’élèves de **6eB** ne mangent pas à la cantine ?', schema: lieu, unite: 'élèves', bon: 11, aide: 'Ligne 6eB, colonne Maison.', explique: 'À la croisée de la ligne 6eB et de la colonne Maison, on lit 11.' },
    { type: 'choix', q: 'À quelle heure a-t-il fait le plus chaud ?', schema: courbe, choix: ['14 h', '12 h', '16 h', '18 h'], bon: 0, aide: 'Cherche le point le plus haut, puis descends.', explique: 'Le point le plus haut est au-dessus de 14 h : 15 °C.' },
    { type: 'choix', q: 'Un diagramme circulaire montre qu’un quart des 28 élèves viennent en bus. Combien sont-ils ?', choix: ['7', '25', '4', '14'], bon: 0, aide: 'Le quart de 28.', explique: '28 ÷ 4 = 7 élèves. 25, c’est le pourcentage, pas le nombre d’élèves.' },
    { type: 'saisie', q: 'Combien d’élèves **en tout** ont répondu à cette enquête, si chacun a choisi un seul sport ?', schema: barres(sport, 2, 'Diagramme en barres des sports', { titre: 'élèves' }), unite: 'élèves', bon: 24, aide: 'Lis les quatre barres, puis ajoute.', explique: '9 + 4 + 6 + 5 = 24.' },
    { type: 'saisie', q: 'De combien de degrés la température a-t-elle augmenté entre 8 h et 14 h ?', schema: courbe, unite: '°C', bon: 11, aide: 'Lis la température à 8 h, puis à 14 h.', explique: 'À 8 h : 4 °C. À 14 h : 15 °C. 15 − 4 = 11 °C.' },
    { type: 'choix', q: 'Tu mesures la taille d’un plant de haricot chaque jour. Quel graphique choisir ?', choix: ['Une courbe', 'Un diagramme circulaire', 'Un tableau à double entrée'], bon: 0, aide: 'Que veux-tu montrer : des parts, ou une évolution ?', explique: 'La taille change avec le temps : une courbe montre l’évolution.' },
    { type: 'choix', q: 'Une publicité compare deux yaourts. L’axe commence à 90 : la barre A monte à 92, la barre B à 96, et B semble trois fois plus haute. Qu’en penses-tu ?', choix: ['C’est trompeur : 96 et 92 sont très proches', 'B est trois fois meilleur', 'Le diagramme est faux'], bon: 0, aide: 'Et si l’axe commençait à 0 ?', explique: 'Avec un axe qui part de 0, les deux barres auraient presque la même hauteur.' },
    { type: 'choix', q: 'Dans quelle classe la **proportion** d’élèves à la cantine est-elle la plus grande ?', schema: lieu, choix: ['6eA', '6eB', 'C’est pareil'], bon: 0, aide: 'Calcule d’abord le total de chaque classe.', explique: '6eA : 18 sur 25, soit 72 %. 6eB : 15 sur 26, un peu moins de 60 %.' },
  ],
};
