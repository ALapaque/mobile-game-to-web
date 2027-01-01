// Monsieur Malemort en 3D. Sa tête est sculptée par tools/sculpte.py ; ici, on l'éclaire, on la fait parler et on éteint ses bougies une à une avec l'heure.
// Il ne sait rien du jeu : main.js lui donne la voix (bouche), l'heure, l'endroit où regarder, et ses apparitions.
import * as T from '../../dernier-pont/vendor/three.module.min.js';
// [x, y de la mèche, z, rayon]
const BOUGIES = [[-0.001, 1.38, -0.02, 0.1], [0.305, 1.13, 0.12, 0.085], [-0.327, 1.19, 0.1, 0.09], [0.18, 1.3, -0.42, 0.08], [-0.22, 1.16, -0.4, 0.085], [0.532, 1.04, -0.2, 0.075], [-0.537, 0.92, -0.18, 0.08]];
const ORDRE = [6, 3, 5, 4, 1, 2, 0];   // celle qui s'éteint d'abord ; la plus haute tient jusqu'au bout
const BRUIT = `float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float b3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float n3(vec3 p){ return b3(p) * .55 + b3(p * 2.1 + 3.) * .3 + b3(p * 4.3 + 7.) * .15; }`;
const MACHOIRE = `float ouvre = jaw * uBouche; { vec3 piv = vec3(0., -.32, -.05), r = transformed - piv; float an = ouvre * .42, c = cos(an), s = sin(an); transformed = piv + vec3(r.x * (1. - ouvre * .05), c * r.y - s * r.z, s * r.y + c * r.z); transformed.y -= ouvre * .05; }`;
export async function ouvre(canvas, { calme = false, force = false } = {}) {
  const d = await fetch(new URL('../modele/malemort.bin', import.meta.url)).then(r => r.ok ? r.arrayBuffer() : Promise.reject(new Error('modèle absent')));
  const rendu = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); rendu.toneMapping = T.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.; rendu.setClearColor(0x020203, 1);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 30), [nv, nf] = new Uint32Array(d, 0, 2), g = new T.BufferGeometry();
  const pos = new T.InterleavedBuffer(new Int16Array(d, 8, nv * 4), 4), nor = new T.InterleavedBuffer(new Int8Array(d, 8 + nv * 8, nv * 4), 4), ext = new T.InterleavedBuffer(new Uint8Array(d, 8 + nv * 12, nv * 4), 4);
  g.setAttribute('position', new T.InterleavedBufferAttribute(pos, 3, 0, true)); g.setAttribute('normal', new T.InterleavedBufferAttribute(nor, 3, 0, true)); g.setAttribute('ext', new T.InterleavedBufferAttribute(ext, 3, 0, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(d, 8 + nv * 16, nf * 3), 1));
  const U = { uBouche: { value: 0 }, uT: { value: 0 }, uFonte: { value: 0 }, uFeu: { value: 1 } }, tete = new T.Group(), corps = new T.Group(); corps.add(tete); scene.add(corps);
  const peau = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .5, metalness: 0 });
  peau.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 ext; varying vec3 vE, vP; uniform float uBouche, uFonte;`).replace('#include <begin_vertex>', `vec3 transformed = position * 2.; vP = transformed; vE = ext; float jaw = ext.z;
      { float f = uFonte * smoothstep(-.2, .9, transformed.z); transformed.y -= f * .09 * (.6 + .4 * sin(transformed.x * 5. + 1.)) * smoothstep(.3, -1.1, transformed.y); } ${MACHOIRE}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vE, vP; uniform float uT, uFonte, uFeu;\n${BRUIT}`)
      .replace('#include <normal_fragment_maps>', `{ vec3 q = vP, px = dFdx(vP), py = dFdy(vP); float k = 1. - vE.y;
#define RL(p) (n3((p) * 9.) * .012 + k * (n3((p) * vec3(38., 24., 38.)) * .0042 + b3((p) * 95.) * .0011))
        float a = RL(q), hx = RL(q + px) - a, hy = RL(q + py) - a; vec3 vx = dFdx(-vViewPosition), vy = dFdy(-vViewPosition), R1 = cross(vy, normal), R2 = cross(normal, vx); float det = dot(vx, R1); normal = normalize(abs(det) * normal - sign(det) * (hx * R1 + hy * R2)); }`)
      .replace('#include <color_fragment>', `{ float ao = vE.x, w = vE.y, n = n3(vP * 5.), m = n3(vP * 13. + 4.);
        vec3 chair = mix(vec3(.52, .50, .46), vec3(.35, .34, .34), smoothstep(.35, .7, n)); chair = mix(chair, vec3(.36, .17, .15), smoothstep(.55, .8, m) * .3);
        float veine = smoothstep(.022, .0, abs(n3(vP * 4.5 + 9.) - .5)) * (1. - w); chair = mix(chair, vec3(.13, .09, .15), veine * (.28 + uFonte * .6));
        float orb = smoothstep(.36, .12, length((vP - vec3(-.27, -.02, .72)) * vec3(1., 1.15, .8))); chair = mix(chair, vec3(.10, .03, .035), orb * .92);
        float lev = smoothstep(.1, .02, abs(vP.y - (-.70 + .62 * pow(abs(vP.x), 2.1)))) * smoothstep(.46, .34, abs(vP.x)) * smoothstep(.3, .6, vP.z); chair = mix(chair, vec3(.16, .04, .045), lev * .8);
        vec3 cire = mix(vec3(.66, .61, .52), vec3(.48, .42, .33), smoothstep(.3, .75, n)); chair = mix(chair, vec3(.05, .008, .01), smoothstep(1.05, .9, length((vP - vec3(0., -.66, .40)) / vec3(.34, .17, .30))));
        diffuseColor.rgb = mix(chair, cire, w) * mix(vec3(.05, .012, .01), vec3(1.), smoothstep(.1, 1., ao)); }`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = mix(.42 + .22 * n3(vP * 20.), .34, vE.y);`)
      // La cire laisse passer la lumière des flammes
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += vec3(1., .36, .07) * uFeu * vE.y * smoothstep(.75, 1.45, vP.y) * .55 * (.4 + .6 * vE.x);`);
  };
  const crane = new T.Mesh(g, peau); crane.frustumCulled = false; tete.add(crane);

  /* l'œil : sans paupière, minuscule pupille, et l'autre qui luit sous la cire */
  const oeil = new T.Mesh(new T.SphereGeometry(.152, 32, 24), new T.MeshStandardMaterial({ roughness: .08 }));
  oeil.material.onBeforeCompile = s => { s.uniforms.uT = U.uT; s.uniforms.uFonte = U.uFonte; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', 'vec3 transformed = position; vO = normalize(position);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO; uniform float uT, uFonte;\n${BRUIT}`).replace('#include <color_fragment>', `{ vec3 o = normalize(vO); float r = 1.25 * asin(clamp(length(o.xy), 0., 1.)), a = atan(o.y, o.x); vec3 c = vec3(.66, .63, .55); float v = smoothstep(.06, .0, abs(n3(vec3(vO.xy * 9., 2.)) - .5)) * smoothstep(.3, .9, r); c = mix(c, vec3(.45, .02, .02), v * .9); c = mix(c, vec3(.5, .08, .05), smoothstep(.75, 1.3, r) * .8);
      vec3 iris = mix(vec3(.60, .66, .66), vec3(.30, .38, .42), n3(vec3(a * 5., r * 3., 1.))); c = mix(c, iris, smoothstep(.42, .38, r)); c = mix(c, vec3(.03), smoothstep(.05, .0, abs(r - .4))); c = mix(c, vec3(0.), smoothstep(.17, .14, r)); c *= mix(.12, 1., smoothstep(.5, -.05, vO.y)); diffuseColor.rgb = c; }`); };
  oeil.position.set(-.26, .0, .56); tete.add(oeil);

  /* les dents, longues et serrées, et la gorge noire */
  const dent = new T.MeshStandardMaterial({ color: 0x6f6044, roughness: .3 }), haut = new T.Group(), bas = new T.Group(); tete.add(haut); const pivot = new T.Group(); pivot.position.set(0, -.32, -.05); bas.position.set(0, .32, .05); pivot.add(bas); tete.add(pivot);
  const forme = new T.CylinderGeometry(.5, .32, 1, 8, 3).translate(0, -.5, 0); { const a = forme.attributes.position; for (let i = 0; i < a.count; i++) if (a.getY(i) < -.9) a.setX(i, a.getX(i) * .6); forme.computeVertexNormals(); }
  const courbe = x => -.70 + .62 * Math.abs(x) ** 2.1; let gr = 7; const al = () => (gr = gr * 16807 % 2147483647) / 2147483647;
  const PROF = [.85, .83, .78, .64, .4], prof = x => { const k = Math.min(3.999, Math.abs(x) * 10), i = k | 0; return PROF[i] + (PROF[i + 1] - PROF[i]) * (k - i); };
  for (const [rang, l, s] of [[haut, 11, 1], [bas, 10, -1]]) for (let i = 0; i < l; i++) { const x = (i - (l - 1) / 2) * .058, m = new T.Mesh(forme, dent), long = (.15 + al() * .05 + (i % 5 === 1 ? .045 : 0)) * (1 - Math.abs(x) * .9); m.scale.set(.062 * (.85 + al() * .25), long * s, .05); m.position.set(x - .02, courbe(x) + s * (s > 0 ? .1 : .125), prof(x) - .1 - (s < 0 ? .045 : 0)); m.rotation.set((al() - .5) * .12, Math.sign(x) * Math.min(1, x * x * 9), (al() - .5) * .2); rang.add(m); }
  const gorge = new T.Mesh(new T.SphereGeometry(.3, 16, 12), new T.MeshBasicMaterial({ color: 0x060101 })); gorge.scale.set(1., .5, .7); gorge.position.set(0, -.68, .4); tete.add(gorge);
  /* des fils de cire collent encore ses lèvres : ils s'étirent quand il parle */
  const fils = [-.2, -.12, -.03, .06, .17].map((x, i) => { const m = new T.Mesh(new T.CylinderGeometry(.006, .009, 1, 6), new T.MeshStandardMaterial({ color: 0xbfa878, roughness: .3 })); m.userData = { x, l: .012 + (i % 3) * .004 }; tete.add(m); return m; });

  /* le costume de deuil, à peine visible */
  const drap = new T.MeshStandardMaterial({ color: 0x0b0b0e, roughness: .82 }), tour = (pts, mat = drap) => new T.Mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 40), mat);
  const torse = tour([[.34, -1.5], [.44, -1.62], [.8, -1.74], [1.3, -1.88], [1.62, -2.2], [1.74, -3.0], [1.7, -4.6]]); torse.scale.z = .5; torse.position.z = -.4; corps.add(torse);
  const col = tour([[.4, -1.5], [.42, -1.495], [.5, -1.86], [.48, -1.88]], new T.MeshStandardMaterial({ color: 0x8a8272, roughness: .85, side: T.DoubleSide })); col.position.set(-.13, 0, -.34); col.rotation.z = -.05; corps.add(col);
  for (const k of [-1, 1]) { const r = new T.Shape(); r.moveTo(0, 0); r.lineTo(k * .62, .42); r.lineTo(k * .78, .12); r.lineTo(k * .5, -.35); r.lineTo(0, -1.6); const m = new T.Mesh(new T.ShapeGeometry(r), new T.MeshStandardMaterial({ color: 0x141419, roughness: .5, side: T.DoubleSide })); m.position.set(k * .03 - .1, -1.98, .36); m.rotation.x = -.35; corps.add(m); }

  /* les flammes : des plans face à nous, et une lumière pour toutes */
  const feuU = { uT: U.uT }, flamme = new T.ShaderMaterial({ uniforms: feuU, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `attribute float vie; varying vec2 q; varying float vV, vI; uniform float uT; void main(){ q = uv; vV = vie; vI = instanceMatrix[3].x * 9.; vec4 c = modelViewMatrix * instanceMatrix * vec4(0., 0., 0., 1.); float p = sin(uT * 7. + vI) * .03 + sin(uT * 17. + vI * 3.) * .015; c.xy += vec2(position.x * .26 + p * uv.y * uv.y * 1.6, position.y * .46 * (.9 + .1 * sin(uT * 11. + vI))) * vie; gl_Position = projectionMatrix * c; }`,
    fragmentShader: `varying vec2 q; varying float vV; void main(){ vec2 p = vec2((q.x - .5) * 2., q.y); float l = mix(.34, .0, pow(p.y, 1.3)) * smoothstep(-.02, .18, p.y); float a = smoothstep(l + .001, l * .35, abs(p.x)) * smoothstep(1., .9, p.y); float halo = exp(-length(vec2(p.x * 1.3, (p.y - .35) * 1.7)) * 3.6) * .5 * smoothstep(1., .6, abs(p.x)) * smoothstep(0., .25, q.y) * smoothstep(1., .7, q.y); vec3 c = mix(vec3(1., .35, .05), vec3(1., .86, .5), smoothstep(.0, 1., a) * smoothstep(1., .2, p.y)); c = mix(vec3(.15, .25, .9), c, smoothstep(.02, .2, p.y)); gl_FragColor = vec4(c * (a * 1.7 + halo * vec3(1., .5, .2)) * vV, 1.); }` });
  const plan = new T.PlaneGeometry(1, 1).translate(0, .42, 0), feux = new T.InstancedMesh(plan, flamme, BOUGIES.length), vie = new T.InstancedBufferAttribute(new Float32Array(BOUGIES.length).fill(1), 1); plan.setAttribute('vie', vie); const M = new T.Matrix4(); BOUGIES.forEach(([x, y, z], i) => feux.setMatrixAt(i, M.makeTranslation(x, y + .01, z))); feux.frustumCulled = false; tete.add(feux);
  const meches = BOUGIES.map(([x, y, z]) => { const m = new T.Mesh(new T.CylinderGeometry(.008, .01, .09, 5), new T.MeshBasicMaterial({ color: 0x080404 })); m.position.set(x, y + .03, z); tete.add(m); return m; });

  const chaud = new T.PointLight(0xffb070, 0, 0, 1.6), devant = new T.PointLight(0xffc896, 0, 0, 1.7), froid = new T.DirectionalLight(0x6f93c4, .9), dessous = new T.PointLight(0xff5a28, 0, 0, 1.6), ambiance = new T.AmbientLight(0x25303c, .35);
  chaud.position.set(0, 2.1, .7); devant.position.set(-2.1, .9, 1.9); froid.position.set(3, 1.4, -2.2); dessous.position.set(.2, -2.1, 1.7); tete.add(chaud); scene.add(devant, froid, dessous, ambiance);

  const E = { bouche: 0, but: 0, heure: 0, rx: 0, ry: 0, tx: 0, ty: 0, zoom: 1, butZoom: 1, secousse: 0, feu: BOUGIES.map(() => 1), eclat: 1, butEclat: 1, lx: 0, ly: 0, fonte: 0, t: 0, saccade: 0 };
  let finesse = 2, tropLent = () => { }, mesure = 0, images = 0, L = 1, Hh = 1, boucle = 0, avant = 0, cadre = .1;
  function taille(w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(finesse, devicePixelRatio || 1)) { if (!w || !h) return; L = w; Hh = h; rendu.setPixelRatio(dpr); rendu.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  function dessine(dt) {
    E.t += dt; U.uT.value = E.t; const v = (k) => 1 - Math.exp(-dt * k);
    E.bouche += (E.but - E.bouche) * v(E.but > E.bouche ? 26 : 15); E.zoom += (E.butZoom - E.zoom) * v(2.2); E.eclat += (E.butEclat - E.eclat) * v(7); E.secousse *= Math.exp(-dt * 2.6); E.lx += (E.tx - E.lx) * v(14); E.ly += (E.ty - E.ly) * v(14);
    const reste = E.heure, n = Math.ceil((1 - Math.min(1, reste)) * 7 - .001); ORDRE.forEach((k, i) => { const but = (BOUGIES.length - i) <= n ? 1 : 0; E.feu[k] += (but - E.feu[k]) * v(5); vie.array[k] = E.feu[k] * E.eclat; }); vie.needsUpdate = true;
    E.fonte += (Math.max(0, reste - .3) / .7 - E.fonte) * v(1.5); U.uFonte.value = E.fonte;
    const som = E.feu.reduce((a, b) => a + b, 0) / BOUGIES.length * E.eclat, vac = .86 + .1 * Math.sin(E.t * 9.1) * Math.sin(E.t * 3.7) + .06 * Math.sin(E.t * 23); U.uFeu.value = som * vac;
    chaud.intensity = (2 + 5 * som) * vac * E.eclat; devant.intensity = (2.5 + 5.5 * som) * vac * E.eclat; dessous.intensity = (.7 + 4 * E.fonte) * (.8 + .2 * vac) * E.eclat; froid.intensity = (.9 + .9 * (1 - som)) * (.25 + .75 * E.eclat); ambiance.intensity = .35 * E.eclat + .03;
    U.uBouche.value = E.bouche; pivot.rotation.x = E.bouche * .42; pivot.position.y = -.32 - E.bouche * .05;
    for (const f of fils) { const { x, l } = f.userData, h = courbe(x) + .05, b = courbe(x) - .05 - E.bouche * .36, z = prof(x) - .02; f.position.set(x, (h + b) / 2, z - E.bouche * .05); const k = h - b; f.scale.set(Math.max(.25, .1 / k) * (l / .012), k, 1); f.rotation.x = E.bouche * .16; f.visible = E.bouche < .45 + x * 1.5; }
    // Il bouge à peine, puis d'un coup
    if (!calme && Math.random() < dt * (.12 + E.fonte * .5)) E.saccade = (Math.random() - .5) * .5; E.saccade *= Math.exp(-dt * 7);
    const s = E.secousse; tete.rotation.set(.05 + Math.sin(E.t * .5) * .015 + E.ly * .1 + E.bouche * -.05 + (Math.random() - .5) * s * .12, E.lx * .32 + Math.sin(E.t * .31) * .03 + (Math.random() - .5) * s * .14, -.09 + Math.sin(E.t * .23) * .02 + E.saccade * .5 + (Math.random() - .5) * s * .1);
    oeil.rotation.set(-E.ly * .2 - .03 + (Math.random() < .04 ? (Math.random() - .5) * .05 : 0), E.lx * .4 + .1, 0);
    const fr = cadre, z = 7.1 / E.zoom; cam.position.set(0, -.15 + (E.zoom - 1) * .05, z); cam.lookAt(0, .12 - fr, 0); if (cam.aspect < .8) cam.position.z *= 1 + (.8 - cam.aspect) * .35;
    rendu.render(scene, cam);
  }
  const tourne = t => { boucle = requestAnimationFrame(tourne); const vrai = (t - avant) / 1000 || .016, dt = Math.min(.12, vrai); avant = t; dessine(dt);
    // Sous 24 images par seconde : image moins fine, puis on abandonne la 3D
    if (!force && vrai < .6 && (images++, mesure += vrai) > 1.5) { const f = images / mesure; images = mesure = 0; if (f < 24) { if (finesse > 1) { finesse = finesse > 1.5 ? 1.4 : 1; taille(); } else if (f < 21) tropLent(); } } };
  taille();
  return {
    marche: () => { if (!boucle) { avant = performance.now(); boucle = requestAnimationFrame(tourne); } }, arrete: () => { cancelAnimationFrame(boucle); boucle = 0; }, taille, dessine, etat: E,
    bouche: b => { E.but = b; }, heure: h => { E.heure = h; }, regarde: (x, y) => { E.tx = x; E.ty = y; }, cadre: c => { cadre = c; },
    /** Il surgit du noir. */
    surgit: (fort = 1) => { E.eclat = 0; E.butEclat = 1; E.zoom = fort > 1 ? 2.3 : .55; E.butZoom = 1; E.secousse = calme ? 0 : .5 * fort; }, approche: z => { E.butZoom = z; }, tremble: s => { E.secousse = calme ? 0 : s; }, lumiere: (v, vite) => { E.butEclat = v; if (vite) E.eclat = v; }, lent: f => { tropLent = f; },
  };
}
