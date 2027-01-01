// La porte d'entrée des parties à code : une connexion WebSocket par joueur.
import http from 'node:http';
import { WebSocketServer } from 'ws';
import { getCache } from '@vercel/functions';
import { Salon } from './_salon.js';

export function porte(table, cle) {
  // Un prénom enregistré tient dans un seul message
  const cache = () => getCache(), salon = new Salon({ table, cle, cache: { get: k => cache().get(k), set: (k, v, ttl) => cache().set(k, v, { ttl }) } });
  const server = http.createServer((_, res) => { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end('{"ok":true}'); });
  const chezNous = req => { try { return [req.headers.host, req.headers['x-forwarded-host']].includes(new URL(req.headers.origin).host); } catch { return false; } };
  const wss = new WebSocketServer({ server, maxPayload: table.SONS ? 52000 : 4096, verifyClient: ({ req }) => chezNous(req) });
  wss.on('connection', ws => { const c = salon.accueillir(ws); ws.on('message', d => c.message(String(d))); ws.on('close', c.ferme); ws.on('error', () => { }); });
  process.once('SIGTERM', () => { salon.fermer().finally(() => process.exit(0)); });
  return server;
}
