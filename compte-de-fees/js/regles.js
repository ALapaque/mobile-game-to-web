// Règles : grille, calculs, déduction. Aucun accès à la page, pour servir aussi à tools/niveaux.mjs.
// Les nombres sont sur les cases paires d'une grille, les signes entre eux.
// Un niveau : « h00 3_+4=7 v00 … » : sens, colonne et ligne du premier nombre, calcul. « _ » marque un nombre à trouver.
const DO = { '+': (a, b) => a + b, '-': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => b && a % b === 0 ? a / b : NaN };
/** Résultat d'un calcul lu de gauche à droite. NaN si un passage est négatif ou ne tombe pas juste. */
export function value(nums, ops) { let r = nums[0]; for (let i = 0; i < ops.length; i++) { r = DO[ops[i]](r, nums[i + 1]); if (!(r >= 0)) return NaN; } return r; }
export const right = (e, get) => { const n = e.cells.map(get); return n.every(v => v != null) && value(n.slice(0, -1), e.ops) === n.at(-1); };

/** { cols, rows, cells: [{x, y, n, open}], eqs: [{cells: [i…], ops: […], h}], tray: [n…] } ; x et y en cases réelles. */
export function parse(src) {
  const cells = [], at = new Map(), eqs = []; let cols = 0, rows = 0;
  for (const part of src.split(' ')) {
    const h = part[0] === 'h', x = +part[1], y = +part[2], body = part.slice(3), ops = body.match(/[+\-×÷]/g), nums = body.match(/\d+_?/g);
    eqs.push({ h, ops, cells: nums.map((s, k) => {
      const cx = (h ? x + k : x) * 2, cy = (h ? y : y + k) * 2, key = cx + ',' + cy; cols = Math.max(cols, cx + 1); rows = Math.max(rows, cy + 1);
      if (!at.has(key)) { at.set(key, cells.length); cells.push({ x: cx, y: cy, n: parseInt(s), open: s.endsWith('_') }); }
      return at.get(key);
    }) });
  }
  return { cols, rows, cells, eqs, tray: cells.filter(c => c.open).map(c => c.n).sort((a, b) => a - b) };
}

/**
 * Résout sans jamais deviner : dans un calcul, quels nombres restants peuvent aller où ?
 * Rend l'ordre des cases trouvées et l'effort demandé, ou null si le raisonnement ne suffit pas.
 * Une grille résolue ainsi n'a qu'une solution.
 */
export function deduce(lv, known = lv.cells.map(c => c.open ? null : c.n), tray = lv.tray) {
  known = [...known]; const left = new Map(); tray.forEach(n => left.set(n, (left.get(n) || 0) + 1));
  const dom = known.map(v => v == null ? new Set(left.keys()) : null), order = []; let work = 0;
  for (let moved = true; moved;) {
    moved = false;
    for (const e of lv.eqs) {
      const free = e.cells.filter(i => known[i] == null); if (!free.length) continue;
      const seen = free.map(() => new Set()), pick = new Map(); let ways = 0;
      const last = e.cells.at(-1), inner = free.filter(i => i !== last), nums = () => e.cells.slice(0, -1).map(i => known[i] ?? pick.get(i));
      const use = new Map(), take = n => { const u = (use.get(n) || 0) + 1; if (u > (left.get(n) || 0)) return false; use.set(n, u); return true; }, drop = n => use.set(n, use.get(n) - 1);
      const go = k => {
        if (k < inner.length) { for (const n of dom[inner[k]]) if (take(n)) { pick.set(inner[k], n); go(k + 1); drop(n); } return; }
        const r = value(nums(), e.ops); if (Number.isNaN(r)) return;
        if (known[last] != null) { if (r !== known[last]) return; } else { if (!dom[last].has(r) || !take(r)) return; drop(r); pick.set(last, r); }
        ways++; free.forEach((i, j) => seen[j].add(pick.get(i)));
      };
      go(0); if (!ways) return null;
      free.forEach((i, j) => {
        if (seen[j].size < dom[i].size) { dom[i] = seen[j]; moved = true; }
        if (dom[i].size === 1) { const n = [...dom[i]][0]; known[i] = n; order.push(i); work += free.length ** 2; const q = left.get(n) - 1; left.set(n, q); if (!q) dom.forEach((d, k) => { if (d && k !== i && known[k] == null) d.delete(n); }); moved = true; }
      });
    }
  }
  return known.some(v => v == null) ? null : { order, work, known };
}
