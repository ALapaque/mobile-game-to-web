// L'étang : fond de galets, carpes, ondes, reflets et nénuphars, en WebGL. Aucun objet n'est créé pendant la partie.
import { KOIS, drawKoi, CW, CH } from './carpes.js';
import { rng } from './regles.js';
const AW = CW * 4, AH = CH * 4 + 512, SEG = 14, MAXR = 12, MAXQ = 900;
const VS = 'attribute vec2 p;attribute vec3 u;uniform vec2 R;varying vec3 v;void main(){v=u;gl_Position=vec4(p.x/R.x*2.-1.,1.-p.y/R.y*2.,0,1);}';
const FS = 'precision mediump float;varying vec3 v;uniform sampler2D T;uniform vec4 C;void main(){vec4 c=texture2D(T,v.xy);gl_FragColor=mix(c,vec4(C.rgb*c.a,c.a),C.a)*v.z;}';
const WATER = `precision highp float;varying vec3 v;uniform sampler2D T;uniform vec2 R;uniform float t;uniform vec4 O[${MAXR}];
float net(vec2 q){float s=0.,a=1.;for(int i=0;i<3;i++){q+=vec2(sin(q.y*1.31+t*.55+s),cos(q.x*1.17-t*.47))*.62;float r=1.-abs(sin(q.x)+sin(q.y*1.07+.6))*.5;s+=a*r*r*r*r*r;a*=.6;q=mat2(.82,.57,-.57,.82)*q*1.32;}return s;}
void main(){vec2 p=v.xy*R,n=vec2(sin(p.y*.021+t*.9)+.6*sin(p.x*.034-t*.7),cos(p.x*.019-t*.8)+.6*cos(p.y*.031+t*.6))*.22;float crest=0.;
for(int i=0;i<${MAXR};i++){vec4 o=O[i];if(o.w>0.){vec2 d=p-o.xy;float l=length(d)+.01,k=l-o.z*150.,e=exp(-abs(k)*.045)*exp(-o.z*1.5)*o.w,w=sin(k*.19)*e;n+=d/l*w*1.5;crest+=max(0.,cos(k*.19))*e;}}
vec3 c=texture2D(T,vec2(p.x+n.x*7.,R.y-p.y-n.y*7.)/R).rgb;float a=net((p+n*16.)*.016);c+=vec3(.30,.42,.34)*a*a*.34;
c+=vec3(.75,.95,.9)*crest*.28;c+=vec3(.6,.85,.8)*smoothstep(.36,.6,n.y+n.x*.5)*.05;
vec2 q=v.xy-.5;c*=1.06-dot(q,q)*.75;gl_FragColor=vec4(c,1);}`;

export function pond(cv) {
  let gl, prog, water, fbo, ftex, atlas, floor, vb, ib, W = 1, H = 1, scale = 1, slow = 0, time = 0, ready = false, bloom = 0, party = false;
  const vert = new Float32Array(MAXQ * 4 * 5), kois = [], waves = Array.from({ length: MAXR }, () => ({ x: 0, y: 0, t: 9, s: 0 })), wv = new Float32Array(MAXR * 4), food = []; let nq = 0, wi = 0, call = { x: 0, y: 0, t: 0 }, pads = [];
  const rnd = rng(77);

  function shader(vs, fs) {
    const pr = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(pr, h); }
    gl.bindAttribLocation(pr, 0, 'p'); gl.bindAttribLocation(pr, 1, 'u'); gl.linkProgram(pr); const u = {}; for (const n of ['R', 'T', 'C', 't', 'O']) u[n] = gl.getUniformLocation(pr, n); return { pr, u };
  }
  function texture(src, w, h) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); return t;
  }
  function setup() {
    gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return false;
    prog = shader(VS, FS); water = shader(VS, WATER);
    vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, vert.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 20, 8);
    const ix = new Uint16Array(MAXQ * 6); for (let i = 0; i < MAXQ; i++) ix.set([0, 1, 2, 2, 1, 3].map(k => k + i * 4), i * 6); ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
    atlas = texture(paintAtlas()); floor = texture(paintFloor()); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); fbo = null; ready = true; return true;
  }
  function target() {
    const w = Math.round(W * scale), h = Math.round(H * scale); cv.width = w; cv.height = h; if (!ready) return; if (ftex) gl.deleteTexture(ftex); ftex = texture(null, w, h); fbo ||= gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ftex, 0);
  }
  function resize(w, h) {
    W = w; H = h; scale = Math.min(devicePixelRatio || 1, 2) * (slow ? .5 : .8); const m = Math.min(W, H);
    pads = [[.02, .3, .17, .4, 0], [.13, .335, .1, 2.2, 1], [1.0, .62, .19, 1.5, 0], [.9, .7, .11, 3.6, 1], [.05, .8, .15, 5, 1], [.93, .16, .12, 4.2, 0], [.5, 1.0, .16, .9, 0]].map(([x, y, r, a, f]) => ({ x: x * W, y: y * H, r: Math.min(r * m * 1.05, 120), a, f, vx: 0, vy: 0, ox: 0, oy: 0 })); target();
  }

  /* sommets */
  const put = (x, y, u, v, a) => { const o = nq++ * 5; vert[o] = x; vert[o + 1] = y; vert[o + 2] = u; vert[o + 3] = v; vert[o + 4] = a; };
  function quad(x, y, w, h, rot, sx, sy, sw, sh, a = 1) { const c = Math.cos(rot), s = Math.sin(rot); for (const [i, j] of CORNERS) { const px = (i - .5) * w, py = (j - .5) * h; put(x + px * c - py * s, y + px * s + py * c, (sx + i * sw) / AW, (sy + j * sh) / AH, a); } }
  const CORNERS = [[0, 0], [1, 0], [0, 1], [1, 1]];
  function flush(p, tex, tint) { gl.useProgram(p.pr); gl.uniform2f(p.u.R, W, H); if (tint) gl.uniform4f(p.u.C, ...tint); gl.bindTexture(gl.TEXTURE_2D, tex); gl.bufferSubData(gl.ARRAY_BUFFER, 0, vert.subarray(0, nq * 5)); gl.drawElements(gl.TRIANGLES, nq / 4 * 6, gl.UNSIGNED_SHORT, 0); }
  const NONE = [0, 0, 0, 0], SHADE = [.01, .10, .13, 1];

  /* carpes */
  const ys = new Float32Array(SEG + 1), xs = new Float32Array(SEG + 1), ns = new Float32Array(SEG + 1);
  function swim(k, dt) {
    let tx, ty, want = 26 + k.v * 10, turn = 1.1; const calm = call.t > 0;
    const bite = food.length ? food.reduce((a, f) => Math.hypot(f.x - k.x, f.y - k.y) < Math.hypot(a.x - k.x, a.y - k.y) ? f : a) : null;
    if (bite) { tx = bite.x; ty = bite.y; want = 105 + k.v * 30; turn = 3.4; const d = Math.hypot(tx - k.x, ty - k.y); if (d < k.len * .5) want *= .55; if (d < k.len * .42) { food.splice(food.indexOf(bite), 1); ripple(tx, ty, .5); k.gulp = 1; api.onbite?.(); } }
    else if (calm) { const a = k.id * 2.4 + time * .5; tx = call.x + Math.cos(a) * k.len * .9; ty = call.y + Math.sin(a) * k.len * .9; want = Math.hypot(tx - k.x, ty - k.y) > 60 ? 80 : 40; turn = 2.2; }
    else { k.wait -= dt; if (k.wait < 0 || Math.hypot(k.tx - k.x, k.ty - k.y) < 40) { k.wait = 5 + rnd() * 7; k.tx = W * (-.05 + rnd() * 1.1); k.ty = H * (.03 + rnd() * .94); } tx = k.tx; ty = k.ty; }
    for (const o of kois) if (o !== k) { const dx = k.x - o.x, dy = k.y - o.y, d = Math.hypot(dx, dy) || 1; if (d < k.len * .55) { tx += dx / d * 60; ty += dy / d * 60; } }
    let da = Math.atan2(ty - k.y, tx - k.x) - k.a; da = Math.atan2(Math.sin(da), Math.cos(da)); const rate = Math.max(-turn, Math.min(turn, da * 1.6)); k.w += (rate - k.w) * Math.min(1, dt * 4); k.a += k.w * dt;
    k.s += (want * (1 - Math.min(.45, Math.abs(da) * .2)) - k.s) * Math.min(1, dt * 1.6); k.x += Math.cos(k.a) * k.s * dt; k.y += Math.sin(k.a) * k.s * dt; k.ph += dt * (2.2 + k.s * .062);
  }
  function mesh(k, dx, dy, grow) {
    // Le corps suit une ligne courbée par le virage et ondule de plus en plus vers la queue
    const L = k.len * grow, amp = L * (.045 + Math.min(.05, k.s * .0004)); let a = k.a, x = k.x + Math.cos(a) * L * .45 + dx, y = k.y + Math.sin(a) * L * .45 + dy;
    for (let i = 0; i <= SEG; i++) { const t = i / SEG; xs[i] = x; ys[i] = y; ns[i] = a; const wave = Math.sin(k.ph - t * 4.2) * amp * t * t * 2.2; xs[i] += -Math.sin(k.a) * wave; ys[i] += Math.cos(k.a) * wave; a = k.a - k.w * .42 * t; x -= Math.cos(a) * L / SEG; y -= Math.sin(a) * L / SEG; }
    const h = L * CH / CW / 2, u0 = (k.id % 4) * CW, v0 = (k.id >> 2) * CH;
    for (let i = 0; i < SEG; i++) for (const j of [i, i + 1]) { const p = Math.max(0, j - 1), q = Math.min(SEG, j + 1), tx = xs[p] - xs[q], ty = ys[p] - ys[q], l = Math.hypot(tx, ty) || 1, nx = -ty / l * h, ny = tx / l * h, u = (u0 + CW - 1 - j / SEG * (CW - 2)) / AW; put(xs[j] - nx, ys[j] - ny, u, (v0 + 1) / AH, k.show); put(xs[j] + nx, ys[j] + ny, u, (v0 + CH - 1) / AH, k.show); }
  }

  function ripple(x, y, s = 1) { const w = waves[wi = (wi + 1) % MAXR]; w.x = x; w.y = y; w.t = 0; w.s = s; for (const p of pads) { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1, f = s * 260 / (d + 60); p.vx += dx / d * f; p.vy += dy / d * f; } }
  function frame(dt, real) {
    if (!ready) return; time += dt;
    // Téléphone à la peine : on baisse la finesse de l'eau une fois pour toutes
    if (!slow && time > 2) { frame.n = (frame.n || 0) * .98 + (real > .026 ? 1 : 0); if (frame.n > 24) { slow = 1; resize(W, H); } }
    if (call.t > 0) call.t -= dt; bloom += ((party ? 1 : 0) - bloom) * Math.min(1, dt * 2.2);
    for (const k of kois) { swim(k, dt); k.show = Math.min(1, k.show + dt * .8); }
    for (let i = 0; i < MAXR; i++) { const w = waves[i]; w.t += dt; wv[i * 4] = w.x; wv[i * 4 + 1] = w.y; wv[i * 4 + 2] = w.t; wv[i * 4 + 3] = w.t < 3.5 ? w.s : 0; }
    gl.viewport(0, 0, cv.width, cv.height); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    const cover = Math.max(W, H / 2); nq = 0; for (const [i, j] of CORNERS) put(i * W, j * H, .5 + (i - .5) * W / cover, .5 + (j - .5) * H / 2 / cover, 1); flush(prog, floor, NONE);
    nq = 0; for (const k of kois) mesh(k, 9, 17, 1); for (const p of pads) quad(p.x + p.ox + 10, p.y + p.oy + 18, p.r * 2, p.r * 2, p.a, p.f * 512, CH * 4, 512, 512, .8); if (nq) { for (let i = 4; i < nq * 5; i += 5) vert[i] *= .5; flush(prog, atlas, SHADE); }
    if (kois.length) { nq = 0; for (const k of kois) mesh(k, 0, 0, 1); flush(prog, atlas, [.03, .30, .33, .13]); }
    if (food.length) { nq = 0; for (const f of food) { f.t += dt; quad(f.x, f.y, 11, 11, 0, 1536 + 256, CH * 4, 128, 128); } flush(prog, atlas, NONE); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); nq = 0; for (const [i, j] of CORNERS) put(i * W, j * H, i, j, 1);
    gl.useProgram(water.pr); gl.uniform1f(water.u.t, time); gl.uniform4fv(water.u.O, wv); flush(water, ftex);
    nq = 0; for (const p of pads) { p.vx -= (p.ox * 1.6 + p.vx * 1.4) * dt; p.vy -= (p.oy * 1.6 + p.vy * 1.4) * dt; p.ox += p.vx * dt; p.oy += p.vy * dt; const rot = p.a + Math.sin(time * .3 + p.a) * .05, x = p.x + p.ox + Math.sin(time * .5 + p.a * 3) * 2, y = p.y + p.oy; quad(x, y, p.r * 2, p.r * 2, rot, p.f * 512, CH * 4, 512, 512); const f = (p.f ? bloom : .75 + bloom * .25) * p.r * 1.35; if (f > 2) quad(x + p.r * .1, y - p.r * .06, f, f, -p.a + bloom * .5, 1024, CH * 4, 512, 512); }
    flush(prog, atlas, NONE);
  }
  const api = {
    resize, frame, ripple, food,
    stock(ids, fresh) {   // fresh : la nouvelle venue entre par le bord
      for (const id of ids) if (!kois.some(k => k.id === id)) { const edge = id === fresh, m = Math.min(W, H); kois.push({ id, x: edge ? -80 : W * (.1 + rnd() * .8), y: H * (edge ? .5 : .06 + rnd() * .88), a: edge ? 0 : rnd() * 6.28, w: 0, s: 30, v: rnd(), ph: rnd() * 6, len: Math.min(170, m * .33) * (.86 + rnd() * .28), tx: W / 2, ty: H / 2, wait: edge ? 4 : 0, show: edge ? 1 : 0, gulp: 0 }); }
      for (let i = kois.length - 1; i >= 0; i--) if (!ids.includes(kois[i].id)) kois.splice(i, 1);
    },
    come(x, y, t = 2.5) { call.x = x; call.y = y; call.t = t; },
    feed(x, y) { if (food.length > 14) return; for (let i = 0; i < 3; i++) food.push({ x: x + (rnd() - .5) * 46, y: y + (rnd() - .5) * 46, t: 0 }); ripple(x, y, .7); },
    party(v) { party = v; if (!v) food.length = 0; },
  };
  try { if (!setup()) return api; } catch (e) { console.warn(e); return api; }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = false; }); cv.addEventListener('webglcontextrestored', () => { ftex = null; setup(); target(); });
  return api;
}

/* ---------- images préparées une fois ---------- */
function paintAtlas() {
  const cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; const g = cv.getContext('2d');
  KOIS.forEach((k, i) => { g.save(); g.translate((i % 4) * CW, (i >> 2) * CH); g.beginPath(); g.rect(0, 0, CW, CH); g.clip(); drawKoi(g, k, rng(k.seed)); g.restore(); });
  // deux nénuphars
  for (const n of [0, 1]) {
    g.save(); g.translate(256 + n * 512, CH * 4 + 256); const r = 238, cut = n ? .2 : .32, [c1, c2, c3] = n ? ['#8fc75a', '#4f9a4c', '#2c6f45'] : ['#6db45c', '#33855a', '#1c5c4a']; g.beginPath(); g.moveTo(r * .06, 0);
    for (let i = 0; i <= 60; i++) { const a = cut + i / 60 * (6.283 - cut * 2), q = r * (1 + .012 * Math.sin(a * 9)); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath();
    const f = g.createRadialGradient(-60, -70, 10, 0, 0, r); f.addColorStop(0, c1); f.addColorStop(.7, c2); f.addColorStop(1, c3); g.fillStyle = f; g.fill(); g.save(); g.clip();
    g.strokeStyle = '#d9f0a855'; g.lineCap = 'round'; for (let i = 0; i < 17; i++) { const a = cut + (i + .5) / 17 * (6.283 - cut * 2); g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * .72, Math.sin(a) * r * .72); g.stroke(); g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(Math.cos(a) * r * .72, Math.sin(a) * r * .72); g.lineTo(Math.cos(a + s * .1) * r * .95, Math.sin(a + s * .1) * r * .95); g.stroke(); } }
    g.lineWidth = 10; g.strokeStyle = '#c8e89066'; g.beginPath(); g.arc(-4, -5, r - 6, 2.6, 5.2); g.stroke(); g.restore();
    for (const [x, y, q] of [[-90, 70, 15], [-60, 105, 8], [70, -120, 11]]) { const w = g.createRadialGradient(x - q * .3, y - q * .3, 1, x, y, q); w.addColorStop(0, '#fff'); w.addColorStop(.3, '#ffffff66'); w.addColorStop(1, '#ffffff22'); g.fillStyle = w; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }
    g.restore();
  }
  // lotus vu de dessus
  g.save(); g.translate(1024 + 256, CH * 4 + 256);
  for (const [n, len, w, c1, c2, o] of [[10, 226, 62, '#e8648c', '#f7a8bf', 0], [9, 178, 54, '#f07fa2', '#fbc3d2', .3], [7, 124, 44, '#f7a3bb', '#ffe3ea', .1]]) for (let i = 0; i < n; i++) { g.save(); g.rotate(o + i / n * 6.283); const f = g.createLinearGradient(0, 0, len, 0); f.addColorStop(0, '#fff0f2'); f.addColorStop(.5, c2); f.addColorStop(1, c1); g.fillStyle = f; g.shadowColor = '#5a102f66'; g.shadowBlur = 12; g.beginPath(); g.moveTo(14, 0); g.bezierCurveTo(len * .35, -w, len * .8, -w * .7, len, 0); g.bezierCurveTo(len * .8, w * .7, len * .35, w, 14, 0); g.fill(); g.restore(); }
  g.fillStyle = '#f3b63a'; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.fill(); g.fillStyle = '#ffe08a'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(Math.cos(i * 2.4) * Math.sqrt(i) * 9, Math.sin(i * 2.4) * Math.sqrt(i) * 9, 4.500, 0, 7); g.fill(); } g.restore();
  g.fillStyle = '#5c3a1c'; g.beginPath(); g.arc(1536 + 320, CH * 4 + 64, 58, 0, 7); g.fill(); g.fillStyle = '#b98148'; g.beginPath(); g.arc(1536 + 314, CH * 4 + 56, 44, 0, 7); g.fill();
  return cv;
}
function paintFloor() {
  const cv = document.createElement('canvas'), S = 1024; cv.width = S; cv.height = S * 2; const g = cv.getContext('2d'), r = rng(5); g.fillStyle = '#0c4446'; g.fillRect(0, 0, S, S * 2);
  const tones = ['#2a6d66', '#1f5d5c', '#3a7a6c', '#184f52', '#4b8472', '#25605f', '#5a8f79'];
  for (let i = 0; i < 1500; i++) {
    const x = r() * S, y = r() * S * 2, q = (10 + r() * r() * 46) * (.5 + i / 3000), a = r() * 3.14, k = .62 + r() * .3; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#04282c66'; g.beginPath(); g.ellipse(3, 5, q + 2, q * k + 2, 0, 0, 7); g.fill();
    g.fillStyle = tones[Math.floor(r() * tones.length)]; g.beginPath(); g.ellipse(0, 0, q, q * k, 0, 0, 7); g.fill(); g.rotate(-a); const f = g.createRadialGradient(-q * .3, -q * .35, 0, 0, 0, q); f.addColorStop(0, '#d9ffe03a'); f.addColorStop(.6, '#ffffff00'); f.addColorStop(1, '#0322284d'); g.fillStyle = f; g.beginPath(); g.arc(0, 0, q, 0, 7); g.save(); g.rotate(a); g.beginPath(); g.ellipse(0, 0, q, q * k, 0, 0, 7); g.restore(); g.fill(); g.restore();
  }
  g.fillStyle = '#0f585980'; g.fillRect(0, 0, S, S * 2); for (let i = 0; i < 9; i++) { const x = r() * S, y = r() * S * 2, q = 200 + r() * 260, f = g.createRadialGradient(x, y, 0, x, y, q); f.addColorStop(0, i % 2 ? '#03282e66' : '#3fa08a3a'); f.addColorStop(1, '#00000000'); g.fillStyle = f; g.fillRect(0, 0, S, S * 2); }
  return cv;
}
