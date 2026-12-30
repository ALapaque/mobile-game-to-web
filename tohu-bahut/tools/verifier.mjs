// Vérifie les partitions : longueurs, notes hors accord sur les temps, frottements d'un demi-ton entre deux objets.  node tools/verifier.mjs
import { AMBIANCES, OBJETS } from '../js/musique.js';
const N = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']; let bad = 0;
if (process.argv[2] === 'notes') { console.log(JSON.stringify(Object.fromEntries(OBJETS.map((o, k) => { const m = {}; for (const a of AMBIANCES) for (const t of a.jeu[k]) if (t) for (const n of t.n) m[n] = Math.max(m[n] || 0, t.d * a.dt); return [o, m]; })))); process.exit(); }
for (const a of AMBIANCES) {
  for (let s = 0; s < a.total; s++) {
    const on = []; a.jeu.forEach((t, k) => { if (k < 4) return; for (let b = 0; b <= s; b++) if (t[b] && b + t[b].d > s) for (const n of t[b].n) on.push([k, n, b]); });
    const ch = a.accords[Math.floor(s / a.pas)].split(' ').map(x => N.indexOf(x));
    for (const [k, n, b] of on) if (b === s && s % a.temps === 0 && !ch.includes(n % 12)) { bad++; console.log(a.nom, 'pas', s, OBJETS[k], N[n % 12], 'hors accord'); }
    for (const [k, n, b] of on) for (const [q, m, c] of on) if (k < q && Math.abs(n - m) === 1 && Math.max(b, c) === s) { bad++; console.log(a.nom, 'pas', s, OBJETS[k], OBJETS[q], 'frottement', N[n % 12], N[m % 12]); }
  }
}
console.log(bad, 'remarques'); 
