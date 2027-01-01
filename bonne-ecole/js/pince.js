// Pince, le crabe qui apprend en même temps que l'élève. Chaque enfant a le sien, d'une couleur, avec les tenues gagnées en coquillages.
const COULEURS = [['#ff6a3d', '#d9431b'], ['#2f9bff', '#1670c9'], ['#9a5cf0', '#7236c4'], ['#22b573', '#128150'], ['#ff5c93', '#d13068'], ['#ffb01f', '#d98300']];
/** Les tenues, de la moins chère à la plus chère : id, nom, coquillages gagnés en tout pour l'avoir, dessin. */
export const TENUES = [
  { id: 'rien', nom: 'Au naturel', prix: 0, d: '' },
  { id: 'noeud', nom: 'Nœud papillon', prix: 40, d: '<path fill="#1f4fd8" d="M60 84 44 76V94ZM60 84 76 76V94Z"/><circle cx="60" cy="85" r="4.5" fill="#15379c"/>' },
  { id: 'lunettes', nom: 'Lunettes de soleil', prix: 120, d: '<path fill="#16212e" d="M33 11H57V18A11 11 0 0 1 35 18ZM63 11H87L85 18A11 11 0 0 1 63 18Z"/><path stroke="#16212e" stroke-width="4" d="M55 13H65"/><path stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7" d="M40 15l5 5M70 15l5 5"/>' },
  { id: 'casquette', nom: 'Casquette', prix: 250, d: '<path fill="#16a06a" d="M43 32A17 17 0 0 1 77 32Z"/><path fill="#0c7049" d="M40 31H92A4 4 0 0 1 92 37H44A4 4 0 0 1 40 31Z"/><circle cx="60" cy="16" r="3" fill="#0c7049"/>' },
  { id: 'paille', nom: 'Chapeau de paille', prix: 450, d: '<path fill="#f6c945" d="M43 32C43 12 77 12 77 32Z"/><ellipse cx="60" cy="33" rx="33" ry="6" fill="#f6c945"/><path fill="#d3303f" d="M43 26H77V32H43Z"/><path fill="none" stroke="#c48f14" stroke-width="1.5" d="M30 34H90M48 20H72"/>' },
  { id: 'pirate', nom: 'Bandana de pirate', prix: 700, d: '<path fill="#1b2a3c" d="M36 36C40 20 80 20 84 36C70 30 50 30 36 36ZM84 35l14-5-3 9 6 7-16-6Z"/><g fill="#fff"><circle cx="50" cy="29" r="2"/><circle cx="60" cy="27" r="2"/><circle cx="70" cy="29" r="2"/></g><path fill="#1b2a3c" d="M64 9H84V17A10 10 0 0 1 64 17Z"/>' },
  { id: 'diplome', nom: 'Toque de diplômé', prix: 1100, d: '<path fill="#24356b" d="M46 24H74V34C66 38 54 38 46 34Z"/><path fill="#182650" d="M60 10 96 22 60 34 24 22Z"/><path fill="none" stroke="#ffc61a" stroke-width="2.5" stroke-linecap="round" d="M60 22 90 26V38"/><circle cx="90" cy="40" r="4" fill="#ffc61a"/>' },
  { id: 'couronne', nom: 'Couronne', prix: 1800, d: '<path fill="#ffc61a" d="M42 34 38 8 50 20 60 4 70 20 82 8 78 34Z"/><path fill="#d98300" d="M42 29H78V35H42Z"/><circle cx="60" cy="20" r="3.5" fill="#e0355c"/>' },
];
const BOUCHES = {
  content: '<path fill="none" stroke="#3b1020" stroke-width="3.5" stroke-linecap="round" d="M50 62Q60 71 70 62"/>',
  joie: '<path fill="#3b1020" d="M46 59H74C74 76 46 76 46 59Z"/><path fill="#ff9aa8" d="M52 70Q60 64 68 70 60 75 52 70Z"/>',
  pense: '<path fill="none" stroke="#3b1020" stroke-width="3.5" stroke-linecap="round" d="M51 67Q57 61 62 65T71 63"/>',
  parle: '<ellipse class="bouche" cx="60" cy="65" rx="9" ry="7" fill="#3b1020"/>',
};
const oeil = (x, h) => `<path stroke="var(--a)" stroke-width="7" stroke-linecap="round" d="M${x} 36V20"/><circle cx="${x}" cy="15" r="11" fill="#fff" stroke="var(--b)" stroke-width="2"/>${h === 'joie' ? `<path fill="none" stroke="#16212e" stroke-width="4" stroke-linecap="round" d="M${x - 5} 17Q${x} 9 ${x + 5} 17"/>` : `<circle cx="${x + (h === 'pense' ? 3 : 0)}" cy="${h === 'pense' ? 11 : 16}" r="5.5" fill="#16212e"/><circle cx="${x + (h === 'pense' ? 5 : 2)}" cy="${h === 'pense' ? 9 : 14}" r="2" fill="#fff"/>`}`;
const bras = s => `<g${s < 0 ? '' : ' transform="translate(120) scale(-1 1)"'}><g class="bras"><path fill="none" stroke="var(--b)" stroke-width="7" stroke-linecap="round" d="M27 62Q8 60 11 44"/><path fill="var(--a)" d="M11 46A15 15 0 0 1 2 21L12 33 19 17A15 15 0 0 1 11 46Z"/></g></g>`;
/** humeur : content, joie, pense ou parle. */
export function pince({ couleur = 0, tenue = 'rien', humeur = 'content', classe = '' } = {}) {
  const [a, b] = COULEURS[couleur % 6] || COULEURS[0], t = TENUES.find(t => t.id === tenue) || TENUES[0];
  return `<svg class="pince ${humeur} ${classe}" style="--a:${a};--b:${b}" viewBox="-4 -6 128 108" aria-hidden="true"><g class="pattes" fill="none" stroke="var(--b)" stroke-width="6" stroke-linecap="round"><path d="M32 78 18 86 14 96M42 84 32 92 31 99M88 78 102 86 106 96M78 84 88 92 89 99"/></g>${bras(-1)}${bras(1)}${oeil(46, humeur)}${oeil(74, humeur)}<path fill="var(--b)" d="M18 60C18 38 38 30 60 30S102 38 102 60C102 82 82 92 60 92S18 82 18 60Z"/><path fill="var(--a)" d="M18 58C18 37 38 30 60 30S102 37 102 58C102 77 82 85 60 85S18 77 18 58Z"/><g fill="#fff" opacity=".22"><circle cx="34" cy="48" r="5"/><circle cx="44" cy="41" r="3"/></g><g fill="#ff3d5a" opacity=".35"><ellipse cx="36" cy="64" rx="6" ry="4"/><ellipse cx="84" cy="64" rx="6" ry="4"/></g>${BOUCHES[humeur] || BOUCHES.content}${t.d}</svg>`;
}
/** L'enfant : sa photo s'il en a mis une, sinon son crabe. */
export const visage = e => e.photo ? `<img class="photo" src="${e.photo}" alt="">` : pince({ couleur: e.couleur, tenue: e.tenue });
/** Un coquillage : la récompense de chaque étape. */
export const coquille = (gagne = true) => `<svg class="coq${gagne ? '' : ' vide'}" viewBox="0 0 32 32" aria-hidden="true"><path class="c1" d="M16 29 4 17A12.500 12.500 0 0 1 28 17Z"/><path class="c2" d="M16 28 8 10M16 28V5M16 28 24 10"/><path class="c1" d="M10 26H22V30H10Z"/></svg>`;
