// Les exercices. Chaque type sait s'afficher, dire si une réponse est donnée, la corriger et montrer la bonne.
//   choix   { q, choix: [...], bon: 0, fixe }              une seule bonne réponse ; fixe : ne pas mélanger
//   saisie  { q, bon: '−3' ou [...], unite, clavier }      clavier 'nombre' (par défaut) ou 'texte'
//   trous   { q, texte: 'Elle {a|à} faim' }                la bonne réponse est la première de chaque accolade
//   ordre   { q, bon: ['She', 'plays'], pieges: [...] }    remettre les morceaux dans l'ordre
//   paires  { q, paires: [['gauche', 'droite'], ...] }     relier deux colonnes
//   place   { q, droite: { de, a, pas }, bon: 3 }          toucher un point d'une droite graduée
//   construire { q, points, donne, etapes, but, cache } tracer une figure avec les instruments, voir geo.js
//   touche  { q, figure, cibles: [...], bon: 0 }          toucher une ou plusieurs parties d'une figure
// Pour tous : aide (coup de pouce), explique (après la réponse), schema, ecoute (texte étranger à entendre), langue.
import { riche, paragraphes, nu } from './texte.js';
import { droite } from './schemas.js';
import { des } from './hasard.js';
import { construire, touche } from './construire.js';
import { rejoue, lis } from './geo.js';
const ACCENTS = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const range = s => String(s).trim().toLowerCase().replace(/[’‘]/g, "'").replace(/[−–]/g, '-').replace(/[\s\u00a0\u202f]+/g, ' ').replace(/ ?([!?.;:]) ?/g, '$1').replace(/[.]$/, '');
const nombre = s => { s = range(s).replace(/ /g, '').replace(',', '.').replace(/^\+/, ''); const f = s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/); return f ? f[1] / f[2] : /^-?\d+(\.\d+)?$/.test(s) ? +s : NaN; };
export const typeset = v => typeof v === 'number' ? String(v).replace('.', ',').replace('-', '−') : v;
/** Une réponse écrite : 'bon', 'accent' (il ne manque que les accents), ou 'faux'. */
export function compare(donne, bon, clavier = 'nombre') {
  const l = [bon].flat();
  if (clavier === 'nombre') return l.some(b => { const x = nombre(donne), y = nombre(b); return Number.isFinite(x) ? Math.abs(x - y) < 1e-9 : false; }) ? 'bon' : 'faux';
  if (l.some(b => range(b) === range(donne))) return 'bon';
  return l.some(b => ACCENTS(range(b)) === ACCENTS(range(donne))) ? 'accent' : 'faux';
}
/** Un exercice écrit en dur, ou fabriqué avec des nombres au hasard. */
export const tire = (x, r) => typeof x === 'function' ? x(des(r)) : x;
const COCHE = '<svg class="coche" viewBox="0 0 40 30" aria-hidden="true"><path pathLength="1" d="M4 17C9 19 11 23 13 27 18 15 26 7 37 2"/></svg>';
const SON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L13 19V5L7.500 9.500ZM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/></svg>';

/** Le texte d'une réponse. Un mot à écouter y serait un bouton dans un bouton : il redevient du texte. */
const sec = (t, L) => riche(t, L).replace(/<span role="button" tabindex="0" class="mot"/g, '<span');

const TYPES = {
  construire, touche,
  choix(x, box, maj, L) {
    const l = x.choix.map((t, i) => [t, i]), o = x.fixe ? l : des().melange(l); let pris = null;
    box.innerHTML = `<div class="choix" role="radiogroup">${o.map(([t, i]) => `<button type="button" role="radio" aria-checked="false" data-i="${i}"><span>${sec(t, L)}</span></button>`).join('')}</div>`;
    box.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || box.inert) return; pris = +b.dataset.i; for (const c of box.querySelectorAll('[data-i]')) c.ariaChecked = c === b; maj(); };
    return { pret: () => pris !== null, juge: () => pris === x.bon, montre() { box.querySelector(`[data-i="${x.bon}"]`).classList.add('bon'); if (pris !== x.bon) box.querySelector(`[data-i="${pris}"]`).classList.add('faux'); } };
  },
  saisie(x, box, maj, L) {
    const chiffres = (x.clavier || 'nombre') === 'nombre'; let v = '', presque = false;
    // Le clavier de nombres de l'iPhone n'a pas de signe moins : la leçon apporte le sien
    box.innerHTML = chiffres ? `<div class="saisie"><output aria-live="polite"></output>${x.unite ? `<span>${riche(x.unite)}</span>` : ''}</div><div class="pave">${['7', '8', '9', '−', '4', '5', '6', ',', '1', '2', '3', '/', '0', '⌫'].map(t => `<button type="button" data-t="${t}" aria-label="${{ '⌫': 'Effacer', '−': 'Moins', '/': 'Sur', ',': 'Virgule' }[t] || t}">${t}</button>`).join('')}</div>`
      : `<div class="saisie"><input type="text" ${x.langue !== 'fr' && L ? `lang="${L}"` : ''} autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done" aria-label="Ta réponse">${x.unite ? `<span>${riche(x.unite)}</span>` : ''}</div>`;
    const out = box.querySelector('output, input'), mot = box.querySelector('.saisie');
    if (chiffres) {
      const tape = t => { if (box.inert) return; if (t === '⌫') v = v.slice(0, -1); else if (v.length < 12) v = t === '−' ? (v.startsWith('−') ? v.slice(1) : '−' + v) : v + t; out.textContent = v; maj(); };
      box.onclick = e => { const b = e.target.closest('[data-t]'); if (b) tape(b.dataset.t); };
      box.clavier = e => { const t = { '-': '−', Backspace: '⌫', '.': ',' }[e.key] || e.key; if ('0123456789−,/⌫'.includes(t)) { tape(t); e.preventDefault(); } };
    } else out.oninput = () => { v = out.value; maj(); };
    return {
      pret: () => range(v) !== '' && v !== '−',
      juge() { const r = compare(v, x.bon, chiffres ? 'nombre' : 'texte'); if (r === 'accent' && !presque) { presque = true; return 'Presque ! Regarde bien les accents.'; } return r === 'bon'; },
      montre(ok) { mot.classList.add(ok ? 'bon' : 'faux'); if (!ok) mot.insertAdjacentHTML('beforeend', `<em class="rouge">${riche(typeset([x.bon].flat()[0]))}</em>`); },
    };
  },
  trous(x, box, maj, L) {
    const bons = [], choisi = []; let k = 0;
    const html = riche(x.texte.replace(/\{([^{}]+)\}/g, (_, s) => { bons.push(s.split('|')); return `\u0003${k++}\u0004`; }), L);
    box.innerHTML = `<p class="trous">${html.replace(/\u0003(\d+)\u0004/g, (_, n) => `<span class="trou${bons[n].join('').length > 20 ? ' pile' : ''}" role="radiogroup" data-n="${n}">${des().melange(bons[n]).map(t => `<button type="button" role="radio" aria-checked="false">${sec(t, L)}</button>`).join('')}</span>`)}</p>`;
    box.onclick = e => { const b = e.target.closest('.trou button'); if (!b || box.inert) return; const g = b.parentNode; choisi[g.dataset.n] = b.textContent; for (const c of g.children) c.ariaChecked = c === b; maj(); };
    const bon = n => { const t = document.createElement('i'); t.innerHTML = sec(bons[n][0], L); return t.textContent; };
    return { pret: () => bons.every((_, n) => choisi[n] != null), juge: () => bons.every((_, n) => choisi[n] === bon(n)), montre() { for (const g of box.querySelectorAll('.trou')) for (const c of g.children) { if (c.textContent === bon(g.dataset.n)) c.classList.add('bon'); else if (c.ariaChecked === 'true') c.classList.add('faux'); } } };
  },
  ordre(x, box, maj, L) {
    const tous = des().melange([...x.bon, ...(x.pieges || [])].map((t, i) => ({ t, i }))), mis = [], dit = l => l.join('\u0001');
    if (!x.pieges && x.bon.length > 1 && dit(tous.map(o => o.t)) === dit(x.bon)) tous.push(tous.shift());   // jamais déjà rangé
    const jeton = o => `<button type="button" data-i="${o.i}"${L ? ` lang="${L}"` : ''}>${sec(o.t, L)}</button>`;
    box.innerHTML = '<div class="ligne" aria-label="Ta phrase"></div><div class="jetons"></div>'; const [ligne, tas] = box.children;
    const dessine = () => { ligne.innerHTML = mis.map(jeton).join(''); tas.innerHTML = tous.map(o => mis.includes(o) ? `<i class="vide">${sec(o.t, L)}</i>` : jeton(o)).join(''); }; dessine();
    box.onclick = e => { const b = e.target.closest('[data-i]'); if (!b || box.inert) return; const o = tous.find(o => o.i === +b.dataset.i), k = mis.indexOf(o); k < 0 ? mis.push(o) : mis.splice(k, 1); dessine(); maj(); };
    return { pret: () => mis.length >= x.bon.length - (x.pieges ? 1 : 0) && mis.length > 0, juge: () => dit(mis.map(o => o.t)) === dit(x.bon), montre(ok) { ligne.classList.add(ok ? 'bon' : 'faux'); tas.hidden = true; if (!ok) ligne.insertAdjacentHTML('afterend', `<p class="rouge"${L ? ` lang="${L}"` : ''}>${x.bon.map(t => riche(t, L)).join(x.bon.slice(1).filter(t => /^\p{Lu}/u.test(t)).length > 1 ? ' → ' : ' ')}</p>`); } };
  },
  paires(x, box, maj, L) {
    const n = x.paires.length, d = des(), A = d.melange([...Array(n).keys()]), B = d.melange([...Array(n).keys()]), lie = {}; let main = null;
    const b = (c, i) => `<button type="button" data-c="${c}" data-i="${i}">${sec(x.paires[i][c], L)}<sup></sup></button>`;
    box.innerHTML = `<div class="paires"><div>${A.map(i => b(0, i)).join('')}</div><div>${B.map(i => b(1, i)).join('')}</div></div>`;
    const el = (c, i) => box.querySelector(`[data-c="${c}"][data-i="${i}"]`), droits = t => nu(String(t));
    const dessine = () => { for (const q of box.querySelectorAll('[data-c]')) { const g = +q.dataset.c ? Object.keys(lie).find(k => lie[k] === +q.dataset.i) : q.dataset.i, num = g != null && lie[g] != null ? A.indexOf(+g) + 1 : 0; q.dataset.p = num; q.lastChild.textContent = num || ''; q.classList.toggle('tenu', !!main && main.c === +q.dataset.c && main.i === +q.dataset.i); } };
    box.onclick = e => {
      const q = e.target.closest('[data-c]'); if (!q || box.inert) return; const c = +q.dataset.c, i = +q.dataset.i;
      if (!main || main.c === c) { if (main?.i === i) main = null; else { main = { c, i }; const g = c ? Object.keys(lie).find(k => lie[k] === i) : i; delete lie[g]; } }
      else { const g = c ? main.i : i, r = c ? i : main.i; for (const k in lie) if (lie[k] === r) delete lie[k]; lie[g] = r; main = null; }
      dessine(); maj();
    };
    const juste = i => droits(x.paires[i][1]) === droits(x.paires[lie[i]][1]);
    return { pret: () => Object.keys(lie).length === n, juge: () => A.every(juste), montre() { for (const i of A) { const ok = juste(i); el(0, i).classList.add(ok ? 'bon' : 'faux'); if (!ok) el(0, i).insertAdjacentHTML('beforeend', `<em class="rouge">${sec(x.paires[i][1], L)}</em>`); } } };
  },
  place(x, box, maj) {
    let pris = null; box.innerHTML = droite({ ...x.droite, touche: true, alt: 'Touche le bon endroit' });
    const prend = g => { if (!g || box.inert) return; pris = +g.dataset.v; for (const c of box.querySelectorAll('.cible')) c.classList.toggle('pris', c === g); maj(); };
    box.onclick = e => prend(e.target.closest('.cible')); box.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { const g = e.target.closest('.cible'); if (g) { prend(g); e.preventDefault(); } } };
    return { pret: () => pris !== null, juge: () => pris === x.bon, montre(ok) { box.querySelector(`[data-v="${x.bon}"]`).classList.add('bon'); if (!ok) box.querySelector(`[data-v="${pris}"]`).classList.add('faux'); } };
  },
};
/** Pose un exercice dans une boîte. maj est appelée à chaque changement de réponse. */
export function pose(x, box, maj, langue) {
  const L = x.langue || langue; box.innerHTML = `<div class="enonce">${x.ecoute ? `<button type="button" class="ecoute" data-ecoute>${SON}Écouter</button>` : ''}${paragraphes(x.q || 'Choisis la bonne réponse.', L)}${x.schema || ''}</div><div class="reponse"></div>`;
  const r = box.lastChild, t = TYPES[x.type](x, r, maj, L); if (r.clavier) box.clavier = r.clavier;
  return { ...t, fige(ok) { r.inert = true; t.montre(ok); if (ok) box.querySelector('.enonce').insertAdjacentHTML('beforeend', COCHE); } };
}
/** Vérifie qu'un exercice est bien écrit. Rend la liste des défauts. */
export function defauts(x) {
  const d = [], t = x?.type; if (!TYPES[t]) return [`type inconnu : ${t}`]; if (!x.explique) d.push('« explique » manque');
  if (t === 'choix') { if (!(x.choix?.length > 1) || !x.choix[x.bon]) d.push('choix : bonne réponse introuvable'); else if (new Set(x.choix.map(nu)).size !== x.choix.length) d.push('choix : deux réponses identiques'); }
  if (t === 'saisie') { if (x.bon == null || [x.bon].flat().some(b => (x.clavier || 'nombre') === 'nombre' && Number.isNaN(nombre(b)))) d.push('saisie : réponse illisible : ' + x.bon); if (!['nombre', 'texte', undefined].includes(x.clavier)) d.push('saisie : clavier inconnu'); }
  if (t === 'trous') { const g = [...(x.texte || '').matchAll(/\{([^{}]+)\}/g)].map(m => m[1].split('|')); if (!g.length || g.some(l => l.length < 2 || new Set(l).size !== l.length)) d.push('trous : il faut au moins deux propositions différentes par accolade'); }
  if (t === 'ordre' && !(x.bon?.length > 1)) d.push('ordre : il faut au moins deux morceaux');
  if (t === 'paires' && (!(x.paires?.length > 1) || x.paires.length > 6 || new Set(x.paires.map(p => nu(String(p[0])))).size !== x.paires.length)) d.push('paires : de deux à six, toutes différentes à gauche');
  if (t === 'place') { const { de, a, pas = 1 } = x.droite || {}; if (!(x.bon >= de && x.bon <= a) || Math.abs((x.bon - de) / pas - Math.round((x.bon - de) / pas)) > 1e-9) d.push('place : la réponse n’est pas une graduation'); if ((a - de) / pas > 14) d.push('place : trop de graduations pour un doigt'); }
  if (t === 'construire') d.push(...rejoue(x));
  if (t === 'touche') { const b = [x.bon].flat(); try { x.cibles.forEach(s => lis(s, x.figure.points)); (x.figure.traits || []).forEach(s => lis(s, x.figure.points)); } catch (e) { d.push('touche : ' + e.message); } if (!b.length || b.some(i => !x.cibles[i]) || b.length >= x.cibles.length) d.push('touche : bonne réponse introuvable'); }
  return d;
}
