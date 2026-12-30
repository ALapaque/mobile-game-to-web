// Cartes et combinaisons. Une carte est un nombre de 0 à 51 : rang = c >> 2 (0 = deux, 12 = as), couleur = c & 3.
export const rang = c => c >> 2, couleur = c => c & 3;
export const hasard = n => { const lim = 4294967296 - 4294967296 % n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; };
export function battre(paquets = 1) { const d = []; for (let p = 0; p < paquets; p++) for (let c = 0; c < 52; c++) d.push(c); for (let i = d.length - 1; i > 0; i--) { const j = hasard(i + 1);[d[i], d[j]] = [d[j], d[i]]; } return d; }

/* ---------- poker ---------- */
export const MAINS = ['Carte haute', 'Paire', 'Double paire', 'Brelan', 'Suite', 'Couleur', 'Full', 'Carré', 'Quinte flush'];
const haut = m => { for (let r = 12; r >= 4; r--) if ((m >> r - 4 & 31) === 31) return r; return (m & 4111) === 4111 ? 3 : -1; };   // 4111 : as, 2, 3, 4, 5
/** Force d'une main de 5 à 7 cartes : plus le nombre est grand, plus la main est forte. */
export function force(cs) {
  const n = new Uint8Array(13), s = [0, 0, 0, 0], q = [0, 0, 0, 0]; let m = 0;
  for (const c of cs) { const r = c >> 2, k = c & 3; n[r]++; m |= 1 << r; s[k] |= 1 << r; q[k]++; }
  const v = (t, a) => { let x = t; for (let i = 0; i < 5; i++) x = x * 13 + (a[i] || 0); return x; };
  const tops = (mask, k, no = -1, no2 = -1) => { const o = []; for (let r = 12; r >= 0 && o.length < k; r--) if (mask >> r & 1 && r !== no && r !== no2) o.push(r); return o; };
  const f = q.findIndex(x => x >= 5); if (f >= 0) { const h = haut(s[f]); if (h >= 0) return v(8, [h]); }
  let car = -1, bre = -1, bre2 = -1, pa = -1, pb = -1;
  for (let r = 12; r >= 0; r--) { if (n[r] === 4) car = Math.max(car, r); else if (n[r] === 3) bre < 0 ? bre = r : bre2 < 0 && (bre2 = r); else if (n[r] === 2) pa < 0 ? pa = r : pb < 0 && (pb = r); }
  if (car >= 0) return v(7, [car, ...tops(m, 1, car)]);
  if (bre >= 0 && Math.max(bre2, pa) >= 0) return v(6, [bre, Math.max(bre2, pa)]);
  if (f >= 0) return v(5, tops(s[f], 5));
  const h = haut(m); if (h >= 0) return v(4, [h]);
  if (bre >= 0) return v(3, [bre, ...tops(m, 2, bre)]);
  if (pb >= 0) return v(2, [pa, pb, ...tops(m, 1, pa, pb)]);
  if (pa >= 0) return v(1, [pa, ...tops(m, 3, pa)]);
  return v(0, tops(m, 5));
}
export const sorte = f => Math.floor(f / 371293);
/** Les 5 cartes qui font la meilleure main, parmi 5 à 7. */
export function meilleures(cs) { let top = -1, best = cs; const n = cs.length; for (let m = 0; m < 1 << n; m++) { let k = 0; for (let i = 0; i < n; i++) k += m >> i & 1; if (k !== 5) continue; const l = cs.filter((_, i) => m >> i & 1), f = force(l); if (f > top) { top = f; best = l; } } return best; }
/** Partage du pot en tenant compte des tapis. js : [{ total, couche, f }], ordre : places à servir d'abord pour les jetons en trop. */
export function partager(js, ordre = js.map((_, i) => i)) {
  const gains = js.map(() => 0), rendu = js.map(() => 0); let avant = 0;
  for (const niv of [...new Set(js.map(j => j.total).filter(x => x > 0))].sort((a, b) => a - b)) {
    const dans = js.map((_, i) => i).filter(i => js[i].total >= niv), pot = js.reduce((s, j) => s + Math.max(0, Math.min(j.total, niv) - avant), 0); avant = niv;
    if (dans.length === 1) { rendu[dans[0]] += pot; continue; }   // mise que personne n'a suivie
    let en = dans.filter(i => !js[i].couche); if (!en.length) en = js.map((_, i) => i).filter(i => !js[i].couche);
    const top = Math.max(...en.map(i => js[i].f)), g = ordre.filter(i => en.includes(i) && js[i].f === top), part = Math.floor(pot / g.length); let reste = pot - part * g.length;
    for (const i of g) gains[i] += part + (reste-- > 0 ? 1 : 0);
  }
  return { gains, rendu };
}

/* ---------- blackjack ---------- */
const val = c => { const r = c >> 2; return r === 12 ? 11 : r >= 8 ? 10 : r + 2; };
/** Total d'une main ; souple si un as y compte encore pour 11. */
export function total(cs) { let t = 0, as = 0; for (const c of cs) { t += val(c); if (c >> 2 === 12) as++; } while (t > 21 && as) { t -= 10; as--; } return { t, souple: as > 0 }; }
export const naturel = cs => cs.length === 2 && total(cs).t === 21;
export const valeur = val;
