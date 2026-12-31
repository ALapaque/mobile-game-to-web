// Équipe, réglages et partie en cours, gardés dans le navigateur.
import { MIN, MAX, DUREE, conseil } from './regles.js';
import { PAQUETS, LIEUX } from './lieux.js';
const KEY = 'taupe-secret.v1', PHASES = ['distribue', 'enquete', 'accuse', 'lampe', 'fin'];
const ent = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const lire = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const equipe = l => { const js = (Array.isArray(l) ? l : []).filter(j => j && typeof j.nom === 'string').slice(0, MAX), pris = new Set(); return js.length < MIN ? null : js.map(j => { let k = ent(j.k, 0, MAX - 1) ? j.k : 0; while (pris.has(k)) k = (k + 1) % MAX; pris.add(k); return { nom: j.nom.slice(0, 12), k, pts: ent(j.pts, 0, 1e6) ? j.pts : 0 }; }); };
function valide(p, n) {
  const lieu = v => typeof v === 'string' && Object.hasOwn(LIEUX, v);
  if (!p || !PHASES.includes(p.phase) || !lieu(p.lieu) || !Array.isArray(p.planche) || p.planche.length > 16 || !p.planche.every(lieu) || !p.planche.includes(p.lieu)) return false;
  if (!Array.isArray(p.roles) || p.roles.length !== n || !p.roles.every(r => ent(r, 0, 5)) || !ent(p.taupe, 0, n - 1) || !ent(p.debut, 0, n - 1) || !ent(p.i, 0, n)) return false;
  if (!(p.duree >= 60 && p.duree <= 3600) || !(p.reste >= 0 && p.reste <= p.duree) || (p.phase === 'lampe' && !ent(p.cible, 0, n - 1))) return false;
  if (p.essai != null && !lieu(p.essai)) return false;
  return p.phase !== 'fin' || (['agents', 'taupe'].includes(p.gagne?.camp) && ['lampe', 'erreur', 'lieu', 'egalite'].includes(p.gagne.par));
}
export const save = { joueurs: [0, 1, 2, 3].map(k => ({ nom: '', k, pts: 0 })), auto: true, duree: conseil(4), roles: false, paquets: Object.keys(PAQUETS), vus: [], son: true, partie: null };
const d = lire(KEY);
if (d && typeof d === 'object') {
  save.joueurs = equipe(d.joueurs) || save.joueurs; const n = save.joueurs.length;
  save.auto = d.auto !== false; save.duree = save.auto || !ent(d.duree, ...DUREE) ? conseil(n) : d.duree; save.roles = d.roles === true; save.son = d.son !== false;
  const q = Array.isArray(d.paquets) ? d.paquets.filter(k => Object.hasOwn(PAQUETS, k)) : []; if (q.length) save.paquets = q;
  save.vus = Array.isArray(d.vus) ? d.vus.filter(v => typeof v === 'string').slice(-40) : [];
  if (valide(d.partie, n)) save.partie = d.partie;
} else {
  // Première partie : on reprend les prénoms du groupe qui joue déjà à Drôle de Mouton.
  const js = equipe(lire('drole-de-mouton.v1')?.joueurs); if (js) { save.joueurs = js.map(j => ({ ...j, pts: 0 })); save.duree = conseil(js.length); }
}
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
