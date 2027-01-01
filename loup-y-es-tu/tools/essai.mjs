// node loup-y-es-tu/tools/essai.mjs   Joue des centaines de parties sur l'horloge du jeu, vérifie les secrets, puis en joue une sur deux instances du serveur.
import assert from 'node:assert/strict';
import * as T from '../js/table.js';
import * as R from '../../entre-chien-et-loup/js/regles.js';
import { Salon } from '../../api/_salon.js';
const pris = l => l[Math.floor(Math.random() * l.length)], ID = i => `identifiant${i}`.padEnd(18, 'z'), camps = {}; let parties = 0, nuits = 0, temps = 0;
/** Ce qu'un téléphone honnête envoie, d'après ce qu'il voit et rien d'autre. */
function reponse(v) {
  const s = v.s; if (v.phase === 'cartes' && !v.fait) return { a: 'fait', s }; if (v.phase === 'debat' && v.g && !v.fait && v.g.roles[v.moi] && !v.g.morts.includes(v.moi)) return { a: 'fait', s };
  if (v.fait && v.phase !== 'tir') return null; if (v.cibles?.length && v.choix == null && !(v.q === 'herboriste' && Math.random() < .8)) return { a: 'vise', x: v.phase === 'vote' && Math.random() < .1 ? -1 : pris(v.cibles), s }; if (v.victime != null && !v.soin && Math.random() < .3) return { a: 'soin', s }; if (v.q || v.cibles) return { a: 'fait', s }; return null;
}
function secrets(S, n) {
  const g = S.g; if (!g || S.phase === 'fin') return; const formes = new Set();
  for (let i = 0; i < n; i++) {
    const v = T.vue(S, ID(i), 0, 'ABCD'), t = JSON.stringify(v); assert.ok(!t.includes('identifiant'), 'identifiant divulgué');
    v.g.roles.forEach((r, x) => { if (x !== i && r && !(g.revele && g.morts.includes(x))) assert.fail('carte divulguée'); });
    if (g.roles[i] !== 'loup') assert.ok(!v.meute, 'meute divulguée'); if (v.q !== 'herboriste') assert.ok(!('victime' in v), 'victime divulguée'); if (v.vu) assert.equal(g.roles[i], 'voyante');
    if (S.phase === 'agir' && S.p[i].j && R.vivant(g, i)) { assert.ok(v.q, 'quelqu’un n’a rien à faire : on le verrait'); formes.add(v.q); }
  }
  // Ce que voit un villageois ne doit pas dépendre de qui a répondu, seulement du nombre de réponses
  if (S.phase === 'agir') { const i = R.vivants(g).find(i => S.p[i].j && ['carnet', 'honnete'].includes(T.vue(S, ID(i), 0).q)); if (i != null) { const v = T.vue(S, ID(i), 0); assert.deepEqual(Object.keys(v).sort(), ['attend', 'chef', 'choix', 'cibles', 'code', 'e', 'ecoule', 'fait', 'fini', 'g', 'gel', 'k', 'moi', 'p', 'phase', 'q', 'r', 'reste', 's', 'sur']); } }
}
for (let n = R.MIN; n <= R.MAX; n++) for (let e = 0; e < 16; e++) {
  const S = T.creer(); let now = 1e6; for (let i = 0; i < n; i++) assert.ok(T.entrer(S, ID(i), e % 2 ? 'Guy' : 'J' + i, i % 5, now)); assert.equal(new Set(S.p.map(p => p.av)).size, n); assert.equal(new Set(S.p.map(p => p.nom)).size, n); if (n === R.MAX) assert.equal(T.entrer(S, ID(99), 'Trop', 0, now), false);
  assert.equal(T.agir(S, ID(1), { a: 'lancer' }, now), false, 'seul le chef lance'); assert.equal(T.agir(S, ID(1), { a: 'place', x: 0, q: 2 }, now), false); { const noms = S.p.map(p => p.nom); T.agir(S, ID(0), { a: 'place', x: 0, q: 2 }, now); assert.equal(S.p[2].nom, noms[0]); T.agir(S, ID(0), { a: 'place', x: 2, q: 0 }, now); assert.deepEqual(S.p.map(p => p.nom), noms, 'celui qui mène garde la main en changeant de place'); } T.agir(S, ID(0), { a: 'regle', q: 'revele', x: e % 2 }, now); T.agir(S, ID(0), { a: 'regle', q: 'amoureux', x: e % 3 === 0 }, now); T.agir(S, ID(0), { a: 'regle', q: 'debat', x: e % 4 ? 0 : 3 }, now); if (e % 5 === 1) T.agir(S, ID(0), { a: 'regle', q: 'loups', x: 1 + e % 4 }, now);
  assert.ok(T.agir(S, ID(0), { a: 'lancer' }, now)); assert.ok(T.agir(S, ID(1), { a: 'son', x: 'abcdef0123456789', q: 900 }, now)); assert.ok(!T.agir(S, ID(1), { a: 'son', x: '<script>', q: 900 }, now)); const debut = now, muet = e % 7 === 3 ? 1 : -1; let tours = 0, parti = false;
  while (S.phase !== 'fin') {
    assert.ok(++tours < 40000, 'partie bloquée en ' + S.phase); secrets(S, n); if (e % 6 === 2 && S.g.nuit === 2 && !parti) { parti = true; T.partir(S, ID(2), now); } if (e % 8 === 5 && Math.random() < .02) { const x = ID(3); T.presence(S, x, false, now); now += 4000; T.suite(S, now); T.entrer(S, x, 'J3', 3, now); } if (S.phase !== 'fin' && Math.random() < .01) { T.agir(S, ID(0), { a: 'pause' }, now); assert.ok(S.gel && !S.du); now += 60000; T.agir(S, ID(1), { a: 'pause' }, now); assert.ok(!S.gel); }
    const i = Math.floor(Math.random() * n); if (i !== muet || S.phase === 'debat') { const m = reponse(T.vue(S, ID(i), now)); if (m) { const phase = S.phase; T.agir(S, ID(i), m, now); if (phase === 'agir') assert.ok(S.phase === 'agir'); } } now += 300 + Math.random() * 400; if (S.phase === 'debat' && muet === 1 && !S.du) T.agir(S, S.p[S.p.findIndex(p => p.j && p.on)].j, { a: 'voter', s: S.s }, now); T.suite(S, now);
  }
  parties++; nuits += S.g.nuit; temps += now - debut; camps[S.g.camp] = (camps[S.g.camp] || 0) + 1; assert.ok(S.e.l.at(-1)[1] === 'bilan'); for (let i = 0; i < n; i++) JSON.stringify(T.vue(S, ID(i), now)); const c = S.p.findIndex(p => p.j && p.on); assert.ok(T.agir(S, S.p[c].j, { a: 'rejouer' }, now) || n === R.MIN && parti); if (n > R.MIN || !parti) assert.equal(S.phase, 'cartes');
}
console.log(parties, 'parties,', (nuits / parties).toFixed(1), 'nuits et', (temps / parties / 60000).toFixed(1), 'min en moyenne (débats sans discussion)', camps);

/* deux instances du serveur, des coupures, et un arrêt en pleine nuit */
const memoire = new Map(), pause = ms => new Promise(ok => setTimeout(ok, ms)), cache = { async get(k) { await pause(3); const v = memoire.get(k); return v ? JSON.parse(v) : null; }, async set(k, v) { memoire.set(k, JSON.stringify(v)); } }, V = 30, t0 = Date.now(), reglage = { table: T, cle: 'ly:', cache, vitesse: V, now: () => t0 + (Date.now() - t0) * V }, A = new Salon({ ...reglage, moi: 'a' }), B = new Salon({ ...reglage, moi: 'b' });
class Tel {
  constructor(i, s) { this.i = i; this.va(s); }
  va(s) { const moi = this, ws = this.ws = { send(t) { if (moi.ws !== ws) return; const m = JSON.parse(t); if (m.t === 'vue') { moi.v = m.v; moi.joue(); } else if (m.t === 'erreur') moi.err = m; }, close() { } }; this.c = s.accueillir(ws); }
  dit(m) { this.c.message(JSON.stringify(m)); } entre(code) { this.dit({ t: code ? 'entrer' : 'creer', code, id: ID(this.i), nom: 'J' + this.i, av: this.i }); }
  joue() { if (!this.auto || this.att || this.v.attend) return; const v = this.v, m = reponse(v); if (m) { this.att = true; setTimeout(() => { this.att = false; this.dit({ t: 'agir', m }); }, 40 + Math.random() * 60); } }
}
const jusqua = async (f, quoi, ms = 40000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('trop long : ' + quoi); await pause(15); } };
const l = [new Tel(0, A)]; l[0].entre(); await jusqua(() => l[0].v, 'créer'); const code = l[0].v.code; for (let i = 1; i < 7; i++) { const x = new Tel(i, i % 2 ? B : A); x.entre(code); l.push(x); await jusqua(() => l[0].v.p.length === i + 1, 'entrer ' + i); }
for (const x of l) x.auto = true; l[0].dit({ t: 'agir', m: { a: 'lancer' } }); await jusqua(() => l.every(x => x.v.phase === 'agir'), 'première nuit'); console.log('sept téléphones sur deux instances : première nuit');
await A.fermer(); for (const x of l) if (!(x.i % 2)) { x.va(B); x.entre(code); } await jusqua(() => l.every(x => x.v.phase === 'fin'), 'fin', 50000); assert.equal(new Set(l.map(x => x.v.g.camp)).size, 1); console.log('instance coupée en pleine nuit, partie finie :', l[0].v.g.camp); process.exit(0);
