// Mesure le mélange de chaque ambiance sans l'écouter : crête, niveau, part de chaque objet.  npx http-server . -p 8080 (à la racine), puis node tools/mesurer.mjs [dossier pour les .wav]
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ serviceWorkers: 'block' });
await p.goto('http://localhost:8080/bric-a-broc/');
const out = await p.evaluate(async wav => {
  const M = await import('/bric-a-broc/js/moteur.js'), { OBJETS } = await import('/bric-a-broc/js/musique.js'), res = [];
  const mes = async (s, a, f) => { const x = await M.rendre(s, a, f), L = x.getChannelData(0), R = x.getChannelData(1); let pk = 0, e = 0; for (let i = 0; i < L.length; i++) { pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); e += L[i] ** 2; } return { cr: +pk.toFixed(2), db: +(10 * Math.log10(e / L.length)).toFixed(1), L }; };
  for (let a = 0; a < 3; a++) {
    const seul = {}; for (let o = 0; o < 16; o++) { const m = await mes(o.toString(16) + '------.0.-', a); seul[OBJETS[o]] = [m.db, m.cr]; }
    const tout = {}; for (const [n, s, f] of [['plein', '0246 8ad'.replace(' ', '') + '.0.-'], ['autre', '13579bc.0.-'], ['souffles', '89acdef.0.-'], ['fete', '0246 8ad'.replace(' ', '') + '.0.-', true]]) { const m = await mes(s, a, f); tout[n] = [m.db, m.cr]; if (wav) { let t = ''; const q = new Int16Array(m.L.map(v => Math.max(-1, Math.min(1, v)) * 32767)), u = new Uint8Array(q.buffer); for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode(...u.subarray(i, i + 8192)); tout[n].push(btoa(t)); } }
    res.push({ a, seul, tout });
  } return res;
}, !!process.argv[2]);
for (const r of out) { for (const k in r.tout) if (r.tout[k][2]) writeFileSync(`${process.argv[2]}/${r.a}-${k}.s16`, Buffer.from(r.tout[k].pop(), 'base64')); console.log(JSON.stringify(r)); } await b.close();
