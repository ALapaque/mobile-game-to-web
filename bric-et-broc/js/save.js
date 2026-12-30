// Progression et table en cours, gardées dans le navigateur.
import { N, PER, SLOTS, CHAINS, TOP, RESERVES, table, orders, free, isItem, isDust, isBox, lvl } from './regles.js';
const KEY = 'bric-et-broc.v1', int = (v, a, b) => Number.isFinite(+v) ? Math.min(b, Math.max(a, Math.floor(+v))) : a;
const fresh = () => ({ level: 1, coins: 0, up: [0, 0, 0], cells: table(), wait: [], seen: {}, sound: true, ...start(1) });
/** Les clients d'un niveau : act = ceux au comptoir, next = le prochain à venir, served = déjà servis. */
export function start(level) { const o = orders(level); return { act: o.slice(0, SLOTS).map((it, k) => ({ k, it, ok: it.map(() => false) })), next: SLOTS, served: 0 }; }
const valid = c => c === '' || /^c?d?[vlhmjf][1-7]$/.test(c) || c === 'c' || /^G[012]$/.test(c);
export const save = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY));
  if (d) {
    save.level = int(d.level, 1, 99999); save.coins = int(d.coins, 0, 1e9); save.sound = d.sound !== false; Object.assign(save, start(save.level));
    if (Array.isArray(d.up)) save.up = [0, 1, 2].map(k => int(d.up[k], 0, 4)); for (const c in CHAINS) if (d.seen?.[c]) save.seen[c] = int(d.seen[c], 0, TOP);
    if (Array.isArray(d.cells) && d.cells.length === N && d.cells.every(c => typeof c === 'string' && valid(c))) save.cells = d.cells;
    if (Array.isArray(d.wait)) save.wait = d.wait.map(v => int(v, 0, 2));
    const list = orders(save.level), act = d.act; if (int(d.lvl, 0, 99999) === save.level && Array.isArray(act) && act.every(o => o === null || list[o?.k]?.join() === o.it?.join() && Array.isArray(o.ok))) { const live = act.filter(Boolean); if (live.length + int(d.served, 0, PER) === int(d.next, 0, PER)) { save.act = act.slice(0, SLOTS).map(o => o && { k: o.k, it: list[o.k], ok: o.it.map((_, q) => !!o.ok[q]) }); save.next = int(d.next, 0, PER); save.served = int(d.served, 0, PER); } }
  }
} catch { /* stockage indisponible ou abîmé : nouvelle partie */ }
/** Chaque réserve débloquée doit être quelque part : sur la table ou en attente d'une place. */
export function stock() { RESERVES.forEach((r, k) => { if (r.at <= save.level && !save.cells.includes('G' + k) && !save.wait.includes(k)) save.wait.push(k); }); const put = []; save.wait = save.wait.filter(k => { const i = save.cells.includes('G' + k) ? -2 : free(save.cells, 31); if (i >= 0) { save.cells[i] = 'G' + k; put.push([k, i]); } return i === -1; }); return put; }
export const learn = c => { const v = c.replace(/^[cd]+/, ''); if (isBox(c) || !isItem(v)) return false; const n = lvl(v) > (save.seen[v[0]] || 0); if (n) save.seen[v[0]] = lvl(v); return n && !isDust(c); };
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...save, lvl: save.level })); } catch { /* navigation privée */ } };
export const wipe = () => { Object.assign(save, fresh(), { sound: save.sound }); persist(); };
