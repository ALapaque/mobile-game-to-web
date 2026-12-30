// Dessins façon image d'Épinal : un trait d'encre, et la couleur posée au pochoir, un peu à côté.
export const INK = '#241c33', PAPIER = '#fbf0d9', ROUGE = '#d93a2b', BLEU = '#2f66b0', JAUNE = '#f3b92b', VERT = '#5b9a4b', ROSE = '#f0a596', BRUN = '#a5623a';
/** Un crayon posé sur un contexte. d : tracé SVG. */
export function crayon(g, encre = INK, dx = 1.8) {
  g.lineJoin = g.lineCap = 'round';
  const p = (d, fill, lw = 3) => { const q = typeof d === 'string' ? new Path2D(d) : d; if (fill) { g.fillStyle = PAPIER; g.fill(q); g.save(); g.translate(dx, dx); g.fillStyle = fill; g.fill(q); g.restore(); } if (lw) { g.strokeStyle = encre; g.lineWidth = lw; g.stroke(q); } return q; };
  const rond = (x, y, a, b = a) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`;
  return Object.assign(p, {
    c: (x, y, r, fill, lw) => p(rond(x, y, r), fill, lw), e: (x, y, a, b, fill, lw) => p(rond(x, y, a, b), fill, lw), r: (x, y, w, h, fill, lw) => p(`M${x} ${y}h${w}v${h}h${-w}Z`, fill, lw), l: (d, lw = 2.5) => p(d, null, lw),
    plein: (d, c) => { g.fillStyle = c; g.fill(new Path2D(d)); }, point: (x, y, r, c = encre) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); },
    // Hachures de graveur, à droite de x0, dans la forme d
    hache: (d, x0, x1, y0, y1, pas = 7, lw = 1.5) => { g.save(); g.clip(new Path2D(d)); g.beginPath(); for (let y = y0 - (x1 - x0); y < y1; y += pas) { g.moveTo(x0, y + (x1 - x0)); g.lineTo(x1, y); } g.strokeStyle = encre; g.lineWidth = lw; g.stroke(); g.restore(); }, rond,
  });
}
/* ---------- les fromages ---------- repère : 100 × 100, corps centré en 50,50, rayon 40 */
const yeux = (p, x, y, e, humeur, s = 1) => {
  for (const k of [-1, 1]) {
    const X = x + k * e;
    if (humeur === 'ko') { p.l(`M${X - 6 * s} ${y - 6 * s}l${12 * s} ${12 * s}M${X + 6 * s} ${y - 6 * s}l${-12 * s} ${12 * s}`, 3.4); continue; }
    if (humeur === 'cligne') { p.l(`M${X - 7 * s} ${y}q${7 * s} ${5 * s} ${14 * s} 0`, 3); continue; }
    const g = humeur === 'peur' ? 1.2 : 1; p.e(X, y, 8 * s * g, 9.5 * s * g, '#fff', 2.6); p.point(X + 2.4 * s, y + (humeur === 'peur' ? 0 : 1), (humeur === 'peur' ? 2.8 : 4.2) * s);
  }
};
const sourcils = (p, x, y, e, w = 11) => p.l(`M${x - e - w * .7} ${y - 5}L${x - e + w * .6} ${y}M${x + e + w * .7} ${y - 5}L${x + e - w * .6} ${y}`, 4.5);
const FROMAGES = {
  camembert(p, h) {
    const d = p.rond(50, 50, 40); p(d, '#fff6df'); p.hache(d, 66, 100, 0, 110, 7, 1.3); p('M13 66Q30 72 50 71T88 64A40 40 0 0 1 72 83Q71 97 65 97Q59 97 59 88A40 40 0 0 1 36 88Q35 93 31 92Q27 91 27 83A40 40 0 0 1 13 66Z', '#ffd35e', 2.6); p.l('M17 48q5 3 4 9M80 44q-3 5 1 9', 2);
    yeux(p, 50, 45, 13, h); if (h !== 'ko') p.l('M30 32q7-4 13 0M57 28q8-3 13 3', 3.6); p(h === 'vole' ? 'M41 58q9 13 18 0z' : 'M41 59q9 7 18-1', h === 'vole' ? '#7c2432' : null);
    p('M14 32C10 6 40-6 62 4C78 10 82 0 88 10C92 18 82 24 76 20C78 26 80 28 82 31C60 20 34 20 14 32Z', ROUGE); p.c(30, 13, 5.5, BLEU, 2.2); p.point(30.5, 13.5, 2, PAPIER);
  },
  chevre(p, h) {
    p('M30 20C22 4 8 2 2 10C12 10 14 20 22 28Z', '#c9b28a', 2.6); p('M70 20C78 4 92 2 98 10C88 10 86 20 78 28Z', '#c9b28a', 2.6);
    const d = p.rond(50, 50, 40); p(d, '#9fa6b5'); p.hache(d, 68, 100, 0, 110, 6, 1.4); p.c(50, 52, 31, '#fffaf0', 2.4); for (const [x, y] of [[16, 40], [22, 70], [80, 74], [84, 44], [50, 15]]) p.point(x, y, 2);
    yeux(p, 50, 46, 12, h); p.l('M45 60q5 4 10 0'); p('M42 74Q50 80 58 74Q57 92 50 100Q43 92 42 74Z', '#e9dcc4', 2.4);
  },
  brie(p, h) {
    const d = 'M4 62L82 14Q96 20 97 38L97 78Q56 96 8 82Z'; p(d, '#ffe08a'); p('M4 62L82 14Q96 20 97 38Q50 46 6 70Z', '#fff6df', 2.6); p.hache(d, 74, 100, 20, 100, 6, 1.3); p.c(80, 74, 4.5, '#f0b93f', 2); p.c(26, 80, 3.4, '#f0b93f', 2);
    yeux(p, 54, 62, 11, h, .95); sourcils(p, 54, 50, 11); p.l('M46 77q8 5 16-1'); p('M22 48L82 11Q92 14 97 30L98 40Q58 40 22 60Z', BLEU, 2.6); p('M96 32L112 24L108 38L114 46L98 40Z', BLEU, 2.6); for (const [x, y] of [[50, 40], [68, 30], [84, 28]]) p.point(x, y, 3, PAPIER);
  },
  bleu(p, h) {
    const d = p.rond(50, 50, 40); p(d, '#eef0d8'); for (const [x, y, r] of [[22, 40, 8], [30, 74, 9], [74, 72, 10], [80, 38, 6], [54, 86, 5], [62, 20, 6]]) p(p.rond(x, y, r, r * .75), '#4a78b5', 1.8); p.hache(d, 70, 100, 0, 110, 6, 1.4);
    yeux(p, 48, 44, 13, h); sourcils(p, 48, 31, 13, 13); p('M48 58Q34 50 22 62Q18 66 16 60Q18 74 34 70Q44 68 48 62Q52 68 62 70Q78 74 80 60Q78 66 74 62Q62 50 48 58Z', INK, 1);
    p.l('M50 11Q52-4 66 0', 4); p('M66-8l3 6 7-1-4 6 4 6-7-1-3 6-3-6-7 1 4-6-4-6 7 1z', JAUNE, 2.2);
  },
  meule(p, h) {
    const d = p.rond(50, 50, 42); p(d, '#e39a35'); p.c(50, 50, 33, '#ffc64f', 2.6); p.hache(d, 68, 100, 0, 110, 6, 1.4); for (let i = 0; i < 12; i++) { const a = i * .5236; p.point(50 + Math.cos(a) * 37.5, 50 + Math.sin(a) * 37.5, 1.8); }
    yeux(p, 50, 45, 11, h, .9); p('M30 33Q40 30 48 38L46 42Q38 36 29 39ZM70 33Q60 30 52 38L54 42Q62 36 71 39Z', INK, 1); p.l('M38 64Q50 56 62 64', 3.6); p.l('M22 58q4 2 4 7M74 58q4 3 3 7', 2);
  },
};
/* ---------- les rats ---------- */
const oreille = (p, x, y, r) => { p.c(x, y, r, '#8d8698'); p.c(x, y + 1, r * .55, ROSE, 1.8); };
const museau = (p, x, y, h) => {
  p.l(`M${x - 14} ${y - 2}l-22-5M${x - 14} ${y + 3}l-21 4M${x + 14} ${y - 2}l22-5M${x + 14} ${y + 3}l21 4`, 1.8); p.e(x, y + 1, 15, 11, '#d9d2dc', 2.4);
  if (h === 'peur') p.e(x, y + 16, 7, 8, '#7c2432', 2.4); else { p.r(x - 5, y + 10, 5, 9, '#fff', 2); p.r(x, y + 10, 5, 9, '#fff', 2); } p.e(x, y - 5, 6, 4.5, '#e2667a', 2);
};
const RATS = {
  rat(p, h) {
    p.l('M84 76Q108 84 100 58', 6); oreille(p, 20, 26, 15); oreille(p, 80, 26, 15); const d = p.rond(50, 52, 39, 38); p(d, '#8d8698'); p.hache(d, 72, 100, 10, 100, 6, 1.4); yeux(p, 50, 44, 13, h); museau(p, 50, 63, h);
    p('M12 26Q50 8 88 26Q92 32 84 32Q50 18 16 32Q8 32 12 26Z', BLEU, 2.6); p('M30 20Q30 2 50 2Q70 2 70 20Q50 13 30 20Z', BLEU, 2.6); p('M66 14Q74-14 96-8Q86-4 88 4Q78 2 72 18Z', PAPIER, 2.4);
  },
  garde(p, h) {
    oreille(p, 16, 34, 13); oreille(p, 84, 34, 13); const d = p.rond(50, 54, 39, 38); p(d, '#6f6a80'); p.hache(d, 72, 100, 10, 100, 6, 1.4); yeux(p, 50, 50, 13, h); museau(p, 50, 68, h);
    p('M12 38Q14 2 50 0Q86 2 88 38Q104 40 104 30Q104 50 50 44Q-4 50-4 30Q-4 40 12 38Z', '#b9c2cf', 2.8); p('M42 1Q46-14 50-16Q54-14 58 1L55 40H45Z', JAUNE, 2.6); p.point(24, 34, 2.4); p.point(76, 34, 2.4);
  },
  cardinal(p, h) {
    oreille(p, 14, 32, 12); oreille(p, 86, 32, 12); p('M8 98Q8 68 30 66H70Q92 68 92 98Q50 106 8 98Z', ROUGE); const d = p.rond(50, 48, 36, 35); p(d, '#a39aa8'); p.hache(d, 70, 100, 10, 90, 6, 1.4); yeux(p, 50, 42, 12, h); sourcils(p, 50, 30, 12); museau(p, 50, 60, h);
    p('M50 72Q34 66 24 74Q34 76 44 78L50 96L56 78Q66 76 76 74Q66 66 50 72Z', INK, 1); p('M-6 20Q50 6 106 20Q108 28 98 28Q50 14 2 28Q-8 28-6 20Z', ROUGE, 2.8); p('M24 16Q26-8 50-8Q74-8 76 16Q50 8 24 16Z', ROUGE, 2.8); p.l('M2 26Q-2 44 6 52M98 26Q102 44 94 52', 2.4); p.c(6, 55, 4, JAUNE, 2); p.c(94, 55, 4, JAUNE, 2);
  },
};
export const perso = (g, k, humeur = '') => (FROMAGES[k] || RATS[k])(crayon(g), humeur);

/* ---------- les constructions ---------- w, h en pixels du dessin (100 = 1 m) */
export function brique(g, m, w, h, forme, abime = 0) {
  const p = crayon(g, INK, 2.5), v = h > w, a = 2, rnd = i => Math.abs(Math.sin(i * 12.9 + w * .7 + h * 1.3) * 43758.5) % 1;
  if (forme === 'toit') {
    const d = `M${a} ${h - a}L${w / 2} ${a}L${w - a} ${h - a}Z`; p(d, m === 'verre' ? '#8fd0de' : m === 'pierre' ? '#c3bcae' : ROUGE, 4.5); g.save(); g.clip(new Path2D(d));
    if (m === 'verre') p.l(`M${w * .3} ${h}L${w * .55} 0M${w * .4} ${h}L${w * .65} 0`, 3); else for (let y = h - 22, k = 0; y > 0; y -= 22, k++) { p.l(`M0 ${y}H${w}`, 2.6); for (let x = k % 2 ? 0 : 16; x < w; x += 32) p.l(`M${x} ${y}v22`, 2.2); } g.restore(); return;
  }
  if (m === 'poudre') { const d = `M${w * .14} 3H${w * .86}Q${w * 1.06} ${h / 2} ${w * .86} ${h - 3}H${w * .14}Q${-w * .06} ${h / 2} ${w * .14} 3Z`; p(d, ROUGE, 4); p.l(`M${w * .1} ${h * .2}H${w * .9}M${w * .1} ${h * .8}H${w * .9}`, 6); p.c(w / 2, h / 2, w * .24, JAUNE, 3); p.plein(`M${w * .5} ${h * .34}q${w * .14} ${h * .12} ${w * .08} ${h * .22}q${-w * .08} ${h * .1} ${-w * .17} 0q${-w * .04} ${-h * .08} ${w * .04} ${-h * .1}q${w * .05} ${-h * .04} ${w * .05} ${-h * .12}z`, INK); return; }
  const d = `M${a} ${a}H${w - a}V${h - a}H${a}Z`; p(d, m === 'bois' ? '#dc9d52' : m === 'pierre' ? '#c9c2b3' : '#9ddbe6', 4.5);
  g.save(); g.clip(new Path2D(d));
  if (m === 'bois') {
    const L = v ? h : w, T = v ? w : h, li = (x0, y0, x1, y1, k) => v ? p.l(`M${y0} ${x0}Q${y0 + k} ${(x0 + x1) / 2} ${y1} ${x1}`, 2) : p.l(`M${x0} ${y0}Q${(x0 + x1) / 2} ${y0 + k} ${x1} ${y1}`, 2);
    if (T > 45) { if (L / T < 1.6) { p.l(`M${w * .16} ${h * .16}H${w * .84}V${h * .84}H${w * .16}Z`, 3); p.l(`M${w * .16} ${h * .7}L${w * .7} ${h * .16}M${w * .3} ${h * .84}L${w * .84} ${h * .3}`, 3); } else for (let i = 1; i < T / 26; i++) li(0, i * 26, L, i * 26, 0); }
    else for (let i = 0; i < Math.max(1, L / 60); i++) { const x = i * 60 + rnd(i) * 20, y = T * (.3 + rnd(i + 5) * .4); li(x, y, x + 34, y, 4); } for (const x of [9, L - 9]) v ? p.point(T / 2, x, 2.6) : p.point(x, T / 2, 2.6);
  } else if (m === 'pierre') {
    const bh = Math.min(h, 48), n = Math.max(1, Math.round(h / bh)); for (let r = 0; r < n; r++) { const y = r * h / n; if (r) p.l(`M0 ${y}H${w}`, 2.6); if (w > 60) for (let x = r % 2 ? 36 : 70; x < w - 12; x += 74) p.l(`M${x} ${y}V${y + h / n}`, 2.6); }
    p.hache(d, w * .55, w, h * .3, h, 9, 1.7); for (let i = 0; i < w * h / 1800; i++) p.point(rnd(i) * w, rnd(i + 40) * h, 1.8);
  } else { p.l(v ? `M0 ${h * .35}L${w} ${h * .2}M0 ${h * .42}L${w} ${h * .27}` : `M${w * .3} ${h}L${w * .3 + h} 0M${w * .3 + 12} ${h}L${w * .3 + h + 12} 0`, 2.4); }
  if (abime) { const cx = w * .5, cy = h * .5, n = abime > 1 ? 6 : 3; for (let i = 0; i < n; i++) { let x = cx + (rnd(i + 70) - .5) * w * .3, y = cy + (rnd(i + 80) - .5) * h * .3, s = `M${x} ${y}`; for (let k = 0; k < 4; k++) { x += (rnd(i * 9 + k) - .5) * Math.max(26, w * .45); y += (rnd(i * 7 + k + 3) - .5) * Math.max(26, h * .45); s += `L${x} ${y}`; } p.l(s, 3.4); } }
  g.restore();
}
/** Le rocher : falaise dont le dessus est herbeux. */
export function rocher(g, w, h, [haut, corps]) {
  const p = crayon(g, INK, 2.5), d = `M4 4H${w - 4}L${w - 9} ${h * .3}L${w - 3} ${h * .6}L${w - 7} ${h}H7L3 ${h * .55}L9 ${h * .25}Z`; p(d, corps, 4.5); p.hache(d, w * .62, w, 0, h, 11, 2); for (let y = 60; y < h - 10; y += 62) p.l(`M${w * .12} ${y}q${w * .12} 8 ${w * .24} 0M${w * .45} ${y + 28}q${w * .1}-7 ${w * .2} 0`, 2.6);
  let s = `M0 3H${w}V16`; const n = Math.max(3, Math.round(w / 34)); for (let i = 0; i < n; i++) s += `q${-w / n / 2} 15 ${-w / n} 0`; p(s + 'Z', haut, 4);
}
/** La fronde : dos (branche de derrière) ou face. Repère : 100 = 1 m, 140 × 260, pied en bas. */
export function fronde(g, dos) {
  const p = crayon(g, INK, 2.5);
  if (dos) p('M84 128Q100 96 98 34Q104 22 114 34Q118 104 88 150Z', '#8a4f2e', 4);
  else { p('M56 258L58 140Q26 100 26 36Q32 22 44 34Q48 92 72 112Q86 122 86 140L88 258Z', BRUN, 4); p.l('M66 160v40M76 178v52M64 226v22M38 50q0 20 5 34', 2.4); p('M22 40H48V56H22Z', ROUGE, 3.4); p('M54 146H90V166H54Z', JAUNE, 3.4); p.l('M54 153H90M54 160H90', 2); }
}
