// Remettre les scores à zéro, pour les jeux entre amis qui les gardent d'une partie à l'autre.
// Tout bouton [data-raz] de la page remet à zéro. Un toucher de trop se rattrape : le bouton propose ensuite d'annuler,
// jusqu'à ce que quelqu'un marque de nouveau. Les totaux affichés portent data-total.
/** joueurs() rend la liste, cle est le nom du score, zero le contenu d'un total remis à zéro. */
export function scores({ joueurs, cle = 'pts', nom = 'scores', zero = '0', persist, son }) {
  const avant = new WeakMap(), totaux = new WeakMap(), TITRE = nom[0].toUpperCase() + nom.slice(1);
  const etat = () => joueurs().some(j => j[cle]) ? 'plein' : joueurs().some(j => avant.get(j)) ? 'vide' : '';
  const texte = (e, long) => e === 'vide' ? long ? 'Annuler la remise à zéro' : 'Annuler' : long ? `Remettre les ${nom} à zéro` : `${TITRE} à zéro`;
  const peindre = () => { const e = etat(); document.querySelectorAll('[data-raz]').forEach(b => { b.hidden = !e; if (e) b.textContent = texte(e, b.dataset.raz === 'long'); }); };
  document.addEventListener('click', ev => {
    if (!ev.target.closest?.('[data-raz]')) return; const e = etat(), t = document.querySelectorAll('[data-total]'); if (!e) return;
    if (e === 'plein') { joueurs().forEach(j => { avant.set(j, j[cle]); j[cle] = 0; }); t.forEach(x => { totaux.set(x, x.innerHTML); x.innerHTML = zero; }); }
    else { joueurs().forEach(j => { j[cle] = avant.get(j) || 0; avant.delete(j); }); t.forEach(x => { if (totaux.has(x)) x.innerHTML = totaux.get(x); }); }
    persist(); son?.(); peindre();
  });
  /** Le bouton à mettre dans un écran. long : la phrase entière. */
  const bouton = long => { const e = etat(); return `<button class="lien" data-raz="${long ? 'long' : ''}" ${e ? '' : 'hidden'}>${texte(e, long)}</button>`; };
  return { bouton, peindre };
}
