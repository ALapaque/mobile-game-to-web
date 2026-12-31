import * as R from './regles.js';
import { PAQUETS, LIEUX, QUESTIONS, court, image } from './lieux.js';
import { save, persist } from './save.js';
import { AGENTS, agent, taupe, devoile, creuseur, taupiniere, scenetaupe, affiche, enterres } from './dessins.js';
import { play, wake, sleep, enable } from './audio.js';
import { scores } from '../../js/scores.js';

const $ = id => document.getElementById(id), ecran = $('ecran'), corps = document.body;
const html = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const nom = i => save.joueurs[i].nom.trim() || `Joueur ${i + 1}`, N = i => html(nom(i)), K = i => save.joueurs[i].k;
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasard = (a, b) => a + Math.random() * (b - a);
const raz = scores({ joueurs: () => save.joueurs, persist, son: () => { wake(); play('touche'); } });
const P = () => save.partie;
let vue = 0, etat = {};   // vue : change à chaque écran, pour abandonner les minuteries de l'écran précédent
const plus = (ms, f) => { const v = vue; setTimeout(() => { if (v === vue) f(); }, ms); };

/* ---------- la galerie : elle avance avec ce qui est public, joueurs passés puis temps écoulé ---------- */
const BUTTES = 7; let levees = -1;
$('buttes').innerHTML = Array.from({ length: BUTTES }, (_, i) => `<span style="left:${8 + i * 14}%">${taupiniere(i)}</span>`).join('');
$('galerie').insertAdjacentHTML('beforeend', creuseur);
function creuse(p, bruit) {
  p = Math.min(1, Math.max(0, p)); $('galerie').style.setProperty('--p', p.toFixed(4));
  const n = Math.min(BUTTES, Math.floor(p * 100 / 14.200 + .45)); if (n === levees) return;
  [...$('buttes').children].forEach((b, i) => b.classList.toggle('la', i < n)); if (bruit && n > levees) { play('creuse', hasard(.9, 1.15)); play('surgit', 1, .2); } levees = n;
}
function montre(contenu, genre = '') { vue++; clearInterval(etat.horloge); etat.veille?.release?.().catch?.(() => { }); etat = {}; corps.className = genre; ecran.innerHTML = contenu; ecran.scrollTop = 0; ecran.querySelectorAll('.haut h1').forEach(ajuste); }
// Réduit le texte jusqu'à ce que son mot le plus long tienne sans être coupé.
function ajuste(e) { if (!e) return; e.style.fontSize = ''; let t = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > e.clientWidth + 1 && t > 12) e.style.fontSize = (t -= 1) + 'px'; }
document.fonts?.ready.then(() => ecran.querySelectorAll('.haut h1').forEach(ajuste));
function aller(phase) { P().phase = phase; persist(); ECRANS[phase](); }

/* ---------- accueil et équipe ---------- */
function accueil() {
  montre(`<h1 id="titre"><span>Taupe</span><b>Secret</b></h1><div id="affiche">${affiche}</div>
<div class="bas"><p id="pitch">Tout le monde connaît le lieu secret, sauf la taupe. Un seul téléphone, de 3 à 12 joueurs.</p>${P() && P().phase !== 'fin' ? '<button class="gros" data-a="reprendre">Reprendre la partie</button><button class="gros clair" data-a="equipe">Nouvelle partie</button>' : '<button class="gros" data-a="equipe">Jouer</button>'}</div>`, 'accueil');
}
function equipe(garde) {
  const y = garde ? ecran.querySelector('.defile')?.scrollTop : 0, n = save.joueurs.length;
  montre(`<h2 class="titre2">Les agents</h2><div class="defile"><ul class="liste">${save.joueurs.map((j, i) => `<li><button class="tete-b" data-a="look" data-v="${i}" aria-label="Changer l’agent de ${N(i)}">${agent(j.k, true)}</button><input data-nom="${i}" maxlength="12" value="${html(j.nom)}" placeholder="Joueur ${i + 1}" aria-label="Nom du joueur ${i + 1}" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="words" enterkeyhint="next">${n > R.MIN ? `<button class="ote" data-a="ote" data-v="${i}" aria-label="Retirer ${N(i)}">×</button>` : ''}</li>`).join('')}</ul>
${n < R.MAX ? '<button class="ajout" data-a="ajoute">Ajouter un joueur</button>' : ''}${raz.bouton(true)}
<div class="carte"><div class="regle"><div><b>Durée de l’enquête</b><small>En minutes</small></div><div class="pas"><button data-a="duree" data-v="-1" aria-label="Moins" ${save.duree <= R.DUREE[0] ? 'disabled' : ''}>−</button><span>${save.duree}</span><button data-a="duree" data-v="1" aria-label="Plus" ${save.duree >= R.DUREE[1] ? 'disabled' : ''}>+</button></div></div>
<label class="regle"><div><b>Jouer un personnage</b><small>Chacun reçoit un rôle à tenir dans le lieu</small></div><input type="checkbox" class="bascule" data-roles ${save.roles ? 'checked' : ''}></label></div>
<div class="carte"><b>Lieux</b><div class="themes">${Object.entries(PAQUETS).map(([k, t]) => `<button data-a="paquet" data-v="${k}" aria-pressed="${save.paquets.includes(k)}">${t.nom}</button>`).join('')}</div></div></div>
<div class="bas"><p id="alerte" role="alert" hidden></p><button class="gros" data-a="distribuer">Distribuer le courrier</button></div>`, 'equipe' + (garde ? ' fixe' : ''));
  if (garde) ecran.querySelector('.defile').scrollTop = y;
}
const regler = () => { if (save.auto) save.duree = R.conseil(save.joueurs.length); persist(); };
const libres = () => AGENTS.map((_, k) => k).filter(k => !save.joueurs.some(j => j.k === k));
function nouvelle() { save.partie = R.creer(save.joueurs.length, save); save.vus = [...save.vus, P().lieu].slice(-40); play('debut'); creuse(0); aller('distribue'); }

/* ---------- l'enveloppe ---------- */
// Même enveloppe, même carte, même bruit et mêmes mouvements pour tous : seul le texte lu de près diffère.
function carte(i) {
  const p = P(), t = i === p.taupe, l = LIEUX[p.lieu];
  return `<div class="vue">${t ? scenetaupe : image(p.lieu)}</div><div class="mot"><small>${t ? 'Ta mission' : 'Le lieu secret'}</small><b>${t ? 'Tu es la taupe' : html(l.nom)}</b><p>${save.roles ? t ? 'Ton personnage : à inventer' : html(l.roles[p.roles[i]]) : t ? 'Devine où sont les autres' : 'Démasque la taupe'}</p></div>`;
}
function ouvrir(i, consigne, suite, texte) {
  montre(`<div class="haut"><h1>${N(i)}</h1><p>${consigne}</p></div><div class="table"><div class="pli"><div class="dos"></div><div class="rabat"></div><div class="lettre"></div><div class="face"><span class="adresse"><small>Pour</small>${N(i)}</span><span class="timbre">${agent(K(i), true)}</span><span class="tampon">Taupe secret</span></div></div></div>
<div class="bas"><button class="gros" id="tenir">Maintiens pour ouvrir</button><button class="gros clair discret" id="suite">${texte}</button></div>`, 'pose');
  const pli = ecran.querySelector('.pli'), lettre = pli.querySelector('.lettre'), b = $('tenir'); let t0 = 0, actif = null, vide;
  const lever = id => { if (actif != null) return; actif = id; t0 = performance.now(); clearTimeout(vide); wake(); play('enveloppe'); lettre.innerHTML = carte(i); ajuste(lettre.querySelector('b')); pli.classList.add('ouvert'); b.classList.add('tenu'); };
  const baisser = () => {
    if (actif == null) return; actif = null; pli.classList.remove('ouvert'); b.classList.remove('tenu'); lettre.classList.add('vite'); lettre.textContent = '';
    vide = setTimeout(() => lettre.classList.remove('vite'), 60);
    if (performance.now() - t0 > 350) { $('suite').classList.remove('discret'); b.textContent = 'Revoir ma carte'; }
  };
  for (const el of [b, pli]) { el.addEventListener('pointerdown', ev => { if (ev.button) return; ev.preventDefault(); lever(ev.pointerId); }); el.addEventListener('touchstart', stop, dur); }
  b.addEventListener('keydown', ev => { if ((ev.key === ' ' || ev.key === 'Enter') && !ev.repeat) { ev.preventDefault(); lever('clavier'); } });
  b.addEventListener('keyup', ev => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); baisser(); } });
  etat.baisser = id => { if (id == null || id === actif) baisser(); };
  $('suite').onclick = () => { if (actif == null) { play('touche'); suite(); } };
}
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => etat.baisser?.(e.pointerId));
addEventListener('blur', () => etat.baisser?.());
addEventListener('pointermove', e => etat.bouge?.(e));
function distribue() {
  const p = P(), n = save.joueurs.length; if (p.i >= n) return aller('enquete');
  ouvrir(p.i, 'À toi. Que personne d’autre ne regarde.', () => { p.i++; aller(p.i >= n ? 'enquete' : 'distribue'); }, p.i + 1 < n ? `Passe à ${N(p.i + 1)}` : 'Tout le monde a lu');
  creuse(p.i / n, p.i > 0);
}

/* ---------- l'enquête ---------- */
const temps = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const planche = f => `<div class="planche" style="--lig:${Math.ceil(P().planche.length / 4)}">${P().planche.map((k, i) => f(k, i)).join('')}</div>`;
let question = null;
function enquete() {
  const p = P(); if (p.reste <= 0) return aller('accuse');
  montre(`<div class="haut"><button id="temps" data-a="pause" aria-label="Mettre en pause"></button><p id="annonce"></p></div>
${planche(k => `<figure>${image(k)}<figcaption>${court(k)}</figcaption></figure>`)}
<div class="bas"><div class="duo"><button class="gros" data-a="accuser">Accuser</button><button class="gros clair" data-a="devoiler">Je suis la taupe !</button></div><div class="duo"><button class="lien" data-a="question">Une idée de question</button><button class="lien" data-a="oubli">Revoir ma carte</button></div></div>`, 'enquete');
  const dire = () => { $('annonce').innerHTML = etat.pause ? 'En pause. Touche l’heure pour reprendre.' : question ? `« ${question} »` : `<b>${N(p.debut)}</b> pose la première question à quelqu’un.`; };
  let fin = Date.now() + p.reste * 1000, garde = p.reste, sec = null;
  const pas = () => {
    if (etat.pause) return; p.reste = Math.max(0, (fin - Date.now()) / 1000); const s = Math.ceil(p.reste);
    if (s !== sec) { sec = s; $('temps').textContent = temps(s); corps.classList.toggle('presse', s <= 30); if (s <= 10 && s > 0) play('tic', s % 2 ? 1 : 1.15); }
    creuse(1 - p.reste / p.duree, true); if (garde - p.reste > 3) { garde = p.reste; persist(); }
    if (p.reste <= 0) { clearInterval(etat.horloge); play('alarme'); play('alarme', 1, .75); aller('accuse'); }
  };
  const horloge = () => { clearInterval(etat.horloge); etat.horloge = setInterval(pas, 200); };
  etat.basculer = () => { etat.pause = !etat.pause; corps.classList.toggle('pause', etat.pause); if (!etat.pause) { fin = Date.now() + p.reste * 1000; horloge(); } else { clearInterval(etat.horloge); persist(); } $('temps').setAttribute('aria-label', etat.pause ? 'Reprendre' : 'Mettre en pause'); dire(); };
  etat.dire = dire; etat.garde = persist; dire(); $('temps').textContent = temps(Math.ceil(p.reste)); levees = levees < 0 ? 0 : levees; pas(); if (p.reste > 0) horloge(); eveille();
}
// L'écran reste allumé pendant l'enquête, quand le téléphone le permet.
function eveille() { const v = vue; if (!document.hidden) navigator.wakeLock?.request('screen').then(w => { v === vue ? etat.veille = w : w.release(); }).catch(() => { }); }
const equipes = f => { const n = save.joueurs.length, c = n < 5 ? 2 : n < 10 ? 3 : 4; return `<div class="agents${c > 3 ? ' serre' : ''}" style="--col:${c};--lig:${Math.ceil(n / c)}">${save.joueurs.map((j, i) => `<button class="suspect" style="--i:${i}" data-v="${i}" ${f}>${agent(j.k)}<span>${N(i)}</span></button>`).join('')}</div>`; };
function oubli() { montre(`<div class="haut"><h1>Qui a oublié ?</h1><p>Prends le téléphone, puis touche ton agent.</p></div>${equipes('data-a="revoir"')}<div class="bas"><button class="gros clair" data-a="retour">Retour à l’enquête</button></div>`, 'choix'); }
function accuse() {
  const fini = P().reste <= 0; if (fini) creuse(1);
  montre(`<div class="haut"><h1>${fini ? 'Temps écoulé !' : 'Qui est la taupe ?'}</h1><p>${fini ? 'Mettez-vous d’accord, puis touchez le suspect.' : 'Une seule accusation. Choisissez bien.'}</p></div>${equipes('data-a="vise" aria-pressed="false"')}
<div class="bas"><button class="gros" data-a="eclairer" disabled>Choisissez un suspect</button>${fini ? '<button class="lien" data-a="egalite">Impossible de se mettre d’accord</button>' : '<button class="lien" data-a="retour">Retour à l’enquête</button>'}</div>`, 'choix');
}

/* ---------- la lampe ---------- */
const FINS = {
  lampe: ['La taupe est démasquée !', 'Bien vu, les agents.'], erreur: ['Ce n’était pas la taupe !', 'La vraie taupe a filé.'],
  egalite: ['La taupe a filé !', 'Personne ne l’a démasquée.'],
};
function lampe() {
  const p = P(), i = p.cible, X = 7, Y = 8;
  montre(`<div class="haut"><h1 id="t1">${N(i)}</h1><p id="t2">Passe la lampe sur tout le suspect.</p></div><div class="cave" role="button" tabindex="0" aria-label="Éclairer ${N(i)}"><div class="figure">${agent(K(i))}</div></div><div id="noir"><i style="left:12%;top:30%"></i><i style="left:80%;top:38%"></i><i style="left:16%;top:70%"></i></div>
<div class="bas"><button class="gros discret" id="suite">Voir le résultat</button><button class="lien" id="tout">Allumer d’un coup</button></div>`, 'lampe');
  const cave = ecran.querySelector('.cave'), noir = $('noir'), fig = ecran.querySelector('.figure'); let vus = new Set(), doigt = null, fini = false;
  const eclaire = (x, y) => {
    noir.style.setProperty('--x', x + 'px'); noir.style.setProperty('--y', y + 'px'); const c = fig.getBoundingClientRect();
    for (let a = 0; a < X; a++) for (let b = 0; b < Y; b++) if (Math.hypot(c.left + (a + .5) / X * c.width - x, c.top + (b + .5) / Y * c.height - y) < 58) vus.add(a + b * X);
    if (vus.size >= X * Y * .86 && !fini) finir();
  };
  { const c = cave.getBoundingClientRect(); noir.style.setProperty('--x', c.left + c.width * .5 + 'px'); noir.style.setProperty('--y', c.top + c.height * .92 + 'px'); play('lampe'); }
  const zone = e => { if (e.button || fini || e.target.closest('button,a')) return; e.preventDefault(); wake(); doigt = e.pointerId; noir.classList.add('tenue'); eclaire(e.clientX, e.clientY); };
  ecran.addEventListener('pointerdown', zone); etat.bouge = e => { if (e.pointerId === doigt && !fini) eclaire(e.clientX, e.clientY); }; etat.baisser = id => { if (id == null || id === doigt) doigt = null; };
  const v0 = vue, fin = setInterval(() => { if (vue !== v0) { ecran.removeEventListener('pointerdown', zone); clearInterval(fin); } }, 500);
  cave.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); $('tout')?.click(); } });
  $('tout').onclick = () => { if (!fini) finir(); };
  function finir() { fini = true; $('tout').remove(); if (!P().gagne) solde(R.accuser(p, i), 'lampe'); $('t2').textContent = 'Et sous l’imperméable, il y a…'; noir.classList.add('hesite'); play('roulement'); plus(calme ? 600 : 1750, reveler); }
  function reveler() {
    const g = R.accuser(p, i), oui = g.camp === 'agents'; play('lampe'); noir.remove(); corps.classList.add('allume'); fig.innerHTML = devoile(K(i), oui); fig.classList.add('jaillit'); play('tampon', 1, .1); play(oui ? 'gagne' : 'rate', 1, .35);
    $('t1').textContent = oui ? `${nom(i)} était la taupe !` : `${nom(i)} n’est pas la taupe`; $('t2').textContent = oui ? 'Pris la patte dans le sac.' : 'Oups. Toutes nos excuses.'; ajuste($('t1'));
    const s = $('suite'); s.classList.remove('discret'); s.onclick = () => { play('touche'); aller('fin'); };
  }
  if (p.gagne) { fini = true; $('tout').remove(); reveler(); }
}

/* ---------- la taupe se dévoile ---------- */
function devine() {
  montre(`<div class="haut"><h1>La taupe se dévoile</h1><p>Un seul essai : où étaient les autres ?</p></div>${planche(k => `<button data-a="pointe" data-v="${k}" aria-pressed="false">${image(k)}<span>${court(k)}</span></button>`)}
<div class="bas"><button class="gros" data-a="deviner" disabled>Touche un timbre</button><button class="lien" data-a="retour">Fausse alerte, on continue</button></div>`, 'devine');
}

/* ---------- fin ---------- */
function solde(g, phase = 'fin') { const p = P(); p.gagne = g; p.phase = phase; save.joueurs.forEach((j, i) => { j.pts += R.gain(p, i); }); persist(); }
function fin() {
  const p = P(), g = p.gagne, t = p.taupe, l = LIEUX[p.lieu], [titre, phrase] = g.par === 'lieu' ? g.camp === 'taupe' ? ['La taupe a tout compris !', 'Elle a trouvé le lieu.'] : ['La taupe s’est trompée !', `Elle a dit : ${html(LIEUX[p.essai]?.nom ?? '')}.`] : FINS[g.par];
  const rang = save.joueurs.map((_, i) => i).sort((a, b) => save.joueurs[b].pts - save.joueurs[a].pts);
  montre(`<div class="haut"><h1>${titre}</h1><p>${phrase}</p></div><div class="defile"><div class="bilan"><figure class="carton">${image(p.lieu)}<figcaption><small>Le lieu</small>${html(l.nom)}</figcaption></figure><figure class="carton mole">${taupe(K(t))}<figcaption><small>La taupe</small>${N(t)}</figcaption></figure></div>
<ul class="liste score">${rang.map((i, r) => { const x = R.gain(p, i); return `<li class="${x ? 'gagne' : ''}" style="--i:${r}">${i === t ? taupe(K(i)) : agent(K(i), true)}<div><b>${N(i)}</b>${save.roles || i === t ? `<small>${i === t ? 'La taupe' : html(l.roles[p.roles[i]])}</small>` : ''}</div><strong data-total>${x ? `<i>+${x}</i>` : ''}${save.joueurs[i].pts}</strong></li>`; }).join('')}</ul></div>
<div class="bas"><button class="gros" data-a="rejouer">Rejouer dans un autre lieu</button><div class="liens"><button class="lien" data-a="equipe">Changer les agents</button>${raz.bouton()}</div></div>`, 'fin');
  creuse(1); play('tampon'); if (g.par !== 'lampe') play(g.camp === 'taupe' && g.par !== 'lieu' ? 'rate' : 'gagne', 1, .3);
  if (!calme) for (let i = 0; i < 18; i++) { const f = document.createElement('i'), w = hasard(38, 66); f.className = 'vole'; f.innerHTML = image(p.planche[i % p.planche.length]); f.style.cssText = `left:${hasard(-4, 92)}%;width:${w}px`; corps.append(f); f.animate([{ transform: `rotate(${hasard(-40, 40)}deg)` }, { transform: `translate(${hasard(-90, 90)}px,${innerHeight + 140}px) rotate(${hasard(-400, 400)}deg)` }], { duration: hasard(2200, 4200), delay: hasard(0, 800), easing: 'cubic-bezier(.3,.2,.7,1)', fill: 'forwards' }).onfinish = () => f.remove(); }
}
const ECRANS = { distribue, enquete, accuse, lampe, fin };

/* ---------- boutons ---------- */
let restantes = [];
const ACTES = {
  reprendre: () => { const p = P(); levees = -1; creuse(p.phase === 'distribue' ? p.i / save.joueurs.length : 1 - p.reste / p.duree); ECRANS[p.phase](); },
  equipe: () => { save.partie = null; persist(); equipe(); },
  look: v => { const j = save.joueurs[v], l = libres(); if (l.length) { j.k = l.find(k => k > j.k) ?? l[0]; persist(); play('surgit'); equipe(true); } },
  ote: v => { save.joueurs.splice(v, 1); regler(); equipe(true); },
  ajoute: () => { save.joueurs.push({ nom: '', k: libres()[0] ?? 0, pts: 0 }); regler(); equipe(true); play('surgit'); const e = ecran.querySelector('.liste li:last-child input'); e.focus(); e.scrollIntoView({ block: 'center' }); },
  duree: v => { save.auto = false; save.duree += +v; persist(); equipe(true); },
  paquet: v => { const t = save.paquets, a = t.includes(v); if (a && t.length === 1) return; save.paquets = a ? t.filter(k => k !== v) : [...t, v]; persist(); equipe(true); },
  distribuer: () => {
    const vus = new Set(); for (let i = 0; i < save.joueurs.length; i++) { const k = nom(i).toLowerCase(); if (vus.has(k)) { const a = $('alerte'); a.textContent = `Deux joueurs s’appellent ${nom(i)}. Change un des deux noms.`; a.hidden = false; ecran.querySelector(`[data-nom="${i}"]`).focus(); return; } vus.add(k); }
    question = null; nouvelle();
  },
  pause: () => etat.basculer(),
  question: () => { if (etat.pause) etat.basculer(); if (!restantes.length) restantes = R.melange(QUESTIONS); question = restantes.pop(); etat.dire(); const a = $('annonce'); a.classList.remove('hop'); void a.offsetWidth; a.classList.add('hop'); },
  accuser: () => aller('accuse'),
  devoiler: devine, oubli,
  retour: () => aller('enquete'),
  revoir: v => ouvrir(+v, 'Que personne d’autre ne regarde.', () => aller('enquete'), 'Retour à l’enquête'),
  vise: (v, b) => { ecran.querySelectorAll('.suspect').forEach(x => x.setAttribute('aria-pressed', x === b)); etat.vise = +v; const t = ecran.querySelector('[data-a=eclairer]'); t.disabled = false; t.textContent = `Éclairer ${nom(+v)}`; play('pop', .8 + (v % 6) * .1); },
  eclairer: () => { if (etat.vise == null) return; P().cible = etat.vise; aller('lampe'); },
  egalite: () => { solde({ camp: 'taupe', par: 'egalite' }); fin(); },
  pointe: (v, b) => { ecran.querySelectorAll('.planche button').forEach(x => x.setAttribute('aria-pressed', x === b)); etat.vise = v; const t = ecran.querySelector('[data-a=deviner]'); t.disabled = false; t.textContent = `C’était ici : ${court(v)}`; play('pop'); },
  deviner: () => { if (!etat.vise) return; P().essai = etat.vise; solde(R.deviner(P(), etat.vise)); fin(); },
  rejouer: () => { question = null; nouvelle(); },
};
ecran.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; wake(); if (!['vise', 'pointe', 'look', 'ajoute'].includes(b.dataset.a)) play('touche'); ACTES[b.dataset.a](b.dataset.v, b); });
ecran.addEventListener('input', e => { const i = e.target.dataset.nom; if (i != null) { save.joueurs[i].nom = e.target.value; persist(); $('alerte').hidden = true; } });
ecran.addEventListener('change', e => { if ('roles' in e.target.dataset) { save.roles = e.target.checked; persist(); wake(); play('touche'); } });
ecran.addEventListener('keydown', e => { const i = e.target.dataset?.nom; if (i != null && e.key === 'Enter') { e.preventDefault(); const s = ecran.querySelector(`[data-nom="${+i + 1}"]`); s ? s.focus() : e.target.blur(); } });

// Sur iPhone : ni zoom ni défilement de la page.
const stop = e => { if (e.cancelable) e.preventDefault(); }, dur = { passive: false };
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, dur);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('dialog,.defile')) stop(e); }, dur);
document.addEventListener('contextmenu', stop);

/* ---------- règles et réglages ---------- */
const boite = $('reglages');
$('ouvrir').onclick = () => { wake(); $('son').checked = save.son; $('arreter').hidden = !P() || P().phase === 'fin' || !!$('titre'); raz.peindre(); boite.showModal(); boite.scrollTop = 0; };
$('fermer').onclick = () => boite.close(); boite.onclick = e => { if (e.target === boite && e.clientY < boite.getBoundingClientRect().top) boite.close(); };
$('son').onchange = e => { save.son = e.target.checked; enable(save.son); persist(); wake(); };
$('arreter').onclick = () => { save.partie = null; persist(); boite.close(); equipe(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { etat.baisser?.(); etat.garde?.(); sleep(); } else { wake(); if (etat.horloge) eveille(); } });

$('terre').innerHTML = enterres.map((d, i) => `<span class="t${i}">${d}</span>`).join('');
enable(save.son); accueil();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
