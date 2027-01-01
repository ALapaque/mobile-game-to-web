// node tapis-volant/tools/salon.mjs   Fait jouer des parties à code sur deux instances du serveur qui ne partagent que le cache, puis en coupe une.
import assert from 'node:assert/strict';
import { Salon } from '../../api/_salon.js';
import * as table from '../js/table.js';
const memoire = new Map(), pause = ms => new Promise(ok => setTimeout(ok, ms)); let panne = false;
const cache = { async get(k) { await pause(4); if (panne) throw new Error('quota'); const v = memoire.get(k); return v ? JSON.parse(v) : null; }, async set(k, v) { const s = JSON.stringify(v); await pause(6); if (panne) throw new Error('quota'); memoire.set(k, s); } };
const jusqua = async (f, ms = 20000, quoi = '') => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error('trop long : ' + quoi + f); await pause(20); } };
class Joueur {
  constructor(id, salon) { this.id = id.padEnd(16, '0'); this.va(salon); }
  va(salon) { this.err = null; const moi = this, ws = this.ws = { send(t) { if (moi.ws !== ws) return; const m = JSON.parse(t); if (m.t === 'vue') { moi.v = m.v; moi.vues = (moi.vues || 0) + 1; if (t.includes('00000000')) { console.error('identifiant divulgué'); process.exit(1); } moi.joue?.(); } else if (m.t === 'erreur') moi.err = m; }, close() { } }; this.c = salon.accueillir(ws); }
  dit(m) { this.c.message(JSON.stringify(m)); } entre(code) { this.dit(code ? { t: 'entrer', code, id: this.id, nom: this.id[0], av: 'taupe' } : { t: 'creer', jeu: this.jeu || 'poker', id: this.id, nom: this.id[0], av: 'lievre' }); } fait(m) { this.dit({ t: 'agir', m }); }
  auto() { let k = -1; this.joue = () => { if (this.v.droit && this.v.k !== k) { k = this.v.k; setTimeout(() => this.fait(this.v.jeu === 'poker' ? { a: 'suit' } : this.v.droit?.mise ? { a: 'mise', x: 20 } : { a: 'reste' }), 60); } }; this.joue(); }
}
const V = 5, t0 = Date.now(), reglage = { table, cache, vitesse: V, now: () => t0 + (Date.now() - t0) * V }, A = new Salon({ ...reglage, moi: 'a' }), B = new Salon({ ...reglage, moi: 'b' });
async function scenario(jeu) {
  const a = new Joueur('anna', A); a.jeu = jeu; a.entre(); await jusqua(() => a.v); const code = a.v.code; assert.match(code, /^[A-Z]{4}$/);
  const n = new Joueur('nul', B); n.entre('AAAA'); await jusqua(() => n.err); assert.equal(n.err.k, 'inconnue');
  const b = new Joueur('bob', B); b.entre(code); await jusqua(() => b.v?.moi >= 0 && a.v.p.filter(Boolean).length === 2, 8000, 'bob assis '); const c = new Joueur('chloe', A); c.entre(code); await jusqua(() => b.v.p.filter(Boolean).length === 3, 8000, 'chloé vue par bob ');
  b.auto(); c.auto(); a.auto(); b.fait({ a: 'bots', x: 1 }); await jusqua(() => a.v.bots === 1); a.fait({ a: 'lancer' }); await jusqua(() => b.v.phase !== 'salon', 5000, 'lancé ');
  assert.equal(a.v.p.filter(Boolean).length, 4); await jusqua(() => a.v.phase === 'fin' && a.v.res.g, 60000, 'fin de main '); const s = a.v.p.map(p => p?.stack); await jusqua(() => b.v.phase === 'fin' || b.v.n > 1, 6000, 'fin vue par bob '); if (b.v.phase === 'fin') assert.deepEqual(b.v.p.map(p => p?.stack), s);
  return { a, b, c, code };
}
const [P, J] = await Promise.all([scenario('poker'), scenario('blackjack')]); console.log('deux instances : ok');
const suite = async ({ a, b, c, code }, brutal) => {   // l'instance A disparaît
  await jusqua(() => a.v.phase === 'jeu' || a.v.phase === 'mises'); const n = b.v.n, avant = b.v.p.map(p => p?.nom + p?.bot).join(); if (brutal) { const R = A.parties.get(code); clearInterval(R.ronde); clearTimeout(R.minuteur); R.fini = true; A.parties.delete(code); A.endormies.delete(code); } else await A.fermer.call({ ...A, parties: new Map([[code, A.parties.get(code)]]), ecrire: A.ecrire.bind(A), moi: A.moi });
  await jusqua(() => B.parties.get(code)?.hote, 20000, 'reprise '); a.va(B); a.entre(code); c.va(B); c.entre(code); await jusqua(() => b.v.n > n + 1 && a.v.n === b.v.n && a.v.moi >= 0, 90000, 'la partie continue '); assert.equal(b.v.p.map(p => p?.nom + p?.bot).join(), avant);
};
await Promise.all([suite(P, false), suite(J, true)]); console.log('reprise par l’autre instance : ok');
// tout le monde sort (coupure de 5 minutes), cache en panne : la copie en mémoire suffit
panne = true; const { a, b, c, code } = P; for (const x of [a, b, c]) x.c.ferme(); await pause(100); assert.ok(!B.parties.has(code)); const n = a.v.n; for (const x of [a, b, c]) { x.va(B); x.entre(code); } await jusqua(() => a.v.n > n && a.v.moi >= 0, 60000, 'retour '); console.log('retour après coupure : ok');
b.dit({ t: 'partir' }); await jusqua(() => a.v.p.filter(p => p && !p.bot).length === 2); const pleins = []; for (let i = 0; i < 5; i++) { const x = new Joueur('plein' + i, B); x.entre(code); pleins.push(x); } await jusqua(() => pleins.filter(x => x.err?.k === 'pleine').length === 1); console.log('départ, table pleine : ok');
for (let i = 0; i < 200; i++) a.dit({ t: 'agir', m: { a: 'relance', x: 'zut' } }); a.c.message('{'); a.c.message('null'); console.log('tout est bon'); process.exit(0);
