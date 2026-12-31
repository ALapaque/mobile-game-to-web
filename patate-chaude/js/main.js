import * as R from './regles.js';
import { THEMES } from './themes.js';
import { save, persist } from './save.js';
import { patate, joueur, puree, ART, PLAN, TOUT, sol } from './dessins.js';
import { play, wake, sleep, enable, brule, chauffe } from './audio.js';

const $ = id => document.getElementById(id), ecran = $('ecran'), corps = document.body, laPatate = $('patate'), laPuree = $('puree');
const html = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const nom = i => save.joueurs[i].nom.trim() || `Joueur ${i + 1}`, N = i => html(nom(i));
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasard = (a, b) => a + Math.random() * (b - a), P = () => save.partie;
const pluriel = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;
let vue = 0;   // change à chaque écran, pour abandonner les minuteries de l'écran précédent
const plus = (ms, f) => { const v = vue; setTimeout(() => { if (v === vue) f(); }, ms); };

/* ---------- le potager : une plante de plus à chaque explosion, et toutes se cachent quand la patate chauffe ---------- */
$('decor').insertAdjacentHTML('beforeend', sol());
const plantes = PLAN.map(([k, x, h, y], i) => { const e = document.createElement('span'); e.className = 'pop'; e.innerHTML = ART[k](); e.style.cssText = `left:${x}%;height:${h}%;bottom:${36.4 - y}%;--t:${-i * .7}s`; $('plantes').append(e); return e; });
let sorties = 0;
function potager(n, bruit) {
  void corps.offsetWidth; let k = 0;
  plantes.forEach((e, i) => { const la = i < n; if (la !== e.classList.contains('up')) { e.style.transitionDelay = la ? .07 * k++ + 's' : '0s'; e.classList.toggle('up', la); } });
  if (bruit && n > sorties) play('surgit', hasard(.9, 1.15), .38); sorties = n;
}
const pousse = () => { const p = P(); return p ? p.phase === 'fin' ? TOUT : Math.min(TOUT, 2 + p.purees.reduce((a, b) => a + b, 0)) : 4; };

const CIELS = ['#a5e3cf', '#ffd95c', '#ff9a45', '#d92b2b'];
function chaud(h, allumee) { corps.dataset.h = h; laPatate.innerHTML = patate(h, allumee); teinte(CIELS[h]); }
const teinte = c => { document.querySelector('meta[name=theme-color]').content = c; };
function montre(nomEcran, contenu) { vue++; eteindre(); corps.dataset.ecran = nomEcran; ecran.innerHTML = contenu; ecran.scrollTop = 0; ecran.querySelectorAll('h1,.theme b,.grille span').forEach(ajuste); }
// Réduit le texte jusqu'à ce que son mot le plus long tienne sans être coupé.
function ajuste(e) { e.style.fontSize = ''; let t = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > e.clientWidth + 1 && t > 10) e.style.fontSize = (t -= 1) + 'px'; }
document.fonts?.ready.then(() => ecran.querySelectorAll('h1,.theme b,.grille span').forEach(ajuste));

/* ---------- accueil et joueurs ---------- */
function accueil() {
  montre('accueil', `<h1 id="titre"><span>Patate</span> <span>chaude</span></h1><p id="pitch">Dis un mot, passe le téléphone, et prie pour qu’il n’explose pas dans tes mains.</p>
<div class="bas">${P() && P().phase !== 'fin' ? '<button class="gros" data-a="reprendre">Reprendre la partie</button><button class="gros clair" data-a="joueurs">Nouvelle partie</button>' : '<button class="gros" data-a="joueurs">Jouer</button>'}</div>`);
  chaud(0, true); potager(4);
}
const choix = (cle, titre, options) => `<fieldset><legend>${titre}</legend><div class="choix">${options.map(([v, t]) => `<button data-a="regle" data-c="${cle}" data-v="${v}" aria-pressed="${String(save[cle]) === String(v)}">${t}</button>`).join('')}</div></fieldset>`;
function joueurs(garde) {
  const y = garde ? ecran.querySelector('.defile')?.scrollTop : 0, n = save.joueurs.length;
  montre('joueurs', `<h2 class="titre2">Qui joue ?</h2><div class="defile"><ul class="liste">${save.joueurs.map((j, i) => `<li><button class="tete-b" data-a="look" data-v="${i}" aria-label="Changer la patate de ${N(i)}">${joueur(j.k)}</button><input data-nom="${i}" maxlength="12" value="${html(j.nom)}" placeholder="Joueur ${i + 1}" aria-label="Nom du joueur ${i + 1}" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="words" enterkeyhint="next">${n > R.MIN ? `<button class="ote" data-a="ote" data-v="${i}" aria-label="Retirer ${N(i)}">×</button>` : ''}</li>`).join('')}</ul>
${n < R.MAX ? '<button class="ajout" data-a="ajoute">Ajouter un joueur</button>' : ''}
<div class="carte"><fieldset><legend>Thèmes</legend><div class="choix">${Object.entries(THEMES).map(([k, t]) => `<button data-a="cat" data-v="${k}" aria-pressed="${save.themes.includes(k)}">${t.nom}</button>`).join('')}</div></fieldset>
${choix('fin', 'On perd à combien de purées ?', R.FINS.map(f => [f, f]))}${choix('meche', 'La mèche', Object.entries(R.MECHES).map(([k, m]) => [k, m.nom]))}${choix('tordus', 'Consignes tordues de temps en temps', [[true, 'Oui'], [false, 'Non']])}</div></div>
<div class="bas"><p id="alerte" role="alert" hidden></p><button class="gros" data-a="commencer">C’est parti</button></div>`);
  chaud(0, false); potager(Math.min(TOUT, n));
  if (garde) { ecran.classList.add('fige'); ecran.querySelector('.defile').scrollTop = y; } else ecran.classList.remove('fige');
}
const libres = () => Array.from({ length: R.MAX }, (_, k) => k).filter(k => !save.joueurs.some(j => j.k === k));
function nouvelle() { save.partie = R.creer(save.joueurs.length, save.fin); persist(); play('debut'); theme(); }

/* ---------- le thème ---------- */
function pioche() { const p = P(); p.theme = R.tirer(save.themes, save.vus); save.vus = [...save.vus.filter(v => v !== R.cle(p.theme)), R.cle(p.theme)].slice(-400); persist(); }
const panneau = p => { const t = p.theme; return `<div class="theme${Array.isArray(t) ? ' lettres' : t.length > 42 ? ' long' : ''}">${Array.isArray(t) ? `<small>${html(t[0])}</small><b>${html(t[1])}</b>` : `<b>${html(t)}</b>`}${p.tordu ? `<em>${html(p.tordu)}</em>` : ''}</div>`; };
function theme(mot) {
  const p = P(); p.phase = 'theme';
  if (!p.theme) { pioche(); p.tordu = save.tordus ? R.tordu(p.manche, p.dernierTordu) : null; if (p.tordu) p.dernierTordu = p.tordu; }
  persist();
  montre('theme', `<p class="qui"><b>${N(p.tour)}</b> commence. Lis le thème à voix haute.</p>${panneau(p)}<div class="bas">${mot ? `<p class="note" role="status">${mot}</p>` : ''}<button class="gros" data-a="allumer">Allumer la mèche</button><button class="lien" data-a="autre">Un autre thème</button></div>`);
  chaud(0, false); potager(pousse(), true);
}

/* ---------- la mèche brûle ---------- */
let feu = null, ecranAllume = null;
// L'écran ne doit pas s'éteindre pendant qu'on cherche un mot.
const veille = async oui => { try { if (oui) { const w = await navigator.wakeLock?.request('screen'); if (feu) ecranAllume = w; else w?.release(); } else { ecranAllume?.release(); ecranAllume = null; } } catch { /* refusé ou absent : toucher la patate garde aussi l'écran allumé */ } };
function eteindre() { if (!feu) return; cancelAnimationFrame(feu.id); feu = null; brule(false); veille(false); }
function allumer() {
  const p = P(); corps.classList.add('sans-entree');
  montre('jeu', `<p class="qui">Un mot, puis passe la patate !</p>${panneau(p)}<div class="bas"><button class="tenir" id="stop"><span>Maintiens pour éteindre</span></button></div>`);
  setTimeout(() => corps.classList.remove('sans-entree'), 60);
  chaud(0, true); play('allume'); plus(260, () => brule(true)); navigator.vibrate?.(30);
  feu = { m: R.meche(save.meche), t: 0, h: 0, avant: null, bat: .5, pair: false, id: 0 }; veille(true);
  const pas = la => {
    if (!feu) return; const f = feu;
    // Une image en retard (appel, notification) ne brûle pas la mèche en cachette.
    f.t += f.avant == null ? 0 : Math.min(.25, (la - f.avant) / 1000); f.avant = la;
    if (f.t >= f.m.total) return boum();
    const h = R.chaleur(f.m, f.t); if (h !== f.h) { f.h = h; chaud(h, true); chauffe(h); potager(Math.round(pousse() * (1 - h / 3))); if (h > 1) play('siffle', .8 + h * .1); }
    if (f.t >= f.bat) { f.bat = f.t + R.RYTHME[h]; if (!R.muet(f.m, f.t)) { f.pair = !f.pair; play(f.pair ? 'tic' : 'toc', 1 + h * .06, 0, .75 + h * .08); bat(h); } }
    f.id = requestAnimationFrame(pas);
  };
  feu.id = requestAnimationFrame(pas);
  // Un bouton à maintenir : la main qui passe le téléphone ne doit rien arrêter.
  const b = $('stop'); let minuterie; const lache = () => { clearTimeout(minuterie); b.classList.remove('tenu'); };
  const tient = () => { lache(); b.classList.add('tenu'); minuterie = setTimeout(() => { if (feu) theme('Mèche éteinte. Rallume-la quand vous êtes prêts.'); }, 900); };
  b.addEventListener('pointerdown', e => { e.preventDefault(); tient(); }); for (const k of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) b.addEventListener(k, lache);
  b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); tient(); } }); b.addEventListener('keyup', lache);
}
const bat = h => { if (!calme) laPatate.firstElementChild?.animate([{ transform: 'none' }, { transform: `scale(${1.03 + h * .025},${.97 - h * .02})`, offset: .3 }, { transform: 'none' }], { duration: Math.min(260, R.RYTHME[h] * 900), easing: 'ease-out' }); };
laPatate.addEventListener('pointerdown', () => { if (!feu && corps.dataset.ecran !== 'accueil' && corps.dataset.ecran !== 'theme') return; wake(); play('couic', hasard(.85, 1.25)); if (!calme) laPatate.animate([{ scale: '1 1' }, { scale: '1.12 .86' }, { scale: '.95 1.06' }, { scale: '1 1' }], { duration: 380, easing: 'ease-out' }); });

/* ---------- boum ---------- */
function boum() {
  const p = P(), c = laPatate.getBoundingClientRect(), x = c.left + c.width / 2, y = c.top + c.height * .55;
  p.phase = 'qui'; persist(); montre('boum', ''); play('boum'); play('flac', 1, .12); navigator.vibrate?.([400, 60, 200]); teinte('#ffe9ad');
  laPuree.style.setProperty('--x', x + 'px'); laPuree.style.setProperty('--y', y + 'px'); laPuree.className = 'la cri';
  if (!calme) {
    for (let i = 0; i < 26; i++) { const e = document.createElement('i'), t = hasard(26, 110), a = i / 26 * 6.283 + hasard(-.2, .2), d = hasard(.25, 1) * Math.max(innerHeight, innerWidth) * .75; e.className = 'grumeau'; e.style.cssText = `width:${t}px;height:${t * hasard(.7, 1)}px;left:${x}px;top:${y}px;background:${i % 3 ? '#fffdf2' : '#ffc400'};border-radius:${i % 5 ? '58% 42% 63% 37%/48% 60% 40% 52%' : '18%'}`; corps.append(e); e.animate([{ transform: 'translate(-50%,-50%) scale(.3)' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) rotate(${hasard(-300, 300)}deg)`, offset: .7, easing: 'ease-in' }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 260}px) rotate(${hasard(-300, 300)}deg)`, opacity: 0 }], { duration: hasard(900, 1500), easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' }).onfinish = () => e.remove(); }
    corps.animate([0, 14, -12, 9, -6, 3, 0].map(d => ({ transform: `translate(${d}px,${-d * .6}px)` })), 480);
  }
  plus(1700, qui);
}
function qui() {
  const n = save.joueurs.length; laPuree.className = 'la';
  montre('qui', `<div class="haut"><h1>Qui tenait la patate ?</h1></div><div class="grille${n > 9 ? ' serre' : ''}" style="--col:${n < 5 ? 2 : n < 10 ? 3 : 4}">${save.joueurs.map((j, i) => `<button data-a="touche" data-v="${i}" style="--i:${i}">${joueur(j.k)}<span>${N(i)}</span></button>`).join('')}</div><div class="bas"><button class="lien" data-a="personne">Personne, on refait cette manche</button></div>`);
  chaud(0, false); teinte('#ffe9ad'); potager(0);
}
function glisse() { if (!laPuree.classList.contains('la')) return; laPuree.className = 'la glisse'; setTimeout(() => { if (laPuree.classList.contains('glisse')) laPuree.className = ''; }, calme ? 20 : 700); }

/* ---------- les comptes ---------- */
const tas = (n, fin) => `<span class="tas" role="img" aria-label="${pluriel(n, 'purée')} sur ${fin}">${Array.from({ length: fin }, (_, i) => puree(i < n)).join('')}</span>`;
const comptes = p => `<ul class="comptes${save.joueurs.length > 4 ? ' deux' : ''}">${save.joueurs.map((_, i) => i).sort((a, b) => p.purees[a] - p.purees[b]).map(i => `<li class="${i === p.touche ? 'touche' : ''}">${joueur(save.joueurs[i].k, i === p.touche)}<div><b>${N(i)}</b>${tas(p.purees[i], p.fin)}</div></li>`).join('')}</ul>`;
function bilan() {
  const p = P(), reste = p.fin - p.purees[p.touche];
  // Des phrases qui vont à tout le monde, sans accord à faire
  montre('bilan', `<div class="haut"><h1>${N(p.touche)} ${['a pris la purée', 'en a plein les cheveux', 'n’a rien vu venir'][p.manche % 3]}</h1><p>${reste === 1 ? 'Encore une, et c’est perdu.' : `Encore ${reste} avant de perdre.`}</p></div><div class="defile"><div class="figure">${joueur(save.joueurs[p.touche].k, true)}</div>${comptes(p)}</div><div class="bas"><button class="gros" data-a="suite">Patate suivante</button></div>`);
  glisse(); chaud(0, false); potager(pousse(), true);
}
function fin() {
  const p = P(), g = R.meilleurs(p), noms = g.map(N), liste = noms.length > 1 ? noms.slice(0, -1).join(', ') + ' et ' + noms.at(-1) : noms[0];
  montre('fin', `<div class="haut"><h1>${N(p.touche)} finit en purée !</h1><p>${g.length ? `Bravo ${liste}, ${p.purees[g[0]] ? `seulement ${pluriel(p.purees[g[0]], 'purée')}` : 'pas une tache'}.` : ''}</p></div>
<div class="defile"><div class="gage">${joueur(save.joueurs[p.touche].k, true)}<small>Le gage de ${N(p.touche)}</small><b>${html(p.gage)}</b><button class="lien" data-a="gage">Un autre gage</button></div>${comptes(p)}</div><div class="bas"><button class="gros" data-a="commencer">Rejouer</button><button class="lien" data-a="joueurs">Changer les joueurs</button></div>`);
  glisse(); chaud(0, false); potager(TOUT, true);
}
const ECRANS = { theme: () => theme(), qui, bilan, fin };

/* ---------- boutons ---------- */
const ACTES = {
  reprendre: () => ECRANS[P().phase](),
  joueurs: () => { save.partie = null; persist(); joueurs(); },
  look: v => { const j = save.joueurs[v], l = libres(); if (l.length) { j.k = l.find(k => k > j.k) ?? l[0]; persist(); play('couic', hasard(1, 1.3)); joueurs(true); } },
  ote: v => { save.joueurs.splice(v, 1); persist(); joueurs(true); },
  ajoute: () => { save.joueurs.push({ nom: '', k: libres()[0] ?? 0 }); persist(); joueurs(true); play('pop', 1.1); const e = ecran.querySelector('.liste li:last-child input'); e.focus(); e.scrollIntoView({ block: 'center' }); },
  cat: v => { const t = save.themes, a = t.includes(v); if (a && t.length === 1) return; save.themes = a ? t.filter(k => k !== v) : [...t, v]; persist(); joueurs(true); },
  regle: (v, b) => { const c = b.dataset.c; save[c] = c === 'fin' ? +v : c === 'tordus' ? v === 'true' : v; persist(); joueurs(true); },
  commencer: () => {
    const vus = new Set(); for (let i = 0; i < save.joueurs.length; i++) { const k = nom(i).toLowerCase(); if (vus.has(k)) { const a = $('alerte'); if (!a) break; a.textContent = `Deux joueurs s’appellent ${nom(i)}. Change un des deux noms.`; a.hidden = false; ecran.querySelector(`[data-nom="${i}"]`).focus(); return; } vus.add(k); }
    nouvelle();
  },
  allumer, autre: () => { pioche(); theme(); },
  touche: v => { const p = P(); R.eclabousse(p, +v); if (p.phase === 'fin') { p.gage = R.gage(null); save.parties++; } persist(); play('flac', 1.1); if (p.phase === 'fin') { play('gagne', 1, .3); fin(); } else bilan(); },
  personne: () => { theme(); glisse(); },
  suite: () => { R.suivante(P()); theme(); },
  gage: () => { P().gage = R.gage(P().gage); persist(); ecran.querySelector('.gage b').textContent = P().gage; },
};
ecran.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; wake(); if (!['look', 'ajoute', 'allumer', 'touche'].includes(b.dataset.a)) play('touche'); ACTES[b.dataset.a](b.dataset.v, b); });
ecran.addEventListener('input', e => { const i = e.target.dataset.nom; if (i != null) { save.joueurs[i].nom = e.target.value; persist(); $('alerte').hidden = true; } });
ecran.addEventListener('keydown', e => { const i = e.target.dataset?.nom; if (i != null && e.key === 'Enter') { e.preventDefault(); const s = ecran.querySelector(`[data-nom="${+i + 1}"]`); s ? s.focus() : e.target.blur(); } });

// iPhone : ni zoom ni défilement de la page.
const stop = e => { if (e.cancelable) e.preventDefault(); }, dur = { passive: false };
for (const k of ['gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(k, stop, dur);
document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest?.('dialog,.defile')) stop(e); }, dur);
document.addEventListener('contextmenu', stop);

/* ---------- règles et réglages ---------- */
const boite = $('reglages');
$('ouvrir').onclick = () => { wake(); $('son').checked = save.son; $('arreter').hidden = !P() || P().phase === 'fin' || corps.dataset.ecran === 'accueil'; boite.showModal(); boite.scrollTop = 0; };
$('fermer').onclick = () => boite.close(); boite.onclick = e => { if (e.target === boite && e.clientY < boite.getBoundingClientRect().top) boite.close(); };
$('son').onchange = e => { save.son = e.target.checked; enable(save.son); persist(); wake(); };
$('arreter').onclick = () => { save.partie = null; persist(); boite.close(); glisse(); joueurs(); };
// Appel, écran verrouillé, autre application : la mèche s'éteint au lieu d'exploser dans une poche.
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (feu) theme('La mèche s’est éteinte. Rallume-la quand vous êtes prêts.'); sleep(); } else wake(); });

enable(save.son); accueil();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
