import * as R from './regles.js';
import { THEMES } from './mots.js';
import { save, persist } from './save.js';
import { LOOKS, mouton, tete, teteRole, corps, devoile, ciseaux, meches } from './dessins.js';
import { pousse, danse, feux, TOUT } from './pre.js';
import { play, bele, wake, sleep, enable } from './audio.js';
import { scores } from '../../js/scores.js';

const $ = id => document.getElementById(id), ecran = $('ecran');
const html = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const nom = i => save.joueurs[i].nom.trim() || `Joueur ${i + 1}`, N = i => html(nom(i));
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CIELS = ['#ffd54a', '#ff9d4d', '#a92f78', '#1d2560'];
const hasard = (a, b) => a + Math.random() * (b - a);
const raz = scores({ joueurs: () => save.joueurs, persist, son: () => { wake(); play('touche'); } });
const P = () => save.partie;
let vue = 0, etat = {};   // vue : change à chaque écran, pour abandonner les minuteries de l'écran précédent
const plus = (ms, f) => { const v = vue; setTimeout(() => { if (v === vue) f(); }, ms); };
function heure(h) { document.body.dataset.heure = h; document.querySelector('meta[name=theme-color]').content = CIELS[h]; }

// Combien d'éléments du pré ont poussé : seulement d'après ce qui est public.
let accueilli = true, touche = null;
function avance() { const p = P(), n = save.joueurs.length; if (!p || accueilli) return Math.min(TOUT, accueilli ? 4 : n); return p.phase === 'fin' ? TOUT : p.phase === 'distribue' ? 1 + Math.round(4 * p.i / n) : 5 + Math.min(TOUT - 5, 2 * (p.tour - 1) + (p.phase === 'parole' ? 0 : 1)); }
function grandir() { document.body.classList.toggle('accueil', accueilli); const fete = !accueilli && P()?.phase === 'fin'; pousse(avance(), P() && !accueilli && !fete ? touche : null, fete); touche = null; }
function montre(contenu, h) { vue++; etat = {}; $('outil')?.remove(); if (h != null) heure(h); ecran.innerHTML = contenu; grandir(); ecran.scrollTop = 0; ajuste(ecran.querySelector('.haut h1')); }
// Réduit le texte jusqu'à ce que son mot le plus long tienne sans être coupé.
function ajuste(e) { if (!e) return; e.style.fontSize = ''; let t = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > e.clientWidth + 1 && t > 12) e.style.fontSize = (t -= 1) + 'px'; }
document.fonts?.ready.then(() => ajuste(ecran.querySelector('.haut h1')));
function aller(phase) { P().phase = phase; persist(); ECRANS[phase](); }
const nuit = (vote = 0) => Math.min(3, P().tour - 1 + vote);

/* ---------- accueil et troupeau ---------- */
function accueil() {
  accueilli = true;
  const js = save.joueurs, places = [[-4, 34, 0], [66, 30, 1], [32, 40, 2], [10, 2, 3], [52, 0, 4]];
  montre(`<h1 id="titre"><span>Drôle</span><span>de mouton</span></h1><p id="pitch">Un loup se cache dans le troupeau. Un seul téléphone, de 3 à 12 joueurs.</p>
<div id="groupe">${places.map(([x, y, n]) => mouton(js[n]?.k ?? n + 5, n === 4 ? 'loup' : '').replace('<svg', `<svg style="left:${x}%;bottom:${y}%;--d:${-n * 1.3}s"`)).join('')}</div>
<div class="bas">${P() && P().phase !== 'fin' ? '<button class="gros" data-a="reprendre">Reprendre la partie</button><button class="gros clair" data-a="troupeau">Nouvelle partie</button>' : '<button class="gros" data-a="troupeau">Jouer</button>'}</div>`, 0);
}
function troupeau(garde) {
  accueilli = false;
  const y = garde ? ecran.querySelector('.defile')?.scrollTop : 0, n = save.joueurs.length, max = R.maxIntrus(n);
  const pas = (cle, tete, titre, texte) => `<div class="regle">${tete}<div><b>${titre}</b><small>${texte}</small></div><div class="pas"><button data-a="moins" data-v="${cle}" aria-label="Moins" ${save[cle] ? '' : 'disabled'}>−</button><span>${save[cle]}</span><button data-a="plus" data-v="${cle}" aria-label="Plus" ${save[cle] >= max ? 'disabled' : ''}>+</button></div></div>`;
  montre(`<h2 class="titre2">Le troupeau</h2><div class="defile"><ul class="liste">${save.joueurs.map((j, i) => `<li><button class="tete-b" data-a="look" data-v="${i}" aria-label="Changer le mouton de ${N(i)}">${mouton(j.k)}</button><input data-nom="${i}" maxlength="12" value="${html(j.nom)}" placeholder="Joueur ${i + 1}" aria-label="Nom du joueur ${i + 1}" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="words" enterkeyhint="next">${n > R.MIN ? `<button class="ote" data-a="ote" data-v="${i}" aria-label="Retirer ${N(i)}">×</button>` : ''}</li>`).join('')}</ul>
${n < R.MAX ? '<button class="ajout" data-a="ajoute">Ajouter un joueur</button>' : ''}${raz.bouton(true)}
<div class="carte">${pas('loups', teteRole('loup'), 'Loups', 'Un mot proche, sans le savoir')}${pas('renards', teteRole('renard'), 'Renards', 'Aucun mot, il faut bluffer')}</div>
<div class="carte"><b>Mots</b><div class="themes">${Object.entries(THEMES).map(([k, t]) => `<button data-a="theme" data-v="${k}" aria-pressed="${save.themes.includes(k)}">${t.nom}</button>`).join('')}</div></div></div>
<div class="bas"><p id="alerte" role="alert" hidden></p><button class="gros" data-a="distribuer">Distribuer les mots</button></div>`, 0);
  if (garde) { ecran.querySelectorAll(':scope>*').forEach(e => { e.style.animation = 'none'; }); ecran.querySelector('.defile').scrollTop = y; }
}
const regler = garde => { Object.assign(save, save.auto ? R.conseil(save.joueurs.length) : R.borne(save.joueurs.length, save.loups, save.renards, garde)); persist(); };
const libres = () => LOOKS.map((_, k) => k).filter(k => !save.joueurs.some(j => j.k === k));
function nouvelle() {
  const t = R.tirer(save.themes, save.vus); save.vus = [...save.vus, t.cle].slice(-400);
  save.partie = R.creer(save.joueurs.length, save.loups, save.renards, t.mots); play('debut'); aller('distribue');
}

/* ---------- le grand mouton ---------- */
const LAINE = (c = '#fff6e4', o = '#e0cfb4') => `<svg viewBox="0 0 100 100"><g fill="${o}"><circle cx="50" cy="54" r="40"/><circle cx="22" cy="42" r="17"/><circle cx="78" cy="42" r="17"/><circle cx="26" cy="76" r="17"/><circle cx="74" cy="76" r="17"/></g><g fill="${c}"><circle cx="50" cy="48" r="40"/><circle cx="50" cy="16" r="16"/><circle cx="20" cy="34" r="17"/><circle cx="80" cy="34" r="17"/><circle cx="24" cy="68" r="17"/><circle cx="76" cy="68" r="17"/></g><path d="M50 50c-7 0-7-11 2-11 12 0 14 20-3 21-20 1-24-27-3-32" fill="none" stroke="${o}" stroke-width="5" stroke-linecap="round"/></svg>`;
const fonce = c => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * .74).toString(16).padStart(2, '0')).join('');
const BLANC = `url("data:image/svg+xml,${encodeURIComponent(LAINE().replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'))}")`;
function grand(k, attrs = '') {
  return `<div class="scene" ${attrs}><div class="dessous">${corps(k)}</div><div class="secret" aria-live="polite"></div>${meches(k).map(m => {
    const dx = m.x - 180, dy = m.y - 250, l = Math.hypot(dx, dy) || 1;
    return `<i class="meche${m.teinte ? ' t' : ''}" style="left:${m.x / 3.6}%;top:${m.y / 4.2}%;width:${m.r * 2 / 3.6}%;rotate:${m.a}deg;--ex:0;--ey:0;${m.teinte ? '' : `background-image:var(--blanc)`}" data-x="${m.x}" data-y="${m.y}" data-dx="${dx / l}" data-dy="${dy / l}" data-a0="${m.a}">${m.teinte ? LAINE(m.teinte, fonce(m.teinte)) : ''}</i>`;
  }).join('')}<svg class="tetiere" viewBox="0 0 120 120">${tete(k)}</svg></div>`;
}
document.documentElement.style.setProperty('--blanc', BLANC);

/* ---------- voir son mot ---------- */
function voir(i, titre, suite, texte) {
  montre(`<div class="haut"><h1>${N(i)}</h1><p>${titre}</p></div><div class="pre">${grand(save.joueurs[i].k)}</div>
<div class="bas"><button class="gros clair" id="tenir">Maintiens pour soulever la laine</button><button class="gros discret" id="suite">${texte}</button></div>`, nuit());
  const scene = ecran.querySelector('.scene'), secret = scene.querySelector('.secret'), b = $('tenir'), p = P(), role = p.roles[i];
  const mot = role === 'renard' ? null : p.mots[role === 'loup' ? 1 : 0]; let t0 = 0, actif = null;
  scene.classList.add('respire');
  // La laine s'écarte vers les bords, dans le repère tourné de chaque mèche.
  const e = scene.getBoundingClientRect().width / 360;
  for (const m of scene.querySelectorAll('.meche')) { const x = +m.dataset.x - 180, y = +m.dataset.y - 262, bord = Math.abs(x) / 1.5 > Math.abs(y), sx = Math.sign(x || 1), sy = Math.sign(y || 1), tx = bord ? sx * 158 - x : x * .15, ty = bord ? y * .2 : sy * (sy > 0 ? 96 : 104) - y, a = -m.dataset.a0 * Math.PI / 180; m.style.setProperty('--ex', (tx * Math.cos(a) - ty * Math.sin(a)) * e + 'px'); m.style.setProperty('--ey', (tx * Math.sin(a) + ty * Math.cos(a)) * e + 'px'); }
  const lever = id => {
    if (actif != null) return; actif = id; t0 = performance.now(); wake(); play('laine');
    secret.innerHTML = mot ? `<small>Ton mot</small><b>${html(mot)}</b>` : '<small>Tu es le renard</small><b>Pas de mot</b>';
    ajuste(secret.querySelector('b'));
    scene.classList.add('ouvert'); b.classList.add('tenu');
  };
  const baisser = () => {
    if (actif == null) return; actif = null; scene.classList.remove('ouvert'); b.classList.remove('tenu'); secret.textContent = '';
    if (performance.now() - t0 > 280) { $('suite').classList.remove('discret'); b.textContent = 'Revoir mon mot'; }
  };
  for (const el of [b, scene]) { el.addEventListener('pointerdown', ev => { if (ev.button) return; ev.preventDefault(); lever(ev.pointerId); }); el.addEventListener('touchstart', stop, dur); }
  b.addEventListener('keydown', ev => { if ((ev.key === ' ' || ev.key === 'Enter') && !ev.repeat) { ev.preventDefault(); lever('clavier'); } });
  b.addEventListener('keyup', ev => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); baisser(); } });
  etat.baisser = id => { if (id == null || id === actif) baisser(); };
  $('suite').onclick = () => { if (actif == null) { play('touche'); suite(); } };
}
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => etat.baisser?.(e.pointerId));
addEventListener('blur', () => etat.baisser?.());

function distribue() {
  const p = P(), n = save.joueurs.length; if (p.i >= n) return aller('parole');
  bele(hasard(.9, 1.15), .25);
  voir(p.i, 'À toi. Que personne d’autre ne regarde.', () => { p.i++; p.i >= n ? aller('parole') : aller('distribue'); }, p.i + 1 < n ? `Passe à ${N(p.i + 1)}` : 'Tout le monde a vu');
}

/* ---------- le pré ---------- */
const pre = (liste, f) => { const n = liste.length, c = n < 5 ? 2 : n < 10 ? 3 : 4; return `<div class="troupeau${c > 3 ? ' serre' : ''}" style="--col:${c};--lig:${Math.ceil(n / c)}">${liste.map((i, r) => `<button class="brebis" style="--i:${r};--d:${-r * .7}s" data-v="${i}" ${f(i, r)}${mouton(save.joueurs[i].k)}<span>${N(i)}</span></button>`).join('')}</div>`; };
const pluriel = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;
function caches() { const r = R.reste(P()); return `<div class="caches">${r.loup ? `<span>${teteRole('loup')}${pluriel(r.loup, 'loup')}</span>` : ''}${r.renard ? `<span>${teteRole('renard')}${pluriel(r.renard, 'renard')}</span>` : ''}</div>`; }
function parole() {
  const p = P(), o = R.ordre(p);
  montre(`<div class="haut"><h1>${N(o[0])} commence</h1><p>Chacun son tour, un seul mot pour évoquer le sien.</p>${caches()}</div>
${pre(o, (i, r) => `data-a="bele"><em>${r + 1}</em>`)}<div class="bas"><button class="gros" data-a="voter">Passer au vote</button><button class="lien" data-a="oubli">J’ai oublié mon mot</button></div>`, nuit());
  ecran.querySelector('.brebis').classList.add('un'); play(nuit() < 2 ? 'oiseaux' : 'grillons');
  o.slice(0, 5).forEach((_, r) => play('pop', .8 + r * .1, .35 + r * .07));
}
function oubli() {
  montre(`<div class="haut"><h1>Qui a oublié ?</h1><p>Prends le téléphone, puis touche ton mouton.</p></div>${pre(R.ordre(P()), () => 'data-a="revoir">')}<div class="bas"><button class="gros clair" data-a="retour">Retour</button></div>`);
}
function compte() {
  const c = $('compte'); montre('', nuit(1)); c.hidden = false; c.className = '';
  const pasA = calme ? 700 : 800;
  ['3', '2', '1'].forEach((x, i) => plus(i * pasA, () => { c.innerHTML = `<b>${x}</b>`; c.style.background = ['#ffd54a', '#ff9d4d', '#ff7a4d'][i]; play('tambour', 1 + i * .12); }));
  plus(3 * pasA, () => { c.style.background = ''; c.className = 'go'; c.innerHTML = '<b>Pointez !</b>'; play('cloche'); bele(1.1, .1); });
  plus(3 * pasA + 1500, () => { c.hidden = true; aller('vote'); });
}
function vote() {
  montre(`<div class="haut"><h1>Qui passe à la tonte ?</h1><p>Touche celui que le plus de doigts désignent.</p>${caches()}</div>${pre(R.vivants(P()), () => 'data-a="vise" aria-pressed="false">')}
<div class="bas"><button class="gros" data-a="tondre" disabled>Choisis un mouton</button><button class="lien" data-a="egalite">Égalité, on ne tond personne</button></div>`, nuit(1));
}

/* ---------- la tonte ---------- */
const BILAN = { mouton: ['était un mouton', 'Le troupeau s’est trompé.'], loup: ['était un loup !', 'Bien vu, il avait un autre mot.'], renard: ['était le renard !', 'Il peut encore gagner en devinant le mot.'] };
function tonte() {
  const p = P(), i = p.cible, role = p.roles[i], k = save.joueurs[i].k;
  montre(`<div class="haut"><h1 id="t1">${N(i)}</h1><p id="t2">Frotte la laine pour tondre.</p></div><div class="pre">${grand(k, `role="button" tabindex="0" aria-label="Tondre ${N(i)}"`)}</div>
<div class="bas"><button class="gros discret" id="suite">Continuer</button><button class="lien" id="tout">Tondre d’un coup</button></div>`, nuit(1));
  const scene = ecran.querySelector('.scene'), dessous = scene.querySelector('.dessous'); let restent = [...scene.querySelectorAll('.meche')], total = restent.length, fini = false, doigt = null, dernier = 0, fige;
  const outil = document.createElement('div'); outil.id = 'outil'; outil.className = 'guide'; outil.innerHTML = ciseaux; document.body.append(outil);
  const poser = (x, y) => { outil.style.transform = `translate(${x}px,${y}px)`; };
  const cadre = () => scene.getBoundingClientRect(); { const c = cadre(); poser(c.left + c.width / 2, c.top + c.height * .58); }

  function tombe(m) {
    const e = cadre().width / 360, x = +m.dataset.x, y = +m.dataset.y, tas = hasard(-168, 168), fx = 180 + tas, fy = 402 - hasard(0, 34) * (1 - Math.abs(tas) / 200), r = hasard(-200, 200), a = +m.dataset.a0;
    // Les mèches sont déjà tournées : on tourne le trajet dans l'autre sens.
    const v = (dx, dy) => { const t = -a * Math.PI / 180; return `${(dx * Math.cos(t) - dy * Math.sin(t)) * e}px,${(dx * Math.sin(t) + dy * Math.cos(t)) * e}px`; };
    m.style.zIndex = 5; m.style.transition = 'none';
    m.animate([{ transform: 'none', easing: 'ease-out' }, { transform: `translate(${v((fx - x) * .35, -hasard(20, 60))}) rotate(${r / 3}deg) scale(.95)`, offset: .3, easing: 'ease-in' }, { transform: `translate(${v(fx - x, fy - y)}) rotate(${r}deg) scale(.58)` }], { duration: calme ? 1 : hasard(520, 800), fill: 'forwards' });
  }
  function couper(liste) {
    if (!liste.length || fini) return; restent = restent.filter(m => !liste.includes(m)); liste.forEach(tombe); play('pop', hasard(.7, 1.3));
    if (restent.length <= total * .12) { restent.forEach(tombe); restent = []; finir(); }
  }
  const pres = (x, y, r) => { const c = cadre(), e = c.width / 360, X = (x - c.left) / e, Y = (y - c.top) / e; return restent.filter(m => Math.hypot(m.dataset.x - X, m.dataset.y - Y) < r); };
  function passe(x, y) {
    poser(x, y); outil.className = 'coupe'; clearTimeout(fige); fige = setTimeout(() => { outil.className = ''; }, 140);
    const l = pres(x, y, 40), t = performance.now(); if (l.length && t - dernier > 105) { dernier = t; play('ciseaux', hasard(.9, 1.2)); } couper(l);
  }
  scene.addEventListener('pointerdown', e => { if (e.button || fini) return; e.preventDefault(); wake(); doigt = { id: e.pointerId, x: e.clientX, y: e.clientY }; passe(e.clientX, e.clientY); });
  scene.addEventListener('touchstart', stop, dur);
  etat.bouge = e => { if (!doigt || e.pointerId !== doigt.id || fini) return; const n = Math.max(1, Math.ceil(Math.hypot(e.clientX - doigt.x, e.clientY - doigt.y) / 22)), { x, y } = doigt; for (let s = 1; s <= n; s++) passe(x + (e.clientX - x) * s / n, y + (e.clientY - y) * s / n); doigt.x = e.clientX; doigt.y = e.clientY; };
  etat.baisser = id => { if (id == null || id === doigt?.id) doigt = null; };
  scene.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !fini) { e.preventDefault(); play('ciseaux'); couper(restent.slice(0, 7)); } });
  $('tout').onclick = () => { if (fini) return; let n = 0; const v = vue, s = () => { if (v !== vue || fini) return; play('ciseaux', hasard(.9, 1.2)); couper([...restent].sort((a, b) => a.dataset.y - b.dataset.y || a.dataset.x - b.dataset.x).slice(0, 4)); if (++n < 20) setTimeout(s, 90); }; $('tout').classList.add('discret'); s(); };

  function finir() {
    fini = true; outil.remove(); $('tout').remove(); $('t2').textContent = 'Et sous la laine, il y avait…'; scene.removeAttribute('role'); scene.removeAttribute('tabindex');
    if (!p.morts.includes(i)) { p.morts.push(i); persist(); }
    scene.classList.add('suspense'); play('roulement'); plus(calme ? 600 : 1750, reveler);
  }
  function reveler() {
    fini = true; scene.classList.remove('suspense'); scene.querySelector('.tetiere')?.remove(); scene.querySelector('.secret')?.remove(); dessous.innerHTML = devoile(role, k); scene.classList.add('jaillit'); danse();
    if (!calme) { const f = document.createElement('i'); f.id = 'eclair'; document.body.append(f); setTimeout(() => f.remove(), 600); }
    if (role === 'loup') play('loup'); else if (role === 'renard') play('renard'); else { play('rate'); bele(.8, .3); }
    $('t1').textContent = `${nom(i)} ${BILAN[role][0]}`; $('t2').textContent = BILAN[role][1]; ajuste($('t1'));
    const s = $('suite'); if (role === 'renard') s.textContent = 'Tenter de deviner'; s.classList.remove('discret'); s.onclick = () => { play('touche'); role === 'renard' ? aller('devine') : suite(); };
  }
  if (p.morts.includes(i)) { outil.remove(); $('tout').remove(); restent.forEach(tombe); restent = []; reveler(); }
}
function suite() { const g = R.issue(P()); if (g) return finir(g); R.tourSuivant(P()); aller('parole'); }

function devine() {
  const p = P(), i = p.cible;
  montre(`<div class="haut"><h1>${N(i)}, à toi de deviner</h1><p>Quel est le mot des moutons ?</p></div><form class="saisie"><input id="essai" maxlength="40" aria-label="Le mot des moutons" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><button class="gros">Valider ma réponse</button></form><div class="pre"><div class="figure">${devoile('renard', 0)}</div></div>`, nuit(1));
  ecran.querySelector('form').onsubmit = e => {
    e.preventDefault(); const x = $('essai').value; if (!x.trim()) return $('essai').focus(); $('essai').blur();
    if (R.devine(x, p.mots)) finir({ camp: 'renard', qui: i });
    else {
      play('rate'); montre(`<div class="haut"><h1>Raté !</h1><p>« ${html(x.trim())} » n’est pas le mot des moutons.</p></div><div class="pre"><div class="figure">${devoile('renard', 0)}</div></div><div class="bas"><button class="gros" id="suite">Continuer</button></div>`);
      const g = R.issue(p); if (g) solde(g); else { R.tourSuivant(p); persist(); }   // recharger la page ne redonne pas d'essai
      $('suite').onclick = () => { play('touche'); g ? fin() : parole(); };
    }
  };
}

/* ---------- fin ---------- */
const gain = (p, i) => !R.gagnants(p).includes(i) ? 0 : p.gagne.camp === 'renard' ? R.POINTS.renard : R.POINTS[p.gagne.camp];
function solde(g) { const p = P(); p.gagne = g; p.phase = 'fin'; save.parties++; save.joueurs.forEach((j, i) => { j.pts += gain(p, i); }); persist(); }
function finir(g) { solde(g); fin(); }
function fin() {
  const p = P(), g = p.gagne, n = r => p.roles.filter(x => x === r).length, noms = R.gagnants(p).map(nom), qui = noms.length > 1 ? noms.slice(0, -1).join(', ') + ' et ' + noms.at(-1) : noms[0];
  const titre = g.camp === 'mouton' ? 'Les moutons gagnent !' : g.camp === 'renard' ? 'Le renard gagne !' : n('loup') && n('renard') ? 'Les intrus gagnent !' : n('loup') ? (n('loup') > 1 ? 'Les loups gagnent !' : 'Le loup gagne !') : n('renard') > 1 ? 'Les renards gagnent !' : 'Le renard gagne !';
  const rang = save.joueurs.map((_, i) => i).sort((a, b) => save.joueurs[b].pts - save.joueurs[a].pts);
  montre(`<div class="haut"><h1 class="petit">${titre}</h1><p>Bravo ${html(qui)}.</p></div><div class="defile"><div class="mots"><div><small>Mot des moutons</small><b>${html(p.mots[0])}</b></div>${n('loup') ? `<div><small>${n('loup') > 1 ? 'Mot des loups' : 'Mot du loup'}</small><b>${html(p.mots[1])}</b></div>` : ''}</div>
<ul class="liste score">${rang.map((i, r) => { const x = gain(p, i); return `<li class="${x ? 'gagne' : ''}" style="--i:${r}">${teteRole(p.roles[i], save.joueurs[i].k)}<div><b>${N(i)}</b><small>${{ mouton: 'Mouton', loup: 'Loup', renard: 'Renard' }[p.roles[i]]}</small></div><strong data-total>${x ? `<i>+${x}</i>` : ''}${save.joueurs[i].pts}</strong></li>`; }).join('')}</ul></div>
<div class="bas"><button class="gros" data-a="rejouer">Rejouer avec de nouveaux mots</button><div class="liens"><button class="lien" data-a="troupeau">Changer le troupeau</button>${raz.bouton()}</div></div>`, nuit(1));
  setTimeout(danse, 1500); feux();
  play('gagne'); if (g.camp === 'intrus' && n('loup')) play('loup', 1, .9); else bele(1.1, 1);
  if (!calme) for (let i = 0; i < 26; i++) { const f = document.createElement('i'), t = hasard(22, 52); f.className = 'flocon'; f.style.cssText = `left:${hasard(-4, 98)}%;width:${t}px;height:${t}px`; f.innerHTML = i % 3 ? LAINE() : LAINE(LOOKS[i % 12].teinte, fonce(LOOKS[i % 12].teinte)); document.body.append(f); f.animate([{ transform: 'none' }, { transform: `translate(${hasard(-90, 90)}px,${innerHeight + 140}px) rotate(${hasard(-500, 500)}deg)` }], { duration: hasard(2400, 4600), delay: hasard(0, 900), easing: 'cubic-bezier(.3,.2,.7,1)', fill: 'forwards' }).onfinish = () => f.remove(); }
}
const ECRANS = { distribue, parole, vote, tonte, devine, fin };

/* ---------- boutons ---------- */
const ACTES = {
  reprendre: () => { accueilli = false; ECRANS[P().phase](); },
  troupeau: () => { save.partie = null; persist(); troupeau(); },
  look: v => { const j = save.joueurs[v], l = libres(); if (l.length) { j.k = l.find(k => k > j.k) ?? l[0]; persist(); bele(1.2); troupeau(true); } },
  ote: v => { save.joueurs.splice(v, 1); regler(); troupeau(true); },
  ajoute: () => { save.joueurs.push({ nom: '', k: libres()[0] ?? 0, pts: 0 }); regler(); troupeau(true); bele(1.1); const e = ecran.querySelector('.liste li:last-child input'); e.focus(); e.scrollIntoView({ block: 'center' }); },
  moins: v => { save.auto = false; save[v]--; regler(v); troupeau(true); },
  plus: v => { save.auto = false; save[v]++; regler(v); troupeau(true); },
  theme: v => { const t = save.themes, a = t.includes(v); if (a && t.length === 1) return; save.themes = a ? t.filter(k => k !== v) : [...t, v]; persist(); troupeau(true); },
  distribuer: () => {
    const vus = new Map(); for (let i = 0; i < save.joueurs.length; i++) { const k = nom(i).toLowerCase(); if (vus.has(k)) { const a = $('alerte'); a.textContent = `Deux joueurs s’appellent ${nom(i)}. Change un des deux noms.`; a.hidden = false; const e = ecran.querySelector(`[data-nom="${i}"]`); e.focus(); return; } vus.set(k, i); }
    nouvelle();
  },
  bele: (v, b) => { b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); bele(.8 + (v % 6) * .1); },
  voter: compte, oubli, retour: parole,
  revoir: v => { voir(+v, 'Que personne d’autre ne regarde.', parole, 'C’est bon'); },
  vise: (v, b) => { ecran.querySelectorAll('.brebis').forEach(x => x.setAttribute('aria-pressed', x === b)); etat.vise = +v; const t = ecran.querySelector('[data-a=tondre]'); t.disabled = false; t.textContent = `Tondre ${nom(+v)}`; bele(1.25); },
  tondre: () => { if (etat.vise == null) return; P().cible = etat.vise; aller('tonte'); },
  egalite: () => { R.tourSuivant(P()); aller('parole'); },
  rejouer: nouvelle,
};
ecran.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; wake(); if (!['bele', 'vise', 'look', 'ajoute'].includes(b.dataset.a)) play('touche'); ACTES[b.dataset.a](b.dataset.v, b); });
ecran.addEventListener('input', e => { const i = e.target.dataset.nom; if (i != null) { save.joueurs[i].nom = e.target.value; persist(); $('alerte').hidden = true; } });
ecran.addEventListener('keydown', e => { const i = e.target.dataset?.nom; if (i != null && e.key === 'Enter') { e.preventDefault(); const s = ecran.querySelector(`[data-nom="${+i + 1}"]`); s ? s.focus() : e.target.blur(); } });
addEventListener('pointerup', e => { touche = [e.clientX, e.clientY]; }, true);
addEventListener('pointermove', e => etat.bouge?.(e));

// iPhone : ni zoom ni défilement de la page.
const stop = e => { if (e.cancelable) e.preventDefault(); }, dur = { passive: false };
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, dur);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('dialog,.defile')) stop(e); }, dur);
document.addEventListener('contextmenu', stop);

/* ---------- règles et réglages ---------- */
const boite = $('reglages');
$('ouvrir').onclick = () => { wake(); $('son').checked = save.son; $('arreter').hidden = !P() || P().phase === 'fin' || !!$('titre'); raz.peindre(); boite.showModal(); boite.scrollTop = 0; };
$('fermer').onclick = () => boite.close(); boite.onclick = e => { if (e.target === boite && e.clientY < boite.getBoundingClientRect().top) boite.close(); };
$('son').onchange = e => { save.son = e.target.checked; enable(save.son); persist(); wake(); };
$('arreter').onclick = () => { save.partie = null; persist(); $('compte').hidden = true; boite.close(); troupeau(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { etat.baisser?.(); sleep(); } else wake(); });

enable(save.son); accueil();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
