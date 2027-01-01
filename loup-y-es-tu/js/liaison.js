// Le fil entre ce téléphone et la partie, qui tourne sur le serveur (api/loup.js). Il se renoue tout seul : le serveur reconnaît le joueur à son identifiant.
export class Ligne {
  constructor(o) {
    Object.assign(this, o, { essais: 0 }); this.ouvre();
    this.revient = () => { if (!document.hidden && !this.fini && (this.ws?.readyState !== 1 || Date.now() - this.vu > 25000)) { this.essais = 0; this.ouvre(); } };
    for (const e of ['online', 'pageshow']) addEventListener(e, this.revient); document.addEventListener('visibilitychange', this.revient);
    this.pouls = setInterval(() => { if (document.hidden) return; if (Date.now() - this.vu > 25000) this.revient(); else this.dit({ t: 'ping' }); }, 10000);
  }
  ouvre() {
    clearTimeout(this.m); const vieux = this.ws; this.ws = null; try { vieux?.close(); } catch { } this.vu = Date.now();
    let ws; try { ws = this.ws = new WebSocket(new URL('../api/loup/', location.href).href.replace(/^http/, 'ws')); } catch { return this.coupe(); }
    const trop = setTimeout(() => { if (ws.readyState !== 1) { ws.close(); if (this.ws === ws) this.coupe(); } }, 9000);
    ws.onopen = () => { clearTimeout(trop); if (this.ws !== ws) return ws.close(); this.dit({ t: this.code ? 'entrer' : 'creer', code: this.code, id: this.id, nom: this.nom, av: this.av }); };
    ws.onmessage = e => { if (this.ws !== ws || this.fini) return; this.vu = Date.now(); let m; try { m = JSON.parse(e.data); } catch { return; } if (m.t === 'vue') { this.essais = 0; this.code = m.v.code; this.etat(true); this.vue(m.v); } else if (m.t === 'son') this.son?.(m); else if (m.t === 'erreur') { if (m.k) this.partir(); this.erreur(m.k); } };
    ws.onclose = () => { clearTimeout(trop); if (this.ws === ws) this.coupe(); };
  }
  coupe() { this.ws = null; if (this.fini) return; this.etat(false, ++this.essais); if (!document.hidden) this.m = setTimeout(() => this.ouvre(), Math.min(8000, 300 * 2 ** this.essais)); }
  dit(o) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(o)); }
  agir(m) { this.dit({ t: 'agir', m }); }
  partir() { this.dit({ t: 'partir' }); this.fini = true; clearTimeout(this.m); clearInterval(this.pouls); for (const e of ['online', 'pageshow']) removeEventListener(e, this.revient); document.removeEventListener('visibilitychange', this.revient); const ws = this.ws; setTimeout(() => ws?.close(), 300); }
}
