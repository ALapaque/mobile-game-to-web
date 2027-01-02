// Bonne École : le chemin entre les écrans. Une adresse par écran (#/…), pour que le bouton « retour » du téléphone marche partout.
import { S, moi, ajoute, garde, hasard, temps, points, jour } from './save.js';
import { MATIERES, CLASSES, NOM_CLASSE, matiere, lecons, lecon } from '../programme/index.js';
import { riche, paragraphes, nu } from './texte.js';
import { pose, tire } from './exos.js';
import * as voix from './voix.js';
import * as suivi from './suivi.js';
import * as rappel from './rappel.js';
import { DESSINS, I } from './dessins.js';
import { pince, visage, coquille, TENUES } from './pince.js';
import { trace, etoiles, LARGE } from './parcours.js';
import { ETAPES, JOURNEE, part, faite, avance, escaleFinie, suivante, serie, aujourdhui, prochaineTenue, finit } from './progres.js';
import { son, inter, confettis } from './fete.js';
import qrcode from '../../loup-y-es-tu/vendor/qrcode.js';
const app = document.getElementById('app'), $ = (s, r = app) => r.querySelector(s), ech = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const va = h => { location.hash = '#/' + h; }, pl = (n, m, p = m + 's') => `${n} ${n > 1 ? p : m}`, calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const crabe = (e, humeur, classe) => pince({ couleur: e.couleur, tenue: e.tenue, humeur, classe });
let quitte = () => { }, seance = 0, vient = null;   // vient : l'étape qui vient de finir, pour que Pince avance sur le parcours
/** Change d'écran. sorte : ardoise (la mer), parcours ou cahier (une étape). */
function ecran(sorte, html, couleur = '') { app.className = sorte; app.dataset.m = couleur; app.innerHTML = html; document.querySelector('meta[name=theme-color]').content = sorte.startsWith('cahier') ? '#ffffff' : sorte === 'parcours' ? getComputedStyle(app).getPropertyValue('--c').trim() : '#d4f2f5'; scrollTo(0, 0); const h = $('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
const haut = (retour, titre, droite = '') => `<header><a class="rond" href="${retour}" aria-label="Retour">${I.retour}</a><h1>${titre}</h1>${droite}</header>`;
const choixClasse = c => CLASSES.map(k => `<option value="${k}"${k === c ? ' selected' : ''}>${NOM_CLASSE[k]}</option>`).join('');
const etiquette = e => `<span class="etiquette">${visage(e)}<b>${ech(e.nom)}</b><span>${NOM_CLASSE[e.classe]}</span></span>`;
const jauge = (n, sur) => `<span class="jauge"><i style="width:${sur ? n / sur * 100 : 0}%"></i></span>`;
const trois = n => `<span class="trois" role="img" aria-label="${Math.min(n, JOURNEE)} étapes sur ${JOURNEE} aujourd’hui">${[0, 1, 2].map(k => coquille(k < n)).join('')}</span>`;
// Le premier toucher ouvre le son : ensuite Pince peut parler et les réponses sonnent
for (const t of ['pointerdown', 'pointerup', 'click']) addEventListener(t, () => voix.reveille(), { passive: true, capture: true });   // iOS n'accepte qu'au moment où le doigt se lève

/* ---------- qui joue ? ---------- */
function accueil() {
  ecran('ardoise', `<header><a class="rond" href="../" aria-label="Tous les jeux">${I.maison}</a><h1>Bonne École</h1></header>
    <main class="etroit"><h2>${S.enfants.length ? 'Qui joue ?' : 'Ajoute un enfant pour commencer'}</h2><div class="eleves">${S.enfants.map(e => `<button type="button" data-e="${e.id}">${etiquette(e)}</button>`).join('')}<button type="button" id="ajout" class="vide">${I.plus}Ajouter un enfant</button></div>
    <a class="lien" href="#/code">J’ai un code de parent</a><a class="parent" href="#/parent"><b>Espace parent</b><span>Suivre le travail, ici ou depuis un autre téléphone</span>${I.suite}</a></main>`);
  app.onclick = e => { const b = e.target.closest('[data-e]'); if (b) { S.moi = b.dataset.e; garde(); va('bureau'); } else if (e.target.closest('#ajout')) fiche(null, n => { S.moi = n.id; garde(); va('bureau'); }); };
}
/** Une photo choisie devient un petit carré de 192 points : elle reste légère, et la position du lieu de prise de vue disparaît. */
const reduit = f => new Promise((ok, ko) => { const u = URL.createObjectURL(f), i = new Image(); i.onerror = () => { URL.revokeObjectURL(u); ko(); }; i.onload = () => { const c = document.createElement('canvas'), n = Math.min(i.naturalWidth, i.naturalHeight), x = c.getContext('2d'); c.width = c.height = 192; x.fillStyle = '#fff'; x.fillRect(0, 0, 192, 192); x.drawImage(i, (i.naturalWidth - n) / 2, (i.naturalHeight - n) / 2, n, n, 0, 0, 192, 192); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .82)); }; i.src = u; });
/** Le popup d'un enfant : l'ajouter, ou changer son prénom, sa classe, son crabe, et qui le suit. */
function fiche(e, apres) {
  const d = document.createElement('dialog'), teinte = e ? e.couleur : S.enfants.length % 6; let sur = false, photo = e?.photo || '';
  d.innerHTML = `<form method="dialog"><h2>${e ? 'Ma fiche' : 'Ajouter un enfant'}</h2><label>Prénom<input name="nom" maxlength="20" autocomplete="off" required value="${e ? ech(e.nom) : ''}"></label><label>Classe<select name="classe">${choixClasse(e?.classe || '6e')}</select></label>
    <fieldset class="teintes"><legend>Ton crabe ou ta photo</legend>${[0, 1, 2, 3, 4, 5].map(k => `<label><input type="radio" name="couleur" value="${k}" aria-label="Couleur ${k + 1}"${k === teinte && !photo ? ' checked' : ''}>${pince({ couleur: k })}</label>`).join('')}<label class="laphoto"${photo ? '' : ' hidden'}><input type="radio" name="couleur" value="photo" aria-label="Ta photo"${photo ? ' checked' : ''}><img class="photo" alt=""${photo ? ` src="${photo}"` : ''}></label><label class="choisir"><input type="file" accept="image/*" aria-label="Choisir une photo">${I.plus}<span>${photo ? 'Changer' : 'Photo'}</span></label></fieldset><p role="alert" class="alerte" hidden>Cette image ne s’ouvre pas. Essaies-en une autre.</p>
    ${e ? `<label class="coche2"><input type="checkbox" name="sons"${S.sons ? ' checked' : ''}>Sons et vibrations</label><div class="liens"><h3>Qui suit mon travail ?</h3>${e.liens.length ? e.liens.map((l, i) => `<p>Un parent, depuis le ${new Date(l.le).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1er ')} <button type="button" data-coupe="${i}" class="lien">Arrêter</button></p>`).join('') : '<p>Personne, à part ce téléphone.</p>'}${e.liens.length ? `<p>${{ actif: 'Tu reçois les rappels de tes parents.', installer: 'Pour recevoir leurs rappels, installe d’abord l’app sur l’écran d’accueil et ouvre-la de là.', refuse: 'Les rappels sont bloqués. Autorise les notifications de l’app dans les réglages du téléphone.', non: '' }[rappel.etat()] ?? '<button type="button" data-rappel class="lien">Recevoir leurs rappels</button>'}</p>` : ''}<button type="button" data-code class="lien">J’ai un code de parent</button></div>` : ''}
    <button type="submit" class="gros">${e ? 'Enregistrer' : 'Ajouter'}</button><button type="button" data-non class="lien">Annuler</button>${e ? '<button type="button" data-ote class="lien rouge">Retirer cet enfant du téléphone</button>' : ''}</form>`;
  d.querySelector('[type=file]').onchange = async ev => {
    const f = ev.target.files[0], al = d.querySelector('.alerte'); if (!f) return; ev.target.value = ''; try { photo = await reduit(f); al.hidden = true; } catch { al.hidden = false; return; }
    const l = d.querySelector('.laphoto'); l.hidden = false; l.querySelector('img').src = photo; l.querySelector('input').checked = true; d.querySelector('.choisir span').textContent = 'Changer';
  };
  d.onclose = () => d.remove(); d.querySelector('form').onsubmit = ev => {
    ev.preventDefault(); const f = new FormData(ev.target), nom = f.get('nom').trim(); if (!nom) return;
    if (e) { e.nom = nom; e.classe = f.get('classe'); S.sons = f.has('sons'); } else e = ajoute(nom, f.get('classe')); if (f.get('couleur') === 'photo') e.photo = photo; else { e.couleur = +f.get('couleur'); e.photo = ''; } garde(); suivi.publie(e); d.close(); apres(e);
  };
  d.onclick = ev => {
    const t = ev.target; if (t === d || t.closest('[data-non]')) d.close();
    if (t.closest('[data-code]')) { d.close(); va('code'); }
    const c = t.closest('[data-coupe]'); if (c) { const [l] = e.liens.splice(+c.dataset.coupe, 1); garde(); suivi.arrete(l.code); c.parentNode.textContent = 'Suivi arrêté.'; rappel.change().then(() => S.enfants.forEach(x => suivi.publie(x))); }
    const q = t.closest('[data-rappel]'); if (q) accepteRappels(r => { q.parentNode.textContent = r; });
    const o = t.closest('[data-ote]'); if (o) { if (!sur) { sur = true; o.textContent = `Effacer toute la progression de ${e.nom} ?`; return; } e.liens.forEach(l => suivi.arrete(l.code)); S.enfants.splice(S.enfants.indexOf(e), 1); S.moi = null; garde(); d.close(); va(''); }
  };
  document.body.append(d); d.showModal(); if (e) document.activeElement.blur();
}

/** L'enfant accepte les notifications. dit : affiche le résultat en une phrase. */
function accepteRappels(dit) { rappel.active().then(r => { S.enfants.forEach(x => suivi.publie(x)); dit(r === 'actif' ? 'C’est fait : tes parents peuvent t’envoyer un rappel.' : 'Les notifications ne sont pas autorisées.'); }, () => dit('Ça n’a pas marché. Vérifie le réseau, puis réessaie.')); }

/* ---------- le bureau ---------- */
/** La prochaine étape, toutes matières confondues : la leçon commencée en dernier, sinon la matière la moins avancée. */
function prochaine(e) {
  const t = MATIERES.map(M => suivante(e, M, e.classe)).filter(x => x && (!x.M.plus || x.k > 0)), en = t.filter(x => x.k > 0).sort((a, b) => e.faits[b.l.id].le - e.faits[a.l.id].le);
  return en[0] || t.sort((a, b) => avance(e, a.M, e.classe).n - avance(e, b.M, e.classe).n)[0];
}
/** Une leçon citée s'ouvre depuis le cahier qui la cite : on y revient en la quittant. */
const dans = (M, id) => id.startsWith(M.id + '/') ? '' : '/' + M.id;
const semaine7 = e => [...Array(7).keys()].map(i => { const d = new Date(Date.now() - (6 - i) * 864e5); return { nom: d.toLocaleDateString('fr-FR', { weekday: 'short' }).slice(0, 2), n: e.etapes[jour(d)] || 0, auj: i === 6 }; });
function bureau() {
  const e = moi(); if (!e) return va(''); const p = prochaine(e), n = aujourdhui(e), reste = JOURNEE - n, s = serie(e), T = prochaineTenue(e);
  ecran('ardoise', `${haut('#/', ech(e.nom), `<span class="compte" aria-label="${pl(e.coq, 'coquillage')}">${coquille()}${e.coq}</span><button type="button" id="fiche" class="rond" aria-label="Ma fiche">${I.fiche}</button>`)}
    <main class="large"><div class="plage0">${crabe(e, reste > 0 ? 'content' : 'joie')}<div class="bulle"><b>${reste > 0 ? n ? `Encore ${pl(reste, 'étape')}` : 'Trois étapes aujourd’hui' : 'Journée gagnée !'}</b>${reste > 0 ? n ? 'et ta journée est gagnée.' : 'et ta journée est gagnée. Une étape dure trois minutes.' : 'Tu peux t’arrêter là, ou continuer pour le plaisir.'}${trois(n)}</div></div>
    ${p ? `<a class="reprendre" data-m="${p.M.id}" href="#/lecon/${p.l.id}/${p.k}${dans(p.M, p.l.id)}"><small>${p.M.nom} · ${ETAPES[p.k].nom}</small><b>${p.l.titre}</b><span>Étape ${p.k + 1} sur 3</span>${I.lire}</a>` : ''}
    ${e.liens.length && !S.sansRappel && ['possible', 'installer'].includes(rappel.etat()) ? `<section class="carte rappels"><h2>Les rappels de tes parents</h2><p role="status">${rappel.etat() === 'installer' ? 'Installe l’app sur l’écran d’accueil (Partager, puis « Sur l’écran d’accueil ») pour les recevoir.' : 'Une notification arrive quand ils te proposent une leçon.'}</p><div>${rappel.etat() === 'installer' ? '' : '<button type="button" id="rappels" class="gros">Les recevoir</button>'}<button type="button" id="sans" class="lien">${rappel.etat() === 'installer' ? 'J’ai compris' : 'Non merci'}</button></div></section>` : ''}
    <div class="cahiers">${MATIERES.map(M => { const a = avance(e, M, e.classe); return `<a class="couverture" data-m="${M.id}" href="#/parcours/${M.id}/${e.classe}"><b>${M.nom}</b>${DESSINS[M.id]}<small>${a.sur ? a.n === a.sur ? 'Tout est fait' : `${a.n} sur ${pl(a.sur, 'étape')}` : 'Bientôt'}</small>${a.sur ? jauge(a.n, a.sur) : ''}</a>`; }).join('')}</div>
    <section class="carte"><h2>Ma semaine<span>${s ? `Série : ${pl(s, 'jour')}` : ''}</span></h2><div class="jours7">${semaine7(e).map(j => `<span class="${j.auj ? 'auj' : ''}" aria-label="${j.nom} : ${pl(j.n, 'étape')}">${coquille(j.n > 0)}${j.nom}</span>`).join('')}</div><p>Deux jours de repos ne cassent pas la série.</p></section>
    <a class="carte tenue" href="#/tenues">${pince({ couleur: e.couleur, tenue: T ? T.id : e.tenue })}<span><b>${T ? T.nom : 'Toutes les tenues'}</b>${T ? `Encore ${pl(T.prix - e.coq, 'coquillage')}${jauge(e.coq, T.prix)}` : 'Ta garde-robe est complète.'}</span>${I.suite}</a></main>`);
  $('#fiche').onclick = () => fiche(e, bureau);
  if ($('#rappels')) $('#rappels').onclick = () => accepteRappels(t => { const p = $('.rappels p'); if (p) { p.textContent = t; $('.rappels div').remove(); } });
  if ($('#sans')) $('#sans').onclick = () => { S.sansRappel = true; garde(); $('.rappels').remove(); };
}
function tenues() {
  const e = moi(); if (!e) return va('');
  ecran('ardoise', `${haut('#/bureau', 'Tenues', `<span class="compte">${coquille()}${e.coq}</span>`)}<main class="large"><p>Les coquillages ne se dépensent pas : plus tu en as, plus tu as de tenues.</p><div class="garde">${TENUES.map(t => { const a = e.coq >= t.prix; return `<button type="button" data-t="${t.id}" class="${a ? '' : 'loin'}" aria-pressed="${e.tenue === t.id}"${a ? '' : ' disabled'}>${pince({ couleur: e.couleur, tenue: t.id, humeur: e.tenue === t.id ? 'joie' : 'content' })}<b>${t.nom}</b><span>${a ? e.tenue === t.id ? 'Portée' : 'Gagnée' : `${coquille()}${t.prix}`}</span></button>`; }).join('')}</div></main>`);
  app.onclick = ev => { const b = ev.target.closest('[data-t]'); if (!b) return; e.tenue = b.dataset.t; garde(); son('coquille'); suivi.publie(e); const y = scrollY; tenues(); scrollTo(0, y); };
}

/* ---------- le parcours d'une matière ---------- */
function parcours(mid, c) {
  const M = matiere(mid), e = moi(); if (!M || !e) return va(''); if (!CLASSES.includes(c)) c = e.classe;
  const P = M.plan[c], a = avance(e, M, c), ch = P.parties.flatMap(q => q.chapitres), L = lecons(M, c), ecrites = new Set(L.map(l => l.chapitre)).size, finies = ch.filter(x => escaleFinie(e, L.filter(l => l.chapitre === x))).length;
  ecran('parcours', `<header><a class="rond" href="#/bureau" aria-label="Retour">${I.retour}</a><h1>${M.nom}</h1><select aria-label="Classe">${choixClasse(c)}</select><div class="etat">${jauge(finies, ch.length)}<p><span>${pl(finies, 'escale finie', 'escales finies')} sur ${ch.length}</span><span>${a.n < a.sur ? `Encore ${pl(a.sur - a.n, 'étape')}` : ecrites < ch.length ? `${ch.length - ecrites} à venir` : 'Arrivée !'}</span></p></div></header>
    <main>${trace(e, M, c)}<p class="source">${P.note ? P.note + ' ' : ''}Programme officiel : <a href="${P.source}" target="_blank" rel="noopener">${P.texte}</a>.</p></main>`, mid);
  $('select').onchange = ev => location.replace(`#/parcours/${mid}/${ev.target.value}`);
  const ici = $('.ici'), cible = ici || (vient && $(`[data-l="${vient.id}"][data-k="2"]`)); if (cible) scrollTo(0, cible.getBoundingClientRect().top + scrollY - innerHeight * .45);
  // Pince saute de l'étape finie à la suivante
  if (vient && ici && !calme) { const d = $(`[data-l="${vient.id}"][data-k="${vient.k}"]`); if (d) { const u = d.getBoundingClientRect(), v = ici.getBoundingClientRect(), x = u.left - v.left, y = u.top - v.top - 30; if (Math.hypot(x, y) < 900) ici.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${x / 2}px,${y / 2 - 70}px)`, offset: .5 }, { transform: 'none' }], { duration: 750, delay: 250, easing: 'ease-in-out', fill: 'backwards' }); } }
  vient = null;
  app.onclick = ev => {
    const n = ev.target.closest('.noeud'), x = ev.target.closest('.coffre'); if (x) return feuille(`<h2>${x.dataset.coffre}</h2><p>${x.dataset.sorte === 'cite' ? `Ces leçons sont aussi dans un autre cahier, avec leurs coquillages.${x.matches('.ouvert') ? ' Tu les as toutes finies.' : ''}` : x.matches('.ouvert') ? x.dataset.sorte ? 'Coffre ouvert : tu as gagné 50 coquillages ici.' : 'Escale terminée.' : 'Finis toutes les étapes de cette escale pour ouvrir le coffre : 50 coquillages.'}</p>`);
    if (!n) return; const { l, k } = n.dataset, f = e.faits[l], ok = faite(f, +k), E = ETAPES[k], t = lecon(l), libre = ok || +k === 0 || faite(f, k - 1);
    if (!libre) { n.classList.remove('tremble'); n.offsetWidth; n.classList.add('tremble'); }
    feuille(`<p class="surtitre">Étape ${+k + 1} sur 3</p><h2>${E.nom} : ${t.titre}</h2><p>${libre ? `${E.quoi}, environ ${Math.max(2, Math.round(t.min / 3))} minutes.${ok && +k ? ` Ton meilleur score : ${+k === 1 ? f.a : f.b} %.` : ''}` : `Finis d’abord l’étape « ${ETAPES[k - 1].nom} ».`}</p>${libre ? `<p class="prix">${coquille()}${ok ? 'Déjà faite : la moitié des coquillages' : +k === 0 ? '10 coquillages' : +k === 1 ? '10 coquillages, et 2 par bonne réponse' : '20 coquillages, et 3 par bonne réponse'}</p><a class="gros" href="#/lecon/${l}/${k}${dans(M, l)}">${ok ? 'Refaire' : 'C’est parti'}</a>` : ''}`, mid);
  };
}
/** Une petite feuille qui monte du bas. Elle se ferme en touchant à côté. */
function feuille(html, m = '') { const d = document.createElement('dialog'); d.className = 'feuille'; d.dataset.m = m; d.innerHTML = `${html}<form method="dialog"><button class="lien">Fermer</button></form>`; d.onclick = ev => { if (ev.target === d) d.close(); }; d.onclose = () => d.remove(); document.body.append(d); d.showModal(); return d; }

/* ---------- une étape ---------- */
async function ouvreLecon(id, k, cahier) {
  const e = moi(), l = lecon(id); if (!e || !l) return va(e ? 'bureau' : ''); k = [0, 1, 2].includes(+k) ? +k : 0; const c = id.split('/')[1], M = matiere(cahier) || matiere(id.split('/')[0]), mid = M.id, L = matiere(id.split('/')[0]).langue, mien = ++seance, chemin = `#/parcours/${mid}/${c}`; let D;
  ecran('cahier', '<p class="attend">On y va…</p>', mid);
  try { D = (await import(`../lecons/${id}.js`)).default; } catch { if (mien === seance) { ecran('cahier', `${haut(chemin, l.titre)}<main class="page"><p>Cette leçon n’est pas encore sur le téléphone. Reconnecte-toi au réseau, puis réessaie.</p></main>`, mid); } return; }
  if (mien !== seance) return; voix.prepare(id);
  // Le temps compte tant que l'écran est visible et que l'élève y touche, ou que la voix parle
  let bouge = Date.now(), parle = false, cumul = 0; const vit = () => { bouge = Date.now(); }; addEventListener('pointerdown', vit); addEventListener('keydown', vit);
  const compte = () => { if (cumul >= 5) { temps(e, cumul); cumul = 0; } }, horloge = setInterval(() => { if (!document.hidden && (parle || Date.now() - bouge < 90000)) { cumul += 5; if (cumul >= 30) { compte(); suivi.publie(e); } } }, 5000);
  quitte = () => { voix.tais(); clearInterval(horloge); removeEventListener('pointerdown', vit); removeEventListener('keydown', vit); compte(); seance++; document.onkeydown = null; suivi.publie(e, null); };
  const pied = () => app.style.setProperty('--pied', $('footer').offsetHeight + 'px');
  const cadre = (k, n, corps, bas) => {
    const av = $('.avance i')?.style.width; ecran('cahier lecon', `<header><a class="rond" href="${chemin}" aria-label="Quitter l’étape">${I.fermer}</a><div class="avance" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${k}" aria-label="Avancement"><i style="width:${av || '4%'}"></i></div>${corps.son || ''}</header><main class="page">${corps.html}</main><footer><div id="retour" role="status"></div><div class="bas">${bas}</div></footer>`, mid);
    const b = $('.avance i'); b.offsetWidth; b.style.width = Math.max(4, k / n * 100) + '%'; pied(); inter(app.querySelectorAll('footer .gros'));
  };
  const mots = () => { const M = $('main'); M.onkeydown = ev => { if (ev.key === 'Enter' && ev.target.matches('.mot')) { ev.stopPropagation(); ev.target.click(); } }; M.addEventListener('click', ev => { const m = ev.target.closest('.mot'); if (m) { parle = true; etat(); voix.mot(m.textContent, m.lang).then(() => { parle = false; etat(); }); } }); };
  let etat = () => { };

  function cours(k) {
    const T = D.tuto, s = T[k], fin = k === T.length, n = T.length + 1, texte = fin ? null : s.dit || s.texte; suivi.publie(e, { l: id, q: 'cours', n: k + 1, sur: n });
    cadre(k, n, {
      son: `<button type="button" id="voix" class="rond" aria-pressed="${S.voix}" aria-label="Lecture à voix haute">${S.voix ? I.son : I.muet}</button>`,
      html: `${k ? '' : `<p class="surtitre">${l.titre}</p>`}<div class="prof">${crabe(e, fin ? 'joie' : 'content')}<h1>${fin ? 'À retenir' : s.t}</h1></div>${fin ? `<ul class="retenir">${D.retenir.map(r => `<li>${riche(r, L)}</li>`).join('')}</ul>` : `${paragraphes(s.texte, L)}${s.schema || ''}`}`,
    }, `${fin ? '' : `<button type="button" id="lire" class="lire">${I.lire}<span>Écouter</span></button>`}${k ? `<button type="button" id="avant" class="rond" aria-label="Page précédente">${I.retour}</button>` : ''}<button type="button" id="suite" class="gros">${fin ? 'J’ai compris' : 'Suivant'}</button>`);
    mots(); const b = $('#lire'), tete = $('.prof .pince');
    etat = () => { if (b?.isConnected) { b.innerHTML = parle ? `${I.pause}<span>Arrêter</span>` : `${I.lire}<span>Écouter</span>`; b.classList.toggle('on', parle); $('.prof .pince').outerHTML = crabe(e, parle ? 'parle' : 'content'); } };
    const lit = () => { parle = true; etat(); voix.dis(texte, { langue: L }).then(f => { if (f) { parle = false; etat(); } }); }, tais = () => { voix.tais(); parle = false; etat(); };
    if (b) b.onclick = () => parle ? tais() : lit();
    $('#voix').onclick = ev => { S.voix = !S.voix; garde(); ev.currentTarget.innerHTML = S.voix ? I.son : I.muet; ev.currentTarget.ariaPressed = S.voix; S.voix ? texte && lit() : tais(); };
    const tourne = j => { tais(); voix.reveille(); if (j <= T.length) son('page'); if (j > T.length) return bilan(0, 0, []); cours(j); };
    $('#suite').onclick = () => tourne(k + 1); if (k) $('#avant').onclick = () => tourne(k - 1);
    document.onkeydown = ev => { if (ev.key === 'ArrowRight') tourne(k + 1); if (ev.key === 'ArrowLeft' && k) tourne(k - 1); };
    if (S.voix && texte && voix.contexte()?.state === 'running') lit();   // le téléphone refuse le son avant le premier toucher
  }

  function exos() {
    const file = part(D.exos, k).map((x, i) => ({ x, i })), total = file.length, rate = []; let bons = 0, vus = 0, daffilee = 0, faits = 0;
    const suivant = () => {
      const q = file.shift(); if (!q) return bilan(bons, total, rate);
      const x = tire(q.x); suivi.publie(e, { l: id, q: 'exos', n: Math.min(total, vus + 1), sur: total });
      cadre(faits, faits + file.length + 1, { html: `<h1 class="numero">${q.encore ? 'On réessaie' : k === 2 ? 'Le défi' : 'Entraînement'}</h1><div id="exo"></div>` }, `${x.aide ? `<button type="button" id="aide" class="lire">${I.aide}<span>Aide</span></button>` : ''}<button type="button" id="ok" class="gros" disabled><span>Vérifier</span></button>`);
      const ok = $('#ok'), dit = $('#retour'), F = $('footer'), montre = (classe, humeur, titre, texte) => { F.className = classe; dit.innerHTML = `${crabe(e, humeur)}<div>${titre ? `<b class="titre">${titre}</b>` : ''}${texte}</div>`; pied(); };
      const E = pose(x, $('#exo'), () => { ok.disabled = !E.pret(); son('touche'); if (F.className === 'presque') { F.className = dit.innerHTML = ''; pied(); } }, L); mots(); inter($('#exo').querySelectorAll('.pave button')); let juge = false;
      const entend = () => { parle = true; voix.mot(x.ecoute, x.langue || L).then(() => { parle = false; }); }; if (x.ecoute) { $('[data-ecoute]').onclick = entend; if (S.voix) setTimeout(() => mien === seance && entend(), 350); }
      if (x.aide) $('#aide').onclick = ev => { montre('aide', 'pense', '', paragraphes(x.aide, L)); ev.currentTarget.disabled = true; };
      const verifie = () => {
        if (juge) { voix.tais(); parle = false; son('page'); return suivant(); } if (ok.disabled) return; voix.reveille(); const r = E.juge();
        if (typeof r === 'string') return son('touche'), montre('presque', 'pense', '', `<p>${r}</p>`);
        juge = true; E.fige(r); daffilee = r ? daffilee + 1 : 0; faits++; son(r ? 'bon' : 'faux', daffilee - 1); if (daffilee >= 3) son('suite', daffilee - 3); if (!q.encore) { vus++; if (r) bons++; else rate.push(nu(x.texte ? x.texte.replace(/\{([^|}]+)[^}]*\}/g, '…') : x.q)); } if (!r && !q.encore) file.push({ ...q, encore: true });
        const b = $('.avance i'); b.style.width = faits / (faits + file.length) * 100 + '%'; if (daffilee >= 3) app.insertAdjacentHTML('beforeend', `<b class="suite3">${daffilee} d’affilée !</b>`);
        montre(r ? 'juste' : 'erreur', r ? 'joie' : 'pense', r ? ['Très bien !', 'Exact !', 'Bravo !', 'C’est ça !'][Math.floor(Math.random() * 4)] : q.encore ? 'Pas encore.' : 'Pas tout à fait.', paragraphes(x.explique, L));
        const a = $('#aide'); if (a) a.hidden = true; ok.firstChild.textContent = 'Continuer'; ok.focus({ preventScroll: true }); if (!r) $('#exo .faux')?.classList.add('tremble');
        if (!r) $('#exo .reponse').scrollIntoView({ block: 'nearest', behavior: calme ? 'auto' : 'smooth' });
      };
      ok.onclick = verifie; document.onkeydown = ev => { if (ev.key === 'Enter' && !ev.target.closest('button,a')) { ev.preventDefault(); verifie(); } else $('#exo').clavier?.(ev); };
    };
    suivant();
  }

  /** La fin d'une étape : ce qu'elle a rapporté, et ce qu'il reste. */
  function bilan(bons, total, rate) {
    compte(); const g = finit(e, id, k, bons, total, rate, mid), p = total ? bons / total : 1, n = aujourdhui(e), S2 = suivante(e, M, c), fini = g.coffre > 0, T = prochaineTenue(e); vient = { id, k }; suivi.publie(e, null); document.onkeydown = null; let i = 0;
    const gain = (titre, petit, plus, reste = '', classe = '') => `<li class="${classe}" style="--n:${i++}"><span><b>${titre}</b>${petit ? `<small>${petit}</small>` : ''}</span>${plus ? `<span class="plus">+${plus}${coquille()}</span>` : ''}${reste}</li>`;
    ecran('cahier lecon', `<main class="page fin">${crabe(e, p >= .5 ? 'joie' : 'content')}<h1>${fini ? 'Escale terminée !' : p === 1 ? k ? 'Sans faute !' : 'Cours terminé !' : p >= .75 ? 'Bien joué !' : p >= .5 ? 'Étape franchie !' : 'Étape franchie, à revoir'}</h1><p>${total ? `${pl(bons, 'bonne réponse', 'bonnes réponses')} sur ${total} du premier coup` : l.titre}</p>${k === 2 ? etoiles(points(e.faits[id])) : ''}
      <ul class="gains">${gain(g.neuve ? 'Étape réussie' : 'Étape refaite', '', g.etape)}${g.coffre ? gain('Coffre de l’escale', g.escale, g.coffre, '', 'cadeau') : gain(g.escale, `${pl(g.n, 'étape')} sur ${g.sur} avant le coffre`, 0, jauge(g.n, g.sur))}${g.jour ? gain('Journée gagnée', 'Tu peux t’arrêter là, ou continuer pour le plaisir.', g.jour, '', 'cadeau') : n < JOURNEE ? gain('Aujourd’hui', `Encore ${pl(JOURNEE - n, 'étape')}`, 0, trois(n)) : ''}${g.tenue ? `<li class="cadeau" style="--n:${i++}"><span><b>Nouvelle tenue</b><small>${g.tenue.nom}</small></span>${pince({ couleur: e.couleur, tenue: g.tenue.id, humeur: 'joie' })}</li>` : T ? gain(T.nom, `Encore ${pl(T.prix - e.coq, 'coquillage')}`, 0, jauge(e.coq, T.prix)) : ''}</ul>
      ${rate.length ? `<section class="arevoir"><h2>À revoir</h2><ul>${rate.slice(0, 4).map(t => `<li>${ech(t)}</li>`).join('')}</ul></section>` : ''}</main>
      <footer><div class="bas">${p < .5 ? `<button type="button" id="encore" class="lire">Refaire</button>` : ''}${g.tenue ? '<button type="button" id="mets" class="lire">La porter</button>' : ''}<a class="gros" href="${chemin}">${S2 ? 'Continuer' : 'Voir le parcours'}</a></div></footer>`, mid);
    app.style.setProperty('--pied', $('footer').offsetHeight + 'px'); son(fini || g.jour || g.tenue ? 'coffre' : 'fini'); [...app.querySelectorAll('.gains li')].forEach((li, n) => { if (li.querySelector('.plus')) son('coquille', n * 2, .75 + n * .16); }); if (p >= .5) confettis(fini || g.jour ? 80 : 40);
    if ($('#encore')) $('#encore').onclick = exos; if ($('#mets')) $('#mets').onclick = ev => { e.tenue = g.tenue.id; garde(); son('coquille'); $('.fin>.pince').outerHTML = crabe(e, 'joie'); ev.currentTarget.remove(); };
  }
  k ? exos() : cours(0);
}

/* ---------- le parent ---------- */
const quand = t => { const s = (Date.now() - t) / 1000; if (s < 90) return 'à l’instant'; if (s < 3600) return `il y a ${pl(Math.round(s / 60), 'minute')}`; const d = new Date(t), h = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); return jour(d) === jour() ? `aujourd’hui à ${h}` : jour(d) === jour(new Date(Date.now() - 864e5)) ? `hier à ${h}` : `le ${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} à ${h}`; };
const semaine = e => [...Array(7).keys()].map(i => { const d = new Date(Date.now() - (6 - i) * 864e5); return { nom: d.toLocaleDateString('fr-FR', { weekday: 'short' }).slice(0, 2), min: Math.round((e.jours[jour(d)] || 0) / 60), auj: i === 6 }; });
const duree = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
const resume = e => { const m = semaine(e).reduce((s, j) => s + j.min, 0); return m ? `${duree(m)} en 7 jours` : 'Rien ces 7 derniers jours'; };
function parent() {
  const ligne = (href, e, sous) => `<a class="suivi" href="${href}">${etiquette(e)}<span>${sous}</span>${I.suite}</a>`;
  ecran('ardoise', `${haut('#/', 'Espace parent')}<main class="etroit">
    <h2>Sur leur téléphone</h2>${S.suivis.map((s, i) => s.enfant ? ligne(`#/suivi/${s.code}`, s.enfant, `<b data-ici="${i}"></b>${resume(s.enfant)}`) : `<a class="suivi attente" href="#/inviter/${s.code}"><span><b>Invitation en attente</b>Code ${suivi.joli(s.code)}</span>${I.suite}</a>`).join('')}
    <button type="button" id="inviter" class="gros">Inviter un enfant</button>
    <h2>Sur ce téléphone</h2>${S.enfants.map(e => ligne(`#/ici/${e.id}`, e, resume(e))).join('') || '<p>Aucun enfant ne travaille sur ce téléphone.</p>'}</main>`);
  $('#inviter').onclick = () => { const s = { code: suivi.nouveauCode(), le: Date.now(), vu: 0, enfant: null, ici: null }; S.suivis.push(s); garde(); va('inviter/' + s.code); };
  veille(S.suivis, r => { if (r) parent(); }, 15000);
}
/** Tant que l'écran est ouvert, demande des nouvelles. apres(neuf) est appelée après chaque tour. */
function veille(l, apres, ms) {
  const mien = ++seance; let t; const tour = async () => { clearTimeout(t); if (mien !== seance) return; if (!document.hidden) { const r = await Promise.all(l.map(s => suivi.nouvelles(s))); if (mien !== seance) return; l.forEach((s, i) => { s.etat = r[i]; }); apres(r.includes('neuf'), r); } if (mien === seance) t = setTimeout(tour, ms); };
  document.addEventListener('visibilitychange', tour); quitte = () => { seance++; clearTimeout(t); document.removeEventListener('visibilitychange', tour); }; tour();
}
function inviter(code) {
  const s = S.suivis.find(x => x.code === code); if (!s) return va('parent'); if (s.enfant) return location.replace('#/suivi/' + code);
  const q = qrcode(0, 'M'); q.addData(suivi.lien(code)); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  ecran('ardoise', `${haut('#/parent', 'Inviter un enfant')}<main class="etroit invite"><p>Sur le téléphone de l’enfant, scanne ce code avec l’appareil photo, ou envoie-lui le lien.</p><svg class="qr" viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="Code QR de l’invitation"><path fill="#fff" d="M-3 -3h${n + 6}v${n + 6}h-${n + 6}z"/><path fill="#16212a" d="${d}"/></svg>
    <button type="button" id="envoyer" class="gros">${I.partage}Envoyer le lien</button><p>Si l’app est déjà installée sur son iPhone, il vaut mieux l’ouvrir et taper ce code dans « Ma fiche » :</p><p class="code">${suivi.joli(code)}</p><p role="status" id="att"><i class="point"></i>En attente de l’enfant…</p>
    <p class="petit">Tu verras son prénom, son image, sa classe, ses leçons, ses résultats et son temps de travail. Tout est chiffré entre vos deux téléphones : notre serveur ne peut rien lire.</p><button type="button" id="annule" class="lien">Annuler cette invitation</button></main>`);
  $('#envoyer').onclick = async ev => { const url = suivi.lien(code), b = ev.currentTarget; try { if (navigator.share) return await navigator.share({ title: 'Bonne École', text: 'Ouvre ce lien pour que je puisse suivre tes leçons.', url }); await navigator.clipboard.writeText(url); b.textContent = 'Lien copié'; } catch (x) { if (x.name !== 'AbortError') b.textContent = url; } };
  $('#annule').onclick = () => { S.suivis.splice(S.suivis.indexOf(s), 1); garde(); suivi.arrete(code); va('parent'); };
  veille([s], r => { if (r) location.replace('#/suivi/' + code); }, 4000);
}
const PAUSE = 600000;   // dix minutes entre deux rappels
/** Le carnet d'un enfant, vu par le parent. s : le lien de suivi, absent si l'enfant travaille sur ce téléphone. */
function carnet(e, s) {
  const etapes = Object.entries(e.etapes).filter(([j]) => j > jour(new Date(Date.now() - 7 * 864e5))).reduce((s, [, n]) => s + n, 0), J = semaine(e), max = Math.max(20, ...J.map(j => j.min)), tot = J.reduce((a, j) => a + j.min, 0), nl = l => lecon(l)?.titre || 'Une leçon', nm = l => matiere(l.split('/')[0])?.nom || '', revoir = Object.entries(e.faits).filter(([id, f]) => f.essais && f.mieux < 75 && lecon(id)).sort((a, b) => b[1].le - a[1].le).slice(0, 5);
  const ici = s?.ici && Date.now() - s.vu < 180000 ? s.ici : null;
  ecran('cahier carnet', `${haut('#/parent', ech(e.nom))}<main class="page"><p class="marge">${NOM_CLASSE[e.classe]}${s ? ` · Nouvelles reçues ${quand(s.vu)}` : ''}</p>
    ${ici ? `<p class="direct"><i class="point"></i><span><b>En ce moment</b>${nl(ici.l)}, ${ici.q === 'exos' ? `exercice ${ici.n} sur ${ici.sur}` : 'en train de lire le cours'}</span></p>` : ''}
    ${s ? s.push ? `<button type="button" id="rappel" class="gros"${Date.now() - s.rappel < PAUSE ? ' disabled>Rappel envoyé' : '>Envoyer un rappel'}</button><p role="status" class="petit" id="dit"></p>` : `<p class="petit">Pour lui envoyer des rappels, ${ech(e.nom)} doit toucher « Les recevoir » dans Bonne École, sur son téléphone.</p>` : ''}
    <h2>Ces 7 derniers jours</h2><p class="bilan7"><b>${duree(tot)}</b> de travail, <b>${pl(etapes, 'étape')}</b></p>
    <ol class="semaine" aria-label="Minutes de travail par jour">${J.map(j => `<li class="${j.auj ? 'auj' : ''}"><span>${j.min || ''}</span><i style="height:${j.min / max * 90}px"></i><small>${j.nom}</small></li>`).join('')}</ol>
    ${revoir.length ? `<h2>À revoir ensemble</h2><ul class="lignes">${revoir.map(([id, f]) => `<li data-m="${id.split('/')[0]}"><b>${nl(id)}</b><span>${nm(id)}, ${f.mieux} % au mieux</span>${f.rate.length ? `<small>Questions ratées :${f.rate.map(q => `<br>${ech(q)}`).join('')}</small>` : ''}</li>`).join('')}</ul>` : ''}
    <h2>Dernières étapes</h2>${e.journal.length ? `<ul class="lignes">${e.journal.slice(0, 12).map(j => `<li data-m="${j.l.split('/')[0]}"><b>${nl(j.l)}</b><span>${nm(j.l)}, ${quand(j.t)}</span>${j.q === 'exos' ? `<em class="main">${j.bon}/${j.sur}</em>` : '<em>cours lu</em>'}</li>`).join('')}</ul>` : '<p>Rien pour l’instant.</p>'}
    <h2>Par matière</h2><ul class="lignes">${MATIERES.map(M => { const a = avance(e, M, e.classe); return `<li data-m="${M.id}"><b>${M.nom}</b><span>${a.sur ? `${a.n} sur ${pl(a.sur, 'étape')}` : 'Leçons à venir'}</span>${a.sur ? jauge(a.n, a.sur) : ''}</li>`; }).join('')}</ul>
    ${s ? `<h2>Nouveau téléphone ?</h2><p>Sur le nouveau téléphone de ${ech(e.nom)}, tape ce code dans « J’ai un code de parent » : toute la progression revient.</p><p class="code">${suivi.joli(s.code)}</p>` : ''}${s ? '<button type="button" id="stop" class="lien rouge">Arrêter de suivre cet enfant</button>' : ''}</main>`);
  if ($('#rappel')) $('#rappel').onclick = () => {
    const d = feuille(`<h2>Que proposer à ${ech(e.nom)} ?</h2><div class="sujets"><button type="button" data-s="">Une leçon au choix</button>${MATIERES.map(M => `<button type="button" data-s="${M.id}" data-m="${M.id}">${M.nom}</button>`).join('')}</div>`);
    d.addEventListener('click', async ev => {
      const b = ev.target.closest('[data-s]'); if (!b) return; d.close(); const B = $('#rappel'), m = b.dataset.s; B.disabled = true; B.textContent = 'Envoi…';
      const r = await rappel.envoie(s.push, { t: `${e.nom}, une petite leçon ?`, b: m ? `Ton parent te propose : ${matiere(m).nom}. Trois minutes suffisent.` : 'Ton parent te propose une étape. Trois minutes suffisent.', e: e.id, m });
      if (r === 'envoye') s.rappel = Date.now(); if (r === 'perdu') s.push = null; garde(); const N = $('#rappel'), D = $('#dit'); if (!N || !D) return;
      N.textContent = r === 'envoye' ? 'Rappel envoyé' : 'Envoyer un rappel'; N.disabled = r !== 'reseau'; D.textContent = r === 'envoye' ? 'Tu pourras en envoyer un autre dans dix minutes.' : r === 'perdu' ? `${e.nom} ne reçoit plus les rappels. Il faut les réactiver sur son téléphone.` : 'Le rappel n’est pas parti. Vérifie le réseau, puis réessaie.';
    });
  };
  let sur = false; if (s) $('#stop').onclick = ev => { if (!sur) { sur = true; ev.currentTarget.textContent = 'Arrêter et effacer son carnet de ce téléphone ?'; return; } S.suivis.splice(S.suivis.indexOf(s), 1); garde(); suivi.arrete(s.code); va('parent'); };
}
function suivre(code) { const s = S.suivis.find(x => x.code === code); if (!s?.enfant) return va('parent'); carnet(s.enfant, s); veille([s], (neuf, [r]) => { if (neuf) { const y = scrollY; carnet(s.enfant, s); scrollTo(0, y); } if (r === 'arrete' && !$('#fini')) $('.marge').insertAdjacentHTML('afterend', '<p id="fini" class="direct">Ton enfant a arrêté le partage. Tu gardes ici les dernières nouvelles reçues.</p>'); }, 8000); }

/* ---------- l'enfant reçoit une invitation ---------- */
function code(recu) {
  let c = recu ? suivi.lisCode(recu) : null;
  if (!c) {
    ecran('ardoise', `${haut(moi() ? '#/bureau' : '#/', 'Code de parent')}<main class="etroit"><form id="f"><label>Tape le code affiché sur le téléphone de ton parent.<input name="c" class="code" maxlength="20" placeholder="ABCD-EFGH-JKLM" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go"></label><p role="alert" class="alerte">${recu ? 'Ce lien n’est pas complet. Demande le code.' : ''}</p><button class="gros">Continuer</button></form></main>`);
    $('#f').onsubmit = ev => { ev.preventDefault(); const t = suivi.lisCode(ev.target.c.value); if (t) code(t); else $('.alerte').textContent = 'Le code a douze signes, sans I, L, O, 0 ni 1. Vérifie-le.'; }; return;
  }
  if (S.suivis.some(s => s.code === c)) { ecran('ardoise', `${haut('#/parent', 'C’est ton invitation')}<main class="etroit"><p>Ce lien est à ouvrir sur le téléphone de l’enfant, pas sur celui du parent.</p><a class="gros" href="#/inviter/${c}">Revoir l’invitation</a></main>`); return; }
  ecran('ardoise', `${haut('#/', 'Un parent t’invite')}<main class="etroit"><p>Il pourra voir depuis son téléphone ton prénom, ton image, ta classe, tes leçons, tes résultats et ton temps de travail. Rien d’autre : ni tes jeux, ni tes messages.</p><p>Tu pourras arrêter quand tu veux, dans « Ma fiche ».</p><h2>Qui es-tu ?</h2><div class="eleves">${S.enfants.map(e => `<button type="button" data-e="${e.id}">${etiquette(e)}</button>`).join('')}<button type="button" id="ajout" class="vide">${I.plus}${S.enfants.length ? 'Quelqu’un d’autre' : 'Écrire mon prénom'}</button></div><a class="lien" href="#/">Non merci</a></main>`);
  // Le code a déjà servi : c'est peut-être le même enfant, avec un nouveau téléphone
  if (!S.enfants.some(e => e.liens.some(l => l.code === c))) suivi.retrouve(c).then(e => {
    if (!e || !$('#ajout') || !location.hash.match(/rejoindre|code/)) return;
    $('.eleves').insertAdjacentHTML('beforebegin', `<button type="button" id="reprise" class="suivi">${etiquette(e)}<span><b>C’est moi</b>Reprendre toute ma progression sur ce téléphone</span>${I.suite}</button>`);
    $('#reprise').onclick = () => { if (S.enfants.some(x => x.id === e.id)) e.id = hasard(8); e.liens = [{ code: c, le: Date.now() }]; S.enfants.push(e); S.moi = e.id; garde(); suivi.publie(e, null); va('bureau'); };
  });
  const accepte = e => { if (!e.liens.some(l => l.code === c)) e.liens = [...e.liens, { code: c, le: Date.now() }].slice(-4); S.moi = e.id; garde(); suivi.publie(e, null); va('bureau'); };
  app.onclick = ev => { const b = ev.target.closest('[data-e]'); if (b) accepte(S.enfants.find(e => e.id === b.dataset.e)); else if (ev.target.closest('#ajout')) fiche(null, accepte); };
}

/* ---------- le chemin ---------- */
function route() {
  quitte(); quitte = () => { }; document.querySelector('.confettis')?.remove(); app.onclick = null; document.querySelectorAll('dialog').forEach(d => d.close());
  const h = decodeURIComponent(location.hash); if (h.startsWith('#suivi=')) { history.replaceState(null, '', '#/rejoindre'); return code(h); }
  const [a, ...r] = h.replace(/^#\/?/, '').split('/');
  if (a === 'bureau') bureau(); else if (a === 'tenues') tenues(); else if (a === 'parcours') parcours(r[0], r[1]); else if (a === 'lecon') ouvreLecon(r.slice(0, 4).join('/'), r[4], r[5]); else if (a === 'parent') parent(); else if (a === 'inviter') inviter(r[0]); else if (a === 'suivi') suivre(r[0]);
  else if (a === 'ici') { const e = S.enfants.find(x => x.id === r[0]); e ? carnet(e) : va('parent'); } else if (a === 'code') code();
  else if (a === 'rappel') { const e = S.enfants.find(x => x.id === r[0]); if (e) { S.moi = e.id; garde(); } location.replace(!e ? '#/' : matiere(r[1]) ? `#/parcours/${r[1]}/${e.classe}` : '#/bureau'); } else accueil();
}
addEventListener('hashchange', route);
addEventListener('ecole:relu', () => { if (!$('.avance')) route(); });
for (const e of S.enfants) suivi.publie(e, null);   // à l'ouverture, le parent retrouve un carnet à jour même si le serveur l'avait oublié
rappel.verifie().then(c => { if (c) S.enfants.forEach(e => suivi.publie(e)); });
speechSynthesis?.getVoices?.();
route(); document.getElementById('load')?.remove();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
