// Le suivi des parents de Bonne École, sur /api/suivi/?id=… : une boîte aux lettres par invitation.
// Le contenu est chiffré sur le téléphone de l'enfant (bonne-ecole/js/suivi.js) : ce serveur garde un bloc illisible, sans prénom ni code.
// Deux mémoires : le cache partagé de Vercel, pour le suivi en direct, et un stockage Vercel Blob privé, qui ne s'efface pas tout seul.
// Le stockage est limité sur l'offre gratuite (2 000 écritures et 10 000 lectures par mois) : on n'y écrit que toutes les dix minutes, ou à la fin d'une séance.
// Sans stockage relié au projet, ou s'il est plein, le cache suffit : le téléphone de l'enfant renvoie le carnet à chaque ouverture.
import http from 'node:http';
import { getCache } from '@vercel/functions';
import { put, get } from '@vercel/blob';
const TTL = 60 * 86400, MAX = 400000, FIN = 'fin', VIDE = 'vide', ESPACE = 600000, ESPACE_FIN = 60000;
const nom = id => `bonne-ecole/${id}`, blob = {
  pret: () => !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN),
  ecrit: (id, t) => put(nom(id), t, { access: 'private', allowOverwrite: true, contentType: 'text/plain', cacheControlMaxAge: 60 }),
  lit: async id => { const r = await get(nom(id), { access: 'private', useCache: false }); return r?.statusCode === 200 ? new Response(r.stream).text() : null; },
};
export function boite(cache, dur = blob) {
  const sur = async (f, sinon) => { if (!dur.pret()) return sinon; try { return await f(); } catch (e) { console.error('stockage', e?.message); return sinon; } };
  return async (req, res) => {
    const rend = (code, t = '') => { res.writeHead(code, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-garde': dur.pret() ? 'durable' : 'cache' }); res.end(t); };
    try {
      const u = new URL(req.url, 'http://x'), id = u.searchParams.get('id'); if (!/^[0-9a-f]{32}$/.test(id || '')) return rend(400);
      const c = cache(), k = 'be:' + id, kf = k + ':fin';
      /** Ce que l'on sait : d'abord le cache, sinon le stockage. « vide » évite de relire le stockage quand un parent attend son enfant. */
      const sait = async () => { const [v, f] = await Promise.all([c.get(k), c.get(kf)]); if (f) return { d: FIN }; if (v?.d) return v; const t = await sur(() => dur.lit(id), undefined), w = { d: t || VIDE, b: t ? Date.now() : 0 }; if (t !== undefined) await c.set(k, w, { ttl: t ? TTL : 600 }); return w; };
      /** L'arrêt a sa propre clé : un envoi de l'enfant parti au même moment ne peut pas l'effacer. */
      const arret = async () => { await Promise.all([c.set(kf, 1, { ttl: TTL }), c.set(k, { d: FIN }, { ttl: TTL })]); await sur(() => dur.ecrit(id, FIN)); };
      if (req.method === 'GET') { const { d } = await sait(); return d === FIN ? rend(410) : d === VIDE ? rend(404) : rend(200, d); }
      let chez; try { chez = new URL(req.headers.origin).host; } catch { } if (![req.headers.host, req.headers['x-forwarded-host']].includes(chez)) return rend(403);
      if (req.method === 'DELETE') { await arret(); return rend(204); }   // le carnet est remplacé par ce seul mot
      if (req.method !== 'PUT') return rend(405);
      let t = ''; for await (const b of req) { t += b; if (t.length > MAX) return rend(413); }
      if (t.length < 40 || !/^[A-Za-z0-9+/]+={0,2}$/.test(t)) return rend(400);
      const v = await sait(); if (v.d === FIN) return rend(410);
      let b = v.b || 0; const attend = u.searchParams.get('fin') ? ESPACE_FIN : ESPACE;
      if (Date.now() - b >= attend && await sur(async () => { await dur.ecrit(id, t); return true; }, false)) b = Date.now();
      await c.set(k, { d: t, b }, { ttl: TTL });
      if (await c.get(kf)) { await arret(); return rend(410); }   // arrêté pendant l'envoi
      return rend(204);
    } catch (e) { console.error(e); return rend(500); }
  };
}
export default http.createServer(boite(() => getCache()));
