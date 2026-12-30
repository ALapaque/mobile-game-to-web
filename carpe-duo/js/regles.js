// Règles : une tuile est libre si rien n'est posé dessus et si son côté gauche ou droit est dégagé.
import { FIGURES, build } from './figures.js';
export const KINDS = 36;
export function rng(seed) { let s = (seed * 2654435761 + 97) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const mixed = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Voisines de chaque tuile. Après un étalement, une tuile partie peut partager la place d'une autre : `on` ignore les absentes.
export function links(pos, on) {
  return pos.map(([x, y, z], i) => {
    const up = [], left = [], right = [];
    pos.forEach(([a, b, c], j) => { if (j === i || (on && !on[j]) || Math.abs(b - y) > 1) return; if (c === z + 1 && Math.abs(a - x) < 2) up.push(j); if (c === z) { if (a === x - 2) left.push(j); if (a === x + 2) right.push(j); } });
    return { up, left, right };
  });
}
const any = (l, on) => l.some(j => on[j]);
export const covered = (L, on, i) => any(L[i].up, on);
export const isFree = (L, on, i) => on[i] && !any(L[i].up, on) && !(any(L[i].left, on) && any(L[i].right, on));
export const blockers = (L, on, i) => { const u = L[i].up.filter(j => on[j]); return u.length ? u : [...L[i].left, ...L[i].right].filter(j => on[j]); };
export function pairs(L, on, kind) {
  const by = {}, out = []; on.forEach((v, i) => { if (v && isFree(L, on, i)) (by[kind[i]] ||= []).push(i); });
  for (const l of Object.values(by)) for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) out.push([l[a], l[b]]);
  return out;
}
// Un ordre complet de retrait, deux par deux. Donner le même dessin à chaque paire rend la partie toujours gagnable.
export function order(L, on, r, tries = 80) {
  const n = on.filter(Boolean).length;
  for (let t = 0; t < tries; t++) {
    const now = [...on], out = [];
    while (out.length * 2 < n) {
      const free = mixed(now.map((_, i) => i).filter(i => isFree(L, now, i)), r); if (free.length < 2) break;
      // Au fil des essais, on vide les plus hautes piles d'abord
      if (t > 20) { const deep = i => L[i].up.length + depth(L, now, i); free.sort((a, b) => deep(b) - deep(a)); }
      now[free[0]] = now[free[1]] = false; out.push([free[0], free[1]]);
    }
    if (out.length * 2 === n) return out;
  }
  return null;
}
function depth(L, on, i) { let d = 0; for (const s of [L[i].left, L[i].right]) { let j = s.find(k => on[k]), c = 0; const side = s === L[i].left ? 'left' : 'right'; while (j != null && c < 9) { c++; j = L[j][side].find(k => on[k]); } d = Math.max(d, c); } return d; }

export function levelInfo(l) {
  const N = FIGURES.length; if (l <= N) return { fig: l - 1, flip: 0, hidden: l >= 8 && l % 4 === 0 };
  const from = 7, m = N - from, k = l - N - 1;                       // ensuite, les grandes figures reviennent, retournées une fois sur deux
  return { fig: from + (k * 5 + Math.floor(k / m)) % m, flip: Math.floor(k / m) + 1 & 1, hidden: l % 3 === 0 };
}
// Part de dessins présents quatre fois : ce sont eux qui créent les pièges.
const quads = l => l < 4 ? 0 : Math.min(1, .25 + (l - 4) * .05 + (l % 5 === 0 ? .2 : 0));
export function deal(l, seed = 0) {
  const { fig, flip, hidden } = levelInfo(l); let pos = build(FIGURES[fig]);
  if (flip) { const h = Math.max(...pos.map(p => p[1])); pos = pos.map(([x, y, z]) => [x, h - y, z]); }
  const r = rng(l * 101 + seed), L = links(pos), on = pos.map(() => true), seq = order(L, on, r), P = seq.length, kind = [];
  const twice = Math.max(P - KINDS, Math.min(P >> 1, Math.round(P * quads(l) / 2))), set = mixed([...Array(KINDS).keys()], r).slice(0, P - twice);
  const list = mixed([...set, ...set.slice(0, twice)], r); seq.forEach(([a, b], i) => { kind[a] = kind[b] = list[i]; });
  const back = pos.map((_, i) => hidden && !isFree(L, on, i) && r() < .4);
  return { pos, kind, back };
}
// Mélange les tuiles restantes sans jamais créer d'impasse. S'il ne reste qu'une pile, elle est étalée à plat.
export function reshuffle(pos, on, kind, seed) {
  const r = rng(seed), alive = on.map((_, i) => i).filter(i => on[i]), count = {}; alive.forEach(i => { count[kind[i]] = (count[kind[i]] || 0) + 1; });
  const list = mixed(Object.entries(count).flatMap(([k, n]) => Array(n / 2).fill(+k)), r); let p = pos, L = links(p), seq = null;
  for (let t = 0; t < 20 && !seq; t++) {
    seq = order(L, on, r); if (seq && t < 10) { const k = give(); if (pairs(L, on, k).length < Math.min(2, list.length)) { seq = null; continue; } return { pos: p, kind: k }; }
    if (seq) break;
    const slots = mixed(pos, r).sort((a, b) => a[2] - b[2]).slice(0, alive.length); p = [...pos]; alive.forEach((i, j) => { p[i] = slots[j]; }); L = links(p, on);
  }
  return seq ? { pos: p, kind: give() } : null;
  function give() { const k = [...kind], l = mixed(list, r); seq.forEach(([a, b], i) => { k[a] = k[b] = l[i]; }); return k; }
}
