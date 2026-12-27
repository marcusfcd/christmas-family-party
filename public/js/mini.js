// Mini-game base class: players, controls, movement, collisions, projectiles, navigation, AI helpers, cameras.
import { rnd01, THREE, G, Builder, MAT, makeStage, build, fitCam, rand, pick, clamp, lerp, damp, TAU, angDiff, panel, q } from './core.js';
import { Char } from './characters.js';
import { CHARS } from './data.js';
import { read, endFrame } from './input.js';
import { sound } from './audio.js';
import * as PR from './props.js';
export const DIFF = { easy: { re: .55, err: .42, sp: .82, sm: .2 }, normal: { re: .32, err: .22, sp: .92, sm: .55 }, hard: { re: .18, err: .1, sp: .98, sm: .82 }, expert: { re: .1, err: .04, sp: 1, sm: 1 } };
export const Z = () => ({ x: 0, y: 0, a: false, b: false, ap: false, bp: false, u: false, d: false, l: false, r: false });
export const hyp = Math.hypot;

export class Mini {
  constructor(def, ents, o = {}) {
    this.def = def; this.o = o; this.T = 0; this.dur = def.t * (o.len || 1); this.live = false; this.ended = false; this.obs = []; this.balls = []; this.items = []; this.teams = null; this.finishN = 0;
    this.st = makeStage(this.sky()); this.scene = this.st.scene; this.fx = this.st.fx; this.R = 13;
    this.P = ents.map((e, i) => { const ch = new Char(e.id); this.scene.add(ch.root); this.st.chars.push(ch); const p = { i, id: e.id, name: ch.name, col: CHARS[e.id].col, human: !!e.dev, dev: e.dev, D: DIFF[e.diff] || DIFF.normal, team: e.team ?? null, ch, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: .5, yaw: 0, score: 0, out: false, outT: 0, c: Z(), ai: { t: 0, tx: 0, tz: 0 }, hits: 0, stun: 0, inv: 0, cd: 0, ground: true, race: 0 }; this.marker(p); return p; });
    if (o.teams) this.setTeams(o.teams); this.make(); if (this.warm !== false && ['night', 'aurora', 'dusk'].includes(this.sky().sky) && !this.camSpec().follow) PR.addLights(this.st, [[-9, 6, 4, '#ffa860', 70, 22], [9, 6, 4, '#ffa860', 70, 22]]); for (const p of this.P) this.sync(p, true); this.setupCams(); this.st.update = dt => this.tick(dt);
  }
  sky() { return { sky: 'night' }; }
  marker(p) { const m = build(b => { b.tor(.62, .06, p.col, 0, .04, 0, { rx: 1.57, k: 'e' }); if (p.human) b.cone(.2, .28, p.col, 0, 0, 0, { rx: Math.PI, k: 'e', seg: 4 }); }); if (p.human) { m.clear(); m.add(build(b => b.tor(.66, .085, p.col, 0, .04, 0, { rx: 1.57, k: 'e' }))); const a = build(b => b.cone(.19, .3, p.col, 0, 0, 0, { rx: Math.PI, k: 'e', seg: 4 })); a.position.y = 2.95 * p.ch.look.h; a.userData.local = true; p.arrow = a; m.add(a); } p.ch.root.add(m); p.mark = m; }
  setTeams(n) { // n teams; honours o.teamOf when supplied
    const k = this.P.length; this.P.forEach((p, i) => { p.team = this.o.teamOf ? this.o.teamOf[p.id] ?? i % n : i % n; }); this.teams = n; const c = ['#ff4456', '#3f8cff', '#35d06a', '#ffc53a']; for (const p of this.P) { const m = build(b => b.tor(.85, .05, c[p.team], 0, .05, 0, { rx: 1.57, k: 'e' })); p.ch.root.add(m); } this.teamCol = c;
  }
  // ---- frame ----
  tick(dt) {
    if (this.live && !this.ended) {
      this.T += dt; for (const p of this.P) { const got = p.human && read(p.dev); if (got) p.c = got; else { p.c = Z(); if (!p.out) { this.ai(p, dt); if (p.walked) this.unstick(p, dt); } if (!p.out && p.D.sp < 1 && !this.noSlow) { p.c.x *= p.D.sp; p.c.y *= p.D.sp; } } if (p.stun > 0) { p.stun -= dt; p.c = Z(); } if (p.inv > 0) p.inv -= dt; if (p.cd > 0) p.cd -= dt; }
      endFrame(); this.update(dt); if (this.T >= this.dur || this.over()) this.ended = true;
    } else { if (this.idle) this.idle(dt); }
    for (const p of this.P) { this.sync(p); if (p.arrow) p.arrow.position.y = 2.95 * p.ch.look.h + Math.sin(G.t * 5) * .1; }
    if (!G.headless) this.cams(dt);
  }
  unstick(p, dt) { const a = p.ai; if (a.nud > 0) { a.nud -= dt; p.c.x = a.nx; p.c.y = a.nz; return; } if (hyp(p.c.x, p.c.y) < .4) { a.sk = 0; a.px = p.x; a.pz = p.z; return; } a.sk = (a.sk || 0) + dt; if (a.sk > .7) { if (hyp(p.x - (a.px ?? 99), p.z - (a.pz ?? 99)) < .5) { const r = rand(TAU); a.nx = Math.cos(r); a.nz = Math.sin(r); a.nud = .4; } a.sk = 0; a.px = p.x; a.pz = p.z; } }
  sync(p, snap) { const c = p.ch; c.pos.set(p.x, p.y, p.z); if (snap) c.turn(p.yaw, true); else c.turn(p.yaw); }
  over() { return this.aliveCount() <= (this.P.length > 1 ? 1 : 0); }
  aliveCount() { let n = 0; for (const p of this.P) if (!p.out) n++; return n; }
  alive() { return this.P.filter(p => !p.out); }
  final() { return Object.fromEntries(this.P.map(p => [p.id, { score: +(+this.scoreOf(p)).toFixed(3), text: this.textOf(p), hits: p.hits, race: p.race, fail: !!this.failed }])); }
  scoreOf(p) { return p.score; } textOf(p) { return `${Math.round(p.score)} pts`; } hud(p) { return `${Math.round(p.score)}`; }
  survScore(p) { return (p.out ? p.outT : this.T + 10) * 10 + p.hits * .1; }
  // ---- helpers ----
  pop(p, t, c = '#fff', dy = 2.2) { if (!G.headless && G.ui) G.ui.pop(p.x, p.y + dy, p.z, t, c, this.viewOf(p)); }
  msg(t, d) { if (!G.headless && G.ui) G.ui.msg(t, d); }
  viewOf() { return this.st.views && this.st.views.length ? this.st.views[0].cam : this.st.camera; }
  add(p, n, c) { p.score = Math.max(0, p.score + n); this.pop(p, (n > 0 ? '+' : '') + n, c || (n > 0 ? '#ffe26a' : '#ff7a7a')); }
  ring(n, r, f = i => i) { this.P.forEach((p, i) => { const a = f(i) / n * TAU + .3; p.x = Math.cos(a) * r; p.z = Math.sin(a) * r; p.yaw = Math.atan2(-p.x, -p.z); }); }
  walk(p, dt, o = {}) {
    p.walked = true; const s = o.speed ?? 6.2, a = o.accel ?? 14, m = p.out || p.stun > 0 ? 0 : 1; const l = hyp(p.c.x, p.c.y); if (p.dash > 0) { p.dash -= dt; } else { p.vx = damp(p.vx, p.c.x * s * m, l > .05 ? a : (o.stop ?? a), dt); p.vz = damp(p.vz, p.c.y * s * m, l > .05 ? a : (o.stop ?? a), dt); }
    p.x += p.vx * dt; p.z += p.vz * dt; if (l > .1 && !p.lock) p.yaw = Math.atan2(p.c.x, p.c.y);
    if (p.y > (o.floor || 0) || p.vy > 0) { p.vy -= 24 * dt; p.y += p.vy * dt; if (p.y <= (o.floor || 0)) { p.y = o.floor || 0; p.vy = 0; } } p.ground = p.y <= (o.floor || 0) + .001;
    const v = hyp(p.vx, p.vz); if (!p.out) p.ch.play(p.stun > 0 ? 'dizzy' : !p.ground ? 'jump' : p.pose ? p.pose : p.carry ? 'carry' : o.skate ? 'skate' : v > 3 ? 'run' : v > .4 ? 'walk' : 'idle', v); p.ch.spd = v; p.v = v;
  }
  jump(p, v = 9.5) { if (p.ground) { p.vy = v; p.y += .01; p.ground = false; sound('jump'); } }
  dash(p, v = 13, t = .22, cd = 1.4) { if (p.cd > 0 || p.stun > 0) return false; const l = hyp(p.c.x, p.c.y); const dx = l > .1 ? p.c.x / l : Math.sin(p.yaw), dz = l > .1 ? p.c.y / l : Math.cos(p.yaw); p.vx = dx * v; p.vz = dz * v; p.dash = t; p.cd = cd; sound('throw'); this.fx.burst(p.x, .2, p.z, '#fff', 6, { v: 2 }); return true; }
  circle(p, R) { const d = hyp(p.x, p.z); if (d > R) { p.x *= R / d; p.z *= R / d; return true; } }
  rect(p, w, d) { p.x = clamp(p.x, -w, w); p.z = clamp(p.z, -d, d); }
  bumpAll(push = .5) { const P = this.P; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j]; if (a.out || b.out || Math.abs(a.y - b.y) > 1.4) continue; const dx = b.x - a.x, dz = b.z - a.z, d = hyp(dx, dz) || .01, m = a.r + b.r; if (d < m) { const k = (m - d) / 2, nx = dx / d, nz = dz / d; a.x -= nx * k; a.z -= nz * k; b.x += nx * k; b.z += nz * k; if (this.onBump) this.onBump(a, b, nx, nz); } } }
  hitObs(p, r = p.r) { let hit = null; for (const o of this.obs) { if (o.off) continue; const dx = p.x - o.x, dz = p.z - o.z; if (o.r) { const m = o.r + r; if (Math.abs(dx) < m && Math.abs(dz) < m) { const d = hyp(dx, dz) || .01; if (d < m) { p.x = o.x + dx / d * m; p.z = o.z + dz / d * m; hit = o; } } } else { const ax = o.hw + r, az = o.hd + r; if (Math.abs(dx) < ax && Math.abs(dz) < az) { const cx = clamp(dx, -o.hw, o.hw), cz = clamp(dz, -o.hd, o.hd), ex = dx - cx, ez = dz - cz, d = hyp(ex, ez); if (d > .0001) { if (d < r) { p.x = o.x + cx + ex / d * r; p.z = o.z + cz + ez / d * r; hit = o; } } else { const px = ax - Math.abs(dx), pz = az - Math.abs(dz); if (px < pz) p.x = o.x + Math.sign(dx || 1) * ax; else p.z = o.z + Math.sign(dz || 1) * az; hit = o; } } } } return hit; }
  elim(p, anim = 'out') { if (p.out) return; p.out = true; p.outT = this.T; p.ch.play(anim); this.msg(`${p.name} is out!`, 1.2); sound('bad'); if (p.mark) p.mark.visible = false; }
  hide(p, d = 1.2) { p.hideT = this.T + d; }
  // ---- snowballs ----
  initBalls(n = 70, r = .2, col = '#fff') { this.bm = (() => { const b = new Builder(); b.sph(r, col, 0, 0, 0, { seg: 12, k: 'w' }); return b.inst(n); })(); this.scene.add(this.bm); this.bn = n; for (let i = 0; i < n; i++) this.bm.hide(i); }
  aim(p, cone = .75, range = 14, list = this.P) { let best = null, bs = 1e9; for (const o of list) { if (o === p || o.out || (p.team !== null && o.team === p.team)) continue; const dx = o.x - p.x, dz = o.z - p.z, d = hyp(dx, dz); if (d > range) continue; const a = Math.abs(angDiff(p.yaw, Math.atan2(dx, dz))); if (a < cone && d + a * 8 < bs) { bs = d + a * 8; best = o; } } return best; }
  shoot(p, o = {}) { const sp = o.speed || 17; let yaw = o.yaw ?? p.yaw, d = 9; const t = o.target; if (t) { const d0 = hyp(t.x - p.x, t.z - p.z), k = d0 / sp * (o.lead ?? .6); const tx = t.x + (t.vx || 0) * k, tz = t.z + (t.vz || 0) * k; yaw = Math.atan2(tx - p.x, tz - p.z); d = hyp(tx - p.x, tz - p.z); p.yaw = yaw; } yaw += o.err || 0; const tm = d / sp; this.balls.push({ x: p.x + Math.sin(yaw) * .7, y: p.y + 1.25, z: p.z + Math.cos(yaw) * .7, vx: Math.sin(yaw) * sp, vz: Math.cos(yaw) * sp, vy: clamp(9 * tm / 2 - .35 / Math.max(tm, .15) * .5, -1, 6), own: p, t: 0, s: o.s || 1, live: true, dmg: o.dmg || 1 }); p.ch.once('throw'); sound('throw'); }
  stepBalls(dt, hit, o = {}) {
    for (const b of this.balls) { if (!b.live) continue; b.t += dt; b.vy -= 9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (hit(b)) { b.live = false; continue; } let dead = b.y < .1 || b.t > 3; if (!dead) for (const k of this.obs) { if (k.off || b.y > (k.h || 1.2)) continue; if (k.r ? hyp(b.x - k.x, b.z - k.z) < k.r + .1 : Math.abs(b.x - k.x) < k.hw + .1 && Math.abs(b.z - k.z) < k.hd + .1) { dead = true; if (k.onHit) k.onHit(b); break; } } if (dead) { b.live = false; if (o.land) o.land(b); else { this.fx.burst(b.x, Math.max(.15, b.y), b.z, '#fff', 7, { v: 2.2, s: .16 }); sound('splat'); } } }
    this.balls = this.balls.filter(b => b.live); if (!G.headless) for (let i = 0; i < this.bn; i++) { const b = this.balls[i]; if (b) this.bm.set(i, b.x, b.y, b.z, b.t * 9, b.s, b.t * 7); else this.bm.hide(i); }
  }
  splat(b, p, c = '#fff') { this.fx.burst(b.x, b.y, b.z, c, 16, { v: 3.5 }); sound('splat'); p.ch.once('hit'); shake(.12); }
  // ---- AI helpers ----
  go(p, x, z, stop = .25, k = 1) { const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz) || 1e-6; if (d < stop) return true; let vx = dx / d, vz = dz / d; for (const o of this.obs) { if (o.off || o.soft) continue; const R = (o.r || Math.max(o.hw, o.hd)) + p.r + .5, ox = o.x - p.x, oz = o.z - p.z, od = hyp(ox, oz); if (od > R + 1.2 || od > d + .3) continue; const dot = ox * vx + oz * vz; if (dot > 0) { const side = ox * vz - oz * vx > 0 ? 1 : -1, f = clamp((R + 1.2 - od) / 1.2, 0, 1); vx += -vz * side * -f * 1.2; vz += vx * side * -f * 1.2; } } const l = hyp(vx, vz) || 1; p.c.x = vx / l * k; p.c.y = vz / l * k; return false; }
  near(p, list, f = () => true) { let b = null, bd = 1e9; for (const o of list) { if (!f(o)) continue; const d = hyp(o.x - p.x, o.z - p.z); if (d < bd) { bd = d; b = o; } } return b; }
  rival(p) { return this.near(p, this.P, o => o !== p && !o.out && !(p.team !== null && o.team === p.team)); }
  think(p, dt) { p.ai.t -= dt; if (p.ai.t <= 0) { p.ai.t = p.D.re * rand(.8, 1.5) + .05; return true; } return false; }
  // flow-field navigation over a grid, built from this.obs
  initNav(w, d, cs = 1, pad = .42) { const nx = Math.ceil(w * 2 / cs), nz = Math.ceil(d * 2 / cs); this.nav = { w, d, cs, nx, nz, pad, bl: new Uint8Array(nx * nz), cache: new Map() }; this.rebuildNav(); }
  rebuildNav() { const n = this.nav; n.cache.clear(); for (let i = 0; i < n.nx; i++) for (let j = 0; j < n.nz; j++) { const x = -n.w + (i + .5) * n.cs, z = -n.d + (j + .5) * n.cs; let b = 0; for (const o of this.obs) { if (o.off || o.soft) continue; if (o.r ? hyp(x - o.x, z - o.z) < o.r + n.pad : Math.abs(x - o.x) < o.hw + n.pad && Math.abs(z - o.z) < o.hd + n.pad) { b = 1; break; } } n.bl[i + j * n.nx] = b; } }
  cell(x, z) { const n = this.nav; return clamp(Math.floor((x + n.w) / n.cs), 0, n.nx - 1) + clamp(Math.floor((z + n.d) / n.cs), 0, n.nz - 1) * n.nx; }
  flow(x, z) { const n = this.nav, k = this.cell(x, z); let f = n.cache.get(k); if (f) return f; f = new Int16Array(n.nx * n.nz).fill(9999); let q = [k]; f[k] = 0; while (q.length) { const nq = []; for (const c of q) { const i = c % n.nx, j = (c / n.nx) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= n.nx || v >= n.nz) continue; const m = u + v * n.nx; if (f[m] !== 9999 || n.bl[m]) continue; f[m] = f[c] + 1; nq.push(m); } } q = nq; } if (n.cache.size > 300) n.cache.clear(); n.cache.set(k, f); return f; }
  navTo(p, x, z, stop = .5) { if (hyp(x - p.x, z - p.z) < stop) return true; const n = this.nav, f = this.flow(x, z), c = this.cell(p.x, p.z), i = c % n.nx, j = (c / n.nx) | 0; if (f[c] <= 1) { const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz); p.c.x = dx / d; p.c.y = dz / d; return false; } let best = f[c] === 9999 ? 99999 : f[c] + .5, bi = i, bj = j; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= n.nx || v >= n.nz) continue; const m = u + v * n.nx; if (n.bl[m]) continue; if (a && b && (n.bl[i + a + j * n.nx] || n.bl[i + (j + b) * n.nx])) continue; const s = f[m] + (a && b ? .1 : 0); if (s < best) { best = s; bi = u; bj = v; } } let tx = -n.w + (bi + .5) * n.cs, tz = -n.d + (bj + .5) * n.cs; const dx = tx - p.x, dz = tz - p.z, d = hyp(dx, dz) || 1; p.c.x = dx / d; p.c.y = dz / d; return false; }
  // ---- cameras ----
  setupCams() { const c = this.camSpec ? this.camSpec() : null; if (c && c.follow) { const hs = this.P.filter(p => p.human && (G.mine ? G.mine.has(p.id) : !String(p.dev).startsWith('net:'))); const list = hs.length ? hs.slice(0, 4) : [null]; this.st.views = list.map(p => ({ cam: new THREE.PerspectiveCamera(c.fov || 52, 1.6, .3, 600), p })); this.fol = c; for (const v of this.st.views) this.followCam(v, 1, true); } else if (c) { this.fitS = c; this.fit(); } }
  fit() { const c = this.fitS, D = fitCam(this.st.camera, c.x || 0, c.z || 0, c.w, c.d, c.tilt ?? .95, c.y || 0, c.pad || 1); const s = clamp(D * .042, 1, 2.1); for (const p of this.P) if (p.ch.tag) p.ch.tag.scale.set(1.5 * s, .45 * s, 1); this.st.focus.set(c.x || 0, 0, c.z || 0); }
  cams(dt) { if (this.fol) { for (const v of this.st.views) this.followCam(v, dt); for (const p of this.P) if (p.ch.tag) { let d = 99; for (const v of this.st.views) d = Math.min(d, p.ch.pos.distanceTo(v.cam.position)); p.ch.tag.visible = d > 5; const s = clamp(d / 13, .5, 1.7); p.ch.tag.scale.set(1.5 * s, .45 * s, 1); } } else if (this.fitS) this.fit(); }
  leader() { return this.P.reduce((a, b) => (b.prog ?? b.score) > (a.prog ?? a.score) ? b : a); }
}
import { shakeCam } from './core.js'; export const shake = shakeCam;
export { rnd01, THREE, G, Builder, MAT, makeStage, build, fitCam, rand, pick, clamp, lerp, damp, TAU, angDiff, panel, sound, PR, q, CHARS };
// drawing helpers for in-world signs
export function drawSign(x, w, h, col = '#1d2350') { x.fillStyle = 'rgba(18,20,56,.9)'; x.beginPath(); x.roundRect(4, 4, w - 8, h - 8, 26); x.fill(); x.lineWidth = 7; x.strokeStyle = col; x.stroke(); }
