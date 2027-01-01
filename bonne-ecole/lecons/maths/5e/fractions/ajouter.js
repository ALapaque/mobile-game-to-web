import { tableau } from '../../../../js/schemas.js';
import { bande, F, sur, pgcd } from '../../_outils.js';
const ppcm = (a, b) => a * b / pgcd(a, b);
export default {
  but: 'Comparer, additionner et soustraire des fractions dont les dénominateurs n’ont rien à voir.',
  tuto: [
    { t: 'Simplifier', texte: 'On divise le haut et le bas par un **diviseur commun**.\n\n$\\frac{18}{24} = \\frac{18 \\div 6}{24 \\div 6} = \\frac{3}{4}$\n\nLa fraction est plus simple, mais sa valeur n’a pas changé.',
      dit: 'Simplifier une fraction, c’est diviser le haut et le bas par un même nombre. Dix-huit vingt-quatrièmes : les deux se divisent par six. On obtient trois quarts. C’est le même nombre, mais bien plus agréable à lire.' },
    { t: 'Un dénominateur commun', texte: 'Pour $\\frac{2}{3}$ et $\\frac{3}{5}$, aucun des deux dénominateurs n’est dans la table de l’autre. On cherche un nombre **dans les deux tables** : 15.\n\n$\\frac{2}{3} = \\frac{10}{15}$ et $\\frac{3}{5} = \\frac{9}{15}$', schema: bande(10, 15) + bande(9, 15),
      dit: 'Deux tiers et trois cinquièmes. Lequel est le plus grand ? Il faut des parts de la même taille. On cherche un nombre qui soit à la fois dans la table de trois et dans celle de cinq : quinze. Dix quinzièmes contre neuf quinzièmes : deux tiers gagne de peu !' },
    { t: 'Additionner', texte: '$\\frac{2}{3} + \\frac{3}{5} = \\frac{10}{15} + \\frac{9}{15} = \\frac{19}{15}$\n\n1. Même dénominateur. 2. On ajoute les numérateurs. 3. On simplifie si possible.',
      dit: 'Une fois les parts de même taille, c’est gagné. Dix quinzièmes plus neuf quinzièmes, dix-neuf quinzièmes. Trois étapes : le même dénominateur, puis on ajoute les numérateurs, puis on regarde si on peut simplifier.' },
    { t: 'Choisir le plus petit', texte: 'Pour $\\frac{5}{6} - \\frac{1}{4}$, on pourrait prendre 24. Mais 12 suffit, et les calculs sont plus légers :\n\n$\\frac{10}{12} - \\frac{3}{12} = \\frac{7}{12}$', schema: tableau([['Table de 6', '6', '==12==', '18', '24'], ['Table de 4', '4', '8', '==12==', '16']]),
      dit: 'Multiplier les deux dénominateurs marche toujours. Mais souvent, il existe plus petit. Pour six et quatre, on pourrait prendre vingt-quatre. Mais douze est déjà dans les deux tables ! Dix douzièmes moins trois douzièmes, sept douzièmes.' },
    { t: 'Fraction, décimal, pourcentage', texte: 'Un même nombre a plusieurs visages :\n\n$\\frac{3}{5} = \\frac{60}{100} = 0,6 = 60\\,\\%$\n\nOn choisit le plus pratique pour comparer ou calculer.',
      dit: 'N’oublie pas : une fraction peut aussi s’écrire avec une virgule, ou en pourcentage. Trois cinquièmes, c’est soixante centièmes, zéro virgule six, ou soixante pour cent. Choisis toujours l’écriture la plus pratique.' },
  ],
  retenir: ['Pour comparer, ajouter ou soustraire, il faut **le même dénominateur**.', 'On le cherche dans **les deux tables** ; multiplier les deux dénominateurs marche toujours.', '**Simplifier**, c’est diviser le haut et le bas par un diviseur commun.'],
  exos: [
    h => { const a = h.entier(1, 4), b = a + h.entier(1, 4), g = pgcd(a, b), k = h.entier(2, 6); return { type: 'choix', q: `Simplifie $${F(a / g * k, b / g * k)}$ le plus possible.`, choix: [`$${F(a / g, b / g)}$`, `$${F(a / g + 1, b / g)}$`, `$${F(a / g, b / g + 1)}$`], bon: 0, aide: `Divise le haut et le bas par ${k}.`, explique: `${a / g * k} ÷ ${k} = ${a / g} et ${b / g * k} ÷ ${k} = ${b / g}.` }; },
    { type: 'saisie', q: 'Quel est le plus petit dénominateur commun à $\\frac{1}{6}$ et $\\frac{3}{8}$ ?', bon: 24, aide: 'Cherche dans la table de 8 un nombre qui se divise par 6.', explique: '8, 16, **24** : 24 = 6 × 4 = 8 × 3.' },
    h => { const [b, d] = h.un([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]), a = h.entier(1, b - 1), c = h.entier(1, d - 1), m = b * d, s = a * d + c * b; return { type: 'saisie', q: `$${F(a, b)} + ${F(c, d)} =$`, bon: sur(s, m), aide: `Écris tout avec le dénominateur ${m}.`, explique: `$${F(a * d, m)} + ${F(c * b, m)} = ${F(s, m)}$.` }; },
    { type: 'ordre', q: 'Range de la plus petite à la plus grande.', bon: ['$\\frac{1}{2}$', '$\\frac{7}{12}$', '$\\frac{2}{3}$', '$\\frac{3}{4}$'], aide: 'Écris-les en douzièmes.', explique: 'En douzièmes : 6, 7, 8 et 9.' },
    h => { const [b, d] = h.un([[4, 6], [6, 8], [6, 9], [4, 10]]), m = ppcm(b, d), a = b - 1, c = 1, s = a * m / b - c * m / d; return { type: 'saisie', q: `$${F(a, b)} - ${F(c, d)} =$`, bon: sur(s, m), aide: `${m} est dans la table de ${b} et dans celle de ${d}.`, explique: `$${F(a * m / b, m)} - ${F(c * m / d, m)} = ${F(s, m)}$.` }; },
    { type: 'saisie', q: 'Emma lit $\\frac{1}{4}$ d’un livre lundi et $\\frac{2}{5}$ mardi. Quelle fraction du livre lui **reste**-t-il ?', bon: '7/20', aide: 'Commence par ce qu’elle a lu, en vingtièmes.', explique: '$\\frac{5}{20} + \\frac{8}{20} = \\frac{13}{20}$ de lu. Il reste $\\frac{7}{20}$.' },
    { type: 'paires', q: 'Relie ce qui est égal.', paires: [['$\\frac{3}{5}$', '60 %'], ['$\\frac{7}{20}$', '35 %'], ['$\\frac{9}{10}$', '90 %'], ['$\\frac{1}{20}$', '5 %']], aide: 'Écris chaque fraction avec le dénominateur 100.', explique: '$\\frac{60}{100}$, $\\frac{35}{100}$, $\\frac{90}{100}$ et $\\frac{5}{100}$.' },
    { type: 'choix', q: 'Qui a le plus mangé ? Léo : $\\frac{3}{7}$ de la tarte. Mia : $\\frac{4}{9}$.', choix: ['Mia', 'Léo', 'Autant l’un que l’autre'], bon: 0, aide: 'Dénominateur commun : 63.', explique: '$\\frac{3}{7} = \\frac{27}{63}$ et $\\frac{4}{9} = \\frac{28}{63}$. Mia gagne d’un soixante-troisième !' },
  ],
};
