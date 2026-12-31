import * as D from './data.js';
import { newRun, step, ult, stats, power, advised, familles, LIFE } from './sim.js';
import { createView } from './vue.js';
import { save, persist, wipe, stock } from './save.js';
import { play, wake, sleep, music } from './audio.js';
const $ = id => document.getElementById(id), calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches, UNITS = [[1e12, 'T'], [1e9, 'G'], [1e6, 'M']];
const fmt = n => { n = Math.floor(n); for (const [v, u] of UNITS) if (n >= v) return (n / v).toLocaleString('fr-FR', { maximumFractionDigits: n / v < 10 ? 2 : 1 }) + ' ' + u; return n.toLocaleString('fr-FR'); };
const geant = b => b.id === 'jardiniere' ? ' géante' : ' géant';
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(k => k != null && k !== false)); return e; }, ico = k => el('i', k), img = src => { const i = new Image(); i.src = src; i.alt = ''; return i; };
const text = (id, t) => { const e = typeof id === 'string' ? $(id) : id; if (e.textContent !== t) e.textContent = t; }, fill = (id, ...k) => $(id).replaceChildren(...k.filter(q => q != null && q !== false)), buzz = p => { if (save.vibe) navigator.vibrate?.(p); };
const anim = (e, f, o) => e.animate && !calm() ? e.animate(f, { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1.2)', ...o }) : null, hop = e => anim(e, [{ transform: 'scale(1)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], { duration: 240 }), shake = e => anim(e, [{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 160 });
let view, G = null, screen = 'menu', last = 0, pick = save.level, paid = false, placing = null, sheet = null, bat = null, tipT = 0;
try { view = createView($('game')); } catch (e) { console.error(e); document.body.dataset.screen = 'fatal'; $('fatal').hidden = false; throw e; }
const CAMP = { get levels() { return save.camp; }, get team() { return save.team; } }, RUN = ['hud', 'end', 'paused'];
const go = s => { screen = s; document.body.dataset.screen = s; music({ hud: G?.boss ? 'boss' : 'run', paused: 'pause', end: 'off' }[s] || 'menu'); };

/* ---------- camping ---------- */
const plaques = Object.fromEntries(D.BATIMENTS.map(b => { const n = el('button', 'plaque', b.name), s = el('small'); n.append(s); n.s = s; n.onclick = () => { play('click'); b.id === 'cabine' ? cabine() : batiment(b.id); }; $('plaques').append(n); return [b.id, n]; }));
const price = id => Math.round(D.batiment(id).cost(save.camp[id] || 1)), open = id => D.batiment(id).need <= save.camp.accueil, canUp = id => id !== 'cabine' && open(id) && save.camp[id] < D.maxFor(id, save.camp.accueil) && save.pieces >= price(id), PROD = { buvette: ['grillades', 'grill'], brocante: ['pieces', 'piece'] };
function menu() { if (view.mode !== 'camp') view.setMode('camp'); G = null; pick = Math.min(pick, save.level); go('menu'); refresh(); }
function refresh() {
  for (const e of document.querySelectorAll('[data-pieces]')) e.textContent = fmt(save.pieces); for (const e of document.querySelectorAll('[data-grillades]')) e.textContent = fmt(save.grillades);
  for (const b of D.BATIMENTS) { const p = plaques[b.id], l = save.camp[b.id]; p.hidden = !open(b.id); p.s.textContent = b.id === 'cabine' ? `${save.cartes} carte${save.cartes > 1 ? 's' : ''}` : l ? `Niveau ${l}` : 'À bâtir'; p.classList.toggle('peut', b.id === 'cabine' ? save.cartes > 0 : canUp(b.id)); p.classList.toggle('plein', !!PROD[b.id] && l > 0 && stock(b.id) >= D.rate(b.id, l) * .25); }
  const L = pick, boss = D.bossFor(L), fam = D.familleFor(L), F = power(save.team, save.heroes, save.camp, fam), A = advised(L); text('et-num', String(L)); $('et-num').style.fontSize = L > 999 ? '22px' : ''; text('et-lieu', D.REGIONS[D.regionFor(L)]); $('et-img').src = view.portrait(boss.id);
  const f = el('i', 'fam'); f.style.setProperty('--f', D.FAMILLES[fam].c); fill('et-chef', f, `${boss.name}${D.isBig(L) ? geant(boss) : ''}`); fill('et-force', 'Force ', el('b', F >= A ? 'ok' : 'dur', fmt(F)), ` / ${fmt(A)}`); $('et-force').querySelector('b').style.fontSize = 'inherit'; $('prev').disabled = L <= 1; $('next').disabled = L >= save.level; $('open-team').classList.toggle('jaune', save.team.some((id, i) => !id && Object.keys(save.heroes).some(h => !save.team.includes(h))) || canBoost()); $('open-team').classList.toggle('bleu', !$('open-team').classList.contains('jaune'));
}
$('prev').onclick = () => { if (pick > 1) { pick--; play('click'); refresh(); hop($('et-num')); } }; $('next').onclick = () => { if (pick < save.level) { pick++; play('click'); refresh(); hop($('et-num')); } };
const ROLE = { accueil: 'Plus il est grand, plus tes campeurs et tes bâtiments peuvent progresser.', atelier: 'On y règle les lanceurs. Tous les tirs font plus mal.', buvette: 'Elle fait cuire des grillades, même en ton absence. Les campeurs en mangent pour monter de niveau.', infirmerie: 'Pansements et sirop : toute l’équipe a plus de santé.', brocante: 'Elle vend des bricoles, même en ton absence, et te garde les pièces.' };
function batiment(id) {
  bat = id; const b = D.batiment(id), l = save.camp[id], max = D.maxFor(id, save.camp.accueil), full = l >= max, c = price(id); text('bat-nom', l ? `${b.name}, niveau ${l}` : b.name); text('bat-role', ROLE[id]); fill('bat-effet', l ? b.show(l) : 'Pas encore bâtie', !full && el('br'), !full && el('b', 'ok', `Ensuite : ${b.show(l + 1)}`));
  const p = PROD[id], n = p && l ? stock(id) : 0; $('bat-take').hidden = !n; if (n) fill('bat-take', 'Récolter ', ico(p[1]), fmt(n)); $('bat-go').hidden = full; fill('bat-go', l ? 'Agrandir ' : 'Bâtir ', ico('piece'), fmt(c)); $('bat-go').classList.toggle('non', save.pieces < c); text('bat-note', full ? (id === 'accueil' || save.camp.accueil >= D.CAMP_MAX ? 'Niveau maximal atteint.' : 'Agrandis l’accueil pour aller plus loin.') : save.pieces < c ? `Il te manque ${fmt(c - save.pieces)} pièces. Une étape en rapporte.` : p ? `Elle garde jusqu’à ${D.HEURES} heures de récolte.` : ''); go('batiment');
}
function take(id) { const n = stock(id); if (!n) return; save[PROD[id][0]] += n; save.since[id] = Date.now(); persist(); play('cash'); buzz(20); }
$('bat-take').onclick = () => { take(bat); batiment(bat); refresh(); };
$('bat-go').onclick = e => { const c = price(bat); if (save.pieces < c) { play('no'); return shake(e.currentTarget); } if (stockable(bat)) take(bat); save.pieces -= c; save.camp[bat]++; if (PROD[bat] && save.camp[bat] === 1) save.since[bat] = Date.now(); persist(); play('build'); buzz([15, 30, 25]); view.V.pop[bat] = 1; view.V.joie = 1; menu(); };
const stockable = id => PROD[id] && save.camp[id] > 0;

/* ---------- renforts ---------- */
function cabine() { fill('cab-res'); cabBtn(); go('cabine'); }
function cabBtn() { text('cab-go', save.cartes ? `Appeler (${save.cartes} carte${save.cartes > 1 ? 's' : ''})` : 'Plus de carte'); $('cab-go').classList.toggle('non', !save.cartes); if (!save.cartes && !$('cab-res').children.length) fill('cab-res', el('p', '', 'Chaque nouvelle étape réussie donne une carte.')); }
$('cab-go').onclick = e => {
  if (!save.cartes) { play('no'); return shake(e.currentTarget); } save.cartes--; const absent = D.HEROS.filter(h => !save.heroes[h.id] && !Object.values(D.CADEAUX).includes(h.id)), neuf = absent.length && (save.rate >= 2 || Math.random() < .45), done = D.HEROS.filter(h => save.heroes[h.id] && save.heroes[h.id].stars < D.ETOILES.length), pool = neuf ? absent : done.length ? done : absent; play('ring'); buzz(30);
  if (!pool.length) { const n = Math.round(D.prime(save.level).grillades * .6); save.grillades += n; fill('cab-res', el('p', '', `Tout le monde est au complet. On t’envoie ${fmt(n)} grillades.`)); persist(); return cabBtn(); }
  const h = pool[Math.floor(Math.random() * pool.length)]; if (neuf) { save.rate = 0; join(h.id); } else { save.rate++; save.heroes[h.id].cards++; } persist(); const q = save.heroes[h.id], im = img(view.portrait(h.id));
  fill('cab-res', im, el('b', '', h.name), el('span', '', neuf ? `Nouveau : ${h.job}, ${D.ROLES[h.role].name.toLowerCase()}` : `Une carte postale (${q.cards} sur ${D.ETOILES[q.stars] ?? '–'})`)); anim(im, [{ transform: 'translateY(40px) scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460 }); setTimeout(() => play(neuf ? 'star' : 'power'), 260); cabBtn(); refresh();
};
/** Un campeur rejoint le camping, à un niveau proche de l'équipe. */
function join(id) { if (save.heroes[id]) return; const L = save.team.filter(Boolean).map(t => save.heroes[t].lv); save.heroes[id] = { lv: Math.max(1, Math.round(L.reduce((a, b) => a + b, 0) / Math.max(1, L.length) * .8)), stars: 0, cards: 0 }; const front = D.hero(id).role === 'costaud', free = (front ? [0, 1, 4, 3, 2] : [2, 3, 4, 1, 0]).find(i => !save.team[i]); if (free !== undefined) save.team[free] = id; }

/* ---------- équipe ---------- */
const lowest = () => save.team.filter(Boolean).sort((a, b) => save.heroes[a].lv - save.heroes[b].lv)[0], canBoost = () => { const h = save.heroes[lowest()]; return h && h.lv < D.cap(save.camp.accueil) && save.grillades >= D.heroCost(h.lv); };
const stars = n => { const s = el('span', 'star', '★'.repeat(n)); s.append(el('i', '', '★'.repeat(D.ETOILES.length - n))); return s; };
function team() {
  const S = save.team; fill('places', ...S.map((id, i) => { const b = el('button', 'place' + (i < 2 ? ' av' : '') + (placing ? ' vise' : ''), id ? img(view.portrait(id)) : i < 2 ? 'Devant' : 'Derrière', id && el('span', 'etiq', `${D.hero(id).name} ${save.heroes[id].lv}`)); b.onclick = () => { if (placing) { const at = S.indexOf(placing); if (at >= 0) S[at] = id; S[i] = placing; placing = null; persist(); play('place'); team(); } else if (id) fiche(id); else play('no'); }; return b; }));
  const c = {}; for (const id of S) if (id) c[D.hero(id).fam] = (c[D.hero(id).fam] || 0) + 1; const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0], b = familles(S), fam = D.familleFor(save.level), anti = Object.entries(D.FAMILLES).find(([, f]) => f.bat === fam)[1].name;
  text('team-info', placing ? `Touche la place de ${D.hero(placing).name}. Les costauds vont devant.` : `${b ? `${top[1]} campeurs « ${D.FAMILLES[top[0]].name} » : +${Math.round(b * 100)} % pour tous. ` : 'Trois campeurs de la même famille donnent un bonus à tous. '}À l’étape ${save.level}, la famille ${anti} a l’avantage.`);
  const l = lowest(), h = save.heroes[l], capped = h.lv >= D.cap(save.camp.accueil), cost = D.heroCost(h.lv); if (capped) text('boost', 'Agrandis l’accueil pour continuer'); else fill('boost', 'Renforcer l’équipe ', ico('grill'), fmt(cost)); $('boost').classList.toggle('non', !canBoost());
  fill('liste', ...[...D.HEROS].sort((a, b) => !!save.heroes[b.id] - !!save.heroes[a.id] || S.includes(b.id) - S.includes(a.id) || (save.heroes[b.id]?.lv || 0) - (save.heroes[a.id]?.lv || 0)).map(h => { const q = save.heroes[h.id], b = el('button', 'camp' + (q ? '' : ' absent') + (S.includes(h.id) ? ' dedans' : ''), img(view.portrait(h.id)), ico('fam'), q && el('span', 'niv', String(q.lv)), el('span', 'etiq', q ? h.name : 'À rencontrer')); b.style.setProperty('--f', D.FAMILLES[h.fam].c); b.setAttribute('aria-label', q ? `${h.name}, niveau ${q.lv}` : 'Campeur à rencontrer'); b.onclick = () => { play('click'); fiche(h.id); }; return b; })); if (screen !== 'team') go('team'); refresh();
}
$('open-team').onclick = () => { placing = null; team(); $('team').querySelector('.defile').scrollTop = 0; };
$('boost').onclick = e => { let n = 0; while (canBoost() && n < 5) { const h = save.heroes[lowest()]; save.grillades -= D.heroCost(h.lv); h.lv++; n++; } if (!n) { play('no'); return shake(e.currentTarget); } persist(); play('level'); buzz(20); team(); for (const p of $('places').children) hop(p); };
function fiche(id) {
  sheet = id; const h = D.hero(id), q = save.heroes[id], r = D.ROLES[h.role], F = D.FAMILLES[h.fam], s = stats(id, q || {}, save.camp); $('f-img').src = view.portrait(id); $('f-img').style.setProperty('--f', F.c); $('f-img').style.filter = q ? '' : 'brightness(.25)'; text('f-nom', h.name); const d = ico('fam'); d.style.setProperty('--f', F.c); fill('f-job', d, `${h.job}, famille ${F.name}`, el('br'), `${r.name} : ${r.text.toLowerCase()}`); fill('f-etoiles', stars(q?.stars || 0));
  text('f-atk', fmt(s.atk * r.n * r.rate)); text('f-hp', fmt(s.hp)); text('f-lv', q ? String(q.lv) : '–'); fill('f-ult', el('b', '', h.ult.name), h.ult.text); const capd = q && q.lv >= D.cap(save.camp.accueil), c = q ? D.heroCost(q.lv) : 0, need = q ? D.ETOILES[q.stars] : 0;
  for (const k of ['f-up', 'f-star', 'f-place']) $(k).hidden = !q; if (q) { if (capd) text('f-up', 'Accueil trop petit'); else fill('f-up', 'Niveau suivant ', ico('grill'), fmt(c)); $('f-up').classList.toggle('non', capd || save.grillades < c); $('f-star').hidden = !need; if (need) text('f-star', `Étoile : ${q.cards} carte${q.cards > 1 ? 's' : ''} sur ${need}`); $('f-star').classList.toggle('non', q.cards < need); $('f-star').classList.toggle('jaune', q.cards >= need); text('f-place', save.team.includes(id) ? 'Changer de place' : 'Mettre dans l’équipe'); } go('fiche');
}
$('f-up').onclick = e => { const q = save.heroes[sheet], c = D.heroCost(q.lv); if (q.lv >= D.cap(save.camp.accueil) || save.grillades < c) { play('no'); return shake(e.currentTarget); } save.grillades -= c; q.lv++; persist(); play('level'); buzz(15); refresh(); fiche(sheet); hop($('f-img')); };
$('f-star').onclick = e => { const q = save.heroes[sheet], n = D.ETOILES[q.stars]; if (!n || q.cards < n) { play('no'); return shake(e.currentTarget); } q.cards -= n; q.stars++; persist(); play('star'); buzz([15, 40, 30]); fiche(sheet); hop($('f-etoiles')); };
$('f-place').onclick = () => { placing = sheet; play('click'); team(); $('team').querySelector('.defile').scrollTop = 0; }; $('f-close').onclick = () => { placing = null; team(); };

/* ---------- la route ---------- */
let cards = [];
function start(L = pick) {
  wake(); if (!save.team.some(Boolean)) return team(); pick = L; G = newRun({ L, team: save.team, heroes: save.heroes, camp: save.camp }); G.auto = save.auto; paid = false; const b = D.bossFor(L); view.setMode('route', D.regionFor(L), b.id); $('trajet-img').src = view.portrait(b.id); text('trajet-t', `Étape ${L}`);
  cards = G.H.map((h, i) => { const hp = el('i'), ch = el('span', 'ch'), c = el('button', 'gars', img(view.portrait(h.id)), ch, el('span', 'hp', hp)); c.hp = hp; c.ch = ch; c.setAttribute('aria-label', `Coup spécial de ${D.hero(h.id).name}`); c.onpointerdown = e => { e.stopPropagation(); wake(); if (ult(G, i)) hop(c); else if (!h.down) shake(c); }; return c; }); fill('gens', ...cards); $('auto').setAttribute('aria-pressed', save.auto); $('chef').hidden = true; $('chef').className = ''; fill('bonus'); fill('toast'); tip(''); drag = null; go('hud'); play('go');
  const n = D.NEUF.find(n => n.L === L && !save.seen[n.id]); if (n) { save.seen[n.id] = true; persist(); setTimeout(() => toast(n.name, 'neuf', n.text), 700); } else if (L === 1) setTimeout(() => { if (G?.t < 3) tip('Glisse le doigt pour déplacer l’équipe. Elle tire toute seule.', 6); }, 500); else toast(D.REGIONS[D.regionFor(L)], 'neuf', D.hero(save.team.find(Boolean)) && `Nains de la famille ${D.FAMILLES[G.fam].name}`);
}
const toast = (t, cls = 'good', sub) => { const s = el('span', cls, t, sub ? el('small', '', sub) : null); $('toast').replaceChildren(s); s.onanimationend = () => s.remove(); }, tip = (t, s = 5) => { if (t) text('tip', t); $('tip').classList.toggle('on', !!t); tipT = t ? s : 0; };
function tips() { if (G.L !== 1) return; const S = G.said ||= {}, g = G.gates.find(q => !q.done && q.s < G.d + 26), b = G.barrels.find(q => q.s < G.d + 24); if (g && !S.g) { S.g = 1; tip('Passe sous le portail que tu préfères. Tire sur son chiffre pour l’augmenter.', 6); } else if (b && !S.b) { S.b = 1; tip('Vide un tonneau avant de le toucher pour gagner ce qu’il contient.', 6); } else if (!S.u && G.H.some(h => h.ult >= 1)) { S.u = 1; tip('Un portrait brille : touche-le pour son coup spécial.', 7); } }
function events() {
  for (const e of G.fx) {
    view.fx(e, G); const k = e.k, x = e.x || 0;
    if (k === 'shot') play({ eau: 'eau', balles: 'balle', jet: 'jet', pasteque: 'melon', fusee: 'fusee' }[D.ARMES[G.arme].id], G.x); if (k === 'break') play(e.n.k === 'gros' ? 'crashbig' : 'crash', x); if (k === 'boom') play('boom', x); if (k === 'burst') play('splat', x); if (k === 'tap') play('tap', x); if (k === 'coin') play('coin', x);
    if (k === 'gate') { play(e.good ? 'gate' : 'bad'); buzz(e.good ? 15 : [30, 30, 30]); } if (k === 'gain') toast(e.text, /−/.test(e.text) ? 'bad' : e.coin ? 'or' : 'good'); if (k === 'horde') toast(`Nuée : ${e.n} nains !`, 'bad', 'Bats-les tous pour le gros lot'); if (k === 'jackpot') { play('star'); toast('Gros lot !', 'or', `Dégâts +30 %, +${fmt(e.n)} pièces`); buzz([20, 40, 40]); }
    if (k === 'open') { play('open', x); buzz(20); } if (k === 'arme') { play('power'); toast(D.ARMES[e.a].name, 'good', 'Nouvelle arme pour toute l’équipe'); } if (k === 'plank') play('plank', x); if (k === 'bump') { play('plank', x); buzz(40); } if (k === 'rush') { play('rush'); buzz(25); }
    if (k === 'hurt') { play('hurt'); if (e.dmg > e.h.max * .12) buzz(18); } if (k === 'parry') play('parry'); if (k === 'heal') play('heal'); if (k === 'down') { play('down'); toast(`${D.hero(e.h.id).name} est à terre`, 'bad'); buzz(120); } if (k === 'up') toast(`${D.hero(e.h.id).name} se relève !`, 'or'); if (k === 'ult') { play({ souffle: 'horn', gel: 'gel', soin: 'heal', rouleau: 'wave', bombe: 'whistle', fanfare: 'fanfare', bouclier: 'shield' }[e.u] || 'power'); buzz(35); toast(D.hero(e.h.id).ult.name, 'or'); }
    if (k === 'cheer') play('surgit', 0, 2 ** ([0, 2, 4, 7, 9, 12][Math.min(5, e.l - 1)] / 12) * .84); if (k === 'cheer' && e.up && e.l === LIFE && G.phase === 'run') play('foule');
    if (k === 'boss') { const b = D.bossFor(G.L); tip(''); $('chef').hidden = false; text('chef-nom', b.name + (D.isBig(G.L) ? geant(b) : '')); toast(b.name, 'bad', b.hint); play('roar'); music('boss'); buzz([60, 40, 90]); } if (k === 'rage') { $('chef').classList.add('rage'); play('roar', 0, 1.2); } if (k === 'strike') { play('slam', e.z.x); buzz(25); } if (k === 'move' && e.m === 'appel') play('roar', 0, 1.35);
    if (k === 'bossdown') { play('crashbig'); play('boom'); setTimeout(() => play('win'), 350); setTimeout(() => play('foule'), 500); music('off'); buzz([50, 40, 50, 40, 160]); } if (k === 'lost') { play('lost'); music('off'); buzz(250); }
  } G.fx.length = 0;
}
let shown = '';
function hud(dt) {
  text('run-pieces', fmt(G.pieces)); $('trajet-in').style.transform = `scaleX(${Math.min(1, G.d / G.len)})`; if (G.boss) $('chef-in').style.transform = `scaleX(${Math.max(0, G.boss.hp / G.boss.max)})`;
  G.H.forEach((h, i) => { const c = cards[i], u = Math.round(h.ult * 50) / 50, q = Math.round(h.hp / h.max * 100) / 100; if (c.u !== u) { c.u = u; c.ch.style.transform = `scaleY(${u})`; c.classList.toggle('pret', u >= 1 && !h.down); if (u >= 1 && !h.down) play('ready'); } if (c.q !== q || c.d !== h.down) { c.q = q; c.d = h.down; c.hp.style.transform = `scaleX(${q})`; c.classList.toggle('bas', q < .35); c.classList.toggle('ko', h.down); if (h.down) c.classList.remove('pret'); else if (h.ult >= 1) c.classList.add('pret'); } });
  const p = v => `${v >= 1 ? '+' : '−'}${Math.round(Math.abs(v - 1) * 100)} %`, B = [G.arme > 0 && D.ARMES[G.arme].name, G.dmg !== 1 && `Dégâts ${p(G.dmg)}`, G.rate !== 1 && `Cadence ${p(G.rate)}`, G.shot > 0 && `+${G.shot} tir${G.shot > 1 ? 's' : ''}`, G.pierce > 0 && `Perce ${G.pierce}`].filter(Boolean), key = B.join('|'); if (key !== shown || !$('bonus').children.length && B.length) { shown = key; fill('bonus', ...B.map(t => el('span', '', t))); }
  if (tipT > 0 && (tipT -= dt) <= 0) tip(''); tips();
}
function bank() {                                                       // les gains sont enregistrés avant l'écran de résultat
  if (paid || !G) return null; paid = true; const won = G.phase === 'won', first = won && G.L === save.level, P = D.prime(G.L), k = won ? first ? 1 : .55 : .4 * Math.min(1, G.d / G.len), r = { won, first, pieces: Math.round(G.pieces + P.pieces * k), grillades: Math.round(P.grillades * k), cartes: G.tickets + (first ? D.isBig(G.L) ? 3 : 1 : 0), neuf: null };
  save.pieces += r.pieces; save.grillades += r.grillades; save.cartes += r.cartes; if (first) { save.level++; pick = save.level; const id = D.CADEAUX[G.L]; if (id && !save.heroes[id]) { join(id); r.neuf = id; } } if (!save.light) save.ratio = view.ratio; persist(); return r;
}
function finish() {
  const r = bank(); if (!r) return; go('end'); $('end-card').scrollTop = 0; const b = D.bossFor(G.L); text('end-title', r.won ? `Étape ${G.L} réussie` : 'Toute l’équipe est à terre'); text('end-text', r.won ? '' : G.boss ? `${b.name} avait encore ${Math.ceil(G.boss.hp / G.boss.max * 100)} % de sa santé. Renforce l’équipe et retente.` : `Vous êtes tombés à ${Math.round(G.d / G.len * 100)} % du trajet. Renforce l’équipe et retente.`);
  fill('end-gains', ...[[r.pieces, 'piece'], [r.grillades, 'grill'], [r.cartes, 'carte']].filter(q => q[0]).map(([n, k]) => el('li', '', ico(k), fmt(n)))); [...$('end-gains').children].forEach((e, i) => anim(e, [{ transform: 'scale(0)' }, { transform: 'none' }], { delay: 150 + i * 130, fill: 'backwards' }));
  $('end-new').hidden = !r.neuf; if (r.neuf) { const h = D.hero(r.neuf); fill('end-new', img(view.portrait(h.id)), el('span', '', el('b', '', `${h.name} te rejoint !`), el('br'), `${h.job[0].toUpperCase() + h.job.slice(1)}, ${D.ROLES[h.role].name.toLowerCase()}`)); setTimeout(() => play('star'), 700); }
  const top = Math.max(1, ...G.H.map(h => h.did)); fill('end-parts', ...[...G.H].sort((a, c) => c.did - a.did).map(h => { const i = el('i'); i.style.transform = `scaleX(${h.did / top})`; return el('li', '', i, img(view.portrait(h.id)), el('span', '', D.hero(h.id).name), el('em', '', fmt(h.did))); })); text('end-go', r.won ? r.first ? 'Étape suivante' : 'Rejouer' : 'Réessayer'); refresh();
}
$('end-go').onclick = () => start(pick); $('end-menu').onclick = menu; $('play').onclick = () => start();
const pause = () => { if (screen === 'hud' && (G.phase === 'run' || G.phase === 'boss')) { go('paused'); drag = null; } }; $('pause').onclick = pause; $('resume').onclick = () => { wake(); hold = .9; go('hud'); toast('Prêt ?', 'neuf'); }; $('quit').onclick = () => { bank(); menu(); }; $('auto').onclick = () => { save.auto = G.auto = !G.auto; persist(); $('auto').setAttribute('aria-pressed', save.auto); toast(save.auto ? 'Coups spéciaux automatiques' : 'Coups spéciaux à la main'); };

/* ---------- le doigt : l'équipe suit le déplacement, où qu'il soit posé ---------- */
let drag = null, hold = 0; const cv = $('game'), reach = () => 9.4 / Math.min(innerWidth, 560);
addEventListener('pointerdown', e => { if (screen !== 'hud' || e.target.closest?.('button,a,.card') || drag) return; wake(); drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
addEventListener('pointermove', e => { if (!drag || drag.id !== e.pointerId || !G) return; const k = reach() * 1.25, lim = G.phase === 'boss' ? 5.2 : D.ROAD - 1.35; G.tx = Math.max(-lim, Math.min(lim, G.tx + (e.clientX - drag.x) * k)); if (G.phase === 'boss') G.ty = Math.max(-4, Math.min(5, G.ty - (e.clientY - drag.y) * k * 1.15)); drag.x = e.clientX; drag.y = e.clientY; });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (drag?.id === e.pointerId) drag = null; });
const stop = e => { if (e.cancelable) e.preventDefault(); }, hard = { passive: false }; for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, hard); cv.addEventListener('touchstart', stop, hard);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('.card,.defile')) stop(e); }, hard); let tapped = 0; document.addEventListener('touchend', e => { const n = e.timeStamp; if (n - tapped < 350 && !e.target.closest?.('button,label,input,a')) stop(e); tapped = n; }, hard);
const vp = document.querySelector('meta[name=viewport]'), size = vp.content; window.visualViewport?.addEventListener('resize', () => { if (visualViewport.scale > 1.01) { vp.content = size.replace('initial-scale=1,', 'initial-scale=1.0001,'); requestAnimationFrame(() => { vp.content = size; scrollTo(0, 0); }); } });
const keys = {}; addEventListener('keydown', e => { keys[e.key] = true; if (screen === 'hud') { if (/^[1-5]$/.test(e.key)) ult(G, +e.key - 1); if (e.key === 'Escape') pause(); if (e.key.startsWith('Arrow')) e.preventDefault(); } else if (e.key === 'Escape') { if (screen === 'paused') $('resume').click(); else if (screen === 'fiche') team(); else if (screen !== 'end') menu(); } }); addEventListener('keyup', e => { keys[e.key] = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); sleep(); } else { wake(); if (screen === 'menu') refresh(); } }); addEventListener('pointerup', wake); document.addEventListener('contextmenu', stop);
document.addEventListener('click', e => { const b = e.target.closest?.('button'); if (b && b.matches('.plain,.round,[data-close],#open-team,#resume')) play('click'); });
for (const b of document.querySelectorAll('[data-close]')) b.onclick = menu;
$('open-settings').onclick = () => { for (const k of ['sound', 'music', 'vibe']) $('set-' + k).checked = save[k]; $('set-rich').checked = !save.light; text('wipe', 'Effacer ma progression'); delete $('wipe').dataset.sure; go('settings'); };
for (const k of ['sound', 'music', 'vibe']) $('set-' + k).onchange = e => { save[k] = e.target.checked; persist(); wake(); music(); if (k === 'sound') play('power'); if (k === 'vibe') buzz(40); };
$('set-rich').onchange = e => { save.light = !e.target.checked; save.ratio = 0; persist(); view.setQuality(save.light ? 'légère' : 'haute'); };
$('wipe').onclick = e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Toucher encore pour tout effacer'; } else { wipe(); pick = 1; menu(); } };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });

/* ---------- boucle ---------- */
let pace = 1 / 60;
function frame(now) {
  requestAnimationFrame(frame); if (window.jeu?.hold) return; const raw = Math.min(.1, (now - last) / 1000 || 0); last = now; pace += (Math.min(raw, 1 / 24) - pace) * (Math.abs(raw - pace) > .012 ? .5 : .12); tick(pace, raw);
}
function tick(dt, raw = dt) {
  if (G && RUN.includes(screen)) {
    let d = screen === 'paused' ? 0 : dt; if (hold > 0 && screen === 'hud') { hold -= dt; d = 0; }
    if (d) { for (const [k, q, s] of [['ArrowLeft', 'tx', -1], ['ArrowRight', 'tx', 1], ['ArrowUp', 'ty', 1], ['ArrowDown', 'ty', -1]]) if (keys[k]) G[q] += s * 11 * dt; const n = Math.ceil(d / .017); for (let i = 0; i < n; i++) step(G, d / n); }
    if (screen === 'hud') { events(); hud(d); if (d) view.watch(raw); if (G.phase === 'won' && G.endT > 2.6 || G.phase === 'lost' && G.endT > 1.8) finish(); } else G.fx.length = 0; if (view.draw(G, d) && screen !== 'paused') play('firework'); return;
  }
  view.draw(CAMP, dt); if (screen === 'menu') for (const id in plaques) { const p = plaques[id]; if (p.hidden) continue; const [x, y] = view.where(id); p.style.transform = `translate(${Math.round(Math.max(6 + p.offsetWidth / 2, Math.min(innerWidth - 6 - p.offsetWidth / 2, x)))}px,${Math.round(y)}px) translate(-50%,-50%)`; }
}
if (/[?&]debug/.test(location.search)) window.jeu = { get G() { return G; }, set G(g) { G = g; }, save, view, start, menu, team, fiche, tick, step, D, get screen() { return screen; } };
Promise.all([document.fonts.load('900 60px Overpass', 'Aé1'), document.fonts.load('700 20px Overpass')]).catch(() => { }).then(() => {
  view.setQuality(save.light ? 'légère' : 'haute', save.ratio); view.mots(); view.warm(newRun({ L: 1, team: save.team, heroes: save.heroes, camp: save.camp })); for (const h of D.HEROS) view.portrait(h.id); menu(); $('load').remove(); requestAnimationFrame(frame);
});
