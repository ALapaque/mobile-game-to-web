// Bonne École : les écrans, et le chemin de l'un à l'autre. L'adresse (#/…) dit où l'on est, donc le geste « retour » du téléphone marche partout.
import { S, garde, moi, ajoute, coursLu, exosFinis, temps, points, jour } from './save.js';
import { MATIERES, CLASSES, NOM_CLASSE, matiere, lecons, lecon } from '../programme/index.js';
import { riche, paragraphes, nu } from './texte.js';
import { pose, tire } from './exos.js';
import * as voix from './voix.js';
import * as suivi from './suivi.js';
import { DESSINS, I, bonsPoints } from './dessins.js';
import qrcode from '../../loup-y-es-tu/vendor/qrcode.js';
const app = document.getElementById('app'), $ = (s, r = app) => r.querySelector(s), ech = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const va = h => { location.hash = '#/' + h; }, pl = (n, m, p = m + 's') => `${n} ${n > 1 ? p : m}`, calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
let quitte = () => { }, seance = 0;
/** Change d'écran. sorte : ardoise (bureau) ou cahier (page réglée). */
function ecran(sorte, html, couleur = '') { app.className = sorte; app.dataset.m = couleur; app.innerHTML = html; document.querySelector('meta[name=theme-color]').content = sorte === 'cahier' ? '#ffffff' : '#22313c'; scrollTo(0, 0); const h = $('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
const haut = (retour, titre, droite = '') => `<header><a class="rond" href="${retour}" aria-label="Retour">${I.retour}</a><h1>${titre}</h1>${droite}</header>`;
const choixClasse = c => CLASSES.map(k => `<option value="${k}"${k === c ? ' selected' : ''}>${NOM_CLASSE[k]}</option>`).join('');
const etiquette = e => `<span class="etiquette"><b class="main">${ech(e.nom)}</b><span>${NOM_CLASSE[e.classe]}</span></span>`;

/* ---------- qui travaille ? ---------- */
function accueil() {
  ecran('ardoise', `<header><a class="rond" href="../" aria-label="Tous les jeux">${I.maison}</a><h1 class="main">Bonne École</h1></header>
    <main class="etroit"><h2>Qui travaille ?</h2><div class="eleves">${S.enfants.map(e => `<button type="button" data-e="${e.id}">${etiquette(e)}</button>`).join('')}<button type="button" id="ajout" class="vide">${I.plus}Ajouter un enfant</button></div>
    <a class="parent" href="#/parent"><b>Espace parent</b><span>Suivre le travail, ici ou depuis un autre téléphone</span>${I.suite}</a></main>`);
  app.onclick = e => { const b = e.target.closest('[data-e]'); if (b) { S.moi = b.dataset.e; garde(); va('bureau'); } else if (e.target.closest('#ajout')) fiche(null, n => { S.moi = n.id; garde(); va('bureau'); }); };
}
/** Le popup d'un enfant : l'ajouter, ou changer son prénom, sa classe, et qui le suit. */
function fiche(e, apres) {
  const d = document.createElement('dialog'); let sur = false;
  d.innerHTML = `<form method="dialog"><h2>${e ? 'Ma fiche' : 'Ajouter un enfant'}</h2><label>Prénom<input name="nom" maxlength="20" autocomplete="off" required value="${e ? ech(e.nom) : ''}"></label><label>Classe<select name="classe">${choixClasse(e?.classe || '6e')}</select></label>
    ${e ? `<div class="liens"><h3>Qui suit mon travail ?</h3>${e.liens.length ? e.liens.map((l, i) => `<p>Un parent, depuis le ${new Date(l.le).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} <button type="button" data-coupe="${i}" class="lien">Arrêter</button></p>`).join('') : '<p>Personne, à part ce téléphone.</p>'}<button type="button" data-code class="lien">J’ai un code de parent</button></div>` : ''}
    <button type="submit" class="gros">${e ? 'Enregistrer' : 'Ajouter'}</button><button type="button" data-non class="lien">Annuler</button>${e ? '<button type="button" data-ote class="lien rouge">Retirer cet enfant du téléphone</button>' : ''}</form>`;
  d.onclose = () => d.remove(); d.querySelector('form').onsubmit = ev => { ev.preventDefault(); const f = new FormData(ev.target), nom = f.get('nom').trim(); if (!nom) return; if (e) { e.nom = nom; e.classe = f.get('classe'); garde(); suivi.publie(e); } else e = ajoute(nom, f.get('classe')); d.close(); apres(e); };
  d.onclick = ev => {
    const t = ev.target; if (t === d || t.closest('[data-non]')) d.close();
    if (t.closest('[data-code]')) { d.close(); va('code'); }
    const c = t.closest('[data-coupe]'); if (c) { const [l] = e.liens.splice(+c.dataset.coupe, 1); garde(); suivi.arrete(l.code); c.parentNode.textContent = 'Suivi arrêté.'; }
    const o = t.closest('[data-ote]'); if (o) { if (!sur) { sur = true; o.textContent = `Effacer toute la progression de ${e.nom} ?`; return; } e.liens.forEach(l => suivi.arrete(l.code)); S.enfants.splice(S.enfants.indexOf(e), 1); S.moi = null; garde(); d.close(); va(''); }
  };
  document.body.append(d); d.showModal(); if (e) document.activeElement.blur();
}

/* ---------- le bureau et ses cahiers ---------- */
const faites = (e, M, c) => lecons(M, c).filter(l => e.faits[l.id]?.essais).length;
/** La leçon à proposer : celle commencée et pas finie, sinon la première pas encore faite de sa classe. */
function prochaine(e) { const t = MATIERES.flatMap(M => lecons(M, e.classe).map(l => ({ ...l, M }))); return t.find(l => e.faits[l.id]?.lu && !e.faits[l.id].essais) || t.find(l => !e.faits[l.id]); }
function bureau() {
  const e = moi(); if (!e) return va(''); const p = prochaine(e);
  ecran('ardoise', `${haut('#/', `<span class="main">${ech(e.nom)}</span>`, `<button type="button" id="fiche" class="rond" aria-label="Ma fiche">${I.fiche}</button>`)}
    <main class="large">${p ? `<a class="reprendre" data-m="${p.M.id}" href="#/lecon/${p.id}"><small>${e.faits[p.id] ? 'À terminer' : 'À découvrir'} en ${p.M.nom.toLowerCase()}</small><b>${p.titre}</b><span>${pl(p.min, 'minute')}</span>${I.suite}</a>` : ''}
    <div class="cahiers">${MATIERES.map(M => { const n = lecons(M, e.classe).length, f = faites(e, M, e.classe); return `<a class="couverture" data-m="${M.id}" href="#/cahier/${M.id}/${e.classe}"><span class="colle"><b class="main">${M.nom}</b><span>${NOM_CLASSE[e.classe]}</span><small>${n ? `${f} sur ${pl(n, 'leçon')}` : 'Bientôt'}</small></span>${DESSINS[M.id]}</a>`; }).join('')}</div></main>`);
  $('#fiche').onclick = () => fiche(e, bureau);
}
function cahier(mid, c) {
  const M = matiere(mid), e = moi(); if (!M || !e) return va(''); if (!CLASSES.includes(c)) c = e.classe; const P = M.plan[c], n = lecons(M, c);
  ecran('cahier', `<header class="couv"><a class="rond" href="#/bureau" aria-label="Retour">${I.retour}</a><h1>${M.nom}</h1><select aria-label="Classe">${choixClasse(c)}</select></header>
    <main class="page"><p class="marge">${n.length ? `${pl(n.length, 'leçon')} ${n.length > 1 ? 'prêtes' : 'prête'} sur ${P.parties.reduce((s, q) => s + q.chapitres.length, 0)} chapitres au programme.` : 'Le plan de l’année est là. Les leçons arrivent.'}</p>
    ${P.parties.map(q => `<section><h2>${q.nom}</h2>${q.chapitres.map(ch => { const l = n.filter(x => x.chapitre === ch); return `<article class="${l.length ? '' : 'avenir'}"><h3>${ch.titre}</h3><p>${ch.notions}</p>${l.map(x => { const f = e.faits[x.id]; return `<a href="#/lecon/${x.id}"><span><b>${x.titre}</b><small>${f?.essais ? `Mieux : ${f.mieux} %` : f?.lu ? 'Cours lu, exercices à faire' : pl(x.min, 'minute')}</small></span>${f?.essais ? bonsPoints(points(f)) : I.suite}</a>`; }).join('')}</article>`; }).join('')}</section>`).join('')}
    <p class="source">${P.note ? P.note + ' ' : ''}Programme officiel : <a href="${P.source}" target="_blank" rel="noopener">${P.texte}</a>.</p></main>`, mid);
  $('select').onchange = ev => location.replace(`#/cahier/${mid}/${ev.target.value}`);
}

/* ---------- une leçon ---------- */
async function ouvreLecon(id, exosSeuls) {
  const e = moi(), l = lecon(id); if (!e || !l) return va(e ? 'bureau' : ''); const [mid, c] = id.split('/'), M = matiere(mid), L = M.langue, mien = ++seance; let D;
  ecran('cahier', '<p class="attend">J’ouvre le cahier…</p>', mid);
  try { D = (await import(`../lecons/${id}.js`)).default; } catch { if (mien === seance) { ecran('cahier', `${haut(`#/cahier/${mid}/${c}`, l.titre)}<main class="page"><p>Cette leçon n’est pas encore sur le téléphone. Reconnecte-toi au réseau, puis réessaie.</p></main>`, mid); } return; }
  if (mien !== seance) return; voix.prepare(id);
  // Le temps compte tant que l'écran est visible et que l'élève y touche, ou que la voix parle
  let bouge = Date.now(), parle = false, cumul = 0; const vit = () => { bouge = Date.now(); }; addEventListener('pointerdown', vit); addEventListener('keydown', vit);
  const compte = () => { if (cumul >= 5) { temps(e, cumul); cumul = 0; } }, horloge = setInterval(() => { if (!document.hidden && (parle || Date.now() - bouge < 90000)) { cumul += 5; if (cumul >= 30) { compte(); suivi.publie(e); } } }, 5000);
  quitte = () => { voix.tais(); clearInterval(horloge); removeEventListener('pointerdown', vit); removeEventListener('keydown', vit); compte(); seance++; document.onkeydown = null; suivi.publie(e, null); };
  const cadre = (k, n, corps, bas) => ecran('cahier lecon', `<header><a class="rond" href="#/cahier/${mid}/${c}" aria-label="Quitter la leçon">${I.fermer}</a><div class="avance" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${k}" aria-label="Avancement">${[...Array(n).keys()].map(i => `<i class="${i < k ? 'fait' : i === k ? 'ici' : ''}"></i>`).join('')}</div>${corps.son || ''}</header><main class="page">${corps.html}</main><footer>${bas}</footer>`, mid);
  const mots = () => { const M = $('main'); M.onkeydown = ev => { if (ev.key === 'Enter' && ev.target.matches('.mot')) { ev.stopPropagation(); ev.target.click(); } }; M.addEventListener('click', ev => { const m = ev.target.closest('.mot'); if (m) { parle = true; etat(); voix.mot(m.textContent, m.lang).then(() => { parle = false; etat(); }); } }); };
  let etat = () => { };

  function cours(k) {
    const T = D.tuto, s = T[k], fin = k === T.length, n = T.length + 1, texte = fin ? null : s.dit || s.texte; suivi.publie(e, { l: id, q: 'cours', n: k + 1, sur: n });
    cadre(k, n, {
      son: `<button type="button" id="voix" class="rond" aria-pressed="${S.voix}" aria-label="Lecture à voix haute">${S.voix ? I.son : I.muet}</button>`,
      html: fin ? `<h1 class="main souligne">À retenir</h1><ul class="retenir">${D.retenir.map(r => `<li>${riche(r, L)}</li>`).join('')}</ul>` : `${k ? '' : `<p class="surtitre main">${l.titre}</p>`}<h1 class="${k ? '' : 'premier'}">${s.t}</h1>${paragraphes(s.texte, L)}${s.schema || ''}`,
    }, `${fin ? '' : `<button type="button" id="lire" class="lire">${I.lire}<span>Écouter</span></button>`}${k ? `<button type="button" id="avant" class="rond" aria-label="Page précédente">${I.retour}</button>` : ''}<button type="button" id="suite" class="gros">${fin ? 'Faire les exercices' : 'Suivant'}</button>`);
    mots(); const b = $('#lire');
    etat = () => { if (b?.isConnected) { b.innerHTML = parle ? `${I.pause}<span>Arrêter</span>` : `${I.lire}<span>Écouter</span>`; b.classList.toggle('on', parle); } };
    const lit = () => { parle = true; etat(); voix.dis(texte, { langue: L }).then(f => { if (f) { parle = false; etat(); } }); }, tais = () => { voix.tais(); parle = false; etat(); };
    if (b) b.onclick = () => parle ? tais() : lit();
    $('#voix').onclick = ev => { S.voix = !S.voix; garde(); ev.currentTarget.innerHTML = S.voix ? I.son : I.muet; ev.currentTarget.ariaPressed = S.voix; S.voix ? texte && lit() : tais(); };
    const tourne = j => { tais(); voix.reveille(); if (j > T.length) { coursLu(e, id); return exos(); } cours(j); };
    $('#suite').onclick = () => tourne(k + 1); if (k) $('#avant').onclick = () => tourne(k - 1);
    document.onkeydown = ev => { if (ev.key === 'ArrowRight') tourne(k + 1); if (ev.key === 'ArrowLeft' && k) tourne(k - 1); };
    if (S.voix && texte && k) lit();   // la première page attend un toucher : le téléphone refuse le son avant
  }

  function exos() {
    const file = D.exos.map((x, i) => ({ x, i })), total = file.length, rate = []; let bons = 0, vus = 0;
    const suivant = () => {
      const q = file.shift(); if (!q) return bilan(bons, total, rate);
      const x = tire(q.x), no = q.encore ? total : vus; suivi.publie(e, { l: id, q: 'exos', n: Math.min(total, vus + 1), sur: total });
      cadre(no, total, { html: `<h1 class="numero">${q.encore ? 'On reprend' : `Exercice ${vus + 1}`}</h1><div id="exo"></div><div id="retour" role="status"></div>` }, `${x.aide ? `<button type="button" id="aide" class="lire">${I.aide}<span>Aide</span></button>` : ''}<button type="button" id="ok" class="gros" disabled>Vérifier</button>`);
      const ok = $('#ok'), dit = $('#retour'), E = pose(x, $('#exo'), () => { ok.disabled = !E.pret(); if (dit.className === 'presque') dit.innerHTML = dit.className = ''; }, L); mots(); let juge = false;
      const entend = () => { parle = true; voix.mot(x.ecoute, x.langue || L).then(() => { parle = false; }); }; if (x.ecoute) { $('[data-ecoute]').onclick = entend; if (S.voix) setTimeout(() => mien === seance && entend(), 350); }
      if (x.aide) $('#aide').onclick = ev => { dit.className = 'aide'; dit.innerHTML = paragraphes(x.aide, L); ev.currentTarget.disabled = true; dit.scrollIntoView({ block: 'nearest', behavior: calme ? 'auto' : 'smooth' }); };
      const verifie = () => {
        if (juge) { voix.tais(); parle = false; return suivant(); } if (ok.disabled) return; voix.reveille(); const r = E.juge();
        if (typeof r === 'string') { dit.className = 'presque'; dit.innerHTML = `<p>${r}</p>`; return; }
        juge = true; E.fige(r); if (!q.encore) { vus++; if (r) bons++; else { rate.push(nu(x.texte ? x.texte.replace(/\{([^|}]+)[^}]*\}/g, '…') : x.q)); } } if (!r && !q.encore) file.push({ ...q, encore: true });
        dit.className = r ? 'juste' : 'erreur'; dit.innerHTML = `<b class="main">${r ? ['Très bien !', 'Exact !', 'Bravo !', 'C’est ça !'][Math.floor(Math.random() * 4)] : q.encore ? 'Pas encore.' : 'Pas tout à fait.'}</b>${paragraphes(x.explique, L)}`;
        const a = $('#aide'); if (a) a.hidden = true; ok.textContent = 'Continuer'; ok.focus({ preventScroll: true }); dit.scrollIntoView({ block: 'nearest', behavior: calme ? 'auto' : 'smooth' });
      };
      ok.onclick = verifie; document.onkeydown = ev => { if (ev.key === 'Enter' && !ev.target.closest('button,a')) { ev.preventDefault(); verifie(); } else $('#exo').clavier?.(ev); };
    };
    suivant();
  }

  function bilan(bons, total, rate) {
    compte(); const avant = points(e.faits[id]), f = exosFinis(e, id, bons, total, rate), p = bons / total, gagne = points({ essais: 1, mieux: Math.round(p * 100) }); suivi.publie(e, null); document.onkeydown = null;
    const l2 = lecons(M, c), suite = l2[l2.findIndex(x => x.id === id) + 1];
    ecran('cahier lecon', `<header><a class="rond" href="#/cahier/${mid}/${c}" aria-label="Retour au cahier">${I.fermer}</a></header><main class="page bilan"><p class="surtitre main">${l.titre}</p><h1><span class="note main"><svg viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M150 14C96 0 14 16 10 62 7 104 78 116 124 108 176 99 200 66 184 38 170 14 118 8 82 16"/></svg>${bons}/${total}</span></h1>
      <p class="main mention">${p === 1 ? 'Parfait !' : p >= .9 ? 'Excellent travail.' : p >= .75 ? 'Bien, continue.' : p >= .5 ? 'C’est en bonne voie.' : 'Relis le cours, puis réessaie.'}</p>${bonsPoints(gagne)}<p>${gagne > avant && avant ? 'Tu as fait mieux que la dernière fois.' : gagne === 3 ? 'Trois bons points : cette leçon est acquise.' : `Il faut ${Math.ceil(total * .9)} bonnes réponses du premier coup pour avoir les trois bons points.`}</p>
      ${rate.length ? `<section class="arevoir"><h2>À revoir</h2><ul>${rate.slice(0, 4).map(t => `<li>${ech(t)}</li>`).join('')}</ul></section>` : ''}</main>
      <footer><button type="button" id="cours" class="lire"><span>Revoir le cours</span></button>${p < .9 || !suite ? '<button type="button" id="encore" class="gros">Recommencer</button>' : `<a class="gros" href="#/lecon/${suite.id}">Leçon suivante</a>`}</footer>`, mid);
    $('#cours').onclick = () => cours(0); if ($('#encore')) $('#encore').onclick = exos;
  }
  if (exosSeuls) exos(); else if (e.faits[id]?.lu) choix(); else cours(0);
  function choix() {
    ecran('cahier lecon', `<header><a class="rond" href="#/cahier/${mid}/${c}" aria-label="Retour au cahier">${I.fermer}</a></header><main class="page"><h1 class="main souligne">${l.titre}</h1><p>${riche(D.but, L)}</p>${bonsPoints(points(e.faits[id]))}<h2>À retenir</h2><ul class="retenir">${D.retenir.map(r => `<li>${riche(r, L)}</li>`).join('')}</ul></main><footer><button type="button" id="cours" class="lire"><span>Revoir le cours</span></button><button type="button" id="encore" class="gros">Faire les exercices</button></footer>`, mid);
    mots(); $('#cours').onclick = () => { voix.reveille(); cours(0); }; $('#encore').onclick = () => { voix.reveille(); exos(); };
  }
}

/* ---------- le parent ---------- */
const quand = t => { const s = (Date.now() - t) / 1000; if (s < 90) return 'à l’instant'; if (s < 3600) return `il y a ${pl(Math.round(s / 60), 'minute')}`; const d = new Date(t), h = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); return jour(d) === jour() ? `aujourd’hui à ${h}` : jour(d) === jour(new Date(Date.now() - 864e5)) ? `hier à ${h}` : `le ${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} à ${h}`; };
const semaine = e => [...Array(7).keys()].map(i => { const d = new Date(Date.now() - (6 - i) * 864e5); return { nom: d.toLocaleDateString('fr-FR', { weekday: 'short' }).slice(0, 2), min: Math.round((e.jours[jour(d)] || 0) / 60), auj: i === 6 }; });
const duree = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
const resume = e => { const m = semaine(e).reduce((s, j) => s + j.min, 0); return m ? `${duree(m)} de travail en 7 jours` : 'Pas de travail ces 7 derniers jours'; };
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
    <p class="petit">Tu verras son prénom, sa classe, ses leçons, ses résultats et son temps de travail. Tout est chiffré entre vos deux téléphones : notre serveur ne peut rien lire.</p><button type="button" id="annule" class="lien">Annuler cette invitation</button></main>`);
  $('#envoyer').onclick = async ev => { const url = suivi.lien(code), b = ev.currentTarget; try { if (navigator.share) return await navigator.share({ title: 'Bonne École', text: 'Ouvre ce lien pour que je puisse suivre tes leçons.', url }); await navigator.clipboard.writeText(url); b.textContent = 'Lien copié'; } catch (x) { if (x.name !== 'AbortError') b.textContent = url; } };
  $('#annule').onclick = () => { S.suivis.splice(S.suivis.indexOf(s), 1); garde(); suivi.arrete(code); va('parent'); };
  veille([s], r => { if (r) location.replace('#/suivi/' + code); }, 4000);
}
/** Le carnet d'un enfant, vu par le parent. s : le lien de suivi, absent si l'enfant travaille sur ce téléphone. */
function carnet(e, s) {
  const J = semaine(e), max = Math.max(20, ...J.map(j => j.min)), tot = J.reduce((a, j) => a + j.min, 0), notes = e.journal.filter(j => j.q === 'exos' && j.t > Date.now() - 7 * 864e5), nl = l => lecon(l)?.titre || 'Une leçon', nm = l => matiere(l.split('/')[0])?.nom || '', revoir = Object.entries(e.faits).filter(([id, f]) => f.essais && f.mieux < 75 && lecon(id)).sort((a, b) => b[1].le - a[1].le).slice(0, 5);
  const ici = s?.ici && Date.now() - s.vu < 180000 ? s.ici : null;
  ecran('cahier carnet', `${haut('#/parent', `<span class="main">${ech(e.nom)}</span>`)}<main class="page"><p class="marge">${NOM_CLASSE[e.classe]}${s ? ` · Nouvelles reçues ${quand(s.vu)}` : ''}</p>
    ${ici ? `<p class="direct"><i class="point"></i><span><b>En ce moment</b>${nl(ici.l)}, ${ici.q === 'exos' ? `exercice ${ici.n} sur ${ici.sur}` : 'en train de lire le cours'}</span></p>` : ''}
    <h2>Ces 7 derniers jours</h2><p class="bilan7"><b>${duree(tot)}</b> de travail, <b>${pl(notes.length, 'série')}</b> d’exercices</p>
    <ol class="semaine" aria-label="Minutes de travail par jour">${J.map(j => `<li class="${j.auj ? 'auj' : ''}"><span>${j.min || ''}</span><i style="height:${j.min / max * 90}px"></i><small>${j.nom}</small></li>`).join('')}</ol>
    ${revoir.length ? `<h2>À revoir ensemble</h2><ul class="lignes">${revoir.map(([id, f]) => `<li data-m="${id.split('/')[0]}"><b>${nl(id)}</b><span>${nm(id)}, ${f.mieux} % au mieux</span>${f.rate.length ? `<small>Questions ratées :${f.rate.map(q => `<br>${ech(q)}`).join('')}</small>` : ''}</li>`).join('')}</ul>` : ''}
    <h2>Dernières leçons</h2>${e.journal.length ? `<ul class="lignes">${e.journal.slice(0, 12).map(j => `<li data-m="${j.l.split('/')[0]}"><b>${nl(j.l)}</b><span>${nm(j.l)}, ${quand(j.t)}</span>${j.q === 'exos' ? `<em class="main">${j.bon}/${j.sur}</em>` : '<em>cours lu</em>'}</li>`).join('')}</ul>` : '<p>Rien pour l’instant.</p>'}
    <h2>Par matière</h2><ul class="lignes">${MATIERES.map(M => { const n = lecons(M, e.classe), f = n.filter(l => points(e.faits[l.id]) === 3).length; return `<li data-m="${M.id}"><b>${M.nom}</b><span>${n.length ? `${f} ${f > 1 ? 'leçons acquises' : 'leçon acquise'} sur ${n.length}` : 'Leçons à venir'}</span></li>`; }).join('')}</ul>
    ${s ? '<button type="button" id="stop" class="lien rouge">Arrêter de suivre cet enfant</button>' : ''}</main>`);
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
  ecran('ardoise', `${haut('#/', 'Un parent t’invite')}<main class="etroit"><p>Il pourra voir depuis son téléphone ton prénom, ta classe, tes leçons, tes résultats et ton temps de travail. Rien d’autre : ni tes jeux, ni tes messages.</p><p>Tu pourras arrêter quand tu veux, dans « Ma fiche ».</p><h2>Qui es-tu ?</h2><div class="eleves">${S.enfants.map(e => `<button type="button" data-e="${e.id}">${etiquette(e)}</button>`).join('')}<button type="button" id="ajout" class="vide">${I.plus}${S.enfants.length ? 'Quelqu’un d’autre' : 'Écrire mon prénom'}</button></div><a class="lien" href="#/">Non merci</a></main>`);
  const accepte = e => { if (!e.liens.some(l => l.code === c)) e.liens = [...e.liens, { code: c, le: Date.now() }].slice(-4); S.moi = e.id; garde(); suivi.publie(e, null); va('bureau'); };
  app.onclick = ev => { const b = ev.target.closest('[data-e]'); if (b) accepte(S.enfants.find(e => e.id === b.dataset.e)); else if (ev.target.closest('#ajout')) fiche(null, accepte); };
}

/* ---------- le chemin ---------- */
function route() {
  quitte(); quitte = () => { }; app.onclick = null; document.querySelectorAll('dialog').forEach(d => d.close());
  const h = decodeURIComponent(location.hash); if (h.startsWith('#suivi=')) { history.replaceState(null, '', '#/rejoindre'); return code(h); }
  const [a, ...r] = h.replace(/^#\/?/, '').split('/');
  if (a === 'bureau') bureau(); else if (a === 'cahier') cahier(r[0], r[1]); else if (a === 'lecon') ouvreLecon(r.join('/')); else if (a === 'parent') parent(); else if (a === 'inviter') inviter(r[0]); else if (a === 'suivi') suivre(r[0]);
  else if (a === 'ici') { const e = S.enfants.find(x => x.id === r[0]); e ? carnet(e) : va('parent'); } else if (a === 'code') code(); else accueil();
}
addEventListener('hashchange', route);
addEventListener('ecole:relu', () => { if (!$('.avance')) route(); });
for (const e of S.enfants) suivi.publie(e, null);   // à l'ouverture, le parent retrouve un carnet à jour même si le serveur l'avait oublié
speechSynthesis?.getVoices?.();
route(); document.getElementById('load')?.remove();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(() => { });
