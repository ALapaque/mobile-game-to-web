// Sans réseau, l'accueil grise les jeux qu'on ne peut pas ouvrir et le signale par un nuage barré.
// Un jeu s'ouvre hors ligne dès que sw.js a fini de tout garder sur le téléphone. S'il lui faut quand même du réseau, son lien porte
// data-reseau : vide, il est toujours grisé hors ligne ; avec un texte (« Contre les bots seulement »), il reste jouable et ce texte s'affiche.
const NUAGE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.300 6.200A6 6 0 0 1 18 10.200 4.300 4.300 0 0 1 20.600 17M16.500 18.500H7A4.800 4.800 0 0 1 6 9M3.500 3l17 18"/></svg>';
const posters = [...document.querySelectorAll('main a')];
for (const a of posters) {
  const s = document.createElement('span'); s.className = 'reseau'; s.innerHTML = NUAGE; s.append(a.dataset.reseau || 'Indisponible hors ligne');
  a.querySelector('[data-go]').before(s);
}

async function kept(a) {
  try { return !!(await navigator.serviceWorker.getRegistration())?.active && !!await caches.match(new URL(a.href)); } catch { return false; }
}
async function look() {
  const states = await Promise.all(posters.map(async a => navigator.onLine ? '' : a.dataset.reseau === '' || !await kept(a) ? 'absent' : a.dataset.reseau ? 'reduit' : ''));
  posters.forEach((a, i) => {
    a.classList.toggle('absent', states[i] === 'absent'); a.classList.toggle('reduit', states[i] === 'reduit');
    if (states[i] === 'absent') a.ariaDisabled = 'true'; else a.removeAttribute('aria-disabled');
  });
}
// Avant les autres écouteurs : un jeu grisé ne s'ouvre pas et n'entre pas dans « Reprendre »
document.addEventListener('click', e => {
  const a = e.target.closest?.('main a.absent'); if (!a) return;
  e.preventDefault(); e.stopImmediatePropagation();
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) a.querySelector('.reseau').animate({ transform: ['none', 'translateX(-7px)', 'translateX(6px)', 'translateX(-3px)', 'none'] }, 320);
}, true);
for (const t of ['online', 'offline', 'pageshow']) addEventListener(t, look);
navigator.serviceWorker?.addEventListener('controllerchange', look);
look();
