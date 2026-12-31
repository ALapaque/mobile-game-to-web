// Village, réglages et partie en cours, gardés dans le navigateur.
import { MIN, MAX, SPECIAUX, ROLES, borne, conseil } from './regles.js';
import { CONTES } from './recits.js';
const KEY = 'entre-chien-et-loup.v1', PHASES = ['cartes', 'place', 'conte', 'nuit', 'aube', 'debat', 'vote', 'verdict', 'fin'], CAMPS = ['village', 'loups', 'amoureux', 'fou', 'personne'];
const fresh = () => ({ joueurs: Array.from({ length: 6 }, (_, k) => ({ nom: '', k, v: 0 })), ...conseil(6), auto: true, revele: true, amoureux: false, humain: false, duree: 0, son: true, trois: true, contes: [], parties: 0, partie: null });
const ent = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
function valide(p, n) {
  const j = i => ent(i, 0, n - 1), jn = i => i == null || j(i);
  if (!p || !PHASES.includes(p.phase) || !Array.isArray(p.roles) || p.roles.length !== n || !p.roles.every(r => ROLES[r]) || !p.roles.includes('loup') || !CONTES.some(c => c.id === p.conte)) return false;
  if (!Array.isArray(p.morts) || !p.morts.every(j) || new Set(p.morts).size !== p.morts.length || !ent(p.i, 0, n) || !ent(p.nuit, 0, 99) || !ent(p.e, 0, 9) || !jn(p.garde)) return false;
  if (p.coeurs != null && !(Array.isArray(p.coeurs) && p.coeurs.length === 2 && p.coeurs.every(j) && p.coeurs[0] !== p.coeurs[1])) return false;
  if (!Array.isArray(p.file) || !p.file.every(a => a && ['mort', 'tir'].includes(a.t) && j(a.i)) || !p.choix || typeof p.choix !== 'object' || !['berger', 'voyante', 'loup', 'poison'].every(k => jn(p.choix[k]))) return false;
  return p.phase === 'fin' ? CAMPS.includes(p.camp) : p.camp == null;
}
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY));
  if (d) {
    const js = Array.isArray(d.joueurs) ? d.joueurs.filter(j => j && typeof j.nom === 'string').slice(0, MAX) : [];
    if (js.length >= MIN) save.joueurs = js.map((j, i) => ({ nom: j.nom.slice(0, 12), k: ent(j.k, 0, MAX - 1) ? j.k : i, v: ent(j.v, 0, 1e6) ? j.v : 0 }));
    const n = save.joueurs.length; save.auto = d.auto !== false;
    Object.assign(save, save.auto ? conseil(n) : borne(n, +d.loups, Array.isArray(d.speciaux) ? d.speciaux : SPECIAUX));
    save.revele = d.revele !== false; save.son = d.son !== false; save.trois = d.trois !== false; save.amoureux = d.amoureux === true; save.humain = d.humain === true; save.duree = [0, 3, 5].includes(d.duree) ? d.duree : 0;
    save.contes = Array.isArray(d.contes) ? d.contes.filter(v => CONTES.some(c => c.id === v)).slice(-CONTES.length) : []; save.parties = ent(d.parties, 0, 1e6) ? d.parties : 0;
    if (valide(d.partie, n)) save.partie = d.partie;
  }
} catch { /* stockage indisponible ou abîmé : nouveau village */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
