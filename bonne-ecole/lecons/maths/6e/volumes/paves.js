import { tableau } from '../../../../js/schemas.js';
import { pave, cubes } from '../../_outils.js';
const bloc = (a, b, c) => { const l = []; for (let x = 0; x < a; x++) for (let y = 0; y < b; y++) for (let z = 0; z < c; z++) l.push([x, y, z]); return l; };
export default {
  but: 'Calculer le volume d’un pavé droit et passer des cm³ aux litres.',
  tuto: [
    { t: 'Compter des cubes', texte: 'Le **volume** mesure la place occupée dans l’espace. On compte des cubes. Un cube de 1 cm d’arête a un volume de **1 cm³**.\n\nIci, il y a 2 étages de 6 cubes, même ceux qu’on ne voit pas : **12 cm³**.', schema: cubes(bloc(3, 2, 2), 'Un pavé de 3 cubes sur 2, haut de 2 cubes'),
      dit: 'Le volume, c’est la place qu’un objet occupe dans l’espace. Pour le mesurer, on compte des cubes. Un cube d’un centimètre d’arête a un volume d’un centimètre cube. Ici, chaque étage contient six cubes, et il y a deux étages. Douze cubes ! N’oublie pas ceux qui sont cachés derrière.' },
    { t: 'La formule du pavé', texte: 'Un étage contient $\\text{longueur} \\times \\text{largeur}$ cubes, et la hauteur donne le nombre d’étages.\n\nVolume du pavé $= L \\times l \\times h$\n\n$5 \\times 2 \\times 3 = 30$ cm³', schema: pave(150, 90, 60, ['5 cm', '3 cm', '2 cm']),
      dit: 'Pas besoin de compter à chaque fois. Longueur fois largeur, c’est le nombre de cubes dans un étage. La hauteur, c’est le nombre d’étages. Alors le volume d’un pavé, c’est longueur, fois largeur, fois hauteur.' },
    { t: 'Le cube', texte: 'Dans un cube, toutes les arêtes sont égales.\n\nVolume du cube $= c \\times c \\times c$\n\nUn dé de 2 cm d’arête : $2 \\times 2 \\times 2 = 8$ cm³.', schema: cubes(bloc(2, 2, 2), 'Un cube de deux cubes d’arête', 38),
      dit: 'Le cube est un pavé particulier : toutes ses arêtes sont égales. Son volume, c’est l’arête multipliée trois fois. Deux fois deux, quatre, fois deux, huit. Attention : ce n’est pas trois fois l’arête !' },
    { t: 'Des unités qui vont par 1 000', texte: 'Dans 1 dm³, il y a 10 étages de 100 cm³ : cela fait **1 000 cm³**.\n\nEt surtout : ==1 dm³ = 1 litre==.',
      schema: tableau([['Volume', 'Capacité'], ['1 m³', '1 000 L'], ['1 dm³', '1 L'], ['1 cm³', '1 mL']]),
      dit: 'Pour les volumes, on avance de mille en mille. Dans un décimètre cube, il y a mille centimètres cubes. Et voici un pont très utile : un décimètre cube, c’est exactement un litre. Un centimètre cube, c’est un millilitre. Et un mètre cube, c’est mille litres !' },
  ],
  retenir: ['Pavé droit : $V = L \\times l \\times h$. Cube : $V = c \\times c \\times c$.', '1 dm³ = 1 000 cm³. Pour les volumes, on avance de **1 000 en 1 000**.', '**1 dm³ = 1 L** et 1 cm³ = 1 mL.'],
  exos: [
    h => { const a = h.entier(2, 4), b = h.entier(2, 3), c = h.entier(2, 3); return { type: 'saisie', q: 'Ce bloc est plein. Combien de petits cubes contient-il ?', schema: cubes(bloc(a, b, c), 'Un pavé fait de petits cubes', 28), unite: 'cubes', bon: a * b * c, aide: 'Compte un étage, puis le nombre d’étages.', explique: `Un étage : ${a} × ${b} = ${a * b} cubes. ${c} étages : ${a * b} × ${c} = ${a * b * c}.` }; },
    h => { const a = h.entier(4, 9), b = h.entier(2, 4), c = h.entier(2, 5); return { type: 'saisie', q: 'Calcule le volume de ce pavé droit.', schema: pave(150, 90, 60, [a + ' cm', c + ' cm', b + ' cm']), unite: 'cm³', bon: a * b * c, aide: 'Longueur × largeur × hauteur.', explique: `${a} × ${b} × ${c} = ${a * b * c} cm³.` }; },
    { type: 'paires', q: 'Relie ce qui est égal.', paires: [['1 dm³', '1 L'], ['1 cm³', '1 mL'], ['1 m³', '1 000 L'], ['50 cm³', '5 cL']], aide: 'Une brique de lait de 1 L fait 1 dm³.', explique: '1 dm³ = 1 L, et 50 cm³ = 50 mL = 5 cL.' },
    h => { const c = h.entier(3, 5); return { type: 'saisie', q: `Calcule le volume d’un cube de ${c} cm d’arête.`, unite: 'cm³', bon: c ** 3, aide: 'Arête × arête × arête.', explique: `${c} × ${c} × ${c} = ${c ** 3} cm³.` }; },
    { type: 'saisie', q: 'Ces cubes sont empilés sans trou caché. Combien y en a-t-il ?', schema: cubes([...bloc(3, 2, 1), [0, 1, 1], [1, 1, 1], [0, 1, 2]], 'Un empilement : 6 cubes en bas, 2 au milieu, 1 en haut', 32), unite: 'cubes', bon: 9, aide: 'Compte étage par étage.', explique: '6 cubes en bas, 2 au deuxième étage, 1 tout en haut : 9 cubes.' },
    { type: 'saisie', q: 'Un aquarium mesure 50 cm de long, 30 cm de large et 40 cm de haut. Combien de **litres** contient-il ?', unite: 'L', bon: 60, aide: 'Travaille en décimètres : 5 dm, 3 dm et 4 dm.', explique: '5 × 3 × 4 = 60 dm³, donc 60 L.' },
    { type: 'choix', q: 'On double **toutes** les dimensions d’un cube. Par combien son volume est-il multiplié ?', choix: ['8', '2', '4', '6'], bon: 0, aide: 'Essaie avec un cube d’arête 1, puis 2.', explique: 'Arête 1 : 1 cube. Arête 2 : 2 × 2 × 2 = 8 cubes.' },
    h => { const a = h.entier(4, 9), b = h.entier(2, 5), c = h.entier(2, 6); return { type: 'saisie', q: `Un pavé a un volume de ${a * b * c} cm³. Sa base mesure ${a} cm sur ${b} cm. Quelle est sa hauteur ?`, unite: 'cm', bon: c, aide: 'Combien de cm³ contient un étage ?', explique: `Un étage : ${a} × ${b} = ${a * b}. Et ${a * b * c} ÷ ${a * b} = ${c} cm.` }; },
    { type: 'choix', q: 'Combien de cubes de 2 cm d’arête tiennent dans une boîte de 10 cm sur 6 cm, haute de 4 cm ?', choix: ['30', '120', '240', '60'], bon: 0, aide: 'Combien de cubes dans la longueur ? dans la largeur ? dans la hauteur ?', explique: '5 dans la longueur, 3 dans la largeur, 2 dans la hauteur : 5 × 3 × 2 = 30.' },
  ],
};
