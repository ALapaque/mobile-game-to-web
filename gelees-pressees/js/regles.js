// Règles et solveur, sans affichage : partagés par le jeu, les indices et tools/niveaux.mjs.
// Une gelée glisse librement tant que rien ne la bloque. Elle sort par une porte de sa couleur assez large pour elle.
const rows = s => s.split('/').flatMap((l, y) => [...l].flatMap((c, x) => c === '#' ? [[x, y]] : []));
export const SHAPES = ['##', '#/#', '###', '#/#/#', '##/##', '##/#.', '##/.#', '#./##', '.#/##', '###/#..', '###/..#', '#../###', '..#/###', '##/#./#.', '##/.#/.#', '#./#./##', '.#/.#/##', '###/.#.', '.#./###', '#./##/#.', '.#/##/.#', '##./.##', '.##/##.', '#./##/.#', '.#/##/#.', '###/###', '##/##/##', '.#./###/.#.']
  .map(s => { const cells = rows(s); return { cells, w: 1 + Math.max(...cells.map(c => c[0])), h: 1 + Math.max(...cells.map(c => c[1])) }; });
export const FREE = 0, HORIZ = 1, VERT = 2, UP = 0, RIGHT = 1, DOWN = 2, LEFT = 3;

// Niveau : { w, h, t: secondes, b: [[forme, x, y, couleur, axe, caramel, couleur du cœur ou -1]], d: [[côté, début, longueur, couleur]], m: [cases de chocolat] }
export function start(L) {
  return { w: L.w, h: L.h, doors: L.d.map(([side, at, len, color]) => ({ side, at, len, color })), walls: new Set(L.m), out: 0,
    blocks: L.b.map(([shape, x, y, color, axis, ice, core], id) => ({ id, shape, x, y, color, axis, ice, core })) };
}
export const frozen = (S, b) => b.ice > S.out;
export function grid(S, except) {
  const o = new Uint8Array(S.w * S.h); for (const i of S.walls) o[i] = 255;
  for (const b of S.blocks) if (b !== except) for (const [x, y] of SHAPES[b.shape].cells) o[(b.y + y) * S.w + b.x + x] = b.id + 1;
  return o;
}
export function fits(S, o, shape, x, y, self = 0) {
  const s = SHAPES[shape]; if (x < 0 || y < 0 || x + s.w > S.w || y + s.h > S.h) return false;
  for (const [cx, cy] of s.cells) { const v = o[(y + cy) * S.w + x + cx]; if (v && v !== self) return false; }
  return true;
}
// Porte par laquelle la gelée b, posée en x, y, peut sortir (ou rien)
export function doorAt(S, o, b, x, y, self = 0) {
  const s = SHAPES[b.shape];
  for (const d of S.doors) {
    if (d.color !== b.color) continue; const v = d.side === UP || d.side === DOWN;
    if (b.axis === (v ? HORIZ : VERT)) continue;
    if (v ? x < d.at || x + s.w > d.at + d.len : y < d.at || y + s.h > d.at + d.len) continue;
    if (d.side === UP ? y : d.side === LEFT ? x : d.side === DOWN ? y + s.h - S.h : x + s.w - S.w) continue;
    const [dx, dy] = [[0, -1], [1, 0], [0, 1], [-1, 0]][d.side];
    if (s.cells.every(([cx, cy]) => { for (let i = x + cx + dx, j = y + cy + dy; i >= 0 && j >= 0 && i < S.w && j < S.h; i += dx, j += dy) { const q = o[j * S.w + i]; if (q && q !== self) return false; } return true; })) return d;
  }
}
// Une couche part : la gelée entière, ou seulement son enrobage
export function leave(S, b) { S.out++; if (b.core >= 0) { b.color = b.core; b.core = -1; return false; } S.blocks.splice(S.blocks.indexOf(b), 1); return true; }

// Le plus petit nombre de glissements qui fait sortir une gelée : [{ id, x, y, door }], ou null si trop long à chercher.
// Sortir ne ferme jamais aucun passage, donc enchaîner ces recherches résout tout le niveau.
export function nextOut(S, cap = 20000) {
  const { w, h, blocks } = S, n = blocks.length, ok = blocks.map(b => !frozen(S, b)), first = blocks.map(b => b.y * w + b.x);
  const seen = new Set([String.fromCharCode(...first)]), queue = [{ p: first, from: null, id: -1 }], mark = new Uint16Array(w * h), stack = [], o = new Uint8Array(w * h); let stamp = 0;
  const path = (s, last) => { const r = [last]; for (; s.from; s = s.from) r.unshift({ id: blocks[s.id].id, x: s.p[s.id] % w, y: Math.floor(s.p[s.id] / w) }); return r; };
  for (let q = 0; q < queue.length && q < cap; q++) {
    const s = queue[q]; o.fill(0); for (const i of S.walls) o[i] = 255;
    for (let k = 0; k < n; k++) for (const [x, y] of SHAPES[blocks[k].shape].cells) o[s.p[k] + y * w + x] = k + 1;
    for (let k = 0; k < n; k++) {
      if (!ok[k] || k === s.id) continue; const b = blocks[k];
      if (++stamp > 65000) { mark.fill(0); stamp = 1; }
      stack.length = 0; stack.push(s.p[k]); mark[s.p[k]] = stamp;
      for (let z = 0; z < stack.length; z++) {
        const i = stack[z], x = i % w, y = (i - x) / w, d = doorAt(S, o, b, x, y, k + 1); if (d) return path(s, { id: b.id, x, y, door: d });
        for (let m = 0; m < 4; m++) {
          if (b.axis === (m % 2 ? VERT : HORIZ)) continue; const nx = x + (m === 1) - (m === 3), ny = y + (m === 2) - (m === 0), j = ny * w + nx;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h || mark[j] === stamp || !fits(S, o, b.shape, nx, ny, k + 1)) continue; mark[j] = stamp; stack.push(j);
        }
      }
      for (let z = 1; z < stack.length; z++) { const p = s.p.slice(); p[k] = stack[z]; const key = String.fromCharCode(...p); if (!seen.has(key)) { seen.add(key); queue.push({ p, from: s, id: k }); } }
    }
  }
  return null;
}
export function solve(L, cap) {
  const S = start(L), steps = []; let deep = 0;
  while (S.blocks.length) { const r = nextOut(S, cap); if (!r) return null; deep = Math.max(deep, r.length); for (const m of r) { const b = S.blocks.find(b => b.id === m.id); b.x = m.x; b.y = m.y; steps.push(m); if (m.door) leave(S, b); } }
  return { steps, deep };
}
