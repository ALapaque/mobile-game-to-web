// Records et parties en cours, gardés dans le navigateur.
import { MODES, sain } from './regles.js';
const KEY = 'tombe-a-pic.v1', fresh = () => ({ record: 0, etages: 0, chrono: 0, vu: false, dernier: 'grimpe', parties: {}, sound: true, music: true });
const num = v => Number.isFinite(v) && v > 0 ? v : 0;
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {};
  save.record = Math.floor(num(d.record)); save.etages = Math.floor(num(d.etages)); save.chrono = num(d.chrono); save.vu = d.vu === true; save.sound = d.sound !== false; save.music = d.music !== false;
  if (MODES.includes(d.dernier)) save.dernier = d.dernier;
  for (const m of MODES) if (sain(d.parties?.[m]) && d.parties[m].mode === m) save.parties[m] = d.parties[m];
} catch { /* stockage indisponible ou abîmé */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound, music: save.music }); persist(); };
