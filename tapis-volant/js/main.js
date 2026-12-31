import { save, persist } from './save.js';
import * as D from './dessins.js';
import { MOTS } from './table.js';
import { MAINS, total, force, sorte } from './regles.js';
import { Solo, Ligne } from './liaison.js';
import * as son from './audio.js';
const $ = id => document.getElementById(id), app = $('app'), calme = matchMedia('(prefers-reduced-motion: reduce)').matches, nb = x => Math.round(x).toLocaleString('fr-FR').replace(/\u202f/g, '\u00a0'), esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
let jeu = null, v = null, avant = null, bots = 3, relance = 0, ouvert = false, mise = 0;
son.enable(save.son); son.load(); $('tapis').innerHTML = D.tapis();

/* ---------- le paysage ---------- */
let escale = -1, leves = 0;
function atterrir(i) {
  if (i === escale) return; const e = D.ESCALES[i], premier = escale < 0; escale = i; const pose = () => { const m = $('monde'); m.style.cssText = `--c1:${e.ciel[0]};--c2:${e.ciel[1]};--c3:${e.ciel[2]};--sol:${e.pres}`; app.classList.toggle('nuit', !!e.nuit); document.querySelector('meta[name=theme-color]').content = e.ciel[0]; $('decor').innerHTML = D.decor(e); $('nuages').innerHTML = [0, 1, 2, 3].map(k => `<i style="--k:${k}">${D.nuage(e.nue)}</i>`).join(''); leves = 0; $('decor').offsetWidth; };
  if (premier) return pose(); $('brume').className = 'passe'; son.play('vent'); setTimeout(() => { pose(); lever(cible); if (v) dire(e.nom); }, calme ? 0 : 520); setTimeout(() => { $('brume').className = ''; }, 1300);
}
let cible = 0;
function lever(part) { cible = part; const l = $('decor').querySelectorAll('.pop'), n = 1 + Math.round((l.length - 1) * Math.min(1, part)); l.forEach((p, i) => { p.style.transitionDelay = Math.max(0, i - leves) * .09 + 's'; p.classList.toggle('up', i < n); }); if (n > leves && leves) son.play('surgit'); leves = n; }
const sursaut = () => { if (!calme) $('decor').querySelectorAll('.pop.up svg').forEach((s, i) => s.animate([{ translate: '0 0' }, { translate: '0 -9%', easing: 'ease-in' }, { translate: '0 0' }], { duration: 420, delay: i * 60, iterations: 3, easing: 'ease-out' })); };

/* ---------- confettis ---------- */
const cv = $('fete'), g = cv.getContext('2d'); let bouts = [], tourne = 0;
function pluie(x, y, n = 70) { if (calme) return; const c = ['#ffb52e', '#ff6a4d', '#fff0c8', '#343fd0', '#18a999', '#8d3fb0']; for (let i = 0; i < n && bouts.length < 200; i++) { const a = Math.random() * 6.3, s = 2 + Math.random() * 8; bouts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 6, r: 3 + Math.random() * 4, a, w: Math.random() * .3, c: c[i % 6], t: 90 + Math.random() * 40, k: i % 3 }); } if (!tourne) { const d = Math.min(2, devicePixelRatio || 1); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; g.setTransform(d, 0, 0, d, 0, 0); dernier = performance.now(); tourne = requestAnimationFrame(tic); } }
let dernier = 0;
function tic(t) { const k = Math.min(3, (t - dernier) / 16.7); dernier = t; g.clearRect(0, 0, cv.clientWidth, cv.clientHeight); bouts = bouts.filter(b => (b.t -= k) > 0); for (const b of bouts) { b.vy += .28 * k; b.vx *= .985; b.x += b.vx * k; b.y += b.vy * k; b.a += b.w * k; g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.globalAlpha = Math.min(1, b.t / 20); g.fillStyle = b.c; if (b.k) { g.beginPath(); g.moveTo(0, -b.r); g.lineTo(b.r, 0); g.lineTo(0, b.r); g.lineTo(-b.r, 0); g.fill(); } else g.fillRect(-b.r, -b.r / 2.5, b.r * 2, b.r * .8); g.restore(); } tourne = bouts.length ? requestAnimationFrame(tic) : 0; }

/* ---------- petits outils ---------- */
let tt; function toast(t, ms = 2600) { const e = $('toast'); e.textContent = t; e.hidden = !t; clearTimeout(tt); if (ms) tt = setTimeout(() => { e.hidden = true; }, ms); }
let ta; function dire(t, ms = 0) { const e = $('annonce'); if (e.textContent !== t) { e.textContent = t; e.classList.toggle('la', !!t); } clearTimeout(ta); if (ms) ta = setTimeout(() => dire(''), ms); }
const milieu = e => { const r = e.getBoundingClientRect(), a = app.getBoundingClientRect(); return [r.left + r.width / 2 - a.left, r.top + r.height / 2 - a.top]; };
function voler(de, vers, x, apres = 0) { if (!de || !vers || calme) return; const [x0, y0] = milieu(de), [x1, y1] = milieu(vers), n = Math.min(6, 1 + Math.floor(Math.log2(1 + x / 20))); for (let i = 0; i < n; i++) { const c = document.createElement('i'); c.className = 'vole'; c.innerHTML = D.jeton(x / n); c.style.cssText = `left:${x0}px;top:${y0}px`; app.append(c); c.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 }, { transform: `translate(calc(-50% + ${(x1 - x0) / 2}px),calc(-50% + ${(y1 - y0) / 2 - 30}px)) rotate(180deg)`, opacity: 1 }, { transform: `translate(calc(-50% + ${x1 - x0}px),calc(-50% + ${y1 - y0}px)) rotate(360deg)`, opacity: 1 }], { duration: 480, delay: apres + i * 55, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both' }).finished.then(() => c.remove(), () => c.remove()); } }
/** Met à jour une rangée de cartes sans rejouer les animations de celles qui y sont déjà. */
function cartes(el, l, { retard = 0, or = null } = {}) {
  const old = el._l || []; const meme = old.length <= l.length && old.every((c, i) => c === l[i] || c < 0 || l[i] < 0);
  if (!meme) { el.innerHTML = ''; el._l = []; }
  l.forEach((c, i) => { const e = el.children[i]; if (e && +e.dataset.c === c) return; const t = document.createElement('template'); t.innerHTML = D.carte(c, e ? 'tourne' : 'arrive', e ? '' : `animation-delay:${(retard + (i - (meme ? old.length : 0)) * .13).toFixed(2)}s`); const f = t.content.firstElementChild; if (e) { e.replaceWith(f); son.play('tourne', { after: i * .05 }); } else { el.append(f); const r = el.getBoundingClientRect(), a = app.getBoundingClientRect(); f.style.setProperty('--dx', a.left + a.width / 2 - r.left + 'px'); f.style.setProperty('--dy', a.top + a.height * .3 - r.top + 'px'); son.play('carte', { after: retard + (i - (meme ? old.length : 0)) * .13, vol: .7 }); } });
  while (el.children.length > l.length) el.lastElementChild.remove(); el._l = l.slice(); for (const e of el.children) { e.classList.toggle('or', !!or?.has(+e.dataset.c)); e.classList.toggle('terne', !!or && !or.has(+e.dataset.c)); }
}
const UNE = ['une carte haute', 'une paire', 'une double paire', 'un brelan', 'une suite', 'une couleur', 'un full', 'un carré', 'une quinte flush'];
const ecrit = (el, t) => { if (el.textContent !== t) el.textContent = t; };

/* ---------- la table ---------- */
const POS = { poker: { 1: [[50, 30.500]], 2: [[27, 31], [73, 31]], 3: [[12, 45], [50, 30.500], [88, 45]], 4: [[12, 48], [30, 31], [70, 31], [88, 48]], 5: [[12, 49.500], [23, 32], [50, 30.500], [77, 32], [88, 49.500]] }, blackjack: { 1: [[12, 42]], 2: [[12, 42], [88, 42]], 3: [[12, 34.500], [12, 48.500], [88, 42]], 4: [[12, 34.500], [12, 48.500], [88, 48.500], [88, 34.500]] } };
const ACTE = { couche: 'Se couche', parole: 'Parole', suit: 'Suit', mise: 'Mise', relance: 'Relance', tapis: 'Tapis !', carte: 'Carte', reste: 'Reste', double: 'Double !', separe: 'Sépare', saute: 'Perdu' };
const RES = { gagne: 'Gagné', perd: 'Perdu', nul: 'Égalité', bj: 'Blackjack !' };
const jet = (i, x, l, t) => `<span class="m" data-m="${i}" style="left:${l};top:${t}">${D.jeton(x)}<b>${nb(x)}</b></span>`;
function place(i) { let e = $('table').querySelector(`.place[data-i="${i}"]`); if (!e) { e = document.createElement('div'); e.className = 'place'; e.dataset.i = i; e.innerHTML = '<div class="qui"><span class="av"></span><i class="chrono"></i><i class="pastille" hidden></i></div><div class="plaque"><b></b><span></span></div><div class="main"></div><em class="acte"></em><q hidden></q>'; $('places').append(e); } return e; }
const ordre = () => { const l = []; for (let k = 1; k <= 6; k++) { const i = (Math.max(0, v.moi) + k) % 6; if (v.p[i] && i !== v.moi) l.push(i); } return l; };
let vusActes = 0, vusMots = 0;

function peindre(n) {
  avant = v; v = n; const neuf = !avant || avant.n !== v.n, J = v.jeu, salon = v.phase === 'salon'; app.dataset.ecran = 'table'; app.dataset.jeu = J; app.dataset.phase = v.phase;
  if (!avant) { vusActes = Math.max(0, ...v.p.map(p => p?.act?.q || 0)); vusMots = Math.max(0, ...v.p.map(p => p?.dit?.q || 0)); }
  if (neuf && !salon) { relance = 0; ouvert = false; dire(''); if (avant) son.play('melange'); if (J === 'poker') { $('board')._l = null; $('board').innerHTML = ''; } }
  // Les voyageurs
  const autres = ordre(), pos = POS[J][Math.max(1, autres.length)] || [], ici = new Set(); const or = v.res?.g?.length && J === 'poker' && !v.res.seul ? new Set(v.res.g.flatMap(x => x.c)) : null;
  v.p.forEach((p, i) => {
    if (!p) return; ici.add(String(i)); const e = place(i), moi = i === v.moi, k = autres.indexOf(i), [x, y] = moi ? [0, 0] : pos[k] || [50, 34]; e.classList.toggle('soi', moi); if (moi) { if (e.parentNode !== $('moi')) $('moi').append(e); } else if (e.parentNode !== $('places')) $('places').append(e);
    if (!moi) { e.style.left = x + '%'; e.style.top = y + '%'; e.classList.toggle('droite', x > 60); }
    if (e._av !== p.av) { e.querySelector('.av').innerHTML = D.tete(p.av); e._av = p.av; } ecrit(e.querySelector('.plaque b'), moi ? 'Toi' : p.nom); const st = e.querySelector('.plaque span'); ecrit(st, salon ? p.bot ? 'bot' : p.on ? 'prêt' : 'absent' : nb(p.stack));
    e.classList.toggle('joue', v.tour === i || v.phase === 'mises' && !p.mise); e.classList.toggle('absent', !p.bot && (!p.on || p.auto)); e.classList.toggle('couche', !!p.couche); const gagne = v.phase === 'fin' && v.res?.g?.some(r => r.i === i && r.net > 0); e.classList.toggle('gagne', !!gagne); e.classList.toggle('triste', v.phase === 'fin' && !gagne && !!(p.mise || p.cartes?.length && !p.couche));
    const pa = e.querySelector('.pastille'); pa.hidden = !(J === 'poker' && !salon && v.bouton === i); pa.textContent = 'D';
    const ch = e.querySelector('.chrono'); if (v.reste && (v.tour === i || v.phase === 'mises' && !p.mise && !p.bot)) { const cle = v.n + ':' + v.phase + ':' + v.tour + ':' + (p.act?.q || 0); if (ch._k !== cle) { ch._k = cle; ch.style.animation = 'none'; ch.offsetWidth; ch.style.animation = `temps ${v.delai}ms linear ${v.reste - v.delai}ms both`; } } else { ch.style.animation = 'none'; ch._k = ''; }
    // Ses cartes
    const m = e.querySelector('.main');
    if (salon || v.attend) { m.innerHTML = ''; m._l = null; m._s = ''; } else if (J === 'poker') { if (neuf || m._s) { m._l = null; m.innerHTML = ''; m._s = ''; } cartes(m, p.couche && !moi ? [] : p.cartes, { retard: neuf ? .1 + (moi ? 0 : k * .09) : 0, or: v.phase === 'fin' && p.montre ? or : null }); m.classList.toggle('ouverte', !!p.montre); }
    else { const s = p.mains.length; if (neuf || m._s !== s || !s) { m._s = s; m._l = null; m.innerHTML = p.mains.map(() => '<div class="paquet"><div></div><b></b></div>').join(''); } p.mains.forEach((h, q) => { const pq = m.children[q]; cartes(pq.firstChild, h.c, { retard: h.c.length === 2 && s === 1 ? .1 + (moi ? 0 : k * .12) : 0 }); const t = total(h.c); const b = pq.lastChild; ecrit(b, h.res ? RES[h.res] : h.bj ? 'BJ' : t.souple && t.t < 21 && !h.fini ? `${t.t - 10}/${t.t}` : String(t.t)); b.className = h.res || (t.t > 21 ? 'perd' : ''); pq.classList.toggle('active', v.tour === i && p.h === q && s > 1); }); }
    // Ce qu'il vient de faire
    const a = p.act, em = e.querySelector('.acte'); if (a && a.q > vusActes) bruit(a, i); ecrit(em, a && !(J === 'blackjack' && a.t === 'mise') ? ACTE[a.t] + (['mise', 'relance'].includes(a.t) ? ' ' + nb(a.m) : '') : ''); em.className = 'acte ' + (a?.t || '');
    const q = e.querySelector('q'); if (p.dit && p.dit.q > vusMots) { q.textContent = MOTS[p.dit.x]; q.hidden = false; son.play('mot'); clearTimeout(q._t); q._t = setTimeout(() => { q.hidden = true; }, 3200); }
  });
  document.querySelectorAll('.place').forEach(e => { if (!ici.has(e.dataset.i)) e.remove(); });
  vusActes = Math.max(vusActes, ...v.p.map(p => p?.act?.q || 0)); vusMots = Math.max(vusMots, ...v.p.map(p => p?.dit?.q || 0));
  // Mises, pot, cartes communes, banque
  $('mises').innerHTML = salon ? '' : v.p.map((p, i) => { if (!p?.mise || J === 'poker' && v.phase === 'fin') return ''; const k = autres.indexOf(i); if (J === 'blackjack') { const s = p.mains.reduce((a, m) => a + m.mise, 0) || p.mise; if (i === v.moi) return jet(i, s, '50%', 'calc(100% - var(--pan) - var(--u)*37)'); const [x, y] = pos[k]; return jet(i, s, `calc(${x}% + var(--u)*${x < 50 ? 18 : -18})`, `calc(${y}% + var(--u)*2.2 + 21px)`); } if (i === v.moi) return jet(i, p.mise, '50%', 'calc(100% - var(--pan) - var(--u)*31.5)'); const [x, y] = pos[k]; return jet(i, p.mise, x + '%', `calc(${y}% + var(--u)*2.2 + 47px)`); }).join('');
  const pot = $('pot'); if (J === 'poker' && !salon) { const x = v.phase === 'fin' ? v.res.pot : v.pot; if (avant && !neuf && (v.rue !== avant.rue || v.phase === 'fin' && avant.phase !== 'fin') && x) son.play('ramasse'); pot.hidden = !x; pot.innerHTML = `${D.jeton(x)}<b>${nb(x)}</b>`; const w = v.board.length ? [...v.board] : []; const b = $('board'); cartes(b, w, { or: v.phase === 'fin' ? or : null }); } else { pot.hidden = true; $('board').innerHTML = ''; $('board')._l = null; }
  const bq = $('banque'); bq.hidden = J !== 'blackjack'; if (J === 'blackjack') { if (!bq.children.length) bq.innerHTML = `<div class="av">${D.lune()}</div><div class="main"></div><b></b>`; const m = bq.children[1]; if (neuf) { m._l = null; m.innerHTML = ''; } cartes(m, v.banque || [], { retard: v.phase === 'jeu' && avant?.phase === 'mises' ? .5 : 0 }); const vis = (v.banque || []).filter(c => c >= 0), t = bq.children[2]; ecrit(t, vis.length ? v.res?.bj ? 'Blackjack' : String(total(vis).t) : 'La Lune tient la banque'); t.classList.toggle('dit', !vis.length); }
  if (v.phase === 'fin' && avant && avant.phase !== 'fin' && avant.n === v.n) finir();
  atterrir(v.lieu); if (!salon) lever((((v.n - 1) % 4) + (J === 'poker' ? v.phase === 'fin' ? 1 : v.rue * .25 : { mises: 0, jeu: .35, banque: .7 }[v.phase] ?? 1)) / 4); else lever(.55);
  if (v.droit && !avant?.droit && !(v.phase === 'mises' && !avant)) { son.play('tour'); navigator.vibrate?.(30); }
  $('code').hidden = !v.code || salon; $('code').innerHTML = `Code <b>${v.code || ''}</b>`; panneau();
}
function bruit(a, i) { const e = place(i), m = $('mises').querySelector(`[data-m="${i}"]`) || (v.jeu === 'poker' ? $('pot') : null); if (['suit', 'mise', 'relance', 'tapis', 'double', 'separe'].includes(a.t)) { son.play(a.t === 'tapis' ? 'tapis' : 'jeton'); requestAnimationFrame(() => voler(e.querySelector('.av'), $('mises').querySelector(`[data-m="${i}"]`) || m, a.m || 40)); if (a.t === 'tapis') { $('vol').classList.remove('secoue'); $('vol').offsetWidth; $('vol').classList.add('secoue'); } } else if (a.t === 'parole') son.play('toc'); else if (a.t === 'couche') son.play('passe'); }
function finir() {
  const r = v.res, moi = r.g.find(x => x.i === v.moi), net = moi?.net || 0, joue = v.moi >= 0 && (v.p[v.moi].mise || v.p[v.moi].cartes?.length); if (joue) { save.coups++; if (net > 0) { save.gagnes++; save.gros = Math.max(save.gros, net); } persist(); }
  for (const x of r.g) if (x.x) voler(v.jeu === 'poker' ? $('pot') : $('banque'), place(x.i).querySelector('.av'), x.x, 350); if (v.jeu === 'poker') setTimeout(() => { $('pot').hidden = true; }, 420);
  if (v.jeu === 'poker') { const w = [...r.g].sort((a, b) => b.x - a.x)[0]; if (w) { const q = w.i === v.moi; dire(r.g.length > 1 && r.g.every(x => x.x === w.x) ? `Pot partagé, ${MAINS[w.main]?.toLowerCase() || ''}` : `${q ? 'Tu gagnes' : v.p[w.i].nom + ' gagne'} ${nb(w.x)}${w.main >= 0 ? ' avec ' + UNE[w.main] : ''}`); } }
  else if (v.moi >= 0 && moi) dire(net > 0 ? `Tu gagnes ${nb(net)}` : net < 0 ? `Tu perds ${nb(-net)}` : 'Égalité, tu reprends ta mise');
  if (net > 0) { setTimeout(() => { const [x, y] = milieu($('moi')); pluie(x, y - 60, net > 300 ? 140 : 70); sursaut(); }, 450); son.play('gagne', { after: .3 }); } else if (joue && net < 0) son.play('perdu', { after: .3 });
}

/* ---------- le panneau du bas ---------- */
const act = m => { son.wake(); jeu?.agir(m); };
let clePan = '';
function pan(cle, html) { if (clePan === cle) return false; clePan = cle; const p = $('panneau'), a = p.contains(document.activeElement) ? document.activeElement.id : ''; p.innerHTML = html; if (a) $(a)?.focus({ preventScroll: true }); return true; }
function panneau() {
  if (!v) return menu(); const moi = v.p[v.moi], d = v.droit;
  if (v.phase === 'salon') { const h = v.p.filter(Boolean).length; return void pan('salon' + v.code + v.bots + h, `<p class="t">Donne ce code à tes amis</p><button id="b-code" class="code" aria-label="Partager le code ${v.code}">${[...v.code].map(c => `<b>${c}</b>`).join('')}</button><div class="l"><span>Bots à bord</span><button class="pm" data-bots="-1" aria-label="Moins de bots" ${v.bots < 1 ? 'disabled' : ''}>−</button><output>${v.bots}</output><button class="pm" data-bots="1" aria-label="Plus de bots" ${v.bots + h >= v.cap ? 'disabled' : ''}>+</button></div><div class="g2"><button class="b clair" id="b-partage">Partager</button><button class="b" id="b-lancer">Décoller</button></div>`); }
  if (v.phase === 'pause' || moi?.auto) return void pan('pause', '<p class="t">Le tapis plane en t’attendant.</p><button class="b" id="b-la">Je suis là</button>');
  if (v.moi < 0) return void pan('attend', '<p class="t">Bienvenue à bord ! Tu t’assieds au prochain coup.</p>');
  const nom = `<button class="mot" id="b-mots" aria-label="Dire un mot"><svg viewBox="0 0 24 24"><path d="M4 5h16v11h-8l-5 4v-4H4Z"/></svg></button>`;
  if (v.jeu === 'poker' && d) {
    const pot = v.pot + d.du, min = d.bas, max = d.haut, borne = x => Math.max(min, Math.min(max, Math.round(x / 10) * 10)); if (!relance || relance < min || relance > max) relance = borne(min);
    const cle = 'poker' + v.n + v.k + ouvert; const choix = [['Mini', min], ['½ pot', borne(v.max + pot / 2)], ['Pot', borne(v.max + pot)], ['Tapis', max]];
    if (pan(cle, ouvert && d.rel ? `<div class="g4">${choix.map(([t, x]) => `<button class="puce" data-x="${x}">${t}</button>`).join('')}</div><input type="range" id="curseur" min="${min}" max="${max}" step="10" value="${relance}" aria-label="Montant de la relance"><div class="g2"><button class="b clair" id="b-annule">Retour</button><button class="b" id="b-relance"></button></div>` : `<p class="t">${conseil()}</p><div class="${d.rel ? 'g3' : 'g2'}"><button class="b rouge" data-a="passe">Passer</button><button class="b clair" data-a="suit">${d.du ? `Suivre<small>${nb(d.du)}</small>` : 'Parole'}</button>${d.rel ? `<button class="b" id="b-monte">${v.max ? 'Relancer' : 'Miser'}</button>` : ''}</div>`)) montant(); return;
  }
  if (v.jeu === 'blackjack' && d?.mise) { const riche = moi.stack; if (!mise || clePan.slice(0, 5) !== 'mises') mise = Math.min(riche, Math.max(10, save.mise)); mise = Math.min(mise, riche); return void pan('mises' + v.n + mise, `<p class="t">Ta mise <output>${nb(mise)}</output></p><div class="jetons">${[10, 50, 100, 500].map(x => `<button data-j="${x}" aria-label="Ajouter ${x}" ${mise + x > riche ? 'disabled' : ''}>${D.jeton(x, true)}<b>${x}</b></button>`).join('')}</div><div class="g2"><button class="b clair" id="b-zero">Remettre à 10</button><button class="b" id="b-mise">Miser ${nb(mise)}</button></div>`); }
  if (v.jeu === 'blackjack' && d) return void pan('bj' + v.k, `<p class="t">${conseil()}</p><div class="g2"><button class="b" data-a="carte">Carte</button><button class="b clair" data-a="reste">Rester</button>${d.double || d.separe ? `<button class="b mini" data-a="double" ${d.double ? '' : 'disabled'}>Doubler</button><button class="b mini" data-a="separe" ${d.separe ? '' : 'disabled'}>Séparer</button>` : ''}</div>`);
  const q = v.tour >= 0 ? v.p[v.tour] : null, t = v.phase === 'fin' ? 'Prochain coup dans un instant' : q ? `${esc(q.nom)} réfléchit` : v.phase === 'mises' ? 'Les autres misent' : v.phase === 'banque' ? 'La Lune joue' : 'Les cartes arrivent'; const main = v.jeu === 'poker' && moi?.cartes.length && !moi.couche && v.phase === 'jeu' && v.board.length ? conseil() : moi?.couche && v.phase !== 'fin' ? 'Tu es couché' : ''; pan('att' + t + main, `${main ? `<p class="t">${main}</p>` : ''}<p class="t doux">${t}</p>${nom}`);
}
function conseil() { const p = v.p[v.moi]; if (v.jeu === 'blackjack') { const h = p.mains[p.h], t = total(h.c); return p.mains.length > 1 ? `Main ${p.h + 1} sur 2 : <output>${t.t}</output>` : `Tu as <output>${t.t}</output>`; } const c = [...p.cartes, ...v.board]; if (!v.board.length) return p.cartes[0] >> 2 === p.cartes[1] >> 2 ? 'Tu as <output>une paire</output>' : 'À toi de jouer'; return `Tu as <output>${UNE[force7(c)]}</output>`; }
const force7 = c => sorte(force(c));
const montant = () => { const b = $('b-relance'), c = $('curseur'); if (b) { b.innerHTML = `${relance >= v.droit.haut ? 'Tapis' : v.max ? 'Relancer à' : 'Miser'} <small>${nb(relance)}</small>`; c.value = relance; c.style.setProperty('--p', (relance - v.droit.bas) / Math.max(1, v.droit.haut - v.droit.bas) * 100 + '%'); } };
$('panneau').addEventListener('input', e => { if (e.target.id === 'curseur') { relance = +e.target.value; if (v.droit.haut - relance < 10) relance = v.droit.haut; montant(); } });
$('panneau').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.ariaDisabled === 'true') return toast(HORS, 4000); son.wake(); const k = b.id, s = b.dataset;
  if (s.a) { clePan = ''; pan('envoi', '<p class="t">…</p>'); act({ a: s.a }); setTimeout(() => { if (clePan === 'envoi') { clePan = ''; panneau(); } }, 1500); } else if (s.x) { relance = +s.x; son.play('jeton', { vol: .5 }); montant(); } else if (s.j) { mise = Math.min(v.p[v.moi].stack, mise + +s.j); son.play('jeton', { vol: .7 }); panneau(); }
  else if (s.bots) { son.play('mot'); act({ a: 'bots', x: v.bots + +s.bots }); } else if (s.jeu) { save.jeu = s.jeu; persist(); son.play('carte'); menu(); } else if (s.nb) { bots = +s.nb; menu(); }
  else if (k === 'b-monte') { ouvert = true; panneau(); } else if (k === 'b-annule') { ouvert = false; panneau(); } else if (k === 'b-relance') { ouvert = false; act({ a: 'relance', x: relance }); }
  else if (k === 'b-zero') { mise = 10; panneau(); } else if (k === 'b-mise') { save.mise = mise; persist(); act({ a: 'mise', x: mise }); }
  else if (k === 'b-la') act({ a: 'la' }); else if (k === 'b-lancer') { son.play('vent'); act({ a: 'lancer' }); } else if (k === 'b-partage' || k === 'b-code') partager(); else if (k === 'b-mots') $('d-mots').showModal();
  else if (k === 'b-solo') solo(save.solo?.jeu === save.jeu ? save.solo : null); else if (k === 'b-neuf') solo(null); else if (k === 'b-creer') quiPuis(() => ligne(null)); else if (k === 'b-rejoindre') { $('err').textContent = ''; $('lettres').value = ''; $('d-code').showModal(); } else if (k === 'b-qui') quiPuis(null, true); else if (k === 'b-retour') ligne(save.code);
});
async function partager() { const url = new URL('?code=' + v.code, location.href.split('?')[0]).href, text = `Rejoins-moi pour une partie de ${v.jeu} sur Tapis Volant, code ${v.code}`; try { if (navigator.share) return await navigator.share({ text, url }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(`${text} : ${url}`); toast('Invitation copiée'); } catch { toast(`Code à donner : ${v.code}`, 5000); } }
$('code').onclick = partager;

/* ---------- le menu ---------- */
// Les tables entre amis passent par le serveur : sans réseau, leurs boutons sont gris avec un nuage barré
const NUAGE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.300 6.200A6 6 0 0 1 18 10.200 4.300 4.300 0 0 1 20.600 17M16.500 18.500H7A4.800 4.800 0 0 1 6 9M3.500 3l17 18"/></svg>', HORS = 'Pas de réseau. Tu peux jouer contre les bots.';
function menu() {
  const net = navigator.onLine, amis = net ? '' : 'aria-disabled="true"', nuage = net ? '' : NUAGE;
  app.dataset.ecran = 'menu'; const s = save.solo?.jeu === save.jeu, m = s && save.solo.p.find(p => p && !p.bot); atterrir(escale < 0 ? 0 : escale); lever(.8); $('code').hidden = true;
  $('places').innerHTML = ['lievre', 'chouette', 'crapaud'].map((k, i) => `<div class="place deco" style="left:${[24, 50, 76][i]}%;top:${[41, 38, 41][i]}%"><div class="qui"><span class="av">${D.tete(k === save.av ? 'taupe' : k)}</span></div></div>`).join(''); $('moi').innerHTML = ''; $('mises').innerHTML = ''; $('board').innerHTML = ''; $('board')._l = null; $('banque').hidden = $('pot').hidden = true; $('board').innerHTML = [51, 47, 42].map((c, i) => D.carte(c, '', `--a:${i - 1}`)).join('');
  pan('menu' + save.jeu + bots + save.nom + save.av + !!s + save.code + net, `<div class="g2 choix" role="group" aria-label="Le jeu">${[['poker', 'Poker'], ['blackjack', 'Blackjack']].map(([k, t]) => `<button data-jeu="${k}" aria-pressed="${save.jeu === k}">${t}</button>`).join('')}</div>${save.code ? `<button class="b clair" id="b-retour" ${amis}>${nuage}Revenir à la table ${save.code}</button>` : ''}${s ? `<div class="g2"><button class="b" id="b-solo">Reprendre<small>${nb(m.stack)} jetons</small></button><button class="b clair" id="b-neuf">Repartir à zéro<small>1 000 jetons</small></button></div>` : '<button class="b" id="b-solo">Jouer contre les bots</button>'}<div class="g2"><button class="b clair" id="b-creer" ${amis}>${nuage}Créer une table</button><button class="b clair" id="b-rejoindre" ${amis}>${nuage}J’ai un code</button></div><button id="b-qui"><span class="av">${D.tete(save.av)}</span><b>${esc(save.nom || 'Choisis ton voyageur')}</b><i>Changer</i></button>`);
}
const nettoie = () => { document.querySelectorAll('.place').forEach(e => e.remove()); $('board').innerHTML = ''; $('board')._l = null; $('banque').innerHTML = ''; v = avant = null; clePan = ''; mise = 0; dire(''); };
function solo(S) { nettoie(); son.play('vent'); const garde = S => { save.solo = JSON.parse(JSON.stringify(S)); persist(); }; jeu = new Solo({ S: S && JSON.parse(JSON.stringify(S)), jeu: save.jeu, bots: save.jeu === 'poker' ? 4 : 2, id: save.id, nom: save.nom || 'Toi', av: save.av, garde, vue: peindre }); eveil(); }
function ligne(code) {
  if (!navigator.onLine) return toast(HORS, 4000); jeu?.partir(); nettoie(); pan('appel', '<p class="t">Le tapis arrive…</p><button class="b clair" id="b-stop">Annuler</button>'); $('b-stop').onclick = quitter;
  jeu = new Ligne({ code, jeu: save.jeu, id: save.id, nom: save.nom, av: save.av, vue: n => { if (save.code !== n.code) { save.code = n.code; persist(); } peindre(n); }, etat: (ok, n) => { if (ok) { if (!$('toast').hidden && $('toast').textContent.startsWith('Reco')) toast(''); } else if (v) toast('Reconnexion…', 0); else if (n > 3) { quitter(); toast('Les tables entre amis ne répondent pas. Réessaie dans un moment.', 5000); } }, erreur: (m, fatal) => { if (fatal) { save.code = ''; persist(); quitter(); } toast(m, 4000); } }); eveil();
}
function quitter() { const enLigne = jeu instanceof Ligne; jeu?.partir(); jeu = null; if (enLigne && save.code) { save.code = ''; persist(); } nettoie(); toast(''); veille?.release?.().catch(() => { }); veille = null; menu(); }
let veille; async function eveil() { try { veille = await navigator.wakeLock?.request('screen'); } catch { } }

/* ---------- fenêtres ---------- */
let suiteQui; function quiPuis(f, force = false) { if (save.nom && !force) return f(); suiteQui = f; $('nom').value = save.nom; $('tetes').innerHTML = Object.keys(D.TETES).map(k => `<button role="radio" aria-checked="${k === save.av}" aria-label="${D.NOMS_TETES[k]}" data-av="${k}">${D.tete(k)}</button>`).join(''); $('d-qui').showModal(); }
$('tetes').onclick = e => { const b = e.target.closest('[data-av]'); if (!b) return; son.wake(); son.play('mot'); save.av = b.dataset.av; $('tetes').querySelectorAll('button').forEach(x => x.setAttribute('aria-checked', x === b)); };
$('qui-ok').onclick = () => { const n = $('nom').value.trim(); if (!n) { $('nom').focus(); return; } save.nom = n.slice(0, 12); persist(); $('d-qui').close(); menu(); suiteQui?.(); };
$('nom').onkeydown = e => { if (e.key === 'Enter') $('nom').blur(); };
const rejoindre = () => { const c = $('lettres').value.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length !== 4) { $('err').textContent = 'Il faut 4 lettres.'; return; } $('d-code').close(); quiPuis(() => ligne(c)); };
$('code-ok').onclick = rejoindre; $('lettres').onkeydown = e => { if (e.key === 'Enter') rejoindre(); }; $('lettres').oninput = () => { $('err').textContent = ''; };
$('mots').innerHTML = MOTS.map((m, i) => `<button data-mot="${i}">${m}</button>`).join(''); $('mots').onclick = e => { const b = e.target.closest('[data-mot]'); if (b) { act({ a: 'mot', x: +b.dataset.mot }); $('d-mots').close(); } };
const REGLES = { poker: '<p>Tu reçois 2 cartes, 5 autres se dévoilent au milieu du tapis. La meilleure main de 5 cartes gagne le pot, à moins que tout le monde se couche avant.</p><p>De la plus forte à la plus faible : quinte flush, carré, full, couleur, suite, brelan, double paire, paire, carte haute.</p>', blackjack: '<p>Approche-toi de 21 sans dépasser, et bats la Lune, qui tient la banque. Les figures valent 10, l’as 1 ou 11. Elle tire jusqu’à 17.</p><p>Un blackjack (un as et une carte de 10) rapporte une fois et demie la mise. Doubler : une seule carte de plus. Séparer : deux cartes de même valeur font deux mains.</p>' };
$('reglages').onclick = () => { son.wake(); $('son').checked = save.son; $('regles').innerHTML = REGLES[v?.jeu || save.jeu] + `<p>Les jetons sont fictifs : rien ne s’achète, rien ne se gagne en vrai. À sec, tu repars avec 1 000 jetons.</p>${save.coups ? `<p>${nb(save.coups)} coups joués, ${nb(save.gagnes)} gagnés. Plus beau gain : ${nb(save.gros)}.</p>` : ''}`; $('quitter').hidden = !jeu; $('d-reglages').showModal(); };
$('son').onchange = e => { save.son = e.target.checked; persist(); son.enable(save.son); if (save.son) son.wake(); else son.sleep(); };
$('quitter').onclick = () => { $('d-reglages').close(); quitter(); };
document.querySelectorAll('[data-ferme]').forEach(b => { b.onclick = () => b.closest('dialog').close(); });
$('retour').onclick = () => { if (jeu instanceof Ligne) { $('reglages').click(); return; } if (jeu) return quitter(); location.href = '../'; };
addEventListener('pointerdown', () => { son.wake(); }, { passive: true }); document.addEventListener('visibilitychange', () => { if (document.hidden) son.sleep(); else { son.wake(); if (jeu) eveil(); } }); document.addEventListener('gesturestart', e => e.preventDefault());

for (const t of ['online', 'offline']) addEventListener(t, () => { if (app.dataset.ecran === 'menu' && !jeu) menu(); });
atterrir(0); menu(); const invite = new URLSearchParams(location.search).get('code')?.toUpperCase();
if (/^[A-Z]{4}$/.test(invite || '')) { history.replaceState(null, '', location.pathname); quiPuis(() => ligne(invite)); }
if (location.hostname === 'localhost') window.__tv = { get v() { return v; }, get jeu() { return jeu; }, peindre };
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
