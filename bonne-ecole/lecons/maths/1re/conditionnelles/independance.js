import { arbre, n, arr } from '../../_outils.js';
import { tableau } from '../../../../js/schemas.js';
export default {
  but: 'Tester l’indépendance et répéter une épreuve.',
  tuto: [
    { t: 'Sans influence', texte: 'A et B sont **indépendants** si savoir que A est réalisé ne change rien pour B :\n\n$P_A(B) = P(B)$\n\nou, ce qui revient au même :\n\n$P(A \\cap B) = P(A) \\times P(B)$',
      dit: 'Il pleut à Paris, et tu obtiens un six au dé. Aucun rapport ! Savoir l’un ne change pas l’autre. C’est l’indépendance. En formule : la probabilité des deux à la fois est le produit des deux probabilités.' },
    { t: 'Un test par le calcul', texte: 'Ne te fie pas à l’intuition : **calcule**.\n\nCarte dans un jeu de 32. A : « as », C : « cœur ».\n\n$P(A) \\times P(C) = \\frac{1}{8} \\times \\frac{1}{4} = \\frac{1}{32}$\n\n$P(A \\cap C) = \\frac{1}{32}$ : **indépendants**.',
      dit: 'Un as, un cœur : indépendants ? On calcule. Un huitième fois un quart, un trente-deuxième. Et l’as de cœur, c’est bien une carte sur trente-deux. Égalité, donc oui. Savoir que c’est un cœur ne t’aide pas à deviner si c’est un as.' },
    { t: 'Ne pas confondre', texte: '**Incompatibles** : ils ne peuvent pas arriver en même temps, $P(A \\cap B) = 0$.\n\n**Indépendants** : ils ne s’influencent pas.\n\nAu dé, « obtenir 1 » et « obtenir 6 » sont incompatibles, et **pas** indépendants.',
      dit: 'Deux mots qui se ressemblent, et deux idées presque opposées. Incompatibles : jamais ensemble. Si l’un arrive, l’autre est impossible. C’est donc une énorme influence ! Des événements incompatibles, de probabilités non nulles, ne sont jamais indépendants.' },
    { t: 'Deux épreuves de suite', texte: 'Deux lancers, deux tirages **avec remise** : les épreuves sont indépendantes. Les branches du 2e étage sont **identiques**.', schema: arbre([['0,3', 'S', [['0,3', 'S'], ['0,7', 'E']]], ['0,7', 'E', [['0,3', 'S'], ['0,7', 'E']]]], 'Un arbre avec les mêmes probabilités 0,3 et 0,7 aux deux étages'),
      dit: 'Quand on répète la même expérience sans rien changer, l’arbre se recopie. Ici, succès trente pour cent, à chaque fois. Avec remise, oui. Sans remise, non : le premier tirage modifie l’urne.' },
    { t: 'Épreuves de Bernoulli', texte: 'Une épreuve de **Bernoulli** a deux issues : succès, de probabilité $p$, ou échec.\n\nOn répète 3 fois. Exactement **un** succès : 3 chemins, SEE, ESE, EES.\n\n$3 \\times 0,3 \\times 0,7^2 = 0,441$',
      dit: 'Succès ou échec : c’est une épreuve de Bernoulli. Répète-la trois fois. Pour avoir un seul succès, il y a trois chemins : au début, au milieu, à la fin. Chacun a la même probabilité. On en calcule un, et on multiplie par trois.' },
  ],
  retenir: ['Indépendants : $P(A \\cap B) = P(A) \\times P(B)$.', '**Incompatibles** n’est pas **indépendants**.', 'Au moins un succès : $1 - P(\\text{aucun})$.'],
  exos: [
    h => { const a = h.entier(1, 9) / 10, b = h.entier(1, 9) / 10; return { type: 'saisie', q: `A et B sont indépendants, $P(A) = ${n(a)}$ et $P(B) = ${n(b)}$. Calcule $P(A \\cap B)$.`, bon: arr(a * b), aide: 'On multiplie.', explique: `${n(a)} × ${n(b)} = ${n(a * b)}.` }; },
    { type: 'choix', q: '$P(A) = 0,5$, $P(B) = 0,4$ et $P(A \\cap B) = 0,3$. A et B sont-ils indépendants ?', choix: ['Non', 'Oui', 'On ne peut pas savoir'], bon: 0, aide: 'Calcule $P(A) \\times P(B)$.', explique: '0,5 × 0,4 = 0,2, et pas 0,3.' },
    { type: 'paires', q: 'Relie chaque situation à son vocabulaire.', paires: [['ne peuvent pas arriver ensemble', 'incompatibles'], ['ne s’influencent pas', 'indépendants'], ['l’un est « pas l’autre »', 'contraires']], aide: 'Trois idées différentes.', explique: 'Deux événements contraires sont aussi incompatibles.' },
    { type: 'saisie', q: 'On lance 3 fois une pièce équilibrée. Quelle est la probabilité d’avoir **3 piles** ?', bon: '1/8', aide: '$\\frac{1}{2} \\times \\frac{1}{2} \\times \\frac{1}{2}$', explique: 'Un seul chemin : $\\frac{1}{8}$.' },
    { type: 'saisie', q: 'Une joueuse réussit un tir avec la probabilité 0,8. Elle tire 2 fois, de façon indépendante. Probabilité de réussir **au moins un** tir ?', bon: .96, aide: 'Passe par le contraire : tout rater.', explique: '1 − 0,2 × 0,2 = 0,96.' },
    { type: 'saisie', q: 'On répète 3 épreuves de Bernoulli indépendantes, avec $p = 0,5$. Combien de chemins donnent exactement **2 succès** ?', bon: 3, aide: 'Place l’unique échec.', explique: 'SSE, SES et ESS.' },
    { type: 'saisie', q: 'On répète 3 fois une épreuve de Bernoulli avec $p = 0,1$. Quelle est la probabilité d’exactement **1 succès** ?', bon: .243, aide: '3 × 0,1 × 0,9 × 0,9', explique: '0,1 × 0,81 = 0,081 pour chaque chemin, et il y en a 3.' },
    { type: 'choix', q: 'Dans ce tableau, « fille » et « gaucher » sont-ils indépendants ?', schema: tableau([['', 'Gaucher', 'Autre', 'Total'], ['Filles', '12', '88', '100'], ['Garçons', '18', '132', '150'], ['Total', '30', '220', '250']]), choix: ['Oui, 12 % dans chaque groupe', 'Non, 12 est différent de 18', 'Non, il y a plus de garçons'], bon: 0, aide: 'Compare les proportions : 12 sur 100, 18 sur 150.', explique: '12 ÷ 100 = 0,12 et 18 ÷ 150 = 0,12.' },
    { type: 'choix', q: 'On tire deux cartes **sans remise**. Les deux tirages sont-ils indépendants ?', choix: ['Non, le premier change le paquet', 'Oui, c’est le même paquet', 'Oui, si on mélange bien'], bon: 0, aide: 'Combien de cartes au second tirage ?', explique: 'Après un as, il reste un as de moins.' },
  ],
};
