// Les figures à l'écran : les instruments que l'on manie au doigt, les figures à toucher et celles qui bougent.
import { lis, accroches, prepare, juge, realise, cadre, trait, pointsSvg, quadrillage, dedans, montreVivante, VIVANTES, pied, dist, objets, tourne, plus, EPS } from './geo.js';
const ic = c => `<svg viewBox="0 0 24 24" aria-hidden="true">${c}</svg>`, BOUT = '<circle class="p" cx="5" cy="17" r="2.300"/><circle class="p" cx="19" cy="7" r="2.300"/>';
const OUTILS = {
  point: ['Point', ic('<path d="M7 7l10 10M17 7 7 17"/>'), 1], segment: ['Segment', ic(BOUT + '<path d="M5 17 19 7"/>'), 2], droite: ['Droite', ic('<circle class="p" cx="8" cy="15" r="2"/><circle class="p" cx="16" cy="9" r="2"/><path d="M2 19.500 22 4.500"/>'), 2], demi: ['Demi-droite', ic('<circle class="p" cx="5" cy="17" r="2.300"/><path d="M5 17 22 5"/>'), 2],
  cercle: ['Compas', ic('<path d="M12 4 6 20M12 4l6 16M9 12h6"/><circle class="p" cx="12" cy="4" r="2"/>'), 2], rayon: ['Compas', ic('<path d="M12 4 6 20M12 4l6 16M9 12h6"/><circle class="p" cx="12" cy="4" r="2"/>'), 1], report: ['Reporter', ic('<path d="M3 18V9M3 13h8M11 18V9"/><circle cx="17" cy="13" r="4.500"/>'), 3],
  equerre: ['Équerre', ic('<path d="M5 4v16h14ZM5 15h5v5"/>'), 2], parallele: ['Parallèle', ic('<path d="M4 14 16 4M8 20 20 10"/>'), 2], rapporteur: ['Rapporteur', ic('<path d="M3 17a9 9 0 0 1 18 0ZM12 17l4-6M12 8v2M6 11l1.500 1M18 11l-1.500 1"/>'), 2],
};
const MODE = {
  point: ['Touche l’endroit où placer le point.'], segment: ['Touche un bout, puis l’autre.', 'Et l’autre bout ?'], droite: ['Touche deux points de la droite.', 'Et le deuxième point ?'], demi: ['Touche l’origine, puis un point.', 'Par quel point passe-t-elle ?'],
  cercle: ['Pointe le centre, puis ouvre le compas jusqu’à un point.', 'Jusqu’à quel point ouvres-tu le compas ?'], rayon: ['Règle l’écartement, puis touche le centre.'], report: ['Prends une longueur : touche ses deux bouts.', 'L’autre bout de la longueur ?', 'Écartement gardé. Où pointes-tu le compas ?'],
  equerre: ['Touche une droite, puis un point.', 'Par quel point passe la perpendiculaire ?'], parallele: ['Touche une droite, puis un point.', 'Par quel point passe la parallèle ?'], rapporteur: ['Touche le sommet de l’angle.', 'Fais tourner la demi-droite.'],
};
/** Le rapporteur, posé en s le long de u (degrés), du côté c (1 : gauche, -1 : droite). Deux graduations, comme le vrai. */
function rapporteur(s, u, c, K) {
  const [x, y] = K.px(s), R = 128, l = [], P = (a, r) => { const t = (u + c * a) * Math.PI / 180; return [(x + Math.cos(t) * r).toFixed(1), (y - Math.sin(t) * r).toFixed(1)]; };
  for (let a = 0; a <= 180; a += 5) l.push(`<path d="M${P(a, R)}L${P(a, R - (a % 10 ? 7 : 12))}"/>`); for (let a = 0; a <= 180; a += 10) { const p = P(a, R - 21), q = P(a, R - 42); l.push(`<text x="${p[0]}" y="${+p[1] + 4}">${a}</text>`); if (a % 20 === 0) l.push(`<text class="petit" x="${q[0]}" y="${+q[1] + 4}">${180 - a}</text>`); }
  return `<g class="rapporteur"><path class="corps" d="M${P(0, R)}A${R} ${R} 0 0 ${c > 0 ? 0 : 1} ${P(180, R)}Z"/>${l.join('')}<path d="M${P(0, R)}L${P(180, R)}M${P(90, 0)}L${P(90, 14)}"/></g>`;
}
/** L'exercice « construire » : { points, donne, etapes, but, cache, avec, grille, L, H }, voir geo.js. */
export function construire(x, box, maj) {
  const E = prepare(x), K = cadre(E.L, E.H), faits = []; let outil = E.outils[0], sel = [], vise = null, appui = null, rayon = 3, aide = false;
  box.innerHTML = `<div class="planche"><svg class="geo" viewBox="0 0 ${K.l} ${K.h}" tabindex="0" role="application" aria-label="Feuille à dessin. Flèches pour se déplacer, espace pour toucher."></svg></div><p class="mode" aria-live="polite"></p><div class="ecart" hidden><button type="button" data-r="-0.5" aria-label="Fermer le compas">−</button><output></output><button type="button" data-r="0.5" aria-label="Ouvrir le compas">+</button></div><div class="outils" role="radiogroup" aria-label="Instruments">${E.outils.map(k => `<button type="button" role="radio" data-o="${k}">${OUTILS[k][1]}<span>${OUTILS[k][0]}</span></button>`).join('')}<button type="button" data-annule>${ic('<path d="M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3"/>')}<span>Annuler</span></button></div>`;
  const svg = box.querySelector('svg'), mode = box.querySelector('.mode'), ecart = box.querySelector('.ecart');
  const places = () => faits.filter(o => o.t === 'pt'), points = () => ({ ...E.points, ...Object.fromEntries(places().map(o => [o.n, o.p])) }), traits = () => [...E.donne, ...faits.filter(o => o.t !== 'pt')], scene = () => ({ L: E.L, H: E.H, points: points(), traits: traits(), grille: E.grille });
  const prochain = () => E.noms.find(n => !places().some(o => o.n === n));
  /** Le point visé par le doigt : le plus proche où l'on peut accrocher, sinon le trait le plus proche, sinon la feuille. */
  const accroche = (p, R = 24) => {
    let m = null, d = R / K.u; for (const a of accroches(scene())) { const e = dist(a.p, p) * (a.rang === 0 ? .75 : a.rang === 2 ? 1.15 : 1); if (e < d) { d = e; m = { p: a.p, sur: 1 }; } } if (m) return m;
    d = 14 / K.u; for (const o of objets(traits())) { const q = o.t === 'c' ? (dist(o.o, p) > .05 ? [o.o[0] + (p[0] - o.o[0]) * o.r / dist(o.o, p), o.o[1] + (p[1] - o.o[1]) * o.r / dist(o.o, p)] : o.o) : pied(p, o.a, o.b), e = dist(p, q); if (e < d && (o.t !== 'seg' || dist(o.a, q) + dist(q, o.b) < dist(o.a, o.b) + .01)) { d = e; m = { p: q }; } } return m || { p };
  };
  const ligne = p => { let m = null, d = 30 / K.u; for (const o of traits()) if (o.t !== 'c' && objets([o]).length) { let q = pied(p, o.a, o.b); if (o.t === 'seg' && dist(o.a, q) + dist(q, o.b) > dist(o.a, o.b) + .01) q = dist(p, o.a) < dist(p, o.b) ? o.a : o.b; if (dist(p, q) < d) { d = dist(p, q); m = o; } } return m; };
  /** Le côté sur lequel se pose le rapporteur, au sommet s. */
  const cote = s => { for (const o of traits()) { if (o.t === 'c' || !objets([o]).length) continue; if (dist(o.a, s) < EPS) return o.b; if (o.t === 'seg' && dist(o.b, s) < EPS) return o.a; if (o.t !== 'seg' && dist(pied(s, o.a, o.b), s) < EPS) return plus(s, [o.b[0] - o.a[0], o.b[1] - o.a[1]]); } return null; };
  const dirAngle = (s, c, p) => { const u = Math.atan2(c[1] - s[1], c[0] - s[0]) * 180 / Math.PI; let a = Math.round(Math.atan2(p[1] - s[1], p[0] - s[0]) * 180 / Math.PI - u); a = ((a + 540) % 360) - 180; return { u, a }; };
  /** L'objet que les points choisis donneraient. */
  const objet = s => {
    const [a, b, c] = s.map(q => q.p), o = { col: [], src: '', par: [] };
    if (outil === 'point') return { ...o, t: 'pt', p: a, n: prochain() || '' }; if (outil === 'rayon') return { ...o, t: 'c', o: a, r: rayon };
    if (outil === 'rapporteur') { const d = cote(a); if (!d || dist(a, b) < .3) return null; const { a: v } = dirAngle(a, d, b); return v % 180 ? { ...o, t: 'demi', a, b: tourne(d, a, v) } : null; }
    if (outil === 'equerre' || outil === 'parallele') { const l = s[0].o, u = [l.b[0] - l.a[0], l.b[1] - l.a[1]], n = Math.hypot(...u), v = outil === 'equerre' ? [-u[1] / n, u[0] / n] : [u[0] / n, u[1] / n]; return b && { ...o, t: 'dr', a: b, b: plus(b, v, 2) }; }
    if (!b || dist(a, b) < EPS) return null; if (outil === 'cercle') return { ...o, t: 'c', o: a, r: dist(a, b) }; if (outil === 'report') return c && { ...o, t: 'c', o: c, r: dist(a, b) };
    return { ...o, t: { segment: 'seg', droite: 'dr', demi: 'demi' }[outil], a, b };
  };
  const n = () => OUTILS[outil][2], premier = p => outil === 'equerre' || outil === 'parallele' ? (o => o && { p, o })(ligne(p)) : outil === 'rapporteur' ? (q => q.sur && cote(q.p) ? q : null)(accroche(p, 34)) : accroche(p);
  const libre = () => outil === 'rapporteur' && sel.length === 1;
  function dessine() {
    const P = points(), T = traits(), essai = vise && !appui?.nul && sel.length + 1 >= n() ? objet([...sel, vise]) : null, v = [];
    if (!box.inert) for (const a of accroches({ ...scene(), grille: false })) if (a.rang) v.push(`<circle class="prise" cx="${K.X(a.p[0])}" cy="${K.Y(a.p[1])}" r="3.5"/>`);
    if (outil === 'rapporteur' && sel[0]) { const d = cote(sel[0].p), g = vise ? dirAngle(sel[0].p, d, vise.p) : null, u = Math.atan2(d[1] - sel[0].p[1], d[0] - sel[0].p[0]) * 180 / Math.PI, haut = Math.sin((u + 90) * Math.PI / 180) >= -.01 ? 1 : -1; v.push(rapporteur(sel[0].p, u, g && g.a ? Math.sign(g.a) : haut, K)); }
    if (sel[0]?.o) v.push(trait({ ...sel[0].o, col: [] }, K, 'choisi')); if (outil === 'report' && sel.length && (sel[1] || vise)) v.push(trait({ t: 'seg', a: sel[0].p, b: (sel[1] || vise).p, col: [] }, K, 'choisi'));
    if (essai && essai.t !== 'pt') v.push(trait(essai, K, 'essai')); for (const q of [...sel.filter(s => !s.o), ...(vise && !vise.o ? [vise] : [])]) v.push(`<circle class="vise${q.sur ? ' sur' : ''}" cx="${K.X(q.p[0])}" cy="${K.Y(q.p[1])}" r="11"/>`);
    const fond = (E.grille ? quadrillage(K) : '') + E.donne.filter(o => o.t === 'poly').map(o => trait(o, K)).join('') + E.donne.filter(o => o.t !== 'poly').map(o => trait(o, K)).join('') + faits.filter(o => o.t !== 'pt').map(o => trait(o, K, 'fait')).join('') + pointsSvg(P, T, K) + v.join('');
    // Le doigt cache la feuille : une loupe montre ce qu'il y a dessous
    let loupe = ''; if (appui && vise && appui.tactile && !libre()) { const [lx, ly] = K.px(vise.p), gx = lx < 150 && ly < 130 ? K.l - 52 : 52; loupe = `<clipPath id="lo"><circle cx="${gx}" cy="52" r="46"/></clipPath><g class="loupe"><circle cx="${gx}" cy="52" r="47"/><g clip-path="url(#lo)"><g transform="translate(${gx - lx * 1.8} ${52 - ly * 1.8}) scale(1.8)">${fond}</g></g></g>`; }
    svg.innerHTML = fond + loupe;
    for (const b of box.querySelectorAll('[data-o]')) b.ariaChecked = b.dataset.o === outil; box.querySelector('[data-annule]').disabled = !faits.length && !sel.length; ecart.hidden = outil !== 'rayon'; ecart.querySelector('output').textContent = `${String(rayon).replace('.', ',')} cm`;
    mode.textContent = aide || (outil === 'point' && E.noms.length ? prochain() ? `Touche l’endroit où placer ${prochain().replace(/'/g, '′')}.` : 'Tous les points sont placés. Touche « Annuler » pour en changer un.' : MODE[outil][Math.min(sel.length, MODE[outil].length - 1)]);
  }
  const finit = () => { const o = objet(sel); if (o && !(o.t === 'pt' && E.noms.length && !o.n)) { if (o.t === 'pt' ? !places().some(p => dist(p.p, o.p) < EPS) : true) faits.push(o); } sel = []; vise = null; maj(); };
  const ajoute = q => { if (!q) return; const d = sel.at(-1); if (d && !d.o && outil !== 'report' && dist(d.p, q.p) < EPS) return; if (outil === 'report' && sel.length === 1 && dist(d.p, q.p) < EPS) return; sel.push(q); if (sel.length >= n()) finit(); };
  const ou = e => { const r = svg.getBoundingClientRect(); return [Math.max(0, Math.min(E.L, (e.clientX - r.left) / r.width * E.L)), Math.max(0, Math.min(E.H, (1 - (e.clientY - r.top) / r.height) * E.H))]; }, suit = p => libre() ? { p } : sel.length ? accroche(p) : premier(p);
  svg.onpointerdown = e => {
    if (box.inert || appui) return; e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch { } const p = ou(e); aide = false; vise = suit(p); appui = { id: e.pointerId, p, ouvre: false, tactile: e.pointerType !== 'mouse' };
    if (!vise) { aide = outil === 'rapporteur' ? 'Touche d’abord le sommet, au bout d’un trait.' : 'Touche d’abord une droite ou un côté.'; appui.nul = true; } else if (!sel.length && n() > 1) { sel = [vise]; appui.ouvre = true; if (vise.o || outil === 'rapporteur') vise = null; } dessine();
  };
  svg.onpointermove = e => { if (!appui || e.pointerId !== appui.id || appui.nul) return; const p = ou(e); if (appui.ouvre && dist(p, appui.p) < 16 / K.u) return; appui.bouge = true; vise = sel.length ? suit(p) : premier(p); dessine(); };
  const leve = e => { if (!appui || e.pointerId !== appui.id) return; const a = appui, q = vise; appui = null; vise = null; if (!a.nul && e.type === 'pointerup' && (a.bouge || !a.ouvre)) ajoute(q); dessine(); }; svg.onpointerup = svg.onpointercancel = leve;
  svg.addEventListener('touchstart', e => { if (!box.inert) e.preventDefault(); }, { passive: false });   // sinon le premier toucher après un glissé se perd
  // Sans doigt ni souris : les flèches et la barre d'espace
  let curseur = [E.L / 2, E.H / 2]; svg.onkeydown = e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (box.inert || (!d && e.key !== ' ')) return; e.preventDefault(); e.stopPropagation(); if (d) { curseur = [Math.max(0, Math.min(E.L, curseur[0] + d[0] * (e.shiftKey ? .1 : .5))), Math.max(0, Math.min(E.H, curseur[1] + d[1] * (e.shiftKey ? .1 : .5)))]; vise = suit(curseur) || { p: curseur }; } else { vise = null; ajoute(suit(curseur)); } dessine(); };
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b || box.inert) return; aide = false;
    if (b.dataset.o) { outil = b.dataset.o; sel = []; } else if (b.dataset.r) rayon = Math.max(.5, Math.min(8, rayon + +b.dataset.r)); else if (sel.length) sel = []; else { faits.pop(); maj(); } vise = null; dessine();
  };
  dessine(); let prevenu = 0;
  return {
    pret: () => faits.length > 0, juge() { const r = juge(x, E, faits); return typeof r === 'string' ? prevenu++ ? false : r : r; },
    montre(ok) {
      sel = []; vise = null; const P = { ...E.points, ...x.cache }, B = E.buts.find(b => b.every(g => faits.some(o => realise(o, g)))) || E.buts[0];
      const T = [...E.donne, ...E.etapes], visibles = ok ? points() : Object.fromEntries(Object.entries(P).filter(([k]) => !/^Z\d/.test(k)));
      svg.innerHTML = (E.grille ? quadrillage(K) : '') + [...E.donne].sort((a, b) => (b.t === 'poly') - (a.t === 'poly')).map(o => trait(o, K)).join('') + faits.filter(o => o.t !== 'pt').map(o => trait(o, K, ok ? 'fait' : 'rate')).join('') + (ok ? '' : E.etapes.filter(o => o.t !== 'pt').map(o => trait(o, K, 'aide')).join('')) + (x.juge && ok ? '' : B.map(o => trait(o, K, 'juste')).join('')) + pointsSvg(visibles, T, K);
      mode.textContent = ok ? '' : 'En vert, une bonne construction.'; box.querySelector('.outils').hidden = true; ecart.hidden = true;
    },
  };
}
/** L'exercice « touche » : { figure: { points, traits }, cibles: ['[AB]', '.C', 'poly(A,B,C)'], bon: [0] }. Une ou plusieurs parties de la figure à toucher. */
export function touche(x, box, maj) {
  const F = x.figure, K = cadre(F.L, F.H), C = x.cibles.map(s => lis(s, F.points)), bons = [x.bon].flat(), pris = new Set();
  box.innerHTML = `<div class="planche"><svg class="geo touche" viewBox="0 0 ${K.l} ${K.h}" role="group" aria-label="Touche la figure"></svg></div>${bons.length > 1 ? `<p class="mode">${bons.length} réponses à trouver</p>` : ''}`; const svg = box.querySelector('svg');
  const dessine = fin => {
    svg.innerHTML = dedans(F, K) + C.map((o, i) => { const c = `cibleg${pris.has(i) ? ' choisi' : ''}${fin ? bons.includes(i) ? ' juste' : pris.has(i) ? ' rate' : '' : ''}`, nom = x.cibles[i].replace(/^\.|poly|,\w*$/g, ''); return `<g class="${c}" data-i="${i}" role="button" tabindex="0" aria-label="${nom}" aria-pressed="${pris.has(i)}">${o.t === 'pt' ? `<circle cx="${K.X(o.p[0])}" cy="${K.Y(o.p[1])}" r="20" class="zone"/><circle cx="${K.X(o.p[0])}" cy="${K.Y(o.p[1])}" r="9" class="rond0"/>` : trait(o, K, 'zone') + trait(o, K, 'marque')}</g>`; }).join('') + pointsSvg(F.points, (F.traits || []).map(s => lis(s, F.points)), K);
  };
  const prend = i => { if (box.inert) return; if (bons.length === 1) pris.clear(); pris.has(i) ? pris.delete(i) : pris.add(i); dessine(); maj(); };
  // Un trait est fin pour un doigt : on prend la partie la plus proche
  svg.onclick = e => { const r = svg.getBoundingClientRect(), p = [(e.clientX - r.left) / r.width * K.L, (1 - (e.clientY - r.top) / r.height) * K.H]; let m = -1, d = 26 / K.u; C.forEach((o, i) => { let e; if (o.t === 'poly') { let n = 0; o.l.forEach((a, k) => { const b = o.l[(k + 1) % o.l.length]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) n++; }); e = n % 2 ? 20 / K.u : 9; } else if (o.t === 'pt') e = dist(o.p, p) * .8; else if (o.t === 'c') e = Math.abs(dist(o.o, p) - o.r); else { const q = pied(p, o.a, o.b), h = o.t === 'seg' && dist(o.a, q) + dist(q, o.b) > dist(o.a, o.b) + .01 || o.t === 'demi' && dist(o.b, q) > dist(o.a, q) + dist(o.a, o.b) - .001 && dist(o.a, q) > .01; e = h ? Math.min(dist(p, o.a), o.t === 'seg' ? dist(p, o.b) : 9) : dist(p, q); } if (e < d) { d = e; m = i; } }); if (m >= 0) prend(m); };
  svg.onkeydown = e => { const g = e.target.closest('[data-i]'); if (g && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); e.stopPropagation(); const i = +g.dataset.i; prend(i); svg.querySelector(`[data-i="${i}"]`).focus(); } };
  dessine(); return { pret: () => pris.size === bons.length, juge: () => bons.every(i => pris.has(i)), montre: () => dessine(true) };
}
/* ---------- dans les pages de cours ---------- */
if (globalThis.document) {
  const revoit = f => f.replaceWith(f.cloneNode(true));
  document.addEventListener('click', e => { const f = e.target.closest?.('.film'); if (f) revoit(f); });
  document.addEventListener('keydown', e => { const f = e.target.closest?.('.film'); if (f && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); revoit(f); } });
  let prise = null;
  document.addEventListener('pointerdown', e => { const b = e.target.closest?.('.vivante'), s = b?.querySelector('svg'); if (!s || !s.contains(e.target)) return; const f = VIVANTES[b.dataset.v], K = cadre(f.L, f.H), r = s.getBoundingClientRect(), p = [(e.clientX - r.left) / r.width * K.L, (1 - (e.clientY - r.top) / r.height) * K.H]; let d = 50 / K.u, n = null; for (const k in f.bouge) { const q = b.ou?.[k] || f.points[k]; if (dist(q, p) < d) { d = dist(q, p); n = k; } } if (n) { prise = { b, s, f, K, n, id: e.pointerId }; e.preventDefault(); } });
  document.addEventListener('pointermove', e => { if (!prise || e.pointerId !== prise.id) return; const { b, s, f, K, n } = prise, r = s.getBoundingClientRect(), p = [Math.max(.4, Math.min(K.L - .4, (e.clientX - r.left) / r.width * K.L)), Math.max(.4, Math.min(K.H - .4, (1 - (e.clientY - r.top) / r.height) * K.H))], q = f.bouge[n] instanceof Function ? f.bouge[n](p, f.points) : p; if (!q) return; (b.ou ??= {})[n] = q; const m = montreVivante({ ...f, points: { ...f.points, ...b.ou } }); s.innerHTML = m.html; b.querySelector('p').innerHTML = m.dit; });
  document.addEventListener('touchstart', e => { if (prise) e.preventDefault(); }, { passive: false });
  for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, e => { if (prise?.id === e.pointerId) prise = null; });
}
