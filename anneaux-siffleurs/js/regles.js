// Règles et solveur. Angles en degrés, sens horaire à l'écran. Une attache [porteur, tenu] est vissée sur le porteur et coulisse sur le tenu.
// Niveau : { r: [{ x, y, g: ouvertures, e: œufs, z: départs avant réveil, c: roue dentée }], a: [[porteur, tenu]] }
export const PASS = 9, EGG = 28, HEARTS = 3;
export const norm = a => ((a % 360) + 540) % 360 - 180;
export const pos = r => [r.x * Math.sqrt(3) / 2, r.y + (r.x & 1) / 2];
export const near = (p, q) => { const [a, b] = pos(p), [c, d] = pos(q); return Math.abs(Math.hypot(a - c, b - d) - 1) < .01; };
export const dir = (p, q) => { const [a, b] = pos(p), [c, d] = pos(q); return Math.round(Math.atan2(d - b, c - a) * 180 / Math.PI); };

export function start(L) {
  const S = { L, turn: L.r.map(() => 0), on: L.a.map(() => true), gone: L.r.map(() => false), out: 0 };
  S.at = L.a.map(([o, h]) => dir(L.r[h], L.r[o]));                       // où l'attache serre l'anneau tenu
  S.mesh = L.r.map((p, i) => L.r.flatMap((q, j) => i !== j && p.c && q.c && near(p, q) ? [j] : []));
  return S;
}
export const asleep = (S, i) => (S.L.r[i].z || 0) > S.out;
// Les anneaux entraînés avec i par les roues, et leur sens. null si les roues se coincent (boucle impaire).
export function train(S, i) {
  const m = new Map([[i, 1]]);
  for (const [j, d] of m) for (const k of S.mesh[j]) if (!S.gone[k]) { if (!m.has(k)) m.set(k, -d); else if (m.get(k) === d) return null; }
  return m;
}
// Ce qui empêche i de tourner : attaches vissées sur lui ou sur un anneau entraîné, et dormeurs
export function stuck(S, i) {
  const m = train(S, i);
  return { clips: S.on.flatMap((on, k) => on && m.has(S.L.a[k][0]) ? [k] : []), sleepers: [...m.keys()].filter(j => asleep(S, j)) };
}
export const canTurn = (S, i) => { const b = stuck(S, i); return !b.clips.length && !b.sleepers.length; };
const opens = (S, k) => { const h = S.L.a[k][1]; return (S.L.r[h].g || []).some(g => Math.abs(norm(g + S.turn[h] - S.at[k])) <= PASS); };
// Tourne d'un pas (1° au plus). Renvoie { hit: attache qui bute sur un œuf } ou { open: attaches ouvertes }.
export function step(S, m, d) {
  const { r, a } = S.L;
  for (let k = 0; k < a.length; k++) {
    const h = a[k][1]; if (!S.on[k] || !m.has(h)) continue;
    for (const e of r[h].e || []) { const v = norm(e + S.turn[h] - S.at[k]), w = v + d * m.get(h); if (Math.abs(w) < EGG && Math.abs(w) < Math.abs(v)) return { hit: k, open: [] }; }
  }
  for (const [j, q] of m) S.turn[j] += d * q;
  const open = [];
  for (let k = 0; k < a.length; k++) if (S.on[k] && m.has(a[k][1]) && opens(S, k)) { S.on[k] = false; open.push(k); }
  return { open };
}
// Anneaux que plus rien ne retient. À rappeler tant qu'il en part : un départ peut réveiller un dormeur.
export const loose = S => S.L.r.flatMap((_, i) => !S.gone[i] && !asleep(S, i) && !S.on.some((on, k) => on && S.L.a[k].includes(i)) ? [i] : []);
export function leave(S) { const all = []; for (let l; (l = loose(S)).length;) for (const i of l) { S.gone[i] = true; S.out++; all.push(i); } return all; }
export const clone = S => ({ ...S, turn: [...S.turn], on: [...S.on], gone: [...S.gone] });

// Tous les gestes qui ouvrent une attache : { i: anneau à tourner, by: angle signé, k: attache }
export function moves(S) {
  const res = [], seen = new Set();
  S.L.r.forEach((_, i) => {
    if (S.gone[i] || seen.has(i)) return; const m = train(S, i); for (const j of m.keys()) seen.add(j);
    if (!canTurn(S, i)) return;
    for (const d of [1, -1]) {
      let wall = 360, by = 361, k = -1;
      S.L.a.forEach(([, h], c) => {
        if (!S.on[c] || !m.has(h)) return; const s = d * m.get(h), far = v => ((-s * (v + S.turn[h] - S.at[c])) % 360 + 360) % 360;
        for (const e of S.L.r[h].e || []) wall = Math.min(wall, Math.max(0, far(e) - EGG));
        for (const g of S.L.r[h].g || []) if (far(g) - PASS < by) { by = Math.max(0, far(g) - PASS); k = c; }
      });
      if (k >= 0 && by <= wall) { const h = S.L.a[k][1]; res.push({ i: h, by: d * m.get(h) * by, k }); }
    }
  });
  return res.sort((a, b) => Math.abs(a.by) - Math.abs(b.by));
}
export function apply(S, mv) {
  const m = train(S, mv.i); for (const [j, q] of m) S.turn[j] += mv.by * q;
  S.L.a.forEach(([, h], k) => { if (S.on[k] && m.has(h) && opens(S, k)) S.on[k] = false; });
  return leave(S);
}
// Ouvrir ne resserre jamais rien : jouer n'importe quel geste possible suffit pour savoir si le niveau se termine.
export function solve(L) {
  const S = start(L); let n = 0, choice = 0, forced = 0, m; leave(S);
  while ((m = moves(S)).length) { const who = new Set(m.map(v => v.i)); choice += who.size; if (m.length === 1) forced++; apply(S, m[0]); n++; }
  return { ok: S.gone.every(Boolean), n, choice: choice / Math.max(1, n), forced };
}
