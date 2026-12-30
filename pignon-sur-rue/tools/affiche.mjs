// Refait images/pignon-sur-rue.jpg, le ciel, les toits et la rue de l'affiche. Le reste vient de tools/decor.mjs.   npx http-server . -p 8080 -c-1   puis   node pignon-sur-rue/tools/affiche.mjs   (demande Playwright)
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), ROOT = process.env.SITE || 'http://localhost:8080/', b = await chromium.launch(), p = await b.newPage({ serviceWorkers: 'block' });
await p.goto(ROOT + 'pignon-sur-rue/fonts/OFL.txt');
const url = await p.evaluate(async root => {
  const { ciel, loin, sol } = (await import(root + 'pignon-sur-rue/js/quartiers.js')).QUARTIERS[0], W = 900, H = 960, Y = H * .59, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d');
  const l = g.createLinearGradient(0, 0, 0, Y); l.addColorStop(0, ciel[2]); l.addColorStop(.6, ciel[1]); l.addColorStop(1, ciel[0]); g.fillStyle = l; g.fillRect(0, 0, W, H);
  g.fillStyle = loin; for (let x = 0, i = 0; x < W; i++) { const w = 60 + i % 3 * 18, h = 90 + (i * 37) % 90, t = Y - h; g.fillRect(x, t, w - 3, h); if (i % 3 === 1) { g.beginPath(); g.moveTo(x, t); g.lineTo(x + w / 2, t - w / 2); g.lineTo(x + w - 3, t); g.fill(); } else for (let k = 1; k < 3; k++) g.fillRect(x + k * w / 5, t - k * 13, w - 3 - 2 * k * w / 5, k * 13); x += w; }
  g.fillStyle = sol[0]; g.fillRect(0, Y, W, 60); g.fillStyle = sol[1]; g.fillRect(0, Y + 14, W, 40); g.fillStyle = sol[2]; for (let r = 0; r < 2; r++) for (let x = -r * 30; x < W; x += 64) g.fillRect(x, Y + 22 + r * 14, 52, 3); g.fillStyle = '#143c80'; g.fillRect(0, Y + 50, W, H);
  return c.toDataURL('image/jpeg', .88);
}, ROOT);
writeFileSync(new URL('../../images/pignon-sur-rue.jpg', import.meta.url), Buffer.from(url.split(',')[1], 'base64')); await b.close();
