// Engine core: renderer, stages, builder for merged low-draw-call props, particles, timing.
import * as THREE from './lib/three.js';
import { EffectComposer } from './lib/EffectComposer.js';
import { RenderPass } from './lib/RenderPass.js';
import { UnrealBloomPass } from './lib/UnrealBloomPass.js';
import { ShaderPass } from './lib/ShaderPass.js';
import { OutputPass } from './lib/OutputPass.js';
import { RoundedBoxGeometry } from './lib/RoundedBoxGeometry.js';
export { THREE };

export const rnd01 = () => G.rng ? G.rng() : Math.random();
export const rand = (a = 1, b) => b === undefined ? rnd01() * a : a + rnd01() * (b - a);
export const pick = a => a[Math.floor(rnd01() * a.length)];
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd01() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
export const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const TAU = Math.PI * 2;

// ---------- global runtime ----------
export const G = { t: 0, speed: 1, paused: false, headless: false, stage: null, quality: 'high', reduced: false, timers: [], renderer: null, tick: null, epoch: 0, rng: null, rec: false, ev: null, looks: null, actor: null, mk: (k, a, f, st) => st || f() };
export function wait(s) { return new Promise(r => { G.timers.push({ t: s, d: s, r }); }); }
export function tween(s, fn) { return new Promise(r => { fn(0); G.timers.push({ t: s, d: s, fn, r }); }); }
export const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export function killTimers() { G.timers = []; }
function runTimers(dt) {
  const list = G.timers; G.timers = [];
  for (const k of list) {
    k.t -= dt;
    if (k.fn) k.fn(clamp(1 - k.t / k.d, 0, 1));
    if (k.t <= 0) k.r(); else G.timers.push(k);
  }
}

// ---------- quality ----------
const Q = {
  low: { dpr: 1, shadow: 0, bloom: false, msaa: 0, snow: 500 },
  medium: { dpr: 1.25, shadow: 1024, bloom: true, msaa: 0, snow: 1200 },
  high: { dpr: 1.5, shadow: 2048, bloom: true, msaa: 4, snow: 2200 },
  ultra: { dpr: 2, shadow: 4096, bloom: true, msaa: 4, snow: 4000 }
};
export const q = () => Q[G.quality] || Q.high;
let composer, bloom, renderPass, grade, W = 1, H = 1, envTex;
const uTime = { value: 0 };

export function initRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  r.shadowMap.type = THREE.PCFSoftShadowMap; r.info.autoReset = true;
  G.renderer = r;
  const es = new THREE.Scene();
  es.add(new THREE.Mesh(new THREE.SphereGeometry(20, 16, 12), new THREE.ShaderMaterial({
    side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;void main(){vec3 c=mix(vec3(.5,.42,.5),vec3(.16,.24,.55),smoothstep(-.2,.7,p.y));c+=vec3(1.6,1.,.5)*pow(max(0.,dot(p,normalize(vec3(.6,.35,.7)))),24.);c+=vec3(.8,1.,1.5)*pow(max(0.,dot(p,normalize(vec3(-.7,.6,-.2)))),18.);gl_FragColor=vec4(c,1.);}'
  })));
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.8), new THREE.MeshBasicMaterial({ color: new THREE.Color(pick(['#ffcf7a', '#ff8a6a', '#8ab8ff'])).multiplyScalar(5) })); m.position.setFromSphericalCoords(12, rand(.6, 1.6), i * .63); es.add(m); }
  const pm = new THREE.PMREMGenerator(r); envTex = pm.fromScene(es, .03).texture;
  buildComposer(); resize(); addEventListener('resize', resize);
}
function buildComposer() {
  const o = q(), r = G.renderer;
  if (composer) { composer.renderTarget1.dispose(); composer.renderTarget2.dispose(); }
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: o.msaa });
  composer = new EffectComposer(r, rt);
  renderPass = new RenderPass(new THREE.Scene(), new THREE.PerspectiveCamera());
  bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .5, .55, 1.0);
  grade = new ShaderPass({
    uniforms: { tDiffuse: { value: null }, flash: { value: 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'uniform sampler2D tDiffuse;uniform float flash;varying vec2 u;void main(){vec4 c=texture2D(tDiffuse,u);float l=dot(c.rgb,vec3(.3,.59,.11));c.rgb=mix(vec3(l),c.rgb,1.13);vec2 d=u-.5;c.rgb*=1.-dot(d,d)*.55;c.rgb+=flash;gl_FragColor=c;}'
  });
  composer.addPass(renderPass); composer.addPass(bloom); composer.addPass(new OutputPass()); composer.addPass(grade);
}
let dprScale = 1;
export function setQuality(k) { G.quality = k; dprScale = 1; if (!G.renderer) return; buildComposer(); resize(); if (G.stage) applyShadow(G.stage); G.renderer.shadowMap.needsUpdate = true; }
export function resize() {
  W = innerWidth; H = innerHeight; const r = G.renderer; if (!r || !W || !H) return;
  const d = Math.min(devicePixelRatio || 1, q().dpr) * dprScale;
  r.setPixelRatio(d); r.setSize(W, H, false); composer.setPixelRatio(d); composer.setSize(W, H);
}
export const view = () => ({ W, H, aspect: W / H });
export function flash(v = .5) { if (!G.reduced && !G.headless) grade.uniforms.flash.value = v; }

let shake = 0;
export function shakeCam(v) { if (!G.reduced && !G.headless) shake = Math.max(shake, v); }
export function renderStage(st) {
  const r = G.renderer; if (!st || !W || !H) return;
  uTime.value = G.t;
  const views = st.views && st.views.length ? st.views : [{ cam: st.camera }];
  r.shadowMap.enabled = q().shadow > 0;
  if (views.length === 1) {
    const c = views[0].cam; if (Math.abs(c.aspect - W / H) > .001) { c.aspect = W / H; c.updateProjectionMatrix(); }
    const sx = shake * (rnd01() - .5), sy = shake * (rnd01() - .5); c.position.x += sx; c.position.y += sy;
    if (st.sky) st.sky.position.copy(c.position);
    if (q().bloom) { renderPass.scene = st.scene; renderPass.camera = c; bloom.strength = (st.bloom ?? .42) * .8; composer.render(); }
    else { r.setViewport(0, 0, W, H); r.render(st.scene, c); }
    c.position.x -= sx; c.position.y -= sy;
  } else {
    const n = views.length, cols = n === 2 ? (W > H ? 2 : 1) : 2, rows = Math.ceil(n / cols), w = W / cols, h = H / rows;
    r.setScissorTest(true);
    views.forEach((v, i) => {
      const x = (i % cols) * w, y = H - (Math.floor(i / cols) + 1) * h; const ww = (n === 3 && i === 2) ? W : w;
      r.setViewport(x, y, ww, h); r.setScissor(x, y, ww, h);
      const a = ww / h; if (Math.abs(v.cam.aspect - a) > .001) { v.cam.aspect = a; v.cam.updateProjectionMatrix(); }
      if (st.sky) st.sky.position.copy(v.cam.position); r.render(st.scene, v.cam);
      if (i === 0) r.shadowMap.autoUpdate = false;
    });
    r.shadowMap.autoUpdate = true; r.setScissorTest(false); r.setViewport(0, 0, W, H);
  }
}

// ---------- main loop ----------
let last = 0, acc = 0, slow = 0, frames = 0;
export const STEP = 1 / 60;
export function step(dt) { G.t += dt; runTimers(dt); if (G.tick) G.tick(dt); if (G.stage) { G.stage.update && G.stage.update(dt); stageTick(G.stage, dt); } }
export function startLoop(pre, post) {
  const f = now => {
    requestAnimationFrame(f);
    const real = Math.min(.1, (now - last) / 1000 || 0); last = now;
    pre(real);
    if (!G.paused) {
      acc += real * G.speed; let n = 0; const max = Math.max(4, Math.ceil(G.speed * 5));
      while (acc >= STEP && n < max) { step(STEP); acc -= STEP; n++; }
      if (n === max) acc = 0;
    }
    if (shake > 0) shake = Math.max(0, shake - real * 1.6);
    grade.uniforms.flash.value *= .86;
    if (G.stage && !G.noRender) renderStage(G.stage);
    post(real);
    // adaptive resolution
    frames++; slow += real; if (slow > 2.5) { const fps = frames / slow; slow = frames = 0; if (!document.hidden && !G.paused && G.speed <= 1.01) { if (fps < 34 && dprScale > .55) { dprScale -= .15; resize(); } } }
  };
  requestAnimationFrame(f);
}

// ---------- materials ----------
function patch(mat, frag, extraUniform) {
  mat.onBeforeCompile = s => {
    s.uniforms.uTime = uTime;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec3 vOP;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvOP=position; vec4 wpp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwpp=instanceMatrix*wpp;\n#endif\nvWP=(modelMatrix*wpp).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;varying vec3 vOP;uniform float uTime;\nfloat h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}');
    frag(s);
  };
  return mat;
}
const rim = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat rm=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.);totalEmissiveRadiance+=rm*(diffuseColor.rgb*.45+vec3(.05,.08,.14));'); };
const sparkle = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  vec3 cell=floor(vWP*14.);float hh=h31(cell);vec3 vd=normalize(cameraPosition-vWP);
  float sp=step(.985,hh)*pow(.5+.5*sin(hh*900.+dot(vd,vec3(23.,31.,27.))*4.+uTime*.7),12.);
  totalEmissiveRadiance+=vec3(.8,.9,1.)*sp*.9*smoothstep(45.,8.,length(cameraPosition-vWP));
  float nn=h31(floor(vWP*3.))*.03; diffuseColor.rgb*=.985+nn;`); };
export const MAT = {
  m: patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, envMapIntensity: .55 }), rim),
  s: patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .18, metalness: .05, envMapIntensity: 1.3 }), rim),
  g: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .24, metalness: .95, envMapIntensity: 2.2 }),
  w: patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, envMapIntensity: .6 }), sparkle),
  i: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .07, metalness: .1, transparent: true, opacity: .72, envMapIntensity: 1.8 }),
  e: new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(2.1, 2.1, 2.1) }),
  t: patch(new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(2.6, 2.6, 2.6) }), s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight*=.35+.8*smoothstep(-.4,.8,sin(uTime*2.6+h31(floor(vOP*2.7+.5))*40.));\n#include <opaque_fragment>'); })
};
for (const k in MAT) MAT[k].userData.shared = true;

// ---------- merged geometry builder ----------
const gc = new Map();
const geo = (k, f) => { let g = gc.get(k); if (!g) { g = f(); gc.set(k, g); } return g; };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color(), _n = new THREE.Matrix3();
export class Builder {
  constructor() { this.parts = {}; this.st = [new THREE.Matrix4()]; }
  push(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) { _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), typeof s === 'number' ? _s.set(s, s, s) : _s.set(...s)); this.st.push(this.st[this.st.length - 1].clone().multiply(_m)); return this; }
  pop() { this.st.pop(); return this; }
  add(g, c, x = 0, y = 0, z = 0, o = {}) {
    const k = o.k || 'm', p = this.parts[k] || (this.parts[k] = { p: [], n: [], c: [], i: [] });
    const s = o.s; _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0)), s === undefined ? _s.set(1, 1, 1) : typeof s === 'number' ? _s.set(s, s, s) : _s.set(s[0], s[1], s[2]));
    const M = this.st[this.st.length - 1].clone().multiply(_m); _n.getNormalMatrix(M);
    const P = g.attributes.position, N = g.attributes.normal, base = p.p.length / 3; _c.set(c); const c2 = o.c2 ? new THREE.Color(o.c2) : null;
    if (c2 && !g.boundingBox) g.computeBoundingBox();
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i); let r = _c.r, gg = _c.g, b = _c.b;
      if (c2) { const f = (_v.y - g.boundingBox.min.y) / (g.boundingBox.max.y - g.boundingBox.min.y || 1); r = lerp(r, c2.r, f); gg = lerp(gg, c2.g, f); b = lerp(b, c2.b, f); }
      _v.applyMatrix4(M); p.p.push(_v.x, _v.y, _v.z); _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); p.n.push(_v.x, _v.y, _v.z); p.c.push(r, gg, b);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) p.i.push(base + g.index.array[i]); else for (let i = 0; i < P.count; i++) p.i.push(base + i);
    return this;
  }
  box(w, h, d, c, x, y, z, o = {}) { const r = Math.min(o.r ?? .06, w / 2.01, h / 2.01, d / 2.01); return r > .005 ? this.add(geo(`b${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${r.toFixed(3)}`, () => new RoundedBoxGeometry(w, h, d, 2, r)), c, x, y, z, o) : this.add(geo('b1', () => new THREE.BoxGeometry(1, 1, 1)), c, x, y, z, { ...o, s: [w, h, d] }); }
  sph(r, c, x, y, z, o = {}) { const s = o.s || [1, 1, 1], q = o.seg || (r > .5 ? 24 : 16); return this.add(geo('s' + q, () => new THREE.SphereGeometry(1, q, Math.ceil(q * .7))), c, x, y, z, { ...o, s: typeof s === 'number' ? [r * s, r * s, r * s] : [r * s[0], r * s[1], r * s[2]] }); }
  cyl(a, b, h, c, x, y, z, o = {}) { const q = o.seg || 16; return this.add(geo(`c${a},${b},${h},${q}`, () => new THREE.CylinderGeometry(a, b, h, q)), c, x, y, z, o); }
  cone(r, h, c, x, y, z, o = {}) { const q = o.seg || 16; return this.add(geo(`k${r},${h},${q}`, () => new THREE.ConeGeometry(r, h, q)), c, x, y, z, o); }
  cap(r, h, c, x, y, z, o = {}) { return this.add(geo(`p${r},${h}`, () => new THREE.CapsuleGeometry(r, h, 5, 14)), c, x, y, z, o); }
  tor(R, r, c, x, y, z, o = {}) { const a = o.arc || TAU; return this.add(geo(`t${R},${r},${a}`, () => new THREE.TorusGeometry(R, r, 8, o.seg || 24, a)), c, x, y, z, o); }
  geom(k) { const p = this.parts[k], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(p.c, 3)); g.setIndex(p.i); return g; }
  mesh(shadow = true) {
    const g = new THREE.Group(); g.userData.leaf = true; if (this.ops) g.userData.ops = this.ops;
    for (const k in this.parts) { const m = new THREE.Mesh(this.geom(k), MAT[k]); if (shadow && k !== 'e' && k !== 't') { m.castShadow = true; m.receiveShadow = true; } g.add(m); }
    return g;
  }
  inst(n) { // instanced meshes for repeated props
    const list = Object.keys(this.parts).map(k => { const m = new THREE.InstancedMesh(this.geom(k), MAT[k], n); m.castShadow = k !== 'e' && k !== 't'; m.receiveShadow = m.castShadow; m.frustumCulled = false; m.count = 0; return m; });
    const g = new THREE.Group(); list.forEach(m => g.add(m));
    g.userData.leaf = true; g.ins = [];
    g.set = (i, x, y, z, ry = 0, s = 1, rx = 0, rz = 0) => { g.ins[i] = [x, y, z, ry, s, rx, rz]; _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(s, s, s)); for (const m of list) { m.setMatrixAt(i, _m); if (m.count <= i) m.count = i + 1; m.instanceMatrix.needsUpdate = true; } };
    g.hide = i => g.set(i, 0, -99, 0, 0, .001);
    return g;
  }
}
// while hosting online, builders remember their recipe so other screens can rebuild the same prop
for (const n of ['push', 'pop', 'box', 'sph', 'cyl', 'cone', 'cap', 'tor']) { const f = Builder.prototype[n]; Builder.prototype[n] = function (...a) { if (G.rec) (this.ops = this.ops || []).push([n, ...a]); return f.apply(this, a); }; }
export const build = f => { const b = new Builder(); f(b); return b.mesh(); };
export function spline(pts, closed = false) { return new THREE.CatmullRomCurve3(pts.map(p => Array.isArray(p) ? new THREE.Vector3(p[0], p.length > 2 ? p[1] : 0, p.length > 2 ? p[2] : p[1]) : p), closed, 'catmullrom', .5); }
// flat ribbon along points [{x,y,z}], half width w
export function ribbon(pts, w, color, closed, lift = 0, kind = 'm') {
  const p = [], n = [], c = [], ix = [], C = new THREE.Color(color), L = pts.length;
  for (let i = 0; i < L; i++) {
    const a = pts[closed ? (i - 1 + L) % L : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % L : Math.min(L - 1, i + 1)]; let dx = b.x - a.x, dz = b.z - a.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    const ww = typeof w === 'function' ? w(i) : w;
    for (const s of [-1, 1]) { p.push(pts[i].x - dz * ww * s, pts[i].y + lift, pts[i].z + dx * ww * s); n.push(0, 1, 0); const v = .94 + ((i * 7) % 5) * .025; c.push(C.r * v, C.g * v, C.b * v); }
  }
  for (let i = 0; i < (closed ? L : L - 1); i++) { const a = i * 2, b = ((i + 1) % L) * 2; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix);
  // make winding face up
  const v0 = new THREE.Vector3(p[0], p[1], p[2]), v1 = new THREE.Vector3(p[3], p[4], p[5]), v2 = new THREE.Vector3(p[6], p[7], p[8]); if (v1.sub(v0).cross(v2.sub(v0)).y < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.setIndex(ix); }
  const m = new THREE.Mesh(g, MAT[kind]); m.receiveShadow = true; return m;
}

// ---------- stage ----------
const SKIES = {
  night: { top: '#0a1440', mid: '#274489', hor: '#8a6fae', fog: '#4a5a9c', sun: '#bcd0ff', si: .95, hemi: ['#7f9cff', '#3a3470', .5], aur: 1, star: 1 },
  dusk: { top: '#26306f', mid: '#8a5aa0', hor: '#ffb07a', fog: '#a77fae', sun: '#ffd0a0', si: 1.6, hemi: ['#a89cff', '#6a4a70', .55], aur: .25, star: .5 },
  day: { top: '#3f8fe0', mid: '#8fc8f5', hor: '#e6f4ff', fog: '#cfe6fa', sun: '#fff1d6', si: 2.0, hemi: ['#a8ccff', '#7f98cc', .68], aur: 0, star: 0 },
  aurora: { top: '#061034', mid: '#124a6a', hor: '#3fae9a', fog: '#2c6a86', sun: '#c8f0ff', si: 1.1, hemi: ['#6fc6e8', '#3a4480', .55], aur: 1.8, star: 1 },
  indoor: { top: '#3a1c1c', mid: '#5a2c22', hor: '#8a4a30', fog: '#5a3024', sun: '#ffe0b8', si: 1.7, hemi: ['#ffe2c0', '#8a5a48', .9], aur: 0, star: 0 }
};
export function makeStage({ sky = 'night', snow = 1, fog = [40, 150], sunDir = [-.5, 1, .45], shadowSize = 30, fov = 42, exposure } = {}) {
  const S = SKIES[sky], scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(fov, W / H || 1.6, .3, 600);
  scene.environment = envTex; scene.fog = new THREE.Fog(S.fog, fog[0], fog[1]); scene.background = new THREE.Color(S.fog);
  const skyM = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color(S.top) }, b: { value: new THREE.Color(S.mid) }, c: { value: new THREE.Color(S.hor) }, au: { value: S.aur }, st: { value: S.star }, uTime },
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 p;uniform vec3 a,b,c;uniform float au,st,uTime;float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
    float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);float q=mix(mix(h(vec3(i,1.)),h(vec3(i+vec2(1,0),1.)),f.x),mix(h(vec3(i+vec2(0,1),1.)),h(vec3(i+1.,1.)),f.x),f.y);return q;}
    void main(){vec3 d=normalize(p);float y=d.y;vec3 col=mix(c,b,smoothstep(-.05,.28,y));col=mix(col,a,smoothstep(.2,.85,y));
    vec3 g=floor(d*150.);float s=h(g);vec3 f=fract(d*150.)-.5;col+=st*step(.9965,s)*smoothstep(.45,.0,length(f))*(.6+.6*sin(uTime*2.+s*4e3))*1.6;
    if(au>0.){vec2 u=vec2(atan(d.x,-d.z)*2.,y*3.);float w=n2(vec2(u.x*1.5+uTime*.05,uTime*.03))*1.2;float band=smoothstep(.55,.0,abs(u.y-1.05-w*.7))*smoothstep(.02,.2,y);float r=.5+.5*n2(vec2(u.x*14.+uTime*.3,u.y*.6));col+=au*band*r*mix(vec3(.05,.75,.5),vec3(.45,.2,.9),smoothstep(.8,1.9,u.y))*.42;}
    if(st>.6){vec3 m=normalize(vec3(-.42,.42,-.8));float k=dot(d,m);col+=vec3(1.,.96,.85)*smoothstep(.9972,.9979,k)*(1.25-.25*n2(d.xy*60.))+vec3(.5,.55,.8)*pow(max(k,0.),60.)*.45;}
    gl_FragColor=vec4(col,1.);}` }));
  skyM.frustumCulled = false; scene.add(skyM);
  scene.add(new THREE.HemisphereLight(S.hemi[0], S.hemi[1], S.hemi[2]));
  const sun = new THREE.DirectionalLight(S.sun, S.si); const sd = new THREE.Vector3(...sunDir).normalize(); sun.position.copy(sd).multiplyScalar(60); scene.add(sun, sun.target);
  const z = shadowSize; Object.assign(sun.shadow.camera, { left: -z, right: z, top: z, bottom: -z, near: 1, far: 150 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; sun.shadow.radius = 4;
  const st = { scene, camera, sky: skyM, sun, sd, views: null, focus: new THREE.Vector3(), chars: [], updaters: [], fx: null, snow: null };
  if (snow) { st.snow = makeSnow(snow); scene.add(st.snow); }
  st.fx = new FX(scene); applyShadow(st); return st;
}
function applyShadow(st) { const s = q().shadow; st.sun.castShadow = s > 0; if (s) { st.sun.shadow.mapSize.set(s, s); if (st.sun.shadow.map) { st.sun.shadow.map.dispose(); st.sun.shadow.map = null; } } st.scene.traverse(o => { for (const m of mats(o)) if (!m.userData.shared) m.needsUpdate = true; }); for (const k in MAT) MAT[k].needsUpdate = true; }
function stageTick(st, dt) {
  for (const f of st.updaters) f(dt);
  st.sun.target.position.copy(st.focus); st.sun.position.copy(st.focus).addScaledVector(st.sd, 60);
  for (const c of st.chars) c.update(dt);
  st.fx.update(dt);
}
const mats = o => !o.material ? [] : Array.isArray(o.material) ? o.material : [o.material];
export function setStage(st) { const old = G.stage; G.stage = st; if (old && old !== st && !old.keep) disposeStage(old); }
export function disposeStage(st) { st.scene.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); for (const m of mats(o)) if (!m.userData.shared && !m.userData.keep) { if (m.map && !m.map.userData.keep) m.map.dispose(); m.dispose(); } }); if (st.sun.shadow.map) st.sun.shadow.map.dispose(); }
function makeSnow(density) {
  const n = Math.floor(4000 * density), g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = rnd01(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setDrawRange(0, Math.floor(q().snow * density));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uTime }, vertexShader: `uniform float uTime;varying float a;void main(){vec3 b=vec3(46.,30.,46.);vec3 q=position*b;q.y-=uTime*(1.4+position.x*1.6);q.x+=sin(uTime*.6+position.z*30.)*.8+uTime*.5;q.z+=cos(uTime*.5+position.x*30.)*.6;vec3 c=cameraPosition+vec3(0.,-6.,0.)+ (inverse(viewMatrix)*vec4(0.,0.,-20.,0.)).xyz;q=mod(q-c+b*.5,b)-b*.5+c;vec4 v=viewMatrix*vec4(q,1.);a=smoothstep(1.,5.,-v.z)*smoothstep(44.,26.,-v.z);gl_PointSize=clamp((.7+position.y*1.1)*95./-v.z,1.,14.);gl_Position=projectionMatrix*v;}`,
    fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,1.,1.,smoothstep(.5,.1,d)*a*.8);}'
  }));
  m.frustumCulled = false; m.renderOrder = 5; return m;
}
// CPU particle pool
class FX {
  constructor(scene) {
    const n = this.n = 1400; this.i = 0; this.p = new Float32Array(n * 3); this.c = new Float32Array(n * 4); this.s = new Float32Array(n * 2); this.d = Array.from({ length: n }, () => ({ l: 0 }));
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.c, 4)); g.setAttribute('sz', new THREE.BufferAttribute(this.s, 2));
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, vertexShader: 'attribute vec4 col;attribute vec2 sz;varying vec4 c;varying float k;void main(){c=col;k=sz.y;vec4 v=modelViewMatrix*vec4(position,1.);gl_PointSize=min(sz.x*620./-v.z,90.);gl_Position=projectionMatrix*v;}',
      fragmentShader: 'varying vec4 c;varying float k;void main(){vec2 u=gl_PointCoord-.5;float a;if(k<.5)a=smoothstep(.5,.15,length(u));else if(k<1.5)a=step(max(abs(u.x),abs(u.y)*1.6),.42);else{float r=length(u);a=clamp(.018/(abs(u.x*u.y)*6.+.012),0.,1.)*smoothstep(.5,.1,r);}if(a*c.a<.01)discard;gl_FragColor=vec4(c.rgb,a*c.a);}'
    })); this.m.frustumCulled = false; this.m.renderOrder = 6; scene.add(this.m); this.live = 0;
  }
  one(x, y, z, vx, vy, vz, col, size, life, kind = 0, grav = 6, drag = .5) {
    if (G.headless) return; const i = this.i = (this.i + 1) % this.n, d = this.d[i]; _c.set(col); d.l = d.L = life; d.vx = vx; d.vy = vy; d.vz = vz; d.g = grav; d.dr = drag; d.sz = size; d.k = kind; d.sp = rand(6);
    this.p[i * 3] = x; this.p[i * 3 + 1] = y; this.p[i * 3 + 2] = z; const b = kind === 2 ? 2.5 : 1.15; this.c[i * 4] = _c.r * b; this.c[i * 4 + 1] = _c.g * b; this.c[i * 4 + 2] = _c.b * b; this.c[i * 4 + 3] = 1; this.s[i * 2] = size; this.s[i * 2 + 1] = kind; this.live = 1;
  }
  burst(x, y, z, col, n = 14, o = {}) { if (G.headless) return; if (G.ev) G.ev('b', x, y, z, col, n, o); if (G.reduced) n = Math.ceil(n / 3); const v = o.v ?? 4; for (let k = 0; k < n; k++) { const a = rand(TAU), u = rand(-.3, 1), r = Math.sqrt(1 - u * u) * v * rand(.4, 1); this.one(x, y, z, Math.cos(a) * r, u * v * (o.up ?? 1.2), Math.sin(a) * r, Array.isArray(col) ? pick(col) : col, (o.s ?? .22) * rand(.6, 1.3), (o.l ?? .8) * rand(.6, 1.2), o.k ?? 0, o.g ?? 8, o.d ?? .8); } }
  ring(x, y, z, col, r = 2, n = 26) { if (G.ev && !G.headless) G.ev('r', x, y, z, col, r, n); for (let k = 0; k < n; k++) { const a = k / n * TAU; this.one(x, y, z, Math.cos(a) * r * 2.4, .5, Math.sin(a) * r * 2.4, col, .24, .6, 2, 0, 3); } }
  confetti(x, y, z, n = 60, sp = 8) { if (G.ev && !G.headless) G.ev('c', x, y, z, n, sp); for (let k = 0; k < n; k++) this.one(x + rand(-1, 1) * sp, y + rand(3), z + rand(-1, 1) * sp * .6, rand(-1, 1), rand(1), rand(-1, 1), pick(['#ff4d6d', '#ffd24d', '#4dd07a', '#5aa8ff', '#fff', '#c98bff']), .2, rand(3, 5), 1, 1.4, 1.2); }
  firework(x, y, z, col) { for (let k = 0; k < 70; k++) { const u = rand(-1, 1), a = rand(TAU), r = Math.sqrt(1 - u * u), v = rand(7, 9); this.one(x, y, z, Math.cos(a) * r * v, u * v, Math.sin(a) * r * v, k % 5 ? col : '#fff', .55, rand(1, 1.7), 2, 2.4, 1.3); } }
  update(dt) {
    if (!this.live) return; let any = 0; const p = this.p;
    for (let i = 0; i < this.n; i++) { const d = this.d[i]; if (d.l <= 0) continue; d.l -= dt; if (d.l <= 0) { this.s[i * 2] = 0; this.c[i * 4 + 3] = 0; continue; } any = 1; const f = Math.exp(-d.dr * dt); d.vx *= f; d.vz *= f; d.vy = d.vy * f - d.g * dt; p[i * 3] += d.vx * dt; p[i * 3 + 1] += d.vy * dt; p[i * 3 + 2] += d.vz * dt; if (d.k === 1) p[i * 3] += Math.sin(d.sp + G.t * 5) * dt * .8; this.c[i * 4 + 3] = Math.min(1, d.l / d.L * 2); this.s[i * 2] = d.sz * (d.k === 1 ? 1 : (.4 + .6 * d.l / d.L)); }
    this.live = any; const a = this.g.attributes; a.position.needsUpdate = a.col.needsUpdate = a.sz.needsUpdate = true;
  }
}
// fit a perspective camera so a w x d ground rect is visible
export function fitCam(cam, cx, cz, w, d, tilt = .95, y = 0, pad = 1.05) {
  const a = W / H || 1.6, vf = cam.fov * Math.PI / 180, th = Math.tan(vf / 2); const dv = (d * Math.sin(tilt) + 2.2) / 2 / th, dh = (w / 2) / (th * a) + d * .5 * Math.cos(tilt), D = Math.max(dv, dh) * pad;
  cam.position.set(cx, y + Math.sin(tilt) * D, cz + Math.cos(tilt) * D); cam.lookAt(cx, y + .4, cz); return cam.userData.D = D;
}
const pv = new THREE.Vector3();
export function project(x, y, z, cam) { pv.set(x, y, z).project(cam); return { x: (pv.x * .5 + .5) * W, y: (-pv.y * .5 + .5) * H, ok: pv.z < 1 }; }
// sprite from canvas
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.redraw = f => { x.clearRect(0, 0, w, h); f(x, w, h); t.needsUpdate = true; }; return t; }
export function panel(w, h, px, draw, o = {}) { // redrawable billboard
  const cw = px, ch = Math.round(px * h / w), t = canvasTex(cw, ch, draw || (() => { })); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: o.depth ?? true, depthWrite: false, fog: false, toneMapped: false })); s.scale.set(w, h, 1); s.renderOrder = 8; s.userData.pan = [w, h, px, o.depth ?? true]; s.userData.pv = 0; s.redraw = f => { if (G.headless) return; t.redraw(f); if (G.rec) { const ops = []; f(new Proxy({}, { get: (q, k) => (...a) => { ops.push([k, ...a]); }, set: (q, k, v) => { ops.push(['=', k, v]); return true; } }), cw, ch); s.userData.pops = ops; s.userData.pv++; } }; s.paint = f => t.redraw(f); return s;
}
