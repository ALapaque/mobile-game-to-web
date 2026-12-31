// Vérifie les textes, la voix et les règles, et joue des centaines de parties au hasard : node mauvais-quart-dheure/tools/verifier.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as R from '../js/regles.js';
import { CONFIDENCES, PRENOMS, prenom, repliques } from '../js/textes.js';
const ici = f => new URL('../' + f, import.meta.url), rep = repliques();
for (const c of Object.values(CONFIDENCES)) { assert.equal(c.r.length, 4); assert.equal(new Set(c.r.map(r => r[0])).size, 4); }
for (const k of readFileSync(ici('js/son.js'), 'utf8').match(/const VOL = \{[^}]+/)[0].matchAll(/(\w+): \./g)) assert.ok(existsSync(ici(`sounds/${k[1]}.mp3`)), 'son absent : ' + k[1]);
const idx = JSON.parse(readFileSync(ici('voix/index.json'))), taille = statSync(ici('voix/voix.bin')).size, { nom } = JSON.parse(readFileSync(ici('tools/voix.json'))), manquent = [], muets = [];
for (const [k, t] of Object.entries(rep)) {
  const v = idx[k]; if (!v) { (k.startsWith('n.') ? muets : manquent).push(k); continue; }
  assert.equal(v[3], createHash('sha1').update(`${nom} ${t}`).digest('hex').slice(0, 8), 'voix à refaire pour ' + k); assert.ok(v[0] + v[1] <= taille && v[2] > .2, k); if (v[4]) assert.ok(v[4].every((x, i) => x > (v[4][i - 1] || 0) && x < v[2]), k);
}
assert.deepEqual(manquent, [], 'répliques sans voix'); assert.ok(Object.keys(idx).every(k => rep[k])); if (muets.length) console.log(muets.length, 'prénoms encore sans voix sur', PRENOMS.length);
assert.equal(prenom('Amaury'), 'n.amaury'); assert.equal(prenom('Zorglub'), null);

const vues = new Set(), sain = p => {
  assert.equal(p.objets.length, p.n * R.combien(p.n, p.minutes)); assert.ok(p.objets.every(o => o.p === -1 || (o.p >= 0 && o.p < 12 && o.p !== R.TABLE && o.p !== R.ENTREE)), 'affaire mal rangée'); assert.ok(p.pions.every(r => r >= 0 && r < 12) && p.barnabe !== R.ENTREE);
  if (p.ferme != null) assert.ok(!R.dans(p, p.ferme).length, 'une affaire est enfermée');
  for (let i = 0; i < p.n; i++) assert.ok(Object.keys(R.portee(p, i, 1)).length, 'joueur coincé');
};
for (const minutes of R.DUREES) for (let n = R.MIN; n <= R.MAX; n++) for (let e = 0; e < 150; e++) {
  const p = R.creer(n, minutes); sain(p); let fini = false; R.intervient(p, 'confidence'); assert.equal(p.dits.length, 1);
  for (let t = 0; t < 400 && !fini; t++) {
    p.reste = Math.max(1, p.reste - 5); if (p.noir > 0) p.noir -= 10; if (p.ferme != null && (p.fermeture -= 10) <= 0) p.ferme = null;
    const i = p.tour, l = R.portee(p, i, R.pris([1, 2, 3])); assert.ok(!p.coin[i]); for (const [r, c] of Object.entries(l)) assert.ok(c.length && c.length <= 3 && c.at(-1) === +r && !c.includes(p.ferme));
    const r = +R.pris(Object.keys(l)), f = R.fouille(p, i, r); assert.ok(f.pris.every(o => o.q === i && o.p === -1) && f.reste.every(o => o.q !== i));
    if (f.reste.length && p.coup[i] && Math.random() < .3) { R.coupBas(p, i, r); assert.ok(!R.dans(p, r).length && !p.coup[i]); } if (r === p.barnabe) R.mord(p, i);
    if (r === R.ENTREE && R.pret(p, i)) { const q = R.question(p); assert.ok(p.dits.includes(q.c) && q.choix.length === 4 && q.choix.includes(q.juste)); fini = R.entree(p, i, Math.random() < .3); assert.equal(p.phase === 'fin', fini); }
    if (Math.random() < .3) { const v = R.intervient(p); vues.add(v.sorte); assert.ok(rep[v.cle] || rep[v.cle + '.0'], v.cle); assert.ok((v.qui || []).every(j => j >= 0 && j < n)); if (v.montre != null) assert.ok(R.dans(p, v.montre).some(o => o.q === v.qui[0])); assert.equal(new Set(p.dits).size, p.dits.length); }
    if (Math.random() < .2) R.roule(p); if (Math.random() < .2) R.auCoin(p, R.pris([...p.pions.keys()])); sain(p); if (!fini) R.suivant(p);
  }
}
assert.deepEqual([...vues].sort(), [...R.sortes].sort(), 'une intervention ne sort jamais');
console.log(Object.keys(rep).length - muets.length, 'répliques en place, règles bonnes.');
