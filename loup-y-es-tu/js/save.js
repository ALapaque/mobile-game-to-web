// Le prénom, la maison et la partie en cours, gardés dans le navigateur.
const KEY = 'loup-y-es-tu.v1', ID = /^[a-z0-9]{12,40}$/, neuf = () => [...crypto.getRandomValues(new Uint32Array(20))].map(x => 'abcdefghijklmnopqrstuvwxyz0123456789'[x % 36]).join('');
export const save = { id: neuf(), nom: '', k: Math.floor(Math.random() * 16), code: '', parle: false, trois: true };
try {
  const d = JSON.parse(localStorage.getItem(KEY)) || {};
  if (ID.test(d.id)) save.id = d.id; if (typeof d.nom === 'string') save.nom = d.nom.slice(0, 12); if (Number.isInteger(d.k) && d.k >= 0 && d.k < 16) save.k = d.k; if (/^[A-Z]{4}$/.test(d.code)) save.code = d.code; save.parle = d.parle === true; save.trois = d.trois !== false;
} catch { /* stockage indisponible ou abîmé */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
persist();
