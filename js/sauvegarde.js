// La sauvegarde à emporter : toute la progression dans un fichier, et ce fichier remis en place.
// Chaque jeu garde la sienne sous « dossier.v1 » : un nouveau jeu est donc compris sans rien changer ici.
const CLE = /^[a-z0-9-]+\.v\d+$/, RECENTS = 'salle-de-jeux.recents', REMIS = 'salle-de-jeux.remis', EN_LIGNE = ['tapis-volant.v1', 'loup-y-es-tu.v1'], FORMAT = 'salle-de-jeux', PRENOMS = 'prenoms-dits.v1';   // PRENOMS : les prénoms enregistrés au micro, gardés avec le reste mais ce n'est pas un jeu
const button = document.getElementById('garder'), box = document.createElement('dialog'), UA = navigator.userAgent;
const ios = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installed = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone;
const parse = t => { try { return JSON.parse(t); } catch { return null; } }, objet = v => !!v && typeof v === 'object' && !Array.isArray(v);
const jeux = n => `${n} jeu${n > 1 ? 'x' : ''}`;

/** Ce que ce téléphone garde. La place à une table de Tapis Volant n'en sort pas : elle permettrait à un autre de s'y asseoir. */
function lit() {
  const out = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (CLE.test(k) && objet(parse(localStorage.getItem(k)))) out[k] = parse(localStorage.getItem(k)); }
  for (const k of EN_LIGNE) if (out[k]) { delete out[k].id; delete out[k].code; }
  return out;
}
/** Le contenu d'un fichier, ou null si ce n'est pas une sauvegarde. */
function comprend(texte) {
  const d = parse(texte); if (d?.format !== FORMAT || !objet(d.jeux)) return null;
  const list = Object.entries(d.jeux).filter(([k, v]) => CLE.test(k) && objet(v)); if (!list.length) return null;
  const le = new Date(d.le); return { le: isNaN(le) ? null : le, jeux: Object.fromEntries(list), recents: Array.isArray(d.recents) ? d.recents.filter(x => typeof x === 'string') : [] };
}
/** Écrit tout ou rien, et rend de quoi revenir en arrière. Les jeux absents de la sauvegarde ne bougent pas. */
function ecrit(paires) {
  const avant = paires.map(([k]) => [k, localStorage.getItem(k)]), pose = l => { for (const [k, v] of l) v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); };
  try { pose(paires); } catch (e) { for (const [k] of paires) localStorage.removeItem(k); pose(avant); throw e; }
  // Prévient les jeux restés ouverts derrière, qui sinon réécriraient leur ancienne partie (js/rideau.js)
  try { localStorage.setItem(REMIS, Date.now()); } catch { }
  return avant;
}
function remet(s) {
  const paires = Object.entries(s.jeux).map(([k, v]) => { if (EN_LIGNE.includes(k)) { const { id, code, ...reste } = v, ici = parse(localStorage.getItem(k)); v = { ...reste, ...(ici?.id && { id: ici.id, code: ici.code }) }; } return [k, JSON.stringify(v)]; });
  if (s.recents.length) paires.push([RECENTS, JSON.stringify(s.recents)]);
  return ecrit(paires);
}

async function garde() {
  const d = new Date(), jour = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const texte = JSON.stringify({ format: FORMAT, version: 1, le: d.toISOString(), jeux: lit(), recents: parse(localStorage.getItem(RECENTS)) || [] });
  const file = new File([texte], `salle-de-jeux-${jour}.json`, { type: 'application/json' });
  // Dans l'app installée sur iPhone, un téléchargement ouvre un aperçu sans vrai bouton : la feuille de partage propose « Enregistrer dans Fichiers »
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return pret(); } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
  pret();
}

/* ---------- le popup ---------- */
let change = false;
// boutons : [texte, action, discret]
function page(titre, texte, boutons, aide = '') {
  box.innerHTML = '<h2 id="sauve-titre" tabindex="-1" autofocus></h2><p></p><small></small>'; box.children[0].textContent = titre; box.children[1].textContent = texte; box.children[2].textContent = aide; box.children[2].hidden = !aide;
  for (const [t, f, discret] of boutons) { const b = document.createElement('button'); b.textContent = t; b.onclick = f; b.classList.toggle('discret', !!discret); box.append(b); }
  if (box.open) box.firstChild.focus();
}
const ferme = () => box.close();
function menu() {
  const n = Object.keys(lit()).filter(k => k !== PRENOMS).length;
  page('Ta progression', ios ? 'Si tu supprimes l’icône de l’app, tes parties s’effacent. Garde-les dans un fichier pour les retrouver.' : 'Tes parties restent sur cet appareil. Garde-les dans un fichier pour les retrouver ailleurs.',
    [...(n ? [[n > 1 ? `Garder mes ${n} jeux` : 'Garder mon jeu', garde]] : []), ['Remettre une sauvegarde', choisit, n > 0], ['Fermer', ferme, true]],
    !n ? 'Rien à garder pour l’instant : joue d’abord un peu.' : ios ? 'Choisis ensuite « Enregistrer dans Fichiers ».' : '');
}
function pret() { page('Fichier prêt', 'Pour tout retrouver, ouvre la Salle de jeux, touche « Sauvegarde », puis « Remettre une sauvegarde ».', [['C’est noté', ferme]]); }
function choisit() {
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json'; i.hidden = true; box.append(i);
  i.onchange = async () => {
    const f = i.files[0]; i.remove(); if (!f) return;
    let s = null; try { if (f.size < 2e7) s = comprend(await f.text()); } catch { }
    if (s) confirme(s); else page('Fichier non reconnu', 'Choisis un fichier « salle-de-jeux » suivi d’une date. Rien n’a changé ici.', [['Choisir un autre fichier', choisit], ['Fermer', ferme, true]]);
  };
  i.click();
}
function confirme(s) {
  const l = Object.keys(s.jeux).filter(k => k !== PRENOMS), n = l.length, ici = lit(), pris = l.filter(k => ici[k]).length;
  const le = s.le ? ` du ${s.le.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}` : '';
  page(`Remettre ${jeux(n)} ?`, `Sauvegarde${le}. ` + (pris ? `Elle remplace ta progression actuelle dans ${jeux(pris)}.` : 'Elle ne remplace aucune partie en cours.'),
    [['Remettre en place', () => { try { const avant = remet(s); change = true; fini(n, avant); } catch { page('Pas assez de place', 'Le navigateur a refusé la sauvegarde. Rien n’a changé ici.', [['Fermer', ferme]]); } }], ['Annuler', menu, true]],
    ios && !installed ? 'Tu es dans Safari. L’app installée garde ses parties à part : pour les y remettre, ouvre-la depuis son icône.' : '');
}
function fini(n, avant) {
  page('Tout est revenu', n > 1 ? `Tes ${n} jeux reprennent là où tu les avais laissés.` : 'Ton jeu reprend là où tu l’avais laissé.',
    [['Jouer', ferme], ['Revenir à ma progression d’avant', () => { try { ecrit(avant); } catch { } ferme(); }, true]]);
}

box.id = 'sauve'; box.setAttribute('aria-labelledby', 'sauve-titre');
// L'accueil relit tout ce qui a changé
box.addEventListener('close', () => { if (change) location.reload(); });
box.addEventListener('click', e => { if (e.target !== box) return; const r = box.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) ferme(); });
document.body.append(box);
button.onclick = () => { menu(); box.showModal(); };
