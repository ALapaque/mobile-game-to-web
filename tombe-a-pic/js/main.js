import * as J from './regles.js';
import { save, persist, wipe } from './save.js';
import * as V from './vue.js';
import { play, note, wake, sleep, enable, load } from './audio.js';
const $ = id => document.getElementById(id), fr = n => Math.round(n).toLocaleString('fr-FR'), L = V.L, pluriel = (n, m) => `${fr(n)} ${m}${n > 1 ? 's' : ''}`;
const chrono = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0').replace('.', ',')}`;
let g = null, etat = 'titre', cumul = 0, repos = 0, reports = 0, fini = 0, affiche = 0, attente = false, timers = [];
const plus = (f, ms) => timers.push(setTimeout(f, ms)), stop = () => { timers.forEach(clearTimeout); timers = []; };
const dit = t => { $('dit').textContent = t; };

/* ---------- écrans ---------- */
function titre() {
  stop(); garde(); g = null; etat = 'titre'; $('app').className = 'titre'; $('fin').hidden = $('aide').hidden = true; V.montre(null); V.setSaison(0); V.leve(8);
  const mots = { grimpe: save.record ? `Record : ${fr(save.record)} points` : 'De plus en plus vite', flanerie: save.etages ? `Record : ${pluriel(save.etages, 'étage')}` : 'Sans jamais perdre', sprint: save.chrono ? `Record : ${chrono(save.chrono)}` : `${J.BUT} étages, vite` };
  for (const b of document.querySelectorAll('[data-mode]')) b.lastChild.textContent = save.parties[b.dataset.mode] ? 'Reprendre la partie' : mots[b.dataset.mode];
}
function ouvre(mode, neuve) {
  stop(); const v = save.parties[mode]; g = v && !neuve ? v : J.cree(mode); save.parties[mode] = g; save.dernier = mode; persist(); etat = 'jeu'; cumul = -.7; repos = reports = 0; affiche = g.score; attente = !save.vu;
  $('app').className = ''; $('fin').hidden = true; $('aide').hidden = save.vu; geste = null; V.montre(g); V.setSaison(J.niveau(g) - 1); plus(() => V.leve(g.lignes % J.ETAGES), 200); hud(); $('jeu').focus({ preventScroll: true }); play('surgit');
}
function garde() { if (g && !g.fini) { save.parties[g.mode] = g; persist(); } }
function pause() { if (etat !== 'jeu') return; etat = 'pause'; garde(); geste = null; }
function reprend() { if (etat !== 'pause') return; etat = 'jeu'; cumul = Math.min(cumul, -.6); V.remue(); $('jeu').focus({ preventScroll: true }); }
function hud() {
  $('points').textContent = g.mode === 'flanerie' ? fr(g.lignes) : g.mode === 'sprint' ? chrono(g.temps) : fr(affiche);
  const n = J.niveau(g); $('etat').textContent = g.mode === 'sprint' ? g.lignes >= J.BUT ? 'Arrivée !' : `Encore ${pluriel(Math.max(0, J.BUT - g.lignes), 'étage')}` : g.mode === 'flanerie' ? `étage${g.lignes > 1 ? 's' : ''}` : `${V.nom(n - 1)}, niveau ${n}`;
  $("pic").ariaLabel = g.bec < J.PLEIN ? `Coup de bec, encore ${pluriel(J.PLEIN - g.bec, "étage")}` : "Coup de bec, prêt";
}

/* ---------- le temps qui passe ---------- */
V.boucle(dt => {
  if (etat !== 'jeu' || !g || g.fini) return false;
  if (affiche < g.score) { affiche = Math.min(g.score, affiche + Math.max(1, (g.score - affiche) * .14)); hud(); }
  if (attente || V.occupe()) return true;
  g.temps += dt; if (g.mode === 'sprint') hud(); cumul += dt; const v = J.chute(g);
  while (cumul >= v) { cumul -= v; if (!J.descend(g)) { cumul = 0; break; } repos = 0; }
  if (!J.tient(g, { ...g.piece, y: g.piece.y + 1 })) { repos += dt; if (repos > (g.mode === 'flanerie' ? .8 : .5)) pose(false); } else repos = 0;
  return true;
});
const MOTS = ['', '', 'Toc toc !', 'Toc toc toc !', 'Tombe à pic !'], TEINTE = ['', '#fff3dc', '#a4e6d2', '#ff9dbb', '#ffd83d'];
function pose(lache) {
  const k = g.piece.k, niv = J.niveau(g), res = J.pose(g), n = res.rangs.length; cumul = -.05; repos = reports = 0; if (geste) geste.bas = false;
  V.pose_(res.posees, k, lache); if (!lache) play('pose', { rate: 1.05 - (k === 2 ? .1 : 0) });
  if (n) {
    const d = V.taille(res, res.plein || g.mur), y = L.y + borne(res.rangs[0] - J.CACHE - .8, 1.5, J.R - 2) * L.c; toc(3 + n, d);
    for (let i = 0; i < 2 + n * 2; i++) note(Math.min(9, g.serie - 1) + i, d * .0003 + i * .06);
    let q = y; if (MOTS[n]) { V.mot(MOTS[n], q, n === 4 ? 44 : 38, TEINTE[n], 160, 1100); q += 44; } else if (g.serie > 1) { V.mot(`Série de ${g.serie}`, q, 34, '#ffd83d', 160); q += 36; }
    if (g.mode === 'grimpe') V.mot(`+${fr(res.points)}`, q, 30, '#fff3dc', 220, 900); if (res.vide) V.mot('Tronc net !', L.y + L.c * 6, 50, '#ffd83d', 700, 1300);
    if (res.gland) { play('gland', { after: d / 1000 }); V.mot('Un gland !', L.y + L.c * 3, 34, '#f0b545', 900, 900); }
    if (g.bec >= J.PLEIN && g.bec - n < J.PLEIN) plus(() => { V.toque(); play('toc'); play('toc', { after: .09 }); }, d + 700);
    if (res.saison) change(niv); else plus(() => { V.leve(g.lignes % J.ETAGES); play('surgit'); }, d * .6);
    if (g.mode === 'flanerie') save.etages = Math.max(save.etages, g.lignes);
    const p = $('points'); p.classList.remove('saute'); void p.offsetWidth; p.classList.add('saute'); dit(`${pluriel(n, 'étage')}, ${fr(g.score)} points`); hud();
  }
  if (res.secours) { play('vol', { after: .1 }); toc(6, 500); V.pluie(40); V.mot('Le pic fait place nette', L.y + L.c * 7, 30, '#ffd83d', 100, 1500); }
  if (g.mode === 'grimpe' && g.score > save.record) { if (save.record && !g.bat) V.mot('Nouveau record !', L.y + L.c * 4.500, 38, '#ffd83d', n ? 900 : 0, 1400); g.bat = true; save.record = g.score; }
  if (g.fini) finit(n ? 700 : 0); else garde();
}
const borne = (v, a, b) => Math.min(b, Math.max(a, v));
function toc(n, d) { play('vol'); for (let i = 0; i < n; i++) play('toc', { after: d * .00022 + i * d * .00052 / n, rate: 1 + i * .02, vary: .06 }); play('copeaux', { after: d * .0004 }); }
function change(niv) {
  const partie = g; plus(() => { V.leve(8); V.fete(); play('saison'); V.pluie(60); }, 420);
  plus(() => { if (g !== partie) return; V.leve(0); }, 2100); plus(() => { if (g !== partie) return; V.setSaison(niv); V.leve(g.lignes % J.ETAGES); V.mot(V.nom(niv), L.y + L.c * 2.500, 46, '#fff3dc', 0, 1300); V.pluie(30); }, 2550);
}
function finit(ms) {
  const m = g.mode, bien = g.fini === 'gagne', avant = save.chrono, bat = bien && (!avant || g.temps < avant); save.parties[m] = undefined; if (bat) save.chrono = g.temps; persist(); etat = 'fin'; if (m === 'sprint') hud(); affiche = g.score; if (m === 'grimpe') hud();
  plus(() => { V.eteint(true); if (bien) { V.leve(8); V.fete(); V.pluie(70); play('gagne'); } else { play('perdu'); } }, ms + 150);
  plus(() => {
    const f = $('fin'), [h, p] = f.children, rec = m === 'grimpe' && g.bat; h.textContent = bien ? (bat && avant ? 'Nouveau record !' : 'Sprint réussi !') : rec ? 'Nouveau record !' : 'Le tronc est plein';
    p.textContent = m === 'sprint' ? (bien ? `${J.BUT} étages en ${chrono(g.temps)}` + (avant && !bat ? `\nRecord : ${chrono(avant)}` : '') : `Il restait ${pluriel(J.BUT - g.lignes, 'étage')}`) : `${fr(g.score)} points, ${pluriel(g.lignes, 'étage')}` + (rec ? '' : `\nRecord : ${fr(save.record)}`);
    $('encore').textContent = 'Rejouer'; f.hidden = false; dit(h.textContent + '. ' + p.textContent);
  }, ms + 1250);
}

/* ---------- les gestes ---------- */
const libre = () => etat === 'jeu' && g && !g.fini;
function vu() { if (!attente) return; attente = false; save.vu = true; $('aide').hidden = true; cumul = -.3; persist(); }
// Un rondin posé peut encore bouger : chaque geste lui rend un peu de temps, quinze fois au plus
const reporte = () => { if (reports < 15 && repos) { repos = 0; reports++; } };
function va(dx) { if (!libre() || !J.bouge(g, dx)) return false; vu(); reporte(); play('bouge', { min: .03 }); V.remue(); return true; }
function tourne(s = 1) { if (!libre()) return; vu(); if (g.piece.k === 2 || g.piece.k === J.GLAND) { play('tourne', { rate: .8 }); return; } if (J.pivote(g, s)) { reporte(); V.tourne(s); play('tourne'); V.remue(); } }
function descend() { if (!libre() || V.occupe() || !J.descend(g)) return false; vu(); cumul = 0; return true; }
function lache() { if (!libre() || V.occupe()) return; vu(); const y = J.fond(g), p = { ...g.piece }; V.trainee(p, p.y, y); g.piece = { ...p, y }; play('tombe'); pose(true); }
function nid() { if (!libre() || V.occupe()) return; vu(); if (J.nid(g)) { cumul = repos = reports = 0; play('nid'); V.remue(); if (g.fini) finit(0); else garde(); } }
function coup() {
  if (!libre() || V.occupe()) return; vu(); const r = J.picore(g); if (!r) { V.toque(); play('toc', { vol: .5 }); if (g.bec < J.PLEIN) V.mot(`Encore ${pluriel(J.PLEIN - g.bec, 'étage')}`, L.y + L.c * 2, 28, '#fff3dc', 0, 900); return; }
  // Le rondin en l'air reste où il est ; le mur, lui, descend
  toc(8, V.taille(r, g.mur)); V.mot('Coup de bec !', L.y + L.c * (J.R - 4), 38, '#ffd83d', 100, 1100); hud(); garde();
}
let geste = null; const zone = $('jeu');
zone.addEventListener('pointerdown', e => { wake(); if (!libre() || geste || e.button) return; geste = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp, sens: '', bas: true, trace: [[e.timeStamp, e.clientY, e.clientX]] }; try { zone.setPointerCapture(e.pointerId); } catch { /* déjà relevé */ } });
addEventListener('pointermove', e => {
  const q = geste; if (!q || q.id !== e.pointerId || !libre()) return; const pas = borne(L.c * .82, 20, 34), X = e.clientX - q.x0, Y = e.clientY - q.y0; q.trace.push([e.timeStamp, e.clientY, e.clientX]); if (q.trace.length > 8) q.trace.shift();
  if (!q.sens && Math.hypot(X, Y) > 11) { q.sens = Math.abs(X) > Math.abs(Y) ? 'x' : 'y'; if (q.sens === 'x') q.x = q.x0 + Math.sign(X) * 5; }
  if (q.sens === 'y' && Math.abs(X) > pas * 1.1 && Math.abs(X) > Math.abs(Y) * .8) q.sens = 'x', q.x = e.clientX - Math.sign(X) * pas;
  if (q.sens === 'x') { while (Math.abs(e.clientX - q.x) >= pas) { const s = Math.sign(e.clientX - q.x); q.x += s * pas; if (!va(s)) { q.x = e.clientX; break; } q.y = e.clientY; } if (q.bas && e.clientY - q.y > pas * 2.2) { q.sens = 'y'; q.y = e.clientY; } }
  // Doigt qui descend doucement : le rondin suit, étage par étage
  else if (q.sens === 'y' && q.bas) { const v = vitesse(q, e.timeStamp); if (v < 1.1) while (e.clientY - q.y >= pas * .8) { q.y += pas * .8; if (!descend()) { q.y = e.clientY; break; } } }
});
// Vitesse du doigt vers le bas sur les derniers 90 ms (ou depuis le point d'avant, si l'écran a eu un hoquet)
const vitesse = (q, t) => { const l = q.trace, z = l[l.length - 1], i = l.findIndex(p => t - p[0] < 90), a = l[Math.max(0, Math.min(i < 0 ? l.length - 1 : i, l.length - 2))]; return (z[1] - a[1]) / Math.max(12, t - a[0]); };
addEventListener('pointerup', e => {
  const q = geste; if (!q || q.id !== e.pointerId) return; geste = null; if (!libre()) return; const X = e.clientX - q.x0, Y = e.clientY - q.y0;
  if (!q.sens) { if (e.timeStamp - q.t < 450) tourne(1); return; }
  const v = vitesse(q, e.timeStamp); if (q.bas && v > .5 && Y > 28 && Y > Math.abs(X) * .8) lache(); else if (v < .1 && Y < -40 && -Y > Math.abs(X)) nid();
});
addEventListener('pointercancel', e => { if (geste?.id === e.pointerId) geste = null; });
document.addEventListener('keydown', e => {
  if (!libre() || e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return; const k = e.key.toLowerCase(); if (e.target.closest?.('button,a') && (k === ' ' || k === 'enter')) return;
  const f = { arrowleft: () => va(-1), arrowright: () => va(1), arrowdown: descend, arrowup: () => !e.repeat && tourne(1), x: () => !e.repeat && tourne(1), w: () => !e.repeat && tourne(-1), z: () => !e.repeat && tourne(-1), ' ': () => !e.repeat && lache(), c: () => !e.repeat && nid(), b: () => !e.repeat && coup(), p: () => !e.repeat && menu(), escape: () => !e.repeat && menu() }[k]; if (f) { e.preventDefault(); wake(); f(); }
});
// iPhone : ni zoom ni défilement de la page.
const non = e => { if (e.cancelable) e.preventDefault(); }, dur = { passive: false };
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, non, dur);
zone.addEventListener('touchstart', non, dur); document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('dialog')) non(e); }, dur); document.addEventListener('contextmenu', non);

/* ---------- boutons ---------- */
const d = $('reglages');
function menu() { if (etat === 'jeu') pause(); $('sons').checked = save.sound; $('musique').checked = save.music; $('reglages-titre').textContent = etat === 'pause' ? 'Pause' : 'Réglages'; $('ferme').textContent = etat === 'pause' ? 'Reprendre' : 'Fermer'; $('recommence').hidden = $('quitte').hidden = etat !== 'pause'; const w = $('efface'); w.textContent = 'Effacer ma progression'; delete w.dataset.sur; if (!d.open) d.showModal(); d.scrollTop = 0; }
for (const b of document.querySelectorAll('[data-mode]')) b.onclick = () => { wake(); ouvre(b.dataset.mode); };
$('pause').onclick = $('ouvre-reglages').onclick = () => { wake(); menu(); };
$('ferme').onclick = () => d.close(); d.onclose = reprend; d.onclick = e => { if (e.target === d && e.clientY < d.getBoundingClientRect().top) d.close(); };
$('recommence').onclick = () => { const m = g.mode; etat = 'fin'; d.close(); ouvre(m, true); }; $('quitte').onclick = () => { garde(); etat = 'titre'; d.close(); titre(); };
$('efface').onclick = e => { const b = e.currentTarget; if (!b.dataset.sur) { b.dataset.sur = 1; b.textContent = 'Toucher encore pour tout effacer'; return; } g = null; etat = 'titre'; wipe(); d.close(); titre(); };
$('encore').onclick = () => { wake(); ouvre(g.mode, true); }; $('menu').onclick = titre;
$('nid').onclick = nid; $('pic').onclick = coup;
$('sons').onchange = $('musique').onchange = () => { save.sound = $('sons').checked; save.music = $('musique').checked; enable(save.sound, save.music); persist(); wake(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (etat === 'jeu') { pause(); menu(); } sleep(); } else { if (save.sound || save.music) wake(); V.remue(); } });
addEventListener('pagehide', garde); addEventListener('pointerdown', wake);
let taille; addEventListener('resize', () => { clearTimeout(taille); taille = setTimeout(() => { V.layout(); if (g) V.leve(g.lignes % J.ETAGES); else V.leve(8); }, 80); });

enable(save.sound, save.music); V.layout(); titre();
Promise.race([Promise.all([V.pret(), document.fonts.load('400 40px Chelsea')]), new Promise(ok => setTimeout(ok, 2500))]).finally(() => { $('load').remove(); V.layout(); load(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
