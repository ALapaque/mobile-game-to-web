// Progression, gardée dans le navigateur.
const KEY = 'vent-de-fronde.v1', fresh = () => ({ level: 1, etoiles: [], sound: true, music: true });
const int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
export const save = fresh();
try { const d = JSON.parse(localStorage.getItem(KEY)) || {}; save.level = int(d.level, 1, 99999); save.sound = d.sound !== false; save.music = d.music !== false; if (Array.isArray(d.etoiles)) save.etoiles = d.etoiles.slice(0, 60).map(v => int(v, 0, 3)); } catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound, music: save.music }); persist(); };
