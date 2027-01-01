import { droite, tableau } from '../../../../js/schemas.js';
import { n } from '../../_outils.js';
export default {
  but: 'Utiliser des nombres négatifs, les placer sur une droite et les comparer.',
  tuto: [
    { t: 'En dessous de zéro', texte: 'Il fait 3 °C **au-dessous** de zéro : on écrit **−3 °C**.\n\nLes nombres **négatifs** s’écrivent avec un signe −. Les nombres **positifs** s’écrivent avec un signe +, ou sans signe.\n\n0 est à la fois positif et négatif.', schema: tableau([['Situation', 'Nombre'], ['5 °C sous zéro', '−5'], ['le 2e sous-sol', '−2'], ['l’an 52 avant J.-C.', '−52'], ['une dette de 10 €', '−10']]),
      dit: 'Il gèle : trois degrés au-dessous de zéro. On écrit moins trois. Les nombres négatifs servent partout : les températures, les sous-sols, les dates avant Jésus-Christ, les dettes. Devant les nombres positifs, on peut écrire un plus, ou rien du tout.' },
    { t: 'Sur la droite graduée', texte: 'Les positifs sont **à droite** de 0, les négatifs **à gauche**. Le nombre qui repère un point s’appelle son **abscisse**.', schema: droite({ de: -5, a: 5, points: [[-4, 'A'], [-1, 'B'], [3, 'C']], alt: 'Droite de −5 à 5 : A en −4, B en −1, C en 3' }),
      dit: 'Sur une droite graduée, zéro est au milieu. Les positifs sont à droite, les négatifs à gauche. Le nombre qui repère un point s’appelle son abscisse. Ici, l’abscisse de A est moins quatre, et celle de C est trois.' },
    { t: 'Opposés', texte: 'La **distance à zéro** de −4 est 4. Celle de +4 est 4 aussi.\n\n−4 et 4 sont **opposés** : même distance à zéro, signes contraires.', schema: droite({ de: -5, a: 5, points: [[-4, '−4'], [4, '4']], sauts: [], alt: '−4 et 4, à la même distance de 0' }),
      dit: 'Moins quatre et quatre sont tous les deux à quatre pas de zéro. Ils ont la même distance à zéro, mais des signes contraires. On dit qu’ils sont opposés, comme deux reflets dans un miroir posé sur zéro.' },
    { t: 'Comparer', texte: 'Le plus grand est toujours **le plus à droite**.\n\n$-8 < -3$ : il fait plus froid à −8 qu’à −3.\n\nEntre deux négatifs, le plus grand est **le plus proche de zéro**.', schema: droite({ de: -9, a: 2, points: [[-8, '−8'], [-3, '−3']], alt: '−8 est à gauche de −3' }),
      dit: 'Qui est le plus grand : moins huit ou moins trois ? Attention au piège ! Pense à la température. À moins huit, il fait plus froid. Donc moins huit est plus petit. Entre deux nombres négatifs, le plus grand est celui qui est le plus proche de zéro.' },
  ],
  retenir: ['Les nombres **négatifs** sont à gauche de 0, les **positifs** à droite. 0 est les deux à la fois.', 'Deux nombres **opposés** ont la même distance à zéro et des signes contraires.', 'Entre deux négatifs, le plus grand est **le plus proche de zéro** : $-3 > -8$.'],
  exos: [
    h => { const k = -h.entier(1, 5); return { type: 'place', q: `Touche le point d’abscisse ${n(k)}.`, droite: { de: -6, a: 6 }, bon: k, aide: 'Les négatifs sont à gauche de 0.', explique: `On part de 0 et on avance de ${-k} vers la gauche.` }; },
    h => { const a = h.entier(2, 15) * h.signe(); return { type: 'saisie', q: `Quel est l’opposé de ${n(a)} ?`, bon: -a, aide: 'Même distance à zéro, signe contraire.', explique: `L’opposé de ${n(a)} est ${n(-a)}.` }; },
    { type: 'trous', q: 'Choisis le bon signe.', texte: '−5 {<|>} 2\n\n−7 {<|>} −4\n\n0 {>|<} −9\n\n−1 {>|<} −1,5', aide: 'Imagine des températures.', explique: '−7 est plus froid que −4. Et 0 dépasse tous les négatifs.' },
    { type: 'ordre', q: 'Range du plus petit au plus grand.', bon: ['−12', '−5', '−3', '0', '4'], aide: 'Commence par le plus froid.', explique: 'Le plus petit est le plus loin à gauche : −12.' },
    { type: 'choix', q: 'Quel nombre se trouve entre −3 et −2 ?', choix: ['−2,4', '−3,4', '−1,9', '2,5'], bon: 0, aide: 'Il est à gauche de −2 et à droite de −3.', explique: '−3 < −2,4 < −2.' },
    { type: 'choix', q: 'Rome a été fondée, dit la légende, en −753. César est mort en −44. Quel événement est arrivé **en premier** ?', choix: ['La fondation de Rome', 'La mort de César', 'On ne peut pas savoir'], bon: 0, aide: 'Le plus ancien est le plus à gauche.', explique: '−753 est plus petit que −44 : c’est plus loin dans le passé.' },
    { type: 'ordre', q: 'Range du plus **grand** au plus **petit**.', bon: ['1,2', '−0,5', '−1,05', '−1,5', '−5'], aide: 'Entre négatifs, le plus proche de zéro est le plus grand.', explique: 'Distances à zéro des négatifs : 0,5 ; 1,05 ; 1,5 ; 5.' },
    { type: 'choix', q: 'Combien y a-t-il d’entiers **strictement** compris entre −4 et 3 ?', choix: ['6', '7', '8', '5'], bon: 0, aide: 'Écris-les tous, sans oublier 0.', explique: '−3, −2, −1, 0, 1, 2 : six nombres.' },
    { type: 'saisie', q: 'Un point a une distance à zéro de 2,5 et une abscisse négative. Quelle est son abscisse ?', bon: -2.5, aide: 'Il est à gauche de 0.', explique: 'À gauche de 0, à 2,5 : −2,5.' },
  ],
};
