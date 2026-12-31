// Les règles, sans affichage : le même code sert au jeu et au robot de vérification (tools/robot.mjs).
import { RES, OUTILS, COUP, PORTEE, SACS, MARRONS, MARRON_T, MARRON_R, CHALEUR, FEU_MAX, FEU, VITESSE, OBJETS, RETOUR, OISEAUX, BETES, GENERAL, ZONES, SITES, CAMP_R, ETAPES } from './data.js';
import { carteGare, carteExped, bord, zoneDe } from './carte.js';

const vide = () => Object.fromEntries(RES.map(r => [r, 0])), H = Math.hypot, lim = (v, a, b) => Math.min(b, Math.max(a, v));
export const total = b => RES.reduce((s, r) => s + b[r], 0);
export const POELE = { x: -2, z: 3 }, ARENE = { x: 8, z: -71, r: 13.5 };
// Où vit chaque oiseau une fois sauvé
export const PLACES = { pic: { x: -11.6, z: 3.2 }, berthe: { x: -7.3, z: -5.7 }, rosa: { x: -3.2, z: -5.7 }, gustave: { x: 5.4, z: -5.6 }, zelie: { x: 3.7, z: 4.9 } };

function pose(G, M) {
  G.M = M; G.objs = M.objets.map((o, i) => { const D = OBJETS[o.k], hp = o.hp || D.hp; return { ...o, i, r: D.r * (o.id ? 1 : o.s), t: o.t || D.t, max: hp, hp, mort: 0, coup: 0, ne: 1 }; });
  G.betes = []; G.tirs = []; G.nes = {}; if (G.boss) G.bossHp = G.boss.hp; G.x = M.depart.x; G.z = M.depart.z; G.boss = null; G.dalle = 0;
}
export function nouveau(s) {
  const G = { t: 0, x: 0, z: 0, a: Math.PI, vx: 0, vz: 0, chaud: 100, vie: 100, sac: vide(), stock: vide(), sites: {}, casse: new Set(), oiseaux: new Set(), etape: 0, exped: 0, general: false, parti: false, feu: 0, coup: 0, tir: 0, soupe: 0, blizzard: 0, meteo: 170, suite: [], piste: [], fx: [], cible: null, dodo: 0, invul: 0, gain: {}, temps: 0, phase: 'jeu', stats: { casse: 0, betes: 0 } };
  for (const k in SITES) G.sites[k] = { n: 0, paye: {} };
  if (s) {
    for (const r of RES) { G.stock[r] = s.stock?.[r] || 0; } for (const k in SITES) { G.sites[k].n = lim(s.sites?.[k]?.n || 0, 0, SITES[k].cout.length); for (const r of RES) if (s.sites?.[k]?.paye?.[r]) G.sites[k].paye[r] = s.sites[k].paye[r]; }
    for (const k of s.casse || []) G.casse.add(k); for (const k of s.oiseaux || []) if (OISEAUX[k]) G.oiseaux.add(k); G.etape = lim(s.etape || 0, 0, ETAPES.length - 1); G.exped = s.exped || 0; G.general = !!s.general; G.parti = !!s.parti; G.feu = s.feu || 0; G.temps = s.temps || 0; G.stats = { casse: s.stats?.casse || 0, betes: s.stats?.betes || 0 };
  }
  rentre(G); return G;
}
export const enregistre = G => ({ stock: Object.fromEntries(RES.map(r => [r, Math.floor(G.stock[r] + (G.M.nom === 'gare' ? G.sac[r] : 0))])), sites: Object.fromEntries(Object.entries(G.sites).map(([k, s]) => [k, { n: s.n, paye: s.paye }])), casse: [...G.casse], oiseaux: [...G.oiseaux], etape: G.etape, exped: G.exped, general: G.general, parti: G.parti, feu: Math.round(G.feu), temps: Math.round(G.temps), stats: G.stats });
export function rentre(G) { pose(G, carteGare(SITES)); for (const o of G.objs) if (o.id && (G.casse.has(o.id) || G.oiseaux.has(o.id))) o.mort = 1e9; G.suite = []; }
export function part(G) { G.niveau = G.exped + 1; pose(G, carteExped(G.niveau)); G.chaud = 100; G.vie = 100; G.blizzard = 0; G.suite = []; G.fx.push({ k: 'arrive', nom: G.M.titre }); }

export const outil = G => Math.max(1, G.sites.etabli.n), manteau = G => G.sites.couture.n, place = G => SACS[G.sites.consigne.n];
export const rayon = G => { const n = G.sites.chaudiere.n; return n ? G.feu > 0 ? CHALEUR[n] : CHALEUR[n] * .5 : 0; };
export function foyers(G) {
  if (G.M.nom === 'exped') return G.M.feux.map(f => ({ ...f, r: 5 })); const L = []; if (G.sites.chaudiere.n) L.push({ ...POELE, r: rayon(G) });
  for (const k in SITES) if (SITES[k].camp && G.sites[k].n) L.push({ x: SITES[k].x, z: SITES[k].z, r: CAMP_R }); return L;
}
export const ouvert = (G, k) => { const s = G.sites[k], S = SITES[k]; return s.n < S.cout.length && !!S.ouvert(G, s.n); };
export const reste = (G, k) => { const s = G.sites[k], c = SITES[k].cout[s.n]; if (!c) return null; const o = {}; for (const r in c) if (c[r] - (s.paye[r] || 0) > 0) o[r] = c[r] - (s.paye[r] || 0); return o; };
export const accessible = (G, q) => q < 2 || G.M.nom !== 'gare' || G.casse.has(ZONES[q].id);
const vis = o => o.mort <= 0;

/** Où aller maintenant, et ce qu'il manque : la flèche et la phrase d'objectif s'en servent. */
export function guide(G) {
  if (G.M.nom === 'exped') { const c = G.objs.filter(o => o.k === 'coffre' && vis(o)).sort((a, b) => H(a.x - G.x, a.z - G.z) - H(b.x - G.x, b.z - G.z))[0]; return c && total(G.sac) < place(G) ? { x: c.x, z: c.z } : { x: 0, z: 2.8 }; }
  const E = ETAPES[G.etape], C = E.site && ouvert(G, E.site) ? reste(G, E.site) : E.res; if (E.obj) { const o = G.objs.find(o => o.id === E.obj); return { x: o.x, z: o.z }; }
  if (C) {
    for (const r in C) { const m = C[r] - G.stock[r] - G.sac[r]; if (m <= 0) continue; if (total(G.sac) >= place(G)) break;
      if (r === 'rouage') return G.sites.draisine.n ? { x: SITES.draisine.x, z: SITES.draisine.z, r, m } : { x: 0, z: 0, r, m };
      let b = null, bd = 1e9; for (const o of G.objs) if (vis(o) && !o.id && OBJETS[o.k].d[r] && o.t <= outil(G) && accessible(G, o.q)) { const d = H(o.x - G.x, o.z - G.z) / Math.sqrt(OBJETS[o.k].d[r]) + (o.q !== zoneDe(G.M, G.x, G.z) ? 12 : 0); if (d < bd) { bd = d; b = o; } }
      if (b) return { x: b.x, z: b.z, r, m, obj: b }; return { x: 0, z: 0, r, m };
    } if (E.site) return { x: SITES[E.site].x, z: SITES[E.site].z, site: E.site };
  } return E.site ? { x: SITES[E.site].x, z: SITES[E.site].z, site: E.site } : E.at || { x: 0, z: 0 };
}

function donne(G, d, x, z, fort = 1) { for (const r in d) { let n = Math.round(d[r] * fort); const libre = place(G) - total(G.sac); if (n > libre) { n = Math.max(0, libre); if (!(G.plein > 0)) { G.plein = 6; G.fx.push({ k: 'plein' }); } } if (n > 0) { G.sac[r] += n; G.fx.push({ k: 'prend', r, n, x, z }); } } }
function blesse(G, d, x, z) { if (G.invul > 0 || G.phase !== 'jeu') return; G.vie -= d / (1 + manteau(G) * .22); G.invul = .55; const a = Math.atan2(G.x - x, G.z - z); G.vx += Math.sin(a) * 6; G.vz += Math.cos(a) * 6; G.fx.push({ k: 'aie' }); if (G.vie <= 0) tombe(G, 'coups'); }
function tombe(G, par) { if (G.phase !== 'jeu') return; G.phase = 'dodo'; G.dodo = 2.2; G.par = par; G.fx.push({ k: 'tombe', par }); }
function reveil(G) { let perdu = 0; for (const r of RES) { const p = Math.floor(G.sac[r] / 2); G.sac[r] -= p; perdu += p; } const ex = G.M.nom === 'exped'; rentre(G); G.x = -4.4; G.z = 3.2; G.a = Math.PI; G.chaud = 60; G.vie = 100; G.phase = 'jeu'; G.invul = 2; if (G.sites.chaudiere.n && G.feu < 30) G.feu = 30; G.fx.push({ k: 'reveil', perdu, ex, par: G.par }); }

function casse(G, o) {
  o.mort = OBJETS[o.k].une ? 1e9 : RETOUR; G.stats.casse++; G.fx.push({ k: 'casse', o }); donne(G, OBJETS[o.k].d, o.x, o.z, o.k === 'coffre' ? 1 + Math.min(1.7, (G.niveau - 1) * .17) : 1);
  if (o.k === 'glacon') { G.oiseaux.add(o.id); G.suite.push({ id: o.id, x: o.x, z: o.z }); G.fx.push({ k: 'sauve', id: o.id }); } else if (o.id && G.M.nom === 'gare') { G.casse.add(o.id); G.fx.push({ k: 'voie', id: o.id }); }
}
function tape(G, b, d, dx, dz) {
  b.hp -= d; b.coup = 1; if (b.boss) { G.fx.push({ k: 'touche', x: b.x, z: b.z, gros: 1 }); if (b.hp <= 0) { b.hp = 0; G.general = true; G.boss = null; G.betes = []; G.tirs = []; G.fx.push({ k: 'victoire', x: b.x, z: b.z }); } return; }
  b.vx += dx * 5 / b.r; b.vz += dz * 5 / b.r; G.fx.push({ k: 'touche', x: b.x, z: b.z }); if (b.hp <= 0) { b.mort = true; G.stats.betes++; G.fx.push({ k: 'fond', b }); donne(G, BETES[b.k].drop, b.x, b.z); }
}
export function nait(G, k, x, z, f) { const B = BETES[k]; G.betes.push({ k, x, z, hp: B.hp * f, max: B.hp * f, d: B.d * (1 + (f - 1) * .22), r: B.r, vx: 0, vz: 0, a: 0, t: Math.random() * 9, coup: 0, act: 0, ne: 0 }); }

function pousse(G, e, r) {                                                  // hors des objets, des murs et du talus
  for (const o of G.objs) if (vis(o)) { const dx = e.x - o.x, dz = e.z - o.z; const R = r + o.r * .82; if (Math.abs(dx) < R && Math.abs(dz) < R) { const d = H(dx, dz) || .01; if (d < R) { e.x = o.x + dx / d * R; e.z = o.z + dz / d * R; } } }
  for (const m of G.M.murs) { const dx = e.x - m.x, dz = e.z - m.z, px = m.w + r - Math.abs(dx), pz = m.d + r - Math.abs(dz); if (px > 0 && pz > 0) { if (px < pz) e.x += Math.sign(dx || 1) * px; else e.z += Math.sign(dz || 1) * pz; } }
  for (let i = 0; i < 2; i++) { const d = bord(G.M, e.x, e.z) + r; if (d <= 0) return; const u = .1, gx = bord(G.M, e.x + u, e.z) - bord(G.M, e.x - u, e.z), gz = bord(G.M, e.x, e.z + u) - bord(G.M, e.x, e.z - u), l = H(gx, gz) || 1; e.x -= gx / l * d; e.z -= gz / l * d; }
}

/** Avance le jeu de dt secondes. jx, jz : le manche, de -1 à 1. */
export function avance(G, dt, jx = 0, jz = 0) {
  if (G.phase === 'depart') return; G.t += dt; if (G.phase === 'dodo') { if ((G.dodo -= dt) <= 0) reveil(G); return; }
  const gare = G.M.nom === 'gare', q = zoneDe(G.M, G.x, G.z), Z = gare ? ZONES[q] : { froid: 1.7 + Math.min(1.3, G.niveau * .08), f: 2.6 + G.niveau * .45, b: { flocon: 6, pique: 4, bonhomme: 2 + Math.min(3, G.niveau >> 1) } }; G.temps += dt; G.plein = Math.max(0, (G.plein || 0) - dt); G.invul = Math.max(0, G.invul - dt);

  /* se déplacer */
  let l = H(jx, jz); if (l > 1) { jx /= l; jz /= l; l = 1; } if (l < .12) jx = jz = l = 0; const frappe = G.coup > 0 && G.cible ? .72 : 1, k = 1 - Math.exp(-dt * 13), gele = G.chaud < 20 ? .8 : 1;
  G.vx += (jx * VITESSE * frappe * gele - G.vx) * k; G.vz += (jz * VITESSE * frappe * gele - G.vz) * k; G.x += G.vx * dt; G.z += G.vz * dt; pousse(G, G, .42); G.bouge = l;
  const tourne = a => { let d = (a - G.a) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; G.a += d * (1 - Math.exp(-dt * 14)); };
  const p = G.piste, z0 = p[0]; if (!z0 || H(z0.x - G.x, z0.z - G.z) > .5) { p.unshift({ x: G.x, z: G.z }); if (p.length > 40) p.pop(); }

  /* chaleur */
  const F = foyers(G); G.abri = F.some(f => H(f.x - G.x, f.z - G.z) < f.r); G.soupe = Math.max(0, G.soupe - dt);
  if (G.abri) { G.chaud = Math.min(100, G.chaud + dt * 17); G.vie = Math.min(100, G.vie + dt * 12); }
  else { G.chaud -= dt * Z.froid * (G.blizzard > 0 ? 1.7 : 1) * (G.soupe > 0 ? .5 : 1) * (G.boss ? .6 : 1) * (G.etape < 3 ? .5 : 1) / (1 + manteau(G) * .38); G.vie = Math.min(100, G.vie + dt * 1.5); if (G.chaud <= 0) { G.chaud = 0; return tombe(G, 'froid'); } }
  if (gare && G.sites.chaudiere.n) { const a = G.feu; G.feu = Math.max(0, G.feu - dt); if (a > 0 && !G.feu) G.fx.push({ k: 'eteint' }); }

  /* météo */
  if (gare && G.casse.has('village') && !G.boss) { if (G.blizzard > 0) { if ((G.blizzard -= dt) <= 0) { G.blizzard = 0; G.meteo = 150 + Math.random() * 70; G.fx.push({ k: 'calme' }); } } else { const a = G.meteo; G.meteo -= dt; if (a > 8 && G.meteo <= 8) G.fx.push({ k: 'alerte' }); if (G.meteo <= 0) { G.blizzard = 28; G.fx.push({ k: 'blizzard' }); } } }

  /* coups : l'objet ou la créature la plus proche, sans bouton */
  let cible = null, cd = 1e9, bete = false, dur = null; for (const o of G.objs) if (vis(o)) { const d = H(o.x - G.x, o.z - G.z) - o.r; if (d < PORTEE - .4) { if (o.t > outil(G)) { if (!dur || d < dur.d) dur = { o, d }; } else if (d < cd) { cd = d; cible = o; } } }
  for (const b of G.betes) { const d = H(b.x - G.x, b.z - G.z) - b.r; if (d < PORTEE && (!bete || d < cd)) { cd = d; cible = b; bete = true; } } if (G.boss && H(G.boss.x - G.x, G.boss.z - G.z) - G.boss.r < PORTEE + .5 && G.boss.y < .5) { cible = G.boss; bete = true; }
  if (dur && !cible && G.dur !== dur.o) { G.dur = dur.o; G.fx.push({ k: 'dur', o: dur.o }); } if (!dur) G.dur = null;
  const vise = cible || dur?.o; if (vise && (l < .3 || cible)) tourne(Math.atan2(vise.x - G.x, vise.z - G.z)); else if (l) tourne(Math.atan2(jx, jz)); G.cible = cible || (dur && l < .3 ? dur.o : null);
  if (G.coup > 0) { const a = G.coup; G.coup -= dt; if (a > COUP * .5 && G.coup <= COUP * .5 && G.cible) {
    const D = OUTILS[outil(G)].d; if (dur && !cible) { dur.o.coup = .5; G.fx.push({ k: 'tinte', o: dur.o }); }
    else {
      for (const o of G.objs) if (vis(o) && o.t <= outil(G)) { const d = H(o.x - G.x, o.z - G.z) - o.r; if (d < PORTEE - .2) { o.hp -= o === cible ? D : D * .6; o.coup = 1; o.ca = Math.atan2(o.x - G.x, o.z - G.z); G.fx.push({ k: 'tape', o }); if (o.hp <= 0) casse(G, o); } }
      for (const b of [...G.betes]) { const dx = b.x - G.x, dz = b.z - G.z, d = H(dx, dz) || 1; if (!b.mort && d - b.r < PORTEE + .25) tape(G, b, b === cible ? D * 1.15 : D * .7, dx / d, dz / d); }
      if (G.boss && cible === G.boss) tape(G, G.boss, D * 1.15, 0, 0);
    } } } else if (G.cible) { G.coup = COUP; G.fx.push({ k: 'swing' }); }

  /* lance-marrons */
  const m = MARRONS[G.sites.marrons.n]; G.tir -= dt; if (m && G.tir <= 0) { let b = null, bd = MARRON_R; for (const e of G.betes) { const d = H(e.x - G.x, e.z - G.z); if (d < bd && e.ne > .5) { bd = d; b = e; } } if (G.boss && G.boss.reveil && H(G.boss.x - G.x, G.boss.z - G.z) < MARRON_R + 2) b = b || G.boss; if (b) { G.tir = MARRON_T; const d = H(b.x - G.x, b.z - G.z) || 1; G.tirs.push({ x: G.x, z: G.z, vx: (b.x - G.x) / d * 15, vz: (b.z - G.z) / d * 15, d: m, t: 0, ami: 1 }); G.fx.push({ k: 'marron' }); } }
  for (const s of G.tirs) {
    s.t += dt; s.x += s.vx * dt; s.z += s.vz * dt; if (s.t > (s.ami ? .8 : 2.2) || bord(G.M, s.x, s.z) > .3) s.fin = 1;
    if (s.ami) { for (const b of [...G.betes, G.boss]) if (b && !b.mort && !s.fin && H(b.x - s.x, b.z - s.z) < b.r + .35) { const v = H(s.vx, s.vz); s.fin = 1; tape(G, b, s.d, s.vx / v * .6, s.vz / v * .6); if (!G.boss && b.boss) break; } }
    else if (H(G.x - s.x, G.z - s.z) < .55 + (s.gros ? .3 : 0)) { s.fin = 1; blesse(G, s.d, s.x - s.vx, s.z - s.vz); } if (s.fin) G.fx.push({ k: 'eclat', x: s.x, z: s.z, ami: s.ami });
  } G.tirs = G.tirs.filter(s => !s.fin); if (G.phase !== 'jeu') return;

  betes(G, dt, Z, F, q); if (G.boss || (gare && !G.general && q === 5 && G.z < -63)) general(G, dt); if (G.phase !== 'jeu') return; G.betes = G.betes.filter(b => !b.mort);

  /* objets : ils tremblent, puis repoussent loin des yeux */
  for (const o of G.objs) { o.coup = Math.max(0, o.coup - dt * 5); if (o.mort > 0 && o.mort < 1e8) { o.mort -= dt; if (o.mort <= 0) { if (H(o.x - G.x, o.z - G.z) < 13) o.mort = 4; else { o.mort = 0; o.hp = o.max; o.ne = 0; } } } else if (o.ne < 1) o.ne = Math.min(1, o.ne + dt * 2); }

  /* les oiseaux sauvés suivent jusqu'à la gare */
  G.suite.forEach((s, i) => { const c = p[Math.min(p.length - 1, 3 + i * 3)]; if (c) { s.vx = (c.x - s.x) * 4; s.vz = (c.z - s.z) * 4; const v = H(s.vx, s.vz); if (v > 8) { s.vx *= 8 / v; s.vz *= 8 / v; } s.x += s.vx * dt; s.z += s.vz * dt; } }); if (G.suite.length && q === 0) { G.fx.push({ k: 'logis', id: G.suite[0].id }); G.suite.shift(); }
  for (const id of G.oiseaux) { const g = OISEAUX[id].gain; if (g && !G.suite.some(s => s.id === id)) { G.gain[id] = (G.gain[id] || 0) + dt; if (G.gain[id] > g[1]) { G.gain[id] = 0; G.stock[g[0]]++; } } }

  if (gare) gareTravaille(G, dt, q); else { const d = H(G.x, G.z - 2.8); G.dalle = d < 1.3 && G.t - (G.ici || 0) > 0 && l < .3 ? G.dalle + dt : 0; if (G.dalle > 1.1) { const butin = { ...G.sac }; G.exped = Math.max(G.exped, G.niveau); rentre(G); G.x = 6.6; G.z = 3; G.fx.push({ k: 'retour', butin }); } }
  if (ETAPES[G.etape].ok(G)) { G.fx.push({ k: 'etape', n: G.etape, txt: ETAPES[G.etape].txt }); G.etape = Math.min(ETAPES.length - 1, G.etape + 1); }
}

function gareTravaille(G, dt, q) {
  G.verse = (G.verse || 0) - dt; const go = G.verse <= 0; if (go) G.verse = .05;
  if (q === 0 && go) for (const r of RES) if (G.sac[r]) { const n = Math.ceil(G.sac[r] / 12); G.sac[r] -= n; G.stock[r] += n; G.fx.push({ k: 'range', r, n }); break; }
  G.sur = null; for (const k in SITES) {
    const S = SITES[k], s = G.sites[k]; if (H(S.x - G.x, S.z - G.z) > 1.25) continue;
    if (k === 'chaudiere' && s.n && go && G.feu < FEU_MAX[s.n] - 12) { const but = ouvert(G, k) ? reste(G, k) : {}, r = G.stock.charbon > 20 + (but.charbon || 0) ? 'charbon' : 'bois'; if (G.stock[r] > 0 && G.feu < FEU_MAX[s.n] - FEU[r] * .5) { G.stock[r]--; G.feu = Math.min(FEU_MAX[s.n], G.feu + FEU[r]); G.fx.push({ k: 'charge', r }); break; } }
    if (k === 'buffet' && s.n && G.soupe < 5) { G.soupe = s.n > 1 ? 150 : 90; G.vie = 100; G.fx.push({ k: 'soupe' }); }
    if (k === 'draisine' && s.n) { G.dalle = G.bouge < .3 ? G.dalle + dt : 0; if (G.dalle > 1.2) { G.dalle = 0; return void G.fx.push({ k: 'draisine' }); } G.sur = k; continue; }
    if (k === 'loco' && s.n === 4 && !G.parti) { G.dalle = G.bouge < .3 ? G.dalle + dt : 0; if (G.dalle > 1) { G.phase = 'depart'; G.parti = true; G.fx.push({ k: 'depart' }); } continue; }
    if (!ouvert(G, k)) continue; G.sur = k; if (!go) break; const c = SITES[k].cout[s.n], m = reste(G, k); let paye = false;
    for (const r in m) { const n = Math.min(m[r], Math.ceil(c[r] / 26), Math.floor(G.stock[r])); if (n > 0) { G.stock[r] -= n; s.paye[r] = (s.paye[r] || 0) + n; paye = true; G.fx.push({ k: 'verse', r, n, site: k }); } }
    if (!Object.keys(reste(G, k)).length) { s.n++; s.paye = {}; if (k === 'chaudiere') G.feu = Math.max(G.feu, 90); G.fx.push({ k: 'bati', site: k, n: s.n }); } else if (!paye && G.manque !== k) { G.manque = k; G.fx.push({ k: 'manque', site: k }); } break;
  } if (!G.sur) { G.manque = null; if (H(SITES.loco.x - G.x, SITES.loco.z - G.z) > 1.25) G.dalle = 0; }
}

function betes(G, dt, Z, F, q) {
  const gare = G.M.nom === 'gare', E = gare ? G.etape : 99;
  if (E > 3 && !G.boss) for (const k in Z.b) { const n = G.betes.filter(b => b.k === k).length, c = k; G.nes[c] = (G.nes[c] ?? 2) - dt; if (n < Z.b[k] + (G.blizzard > 0 ? 2 : 0) && G.nes[c] <= 0) { G.nes[c] = k === 'bonhomme' ? 14 : 6; for (let i = 0; i < 12; i++) { const a = Math.random() * 6.283, d = 10 + Math.random() * 6, x = G.x + Math.sin(a) * d, z = G.z + Math.cos(a) * d; if (bord(G.M, x, z) < -1 && zoneDe(G.M, x, z) === q && !F.some(f => H(f.x - x, f.z - z) < f.r + 2)) { nait(G, k, x, z, Z.f); break; } } } }
  for (const b of G.betes) {
    const B = BETES[b.k], dx = G.x - b.x, dz = G.z - b.z, d = H(dx, dz) || .01; b.t += dt; b.ne = Math.min(1, b.ne + dt * 1.6); b.coup = Math.max(0, b.coup - dt * 5); if (d > 26) { b.mort = true; continue; } if (b.ne < 1) continue;
    const f = F.find(f => H(f.x - b.x, f.z - b.z) < f.r); if (f) { b.hp -= dt * b.max * .3; b.fume = 1; if (b.hp <= 0) { b.mort = true; G.fx.push({ k: 'fond', b }); donne(G, B.drop, b.x, b.z); continue; } } else b.fume = 0;
    let vx = 0, vz = 0; const voit = d < B.vue && !G.abri; if (f) { const e = H(b.x - f.x, b.z - f.z) || 1; vx = (b.x - f.x) / e; vz = (b.z - f.z) / e; }
    else if (voit && b.act <= 0) { b.a = Math.atan2(dx, dz); const garde = b.k === 'pique' ? 5.5 : 0; if (d > garde + b.r + .4) { vx = dx / d; vz = dz / d; } else if (garde && d < 3) { vx = -dx / d; vz = -dz / d; } } else if (b.act <= 0) { const a = Math.sin(b.t * .4 + b.max) * 6; vx = Math.sin(a) * .3; vz = Math.cos(a) * .3; b.a = a; }
    if (b.act > 0) { const a = b.act; b.act -= dt; if (a > .3 && b.act <= .3) { if (b.k === 'pique') { G.tirs.push({ x: b.x, z: b.z, vx: Math.sin(b.a) * 8, vz: Math.cos(b.a) * 8, d: b.d, t: 0 }); G.fx.push({ k: 'dard', x: b.x, z: b.z }); } else { if (d < b.r + (b.k === 'bonhomme' ? 1.7 : 1)) blesse(G, b.d, b.x, b.z); if (b.k === 'bonhomme') G.fx.push({ k: 'boum', x: b.x + Math.sin(b.a) * 1.2, z: b.z + Math.cos(b.a) * 1.2, r: 1.6 }); } } }
    else { b.rep = (b.rep || 0) - dt; if (voit && b.rep <= 0 && d < (b.k === 'pique' ? 7.5 : b.r + (b.k === 'bonhomme' ? 1.25 : .75))) { b.act = b.k === 'bonhomme' ? 1.05 : .65; b.rep = b.k === 'flocon' ? 1 : 2; } }
    for (const o of G.betes) if (o !== b) { const ex = b.x - o.x, ez = b.z - o.z, e = H(ex, ez); if (e < b.r + o.r && e > .01) { vx += ex / e * .7; vz += ez / e * .7; } }
    const k = 1 - Math.exp(-dt * 6); b.vx += (vx * B.v - b.vx) * k; b.vz += (vz * B.v - b.vz) * k; b.x += b.vx * dt; b.z += b.vz * dt; pousse(G, b, b.r * .7);
  }
}

/* Le Général Hiver : saut qui écrase (ombre au sol), éventail de boules de neige, renforts */
function general(G, dt) {
  let b = G.boss; if (!b) { b = G.boss = { boss: 1, x: ARENE.x, z: ARENE.z - 4, y: 0, hp: Math.min(GENERAL.hp, (G.bossHp || GENERAL.hp) + GENERAL.hp * .08), max: GENERAL.hp, r: GENERAL.r, vx: 0, vz: 0, a: 0, t: 0, act: '', n: 0, rep: 2, coup: 0, reveil: 1 }; G.betes = []; G.fx.push({ k: 'general' }); }
  if (zoneDe(G.M, G.x, G.z) !== 5) { G.bossHp = b.hp; G.boss = null; G.tirs = []; G.betes = []; G.fx.push({ k: 'fuite' }); return; }
  const dx = G.x - b.x, dz = G.z - b.z, d = H(dx, dz) || .01, rage = b.hp < b.max * .45; b.t += dt; b.coup = Math.max(0, b.coup - dt * 6);
  if (!b.act) { b.a = Math.atan2(dx, dz); if (d > 3) { b.x += dx / d * GENERAL.v * dt; b.z += dz / d * GENERAL.v * dt; } b.rep -= dt; if (b.rep <= 0) { b.act = ['saut', 'boules', 'saut', 'renfort'][b.n++ % 4]; b.u = 0; b.tir = 0; b.fait = 0; if (b.act === 'saut') { b.tx = lim(G.x, ARENE.x - 9, ARENE.x + 9); b.tz = lim(G.z, ARENE.z - 9, ARENE.z + 9); b.ox = b.x; b.oz = b.z; } G.fx.push({ k: 'elan', act: b.act }); } }
  else {
    b.u += dt; if (b.act === 'saut') { const T = rage ? .95 : 1.2, u = Math.min(1, b.u / T); b.x = b.ox + (b.tx - b.ox) * u; b.z = b.oz + (b.tz - b.oz) * u; b.y = Math.sin(u * Math.PI) * 4.5; if (u >= 1) { b.y = 0; G.fx.push({ k: 'boum', x: b.x, z: b.z, r: 3.3, gros: 1 }); if (H(G.x - b.x, G.z - b.z) < 3.4) blesse(G, GENERAL.d, b.x, b.z); fini(); } }
    if (b.act === 'boules') { b.tir -= dt; if (b.u > .5 && b.tir <= 0) { b.a = Math.atan2(dx, dz); for (const o of [-.42, 0, .42]) G.tirs.push({ x: b.x, z: b.z, vx: Math.sin(b.a + o) * 7.5, vz: Math.cos(b.a + o) * 7.5, d: 14, t: 0, gros: 1 }); G.fx.push({ k: 'dard', x: b.x, z: b.z }); b.tir = .55; if (++b.fait >= (rage ? 4 : 3)) fini(); } }
    if (b.act === 'renfort' && b.u > .7) { for (let i = 0; i < (rage ? 4 : 3); i++) { const a = b.a + 1 + i * 1.6; nait(G, 'flocon', b.x + Math.sin(a) * 3, b.z + Math.cos(a) * 3, 3.5); } fini(); }
  }
  function fini() { b.act = ''; b.rep = rage ? .9 : 1.5; } pousse(G, b, 1.2);
}
/** Ce que les oiseaux ont ramassé pendant l'absence : une heure au plus, quatre fois moins vite. */
export function absence(G, s) { const o = {}; const t = Math.min(3600, s) / 4; for (const id of G.oiseaux) { const g = OISEAUX[id].gain; if (g) { const n = Math.floor(t / g[1]); if (n) { o[g[0]] = n; G.stock[g[0]] += n; } } } return o; }
