// Refait images/vent-de-fronde.jpg, le ciel et le pré de l'affiche. Le reste vient de tools/decor.mjs.   npx http-server . -p 8080 -c-1   puis   node vent-de-fronde/tools/affiche.mjs   (demande Playwright)
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), ROOT = process.env.SITE || 'http://localhost:8080/', b = await chromium.launch(), p = await b.newPage({ serviceWorkers: 'block' });
await p.goto(ROOT + 'vent-de-fronde/fonts/OFL.txt');
const url = await p.evaluate(async root => {
  const { crayon, INK } = await import(root + 'vent-de-fronde/js/dessins.js'), W = 900, H = 960, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d');
  const l = g.createLinearGradient(0, 0, 0, H * .58); l.addColorStop(0, '#69a9d8'); l.addColorStop(.55, '#fbf0d9'); l.addColorStop(1, '#f9c98f'); g.fillStyle = l; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? '#ffffff40' : '#241c331c'; g.fillRect(Math.random() * W, Math.random() * H * .6, 2 + Math.random() * 2, 2 + Math.random() * 2); }
  const k = crayon(g, INK, 4); k(`M-20 ${H * .56}q150-26 300-4t320 2t340-10V${H + 20}H-20Z`, '#7fb04c', 7); for (let x = 20; x < W; x += 90 + x % 40) k.l(`M${x} ${H * .59}l-8-22M${x + 10} ${H * .59}l2-26M${x + 20} ${H * .59}l12-20`, 5);
  return c.toDataURL('image/jpeg', .86);
}, ROOT);
writeFileSync(new URL('../../images/vent-de-fronde.jpg', import.meta.url), Buffer.from(url.split(',')[1], 'base64')); await b.close();
