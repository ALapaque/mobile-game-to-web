// Tout l'équilibrage du jeu : campeurs, nains, étapes, camping.
export const ROAD = 4.7, SPEED = 6.2, RUSH = 15;                       // demi-largeur de la route, vitesse (m/s), vitesse sur les flèches
export const GROW = 1.068;                                              // ce que gagnent les nains à chaque étape
export const SLOTS = [[-.8, .95], [.8, .95], [0, -.55], [-1.45, -.35], [1.45, -.35]];   // deux devant, trois derrière : [côté, avant]

// Trois familles : chacune a l'avantage sur la suivante.
export const FAMILLES = {
  plage: { name: 'Plage', bat: 'montagne', c: '#1c6fc4' },
  montagne: { name: 'Montagne', bat: 'campagne', c: '#7a4bb0' },
  campagne: { name: 'Campagne', bat: 'plage', c: '#26813f' },
};
export const bonusFamille = n => n >= 5 ? .2 : n === 4 ? .15 : n === 3 ? .1 : 0;

// hp : santé, atk : dégâts par tir, rate : tirs par seconde, n : tirs à la fois, spread : dispersion, pierce : nains traversés
export const ROLES = {
  costaud: { name: 'Costaud', text: 'Encaisse devant', hp: 270, atk: 5, rate: 1.5, n: 2, spread: .13, range: 15, pierce: 0 },
  tireur: { name: 'Tireur', text: 'Frappe fort et loin', hp: 112, atk: 17, rate: 1.25, n: 1, spread: .008, range: 32, pierce: 2 },
  arroseur: { name: 'Arroseur', text: 'Arrose sans arrêt', hp: 122, atk: 5.4, rate: 4.2, n: 1, spread: .05, range: 25, pierce: 0 },
  soutien: { name: 'Soutien', text: 'Aide toute l’équipe', hp: 145, atk: 6.4, rate: 1.9, n: 1, spread: .03, range: 26, pierce: 0 },
};
// ult : le coup spécial (k : mécanique dans sim.js, p : puissance)
export const HEROS = [
  { id: 'bernadette', name: 'Bernadette', job: 'routière', fam: 'campagne', role: 'costaud', ult: { k: 'souffle', p: 7, name: 'Coup de klaxon', text: 'Repousse et assomme toute la nuée' } },
  { id: 'raymond', name: 'Raymond', job: 'champion de pétanque', fam: 'campagne', role: 'tireur', ult: { k: 'bombe', n: 1, p: 26, r: 4, name: 'Le carreau', text: 'Une boule géante sur le plus gros' } },
  { id: 'colette', name: 'Colette', job: 'infirmière', fam: 'campagne', role: 'soutien', ult: { k: 'soin', p: .25, name: 'Tournée de sirop', text: 'Soigne tout le monde et relève un blessé' } },
  { id: 'suzette', name: 'Suzette', job: 'crêpière', fam: 'campagne', role: 'arroseur', ult: { k: 'salve', n: 18, p: 5, name: 'Pluie de crêpes', text: 'Des crêpes brûlantes sur les plus proches' } },
  { id: 'gaston', name: 'Gaston', job: 'facteur', fam: 'campagne', role: 'arroseur', ult: { k: 'bombe', n: 4, p: 14, r: 2.8, name: 'Colis express', text: 'Quatre colis qui explosent' } },
  { id: 'marcel', name: 'Marcel', job: 'maître-nageur', fam: 'plage', role: 'costaud', ult: { k: 'bouclier', p: 4.5, name: 'Bouée géante', text: 'Protège toute l’équipe un instant' } },
  { id: 'odile', name: 'Odile', job: 'reine du parasol', fam: 'plage', role: 'costaud', ult: { k: 'souffle', p: 9, name: 'Coup de parasol', text: 'Balaie la nuée d’un coup de vent' } },
  { id: 'loic', name: 'Loïc', job: 'surfeur', fam: 'plage', role: 'tireur', ult: { k: 'rouleau', p: 15, name: 'La grande vague', text: 'Une vague emporte tout sur son passage' } },
  { id: 'paulette', name: 'Paulette', job: 'mamie au tuyau', fam: 'plage', role: 'arroseur', ult: { k: 'rafale', p: 5, name: 'Robinet à fond', text: 'Triple sa cadence pendant cinq secondes' } },
  { id: 'gino', name: 'Gino', job: 'glacier', fam: 'plage', role: 'soutien', ult: { k: 'gel', p: 3.6, name: 'Boule vanille', text: 'Gèle tous les nains sur place' } },
  { id: 'bruno', name: 'Bruno', job: 'bûcheron', fam: 'montagne', role: 'costaud', ult: { k: 'rouleau', p: 44, name: 'Tronc lancé', text: 'Un tronc dévale la route' } },
  { id: 'greta', name: 'Greta', job: 'bergère', fam: 'montagne', role: 'costaud', ult: { k: 'gel', p: 2.8, name: 'Grande cloche', text: 'Assomme tout le monde en sonnant' } },
  { id: 'elise', name: 'Élise', job: 'skieuse', fam: 'montagne', role: 'tireur', ult: { k: 'bombe', n: 7, p: 7, r: 2.6, name: 'Avalanche', text: 'Des boules de neige tombent du ciel' } },
  { id: 'yann', name: 'Yann', job: 'alpiniste', fam: 'montagne', role: 'arroseur', ult: { k: 'salve', n: 14, p: 6.5, name: 'Volée de piolets', text: 'Des piolets qui trouvent leur cible' } },
  { id: 'firmin', name: 'Firmin', job: 'joueur de cor', fam: 'montagne', role: 'soutien', ult: { k: 'fanfare', p: 7, name: 'Appel des cimes', text: 'Toute l’équipe frappe bien plus fort' } },
];
export const hero = id => HEROS.find(h => h.id === id);
export const DEPART = ['bernadette', 'raymond', 'colette'], CADEAUX = { 1: 'suzette', 3: 'marcel' };   // rencontrés au bout de ces étapes
export const ETOILES = [2, 3, 4, 5, 6];                                // cartes postales pour chaque étoile

// Armes de la route, trouvées dans les tonneaux
export const ARMES = [
  { id: 'eau', name: 'Pistolet à eau', dmg: 1, rate: 1, speed: 26 },
  { id: 'balles', name: 'Lance-balles', dmg: 1.4, rate: 1, speed: 30 },
  { id: 'jet', name: 'Jet haute pression', dmg: 1.05, rate: 1.65, speed: 36, pierce: 1 },
  { id: 'pasteque', name: 'Canon à pastèques', dmg: 1.95, rate: .95, speed: 24, splash: 1.5 },
  { id: 'fusee', name: 'Lance-fusées', dmg: 2.7, rate: 1, speed: 30, splash: 1.9 },
];

// hp et hit en unités de l'étape ; v : pas vers l'équipe (m/s)
export const NAINS = {
  nain: { hp: 30, hit: 26, v: 2, r: .42, h: 1, coin: 1 },
  patin: { hp: 20, hit: 26, v: 6.5, r: .42, h: 1, coin: 1 },
  bombe: { hp: 24, hit: 52, v: 2.6, r: .45, h: 1, coin: 2, boom: 2.5 },
  lanceur: { hp: 100, hit: 40, v: 0, r: .5, h: 1.25, coin: 4 },
  gros: { hp: 520, hit: 75, v: 1.3, r: .95, h: 2.1, coin: 9 },
};

// moves : attaques jouées tour à tour (voir MOVES dans sim.js)
export const BOSS = [
  { id: 'barbu', name: 'Le Grand Barbu', moves: ['pilon', 'pilon', 'appel'], hint: 'Il écrase l’endroit où tu es. Bouge dès que le sol rougit.' },
  { id: 'brouette', name: 'Monsieur Brouette', moves: ['charge', 'charge', 'pilon'], hint: 'Il fonce tout droit. Écarte-toi du couloir rouge.' },
  { id: 'pecheur', name: 'Le Pêcheur', moves: ['rangs', 'rangs', 'appel'], hint: 'Ses lignes balaient la place. Glisse-toi entre deux.' },
  { id: 'jardiniere', name: 'La Jardinière', moves: ['flaques', 'pluie', 'flaques'], hint: 'Ses flaques restent au sol. Garde-toi une issue.' },
  { id: 'flamant', name: 'Le Flamant Rose', hp: .92, moves: ['anneau', 'pilon', 'anneau', 'charge'], hint: 'Quand il tape du pied, colle-toi à lui ou fuis très loin.' },
  { id: 'accordeon', name: 'L’Accordéoniste', moves: ['souffle', 'appel', 'souffle', 'anneau'], hint: 'Sa musique part en éventail. Passe sur le côté.' },
  { id: 'meunier', name: 'Le Meunier', hp: .95, moves: ['ailes', 'pluie', 'ailes'], hint: 'Les ailes tournent au sol. Tourne avec elles.' },
  { id: 'champignon', name: 'Le Roi Champignon', hp: 1.05, moves: ['pluie', 'flaques', 'souffle', 'rangs', 'appel'], hint: 'Il connaît tous les tours. Regarde bien le sol.' },
];
export const bossFor = L => BOSS[(L - 1) % BOSS.length];
export const isBig = L => L % 10 === 0;
export const familleFor = L => ['plage', 'campagne', 'montagne'][Math.floor((L - 1) / 2) % 3];

// Une région toutes les dix étapes
export const REGIONS = ['La nationale des platanes', 'La corniche', 'Le col enneigé', 'La forêt rousse', 'La rocade de nuit'];
export const regionFor = L => Math.floor((L - 1) / 10) % REGIONS.length;

// Nouveautés : annoncées une fois, puis présentes à toutes les étapes suivantes
export const NEUF = [
  { L: 2, id: 'pari', name: 'Portails à risque', text: 'Le portail rouge lâche une nuée. Bats-la pour un gros lot.' },
  { L: 3, id: 'fleche', name: 'Zones de vitesse', text: 'Roule sur les flèches : plus rien ne t’arrête.' },
  { L: 4, id: 'patin', name: 'Nains à roulettes', text: 'Ils foncent bien plus vite que les autres.' },
  { L: 6, id: 'bombe', name: 'Nains bouteille de gaz', text: 'Tire dessus au milieu des autres.' },
  { L: 8, id: 'lanceur', name: 'Lanceurs de pommes', text: 'Évite les ronds rouges au sol.' },
  { L: 11, id: 'mystere', name: 'Portails mystère', text: 'Ravitaillement ou nuée ? Personne ne sait.' },
];
export const has = (L, id) => L >= NEUF.find(n => n.id === id).L;

const dur = L => Math.min(1, Math.max(0, L - 6) / 36);                                                     // la difficulté monte jusqu'à l'étape 42
export const unit = (L, p) => (1 + 1.15 * dur(L)) * GROW ** (L - 1) * (1 + 1.9 * p) * (L < 4 ? .7 + .1 * (L - 1) : 1);       // résistance des nains ; p : avancée dans l'étape
export const hurt = L => (1 + .55 * dur(L)) * GROW ** (L - 1) * (L < 4 ? .55 + .15 * (L - 1) : 1);                              // force de leurs coups
export const length = L => Math.min(430, 250 + L * 14);
export const bossHp = L => 21000 * (1 + 1.2 * dur(L)) * GROW ** (L - 1) * (bossFor(L).hp || 1) * (isBig(L) ? 1.35 : 1) * (L < 6 ? .3 + .14 * (L - 1) : 1);

/* ---------- campeurs ---------- */
export const LV = 1.055;
export const heroCost = l => Math.round(20 * GROW ** (l - 1));          // grillades pour passer au niveau suivant
export const cap = camp => 5 * camp;                                   // niveau maximal des campeurs selon l'accueil
export const starMul = s => 1 + .15 * s;

/* ---------- camping ---------- */
export const BATIMENTS = [
  { id: 'accueil', name: 'Accueil', need: 1, cost: l => 170 * 1.36 ** (l - 1), show: l => `Campeurs jusqu’au niveau ${cap(l)}` },
  { id: 'atelier', name: 'Atelier', need: 1, cost: l => 60 * 1.17 ** (l - 1), show: l => `Dégâts +${(l - 1) * 4} %` },
  { id: 'buvette', name: 'Buvette', need: 1, cost: l => 70 * 1.17 ** (l - 1), show: l => `${rate('buvette', l).toLocaleString('fr-FR')} grillades par heure` },
  { id: 'infirmerie', name: 'Infirmerie', need: 2, cost: l => 60 * 1.17 ** (l - 1), show: l => `Santé +${(l - 1) * 4} %` },
  { id: 'brocante', name: 'Brocante', need: 2, cost: l => 80 * 1.17 ** (l - 1), show: l => `${rate('brocante', l).toLocaleString('fr-FR')} pièces par heure` },
  { id: 'cabine', name: 'Cabine', need: 1, max: 1, cost: () => 0, show: () => 'Appelle des renforts' },
];
export const batiment = id => BATIMENTS.find(b => b.id === id);
export const CAMP_MAX = 40, HEURES = 8;
export const maxFor = (id, camp) => id === 'accueil' ? CAMP_MAX : id === 'cabine' ? 1 : camp * 2;
export function rate(id, l) { return l ? Math.round((id === 'buvette' ? 70 : 60) * 1.14 ** (l - 1)) : 0; }

/* ---------- gains ---------- */
export const prime = L => ({ pieces: Math.round(90 * GROW ** (L - 1) * (isBig(L) ? 2 : 1)), grillades: Math.round(105 * GROW ** (L - 1) * (isBig(L) ? 2 : 1)) });
export const coinValue = L => .55 * GROW ** (L - 1);
