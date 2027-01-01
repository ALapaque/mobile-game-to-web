import { tableau } from '../../../../js/schemas.js';
import { fig, C, D, T, Q } from '../../_outils.js';
const globe = (pts, alt) => fig(300, 250, [C(150, 125, 100, 'teinte'), D('M50 125A100 26 0 0 0 250 125', '', 'rouge'), D('M50 125A100 26 0 0 1 250 125', '', 'rouge tirets'), D('M150 25A30 100 0 0 0 150 225', '', 'bleu'), D('M66 72A84 18 0 0 0 234 72'), T(150, 17, 'pôle Nord'), T(150, 245, 'pôle Sud'), T(246, 158, 'équateur', 'rouge', 'start'), pts.map(([x, y, t, dx = 12, a = 'start']) => Q(x, y) + T(x + dx, y + 5, t, '', a))], alt);
export default {
  but: 'Se repérer sur la Terre et dans un pavé.',
  tuto: [
    { t: 'Deux angles suffisent', texte: 'Sur une sphère, on repère un point avec **deux angles** : sa **latitude** et sa **longitude**.\n\nEn rouge, l’**équateur**. En bleu, le **méridien de Greenwich**.', schema: globe([], 'Le globe, son équateur en rouge et le méridien de Greenwich en bleu'),
      dit: 'Comment donner une adresse sur une boule ? Il n’y a ni haut, ni gauche. On a choisi deux lignes de départ : l’équateur, qui coupe la Terre en deux, et le méridien de Greenwich, qui passe près de Londres.' },
    { t: 'La latitude', texte: 'C’est l’angle entre l’équateur et le point, vers le **Nord** ou vers le **Sud**.\n\nElle va de 0° (équateur) à **90°** (pôle).\n\nLes lignes de même latitude s’appellent des **parallèles**.',
      dit: 'La latitude dit de combien on monte vers le nord, ou on descend vers le sud. Zéro à l’équateur, quatre-vingt-dix au pôle. Elle ne dépasse jamais quatre-vingt-dix. Paris est vers quarante-neuf degrés nord.' },
    { t: 'La longitude', texte: 'C’est l’angle entre Greenwich et le point, vers l’**Est** ou vers l’**Ouest**.\n\nElle va de 0° à **180°**.', schema: tableau([['Ville', 'Latitude', 'Longitude'], ['Paris', '49° N', '2° E'], ['New York', '41° N', '74° O'], ['Rio', '23° S', '43° O'], ['Sydney', '34° S', '151° E']]),
      dit: 'La longitude dit de combien on tourne vers l’est ou vers l’ouest, à partir de Greenwich. De zéro à cent quatre-vingts degrés. New York est à l’ouest, Sydney à l’est. Et toutes les deux dans des hémisphères différents !' },
    { t: 'Des distances', texte: 'Le tour de la Terre mesure environ **40 000 km** pour 360°.\n\nUn degré de latitude : $\\frac{40\\,000}{360} \\approx 111$ km.',
      dit: 'Un tour complet fait quarante mille kilomètres, pour trois cent soixante degrés. Un degré de latitude représente donc environ cent onze kilomètres. Ton téléphone utilise ces deux angles, avec beaucoup de décimales, pour te localiser.' },
    { t: 'Dans un pavé', texte: 'Dans l’espace, il faut **trois** nombres : l’abscisse, l’ordonnée et l’**altitude**.\n\nDepuis le coin d’une pièce : 4 m devant soi, 3 m à gauche, 2 m de haut, c’est le point (4 ; 3 ; 2).',
      dit: 'Et dans une pièce ? Il faut trois nombres. J’avance, je me décale, je monte. L’abscisse, l’ordonnée, l’altitude. C’est comme ça que les drones et les jeux en trois dimensions repèrent chaque objet.' },
  ],
  retenir: ['**Latitude** : Nord ou Sud de l’équateur, de 0° à 90°.', '**Longitude** : Est ou Ouest de Greenwich, de 0° à 180°.', 'Dans un pavé : abscisse, ordonnée, **altitude**.'],
  exos: [
    { type: 'paires', q: 'Relie chaque mot à sa définition.', paires: [['latitude', 'angle depuis l’équateur'], ['longitude', 'angle depuis Greenwich'], ['parallèle', 'cercle de même latitude'], ['méridien', 'ligne d’un pôle à l’autre']], aide: 'Latitude : Nord ou Sud.', explique: 'Les parallèles font le tour, les méridiens vont d’un pôle à l’autre.' },
    { type: 'choix', q: 'Quelle est la latitude du pôle Nord ?', choix: ['90° N', '0°', '180° N', '360° N'], bon: 0, aide: 'C’est le maximum.', explique: 'La latitude va de 0° à l’équateur à 90° aux pôles.' },
    { type: 'choix', q: 'Une ville est à 35° S et 58° O. Dans quel quart du globe est-elle ?', choix: ['Sud et Ouest', 'Sud et Est', 'Nord et Ouest', 'Nord et Est'], bon: 0, aide: 'S pour Sud, O pour Ouest.', explique: 'C’est Buenos Aires, en Argentine.' },
    { type: 'saisie', q: 'Deux villes sont sur le même méridien, à 45° N et 15° N. Combien de degrés les séparent ?', unite: '°', bon: 30, aide: 'Elles sont du même côté de l’équateur.', explique: '45 − 15 = 30°.' },
    { type: 'saisie', q: 'Deux villes sont sur le même méridien, à 20° N et 25° S. Combien de degrés les séparent ?', unite: '°', bon: 45, aide: 'Il faut traverser l’équateur.', explique: '20 + 25 = 45°.' },
    { type: 'saisie', q: 'Le tour de la Terre mesure 40 000 km. Quelle distance sépare le **pôle Nord** de l’**équateur** ?', unite: 'km', bon: 10000, aide: 'De 0° à 90° : quelle part du tour ?', explique: '90° sur 360°, c’est un quart : 10 000 km.' },
    { type: 'choix', q: 'Laquelle de ces positions est **impossible** ?', choix: ['120° N, 30° E', '12° N, 130° E', '89° S, 179° O', '0°, 0°'], bon: 0, aide: 'Quel est le maximum d’une latitude ?', explique: 'Une latitude ne dépasse pas 90°.' },
    { type: 'saisie', q: 'Un pavé a un sommet à l’origine. Ses arêtes mesurent 6 en abscisse, 4 en ordonnée et 5 en altitude. Quelle est l’**altitude** du centre du pavé ?', bon: 2.5, aide: 'Le centre est à mi-hauteur.', explique: 'Le centre est (3 ; 2 ; 2,5).' },
  ],
};
