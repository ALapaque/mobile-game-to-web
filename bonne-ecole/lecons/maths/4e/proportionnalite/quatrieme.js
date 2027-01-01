import { tableau } from '../../../../js/schemas.js';
import { n, repere } from '../../_outils.js';
export default {
  but: 'Trouver la quatrième proportionnelle et calculer un pourcentage.',
  tuto: [
    { t: 'Trois nombres, un inconnu', texte: '3 kg de cerises coûtent 21 €. Combien coûtent 5 kg ?\n\nLe prix est **proportionnel** à la masse. On connaît trois nombres, on cherche le quatrième.', schema: tableau([['Masse (kg)', '3', '5'], ['Prix (€)', '21', '$x$']]),
      dit: 'Trois kilos de cerises coûtent vingt et un euros. Et cinq kilos ? On connaît trois nombres, et on cherche le quatrième. On l’appelle la quatrième proportionnelle. Range toujours les données dans un tableau, avec les unités.' },
    { t: 'Les produits en croix', texte: 'Dans un tableau de proportionnalité, les **produits en croix** sont égaux :\n\n$3 \\times x = 5 \\times 21$\n\n$x = \\frac{5 \\times 21}{3} = 35$',
      dit: 'Voici un outil puissant : les produits en croix sont égaux. Trois fois x, égale cinq fois vingt et un. Donc x, c’est cent cinq divisé par trois, trente-cinq euros. Multiplie les deux nombres en diagonale, divise par le troisième.' },
    { t: 'D’abord, vérifier', texte: 'Ne l’utilise que si c’est **vraiment** proportionnel !\n\nÀ 10 ans, tu mesurais 1,40 m. À 20 ans, mesureras-tu 2,80 m ? Non !', schema: repere({ x: [0, 6], y: [0, 6], courbes: [[x => x, 'bleu']], nx: 'proportionnel', h: 200 }, 'Une droite qui passe par l’origine'),
      dit: 'Attention, cet outil ne marche que si la situation est proportionnelle. À dix ans, un mètre quarante. À vingt ans, deux mètres quatre-vingts ? Non ! Sur un graphique, c’est facile : des points alignés, sur une droite qui passe par zéro.' },
    { t: 'Trouver un pourcentage', texte: '18 élèves sur 24 viennent à pied. Quel pourcentage ?\n\n$\\frac{18 \\times 100}{24} = 75$ %\n\nUn pourcentage, c’est une proportion « comme s’il y en avait 100 ».', schema: tableau([['À pied', '18', '$x$'], ['Total', '24', '100']]),
      dit: 'Un pourcentage, c’est aussi une quatrième proportionnelle. Dix-huit sur vingt-quatre, cela ferait combien sur cent ? Dix-huit fois cent, divisé par vingt-quatre : soixante-quinze pour cent.' },
    { t: 'Retrouver le total', texte: '12 élèves, c’est **40 %** de la classe. Combien d’élèves en tout ?\n\n$\\frac{12 \\times 100}{40} = 30$ élèves', schema: tableau([['Élèves', '12', '$x$'], ['%', '40', '100']]),
      dit: 'Et à l’envers ? Douze élèves, c’est quarante pour cent. Le total, c’est cent pour cent. Douze fois cent, divisé par quarante : trente élèves. Le tableau est toujours le même, seule la place de x change.' },
  ],
  retenir: ['Produits en croix : $x = \\frac{\\text{produit de la diagonale}}{\\text{troisième nombre}}$.', 'Il faut d’abord être sûr que c’est **proportionnel**.', 'Pourcentage : $\\frac{\\text{partie} \\times 100}{\\text{total}}$.'],
  exos: [
    h => { const p = h.entier(2, 9), a = h.entier(2, 6), b = h.entier(7, 12); return { type: 'saisie', q: 'Ce tableau est proportionnel. Trouve $x$.', schema: tableau([[String(a), String(b)], [String(a * p), '$x$']]), bon: b * p, aide: `$${a} \\times x = ${b} \\times ${a * p}$`, explique: `${b} × ${a * p} ÷ ${a} = ${b * p}.` }; },
    { type: 'choix', q: 'Le tableau : 4 pour 10, et 7 pour $x$. Quel calcul donne $x$ ?', choix: ['$\\frac{7 \\times 10}{4}$', '$\\frac{4 \\times 10}{7}$', '$\\frac{4 \\times 7}{10}$', '$7 + 6$'], bon: 0, aide: '$4 \\times x = 7 \\times 10$', explique: 'On trouve 17,5. Ajouter 6 ne respecte pas la proportionnalité.' },
    { type: 'choix', q: 'Laquelle de ces situations est proportionnelle ?', choix: ['Le prix de l’essence et le nombre de litres', 'L’âge et la taille d’une personne', 'Le côté d’un carré et son aire', 'Un taxi avec 3 € de prise en charge'], bon: 0, aide: 'Si on double l’un, l’autre double-t-il ?', explique: 'Deux fois plus de litres coûtent deux fois plus cher. Pour les autres, non.' },
    h => { const t = h.un([20, 25, 40, 50]), p = h.entier(2, 9) * 10; return { type: 'saisie', q: `Dans un club de ${t} personnes, ${n(t * p / 100)} sont débutantes. Quel **pourcentage** cela fait-il ?`, unite: '%', bon: p, aide: 'Combien cela ferait-il sur 100 ?', explique: `${n(t * p / 100)} × 100 ÷ ${t} = ${p}.` }; },
    h => { const q = h.un([20, 25, 40, 50]), t = h.entier(2, 9) * 20; return { type: 'saisie', q: `${q} % d’un nombre vaut ${n(t * q / 100)}. Quel est ce nombre ?`, bon: t, aide: `${n(t * q / 100)} correspond à ${q}. Et 100 ?`, explique: `${n(t * q / 100)} × 100 ÷ ${q} = ${t}.` }; },
    { type: 'saisie', q: 'Une recette pour 6 personnes demande 450 g de farine. Combien pour **10 personnes** ?', unite: 'g', bon: 750, aide: '$6 \\times x = 10 \\times 450$', explique: '4 500 ÷ 6 = 750 g.' },
    { type: 'saisie', q: 'Une carte est à l’échelle 1/25 000. Deux villages sont à 8 cm sur la carte. Quelle distance **en km** ?', unite: 'km', bon: 2, aide: '8 × 25 000 cm, à convertir.', explique: '200 000 cm = 2 000 m = 2 km.' },
    { type: 'choix', q: 'Au collège A, 45 élèves sur 60 mangent à la cantine. Au collège B, 56 sur 80. Où la cantine a-t-elle le plus de succès, **en proportion** ?', choix: ['Au collège A', 'Au collège B', 'C’est pareil'], bon: 0, aide: 'Calcule les deux pourcentages.', explique: 'A : 75 %. B : 70 %. Il y a plus d’élèves en B, mais la proportion est plus forte en A.' },
    { type: 'saisie', q: 'Un jean à 60 € est soldé 45 €. Quel est le **pourcentage de réduction** ?', unite: '%', bon: 25, aide: 'De combien d’euros le prix baisse-t-il ? Compare au prix de départ.', explique: 'La baisse est de 15 €, et 15 × 100 ÷ 60 = 25.' },
  ],
};
