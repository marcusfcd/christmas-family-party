// Unified input: three keyboard zones, up to 8 gamepads, touch / mouse. Every mini-game reads {x,y,a,b,ap,bp}.
import { S } from './state.js';
import { G } from './core.js';
const K = new Set(), KP = new Set(); let pads = [], padPrev = {};
export const isTouch = () => S.settings.touch === 'on' || (S.settings.touch === 'auto' && matchMedia('(pointer:coarse)').matches);
export const T = { x: 0, y: 0, a: false, b: false, ap: false, bp: false, on: false };
export const uiKeys = []; // consumers for menu navigation
const GAMEK = ['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Tab'];
export function initInput(cv) {
  addEventListener('keydown', e => { if (e.target.matches && e.target.matches('input,textarea,select')) return; if (!e.repeat) KP.add(e.code); K.add(e.code); for (const f of uiKeys) if (f(e) === true) { e.preventDefault(); return; } if (GAMEK.includes(e.code)) e.preventDefault(); });
  addEventListener('keyup', e => K.delete(e.code)); addEventListener('blur', () => { K.clear(); T.x = T.y = 0; T.a = T.b = false; });
  // floating stick: drag anywhere on the canvas; a quick tap or click is A
  let id = null, ox = 0, oy = 0, t0 = 0, moved = false; const st = document.getElementById('stick'), kn = st.firstElementChild;
  cv.addEventListener('pointerdown', e => { if (e.button === 2) { T.b = T.bp = true; return; } if (id !== null) return; id = e.pointerId; ox = e.clientX; oy = e.clientY; t0 = performance.now(); moved = false; try { cv.setPointerCapture(id); } catch { } if (isTouch()) { st.style.display = 'block'; st.style.left = ox + 'px'; st.style.top = oy + 'px'; kn.style.transform = ''; } });
  cv.addEventListener('pointermove', e => { if (e.pointerId !== id) return; let dx = (e.clientX - ox) / 55, dy = (e.clientY - oy) / 55; const l = Math.hypot(dx, dy); if (l > .2) moved = true; if (l > 1) { dx /= l; dy /= l; } T.x = l > .2 ? dx : 0; T.y = l > .2 ? dy : 0; kn.style.transform = `translate(${dx * 45}px,${dy * 45}px)`; });
  const up = e => { if (e.button === 2) { T.b = false; return; } if (e.pointerId !== id) return; id = null; T.x = T.y = 0; st.style.display = 'none'; if (!moved && performance.now() - t0 < 300) { T.ap = true; } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
  for (const k of ['a', 'b']) { const b = document.getElementById('t' + k); b.addEventListener('pointerdown', e => { e.preventDefault(); T[k] = true; T[k + 'p'] = true; b.classList.add('on'); }); const u = () => { T[k] = false; b.classList.remove('on'); }; b.addEventListener('pointerup', u); b.addEventListener('pointerleave', u); b.addEventListener('pointercancel', u); }
}
const edges = {};
export let padsBlocked = false; // some embedded frames forbid the gamepad API and throw
function gamepads() { if (padsBlocked || !navigator.getGamepads) return []; try { return [...navigator.getGamepads()].filter(p => p && p.connected && p.axes.length > 1); } catch { padsBlocked = true; return []; } }
export function poll() { // call once per rendered frame
  pads = gamepads();
  for (const z of ['A', 'B', 'C']) { const k = S.settings.keys[z], e = edges[z] || (edges[z] = {}); if (KP.has(k.a)) e.ap = true; if (KP.has(k.b)) e.bp = true; for (const d of 'udlr') if (KP.has(k[d])) e[d] = true; }
  pads.forEach(p => { const pr = padPrev[p.index] || {}, e = edges['pad' + p.index] || (edges['pad' + p.index] = {}), n = p.buttons.map(b => b.pressed); const [ia, ib] = S.settings.padSwap ? [1, 0] : [0, 1]; const now = { a: n[ia] || n[7] || n[5], b: n[ib] || n[2] || n[6], u: n[12] || p.axes[1] < -.6, d: n[13] || p.axes[1] > .6, l: n[14] || p.axes[0] < -.6, r: n[15] || p.axes[0] > .6, start: n[9] }; for (const k in now) if (now[k] && !pr[k]) e[k === 'a' ? 'ap' : k === 'b' ? 'bp' : k] = true; padPrev[p.index] = now; });
  KP.clear();
}
export const padList = () => pads.map(p => 'pad' + p.index);
export function devices(maxKb) { // all simultaneously usable devices, best first
  const d = [...padList()]; if (isTouch()) d.push('touch'); d.push('A'); if (maxKb >= 2) d.push('B'); if (maxKb >= 3) d.push('C'); return d;
}
export const DEVN = { A: 'WASD + Space / E', B: 'Arrows + Enter / Right Shift', C: 'IJKL + U / O', touch: 'Touch or mouse', any: 'Any keyboard zone, gamepad, touch or mouse' };
const kn = c => c.replace('Key', '').replace('Arrow', '').replace('Digit', '').replace('ShiftRight', 'R Shift').replace('ShiftLeft', 'L Shift');
export function devName(d) { if (d.startsWith('net:')) return 'Online'; if (d === 'any' || d === 'touch') return DEVN[d]; if (d.startsWith('pad')) return 'Gamepad ' + (+d.slice(3) + 1); const k = S.settings.keys[d]; return (d === 'A' && k.u === 'KeyW' ? 'WASD' : d === 'B' && k.u === 'ArrowUp' ? 'Arrow keys' : [k.u, k.l, k.d, k.r].map(kn).join('')); }
export function btnName(d, w) { if (d.startsWith('net:')) return w.toUpperCase(); if (d === 'any') d = isTouch() ? 'touch' : padList()[0] || 'A'; if (d === 'touch') return w.toUpperCase(); if (d.startsWith('pad')) return w === 'a' ? (S.settings.padSwap ? 'B' : 'A') : (S.settings.padSwap ? 'A' : 'B'); return kn(S.settings.keys[d][w]); }
const Z = () => ({ x: 0, y: 0, a: false, b: false, ap: false, bp: false, u: false, d: false, l: false, r: false });
function one(dev, o) {
  if (dev === 'touch') { if (Math.abs(T.x) + Math.abs(T.y) > .1) { o.x = T.x; o.y = T.y; } o.a = o.a || T.a; o.b = o.b || T.b; o.ap = o.ap || T.ap; o.bp = o.bp || T.bp; return; }
  if (dev.startsWith('pad')) { const p = pads.find(q => 'pad' + q.index === dev); if (!p) return; let x = p.axes[0] || 0, y = p.axes[1] || 0; if (Math.hypot(x, y) < .22) x = y = 0; if (p.buttons[14]?.pressed) x = -1; if (p.buttons[15]?.pressed) x = 1; if (p.buttons[12]?.pressed) y = -1; if (p.buttons[13]?.pressed) y = 1; if (x || y) { o.x = x; o.y = y; } const pr = padPrev[p.index] || {}; o.a = o.a || !!pr.a; o.b = o.b || !!pr.b; }
  else { const k = S.settings.keys[dev]; const x = (K.has(k.r) ? 1 : 0) - (K.has(k.l) ? 1 : 0), y = (K.has(k.d) ? 1 : 0) - (K.has(k.u) ? 1 : 0); if (x || y) { const l = Math.hypot(x, y); o.x = x / l; o.y = y / l; } o.a = o.a || K.has(k.a); o.b = o.b || K.has(k.b); }
  const e = edges[dev]; if (e) for (const q of ['ap', 'bp', 'u', 'd', 'l', 'r', 'start']) if (e[q]) o[q] = true;
}
let lastT = { x: 0, y: 0 };
export function read(dev) { if (typeof dev === 'string' && dev.startsWith('net:')) return G.netRead ? G.netRead(dev.slice(4)) : null; const o = Z(); if (dev === 'any') for (const d of ['A', 'B', 'C', ...padList(), 'touch']) one(d, o); else if (dev) one(dev, o); if (o.x > .55 && !(lastT.x > .55) && (dev === 'touch' || dev === 'any') && T.x > .55) o.r = true; if (T.x < -.55 && !(lastT.x < -.55) && (dev === 'touch' || dev === 'any')) o.l = true; if (T.y > .55 && !(lastT.y > .55) && (dev === 'touch' || dev === 'any')) o.d = true; if (T.y < -.55 && !(lastT.y < -.55) && (dev === 'touch' || dev === 'any')) o.u = true; return o; }
export function endFrame() { for (const k in edges) edges[k] = {}; T.ap = T.bp = false; lastT = { x: T.x, y: T.y }; }
