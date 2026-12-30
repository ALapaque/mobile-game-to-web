// Tous les dessins, en SVG. Chaque mouton a une teinture, une tête et un accessoire : on le reconnaît d'un coup d'œil.
const ENCRE = '#231942';
const TETES = { creme: ['#ffe3c2', '#f2b99a'], noire: ['#3b3150', '#57496f'], brune: ['#9a6243', '#b98060'], rose: ['#ffc4bd', '#f49a98'] };
export const LOOKS = [
  { teinte: '#ef3e4a', tete: 'creme', a: 'cloche' }, { teinte: '#2f7de8', tete: 'noire', a: 'lunettes' }, { teinte: '#ffb800', tete: 'brune', a: 'fleur' }, { teinte: '#8d4fe0', tete: 'rose', a: 'noeud' },
  { teinte: '#12b3a0', tete: 'noire', a: 'beret' }, { teinte: '#ff7a1a', tete: 'creme', a: 'casque' }, { teinte: '#ff63a8', tete: 'brune', a: 'moustache' }, { teinte: '#94cf2a', tete: 'rose', a: 'epi' },
  { teinte: '#38bdf2', tete: 'creme', a: 'bonnet' }, { teinte: '#a3532b', tete: 'noire', a: 'fleur' }, { teinte: '#5a6b8c', tete: 'rose', a: 'lunettes' }, { teinte: '#c81e78', tete: 'creme', a: 'noeud' },
];
const look = k => LOOKS[k % LOOKS.length];
const rond = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const ACC = {
  cloche: () => `<g transform="translate(60 111)"><path d="M-7 5C-7-5 7-5 7 5L9 8H-9Z" fill="#ffd23f" stroke="#a8741a" stroke-width="1.500"/><circle cy="9.500" r="2.600" fill="#a8741a"/></g>`,
  lunettes: () => `<g fill="#ffffff30" stroke="#ffd23f" stroke-width="3.200"><circle cx="47" cy="60" r="12"/><circle cx="73" cy="60" r="12"/><path d="M57 57q3-3 6 0" fill="none"/></g>`,
  fleur: c => `<g transform="translate(86 32)">${[0, 72, 144, 216, 288].map(r => `<ellipse cy="-7.500" rx="5" ry="6.500" fill="#fff" stroke="#d9c7b0" transform="rotate(${r})"/>`).join('')}<circle r="4.800" fill="${c === '#ffb800' ? '#ef3e4a' : '#ffc928'}"/></g>`,
  noeud: () => `<g transform="translate(60 20)" fill="#ffd23f" stroke="#a8741a" stroke-width="1.500" stroke-linejoin="round"><path d="M0 0L-17-9V9ZM0 0L17-9V9Z"/><circle r="4.500"/></g>`,
  beret: () => `<path d="M28 32C22 14 50 6 70 10 92 13 96 28 88 32 70 26 46 27 28 32Z" fill="#ef3e4a"/><path d="M62 10l3-7" stroke="#ef3e4a" stroke-width="4" stroke-linecap="round"/>`,
  casque: () => `<path d="M28 60C24 8 96 8 92 60" fill="none" stroke="${ENCRE}" stroke-width="5.500"/><rect x="19" y="50" width="14" height="24" rx="7" fill="#2f7de8"/><rect x="87" y="50" width="14" height="24" rx="7" fill="#2f7de8"/>`,
  moustache: () => `<path d="M60 85C55 80 47 81 44 87 40 91 35 90 33 87 34 97 52 99 60 90 68 99 86 97 87 87 85 90 80 91 76 87 73 81 65 80 60 85Z" fill="${ENCRE}"/>`,
  epi: () => `<path d="M58 22C54 10 46 6 42 8M61 21C61 8 66 1 72 2M64 23C70 13 78 12 81 15" fill="none" stroke="#fff6e4" stroke-width="6" stroke-linecap="round"/>`,
  bonnet: c => `<path d="M30 38C30 6 90 6 90 38Z" fill="#ef3e4a"/><rect x="26" y="32" width="68" height="12" rx="6" fill="#fff"/><circle cx="60" cy="10" r="8" fill="#fff"/>`,
};
const yeux = (y = 60, clos) => clos ? `<path d="M40 ${y}q7 6 14 0M66 ${y}q7 6 14 0" fill="none" stroke="${ENCRE}" stroke-width="3" stroke-linecap="round"/>` :
  `<g class="yeux"><ellipse cx="47" cy="${y}" rx="8.500" ry="9.500" fill="#fff"/><ellipse cx="73" cy="${y}" rx="8.500" ry="9.500" fill="#fff"/><rect x="42.500" y="${y - 2.500}" width="10" height="6" rx="3" fill="${ENCRE}"/><rect x="67.500" y="${y - 2.500}" width="10" height="6" rx="3" fill="${ENCRE}"/></g>`;
// Têtes, dans un carré de 120
export function tete(k, { tondu = false } = {}) {
  const l = look(k), [c, d] = TETES[l.tete], bouche = l.tete === 'noire' ? '#ffb3b0' : '#b4505a';
  const laine = l.a === 'beret' || l.a === 'bonnet' ? '' : rond(41, 33, 12, l.teinte) + rond(79, 33, 12, l.teinte) + rond(60, 26, 16, l.teinte) + rond(50, 24, 5, '#ffffff40');
  return `<g class="tete"><g class="oreilles"><ellipse cx="22" cy="56" rx="19" ry="9.500" fill="${c}" transform="rotate(16 22 56)"/><ellipse cx="22" cy="57" rx="12" ry="5" fill="${d}" transform="rotate(16 22 57)"/><ellipse cx="98" cy="56" rx="19" ry="9.500" fill="${c}" transform="rotate(-16 98 56)"/><ellipse cx="98" cy="57" rx="12" ry="5" fill="${d}" transform="rotate(-16 98 57)"/></g>
<path d="M32 50C31 24 89 24 88 50L82 86C79 107 41 107 38 86Z" fill="${c}"/><ellipse cx="60" cy="88" rx="19" ry="13" fill="${d}" opacity=".55"/>
${yeux(60, tondu)}${tondu ? `<circle cx="38" cy="73" r="6" fill="#ff7d86" opacity=".7"/><circle cx="82" cy="73" r="6" fill="#ff7d86" opacity=".7"/>` : ''}<path d="M54 82L60 87 66 82M60 87V92M60 92Q54 97 50 93M60 92Q66 97 70 93" fill="none" stroke="${bouche}" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>
${laine}${ACC[l.a](l.teinte)}</g>`;
}
export const teteLoup = `<g class="tete"><path d="M22 6L52 30 24 58ZM98 6L68 30 96 58Z" fill="#59607c"/><path d="M29 20L43 33 30 46ZM91 20L77 33 90 46Z" fill="#f29aa0"/>
<path d="M60 22C36 22 22 40 22 58L6 72 24 74 18 88 38 88C44 104 52 112 60 112S76 104 82 88L102 88 96 74 114 72 98 58C98 40 84 22 60 22Z" fill="#79819f"/><path d="M60 60C46 60 34 74 38 86 44 104 52 112 60 112S76 104 82 86C86 74 74 60 60 60Z" fill="#e9ebf3"/>
<path d="M60 24L66 44 60 54 54 44Z" fill="#59607c"/><g class="yeux"><path d="M32 50L54 58C52 68 36 68 32 50ZM88 50L66 58C68 68 84 68 88 50Z" fill="#ffd23f"/><circle cx="45" cy="59" r="3.400" fill="${ENCRE}"/><circle cx="75" cy="59" r="3.400" fill="${ENCRE}"/></g>
<path d="M50 70Q60 64 70 70 68 80 60 81 52 80 50 70Z" fill="${ENCRE}"/><path d="M40 86Q60 98 80 86 76 104 60 105 44 104 40 86Z" fill="#8c1f35"/><path d="M44 88.500L49 98 53 91ZM76 88.500L71 98 67 91ZM56 92L60 98 64 92Z" fill="#fff"/></g>`;
export const teteRenard = `<g class="tete"><path d="M14 4L52 32 22 60ZM106 4L68 32 98 60Z" fill="#f07a26"/><path d="M14 4L31 16.500 18 30ZM106 4L89 16.500 102 30Z" fill="${ENCRE}"/><path d="M26 25L42 36 28 48ZM94 25L78 36 92 48Z" fill="#ffd9b8"/>
<path d="M60 26C36 26 20 44 14 66 28 72 42 84 60 112 78 84 92 72 106 66 100 44 84 26 60 26Z" fill="#f07a26"/><path d="M14 66C30 62 48 66 60 84 72 66 90 62 106 66 92 72 78 84 60 112 42 84 28 72 14 66Z" fill="#fff4e4"/>
<g class="yeux"><path d="M33 56Q44 50 53 62 42 68 33 56ZM87 56Q76 50 67 62 78 68 87 56Z" fill="#fff"/><circle cx="45" cy="59" r="4.200" fill="#2f8f4e"/><circle cx="75" cy="59" r="4.200" fill="#2f8f4e"/><path d="M31 55Q44 47 54 61M89 55Q76 47 66 61" fill="none" stroke="${ENCRE}" stroke-width="3.200" stroke-linecap="round"/></g>
<path d="M52 98Q60 92 68 98 66 108 60 111 54 108 52 98Z" fill="${ENCRE}"/><path d="M60 92C68 96 78 90 80 82" fill="none" stroke="${ENCRE}" stroke-width="2.600" stroke-linecap="round"/></g>`;
export const teteRole = (role, k) => `<svg viewBox="0 0 120 120" aria-hidden="true">${role === 'loup' ? teteLoup : role === 'renard' ? teteRenard : tete(k)}</svg>`;

// Mouton debout, pour les listes et le pré
const NUAGE = [[60, 26, 20], [36, 34, 19], [84, 34, 19], [22, 56, 19], [98, 56, 19], [26, 80, 19], [94, 80, 19], [46, 92, 19], [74, 92, 19]];
export const mouton = (k, queue = '') => `<svg class="mouton" viewBox="-6 -8 132 142" overflow="visible" aria-hidden="true">${queue === 'loup' ? '<g class="queue"><path d="M92 90C124 98 138 66 128 30 156 58 158 116 98 118Z" fill="#79819f"/><path d="M128 30C142 44 149 62 148 78L132 68C133 55 132 42 128 30Z" fill="#e9ebf3"/></g>' : ''}
<g fill="${TETES[look(k).tete][0]}"><rect x="34" y="96" width="13" height="34" rx="5"/><rect x="73" y="96" width="13" height="34" rx="5"/></g><g fill="${ENCRE}"><rect x="33" y="123" width="15" height="10" rx="4"/><rect x="72" y="123" width="15" height="10" rx="4"/></g>
<g fill="#e3d3bb">${NUAGE.map(([x, y, r]) => `<circle cx="${x}" cy="${y + 4}" r="${r}"/>`).join('')}</g><g fill="#fff6e4">${NUAGE.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}<circle cx="60" cy="60" r="36"/></g>
<g fill="none" stroke="#e3d3bb" stroke-width="3" stroke-linecap="round"><path d="M14 58q5-8 11-2M95 82q6-7 11 0M20 82q5-7 11 0M96 48q5-7 10 0"/></g><g transform="translate(15 19) scale(.75)">${tete(k)}</g></svg>`;

// Corps du grand mouton, sous sa toison (360 × 420)
export const corps = k => { const [c] = TETES[look(k).tete]; return `<svg viewBox="0 0 360 420" aria-hidden="true"><g fill="${c}"><rect x="104" y="340" width="34" height="70" rx="12"/><rect x="222" y="340" width="34" height="70" rx="12"/></g><g fill="${ENCRE}"><rect x="101" y="392" width="40" height="24" rx="9"/><rect x="219" y="392" width="40" height="24" rx="9"/></g><rect x="34" y="136" width="292" height="238" rx="112" fill="#f6dfc0"/><path d="M80 330q20 14 40 10M250 336q20-2 34-16M66 220q-4 20 2 40M296 214q6 20 0 42" stroke="#e2c39c" stroke-width="5" stroke-linecap="round" fill="none"/></svg>`; };
// Ce que la laine cachait (360 × 420)
export function devoile(role, k) {
  const pieds = (c, s) => `<path d="M128 300L120 378M232 300L240 378" stroke="${c}" stroke-width="36" stroke-linecap="round"/><path d="M94 404Q96 382 120 384 142 386 142 404ZM218 404Q218 386 240 384 264 382 266 404Z" fill="${s}"/>`;
  if (role === 'loup') return `<svg viewBox="0 0 360 420" aria-hidden="true"><path class="queue" d="M250 330C330 350 356 280 326 216 366 262 366 380 262 376Z" fill="#79819f"/>${pieds('#69718f', '#59607c')}<path d="M92 200C84 130 276 130 268 200L280 320C284 376 76 376 80 320Z" fill="#79819f"/><path d="M130 210C130 180 230 180 230 210L236 318C236 352 124 352 124 318Z" fill="#e9ebf3"/>
<path class="bras" d="M96 206C40 200 26 150 44 112" stroke="#79819f" stroke-width="34" stroke-linecap="round" fill="none"/><path class="bras b2" d="M264 206C320 200 334 150 316 112" stroke="#79819f" stroke-width="34" stroke-linecap="round" fill="none"/><path d="M28 104L22 80 38 94 46 74 54 94 68 84 62 108ZM332 104L338 80 322 94 314 74 306 94 292 84 298 108Z" fill="#e9ebf3"/><g transform="translate(75 -2) scale(1.750)">${teteLoup}</g></svg>`;
  if (role === 'renard') return `<svg viewBox="0 0 360 420" aria-hidden="true"><path class="queue" d="M240 340C320 372 366 300 330 196 300 214 270 270 246 300Z" fill="#f07a26"/><path class="queue" d="M330 196C346 236 348 266 340 292L306 250C312 230 320 210 330 196Z" fill="#fff4e4"/>${pieds('#f07a26', ENCRE)}<path d="M108 210C104 150 256 150 252 210L262 322C264 370 96 370 98 322Z" fill="#f07a26"/><path d="M142 214C142 190 218 190 218 214L222 316C222 346 138 346 138 316Z" fill="#fff4e4"/>
<path d="M112 220C70 236 76 290 122 282M248 220C290 236 284 290 238 282" stroke="#f07a26" stroke-width="28" stroke-linecap="round" fill="none"/><circle cx="124" cy="282" r="16" fill="${ENCRE}"/><circle cx="236" cy="282" r="16" fill="${ENCRE}"/><g transform="translate(75 -2) scale(1.750)">${teteRenard}</g></svg>`;
  return `<svg viewBox="0 0 360 420" aria-hidden="true">${pieds('#ffb9b0', ENCRE)}<path d="M100 214C94 146 266 146 260 214L270 316C274 372 86 372 90 316Z" fill="#ffc9c0"/><path d="M128 330q14 10 30 8M206 336q16 0 26-10" stroke="#f0958f" stroke-width="5" stroke-linecap="round" fill="none"/><g fill="#fff6e4"><circle cx="122" cy="236" r="9"/><circle cx="133" cy="244" r="7"/><circle cx="238" cy="222" r="8"/><circle cx="246" cy="231" r="6"/></g>
<path d="M104 226C96 300 130 316 166 306M256 226C264 300 230 316 194 306" stroke="#ffb9b0" stroke-width="26" stroke-linecap="round" fill="none"/><g fill="${ENCRE}"><rect x="156" y="292" width="24" height="26" rx="8"/><rect x="180" y="292" width="24" height="26" rx="8"/></g><g transform="translate(75 -2) scale(1.750)">${tete(k, { tondu: true })}</g></svg>`;
}
export const ciseaux = `<svg viewBox="0 0 90 110" aria-hidden="true"><g class="l1"><path d="M40 62L22 6C16 16 20 44 34 66Z" fill="#dfe6f0" stroke="${ENCRE}" stroke-width="3" stroke-linejoin="round"/></g><g class="l2"><path d="M46 62L64 6C70 16 66 44 52 66Z" fill="#c3cddd" stroke="${ENCRE}" stroke-width="3" stroke-linejoin="round"/></g><path d="M34 62C22 84 28 106 43 106S64 84 52 62" fill="none" stroke="#ef3e4a" stroke-width="9" stroke-linecap="round"/></svg>`;

// Mèches de laine du grand mouton : positions et tailles, en unités du dessin
export function meches(k) {
  const l = [], t = look(k).teinte;
  for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) {
    const px = 38 + x * 47.500 + (y % 2 ? 23 : 0), py = 146 + y * 41, dx = (px - 180) / 150, dy = (py - 250) / 122; if (dx ** 4 + dy ** 4 > 1.250) continue;
    const cote = Math.hypot(px - 180, py - 252); l.push({ x: px, y: py, r: 39 + (x * 7 + y * 5) % 9, a: (x * 67 + y * 41) % 360, teinte: cote < 52 ? t : null });
  }
  return l;
}
