// Règles : temps qu'il fait, risques, coefficients. Aucun dessin ici.
/** risque [a, b] : a chances sur b de se faire arroser, à chaque voie. */
export const METEOS = [
  { id: 'bruine', nom: 'Bruine', lieu: 'La campagne', voies: 24, risque: [1, 25] },
  { id: 'averse', nom: 'Averse', lieu: 'Le bord de mer', voies: 20, risque: [1, 8] },
  { id: 'deluge', nom: 'Déluge', lieu: 'La grande ville', voies: 16, risque: [1, 4] },
  { id: 'orage', nom: 'Orage', lieu: 'L’autoroute', voies: 12, risque: [2, 5] },
];
/** Coefficient après n voies. Jeu équitable : en moyenne on ne gagne ni ne perd, à l'arrondi près. */
export const coef = (m, n) => { const [a, b] = METEOS[m].risque; return n < 1 ? 1 : Math.floor(100 * (b / (b - a)) ** n + 1e-6) / 100; };
export const gain = (mise, m, n) => Math.floor(mise * coef(m, n) + 1e-6);
/** Tirage de la voie : vrai si la poule passe. Chaque voie est tirée à part, sans tenir compte de la mise ni du passé. */
export function passe(m) { const [a, b] = METEOS[m].risque, t = new Uint32Array(1), max = Math.floor(2 ** 32 / b) * b; do crypto.getRandomValues(t); while (t[0] >= max); return t[0] % b >= a; }
export const DEPART = 2000, SECOURS = 500, MIN = 10, MAX = 1e12;
const PAS = [1, 2, 5];
/** Mise ronde suivante ou précédente : 10, 20, 50, 100… */
export function palier(mise, sens) { const l = []; for (let d = 1; d <= 1e12; d *= 10) for (const p of PAS) if (p * d >= MIN) l.push(p * d); return sens > 0 ? l.find(v => v > mise) ?? mise : l.findLast?.(v => v < mise) ?? l.filter(v => v < mise).pop() ?? MIN; }
export const CHAPEAUX = [
  ['suroit', 'Le suroît', 0], ['bonnet', 'Le bonnet de bain', 1500], ['chantier', 'Le casque de chantier', 3000], ['canotier', 'Le canotier', 6000],
  ['canard', 'La bouée canard', 15000], ['chef', 'La toque', 40000], ['melon', 'Le chapeau melon', 100000], ['couronne', 'La couronne', 250000],
];
