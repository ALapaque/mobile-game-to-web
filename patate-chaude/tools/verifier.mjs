// Vérifie les thèmes et les règles.   node patate-chaude/tools/verifier.mjs [liste-de-mots.json]
// Avec une liste de mots français (par exemple le paquet npm an-array-of-french-words), compte aussi les réponses de chaque thème « Lettres ».
import { readFileSync } from 'node:fs';
import { THEMES, TORDUS, GAGES } from '../js/themes.js';
import * as R from '../js/regles.js';
let faux = 0; const veut = (ok, m) => { if (!ok) { faux++; console.error('✗', m); } };
const vus = new Set(); let n = 0;
for (const [k, { nom, liste }] of Object.entries(THEMES)) { veut(nom.length < 11, k + ' : nom trop long'); veut(liste.length >= 30, k + ' : moins de 30 thèmes'); for (const t of liste) { const c = R.cle(t); n++; veut(!vus.has(c), 'en double : ' + c); vus.add(c); veut(c.length <= 66, 'trop long : ' + c); veut(!/'/.test(c), 'apostrophe droite : ' + c); } }
for (const l of [TORDUS, GAGES]) { veut(new Set(l).size === l.length, 'doublon'); l.forEach(t => veut(!/'/.test(t), 'apostrophe droite : ' + t)); }
// La mèche : toujours dans ses limites, et la couleur ne trahit pas la fin
for (const [k, { s: [a, b] }] of Object.entries(R.MECHES)) {
  let rouges = 0, avant = 0, long = 0; for (let i = 0; i < 20000; i++) { const m = R.meche(k), p = m.paliers; veut(m.total >= a && m.total <= b, k + ' : durée'); veut(p.every((x, j) => x < m.total && (!j || x > p[j - 1])), k + ' : paliers'); if (m.silence) veut(m.silence[0] > 0 && m.silence[1] < m.total, k + ' : silence'); const h = R.chaleur(m, m.total); if (h === 3) { rouges++; if (m.total - p[2] > 8) long++; } else avant++; }
  console.log(`mèche ${k} : ${a} à ${b} s, explose rouge ${Math.round(rouges / 200)} %, avant d’être rouge ${Math.round(avant / 200)} %, reste rouge plus de 8 s ${Math.round(long / 200)} %`);
}
// Mille parties : le tirage ne répète rien tant qu'il reste du neuf, et chaque partie finit avec un seul perdant
for (let g = 0; g < 1000; g++) { const j = 2 + g % 11, p = R.creer(j, R.FINS[g % 3]); while (p.phase !== 'fin') { R.eclabousse(p, Math.floor(Math.random() * j)); if (p.phase === 'bilan') R.suivante(p); } veut(p.purees.filter(x => x === p.fin).length === 1, 'perdant'); veut(!R.meilleurs(p).includes(p.touche), 'le perdant gagne'); }
let v = []; for (let i = 0; i < n; i++) { const c = R.cle(R.tirer(Object.keys(THEMES), v)); veut(!v.includes(c), 'répété trop tôt : ' + c); v.push(c); } veut(R.tirer(['miam'], v), 'plus rien à tirer');
if (process.argv[2]) { const W = JSON.parse(readFileSync(process.argv[2])).map(w => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()).filter(w => w.length < 10); for (const [q, s] of THEMES.lettres.liste) { const c = W.filter(w => /commence/.test(q) ? w.startsWith(s) : /finit/.test(q) ? w.endsWith(s) : w.includes(s)).length; veut(c >= 80, `${q} ${s} : seulement ${c} mots`); } }
console.log(`${n} thèmes, ${TORDUS.length} consignes, ${GAGES.length} gages`, faux ? `: ${faux} problèmes` : ': tout va bien'); process.exitCode = faux ? 1 : 0;
