// Dessins calculés sur l'appareil. Unité : l'écart entre deux anneaux voisins. s = cette unité en pixels.
export const R = .37, T = .152, LINK = 1 - 2 * R, HEAD = .25, TEETH = 12, RAD = Math.PI / 180;
export const SNAKES = [
  { n: 'corail', a: '#ef3e36', b: '#fff1d6', c: '#2a1226', k: 'bagues' }, { n: 'vert', a: '#2fae5b', b: '#d8f06a', c: '#0f5a3a', k: 'losanges' },
  { n: 'bleu', a: '#2b6fe0', b: '#9fe3ff', c: '#173480', k: 'zigzag' }, { n: 'jaune', a: '#ffc21f', b: '#6b2d10', c: '#fff0ad', k: 'taches' },
  { n: 'violet', a: '#8a45d6', b: '#ffb6ea', c: '#43196f', k: 'selles' }, { n: 'turquoise', a: '#17b5b0', b: '#fff3c9', c: '#075d66', k: 'ligne' },
  { n: 'noir', a: '#34284a', b: '#ffcf4a', c: '#130c22', k: 'bagues' }, { n: 'rose', a: '#f0569b', b: '#ffe0ea', c: '#92174f', k: 'losanges' },
  { n: 'blanc', a: '#f6efe2', b: '#e8722c', c: '#8f5a3c', k: 'selles' }, { n: 'brun', a: '#a4552a', b: '#ffd79a', c: '#4b1f0f', k: 'zigzag' },
];
export function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return [c, c.getContext('2d')]; }
let memo = new Map(), size = 0;
export const forget = s => { if (s !== size) { memo = new Map(); size = s; } };
// Les images d'un niveau fini sont rendues tout de suite : l'iPhone limite la mémoire des canvas
export const purge = () => { for (const [k, v] of memo) if (/^(ring|plante|petit)/.test(k)) { for (const c of [v].flat()) for (const i of c.img ? [c.img, c.shade] : [c]) i.width = i.height = 0; memo.delete(k); } };
export const once = (key, make) => { let v = memo.get(key); if (!v) memo.set(key, v = make()); return v; };

/* ---------- le corps : une bande droite, découpée en tranches le long d'un chemin ---------- */
function strip(k, s) {
  return once(`strip${k}-${Math.round(s)}`, () => {
    const p = SNAKES[k], L = 2.4, [c, g] = canvas(L * s, T * s), h = T * s, u = .11 * s; g.fillStyle = p.a; g.fillRect(0, 0, c.width, h);
    for (let i = 0, x = 0; x < c.width; i++, x += u) {
      g.fillStyle = p.b;
      if (p.k === 'bagues') { if (i % 2) { g.fillStyle = p.c; g.fillRect(x, 0, u * .95, h); g.fillStyle = p.b; g.fillRect(x - u * .1, 0, u * .2, h); g.fillRect(x + u * .85, 0, u * .2, h); } }
      else if (p.k === 'losanges') { for (const [q, f] of [[.46, p.c], [.3, p.b]]) { g.fillStyle = f; g.beginPath(); g.moveTo(x + u / 2 - q * u * 1.1, h / 2); g.lineTo(x + u / 2, h / 2 - q * h); g.lineTo(x + u / 2 + q * u * 1.1, h / 2); g.lineTo(x + u / 2, h / 2 + q * h); g.fill(); } }
      else if (p.k === 'zigzag') { const y = i % 2 ? .28 : .72, z = 1 - y; for (const [w, f] of [[.42, p.c], [.22, p.b]]) { g.strokeStyle = f; g.lineWidth = w * h; g.beginPath(); g.moveTo(x - 1, y * h); g.lineTo(x + u + 1, z * h); g.stroke(); } }
      else if (p.k === 'taches') { for (const [y, q] of [[.5, .27], [i % 2 ? .1 : .9, .15]]) { g.fillStyle = p.b; g.beginPath(); g.ellipse(x + u * (y === .5 ? .5 : 0), y * h, u * q * 1.2, h * q, 0, 0, 7); g.fill(); } g.fillStyle = p.a; g.beginPath(); g.arc(x + u * .5, h * .5, u * .1, 0, 7); g.fill(); }
      else if (p.k === 'selles') { if (i % 2) { for (const [q, f] of [[.62, p.c], [.46, p.b]]) { g.fillStyle = f; g.beginPath(); g.ellipse(x + u / 2, h / 2, u * q, h * q * .82, 0, 0, 7); g.fill(); } } }
    }
    if (p.k === 'ligne') { g.fillStyle = p.c; g.fillRect(0, h * .2, c.width, h * .6); g.fillStyle = p.b; g.fillRect(0, h * .32, c.width, h * .36); g.fillStyle = p.a; for (let x = 0; x < c.width; x += u) { g.beginPath(); g.arc(x, h / 2, h * .11, 0, 7); g.fill(); } }
    // Écailles, puis volume du tube
    g.strokeStyle = '#1a062222'; g.lineWidth = Math.max(.6, s * .005); g.beginPath(); for (let x = -h; x < c.width; x += s * .036) { g.moveTo(x, 0); g.lineTo(x + h, h); g.moveTo(x + h, 0); g.lineTo(x, h); } g.stroke();
    const l = g.createLinearGradient(0, 0, 0, h); for (const [o, f] of [[0, '#1d0624c8'], [.12, '#1d062470'], [.3, '#1d062412'], [.42, '#ffffff66'], [.5, '#ffffff88'], [.58, '#ffffff44'], [.7, '#1d062412'], [.88, '#1d062470'], [1, '#1d0624c8']]) l.addColorStop(o, f);
    g.fillStyle = l; g.fillRect(0, 0, c.width, h); return c;
  });
}
const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
export const girth = (u, len, eggs = []) => (.16 + .84 * ease(u / .34) ** .8) * (1 - .16 * ease((u - len + .16) / .16)) * (1 + eggs.reduce((a, e) => a + .72 * Math.exp(-(((u - e) / .085) ** 2)), 0));
// at(u) → [x, y, angle] en unités ; u va de la queue (0) à la nuque (len)
export function body(g, k, s, len, at, eggs, fine = .02) {
  const im = strip(k, s), h = T * s, n = Math.ceil(len / fine), d = len / n;
  for (let i = 0; i < n; i++) {
    const u = (i + .5) * d, [x, y, a] = at(u), w = girth(u, len, eggs); g.save(); g.translate(x * s, y * s); g.rotate(a);
    g.drawImage(im, i * d * s, 0, d * s * 1.3, h, -d * s * .75, -h * w / 2, d * s * 1.5, h * w); g.restore();
  }
  for (const e of eggs || []) {
    const [x, y, a] = at(e); g.save(); g.translate(x * s, y * s); g.rotate(a); g.scale(s, s);
    g.fillStyle = '#fff6e0'; g.beginPath(); g.ellipse(0, 0, .088, .07, 0, 0, 7); g.fill(); g.lineWidth = .012; g.strokeStyle = SNAKES[k].c + '99'; g.stroke();
    g.fillStyle = '#c98f63'; for (const [p, q, r] of [[-.04, -.025, .011], [.02, -.038, .008], [.045, .012, .012], [-.012, .018, .009], [-.05, .02, .007], [.012, .042, .008]]) { g.beginPath(); g.arc(p, q, r, 0, 7); g.fill(); }
    g.fillStyle = '#ffffffcc'; g.beginPath(); g.ellipse(-.02, -.03, .03, .013, -.3, 0, 7); g.fill(); g.restore();
  }
}
export function head(g, k, s, shut) {
  const im = once(`head${k}${shut ? 'o' : ''}-${Math.round(s)}`, () => {
    const p = SNAKES[k], [c, g] = canvas(.42 * s, .36 * s), light = p.a === '#f6efe2'; g.translate(.09 * s, .18 * s); g.scale(s, s);
    const shape = () => { g.beginPath(); g.moveTo(-.05, -.055); g.bezierCurveTo(.02, -.075, .03, -.122, .1, -.118); g.bezierCurveTo(.17, -.112, .245, -.07, .25, 0); g.bezierCurveTo(.245, .07, .17, .112, .1, .118); g.bezierCurveTo(.03, .122, .02, .075, -.05, .055); g.closePath(); };
    shape(); g.fillStyle = p.a; g.fill(); g.save(); g.clip();
    g.fillStyle = p.b; g.beginPath(); g.moveTo(-.06, -.05); g.lineTo(.07, -.012); g.lineTo(.1, 0); g.lineTo(.07, .012); g.lineTo(-.06, .05); g.fill();
    const l = g.createRadialGradient(.1, 0, .02, .09, 0, .17); l.addColorStop(0, '#ffffff55'); l.addColorStop(.5, '#ffffff00'); l.addColorStop(1, '#1d0624b0'); g.fillStyle = l; g.fillRect(-.1, -.2, .5, .4); g.restore();
    shape(); g.lineWidth = .012; g.strokeStyle = '#1d062488'; g.stroke();
    for (const e of [-1, 1]) {
      g.fillStyle = light ? '#8f5a3c' : '#1d0624aa'; g.beginPath(); g.ellipse(.214, e * .026, .008, .006, 0, 0, 7); g.fill();
      g.fillStyle = '#ff7f8a66'; g.beginPath(); g.ellipse(.17, e * .072, .022, .016, 0, 0, 7); g.fill();
      if (shut) { g.fillStyle = p.a; g.beginPath(); g.arc(.105, e * .073, .046, 0, 7); g.fill(); g.strokeStyle = '#1d0624'; g.lineWidth = .013; g.lineCap = 'round'; g.beginPath(); g.arc(.085, e * .073, .034, -1, 1); g.stroke(); continue; }
      g.fillStyle = '#1d062466'; g.beginPath(); g.arc(.102, e * .075, .054, 0, 7); g.fill(); g.fillStyle = '#fffdf4'; g.beginPath(); g.arc(.105, e * .075, .047, 0, 7); g.fill();
      g.fillStyle = '#1d0624'; g.beginPath(); g.ellipse(.118, e * .071, .029, .032, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(.128, e * .071 - .012, .0105, 0, 7); g.fill();
    }
    return c;
  });
  g.drawImage(im, -.09 * s, -.18 * s);
}
export function tongue(g, s, k) { if (k <= 0) return; g.save(); g.scale(s, s); g.strokeStyle = '#c3123f'; g.lineWidth = .016; g.lineCap = 'round'; const l = .245 + .075 * k, w = .02 * Math.sin(k * 9); g.beginPath(); g.moveTo(.235, 0); g.quadraticCurveTo(l - .03, w, l, w); g.lineTo(l + .035 * k, w - .025); g.moveTo(l, w); g.lineTo(l + .035 * k, w + .025); g.stroke(); g.restore(); }

/* ---------- les anneaux ---------- */
// Les serpents d'un anneau : chacun va de sa queue à son museau, autour du centre. dirs : vis à éviter pour un anneau fermé.
export function parts(r, k, dirs, all) {
  // La tête se met du côté où aucune attache ne la cache
  const room = w => Math.min(...(r.g || [0]).flatMap(g => all.map(q => (((q - g) * -w) % 360 + 360) % 360))), way = room(1) >= room(-1) ? 1 : -1, G = 25, NOSE = 13, H = HEAD / R / RAD;
  if (!r.g?.length) { let best = 0, far = -1; for (let a = 0; a < 360; a += 15) { const d = Math.min(...dirs.map(q => Math.abs(((a - q + 540) % 360) - 180))); if (d > far) { far = d; best = a; } } return [{ k, way, from: best, len: (360 - H + 16) * RAD * R, eggs: [] }]; }
  const gs = [...r.g].sort((a, b) => a - b);
  return gs.map((g, n) => {
    const next = gs[(n + 1) % gs.length], span = ((next - g + 359.9) % 360 + .1) - G - NOSE, from = way > 0 ? g + G : next - G, len = (span - H) * RAD * R;
    const eggs = (r.e || []).map(e => (((e - from) * way) % 360 + 360) % 360 * RAD * R).filter(u => u < len + .05); return { k: (k + n * 3) % 10, way, from, len, eggs };
  });
}
export const around = (p, turn = 0) => u => { const a = (p.from + turn) * RAD + p.way * u / R; return [Math.cos(a) * R, Math.sin(a) * R, a + p.way * Math.PI / 2]; };
export function ring(key, ps, s) {
  return once(`ring${key}`, () => {
    const w = 1.16 * s, [c, g] = canvas(w, w); g.translate(w / 2, w / 2); for (const p of ps) body(g, p.k, s, p.len, around(p), p.eggs, .007);
    // Ombre : la même forme, floue
    const m = .06 * s, [d, q] = canvas(w + 2 * m, w + 2 * m); q.shadowColor = '#5a1a2e'; q.shadowBlur = .05 * s; q.shadowOffsetX = 9999; q.drawImage(c, m - 9999, m);
    for (const p of ps) { const [x, y, a] = around(p)(p.len); q.save(); q.translate(m + w / 2 + x * s - 9999, m + w / 2 + y * s); q.rotate(a); head(q, p.k, s, false); q.restore(); }
    return { img: c, shade: d, w, m };
  });
}
export const cog = s => once('cog', () => {
  const w = 1.14 * s, [c, g] = canvas(w, w); g.translate(w / 2, w / 2); g.scale(s, s);
  const path = () => { g.beginPath(); for (let i = 0; i < TEETH; i++) for (const [o, r] of [[-.3, .455], [-.16, .535], [.16, .535], [.3, .455]]) { const a = (i + o) * 2 * Math.PI / TEETH; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.moveTo(Math.cos(a) * .19 + .062, Math.sin(a) * .19); g.arc(Math.cos(a) * .19, Math.sin(a) * .19, .062, 0, 7, true); } };
  g.shadowColor = '#5a1a2e99'; g.shadowBlur = .04 * s; g.shadowOffsetX = .02 * s; g.shadowOffsetY = .045 * s; const f = g.createRadialGradient(0, 0, .05, 0, 0, .54); f.addColorStop(0, '#fbd98c'); f.addColorStop(.55, '#d99a33'); f.addColorStop(1, '#b87420'); g.fillStyle = f; path(); g.fill('evenodd'); g.shadowColor = 'transparent';
  g.lineWidth = .014; g.strokeStyle = '#6b3510'; path(); g.stroke(); g.strokeStyle = '#ffe9b0'; g.lineWidth = .008; g.beginPath(); g.arc(0, 0, .435, 0, 7); g.moveTo(.29, 0); g.arc(0, 0, .29, 0, 7); g.stroke();
  g.fillStyle = '#6b3510'; g.beginPath(); g.arc(0, 0, .055, 0, 7); g.fill(); g.fillStyle = '#fbd98c'; g.beginPath(); g.arc(0, 0, .035, 0, 7); g.fill(); return c;
});
// L'attache : le tube coulisse sur le serpent tenu (en 0,0), la vis est plantée dans le porteur (vers x positif)
export const clip = (s, hot) => once(`clip${hot ? 1 : 0}`, () => {
  const w = .62 * s, h = .34 * s, [c, g] = canvas(w, h); g.translate(.17 * s, h / 2); g.scale(s, s);
  const metal = (x0, x1, L) => { const l = g.createLinearGradient(x0, 0, x1, 0); L.forEach((f, i) => l.addColorStop(i / (L.length - 1), f)); return l; }, line = hot ? '#7c0020' : '#283448';
  const steel = hot ? ['#a80d2c', '#ff8b95', '#ffe3e3', '#f0364f', '#8d0522'] : ['#56657c', '#c9d6e4', '#ffffff', '#93a3b8', '#46546a'];
  g.save(); g.shadowColor = '#4a122699'; g.shadowBlur = .03 * s; g.shadowOffsetX = .012 * s; g.shadowOffsetY = .03 * s;
  g.lineCap = 'round'; g.lineWidth = .056; g.strokeStyle = line; g.beginPath(); g.moveTo(.08, 0); g.lineTo(LINK, 0); g.stroke(); g.fillStyle = line; g.beginPath(); g.arc(LINK, 0, .074, 0, 7); g.fill(); g.beginPath(); g.roundRect(-.118, -.092, .236, .184, .022); g.fill(); g.restore();
  g.lineWidth = .032; g.strokeStyle = steel[1]; g.beginPath(); g.moveTo(.08, 0); g.lineTo(LINK, 0); g.stroke();
  g.fillStyle = metal(-.108, .108, steel); g.beginPath(); g.roundRect(-.108, -.082, .216, .164, .014); g.fill(); g.fillStyle = metal(-.108, .108, [steel[0], steel[2], steel[2], steel[1], steel[0]]); g.fillRect(-.108, -.082, .216, .026); g.fillRect(-.108, .056, .216, .026); g.fillStyle = line + '88'; g.fillRect(-.108, -.056, .216, .007); g.fillRect(-.108, .049, .216, .007);
  const v = g.createRadialGradient(LINK - .02, -.025, .005, LINK, 0, .066); v.addColorStop(0, '#fff'); v.addColorStop(.4, hot ? '#ff9aa4' : '#ffdf8a'); v.addColorStop(1, hot ? '#b1112f' : '#b9761b'); g.fillStyle = v; g.beginPath(); g.arc(LINK, 0, .062, 0, 7); g.fill();
  g.strokeStyle = hot ? '#6b0018' : '#5c3208'; g.lineWidth = .016; g.beginPath(); g.moveTo(LINK - .03, -.03); g.lineTo(LINK + .03, .03); g.moveTo(LINK + .03, -.03); g.lineTo(LINK - .03, .03); g.stroke(); return c;
});
export const drawClip = (g, s, x, y, a, hot, k = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); g.drawImage(clip(s, hot), -.17 * s, -.17 * s); g.restore(); };

/* ---------- le sable ---------- */
export function sand(c, dpr, seats, s, [base, low, high]) {
  const g = c.getContext('2d'), W = c.width, H = c.height; g.fillStyle = base; g.fillRect(0, 0, W, H);
  // Rides du vent
  const gap = 17 * dpr; g.lineCap = 'round'; for (const [f, o, w] of [[high + '88', 1.8, 2.4], [low + '55', 0, 2.2]]) { g.strokeStyle = f; g.lineWidth = w * dpr; for (let y = -40 * dpr, i = 0; y < H + 40 * dpr; y += gap, i++) { g.beginPath(); for (let x = -9 * dpr; x <= W + 9 * dpr; x += 9 * dpr) g.lineTo(x, y + o * dpr + Math.sin(x / dpr / 62 + i * .16) * 9 * dpr + Math.sin(x / dpr / 23 + i * .5) * 2 * dpr); g.stroke(); } }
  const [n, q] = canvas(192, 192), d = q.createImageData(192, 192); let z = 9; for (let i = 0; i < d.data.length; i += 4) { z = (z * 1103515245 + 12345) & 0x7fffffff; const v = (z >> 12) % 100; d.data.set(v < 50 ? [120, 40, 40, v * .5] : [255, 240, 220, (v - 50) * .7], i); } q.putImageData(d, 0, 0);
  g.save(); g.scale(dpr, dpr); g.fillStyle = g.createPattern(n, 'repeat'); g.fillRect(0, 0, W / dpr, H / dpr); g.restore();
  // Le creux laissé par chaque serpent enroulé
  for (const [x, y] of seats) { g.lineWidth = T * 1.45 * s; g.strokeStyle = high + 'aa'; g.beginPath(); g.arc(x + .012 * s, y + .02 * s, R * s, 0, 7); g.stroke(); g.lineWidth = T * 1.15 * s; g.strokeStyle = low; g.beginPath(); g.arc(x, y, R * s, 0, 7); g.stroke(); g.lineWidth = T * .7 * s; g.strokeStyle = base + '55'; g.beginPath(); g.arc(x + .01 * s, y + .015 * s, R * s, 0, 7); g.stroke(); }
}
