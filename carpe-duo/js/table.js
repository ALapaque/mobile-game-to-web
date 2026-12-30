// Les tuiles, dessinées sur un canevas transparent posé sur l'étang. Redessiné seulement quand quelque chose bouge.
import { MOTIFS, svg } from './dessins.js';
const IMGS = MOTIFS.map(m => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(svg(m, 240, 304)); return i; });
export const loaded = Promise.all(IMGS.map(i => i.decode ? i.decode().catch(() => { }) : new Promise(ok => { i.onload = i.onerror = ok; })));
const ease = t => 1 - (1 - t) ** 3, clamp = t => Math.max(0, Math.min(1, t)), inout = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, back = t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const PETALS = ['#f7a8bf', '#fbd0db', '#f07fa2', '#ffe3ea'];

export function table(cv) {
  const g = cv.getContext('2d'), fx = [], bits = [], pops = [], seeds = []; let W = 1, H = 1, dpr = 1, u = 40, tw, th, ox, oy, x0, y0, S = {}, dirty = true, now = 0, game = null, sel = -1, hint = [], isDim = () => false, anim = [], sorted = [];
  const sprite = (w, h, paint, pad = 0) => { const c = document.createElement('canvas'); c.width = Math.ceil((w + pad * 2) * dpr); c.height = Math.ceil((h + pad * 2) * dpr); const k = c.getContext('2d'); k.scale(dpr, dpr); k.translate(pad, pad); paint(k); return { c, w: c.width / dpr, h: c.height / dpr, pad }; };
  const round = (k, x, y, w, h, r) => { k.beginPath(); k.moveTo(x + r, y); k.arcTo(x + w, y, x + w, y + h, r); k.arcTo(x + w, y + h, x, y + h, r); k.arcTo(x, y + h, x, y, r); k.arcTo(x, y, x + w, y, r); k.closePath(); };

  function paintAll() {
    const r = u * .135, N = Math.max(6, Math.ceil(oy * dpr));
    const hull = (k, from, to, f) => { k.fillStyle = f; for (let i = N * from; i >= N * to; i--) { round(k, ox * i / N, oy * i / N, tw, th, r); k.fill(); } };
    const body = k => { hull(k, 1, .52, '#a92f22'); hull(k, .96, .56, '#d2472f'); hull(k, .52, 0, '#cdb581'); hull(k, .46, .06, '#e6d3a4'); };
    const face = k => { const f = k.createLinearGradient(0, 0, tw * .6, th); f.addColorStop(0, '#fffdf4'); f.addColorStop(.6, '#fbf3dd'); f.addColorStop(1, '#f1e3c0'); k.fillStyle = f; round(k, 0, 0, tw, th, r); k.fill(); k.strokeStyle = '#ffffffd0'; k.lineWidth = 1.2; round(k, 1, 1, tw - 2, th - 2, r - 1); k.stroke(); };
    const m = Math.min((tw - u * .13) / 60, (th - u * .15) / 76);
    S.tile = IMGS.map(im => sprite(tw + ox, th + oy, k => { body(k); face(k); try { k.drawImage(im, (tw - 60 * m) / 2, (th - 76 * m) / 2, 60 * m, 76 * m); } catch { /* image absente */ } }, 1));
    S.back = sprite(tw + ox, th + oy, k => { body(k); round(k, 0, 0, tw, th, r); k.fillStyle = '#c93f2a'; k.fill(); k.save(); k.clip(); const q = tw / 3; for (let j = 0; j < 12; j++) for (let i = -1; i < 5; i++) { const x = (i + (j % 2) / 2) * q, y = j * q * .5; k.fillStyle = '#c93f2a'; k.beginPath(); k.arc(x, y, q * .5, 0, 7); k.fill(); k.strokeStyle = '#f2b45c'; k.lineWidth = 1.1; for (const f of [.46, .28]) { k.beginPath(); k.arc(x, y, q * f, 0, 7); k.stroke(); } } k.restore(); k.strokeStyle = '#f2b45c'; k.lineWidth = 1.6; round(k, 2.5, 2.5, tw - 5, th - 5, r * .7); k.stroke(); }, 1);
    S.dim = sprite(tw + ox, th + oy, k => hull(k, 1, 0, '#0b3a44'), 1);
    S.glow = sprite(tw, th, k => { k.shadowColor = '#ffd23f'; k.shadowBlur = 14 * dpr; k.strokeStyle = '#ffc21f'; k.lineWidth = 4; round(k, -1, -1, tw + 2, th + 2, r + 1); k.stroke(); k.stroke(); }, 18);
    const shade = (blur, a) => sprite(tw, th, k => { k.shadowColor = `rgba(3,24,28,${a})`; k.shadowBlur = blur * dpr; k.shadowOffsetX = 2000 * dpr; k.fillStyle = '#000'; round(k, -2000, 0, tw, th, r); k.fill(); }, 20);
    S.low = shade(9, .62); S.high = shade(5, .55);
    S.petal = PETALS.map(f => sprite(16, 12, k => { k.fillStyle = f; k.beginPath(); k.moveTo(0, 6); k.quadraticCurveTo(6, -3, 16, 5); k.quadraticCurveTo(8, 14, 0, 6); k.fill(); k.strokeStyle = '#ffffff90'; k.beginPath(); k.moveTo(2, 6); k.lineTo(12, 5.5); k.stroke(); }));
  }
  function resize(w, h, area) {
    W = w; H = h; dpr = Math.min(devicePixelRatio || 1, 3); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); fit(area);
  }
  let lastArea;
  function fit(area) {
    lastArea = area || lastArea; if (!game || !lastArea) return; const cols = Math.max(...game.pos.map(p => p[0])) / 2 + 1, rows = Math.max(...game.pos.map(p => p[1])) / 2 + 1, z = Math.max(...game.pos.map(p => p[2]));
    const n = Math.min(68, (lastArea.width - 4) / (cols + z * .075 + .08), (lastArea.height - 6) / (rows * 1.3 + z * .115 + .13)); const changed = Math.abs(n - u) > .01 || !S.tile || S.dpr !== dpr; u = n; tw = u - 1.2; th = u * 1.3 - 1.2; ox = u * .075; oy = u * .115; if (changed) { paintAll(); S.dpr = dpr; }
    x0 = lastArea.left + (lastArea.width - cols * u - ox * (1 - z)) / 2; y0 = lastArea.top + (lastArea.height - rows * u * 1.3 - oy * (1 - z)) / 2; dirty = true;
  }
  const at = ([x, y, z]) => [x0 + x * u / 2 - z * ox, y0 + y * u * .65 - z * oy];
  const center = i => { const [x, y] = at(game.pos[i]); return [x + tw / 2, y + th / 2]; };
  function hit(x, y) {
    let best = -1; game.pos.forEach((p, i) => { if (!game.on[i]) return; const [a, b] = at(p); if (x >= a - 1 && x < a + tw + 1.5 && y >= b - 1 && y < b + th + oy * .6 && (best < 0 || p[2] > game.pos[best][2] || (p[2] === game.pos[best][2] && near(i) < near(best)))) best = i; });
    return best; function near(i) { const [a, b] = center(i); return Math.hypot(a - x, b - y); }
  }
  const draw = (s, x, y) => g.drawImage(s.c, x - s.pad, y - s.pad, s.w, s.h);
  function tile(i, x, y, k = 1, rot = 0, alpha = 1, face = true) { g.save(); g.globalAlpha = alpha; g.translate(x + tw / 2, y + th / 2); g.rotate(rot); g.scale(k, k); g.translate(-tw / 2, -th / 2); draw(face ? S.tile[i] : S.back, 0, 0); g.restore(); }

  function render() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); if (!game || !S.tile) return;
    for (const i of sorted) {
      if (!game.on[i]) continue; const p = game.pos[i], a = anim[i]; let [x, y] = at(p), k = 1, rot = 0, al = 1, dx = 0, dy = 0;
      if (a) { const t = now - a.t; if (t < 0) { if (a.hide) continue; } else if (t >= a.d) anim[i] = null; else { const v = a.f(t / a.d, x, y); if (v) { dx = v.x || 0; dy = v.y || 0; k = v.k ?? 1; rot = v.r || 0; al = v.a ?? 1; } } }
      const lift = i === sel ? u * .13 : 0, s = p[2] ? S.high : S.low, sh = p[2] ? 1 : 1.7; g.globalAlpha = al; draw(s, x + dx + ox * sh + u * .05 + lift * .5, y + dy * .3 + oy * sh + u * .07 + lift); g.globalAlpha = 1;
      x += dx; y += dy - lift; const lit = i === sel || hint.includes(i);
      const back = game.back[i]; if (k !== 1 || rot || al !== 1) tile(game.kind[i], x, y, k, rot, al, !back); else draw(back ? S.back : S.tile[game.kind[i]], x, y);
      if (isDim(i) && !a) { g.globalAlpha = back ? .22 : .42; draw(S.dim, x, y); g.globalAlpha = 1; }
      if (lit) { g.globalAlpha = i === sel ? 1 : .55 + .45 * Math.sin(now * 5); draw(S.glow, x, y); g.globalAlpha = 1; }
    }
    for (const f of fx) flight(f);
    for (const s of seeds) for (let n = 0; n < 4; n++) { const q = clamp((s.t - n * .022) / .42); if (!q) continue; const e = q * q * (3 - 2 * q), m = 1 - e; g.globalAlpha = 1 - n * .24; g.fillStyle = n ? '#ffd86b' : '#fffbe6'; g.beginPath(); g.arc(m * m * s.x + 2 * m * e * s.cx + e * e * s.X, m * m * s.y + 2 * m * e * s.cy + e * e * s.Y, s.r * (1 - n * .2), 0, 7); g.fill(); } g.globalAlpha = 1;
    for (const b of bits) { g.save(); g.globalAlpha = clamp((b.d - b.t) * 1.6); g.translate(b.x, b.y); g.rotate(b.r); g.scale(b.k * Math.cos(b.t * b.w), b.k); draw(b.s, -8, -6); g.restore(); }
    for (const p of pops) { const t = p.t / 1.1; g.save(); g.globalAlpha = t > .6 ? (1 - t) / .4 : 1; g.translate(p.x, p.y - ease(t) * 34); const k = back(clamp(t * 5)); g.scale(k, k); g.font = `700 ${p.size}px "Kaisei Decol",serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#0b3a44'; g.strokeText(p.text, 0, 0); g.fillStyle = '#ffd86b'; g.fillText(p.text, 0, 0); g.restore(); }
  }
  // Les deux tuiles se rejoignent, claquent l'une contre l'autre, puis plongent.
  const CLAP = .36, DIVE = .3;
  function flight(f) {
    const t = now - f.t; if (t < 0) return; const e = inout(clamp(t / .24)), hitT = clamp((t - .24) / (CLAP - .24)), dive = clamp((t - CLAP - .05) / DIVE);
    f.p.forEach(([x, y], n) => { const s = n ? 1 : -1, gap = (s * (.5 + .62 * (1 - hitT * hitT))) * u * 1.16, tx = f.x - tw / 2 + gap, ty = f.y - th / 2, k = 1 + .16 * Math.min(1, e * 1.2) - dive * .8; g.globalAlpha = .5 * (1 - dive); draw(S.low, x + (tx - x) * e + 8, y + (ty - y) * e + 22); g.globalAlpha = 1; tile(f.k[n], x + (tx - x) * e - s * dive * u * .35, y + (ty - y) * e - Math.sin(e * Math.PI) * u * .25 + dive * dive * u * .3, k, s * .05 * e * (1 - hitT) + s * dive * .7, 1 - dive ** 3); });
  }
  function burst(x, y, n = 12) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 150; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, r: a, vr: (Math.random() - .5) * 6, w: 2 + Math.random() * 4, k: .7 + Math.random() * .7, t: 0, d: .9 + Math.random() * .8, s: S.petal[i % 4] }); } dirty = true; }

  function frame(t) {
    const dt = Math.min(.05, t - now); now = t;
    for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i], q = now - f.t; if (!f.done && q >= CLAP) { f.done = true; f.clap(); burst(f.x, f.y); } if (q > CLAP + .05 + DIVE) { fx.splice(i, 1); f.end(); } }
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; const q = Math.exp(-dt * 2.6); b.vx *= q; b.vy = b.vy * q + 26 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; if (b.t > b.d) bits.splice(i, 1); }
    for (let i = pops.length - 1; i >= 0; i--) if ((pops[i].t += dt) > 1.1) pops.splice(i, 1);
    for (let i = seeds.length - 1; i >= 0; i--) if ((seeds[i].t += dt) > .46) seeds.splice(i, 1);
    const busy = seeds.length || fx.length || bits.length || pops.length || hint.length || anim.some(Boolean); if (dirty || busy) { render(); dirty = busy; }
  }
  return {
    resize, fit, hit, center, frame, burst, redraw: () => { dirty = true; }, get size() { return [tw, th]; },
    set(gm, dim) { game = gm; isDim = dim; anim = gm.pos.map(() => null); fx.length = bits.length = pops.length = seeds.length = 0; sel = -1; hint = []; this.sort(); fit(); },
    sort() { sorted = game.pos.map((_, i) => i).sort((a, b) => { const p = game.pos[a], q = game.pos[b]; return p[2] - q[2] || p[1] - q[1] || p[0] - q[0]; }); dirty = true; },
    select(i) { sel = i; dirty = true; }, hint(l) { hint = l; dirty = true; },
    pop(text, x, y, size = 30) { pops.length = 0; pops.push({ text, x: Math.max(60, Math.min(W - 60, x)), y: Math.max(90, y), size, t: 0 }); dirty = true; },
    // Des étincelles filent de la paire vers l'endroit où quelque chose va surgir
    seeds(x, y, X, Y) { for (let i = 0; i < 9; i++) seeds.push({ x, y, X: X + (Math.random() - .5) * 22, Y: Y - Math.random() * 26, cx: (x + X) / 2 + (Math.random() - .5) * 150, cy: Math.min(y, Y) - 20 - Math.random() * 90, t: -i * .018, r: 2 + Math.random() * 2.6 }); dirty = true; },
    shake(l, d = .4) { for (const i of l) anim[i] = { t: now, d, f: t => ({ x: Math.sin(t * 22) * 4 * (1 - t) }) }; dirty = true; },
    fly(a, b, clap, end) {
      if (center(a)[0] > center(b)[0]) [a, b] = [b, a]; const [ax, ay] = center(a), [bx, by] = center(b), m = u * 1.5; const x = Math.max(m, Math.min(W - m, (ax + bx) / 2)), y = (ay + by) / 2;
      fx.push({ p: [at(game.pos[a]), at(game.pos[b])], k: [game.kind[a], game.kind[b]], x, y, t: now, clap: () => clap(x, y), end: () => end(x, y) }); dirty = true;
    },
    // Arrivée : les tuiles tombent rangée par rangée, étage par étage. Rend la durée.
    drop() { let end = 0; sorted.forEach(i => { if (!game.on[i]) return; const [x, y, z] = game.pos[i], t = .1 + z * .2 + y * .028 + x * .012; end = Math.max(end, t + .42); anim[i] = { t: now + t, d: .42, hide: true, f: q => { const e = q < .7 ? (q / .7) ** 2 : 1 - Math.sin((q - .7) / .3 * Math.PI) * .05; return { y: -(1 - e) * H * .5, a: clamp(q * 4), k: 1 + (1 - Math.min(1, e)) * .25 }; } }; }); dirty = true; return end; },
    back(l) { for (const i of l) anim[i] = { t: now, d: .32, f: q => ({ k: .3 + .7 * back(q), a: clamp(q * 3), y: (1 - q) * u * .4 }) }; dirty = true; },
    flip(l) { for (const i of l) anim[i] = { t: now + .1, d: .3, f: q => ({ k: 1 + Math.sin(q * Math.PI) * .14 }) }; dirty = true; },
    // Mélange : tout le monde au centre, on change les dessins, et chacun repart.
    swirl(change) {
      const cx = W / 2 - tw / 2, cy = lastArea.top + lastArea.height / 2 - th / 2, L = sorted.filter(i => game.on[i]); L.forEach((i, n) => { anim[i] = { t: now, d: .5, f: (q, x, y) => whirl(inout(q), x, y, n) }; });
      function whirl(e, x, y, n) { const a = n * 2.4 + e * 3, R = u * (.4 + (n % 5) * .28); return { x: (cx + Math.cos(a) * R - x) * e, y: (cy + Math.sin(a) * R - y) * e, r: e * (n % 2 ? 1 : -1) * (.6 + n % 3), k: 1 }; }
      setTimeout(() => { change(); sorted.filter(i => game.on[i]).forEach((i, n) => { anim[i] = { t: now, d: .55, f: (q, x, y) => whirl(1 - inout(q), x, y, n) }; }); dirty = true; }, 470); dirty = true;
    },
  };
}
