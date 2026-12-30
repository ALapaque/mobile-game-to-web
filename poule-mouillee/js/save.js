// Progression, gardée dans le navigateur.
import { DEPART, METEOS, CHAPEAUX, MAX, MIN, gain } from './regles.js';
const KEY = 'poule-mouillee.v1', fresh = () => ({ grains: DEPART, meteo: 0, mise: 100, record: 0, chapeau: 0, chapeaux: [0], course: null, sound: true, music: true });
const int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
export const save = fresh();
export let rendu = 0;   // grains d'une traversée interrompue, encaissés au retour
try {
  const d = JSON.parse(localStorage.getItem(KEY));
  if (d) {
    save.grains = int(d.grains, 0, MAX); save.meteo = int(d.meteo, 0, METEOS.length - 1); save.mise = int(d.mise, MIN, MAX); save.record = Math.max(0, Math.min(1e6, +d.record || 0));
    if (Array.isArray(d.chapeaux)) save.chapeaux = [...new Set([0, ...d.chapeaux.map(v => int(v, 0, CHAPEAUX.length - 1))])];
    save.chapeau = save.chapeaux.includes(d.chapeau) ? d.chapeau : 0; save.sound = d.sound !== false; save.music = d.music !== false;
    if (d.course) { const m = int(d.course.meteo, 0, METEOS.length - 1); rendu = gain(int(d.course.mise, 0, MAX), m, int(d.course.n, 0, METEOS[m].voies)); save.grains = Math.min(MAX, save.grains + rendu); }
  }
} catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound, music: save.music }); persist(); };
if (rendu) persist();
