// Fait jouer des milliers de tours à des joueurs plus ou moins précis, pour régler les cotes et les risques.   node tools/equilibre.mjs
import * as R from '../js/regles.js';
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
// erreur = écart type du geste, en secondes. On s'arrête au coefficient visé.
function tour(erreur, but) {
  const t = R.nouvelle(100);
  while (t.n < 500 && !(t.n && t.coef >= but) && t.coef < R.PLAFOND) {
    const q = R.justesse(gauss() * erreur * R.AMPLE * R.allure(t.n)); if (q <= 0 || Math.random() < R.risque(t.n, q)) return [t.garde, t.n];
    const k = R.bonus(t); R.poser(t, 0, R.cote(t.n, q), k);
    if (k === 'temple') { const s = R.ROUE[R.tourne()]; s ? R.multiplie(t, s) : R.gele(t); }
    if (k === 'triple') for (let i = 0; i < 3; i++) R.poser(t, 0, R.offert());
  }
  return [t.coef, t.n];
}
const N = 60000;
for (const [nom, e] of [['distrait', .12], ['correct', .06], ['précis', .03]]) console.log(nom.padEnd(9), [.01, 1.2, 1.5, 2, 3, 5, 10, 100].map(b => { let s = 0, ok = 0, f = 0; for (let i = 0; i < N; i++) { const [c, n] = tour(e, b); s += c; f += n; if (c >= b) ok++; } return `×${b} : ${Math.round(ok / N * 100)} %, rend ${(s / N).toFixed(2)}, ${(f / N).toFixed(1)} ét.`; }).join(' | '));
