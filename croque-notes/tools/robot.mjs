// Un robot joue les morceaux dans un vrai navigateur, au doigt, et vérifie la partie : npx http-server . -p 8080 -c-1   puis   node croque-notes/tools/robot.mjs [n° …]   (demande Playwright)
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright'), ROOT = process.env.SITE || 'http://localhost:8080/', list = process.argv.slice(2).map(Number), all = list.length ? list : [...Array(24).keys()];
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const res = await Promise.all(all.map(async i => {
  const c = await b.newContext({ ...devices['iPhone 13'], serviceWorkers: 'block' }), p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('croque-notes.v1', JSON.stringify({ level: 1, titres: Object.fromEntries('sucre fondant minuit neon fer pilon serree rage lune pont galop valse saints lucioles rag boogie ode nuit elise turque canon cygnes'.split(' ').map(k => [k, { v: 1, b: 1 }])) })); });
  await p.goto(ROOT + 'croque-notes/'); await p.waitForTimeout(500);
  const r = await p.evaluate(async i => {
    const { essai } = await import(new URL('js/main.js', location.href)); document.querySelector(`[data-i="${i}"]`).click(); await new Promise(r => setTimeout(r, 600)); const cv = document.getElementById('piste'), q = cv.getBoundingClientRect(); let id = 10, seen = new Set(), ups = [], frames = 0;
    const ev = (k, l, n) => cv.dispatchEvent(new PointerEvent(k, { pointerId: n, clientX: q.left + (l + .5) * q.width / 4, clientY: q.bottom - 150, bubbles: true, button: 0 })); cv.setPointerCapture = () => { }; const first = essai().tiles[0]; seen.add(0); ev('pointerdown', first.lane, 5); ups.push([first.t + first.hold + .02, first.lane, 5]); const t0 = performance.now();
    return new Promise(ok => { const f = () => { frames++; const s = essai(); for (const t of s.tiles) if (s.mode === 'joue' && t.t <= s.now + .01 && !seen.has(t.i)) { seen.add(t.i); const n = id++; ev('pointerdown', t.lane, n); ups.push([t.t + Math.max(.05, t.hold + .02), t.lane, n]); } ups = ups.filter(([at, l, n]) => { if (s.now < at) return true; ev('pointerup', l, n); return false; }); if (!['joue', 'pret'].includes(s.mode) || performance.now() - t0 > 80000) return ok({ mode: s.mode, touches: `${s.tiles.filter(t => t.hit != null).length}/${s.tiles.length}`, score: s.score, décor: s.raised, images: Math.round(frames / (performance.now() - t0) * 1000) + '/s' }); setTimeout(f, 8); }; f(); });
  }, i);
  if (list.length) { await p.waitForTimeout(2200); await p.screenshot({ path: `/tmp/robot-${i}.png` }); } await c.close(); return { i, ...r, errs };
}));
console.table(res); await b.close(); process.exitCode = res.some(r => r.mode !== 'fin' || r.errs.length) ? 1 : 0;
