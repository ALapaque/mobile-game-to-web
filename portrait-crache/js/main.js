import * as R from './regles.js';
import { THEMES } from './questions.js';
import { save, persist } from './save.js';
import { NB, PEINTURES, tableau, lama, tache, nomModele } from './dessins.js';
import { installe, TOUT } from './musee.js';
import { play, plaf, wake, sleep, enable } from './audio.js';

const $ = id => document.getElementById(id), ecran = $('ecran');
const html = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const nom = i => save.joueurs[i].nom.trim() || `Joueur ${i + 1}`, N = i => html(nom(i)), K = i => save.joueurs[i].k;
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, hasard = (a, b) => a + Math.random() * (b - a);
const MURS = ['#0d7a63', '#2a4fc4', '#a3264a', '#5b3aa8'];
const P = () => save.partie, question = () => P().questions[P().q], phrase = q => `Qui ${html(q)}\u00a0?`;
const liste = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l.at(-1) : l[0];
let vue = 0, etat = {}, chezSoi = true;   // vue : change à chaque écran, pour abandonner les minuteries de l'écran précédent
const plus = (ms, f) => { const v = vue; setTimeout(() => { if (v === vue) f(); }, ms); };

function salle() {
  const p = P(), s = chezSoi || !p ? 0 : p.q % 4; document.body.dataset.salle = s; document.querySelector('meta[name=theme-color]').content = MURS[s];
  installe(chezSoi || !p ? 2 : p.phase === 'fin' ? TOUT : 1 + Math.round((TOUT - 1) * (p.q + (p.phase === 'verdict' ? 1 : p.i / p.n)) / p.questions.length), chezSoi || !p ? 0 : p.salles.length, !chezSoi && p?.phase === 'fin');
}
function montre(contenu, classe = '') { vue++; etat = {}; document.querySelectorAll('.vole').forEach(e => e.remove()); ecran.className = classe; ecran.innerHTML = contenu; ecran.scrollTop = 0; salle(); ecran.querySelectorAll('.ajuste').forEach(ajuste); }
/** Réduit le texte jusqu'à ce que son mot le plus long tienne sans être coupé. */
function ajuste(e) { e.style.fontSize = ''; let t = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > e.clientWidth + 1 && t > 12) e.style.fontSize = (t -= 1) + 'px'; }
document.fonts?.ready.then(() => ecran.querySelectorAll('.ajuste').forEach(ajuste));
function aller() { persist(); ECRANS[P().phase](); }

/* ---------- accueil et modèles ---------- */
function accueil() {
  chezSoi = true; const reprise = P() && P().phase !== 'fin', k = i => save.joueurs[i]?.k ?? i;
  montre(`<h1 id="titre"><span>Portrait</span><span>craché</span></h1><p id="pitch">Qui de vous ferait ça ? Votez en secret, le lama recrache tout.</p>
<div id="vitrine"><div class="pendu a">${tableau(k(0))}</div><div class="pendu b">${tableau(k(1))}</div><div class="pendu c">${tableau(k(2), 'choc')}<i class="jet">${tache(PEINTURES[0], 4)}</i></div><div class="bete">${lama('plein')}</div></div>
<div class="bas">${reprise ? '<button class="gros" data-a="reprendre">Reprendre la partie</button><button class="gros clair" data-a="joueurs">Nouvelle partie</button>' : '<button class="gros" data-a="joueurs">Jouer</button>'}</div>`, 'accueil');
}
function joueurs(garde) {
  chezSoi = true; const y = garde ? ecran.querySelector('.defile')?.scrollTop : 0, n = save.joueurs.length;
  montre(`<h2 class="titre2">Qui pose pour le peintre ?</h2><div class="defile"><ul class="liste">${save.joueurs.map((j, i) => `<li><button class="modele" data-a="modele" data-v="${i}" aria-label="Changer le portrait de ${N(i)}, ${nomModele(j.k)}">${tableau(j.k)}</button><input data-nom="${i}" maxlength="12" value="${html(j.nom)}" placeholder="Joueur ${i + 1}" aria-label="Nom du joueur ${i + 1}" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="words" enterkeyhint="next">${n > R.MIN ? `<button class="ote" data-a="ote" data-v="${i}" aria-label="Retirer ${N(i)}">×</button>` : ''}</li>`).join('')}</ul>
${n < R.MAX ? '<button class="ajout" data-a="ajoute">Ajouter un joueur</button>' : ''}
<section class="carte"><h3>Nombre de questions</h3><div class="choix trois">${R.LONGUEURS.map(x => `<button data-a="nb" data-v="${x}" aria-pressed="${save.nb === x}">${x}</button>`).join('')}</div></section>
<section class="carte"><h3>Sujets</h3><div class="choix">${Object.entries(THEMES).map(([k, t]) => `<button data-a="theme" data-v="${k}" aria-pressed="${save.themes.includes(k)}">${t.nom}</button>`).join('')}</div></section></div>
<div class="bas"><p id="alerte" role="alert" hidden></p><button class="gros" data-a="commencer">Ouvrir le musée</button></div>`, garde ? 'fige' : '');
  if (garde) ecran.querySelector('.defile').scrollTop = y;
}
const libres = () => [...Array(NB).keys()].filter(k => !save.joueurs.some(j => j.k === k));
const retient = q => { save.vus = [...save.vus.filter(x => x !== q), q].slice(-400); };
function nouvelle() { chezSoi = false; const q = R.tirer(save.themes, save.vus, save.nb); q.forEach(retient); save.partie = R.creer(save.joueurs.length, q); aller(); }

/* ---------- la question, puis le téléphone fait le tour ---------- */
function laQuestion() {
  const p = P(), i = R.votant(p, 0); play('page');
  montre(`<div class="haut"><p class="suivi">Question ${p.q + 1} sur ${p.questions.length}</p></div><div class="pancarte"><p class="q">${phrase(question())}</p></div>
<div class="bete">${lama()}</div><div class="bas"><p class="consigne">${N(i)}, lis la question à voix haute, puis vote sans rien montrer.</p><button class="gros" data-a="voter">Voter en secret</button><button class="lien" data-a="autre">Changer de question</button></div>`, 'question');
}
function passe() {
  const p = P(), i = R.votant(p); if (!p.i) return laQuestion();
  montre(`<div class="haut"><h1 class="ajuste">À toi, ${N(i)}</h1><p>Prends le téléphone, puis vote à l’abri des regards.</p></div>
<div class="bete" style="--plein:${p.i / p.n}">${lama('avale')}</div><p class="bouche">${p.i} vote${p.i > 1 ? 's' : ''} en bouche</p>
<div class="bas"><button class="gros" data-a="voter">C’est moi, ${N(i)}</button></div>`, 'passe');
  play('avale', 1 + p.i * .04);
}
const colonnes = n => n < 5 ? 2 : n < 10 ? 3 : 4;
const mur = (balise, f, plusCadre = () => '') => { const n = save.joueurs.length, c = colonnes(n); return `<div class="cimaise${c > 3 ? ' serre' : ''}" style="--col:${c};--lig:${Math.ceil(n / c)}">${save.joueurs.map((j, i) => `<${balise} class="place" ${f(i)}><span class="cadre">${tableau(j.k)}${plusCadre(i)}</span><span class="nom">${N(i)}</span></${balise}>`).join('')}</div>`; };
function vote() {
  montre(`<div class="haut"><h1 class="q petit">${phrase(question())}</h1></div>${mur('button', i => `data-a="choisir" data-v="${i}" aria-pressed="false"`)}
<div class="bas"><button class="gros" data-a="valider" disabled>Touche un portrait</button></div>`, 'vote');
}

/* ---------- le lama recrache ---------- */
function crache() {
  const p = P(), n = p.n, c = Array(n).fill(0);
  montre(`<div class="haut"><h1 class="q petit">${phrase(question())}</h1></div>${mur('div', () => '', () => '<b class="voix" hidden></b>')}
<button class="bete cracheur" data-a="crache" aria-label="Faire cracher un vote au lama">${lama()}</button><p class="bouche" aria-live="polite"></p>`, 'crache');
  const places = [...ecran.querySelectorAll('.place')], bete = ecran.querySelector('.cracheur'), texte = ecran.querySelector('.bouche'); let vol = 0, fini = false;
  const dit = () => { const r = n - p.fait; bete.style.setProperty('--plein', r / n); texte.textContent = !p.fait ? 'Touchez le lama !' : r ? `Encore ${r} vote${r > 1 ? 's' : ''} en bouche` : 'La bouche est vide…'; };
  const pose = (cible, k, anime) => {
    const cadre = places[cible].querySelector('.cadre'), v = cadre.querySelector('.voix'), g = p.q * 31 + k * 7 + 3, i = c[cible]++;
    // Les taches tournent autour du visage, pour qu'on reconnaisse toujours le modèle
    const [x, y] = [[24, 76], [78, 26], [72, 80], [22, 24], [50, 90], [84, 54], [12, 50], [50, 12]][i % 8];
    v.insertAdjacentHTML('beforebegin', `<i class="plaf${anime ? ' neuf' : ''}" style="left:${x}%;top:${y}%">${tache(PEINTURES[k % PEINTURES.length], g)}</i>`);
    v.hidden = false; v.textContent = c[cible]; if (anime) { v.classList.remove('pop'); void v.offsetWidth; v.classList.add('pop'); cadre.classList.remove('secoue'); void cadre.offsetWidth; cadre.classList.add('secoue'); }
  };
  for (let k = 0; k < p.fait; k++) pose(p.tirs[k], k, false);
  const termine = () => { if (fini) return; fini = true; plus(calme ? 500 : 1500, () => { R.clore(p); aller(); }); };
  etat.crache = () => {
    if (p.fait >= n || vol > 1) return; const k = p.fait++, cible = p.tirs[k], dernier = p.fait === n; persist(); dit(); vol++;
    const L = bete.querySelector('.lama'); L.classList.remove('jette'); void L.getBoundingClientRect(); L.classList.add('jette'); play('crache', hasard(.9, 1.15));
    const a = bete.getBoundingClientRect(), b = places[cible].querySelector('.cadre').getBoundingClientRect(), x0 = a.left + a.width / 2, y0 = a.top + a.height * .56, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
    const arrive = () => { vol--; pose(cible, k, true); plaf(hasard(.85, 1.2)); play('note', 1 + c[cible] * .12, .05); if (dernier) termine(); };
    if (calme) return arrive();
    // Le dernier vote part en cloche et au ralenti
    const f = document.createElement('i'), dt = dernier ? 950 : 380, h = dernier ? innerHeight * .16 : 30, v = vue; f.className = 'vole'; f.innerHTML = tache(PEINTURES[k % PEINTURES.length], k + 3); document.body.append(f); if (dernier) play('roulement', 1.6);
    f.animate([0, .25, .5, .75, 1].map(t => ({ transform: `translate(${x0 + (x1 - x0) * t}px,${y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * h}px) scale(${.35 + t * .75}) rotate(${t * 200}deg)` })), { duration: dt, easing: 'linear', fill: 'forwards' }).onfinish = () => { f.remove(); if (v === vue) arrive(); };
  };
  dit(); if (p.fait >= n) termine();
}

/* ---------- le tableau de la question ---------- */
const TITRES = ['C’est tout toi', 'Plus vrai que nature', 'Quelle ressemblance', 'Ça se voit de loin', 'Un chef-d’œuvre', 'Le trait est juste'];
const majuscule = s => s[0].toUpperCase() + s.slice(1);
const eclabousse = (k, voix) => [[12, 80], [84, 20], [80, 84], [16, 18], [50, 96], [92, 52], [6, 48]].slice(0, Math.min(7, voix)).map(([x, y], i) => `<i class="plaf neuf" style="left:${x}%;top:${y}%;animation-delay:${.35 + i * .09}s">${tache(PEINTURES[(i + k) % PEINTURES.length], i * 5 + k + 2)}</i>`).join('');
function verdict() {
  const p = P(), s = p.salles.at(-1), e = s.elus, voix = e.length ? R.compte(s.votes, p.n)[e[0]] : 0, dernier = p.q + 1 >= p.questions.length;
  const bouton = `<div class="bas"><button class="gros" data-a="suivante">${dernier ? 'Voir l’exposition' : 'Question suivante'}</button></div>`;
  if (!e.length) {
    montre(`<div class="haut"><h1 class="ajuste">Aucune majorité</h1><p>Que des avis différents. Le lama n’y comprend rien.</p></div><div class="bete seul">${lama('perdu')}</div><div class="cartel"><p>${phrase(s.q)}</p><small>Ce tableau part au grenier.</small></div>${bouton}`, 'verdict'); play('rire'); return;
  }
  const uni = voix === p.n, titre = uni ? 'À\u00a0l’unanimité\u00a0!' : e.length > 1 ? 'Ex æquo !' : TITRES[p.q * 5 % TITRES.length] + '\u00a0!';
  montre(`<div class="haut"><h1 class="ajuste">${titre}</h1></div><div class="chevalet" style="--n:${Math.min(e.length, 3)};--l:${Math.ceil(e.length / 3)}">${e.map((i, k) => `<span class="cadre grand" style="--i:${k}">${tableau(K(i), 'choc')}${eclabousse(K(i) + k, voix)}</span>`).join('')}</div>
<div class="cartel"><h2 class="ajuste">${html(liste(e.map(nom)))}</h2><p>${html(majuscule(s.q))}.</p><small>${voix} vote${voix > 1 ? 's' : ''}${e.length > 1 ? ' chacun' : ` sur ${p.n}`}</small></div>${bouton}`, 'verdict');
  play('oh', 1, .1); for (let i = 0; i < Math.min(4, voix); i++) plaf(1, .35 + i * .09); play('bravo', 1, .6); if (uni) pluie(20);
}
function pluie(n) {
  if (calme) return;
  for (let i = 0; i < n; i++) { const f = document.createElement('i'); f.className = 'vole pluie'; f.style.cssText = `left:${hasard(0, 100)}%;--t:${hasard(24, 60)}px`; f.innerHTML = tache(PEINTURES[i % 6], i + 50); document.body.append(f); f.animate([{ transform: 'translateY(-90px)' }, { transform: `translateY(${innerHeight + 90}px) rotate(${hasard(-90, 90)}deg)` }], { duration: hasard(1500, 3000), delay: hasard(0, 900), easing: 'ease-in', fill: 'both' }).onfinish = () => f.remove(); }
}

/* ---------- le vernissage ---------- */
function fin() {
  const p = P(), pts = R.points(p), top = Math.max(...pts), rang = pts.map((_, i) => i).sort((a, b) => pts[b] - pts[a] || R.tableaux(p, b).length - R.tableaux(p, a).length), g = rang.filter(i => pts[i] === top);
  montre(`<div class="haut"><h1 class="ajuste">Le vernissage</h1><p>${top ? `${html(liste(g.map(nom)))} ${g.length > 1 ? 'connaissent' : 'connaît'} tout le monde par cœur.` : 'Vous n’étiez d’accord sur rien, bravo.'}</p></div>
<div class="defile"><ul class="expo">${rang.map((i, r) => { const t = R.tableaux(p, i); return `<li class="${top && pts[i] === top ? 'gagne' : ''}" style="--i:${r}"><span class="cadre">${tableau(K(i))}${t.length ? eclabousse(K(i), Math.min(3, t.length)) : ''}</span><div><h3>${N(i)}</h3>${t.length ? t.map(x => `<p>${html(majuscule(x.q))}.</p>`).join('') : '<p class="rien">Un mystère pour tout le monde.</p>'}</div><strong>${pts[i]}<small>point${pts[i] > 1 ? 's' : ''}</small></strong></li>`; }).join('')}</ul>
<p class="regle">1 point par vote avec la majorité, 2 quand tu as voté pour toi à raison.</p></div>
<div class="bas"><button class="gros" data-a="rejouer">Nouvelle exposition</button><button class="lien" data-a="joueurs">Changer les joueurs</button></div>`, 'fin');
  play('fin'); play('bravo', 1, .7); pluie(26);
}
const ECRANS = { question: laQuestion, passe, crache, verdict, fin };

/* ---------- boutons ---------- */
const ACTES = {
  reprendre: () => { chezSoi = false; ECRANS[P().phase](); },
  joueurs: () => { save.partie = null; persist(); joueurs(); },
  modele: v => { const j = save.joueurs[v], l = libres(); if (!l.length) return; j.k = l.find(k => k > j.k) ?? l[0]; persist(); play('page', 1.2); joueurs(true); },
  ote: v => { save.joueurs.splice(v, 1); persist(); joueurs(true); },
  ajoute: () => { save.joueurs.push({ nom: '', k: libres()[0] }); persist(); joueurs(true); play('choix'); const e = ecran.querySelector('.liste li:last-child input'); e.focus(); e.scrollIntoView({ block: 'center' }); },
  nb: v => { save.nb = +v; persist(); joueurs(true); },
  theme: v => { const t = save.themes, a = t.includes(v); if (a && t.length === 1) return; save.themes = a ? t.filter(k => k !== v) : [...t, v]; persist(); joueurs(true); },
  commencer: () => {
    const vus = new Set(); for (let i = 0; i < save.joueurs.length; i++) { const k = nom(i).toLowerCase(); if (vus.has(k)) { const a = $('alerte'); a.textContent = `Deux joueurs s’appellent ${nom(i)}. Change un des deux noms.`; a.hidden = false; ecran.querySelector(`[data-nom="${i}"]`).focus(); return; } vus.add(k); }
    nouvelle();
  },
  autre: () => { const p = P(), [q] = R.tirer(save.themes, save.vus, 1, p.questions); if (!q) return; retient(q); p.questions[p.q] = q; aller(); },
  voter: vote,
  choisir: (v, b) => { ecran.querySelectorAll('.place').forEach(x => x.setAttribute('aria-pressed', x === b)); etat.cible = +v; const t = ecran.querySelector('[data-a=valider]'); t.disabled = false; t.textContent = `Voter pour ${+v === R.votant(P()) ? 'moi' : nom(+v)}`; play('choix', 1 + v * .04); },
  valider: () => { if (etat.cible == null) return; R.voter(P(), etat.cible); aller(); },
  crache: () => etat.crache?.(),
  suivante: () => { R.suivante(P()); aller(); },
  rejouer: nouvelle,
};
// Un double appui ne doit pas voter ni passer l'écran d'après à la place du joueur suivant
let change = 0;
ecran.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a, avant = vue;
  if (a !== 'crache' && performance.now() - change < 350) return;
  wake(); if (!['choisir', 'crache', 'modele', 'ajoute'].includes(a)) play('touche'); ACTES[a](b.dataset.v, b); if (vue !== avant && !['modele', 'ote', 'ajoute', 'nb', 'theme'].includes(a)) change = performance.now();
});
ecran.addEventListener('input', e => { const i = e.target.dataset.nom; if (i != null) { save.joueurs[i].nom = e.target.value; persist(); $('alerte').hidden = true; } });
ecran.addEventListener('keydown', e => { const i = e.target.dataset?.nom; if (i != null && e.key === 'Enter') { e.preventDefault(); const s = ecran.querySelector(`[data-nom="${+i + 1}"]`); s ? s.focus() : e.target.blur(); } });

// iPhone : ni zoom ni défilement de la page.
const stop = e => { if (e.cancelable) e.preventDefault(); }, dur = { passive: false };
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, dur);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('dialog,.defile')) stop(e); }, dur);
document.addEventListener('contextmenu', stop);

/* ---------- règles et réglages ---------- */
const boite = $('reglages');
$('ouvrir').onclick = () => { wake(); $('son').checked = save.son; $('arreter').hidden = !P() || P().phase === 'fin' || chezSoi; boite.showModal(); boite.scrollTop = 0; };
$('fermer').onclick = () => boite.close(); boite.onclick = e => { if (e.target === boite && e.clientY < boite.getBoundingClientRect().top) boite.close(); };
$('son').onchange = e => { save.son = e.target.checked; enable(save.son); persist(); wake(); };
$('arreter').onclick = () => { boite.close(); const p = P(); if (p.salles.length) { p.phase = 'fin'; aller(); } else ACTES.joueurs(); };
document.addEventListener('visibilitychange', () => { document.hidden ? sleep() : wake(); });

enable(save.son); accueil();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
