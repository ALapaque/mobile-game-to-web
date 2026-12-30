// Fabrique images/bric-a-broc.jpg, le fond de l'affiche de l'accueil.  npx http-server . -p 8080 (à la racine), puis node bric-a-broc/tools/affiche.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 660 } });
await p.goto('http://localhost:8080/bric-a-broc/fonts/OFL.txt');
await p.evaluate(async () => {
  const { ART, PLACES } = await import('/bric-a-broc/js/decor.js'), { v, fond } = PLACES[1], el = (k, x, h, z, o = '', y = 60) => { const [vb, f] = ART[k]; return `<svg viewBox="${vb}" style="position:absolute;left:${x}%;bottom:${y}px;height:${h}px;transform:translateX(-50%);z-index:${z};${o}">${f()}</svg>`; };
  document.body.style.cssText = `margin:0;position:relative;height:660px;overflow:hidden;background:linear-gradient(${fond[0]},${fond[1]} 90%);` + Object.entries(v).map(([k, c]) => `--${k}:${c}`).join(';');
  document.body.innerHTML = '<style>.lampion{}</style>' + el('nuage', 20, 60, 1, '', 500) + el('roue', 60, 500, 1) + el('haute', 13, 370, 2, '--m:#d96a5a') + el('haute', 91, 400, 2, '--m:#f0a35e') + el('platane', 30, 330, 3) + el('maison', 79, 240, 3, '--m:#e88a5a') + el('kiosque', 47, 230, 4) + el('lampions', 50, 190, 5, '', 440) + `<div style="position:absolute;inset:auto 0 0;height:62px;background:${v.sol}"></div>`;
});
await p.screenshot({ path: new URL('../../images/bric-a-broc.jpg', import.meta.url).pathname, type: 'jpeg', quality: 82 }); await b.close();
