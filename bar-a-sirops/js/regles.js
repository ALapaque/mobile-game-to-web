// Règles et solveur. Un verre est une chaîne, du fond vers le haut : "aabc". Une lettre par sirop.
export const CAP = 4;
export const top = v => v.at(-1);
export const run = v => { let k = v.length; while (k && v[k - 1] === top(v)) k--; return v.length - k; };   // couche du dessus
export const full = v => v.length === CAP && run(v) === CAP;                                             // verre servi
export const served = g => g.filter(full).length;
/** Un verre couvert (locks[i] > 0) s'ouvre quand locks[i] verres sont servis. */
export const locked = (g, locks, i) => (locks?.[i] || 0) > served(g);
/** Quantité versée de a vers b, 0 si le geste est interdit. */
export function amount(g, locks, a, b) {
  const A = g[a], B = g[b];
  if (a === b || !A || full(A) || B.length === CAP || (B && top(B) !== top(A)) || locked(g, locks, a) || locked(g, locks, b)) return 0;
  return Math.min(run(A), CAP - B.length);
}
export function pour(g, a, b, k) { const n = g.slice(); n[b] += n[a].slice(-k); n[a] = n[a].slice(0, -k); return n; }
export const won = g => g.every(v => !v || full(v));

/** Gestes qui font avancer la partie, les plus prometteurs d'abord. */
export function moves(g, locks) {
  const out = []; let empty = false;
  g.forEach((A, a) => {
    if (!A || full(A) || locked(g, locks, a)) return;
    let blank = false; const r = run(A);
    g.forEach((B, b) => {
      const k = amount(g, locks, a, b); if (!k) return;
      if (!B) { if (blank || r === A.length) return; blank = true; }    // un seul verre vide suffit, et déplacer un verre uni ne sert à rien
      out.push({ a, b, k, s: (B ? 10 : 0) + (k === r ? 5 : -6) + (r === A.length ? 6 : 0) + (B.length + k === CAP && run(B) === B.length ? 8 : 0) + (B ? run(B) : 0) });
    });
  });
  return out.sort((x, y) => y.s - x.s);
}
/** Une suite de gestes gagnante ; null s'il n'y en a pas ; undefined si la recherche dépasse `max` positions. */
export function solve(start, locks, max = 30000) {
  const seen = new Set(), path = []; let n = 0;
  const key = g => locks ? g.join('|') : g.slice().sort().join('|');
  const go = g => {
    if (won(g)) return true; const k = key(g); if (seen.has(k)) return false; seen.add(k); if (++n > max) return undefined;
    for (const m of moves(g, locks)) { path.push(m); const r = go(pour(g, m.a, m.b, m.k)); if (r !== false) return r; path.pop(); }
    return false;
  };
  const r = go(start); return r ? path : r === false ? null : undefined;
}
