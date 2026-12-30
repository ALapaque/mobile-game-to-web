// Toutes les valeurs d'équilibrage du jeu sont ici.
export let LANES = 2, ROAD = 4.5, LW = 4.5;   // nombre de voies, demi-largeur de la route, largeur d'une voie
export const setLanes = n => { LANES = n; ROAD = n > 2 ? 5.4 : 4.5; LW = ROAD * 2 / n; };
export const laneX = i => (i - (LANES - 1) / 2) * LW;
export const laneAt = x => Math.max(0, Math.min(LANES - 1, Math.floor((x + ROAD) / LW)));

// Le jeu se complique par étapes : chacune reste active pour tous les niveaux suivants.
export const STEPS = [
  { level: 6,  id: 'lanes',   name: 'Trois voies',        hint: 'Le pont a trois voies. Glisse pour choisir la tienne' },
  { level: 8,  id: 'walls',   name: 'Barrages',           hint: 'Des barrages ferment des voies. Passe par l’ouverture' },
  { level: 11, id: 'slide',   name: 'Panneaux mobiles',   hint: 'Des panneaux échangent leur place. Attends avant de choisir' },
  { level: 14, id: 'mystery', name: 'Panneaux mystère',   hint: 'Un panneau « ? » se dévoile au dernier moment' },
  { level: 17, id: 'double',  name: 'Doubles portiques',  hint: 'Deux rangées de panneaux se suivent. Prépare le coup d’après' },
];
export const has = (L, id) => L >= STEPS.find(s => s.id === id).level;
export const lanesFor = L => has(L, 'lanes') ? 3 : 2;
export const MAX_SHOWN = 70;        // soldats dessinés (au-delà, seul le compteur monte)
export const MAX_SQUAD = 9999;      // garde-fou pour l’affichage, loin au-dessus des pics observés (environ 800)
export const SPEED = 6;             // vitesse d'avancée de l'escouade

// dmg : dégâts par balle, rate : tirs par seconde, n : balles par tir
export const WEAPONS = [
  { id: 'pistolet',   name: 'Pistolet',      dmg: 1,   rate: 2.4, n: 1, spread: .015, speed: 30, range: 26 },
  { id: 'smg',        name: 'Mitraillette',  dmg: .8,  rate: 5,   n: 1, spread: .05,  speed: 32, range: 25 },
  { id: 'pompe',      name: 'Fusil à pompe', dmg: 1.1, rate: 1.7, n: 4, spread: .13,  speed: 30, range: 20 },
  { id: 'assaut',     name: 'Fusil d’assaut', dmg: 1.9, rate: 5, n: 1, spread: .025, speed: 38, range: 31, pierce: 1 },
  { id: 'roquette',   name: 'Lance-roquettes', dmg: 9, rate: 1.1, n: 1, spread: .02,  speed: 24, range: 31, splash: 1.7 },
  { id: 'minigun',    name: 'Minigun',       dmg: 2,   rate: 9,   n: 1, spread: .05,  speed: 40, range: 30, pierce: 1 },
];

export const ZOMBIES = {
  walker: { hp: 1,   v: 1.3, r: .42, hit: 1, coin: 1, scale: 1 },
  runner: { hp: .7,  v: 4.6, r: .4,  hit: 1, coin: 1, scale: .92 },
  brute:  { hp: 11,  v: .7,  r: .85, hit: 5, coin: 8, scale: 1.75 },
};

// Un boss par niveau, puis on recommence au 21. moves : attaques jouées tour à tour (voir MOVES dans sim.js),
// hp : multiplicateur de vie, blink : change de voie, drain : se soigne quand il touche, cry : cri d'arrivée et hauteur. Les niveaux 5, 10, 15 et 20 sont géants.
export const BOSSES = [
  { id: 'colosse',  name: 'Le Colosse',   cry: ['Roar', 0.9], moves: ['slamPlus'], hint: 'Il frappe une voie entière. Change de voie quand elle rougit.' },
  { id: 'cracheuse', name: 'La Cracheuse', fem: true, cry: ['Beast', 1.2], moves: ['spit'], hint: 'Elle vise ta position. Reste en mouvement.' },
  { id: 'boucher',  name: 'Le Boucher',   cry: ['Roar', 1], moves: ['charge'], hint: 'Il charge tout droit. Écarte-toi de sa voie.' },
  { id: 'reine',    name: 'La Reine', fem: true, cry: ['Scream', 0.9], moves: ['court'], hint: 'Elle appelle sa horde sans arrêt. Nettoie avant de viser.' },
  { id: 'docker',   name: 'Le Docker',    cry: ['Beast', 0.9], moves: ['roll', 'roll', 'slam'], hint: 'Il fait rouler des barils. Glisse-toi entre eux.' },

  { id: 'spectre',  name: 'Le Spectre',   blink: true, cry: ['Ghost', 1], moves: ['spit', 'slam'], style: 'ghost', hint: 'Il disparaît et change de voie. Ne le perds pas de vue.' },
  { id: 'mariee',   name: 'La Mariée', fem: true, cry: ['Scream', 1.12], moves: ['double'], hint: 'Elle frappe ta voie, puis toutes les autres. Sors, puis reviens.' },
  { id: 'savant',   name: 'Le Savant fou', cry: ['Laugh', 1.15], moves: ['beam'], hint: 'Son rayon te suit. Ne t’arrête jamais.' },
  { id: 'clown',    name: 'Le Clown',     cry: ['Laugh', 1.35], moves: ['rain', 'runners'], style: 'candy', hint: 'Il jongle avec des bombes. Vise les trous entre les cercles.' },
  { id: 'comte',    name: 'Le Comte',     blink: true, drain: true, hp: .9, cry: ['Laugh', 0.8], moves: ['slam', 'runners', 'spit'], style: 'blood', hint: 'Il se soigne quand il te touche. Esquive tout.' },

  { id: 'yeti',     name: 'Le Yéti',      cry: ['Beast', 1], moves: ['roll', 'jump'], style: 'ice', hint: 'Évite ses boules de neige, puis quitte le cercle quand il saute.' },
  { id: 'sorciere', name: 'La Sorcière des glaces', fem: true, cry: ['Scream', 1.22], moves: ['spit', 'rain'], style: 'ice', hint: 'Sa glace te ralentit. Garde de la distance.' },
  { id: 'viking',   name: 'Le Viking',    hp: .85, cry: ['Roar', 1.1], moves: ['guard', 'charge', 'slam'], hint: 'Son bouclier arrête tes balles. Garde ta frappe pour après.' },
  { id: 'catcheur', name: 'Le Catcheur',  cry: ['Beast', 1.25], moves: ['jump', 'jump', 'charge'], hint: 'Il te saute dessus. Sors du cercle.' },
  { id: 'blizzard', name: 'Le Roi du blizzard', hp: .9, cry: ['Beast', 0.78], moves: ['wind', 'roll', 'wind', 'spit'], style: 'ice', hint: 'Son souffle te pousse vers la voie rouge. Glisse à fond de l’autre côté.' },

  { id: 'chimiste', name: 'Le Chimiste',  hp: .75, cry: ['Roar', 1.2], moves: ['puddles'], hint: 'Ses flaques restent au sol. Garde-toi une issue.' },
  { id: 'infirmiere', name: 'L’Infirmière', fem: true, hp: .8, cry: ['Scream', 1], moves: ['patients', 'spit', 'spit'], style: 'blood', hint: 'Ses patients la protègent. Abats-les d’abord.' },
  { id: 'artificier', name: 'L’Artificier', cry: ['Laugh', 0.95], moves: ['barrage', 'rain'], style: 'fire', hint: 'Ses obus balaient la route. Passe derrière la vague.' },
  { id: 'cyborg',   name: 'Le Cyborg',    hp: .85, cry: ['Machine', 1], moves: ['beam', 'guard', 'double'], hint: 'Laser, blindage, double frappe : attends que son armure tombe.' },
  { id: 'empereur', name: 'L’Empereur',   hp: .9, cry: ['Roar', 0.75], moves: ['slam', 'beam', 'roll', 'jump', 'runners', 'barrage'], style: 'fire', hint: 'Il connaît toutes les attaques. Regarde bien le sol.' },
];

export const THEMES = [
  { name: 'Pont du Couchant', tree: [1.15, 1, .8], fog: 0xf6a869, top: 0xd9566b, glow: 0xffe08a, city: 0xc9685f, mote: 0xffd27a, sea: 0x2d7f91, road: 0xb9a99c, steel: 0xc8452f, sky: 0xffe0bd, ground: 0x8a5a6b, sun: 0xffd9a0 },
  { name: 'Pont de Minuit', tree: [.75, 1, 1.35], night: true,   fog: 0x3f56a3, top: 0x141c4a, glow: 0xf4f1d8, city: 0x26346f, mote: 0xbfe0ff, sea: 0x1d2f6e, road: 0x8d93b5, steel: 0x4b5fc4, sky: 0xc3d0ff, ground: 0x4a4a8c, sun: 0xdfe6ff },
  { name: 'Pont du Givre', tree: [1.7, 1.45, 2.2],    fog: 0xcfe6ee, top: 0x5fa9cf, glow: 0xffffff, city: 0x9cc3d6, mote: 0xffffff, sea: 0x7fb7cb, road: 0xd5dde2, steel: 0x3f7fa8, sky: 0xffffff, ground: 0x8fb0c4, sun: 0xfff4e0 },
  { name: 'Pont Toxique', tree: [1.5, .8, 1.9],     fog: 0xc9c653, top: 0x6b7a22, glow: 0xf9ffb0, city: 0x8d9234, mote: 0xe2ff5a, sea: 0x7d8f2a, road: 0xaaa588, steel: 0x7a4b8f, sky: 0xf6f3b0, ground: 0x6d6a3a, sun: 0xfff3a6 },
];

export const UPGRADES = [
  { id: 'squad',  name: 'Soldats',  max: 40, cost: l => Math.round(40 * 1.24 ** l),  show: l => `${3 + l} au départ` },
  { id: 'weapon', name: 'Arme',     max: 5,  cost: l => [250, 900, 3200, 11000, 32000][l], show: l => WEAPONS[l].name },
  { id: 'damage', name: 'Dégâts',   max: 60, cost: l => Math.round(50 * 1.22 ** l),  show: l => `+${l * 12} %` },
  { id: 'armor',  name: 'Gilets',   max: 12, cost: l => Math.round(90 * 1.5 ** l),   show: l => `${l * 5} % parés` },
  { id: 'strike', name: 'Frappe',   max: 4,  cost: l => [200, 900, 4000, 15000][l],  show: l => l + 1 > 1 ? `${l + 1} par niveau` : '1 par niveau' },
  { id: 'loot',   name: 'Butin',    max: 20, cost: l => Math.round(80 * 1.38 ** l),  show: l => `+${l * 10} %` },
];

export const bossFor = L => BOSSES[(L - 1) % BOSSES.length];
export const isBig = L => L % 5 === 0;
export const themeFor = L => THEMES[Math.floor((L - 1) / 5) % THEMES.length];
export const zombieHp = L => 1.6 * 1.2 ** (L - 1);
export const bossHp = L => (1100 + 420 * L) * 1.17 ** (L - 1) * (isBig(L) ? 1.5 : 1) * (bossFor(L).hp || 1);
export const levelReward = L => Math.round((60 + 25 * L) * (isBig(L) ? 2 : 1));
export const bossName = L => bossFor(L).name + (isBig(L) ? (bossFor(L).fem ? ' géante' : ' géant') : '');
