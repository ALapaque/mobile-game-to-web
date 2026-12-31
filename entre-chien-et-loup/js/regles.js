// Règles, sans affichage.
// Une partie : roles[i], morts (dans l'ordre), choix de la nuit, et file = ce qui reste à annoncer.
export const MIN = 5, MAX = 16, SPECIAUX = ['voyante', 'berger', 'herboriste', 'braconnier', 'fou'], ORDRE = ['berger', 'voyante', 'loup', 'herboriste'];
export const ROLES = {
  loup: ['Loup-garou', 'Chaque nuit, dévore quelqu’un avec ta meute. Le jour, prends un air innocent.'],
  villageois: ['Villageois', 'Tu n’as que ta langue et ton flair. Écoute, doute, et trouve les loups.'],
  voyante: ['Voyante', 'Chaque nuit, regarde la carte de quelqu’un. N’en parle pas trop vite.'],
  berger: ['Berger', 'Chaque nuit, ton chien protège une maison des loups. Jamais deux fois de suite la même.'],
  herboriste: ['Herboriste', 'Une seule fois chacun : un remède pour sauver, un poison pour éliminer.'],
  braconnier: ['Braconnier', 'Si tu quittes la partie, tu tires une dernière fois, sur qui tu veux.'],
  fou: ['Fou du village', 'Tu gagnes en solitaire si le village vote pour te chasser. Sois louche.'],
};
export const melange = (l, h = Math.random) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
export const maxLoups = n => Math.min(4, Math.floor((n - 1) / 2));
/** Le mélange proposé pour n joueurs. */
export function conseil(n) {
  const loups = n < 7 ? 1 : n < 12 ? 2 : n < 16 ? 3 : 4, s = { voyante: true, berger: true, herboriste: n >= 7, braconnier: n === 6 || n >= 8, fou: n >= 10 };
  return { loups, speciaux: SPECIAUX.filter(k => s[k]) };
}
/** Ramène un choix à la main dans ce qui est jouable. */
export function borne(n, loups, speciaux) {
  loups = Math.max(1, Math.min(maxLoups(n), Math.round(loups) || 1));
  return { loups, speciaux: SPECIAUX.filter(k => speciaux.includes(k)).slice(0, n - loups) };
}
export function creer(n, { loups, speciaux, revele, amoureux }, conte, h = Math.random) {
  const roles = melange([...Array(loups).fill('loup'), ...speciaux, ...Array(n - loups - speciaux.length).fill('villageois')], h);
  return { phase: 'cartes', i: 0, roles, conte, revele: !!revele, coeurs: amoureux ? melange(roles.map((_, i) => i), h).slice(0, 2) : null, morts: [], nuit: 0, e: 0, garde: null, remede: true, poison: true, choix: {}, file: [], camp: null };
}
export const vivant = (p, i) => !p.morts.includes(i);
export const vivants = p => p.roles.map((_, i) => i).filter(i => vivant(p, i));
export const tient = (p, role) => vivants(p).filter(i => p.roles[i] === role);
/** Les rôles que le narrateur appelle cette nuit. Un rôle disparu est encore appelé tant que le village ignore qu'il a disparu. */
export const etapes = p => ORDRE.filter(r => p.roles.includes(r) && (!p.revele || tient(p, r).length));
export function debutNuit(p) { p.nuit++; p.e = 0; p.choix = {}; p.phase = 'nuit'; }
/** Maisons qu'un rôle peut choisir. */
export function cibles(p, role) {
  const v = vivants(p);
  return role === 'loup' ? v.filter(i => p.roles[i] !== 'loup') : role === 'berger' ? v.filter(i => i !== p.garde) : role === 'voyante' ? v.filter(i => p.roles[i] !== 'voyante') : role === 'herboriste' ? (p.poison ? v.filter(i => p.roles[i] !== 'herboriste') : []) : v;
}
/** Fin de la nuit : prépare les annonces du matin, dans un ordre tiré au sort pour ne pas dire de quoi chacun est mort. */
export function aube(p, h = Math.random) {
  const c = p.choix, m = new Set();
  if (c.loup != null && !c.soin && c.berger !== c.loup) m.add(c.loup);
  if (c.poison != null) m.add(c.poison);
  if (c.soin) p.remede = false; if (c.poison != null) p.poison = false;
  p.garde = c.berger ?? null; p.file = melange([...m], h).map((i, k) => ({ t: 'mort', i, via: k ? 'aussi' : 'nuit' })); p.phase = 'aube'; p.nuitFinie = p.nuit; p.choix = {};
}
/** Applique la première annonce de la file. Sans effet si elle l'a déjà été (page rechargée). */
export function meurt(p) {
  const a = p.file[0]; if (a?.t !== 'mort' || a.fait) return; a.fait = true; if (vivant(p, a.i)) p.morts.push(a.i);
  if (p.roles[a.i] === 'braconnier') p.file.push({ t: 'tir', i: a.i });
  const c = p.coeurs; if (c?.includes(a.i)) { const o = c[0] === a.i ? c[1] : c[0]; if (vivant(p, o) && !p.file.some(x => x.t === 'mort' && x.i === o)) p.file.splice(1, 0, { t: 'mort', i: o, via: 'chagrin' }); }
}
export const visables = p => vivants(p).filter(i => !p.file.some(a => a.t === 'mort' && a.i === i));
/** Le braconnier a choisi (null : il tire en l'air). */
export function tire(p, i) { p.file.shift(); if (i != null) p.file.unshift({ t: 'mort', i, via: 'tir' }); }
export const couple = p => { const c = p.coeurs; return c && (p.roles[c[0]] === 'loup') !== (p.roles[c[1]] === 'loup') ? c : null; };   // un loup et une autre âme : ils jouent à deux
export function issue(p) {
  const v = vivants(p), l = tient(p, 'loup').length, c = couple(p);
  if (!v.length) return 'personne'; if (!l) return 'village';
  if (c && c.every(i => vivant(p, i))) return v.length === 2 ? 'amoureux' : null;
  return l >= v.length - l ? 'loups' : null;
}
export function gagnants(p) {
  const c = couple(p) || [], tous = p.roles.map((_, i) => i);
  if (p.camp === 'amoureux') return c; if (p.camp === 'personne') return [];
  return tous.filter(i => { const r = p.roles[i]; return p.camp === 'fou' ? r === 'fou' : !c.includes(i) && (p.camp === 'loups' ? r === 'loup' : r !== 'loup' && r !== 'fou'); });
}
