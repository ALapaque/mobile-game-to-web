import { tableau } from '../../../../js/schemas.js';
import { grille, P, T, cubes, pave, rond } from '../../_outils.js';
const pat = (l, w, h, marques = {}) => grille(w, h, p => l.map(([x, y], i) => [P([p(x, y), p(x + 1, y), p(x + 1, y + 1), p(x, y + 1)]), marques[i] ? T(p(x + .5, y)[0], p(x, y + .5)[1] + 6, marques[i]) : '']), 'Un assemblage de carrés', 40);
const croix = [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]];
export default {
  but: 'Reconnaître les solides, les voir de face ou de dessus, et imaginer leur patron.',
  tuto: [
    { t: 'Faces, arêtes, sommets', texte: 'Un **pavé droit** a 6 **faces** (des rectangles), 12 **arêtes** (les bords) et 8 **sommets** (les coins).\n\nLes pointillés montrent les arêtes **cachées**.', schema: pave(150, 90, 70),
      dit: 'Prends une boîte à chaussures : c’est un pavé droit. Elle a six faces, qui sont des rectangles. Douze arêtes, ce sont les bords. Et huit sommets, ce sont les coins. Sur un dessin, les arêtes cachées sont en pointillés.' },
    { t: 'La famille', texte: 'Certains solides n’ont que des faces planes : ce sont des **polyèdres**. D’autres **roulent**.',
      schema: tableau([['Solide', 'On le reconnaît à…'], ['Cube', '6 carrés'], ['Prisme', '2 bases identiques, des rectangles autour'], ['Pyramide', 'une base, et des triangles qui se rejoignent'], ['Cylindre', '2 disques'], ['Cône', '1 disque et une pointe'], ['Boule', 'elle est ronde partout']]),
      dit: 'Il y a deux familles. Les solides à faces planes : le cube, le pavé, le prisme, la pyramide. Et ceux qui roulent : le cylindre, comme une boîte de conserve. Le cône, comme un cornet de glace. Et la boule.' },
    { t: 'Le patron', texte: 'Un **patron**, c’est le solide déplié, à plat, en un seul morceau. En le repliant, chaque face doit tomber à sa place, sans se chevaucher.\n\nCe patron donne un **cube**.', schema: pat(croix, 4, 3),
      dit: 'Découpe une boîte en carton le long des arêtes, et pose-la à plat : tu obtiens son patron. Pour un cube, il faut six carrés. Mais pas n’importe comment ! En repliant, aucune face ne doit en recouvrir une autre.' },
    { t: 'Les faces opposées', texte: 'Dans une ligne de carrés, deux carrés **séparés par un seul carré** seront face à face.\n\nIci, A est en face de C, et B en face de D.', schema: pat(croix, 4, 3, { 1: 'A', 2: 'B', 3: 'C', 4: 'D', 0: 'E', 5: 'F' }),
      dit: 'Comment savoir quelles faces seront opposées ? Dans une ligne, saute un carré. A et C seront face à face, B et D aussi. Et les deux carrés qui restent, E et F, seront le dessus et le dessous.' },
    { t: 'Changer de point de vue', texte: 'Le même empilement ne montre pas la même chose **de face** et **de dessus**.\n\nVu de dessus, celui-ci montre **3 carrés** en ligne : on ne voit pas la hauteur.', schema: cubes([[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 0, 1], [0, 0, 2], [1, 0, 1]], 'Un escalier de cubes : 3, 2 et 1', 38),
      dit: 'Regarde cet escalier de cubes. De face, tu vois un escalier. Mais si tu voles au-dessus, comme un oiseau, tu vois seulement trois carrés en ligne. La hauteur a disparu ! Pour bien connaître un solide, il faut plusieurs vues.' },
  ],
  retenir: ['Pavé droit : **6 faces, 12 arêtes, 8 sommets**.', 'Un **patron** est le solide déplié à plat. Celui du cube compte 6 carrés bien placés.', 'Dans une ligne du patron, les faces opposées sont **séparées par un seul carré**.'],
  exos: [
    { type: 'paires', q: 'Relie chaque objet à son solide.', paires: [['un dé', 'cube'], ['une boîte de conserve', 'cylindre'], ['un ballon', 'boule'], ['un cornet de glace', 'cône'], ['une brique', 'pavé droit']], aide: 'Lesquels roulent ?', explique: 'Le cylindre a deux disques, le cône un seul et une pointe.' },
    { type: 'trous', q: 'Complète pour le **cube**.', texte: '{6|8|12} faces, {12|6|8} arêtes, {8|6|12} sommets', aide: 'Compte-les sur un dé.', explique: 'Comme tous les pavés droits : 6 faces, 12 arêtes, 8 sommets.' },
    { type: 'choix', q: 'Comment s’appelle ce solide ?', schema: rond('pyramide', { r: 60, h: 120 }, 'Un solide à base carrée, qui finit en pointe'), choix: ['Pyramide', 'Cône', 'Prisme', 'Pavé droit'], bon: 0, aide: 'Il a une base plate et des triangles qui se rejoignent.', explique: 'Sa base est un carré et ses autres faces sont des triangles : c’est une pyramide.' },
    { type: 'choix', q: 'Ce dessin est-il un patron de cube ?', schema: pat([[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]], 2, 3), choix: ['Non : en pliant, des faces se recouvrent', 'Oui, il y a 6 carrés', 'Non : il manque un carré'], bon: 0, aide: 'Un bloc de 4 carrés en carré peut-il se plier ?', explique: 'Il y a bien 6 carrés, mais autour du point du milieu, 4 carrés se touchent : on ne peut pas plier.' },
    { type: 'choix', q: 'On replie ce patron de cube. Quelle face sera en face de **B** ?', schema: pat([[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]], 4, 3, ['E', 'A', 'B', 'C', 'D', 'F']), choix: ['D', 'A', 'C', 'E'], bon: 0, aide: 'Dans la ligne, saute un carré.', explique: 'Dans la ligne A, B, C, D, on saute un carré : B est en face de D.' },
    { type: 'saisie', q: 'Combien de cubes faut-il au minimum pour cet empilement ?', schema: cubes([[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [1, 1, 0], [2, 1, 0], [0, 1, 1], [1, 1, 1], [0, 1, 2]], 'Un empilement : deux rangées de 3, puis 2 cubes, puis 1', 34), unite: 'cubes', bon: 9, aide: 'Compte étage par étage, sans oublier les cubes qui portent les autres.', explique: 'En bas 6, au milieu 2, en haut 1 : 9 cubes.' },
    { type: 'saisie', q: 'Vu de **dessus**, combien de carrés voit-on ?', schema: cubes([[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0], [0, 0, 1], [0, 1, 1]], 'Un empilement de 6 cubes', 36), unite: 'carrés', bon: 4, aide: 'Imagine que tu voles au-dessus : combien y a-t-il de piles ?', explique: 'Il y a 4 piles : 3 devant et 1 derrière, à gauche. On voit le dessus de chacune.' },
    { type: 'choix', q: 'Un dé : la somme de deux faces opposées vaut toujours 7. Quelle face est en face du 2 ?', choix: ['5', '4', '6', '3'], bon: 0, aide: '2 + ? = 7', explique: '7 − 2 = 5. Tu peux vérifier avec un vrai dé.' },
    { type: 'saisie', q: 'On construit le squelette d’un cube de 6 cm d’arête avec du fil de fer. Quelle longueur de fil faut-il ?', unite: 'cm', bon: 72, aide: 'Combien d’arêtes a un cube ?', explique: '12 arêtes de 6 cm : 12 × 6 = 72 cm.' },
  ],
};
