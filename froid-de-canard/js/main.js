import { nouveau, avance, guide, part, rentre, enregistre, absence, total, place, outil, ouvert, reste, foyers } from './sim.js';
import { RES, NOMS, OUTILS, SITES, OISEAUX, ETAPES, ZONES, FEU_MAX, OBJETS } from './data.js';
import { zoneDe, carteExped } from './carte.js';
import { createView } from './vue.js';
import { save, persist, wipe } from './save.js';
import { play, wake, sleep, music } from './audio.js';

const $ = id => document.getElementById(id), fmt = n => Math.floor(n).toLocaleString('fr-FR'), text = (e, t) => { if (e.textContent !== t) e.textContent = t; }, buzz = p => { if (save.vibe) navigator.vibrate?.(p); };
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(k => k != null)); return e; };
const DESSINS = {
  bois: '<path d="M4 8h13v8H4z" fill="#a8683c"/><ellipse cx="17.500" cy="12" rx="2.800" ry="4" fill="#efc489"/><ellipse cx="17.500" cy="12" rx="1.200" ry="1.900" fill="#c98a4c"/><path d="M6 10.500h7M7 13.500h6" stroke="#7c4527" stroke-width="1.200"/>',
  laine: '<circle cx="12" cy="12" r="8" fill="#f4708f"/><path d="M5 9c5-3 10-2 14 2M4.500 13c5-3 10-1 14 2.500M7 17.500c2-6 6-11 10-12" stroke="#ffd0da" stroke-width="1.500" fill="none"/>',
  ferraille: '<path d="M12 3l7.800 4.500v9L12 21l-7.800-4.500v-9Z" fill="#8a96a6"/><circle cx="12" cy="12" r="3.900" fill="#1b2450"/>', givre: '<path d="M12 2l5 8-5 12-5-12Z" fill="#4fbdee"/><path d="M12 2v20L7 10Z" fill="#bfeaff"/>',
  charbon: '<path d="M4 14l3-7 7-3 6 6-1 8-8 3Z" fill="#33343f"/><path d="M7 7l5 5 8-2M12 12l-1 9" stroke="#6c7088" stroke-width="1.400" fill="none"/>', cuivre: '<path d="M6 8h12l3 9H3Z" fill="#e0682a"/><path d="M6 8h12l1 3H5Z" fill="#ffae7a"/>',
  rouage: '<path d="M10.500 2h3l.5 2.700 2 .8 2.300-1.500 2.100 2.100L18.900 8.400l.8 2 2.700.5v3l-2.700.5-.8 2 1.500 2.300-2.100 2.100-2.300-1.500-2 .8-.5 2.700h-3l-.5-2.700-2-.8-2.300 1.500-2.100-2.100 1.500-2.300-.8-2-2.700-.5v-3l2.700-.5.8-2L3.600 6.100 5.700 4 8 5.500l2-.8Z" fill="#eaa414"/><circle cx="12" cy="12.200" r="3.500" fill="#1b2450"/>',
};
const icone = r => { const s = el('span'); s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${DESSINS[r]}</svg>`; return s.firstChild; }, prix = (r, n, cls = '') => { const e = el('span', 'r ' + cls, icone(r), String(n)); e.setAttribute('aria-label', `${n} ${NOMS[r]}`); return e; };

let view, G, screen = 'menu', last = 0, tick = 0, sauve = 0, zone = -1, froid = false, geste = 0;
try { view = createView($('game')); } catch (e) { console.error(e); document.body.dataset.screen = 'fatal'; $('fatal').hidden = false; throw e; }
const go = s => { screen = s; document.body.dataset.screen = s; manche.fin(); if (s === 'menu' || s === 'settings') music('menu'); if (s === 'paused' || s === 'exped') music('pause'); if (s === 'fin') music('fin'); };
const garde = () => { save.partie = enregistre(G); save.level = G.etape + 1; save.vu = Date.now(); if (!save.light) save.ratio = view.ratio; persist(); };

/* ---------- messages ---------- */
const file = []; let affiche = 0;
function toast(t, cls = '', sub, vite) { if (vite && affiche > 0) return; if (file.length > 3) file.shift(); file.push([t, cls, sub]); }
function messages(dt) { affiche -= dt; if (affiche > 0 || !file.length) return; const [t, cls, sub] = file.shift(); $('toast').replaceChildren(el('span', cls, t, sub ? el('small', '', sub) : null)); affiche = file.length ? 1.700 : 2.600; }
const liste = b => RES.filter(r => b[r] > 0).map(r => `${fmt(b[r])} ${NOMS[r].replace(/^(du|de la|des) /, '')}`).join(', ');

/* ---------- événements du jeu ---------- */
const TAPE = { cristal: 'glace', grandcristal: 'glace', murglace: 'glace', glacon: 'glace', grille: 'glace', charbon: 'pierre', cuivre: 'pierre', eboulis: 'pierre', auto: 'metal', velo: 'metal', poele: 'metal', wagonnet: 'metal', fauteuil: 'tissu', valise: 'tissu' }, CASSE = { glace: 'casseglace', pierre: 'cassepierre', metal: 'cassemetal', tissu: 'tissu', bois: 'cassebois' };
let gamme = 0, gammeT = 0;
function bati(e) {
  const n = e.n, S = SITES[e.site], T = { chaudiere: n === 1 ? ['La chaudière ronronne', 'Reste près d’elle pour te réchauffer'] : ['La chaleur gagne du terrain'], etabli: n === 1 ? ['Établi monté'] : [OUTILS[n].nom, 'Il casse plus dur et plus vite'], consigne: [`Sac agrandi : ${place(G)} places`], couture: [n === 1 ? 'Un manteau tout chaud' : 'Un manteau encore plus chaud', 'Le froid pique moins fort'], marrons: [n === 1 ? 'Le lance-marrons est prêt' : 'Des marrons plus brûlants', n === 1 ? 'Il tire tout seul sur les créatures' : null], buffet: ['La soupe est servie', 'Passe au buffet avant de partir au froid'], draisine: ['La draisine roule', 'Arrête-toi sur sa dalle pour partir'], loco: ['La locomotive reprend vie', `${n} réparation${n > 1 ? 's' : ''} sur 4`] }[e.site] || ['Brasero allumé', 'Les créatures fondent près du feu'];
  toast(T[0], 'bien', T[1]); play(S.camp || e.site === 'chaudiere' ? 'feu' : 'bati'); if (S.camp || e.site === 'chaudiere') play('surgit'); setTimeout(() => play('coin'), 350); buzz([20, 40, 20]); garde();
}
function events() {
  for (const e of G.fx) {
    view.fx(e, G); const k = e.k, dx = e.o ? e.o.x - G.x : e.x !== undefined ? e.x - G.x : 0;
    if (k === 'tape') play(TAPE[e.o.k] || 'bois', dx); if (k === 'casse') { play(e.o.k === 'coffre' ? 'coffre' : CASSE[TAPE[e.o.k] || 'bois'], dx); buzz(OBJETS[e.o.k].r > 1 ? [30, 30, 50] : 12); }
    if (k === 'prend') { gamme = Math.min(9, gamme + 1); gammeT = 1.200; play('prend', 0, 2 ** ([0, 2, 5, 7, 9, 12, 14, 17, 19, 21][gamme] / 12) * .8); } if (k === 'range' || k === 'verse') play('verse', 0, k === 'verse' ? 1.150 : .9); if (k === 'charge') play('charge');
    if (k === 'dur') { play('tinte'); const n = OUTILS.findIndex((o, i) => i >= e.o.t); toast('Trop dur pour cet outil', 'mal', `Il faut : ${OUTILS[n].nom.toLowerCase()}`, true); } if (k === 'tinte') play('tinte', dx);
    if (k === 'plein') toast('Sac plein', 'mal', 'Rentre à la gare pour le vider', true); if (k === 'touche') play('touche', dx); if (k === 'fond') play('fond', e.b.x - G.x); if (k === 'marron') play('marron'); if (k === 'dard') play('dard', dx); if (k === 'boum') { play('boum', dx, e.gros ? 1 : 1.300); if (e.gros) buzz(60); }
    if (k === 'aie') { play('aie'); buzz(40); $('j-vie').animate?.([{ transform: 'scale(1.150)' }, { transform: 'none' }], 250); } if (k === 'tombe') { play('tombe'); buzz(200); setTimeout(() => $('noir').classList.add('on'), 1300); manche.fin(); }
    if (k === 'reveil') { $('noir').classList.remove('on'); toast(e.par === 'froid' ? 'Tu t’es endormi de froid' : 'Tu es tombé dans la neige', 'mal', e.perdu ? 'La moitié du sac est restée là-bas' : 'Te revoilà au chaud'); garde(); }
    if (k === 'bati') bati(e); if (k === 'manque') { const m = reste(G, e.site), o = RES.filter(r => m[r] > G.stock[r]); if (o.length) { play('non'); toast(`Il manque ${o.map(r => NOMS[r]).join(' et ')}`, '', null, true); } }
    if (k === 'voie') { toast('Le passage est ouvert', 'bien'); garde(); } if (k === 'sauve') { play('sauve'); buzz([30, 40, 30, 40, 60]); toast(OISEAUX[e.id].nom, 'bien', 'est délivré et te suit jusqu’à la gare'.replace('délivré', e.id === 'pic' || e.id === 'gustave' ? 'délivré' : 'délivrée')); garde(); } if (k === 'logis') { toast(OISEAUX[e.id].nom, '', OISEAUX[e.id].mot); play('coin'); }
    if (k === 'etape') { play('etape'); $('but').classList.remove('neuf'); void $('but').offsetWidth; $('but').classList.add('neuf'); garde(); } if (k === 'soupe') { play('soupe'); toast('Bonne soupe !', 'bien', 'Le froid pique deux fois moins fort'); }
    if (k === 'eteint') { toast('La chaudière s’éteint', 'mal', 'Rapporte-lui du bois'); play('non'); } if (k === 'alerte') { play('alerte'); toast('Le blizzard arrive', 'mal', 'Mets-toi au chaud'); } if (k === 'blizzard') play('blizzard'); if (k === 'calme') toast('Le ciel se calme');
    if (k === 'general') { play('general'); toast('Le Général Hiver', 'mal', 'Quitte les cercles rouges avant qu’il retombe'); } if (k === 'victoire') { play('victoire'); buzz([50, 50, 50, 50, 200]); toast('Le Général Hiver a fondu', 'bien', 'Il est temps de réparer la locomotive'); garde(); } if (k === 'fuite') toast('Le Général garde son fort', '', 'Reviens quand tu seras prêt');
    if (k === 'draisine') expedition(); if (k === 'arrive') { toast(e.nom, 'zone'); toast('Trouve les coffres dorés', '', 'Puis reviens à la draisine'); } if (k === 'retour') { play('draisine'); const b = liste(e.butin); toast('De retour à la gare', 'bien', b || null); garde(); }
    if (k === 'depart') depart();
  } G.fx.length = 0;
}

/* ---------- expéditions et départ ---------- */
const fondu = f => { $('noir').classList.add('on'); setTimeout(() => { f(); $('noir').classList.remove('on'); }, 600); };
function expedition() { const n = G.exped + 1, M = carteExped(n), o = {}; for (const b of M.objets) for (const r in OBJETS[b.k].d) o[r] = (o[r] || 0) + OBJETS[b.k].d[r]; G.dalle = -4; text($('exped-nom'), M.titre); const tri = RES.filter(r => o[r]).sort((a, b) => (b === 'rouage') - (a === 'rouage') || o[b] - o[a]).slice(0, 4); $('exped-texte').replaceChildren(`Expédition ${n}. On y trouve `, ...tri.map(r => el('span', 'r', icone(r), NOMS[r].replace(/^(du|de la|des) /, '')))); go('exped'); }
$('exped-go').onclick = () => { if (screen !== 'exped') return; play('draisine'); garde(); go('hud'); screen = 'fondu'; fondu(() => { part(G); events(); screen = 'hud'; affiche = 0; }); };
$('exped-no').onclick = () => { go('hud'); };
function depart() { document.body.classList.add('depart'); play('train'); garde(); manche.fin(); music('fin'); toast('En voiture !', 'zone'); for (let i = 0; i < 16; i++) setTimeout(() => play('vapeur', 0, 1 + i * .02), 1700 + 420 * i - i * i * 9); setTimeout(() => play('train'), 5200); } function arrivee() { text($('fin-temps'), duree(G.temps)); text($('fin-casse'), fmt(G.stats.casse)); text($('fin-betes'), fmt(G.stats.betes)); go('fin'); play('victoire'); }
const duree = s => s < 3600 ? `${Math.max(1, Math.round(s / 60))} min` : `${Math.floor(s / 3600)} h ${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}`;
$('fin-go').onclick = () => fondu(() => { document.body.classList.remove('depart'); G.phase = 'jeu'; rentre(G); G.x = .6; G.z = 2.500; avance(G, .016); events(); garde(); go('hud'); });

/* ---------- affichage tête haute ---------- */
const lignes = {}; for (const r of RES) { const n = el('span'), li = el('li', '', icone(r), n); li.hidden = true; lignes[r] = { li, n }; } const cap = el('span'), capLi = el('li', 'place'); capLi.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8V6a5 5 0 0 1 10 0v2h1a3 3 0 0 1 3 3v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a3 3 0 0 1 3-3Zm2.500 0h5V6a2.500 2.500 0 0 0-5 0Z" fill="#ffc53a"/></svg>'; capLi.append(cap); $('sac').append(capLi, ...RES.map(r => lignes[r].li));
const jauge = (id, v, bas) => { const e = $(id); e.querySelector('em').style.transform = `scaleX(${Math.max(0, Math.min(1, v)).toFixed(3)})`; e.classList.toggle('bas', !!bas); };
let cleBut = '';
function hud() {
  const gare = G.M.nom === 'gare', q = gare ? zoneDe(G.M, G.x, G.z) : 9, chez = q === 0, E = ETAPES[G.etape], g = view.V.vise;
  text($('but-texte'), gare ? E.txt : total(G.sac) >= place(G) || !G.objs.some(o => o.k === 'coffre' && o.mort <= 0) ? 'Reviens à la draisine' : 'Ouvre les coffres dorés');
  let m = null; if (gare && E.site && ouvert(G, E.site)) { m = {}; const c = reste(G, E.site); for (const r in c) { const k = Math.ceil(c[r] - G.stock[r] - G.sac[r]); if (k > 0) m[r] = k; } } const cle = JSON.stringify(m); if (cle !== cleBut) { cleBut = cle; $('but-manque').replaceChildren(...(m && Object.keys(m).length ? Object.keys(m).map(r => prix(r, m[r])) : [])); }
  jauge('j-chaud', G.chaud / 100, G.chaud < 32 && !G.abri); $('j-vie').hidden = G.vie > 99.500; jauge('j-vie', G.vie / 100, G.vie < 35); const n = G.sites.chaudiere.n; $('j-feu').hidden = !n || !gare || (!chez && G.feu > 40); if (n) jauge('j-feu', G.feu / FEU_MAX[n], G.feu < 20);
  $('givre').style.opacity = Math.max(0, Math.min(1, (45 - G.chaud) / 45)).toFixed(2);
  const B = chez ? G.stock : G.sac, t = total(G.sac), p = place(G); capLi.hidden = chez && !t; text(cap, `${t}/${p}`); capLi.classList.toggle('plein', t >= p); for (const r of RES) { const v = chez ? G.stock[r] + G.sac[r] : G.sac[r], L = lignes[r]; L.li.hidden = v < 1; text(L.n, fmt(v)); }
  const b = G.boss; $('boss').hidden = !b; if (b) $('boss').querySelector('em').style.transform = `scaleX(${b.hp / b.max})`;
  if (q !== zone) { if (zone >= 0 && gare && q && q < 9) toast(ZONES[q].nom, 'zone'); zone = q; } music(b ? 'general' : G.abri ? 'gare' : G.chaud < 30 ? 'froid' : 'dehors');
}
const etiq = {}; function etiquettes() {
  const haut = $('sac').getBoundingClientRect().bottom + 6;
  for (const k in SITES) {
    const S = SITES[k], s = G.sites[k], o = G.M.nom === 'gare' && ouvert(G, k), d = Math.hypot(S.x - G.x, S.z - G.z), sert = G.M.nom === 'gare' && (k === 'draisine' && s.n > 0 || k === 'loco' && s.n === 4 && !G.parti); let e = etiq[k]; const chauffe = k === 'chaudiere' && !o && s.n > 0 && G.M.nom === 'gare' && G.feu < FEU_MAX[s.n] * .7, on = (o || sert || chauffe) && d < (ETAPES[G.etape].site === k ? 9 : 4.600);
    if (!on) { if (e) e.hidden = true; continue; } if (!e) { e = etiq[k] = el('div', 'etiq', el('b'), el('span')); $('etiquettes').append(e); } e.hidden = false; const p = view.ecran(S.x, S.camp ? 1.500 : k === 'loco' || k === 'chaudiere' || k === 'draisine' ? 0 : 2.600, k === 'loco' || k === 'chaudiere' || k === 'draisine' ? S.z - 1.500 : S.z - .8), w = view.V.w, W = e.offsetWidth / 2 + 6; e.style.transform = `translate(${Math.max(W, Math.min(w - W, p.x)).toFixed(1)}px,${Math.max(haut + e.offsetHeight, p.y).toFixed(1)}px) translate(-50%,-100%)`;
    text(e.firstChild, o ? k === 'etabli' && s.n ? OUTILS[s.n + 1].nom : S.nom + (s.n ? ` ${s.n + 1}` : '') : chauffe ? 'Remettre du bois' : k === 'loco' ? 'En voiture !' : 'Partir en expédition'); e.classList.toggle('pres', d < 1.300); const c = o ? reste(G, k) : {}, cle = Object.entries(c).map(([r, n]) => r + Math.ceil(n) + (G.stock[r] + G.sac[r] < n)).join(); if (e.cle !== cle) { e.cle = cle; e.lastChild.replaceChildren(...Object.keys(c).map(r => prix(r, Math.ceil(c[r]), G.stock[r] + G.sac[r] < c[r] ? 'non' : ''))); }
  }
}

/* ---------- le manche apparaît sous le doigt ---------- */
const manche = { id: null, x: 0, y: 0, jx: 0, jz: 0, fin() { this.id = null; this.jx = this.jz = 0; $('manche').classList.remove('on'); }, bouge(x, y) { const R = 46; let dx = x - this.x, dy = y - this.y; const l = Math.hypot(dx, dy); if (l > R * 1.500) { this.x += dx * (1 - R * 1.500 / l); this.y += dy * (1 - R * 1.500 / l); dx = x - this.x; dy = y - this.y; } const k = Math.min(1, l / R), n = Math.hypot(dx, dy) || 1; this.jx = dx / n * k; this.jz = dy / n * k; const m = $('manche'); m.style.transform = `translate(${this.x}px,${this.y}px)`; m.firstElementChild.style.transform = `translate(${dx / n * k * R}px,${dy / n * k * R}px)`; } };
addEventListener('pointerdown', e => { if (screen !== 'hud' || e.target.closest?.('button,a') || manche.id !== null || G.phase !== 'jeu') return; wake(); manche.id = e.pointerId; manche.x = e.clientX; manche.y = e.clientY; manche.bouge(e.clientX, e.clientY); $('manche').classList.add('on'); });
addEventListener('pointermove', e => { if (manche.id === e.pointerId) manche.bouge(e.clientX, e.clientY); }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (manche.id === e.pointerId) manche.fin(); });
const touches = new Set(), TOUCHES = { ArrowLeft: 'g', ArrowRight: 'd', ArrowUp: 'h', ArrowDown: 'b', KeyA: 'g', KeyD: 'd', KeyW: 'h', KeyS: 'b' };
addEventListener('keydown', e => { const t = TOUCHES[e.code]; if (t && screen === 'hud') { e.preventDefault(); touches.add(t); wake(); } if (e.key === 'Escape') { if (screen === 'hud') pause(); else if (screen === 'paused') reprend(); else if (screen === 'settings') menu(); else if (screen === 'exped') go('hud'); } }); addEventListener('keyup', e => touches.delete(TOUCHES[e.code])); addEventListener('blur', () => touches.clear());
// iPhone : ni zoom, ni double appui, ni défilement de la page, même quand touch-action est ignoré.
const stop = e => { if (e.cancelable) e.preventDefault(); }, hard = { passive: false }; for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, hard); $('game').addEventListener('touchstart', stop, hard);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('.card')) stop(e); }, hard); let tapped = 0; document.addEventListener('touchend', e => { const n = e.timeStamp; if (n - tapped < 350 && !e.target.closest?.('button,label,input,a')) stop(e); tapped = n; }, hard);
const vp = document.querySelector('meta[name=viewport]'), size = vp.content; window.visualViewport?.addEventListener('resize', () => { if (visualViewport.scale > 1.01) { vp.content = size.replace('initial-scale=1,', 'initial-scale=1.0001,'); requestAnimationFrame(() => { vp.content = size; scrollTo(0, 0); }); } });

/* ---------- menus ---------- */
function menu() { G.x = 2; G.z = 2.200; G.vx = G.vz = 0; G.a = .35; $('noir').classList.remove('on'); $('givre').style.opacity = 0; text($('play'), save.partie ? 'Reprendre' : 'Jouer'); text($('resume-text'), save.partie ? ETAPES[G.etape].txt : 'La migration est partie sans lui. Aide ce colvert à rallumer la gare.'); go('menu'); }
$('play').onclick = () => {
  wake(); play('coin'); const neuf = !save.partie; zone = 0; affiche = 0; file.length = 0; go('hud'); if (neuf) { geste = 1; $('aide').classList.add('on'); G.x = 4; G.z = -2.500; }
  else if (save.vu && Date.now() - save.vu > 120000) { const o = absence(G, (Date.now() - save.vu) / 1000), t = liste(o); if (t) toast('Pendant ton absence', 'bien', `Les oiseaux ont ramassé ${t}`); } garde();
};
const pause = () => { if (screen === 'hud' && G.phase === 'jeu') { $('rentrer').hidden = G.M.nom === 'gare'; go('paused'); garde(); } }, reprend = () => { wake(); go('hud'); };
$('pause').onclick = pause; $('resume').onclick = reprend; $('quit').onclick = () => { garde(); G = nouveau(save.partie); menu(); }; $('rentrer').onclick = () => { go('hud'); screen = 'fondu'; fondu(() => { rentre(G); G.x = 6.600; G.z = 3; screen = 'hud'; garde(); }); };
$('open-settings').onclick = () => { for (const k of ['sound', 'music', 'vibe']) $('set-' + k).checked = save[k]; $('set-rich').checked = !save.light; text($('wipe'), 'Recommencer depuis le début'); delete $('wipe').dataset.sure; $('wipe').hidden = !save.partie; go('settings'); }; $('close-settings').onclick = menu;
for (const k of ['sound', 'music', 'vibe']) $('set-' + k).onchange = e => { save[k] = e.target.checked; persist(); wake(); music(); if (k === 'sound') play('coin'); if (k === 'vibe') buzz(40); };
$('set-rich').onchange = e => { save.light = !e.target.checked; save.ratio = 0; persist(); view.setQuality(!save.light); };
$('wipe').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; text(b, 'Toucher encore pour tout effacer'); } else { wipe(); G = nouveau(); menu(); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (screen === 'hud' && G.phase === 'jeu') pause(); else if (save.partie) garde(); sleep(); } else wake(); }); addEventListener('pagehide', () => { if (save.partie && screen !== 'menu' && screen !== 'settings') garde(); });
addEventListener('pointerup', wake); document.addEventListener('click', e => { if (e.target.closest?.('button') && !e.target.closest('#play,#exped-go')) play('clic'); }); document.addEventListener('contextmenu', e => e.preventDefault());
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
view.onFete = () => play('surgit');

/* ---------- boucle : une image à la fois, avec une durée lissée ---------- */
let pace = 1 / 60, marche = 0, vent = 0;
function joue(dt) {
  let jx = manche.jx, jz = manche.jz; if (touches.size) { jx = touches.has('d') - touches.has('g'); jz = touches.has('b') - touches.has('h'); } if (geste && Math.hypot(jx, jz) > .3 && (geste += dt) > 1.700) { geste = 0; $('aide').classList.remove('on'); }
  const n = Math.ceil(dt / .017); for (let i = 0; i < n; i++) avance(G, dt / n, jx, jz); events(); if ((gammeT -= dt) < 0) gamme = 0; messages(dt); if (G.phase === 'jeu') { marche += Math.hypot(G.vx, G.vz) * dt; if (marche > 1.050) { marche = 0; play('pas'); } if (G.blizzard > 0 && (vent -= dt) < 0) { vent = 3.500; play('blizzard'); } if ((sauve += dt) > 12 && G.M.nom === 'gare') { sauve = 0; garde(); } } if (screen !== 'hud') return; if ((tick += dt) > .1) { tick = 0; hud(); } etiquettes();
}
function frame(now) {
  requestAnimationFrame(frame); if (window.jeu?.hold) return; const raw = Math.min(.1, (now - last) / 1000 || 0); last = now; pace += (Math.min(raw, 1 / 24) - pace) * (Math.abs(raw - pace) > .012 ? .5 : .12); const dt = pace, vif = screen === 'hud' || screen === 'fin' || screen === 'fondu';
  if (screen === 'hud') { joue(dt); view.watch(raw); if (G.phase === 'depart' && view.V.train > 7.5) arrivee(); } view.draw(G, vif || screen === 'menu' || screen === 'settings' ? dt : 0, screen === 'menu' || screen === 'settings' ? 'menu' : 'hud');
}
if (/[?&]debug/.test(location.search)) window.jeu = { get G() { return G; }, set G(g) { G = g; }, save, view, avance, joue, nouveau, part, rentre, go, menu, toast, file, get screen() { return screen; } };
await document.fonts?.load?.('400 46px Galindo').catch?.(() => { }); G = nouveau(save.partie); view.setQuality(!save.light, save.ratio); menu(); view.warm(G); $('load').remove(); requestAnimationFrame(frame);
