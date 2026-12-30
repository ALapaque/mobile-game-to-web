import { Nuage, TEINTES } from './nuage.js';
import { ART, HABITS, sprite } from './dessins.js';
import { PIECES, REPAS, VESTIAIRE, piece, ciel } from './maison.js';
import { save, persist, wipe, rattrape, passe, palier, BESOINS } from './save.js';
import { play, note, parle, wake, sleep, enable, load, boucle } from './audio.js';
import { lance } from './jeux.js';

const $ = id => document.getElementById(id), app = $('app'), css = document.documentElement.style, calm = matchMedia('(prefers-reduced-motion:reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), hasard = a => a[Math.floor(Math.random() * a.length)];
const nu = new Nuage(), cv = $('scene'), g = cv.getContext('2d'), im = {};
let haut = 0, W = 0, H = 0, HM = 0, D = 2, X = 0, Y = 0, R = 90, r = save.piece, hop = 0, sens = 1, grains = [], mousse = [], vol = null, outil = null, effet = null, essai = null, calmUntil = 0, dessus = false, enJeu = false;
const DIT = n => `${save.nom} ${n}`;

/* ---------- la maison ---------- */
$('pieces').innerHTML = PIECES.map(piece).join(''); const rooms = [...document.querySelectorAll('.piece')], pops = rooms.map(e => [...e.querySelectorAll('.pop')]);
const ICO = { faim: 'M7 3v7a3 3 0 0 0 3 3v8M7 3v6M10 3v6M13 3v7a3 3 0 0 1-3 3M18 21v-7h-2.500c0-6 .5-9 2.500-11Z', bain: 'M12 3c4 5 6.500 8 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 11 8 8 12 3ZM9 15a3 3 0 0 0 3 3', jeu: 'M12 20C5 15 3 12 3.500 8.500 4.500 4 10 4 12 8c2-4 7.500-4 8.500.5C21 12 19 15 12 20Z', dodo: 'M19.500 14.500A8.500 8.500 0 1 1 10 3.500a7 7 0 0 0 9.500 11ZM15 4h4l-4 4h4' }, TEINTE = { faim: '#ff9d2e', bain: '#2fc3e6', jeu: '#ff5d7e', dodo: '#a583ff' };
$('onglets').innerHTML = PIECES.map((p, i) => `<button data-i="${i}" style="--c:${TEINTE[p.id]}"><span class="jauge"><i></i><svg viewBox="0 0 24 24"><path d="${ICO[p.id]}"/></svg></span>${p.nom.replace('Salle de bain', 'Bain')}</button>`).join('');
const onglets = [...$('onglets').children]; onglets.forEach((b, i) => { b.onclick = () => { wake(); va(i); }; });

/** Autant de meubles levés que le besoin de la pièce est comblé. */
function leve(i, sonne = true, step = 0) { const n = 1 + Math.round((pops[i].length - 1) * Math.min(1, save[PIECES[i].id] / 90)); let up = 0; pops[i].forEach((p, j) => { const on = j < n, was = p.classList.contains('leve'); if (on !== was) { p.style.transitionDelay = on ? up * step + 's' : '0s'; p.classList.toggle('leve', on); if (on) up++; } }); if (up && sonne && i === r) { for (let k = 0; k < Math.min(3, up); k++) play('surgit', { after: k * .12, rate: 1 + k * .12 }); } return up; }
let hush; const dit = (t, ms = 3600) => { clearTimeout(hush); $('dit').textContent = t; if (t) hush = setTimeout(() => { $('dit').textContent = ''; }, ms); };

function va(i, now) {
  i = clamp(i, 0, 3); if (save.dort && i !== 3) { play('ronfle'); return dit('Chut, ' + save.nom + ' dort. Rallume la lampe pour le réveiller.'); }
  const moved = i !== r; if (moved) { sens = i > r ? 1 : -1; hop = 1; play('rideau'); if (!calm.matches) nu.bounce(.7); nu.push(0, 0, -sens * 1.3, 0, 1); posePlateau(i); }
  r = i; save.piece = i; range(!now); const p = PIECES[i]; css.setProperty('--fond', p.fond); css.setProperty('--bord', p.bord); css.setProperty('--mur', p.mur); document.querySelector('meta[name=theme-color]').content = p.mur;
  rooms.forEach((e, k) => { e.classList.toggle('ici', k === i); e.inert = k !== i; }); onglets.forEach((b, k) => { b.classList.toggle('actif', k === i); b.setAttribute('aria-current', k === i); }); outil = null; boucle('douche', false); if (moved || now) setTimeout(() => leve(i, moved, .09), now ? 60 : 300); jauges(); persist();
}
const range = anim => { $('pieces').classList.toggle('glisse', !!anim); $('pieces').style.transform = `translateX(${-r * 25}%)`; };

function layout() {
  W = app.clientWidth; H = app.clientHeight; D = Math.min(2, devicePixelRatio || 1); const pr = document.createElement('div'); pr.style.cssText = 'position:absolute;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)'; app.append(pr); const cs = getComputedStyle(pr), st = parseFloat(cs.paddingTop) || 0, sb = parseFloat(cs.paddingBottom) || 0; pr.remove();
  const tabs = 74 + Math.max(4, sb * .7), tray = H < 700 ? 112 : 126; HM = H - tabs - tray; $('maison').style.height = HM + 'px'; Object.assign($('plateau').style, { top: HM + 'px', height: tray + 'px' }); $('onglets').style.height = tabs + 'px';
  cv.width = W * D; cv.height = HM * D; X = W / 2; mesure(); $('dit').style.top = HM - 12 + 'px'; const by = Y - R * 1.45; Object.assign($('bulle').style, { left: Math.min(W - 84, X + R * .62) + 'px', top: Math.max(st + 70, by) + 'px' }); haut = Math.max(0, Y - R * 1.75 - st - 60); $('vestiaire').style.height = Math.max(262, H - Y - R * .85 + haut) + 'px'; heure();
}
/** Il grandit avec son niveau. */
function mesure() { const k = .8 + .2 * Math.min(1, (save.level - 1) / 9); R = Math.min(W * .3, HM * .2, 170) * k; Y = HM * .83 - R * .62; }
function heure() { const d = new Date(), [a, b, n] = ciel(d.getHours() + d.getMinutes() / 60); css.setProperty('--haut', a); css.setProperty('--bas', b); app.classList.toggle('nocturne', n); }

/* ---------- le plateau du bas ---------- */
const JEUX = [['cueille', 'etoile', 'Cueillette'], ['saute', 'parasol', 'Haut perché'], ['memo', 'orage', 'Météo mémo']];
function posePlateau(i = r) {
  const t = $('plateau'), id = PIECES[i].id;
  if (id === 'faim') { t.innerHTML = `<div class="repas">${Object.entries(REPAS).map(([k, [n, p]]) => `<button data-k="${k}" aria-label="${n}, ${p ? p + ' étoiles' : 'gratuit'}">${ART[k]()}<span class="prix${p ? '' : ' gratuit'}">${p || 'Offert'}</span></button>`).join('')}</div>`; t.querySelectorAll('button').forEach(b => { b.onpointerdown = e => prends(e, b.dataset.k); b.onclick = () => { if (outil?.fait) { outil = null; return; } wake(); donne(b.dataset.k, b); }; }); prixVus(); }
  if (id === 'bain') { t.innerHTML = `<div class="outils"><button data-k="savon">${ART.savon()}Savonner</button><button data-k="pommeau">${ART.pommeau()}Rincer</button></div>`; t.querySelectorAll('button').forEach(b => { b.onpointerdown = e => prends(e, b.dataset.k); b.onclick = e => { if (e.detail === 0) { wake(); auto(b.dataset.k); } }; }); }
  if (id === 'jeu') { t.innerHTML = `<div class="jeux">${JEUX.map(([k, a, n]) => `<button data-k="${k}">${ART[a]()}${n}<small>${save.best[k] ? 'Record ' + save.best[k] : 'Nouveau'}</small></button>`).join('')}</div>`; t.querySelectorAll('button').forEach(b => { b.onclick = () => { wake(); joue(b.dataset.k); }; }); }
  if (id === 'dodo') { t.innerHTML = `<div class="lampe"><button class="grand">${save.dort ? 'Rallumer la lampe' : 'Éteindre la lampe'}</button></div>`; t.querySelector('button').onclick = () => { wake(); save.dort ? reveille() : endors(); }; }
}
const prixVus = () => document.querySelectorAll('.repas button').forEach(b => b.classList.toggle('cher', REPAS[b.dataset.k][1] > save.etoiles));

/** Prend un repas ou un objet de toilette : le repas part du plateau quand le doigt monte. */
function prends(e, k) {
  if (outil && !outil.fait || (e.button || 0) > 0) return; wake(); const food = !!REPAS[k], el = e.currentTarget, x0 = e.clientX, y0 = e.clientY; outil = { k, food, x: x0, y: y0, on: false, fait: false, touch: e.pointerType !== 'mouse' }; const me = outil; if (!food) { tire(); try { el.setPointerCapture(e.pointerId); } catch { } }
  function tire() { me.on = true; if (!food) { el.classList.add('pris'); if (k === 'pommeau') boucle('douche', true); } else { play('pop'); try { el.setPointerCapture(e.pointerId); } catch { } } }
  el.onpointermove = e => { if (outil !== me) return; me.x = e.clientX; me.y = e.clientY; if (!me.on && food && y0 - e.clientY > 12 && y0 - e.clientY > Math.abs(e.clientX - x0)) tire(); };
  el.onpointerup = el.onpointercancel = e => { el.onpointermove = el.onpointerup = el.onpointercancel = null; el.classList.remove('pris'); boucle('douche', false); if (outil !== me) return; if (!me.on) { outil = null; return; } if (food) { me.fait = true; const p = main(me); if (e.type === 'pointerup' && Math.hypot(p[0] - X, p[1] - Y) < R * 1.25) donne(k, null, p); setTimeout(() => { if (outil === me) outil = null; }, 60); me.on = false; } else { outil = null; if (Math.hypot(e.clientX - x0, e.clientY - y0) < 12) dit(k === 'savon' ? `Fais glisser le savon sur ${save.nom}.` : `Fais glisser la douche sur ${save.nom}.`); } };
}
const main = o => [o.x - app.getBoundingClientRect().left, o.y - app.getBoundingClientRect().top - (o.touch ? 46 : 0)];

/* ---------- les soins ---------- */
function donne(k, b, from) {
  const [nom, prix, faim, joie, fx] = REPAS[k]; if (vol) return;
  if (save.faim > 96) { nu.shake = .6; play('non'); return dit(DIT('n’a plus faim.')); }
  if (prix > save.etoiles) { play('non'); return dit('Il te manque des étoiles. Les mini-jeux du salon en rapportent, et la rosée est offerte.'); }
  paie(-prix); if (!from) { const q = b.getBoundingClientRect(), a = app.getBoundingClientRect(); from = [q.x - a.x + q.width / 2, q.y - a.y + 30]; } vol = { k, x0: from[0], y0: from[1], t: 0, faim, joie, fx }; nu.want = [0, .6];
}
function avale(v) {
  vol = null; nu.ouvre = 0; nu.want = null; nu.chew = .85; play(v.k === 'rosee' ? 'gloup' : 'miam'); nu.push(0, .1, 0, .5); for (let i = 0; i < 9; i++) grain('miette', X + (Math.random() - .5) * R * .4, Y + R * .2, { c: { rosee: '#8fdcff', fraise: '#ee3a4f', carotte: '#ff8f2a', glace: '#ffb0cc', gateau: '#ff9cba' }[v.k] || '#ffd23f' });
  setTimeout(() => { nu.happy = 1.4; nu.bounce(.8); play('content'); gagne('faim', v.faim); if (v.joie) gagne('jeu', v.joie); xp(v.faim * .5); if (v.fx) { effet = { k: v.fx, t: v.fx === 'arc' ? 9 : 4.5 }; if (v.fx === 'orage') play('eclair'); if (v.fx === 'fete') fete(50); } }, 850);
}
/** Remplit un besoin et fait surgir le décor. */
function gagne(id, v) { save[id] = clamp(save[id] + v, 0, 100); jauges(); const i = BESOINS.indexOf(id); setTimeout(() => { if (leve(i)) for (let k = 0; k < 3; k++) note(k * 2 + Math.floor(save[id] / 34), .05 + k * .1); }, 380); persist(); }
function paie(v) { save.etoiles = Math.max(0, save.etoiles + v); bourse(); prixVus(); if (v > 0) { const b = $('bourse'); b.classList.remove('saute'); b.offsetWidth; b.classList.add('saute'); } }
const bourse = () => { $('bourse').querySelector('b').textContent = save.etoiles.toLocaleString('fr-FR'); };
function savonne(x, y) { if (mousse.length > 34) return; const a = (x - X) / R, b = (y - Y) / R; if (Math.hypot(a / 1.05, b / .85) > 1) return; if (mousse.some(m => Math.hypot(m.x - a, m.y - b) < .17)) return; mousse.push({ x: a, y: b, r: .1 + Math.random() * .1, t: 0, s: Math.random() * 6 }); play('mousse', { rate: 1 + Math.random() * .5 }); nu.push(a, b, 0, .12); nu.happy = .5; }
let proprete = 0;
function rince(x, y, dt) {
  for (let i = 0; i < 2; i++) grain('eau', x - R * .1 + (Math.random() - .5) * R * .5, y + 10, {}); const a = (x - X) / R, n = mousse.length; mousse = mousse.filter(m => { if (Math.abs(m.x - a) < .3 && y < Y + m.y * R + R * .3 && Math.random() < dt * 9) { save.bain = Math.min(100, save.bain + 3.2); proprete += 3.2; for (let k = 0; k < 3; k++) grain('bulle', X + m.x * R, Y + m.y * R, {}); play('goutte', { rate: 1 + Math.random() * .6 }); return false; } return true; });
  if (n !== mousse.length) { jauges(); leve(1); if (!mousse.length) { nu.happy = 1.6; nu.jolt(1.3); play('content'); xp(Math.min(20, proprete * .4)); proprete = 0; calmUntil = performance.now() + 4000; persist(); dit(save.bain > 95 ? DIT('est tout propre !') : 'Encore un peu de savon ?'); for (let k = 0; k < 14; k++) grain('eclat', X + (Math.random() - .5) * R * 2, Y + (Math.random() - .5) * R * 1.4, {}); } }
  else if (!mousse.length && dessus && performance.now() > calmUntil) { calmUntil = performance.now() + 6000; dit('Mets d’abord du savon.'); }
}
/** Au clavier : un coup de savon ou de douche sans glisser. */
function auto(k) { if (k === 'savon') for (let i = 0; i < 14; i++) savonne(X + (Math.random() - .5) * R * 1.6, Y + (Math.random() - .5) * R * 1.2); else for (let i = 0; i < 400 && mousse.length; i++) rince(X + (Math.random() - .5) * R * 2, Y - R, .05); }
function endors() { if (save.dodo > 92) { nu.shake = .6; play('non'); return dit(DIT('n’a pas sommeil.')); } save.dort = true; play('lampe'); play('baille', { after: .35 }); app.classList.add('dort'); nu.sleep = true; posePlateau(); dit('Bonne nuit, ' + save.nom + '. Tu peux fermer l’app, il continue de dormir.', 5000); boucle('musique', false); persist(); bulle(); }
function reveille(seul) { save.dort = false; app.classList.remove('dort'); nu.sleep = false; if (!seul) play('lampe'); play('content', { after: .25 }); nu.happy = 1.2; nu.bounce(1); posePlateau(); boucle('musique', true); if (seul) { dit(DIT('a bien dormi !')); xp(15); } leve(3); persist(); }

function xp(v) { save.xp += v; let up = false; while (save.xp >= palier(save.level)) { save.xp -= palier(save.level); save.level++; up = true; } carte(); if (up) { const don = 25 + 10 * save.level; paie(don); persist(); setTimeout(() => niveau(don), 700); } }
function carte() { $('nom').textContent = save.nom; $('level').textContent = `Niveau ${save.level}`; $('xp').style.setProperty('--x', save.xp / palier(save.level)); }
function niveau(don) {
  if (enJeu) return setTimeout(() => niveau(don), 600); const l = save.level, neuf = VESTIAIRE.filter(v => v[4] === l); mesure(); play('niveau'); nu.happy = 3; nu.bounce(1.4); fete(90); pops[r].forEach((p, i) => { p.style.transitionDelay = i * .05 + 's'; p.classList.add('leve'); });
  const f = $('fete'); f.querySelector('h2').textContent = `Niveau ${l} !`; f.querySelector('p').textContent = `Tu gagnes ${don} étoiles.${l < 11 ? ` ${save.nom} a grandi.` : ''}${neuf.length ? ' Au vestiaire :' : ''}`; $('nouveau').innerHTML = neuf.map(v => v[1] === 'teinte' ? boule(v[0]) : HABITS[v[0]]()).join(''); f.hidden = false; f.querySelector('button').onclick = () => { f.hidden = true; leve(r, false); };
}

/* ---------- humeur et jauges ---------- */
function jauges() { BESOINS.forEach((k, i) => { onglets[i].style.setProperty('--n', Math.round(8 + save[k] * .92)); onglets[i].classList.toggle('bas', save[k] < 22); onglets[i].setAttribute('aria-label', `${PIECES[i].nom}, ${{ faim: 'ventre', bain: 'propreté', jeu: 'joie', dodo: 'forme' }[k]} ${Math.round(save[k])} sur 100`); }); humeur(); bulle(); }
function humeur() { const m = nu.mood, moy = BESOINS.reduce((s, k) => s + save[k], 0) / 4, c = v => clamp(v, 0, 1); m.gris = c((48 - moy) / 34); m.sale = c((62 - save.bain) / 55); m.pale = c((38 - save.faim) / 38); m.dodo = c((38 - save.dodo) / 38); m.triste = c((42 - save.jeu) / 34); }
const ENVIE = { faim: 'fraise', bain: 'savon', jeu: 'etoile', dodo: 'ours' };
function bulle() { const k = [...BESOINS].sort((a, b) => save[a] - save[b])[0], b = $('bulle'), show = save.nom && !save.dort && save[k] < 40 && k !== PIECES[r].id && $('vestiaire').hidden; b.hidden = !show; if (show && b.dataset.k !== k) { b.dataset.k = k; b.innerHTML = ART[ENVIE[k]](); b.setAttribute('aria-label', { faim: 'Il a faim : aller à la cuisine', bain: 'Il est sale : aller au bain', jeu: 'Il s’ennuie : aller au salon', dodo: 'Il est fatigué : aller à la chambre' }[k]); b.onclick = () => { wake(); va(BESOINS.indexOf(k)); }; } }
const beau = () => !save.dort && BESOINS.every(k => save[k] >= 80);

/* ---------- caresses, glissement entre les pièces ---------- */
let doigt = null; const M = $('maison');
M.onpointerdown = e => { if (doigt || (e.button || 0) > 0 || !save.nom) return; wake(); const b = app.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, sur = Math.hypot((x - X) / 1.05, (y - Y) / .85) < R; doigt = { id: e.pointerId, x, y, lx: x, ly: y, sur, d: 0, t: performance.now(), pop: e.target.closest?.('.pop'), dx: 0 }; M.setPointerCapture(e.pointerId); if (sur && !save.dort) { nu.push((x - X) / R, (y - Y) / R, (X - x) / R * .8, (Y - y) / R * .8 + .25); } };
M.onpointermove = e => {
  if (!doigt || e.pointerId !== doigt.id) return; const b = app.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, dx = x - doigt.lx, dy = y - doigt.ly; doigt.lx = x; doigt.ly = y; doigt.d += Math.hypot(dx, dy);
  if (doigt.sur) { if (save.dort) return; nu.want = [clamp((x - X) / R, -1, 1), clamp((y - Y) / R, -1, 1)]; nu.push((x - X) / R, (y - Y) / R, dx / R * 1.5, dy / R * 1.5); doigt.c = (doigt.c || 0) + Math.hypot(dx, dy); if (doigt.c > R * 2.2 && Math.hypot(x - X, y - Y) < R * 1.1) { doigt.c = 0; nu.happy = 1; grain('coeur', x, y - 14, {}); note(Math.floor(Math.random() * 6)); if (Math.random() < .3) parle(); if (save.jeu < 85) { save.jeu += 1.5; xp(.7); jauges(); leve(2); } } }
  else if ($('vestiaire').hidden) { doigt.dx = x - doigt.x; if (Math.abs(doigt.dx) > 8) { $('pieces').classList.remove('glisse'); const edge = r === 0 && doigt.dx > 0 || r === 3 && doigt.dx < 0; $('pieces').style.transform = `translateX(calc(${-r * 25}% + ${edge ? doigt.dx * .25 : doigt.dx}px))`; } }
};
M.onpointerup = M.onpointercancel = e => {
  if (!doigt || e.pointerId !== doigt.id) return; const q = doigt; doigt = null; nu.want = null; if (q.sur) { if (q.d < 12) touche(q.x, q.y); return; }
  if (!$('vestiaire').hidden) return; if (Math.abs(q.dx) > 8) { const go = Math.abs(q.dx) > W * .18 || Math.abs(q.dx) / (performance.now() - q.t) > .45; const i = go ? r - Math.sign(q.dx) : r; if (i !== r && i >= 0 && i < 4) va(i); range(true); return; }
  if (q.pop) { q.pop.classList.remove('touche'); q.pop.offsetWidth; q.pop.classList.add('touche'); play('pop', { rate: .8 + Math.random() * .6 }); nu.want = [clamp((q.x - X) / W * 2, -1, 1), clamp((q.y - Y) / HM * 2, -1, 1)]; setTimeout(() => { if (!doigt) nu.want = null; }, 900); }
};
function touche(x, y) { if (save.dort) { nu.push(0, 0, .3, .2); play('ronfle'); return; } nu.jolt(1); play('boing', { rate: 1.1 }); parle(); if (y > Y + R * .1 && Math.abs(x - X) < R * .4) { nu.happy = 1; } else if (Math.random() < .4) { nu.wave = 1.2; } if (nu.mood.gris > .7) { play('eclair', { vol: .5 }); effet = { k: 'orage', t: .8 }; } }

/* ---------- grains : cœurs, gouttes, confettis ---------- */
const CONF = ['#ff5d7e', '#ffc83d', '#4e74ee', '#4fc27e', '#a583ff', '#fffaf0'];
function grain(k, x, y, o) { if (grains.length > 220 || calm.matches && k !== 'eau') return; const a = Math.random() * 6.3, v = 40 + Math.random() * 120; grains.push({ k, x, y, vx: k === 'eau' ? 0 : Math.cos(a) * v, vy: { coeur: -90, bulle: -50 - Math.random() * 60, miette: -120 - Math.random() * 80, eau: 420, confetti: -200 - Math.random() * 360, eclat: 0, pluie: 260, flocon: 40, zzz: -34 }[k] ?? 0, r: 5 + Math.random() * 6, a, w: (Math.random() - .5) * 9, t: 1, d: { coeur: .9, eau: 1.6, confetti: .38, eclat: 1.5, pluie: 1.4, flocon: .45, zzz: .4 }[k] || 1.1, c: '#fff', ...o }); if (k !== 'confetti' && k !== 'miette' && k !== 'bulle') grains.at(-1).vx *= k === 'zzz' ? 0 : .2; }
const fete = n => { for (let i = 0; i < n; i++) grain('confetti', X + (Math.random() - .5) * R * 2, Y - R * .4, { c: hasard(CONF), vx: (Math.random() - .5) * 520 }); };
const star4 = (x, y, r) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, l = i % 2 ? r * .3 : r; g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } g.fill(); };
function dessineGrains(dt) {
  grains = grains.filter(q => (q.t -= dt * q.d) > 0 && q.y < HM + 20);
  for (const q of grains) {
    if (q.k === 'miette' || q.k === 'confetti') q.vy += (q.k === 'confetti' ? 330 : 500) * dt; if (q.k === 'confetti') { q.vx *= 1 - dt; q.vy = Math.min(q.vy, 170); } q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.w * dt; g.globalAlpha = Math.min(1, q.t * 3); g.fillStyle = q.c;
    if (q.k === 'coeur' && im.coeur) { const s = q.r * 3.4; g.drawImage(im.coeur, q.x - s / 2 + Math.sin(q.t * 9) * 6, q.y - s / 2, s, s * .9); }
    else if (q.k === 'eau' || q.k === 'pluie') { g.strokeStyle = '#8fdcff'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x, q.y + 11); g.stroke(); if (q.k === 'pluie' && q.y > HM * .84) q.t = 0; }
    else if (q.k === 'bulle') { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y, q.r * .8, 0, 7); g.stroke(); }
    else if (q.k === 'confetti') { g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.scale(1, Math.cos(q.a * 1.7)); g.fillRect(-q.r, -q.r * .6, q.r * 2, q.r * 1.2); g.restore(); }
    else if (q.k === 'zzz') { g.font = `${Math.round(R * (.2 + (1 - q.t) * .2))}px Modak`; g.fillStyle = '#cfc2ff'; g.fillText('z', q.x + Math.sin(q.t * 7) * 9, q.y); }
    else if (q.k === 'eclat') { g.fillStyle = '#fff1b8'; star4(q.x, q.y, q.r * 1.5 * Math.sin(q.t * 3.1)); }
    else { g.beginPath(); g.arc(q.x + (q.k === 'flocon' ? Math.sin(q.t * 9) * 8 : 0), q.y, q.r * .55, 0, 7); g.fill(); }
  } g.globalAlpha = 1;
}
const ARC = ['#ff5d6c', '#ff9d2e', '#ffd84d', '#4fc27e', '#4ea3f5', '#a06be8']; let arc = 0, foudre = 0;
function arcEnCiel(a, x, y, rad, w) { g.globalAlpha = Math.min(1, a) * .95; g.lineWidth = w; ARC.forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(x, y, rad - i * w * .96, Math.PI, Math.PI * (1 + Math.min(1, a)), false); g.stroke(); }); g.globalAlpha = 1; }

/* ---------- la boucle ---------- */
let last = 0, tic = 0, tac = 0, raf = 0;
function cadre(now) {
  raf = requestAnimationFrame(cadre); const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (enJeu) return;
  if (save.nom) { passe(dt); if ((tic += dt) > 1) { tic = 0; jauges(); if (save.dort) { leve(3); if (save.dodo >= 100) reveille(true); } } if ((tac += dt) > 20) { tac = 0; for (let i = 0; i < 4; i++) leve(i, false); persist(); heure(); } }
  nu.update(dt); hop = Math.max(0, hop - dt * 2); const m = nu.mood, jump = Math.sin(hop * Math.PI) * R * .8, float = save.dort ? 0 : Math.sin(now / 900) * R * .035, x = X, y = Y - jump + float; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, HM);
  if (effet && (effet.t -= dt) < 0) effet = null; arc += ((beau() || effet?.k === 'arc' ? 1 : 0) - arc) * (1 - Math.exp(-dt * 2.2)); if (arc > .02) arcEnCiel(arc, x, Y + R * .35, R * 1.52, R * .085);
  g.fillStyle = 'rgba(27,16,64,.22)'; g.beginPath(); g.ellipse(x, Y + R * .8, R * (.86 - jump / R * .25), R * .15, 0, 0, 7); g.fill();
  // La météo de son humeur
  if (!save.dort && m.triste > .45 && Math.random() < dt * 60 * m.triste) grain('pluie', x + (Math.random() - .5) * R * 1.3, y + R * .5, {}); if (effet?.k === 'neige' && Math.random() < dt * 22) grain('flocon', x + (Math.random() - .5) * R * 2.4, y - R * .9, {});
  if (save.dort && Math.random() < dt * .8) grain('zzz', x + R * .55, y - R * .5, {}); if ((m.gris > .72 && !save.dort && Math.random() < dt * .16) || effet?.k === 'orage' && Math.random() < dt * 5) { foudre = .28; if (m.gris > .72 && !effet) play('eclair', { vol: .35 }); }
  if (foudre > 0) { foudre -= dt; g.fillStyle = '#ffe24d'; for (const s of [-1, 1]) { g.save(); g.translate(x + s * R * .62, y + R * .52); g.scale(s * R / 100, R / 100); g.beginPath(); g.moveTo(6, 0); g.lineTo(-18, 34); g.lineTo(-2, 34); g.lineTo(-14, 68); g.lineTo(18, 24); g.lineTo(3, 24); g.lineTo(16, 0); g.fill(); g.restore(); } }
  // Le repas s'approche : il ouvre la bouche
  dessus = false; nu.ouvre = 0; let p = null; if (outil?.on) { p = main(outil); dessus = Math.hypot(p[0] - X, p[1] - Y) < R * 1.2; nu.want = [clamp((p[0] - X) / R, -1, 1), clamp((p[1] - Y) / R, -1, 1)]; if (outil.food) nu.ouvre = clamp(1.6 - Math.hypot(p[0] - X, p[1] - Y) / R, 0, 1); outil.vu = true; } else if (nu.want && !doigt && !vol && outil === null && nu.outil) nu.want = null; nu.outil = !!outil?.on;
  nu.draw(g, x, y, R, D, { tilt: hop * sens * .25 * Math.sin(hop * Math.PI) });
  for (const q of mousse) { q.t = Math.min(1, q.t + dt * 5); const s = q.r * R * q.t, a = x + q.x * R, b = y + q.y * R + Math.sin(now / 500 + q.s) * 1.5; g.fillStyle = '#cfe6ff'; g.beginPath(); g.arc(a + s * .1, b + s * .12, s, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(a - s * .06, b - s * .06, s * .86, 0, 7); g.fill(); g.fillStyle = '#ffd0ea'; g.beginPath(); g.arc(a + s * .3, b + s * .3, s * .22, 0, 7); g.fill(); }
  if (vol) { vol.t += dt * 2.3; const t = Math.min(1, vol.t), s = R * .62 * (1 - t * .35), a = vol.x0 + (X - vol.x0) * t, b = vol.y0 + (Y + R * .2 - vol.y0) * t - Math.sin(t * Math.PI) * R * .8; nu.ouvre = Math.min(1, t * 1.6); if (im[vol.k]) g.drawImage(im[vol.k], a - s / 2, b - s / 2, s, s); if (vol.t >= 1) avale(vol); }
  dessineGrains(dt);
  if (p) { if (!outil.food) { if (outil.k === 'savon') savonne(p[0], p[1]); else rince(p[0], p[1], dt); } const i = im[outil.k]; if (i) { const s = outil.food ? 72 : 88; g.save(); g.translate(p[0], p[1] - (outil.k === 'pommeau' ? 16 : 0)); g.rotate(outil.k === 'savon' ? Math.sin(now / 90) * .12 : 0); g.drawImage(i, -s / 2, -s / 2, s, s * i.height / i.width); g.restore(); } }
}

/* ---------- le vestiaire ---------- */
const RAYONS = [['tete', 'Tête'], ['yeux', 'Visage'], ['cou', 'Cou'], ['teinte', 'Couleur']]; let rayon = 'tete';
const boule = k => { const t = TEINTES[k]; return `<span class="boule" style="background:radial-gradient(circle at 34% 28%,${t[0]} 12%,${t[1]} 52%,${t[2]})"></span>`; };
function habille() { const p = { ...save.porte }; let t = save.teinte; if (essai) essai[1] === 'teinte' ? t = essai[0] : p[essai[1]] = essai[0]; nu.wear = {}; for (const k in p) if (p[k] && HABITS[p[k]]) { nu.wear[k] = p[k]; if (!nu.img[p[k]]) sprite(p[k], 380).then(c => { nu.img[p[k]] = c; }); } nu.tint = TEINTES[t] ? t : 'neige'; }
function cintres(keep) {
  const box = $('cintres'), y = box.scrollTop, list = VESTIAIRE.filter(v => v[1] === rayon || rayon === 'cou' && v[1] === 'dos'); if (rayon === 'teinte') list.unshift(['neige', 'teinte', 'Neige', 0, 1]);
  $('rayons').innerHTML = RAYONS.map(([k, n]) => `<button class="${k === rayon ? 'actif' : ''}" data-k="${k}">${n}</button>`).join(''); $('rayons').querySelectorAll('button').forEach(b => { b.onclick = () => { rayon = b.dataset.k; essai = null; habille(); cintres(); play('pop'); }; });
  box.innerHTML = list.map(v => { const mine = v[3] === 0 || save.a.includes(v[0]), on = v[1] === 'teinte' ? save.teinte === v[0] : save.porte[v[1]] === v[0], loin = !mine && save.level < v[4]; return `<button data-k="${v[0]}" class="${on ? 'mis ' : ''}${loin ? 'loin ' : ''}${essai?.[0] === v[0] ? 'essai' : ''}" aria-label="${v[2]}">${v[1] === 'teinte' ? boule(v[0]) : HABITS[v[0]]()}${on ? '<span>Porté</span>' : mine ? '<span>À toi</span>' : loin ? `<span>Niveau ${v[4]}</span>` : `<span class="prix">${v[3]}</span>`}</button>`; }).join(''); if (keep) box.scrollTop = y;
  box.querySelectorAll('button').forEach(b => { b.onclick = () => choisit(list.find(v => v[0] === b.dataset.k)); }); const a = $('achat'); a.hidden = !essai; if (essai) { const loin = save.level < essai[4], cher = save.etoiles < essai[3]; a.textContent = loin ? `Au niveau ${essai[4]}` : cher ? `Il manque ${essai[3] - save.etoiles} étoiles` : `Acheter pour ${essai[3]} étoiles`; a.disabled = loin || cher; a.style.opacity = a.disabled ? .55 : 1; }
}
function choisit(v) { const mine = v[3] === 0 || save.a.includes(v[0]); play('tissu'); nu.bounce(.7); if (!mine) essai = essai?.[0] === v[0] ? null : v; else { essai = null; if (v[1] === 'teinte') save.teinte = v[0]; else save.porte[v[1]] = save.porte[v[1]] === v[0] ? '' : v[0]; persist(); } habille(); cintres(true); }
$('achat').onclick = () => { const v = essai; if (!v || save.etoiles < v[3] || save.level < v[4]) return; paie(-v[3]); save.a.push(v[0]); if (v[1] === 'teinte') save.teinte = v[0]; else save.porte[v[1]] = v[0]; essai = null; play('caisse'); play('content', { after: .3 }); nu.happy = 1.6; nu.jolt(1.2); fete(24); gagne('jeu', 4); xp(10); habille(); cintres(true); persist(); };
$('ouvre-vestiaire').onclick = () => { wake(); if (save.dort) return dit('Chut, ' + save.nom + ' dort.'); $('vestiaire').hidden = false; $('maison').style.transform = `translateY(${-haut}px)`; $('ouvre-vestiaire').hidden = true; dit(''); cintres(); bulle(); play('tissu'); };
const fermeVestiaire = () => { essai = null; habille(); $('vestiaire').hidden = true; $('maison').style.transform = ''; $('ouvre-vestiaire').hidden = false; bulle(); }; $('ferme-vestiaire').onclick = () => { wake(); fermeVestiaire(); };

/* ---------- les mini-jeux ---------- */
function joue(k) {
  if (save.dodo < 10) { play('baille'); return dit(DIT('est trop fatigué pour jouer. Au lit !')); } enJeu = true; dit(''); nu.sleep = false; nu.want = null; mousse = [];
  lance(k, { nu, best: save.best[k], fin(score, gain) { const rec = score > save.best[k]; if (rec) save.best[k] = score; paie(gain); save.jeu = Math.min(100, save.jeu + clamp(8 + gain * .8, 8, 36)); save.dodo = Math.max(0, save.dodo - 5); save.bain = Math.max(0, save.bain - 4); save.faim = Math.max(0, save.faim - 3); xp(5 + gain * .7); persist(); return rec; }, peut: () => save.dodo >= 10, quitte() { enJeu = false; nu.mood = { ...nu.mood }; nu.teint = null; nu.puff = 0; nu.want = null; humeur(); layout(); posePlateau(); jauges(); setTimeout(() => leve(2, true, .09), 250); nu.happy = 1.2; } });
}

/* ---------- réglages, départ ---------- */
const box = $('reglages'); let sur = 0;
$('ouvre-reglages').onclick = () => { wake(); sur = 0; $('efface').textContent = 'Tout effacer et recommencer'; $('renomme').value = save.nom; box.showModal(); $('ferme').focus({ preventScroll: true }); }; $('ferme').onclick = () => box.close(); box.onclick = e => { if (e.target === box) box.close(); };
$('son').checked = save.sound; $('musique').checked = save.music; enable(save.sound, save.music); for (const [id, k] of [['son', 'sound'], ['musique', 'music']]) $(id).onchange = e => { save[k] = e.target.checked; enable(save.sound, save.music); persist(); wake(); };
$('renomme').onchange = e => { const v = e.target.value.trim(); if (v) { save.nom = v.slice(0, 12); carte(); persist(); } e.target.value = save.nom; };
$('efface').onclick = () => { if (!sur++) { $('efface').textContent = 'Toucher encore pour tout effacer'; return; } wipe(); box.close(); depart(); };
$('bienvenue').addEventListener('cancel', e => e.preventDefault());
$('bienvenue').querySelector('form').onsubmit = () => { save.nom = $('prenom').value.trim().slice(0, 12) || 'Nimbo'; save.at = Date.now(); wake(); persist(); setTimeout(() => { arrive(); play('content'); }, 60); };
function depart() { layout(); habille(); bourse(); carte(); if (!save.nom) { r = 2; va(2, true); posePlateau(); $('prenom').value = 'Nimbo'; $('bienvenue').showModal(); $('prenom').blur(); const c = $('bienvenue').querySelector('canvas'), q = c.getContext('2d'), n = new Nuage(); let t = performance.now(); n.wave = 2; (function f(now) { if (!$('bienvenue').open) return; n.update(Math.min(.05, (now - t) / 1000)); t = now; if (n.wave <= 0 && Math.random() < .004) n.wave = 1.6; q.clearRect(0, 0, 480, 400); n.draw(q, 240, 215, 168, 1); requestAnimationFrame(f); })(t); return; } arrive(); }
function arrive() {
  const h = rattrape(), jour = new Date().toLocaleDateString('fr-CA'); if (save.dort) r = 3; app.classList.toggle('dort', save.dort); nu.sleep = save.dort; bourse(); carte(); habille(); va(r, true); posePlateau(); boucle('musique', !save.dort); hop = 1; nu.wave = 1.5; for (let i = 0; i < 4; i++) if (i !== r) leve(i, false);
  if (save.cadeau !== jour) { const first = !save.cadeau; save.cadeau = jour; if (!first) { paie(25); dit(`Cadeau du jour : 25 étoiles. ${save.nom} t’attendait.`, 5000); } else dit(DIT('a un petit creux. Touche sa bulle.'), 7000); persist(); } else if (h > 3 && !save.dort) dit('Te revoilà ! ' + DIT('t’attendait.'));
}
for (const t of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (!e.target.closest('dialog,.repas,#cintres') || outil?.on) e.preventDefault(); }, { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (save.nom) { save.at = Date.now(); persist(); } sleep(); cancelAnimationFrame(raf); } else { if (save.sound || save.music) wake(); if (save.nom && !enJeu) { const was = save.dort; rattrape(); if (was && !save.dort) reveille(true); jauges(); for (let i = 0; i < 4; i++) leve(i, false); heure(); } last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(cadre); } });
addEventListener('pagehide', () => { if (save.nom) persist(); });
addEventListener('keydown', e => { if (enJeu || document.querySelector('dialog[open]')) return; if (e.key === 'ArrowRight') va(r + 1); else if (e.key === 'ArrowLeft') va(r - 1); else if (e.key === 'Escape' && !$('vestiaire').hidden) fermeVestiaire(); });
let sized; new ResizeObserver(() => { clearTimeout(sized); sized = setTimeout(layout, 60); }).observe(app);
for (const k of [...Object.keys(REPAS), 'savon', 'pommeau', 'coeur']) sprite(k, 200).then(c => { im[k] = c; });
document.fonts?.load('20px Modak'); load(); depart(); raf = requestAnimationFrame(cadre);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
