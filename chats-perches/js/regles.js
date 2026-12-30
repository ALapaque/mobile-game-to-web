// Règles et logique du puzzle, sans affichage. Une case = ligne * n + colonne.
// Un niveau est une chaîne de n × n lettres : la même lettre désigne la même maison.
const cache = new Map();
export function read(str) {
  if (cache.has(str)) return cache.get(str);
  const n = Math.sqrt(str.length), reg = [...str].map(c => c.charCodeAt(0) - 97), row = i => Math.floor(i / n), col = i => i % n;
  const units = [];
  for (let k = 0; k < n; k++) units.push({ kind: 'row', k, cells: [] });
  for (let k = 0; k < n; k++) units.push({ kind: 'col', k, cells: [] });
  for (let k = 0; k < n; k++) units.push({ kind: 'reg', k, cells: [] });
  reg.forEach((r, i) => { units[row(i)].cells.push(i); units[n + col(i)].cells.push(i); units[2 * n + r].cells.push(i); });
  const near = (a, b) => Math.abs(row(a) - row(b)) < 2 && Math.abs(col(a) - col(b)) < 2;
  // sees[a][b] : deux chats en a et b se gêneraient
  const sees = reg.map((_, a) => reg.map((_, b) => a !== b && (row(a) === row(b) || col(a) === col(b) || reg[a] === reg[b] || near(a, b))));
  const L = { n, reg, row, col, near, units, sees }; if (cache.size > 8) cache.clear(); cache.set(str, L); return L;
}

// Toutes les solutions, jusqu'à max.
export function solve(L, max = 1) {
  const { n, reg } = L, out = [], pos = [], cols = new Set(), regs = new Set();
  (function go(r) {
    if (r === n) { out.push(pos.slice()); return; }
    for (let c = 0; c < n && out.length < max; c++) {
      const i = r * n + c; if (cols.has(c) || regs.has(reg[i]) || (r && Math.abs(pos[r - 1] % n - c) < 2)) continue;
      cols.add(c); regs.add(reg[i]); pos.push(i); go(r + 1); pos.pop(); cols.delete(c); regs.delete(reg[i]);
    }
  })(0);
  return out;
}

const pick = (a, k, f, from = 0, got = []) => { if (got.length === k) return f(got); for (let i = from; i < a.length; i++) { const r = pick(a, k, f, i + 1, [...got, a[i]]); if (r) return r; } return null; };

// Prochaine déduction sûre, de la plus simple à la plus difficile.
// cats : cases occupées ; open(i) : la case est encore possible pour le joueur.
export function next(L, cats, open) {
  const { n, reg, row, col, units, sees } = L;
  const ok = reg.map((_, i) => open(i) && !cats.includes(i) && !cats.some(c => sees[c][i]));
  const left = units.filter(u => !u.cells.some(i => cats.includes(i))).map(u => ({ ...u, can: u.cells.filter(i => ok[i]) }));
  if (left.some(u => !u.can.length)) return null;
  for (const kind of ['reg', 'row', 'col']) for (const u of left) if (u.kind === kind && u.can.length === 1) return { tier: 0, how: 'one', place: u.can[0], units: [u], why: u.can };
  const rest = left.filter(u => u.kind === 'reg'), lines = { row: left.filter(u => u.kind === 'row'), col: left.filter(u => u.kind === 'col') }, of = { row, col };
  const sets = k => {
    for (const kind of ['row', 'col']) {
      const inReg = pick(rest, k, us => {                 // k maisons tiennent dans k lignes
        const why = us.flatMap(u => u.can), ks = new Set(why.map(of[kind])); if (ks.size !== k) return null;
        const names = us.map(u => u.k), out = reg.map((_, i) => i).filter(i => ok[i] && ks.has(of[kind](i)) && !names.includes(reg[i]));
        return out.length ? { tier: k === 1 ? 1 : k + 1, how: 'reg-in', kind, k, out, why, units: us } : null;
      });
      if (inReg) return inReg;
      const inLine = pick(lines[kind], k, us => {         // k lignes tiennent dans k maisons
        const why = us.flatMap(u => u.can), rs = new Set(why.map(i => reg[i])); if (rs.size !== k) return null;
        const ks = us.map(u => u.k), out = reg.map((_, i) => i).filter(i => ok[i] && rs.has(reg[i]) && !ks.includes(of[kind](i)));
        return out.length ? { tier: k === 1 ? 1 : k + 1, how: 'line-in', kind, k, out, why, units: us, regs: [...rs] } : null;
      });
      if (inLine) return inLine;
    }
    return null;
  };
  const one = sets(1); if (one) return one;
  for (const u of [...left].sort((a, b) => a.can.length - b.can.length)) {   // une case qui priverait tout un groupe
    const out = ok.map((o, i) => i).filter(i => ok[i] && !u.can.includes(i) && u.can.every(c => sees[i][c]));
    if (out.length) return { tier: 2, how: 'kill', out, why: u.can, units: [u] };
  }
  for (let k = 2; k <= Math.min(4, n - 2); k++) { const s = sets(k); if (s) return s; }
  return null;
}

// Résout comme un joueur, sans jamais deviner. Renvoie null si la logique ne suffit pas.
export function rate(L, cap = 5) {
  const cats = [], shut = new Set(); let score = 0, top = 0, steps = 0;
  while (cats.length < L.n) {
    const s = next(L, cats, i => !shut.has(i)); if (!s || s.tier > cap) return null;
    steps++; top = Math.max(top, s.tier); score += [1, 2, 4, 7, 11, 16][s.tier];
    if (s.place != null) cats.push(s.place); else s.out.forEach(i => shut.add(i));
  }
  return { score, top, steps, cats: cats.sort((a, b) => a - b) };
}
