// Règles du jeu, sans accès à la page : elles servent aussi à tools/niveaux.mjs et tools/verifier.mjs.
// Un niveau : { f: ['Les fruits|pomme|poire…'], c: ['numéros des cartes d'une colonne, du fond vers le dessus'], p: [pioche, la première carte tirée d'abord], s: chaises, n: coups }
// Une carte est un numéro : famille × 16 + mot. Le mot 0 est le chef de famille.
export const fam = c => c >> 4, chief = c => !(c & 15);
export const LEFT = 'gauche';

/** Le texte de chaque carte et la taille de chaque famille. */
export const names = lv => lv.f.map(f => f.split('|'));

export function deal(lv) {
  const cols = lv.c.map(c => ({ h: c.slice(0, -1), o: c.slice(-1) }));
  return { cols, stock: [...lv.p].reverse(), waste: [], slots: Array(lv.s).fill(null), done: [], left: lv.n, size: lv.f.map(f => f.split('|').length - 1) };
}
export const clone = s => ({ ...s, cols: s.cols.map(c => ({ h: [...c.h], o: [...c.o] })), stock: [...s.stock], waste: [...s.waste], slots: s.slots.map(x => x && { f: x.f, got: [...x.got] }), done: [...s.done] });
/** Les cartes qu'on prend à cet endroit : « w » pour la carte tirée, sinon une colonne. */
export const group = (s, from) => from === 'w' ? s.waste.slice(-1) : s.cols[from].o;

/** Peut-on poser ? to : { slot } ou { col }. */
export function can(s, from, to) {
  const g = group(s, from); if (!g.length) return false;
  if (to.slot != null) { const x = s.slots[to.slot]; return x ? x.f === fam(g[0]) : to.slot < s.slots.length && chief(g.at(-1)); }
  if (to.col === from) return false;
  const c = s.cols[to.col]; if (!c.o.length) return from === 'w' || s.cols[from].h.length > 0;
  return fam(c.o[0]) === fam(g[0]) && !chief(c.o.at(-1));
}
/** Pose les cartes. Rend { flip : colonne dont une carte se retourne, seated : famille assise, full : famille au complet }. */
export function move(s, from, to) {
  const g = from === 'w' ? [s.waste.pop()] : s.cols[from].o.splice(0), out = {}; s.left--;
  if (to.slot != null) {
    const x = s.slots[to.slot] ||= { f: fam(g[0]), got: [] }; x.got.push(...g); out.seated = x.f;
    if (x.got.length === s.size[x.f] + 1) { out.full = x.f; s.done.push(x.f); s.slots[to.slot] = null; }
  } else s.cols[to.col].o.push(...g);
  if (from !== 'w') { const c = s.cols[from]; if (c.h.length) { c.o.push(c.h.pop()); out.flip = from; } }
  return out;
}
/** Tire une carte, ou retourne la pioche quand elle est vide. */
export function draw(s) {
  if (s.stock.length) { s.waste.push(s.stock.pop()); s.left--; return 'carte'; }
  if (s.waste.length) { s.stock = s.waste.reverse(); s.waste = []; s.left--; return 'retour'; }
}
export const won = s => s.done.length === s.size.length;

export function moves(s) {
  const out = [], free = s.cols.findIndex(c => !c.o.length), chair = s.slots.indexOf(null);
  for (const from of ['w', ...s.cols.keys()]) {
    const g = group(s, from); if (!g.length) continue; const f = fam(g[0]);
    const seat = s.slots.findIndex(x => x?.f === f); if (seat >= 0) { out.push([from, { slot: seat }]); continue; }
    if (chief(g.at(-1)) && chair >= 0) out.push([from, { slot: chair }]);
    s.cols.forEach((c, j) => { if (c.o.length && can(s, from, { col: j })) out.push([from, { col: j }]); });
    if (free >= 0 && can(s, from, { col: free })) out.push([from, { col: free }]);
  }
  return out;
}

/** Un joueur attentif qui ne voit que les cartes retournées. Rend un coup, ou null pour piocher. */
export function think(s, idle, rnd = Math.random) {
  let best = null, top = -Infinity; const rest = s.stock.length + s.waste.length;
  for (const m of moves(s)) {
    const [from, to] = m, g = group(s, from), col = from !== 'w' && s.cols[from], under = col ? col.h.length : 0; let v;
    if (to.slot != null) {
      if (s.slots[to.slot]) v = 100;
      else { const f = fam(g[0]), seen = s.cols.reduce((n, c) => n + c.o.filter(x => fam(x) === f).length, 0) + s.waste.filter(x => fam(x) === f).length, open = s.slots.filter(x => !x).length; v = 40 + seen * 8 + (under ? 6 : 0) + (open > 1 ? 20 : 0); }
    } else if (s.cols[to.col].o.length) {
      // Regrouper : utile si cela découvre une carte ou vide une colonne. Un chef posé sur sa famille la bloque jusqu'à une chaise libre.
      v = col ? 60 + (under ? 10 : 0) : 50; if (chief(g.at(-1))) v -= 25;
      if (col && !under && !idle) v -= 15;
    } else { v = col ? 18 + 10 / under : chief(g[0]) ? 14 : 8; if (idle < rest) v -= col ? 12 : 30; }
    v += rnd() * 6; if (v > top) { top = v; best = m; }
  }
  return top > 0 ? best : null;
}
/** Joue jusqu'au bout. Rend le nombre de coups, ou Infinity si la partie est bloquée. */
export function playout(s, rnd = Math.random, cap = 400, log) {
  s = clone(s); let idle = 0; const from = s.left;
  while (!won(s)) {
    if (from - s.left >= cap) return Infinity;
    const m = think(s, idle, rnd);
    if (m) { move(s, ...m); idle = 0; log?.push(m); } else { if (!draw(s) || idle > 2 * (s.stock.length + s.waste.length) + 3) return Infinity; idle++; log?.push(null); }
  }
  return from - s.left;
}
/** Le meilleur coup à conseiller : chaque coup possible est essayé, puis la partie est jouée plusieurs fois. null = piocher. */
export function advise(s, ms = 150) {
  const all = [...moves(s), null], score = all.map(() => [0, 0]), end = Date.now() + ms;
  for (let r = 0; r < 40 && (r < 2 || Date.now() < end); r++) all.forEach((m, i) => { const q = clone(s); if (m) move(q, ...m); else if (!draw(q)) { score[i][0] = 1e9; return; } const n = playout(q, Math.random, Math.max(60, s.left + 20)); score[i][0] += n > s.left ? 400 + Math.min(n, 400) : n; score[i][1]++; });
  let b = 0; score.forEach((x, i) => { if (x[0] < score[b][0]) b = i; }); return all[b];
}
/** Plus rien à faire, même en passant toute la pioche en revue ? */
export function stuck(s) {
  const useful = q => moves(q).some(([from, to]) => to.slot != null || from === 'w' || s.cols[from].h.length || s.cols[to.col].o.length);
  if (useful(s)) return false;
  return ![...s.stock, ...s.waste].some(c => useful({ ...s, waste: [c] }));
}
