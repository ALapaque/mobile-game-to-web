// Joue beaucoup de traversées et compare au risque affiché :   node poule-mouillee/tools/chances.mjs
import { METEOS, coef, gain, passe, palier } from '../js/regles.js';
let ok = true; const N = 300000;
METEOS.forEach((m, i) => {
  const [a, b] = m.risque; let k = 0; for (let j = 0; j < N; j++) k += !passe(i); const lu = k / N, vrai = a / b, ecart = Math.abs(lu - vrai) / Math.sqrt(vrai * (1 - vrai) / N); if (ecart > 5) ok = false;
  const retour = Array.from({ length: m.voies }, (_, n) => coef(i, n + 1) * (1 - vrai) ** (n + 1)); if (Math.min(...retour) < .98 || Math.max(...retour) > 1 + 1e-6) ok = false;
  console.log(m.nom.padEnd(8), `risque ${(vrai * 100).toFixed(1)} %, tiré ${(lu * 100).toFixed(2)} %, retour moyen de ${(Math.min(...retour) * 100).toFixed(1)} à ${(Math.max(...retour) * 100).toFixed(1)} %, coefficient de ${coef(i, 1)} à ${coef(i, m.voies)}`);
});
if (gain(20, 0, 24) !== Math.floor(20 * coef(0, 24)) || palier(20, 1) !== 50 || palier(503, -1) !== 500 || palier(10, -1) !== 10) ok = false;
console.log(ok ? 'Tout est juste.' : 'ERREUR'); process.exitCode = ok ? 0 : 1;
