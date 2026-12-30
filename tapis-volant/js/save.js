// Prénom, voyageur, sons, records et partie contre les bots, gardés dans le navigateur.
import { TETES } from './dessins.js';
const KEY = 'tapis-volant.v1', id = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(36).padStart(2, '0')).join('').slice(0, 24), int = v => Number.isFinite(+v) ? Math.max(0, Math.floor(+v)) : 0;
export const save = { id: id(), nom: '', av: Object.keys(TETES)[Math.floor(Math.random() * 8)], jeu: 'poker', son: true, coups: 0, gagnes: 0, gros: 0, mise: 20, code: '', solo: null };
/** Une partie abîmée est abandonnée plutôt que de bloquer le jeu. */
const sain = S => S && S.v === 1 && S.solo === true && ['poker', 'blackjack'].includes(S.jeu) && Array.isArray(S.p) && S.p.length === 6 && S.p.filter(Boolean).length > (S.jeu === 'poker' ? 1 : 0) && S.p.some(p => p && !p.bot) && S.p.every(p => !p || Number.isFinite(p.stack) && TETES[p.av]) && ['fin', 'pause'].includes(S.phase) ? S : null;
try { const d = JSON.parse(localStorage.getItem(KEY)) || {}; if (/^[a-z0-9]{12,40}$/.test(d.id)) save.id = d.id; if (typeof d.nom === 'string') save.nom = d.nom.slice(0, 12); if (TETES[d.av]) save.av = d.av; if (d.jeu === 'blackjack') save.jeu = d.jeu; save.son = d.son !== false; for (const k of ['coups', 'gagnes', 'gros']) save[k] = int(d[k]); save.mise = int(d.mise) || 20; if (/^[A-Z]{4}$/.test(d.code)) save.code = d.code; save.solo = sain(d.solo); } catch { /* stockage indisponible ou abîmé */ }
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* navigation privée */ } };
