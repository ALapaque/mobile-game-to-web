// Porte le rappel d'un parent jusqu'au service de notifications du téléphone de l'enfant (bonne-ecole/js/rappel.js).
// Les téléphones ne peuvent pas joindre ces services eux-mêmes. Le message arrive déjà chiffré et signé : rien n'est lu ni gardé ici.
import http from 'node:http';
const CHEZ = /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/, VAPID = /^vapid t=[\w-]+\.[\w-]+\.[\w-]+, k=[\w-]{80,100}$/;
export function facteur(porte = fetch) {
  return async (req, res) => {
    const rend = code => { res.writeHead(code, { 'cache-control': 'no-store' }); res.end(); };
    try {
      if (req.method !== 'POST') return rend(405);
      let chez; try { chez = new URL(req.headers.origin).host; } catch { } if (![req.headers.host, req.headers['x-forwarded-host']].includes(chez)) return rend(403);
      let t = ''; for await (const b of req) { t += b; if (t.length > 6000) return rend(413); }
      let m, u; try { m = JSON.parse(t); u = new URL(m.u); } catch { return rend(400); }
      // Seulement les services de notifications connus : ce serveur n'ouvre pas d'autre adresse
      if (u.protocol !== 'https:' || u.port || u.username || u.password || !CHEZ.test(u.hostname) || !VAPID.test(m.v) || !/^[\w-]{100,4000}$/.test(m.c)) return rend(400);
      const r = await porte(u.href, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(7000), headers: { authorization: m.v, 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '21600', urgency: 'high', topic: 'rappel' }, body: Buffer.from(m.c, 'base64url') });
      if (!r.ok) console.error('rappel', u.hostname, r.status, (await r.text()).slice(0, 200));
      rend(r.ok ? 204 : r.status === 404 || r.status === 410 ? 410 : 502);
    } catch (e) { console.error('rappel', e?.message); rend(502); }
  };
}
export default http.createServer(facteur());
