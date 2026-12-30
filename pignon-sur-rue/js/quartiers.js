// Les cinq quartiers : couleurs du ciel (en bas, au milieu, en haut), sol, façades, et décor qui se lève étage après étage.
// Façade : [mur, brique foncée, brique claire, pierre, volet, fleur]
const F = {
  brique: ['#c4472f', '#9c3324', '#db6a4a', '#f7e6c4', '#1f6f5c', '#ffd447'],
  ocre: ['#eba92f', '#cf8a1d', '#f8c763', '#fff3d6', '#2c5aa8', '#e8463c'],
  creme: ['#f3dcae', '#dcbc83', '#fcedcd', '#ffffff', '#b8372c', '#e8567c'],
  vert: ['#4f9a78', '#37775b', '#74b896', '#f7ecd0', '#7a2f2a', '#ffd447'],
  bleu: ['#4a83b8', '#33658f', '#72a5d2', '#f6eed8', '#f0b52e', '#f2685a'],
  rose: ['#e98b86', '#cb6766', '#f6aca4', '#fff1dc', '#33658f', '#ffffff'],
  prune: ['#7d4a78', '#5e335b', '#9d6a97', '#f6dcc0', '#e0a52a', '#ff8fae'],
  ardoise: ['#55647d', '#3e4a61', '#74849e', '#eee5d2', '#c9463a', '#ffc94d'],
};
// Décor : [dessin, x (largeurs d'étage), hauteur, profondeur 0 à 1, options]. « ciel » arrive des airs.
export const QUARTIERS = [
  { id: 'place', nom: 'Grand-Place', prix: 0, max: 100, ciel: ['#ffe9b5', '#a9dcd2', '#4fa9bd'], loin: '#8fc5b9', sol: ['#d9b98a', '#b98f62', '#8c6848'], f: [F.brique, F.ocre, F.creme, F.vert, F.brique, F.rose],
    decor: [['beffroi', -.98, 3.5, .72], ['maison', 1.18, 2.35, .84, { f: F.ocre, v: 1 }], ['maison', -1.36, 1.95, .9, { f: F.rose, v: 0 }], ['fontaine', .98, .72, 1], ['reverbere', -.86, 1.15, 1], ['fanions', 0, .55, .8, { y: 2.55 }]] },
  { id: 'canal', nom: 'Quai des Cygnes', prix: 3000, max: 500, ciel: ['#ffd9c2', '#f3a6a0', '#7c86c2'], loin: '#c98f9f', eau: ['#4c7fa6', '#8db9cc'], sol: ['#c9a27e', '#9b6f58', '#4c7fa6'], f: [F.creme, F.rose, F.bleu, F.brique, F.vert, F.ocre],
    decor: [['moulin', 1.08, 2.7, .74], ['maison', -1.2, 2.5, .84, { f: F.bleu, v: 1 }], ['saule', -.98, 1.55, .95], ['pont', 1.12, .82, 1], ['cygne', -1.02, .4, 1.04], ['reverbere', .86, 1.15, 1]] },
  { id: 'port', nom: 'Vieux Port', prix: 20000, max: 2000, ciel: ['#fff0c9', '#7fd0dc', '#2f86bb'], loin: '#74b3c4', eau: ['#1f6f8f', '#66b9c4'], sol: ['#b9b3a2', '#86806f', '#1f6f8f'], f: [F.bleu, F.brique, F.ocre, F.ardoise, F.creme, F.vert],
    decor: [['phare', -1.05, 3.1, .74], ['maison', 1.26, 2.2, .86, { f: F.brique, v: 0 }], ['voilier', 1, 1.65, .97], ['caisses', -.98, .72, 1], ['bitte', .84, .36, 1.03], ['fanions', 0, .55, .8, { y: 2.5 }]] },
  { id: 'kermesse', nom: 'Rue de la Kermesse', prix: 100000, max: 10000, nuit: 1, ciel: ['#e0637a', '#5a3a86', '#1c1c52'], loin: '#4c2f72', sol: ['#7a5575', '#57395a', '#352241'], f: [F.prune, F.ocre, F.bleu, F.brique, F.vert, F.rose],
    decor: [['manege', 1.04, 1.75, .84], ['maison', -1.2, 2.6, .8, { f: F.prune, v: 1 }], ['chapiteau', -1.05, 1.3, .95], ['reverbere', .84, 1.15, 1], ['orgue', -.92, .74, 1.03], ['fanions', 0, .55, .8, { y: 2.55, lampe: 1 }]] },
  { id: 'neige', nom: 'Faubourg des Neiges', prix: 500000, max: 50000, neige: 1, nuit: 1, ciel: ['#f6d9dc', '#8fa9d6', '#3a4b8f'], loin: '#a9b9dd', sol: ['#f4f7ff', '#c9d6ef', '#94a7cf'], f: [F.ardoise, F.brique, F.prune, F.bleu, F.ocre, F.creme],
    decor: [['sapin', -1.02, 2.2, .86], ['maison', 1.2, 2.45, .84, { f: F.brique, v: 0 }], ['beffroi', -1.4, 3.1, .68], ['bonhomme', .96, .85, 1], ['reverbere', -.84, 1.15, 1], ['fanions', 0, .55, .8, { y: 2.55, lampe: 1 }]] },
];
// Plus haut, ces voyageurs du ciel arrivent un par un, d'un côté puis de l'autre.
export const VOYAGEURS = [['nuage', .5], ['cerfvolant', 1], ['nuage', .62], ['montgolfiere', 1.25], ['oies', .5], ['dirigeable', .72], ['nuage', .55], ['biplan', .62], ['lune', 1], ['etoile', .4], ['fusee', 1.1], ['planete', .85], ['comete', .6], ['etoile', .32], ['soucoupe', .6]];
