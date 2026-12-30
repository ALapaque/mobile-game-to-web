// Fait jouer des milliers de tours à des joueurs plus ou moins précis, pour régler la difficulté.   node tools/equilibre.mjs
import * as R from '../js/regles.js';
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
// erreur = écart type du geste, en secondes
function tour(erreur, but) {
  const t = R.nouvelle(100); let k = '';
  while (t.n < 200) {
    if (R.coef(t) >= but) return R.coef(t);
    const { r } = R.equilibre(t.xs), v = R.AMPLE * R.allure(t.n) + R.roulis(t.n, r) * 1.2;
    const vise = -t.xs.at(-1) * .15, dx = vise + gauss() * erreur * v, e = R.poser(t, dx, k);
    if (e.chute) return t.garde;
    if (k === 'carillon') t.fois *= R.sonner();
    if (k === 'compagnons') for (let i = 0; i < 3; i++) R.poser(t, R.aplomb(t), '', true);
    k = R.tirage(t);
  }
  return R.coef(t);
}
const N = 20000;
for (const [nom, e] of [['débutant', .09], ['correct', .06], ['bon', .042], ['très bon', .03]]) {
  const l = [1.5, 2, 3, 5, 10, 20, 50].map(b => { let s = 0, ok = 0; for (let i = 0; i < N; i++) { const c = tour(e, b); s += c; if (c >= b) ok++; } return `×${b} : ${Math.round(ok / N * 100)} %, rend ${(s / N).toFixed(2)}`; });
  console.log(nom.padEnd(9), l.join(' | '));
}
