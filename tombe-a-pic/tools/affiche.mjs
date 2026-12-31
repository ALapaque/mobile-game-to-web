// Refait images/tombe-a-pic.jpg, le ciel et la forêt d'automne de l'affiche. Le reste vient de tools/decor.mjs.   npx http-server . -p 8080 -c-1   puis   node tombe-a-pic/tools/affiche.mjs   (demande Playwright)
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), ROOT = process.env.SITE || 'http://localhost:8080/', b = await chromium.launch(), p = await b.newPage({ serviceWorkers: 'block' });
await p.goto(ROOT + 'tombe-a-pic/fonts/OFL.txt');
const url = await p.evaluate(async root => {
  const S = (await import(root + 'tombe-a-pic/js/dessins.js')).SAISONS[2], W = 900, H = 960, Y = H * .59, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d'), q = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5; return v - Math.floor(v); };
  const l = g.createLinearGradient(0, 0, 0, Y); l.addColorStop(0, S.ciel[0]); l.addColorStop(1, S.ciel[1]); g.fillStyle = l; g.fillRect(0, 0, W, H);
  for (const [k, f] of S.loin.entries()) { g.fillStyle = f; for (let i = 0; i < 12; i++) { const x = i * (86 + k * 20) + q(i + k * 9) * 30, y = Y - 330 + k * 110 + q(i * 3 + k) * 90, e = 42 + q(i * 5 + k) * 22; if (i % 3 === k) { g.beginPath(); g.moveTo(x, y - e); g.lineTo(x + e * 1.4, Y + 30); g.lineTo(x - e * 1.4, Y + 30); g.fill(); } else { g.beginPath(); g.ellipse(x, y + e * 1.6, e, e * 1.9, 0, 0, 7); g.fill(); g.fillRect(x - 5, y, 10, Y - y + 20); } } }
  for (const [t, n, y0, r] of [[1, 9, 24, 74], [0, 10, -22, 66]]) { g.fillStyle = S.feuille[t]; for (let i = 0; i < n; i++) { g.beginPath(); g.arc(i * W / (n - 1), y0 + q(i + t * 5) * 40, r + q(i * 3) * 22, 0, 7); g.fill(); } } g.strokeStyle = S.feuille[2]; g.lineWidth = 6; g.lineCap = 'round'; for (let i = 0; i < 30; i++) { const x = q(i) * W, y = q(i * 7) * 80; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 9, x + 22, y - 5); g.stroke(); }
  g.fillStyle = S.sol[1]; g.beginPath(); g.moveTo(0, Y - 6); g.quadraticCurveTo(W * .3, Y - 26, W * .6, Y - 4); g.quadraticCurveTo(W * .85, Y + 8, W, Y - 14); g.lineTo(W, H); g.lineTo(0, H); g.fill(); g.fillStyle = S.sol[0]; g.fillRect(0, Y + 14, W, 40); g.fillStyle = '#7a2f2b'; g.beginPath(); g.moveTo(0, Y + 34); g.quadraticCurveTo(W * .5, Y + 20, W, Y + 38); g.lineTo(W, H); g.lineTo(0, H); g.fill();
  return c.toDataURL('image/jpeg', .88);
}, ROOT);
writeFileSync(new URL('../../images/tombe-a-pic.jpg', import.meta.url), Buffer.from(url.split(',')[1], 'base64')); await b.close();
