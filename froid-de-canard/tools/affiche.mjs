// Refait images/froid-de-canard.jpg, la gare de l'affiche. Le reste vient de tools/decor.mjs.   npx http-server . -p 8080 -c-1   puis   node froid-de-canard/tools/affiche.mjs   (demande Playwright)
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), ROOT = process.env.SITE || 'http://localhost:8080/', b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage({ serviceWorkers: 'block', viewport: { width: 900, height: 960 } });
await p.addInitScript(() => { const r = Math.random; Math.random = () => window.calme ? .99 : r(); }); await p.goto(ROOT + 'froid-de-canard/?debug'); await p.waitForFunction(() => !document.getElementById('load') && window.jeu);
const url = await p.evaluate(() => {
  jeu.hold = true; window.calme = true; // sans vapeur devant l'enseigne
  const S = {}; for (const [k, n] of Object.entries({ chaudiere: 1, etabli: 2, couture: 1, buffet: 1, consigne: 1, marrons: 1 })) S[k] = { n };
  const G = jeu.G = jeu.nouveau({ sites: S, oiseaux: [], casse: ['village'], etape: 14, feu: 60 }), V = jeu.view; for (const o of G.objs) if (o.q === 0) o.mort = 1e9; G.x = 40; for (let i = 0; i < 16; i++) { G.x = i < 12 ? -2 : 40; V.draw(G, 1 / 30, 'menu'); }
  V.cam.fov = 42; V.cam.updateProjectionMatrix(); V.cam.position.set(1.5, 5.4, 15); V.cam.lookAt(-3.4, -.3, -5); V.renderer.render(V.scene, V.cam); return document.getElementById('game').toDataURL('image/jpeg', .86);
});
writeFileSync(new URL('../../images/froid-de-canard.jpg', import.meta.url), Buffer.from(url.split(',')[1], 'base64')); await b.close();
