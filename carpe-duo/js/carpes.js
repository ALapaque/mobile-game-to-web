// Les carpes de l'étang. `at` : niveau terminé qui la fait venir (0 : là dès le début).
export const KOIS = [
  { at: 0, name: 'Kohaku', text: 'Blanche à taches rouges, la plus célèbre.', base: '#fbf6ec', spots: [['#e2432a', 4, 30]], seed: 4 },
  { at: 1, name: 'Ogon', text: 'Dorée de la tête à la queue.', base: '#f3b63a', net: '#d08a1c', shine: 1, seed: 2 },
  { at: 2, name: 'Tancho', text: 'Toute blanche, un soleil rouge sur la tête.', base: '#fdfaf3', crown: '#dc3423', seed: 3 },
  { at: 4, name: 'Sanke', text: 'Blanche et rouge, piquée de noir.', base: '#fbf6ec', spots: [['#e2432a', 3, 29], ['#1d2126', 5, 10]], seed: 9 },
  { at: 6, name: 'Asagi', text: 'Bleue sur le dos, orange sur les flancs.', base: '#7f9fbd', net: '#3d5f85', side: '#ea7434', head: '#dce6ec', seed: 5 },
  { at: 9, name: 'Shiro Utsuri', text: 'Noire et blanche, comme peinte à l’encre.', base: '#f7f5ef', spots: [['#1b1e24', 5, 27]], seed: 12 },
  { at: 12, name: 'Kujaku', text: 'Son nom veut dire « paon ».', base: '#f4efe4', net: '#5b6068', spots: [['#ef7a2b', 4, 28]], shine: 1, seed: 7 },
  { at: 15, name: 'Chagoi', text: 'Couleur de thé, et très gourmande.', base: '#a8763f', net: '#6f4a24', seed: 8 },
  { at: 18, name: 'Showa', text: 'Noire, rouge et blanche.', base: '#1d2026', spots: [['#f7f3ea', 3, 23], ['#e03f27', 4, 25]], seed: 21 },
  { at: 22, name: 'Shusui', text: 'Une ligne d’écailles bleues sur le dos.', base: '#bcd3e0', ridge: '#2f5580', side: '#f08a3c', seed: 10 },
  { at: 26, name: 'Hi Utsuri', text: 'Rouge braise et noir charbon.', base: '#e5502a', spots: [['#1b1c21', 5, 24]], seed: 15 },
  { at: 30, name: 'Purachina', text: 'Blanche et brillante comme le platine.', base: '#eef3f5', net: '#c0cdd4', shine: 1, seed: 11 },
  { at: 35, name: 'Goshiki', text: 'Son nom veut dire « cinq couleurs ».', base: '#d9dde0', net: '#3a4a60', spots: [['#cf3226', 4, 29]], seed: 18 },
  { at: 40, name: 'Ki Utsuri', text: 'Jaune et noire, l’une des plus rares.', base: '#f6d04a', spots: [['#1b1c21', 5, 25]], seed: 25 },
  { at: 50, name: 'Kumonryu', text: 'Le dragon : ses taches changent avec les saisons.', base: '#22262d', spots: [['#eef1f2', 5, 24]], seed: 31 },
  { at: 60, name: 'Karasugoi', text: 'Noire comme un corbeau, l’ombre de l’étang.', base: '#23262b', net: '#0f1114', shine: 1, seed: 14 },
];
export const mine = level => KOIS.map((k, i) => i).filter(i => KOIS[i].at < level);

// Vue de dessus, tête à droite, dans un cadre de 512 × 224
export const CW = 512, CH = 224;
const half = t => 47 * Math.pow(Math.sin(Math.PI * Math.min(1, .07 + t * .93) ** .62), .8) * (t < .86 ? 1 : 1 - (t - .86) * 1.1) * Math.sqrt(1 - Math.pow(1 - Math.min(1, t / .13), 2)) + 5 * (1 - t) * Math.min(1, t * 20);   // t : 0 nez, 1 queue
const bx = t => 494 - t * 366;
export function drawKoi(g, k, r) {
  const ray = (n, f) => { g.lineWidth = 1.6; for (let i = 0; i < n; i++) f(i / (n - 1)); }, my = CH / 2, line = (a, b, cx, cy, d, e) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(cx, cy, d, e); g.stroke(); };
  g.save(); g.lineCap = 'round'; const fin = k.spots && k.base !== '#1d2026' ? k.base : k.side || k.base;
  // nageoires
  g.globalAlpha = .82; g.fillStyle = fin; g.strokeStyle = '#00000030';
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(392, my + s * 34); g.bezierCurveTo(390, my + s * 80, 350, my + s * 108, 306, my + s * 100); g.bezierCurveTo(300, my + s * 74, 330, my + s * 48, 356, my + s * 38); g.fill();
    ray(7, t => line(376, my + s * 38, 360 - t * 24, my + s * (74 - t * 8), 350 - t * 40, my + s * (103 - t * 20)));
    g.beginPath(); g.moveTo(252, my + s * 26); g.bezierCurveTo(246, my + s * 56, 222, my + s * 70, 196, my + s * 64); g.bezierCurveTo(200, my + s * 44, 216, my + s * 32, 230, my + s * 25); g.fill();
    ray(5, t => line(243, my + s * 27, 232 - t * 8, my + s * (50 - t * 8), 220 - t * 20, my + s * (65 - t * 8)));
    g.beginPath(); g.moveTo(150, my + s * 2); g.bezierCurveTo(104, my + s * 14, 64, my + s * 66, 10, my + s * 62); g.bezierCurveTo(34, my + s * 38, 50, my + s * 16, 62, my); g.lineTo(150, my - s * 4); g.fill();
    ray(7, t => line(134, my + s * 3, 90, my + s * (24 - t * 18), 24 + t * 30, my + s * (58 - t * 50)));
  }
  // corps
  g.globalAlpha = 1; g.beginPath(); for (let i = 0; i <= 100; i++) g.lineTo(bx(i / 100), my - half(i / 100)); for (let i = 100; i >= 0; i--) g.lineTo(bx(i / 100), my + half(i / 100)); g.closePath(); g.fillStyle = k.base; g.fill(); g.clip();
  if (k.side) for (const s of [-1, 1]) { g.fillStyle = k.side; g.beginPath(); g.ellipse(270, my + s * 52, 150, 24, 0, 0, 7); g.fill(); }
  for (const [color, n, size] of k.spots || []) for (let i = 0; i < n; i++) {
    const x = 478 - (i + .25 + r() * .5) * (330 / n), y = my + (r() - .5) * 46; g.fillStyle = color; g.beginPath();
    const a0 = r() * 6; for (let a = 0; a <= 24; a++) { const w = a / 24 * Math.PI * 2, q = size * (1 + .22 * Math.sin(w * 3 + a0) + .14 * Math.sin(w * 5 + a0 * 2)); g.lineTo(x + Math.cos(w) * q * 1.25, y + Math.sin(w) * q); } g.fill();
  }
  if (k.head) { g.fillStyle = k.head; g.beginPath(); g.ellipse(462, my, 44, 40, 0, 0, 7); g.fill(); }
  if (k.crown) { g.fillStyle = k.crown; g.beginPath(); g.ellipse(446, my, 23, 21, 0, 0, 7); g.fill(); }
  // écailles
  g.strokeStyle = k.net || '#000'; g.globalAlpha = k.net ? .75 : .1; g.lineWidth = k.net ? 2.6 : 2;
  for (let x = 408, j = 0; x > 130; x -= 11, j++) for (let y = -60 + (j % 2) * 7; y <= 60; y += 14) { g.beginPath(); g.arc(x, my + y, 7.6, 1.9, 4.4); g.stroke(); }
  if (k.ridge) { g.globalAlpha = 1; g.fillStyle = k.ridge; for (let x = 400; x > 140; x -= 15) for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x, my + s * 7, 9, 6, 0, 0, 7); g.fill(); } }
  // volume
  g.globalAlpha = 1; let s = g.createLinearGradient(0, my - 48, 0, my + 48); const dark = 'rgba(8,30,40,'; s.addColorStop(0, dark + '.5)'); s.addColorStop(.28, dark + '.05)'); s.addColorStop(.45, `rgba(255,255,255,${k.shine ? .5 : .26})`); s.addColorStop(.6, 'rgba(255,255,255,0)'); s.addColorStop(1, dark + '.5)'); g.fillStyle = s; g.fillRect(0, 0, CW, CH);
  g.strokeStyle = dark + '.28)'; g.lineWidth = 3; for (const q of [-1, 1]) line(424, my + q * 46, 408, my + q * 24, 420, my + q * 8);
  g.restore(); g.save(); g.lineCap = 'round';
  // dorsale, yeux, barbillons
  g.globalAlpha = .9; g.fillStyle = fin; g.beginPath(); g.moveTo(352, my); g.quadraticCurveTo(280, my - 13, 196, my + 5); g.quadraticCurveTo(270, my + 7, 352, my); g.fill(); g.strokeStyle = '#00000038'; g.lineWidth = 2; line(352, my, 280, my + 5, 196, my + 5);
  g.globalAlpha = 1; for (const q of [-1, 1]) { g.fillStyle = '#11181c'; g.beginPath(); g.arc(462, my + q * 27, 6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(464, my + q * 27 - 2, 1.900, 0, 7); g.fill(); g.strokeStyle = fin; g.lineWidth = 3; line(488, my + q * 12, 502, my + q * 16, 505, my + q * 25); }
  g.restore();
}
