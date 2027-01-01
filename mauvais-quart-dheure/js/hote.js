// Fait venir Monsieur Malemort : en 3D, ou en deux images si le téléphone ne sait pas l'afficher ou n'arrive pas à suivre.
const IMAGES = ['calme', 'crie'].map(n => new URL(`../modele/${n}.webp`, import.meta.url).href);
function plat(boite) {
  boite.innerHTML = IMAGES.map(s => `<img src="${s}" alt="">`).join(''); const [, crie] = boite.children; let z = 1, l = 1, t = 0, v = .28;
  const pose = (vite) => { boite.style.setProperty('--d', (vite ? 0 : t) + 's'); boite.style.setProperty('--z', z); boite.style.setProperty('--l', l); boite.style.setProperty('--v', v); };
  pose(true);
  return {
    plat: true, marche() { }, arrete() { }, taille() { }, heure() { }, regarde() { }, cadre(c) { v = c > .3 ? .36 : .5; pose(true); }, tremble() { },
    bouche: b => { crie.style.opacity = Math.min(1, b * 1.3); }, lumiere: (x, vite) => { l = x; t = .6; pose(vite); }, approche: x => { z = x; t = 2; pose(); },
    surgit: (fort = 1) => { z = fort > 1 ? 2.3 : .5; l = 0; pose(true); void boite.offsetWidth; z = 1; l = 1; t = .35; pose(); },
  };
}
export async function hote(boite, calme) {
  let h; const force = /[?&]3d\b/.test(location.search);
  try {
    const c = document.createElement('canvas'); boite.replaceChildren(c); const { ouvre } = await import('./malemort.js'); h = await ouvre(c, { calme, force });
  } catch { return plat(boite); }
  const moi = { ...h };
  // Trop lent même en petit : on passe aux images, sans prévenir
  h.lent(() => { h.arrete(); Object.assign(moi, plat(boite)); });
  addEventListener('resize', () => moi.taille());
  return moi;
}
