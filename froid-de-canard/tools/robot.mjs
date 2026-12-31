// Un robot joue toute l'histoire, sans écran : node froid-de-canard/tools/robot.mjs
// Il vérifie que la partie se finit et affiche le temps de chaque étape.
import { nouveau, avance, guide, part, total, place, outil, accessible, ouvert, reste, foyers, enregistre, POELE } from '../js/sim.js';
import { ETAPES, SITES, FEU_MAX } from '../js/data.js';
import { bord } from '../js/carte.js';
const mm = s => `${Math.floor(s / 60)} min ${String(Math.floor(s % 60)).padStart(2, '0')}`;
let grille = {}, G = nouveau(), last = 0, morts = 0, route = null, but = null, calc = 0, exp = 0, W = 0;
const key = (x, z) => x * 1000 + z;
// Plus court chemin sur une grille d'un mètre
function chemin(tx, tz, large) {
  const sx = Math.round(G.x), sz = Math.round(G.z), durs = G.objs.filter(o => o.mort <= 0 && o.t > outil(G) && Math.hypot(o.x - tx, o.z - tz) > .1);
  if (grille.M !== G.M) grille = { M: G.M, c: new Map() };
  const libre = (x, z) => { const k = key(x, z); let v = grille.c.get(k); if (v === undefined) { v = bord(G.M, x, z) < -.6 && !G.M.murs.some(m => Math.abs(x - m.x) < m.w + .55 && Math.abs(z - m.z) < m.d + .55); grille.c.set(k, v); } return v; };
  const ok = (x, z) => libre(x, z) && !durs.some(o => Math.hypot(o.x - x, o.z - z) < o.r + .45);
  const D = new Map([[key(sx, sz), null]]), Q = [[sx, sz]]; for (let i = 0; i < Q.length; i++) { const [x, z] = Q[i]; if (Math.hypot(x - tx, z - tz) <= large) { const R = []; let c = key(x, z), p = [x, z]; while (p) { R.unshift(p); p = D.get(key(...p)); } return R; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = [x + a, z + b]; if (D.has(key(...n)) || !ok(...n)) continue; D.set(key(...n), [x, z]); Q.push(n); } } return null;
}
let jx = 0, jz = 0; function vers(x, z, l = .8) { if (Math.hypot(G.x - x, G.z - z) <= l) { jx = jz = 0; return true; } if (!route || but?.x !== x || but?.z !== z || --calc < 0) { route = chemin(x, z, Math.max(.8, l)); but = { x, z }; calc = 90; } while (route?.length > 1 && Math.hypot(route[0][0] - G.x, route[0][1] - G.z) < .75) route.shift(); const c = route?.length > 1 ? route[0] : [x, z], d = Math.hypot(c[0] - G.x, c[1] - G.z) || 1; jx = (c[0] - G.x) / d; jz = (c[1] - G.z) / d; return false; }
let mode = '', froid = false; const dt = 1 / 30;
for (let i = 0; i < 30 * 3600 * 5; i++) {
  const gare = G.M.nom === 'gare', g = guide(G), E = ETAPES[G.etape]; jx = jz = 0; const F = foyers(G);
  if (G.chaud < 42 || G.vie < 45) froid = true; if (G.chaud > 92 && G.vie > 85) froid = false;
  const b = G.boss; if (b && (b.act === 'saut' && Math.hypot(G.x - b.tx, G.z - b.tz) < 4.4)) { const d = Math.hypot(G.x - b.tx, G.z - b.tz) || 1, v = G.t % 4 < 2 ? 1 : -1; jx = (G.x - b.tx) / d || v; jz = (G.z - b.tz) / d; mode = 'esquive'; }
  else if (b && !froid) { mode = 'boss'; if (Math.hypot(b.x - G.x, b.z - G.z) > 6) vers(Math.round(b.x), Math.round(b.z), 2); else { const a = Math.atan2(G.x - b.x, G.z - b.z) + .5; jx = (b.x + Math.sin(a) * 5.5 - G.x) / 2; jz = (b.z + Math.cos(a) * 5.5 - G.z) / 2; } }
  else if (froid && F.length) { const f = F.sort((a, b) => Math.hypot(a.x - G.x, a.z - G.z) - Math.hypot(b.x - G.x, b.z - G.z))[0]; vers(f.x, f.z, f.r * .7); mode = 'froid'; }
  else if (gare && total(G.sac) >= place(G)) { mode = 'range'; vers(2, 0, 2); }
  else if (gare && G.sites.chaudiere.n && G.feu < 25 && G.stock.bois > 3) { mode = 'feu'; vers(-4.4, 4.6, .8); }
  else if (gare && G.feu > 0 && Math.hypot(G.x + 4.4, G.z - 4.6) < 1.2 && G.feu < FEU_MAX[G.sites.chaudiere.n] - 15 && G.stock.bois > 0) { mode = 'feu'; }
  else {
    // Au passage, il paie ce qui est à portée
    const s = gare && Object.keys(SITES).find(k => ouvert(G, k) && k !== 'loco' && !(SITES[k].camp && Math.hypot(SITES[k].x - G.x, SITES[k].z - G.z) > 16 && G.stock.bois < 1) && Object.entries(reste(G, k)).every(([r, n]) => G.stock[r] >= n && (k === E.site || r !== 'rouage' || G.etape > 30)) && (!SITES[k].camp || accessible(G, +k[3] === 5 ? 5 : +k[3])));
    mode = s || 'guide'; if (s && s !== g.site) vers(SITES[s].x, SITES[s].z, .8); else vers(g.x, g.z, g.obj || E.obj && gare ? 1.1 : g.x === 0 && g.z === 2.8 ? .8 : .8);
  }
  avance(G, dt, jx, jz);
  for (const e of G.fx) {
    if (e.k === 'tombe') { morts++; route = null; if (process.argv[2]) console.log('  tombe', e.par, 'étape', G.etape + 1, G.M.nom, mode); } if (e.k === 'draisine') { part(G); exp++; route = null; } if (e.k === 'reveil' || e.k === 'retour') route = null;
    if (process.argv[2] && ['fuite', 'general'].includes(e.k)) console.log('  ', e.k, mm(G.temps), Math.round(G.bossHp || 0), mode, Math.round(G.chaud), Math.round(G.vie));
    if (e.k === 'etape') { console.log(String(e.n + 1).padStart(2), mm(G.temps).padStart(12), `+${mm(G.temps - last)}`.padStart(13), e.txt); last = G.temps; route = null; }
  } G.fx.length = 0;
  if (G.phase === 'depart') { console.log(`Partie finie en ${mm(G.temps)}, ${morts} évanouissements, ${exp} expéditions, ${G.stats.casse} objets cassés`); G = nouveau(JSON.parse(JSON.stringify(enregistre(G)))); console.log('Sauvegarde relue, étape', G.etape + 1); process.exit(0); }
  if (G.temps - last > 1500) { console.log('BLOQUÉ', G.etape + 1, ETAPES[G.etape].txt, mode, g, G.x.toFixed(1), G.z.toFixed(1), G.stock, G.sac, G.chaud); process.exit(1); }
}
console.log('trop long'); process.exit(1);
