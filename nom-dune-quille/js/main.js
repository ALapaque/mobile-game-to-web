import * as R from './regles.js';
import { THEMES } from './questions.js';
import { save, persist, trouver } from './save.js';
import { EQUIPES, quille, chien } from './dessins.js';
import { TOUT, horizon, leve, danse, jour, fige, eclats, confettis, feux, stop as cesse, roule, galope } from './fete.js';
import { play, wake, sleep, enable } from './audio.js';

const $ = id => document.getElementById(id), ecran = $('ecran'), chrono = $('chrono');
const html = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const P = () => save.partie, K = i => save.equipes[i].k, nom = i => save.equipes[i].nom.trim() || EQUIPES[K(i)][0], N = i => html(nom(i));
const teinte = i => `--c:${EQUIPES[K(i)][1]};--d:${EQUIPES[K(i)][2]}`, pl = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;
let vue = 0, ou = '';
const plus = (ms, f) => { const v = vue; setTimeout(() => { if (v === vue) f(); }, ms); };
function montre(nomVue, contenu, net) { vue++; ou = nomVue; cesse(); arrete(); chrono.hidden = true; chrono.className = ''; $('pause').hidden = true; ecran.className = nomVue + (net ? ' net' : '') + (innerHeight < 720 ? ' court' : ''); ecran.innerHTML = contenu; }
const avance = () => { const p = P(); return p ? 1 + Math.round((TOUT - 1) * p.i / p.file.length) : 2; };
function place() {   // L'horizon suit la mise en page de chaque écran
  const h = innerHeight; if (ou === 'jeu') { const g = ecran.querySelector('.jeu-q').getBoundingClientRect(), v = ecran.querySelector('.vue').getBoundingClientRect(); return horizon(g.top + 22, (v.height + 26) / 118); }
  if (ou === 'accueil') { const r = $('piste').getBoundingClientRect(); return horizon(r.top + r.height * .45, Math.min(1.15, h / 800)); }
  horizon(h * (ou === 'points' ? .42 : .3), h / 900);
}
addEventListener('resize', () => place());

/* ---------- accueil et équipes ---------- */
function accueil() {
  const l = [[27, 34, 2, 15], [43, 38, 4, 15], [59, 36, 1, 15], [75, 33, 5, 14], [35, 13, 0, 18], [54, 10, 3, 18], [72, 12, 1, 18]];
  montre('accueil', `<h1 id="titre"><span>Nom d’une</span><span>Quille !</span></h1><div id="piste">${l.map(([x, y, n, w], i) => quille(n, n, `style="left:${x}%;bottom:${y}%;width:${w}%"`)).join('')}${chien()}</div>
<p id="pitch">En équipes, sur un seul téléphone. Une minute, neuf réponses, neuf quilles à faire tomber.</p>
<div class="bas">${P() && P().phase !== 'fin' ? '<button class="gros" data-a="reprendre">Reprendre la partie</button><button class="gros clair" data-a="equipes">Nouvelle partie</button>' : '<button class="gros" data-a="equipes">Jouer</button>'}</div>`);
  jour(0); place(); leve(TOUT);
}
function equipes(garde) {
  const y = garde ? ecran.querySelector('.defile')?.scrollTop : 0, n = save.equipes.length;
  const choix = (cle, l, f) => `<div class="choix">${l.map(v => `<button data-a="regle" data-v="${cle}:${v}" aria-pressed="${save[cle] === v}">${f(v)}</button>`).join('')}</div>`;
  montre('equipes', `<h1 class="titre2">Les équipes</h1><div class="defile"><section class="panneau">${save.equipes.map((e, i) => `<div class="ligne"><button class="coul" data-a="couleur" data-v="${i}" aria-label="Changer la couleur de ${N(i)}">${quille(e.k)}</button><input data-nom="${i}" maxlength="14" value="${html(e.nom)}" placeholder="${EQUIPES[e.k][0]}" aria-label="Nom de l’équipe ${i + 1}" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="words" enterkeyhint="done">${n > R.MIN ? `<button class="ote" data-a="ote" data-v="${i}" aria-label="Retirer ${N(i)}">×</button>` : ''}</div>`).join('')}
${n < R.MAX ? '<button class="ajout" data-a="ajoute">Ajouter une équipe</button>' : ''}</section>
<section class="panneau"><h2>Questions par équipe</h2>${choix('manches', R.MANCHES, v => v)}</section>
<section class="panneau"><h2>Temps pour répondre</h2>${choix('duree', R.DUREES, v => v + ' s')}</section>
<section class="panneau"><h2>Thèmes</h2><div class="choix">${Object.entries(THEMES).map(([k, t]) => `<button data-a="theme" data-v="${k}" aria-pressed="${save.themes.includes(k)}">${t.nom}</button>`).join('')}</div></section></div>
<div class="bas"><p id="alerte" role="alert" hidden></p><button class="gros" data-a="commencer">Que la fête commence</button></div>`, garde);
  if (garde) ecran.querySelector('.defile').scrollTop = y;
  jour(0); place(); leve(2);
}

/* ---------- au tour de ---------- */
let or = false;
function passe() {
  const p = P(), e = R.equipe(p), l = R.lecteurs(p), m = R.manche(p); or = false;
  if (!p.choix) { p.choix = R.deuxThemes(save.themes); persist(); }
  montre('passe', `<div class="annonce" style="${teinte(e)}">${quille(K(e))}<div class="bulle"><small>${m ? `Question ${m} sur ${p.manches}` : 'La belle'}</small><h1>${N(e)}</h1></div></div>
<p class="passe-a"><b>${N(l)}</b>, prenez le téléphone. Vous lirez la question.</p>
<div class="themes">${p.choix.map(k => `<button class="theme" style="--c:${THEMES[k].teinte}" data-a="piocher" data-v="${k}">${THEMES[k].nom}</button>`).join('')}</div>
<div class="bas">${p.jokers[e].includes('or') ? `<button class="or" data-a="or" aria-pressed="false">${quilleOr}<span><b>Joker quille d’or</b>Double les points de cette question</span></button>` : ''}<p class="consigne">${N(e)}, choisissez votre thème.</p></div>`);
  jour(.2); place(); leve(avance());
}
const quilleOr = quille(0, 1).replaceAll('#fff3d6', '#ffc21a').replaceAll('#e9c793', '#d98e00');

/* ---------- la question ---------- */
const GENRE = { '=': 'Il n’y en a que neuf', '#': 'Les neuf premiers', '~': 'Nos neuf réponses' };
const taille = s => { const mot = Math.max(...s.split(/[\s-]/).map(m => m.length)); return s.length > 22 || mot > 13 ? 'l3' : s.length > 13 || mot > 10 ? 'l2' : ''; };
let boucle = 0, depuis = 0, sec = -1, veille = null;
const court = () => { const t = P()?.tour; return ou === 'jeu' && t?.lance && !t.fini && boucle; };
const reste = () => { const t = P().tour; return Math.max(0, t.reste - (boucle ? performance.now() - depuis : 0)); };
const duree = () => save.duree * 1000;
function question() {
  const p = P(), t = p.tour, e = R.equipe(p), k = K(e), q = trouver(t.theme, t.q);
  montre('jeu', `<div class="enonce"><small>${GENRE[q.genre]}${t.or ? ', points doublés' : ''}</small><h1>${html(q.q)}</h1></div><div class="vue"></div>
<div class="jeu-q">${q.r.map((r, i) => `<button class="q" style="--s:${i % 3 === 0 || i === 4 ? 1 : -1}" data-a="touche" data-v="${i}" aria-pressed="false"><div class="debout">${quille(k, i)}</div><span class="${taille(r)}">${html(r)}</span></button>`).join('')}</div>
<button class="piege" data-a="chien" aria-pressed="false">${chien()}<span><small>Réponse piège, 3 points de moins</small>${html(q.piege)}</span></button><div class="bas"></div>`);
  ecran.style.cssText = teinte(e); ecran.classList.toggle('dore', t.or); chrono.hidden = false; place(); peins();
  if (t.lance && !t.fini) { jour(1 - t.reste / duree()); $('pause').hidden = false; }
}
/** Met l'écran de la question d'accord avec l'état du tour. */
function peins() {
  const p = P(), t = p.tour, j = p.jokers[R.equipe(p)], bas = ecran.querySelector('.bas'), n = t.tombees.length, pts = R.points(t);
  ecran.querySelectorAll('.q').forEach((b, i) => { const la = t.tombees.includes(i); b.classList.toggle('bas-q', la); b.setAttribute('aria-pressed', la); });
  const c = ecran.querySelector('.piege'); c.classList.toggle('dit', t.chien); c.setAttribute('aria-pressed', t.chien);
  ecran.classList.toggle('attente', !t.lance); leve(1 + Math.round((TOUT - 1) * n / R.QUILLES));
  const cle = !t.lance ? 'lire' : t.fini ? 'fini' + pts : 'jeu' + j.includes('rab'); if (bas.dataset.k !== cle) {
    bas.dataset.k = cle;
    bas.innerHTML = !t.lance ? `<p class="consigne">Ne montre pas l’écran. Lis la question à voix haute, puis lance le chrono.</p><div class="duo">${j.includes('autre') ? '<button class="gros clair" data-a="autre">Joker : autre question</button>' : ''}<button class="gros" data-a="lancer">C’est parti</button></div>`
      : t.fini ? `<p class="consigne">Montre l’écran à tout le monde. Une erreur ? Touche la quille pour la corriger.</p><button class="gros" data-a="valider">${pts ? `Compter ${pl(pts, 'point')}` : 'Aucun point, on continue'}</button>`
        : `<p class="consigne">Touche chaque réponse que tu entends.</p><div class="duo"><button class="gros clair" data-a="terminer">Arrêter là</button>${j.includes('rab') ? `<button class="gros" data-a="rab">Joker : +${R.RAB} secondes</button>` : ''}</div>`;
  }
  if (!t.lance) chiffre(Math.ceil(t.reste / 1000)); else if (t.fini) { chrono.className = 'mot'; chrono.textContent = n === 9 ? 'Carton plein !' : pl(n, 'quille'); }
}
const chiffre = s => { chrono.textContent = s; };
function demarre() {
  const t = P().tour; $('pause').hidden = true; depuis = performance.now(); sec = -1; clearInterval(boucle); boucle = setInterval(bat, 100); bat(); jour(1 - Math.min(1, t.reste / duree()), t.reste);
  navigator.wakeLock?.request('screen').then(w => { boucle ? veille = w : w.release(); }).catch(() => { });
}
function arrete() { if (!boucle) return; const t = P()?.tour; if (t) t.reste = reste(); clearInterval(boucle); boucle = 0; veille?.release().catch(() => { }); veille = null; if (t) persist(); }
function pause() { if (!court()) return; arrete(); fige(); $('pause').hidden = false; }
function bat() { const r = reste(), s = Math.ceil(r / 1000); if (s !== sec) { sec = s; chiffre(s); chrono.classList.toggle('vite', s <= 10); if (s <= 10 && s) play('tic', s <= 3 ? 1.3 : 1); } if (r <= 0) finTour(); }
function finTour(plein) {
  const t = P().tour; arrete(); t.fini = true; if (!plein) t.reste = 0; persist(); jour(1);
  if (plein) { play('carton'); play('foule', 1, .1); confettis(); danse(); } else play('cloche');
  peins();
}

/* ---------- points ---------- */
const pistes = (avant, ordre) => { const p = P(), max = Math.max(12, ...p.scores), g = p.phase === 'fin' ? R.premiers(p) : []; return `<ul class="pistes">${ordre.map(i => `<li class="piste${g.includes(i) ? ' gagne' : ''}" style="${teinte(i)};--p:${p.scores[i] / max};--p0:${(avant?.[i] ?? p.scores[i]) / max}">${quille(K(i))}<div><b>${N(i)}</b><i></i></div><strong>${p.scores[i]}</strong></li>`).join('')}</ul>`; };
let dernier = null;
function scores() {
  const p = P(), d = dernier; dernier = null;
  montre('points', `<div class="haut">${d ? `<h1>${d.gain ? '+' + pl(d.gain, 'point') : 'Aucun point'}</h1><p>${N(d.e)}</p>` : '<h1>Les points</h1>'}</div>${pistes(d?.avant, p.scores.map((_, i) => i))}<div class="bas"><button class="gros" data-a="suivant">${N(R.equipe(p))}, à vous !</button></div>`);
  jour(.72); place(); leve(avance()); if (d) d.gain ? play('joker') : play('bof');
}
function fin() {
  const p = P(), g = R.premiers(p), avant = dernier?.avant, o = p.scores.map((_, i) => i).sort((a, b) => p.scores[b] - p.scores[a]), ex = g.length > 1; dernier = null;
  montre('points', `<div class="haut"><h1>${ex ? 'Égalité !' : N(g[0])}</h1><p>${ex ? g.map(N).join(' et ') : `Victoire avec ${pl(p.scores[g[0]], 'point')}`}</p></div><div class="vainqueurs">${g.map(i => quille(K(i))).join('')}</div>${pistes(avant, o)}
<div class="bas">${ex ? '<button class="gros" data-a="belle">Jouer la belle</button><button class="gros clair" data-a="rejouer">Rester à égalité et rejouer</button>' : '<button class="gros" data-a="rejouer">Rejouer</button><button class="gros clair" data-a="equipes">Changer les équipes</button>'}</div>`);
  jour(1); place(); leve(TOUT); play('gagne'); play('foule', 1, .3); confettis(ex ? 24 : 60); feux(); plus(900, danse);
}
const ECRANS = { passe, question, scores, fin };
const aller = f => { P().phase = f; persist(); ECRANS[f](); };
function pioche(theme, sauf, double) { const q = R.tirer(THEMES[theme].questions, save.vus, sauf); save.vus = [...save.vus.filter(x => x !== q), q].slice(-400); P().tour = R.nouveauTour(q, theme, save.duree, double); }

/* ---------- gestes ---------- */
const ACTES = {
  reprendre: () => ECRANS[P().phase](),
  equipes: () => { save.partie = null; persist(); equipes(); },
  couleur: v => { const e = save.equipes[v], pris = save.equipes.map(x => x.k); for (let i = 1; i < 6; i++) { const k = (e.k + i) % 6; if (!pris.includes(k)) { e.k = k; break; } } persist(); equipes(true); },
  ote: v => { save.equipes.splice(v, 1); persist(); equipes(true); },
  ajoute: () => { save.equipes.push({ nom: '', k: [0, 1, 2, 3, 4, 5].find(k => !save.equipes.some(e => e.k === k)) }); persist(); equipes(true); },
  regle: v => { const [c, n] = v.split(':'); save[c] = +n; persist(); equipes(true); },
  theme: v => { const t = save.themes, a = t.includes(v); if (a && t.length === 1) return; save.themes = a ? t.filter(k => k !== v) : [...t, v]; persist(); equipes(true); },
  commencer: () => {
    const l = save.equipes.map((_, i) => nom(i).toLowerCase()), d = l.findIndex((x, i) => l.indexOf(x) < i);
    if (d >= 0) { const a = $('alerte'); a.textContent = `Deux équipes s’appellent ${nom(d)}. Change un des deux noms.`; a.hidden = false; ecran.querySelector(`[data-nom="${d}"]`).focus(); return; }
    ACTES.rejouer();
  },
  rejouer: () => { save.partie = R.creer(save.equipes.length, save.manches); play('depart'); aller('passe'); },
  or: (_, b) => { or = !or; b.setAttribute('aria-pressed', or); play('joker', or ? 1.1 : .9); },
  piocher: v => { const p = P(), j = p.jokers[R.equipe(p)]; if (or) j.splice(j.indexOf('or'), 1); pioche(v, null, or); aller('question'); },
  autre: () => { const p = P(), j = p.jokers[R.equipe(p)], t = p.tour; j.splice(j.indexOf('autre'), 1); pioche(t.theme, t.q, t.or); play('joker'); aller('question'); },
  lancer: () => { P().tour.lance = true; persist(); play('depart'); peins(); demarre(); },
  touche: (v, b) => {
    const t = P().tour; if (!t.lance) return; const k = +v, tombe = R.touche(t, k), tour = vue, n = t.tombees.length; persist();
    if (!tombe) { play('releve'); return peins(); }
    b.querySelector('span').style.background = 'var(--c)'; b.querySelector('span').style.color = '#fff'; play('roule');   // la réponse est prise tout de suite, la quille tombe à l'arrivée de la boule
    if (n === R.QUILLES && !t.fini) { arrete(); fige(); }   // neuf réponses : le chrono s'arrête au toucher
    roule(b, () => {
      b.querySelector('span').removeAttribute('style'); if (tour !== vue || P()?.tour !== t) return;
      if (t.tombees.includes(k)) { play('quille' + (1 + k % 3), .95 + n * .03); const r = b.getBoundingClientRect(); eclats(r.left + r.width / 2, r.top + r.height * .5, 7); }
      if (t.tombees.length === R.QUILLES && !t.fini) finTour(true); else peins();
    });
  },
  chien: (_, b) => { const t = P().tour; if (!t.lance) return; t.chien = !t.chien; persist(); if (t.chien) galope(b.getBoundingClientRect().top); else play('releve'); peins(); },
  rab: () => { const p = P(), j = p.jokers[R.equipe(p)]; j.splice(j.indexOf('rab'), 1); const t = p.tour; t.reste = reste() + R.RAB * 1000; play('joker'); demarre(); persist(); peins(); },
  terminer: () => finTour(),
  valider: () => { const p = P(), avant = [...p.scores], e = R.equipe(p), gain = R.points(p.tour); R.valider(p); dernier = { avant, e, gain }; aller(p.phase); },
  suivant: () => aller('passe'),
  belle: () => { R.belle(P()); play('depart'); aller('passe'); },
};
const MUETS = ['touche', 'chien', 'or', 'rab', 'autre', 'lancer', 'terminer', 'valider', 'rejouer', 'commencer', 'belle'];
function agit(b) { if (!b || b.disabled) return; wake(); if (!MUETS.includes(b.dataset.a)) play('touche'); ACTES[b.dataset.a](b.dataset.v, b); }
// Les quilles répondent dès que le doigt se pose : le lecteur doit aller vite.
const VIFS = ['touche', 'chien'];
ecran.addEventListener('pointerdown', e => { const b = e.target.closest('[data-a]'); if (b && !e.button && VIFS.includes(b.dataset.a)) agit(b); });
ecran.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !(VIFS.includes(b.dataset.a) && e.detail)) agit(b); });
ecran.addEventListener('input', e => { const i = e.target.dataset.nom; if (i != null) { save.equipes[i].nom = e.target.value; persist(); $('alerte').hidden = true; } });
ecran.addEventListener('keydown', e => { if (e.target.dataset?.nom != null && e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
$('reprendre').onclick = () => { wake(); play('touche'); demarre(); };

// iPhone : ni zoom ni défilement de la page.
const stop = e => { if (e.cancelable) e.preventDefault(); }, dur = { passive: false };
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, dur);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('dialog,.defile')) stop(e); }, dur);
document.addEventListener('contextmenu', stop);

/* ---------- règles et réglages ---------- */
const boite = $('reglages');
$('ouvrir').onclick = () => { wake(); pause(); $('son').checked = save.son; $('arreter').hidden = !P() || P().phase === 'fin' || ou === 'accueil'; boite.showModal(); boite.scrollTop = 0; };
$('fermer').onclick = () => boite.close();
$('son').onchange = e => { save.son = e.target.checked; enable(save.son); persist(); wake(); };
$('arreter').onclick = () => { boite.close(); clearInterval(boucle); boucle = 0; ACTES.equipes(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); sleep(); } else wake(); });
addEventListener('pagehide', pause);

enable(save.son); accueil(); document.fonts?.ready.then(place);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
