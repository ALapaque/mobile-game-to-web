// Les parties à code, pour Tapis Volant et Loup y es-tu. Une partie vit dans la mémoire d'une instance du serveur, qui la fait avancer et envoie à chacun ce qu'il a le droit de voir.
// Deux joueurs d'une même partie peuvent tomber sur deux instances : l'instance hôte publie alors l'état dans le cache partagé,
// et l'autre lui passe les gestes de ses joueurs. Si l'hôte s'arrête, une autre instance reprend la partie là où elle en était.
const LETTRES = 'BCDFGHJKLMNPQRSTVWXZ', TTL = 7200, MORT = 14000, CASES = 3, MAX = 400;
export const hasard = (n, abc = 'abcdefghijklmnopqrstuvwxyz0123456789') => [...crypto.getRandomValues(new Uint32Array(n))].map(x => abc[x % abc.length]).join('');
const jeton = s => typeof s === 'string' && /^[a-z0-9]{12,40}$/.test(s) ? s : null;

import { createHash } from 'node:crypto';
export class Salon {
  /** table : les règles du jeu (creer, entrer, partir, presence, agir, suite, vue). cle : ce qui sépare ses parties de celles des autres jeux dans le cache. vitesse : accélère les essais. cache : { get(cle), set(cle, valeur, secondes) }, partagé entre les instances. */
  constructor({ table, cle = 'tv:', cache, moi = hasard(12), now = Date.now, vitesse = 1 }) { Object.assign(this, { table, cle, cache, moi, now, vitesse, parties: new Map(), endormies: new Map() }); }
  async lire(k) { try { return await this.cache.get(k); } catch { return null; } }
  async ecrire(k, v) { try { await this.cache.set(k, v, TTL); } catch { /* cache indisponible : la partie continue ici */ } }

  /** Une connexion : { send(texte), close() }. Rend ce qu'il faut appeler quand un message arrive ou quand elle se ferme. */
  accueillir(ws) {
    const c = { ws, j: null, R: null, seau: 30, t: this.now(), file: Promise.resolve() };
    return {
      message: txt => {
        const t = this.now(); c.seau = Math.min(30, c.seau + (t - c.t) / 200); c.t = t; if (--c.seau < 0) return; let m; try { m = JSON.parse(txt); } catch { return; } if (!m || typeof m !== 'object') return;
        if (m.t === 'ping') return this.dire(c, { t: 'pong' }); c.file = c.file.then(() => this.traiter(c, m)).catch(e => { console.error(e); this.dire(c, { t: 'erreur', m: 'Petit trou d’air. Réessaie.' }); });
      },
      ferme: () => { c.file = c.file.then(() => this.quitter(c)).catch(() => { }); return c.file; },
    };
  }
  dire(c, o) { try { c.ws.send(JSON.stringify(o)); } catch { /* connexion perdue */ } }
  async traiter(c, m) {
    if (m.t === 'creer' || m.t === 'entrer') {
      const j = jeton(m.id); if (!j) return this.dire(c, { t: 'erreur', m: 'Identifiant invalide.' }); if (c.R) this.quitter(c); c.j = j; const nom = [m.nom, m.av]; let R;
      if (m.t === 'creer') {
        if (this.parties.size >= MAX) return this.dire(c, { t: 'erreur', m: 'Trop de tables en vol. Réessaie dans un moment.' });
        let code; do code = hasard(4, LETTRES); while (this.parties.has(code) || await this.lire(this.cle + code)); R = this.ouvrir(code, this.table.creer(m.jeu), 1);
      } else { const code = String(m.code || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); R = await this.trouver(code); if (!R) return this.dire(c, { t: 'erreur', k: 'inconnue', m: 'Aucune table avec ce code.' }); }
      R.gens.set(c, nom); c.R = R; if (R.hote) { if (!this.table.entrer(R.S, j, ...nom, this.now())) { R.gens.delete(c); c.R = null; return this.dire(c, { t: 'erreur', k: 'pleine', m: 'Cette table est complète.' }); } this.bouge(R); } else { this.bouge(R); await this.transmettre(R); }
    } else if (c.R && m.t === 'agir') { const R = c.R; if (R.hote) { if (this.table.agir(R.S, c.j, m.m, this.now())) this.bouge(R); else this.voir(R, c); } else { R.actes.push({ q: ++R.q, t: this.now(), j: c.j, m: m.m }); R.actes = R.actes.slice(-12); await this.transmettre(R); } }
    else if (c.R && m.t === 'son' && this.table.SONS) {   // un prénom enregistré au micro : rangé à part, sous son empreinte, pour ne pas alourdir la partie
      if (typeof m.d !== 'string' || m.d.length > 49000 || !/^[A-Za-z0-9+/]{400,}={0,2}$/.test(m.d)) return; const k = createHash('sha256').update(m.d).digest('hex').slice(0, 16); await this.ecrire(`${this.cle}${c.R.code}:s:${k}`, m.d); this.dire(c, { t: 'son', k, recu: true });
    } else if (c.R && m.t === 'ecoute' && this.table.SONS && /^[0-9a-f]{16}$/.test(m.k)) this.dire(c, { t: 'son', k: m.k, d: await this.lire(`${this.cle}${c.R.code}:s:${m.k}`) || null });
    else if (c.R && m.t === 'partir') { const R = c.R; if (R.hote) { this.table.partir(R.S, c.j, this.now()); } else { R.actes.push({ q: ++R.q, t: this.now(), j: c.j, partir: 1 }); await this.transmettre(R); } R.gens.delete(c); c.R = null; if (R.hote) this.bouge(R); this.vide(R); }
  }
  quitter(c) { const R = c.R; if (!R) return; c.R = null; R.gens.delete(c); if (R.hote && ![...R.gens.keys()].some(d => d.j === c.j)) { this.table.presence(R.S, c.j, false, this.now()); this.bouge(R); } else if (!R.hote) this.transmettre(R); return this.vide(R); }
  vide(R) { if (R.gens.size || R.hote && R.loin.size) return; clearTimeout(R.minuteur); clearInterval(R.ronde); this.parties.delete(R.code); R.fini = true; if (!R.hote) return; this.endormies.delete(R.code); this.endormies.set(R.code, { S: R.S, e: R.e }); if (this.endormies.size > 50) this.endormies.delete(this.endormies.keys().next().value); return this.ecrire(this.cle + R.code, { o: this.moi, b: 0, e: R.e, S: R.S }); }

  ouvrir(code, S, e, hote = true) {
    const R = { code, S, e, hote, gens: new Map(), loin: new Map(), actes: [], q: 0, sauve: 0, vu: 0, ne: this.now(), base: hasard(6) }; this.parties.set(code, R);
    const tour = () => { if (!R.occupe && !R.fini) { R.occupe = true; this.rond(R).catch(console.error).finally(() => { R.occupe = false; }); } };
    R.ronde = setInterval(tour, (hote ? 1500 : 600) / this.vitesse); if (!hote) setTimeout(tour); return R;
  }
  async trouver(code) {
    if (code.length < 4) return null; let R = this.parties.get(code); if (R) return R; const p = await this.lire(this.cle + code); R = this.parties.get(code); if (R) return R; const z = this.endormies.get(code); this.endormies.delete(code);
    // Tout le monde était parti : la copie gardée ici sert tant qu'aucune autre instance n'a repris la partie
    if (z && !(p?.e > z.e)) return this.reprendre(code, z); if (!p) return null;
    if (p.o === this.moi || this.now() - p.b > MORT) return this.reprendre(code, p); return this.ouvrir(code, p.S, p.e, false);
  }
  reprendre(code, p) { const R = this.ouvrir(code, p.S, p.e + 1), t = this.now(); for (const q of R.S.p) if (q && !q.bot && q.on) this.table.presence(R.S, q.j, false, t); if (R.S.du && R.S.du < t) R.S.du = t + 600; this.sauver(R); return R; }

  /** L'état a changé : chacun reçoit sa vue, et le prochain coup automatique est programmé. */
  bouge(R) { if (R.fini) return; for (const c of R.gens.keys()) this.voir(R, c); if (!R.hote) return; this.armer(R); if (this.now() - R.sauve > (R.loin.size ? 0 : 4000)) this.sauver(R); }
  voir(R, c) { this.dire(c, { t: 'vue', v: this.table.vue(R.S, c.j, this.now(), R.code) }); }
  armer(R) { clearTimeout(R.minuteur); if (R.S.du && !R.fini) R.minuteur = setTimeout(() => { if (R.hote && this.table.suite(R.S, this.now())) this.bouge(R); else if (R.hote) this.armer(R); }, Math.max(20, Math.min(60000, R.S.du - this.now())) / this.vitesse); }
  sauver(R) { R.sauve = this.now(); R.sk = R.S.k; R.ecrit = (R.ecrit || Promise.resolve()).then(() => R.fini || !R.hote ? 0 : this.ecrire(this.cle + R.code, { o: this.moi, b: this.now(), e: R.e, S: R.S })); return R.ecrit; }
  transmettre(R) { if (R.case == null) return; const j = {}; for (const [c, n] of R.gens) j[c.j] = n; return this.ecrire(`${this.cle}${R.code}:${R.case}`, { i: R.base, b: this.now(), j, a: R.actes }); }

  async rond(R) {
    const t = this.now(), cle = this.cle + R.code;
    if (R.hote) {
      const [p, ...cs] = await Promise.all([this.lire(cle), ...Array.from({ length: CASES }, (_, i) => this.lire(cle + ':' + i))]); if (R.fini) return;
      if (p && (p.e > R.e || p.e === R.e && p.o !== this.moi && p.o < this.moi)) { R.hote = false; clearTimeout(R.minuteur); clearInterval(R.ronde); this.parties.delete(R.code); const G = this.ouvrir(R.code, p.S, p.e, false); for (const [c, n] of R.gens) { c.R = G; G.gens.set(c, n); } R.fini = true; this.bouge(G); return this.transmettre(G); }
      if (p && p.o !== this.moi) R.sauve = 0;
      let change = false; const ici = new Set([...R.gens.keys()].map(c => c.j)), la = new Set();
      for (const c of cs) {
        if (!c || t - c.b > MORT) continue; let L = R.loin.get(c.i); if (!L) R.loin.set(c.i, L = { q: 0, j: new Set() }); L.b = c.b;
        for (const [j, n] of Object.entries(c.j)) { la.add(j); if (!L.j.has(j)) { L.j.add(j); this.table.entrer(R.S, j, ...n, t); change = true; } }
        for (const a of c.a) if (a.q > L.q) { L.q = a.q; if (a.t < R.ne) continue; if (a.partir) { this.table.partir(R.S, a.j, t); change = true; } else if (this.table.agir(R.S, a.j, a.m, t)) change = true; }
      }
      for (const [i, L] of R.loin) { for (const j of L.j) if (!la.has(j)) { L.j.delete(j); if (!ici.has(j)) { this.table.presence(R.S, j, false, t); change = true; } } if (t - L.b > MORT || !L.j.size) R.loin.delete(i); }
      if (change) this.bouge(R); if (R.loin.size ? R.sk !== R.S.k || t - R.sauve > 5000 : t - R.sauve > 8000) await this.sauver(R); this.vide(R);
    } else {
      const p = await this.lire(cle); if (R.fini) return;
      if (!p || t - p.b > MORT) { // l'hôte ne répond plus
        clearInterval(R.ronde); this.parties.delete(R.code); R.fini = true; const N = this.reprendre(R.code, p || { S: R.S, e: R.e }); for (const [c, n] of R.gens) { c.R = N; N.gens.set(c, n); this.table.entrer(N.S, c.j, ...n, t); } return this.bouge(N);
      }
      if (R.case == null || t - R.vu > 4000) { R.vu = t; const mienne = R.case == null ? null : await this.lire(`${cle}:${R.case}`); if (!mienne || mienne.i !== R.base) { R.case = 0; for (let i = 0; i < CASES; i++) { const c = await this.lire(`${cle}:${i}`); if (!c || c.i === R.base || t - c.b > MORT) { R.case = i; break; } } } await this.transmettre(R); }
      if (p.e !== R.e || p.S.k !== R.S.k) { R.S = p.S; R.e = p.e; this.bouge(R); }
    }
  }
  /** L'instance s'arrête : la partie est rendue tout de suite, sans attendre que son hôte soit déclaré muet. */
  fermer() { return Promise.all([...this.parties.values()].map(R => { clearTimeout(R.minuteur); clearInterval(R.ronde); R.fini = true; for (const c of R.gens.keys()) c.ws.close?.(); return R.hote && this.ecrire(this.cle + R.code, { o: this.moi, b: 0, e: R.e, S: R.S }); })); }
}
