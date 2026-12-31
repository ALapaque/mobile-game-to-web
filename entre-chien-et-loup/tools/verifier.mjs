// Vérifie les textes, la voix, et joue des milliers de parties : node entre-chien-et-loup/tools/verifier.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import * as R from '../js/regles.js';
import { CONTES, PHRASES, PRENOMS, prenom, propre, repliques, scene, cle } from '../js/recits.js';
const rep = repliques(), ici = f => new URL('../' + f, import.meta.url);
assert.ok(CONTES.every(c => c.nuits.length === 4 && c.aubes.length === 4 && c.village && c.loups)); assert.equal(new Set(PRENOMS.map(cle)).size, PRENOMS.length, 'prénom en double');
for (const [a, b] of [['Amaury', 'n.amaury'], ['  éric ', 'n.eric'], ['Léa B.', 'n.lea'], ['Matthieu', 'n.mathieu'], ['Zorglub', null], ['', null], ['Joueur 3', null]]) assert.equal(prenom(a), b);
const idx = JSON.parse(readFileSync(ici('voix/index.json'))), taille = statSync(ici('voix/voix.bin')).size;
const muets = [];
for (const [k, t] of Object.entries(rep)) {
  const v = idx[k], { phrases, sons } = scene(t); assert.equal(phrases.join(' '), propre(t), 'phrases perdues dans ' + k); for (const [son] of Object.values(sons)) assert.ok(existsSync(ici(`sounds/${son}.mp3`)), 'son absent : ' + son);
  if (!v && k.startsWith('n.')) { muets.push(t); continue; }   // le jeu montre alors le prénom sans le dire
  assert.ok(v, 'pas de voix pour ' + k); assert.equal(v[3], createHash('sha1').update('C ' + propre(t)).digest('hex').slice(0, 8), 'voix à refaire pour ' + k); assert.ok(v[0] + v[1] <= taille && v[2] > .25, k);
  if (Object.keys(sons).length) assert.equal(v[4]?.length ?? 0, phrases.length - 1, 'phrases non séparées, le son tomberait mal : ' + k); if (v[4]) assert.ok(v[4].length === phrases.length - 1 && v[4].every((x, i) => x > (v[4][i - 1] || 0) && x < v[2]), k);
}
assert.ok(Object.keys(idx).every(k => rep[k])); if (muets.length) console.log(muets.length, 'prénoms encore sans voix');
const pris = l => l.length ? l[Math.floor(Math.random() * l.length)] : null, bilan = {};
for (let n = R.MIN; n <= R.MAX; n++) {
  const c = R.conseil(n); assert.deepEqual(R.borne(n, c.loups, c.speciaux), c); assert.ok(c.loups + c.speciaux.length < n); const b = bilan[n] = {};
  for (let e = 0; e < 1500; e++) {
    const o = e % 3 ? c : R.borne(n, 1 + e % 4, R.SPECIAUX.filter(() => Math.random() < .6)), p = R.creer(n, { ...o, revele: e % 2, amoureux: e % 5 === 0 }, 'bal'); assert.equal(p.roles.length, n); assert.equal(R.issue(p), n > 2 ? R.issue(p) : null);
    let tours = 0, camp = R.issue(p); const avant = p.garde;
    while (!camp) {
      assert.ok(++tours < 200, 'partie sans fin'); R.debutNuit(p); const noms = R.etapes(p); if (!p.revele) assert.deepEqual(noms, R.ORDRE.filter(r => p.roles.includes(r)), 'un rôle caché disparu doit rester appelé');
      for (const r of noms) { if (!R.tient(p, r).length) continue; const l = R.cibles(p, r); assert.ok(l.every(i => R.vivant(p, i))); if (r === 'herboriste') { if (p.remede && p.choix.loup != null && Math.random() < .4) p.choix.soin = true; if (Math.random() < .3) p.choix.poison = pris(l); } else p.choix[r] = pris(l); }
      if (p.choix.berger != null) assert.notEqual(p.choix.berger, p.garde);
      const vider = () => { while (p.file.length) { const a = p.file[0]; if (a.t === 'tir') { R.tire(p, Math.random() < .9 ? pris(R.visables(p)) : null); continue; } const avant = p.morts.length; R.meurt(p); R.meurt(p); assert.equal(p.morts.length, avant + 1); if (a.via === 'vote' && p.roles[a.i] === 'fou') { p.file = []; return 'fou'; } p.file.shift(); } assert.equal(new Set(p.morts).size, p.morts.length); return R.issue(p); };
      R.aube(p); camp = vider(); if (camp) break;
      if (Math.random() < .85) { p.file = [{ t: 'mort', i: pris(R.vivants(p)), via: 'vote' }]; camp = vider(); }
    }
    p.camp = camp; const g = R.gagnants(p); assert.equal(!g.length, camp === 'personne' || (camp === 'village' && !p.roles.some((r, i) => r !== 'loup' && r !== 'fou' && !(R.couple(p) || []).includes(i))), camp); if (e % 3) b[camp] = (b[camp] || 0) + 1;
  }
}
console.log(Object.keys(rep).length, 'répliques en place, règles bonnes. Votes au hasard :'); console.table(bilan);
