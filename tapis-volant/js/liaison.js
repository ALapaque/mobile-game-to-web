// Deux façons de jouer, un même usage : agir(geste), partir(), et vue(v) appelée à chaque changement.
import * as table from './table.js';
import { BETES } from './bots.js';

/** Contre les bots : la table tourne dans le téléphone, même sans réseau. */
export class Solo {
  constructor({ S, jeu, bots, id, nom, av, vue, garde }) {
    Object.assign(this, { id, vue, garde }); const t = Date.now();
    if (S) { this.S = S; S.phase = 'fin'; S.du = t + 300; S.tour = -1; const p = S.p.find(q => q && !q.bot); Object.assign(p, table.propre(nom, av), { j: id, on: true, auto: false }); for (const q of S.p) if (q?.bot && q.av === p.av) q.av = Object.keys(BETES).find(k => !S.p.some(z => z?.av === k)) || q.av; }
    else { this.S = table.creer(jeu, true); table.entrer(this.S, id, nom, av, t); this.S.bots = bots; table.lancer(this.S, t); }
    this.bouge();
  }
  bouge() {
    clearTimeout(this.m); if (this.fini) return; const S = this.S, t = Date.now(); if (S.phase === 'fin' && S.n !== this.garde.n) { this.garde.n = S.n; this.garde(S); }
    this.vue(table.vue(S, this.id, t, null)); const vite = S.phase === 'jeu' && S.p.some(p => p && !p.bot && p.couche) ? .4 : 1;   // couché : la fin du coup s'accélère
    if (S.du) this.m = setTimeout(() => { if (document.hidden) { S.du = Date.now() + 400; return this.bouge(); } S.du = 1; table.suite(S, Date.now()); this.bouge(); }, Math.max(20, (S.du - t) * vite));
  }
  agir(m) { if (table.agir(this.S, this.id, m, Date.now())) this.bouge(); }
  partir() { this.fini = true; clearTimeout(this.m); }
}

/** Entre amis : la table tourne sur le serveur, qui reconnaît le joueur à son identifiant quand il revient. */
export class Ligne {
  constructor({ code, jeu, id, nom, av, vue, etat, erreur }) { Object.assign(this, { code, jeu, id, nom, av, vue, etat, erreur, essais: 0 }); this.ouvre(); this.revient = () => { if (!document.hidden && !this.fini && (this.ws?.readyState !== 1 || Date.now() - this.vu > 25000)) { this.essais = 0; this.ouvre(); } }; for (const e of ['visibilitychange', 'online', 'pageshow']) addEventListener(e, this.revient); document.addEventListener('visibilitychange', this.revient); this.pouls = setInterval(() => { if (document.hidden) return; if (Date.now() - this.vu > 25000) this.revient(); else this.dit({ t: 'ping' }); }, 10000); }
  ouvre() {
    clearTimeout(this.m); const old = this.ws; this.ws = null; try { old?.close(); } catch { } this.vu = Date.now();
    let ws; try { ws = this.ws = new WebSocket(new URL('../api/table/', location.href).href.replace(/^http/, 'ws')); } catch { return this.coupe(); }
    const trop = setTimeout(() => { if (ws.readyState !== 1) { ws.close(); if (this.ws === ws) this.coupe(); } }, 9000);
    ws.onopen = () => { clearTimeout(trop); if (this.ws !== ws) return ws.close(); this.dit({ t: this.code ? 'entrer' : 'creer', code: this.code, jeu: this.jeu, id: this.id, nom: this.nom, av: this.av }); };
    ws.onmessage = e => { if (this.ws !== ws || this.fini) return; this.vu = Date.now(); let m; try { m = JSON.parse(e.data); } catch { return; } if (m.t === 'vue') { this.essais = 0; this.code = m.v.code; this.etat(true); this.vue(m.v); } else if (m.t === 'erreur') { if (m.k) this.partir(); this.erreur(m.m, !!m.k); } };
    ws.onclose = () => { clearTimeout(trop); if (this.ws === ws) this.coupe(); };
  }
  coupe() { this.ws = null; if (this.fini) return; this.etat(false, ++this.essais); if (!document.hidden) this.m = setTimeout(() => this.ouvre(), Math.min(8000, 300 * 2 ** this.essais)); }
  dit(o) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(o)); }
  agir(m) { this.dit({ t: 'agir', m }); }
  partir() { this.dit({ t: 'partir' }); this.fini = true; clearTimeout(this.m); clearInterval(this.pouls); for (const e of ['visibilitychange', 'online', 'pageshow']) removeEventListener(e, this.revient); document.removeEventListener('visibilitychange', this.revient); const ws = this.ws; setTimeout(() => ws?.close(), 300); }
}
