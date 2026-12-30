// Règles et trajectoires, sans affichage. Le but est en z = 0, le terrain va vers +z. Unités : mètres et secondes.
export const R = .25, GOAL = { w: 6.4, h: 2.6 }, KZ = .55, MATE = 1.25;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, H = Math.hypot;

/* ---------- caméra : derrière le ballon, elle cadre le but (et la coéquipière) ---------- */
export function camera(ball, aspect, mate) {
  const ax = mate ? mate.x * .42 : ball.x * .12, l = H(ball.x - ax, ball.z), fx = (ax - ball.x) / l, fz = -ball.z / l, back = 6.9, pos = [ball.x - fx * back, 3.7, ball.z - fz * back], rx = -fz, rz = fx;
  let tan = .2; const see = (x, z, m) => { const dx = x - pos[0], dz = z - pos[2]; tan = Math.max(tan, (Math.abs(dx * rx + dz * rz) + m) / (dx * fx + dz * fz)); };
  see(-GOAL.w / 2, 0, 1.15); see(GOAL.w / 2, 0, 1.15); if (mate) see(mate.x, mate.z, .9);
  let tv = tan / aspect; if (tv < .5) tv = .5; if (tv > .8) tv = .8; const pitch = Math.atan(pos[1] / back) - Math.atan(.46 * tv), c = Math.cos(pitch), s = Math.sin(pitch);
  return { pos, right: [rx, 0, rz], up: [fx * s, c, fz * s], fwd: [fx * c, -s, fz * c], tv, th: tv * aspect };
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Point du monde vers l'écran, en -1..1 (y vers le haut). */
export function project(c, p) { const d = [p[0] - c.pos[0], p[1] - c.pos[1], p[2] - c.pos[2]], w = dot(d, c.fwd); return [dot(d, c.right) / w / c.th, dot(d, c.up) / w / c.tv, w]; }
/** Direction du regard qui passe par un point de l'écran, de profondeur 1. */
const ray = (c, x, y) => [0, 1, 2].map(i => c.fwd[i] + c.right[i] * x * c.th + c.up[i] * y * c.tv);

/* ---------- du trait de doigt au tir ---------- */
/** Trait régulier de n points, tremblements lissés, extrémités gardées. */
export function smooth(pts, aspect, n = 48) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + H((pts[i][0] - pts[i - 1][0]) * aspect, pts[i][1] - pts[i - 1][1])); const T = L[L.length - 1]; let out = [], j = 1;
  for (let i = 0; i < n; i++) { const t = i / (n - 1) * T; while (j < pts.length - 1 && L[j] < t) j++; const k = (t - L[j - 1]) / Math.max(1e-6, L[j] - L[j - 1]); out.push([mix(pts[j - 1][0], pts[j][0], k), mix(pts[j - 1][1], pts[j][1], k)]); }
  for (let k = 0; k < 14; k++) out = out.map((p, i) => i && i < n - 1 ? [0, 1].map(a => (out[i - 1][a] + 2 * p[a] + out[i + 1][a]) / 4) : p); return { pts: out, len: T };
}
/** Le ballon suit exactement le trait vu à l'écran, en s'éloignant à vitesse régulière. Rend null si le trait ne veut rien dire. */
export function shot(c, ball, raw, secs, aspect) {
  if (raw.length < 2) return null; const { pts, len } = smooth(raw, aspect), end = pts[pts.length - 1], a = project(c, [ball.x, R, ball.z]); if (len < .22 || end[1] < a[1] + .1) return null;
  const off = [a[0] - pts[0][0], a[1] - pts[0][1]], n = pts.length - 1, q = pts.map((p, i) => [p[0] + off[0] * (1 - i / n), p[1] + off[1] * (1 - i / n)]);
  let r = ray(c, end[0], end[1]), k = (0 - c.pos[2]) / r[2]; const goal = r[2] < 0 && c.pos[1] + r[1] * k >= R; if (!goal) k = (R - c.pos[1]) / r[1];          // le doigt finit dans le but, ou au sol
  const d0 = a[2], d1 = k; if (!(d1 > d0 + 1)) return null;
  const path = []; for (let i = 0; i <= 60; i++) { const d = mix(d0, d1, i / 60), f = clamp((1 - d0 / d) / (1 - d0 / d1), 0, 1) * n, j = Math.min(n - 1, Math.floor(f)), g = f - j, v = ray(c, mix(q[j][0], q[j + 1][0], g), mix(q[j][1], q[j + 1][1], g)); path.push([c.pos[0] + v[0] * d, Math.max(R, c.pos[1] + v[1] * d), c.pos[2] + v[2] * d]); }
  const dist = d1 - d0; return { path, goal, T: (.56 + .8 * clamp((secs - .15) / .75, 0, 1)) * mix(.55, 1, clamp(dist / 16, 0, 1.3)) };
}
const at = (s, u) => { const f = clamp(u, 0, 1) * 60, j = Math.min(59, Math.floor(f)), g = f - j; return [0, 1, 2].map(i => mix(s.path[j][i], s.path[j + 1][i], g)); };

/* ---------- l'action ---------- */
export const foeAt = (f, t) => f.x + (f.amp ? Math.sin(t * f.w + f.ph) * f.amp : 0);
export const hop = (f, k) => f.jump && k > .08 && k < .78 ? Math.sin((k - .08) / .7 * Math.PI) * f.jump : 0;       // saut du mur, k secondes après la frappe
export const holeAt = (h, t) => h.x + (h.amp ? Math.sin(t * h.w) * h.amp : 0);
/** a : une action de matchs.js. */
export function newAction(a) { const k = a.keeper; return { a, step: 0, t: 0, k: -1, mode: 'vise', ball: { x: a.ball.x, y: R, z: a.ball.z, vx: 0, vy: 0, vz: 0 }, from: { ...a.ball }, keeper: k && { ...k, x: 0, hx: 0, hy: 1, tx: 0, ty: 1, seen: false }, grain: a.grain ? { ...a.grain } : null, ev: [], out: null, end: 0 }; }
export const mateOf = S => S.a.mate && S.step === 0 ? S.a.mate : null;
export function kick(S, s) { S.shot = s; S.u = 0; S.k = 0; S.mode = 'trace'; S.hit = 0; S.touched = null; S.ev.push({ k: 'frappe', p: 1 / s.T }); }
const finish = (S, out, why) => { if (S.out) return; S.out = out; S.why = why; S.end = 0; S.ev.push({ k: out, why }); };
export function step(S, dt) {
  S.t += dt; const b = S.ball, K = S.keeper; if (S.out) S.end += dt; if (S.k < 0) { if (K) { K.x = K.amp ? Math.sin(S.t * K.w) * K.amp : 0; K.hx = K.x; K.hy = 1; } return; } S.k += dt;
  const px = b.x, py = b.y, pz = b.z;
  if (S.mode === 'trace') {
    S.u += dt / S.shot.T; const p = at(S.shot, S.u), i = 1 / dt; b.vx = (p[0] - b.x) * i; b.vy = (p[1] - b.y) * i; b.vz = (p[2] - b.z) * i; [b.x, b.y, b.z] = p;
    if (S.u >= 1) { const e = at(S.shot, 1), f = at(S.shot, .94), g = 1 / (.06 * S.shot.T); b.vx = (e[0] - f[0]) * g; b.vy = (e[1] - f[1]) * g; b.vz = (e[2] - f[2]) * g; S.mode = 'libre'; }
  } else {
    b.vy -= 11 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    if (b.y < R) { b.y = R; if (b.vy < -1.2) { S.ev.push({ k: 'rebond', v: -b.vy }); b.vy *= -.52; } else b.vy = 0; const f = Math.exp(-dt * (S.in ? 3 : 1.1)); b.vx *= f; b.vz *= f; }
    if (S.in) { const w = GOAL.w / 2 - R; if (b.z < -1.5) { b.z = -1.5; b.vz *= -.12; b.vx *= .4; b.vy *= .5; } if (Math.abs(b.x) > w) { b.x = Math.sign(b.x) * w; b.vx *= -.2; } if (b.y > GOAL.h - R) { b.y = GOAL.h - R; b.vy = 0; } }
  }
  const g = S.grain; if (g && !g.got && !S.out && H(b.x - g.x, b.y - g.y, b.z - g.z) < .75) { g.got = true; S.ev.push({ k: 'grain', x: g.x, y: g.y, z: g.z }); }
  if (K) guard(S, K, b, dt);
  if (S.out) return;
  const M = mateOf(S); if (M && S.k > .15 && H(b.x - M.x, b.z - M.z) < MATE && b.y < 1.9) { S.out = 'passe'; S.end = 0; S.ev.push({ k: 'passe' }); S.mode = 'pied'; return; }
  // adversaires et bottes de paille
  for (const f of S.a.foes) {
    const x = foeAt(f, S.t), h = hop(f, S.k), hw = f.k === 'botte' ? .85 : .4; if (Math.abs(b.z - f.z) > .3 + R || Math.abs(b.x - x) > hw + R * .75 || b.y > h + f.h + R * .6 || b.y < h - R * .4) continue;
    if (f === S.touched && S.k - S.hit < .4) continue; S.touched = f; S.hit = S.k; S.mode = 'libre'; b.z = f.z + (b.vz < 0 ? 1 : -1) * (.32 + R); b.vz *= -.3; b.vx = b.vx * .3 + (b.x - x) * 3; b.vy = Math.abs(b.vy) * .3 + 2; S.ev.push({ k: 'mur', f }); finish(S, 'rate', f.k === 'botte' ? 'paille' : 'mur'); return;
  }
  if (K && pz > KZ && b.z <= KZ) {
    const u = (pz - KZ) / (pz - b.z), x = mix(px, b.x, u), y = mix(py, b.y, u), sx = K.hx - K.x, sy = K.hy - .75, q = clamp(((x - K.x) * sx + (y - .75) * sy) / Math.max(1e-6, sx * sx + sy * sy), 0, 1);
    if (H(x - K.x - sx * q, y - .75 - sy * q) < K.r + R * .6) { S.mode = 'libre'; b.x = x; b.y = y; b.z = KZ + .05; b.vz = 3.5 + Math.abs(b.vz) * .12; b.vx = (x - K.x) * 3.2; b.vy = 2.2; S.ev.push({ k: 'arret' }); finish(S, 'rate', 'arret'); return; }
  }
  if (pz > 0 && b.z <= 0) {
    const u = pz / (pz - b.z), x = mix(px, b.x, u), y = mix(py, b.y, u), w = GOAL.w / 2, ax = Math.abs(x);
    if (S.a.holes) {
      const ho = S.a.holes.find(o => H(x - holeAt(o, S.t), y - o.y) < o.r - R * .35); if (ho) return score(S, x, y, true);
      if (ax < w + .1 && y < GOAL.h + .1) { b.z = R; b.vz = Math.abs(b.vz) * .25; b.vy = 1; S.mode = 'libre'; S.ev.push({ k: 'bache', x, y }); finish(S, 'rate', 'bache'); return; }
    }
    if (ax < w - R * .55 && y < GOAL.h - R * .55) return score(S, x, y, ax > w - 1.45 && y > GOAL.h - 1.1);
    if (ax < w + R + .06 && y < GOAL.h + R + .06) { b.z = R; b.vz = Math.abs(b.vz) * .45; b.vx = ax > w - R ? b.vx * -.4 : b.vx; b.vy = y > GOAL.h - R ? 1.5 : b.vy; S.mode = 'libre'; S.ev.push({ k: 'poteau', x, y }); finish(S, 'rate', 'poteau'); return; }
    finish(S, 'rate', y > GOAL.h && ax < w + 1 ? 'dessus' : 'cote'); return;
  }
  if (S.mode === 'libre' && (S.k > 3.4 || H(b.vx, b.vy, b.vz) < 1.1 && b.y < R + .05)) finish(S, 'rate', 'court');
}
function score(S, x, y, top) { S.in = true; S.mode = 'libre'; const b = S.ball; b.vz = Math.max(b.vz, -11); S.top = top; S.sx = x; S.sy = y; finish(S, 'but'); }
// Le gardien prolonge le ballon en ligne droite : une frappe enroulée le trompe, une frappe rapide ne lui laisse pas le temps.
function guard(S, K, b, dt) {
  if (S.out === 'passe' || S.in || S.k < K.reac || b.z < KZ) return; const M = mateOf(S);
  if (M) K.tx = clamp(b.x * .22, -1, 1); else if (b.vz < -.5 && !S.out) { const t = (b.z - KZ) / -b.vz, e = Math.min(1, dt * 9); K.seen = true; K.tx += (clamp(b.x + b.vx * t, -GOAL.w / 2, GOAL.w / 2) - K.tx) * e; K.ty += (clamp(b.y + b.vy * t - 4 * t * t * (S.mode === 'libre'), .3, GOAL.h) - K.ty) * e; } else if (!K.seen) return;
  const go = (v, to, s) => v + clamp(to - v, -s * dt, s * dt); K.x = go(K.x, clamp(K.tx, -2.4, 2.4), K.v * .6); if (M) { K.hx = K.x; return; }
  const dx = K.tx - K.x, dy = K.ty - .75, l = Math.max(1, H(dx, dy) / K.reach); K.hx = go(K.hx, K.x + dx / l, K.v * 1.5); K.hy = go(K.hy, .75 + dy / l, K.v * 1.2);
}
/** Après une passe réussie : la coéquipière a le ballon. */
export function relay(S) { const M = S.a.mate; S.step = 1; S.from = { x: M.x, z: M.z }; Object.assign(S.ball, { x: M.x, y: R, z: M.z, vx: 0, vy: 0, vz: 0 }); S.out = null; S.k = -1; S.mode = 'vise'; S.grain = null; }
