// node croute-que-croute/tools/verifier.mjs : vérifie les mots, le tirage et les traits.
import { THEMES } from '../js/mots.js';
import * as R from '../js/regles.js';
const ko = m => { console.error('✗ ' + m); process.exitCode = 1; }, vus = new Map();
for (const [k, { nom, mots }] of Object.entries(THEMES)) for (const m of mots) { const c = m.toLowerCase(); if (vus.has(c)) ko(`« ${m} » est dans ${vus.get(c)} et ${k}`); vus.set(c, k); if (m.length > 27) ko(`« ${m} » est trop long`); if (c === nom.toLowerCase()) ko(`« ${m} » est aussi un thème`); }
// Le rang du faussaire dans le tour ne doit rien apprendre
for (const n of [3, 5, 10]) { const N = 60000, rang = Array(n).fill(0), qui = Array(n).fill(0); for (let i = 0; i < N; i++) { const p = R.creer(n, 2, { theme: 'animal', mot: 'Chat' }); rang[p.ordre.indexOf(p.faux)]++; qui[p.faux]++; } for (const t of [rang, qui]) if (t.some(x => Math.abs(x * n / N - 1) > .06)) ko(`tirage inégal à ${n} : ${t}`); }
// Tous les mots passent avant qu'un seul revienne
{ const total = vus.size, l = []; for (let i = 0; i < total; i++) l.push(R.tirer(Object.keys(THEMES), l).mot); if (new Set(l).size !== total) ko('un mot est revenu trop tôt'); if (!R.tirer(Object.keys(THEMES), l).mot) ko('plus de mot'); }
// Simplifier un trait ne le déplace pas
{ const d = []; for (let i = 0; i < 600; i++) d.push(500 + 300 * Math.cos(i / 40), 600 + 380 * Math.sin(i / 27)); const s = R.simplifie(d); let pire = 0; for (let i = 0; i < d.length; i += 2) { let m = 1e9; for (let j = 0; j + 3 < s.length; j += 2) { const [x, y, a, b] = s.slice(j, j + 4), u = Math.max(0, Math.min(1, ((d[i] - x) * (a - x) + (d[i + 1] - y) * (b - y)) / ((a - x) ** 2 + (b - y) ** 2))); m = Math.min(m, Math.hypot(d[i] - x - u * (a - x), d[i + 1] - y - u * (b - y))); } pire = Math.max(pire, m); } if (pire > 2.5) ko('trait déplacé de ' + pire); console.log(`trait : ${d.length / 2} points gardés en ${s.length / 2}, écart ${pire.toFixed(1)} sur 1000`); }
// Points
for (const [g, a, f] of [['artistes', 2, 0], ['fuite', 0, 3], ['mot', 0, 3]]) { const p = { gagne: g, faux: 1 }; if (R.gain(p, 0) !== a || R.gain(p, 1) !== f) ko('points ' + g); }
if (!process.exitCode) console.log(`✓ ${vus.size} mots, ${Object.keys(THEMES).length} thèmes`);
