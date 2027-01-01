// Les écrans. Ce téléphone ne décide de rien : il affiche ce que le serveur lui montre (js/table.js) et envoie ses gestes.
import { ROLES, SPECIAUX, MIN, maxLoups, gagnants } from '../../entre-chien-et-loup/js/regles.js';
import { CONTES, prenom, scene, toutes } from './recits.js';
import { maison, portrait, vignette, dessin, ART, COEUR } from '../../entre-chien-et-loup/js/dessins.js';
import { PAPIERS, chargeLieux } from './papiers.js';
import { NUIT, NUIT2, VOTE, TIR } from './temps.js';
import { save, persist } from './save.js';
import { Ligne } from './liaison.js';
import { fiche, son, texte as prise, HAUT } from '../../entre-chien-et-loup/js/prenoms.js';
import { glisser, deplace, POIGNEE } from '../../js/glisser.js';
import qrcode from '../vendor/qrcode.js';
import * as V from './voix.js';
Object.assign(ART, PAPIERS);

const $ = id => document.getElementById(id), ecran = $('ecran'), SONS = Object.fromEntries(Object.entries(toutes()).map(([k, t]) => [k, scene(t).sons])), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const colle = s => String(s).replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'), html = s => colle(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let ligne = null, v = null, pas = null, recu = 0, maj = null, accueilli = true;   // v : ce que le serveur montre ; maj : ce qui change sans changer d'étape
const nom = i => v.p[i]?.nom ?? '', N = i => html(nom(i)), ecoule = () => v.gel ? v.ecoule : v.ecoule + performance.now() - recu, reste = () => Math.max(0, v.gel ? v.reste : v.reste - (performance.now() - recu)), conte = () => CONTES.find(c => c.id === v.g.conte);
const tous = () => v.g.roles.map((_, i) => i), vivant = i => !v.g.morts.includes(i), vivants = () => tous().filter(vivant), jeSuis = () => v.moi >= 0 && vivant(v.moi), chef = () => v.moi >= 0 && v.moi === v.chef, agir = m => ligne?.agir({ ...m, s: v.s });
const CIELS = { soir: '#f0894f', nuit: '#0c2c37', aube: '#f6cfa8', jour: '#a5d8d4' }, heure = h => { document.body.dataset.heure = h; monde('heure', h); document.querySelector('meta[name=theme-color]').content = CIELS[h]; };
const melange = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), liste = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l.at(-1);

/* ---------- le village en 3D d'Entre Chien et Loup, ou son décor en papier ---------- */
const joue3 = {}; let V3 = null, charge3 = null, refus3 = false;
function monde(k, ...a) { joue3[k === 'fenetre' ? k + a[0] : k] = [k, a]; if (k !== 'effet') V3?.[k](...a); else if (en3d()) V3.effet(...a); }
const en3d = () => !!V3 && !refus3 && save.trois, camera = (n, o) => monde('plan', n, o);
function prepare3() {
  if (refus3 || charge3) return charge3; return charge3 = Promise.all([import('../../entre-chien-et-loup/js/village.js'), chargeLieux()]).then(([m]) => m.ouvre($('scene'), { calme, lent: () => { refus3 = true; bascule(); } })).then(x => {
    V3 = x; document.documentElement.style.setProperty('--photos', `url(${x.photos})`); x.suit(accroche); delete joue3.effet; const rang = { peuple: 0, lieu: 1 }, l = Object.values(joue3).sort((a, b) => (rang[a[0]] ?? 2) - (rang[b[0]] ?? 2)); for (const [k, a] of l) x[k](...a);
  }).catch(() => { refus3 = true; }).then(bascule);
}
function bascule() { const o = en3d(); document.body.classList.toggle('d3', o); V3?.marche(o); if (o) cadrer(); else ecran.querySelectorAll('.rue .foyer').forEach((f, i) => { f.style.cssText = '--r:' + i; }); dormir(); $('trois').checked = save.trois && !refus3; $('trois').disabled = refus3; }
const dormir = () => V3?.dors(document.hidden || $('reglages').open);
function cadrer() {
  const l = ecran.querySelector('.rue')?.parentElement; if (!l) return; if (!en3d()) { joue3.plan = ['plan', ['hameau', undefined]]; return; }
  V3.cadre({ left: ecran.offsetLeft + l.offsetLeft - 8, top: l.offsetTop + 6, width: l.offsetWidth + 16, height: Math.max(120, l.offsetHeight - 38) }); camera('hameau'); V3.bouge();
}
function accroche() {
  const l = ecran.querySelector('.rue'); if (!l || !en3d()) return; const la = V3.nom === 'hameau' && !V3.voyage(); l.classList.toggle('la', la); if (!la) return; const p = l.parentElement, x0 = ecran.offsetLeft + p.offsetLeft, y0 = p.offsetTop;
  for (const f of l.children) { const o = V3.ou(+f.dataset.v); if (o) f.style.cssText = `--r:${f.style.getPropertyValue('--r')};left:${(o[0] - x0 - o[3] / 2).toFixed(1)}px;top:${(o[1] - y0).toFixed(1)}px;width:${o[3].toFixed(1)}px;height:${(o[2] - o[1] + 28).toFixed(1)}px`; }
}
const etats = (etat, eteints = v.g.morts) => tous().forEach(i => monde('fenetre', i, eteints.includes(i) ? 'noire' : etat)), gens = joie => monde('foule', vivants(), !!joie), lieu = (n = 'place') => { monde('lieu', v.g.conte); camera(n); decor(PLACE(v.g.conte)); };
const logis = k => `${maison(k)}<i class="photo" style="--c:${k % 8};--l:${k >> 3}"></i>`;
let pose = ''; const VIDE = [['sapin', 4, 17, 0], ['sapin', 96, 20, 0]], PLACE = c => [[c, 50, 34, 0], ['sapin', 9, 21, 0], ['sapin', 92, 24, 0], ['arbre', 84, 21, 1], ['lanterne', 16, 19, 1]];
function decor(l) {
  const c = JSON.stringify(l); if (c === pose) return; pose = c;
  for (const [id, plan] of [['loin', 0], ['pres', 1]]) { const d = $(id); d.innerHTML = l.filter(e => e[3] === plan).map(([k, x, t], i) => `<span class="pop" style="left:${x}%;height:${t}vh;--i:${i}">${typeof k === 'number' ? maison(k) : dessin(k)}</span>`).join(''); void d.offsetWidth; d.querySelectorAll('.pop').forEach(e => e.classList.add('la')); }
}
const EFFETS = { orage: 1500, hurle: 4200, glas: 2600, douze: 3400, clous: 1000, casse: 700, peur: 1400 };
function effet(k) { if (!EFFETS[k]) return; const c = document.body.classList; c.remove('e-' + k); void document.body.offsetWidth; c.add('e-' + k); clearTimeout(effet[k]); effet[k] = setTimeout(() => c.remove('e-' + k), EFFETS[k]); monde('effet', k); if (k === 'hurle' && en3d() && V3.nom !== 'lune') { const la = joue3.plan[1]; camera('lune', { duree: 1.5 }); apres(4300, () => { if (V3.nom === 'lune') camera(la[0], { ...la[1], duree: 2 }); }); } }
const bruit = k => { V.joue(k, .05); effet(k); };

/* ---------- le temps d'une étape : tout ce qui est prévu s'annule quand l'étape change ---------- */
let prevus = []; const apres = (ms, f) => { prevus.push(setTimeout(f, Math.max(0, ms))); }, oublie = () => { prevus.forEach(clearTimeout); prevus = []; };
function montre(contenu, h, classe = '') { if (h) heure(h); ecran.className = classe; ecran.innerHTML = contenu; monde('choisis', null); const e = ecran.querySelector('h1'); if (e) { let t = parseFloat(getComputedStyle(e).fontSize); while (e.scrollWidth > e.clientWidth + 1 && t > 14) e.style.fontSize = (t -= 1) + 'px'; } }
const page = (titre, h, bas = '') => montre(`<div class="haut"><h1>${titre}</h1></div><p id="texte" aria-live="polite"></p><div class="bas">${bas}</div>`, h, 'page');
const rue = (l, f = () => '', etat = () => '') => { const n = l.length, c = n < 5 ? 2 : n < 10 ? 3 : 4; return `<div class="rue${c > 3 ? ' serre' : ''}" style="--col:${c};--lig:${Math.ceil(n / c)}">${l.map((i, r) => `<button class="foyer" style="--r:${r}" data-v="${i}" ${f(i)}>${maison(v.p[i].av, etat(i))}<span>${N(i)}</span></button>`).join('')}</div>`; };
function hameau(etat) { ecran.classList.add('hameau'); ecran.querySelector('.lit')?.remove(); $('texte').insertAdjacentHTML('afterend', `<div class="lit">${rue(tous(), () => 'data-non', i => vivant(i) ? etat : 'noire')}</div>`); etats(etat); cadrer(); }
const fenetre = (i, etat) => { monde('fenetre', i, etat); const m = ecran.querySelector(`.hameau .foyer[data-v="${i}"] .maison`); if (!m) return; if (etat === 'noire') m.outerHTML = maison(v.p[i].av, 'noire'); else m.setAttribute('class', 'maison ' + etat); };
const ecrit = (t, cible = $('texte')) => { if (!cible) return; cible.innerHTML = t; cible.classList.remove('vient'); void cible.offsetWidth; cible.classList.add('vient'); };
/** Dit une réplique commencée il y a « deja » ms : la voix sur le téléphone qui parle, le texte sur tous. */
function dit(deja, cle, qui) {
  const cible = $('texte'), r = V.rythme(cle); let bout = null, n = 0; const blocs = []; r.forEach((p, i) => { if (!bout || n + p.f.length > 135 || r[i - 1].son) { blocs.push(bout = { t: p.t, l: [] }); n = 0; } bout.l.push(p.f); n += p.f.length; if (p.son && p.son[0] > deja - 300) apres(p.son[0] - deja, () => bruit(p.son[1])); });
  if (cible) { const passes = blocs.filter(b => b.t <= deja); const met = b => ecrit(`<span class="${blocs.length > 1 && b.l.join('').length < 9 ? 'cri' : ''}">${html(b.l.join(' '))}</span>`, cible); if (passes.length) met(passes.at(-1)); for (const b of blocs) if (b.t > deja) apres(b.t - deja, () => met(b)); }
  const silences = Object.fromEntries(Object.entries(SONS[cle]).map(([i, s]) => [i, s[1]])), fin = V.longueur(cle); if (deja < fin - 400) V.dit(cle, { silences, depuis: deja < 700 ? 0 : deja / 1000 }).catch(() => { });
  if (qui != null) { if (fin > deja) apres(fin - deja, () => V.joue('roulement', 0, .7)); const nomme = () => cible?.insertAdjacentHTML('beforeend', ` <strong>${N(qui)}</strong>`); if (fin + 1500 > deja) apres(fin + 1500 - deja, () => { nomme(); const s = voixDe(qui), k = prenom(nom(qui)); if (s) V.cite(s).catch(() => { }); else V.dit(V.longueur(k) ? k : 'inconnu.0').catch(() => { }); }); else nomme(); }
}
/** Les repères d'une étape. « deja » : depuis combien de ms le repère est passé (0 : maintenant). */
const GESTES = {
  dit, page: d => d < 500 && V.joue('page'), coq: d => d < 500 && V.joue('coq'), tambour: d => d < 500 && V.joue('tambour'), tir: d => { if (d < 500) { V.joue('tir'); effet('orage'); } }, porte: d => montreVictime(d), hurle: d => { if (d < 500) bruit('hurle'); },
  plan: (d, i) => camera(i ? ['ruelle', 'place', 'foret', 'toits'][i % 4] : 'accueil', { duree: 3.5 }), place: () => { ecran.querySelector('.lit')?.remove(); ecran.classList.remove('hameau'); gens(); camera('place'); },
  couche: d => { const l = melange(vivants()); l.forEach((i, n) => d > 5200 ? fenetre(i, 'dort') : apres(5200 * (n + 1) / l.length - d, () => fenetre(i, 'dort'))); },
  leve, eteint: d => { const i = v.e.i; monde('fenetre', i, 'noire'); ecran.querySelector('.scene')?.classList.add('eteint'); if (d < 500) { V.joue('porte'); apres(500, () => bruit('glas')); } },
  carte: (d, r) => { const s = ecran.querySelector('.scene'), i = v.e.i; s.querySelector('.revers').innerHTML = `${portrait(r)}<div class="nomrole"><b>${N(i)}</b><small>${ROLES[r][0]}</small></div>`; s.classList.add('tourne'); if (d < 500) V.joue('page'); },
  bulletin: (d, i, x) => { urne[x] = (urne[x] || 0) + 1; const s = ecran.querySelector(`.foyer[data-v="${x}"] span`); if (s) s.innerHTML = `${N(x)} <b class="voix">${urne[x]}</b>`; if (d < 500) V.joue('touche', 0, 1.4); ecrit(`<span><b>${N(i)}</b> désigne <b>${N(x)}</b></span>`); const m = Math.max(...Object.values(urne)), t = Object.keys(urne).filter(k => urne[k] === m); monde('choisis', t.length === 1 ? +t[0] : null); },
  fin: d => { if (d < 500) { V.joue(v.g.camp === 'loups' ? 'hurle' : 'gagne'); if (v.g.camp === 'loups') effet('hurle'); } }, bilan,
};
let urne = {};
function montreVictime(d) { const s = ecran.querySelector('.scene'); if (!s) return; s.hidden = false; if (!v.e.connu) camera('porte', { maison: v.e.i }); }
/** Au matin, les fenêtres se rallument une à une. La dernière hésite toujours, qu'il y ait un disparu ou non. */
function leve(d) {
  const { pris, doute } = v.e, l = melange(vivants().filter(i => !doute.includes(i))), h = (t, f) => d > t + 300 ? f(true) : apres(t - d, f); let t = 900; $('texte').textContent = ''; hameau('dort');
  l.forEach((i, n) => { t += Math.min(420, 4200 / l.length) + n * 12; h(t, tard => { fenetre(i, 'eveil'); if (!tard) V.note(n); }); }); t += 900;
  h(t, tard => { if (doute.length === 1) camera('porte', { maison: doute[0], duree: 2.4 }); doute.forEach(i => fenetre(i, 'tremble')); if (!tard) V.joue('coeur'); }); t += 2600;
  h(t, tard => { if (pris.length) { pris.forEach(i => fenetre(i, 'noire')); if (!tard) bruit('peur'); } else { fenetre(doute[0], 'eveil'); if (!tard) V.note(l.length); } });
}

/* ---------- les prénoms enregistrés au micro : chacun envoie le sien, et le téléphone du conteur va les chercher ---------- */
const recus = new Map(); let envoi = null;   // recus : empreinte -> texte ; envoi : mon prénom, et l'empreinte que le serveur lui a donnée
const voixDe = i => son(recus.get(v.p[i]?.son) || prise(nom(i)));
function prenoms() {
  if (v.moi < 0) return; const t = prise(nom(v.moi)), la = v.p[v.moi].son;
  if (t && envoi?.t !== t) { envoi = { t }; ligne.dit({ t: 'son', d: t }); } else if (t && envoi.k && la !== envoi.k) agir({ a: 'son', x: envoi.k, q: son(t).length / 16 }); else if (!t && la) agir({ a: 'son', x: null });
  if (save.parle) v.p.forEach(p => { if (p.son && !recus.has(p.son)) { recus.set(p.son, null); ligne.dit({ t: 'ecoute', k: p.son }); } });
}
let attendu = null;
function recoitSon(m) {
  if (m.recu) { if (envoi) { envoi.k = m.k; recus.set(m.k, envoi.t); if (v) prenoms(); } return; }
  if (m.d) recus.set(m.k, m.d); else setTimeout(() => { if (!recus.get(m.k)) recus.delete(m.k); }, 5000); if (attendu?.k === m.k) { attendu.ok(); attendu = null; }
}
/** La fiche d'un joueur. Chacun enregistre son prénom ; le téléphone du conteur peut aussi enregistrer ceux des autres. */
async function ecouter(i) {
  const p = v.p[i], moi = i === v.moi; if (!moi && p.son && !recus.get(p.son)) { ligne.dit({ t: 'ecoute', k: p.son }); await Promise.race([new Promise(ok => { attendu = { k: p.son, ok }; }), new Promise(ok => setTimeout(ok, 1500))]); }
  const autre = moi ? null : recus.get(p.son) || null; fiche(p.nom, { autre, micro: moi || (save.parle && !autre), note: moi ? 'Ton enregistrement sert seulement à annoncer ton prénom dans ce village.' : !autre && !save.parle ? `${html(p.nom)} peut l’enregistrer sur son téléphone.` : '', change: () => { prenoms(); maj?.(true); } });
}

/* ---------- une étape après l'autre ---------- */
function recoit(n) {
  const gel = v?.gel; v = n; recu = performance.now(); if (save.code !== n.code) { save.code = n.code; persist(); } if (n.moi < 0 && !n.attend) return quitter('Tu n’es plus dans ce village.');
  if (n.s !== pas || n.gel !== gel || n.attend !== recoit.attend) { recoit.attend = n.attend; demarre(); } else maj?.(); reglages(); prenoms();
}
function demarre() {
  pas = v.s; oublie(); maj = null; V.tais(); $('pause').hidden = !v.gel; if (v.attend) return patiente(); if (v.g && v.phase !== 'salon') monde('peuple', v.p.map(p => p.av));
  ECRANS[v.phase](); maj?.(); if (v.gel) return V.musique(); const e = ecoule(); for (const [t, k, ...a] of v.e.l || []) { const d = e - t; if (d >= 0) GESTES[k](d, ...a); else apres(-d, () => GESTES[k](0, ...a)); }
}
function patiente() { V.ambiance(); V.musique(); montre('<div class="haut"><h1>Une partie est en cours</h1><p>Tu entreras dans le village à la prochaine histoire. En attendant, chut.</p></div>', 'soir'); camera('toits'); decor(VIDE); }
const meche = total => { const m = ecran.querySelector('.meche i'), r = reste(); if (m && r) m.animate([{ transform: `scaleX(${Math.min(1, r / total)})` }, { transform: 'scaleX(0)' }], { duration: r, fill: 'forwards' }); };
const MECHE = '<div class="meche"><i></i></div>', compte = (fait = 'ont répondu') => `<p class="compte" id="compte" aria-live="off"></p>`, compter = t => { const c = $('compte'); if (c) c.textContent = t ?? `${v.fini} sur ${v.sur} ont répondu`; };
const fond = (...b) => V.ambiance(...b), FONDS = { cloche: [['vent'], ['vent', 'grillons']], reveillon: [['feu'], ['vent']], moulin: [['vent'], ['vent', 'grillons']], bal: [['foule', 'feu'], ['grillons']], auberge: [['pluie', 'feu'], ['pluie']], phare: [['vent'], ['vent']], cirque: [['foule'], ['grillons']], gare: [['feu'], ['vent', 'grillons']], citrouille: [['feu'], ['vent', 'grillons']] };
const maCarte = '<button class="lien" data-tenir>Maintiens pour revoir ta carte</button>';

const ECRANS = {
  salon, cartes() {
    const i = v.moi, r = v.g.roles[i], c = v.g.coeur; montre(`<div class="haut"><h1>${N(i)}</h1><p>Ta carte est derrière les volets. Personne ne doit la voir.</p></div><div class="fenetre"><div class="cadre"><div class="dedans"></div><i class="volet g"></i><i class="volet d"></i></div></div>
<div class="bas"><button class="gros clair" id="tenir">Maintiens pour ouvrir</button><button class="gros" id="suite" disabled>J’ai bien vu</button></div>`, 'soir'); lieu('porte'); etats('eveil'); monde('meute', false); monde('foule', null); camera('porte', { maison: i }); decor(VIDE); fond(); V.musique('conte');
    const cadre = ecran.querySelector('.cadre'), dedans = ecran.querySelector('.dedans'), b = $('tenir'); let t0 = 0, vu = v.fait;
    tenir([b, cadre], () => { t0 = performance.now(); dedans.innerHTML = `${portrait(r)}<div class="nomrole"><b>${ROLES[r][0]}</b><small>${r === 'berger' ? ROLES[r][1] : ROLES[r][1]}</small>${v.g.amoureux ? `<em>${COEUR}<span>${c != null ? `Ton cœur bat pour ${N(c)}` : 'Ton cœur est à prendre'}</span></em>` : ''}</div>`; cadre.classList.add('ouvert'); }, () => { cadre.classList.remove('ouvert'); setTimeout(() => { if (!cadre.classList.contains('ouvert')) dedans.textContent = ''; }, 200); if (performance.now() - t0 > 350) { vu = true; b.textContent = 'Revoir ma carte'; maj?.(); } });
    $('suite').onclick = () => agir({ a: 'fait' }); maj = () => { const s = $('suite'); s.disabled = !vu || v.fait; s.textContent = v.fait ? `On attend les autres (${v.fini} sur ${v.sur})` : 'J’ai bien vu'; };
  },
  conte() { const c = conte(); page(html(c.titre), 'soir', chef() ? '<button class="lien" data-a="passer">Passer l’histoire</button>' : ''); lieu('accueil'); etats('eveil'); monde('foule', null); fond(...FONDS[c.id][0]); V.musique('conte'); },
  nuit() { page('', 'nuit'); monde('lieu', v.g.conte); monde('foule', null); decor([]); fond(...FONDS[v.g.conte][1]); V.musique('nuit'); hameau('eveil'); },
  encore() { page('', 'nuit'); hameau('dort'); V.musique('nuit'); }, cache() { page('', 'nuit'); hameau('dort'); V.musique('nuit'); },
  agir: question,
  aube() { page('', 'aube'); lieu(); etats('dort'); monde('foule', null); fond(); V.musique('aube'); },
  annonce() {
    const a = v.e; montre(`<p id="texte" aria-live="polite"></p><div class="scene" hidden><div class="face">${maison(v.p[a.i].av)}</div><div class="revers"></div></div><div class="bas"></div>`, ['nuit', 'aussi'].includes(a.via) ? 'aube' : null, 'annonce'); decor(VIDE); monde('lieu', v.g.conte); gens(); etats('eveil'); if (a.connu && a.via === 'nuit') monde('fenetre', a.i, 'noire'); camera(a.connu ? 'porte' : 'toits', a.connu ? { maison: a.i } : undefined); V.musique(['nuit', 'aussi'].includes(a.via) ? 'aube' : 'verdict');
  },
  tir() {
    const moi = v.e.i === v.moi; montre(`<div class="haut"><h1>${N(v.e.i)}</h1><p id="texte"></p></div><div class="lit">${rue(vivants(), () => moi ? 'aria-pressed="false"' : 'data-non')}</div><div class="bas">${MECHE}${moi ? '<button class="gros" data-a="fait" disabled>Choisis une maison</button><button class="lien" data-a="air">Tirer en l’air</button>' : ''}</div>`, null, 'choisir'); etats('eveil'); cadrer(); V.musique('verdict'); apres(v.e.parle - ecoule(), () => { meche(TIR); ecrit(moi ? 'Touche la maison que tu vises.' : `${N(v.e.i)} choisit sur son téléphone.`); });
    maj = () => { if (moi) choisir('Tirer sur'); };
  },
  debat() {
    montre(`<div class="haut"><h1>Jour ${v.g.nuit}</h1><p id="texte"></p></div>${enJeu()}<div class="lit">${rue(tous(), () => 'data-non', i => vivant(i) ? '' : 'noire')}</div><div class="bas">${jeSuis() ? '<button class="gros" data-a="fait"></button>' : '<p class="compte">Tu as quitté la partie. Écoute, mais ne dis rien.</p>'}<div class="liens">${maCarte}${chef() ? '<button class="lien" data-a="voter">Voter tout de suite</button>' : ''}</div></div>`, 'jour', 'choisir'); monde('lieu', v.g.conte); gens(); etats('eveil'); cadrer(); decor(VIDE); fond(); V.musique();
    const fin = v.r.debat ? performance.now() + reste() : 0, tic = () => { if (fin && !v.gel) { const s = Math.ceil(Math.max(0, fin - performance.now()) / 1000); $('texte').innerHTML = `<b class="chrono">${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b>`; if (s && s < 13 && s % 3 === 0) V.joue('horloge'); } else if (!fin) $('texte').textContent = 'Discutez, puis demandez le vote.'; if (fin) apres(1000, tic); }; apres(v.e.parle - ecoule(), tic);
    maj = () => { const b = ecran.querySelector('[data-a=fait]'); if (b) { b.textContent = v.fait ? `On attend les autres (${v.fini} sur ${v.sur})` : v.fini ? `Je suis prêt à voter (${v.fini} sur ${v.sur})` : 'Je suis prêt à voter'; b.classList.toggle('clair', v.fait); } };
  },
  vote() {
    const je = jeSuis(); montre(`<div class="haut"><h1>Qui est chassé ?</h1><p id="texte"></p></div><div class="lit">${rue(vivants(), i => je && i !== v.moi ? 'aria-pressed="false"' : 'data-non')}</div><div class="bas">${MECHE}${je ? '<button class="gros" data-a="fait" disabled></button><button class="lien" data-a="blanc">Voter blanc</button>' : ''}${compte()}</div>`, 'soir', 'choisir'); monde('lieu', v.g.conte); gens(); etats('eveil'); cadrer(); decor(VIDE); V.musique('verdict'); meche(VOTE);
    apres(v.e.parle - ecoule(), () => { if (!v.fait) ecrit(je ? 'Touche une maison. Ton vote reste caché jusqu’au dépouillement.' : 'Le village vote.'); });
    maj = () => { if (je) { choisir('Voter contre'); const b = ecran.querySelector('[data-a=blanc]'); b.hidden = v.fait; if (v.choix === -1 && !v.fait) agir({ a: 'fait' }); if (v.fait) ecrit('Ton bulletin est dans le chapeau.'); } compter(`${v.fini} sur ${v.sur} ont voté`); };
  },
  depouille() { urne = {}; montre(`<div class="haut"><h1>Les bulletins</h1><p id="texte"></p></div><div class="lit">${rue(vivants(), () => 'data-non')}</div><div class="bas"></div>`, 'soir', 'choisir'); gens(); etats('eveil'); cadrer(); decor(VIDE); V.musique('verdict'); },
  fin() {
    const c = v.g.camp, h = c === 'loups' ? 'nuit' : c === 'village' ? 'jour' : 'aube'; page(TITRES[c], h); lieu(c === 'loups' ? 'lune' : 'place'); etats('eveil'); gens(c !== 'loups'); monde('meute', c === 'loups'); fond(...(c === 'loups' ? ['vent'] : [])); V.musique(c === 'loups' ? 'nuit' : c === 'personne' ? 'aube' : 'conte');
    ecran.querySelector('.bas').innerHTML = '<button class="lien" data-a="bilan">Voir les cartes</button>';
  },
};
const TITRES = { village: 'Le village gagne', loups: 'Les loups gagnent', amoureux: 'L’amour gagne', fou: 'Le fou gagne', personne: 'Personne ne gagne' };
function enJeu() { const n = v.g.compte; return `<div class="enjeu" aria-label="Rôles"><small>${v.g.revele ? 'Encore en jeu' : 'Rôles au départ'}</small>${Object.keys(ROLES).filter(r => n[r]).map(r => `<span title="${ROLES[r][0]}">${vignette(r)}${n[r] > 1 || r === 'loup' ? `<b>${n[r]}</b>` : ''}</span>`).join('')}</div>`; }
/** Met la grille au même point que le serveur : la maison choisie et le bouton. */
function choisir(verbe, rien = 'Choisis une maison') {
  ecran.querySelectorAll('.foyer[aria-pressed]').forEach(f => f.setAttribute('aria-pressed', +f.dataset.v === v.choix)); monde('choisis', v.choix >= 0 ? v.choix : null);
  const b = ecran.querySelector('[data-a=fait]'); if (!b) return; b.disabled = v.fait || v.choix == null || v.choix < 0; b.textContent = v.fait ? 'C’est noté' : v.choix >= 0 && v.choix != null ? `${verbe} ${nom(v.choix)}` : rien;
}
/* La nuit : la même page pour tout le monde, au même moment. Chacun touche une maison puis un bouton, même quand sa réponse ne sert qu'à son carnet. */
const QUOI = { loup: ['Choisissez votre proie.', 'Dévorer'], voyante: ['De qui veux-tu voir la carte ?', 'Voir'], berger: ['Quelle maison ton chien garde-t-il ?', 'Garder'], carnet: ['Ton carnet : qui te semble louche ?', 'Noter'], honnete: ['Ton carnet : qui te semble honnête ?', 'Noter'], herboriste: ['', 'Empoisonner'] };
function question() {
  const q = v.q, tour = v.e.tour; montre(`<div class="haut"><h1>Dans la nuit</h1><p id="quoi"></p></div><div class="lit">${rue(vivants(), i => v.cibles?.includes(i) ? 'aria-pressed="false"' : 'data-non')}</div><div class="bas">${MECHE}${q ? `${tour === 2 ? `<button class="gros clair" id="soin" data-a="${q === 'herboriste' ? 'soin' : 'air'}">Je ne sais pas</button>` : ''}<button class="gros" data-a="fait" disabled></button>` : ''}${compte()}</div>`, 'nuit', 'nuit'); monde('lieu', v.g.conte); monde('foule', null); etats('dort'); cadrer(); decor([]); V.musique('nuit'); fond(...FONDS[v.g.conte][1]); meche(tour === 1 ? NUIT : NUIT2);
  maj = () => {
    compter(); const t = $('quoi'); if (!q) { t.textContent = 'Tu as quitté la partie. Laisse les autres répondre.'; return; } choisir(QUOI[q][1]); let d = QUOI[q][0]; const b = ecran.querySelector('[data-a=fait]');
    if (q === 'loup' && v.meute.length) d = `Ta meute : ${liste(v.meute.map(m => nom(m.i) + (m.x != null ? ` (vise ${nom(m.x)})` : '')))}.`;
    if (q === 'herboriste') { d = v.poison ? 'Ton poison : touche une maison, ou aucune.' : v.victime != null ? 'Ton poison est vide, mais il te reste le remède.' : 'Tes fioles ne servent à rien cette nuit.'; b.disabled = v.fait; if (!v.fait) b.textContent = v.choix != null ? `Empoisonner ${nom(v.choix)}` : v.soin ? 'Refermer l’armoire' : 'Ne rien faire'; const s = $('soin'); if (v.victime == null) { s.disabled = true; s.textContent = 'Rien à soigner'; } else { s.setAttribute('aria-pressed', v.soin); s.textContent = v.soin ? `${nom(v.victime)} est sauf` : `Les loups visent ${nom(v.victime)}. Soigner\u00a0?`; } }
    if (tour === 2 && v.fait) $('soin').disabled = true;
    if (v.fait) d = v.vu ? `${nom(v.vu[0])} : ${ROLES[v.vu[1]][0]}. Garde ça pour toi.` : 'C’est noté. Garde ton écran caché.'; t.textContent = colle(d);
  };
}
function bilan() {
  const g = v.g, gagne = v.e.gagne, l = [...gagne, ...tous().filter(i => !gagne.includes(i))], f = v.e.flair;
  montre(`<div class="haut"><h1>${TITRES[g.camp]}</h1></div><div class="defile">${f != null ? `<p class="note">Meilleur flair : <b>${N(f)}</b>, qui a noté un loup ${v.e.bon > 1 ? v.e.bon + ' nuits' : 'une nuit'} dans son carnet.</p>` : ''}<ul class="liste bilan">${l.map(i => `<li class="${gagne.includes(i) ? 'gagne' : ''}">${vignette(g.roles[i])}<div><b>${N(i)}</b><small>${ROLES[g.roles[i]][0]}${g.coeurs?.includes(i) ? ', cœur pris' : ''}</small></div><strong>${v.p[i].v}<small>victoire${v.p[i].v > 1 ? 's' : ''}</small></strong></li>`).join('')}</ul></div><div class="bas"></div>`, document.body.dataset.heure); camera('toits'); decor(VIDE); monde('meute', false);
  maj = () => { ecran.querySelector('.bas').innerHTML = chef() ? '<button class="gros" data-a="rejouer">Une autre histoire</button><button class="lien" data-a="village">Changer le village</button>' : `<p class="compte">${N(v.chef)} choisit la suite.</p>`; }; maj();
}

/* ---------- entrer dans un village ---------- */
function menu(mot = '') {
  accueilli = true; v = null; pas = null; oublie(); maj = null; V.tais(); V.ambiance(); V.musique(); $('pause').hidden = true; const c = invite || save.code, h = navigator.onLine === false, neuf = invite && !save.nom;
  montre(`<h1 id="titre">Loup <span>y es-tu ?</span></h1><p id="pitch">${h ? 'Ce jeu a besoin du réseau : chaque joueur prend son téléphone.' : neuf ? 'On t’attend au village. Écris ton prénom, puis entre.' : 'Chacun son téléphone. La nuit, tout le monde répond en secret.'}</p>
<div class="bas"><p id="alerte" role="alert" ${mot ? '' : 'hidden'}>${html(mot)}</p><div class="moi"><button class="toit" data-a="toit" aria-label="Changer ma maison">${logis(save.k)}</button><input id="nom" maxlength="12" value="${html(save.nom)}" placeholder="Ton prénom" aria-label="Ton prénom" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="words" enterkeyhint="done"></div>
${c ? `<button class="gros" data-a="entrer" data-v="${c}">${invite ? 'Entrer dans le village' : 'Revenir au village'} ${c}</button><div class="liens" ${neuf ? 'hidden' : ''}><button class="lien" data-a="creer">Créer un village</button><button class="lien" data-a="code">Un autre code</button></div>` : '<button class="gros" data-a="creer">Créer un village</button><button class="gros clair" data-a="code">Rejoindre avec un code</button>'}</div>`, 'soir', 'devant');
  const k = [...Array(7).keys()].map(i => (save.k + i * 3) % 16); monde('peuple', k); monde('lieu', 'phare'); monde('foule', null); monde('meute', false); k.forEach((_, i) => monde('fenetre', i, 'eveil')); camera('accueil'); decor([['phare', 73, 33, 0], ['sapin', 95, 20, 0], ['sapin', 6, 18, 0], [k[1], 22, 17, 0], [k[2], 45, 15, 0], [k[3], 12, 17, 1], [k[0], 38, 19, 1], [k[4], 66, 17, 1], ['lanterne', 88, 19, 1]]);
}
let invite = new URLSearchParams(location.search).get('code')?.toUpperCase(); if (!/^[A-Z]{4}$/.test(invite || '')) invite = '';
function joindre(code) {
  const n = $('nom').value.trim(), a = $('alerte'), non = t => { a.hidden = false; a.textContent = t; }; if (!n) { non('Écris d’abord ton prénom.'); $('nom').focus(); return; } save.nom = n; envoi = null; if (!code) save.parle = true; else if (code !== save.code) save.parle = false; persist(); V.parle(save.parle); if (save.parle) { V.reveille(); V.charge().then(ok => { if (ok && v?.g) demarre(); }); } V.durees(); veille(); accueilli = false; non(code ? 'On frappe à la porte…' : 'On allume les lanternes…'); ecran.querySelectorAll('.bas button').forEach(b => { b.disabled = true; });
  if (location.search) history.replaceState(null, '', location.pathname);
  ligne?.partir(); ligne = new Ligne({ code, id: save.id, nom: save.nom, av: save.k, vue: recoit, son: recoitSon, etat: (ok, n) => { if (!ok) { for (const [k, d] of recus) if (!d) recus.delete(k); if (!envoi?.k) envoi = null; } toast(ok || n < 2 ? '' : 'Connexion perdue. On réessaie…'); }, erreur: k => { if (!k) return; ligne = null; if (k === 'inconnue') { save.code = ''; invite = ''; persist(); } menu(k === 'pleine' ? 'Ce village est complet.' : 'Aucun village avec ce code.'); } }); invite = '';
}
function quitter(mot) { ligne?.partir(); ligne = null; save.code = ''; persist(); verrou?.release?.().catch(() => { }); verrou = null; menu(mot); }
function qr(code) { const q = qrcode(0, 'M'); q.addData(lien(code)); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; return `<svg class="qr" viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="Code QR pour rejoindre"><path d="M-3 -3h${n + 6}v${n + 6}h-${n + 6}z" fill="#fff"/><path d="${d}" fill="#231a2e"/></svg>`; }
const lien = code => new URL('?code=' + code, location.href.split(/[?#]/)[0]).href;
async function inviter() { const url = lien(v.code), text = `Rejoins-nous dans le village, code ${v.code}`; try { if (navigator.share) return await navigator.share({ text, url }); } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(`${text} : ${url}`); toast('Invitation copiée', 2500); } catch { toast(`Code à donner : ${v.code}`, 5000); } }
function salon() {
  V.ambiance(); V.musique(); montre(`<h2 class="titre2">Le village</h2><div class="defile"><div class="carte inviter">${qr(v.code)}<div><small>Le code du village</small><b class="code">${v.code}</b><button class="gros" data-a="inviter">Inviter</button></div></div><ul class="liste" id="gens"></ul><div id="reglage"></div></div><div class="bas"><button class="gros" data-a="lancer" hidden></button><p class="compte" id="compte"></p></div>`, 'soir');
  monde('lieu', 'phare'); monde('foule', null); monde('meute', false); camera('toits'); decor(VIDE); let avant = '';
  maj = force => {
    if (glisse.actif()) return; if (force) avant = '';
    const c = chef(), n = v.p.length, r = v.r, cle = JSON.stringify([v.p, r, c, v.moi, save.parle]), manque = MIN - n, b = ecran.querySelector('[data-a=lancer]'); b.hidden = !c; b.disabled = manque > 0; b.textContent = manque > 0 ? `Encore ${manque} joueur${manque > 1 ? 's' : ''}` : 'Distribuer les cartes'; compter(c ? '' : manque > 0 ? `Il manque ${manque} joueur${manque > 1 ? 's' : ''} pour commencer.` : `${nom(v.chef)} lance la partie quand tout le monde est là.`); $('compte').hidden = c; if (cle === avant) return; avant = cle;
    monde('peuple', n < MIN ? [...v.p.map(p => p.av), ...[...Array(16).keys()].filter(k => !v.p.some(p => p.av === k)).slice(0, MIN - n)] : v.p.map(p => p.av)); for (let i = 0; i < Math.max(n, MIN); i++) monde('fenetre', i, v.p[i]?.on ? 'eveil' : 'dort');
    $('gens').innerHTML = v.p.map((p, i) => `<li class="${p.on ? '' : 'absent'}">${c ? POIGNEE : ''}${i === v.moi ? `<button class="toit" data-a="matoit" aria-label="Changer ma maison">${logis(p.av)}</button>` : `<span class="toit">${logis(p.av)}</span>`}<b>${N(i)}</b><small>${!p.on ? 'absent' : i === v.chef ? 'mène' : i === v.moi ? 'toi' : ''}</small><button class="ecoute${p.son || prise(p.nom) ? ' moi' : ''}" data-a="ecoute" data-v="${i}" aria-label="Écouter le prénom de ${N(i)}">${HAUT}</button>${c && i !== v.moi ? `<button class="ote" data-a="sort" data-v="${i}" aria-label="Retirer ${N(i)}">×</button>` : ''}</li>`).join('');
    const simples = Math.max(n, MIN) - r.loups - r.speciaux.length, inter = (q, x, coche, t, s, d = '') => `<label class="choix">${d}<span><b>${t}</b><small>${s}</small></span><input type="checkbox" data-q="${q}" data-x="${x}" ${coche ? 'checked' : ''} ${!c || (q === 'role' && !coche && simples < 1) ? 'disabled' : ''}></label>`;
    $('reglage').innerHTML = `<h3>Le conteur</h3><div class="carte"><label class="choix"><span><b>Il parle sur ce téléphone</b><small>Un seul suffit, posé au milieu. Les autres restent muets.</small></span><input type="checkbox" data-son ${save.parle ? 'checked' : ''}></label></div>
<h3>Les rôles</h3><div class="carte"><div class="choix">${vignette('loup')}<span><b>Loups-garous</b><small>Ils dévorent quelqu’un chaque nuit</small></span>${c ? `<div class="pas"><button data-a="loups" data-v="${r.loups - 1}" aria-label="Un loup de moins" ${r.loups > 1 ? '' : 'disabled'}>−</button><span>${r.loups}</span><button data-a="loups" data-v="${r.loups + 1}" aria-label="Un loup de plus" ${r.loups < maxLoups(Math.max(n, MIN)) ? '' : 'disabled'}>+</button></div>` : `<strong>${r.loups}</strong>`}</div>
${[['voyante', 'Regarde une carte par nuit'], ['berger', 'Son chien protège une maison'], ['herboriste', 'Un remède et un poison'], ['braconnier', 'Tire en partant'], ['fou', 'Gagne s’il se fait chasser']].map(([k, s]) => inter('role', k, r.speciaux.includes(k), ROLES[k][0], s, vignette(k))).join('')}<div class="choix">${vignette('villageois')}<span><b>Villageois</b><small>Tous les autres joueurs</small></span><strong>${simples}</strong></div></div>
<h3>La partie</h3><div class="carte">${inter('revele', 1, r.revele, 'Montrer les cartes', 'Quand quelqu’un quitte la partie, on voit son rôle')}${inter('amoureux', 1, r.amoureux, 'Les amoureux', 'Deux joueurs au hasard : si l’un part, l’autre aussi')}<div class="choix"><span><b>Durée du débat</b></span><div class="trio">${[[0, 'Libre'], [3, '3 min'], [5, '5 min']].map(([x, t]) => `<button data-a="debat" data-v="${x}" aria-pressed="${r.debat === x}" ${c ? '' : 'disabled'}>${t}</button>`).join('')}</div></div></div>${c ? '' : `<p class="note">C’est ${N(v.chef)} qui règle la partie.</p>`}`;
  };
}

/* ---------- gestes ---------- */
let relache = null; for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => relache?.()); addEventListener('blur', () => relache?.());
function tenir(l, ouvre, ferme) { const va = () => { if (relache) return; relache = () => { relache = null; ferme(); }; ouvre(); }; for (const e of l) { e.addEventListener('pointerdown', x => { if (x.button) return; x.preventDefault(); va(); }); e.addEventListener('touchstart', x => x.preventDefault(), { passive: false }); } l[0].addEventListener('keydown', x => { if ((x.key === ' ' || x.key === 'Enter') && !x.repeat) { x.preventDefault(); va(); } }); l[0].addEventListener('keyup', () => relache?.()); }
ecran.addEventListener('pointerdown', e => { if (!e.target.closest('[data-tenir]') || relache) return; e.preventDefault(); const r = v.g.roles[v.moi], c = v.g.coeur; $('macarte').innerHTML = `${portrait(r)}<div class="nomrole"><b>${ROLES[r][0]}</b><small>${ROLES[r][1]}</small>${c != null ? `<em>${COEUR}<span>Ton cœur bat pour ${N(c)}</span></em>` : ''}</div>`; $('macarte').hidden = false; relache = () => { relache = null; $('macarte').hidden = true; }; });
let verrou; async function veille() { try { if (ligne && (!verrou || verrou.released)) verrou = await navigator.wakeLock?.request('screen'); } catch { /* refusé : l'écran s'éteindra */ } }
function toast(t, ms) { clearTimeout(toast.t); $('toast').hidden = !t; $('toast').textContent = t; if (ms) toast.t = setTimeout(() => { $('toast').hidden = true; }, ms); }
async function sonner(o) { save.parle = o; persist(); V.parle(o); if (v) prenoms(); $('parle').checked = o; if (o) { const r = V.reveille(); toast('Le conteur s’éclaircit la voix…'); await r; const ok = await V.charge(); toast(ok ? '' : 'La voix n’a pas pu se charger.', 3000); } if (v && v.phase !== 'salon') demarre(); else if (o) V.dit('t_essai.0').catch(() => { }); maj?.(); }
const ACTES = {
  creer: () => joindre(null), entrer: c => joindre(c), toit: () => { save.k = (save.k + 1) % 16; save.nom = $('nom').value.trim(); persist(); menu(); }, code: () => { save.nom = $('nom').value.trim(); persist(); $('lettres').value = ''; $('d-code').showModal(); $('lettres').focus(); },
  inviter, ecoute: i => ecouter(+i), matoit: () => agir({ a: 'toit', x: (v.p[v.moi].av + 1) % 16 }), sort: x => agir({ a: 'sort', x: +x }), loups: x => agir({ a: 'regle', q: 'loups', x: +x }), debat: x => agir({ a: 'regle', q: 'debat', x: +x }), lancer: () => agir({ a: 'lancer' }),
  passer: () => agir({ a: 'passer' }), fait: () => agir({ a: 'fait' }), soin: () => agir({ a: 'soin' }), voter: () => agir({ a: 'voter' }), blanc: () => agir({ a: 'vise', x: -1 }), air: () => agir({ a: 'fait', x: null }), rejouer: () => agir({ a: 'rejouer' }), village: () => agir({ a: 'village' }), bilan: () => { oublie(); V.tais(); bilan(); },
};
ecran.addEventListener('click', e => {
  const f = e.target.closest('.foyer[aria-pressed]'); if (f && v && !v.fait) { const i = +f.dataset.v; agir({ a: 'vise', x: v.choix === i && v.q === 'herboriste' ? null : i }); return; }
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; V.reveille(); if (!v || !['agir', 'vote', 'tir'].includes(v.phase)) V.joue('touche'); ACTES[b.dataset.a](b.dataset.v, b);
});
ecran.addEventListener('change', e => { const d = e.target.dataset; if ('son' in d) return sonner(e.target.checked); if (!d.q) return; agir(d.q === 'role' ? { a: 'regle', q: 'role', x: d.x } : { a: 'regle', q: d.q, x: e.target.checked }); });
ecran.addEventListener('keydown', e => { if (e.target.id !== 'nom' || e.key !== 'Enter') return; e.target.blur(); if (invite && e.target.value.trim()) joindre(invite); });
// Celui qui mène change l'ordre des maisons. La liste bouge tout de suite, et le serveur confirme.
const glisse = glisser(ecran, (de, vers) => { if (v?.phase !== 'salon') return; if (de !== vers) { v.p = deplace(v.p, de, vers); const m = v.moi; v.moi = m === de ? vers : m > de && m <= vers ? m - 1 : m < de && m >= vers ? m + 1 : m; agir({ a: 'place', x: de, q: vers }); } maj?.(true); });
const entre = () => { const c = $('lettres').value.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length !== 4) { $('err').textContent = 'Il faut 4 lettres.'; return; } $('d-code').close(); joindre(c); }; $('code-ok').onclick = entre; $('lettres').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); entre(); } }; $('lettres').oninput = () => { $('err').textContent = ''; }; $('code-non').onclick = () => $('d-code').close();
const dlg = $('reglages'); $('roles').innerHTML = Object.entries(ROLES).map(([r, [t, d]]) => `<li>${vignette(r)}<div><b>${t}</b><small>${d}</small></div></li>`).join('') + `<li>${COEUR}<div><b>Les amoureux</b><small>Si l’un part, l’autre aussi. Un loup et une autre âme amoureux gagnent à deux, s’ils restent les derniers.</small></div></li>`;
function reglages() { if (!dlg.open) return; const jeu = v && !['salon', 'fin'].includes(v.phase); $('partie').hidden = !v; $('b-pause').hidden = !jeu || v.gel; $('absents').innerHTML = jeu && chef() ? v.p.map((p, i) => !p.on && !p.parti && vivant(i) ? `<li><span>${N(i)} est absent</span><button class="lien" data-i="${i}">Retirer du village</button></li>` : '').join('') : ''; }
$('ouvrir').onclick = () => { $('parle').checked = save.parle; $('trois').checked = save.trois && !refus3; dlg.showModal(); dlg.scrollTop = 0; reglages(); dormir(); };
dlg.addEventListener('close', dormir); $('fermer').onclick = () => dlg.close(); for (const d of [dlg, $('d-code')]) d.addEventListener('click', e => { if (e.target === d) d.close(); });
$('absents').onclick = e => { const i = e.target.dataset.i; if (i) agir({ a: 'sort', x: +i }); }; $('b-pause').onclick = () => { dlg.close(); agir({ a: 'pause' }); }; $('reprendre').onclick = () => { V.reveille(); agir({ a: 'pause' }); }; $('parle').onchange = e => sonner(e.target.checked); $('quitter').onclick = () => { dlg.close(); quitter(); };
$('trois').onchange = async e => { save.trois = e.target.checked; persist(); if (save.trois) await prepare3(); bascule(); };
// Le téléphone revient d'une pause : l'histoire a continué sans lui, il la reprend où elle en est
document.addEventListener('visibilitychange', () => { dormir(); if (document.hidden) { V.endors(); return; } veille(); V.reveille(); if (v) demarre(); setTimeout(() => { if (v && save.parle && !V.enMarche()) toast('Touche l’écran pour remettre la voix.', 4000); }, 900); });
addEventListener('pointerdown', () => { if (save.parle && ligne && !V.enMarche()) V.reveille(); }, true); addEventListener('resize', () => cadrer()); for (const e of ['online', 'offline']) addEventListener(e, () => { if (!v && !ligne) menu(); });
document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('dblclick', e => e.preventDefault());
menu(); V.durees();
// Un lien d'invitation fait entrer tout de suite. Seul un nouveau venu écrit d'abord son prénom.
if (invite && save.nom && navigator.onLine !== false) joindre(invite);
if (save.trois) await Promise.race([prepare3(), new Promise(ok => setTimeout(ok, 6000))]); $('load')?.remove();
