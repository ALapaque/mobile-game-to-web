// Vérifie les questions et joue des parties au hasard. node nom-dune-quille/tools/verifier.mjs
import { THEMES, TOTAL } from '../js/questions.js';
import * as R from '../js/regles.js';
let ko = 0; const non = (...m) => { ko++; console.error('✗', ...m); }, nu = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, ''), vus = new Set();
for (const [k, t] of Object.entries(THEMES)) for (const { q, genre, r, piege } of t.questions) {
  if (r.length !== 9 || r.some(x => !x)) non(k, q, r.length + ' réponses');
  if (new Set([...r, piege].map(nu)).size !== 10) non(k, q, 'réponse en double');
  if (!'=#~'.includes(genre) || !piege || !q) non(k, q, 'ligne mal formée');
  if (vus.has(q)) non(k, q, 'question en double'); vus.add(q);
  if ([q, piege, ...r].some(x => x.includes("'") || x.length > 90)) non(k, q, 'apostrophe droite ou texte trop long');
}
for (let g = 0; g < 2000; g++) {
  const n = 2 + g % 5, m = R.MANCHES[g % 3], p = R.creer(n, m), h = []; let belles = 0;
  for (; ;) {
    const e = R.equipe(p); if (R.lecteurs(p) === e || R.lecteurs(p) >= n) non('lecteur', n, p.i);
    const th = R.deuxThemes(Object.keys(THEMES))[0], q = R.tirer(THEMES[th].questions, h); if (h.includes(q) && THEMES[th].questions.some(x => !h.includes(x.q))) non('question déjà vue'); h.push(q);
    p.tour = R.nouveauTour(q, th, 60, Math.random() < .2); for (let i = 0; i < 9; i++) if (Math.random() < .5) R.touche(p.tour, i); p.tour.chien = Math.random() < .2;
    const s = R.points(p.tour); if (s < 0 || s > 24) non('points', s); R.valider(p);
    if (p.phase === 'fin') { if (R.premiers(p).length > 1 && belles < 9) { belles++; R.belle(p); } else break; }
  }
  if (p.i < n * m) non('partie trop courte');
}
console.log(ko ? ko + ' erreurs' : `${TOTAL} questions et 2000 parties : tout va bien`); process.exit(ko ? 1 : 0);
