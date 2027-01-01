import { tableau } from '../../../../js/schemas.js';

export default {
  but: 'Résoudre des problèmes avec les diviseurs et les nombres premiers.',
  tuto: [
    { t: 'Décomposer', texte: 'Tout entier à partir de 2 s’écrit d’une seule façon comme produit de nombres **premiers**.\n\n$252 = 2^2 \\times 3^2 \\times 7$\n\n$180 = 2^2 \\times 3^2 \\times 5$',
      dit: 'Au brevet, cette question revient presque chaque année : décompose en facteurs premiers. Divise par deux tant que tu peux, puis par trois, par cinq, par sept. La calculatrice sait le faire aussi, et elle permet de vérifier.' },
    { t: 'Diviseurs communs', texte: 'Le plus grand diviseur commun se construit avec les facteurs **communs**.\n\n$252$ et $180$ partagent $2^2 \\times 3^2 = 36$.\n\nDonc 36 est leur plus grand diviseur commun.', schema: tableau([['', '252', '180'], ['facteurs 2', 'deux', 'deux'], ['facteurs 3', 'deux', 'deux'], ['autres', '7', '5']]),
      dit: 'Regarde ce que les deux nombres ont en commun. Deux fois le facteur deux, deux fois le facteur trois. Quatre fois neuf, trente-six. C’est le plus grand nombre qui divise les deux à la fois.' },
    { t: 'Problème de partage', texte: '252 dragées et 180 chocolats, en sachets **tous identiques**, sans reste.\n\nLe nombre de sachets doit diviser 252 **et** 180. Au maximum : **36**.\n\n$252 \\div 36 = 7$ dragées et $180 \\div 36 = 5$ chocolats.',
      dit: 'Des lots identiques, sans reste : pense aux diviseurs communs. Le nombre de sachets divise les deux quantités. Au maximum trente-six sachets, avec sept dragées et cinq chocolats chacun.' },
    { t: 'Problème de rencontre', texte: 'Un phare s’allume toutes les 12 s, un autre toutes les 18 s. Ils viennent de s’allumer ensemble. Quand recommencent-ils ?\n\nMultiples de 12 : 12 ; 24 ; **36**.\n\nMultiples de 18 : 18 ; **36**.\n\nDans 36 secondes.',
      dit: 'Deux phares qui s’allument à des rythmes différents. Cette fois, on cherche un multiple commun, le plus petit. Trente-six secondes. Pour choisir : on partage, diviseurs. On attend que ça se retrouve, multiples.' },
    { t: 'Fraction irréductible', texte: 'Une fraction est irréductible quand 1 est le **seul** diviseur commun.\n\n$\\frac{180}{252} = \\frac{180 \\div 36}{252 \\div 36} = \\frac{5}{7}$',
      dit: 'Et pour simplifier en une seule étape, divise le haut et le bas par leur plus grand diviseur commun. Cent quatre-vingts sur deux cent cinquante-deux, divisé par trente-six : cinq septièmes. Terminé.' },
  ],
  retenir: ['Partager en lots identiques : **diviseur** commun.', 'Se retrouver en même temps : **multiple** commun.', 'Fraction irréductible : diviser par le **plus grand** diviseur commun.'],
  exos: [
    { type: 'choix', q: 'Décompose 126 en facteurs premiers.', choix: ['$2 \\times 3^2 \\times 7$', '$2 \\times 63$', '$2 \\times 7 \\times 9$', '$2^2 \\times 3 \\times 7$'], bon: 0, aide: '126 = 2 × 63, et 63 = …', explique: '63 = 9 × 7 = 3² × 7. Les nombres 63 et 9 ne sont pas premiers.' },
    { type: 'paires', q: 'Diviseurs ou multiples ?', paires: [['Faire des bouquets identiques', 'diviseur commun'], ['Deux bus qui repartent ensemble', 'multiple commun'], ['Carreler avec des carrés entiers les plus grands', 'le plus grand diviseur'], ['Le premier jour où l’on se recroise', 'le plus petit multiple']], aide: 'On partage, ou on attend ?', explique: 'Un partage demande un diviseur, une rencontre demande un multiple.' },
    h => { const g = h.un([6, 8, 9, 12, 15]), [a, b] = h.un([[2, 3], [3, 4], [3, 5], [4, 5], [5, 7]]); return { type: 'saisie', q: `Quel est le plus grand diviseur commun à ${a * g} et ${b * g} ?`, bon: g, aide: 'Cherche les facteurs communs.', explique: `${a * g} = ${a} × ${g} et ${b * g} = ${b} × ${g}. ${a} et ${b} n’ont plus de diviseur commun.` }; },
    { type: 'choix', q: 'Lequel de ces nombres est premier ?', choix: ['101', '111', '121', '119'], bon: 0, aide: 'Teste 2, 3, 5 et 7. Et 11 aussi pour 121.', explique: '111 = 3 × 37, 121 = 11 × 11 et 119 = 7 × 17. Le nombre 101 est premier.' },
    { type: 'choix', q: 'Rends irréductible : $\\frac{84}{140}$', choix: ['$\\frac{3}{5}$', '$\\frac{6}{10}$', '$\\frac{21}{35}$', '$\\frac{4}{7}$'], bon: 0, aide: '84 = 2² × 3 × 7 et 140 = 2² × 5 × 7.', explique: 'On divise en haut et en bas par 28.' },
    { type: 'saisie', q: 'Une salle de 540 cm sur 360 cm est carrelée avec des carreaux **carrés** identiques, sans découpe. Quel est le plus grand côté possible ?', unite: 'cm', bon: 180, aide: 'Le côté divise 540 et 360.', explique: '540 = 3 × 180 et 360 = 2 × 180. Il faut 6 carreaux de 180 cm.' },
    { type: 'saisie', q: 'Deux bus partent ensemble à 8 h. L’un part toutes les 15 min, l’autre toutes les 20 min. Au bout de combien de minutes partiront-ils **de nouveau ensemble** ?', unite: 'min', bon: 60, aide: 'Le plus petit multiple commun à 15 et 20.', explique: '15 ; 30 ; 45 ; **60** et 20 ; 40 ; **60** : à 9 h.' },
    { type: 'saisie', q: 'Un nombre a pour décomposition $2^4 \\times 3^2$. De quel entier est-il le **carré** ?', bon: 12, aide: '$2^4 = 2^2 \\times 2^2$', explique: '$2^4 \\times 3^2 = 144 = 12^2$, et 12 = 2² × 3.' },
    { type: 'choix', q: 'Vrai ou faux : « Le produit de deux nombres premiers est un nombre premier. »', choix: ['Faux', 'Vrai'], fixe: 1, bon: 0, aide: 'Essaie avec 2 et 3.', explique: '2 × 3 = 6, et 6 se divise par 2 et par 3. Un seul contre-exemple suffit.' },
  ],
};
