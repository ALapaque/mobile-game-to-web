import * as R from './regles.js';
import { THEMES } from './mots.js';
import { save, persist, MURS } from './save.js';
import { COULEURS, EXPOS, ETAGERE, MARTEAU, tube, corps, toile, objet, jet } from './dessins.js';
import { play, wake, sleep, enable, frotte, marteau, gicle } from './audio.js';
import { scores } from '../../js/scores.js';

const $ = id => document.getElementById(id), ecran = $('ecran');
const html = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const nom = i => save.joueurs[i].nom.trim() || `Joueur ${i + 1}`, N = i => html(nom(i));
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const raz = scores({ joueurs: () => save.joueurs, persist, son: () => { wake(); play('touche'); } });
const P = () => save.partie, ton = i => save.joueurs[i].k, teinte = i => `--k:${COULEURS[ton(i)][0]};--k2:${COULEURS[ton(i)][1]}`;
const hasard = (a, b) => a + Math.random() * (b - a);
const colores = p => p.traits.map(t => ({ k: ton(t.j), d: t.d }));
let vue = 0, etat = {}, leves = 0;   // vue : change à chaque écran, pour abandonner les minuteries de l'écran précédent
const plus = (ms, f) => { const v = vue; setTimeout(() => { if (v === vue) f(); }, ms); };

/* ---------- mise en page commune ---------- */
// genre : « feuille » (un tableau et l'étagère) ou « liste ». Une couleur de joueur teinte le titre.
function montre(genre, { haut = '', coeur = '', bas = '', qui = null }) {
  etat.fin?.(); vue++; etat = {}; frotte(0);
  ecran.className = genre; ecran.style.cssText = qui == null ? '' : teinte(qui);
  ecran.innerHTML = `<div class="haut${qui == null ? '' : ' qui'}">${haut}</div>${genre === 'feuille' ? '<div class="etagere" aria-hidden="true"></div>' : ''}<div class="coeur">${coeur}</div><div class="bas">${bas}</div>`;
  if (genre === 'feuille') etagere();
  ajuste(ecran.querySelector('.haut h1'));
}
// Réduit le texte jusqu'à ce que son mot le plus long tienne sans être coupé.
function ajuste(e) { if (!e) return; e.style.fontSize = ''; let t = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > e.clientWidth + 1 && t > 12) e.style.fontSize = (t -= 1) + 'px'; }
document.fonts?.ready.then(() => ajuste(ecran.querySelector('.haut h1')));
function aller(phase) { P().phase = phase; persist(); ECRANS[phase](); }

// L'étagère se remplit d'après ce que tout le monde sait : joueurs passés, traits peints, vote. Jamais un rôle ni un mot.
function combien() {
  const p = P(), n = ETAGERE.length; if (!p) return 0;
  const a = { voir: .25 * p.i / p.ordre.length, dessin: .25 + .5 * p.traits.length / R.total(p), debat: .8, vote: .9 }[p.phase] ?? 1;
  return 1 + Math.round((n - 1) * a);
}
function etagere() {
  const e = ecran.querySelector('.etagere'); if (!e) return; const n = combien();
  if (!e.children.length) e.innerHTML = ETAGERE.map(([k, x, h], i) => `<i class="${i < Math.min(leves, n) ? 'la' : ''}" style="left:${x}%;height:${h}%">${objet(k)}</i>`).join('');
  void e.offsetWidth; const neufs = [...e.children].filter((o, i) => { const la = o.classList.contains('la'); o.classList.toggle('la', i < n); return i < n && !la; });
  neufs.forEach((o, i) => { o.style.transitionDelay = i * .07 + 's'; }); if (neufs.length) play('surgit'); leves = n;
}
const danse = () => ecran.querySelectorAll('.etagere .la,.rangee .tube').forEach((o, i) => { if (!calme) o.animate([{ translate: '0 0' }, { translate: '0 -14%', offset: .4 }, { translate: '0 0' }], { duration: 520, delay: i * 60, iterations: 3, easing: 'ease-in-out' }); });

/* ---------- accueil, galerie, joueurs ---------- */
function accueil() {
  const g = save.galerie.slice(-3).reverse(), murs = [0, 1, 2].map(i => g[i] ?? { traits: EXPOS[i], mot: '' });
  montre('accueil', {
    haut: '<h1 id="titre"><span>Croûte</span> <span>que</span> <span>Croûte</span></h1><p id="pitch">Tout le monde peint le même tableau. L’un de vous ne sait pas ce qu’il représente.</p>',
    coeur: `<${g.length ? 'button data-a="galerie" aria-label="Voir vos tableaux"' : 'div'} class="mur">${murs.map(m => `<span class="cadre">${toile(m.traits)}</span>`).join('')}</${g.length ? 'button' : 'div'}><div class="rangee">${save.joueurs.slice(0, 5).map(j => tube(j.k)).join('')}</div>`,
    bas: P() && P().phase !== 'fin' ? '<button class="gros" data-a="reprendre">Reprendre la partie</button><button class="gros clair" data-a="joueurs">Nouvelle partie</button>' : '<button class="gros" data-a="joueurs">Jouer</button><p class="note">De 3 à 10 joueurs, un seul téléphone</p>',
  });
}
function galerie() {
  montre('liste', { haut: '<h1 class="petit">Vos tableaux</h1>', coeur: `<div class="defile"><div class="salle">${save.galerie.slice().reverse().map(g => `<figure><span class="cadre">${toile(g.traits)}</span><figcaption>${html(g.mot)}</figcaption></figure>`).join('')}</div></div>`, bas: '<button class="gros clair" data-a="accueil">Retour</button>' });
}
function joueurs(garde) {
  const y = garde ? ecran.querySelector('.defile')?.scrollTop : 0, n = save.joueurs.length;
  montre('liste', {
    haut: '<h1 class="petit">Les artistes</h1>',
    coeur: `<div class="defile"><ul class="noms">${save.joueurs.map((j, i) => `<li><button class="pot" data-a="couleur" data-v="${i}" aria-label="Changer la couleur de ${N(i)}, ${COULEURS[j.k][2]}">${tube(j.k)}</button><input data-nom="${i}" maxlength="12" value="${html(j.nom)}" placeholder="Joueur ${i + 1}" aria-label="Nom du joueur ${i + 1}" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="words" enterkeyhint="next">${n > R.MIN ? `<button class="ote" data-a="ote" data-v="${i}" aria-label="Retirer ${N(i)}">×</button>` : ''}</li>`).join('')}</ul>
${n < R.MAX ? '<button class="ajout" data-a="ajoute">Ajouter un joueur</button>' : ''}${raz.bouton(true)}
<div class="reglage"><div><b>Traits par joueur</b><small>${n * save.tours} traits en tout sur le tableau</small></div><button data-a="moins" aria-label="Moins" ${save.tours > 1 ? '' : 'disabled'}>−</button><output>${save.tours}</output><button data-a="plus" aria-label="Plus" ${save.tours < R.TOURS ? '' : 'disabled'}>+</button></div>
<div class="reglage themes"><b>Thèmes</b>${Object.entries(THEMES).map(([k, t]) => `<button data-a="theme" data-v="${k}" aria-pressed="${save.themes.includes(k)}">${t.nom}</button>`).join('')}</div></div>`,
    bas: '<p id="alerte" role="alert" hidden></p><button class="gros" data-a="commencer">Commencer</button>',
  });
  if (garde) { ecran.classList.add('fixe'); ecran.querySelector('.defile').scrollTop = y; }
}
const regler = () => { if (save.auto) save.tours = R.conseil(save.joueurs.length); persist(); };
const libres = () => COULEURS.map((_, k) => k).filter(k => !save.joueurs.some(j => j.k === k));
function nouvelle() { const t = R.tirer(save.themes, save.vus); save.vus = [...save.vus, t.mot].slice(-400); save.partie = R.creer(save.joueurs.length, save.tours, t); leves = 0; play('debut'); aller('voir'); }

/* ---------- voir son mot ---------- */
// Même carte, mêmes sons, même mise en page pour tout le monde, faussaire compris. Le secret n'est dans la page que pendant l'appui.
function regarder(i, suite, texte) {
  const p = P();
  montre('feuille', { qui: i, haut: `<h1>${N(i)}</h1><p>Regarde ton mot sans le montrer.</p>`, coeur: `<div class="volte"><div class="tourne"><div class="dos">${tube(ton(i))}</div><div class="face"></div></div></div>`, bas: `<button class="gros clair" id="tenir">Maintiens pour retourner la toile</button><button class="gros discret" id="suite">${texte}</button>` });
  const v = ecran.querySelector('.volte'), face = v.querySelector('.face'), b = $('tenir'); let actif = null, t0 = 0;
  const lever = id => {
    if (actif != null) return; actif = id; t0 = performance.now(); wake(); play('surgit', 1.2); const faux = i === p.faux;
    face.innerHTML = `<small>Thème : ${THEMES[p.theme].nom}</small><b>${html(faux ? 'Faussaire' : p.mot)}</b><p>${faux ? 'Tu ne connais pas le mot. Observe et fais semblant.' : 'Voilà ce qu’il faut peindre. Ne sois pas trop clair.'}</p>`;
    ajuste(face.querySelector('b')); v.classList.add('vu'); b.classList.add('tenu');
  };
  const baisser = () => {
    if (actif == null) return; actif = null; face.textContent = ''; v.classList.remove('vu'); b.classList.remove('tenu');
    if (performance.now() - t0 > 350) { $('suite').classList.remove('discret'); b.textContent = 'Regarder encore'; }
  };
  tenir([b, v], b, lever, baisser);
  $('suite').onclick = () => { if (actif == null) { play('touche'); suite(); } };
}
// Appui maintenu, au doigt ou au clavier
function tenir(zones, bouton, debut, fin) {
  let id = null; const lache = k => { if (id != null && (k == null || k === id)) { id = null; fin(); } }, prend = k => { if (id == null) { id = k; debut(k); } };
  for (const z of zones) { z.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); prend(e.pointerId); }); z.addEventListener('touchstart', stop, dur); }
  bouton.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); prend('clavier'); } });
  bouton.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); lache('clavier'); } });
  etat.lache = lache;
}
function voir() {
  const p = P(), n = p.ordre.length; if (p.i >= n) return aller('dessin');
  regarder(p.i, () => { p.i++; p.i >= n ? aller('dessin') : aller('voir'); }, p.i + 1 < n ? `Passe à ${N(p.i + 1)}` : `À ${N(p.ordre[0])} de commencer`);
}

/* ---------- peindre ---------- */
const TRAIT = 17;
function dessin() {
  const p = P(); if (R.complet(p)) return aller('debat');
  montre('feuille', {
    qui: R.auTour(p), haut: '<h1 id="t1"></h1><p id="t2"></p>', coeur: '<div class="papier" id="papier" role="img" aria-label="Le tableau à peindre au doigt"><canvas></canvas><canvas></canvas></div>',
    bas: `<div class="ordre">${p.ordre.map(i => `<span data-i="${i}" style="${teinte(i)}">${tube(ton(i))}</span>`).join('')}</div><div class="deux"><button class="gros clair" id="refaire" disabled>Refaire</button><button class="gros" id="valider" disabled></button></div><button class="lien" data-a="oubli">J’ai oublié mon mot</button>`,
  });
  const papier = $('papier'), [fond, vif] = papier.children, g = [fond, vif].map(c => c.getContext('2d'));
  let pts = null, bout = null, doigt = null, fini = false, verrou = 0, cadre, vite = 0, tPrec = 0, demande = 0;
  function taille() {
    const r = papier.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); if (!r.width) return;
    for (const c of [fond, vif]) { c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); }
    peindreFond(); peindreVif();
  }
  function pinceau(c, k) { c.setTransform(c.canvas.width / R.L, 0, 0, c.canvas.height / R.H, 0, 0); c.lineCap = c.lineJoin = 'round'; c.lineWidth = TRAIT; c.strokeStyle = COULEURS[k][0]; }
  function peindreFond() { g[0].setTransform(1, 0, 0, 1, 0, 0); g[0].clearRect(0, 0, fond.width, fond.height); for (const t of p.traits) { pinceau(g[0], ton(t.j)); g[0].stroke(new Path2D(R.trace(t.d))); } }
  function peindreVif() { demande = 0; g[1].setTransform(1, 0, 0, 1, 0, 0); g[1].clearRect(0, 0, vif.width, vif.height); if (!pts) return; pinceau(g[1], ton(R.auTour(p))); g[1].stroke(new Path2D(R.trace(bout ? [...pts, ...bout] : pts))); }
  const bientot = () => { demande ||= requestAnimationFrame(peindreVif); };
  // La place du doigt vient du cadre réel de la feuille, relu à chaque trait : même calcul en portrait, en paysage, sur téléphone et tablette.
  const lieu = e => [(e.clientX - cadre.left) / cadre.width * R.L, (e.clientY - cadre.top) / cadre.height * R.H];
  function ajoute(e) {
    const q = lieu(e), n = pts.length, l = Math.hypot(q[0] - pts[n - 2], q[1] - pts[n - 1]);
    if (n < 2 * R.PTS && l > 5) { pts.push(...q); bout = null; } else if (n < 2 * R.PTS && l > .5) bout = q;
    return l;
  }
  papier.addEventListener('pointerdown', e => {
    if (e.button || doigt != null) return; e.preventDefault(); if (performance.now() < verrou) return;
    if (fini) { $('valider').animate(calme ? [] : [{ scale: 1 }, { scale: 1.06 }, { scale: 1 }], 260); return; }
    wake(); doigt = e.pointerId; cadre = papier.getBoundingClientRect(); try { papier.setPointerCapture(doigt); } catch { }
    pts = lieu(e); bout = null; tPrec = e.timeStamp; vite = 0; papier.classList.add('peint'); bientot();
  });
  papier.addEventListener('pointermove', e => {
    if (e.pointerId !== doigt) return; const l = e.getCoalescedEvents?.() ?? []; let chemin = 0; for (const x of l.length ? l : [e]) chemin += ajoute(x);
    vite = vite * .6 + .4 * chemin / Math.max(4, e.timeStamp - tPrec); tPrec = e.timeStamp; frotte(Math.min(1, vite / 3)); clearTimeout(etat.muet); etat.muet = setTimeout(() => frotte(0), 70); bientot();
  });
  const leve = e => {
    if (doigt == null || (e && e.pointerId !== doigt)) return; if (e?.type === 'pointerup') ajoute(e);
    doigt = null; if (bout) pts.push(...bout); bout = null; pts = R.simplifie(pts); fini = true; frotte(0); peindreVif(); boutons();
  };
  for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) papier.addEventListener(k, leve);
  papier.addEventListener('touchstart', stop, dur);
  function boutons() { $('refaire').disabled = $('valider').disabled = !fini; }
  function efface() { pts = bout = null; fini = false; peindreVif(); boutons(); }
  $('refaire').onclick = () => { play('touche'); efface(); };
  $('valider').onclick = () => {
    if (!fini) return; p.traits.push({ j: R.auTour(p), d: pts }); persist(); peindreFond(); efface(); play('pop', 1.1); etagere();
    if (R.complet(p)) { verrou = Infinity; tampon('Terminé !'); marteau(); plus(calme ? 400 : 1100, () => aller('debat')); $('t1').textContent = 'Le tableau est fini'; $('t2').textContent = 'Reculez d’un pas pour l’admirer.'; ajuste($('t1')); return; }
    verrou = performance.now() + 450; tour(); tampon(`À ${nom(R.auTour(p))}`);
  };
  function tampon(t) { papier.querySelector('.tampon')?.remove(); const s = document.createElement('b'); s.className = 'tampon'; s.textContent = t; papier.append(s); ajuste(s); plus(1000, () => s.remove()); }
  function tour() {
    const i = R.auTour(p), n = p.ordre.length, reste = R.total(p) - p.traits.length; ecran.style.cssText = teinte(i);
    $('t1').textContent = nom(i); ajuste($('t1')); $('t2').innerHTML = `Un seul trait. Thème : <b>${THEMES[p.theme].nom}</b>`;
    $('valider').textContent = reste === 1 ? 'Finir le tableau' : `Passer à ${nom(p.ordre[(p.traits.length + 1) % n])}`;
    // Le tube s'aplatit à chaque trait
    ecran.querySelectorAll('.ordre span').forEach(s => { const j = +s.dataset.i; s.classList.toggle('ici', j === i); s.firstElementChild.innerHTML = corps(ton(j), p.traits.filter(t => t.j === j).length / p.tours); });
  }
  const ro = new ResizeObserver(() => { if (doigt == null) taille(); }); ro.observe(papier); etat.fin = () => ro.disconnect(); etat.lache = k => { if (k == null) leve(); };
  tour(); taille();
}

/* ---------- le débat ---------- */
// Rejoue les traits dans l'ordre ; avec un joueur, les siens seulement, les autres pâlissent.
function rejoue(t, p, qui = null) {
  const l = [...t.querySelectorAll('path')]; l.forEach(e => { e.getAnimations().forEach(a => a.cancel()); e.style.opacity = qui == null || p.traits[e.dataset.t].j === qui ? 1 : .13; });
  const mus = l.filter(e => qui == null || p.traits[e.dataset.t].j === qui), pas = qui == null ? Math.min(420, 6000 / mus.length) : 600;
  if (!calme) mus.forEach((e, i) => e.animate([{ strokeDasharray: '0 1.1', visibility: 'hidden' }, { strokeDasharray: '0 1.1', visibility: 'visible', offset: .001 }, { strokeDasharray: '1 1.1', visibility: 'visible' }], { duration: pas * 1.1, delay: i * pas, fill: 'backwards', easing: 'ease-in-out' }));
}
const rangee = (l, a, x = '') => `<div class="rangee choix" style="--n:${Math.min(5, l.length > 5 ? Math.ceil(l.length / 2) : l.length)}">${l.map(i => `<button data-a="${a}" data-v="${i}" style="${teinte(i)}" ${x}>${tube(ton(i))}<span>${N(i)}</span></button>`).join('')}</div>`;
function debat() {
  const p = P();
  montre('feuille', { haut: `<h1>Qui est le faussaire ?</h1><p>Touchez un tube pour revoir ses traits.</p>`, coeur: `<button class="papier" data-a="rejoue" aria-label="Revoir tout le tableau">${toile(colores(p))}</button>`, bas: `${rangee(p.ordre, 'traits', 'aria-pressed="false"')}<button class="gros" data-a="voter">Passer au vote</button><button class="lien" data-a="oubli">J’ai oublié mon mot</button>` });
  rejoue(ecran.querySelector('.toile'), p);
}
function oubli() {
  const p = P(), d = p.phase;
  montre('feuille', { haut: '<h1>Qui a oublié ?</h1><p>Prends le téléphone, puis touche ton tube.</p>', coeur: rangee(p.ordre, 'revoir'), bas: `<button class="gros clair" data-a="retour">Retour</button>` }); etat.retour = d;
}
function encheres() {
  const c = $('compte'); montre('feuille', {}); c.hidden = false; const pas = calme ? 700 : 900;
  ['Une fois…', 'Deux fois…', 'Trois fois…'].forEach((x, i) => plus(i * pas, () => { c.className = 'c' + i; c.innerHTML = `${MARTEAU}<b>${x}</b>`; plus(calme ? 0 : 180, marteau); }));
  plus(3 * pas, () => { c.className = 'go'; c.innerHTML = '<b>Pointez !</b>'; play('cloche'); play('tambour'); });
  plus(3 * pas + 1500, () => { c.hidden = true; aller('vote'); });
}
function vote() {
  const p = P();
  montre('feuille', { haut: '<h1>Qui accusez-vous ?</h1><p>Touchez le tube le plus désigné.</p>', coeur: rangee(p.ordre, 'vise', 'aria-pressed="false"'), bas: '<button class="gros" data-a="presser" disabled>Choisissez un tube</button><button class="lien" data-a="egalite">Égalité ? Encore un trait chacun</button>' });
}

/* ---------- on presse le tube ---------- */
function presse() {
  const p = P(), i = p.cible, k = ton(i), vrai = i !== p.faux; let u = 0, tient = false, fini = false, avant = 0;
  montre('feuille', { qui: i, haut: `<h1 id="t1">${N(i)}</h1><p id="t2">Peinture ou dentifrice ?</p>`, coeur: `<svg class="presse" viewBox="0 0 300 440" role="img" aria-label="Le tube de ${N(i)}"><g class="tb" transform="translate(76 212) scale(1.480)">${corps(k)}</g><g id="jet"></g></svg>`, bas: '<button class="gros" id="tenir">Maintiens pour presser</button><button class="gros discret" id="suite">Continuer</button>' });
  const s = ecran.querySelector('.presse'), t = s.querySelector('.tb'), b = $('tenir');
  const pas = n => {
    if (!tient || fini || !t.isConnected) return; u = Math.min(1, u + Math.min(50, n - avant) / 1700); avant = n; t.innerHTML = corps(k, u, 'peur'); frotte(.15 + u * .5);
    if (!calme) t.setAttribute('transform', `translate(${76 + Math.sin(n / 17) * u * 4} 212) scale(1.480)`); u >= 1 ? jaillit() : requestAnimationFrame(pas);
  };
  tenir([b, s], b, () => { if (fini) return; wake(); tient = true; b.classList.add('tenu'); avant = performance.now(); requestAnimationFrame(pas); }, () => { tient = false; b.classList.remove('tenu'); frotte(0); });
  function jaillit() {
    fini = true; frotte(0); b.classList.add('discret'); s.classList.add('sorti'); $('jet').innerHTML = jet(k, vrai); play('pop', .7); gicle(); danse();
    plus(calme ? 300 : 950, () => {
      play(vrai ? 'rate' : 'gagne'); $('t1').textContent = vrai ? 'De la vraie peinture !' : 'Du dentifrice !'; ajuste($('t1'));
      $('t2').textContent = vrai ? `${nom(i)} ne trichait pas.` : `${nom(i)} est le faussaire.`;
      const x = $('suite'); x.textContent = vrai ? 'Qui est le faussaire ?' : 'Une dernière chance'; x.classList.remove('discret'); x.onclick = () => { play('touche'); vrai ? finir('fuite') : aller('devine'); };
    });
  }
}
function devine() {
  const p = P();
  montre('feuille', { qui: p.faux, haut: `<h1 id="t1">${N(p.faux)}, à toi</h1><p id="t2">Dis à voix haute ce que vous avez peint.</p>`, coeur: `<div class="papier">${toile(colores(p))}<span class="cartel" id="cartel">?</span></div>`, bas: '<button class="gros" id="suite">C’est dit, montrer le mot</button>' });
  $('suite').onclick = () => {
    marteau(); $('cartel').textContent = p.mot; $('cartel').classList.add('dit'); $('t1').textContent = p.mot; $('t2').textContent = 'Était-ce la bonne réponse ?'; ajuste($('t1'));
    ecran.querySelector('.bas').innerHTML = '<div class="deux"><button class="gros clair" data-a="finit" data-v="artistes">Raté</button><button class="gros" data-a="finit" data-v="mot">Trouvé</button></div>';
  };
}

/* ---------- fin ---------- */
function finir(g) {
  const p = P(); if (p.gagne) return; p.gagne = g; p.phase = 'fin'; save.parties++; save.joueurs.forEach((j, i) => { j.pts += R.gain(p, i); });
  save.galerie = [...save.galerie, { mot: p.mot, traits: colores(p) }].slice(-MURS); persist(); fin(true);
}
function fin(fete) {
  const p = P(), f = nom(p.faux), rang = save.joueurs.map((_, i) => i).sort((a, b) => save.joueurs[b].pts - save.joueurs[a].pts);
  const [t, s] = { artistes: ['Les artistes gagnent !', `${f} n’a pas trouvé le mot.`], fuite: [`${f} gagne !`, 'Le faussaire vous a bien eus.'], mot: [`${f} gagne !`, 'Pris, mais le mot est trouvé.'] }[p.gagne];
  montre('liste fin', {
    haut: `<h1>${html(t)}</h1><p>${html(s)}</p>`,
    coeur: `<div class="defile"><div class="oeuvre"><span class="cadre">${toile(colores(p))}</span><span class="cartel dit">${html(p.mot)}</span></div><ul class="score">${rang.map((i, r) => { const x = R.gain(p, i); return `<li class="${x ? 'gagne' : ''}" style="--i:${r}">${tube(ton(i), i === p.faux ? .8 : 0)}<div><b>${N(i)}</b><small>${i === p.faux ? 'Faussaire' : 'Artiste'}</small></div><strong data-total>${x ? `<i>+${x}</i>` : ''}${save.joueurs[i].pts}</strong></li>`; }).join('')}</ul></div>`,
    bas: '<button class="gros" data-a="rejouer">Nouveau tableau</button><div class="deux"><button class="lien" data-a="partage">Garder l’image</button><button class="lien" data-a="joueurs">Les joueurs</button>' + raz.bouton() + '</div>',
  });
  rejoue(ecran.querySelector('.toile'), p); preparer(p);
  if (fete) { play('gagne'); if (!calme) confettis(); }
}
function confettis() {
  for (let i = 0; i < 34; i++) { const f = document.createElement('i'), t = hasard(12, 34); f.className = 'tache'; f.style.cssText = `left:${hasard(0, 98)}%;width:${t}px;height:${t * hasard(.8, 1.3)}px;background:${COULEURS[ton(i % save.joueurs.length)][0]}`; document.body.append(f); f.animate([{ transform: 'none' }, { transform: `translate(${hasard(-90, 90)}px,${innerHeight + 90}px) scale(.8,1.3)` }], { duration: hasard(1500, 3200), delay: hasard(0, 700), easing: 'cubic-bezier(.5,0,.8,.7)', fill: 'forwards' }).onfinish = () => f.remove(); }
}
// L'image est prête avant qu'on la demande : l'iPhone n'ouvre le partage que dans la foulée du toucher.
let image = null;
function preparer(p) {
  image = null; const c = document.createElement('canvas'), g = c.getContext('2d'), b = 60; c.width = R.L + 2 * b; c.height = R.H + 2 * b + 110;
  g.fillStyle = '#2433e8'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#ffc21a'; g.fillRect(b - 26, b - 26, R.L + 52, R.H + 52); g.fillStyle = '#fff'; g.fillRect(b, b, R.L, R.H);
  g.save(); g.beginPath(); g.rect(b, b, R.L, R.H); g.clip(); g.translate(b, b); g.lineCap = g.lineJoin = 'round'; g.lineWidth = TRAIT; for (const t of colores(p)) { g.strokeStyle = COULEURS[t.k][0]; g.stroke(new Path2D(R.trace(t.d))); } g.restore();
  g.fillStyle = '#fff'; g.font = '64px Knewave, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p.mot, c.width / 2, R.H + 2 * b + 48, c.width - 80);
  c.toBlob(x => { if (x) image = new File([x], 'croute-que-croute.png', { type: 'image/png' }); }, 'image/png');
}
async function partage() {
  if (!image) return;
  if (navigator.canShare?.({ files: [image] })) { try { await navigator.share({ files: [image] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(image); a.download = image.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
const ECRANS = { voir, dessin, debat, vote, presse, devine, fin };

/* ---------- boutons ---------- */
const coche = b => ecran.querySelectorAll('.choix button').forEach(x => x.setAttribute('aria-pressed', x === b));
const ACTES = {
  accueil, galerie, partage, oubli,
  reprendre: () => { leves = 0; ECRANS[P().phase](); },
  joueurs: () => { save.partie = null; persist(); joueurs(); },
  couleur: v => { const j = save.joueurs[v], l = libres(); if (l.length) { j.k = l.find(k => k > j.k) ?? l[0]; persist(); joueurs(true); } },
  ote: v => { save.joueurs.splice(v, 1); regler(); joueurs(true); },
  ajoute: () => { save.joueurs.push({ nom: '', k: libres()[0] ?? 0, pts: 0 }); regler(); joueurs(true); const e = ecran.querySelector('.noms li:last-child input'); e.focus(); e.scrollIntoView({ block: 'center' }); },
  moins: () => { save.auto = false; save.tours--; persist(); joueurs(true); },
  plus: () => { save.auto = false; save.tours++; persist(); joueurs(true); },
  theme: v => { const t = save.themes, a = t.includes(v); if (a && t.length === 1) return; save.themes = a ? t.filter(k => k !== v) : [...t, v]; persist(); joueurs(true); },
  commencer: () => {
    const vus = new Set(); for (let i = 0; i < save.joueurs.length; i++) { const k = nom(i).toLowerCase(); if (vus.has(k)) { const a = $('alerte'); a.textContent = `Deux joueurs s’appellent ${nom(i)}. Change un des deux noms.`; a.hidden = false; ecran.querySelector(`[data-nom="${i}"]`).focus(); return; } vus.add(k); }
    nouvelle();
  },
  rejoue: () => { coche(null); rejoue(ecran.querySelector('.toile'), P()); },
  traits: (v, b) => { if (b.getAttribute('aria-pressed') === 'true') return ACTES.rejoue(); coche(b); rejoue(ecran.querySelector('.toile'), P(), +v); },
  revoir: v => { const d = etat.retour; regarder(+v, () => ECRANS[d](), 'C’est bon'); },
  retour: () => ECRANS[P().phase](),
  voter: encheres,
  vise: (v, b) => { coche(b); etat.vise = +v; const t = ecran.querySelector('[data-a=presser]'); t.disabled = false; t.textContent = `Presser ${nom(+v)}`; },
  presser: () => { if (etat.vise == null) return; P().cible = etat.vise; aller('presse'); },
  egalite: () => { P().tours++; aller('dessin'); },
  finit: v => finir(v),
  rejouer: nouvelle,
};
ecran.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; wake(); play(['traits', 'vise', 'couleur'].includes(b.dataset.a) ? 'pop' : 'touche'); ACTES[b.dataset.a](b.dataset.v, b); });
ecran.addEventListener('input', e => { const i = e.target.dataset.nom; if (i != null) { save.joueurs[i].nom = e.target.value; persist(); $('alerte').hidden = true; } });
ecran.addEventListener('keydown', e => { const i = e.target.dataset?.nom; if (i != null && e.key === 'Enter') { e.preventDefault(); const s = ecran.querySelector(`[data-nom="${+i + 1}"]`); s ? s.focus() : e.target.blur(); } });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => etat.lache?.(e.pointerId));
addEventListener('blur', () => etat.lache?.());

// iPhone : ni zoom ni défilement de la page.
function stop(e) { if (e.cancelable) e.preventDefault(); } const dur = { passive: false };
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, dur);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('dialog,.defile')) stop(e); }, dur);
document.addEventListener('contextmenu', stop);

/* ---------- règles et réglages ---------- */
const boite = $('reglages');
$('ouvrir').onclick = () => { wake(); $('son').checked = save.son; $('arreter').hidden = !P() || P().phase === 'fin' || !!$('titre'); raz.peindre(); boite.showModal(); boite.scrollTop = 0; };
$('fermer').onclick = () => boite.close(); boite.onclick = e => { if (e.target === boite && e.clientY < boite.getBoundingClientRect().top) boite.close(); };
$('son').onchange = e => { save.son = e.target.checked; enable(save.son); persist(); wake(); };
$('arreter').onclick = () => { save.partie = null; persist(); $('compte').hidden = true; boite.close(); joueurs(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { etat.lache?.(); sleep(); } else wake(); });

enable(save.son); accueil();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
