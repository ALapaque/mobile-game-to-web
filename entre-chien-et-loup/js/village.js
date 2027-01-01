// Le village en 3D : il montre l'histoire, sans rien savoir des règles ni des rôles. main.js lui dit l'heure, le plan de caméra et l'état des fenêtres.
import { T, U, G, P, pose, range, fusionne, matiere, toile, grain, LIEU, RUE, TORCHE, YEUX, FIXE } from './formes.js';
import { maison3d, LIEUX, lanternes, sapin3d, arbre3d, puits3d, meule3d, potager3d, passant3d, LOUP } from './batir.js';

const PAS = 5.6, MARCHE = 2.3, RANGS = 4, PZ = -RANGS * PAS - 2.4, PY = RANGS * MARCHE;   // les rangées montent la colline, la place est en haut
const PIERRES = ['#9d8f86', '#8a7d78', '#ab9c8c', '#93857a'];
const lisse = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mele = (a, b, k) => a + (b - a) * k;
/** Hauteur du sol : une terrasse par rangée, la place, puis la crête. */
function sol(x, z) {
  let y = 0; for (let r = 0; r < RANGS; r++) y += MARCHE * lisse(-r * PAS - 1.7, -r * PAS - 2.7, z);
  const bord = Math.max(0, Math.abs(x) - 12); y += lisse(0, 26, bord) * (5 + 2.4 * Math.sin(z * .16 + x * .05)) - lisse(6, 26, z) * 3.5;
  y += lisse(PZ - 9, PZ - 27, z) * (9 + 2.2 * Math.sin(x * .17 + 1) + 1.3 * Math.sin(x * .41)); return y;
}
const HEURES = {
  soir: { haut: '#5a3f86', bas: '#ff9a55', brume: '#c06a5c', ciel: '#ffb98a', terre: '#54305a', h: 1.75, sol: '#ffb066', s: 2.9, dir: [-13, 11, 9], astre: '#ffe0a0', ou: [-.42, .22, -1], etoiles: .12, rue: .85, soir: .75, f0: 34, f1: 118 },
  nuit: { haut: '#061a2c', bas: '#1b5366', brume: '#123d4e', ciel: '#4f86c0', terre: '#142440', h: 1.15, sol: '#a9c8ff', s: 1.5, dir: [10, 15, 7], astre: '#fff3d2', ou: [.3, .5, -1], etoiles: 1, rue: 1, soir: 1, f0: 26, f1: 92 },
  aube: { haut: '#7f86c4', bas: '#ffcfa0', brume: '#d9a9a4', ciel: '#ffd9c4', terre: '#6b5a80', h: 2.1, sol: '#ffd2a0', s: 2.3, dir: [14, 9, 6], astre: '#fff2cc', ou: [.36, .2, -1], etoiles: .05, rue: .35, soir: .6, f0: 24, f1: 96 },
  jour: { haut: '#5fb3cf', bas: '#d9f0dc', brume: '#a9d3c8', ciel: '#e4f6ff', terre: '#6d8a5a', h: 2.3, sol: '#fff0cf', s: 2.9, dir: [9, 17, 9], astre: '#fff8dc', ou: [.4, .62, -1], etoiles: 0, rue: 0, soir: .12, f0: 40, f1: 130 },
};
for (const h of Object.values(HEURES)) { for (const k of ['haut', 'bas', 'brume', 'ciel', 'terre', 'sol', 'astre']) h[k] = new T.Color(h[k]); h.dir = new T.Vector3(...h.dir); h.ou = new T.Vector3(...h.ou).normalize(); }

const FACE = `vec4 vue = viewMatrix * vec4(c, 1.); vue.xy += position.xy * t; gl_Position = projectionMatrix * vue;`;
export async function ouvre(canvas, { lent, calme = false } = {}) {
  const rendu = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFShadowMap; rendu.shadowMap.autoUpdate = false;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, .5, .4, 260), mat = matiere(), H = Math.PI / 2; scene.fog = new T.Fog(0, 30, 100);
  const hemi = new T.HemisphereLight(0xffffff, 0x888888, 2), astre = new T.DirectionalLight(0xffffff, 3); scene.add(hemi, astre, astre.target); astre.target.position.set(0, 5, -12); Object.assign(astre.shadow.camera, { left: -21, right: 21, top: 21, bottom: -21, near: 1, far: 80 }); astre.shadow.mapSize.set(2048, 2048); astre.shadow.bias = -.0006; astre.shadow.normalBias = .05;
  const mesh = (l, o = {}) => { const m = new T.Mesh(l.isBufferGeometry ? l : fusionne(l), mat); m.castShadow = o.ombre !== false; m.receiveShadow = true; m.frustumCulled = false; (o.dans || scene).add(m); return m; };

  /* le ciel : dégradé, étoiles, nuages et astre dans une seule sphère */
  const C = { haut: { value: new T.Color() }, bas: { value: new T.Color() }, astre: { value: new T.Color() }, ou: { value: new T.Vector3() }, taille: { value: 1 }, etoiles: { value: 0 }, eclair: { value: 0 }, couvert: { value: 0 }, uT: U.uT, uGrain: { value: grain } };
  const ciel = new T.Mesh(new T.SphereGeometry(200, 24, 16), new T.ShaderMaterial({ uniforms: C, side: T.BackSide, depthWrite: false, depthTest: false, fog: false, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 haut, bas, astre, ou; uniform float taille, etoiles, eclair, couvert, uT; uniform sampler2D uGrain; varying vec3 d;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main(){ vec3 n = normalize(d); vec3 c = mix(bas, haut, smoothstep(-.02, .62, n.y));
      vec2 q = vec2(atan(n.x, -n.z), n.y) * 42.; vec2 i = floor(q); float r = h(i); vec2 o = fract(q) - vec2(.2 + .6 * h(i + 3.), .2 + .6 * h(i + 7.)); c += etoiles * (1. - couvert) * step(.72, r) * smoothstep(.09 * r, .0, length(o)) * (.6 + .4 * sin(uT * 1.3 + r * 60.)) * smoothstep(.02, .3, n.y);
      vec3 a = normalize(ou), u = normalize(cross(vec3(0., 1., 0.), a)), w = cross(a, u); vec2 p = vec2(dot(n, u), dot(n, w)) / (.085 * taille); float l = length(p), dev = step(0., dot(n, a));
      c += astre * dev * (exp(-l * .8) * .2 + exp(-l * 2.2) * .22) * (1. - couvert * .8);
      float taches = smoothstep(.34, .3, length(p - vec2(-.3, .25))) + smoothstep(.22, .18, length(p - vec2(.35, -.1))) + smoothstep(.17, .13, length(p - vec2(-.05, -.5))) + smoothstep(.12, .09, length(p - vec2(.3, .5)));
      c = mix(c, astre * (1. - .13 * taches), dev * smoothstep(1.02, .98, l) * (1. - couvert * .85));
      float b = texture2D(uGrain, vec2(atan(n.x, -n.z) * .55 + uT * .0025, n.y * 2.3)).r; float nu = smoothstep(.52 - couvert * .3, .8 - couvert * .2, b) * smoothstep(.0, .16, n.y) * (.42 + couvert * .5); c = mix(c, mix(bas, haut, .42) * 1.06, nu);
      c += eclair * vec3(.55, .62, .75); gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }` })); ciel.renderOrder = -10; ciel.frustumCulled = false; scene.add(ciel);

  /* le sol : un seul relief, avec les ruelles peintes dessus */
  const W = 74, D = 84, ZC = -18, plan = toile(1024, 1024, () => { }), peint = plan.image.getContext('2d');
  { const g = new T.PlaneGeometry(W, D, 74, 104).rotateX(-H).translate(0, 0, ZC), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, sol(a.getX(i), a.getZ(i))); g.computeVertexNormals(); const n = a.count; g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); const f = new Float32Array(n * 4); for (let i = 0; i < n; i++) f[i * 4] = FIXE; g.setAttribute('fx', new T.BufferAttribute(f, 4)); const m = new T.Mesh(g, matiere({ map: plan, flatShading: false })); m.receiveShadow = true; m.castShadow = false; m.frustumCulled = false; scene.add(m); }
  const px = x => (x + W / 2) / W * 1024, pz = z => (z - ZC + D / 2) / D * 1024;
  let graine = 1; const R = () => (graine = graine * 16807 % 2147483647) / 2147483647, semer = n => { graine = n; };
  function peins(xs, rangs) {
    const c = peint; semer(77); c.fillStyle = '#6d8f4e'; c.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 900; i++) { c.fillStyle = ['#7d9c55', '#5c8048', '#86a35a', '#66894b'][i % 4]; c.globalAlpha = .35; c.beginPath(); c.ellipse(R() * 1024, R() * 1024, 4 + R() * 16, 3 + R() * 9, R() * 3, 0, 7); c.fill(); }
    c.globalAlpha = 1; c.lineCap = c.lineJoin = 'round'; const voie = (pts, l) => { for (const [k, f] of [[l * 13.8 + 7, '#8f7a4a'], [l * 13.8, '#cfae7b']]) { c.strokeStyle = f; c.lineWidth = k; c.beginPath(); pts.forEach(([x, z], i) => c[i ? 'lineTo' : 'moveTo'](px(x), pz(z))); c.stroke(); } };
    const bout = Math.max(...xs) + 3; { for (let r = 0; r < rangs; r++) voie([[-bout, ligne(r) + 2.3], [0, ligne(r) + 2.4], [bout, ligne(r) + 2.3]], 1); for (const x of voies) voie([[x, 24], [x * 1.04, 8], [x, ligne(rangs - 1) - 2], [x * .8, PZ + 3]], 1.35); }
    c.fillStyle = '#8f7a4a'; c.beginPath(); c.ellipse(px(0), pz(PZ + 1), 150, 88, 0, 0, 7); c.fill(); c.fillStyle = '#c9b08a'; c.beginPath(); c.ellipse(px(0), pz(PZ + 1), 145, 83, 0, 0, 7); c.fill();
    for (let i = 0; i < 1500; i++) { const a = R() * 7, u = Math.sqrt(R()) * .97; c.fillStyle = ['#b89f7c', '#d8c29d', '#bda889', '#a89070'][i % 4]; c.beginPath(); c.ellipse(px(0) + Math.cos(a) * 143 * u, pz(PZ + 1) + Math.sin(a) * 81 * u, 3.4, 2.4, R(), 0, 7); c.fill(); }
    for (let i = 0; i < 2600; i++) { const x = R() * 1024, y = R() * 1024; c.fillStyle = i % 9 ? (i % 2 ? '#8fb061' : '#577a42') : ['#f7ecd4', '#e8b84a', '#d98cb8'][i % 3]; c.fillRect(x, y, 1.6, i % 9 ? 4 : 2); } plan.needsUpdate = true;
  }

  /* la forêt, plantée une fois pour toutes */
  semer(4242); const M = new T.Matrix4(), Q = new T.Quaternion(), O = new T.Object3D(), libre = (x, z) => Math.abs(x) > 11.5 + R() * 3 || z < PZ - 7.5 || (z > 9 && Math.abs(x) > 5 + R() * 3);
  for (const [f, n] of [[sapin3d, 190], [arbre3d, 46]]) { const m = new T.InstancedMesh(fusionne(f()), mat, n); let i = 0; while (i < n) { const x = (R() - .5) * 66, z = 20 - R() * 74; if (!libre(x, z) || (f === arbre3d && z < PZ - 6)) continue; const y = sol(x, z), s = .8 + R() * .75; if (z < PZ - 9 && x > 5 && x < 20) continue; if (z > 6 && Math.abs(x) < 10) continue; O.position.set(x, y - .1, z); O.rotation.set(0, R() * 6, 0); O.scale.set(s, s * (.9 + R() * .4), s); O.updateMatrix(); m.setMatrixAt(i++, O.matrix); } m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
  { const crete = (z, h, c, k) => { const s = [[-120, -6]]; for (let i = 0; i <= 60; i++) { const x = -120 + i * 4; s.push([x, h + Math.sin(i * k) * 4 + Math.sin(i * k * 2.7 + 1) * 2.2 + (i % 2) * 1.1]); } s.push([120, -6]); const m = mesh([P(G.plaque(s, 1), c, [0, 0, z])], { ombre: false }); m.receiveShadow = false; }; crete(-72, 21, '#4a6a62', .55); crete(-92, 29, '#5e7a78', .37); }

  const SOIR = { value: 1 };
  /* les lueurs : fenêtres, lanternes et leurs flaques de lumière. Leur force suit uM, sans travail pour le téléphone */
  function lueurs(max, plat) {
    const q = new T.PlaneGeometry(2, 2), g = new T.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); const A = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4), B = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); g.setAttribute('a', A); g.setAttribute('b', B); g.instanceCount = 0;
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { uM: U.uM, uT: U.uT, soir: SOIR }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `attribute vec4 a, b; uniform vec4 uM[21]; uniform float uT, soir; varying vec2 u; varying vec3 k; void main(){ u = position.xy; k = b.rgb * soir * uM[int(b.w + .5)].x * (.93 + .07 * sin(uT * 7. + a.x * 5.) * sin(uT * 3.1 + a.z)); vec3 c = a.xyz; float t = a.w; if (k.r + k.g + k.b < .004) { gl_Position = vec4(2., 2., 2., 1.); return; } ${plat ? 'gl_Position = projectionMatrix * viewMatrix * vec4(c + vec3(position.x, 0., -position.y) * t, 1.);' : FACE} }`,
      fragmentShader: `varying vec2 u; varying vec3 k; void main(){ float r = length(u); gl_FragColor = vec4(k * pow(max(0., 1. - r), 2.), 1.);
      #include <colorspace_fragment>
      }` })); m.frustumCulled = false; m.renderOrder = 5; scene.add(m); const col = new T.Color(); let i = 0;
    return { vide(n = 0) { i = n; }, met(x, y, z, t, c, f, k) { if (i >= max) return; col.set(c).multiplyScalar(f); A.setXYZW(i, x, y, z, t); B.setXYZW(i++, col.r, col.g, col.b, k); }, fin() { g.instanceCount = i; A.needsUpdate = B.needsUpdate = true; }, get n() { return i; } };
  }
  const halo = lueurs(150), flaque = lueurs(60, true);

  /* fumées et brume */
  const fg = (max, frag, vert, o = {}) => { const q = new T.PlaneGeometry(2, 2), g = new T.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); const A = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); g.setAttribute('a', A); g.instanceCount = 0; const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { uM: U.uM, uT: U.uT, uVent: U.uVent, teinte: { value: new T.Color() }, force: { value: 1 } }, transparent: true, depthWrite: false, vertexShader: vert, fragmentShader: frag })); m.frustumCulled = false; m.renderOrder = o.ordre || 3; scene.add(m); return { m, A, g }; };
  const fumee = fg(18 * 4, `uniform vec3 teinte; varying vec2 u; varying float f; void main(){ float r = length(u); gl_FragColor = vec4(teinte, f * smoothstep(1., .1, r));
    #include <colorspace_fragment>
    }`, `attribute vec4 a; uniform vec4 uM[21]; uniform float uT, uVent; varying vec2 u; varying float f; void main(){ u = position.xy; float s = floor(a.w), v = fract(uT * .16 + fract(a.w) + s * .37); vec3 c = a.xyz + vec3(v * v * 1.3 * uVent + sin(v * 7. + s) * .12, v * 2.6, 0.); float t = .16 + v * .55; f = .42 * sin(v * 3.14) * uM[int(s)].x; ${FACE} }`);
  const brume = fg(7, `uniform vec3 teinte; uniform float force; varying vec2 u; void main(){ float r = length(u); gl_FragColor = vec4(teinte, force * smoothstep(1., .0, r));
    #include <colorspace_fragment>
    }`, `attribute vec4 a; uniform float uT; varying vec2 u; void main(){ u = position.xy; vec4 v = viewMatrix * vec4(a.xyz + vec3(sin(uT * .06 + a.w) * 5., 0., 0.), 1.); v.xy += position.xy * vec2(13., 2.1); gl_Position = projectionMatrix * v; }`);
  semer(5); for (let i = 0; i < 7; i++) { const z = 7 - i * 5.6; brume.A.setXYZW(i, (R() - .5) * 14, Math.max(0, sol(0, z)) + .7, z, i * 1.7); } brume.g.instanceCount = 7;

  /* pluie, neige, farine et confettis : tout est calculé par la carte graphique */
  const meteo = (() => { const n = 700, q = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); const a = new Float32Array(n * 4); semer(31); for (let i = 0; i < n * 4; i++) a[i] = R(); g.setAttribute('a', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = 0;
    const u = { uT: U.uT, chute: { value: 1 }, taille: { value: new T.Vector2(.05, .05) }, derive: { value: 0 }, teinte: { value: new T.Color() }, force: { value: 1 }, fete: { value: 0 }, oeil: { value: new T.Vector3() } }, m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: `attribute vec4 a; uniform float uT, chute, derive, fete; uniform vec2 taille; uniform vec3 oeil; varying vec2 v; varying vec3 k; uniform vec3 teinte;
      void main(){ v = position.xy * 2.; vec3 b = vec3(26., 20., 26.), p = a.xyz * b; p.y -= uT * chute * (.8 + .5 * a.w); p.x += uT * derive + sin(uT * (.5 + a.w) + a.x * 40.) * (1. - step(6., chute)) * .8; p = mod(p - oeil, b) - b * .5 + oeil; k = mix(teinte, a.w < .33 ? vec3(1., .3, .22) : a.w < .66 ? vec3(1., .72, .2) : vec3(.35, .8, .72), fete);
      vec4 q = viewMatrix * vec4(p, 1.); q.xy += position.xy * taille * mix(1., .4 + abs(sin(uT * 4. + a.x * 30.)), fete); gl_Position = projectionMatrix * q; }`, fragmentShader: `uniform float force, fete; varying vec2 v; varying vec3 k; void main(){ gl_FragColor = vec4(k, force * mix(smoothstep(1., .3, length(v)), 1., fete));
      #include <colorspace_fragment>
      }` })); m.frustumCulled = false; m.renderOrder = 6; scene.add(m);
    return { u, met(t, n, chute, tx, ty, derive, c, force) { g.instanceCount = t ? n : 0; m.visible = !!t; if (t) { u.chute.value = chute; u.taille.value.set(tx, ty); u.derive.value = derive; u.teinte.value.set(c); u.force.value = force; u.fete.value = t === 'fete' ? 1 : 0; } } }; })();
  const TEMPS = { pluie: ['pluie', 700, 17, .018, .62, -2.4, '#a9c6d8', .5], neige: ['neige', 620, 1.15, .11, .11, -.3, '#ffffff', .95], farine: ['farine', 90, .25, .06, .06, .5, '#fff4dc', .7], fete: ['fete', 160, .9, .12, .16, .2, '#ffffff', 1] };

  /* le loup sur la crête */
  const loup = new T.Group(), tete = new T.Group(), CRETE = new T.Vector3(13, 0, PZ - 21.5); CRETE.y = sol(CRETE.x, CRETE.z) + 1.1; mesh(LOUP.corps(), { dans: loup, ombre: false }); mesh(LOUP.tete(), { dans: tete, ombre: false }); tete.position.set(-1.02, 2.45, 0); loup.add(tete); loup.position.copy(CRETE); loup.scale.setScalar(1.55); scene.add(loup); loup.visible = false;
  // Des yeux dans la forêt, au hasard des arbres
  const YX = [[-13, -4], [13.5, -9], [-15, -17], [14, -20], [-12, 6], [12.5, 4]].map(([x, z]) => [x, sol(x, z) + 1, z]);

  /* ---------- ce qui dépend des joueurs et du conte ---------- */
  let maisons = [], voies = [0], cols = 3, rangs = 3, corps, meuble, foule, ks = '', conte = '', lieu, mobiles = {}, socle = 0, socleP = 0;
  const ligne = r => -(RANGS - 1 - r) * PAS;   // la première rangée est tout en haut, près de la place
  const jette = m => { if (m) { scene.remove(m); m.geometry.dispose(); } };
  function peuple(l) {
    const s = l.join(); if (s === ks) return; ks = s; const n = l.length; cols = n < 10 ? 3 : 4; rangs = Math.ceil(n / cols); const ex = cols === 3 ? 5.1 : 4.7; voies = cols === 3 ? [-2.55, 2.55] : [-4.7, 0, 4.7]; semer(n * 7 + 3);
    const xs = [...Array(cols).keys()].map(i => (i - (cols - 1) / 2) * ex), pieces = [], decor = []; maisons = []; halo.vide(); flaque.vide(); let f = 0;
    l.forEach((k, i) => {
      const r = Math.floor(i / cols), reste = r === rangs - 1 ? n - r * cols : cols, x = (reste < cols ? (i % cols - (reste - 1) / 2) * ex : xs[i % cols]) + (R() - .5) * .35, z = ligne(r) + (R() - .5) * .3, y = sol(x, z) + .05, ry = (R() - .5) * .22, b = maison3d(k), c = Math.cos(ry), q = Math.sin(ry), la = ([a, h, d]) => [x + a * c + d * q, y + h, z - a * q + d * c];
      pieces.push(range(pose(b.l, [x, y, z], ry), i)); maisons.push({ x, y, z, ry, haut: b.haut }); for (const v of b.vues) halo.met(...la(v), 1.25 * v[3], '#ff9a3c', .36, i); flaque.met(...la([b.vues[0][0] * .7, .1, 2.1]), 1.9, '#ff9a3c', .42, i);
      if (b.fume) for (let j = 0; j < 4; j++) fumee.A.setXYZW(f++, ...la(b.fume), i + j * .2499);
    });
    fumeN = f;
    for (let r = 0; r < RANGS; r++) { const y0 = sol(0, ligne(r)); if (r >= rangs) for (const x of xs) decor.push(pose([[meule3d, puits3d, potager3d, meule3d][Math.floor(R() * 4)]()], [x + (R() - .5), y0, ligne(r) + (R() - .5)], (R() - .5) * .6)); else if (r === rangs - 1 && n % cols) for (const s of [-1, 1]) if (n % cols < cols - 1 || cols === 4) decor.push(pose([(s < 0 ? puits3d : potager3d)()], [s * ((n % cols + 1) / 2 * ex), y0, ligne(r) + .2])); }
    for (let r = 0; r < rangs; r++) for (const [i, x] of voies.entries()) if ((i + r) % 2 === 0 || voies.length < 3) { const X = x + (i % 2 ? -.95 : .95), z = ligne(r) + 1.75, y = sol(X, z); decor.push(pose([lanternes(0, 0, 0)], [X, y, z], i % 2 ? Math.PI : 0)); const d = i % 2 ? -.4 : .4; halo.met(X + d, y + 1.65, z, 1.15, '#ffb04a', .55, RUE); flaque.met(X + d, y + .1, z, 2.1, '#ffa040', .4, RUE); }
    // Un muret de pierre derrière chaque rangée, et des marches dans les ruelles
    for (let r = 0; r < RANGS; r++) { const z = -r * PAS - 1.62, y = r * MARCHE, bord = Math.max(...xs) + 4.2, coupes = [-bord, ...voies.flatMap(x => [x - .72, x + .72]), bord]; for (let i = 0; i < coupes.length; i += 2) for (let x = coupes[i]; x < coupes[i + 1] - .1;) { const w = Math.min(.8 + R() * .7, coupes[i + 1] - x), h1 = MARCHE * (.45 + R() * .12); decor.push(P(G.boite(w - .03, h1, .55), PIERRES[Math.floor(R() * 4)], [x + w / 2, y + h1 / 2 - .05, z - R() * .06]), P(G.boite(w - .03, MARCHE - h1 + .25, .5), PIERRES[Math.floor(R() * 4)], [x + w / 2, y + h1 + (MARCHE - h1) / 2 + .08, z - R() * .06])); x += w; }
      for (const x of voies) for (let i = 0; i < 6; i++) decor.push(P(G.boite(1.42, .4, .5), PIERRES[i % 4], [x, y + (i + .5) * MARCHE / 6 - .06, z + .85 - i * .36])); }
    socle = halo.n; socleP = flaque.n; jette(corps); jette(meuble); corps = mesh(pieces); meuble = mesh(decor); peins(xs, rangs); conte = ''; lieuDe(dernierLieu);
  }
  // Le temps qu'il fait dans chaque conte : ce qui tombe du ciel selon l'heure, le vent, la brume. Un lieu peut aussi donner le sien.
  const CLIMATS = { cloche: { brume: .5 }, auberge: { pluie: 1, vent: 2.2, couvert: .8, brume: .3, tombe: { soir: 'pluie', nuit: 'pluie' } }, reveillon: { neige: 1, couvert: .3, brume: .2, tombe: { soir: 'neige', nuit: 'neige', aube: 'neige', jour: 'neige' } }, moulin: { vent: .25, tombe: { soir: 'farine', nuit: 'farine', aube: 'farine', jour: 'farine' } }, bal: { tombe: { soir: 'fete' } } };
  let climat = {}, anime = null;
  let fumeN = 0, dernierLieu = 'cloche';
  /** Le lieu du conte, en haut du village, et le temps qu'il y fait. */
  function lieuDe(id) {
    dernierLieu = id; if (id === conte) return; conte = id; if (lieu) { scene.remove(lieu); lieu.traverse(o => o.geometry?.dispose()); } const d = LIEUX[id](); lieu = new T.Group(); mobiles = {}; const s = id === 'cloche' || id === 'reveillon' ? .86 : .95; lieu.position.set(0, sol(0, PZ) - .05, PZ - 1.5); lieu.scale.setScalar(s); scene.add(lieu); mesh(range(d.l, LIEU, true), { dans: lieu });
    for (const [l, p, nom] of d.mobiles) { const m = mesh(range(l, LIEU), { dans: lieu, ombre: false }); m.position.set(...p); mobiles[nom] = m; }
    halo.vide(socle); flaque.vide(socleP); const y = lieu.position.y, z = lieu.position.z; for (const [a, b, c, t] of d.lueurs) halo.met(a * s, y + b * s, z + c * s, t * s, '#ff9d3e', .42, LIEU); flaque.met(0, y + .12, z + 5, 5, '#ff9a3c', .4, LIEU); for (const [a, b, c] of YX) for (const e of [-.14, .14]) halo.met(a + e, b, c, .2, '#ffe35a', 1.6, YEUX);
    let f = fumeN; if (d.fume) for (let j = 0; j < 4; j++) fumee.A.setXYZW(f++, d.fume[0] * s, y + d.fume[1] * s, z + d.fume[2] * s, LIEU + j * .2499); fumee.g.instanceCount = f; fumee.A.needsUpdate = true;
    placeFoule(); halo.fin(); flaque.fin(); climat = { ...CLIMATS[id], ...d.climat }; anime = d.anime?.(lieu, s); U.uNeige.value = climat.neige || 0; U.uPluie.value = climat.pluie || 0; U.uVent.value = climat.vent ?? 1; C.couvert.value = climat.couvert || 0; temps(); ombres();
  }
  function temps() { const t = climat.tombe?.[heure]; meteo.met(...(t ? TEMPS[t] : [null])); brume.m.material.uniforms.force.value = (climat.brume ?? .16) * { nuit: 1, aube: 1.1, soir: .55, jour: .2 }[heure]; }

  /* les villageois, un par joueur encore là, réunis sur la place avec leurs torches */
  let gens = [], fete = 0; const TEINTES = ['#d8402f', '#2f6f73', '#f0a35e', '#6a2f45', '#87a86b', '#e8c23f', '#24476b', '#d98cb8', '#c79b74', '#a893c9', '#4d6b3c', '#efb43c', '#5b3c8c', '#9fd3dc', '#b9512b', '#dedede'].map(c => new T.Color(c));
  { foule = new T.InstancedMesh(fusionne(passant3d()), mat, 16); foule.castShadow = false; foule.receiveShadow = true; foule.frustumCulled = false; foule.count = 0; foule.setColorAt(0, TEINTES[0]); scene.add(foule); }
  function placeFoule() { const n = gens.length; gens.forEach((g, i) => { const a = (i + .5) / n * Math.PI - Math.PI / 2, r = i % 2 ? 4.3 : 5.5; g.x = Math.sin(a) * r * 1.15; g.z = PZ + 4.4 + Math.cos(a) * r * .55 - 1.2; g.y = sol(g.x, g.z); g.ry = Math.atan2(-g.x, PZ + 3 - g.z); foule.setColorAt(i, TEINTES[g.i % 16]); halo.met(g.x + .45 * Math.cos(g.ry), g.y + 1.62, g.z - .45 * Math.sin(g.ry), .85, '#ff8a30', .7, TORCHE); }); foule.count = n; if (n) foule.instanceColor.needsUpdate = true; }

  /* ---------- l'heure ---------- */
  let heure = 'soir', dh = 1; const A = {}, cible = () => HEURES[heure], pris = { h: 0 }; for (const k of ['haut', 'bas', 'brume', 'ciel', 'terre', 'sol', 'astre']) A[k] = HEURES.soir[k].clone(); A.dir = HEURES.soir.dir.clone(); A.ou = HEURES.soir.ou.clone(); for (const k of ['h', 's', 'etoiles', 'rue', 'soir', 'f0', 'f1']) A[k] = HEURES.soir[k]; let D0 = null;
  function teinte(k) { const c = cible(); if (D0 && k < 1) { for (const n of ['haut', 'bas', 'brume', 'ciel', 'terre', 'sol', 'astre', 'dir', 'ou']) A[n].copy(D0[n]).lerp(c[n], k); for (const n of ['h', 's', 'etoiles', 'rue', 'soir', 'f0', 'f1']) A[n] = mele(D0[n], c[n], k); } else for (const n in A) A[n]?.copy ? A[n].copy(c[n]) : A[n] = c[n]; }
  let ombreA = true; const ombres = () => { ombreA = true; };

  /* ---------- la caméra ---------- */
  // Chaque plan rend [œil, regard, ouverture, décalage vertical] pour l'instant t en secondes
  const v = (x, y, z) => new T.Vector3(x, y, z), pl = () => lieu ? lieu.position : v(0, PY, PZ), va = (t, d) => calme ? .35 : lisse(0, 1, t / d), bat = (t, d) => calme ? 0 : Math.sin(t / d * 6.2832); let cadrage = null, porte = 0, sens = 1;
  const PLANS = {
    accueil: t => [v(-3.4 + bat(t, 50) * 1.6, 3.4, 23), v(0, 6.2, -8), 46, .2],
    place: t => { const p = pl(), a = -.5 + va(t, 40) * 1; return [v(Math.sin(a) * 24, p.y + (gens.length ? 10.5 : 5) + va(t, 40), p.z + Math.cos(a) * 27), v(0, p.y + (gens.length ? 3.2 : 4.6), p.z + (gens.length ? 1.5 : 0)), 40, .32]; },
    ruelle: t => { const u = va(t, 15), x = voies[voies.length - 1], z = mele(11, PZ + 8, u); const y = Math.min(PY, Math.max(0, -z / PAS * MARCHE)); return [v(x + Math.sin(u * 9) * .25, y + 3, z), v(mele(x, 0, u * u), y + mele(4, 5.5, u), z - 9), 58, .16]; },
    toits: t => { const u = va(t, 26); return [v(mele(-13, 13, u) * sens, 13.5, mele(2, -3, u)), v(mele(3, -3, u) * sens, 7, -14), 46, .3]; },
    foret: t => { const u = va(t, 24); return [v(-15.5 + u * 2, 7.2 + u, mele(5, -3, u)), v(2, 6.6, -14), 44, .24]; },
    lune: t => { const u = va(t, 9); return [v(8.6 + u, PY + 2.4, PZ + 7 - u * 2), v(CRETE.x - .6, CRETE.y + 2.6, CRETE.z), 40, .2]; },
    porte: t => { const m = maisons[porte] || maisons[0], u = va(t, 7), s = m.x > 0 ? -1 : 1, d = mele(15.5, 12, u); return [v(m.x + s * mele(4.6, 2.4, u), m.y + mele(7.4, 5.3, u), m.z + d), v(m.x, m.y + 1.9, m.z), 36, .16]; },
    hameau: () => cadrage || PLANS.toits(0),
  };
  /** Cadre toutes les maisons dans le rectangle libre de l'écran (en px), vu du haut de la vallée. */
  function cadre(rect) {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight, f = 30, th = Math.tan(f * Math.PI / 360), as = w / h; let mieux = null;
    for (const inc of [.5, .62, .75, .88, 1.02, .4, .3, .22]) {
      const d = v(0, Math.sin(inc), Math.cos(inc)), hv = v(0, Math.cos(inc), -Math.sin(inc)), pts = []; for (const m of maisons) for (const [x, y, z] of [[-1.75, -.5, 1.9], [1.75, -.5, 1.9], [-1.5, m.haut, 0], [1.5, m.haut, 0]]) pts.push(v(m.x + x, m.y + y, m.z + z));
      const centre = v(0, sol(0, -8), -8); let lo = 20, hi = 140; const boite = D => { const e = centre.clone().addScaledVector(d, D); let a = 9, b = -9, c = 9, g = -9; for (const p of pts) { const q = p.clone().sub(e), z = -q.dot(d), X = q.x / z / th / as, Y = q.dot(hv) / z / th; a = Math.min(a, X); b = Math.max(b, X); c = Math.min(c, Y); g = Math.max(g, Y); } return [a, b, c, g]; };
      for (let i = 0; i < 14; i++) { const D = (lo + hi) / 2, [a, b, c, g] = boite(D); (b - a) * w / 2 <= rect.width && (g - c) * h / 2 <= rect.height ? hi = D : lo = D; }
      if (!mieux || hi < mieux.D * .985) { const [a, b, c, g] = boite(hi); mieux = { D: hi, e: centre.clone().addScaledVector(d, hi), centre, sx: (a + b) / 2 - ((rect.left + rect.width / 2) / w * 2 - 1), sy: (c + g) / 2 - (1 - (rect.top + rect.height / 2) / h * 2) }; }
    }
    cadrage = [mieux.e, mieux.centre, f, mieux.sy, mieux.sx]; if (nomPlan === 'hameau') de = null, duree = duree < 1 ? duree : 1; }
  let nomPlan = 'accueil', tp = 0, de = null, tv = 0, duree = 0, ici = PLANS.accueil(0);
  function plan3(nom, o = {}) { if (o.maison != null) porte = o.maison; else if (nom === nomPlan && !o.force) return; if (nom === 'toits') sens = -sens; de = ici; nomPlan = nom; tp = 0; tv = 0; duree = calme || o.coupe ? 0 : o.duree ?? 2.6; reveil(); }
  const melange = (a, b, k) => { const e = a[0].clone().lerp(b[0], k), l = a[0].distanceTo(b[0]); e.y += Math.sin(k * Math.PI) * Math.min(7, l * .16); return [e, a[1].clone().lerp(b[1], k), mele(a[2], b[2], k), mele(a[3], b[3], k), mele(a[4] || 0, b[4] || 0, k)]; };

  /* ---------- les fenêtres ---------- */
  const E = Array.from({ length: 21 }, () => ({ x: 1, y: 0, z: 0, tremble: false })); E[LIEU].x = 1; E[FIXE].x = 1; E[TORCHE].x = 0; E[YEUX].x = 0;
  const ETATS = { eveil: [1, 0], dort: [.015, 0], noire: [0, 1], tremble: [1, 0, true], ferme: [.12, 0] };
  function fenetre(i, etat) { const e = E[i], [x, y, t] = ETATS[etat]; if (!e) return; e.x = x; e.y = y; e.tremble = !!t; reveil(); }

  /* ---------- les effets ---------- */
  const F = { hurle: 0, orage: 0, glas: 0, douze: 0, secoue: 0, fin: 0 };
  function effet(k) { if (k === 'hurle') { F.hurle = 4.4; loup.visible = true; } if (k === 'orage') F.orage = 1.3; if (k === 'glas') F.glas = 2.8; if (k === 'douze') F.douze = 3.6; if (k === 'clous') F.secoue = .8; if (k === 'casse') F.secoue = .5; reveil(); }
  let kLoup = 0;

  /* ---------- la boucle ---------- */
  let t = 0, avant = 0, ratio = Math.min(devicePixelRatio || 1, 2), marche = false, endormi = false, demande = 0, lw = 0, lh = 0, bouge = true, riche = true, taille = 1; const suivis = new Set(), tmp = v(0, 0, 0), ombreDir = v(0, 0, 0);
  const mesure = { n: 0, t: 0, d: 0 }, stats = { images: 0 };
  function dimension() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || (w === lw && h === lh && rendu.getPixelRatio() === ratio)) return false; lw = w; lh = h; rendu.setPixelRatio(ratio); rendu.setSize(w, h, false); cam.aspect = w / h; return true; }
  /** Si le téléphone ne suit pas : moins de points, puis plus d'ombres ni de brume, puis le décor en papier. */
  function surveille(dt) {
    if (mesure.fini || dt > .25 || document.hidden) return; mesure.t += dt; if (++mesure.n < 45) return; const m = mesure.t / mesure.n; mesure.t = mesure.n = 0; if (m < .024) { mesure.d = 0; return; } if (++mesure.d < 2) return; mesure.d = 0;
    if (m > .07 && !riche) { mesure.fini = true; lent?.(); return; }
    // Baisser n'a rien changé : c'est le téléphone qui se limite (économie d'énergie), on rend la finesse
    if (mesure.avant && m > mesure.avant * .93 && m < .045) { ratio = mesure.ratio; mesure.fini = true; return; }
    mesure.avant = m; mesure.ratio = ratio; if (ratio > 1) ratio = Math.max(1, ratio - .35); else if (riche) { riche = false; astre.castShadow = false; brume.m.visible = false; } else mesure.fini = true;
  }
  function image(maintenant) {
    demande = 0; if (!marche || endormi) return; demande = requestAnimationFrame(image); const dv = (maintenant - avant) / 1000, vif = tv < duree || dh < 1 || F.hurle > 0 || F.orage > 0 || F.secoue > 0 || nomPlan === 'ruelle' || (nomPlan === 'porte' && tp < 7); if (avant && !vif && dv < .03) return; avant = maintenant; if (vif && dv > 0) surveille(dv); dessine(Math.min(.3, Math.max(0, dv)));
  }
  function dessine(dt) {
    if (dimension()) bouge = true; t += dt; if (!calme) U.uT.value = t; const k = 1 - Math.exp(-dt * 6);
    if (dh < 1) { dh = calme ? 1 : Math.min(1, dh + dt / 2.6); teinte(lisse(0, 1, dh)); } hemi.color.copy(A.ciel); hemi.groundColor.copy(A.terre); hemi.intensity = A.h * (C.couvert.value ? .9 : 1); astre.color.copy(A.sol); astre.intensity = A.s * (1 - C.couvert.value * .45); astre.position.copy(astre.target.position).addScaledVector(A.dir, 2.1); scene.fog.color.copy(A.brume); const recul = Math.max(0, cam.position.distanceTo(astre.target.position) - 32); scene.fog.near = A.f0 + recul; scene.fog.far = A.f1 + recul * 1.4; C.haut.value.copy(A.haut); C.bas.value.copy(A.bas); C.astre.value.copy(A.astre); C.etoiles.value = A.etoiles; SOIR.value = A.soir;
    if (ombreA || ombreDir.distanceToSquared(A.dir) > (dh < 1 ? .6 : .001)) { ombreDir.copy(A.dir); ombreA = false; if (riche) rendu.shadowMap.needsUpdate = true; }
    // fenêtres
    E[RUE].x = A.rue; for (let i = 0; i < 21; i++) { const e = E[i], u = U.uM.value[i]; let x = e.x; if (e.tremble) x = calme ? .4 : Math.sin(t * 17) + Math.sin(t * 7.3) > .1 ? .95 : .12; if (i === YEUX) x = heure === 'nuit' && (t * .31) % 1 < .8 && (t * 7) % 9 > .35 ? 1 : 0; u.x += (x - u.x) * (e.tremble ? .7 : k); u.y += (e.y - u.y) * k * .6; u.z += (e.z - u.z) * k; }
    // loup, éclair, cloche, moulin, horloge
    if (F.hurle > 0) F.hurle -= dt; kLoup += ((F.hurle > .5 || F.meute ? 1 : 0) - kLoup) * Math.min(1, dt * 3.2); if (kLoup < .01 && F.hurle <= 0) loup.visible = false; loup.position.set(CRETE.x + (1 - kLoup) * 1.2, CRETE.y - (1 - kLoup) * 5.5, CRETE.z); tete.rotation.z = -kLoup * (1.02 + (calme ? 0 : Math.sin(t * 9) * .025));
    if (F.orage > 0) { F.orage -= dt; const u = 1.3 - F.orage; C.eclair.value = calme ? .2 : Math.max(0, u < .08 ? 1 : u < .16 ? .2 : 1.1 - u * 1.1); } else C.eclair.value = 0; hemi.intensity += C.eclair.value * 3.2;
    F.glas = Math.max(0, F.glas - dt); F.douze = Math.max(0, F.douze - dt); const vole = Math.min(1, F.glas) + Math.min(1, F.douze); if (mobiles.cloche) mobiles.cloche.rotation.z = calme ? 0 : Math.sin(t * (vole ? 4.6 : 1.3)) * (.07 + vole * .5); if (mobiles.ailes) mobiles.ailes.rotation.z = -t * (calme ? 0 : heure === 'nuit' ? .75 : .3); if (mobiles.aiguille) mobiles.aiguille.rotation.z = F.douze > 0 ? 0 : .11 + (t % 1 < .12 ? .035 : 0);
    anime?.(calme ? 0 : t, heure);
    // la foule
    if (foule.count) { for (let i = 0; i < foule.count; i++) { const g = gens[i]; O.position.set(g.x, g.y + (calme ? 0 : fete ? Math.abs(Math.sin(t * 5 + i * 1.3)) * .55 : Math.abs(Math.sin(t * 1.1 + i)) * .05), g.z); O.rotation.set(0, g.ry + (fete ? Math.sin(t * 3 + i) * .5 : Math.sin(t * .5 + i * 2) * .25), 0); O.scale.setScalar(1.1); O.updateMatrix(); foule.setMatrixAt(i, O.matrix); } foule.instanceMatrix.needsUpdate = true; }
    // caméra
    tp += dt; const but = PLANS[nomPlan](tp); if (tv < duree) { tv += dt; ici = de ? melange(de, but, lisse(0, 1, tv / duree)) : but; bouge = true; } else { if (nomPlan !== 'hameau' || ici !== but) bouge = true; ici = but; }
    if (bouge || F.secoue > 0) { const [o, r, f, sy, sx = 0] = ici; cam.position.copy(o); if (F.secoue > 0 && !calme) { cam.position.x += Math.sin(t * 60) * F.secoue * .22; cam.position.y += Math.cos(t * 51) * F.secoue * .16; } cam.lookAt(r); cam.fov = f; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] = sx; cam.projectionMatrix.elements[9] = sy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(); }
    F.secoue = Math.max(0, F.secoue - dt); ciel.position.copy(cam.position); meteo.u.oeil.value.copy(cam.position).addScaledVector(cam.getWorldDirection(tmp), 13);
    // la lune vient se placer derrière le loup
    C.ou.value.copy(A.ou); taille += ((kLoup > .02 ? 1.8 : 1) - taille) * Math.min(1, dt * 3); if (kLoup > .01) { tmp.set(CRETE.x - .8, CRETE.y + 4.4, CRETE.z).sub(cam.position).normalize(); C.ou.value.lerp(tmp, Math.min(1, kLoup * 1.05)).normalize(); } C.taille.value = taille; if (heure === 'nuit' || kLoup > .3) C.astre.value.lerp(HEURES.nuit.astre, kLoup);
    fumee.m.material.uniforms.teinte.value.copy(A.ciel).lerp(A.brume, .35); brume.m.material.uniforms.teinte.value.copy(A.brume).lerp(A.ciel, .3);
    rendu.render(scene, cam); stats.images++; if (bouge) { bouge = false; for (const f of suivis) f(); } }
  const reveil = () => { if (marche && !endormi && !demande) { avant = 0; demande = requestAnimationFrame(image); } };

  /* ---------- les photos des maisons, pour les listes ---------- */
  async function photos() {
    const L = 150, Hh = 190, s = new T.Scene(), c = new T.PerspectiveCamera(24, L / Hh, 1, 60), h = new T.HemisphereLight(0xfff2e0, 0x7d6a80, 2.3), d = new T.DirectionalLight(0xffe2b8, 2.6); d.position.set(-5, 8, 9); s.add(h, d); c.position.set(3.2, 4.4, 12.4); c.lookAt(.05, 1.95, 0); rendu.setPixelRatio(1); rendu.setSize(L * 8, Hh * 2, false); rendu.setClearColor(0, 0); rendu.setScissorTest(true); const n0 = U.uNeige.value; U.uNeige.value = 0; U.uPluie.value = 0; const g = U.uM.value[0].clone(); U.uM.value[0].set(1, 0, 0, 0); U.uM.value[FIXE].set(1, 0, 0, 0); U.uM.value[RUE].set(1, 0, 0, 0);
    for (let k = 0; k < 16; k++) { const m = new T.Mesh(fusionne(range(maison3d(k).l, 0)), mat); s.add(m); const x = (k % 8) * L, y = (1 - Math.floor(k / 8)) * Hh; rendu.setViewport(x, y, L, Hh); rendu.setScissor(x, y, L, Hh); rendu.render(s, c); s.remove(m); m.geometry.dispose(); }
    const p = document.createElement('canvas'); p.width = L * 8; p.height = Hh * 2; p.getContext('2d').drawImage(canvas, 0, 0); rendu.setScissorTest(false); U.uM.value[0].copy(g); U.uNeige.value = n0; lw = 0; rendu.setPixelRatio(ratio); rendu.setViewport(0, 0, 1, 1); const b = await new Promise(ok => p.toBlob(ok)); return URL.createObjectURL(b);
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); marche = false; lent?.(); });

  const url = await photos();
  return {
    photos: url, peuple, lieu: lieuDe, plan: plan3, cadre, fenetre, effet, stats,
    get nom() { return nomPlan; }, get ratio() { return ratio; }, get riche() { return riche; }, infos: () => ({ ...rendu.info.render, geometries: rendu.info.memory.geometries, textures: rendu.info.memory.textures }),
    heure(h) { if (h === heure && dh >= 1) return; D0 = {}; for (const n in A) D0[n] = A[n]?.clone ? A[n].clone() : A[n]; heure = h; dh = 0; temps(); reveil(); },
    choisis(i) { for (let j = 0; j < 16; j++) E[j].z = j === i ? 1 : 0; reveil(); },
    foule(l, joie = false) { fete = joie; E[TORCHE].x = l ? 1 : 0; if (JSON.stringify(gens.map(g => g.i)) !== JSON.stringify(l || [])) { gens = (l || []).map(i => ({ i })); const c = conte; conte = ''; lieuDe(c || dernierLieu); } },
    meute(o) { F.meute = o; if (o) loup.visible = true; },
    /** Place des maisons à l'écran, en px : [centre x, haut, bas, largeur] */
    ou(i) { const m = maisons[i]; if (!m) return null; const e = (x, y, z) => { tmp.set(m.x + x, m.y + y, m.z + z).project(cam); return [(tmp.x + 1) / 2 * lw, (1 - tmp.y) / 2 * lh]; }, a = e(0, m.haut, 0), b = e(0, -.1, 1.5), c = e(-2.3, 1, 1), d = e(2.3, 1, 1); return [b[0], a[1], b[1], d[0] - c[0]]; },
    suit(f) { suivis.add(f); }, bouge() { bouge = true; reveil(); }, voyage: () => tv < duree,
    marche(o) { if (o === marche) return; marche = o; avant = 0; if (o) reveil(); else { cancelAnimationFrame(demande); demande = 0; } }, dors(o) { if (o === endormi) return; endormi = o; if (o) { cancelAnimationFrame(demande); demande = 0; } else reveil(); },
    une() { dessine(0); }, avance(s) { for (let i = 0; i < s * 20; i++) dessine(.05); },
  };
}
