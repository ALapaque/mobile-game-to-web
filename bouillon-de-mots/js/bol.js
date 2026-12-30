// La soupe : une vraie petite surface d'eau. Une grille de hauteurs propage les ondes, puis chaque point est éclairé.
const N = 112, S = N * 2, H = N / 2;
export class Bol {
  constructor() {
    this.h = new Float32Array(N * N); this.v = new Float32Array(N * N); this.gx = new Float32Array(N * N); this.gy = new Float32Array(N * N); this.in = new Uint8Array(N * N);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) this.in[y * N + x] = Math.hypot(x - H + .5, y - H + .5) < H - 1.5 ? 1 : 0;
    this.cv = Object.assign(document.createElement('canvas'), { width: S, height: S }); this.g = this.cv.getContext('2d'); this.img = this.g.createImageData(S, S); this.px = new Uint32Array(this.img.data.buffer);
    // Volutes de la soupe, et reflet d'une fenêtre à quatre carreaux que les ondes déforment
    const r = Array.from({ length: 7 }, (_, i) => [Math.sin(i * 2.4) * (2 + i), Math.cos(i * 2.4) * (2 + i), i * 1.7]); this.noise = new Float32Array(S * S); this.edge = new Float32Array(S * S); this.env = new Float32Array(S * S);
    const soft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const u = (x + .5) / S * 2 - 1, v = (y + .5) / S * 2 - 1, d = Math.hypot(u, v), i = y * S + x; let s = 0, w = Math.sin(u * 3 + v * 2) * .5; for (const [a, b, c] of r) s += Math.sin(u * a + v * b + c + w * 2) / 7;
      this.noise[i] = s; this.edge[i] = 1 - .34 * soft(.72, 1, d) + .2 * (u * .5 + v * .85) * d;
      const p = u * .86 + v * .34, q = v * .94 - u * .3, box = (a, b, c, e) => soft(a - .03, a + .03, p) * soft(b + .03, b - .03, p) * soft(c - .03, c + .03, q) * soft(e + .03, e - .03, q);
      this.env[i] = (box(-.70, -.53, -.62, -.42) + box(-.49, -.32, -.62, -.42) + box(-.70, -.53, -.38, -.18) + box(-.49, -.32, -.38, -.18)) * .62 + .16 * soft(.74, .9, d) * soft(.2, .9, u * .6 + v * .8);
    }
    this.max = 0;
  }
  teinte(clair, base, fond) { // table de couleurs, du fond de la soupe à la crête d'une onde
    const p = [fond, base, clair].map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))); this.lut = new Uint8Array(256 * 3);
    for (let i = 0; i < 256; i++) { const t = i / 127.5, a = t < 1 ? p[0] : p[1], b = t < 1 ? p[1] : p[2], f = t < 1 ? t : t - 1; for (let k = 0; k < 3; k++) this.lut[i * 3 + k] = a[k] + (b[k] - a[k]) * f; }
  }
  /** Pousse la surface en (u, v), de -1 à 1. */
  touche(u, v, force, r = 3) {
    const cx = (u + 1) * H, cy = (v + 1) * H; this.max = 1;
    for (let y = Math.max(1, cy - r * 2 | 0); y < Math.min(N - 1, cy + r * 2); y++) for (let x = Math.max(1, cx - r * 2 | 0); x < Math.min(N - 1, cx + r * 2); x++) { const d = ((x - cx) ** 2 + (y - cy) ** 2) / (r * r); this.v[y * N + x] -= force * Math.exp(-d) * (1 - d * .5); }
  }
  avance() {
    if (this.max < .0015) return; const { h, v } = this; let m = 0;
    for (let y = 1; y < N - 1; y++) for (let i = y * N + 1, e = i + N - 2; i < e; i++) if (this.in[i]) v[i] = (v[i] + ((h[i - 1] + h[i + 1] + h[i - N] + h[i + N]) * .25 - h[i]) * .42) * .985;
    for (let i = 0; i < h.length; i++) if (this.in[i]) { h[i] = (h[i] + v[i]) * .998; const a = Math.abs(h[i]); if (a > m) m = a; } this.max = m;
  }
  pente(u, v) { const x = Math.min(N - 2, Math.max(1, (u + 1) * H | 0)), y = Math.min(N - 2, Math.max(1, (v + 1) * H | 0)), i = y * N + x; return [this.h[i + 1] - this.h[i - 1], this.h[i + N] - this.h[i - N], this.h[i]]; }
  peint(t) {
    const { h, px, noise, edge, env, lut, gx: GX, gy: GY } = this, sx = Math.sin(t * .13) * 9 | 0, sy = Math.cos(t * .11) * 9 | 0;
    for (let y = 1; y < N - 1; y++) for (let i = y * N + 1, e = i + N - 2; i < e; i++) { GX[i] = h[i + 1] - h[i - 1]; GY[i] = h[i + N] - h[i - N]; }
    for (let y = 2; y < S - 2; y++) {
      const y0 = (y - 1 >> 1) * N, fy = y & 1 ? .25 : .75, ny = Math.min(S - 1, Math.max(0, y + sy)) * S;
      for (let x = 2; x < S - 2; x++) {
        const o = y * S + x, i = y0 + (x - 1 >> 1), fx = x & 1 ? .25 : .75, a = (1 - fx) * (1 - fy), b = fx * (1 - fy), c = (1 - fx) * fy, d = fx * fy;
        const gx = GX[i] * a + GX[i + 1] * b + GX[i + N] * c + GX[i + N + 1] * d, gy = GY[i] * a + GY[i + 1] * b + GY[i + N] * c + GY[i + N + 1] * d;
        let q = (118 + noise[ny + Math.min(S - 1, Math.max(0, x + sx))] * 58 + (gx * .55 + gy * .85) * 330) * edge[o]; q = q < 0 ? 0 : q > 255 ? 255 : q | 0;
        const X = x + gx * 120, Y = y + gy * 120; let w = 0;
        if (X >= 0 && Y >= 0 && X < S - 1 && Y < S - 1) { const X0 = X | 0, Y0 = Y | 0, u = X - X0, v = Y - Y0, k = Y0 * S + X0; w = (env[k] * (1 - u) + env[k + 1] * u) * (1 - v) + (env[k + S] * (1 - u) + env[k + S + 1] * u) * v; }
        q *= 3; px[o] = 0xff000000 | (lut[q + 2] + (255 - lut[q + 2]) * w) << 16 | (lut[q + 1] + (255 - lut[q + 1]) * w) << 8 | (lut[q] + (255 - lut[q]) * w);
      }
    }
    this.g.putImageData(this.img, 0, 0);
  }
}
