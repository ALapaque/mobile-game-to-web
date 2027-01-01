// Le suivi des parents de Bonne École, sur /api/suivi/?id=… : une boîte aux lettres par invitation.
// Le contenu est chiffré sur le téléphone de l'enfant (bonne-ecole/js/suivi.js) : ce serveur garde un bloc illisible, sans prénom ni code.
// Il dort dans le cache partagé de Vercel, qui peut l'oublier : le téléphone de l'enfant le renvoie alors à sa prochaine séance.
import http from 'node:http';
import { getCache } from '@vercel/functions';
const TTL = 60 * 86400, MAX = 96000, FIN = 'fin';
export function boite(cache) {
  return async (req, res) => {
    const rend = (code, t = '') => { res.writeHead(code, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }); res.end(t); };
    try {
      const u = new URL(req.url, 'http://x'), id = u.searchParams.get('id'); if (!/^[0-9a-f]{32}$/.test(id || '')) return rend(400);
      const c = cache(), k = 'be:' + id;
      if (req.method === 'GET') { const v = await c.get(k); return v?.d === FIN ? rend(410) : v?.d ? rend(200, v.d) : rend(404); }
      let chez; try { chez = new URL(req.headers.origin).host; } catch { } if (![req.headers.host, req.headers['x-forwarded-host']].includes(chez)) return rend(403);
      if (req.method === 'DELETE') { await c.set(k, { d: FIN }, { ttl: TTL }); return rend(204); }
      if (req.method !== 'PUT') return rend(405);
      let t = ''; for await (const b of req) { t += b; if (t.length > MAX) return rend(413); }
      if (t.length < 40 || !/^[A-Za-z0-9+/]+={0,2}$/.test(t)) return rend(400);
      if ((await c.get(k))?.d === FIN) return rend(410);
      await c.set(k, { d: t }, { ttl: TTL }); return rend(204);
    } catch (e) { console.error(e); return rend(500); }
  };
}
export default http.createServer(boite(() => getCache()));
