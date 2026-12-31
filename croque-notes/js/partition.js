// Transforme un morceau en touches à jouer et en accompagnement. Aucun accès à la page : testé par tools/verifier.mjs.
const STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
export const midi = s => { const m = /^([a-g])([#b]?)(\d)$/.exec(s); if (!m) throw Error('note ' + s); return STEP[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); };
/** Basse et accord : [fondamentale 0-11, notes de l'accord]. */
export function chord(s) { if (s === 'N') return null; const m = /^([A-G])([#b]?)(m?)(7?)$/.exec(s); if (!m) throw Error('accord ' + s); const r = (STEP[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? 11 : 0)) % 12; return { r, set: [0, m[3] ? 3 : 4, 7, ...(m[4] ? [10] : [])].map(k => (r + k) % 12), fifth: 7 }; }
export function read(m) {
  const notes = [], bars = m.notes.split('|').map(b => b.trim().split(/\s+/)); let u = 0;
  bars.forEach((b, i) => { const from = u; for (const t of b) { const [n, d = '1'] = t.split(':'), len = +d; if (n === '~') notes.at(-1).len += len; else if (n !== '-') notes.push({ u, len, p: midi(n) }); u += len; } if (u - from !== m.bar) throw Error(`${m.id}, mesure ${i + 1} : ${u - from} unités au lieu de ${m.bar} (${b.join(' ')})`); });
  const chords = m.chords.split('|').map(b => b.trim().split(/\s+/).map(chord)); if (chords.length !== bars.length) throw Error(`${m.id} : ${bars.length} mesures, ${chords.length} accords`);
  return { notes, chords, units: u, bars: bars.length };
}
const near = (pc, around) => { let p = around - ((around - pc) % 12 + 12) % 12; if (around - p > 6) p += 12; return p; };   // la hauteur la plus proche

export function build(m, speed = 1) {
  const { notes, chords, units, bars } = read(m), sec = 60 / m.bpm / m.unit / speed, half = m.unit / 2, first = notes[0].u;
  // Temps d'une position : croches inégales, puis accélération régulière jusqu'à rush
  const bend = u => { if (!m.swing) return u; const w = Math.floor(u / m.unit) * m.unit, f = (u - w) / half; return w + (f < 1 ? f * (1 + m.swing) : 1 + m.swing + (f - 1) * (1 - m.swing)) * half; };
  const k = m.rush ? Math.log(m.rush) / units : 0, raw = u => { const b = bend(u); return (k ? (1 - Math.exp(-k * b)) / k : b) * sec; }, zero = raw(first), at = u => raw(u) - zero;
  const at4 = u => chords[Math.floor(u / m.bar)]?.[Math.floor((u % m.bar) / m.bar * chords[Math.floor(u / m.bar)].length)];
  /* touches */
  const tiles = []; let last = null, dir = 1, prev = null;
  for (const n of notes) {
    const t = at(n.u), d = at(n.u + n.len) - t, note = { p: n.p, d }; if (m.sections?.[m.plan[Math.floor(n.u / m.bar)]].seul) { note.k = 'mur'; note.p = n.p - 36; }
    if (last && (n.u - last.u < m.gap || (t - last.t) * speed < .2)) { last.notes.push({ ...note, dt: t - last.t }); last.tail = t + d; continue; }
    const tile = { u: n.u, t, hold: 0, notes: [{ ...note, dt: 0 }], tail: t + d, bar: Math.floor(n.u / m.bar) };
    if (!last) tile.lane = 1; else {
      const dp = n.p - last.notes.at(-1).p, wait = t - last.t; if (dp) dir = Math.sign(dp);
      let l = last.lane + (dp ? dir * (Math.abs(dp) > 5 ? 2 : 1) : wait < .34 ? dir : 0);
      if (l > 3 || l < 0) { dir = -dir; l = last.lane + dir * (prev === last.lane + dir ? 2 : 1); if (l > 3 || l < 0) l = last.lane + dir; }
      tile.lane = l;
    }
    prev = last?.lane; tiles.push(tile); last = tile;
  }
  tiles.forEach((a, i) => { const n = a.notes[0]; if (a.notes.length === 1 && n.d >= .72) a.hold = n.d - Math.min(.3, n.d * .3); if (tiles[i + 1] && a.hold) a.hold = Math.min(a.hold, tiles[i + 1].t - a.t - .24); });
  if (m.duo) { const extra = []; let seen = -9; for (const a of tiles) { const c = at4(a.u); if (!c || a.u % m.bar || a.bar - seen < m.duo || a.hold || a.notes[0].k) continue; const i = tiles.indexOf(a), busy = [a.lane, tiles[i - 1]?.lane, tiles[i + 1]?.lane], free = [0, 1, 2, 3].filter(l => !busy.includes(l)); if (!free.length) continue; seen = a.bar; const lane = free.sort((x, y) => Math.abs(y - a.lane) - Math.abs(x - a.lane))[0], low = c.set.map(s => near(s, a.notes[0].p - 6)).sort((x, y) => Math.abs(a.notes[0].p - 6 - x) - Math.abs(a.notes[0].p - 6 - y)).find(p => p < a.notes[0].p) ?? a.notes[0].p - 12; extra.push({ ...a, lane, duo: true, notes: [{ p: low, d: a.notes[0].d, dt: 0 }] }); } tiles.push(...extra); tiles.sort((a, b) => a.t - b.t || (a.duo ? 1 : -1)); }
  tiles.forEach((t, i) => { t.i = i; });

  /* accompagnement : k = instrument, L = pupitre (0 toujours là, 1 basse ou tuba, 2 batterie, 3 accordéon ou guitares, 4 clarinette ou synthé) */
  const back = [], add = (u, k, L, p, len, v = 1) => { if (u < units) back.push({ t: at(u), k, L, p, d: at(u + len) - at(u), v }); }, B = m.unit; let voice = 76, handAt = 60;
  const triad = c => c.set.slice(-3).map(s => near(s, 59)).sort((a, b) => a - b);
  const hands = (u, c, len, v = 1) => { for (const p of triad(c)) { add(u, 'piano', 0, p, len, .5 * v); add(u, 'accordeon', 3, p + 12, len * .8, .8 * v); } }, bass = (u, c, p, len, v = 1) => { const n = near((c.r + p) % 12, 43); add(u, 'piano', 0, n, len, .7 * v); add(u, 'tuba', 1, n - (n > 45 ? 12 : 0), len * .85, v); };
  const S = m.style, beats = m.bar / B;
  /* un groupe de metal ou de pop : chaque section du plan a ses rythmes, un signe par double croche */
  const groupe = b => {
    const o = b * 16, sec = m.sections[m.plan[b]], C = i => at4(o + i), low = c => near(c.r, 37), enter = b === 0 || m.plan[b] !== m.plan[b - 1], leave = b + 1 < bars && m.plan[b + 1] !== m.plan[b], metal = m.voix[0][0] === 'solo', every = (s, f) => [...(s || '')].forEach((ch, i) => { if (ch !== '-') f(ch, i, C(i), s); });
    const until = (s, i) => { let n = i + 1; while (n < 16 && s[n] === '-') n++; return n - i; };
    every(sec.g, (ch, i, c, s) => { const p = low(c) + (/\d/.test(ch) ? +ch : 0); if (ch === 'x') add(o + i, 'etouffe', 3, p, 1, .8); else add(o + i, 'mur', 3, p, until(s, i) * .95, .72); add(o + i, 'basse', 1, p, ch === 'x' ? .9 : until(s, i) * .9, .95); });
    if (sec.seul) add(o, 'basse', 1, low(C(0)), 14, .55);
    if (sec.b) every(sec.b, (ch, i, c, s) => add(o + i, 'synbasse', 1, low(c) + (ch === 'o' ? 12 : 0), Math.min(3, until(s, i)) * .85, 1));
    every(sec.a, (ch, i, c) => { const l = c.set.slice(0, 3).map(s => near(s, 70)).sort((x, y) => x - y); add(o + i, 'synthe', 4, l[ch % 3] + (ch === '3' ? 12 : 0), 1.8, metal ? .5 : .42); });
    every(sec.c, (_, i, c) => c.set.slice(0, 3).forEach(s => add(o + i, 'synthe', 3, near(s, 66), 1.4, .34)));
    if (sec.n) for (let i = 0; i < 16; i += 8) { const c = C(i); if (i && c === C(0)) continue; const len = C(8) === C(0) ? 15.6 : 7.8; c.set.slice(0, 3).forEach(s => add(o + i, 'nappe', 0, near(s, 62), len, metal ? .5 : .75)); add(o + i, 'nappe', 0, near(c.r, 54), len, metal ? .8 : .5); }
    const K = metal ? 'kickm' : 'kickp', T = { x: metal ? 'clairem' : 'clap', c: 'clap', t: 'tom1', T: 'tom2' };
    every(sec.k, (_, i) => add(o + i, 'coup', 2, K, 1, metal ? .8 : .9));
    every(leave && m.roule ? sec.s.slice(0, 8) + m.roule.slice(8) : sec.s, (ch, i) => add(o + i, 'coup', 2, T[ch], 1, i % 4 ? .6 : .85));
    every(sec.h, (ch, i) => { if (!(enter && i === 0)) add(o + i, 'coup', 2, { x: 'ferme', o: 'ouvert', c: 'crash', n: 'chine' }[ch], 1, ch === 'n' ? .5 : .7); });
    if (enter) add(o, 'coup', 2, 'crash', 1, .9); if (leave && !metal) add(o, 'coup', 0, 'monte', 1, .8);
  };
  for (let b = 0; b < bars; b++) {
    if (S === 'groupe') { groupe(b); continue; }
    const o = b * m.bar, hit = (q, k, v = 1) => add(o + q * B, 'coup', 2, k, B, v), C = q => at4(o + Math.min(m.bar - .01, q * B));
    if (S === 'marche' || S === 'jazz') for (let q = 0; q < beats; q++) { const c = C(q); if (c) q % 2 ? hands(o + q * B, c, B * .7) : bass(o + q * B, c, q % 4 ? 7 : 0, B); q % 2 ? hit(q, 'caisse', .8) : hit(q, 'grosse', .9); hit(q, 'charley', .5); if (S === 'jazz' ? q % 2 : true) hit(q + .5, 'charley', .4); }
    else if (S === 'polka') for (let q = 0; q < beats; q++) { const c = C(q); if (c) { bass(o + q * B, c, q % 2 ? 7 : 0, B * .5); hands(o + (q + .5) * B, c, B * .4, .85); } hit(q, 'grosse', q ? .6 : .9); hit(q + .5, 'caisse', .55); if (q % 2) hit(q + .5, 'tambourin', .6); }
    else if (S === 'valse') { const c = C(0); if (c) { bass(o, c, b % 2 ? 7 : 0, B * 1.2); hands(o + B, c, B * .6, .9); hands(o + 2 * B, c, B * .6, .75); } hit(0, 'grosse', .9); hit(1, 'charley', .7); hit(2, 'charley', .5); if (b % 2) hit(2, 'tambourin', .5); }
    else if (S === 'boogie') for (let q = 0; q < beats; q++) { const c = C(q); bass(o + q * B, c, [0, 4, 7, 9][q % 4], B * .9); hands(o + (q + .5) * B, c, B * .35, .7); hit(q, 'charley', .7); if (q % 2) { hit(q, 'caisse', .85); hit(q + .5, 'charley', .5); } else hit(q, 'grosse', .8); }
    else if (S === 'pizz') for (let q = 0; q < beats; q++) { const c = C(q); bass(o + q * B, c, q % 2 ? 7 : 0, B * .4); hands(o + (q + .5) * B, c, B * .3, .7 + .3 * b / bars); hit(q, 'grosse', .5 + .5 * b / bars); if (b >= bars / 3) hit(q + .5, 'caisse', .3 + .6 * b / bars); if (b >= bars * .7) hit(q, 'cymbale', q ? .15 : .5); }
    else if (S === 'elise') { const c = C(0); if (c) { const n = near(c.r, 45); [n, n + 7, n + 12].forEach((p, i) => add(o + i, 'piano', 0, p, m.bar - i, .75)); add(o, 'tuba', 1, n - 12, m.bar * .8, .8); add(o, 'accordeon', 3, n + 12, m.bar * .7, .5); add(o, 'accordeon', 3, n + 19, m.bar * .7, .5); hit(1, 'charley', .4); hit(2, 'charley', .3); } hit(0, 'triangle', .3); }
    else { const g = m.bar / 8; for (let i = 0; i < 8; i++) { const c = at4(o + i * g), n = near(c.r, 45), tr = c.set.map(s => near(s, 60)).sort((a, b) => a - b); if (i % 4 === 0 && (i === 0 || at4(o) !== c)) { add(o + i * g, 'piano', 0, n, 4 * g, .7); add(o + i * g, 'tuba', 1, n - (n > 45 ? 12 : 0), 3.6 * g, .8); tr.slice(0, 3).forEach(p => add(o + i * g, 'accordeon', 3, p, 3.8 * g, .4)); } add(o + i * g, 'piano', 0, tr[[0, 1, 2, 1][i % 4]], 2 * g, .38); } hit(0, 'grosse', .5); for (let q = 0; q < beats; q++) hit(q, 'charley', .35); hit(beats / 2, 'triangle', .3); }
    // La clarinette tient une note de l'accord, au plus près de la précédente
    const c = C(0); if (c) { const near2 = c.set.map(s => near(s, voice)).filter(p => p >= 67 && p <= 81).sort((x, y) => Math.abs(x - voice) - Math.abs(y - voice)); voice = near2[b % 2 && near2[1] ? 1 : 0] ?? 74; add(o, 'clarinette', 4, voice, m.bar * .92, .8); }
  }
  back.sort((a, b) => a.t - b.t); const end = Math.max(at(units), tiles.at(-1).tail);
  return { tiles, back: back.filter(e => e.t >= -.001), end, beat: 60 / m.bpm / speed, bars: [...Array(bars)].map((_, b) => at(b * m.bar)) };
}
