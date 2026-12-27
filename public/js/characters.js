// Eight distinct rigged cartoon humans, plus elves, Santa and reindeer.
import { rnd01, THREE, Builder, MAT, G, TAU, clamp, damp, rand, angDiff, canvasTex, panel } from './core.js';
import { CHARS, IDS } from './data.js';
import { S } from './state.js';

const DK = '#22202a', WH = '#fdfbf7', FUR = '#fff6ec', GOLD = '#ffc53a';
const mk = f => { const b = new Builder(); f(b); return b.mesh(); };
const J = (parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
export const lookOf = id => ({ ...CHARS[id], ...((G.looks || S.looks)[id] || {}) });

function hair(b, st, c) {
  const cap = (r = .335, y = .06, z = -.035, s = [1.03, 1, 1.02]) => b.sph(r, c, 0, y, z, { s });
  if (st === 'bald') return;
  if (st === 'fade') { b.sph(.325, c, 0, .075, -.03, { s: [1.0, .93, 1] }); return; }
  if (st === 'crew') { cap(.33, .07, -.03); for (let i = -2; i <= 2; i++) b.sph(.075, c, i * .095, .29, .19 - Math.abs(i) * .02); return; }
  if (st === 'short') { cap(); for (let i = 0; i < 5; i++) b.sph(.1, c, -.2 + i * .1, .27 + (i % 2) * .03, .2 - Math.abs(i - 2) * .02, { s: [1, .8, 1.1], rz: .4 }); return; }
  if (st === 'side') { cap(.335, .055, -.05); b.sph(.12, c, -.27, .04, .08); b.sph(.12, c, .27, .04, .08); b.sph(.14, c, .08, .28, .17, { s: [1.7, .6, 1] }); return; }
  if (st === 'bob') { cap(.345, .05, -.04); for (const s of [-1, 1]) { b.sph(.17, c, s * .25, -.12, .0, { s: [.75, 1.5, 1.2] }); } b.sph(.28, c, 0, -.1, -.15, { s: [1.05, 1, .7] }); b.sph(.15, c, -.1, .24, .2, { s: [1.4, .7, .8], rz: .3 }); b.sph(.12, c, .15, .24, .2, { s: [1.2, .7, .8], rz: -.4 }); return; }
  if (st === 'long') { cap(.345, .05, -.04); for (let i = 0; i < 7; i++) { const a = Math.PI * (.12 + i * .127); b.cap(.1, .5, c, -Math.cos(a) * .26, -.26, -Math.sin(a) * .22, { rx: -.1 }); } b.sph(.14, c, .1, .25, .2, { s: [1.7, .7, .8], rz: -.35 }); b.sph(.1, c, -.18, .22, .2, { s: [1.2, .8, .8], rz: .5 }); return; }
  if (st === 'pigtails') { cap(.34, .05, -.035); for (const s of [-1, 1]) { b.tor(.06, .025, '#ff5fa8', s * .33, -.05, -.03, { ry: 1.57 }); b.sph(.11, c, s * .4, -.14, -.02, { s: [1, 1.2, 1] }); b.sph(.095, c, s * .44, -.29, 0, { s: [1, 1.2, 1] }); b.sph(.065, c, s * .45, -.41, .02, { s: [1, 1.3, 1] }); b.sph(.12, c, s * .12, .24, .2, { s: [1.3, .7, .7], rz: s * -.4 }); } return; }
  if (st === 'curly') { cap(.33, .08, -.05); for (let i = 0; i < 46; i++) { const a = i * 2.4, u = 1 - i / 46 * 1.35, r = Math.sqrt(Math.max(0, 1 - u * u)); const x = Math.cos(a) * r * .4, z = Math.sin(a) * r * .38 - .06, y = u * .36 + .07; if (z > .16 && y < .2) continue; b.sph(.115, c, x, y, z, { seg: 10 }); } return; }
  if (st === 'bun') { cap(.34, .05, -.035); b.sph(.17, c, 0, .4, -.12); b.tor(.1, .03, GOLD, 0, .3, -.1, { rx: 1.4 }); return; }
}
// ---- per-character clothing: torso, hat, arm colours ----
const OUTFIT = {
  penny: {
    leg: '#fff1f6', boot: '#ff8fc2', arm: '#ff5fa8', cuff: FUR, glove: '#fff', hatHair: 1,
    torso(b) { b.sph(.33, '#ff5fa8', 0, .22, 0, { s: [.95, 1.15, .85] }); b.cyl(.25, .47, .36, '#ff5fa8', 0, -.06, 0, { seg: 28 }); b.tor(.45, .065, FUR, 0, -.23, 0, { rx: 1.57 }); b.tor(.2, .085, FUR, 0, .52, 0, { rx: 1.57 }); b.box(.07, .55, .04, FUR, 0, .18, .29, { rx: -.1 }); for (let i = 0; i < 3; i++) b.sph(.035, '#c22d74', .07, .36 - i * .15, .31, { k: 's' }); for (const s of [-1, 1]) b.sph(.05, '#ffd1e6', s * .22, -.05, .33, { s: [1, 1, .4] }); },
    hat(b) { b.sph(.36, '#ff5fa8', 0, .12, -.05, { s: [1, .92, 1] }); b.tor(.33, .075, FUR, 0, .15, -.03, { rx: 1.45 }); b.sph(.12, FUR, 0, .5, -.07); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; b.sph(.035, '#fff', Math.cos(a) * .29, .33, Math.sin(a) * .29 - .05); } }
  },
  ryan: {
    leg: '#1b2a55', boot: '#f3f6ff', arm: '#2f6bff', cuff: '#fff', glove: '#ffd24a',
    torso(b) { b.sph(.32, '#2f6bff', 0, .27, 0, { s: [1.08, 1, .82] }); b.cyl(.29, .27, .42, '#2f6bff', 0, .08, 0, { seg: 24 }); b.cyl(.325, .33, .07, '#fff', 0, .24, 0, { seg: 24 }); b.cyl(.31, .325, .05, '#ff4a4a', 0, .17, 0, { seg: 24 }); b.box(.035, .6, .03, '#dfe8ff', 0, .2, .275, { k: 's' }); b.tor(.19, .075, '#ffd24a', 0, .5, 0, { rx: 1.57 }); b.box(.13, .36, .06, '#ffd24a', .13, .3, .28, { rz: .12, rx: -.12 }); b.box(.14, .04, .065, '#2f6bff', .115, .2, .3, { rz: .12, rx: -.12 }); b.cyl(.28, .28, .06, '#16224a', 0, -.12, 0); },
    hat(b) { b.sph(.35, '#2f6bff', 0, .13, -.04, { s: [1, .95, 1] }); b.tor(.325, .06, '#fff', 0, .16, -.02, { rx: 1.45 }); b.box(.42, .16, .1, '#16224a', 0, .27, .25, { rx: -.5, r: .05 }); b.box(.36, .11, .06, '#ff9a3d', 0, .285, .295, { rx: -.5, r: .04, k: 's' }); b.sph(.075, '#ffd24a', 0, .47, -.05); }
  },
  steve: {
    leg: '#4a3a2c', boot: '#6b3f1f', arm: '#ff8a1f', cuff: '#ffe2b8', glove: '#6b3f1f', bulky: 1,
    torso(b) { b.sph(.4, '#ff8a1f', 0, .2, 0, { s: [1, 1.02, .88] }); b.cyl(.36, .34, .3, '#ff8a1f', 0, .02, 0, { seg: 24 }); b.cyl(.402, .402, .06, '#fff3dc', 0, .2, 0, { s: [1, 1, .9], seg: 28 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; b.box(.07, .07, .03, '#b8560a', Math.sin(a) * .4, .31, Math.cos(a) * .35, { ry: a, rz: .785, r: 0 }); b.box(.05, .05, .03, '#b8560a', Math.sin(a) * .4, .09, Math.cos(a) * .35, { ry: a, rz: .785, r: 0 }); } for (const s of [-1, 1]) b.box(.17, .56, .5, '#5a3520', s * .3, .2, 0, { r: .08, rz: s * .08 }); b.tor(.2, .07, '#ffe2b8', 0, .53, 0, { rx: 1.57 }); b.cyl(.345, .345, .08, '#3a2415', 0, -.1, 0, { s: [1, 1, .9] }); b.box(.12, .1, .05, GOLD, 0, -.1, .31, { k: 'g' }); },
    hat(b) { b.sph(.37, '#8a4a1f', 0, .13, -.05, { s: [1, .9, 1] }); b.box(.5, .2, .12, '#ffe2b8', 0, .27, .24, { rx: -.35, r: .05 }); for (const s of [-1, 1]) { b.sph(.13, '#ffe2b8', s * .34, -.06, -.03, { s: [.5, 1.6, 1] }); b.sph(.12, '#8a4a1f', s * .37, -.06, -.03, { s: [.5, 1.5, .95] }); } b.sph(.05, GOLD, 0, .29, .31, { k: 'g' }); }
  },
  sheila: {
    leg: '#3a2458', boot: '#2a1a3e', arm: '#9a5cf0', cuff: '#d9c2ff', glove: '#2a1a3e',
    torso(b) { b.sph(.3, '#9a5cf0', 0, .25, 0, { s: [1, 1.05, .82] }); b.cyl(.25, .41, .62, '#9a5cf0', 0, -.12, 0, { seg: 28 }); b.cyl(.262, .27, .06, '#5e2bb0', 0, .12, 0, { seg: 24 }); b.box(.09, .08, .04, GOLD, 0, .12, .265, { k: 'g' }); for (const s of [-1, 1]) { b.box(.14, .3, .05, '#7a3fd6', s * .1, .36, .235, { rz: s * -.35, rx: -.2, r: .02 }); for (let i = 0; i < 2; i++) b.sph(.028, GOLD, s * .08, .02 - i * .14, .29 + i * .035, { k: 'g' }); } b.tor(.17, .075, '#e9dcff', 0, .52, 0, { rx: 1.57 }); b.tor(.405, .03, '#d9c2ff', 0, -.42, 0, { rx: 1.57 }); b.sph(.05, '#ff5b6e', -.18, .37, .24, { k: 's' }); for (const s of [-1, 1]) b.sph(.05, '#2f9e58', -.18 + s * .06, .38, .235, { s: [1.3, .6, .5], rz: s * .5 }); },
    hat(b) { b.sph(.38, '#7a3fd6', .06, .25, -.05, { s: [1.05, .42, 1], rz: -.22 }); b.tor(.31, .035, '#5e2bb0', 0, .19, -.03, { rx: 1.45, rz: -.1 }); b.cyl(.02, .02, .1, '#5e2bb0', .1, .43, -.05); }
  },
  marcus: {
    leg: '#20243c', boot: '#17171f', arm: '#e8283c', cuff: GOLD, glove: '#fff', epaul: 1,
    torso(b) { b.sph(.32, '#e8283c', 0, .28, 0, { s: [1.1, 1, .82] }); b.cyl(.3, .27, .46, '#e8283c', 0, .08, 0, { seg: 24 }); b.cyl(.27, .33, .16, '#e8283c', 0, -.17, 0, { seg: 24 }); for (let i = 0; i < 4; i++) { const y = .42 - i * .12; b.box(.34, .028, .03, GOLD, 0, y, .262 - i * .002, { k: 'g', r: .01 }); for (const s of [-1, 1]) b.sph(.034, GOLD, s * .17, y, .25, { k: 'g' }); } b.cyl(.305, .3, .08, '#fff', 0, -.08, 0, { seg: 24 }); b.box(.12, .11, .05, GOLD, 0, -.08, .29, { k: 'g' }); b.cyl(.17, .2, .1, '#96101f', 0, .53, 0); b.tor(.185, .02, GOLD, 0, .57, 0, { rx: 1.57, k: 'g' }); b.box(.09, .62, .03, '#fff', .02, .2, .285, { rz: .75, r: .01 }); },
    hat(b) { b.cyl(.31, .33, .1, '#96101f', 0, .2, -.03, { seg: 24 }); b.cyl(.33, .31, .32, '#e8283c', 0, .38, -.04, { seg: 24 }); b.cyl(.335, .335, .05, GOLD, 0, .53, -.04, { k: 'g', seg: 24 }); b.cyl(.325, .325, .035, GOLD, 0, .24, -.03, { k: 'g', seg: 24 }); b.box(.34, .035, .2, DK, 0, .15, .3, { rx: .25, k: 's' }); b.sph(.07, GOLD, 0, .38, .28, { k: 'g' }); b.cap(.05, .16, '#fff', 0, .65, .2); }
  },
  paul: {
    leg: '#7a4a25', boot: '#3a2415', arm: '#25b158', cuff: '#fff', glove: '#c9343f', bulky: 1,
    torso(b) { b.sph(.42, '#25b158', 0, .14, .02, { s: [1, 1.02, .95] }); b.sph(.3, '#25b158', 0, .38, 0, { s: [1.05, .8, .85] }); b.cyl(.36, .42, .16, '#1c8f46', 0, -.17, 0, { seg: 26 }); b.tor(.415, .045, DK, 0, .0, .015, { rx: 1.57 }); b.box(.16, .14, .06, GOLD, 0, 0, .43, { k: 'g' }); b.box(.3, .44, .04, '#c9343f', 0, .25, .375, { rx: -.35, r: .02 }); for (let i = 0; i < 3; i++) b.sph(.03, GOLD, 0, .4 - i * .12, .35 + i * .045, { k: 'g' }); for (const s of [-1, 1]) b.sph(.1, '#c9343f', s * .1, .53, .24, { s: [1, .65, .5] }); b.sph(.045, '#96101f', 0, .53, .27); },
    hat(b) { b.cyl(.46, .46, .045, '#0f6e33', 0, .2, -.03, { seg: 30, rx: -.08 }); b.cyl(.3, .32, .42, '#1c8f46', 0, .42, -.05, { seg: 26, rx: -.08 }); b.cyl(.325, .33, .09, '#c9343f', 0, .27, -.035, { seg: 26, rx: -.08 }); for (const s of [-1, 1]) b.sph(.08, '#2fd070', .2 + s * .08, .3, .24, { s: [1.4, .6, .5], rz: s * .5 }); for (let i = 0; i < 3; i++) b.sph(.034, '#ff3b4e', .2 + (i - 1) * .04, .3 + (i === 1 ? .04 : 0), .29, { k: 's' }); }
  },
  vanessa: {
    leg: '#dff4ff', boot: '#bfe6fa', arm: '#dff6ff', cuff: '#7fd8ff', glove: '#4bb8ea', cape: 1,
    torso(b) { b.sph(.29, '#7fd8ff', 0, .26, 0, { s: [1, 1.05, .82], k: 's' }); b.cyl(.23, .5, .66, '#7fd8ff', 0, -.13, 0, { seg: 30, c2: '#e8faff' }); b.tor(.49, .035, '#fff', 0, -.45, 0, { rx: 1.57 }); b.cyl(.245, .25, .05, '#fff', 0, .14, 0, { k: 's' }); b.tor(.21, .1, '#fff', 0, .48, 0, { rx: 1.57 }); b.sph(.055, '#4bb8ea', 0, .43, .27, { k: 's' }); for (let i = 0; i < 6; i++) b.box(.02, .16, .02, '#fff', Math.sin(i * 1.047) * 0, .24, .262, { rz: i * .524, r: 0 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; b.box(.09, .025, .02, '#fff', Math.sin(a) * .43, -.28, Math.cos(a) * .43, { ry: a, rz: .785, r: 0 }); b.box(.09, .025, .02, '#fff', Math.sin(a) * .43, -.28, Math.cos(a) * .43, { ry: a, rz: -.785, r: 0 }); } },
    hat(b) { b.tor(.35, .028, '#e8faff', 0, .08, -.02, { arc: Math.PI, k: 's' }); for (const s of [-1, 1]) { b.sph(.13, '#fff', s * .35, -.01, -.01, { s: [.6, 1, 1] }); } for (let i = 0; i < 5; i++) { const a = (i - 2) * .3, h = [.1, .15, .22, .15, .1][i]; b.cone(.045, h, '#bff0ff', Math.sin(a) * .3, .32 + h / 2 - Math.abs(i - 2) * .025, .14, { k: 's', rz: -a * .5, seg: 6 }); } b.sph(.04, '#fff', 0, .4, .19, { k: 'e' }); }
  },
  julie: {
    leg: '#5a2a1a', boot: '#ffe9b0', arm: '#ffc53a', cuff: '#fff6dc', glove: '#c9343f',
    torso(b) { b.sph(.33, '#ffc53a', 0, .22, 0, { s: [1, 1.12, .86] }); b.cyl(.3, .39, .34, '#ffc53a', 0, -.05, 0, { seg: 26 }); b.tor(.385, .05, '#fff6dc', 0, -.2, 0, { rx: 1.57 }); b.sph(.17, '#ffe48a', 0, .24, .24, { s: [1, 1, .3], k: 'g' }); b.cone(.075, .12, '#fff', 0, .35, .29, { seg: 5 }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; b.sph(.028, ['#ff4d5e', '#38c96b', '#4aa3ff'][i % 3], Math.sin(a) * .355, .05 + Math.sin(i * 2) * .06, Math.cos(a) * .32, { k: 't' }); } b.tor(.2, .085, '#c9343f', 0, .5, 0, { rx: 1.57 }); b.box(.14, .32, .07, '#c9343f', -.12, .31, .29, { rz: -.14, rx: -.15 }); for (let i = 0; i < 3; i++) b.box(.145, .035, .075, '#fff', -.11 - i * .006, .4 - i * .09, .28 + i * .01, { rz: -.14, rx: -.15, r: .01 }); },
    hat(b) { b.tor(.37, .032, '#c9343f', 0, .1, -.03, { arc: Math.PI }); for (const s of [-1, 1]) { b.push(s * .2, .42, -.03, 0, 1, 0, -s * .3); b.cap(.032, .26, '#a8703a', 0, .14, 0); b.cap(.026, .12, '#a8703a', s * .08, .16, 0, { rz: -s * .9 }); b.cap(.024, .1, '#a8703a', -s * .05, .27, 0, { rz: s * .8 }); b.pop(); b.sph(.065, '#ffd24a', s * .2, .4, .06, { k: 'g' }); } }
  }
};

export class Char {
  constructor(id, o = {}) {
    this.id = id; const L = this.look = lookOf(id), F = OUTFIT[id]; this.root = new THREE.Group(); const sc = o.scale || 1; this.scale = sc;
    const h = L.h, w = L.w; this.fit = J(this.root, 0, 0, 0); this.fit.scale.set(w * sc, h * sc, w * sc);
    this.body = J(this.fit, 0, .72, 0); const hip = this.body; this.legs = []; this.shins = []; this.arms = []; this.fore = [];
    for (const s of [-1, 1]) {
      const l = J(hip, s * .15, -.02, 0); l.add(mk(b => b.cap(.115, .2, F.leg, 0, -.14, 0))); const k = J(l, 0, -.32, 0);
      k.add(mk(b => { b.cap(.1, .14, F.leg, 0, -.08, 0); b.cyl(.135, .125, .2, F.boot, 0, -.2, 0); b.sph(.14, F.boot, 0, -.31, .06, { s: [.95, .62, 1.45] }); b.tor(.125, .035, F.cuff, 0, -.1, 0, { rx: 1.57 }); b.box(.22, .04, .36, DK, 0, -.375, .055); }));
      this.legs.push(l); this.shins.push(k);
    }
    this.torso = J(hip, 0, .08, 0); this.torso.add(mk(b => F.torso(b)));
    if (F.cape) { this.cape = J(this.torso, 0, .5, -.16); this.cape.add(mk(b => { b.sph(.42, '#bfeaff', 0, -.48, -.06, { s: [.95, 1.25, .2], k: 's' }); b.tor(.37, .03, '#fff', 0, -.62, -.08, { arc: Math.PI, rz: Math.PI }); })); }
    for (const s of [-1, 1]) {
      const a = J(this.torso, s * (F.bulky ? .39 : .31), .43, 0); a.add(mk(b => { b.sph(F.bulky ? .15 : .125, F.arm, 0, 0, 0); b.cap(.095, .16, F.arm, 0, -.13, 0); if (F.epaul) { b.cyl(.13, .14, .05, GOLD, 0, .08, 0, { k: 'g' }); for (let i = 0; i < 7; i++) b.cyl(.014, .014, .07, GOLD, s * .06 + Math.cos(i - 3) * .07, .03, Math.sin(i - 3) * .12, { k: 'g', seg: 6 }); } }));
      const f = J(a, 0, -.27, 0); f.add(mk(b => { b.cap(.085, .13, F.arm, 0, -.08, 0); b.tor(.09, .042, F.cuff, 0, -.17, 0, { rx: 1.57 }); b.sph(.105, F.glove, 0, -.27, .01, { s: [.9, 1.05, .9] }); b.sph(.045, F.glove, -s * .07, -.23, .06); }));
      this.arms.push(a); this.fore.push(f);
    }
    this.hand = J(this.fore[1], 0, -.3, .05); this.hold = J(this.torso, 0, .3, .5);
    // head
    this.neck = J(this.torso, 0, .56, 0); const hd = this.head = J(this.neck, 0, .3, 0); const sk = L.skin;
    hd.add(mk(b => {
      b.sph(.34, sk, 0, 0, 0, { s: [.98, 1, .95], seg: 32 }); b.sph(.17, sk, 0, -.2, .1, { s: [1.25, .8, 1] }); for (const s of [-1, 1]) b.sph(.075, sk, s * .335, -.02, 0, { s: [.55, 1, .8] }); b.cyl(.1, .12, .16, sk, 0, -.34, 0);
      hair(b, L.style, L.hair);
      if (!L.photo) { const bd = L.beard; if (bd === 'full') { for (let i = 0; i < 9; i++) { const a = (i - 4) * .32; b.sph(.115, L.hair, Math.sin(a) * .28, -.2 - Math.cos(a) * .06, Math.cos(a) * .23 + .02, { s: [1, 1.25, .9] }); } b.sph(.13, L.hair, 0, -.35, .16, { s: [1.1, 1, .8] }); for (const s of [-1, 1]) b.sph(.075, L.hair, s * .075, -.115, .325, { s: [1.5, .65, .7], rz: s * -.25 }); } if (bd === 'stubble') { for (let i = 0; i < 9; i++) { const a = (i - 4) * .3; b.sph(.09, L.hair, Math.sin(a) * .265, -.185 - Math.cos(a) * .05, Math.cos(a) * .215 + .03, { s: [1, 1, .8] }); } } }
      F.hat && F.hat(b);
    }));
    this.face = J(hd, 0, 0, 0);
    if (L.photo) this.photoFace(L.photo); else this.buildFace(L);
    if (o.shadowBlob !== false) { }
    this.name = CHARS[id].name; if (o.tag !== false) { this.tag = nameTag(CHARS[id].name, CHARS[id].col); this.tag.position.y = 2.42 * h * sc; this.root.add(this.tag); }
    // state
    this.anim = 'idle'; this.spd = 0; this.phase = rand(TAU); this.t = rand(10); this.one = null; this.y = 0; this.yaw = 0; this.targetYaw = 0; this.mood = 'smile'; this.blink = rand(1, 4); this.P = { lx: [0, 0], kx: [0, 0], ax: [0, 0], az: [.12, -.12], fx: [0, 0], tx: 0, tz: 0, ty: 0, hx: 0, hz: 0, hy: 0, by: 0, spin: 0, brx: 0 }; this.cur = JSON.parse(JSON.stringify(this.P));
  }
  photoFace(url) {
    const g = new THREE.SphereGeometry(.352, 32, 24, Math.PI / 2 - .95, 1.9, .72, 1.62); const m = new THREE.MeshStandardMaterial({ roughness: .7, transparent: true, envMapIntensity: .4 });
    const im = new Image(); im.onload = () => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; m.map = t; m.needsUpdate = true; }; im.src = url;
    const me = new THREE.Mesh(g, m); me.scale.set(.98, 1, .97); this.face.add(me); this.eyes = [];
  }
  buildFace(L) {
    const f = this.face; this.eyes = [];
    for (const s of [-1, 1]) {
      const e = J(f, s * .125, .015, .285); e.add(mk(b => { b.sph(.08, '#fff', 0, 0, 0, { s: [.86, 1.12, .55], k: 's' }); b.sph(.05, eyeCol[this.id] || '#3a2a20', -s * .006, -.004, .03, { s: [1, 1.15, .5], k: 's' }); b.sph(.03, '#0b0a10', -s * .006, -.004, .049, { s: [1, 1.15, .45], k: 's' }); b.sph(.014, '#fff', .015, .025, .064, { k: 'e' }); })); this.eyes.push(e);
    }
    f.add(mk(b => { b.sph(.052, L.skin, 0, -.06, .335, { s: [1, .85, .9] }); for (const s of [-1, 1]) b.sph(.06, '#ff8f8f', s * .2, -.09, .255, { s: [1, .62, .28], ry: s * .6 }); if (L.glasses) { for (const s of [-1, 1]) { b.tor(.1, .014, '#3a1d5e', s * .125, .01, .335, { k: 's' }); b.box(.02, .02, .3, '#3a1d5e', s * .265, .02, .18, { ry: s * .28 }); } b.box(.06, .018, .02, '#3a1d5e', 0, .02, .35); } }));
    this.brows = [-1, 1].map(s => { const g = J(f, s * .13, .13, .3); g.add(mk(b => b.cap(.016, .075, L.style === 'bald' ? '#5a3a22' : L.hair, 0, 0, 0, { rz: 1.57 }))); return g; });
    const M = this.mouths = {}; const add = (k, fn) => { const m = mk(fn); m.position.set(0, -.155, .3); m.visible = false; f.add(m); M[k] = m; };
    add('smile', b => b.tor(.075, .014, '#7a2230', 0, .035, .01, { arc: 2.2, rz: Math.PI + .47, rx: -.1 }));
    add('happy', b => { b.sph(.085, '#5a1220', 0, 0, -.005, { s: [1.05, .75, .4] }); b.sph(.05, '#ff6f7f', 0, -.032, .018, { s: [1.1, .5, .4] }); b.box(.12, .026, .02, '#fff', 0, .042, .024, { r: .008 }); });
    add('sad', b => b.tor(.07, .014, '#7a2230', 0, -.055, .02, { arc: 2.0, rz: .57 }));
    add('oh', b => b.sph(.05, '#5a1220', 0, -.01, .015, { s: [.9, 1.2, .4] }));
    this.setMood('smile');
  }
  setMood(m) { if (this.mood === m && this._m) return; this.mood = m; this._m = 1; if (this.mouths) for (const k in this.mouths) this.mouths[k].visible = k === m; }
  play(anim, spd) { this.anim = anim; if (spd !== undefined) this.spd = spd; }
  once(k, d = .45) { this.oneN = (this.oneN || 0) + 1; this.one = { k, t: 0, d }; }
  turn(yaw, snap) { this.targetYaw = yaw; if (snap) { this.yaw = yaw; this.root.rotation.y = yaw; } }
  look2(x, z, snap) { this.turn(Math.atan2(x - this.root.position.x, z - this.root.position.z), snap); }
  get pos() { return this.root.position; }
  update(dt) {
    this.t += dt; if (G.headless || !this.root.visible) { this.yaw = this.targetYaw; if (this.one) { this.one.t += dt; if (this.one.t > this.one.d) this.one = null; } return; }
    const P = this.P, t = this.t, A = this.anim, s = this.spd; P.lx[0] = P.lx[1] = P.kx[0] = P.kx[1] = P.ax[0] = P.ax[1] = P.fx[0] = P.fx[1] = P.tx = P.tz = P.ty = P.hx = P.hz = P.hy = P.by = P.brx = 0; P.az[0] = -.14; P.az[1] = .14; P.spin = 0; let mood = 'smile';
    if (A === 'idle') { P.by = Math.sin(t * 2.1) * .012; P.tx = .02 + Math.sin(t * 2.1) * .015; P.ax[0] = Math.sin(t * 2.1) * .05; P.ax[1] = -P.ax[0]; P.fx[0] = P.fx[1] = -.25; P.hy = Math.sin(t * .6 + this.phase) * .25; P.hz = Math.sin(t * .8 + this.phase) * .05; }
    else if (A === 'walk' || A === 'run') {
      const r = A === 'run', f = r ? 10.5 + s * .55 : 7.5, a = r ? .95 : .55; this.phase += dt * f; const k = Math.sin(this.phase), c = Math.cos(this.phase);
      P.lx[0] = k * a; P.lx[1] = -k * a; P.kx[0] = Math.max(0, -c) * a * 1.3 + .1; P.kx[1] = Math.max(0, c) * a * 1.3 + .1; P.ax[0] = -k * a * .95; P.ax[1] = k * a * .95; P.fx[0] = P.fx[1] = r ? -1.25 : -.5; P.by = Math.abs(c) * (r ? .09 : .045); P.tx = r ? .22 : .06; P.ty = k * .14; P.hx = r ? -.14 : 0; P.tz = c * .04; if (r) mood = 'happy';
    }
    else if (A === 'jump') { P.lx[0] = -.9; P.lx[1] = .35; P.kx[0] = 1.2; P.kx[1] = .7; P.az[0] = -1.9; P.az[1] = 1.9; P.tx = .08; mood = 'oh'; }
    else if (A === 'skate') { this.phase += dt * (3 + s * .8); const k = Math.sin(this.phase); P.lx[0] = k * .5; P.lx[1] = -k * .5; P.kx[0] = Math.max(0, k) * .5 + .25; P.kx[1] = Math.max(0, -k) * .5 + .25; P.ax[0] = -k * .6; P.ax[1] = k * .6; P.az[0] = -.5; P.az[1] = .5; P.tx = .28; P.tz = k * .1; P.hx = -.2; }
    else if (A === 'sit') { P.lx[0] = P.lx[1] = -1.45; P.kx[0] = P.kx[1] = 1.2; P.ax[0] = P.ax[1] = -.95; P.fx[0] = P.fx[1] = -.4; P.by = -.02; mood = 'happy'; P.tz = this.lean || 0; P.hx = Math.sin(t * 9) * .02; }
    else if (A === 'ride') { P.lx[0] = P.lx[1] = -.9; P.kx[0] = P.kx[1] = 1.2; P.ax[0] = P.ax[1] = -1; P.fx[0] = P.fx[1] = -.6; P.tx = .15 + Math.sin(t * 12) * .05; P.by = Math.abs(Math.sin(t * 12)) * .05; mood = 'happy'; P.tz = this.lean || 0; }
    else if (A === 'board') { P.ty = 0; P.lx[0] = -.35; P.lx[1] = -.35; P.kx[0] = P.kx[1] = .7; P.az[0] = -1.2 + Math.sin(t * 3) * .1; P.az[1] = 1.2; P.by = -.12; P.tz = this.lean || 0; P.tx = .15; mood = 'happy'; P.spin = this.trick || 0; }
    else if (A === 'carry') { this.phase += dt * (s > .4 ? 10 : 0); const k = Math.sin(this.phase) * (s > .4 ? .7 : 0); P.lx[0] = k; P.lx[1] = -k; P.kx[0] = Math.max(0, -Math.cos(this.phase)) * Math.abs(k ? .8 : 0); P.kx[1] = Math.max(0, Math.cos(this.phase)) * Math.abs(k ? .8 : 0); P.ax[0] = P.ax[1] = -1.15; P.fx[0] = P.fx[1] = -.55; P.az[0] = .12; P.az[1] = -.12; P.tx = -.06; P.by = Math.abs(k) * .05; }
    else if (A === 'work') { const k = Math.sin(t * 15); P.ax[0] = -1.05 + k * .3; P.ax[1] = -1.05 - k * .3; P.fx[0] = P.fx[1] = -.5; P.tx = .22; P.hx = .15; }
    else if (A === 'dig') { const k = Math.sin(t * 14); P.lx[0] = -.7; P.kx[0] = 1.1; P.lx[1] = .1; P.kx[1] = .8; P.by = -.18; P.ax[0] = -1.2 + k * .5; P.ax[1] = -1.2 - k * .5; P.tx = .6; P.hx = .1; }
    else if (A === 'fish') { P.ax[0] = -.9; P.ax[1] = -1.1 + Math.sin(t * 2) * .05; P.fx[0] = P.fx[1] = -.5; P.az[0] = .2; P.az[1] = -.2; P.lx[0] = P.lx[1] = -1.4; P.kx[0] = P.kx[1] = 1.3; P.by = -.28; }
    else if (A === 'cheer') { const k = Math.abs(Math.sin(t * 6)); P.by = k * .22; P.az[0] = -2.5 - k * .2; P.az[1] = 2.5 + k * .2; P.kx[0] = P.kx[1] = (1 - k) * .4; P.lx[0] = P.lx[1] = -(1 - k) * .25; mood = 'happy'; }
    else if (A === 'sad') { P.tx = .3; P.hx = .45; P.ax[0] = P.ax[1] = .1; P.by = -.03; P.hy = Math.sin(t * 1.8) * .22; mood = 'sad'; P.tz = Math.sin(t * 1.2) * .03; }
    else if (A === 'out') { P.brx = -1.45; P.by = -.45; P.az[0] = -1.2; P.az[1] = 1.2; P.kx[0] = .3; mood = 'oh'; }
    else if (A === 'dizzy') { P.tz = Math.sin(t * 8) * .18; P.hz = Math.cos(t * 8) * .3; P.az[0] = -.9; P.az[1] = .9; mood = 'oh'; }
    else if (A === 'win') { mood = 'happy'; const w = this.look.win, k = Math.sin(t * 6), u = Math.abs(k);
      if (w === 'spin') { P.spin = t * 7; P.az[0] = -2; P.az[1] = 2; P.by = u * .15; }
      else if (w === 'flip') { const c = t % 1.6; if (c < .7) { P.by = Math.sin(c / .7 * Math.PI) * 1.1; P.brx = -c / .7 * TAU; P.az[0] = -1.6; P.az[1] = 1.6; P.kx[0] = P.kx[1] = 1; P.lx[0] = P.lx[1] = -.8; } else { P.ax[1] = -2.8 + k * .3; P.lx[0] = -.1; } }
      else if (w === 'flex') { P.az[0] = -1.5; P.az[1] = 1.5; this.flex = 1; P.fx[0] = P.fx[1] = -1.9 - u * .4; P.ty = Math.sin(t * 3) * .4; P.by = u * .05; }
      else if (w === 'wave') { P.az[1] = 2.5 + k * .35; P.az[0] = -.5; P.fx[0] = -1.2; P.tz = k * .1; P.hz = -k * .12; P.by = u * .06; }
      else if (w === 'salute') { const c = t % 2.4; if (c < 1.1) { P.az[1] = 1.5; P.fx[1] = -2.2; P.hz = .1; } else { P.az[0] = -2.6; P.az[1] = 2.6; P.by = u * .3; } }
      else if (w === 'jig') { P.lx[0] = Math.max(0, k) * -1.1; P.lx[1] = Math.max(0, -k) * -1.1; P.kx[0] = Math.max(0, k) * 1.2; P.kx[1] = Math.max(0, -k) * 1.2; P.az[0] = -.9; P.az[1] = .9; P.fx[0] = P.fx[1] = -1.3; P.by = u * .16; P.tz = k * .12; }
      else if (w === 'twirl') { P.spin = t * 4.5; P.az[0] = -2.7; P.az[1] = 1.2; P.lx[0] = -.5; P.kx[0] = 1.1; P.by = .04; }
      else { P.by = u * .55; P.az[0] = -2.4; P.az[1] = 2.4; P.lx[0] = P.lx[1] = -u * .5; P.kx[0] = P.kx[1] = u * .9; } }
    else if (A === 'ability') { P.az[0] = -2.3; P.az[1] = 2.3; P.by = .25 + Math.sin(t * 5) * .08; P.spin = t * 3; mood = 'happy'; P.hx = -.3; }
    const o = this.one; if (o) { o.t += dt; const u = o.t / o.d; if (u >= 1) this.one = null; else if (o.k === 'throw') { const k = u < .35 ? u / .35 : 1 - (u - .35) / .65; P.ax[1] = u < .35 ? 1 * k - .2 : -2.4 * k; P.az[1] = .3; P.fx[1] = u < .35 ? -1.6 : -.2; P.ty = u < .35 ? -.5 * k : .5 * k; } else if (o.k === 'hit') { mood = 'oh'; P.tx = -.5 * (1 - u); P.hx = -.3; P.az[0] = -1.3; P.az[1] = 1.3; } else if (o.k === 'roll') { P.brx = u * TAU; P.by = -.3 * Math.sin(u * Math.PI); P.kx[0] = P.kx[1] = 1.8; P.lx[0] = P.lx[1] = -1.6; } else if (o.k === 'catch') { P.ax[0] = P.ax[1] = -1.5; P.fx[0] = P.fx[1] = -.3; } else if (o.k === 'swing') { P.ty = -1 + u * 2; P.ax[0] = P.ax[1] = -1; } }
    this.setMood(this.forceMood || mood);
    const C = this.cur, k = 16; for (const n of ['lx', 'kx', 'ax', 'az', 'fx']) for (let i = 0; i < 2; i++) C[n][i] = damp(C[n][i], P[n][i], k, dt); for (const n of ['tx', 'tz', 'ty', 'hx', 'hz', 'hy']) C[n] = damp(C[n], P[n], 12, dt); C.by = damp(C.by, P.by, 22, dt);
    for (let i = 0; i < 2; i++) { this.legs[i].rotation.x = C.lx[i]; this.shins[i].rotation.x = C.kx[i]; this.arms[i].rotation.x = C.ax[i]; this.arms[i].rotation.z = C.az[i]; if (A === 'win' && this.look.win === 'flex') { this.fore[i].rotation.set(0, 0, (i ? 1 : -1) * -C.fx[i]); } else this.fore[i].rotation.set(C.fx[i], 0, 0); }
    this.torso.rotation.set(C.tx, C.ty, C.tz); this.head.rotation.set(C.hx, C.hy, C.hz); this.body.position.y = .72 + C.by + (this.sq || 0);
    this.body.rotation.set(P.brx, P.spin, 0);
    if (this.cape) this.cape.rotation.x = damp(this.cape.rotation.x, A === 'run' || A === 'skate' ? .75 : .12 + Math.sin(t * 2) * .04, 6, dt);
    this.yaw += angDiff(this.yaw, this.targetYaw) * (1 - Math.exp(-14 * dt)); this.root.rotation.y = this.yaw;
    this.blink -= dt; const cl = this.blink < 0; if (this.blink < -.12) this.blink = rand(1.5, 5); for (const e of this.eyes) e.scale.y = cl ? .12 : mood === 'sad' ? .8 : 1; if (this.brows) for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; this.brows[i].rotation.z = mood === 'sad' ? s * -.35 : mood === 'happy' ? s * -.1 : s * -.05; this.brows[i].position.y = mood === 'oh' ? .165 : mood === 'happy' ? .15 : .13; }
  }
}
const eyeCol = { penny: '#3f86c8', ryan: '#4a7a3a', steve: '#5a3a1c', sheila: '#4a2a1c', marcus: '#2e1c12', paul: '#3a7fb0', vanessa: '#5a6e2c', julie: '#6a3a14' };

const tagCache = {};
export function nameTag(name, col, sub) {
  const key = name + col; let t = tagCache[key];
  if (!t) { t = tagCache[key] = canvasTex(320, 96, (x, w, h) => { x.font = '700 50px "Lilita One", "Arial Black", sans-serif'; const tw = Math.min(w - 20, x.measureText(name).width + 52), x0 = (w - tw) / 2; x.fillStyle = 'rgba(12,14,40,.78)'; x.beginPath(); x.roundRect(x0, 14, tw, 66, 33); x.fill(); x.lineWidth = 6; x.strokeStyle = col; x.stroke(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, w / 2, 50); }); t.userData.keep = true; }
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false, toneMapped: false })); s.scale.set(1.5, .45, 1); s.renderOrder = 10; return s;
}
export const clearTags = () => { for (const k in tagCache) delete tagCache[k]; };

// ---------- NPCs ----------
export function makeElf(col = '#2fae5a', col2 = '#d9213a') {
  const g = new THREE.Group(); g.add(mk(b => {
    for (const s of [-1, 1]) { b.cap(.06, .18, s > 0 ? '#fff' : col2, s * .09, .2, 0); b.sph(.09, col, s * .09, .06, .06, { s: [.9, .6, 1.6] }); b.sph(.04, GOLD, s * .09, .13, .2, { k: 'g' }); }
    b.cyl(.13, .27, .42, col, 0, .5, 0, { seg: 20 }); b.tor(.21, .03, DK, 0, .47, 0, { rx: 1.57 }); b.box(.08, .07, .04, GOLD, 0, .47, .22, { k: 'g' }); for (let i = 0; i < 8; i++) b.cone(.06, .12, col2, Math.cos(i * .785) * .14, .7, Math.sin(i * .785) * .14, { rx: Math.PI, seg: 6 });
    b.sph(.21, '#f6c9a6', 0, .9, 0, { seg: 20 }); for (const s of [-1, 1]) { b.cone(.06, .2, '#f6c9a6', s * .26, .92, 0, { rz: s * -1.2, seg: 10 }); b.sph(.035, '#2a1c14', s * .075, .92, .19, { k: 's' }); b.sph(.035, '#ff9a9a', s * .12, .85, .17, { s: [1, .7, .4] }); } b.sph(.035, '#f0b090', 0, .87, .21); b.tor(.05, .01, '#7a2230', 0, .845, .185, { arc: 2.2, rz: Math.PI + .47 });
    b.cone(.215, .5, col, 0, 1.24, -.03, { rx: -.16, seg: 20 }); b.tor(.19, .045, '#fff', 0, 1.02, 0, { rx: 1.45 }); b.sph(.06, '#fff', 0, 1.49, -.08);
  }));
  g.arm = [-1, 1].map(s => { const a = J(g, s * .17, .66, 0); a.add(mk(b => { b.cap(.05, .18, col, 0, -.12, 0); b.sph(.06, '#fff', 0, -.26, 0); })); a.rotation.z = s * .35; return a; });
  g.tick = t => { g.children[0].position.y = Math.abs(Math.sin(t * 5)) * .06; g.arm[1].rotation.z = 1.9 + Math.sin(t * 7) * .4; }; return g;
}
export function makeSanta() {
  const g = new THREE.Group(); g.add(mk(b => {
    const R = '#d9213a'; for (const s of [-1, 1]) { b.cap(.16, .25, R, s * .2, .4, 0); b.cyl(.18, .16, .26, DK, s * .2, .16, 0); b.sph(.18, DK, s * .2, .07, .08, { s: [.95, .55, 1.5] }); }
    b.sph(.62, R, 0, 1.05, 0, { s: [1, 1, .9] }); b.cyl(.55, .64, .3, R, 0, .72, 0, { seg: 28 }); b.tor(.6, .1, WH, 0, .58, 0, { rx: 1.57 }); b.tor(.6, .06, DK, 0, .98, 0, { rx: 1.57, s: [1, .92, 1] }); b.box(.24, .2, .08, GOLD, 0, .98, .56, { k: 'g' }); b.box(.14, .5, .05, WH, 0, 1.3, .48, { rx: -.35 });
    b.sph(.33, '#f6c9a6', 0, 1.82, .02, { seg: 24 }); for (let i = 0; i < 11; i++) { const a = (i - 5) * .28; b.sph(.15, WH, Math.sin(a) * .27, 1.62 - Math.cos(a) * .05, Math.cos(a) * .22 + .03); } b.sph(.2, WH, 0, 1.42, .24, { s: [1.2, 1.4, .8] }); for (const s of [-1, 1]) { b.sph(.09, WH, s * .09, 1.73, .34, { s: [1.6, .6, .7], rz: s * -.2 }); b.sph(.04, '#2a1c14', s * .11, 1.87, .3, { k: 's' }); b.sph(.06, WH, s * .12, 1.97, .28, { s: [1.4, .5, .5] }); b.sph(.07, '#ff9a8a', s * .19, 1.79, .26, { s: [1, .7, .4] }); } b.sph(.065, '#f29a80', 0, 1.8, .36);
    b.cone(.33, .55, R, 0, 2.24, -.06, { rx: -.3, seg: 24 }); b.tor(.3, .085, WH, 0, 2.0, 0, { rx: 1.4 }); b.sph(.11, WH, 0, 2.5, -.18);
  }));
  g.arm = [-1, 1].map(s => { const a = J(g, s * .5, 1.35, 0); a.add(mk(b => { b.sph(.18, '#d9213a', 0, 0, 0); b.cap(.14, .32, '#d9213a', 0, -.24, 0); b.tor(.13, .06, WH, 0, -.45, 0, { rx: 1.57 }); b.sph(.14, DK, 0, -.58, 0); })); a.rotation.z = s * .4; return a; });
  g.tick = t => { g.arm[1].rotation.z = 2.4 + Math.sin(t * 5) * .35; g.children[0].rotation.z = Math.sin(t * 2.5) * .03; }; return g;
}
export function makeReindeer(o = {}) {
  const c = o.col || '#a06a3c', g = new THREE.Group(), body = J(g, 0, 0, 0); body.add(mk(b => {
    b.sph(.42, c, 0, 1.05, 0, { s: [.8, .82, 1.45] }); b.sph(.3, '#e8cfa8', 0, .92, .1, { s: [.8, .8, 1.5] }); b.cap(.17, .4, c, 0, 1.45, .55, { rx: .55 }); b.sph(.12, '#fff6ec', 0, 1.18, -.6, { s: [.8, 1.1, 1] });
    b.sph(.23, c, 0, 1.83, .75, { s: [.9, .95, 1.1] }); b.sph(.17, '#e8cfa8', 0, 1.74, .97, { s: [.95, .8, 1] }); b.sph(.07, o.nose || '#3a2218', 0, 1.8, 1.13, { k: o.nose ? 'e' : 's' });
    for (const s of [-1, 1]) { b.sph(.055, '#fff', s * .13, 1.9, .92, { k: 's' }); b.sph(.035, '#140e0a', s * .14, 1.9, .955, { k: 's' }); b.sph(.09, c, s * .26, 1.92, .66, { s: [1.5, .7, .5], rz: s * .5 }); b.push(s * .11, 2.02, .66, 0, 1, 0, -s * .35); b.cap(.035, .45, '#e2c08a', 0, .24, 0); b.cap(.03, .22, '#e2c08a', s * .11, .22, .02, { rz: -s * .9 }); b.cap(.026, .18, '#e2c08a', s * .09, .42, .02, { rz: -s * .8 }); b.cap(.026, .14, '#e2c08a', 0, .28, .1, { rx: .9 }); b.pop(); }
    b.box(.7, .07, .62, o.sad || '#d9213a', 0, 1.36, -.02, { r: .03 }); b.box(.74, .05, .1, GOLD, 0, 1.36, .28, { k: 'g' }); b.box(.74, .05, .1, GOLD, 0, 1.36, -.32, { k: 'g' }); b.tor(.21, .045, o.sad || '#d9213a', 0, 1.42, .52, { rx: .95 }); for (let i = 0; i < 5; i++) b.sph(.045, GOLD, Math.cos(i * .8 - .2) * .22 - .02, 1.3, .58 + Math.sin(i * .8) * .08, { k: 'g' });
  }));
  g.legs = [[-.2, .42], [.2, .42], [-.2, -.42], [.2, -.42]].map(p => { const l = J(body, p[0], .85, p[1]); l.add(mk(b => { b.cap(.085, .32, c, 0, -.22, 0); b.cap(.06, .28, c, 0, -.55, 0); b.cyl(.075, .09, .12, '#2a1c14', 0, -.78, 0); })); return l; });
  g.ph = rand(6); g.tick = (dt, v) => { if (G.headless) return; g.ph += dt * (v > .3 ? 5 + v * .75 : 0); const a = v > .3 ? .75 : 0; g.legs.forEach((l, i) => l.rotation.x = Math.sin(g.ph + (i < 2 ? 0 : 2.4) + (i % 2) * .5) * a); body.position.y = Math.abs(Math.sin(g.ph)) * a * .18; body.rotation.x = Math.sin(g.ph) * a * .1; }; return g;
}

// ---------- portraits ----------
export const PORTRAIT = {};
export async function makePortraits(ids = IDS) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 288; let r; try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch { return; }
  r.setSize(288, 288, false); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.25; const cam = new THREE.PerspectiveCamera(24, 1, .1, 20);
  for (const id of ids) {
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#ffffff', '#8890c0', 2.2)); const k = new THREE.DirectionalLight('#fff0dc', 3.2); k.position.set(1.5, 2, 3); sc.add(k); const k2 = new THREE.DirectionalLight(CHARS[id].col, 3); k2.position.set(-2, 1, -2); sc.add(k2);
    const c = new Char(id, { tag: false }); c.setMood('happy'); c.arms[0].rotation.z = -.2; c.arms[1].rotation.z = .2; sc.add(c.root); const hy = 1.7 * c.look.h; cam.position.set(.45, hy + .1, 3.5); cam.lookAt(0, hy - .03, 0);
    if (c.look.photo) await new Promise(res => { const i = new Image(); i.onload = i.onerror = () => setTimeout(res, 30); i.src = c.look.photo; });
    r.render(sc, cam); PORTRAIT[id] = cv.toDataURL('image/png');
  }
  r.dispose(); r.forceContextLoss();
}
