// Progression, gardée dans le navigateur. level : premier morceau pas encore réussi (lu par la page d'accueil). titres : { id: { v: vitesses réussies d’affilée (3 = trois étoiles), b: meilleur score } }
const KEY = 'croque-notes.v1', fresh = () => ({ level: 1, titres: {}, sound: true });
const int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {}; save.level = int(d.level, 1, 999); save.sound = d.sound !== false;
  for (const [id, t] of Object.entries(d.titres || {})) if (/^[a-z]+$/.test(id) && t) save.titres[id] = { v: int(t.v, 0, 99), b: int(t.b, 0, 1e9) };
} catch { /* stockage indisponible ou abîmé : on repart de zéro */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound }); persist(); };
