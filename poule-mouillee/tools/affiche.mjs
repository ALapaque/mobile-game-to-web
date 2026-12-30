// Refait images/poule-mouillee.jpg, le ciel et la route de l'affiche. Le reste vient de tools/decor.mjs.   npx http-server . -p 8080 -c-1   puis   node poule-mouillee/tools/affiche.mjs   (demande Playwright)
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), ROOT = process.env.SITE || 'http://localhost:8080/', b = await chromium.launch(), p = await b.newPage({ serviceWorkers: 'block' });
await p.goto(ROOT + 'poule-mouillee/fonts/OFL.txt');
const url = await p.evaluate(async root => {
  const { LIEUX } = await import(root + 'poule-mouillee/js/dessins.js'), L = LIEUX[2], W = 900, H = 960, S = H * .575, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d');
  const l = g.createLinearGradient(0, 0, 0, S); L.ciel.forEach((k, i) => l.addColorStop(i, k)); g.fillStyle = l; g.fillRect(0, 0, W, S);
  for (const [f, h, n, ph] of [[L.loin, 130, 150, 1], [L.pres, 60, 100, 4]]) { g.fillStyle = f; g.beginPath(); g.moveTo(0, S); for (let x = 0; x <= W; x += 10) g.lineTo(x, S - h * (.6 + .4 * Math.sin(x / n + ph))); g.lineTo(W, S); g.fill(); }
  g.fillStyle = L.route; g.fillRect(0, S, W, H); g.fillStyle = L.trottoir; g.fillRect(0, S, W, 26); g.fillStyle = L.bord; g.fillRect(0, S + 26, W, 9);
  g.fillStyle = L.ligne; for (const [y, w, h, e] of [[S + 90, 120, 8, 200]]) for (let x = -60; x < W; x += e) { g.globalAlpha = .6; g.fillRect(x, y, w, h); } g.globalAlpha = 1;
  g.strokeStyle = '#d8d8ff66'; g.lineWidth = 3; let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 130; i++) { const x = r() * W, y = r() * H, n = 26 + r() * 26; g.beginPath(); g.moveTo(x, y); g.lineTo(x + n * .22, y - n); g.stroke(); }
  return c.toDataURL('image/jpeg', .84);
}, ROOT);
writeFileSync(new URL('../../images/poule-mouillee.jpg', import.meta.url), Buffer.from(url.split(',')[1], 'base64')); await b.close();
