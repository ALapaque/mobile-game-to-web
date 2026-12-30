// Tout l'équilibrage du jeu.
export const LANE = 2.25, ROOF = 2.5, RAMP = 4.4, UNIT = 7;          // largeur d'une voie, hauteur et pas des véhicules
export const SPEED = { start: 11.5, max: 27, ease: 2600 };           // m/s ; ease : mètres pour approcher du maximum
export const JUMP = { h: 1.85, spring: 3.9, slow: .66, fast: .52 };  // hauteur (m) et durée (s) au départ, à pleine vitesse
export const ROLL = .62, CHASE = 6, GRACE = 1.6, FLY = 6.6;
export const LIFE = { steps: 7, need: 3, lose: 8 };                    // la rue prend vie : paliers, réussites par palier, perte si l'on trébuche
export const ZONE = 480;                                              // longueur d'un quartier

const lv = (a, b) => l => a + b * l;
export const POWERS = [
  { id: 'aimant', name: 'Aimant', text: 'Attire les pièces des trois voies', time: lv(8, 2.5) },
  { id: 'ressort', name: 'Espadrilles à ressort', text: 'Saute jusque sur les toits', time: lv(9, 2.5) },
  { id: 'double', name: 'Points doublés', text: 'Chaque mètre compte double', time: lv(10, 3) },
  { id: 'casserole', name: 'Casserole', text: 'Encaisse un choc à ta place', time: lv(14, 5) },
  { id: 'volant', name: 'Cerf-volant', text: 'Survole le village et ses obstacles', time: lv(5, 1) },
];
export const COSTS = [300, 800, 1800, 4000, 9000];
export const power = id => POWERS.find(p => p.id === id);

export const SKINS = [
  { id: 'filou', name: 'Filou', cost: 0 },
  { id: 'marin', name: 'Matelot', cost: 800 },
  { id: 'chef', name: 'Marmiton', cost: 2000 },
  { id: 'polaire', name: 'Polaire', cost: 4500 },
  { id: 'nuit', name: 'Cambrioleur', cost: 9000 },
  { id: 'roi', name: 'Roi-Soleil', cost: 20000 },
];
export const reviveCost = n => 150 * 3 ** n;

/* Défis : trois à la fois. Une fois réussis, le multiplicateur de points monte d'un cran. */
const M = [
  ['pieces', 'Ramasse {n} pièces en une course', l => 60 + 50 * l], ['metres', 'Cours {n} m sans te faire prendre', l => 500 + 350 * l], ['sauts', 'Saute {n} fois en une course', l => 12 + 8 * l],
  ['roulades', 'Fais {n} roulades en une course', l => 8 + 6 * l], ['bonus', 'Attrape {n} bonus en une course', l => 2 + l], ['toits', 'Cours {n} m sur les toits en une course', l => 40 + 45 * l],
  ['points', 'Marque {n} points en une course', l => 1500 + 2500 * l * (1 + l * .3)], ['courses', 'Termine {n} courses', l => 3 + l, true], ['total', 'Ramasse {n} pièces en tout', l => 200 + 250 * l, true],
];
export const MAX_MULT = 30;
export function missions(set) {
  const l = Math.min(12, Math.floor(set / 1.5));
  return [0, 1, 2].map(i => { const [stat, text, f, sum] = M[(set * 3 + i * (set % 2 ? 4 : 1) + (set % 2 ? i : 0)) % M.length], n = Math.round(f(l) / (f(l) > 100 ? 50 : 1)) * (f(l) > 100 ? 50 : 1); return { stat, n, sum: !!sum, text: text.replace('{n}', n.toLocaleString('fr-FR')) }; });
}
export const missionPay = set => 150 + 50 * Math.min(set, 17);
