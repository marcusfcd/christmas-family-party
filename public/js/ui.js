// Interface layer: screens, prompts, HUDs, floating text and controller-friendly focus navigation.
import { G, project, view } from './core.js';
import { S } from './state.js';
import { CHARS, IDS } from './data.js';
import { PORTRAIT } from './characters.js';
import { ic, iconURL } from './icons.js';
import { uiKeys, isTouch } from './input.js';
import { sound } from './audio.js';
export const $ = i => document.getElementById(i);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const face = (id, c = 'f') => `<img class="${c}" src="${PORTRAIT[id] || iconURL('mystery')}" alt="${CHARS[id].name}">`;
export const cvar = id => `--c:${CHARS[id].col}`;
export function set(el, html) { $(el).innerHTML = html; autoFocus(); return $(el); }
export const clear = (...ids) => ids.forEach(i => { $(i).innerHTML = ''; });
export function on(root, sel, fn) { root.querySelectorAll(sel).forEach(e => e.addEventListener('click', ev => { sound('click'); fn(e, ev); })); }

// ---------- focus navigation (arrows, WASD, gamepads) ----------
let foc = null; export const nav = { game: false };
function layer() { for (const l of ['modal', 'prompt', 'screen']) { const e = $(l); if (e.childElementCount) { const b = [...e.querySelectorAll('button:not(:disabled):not([data-nonav]),select,input')].filter(x => x.offsetParent !== null); if (b.length) return b; if (l === 'modal') return []; } } return []; }
export function autoFocus() { requestAnimationFrame(() => { const b = layer(); if (!b.length) { foc = null; return; } if (!foc || !b.includes(foc)) setFoc(b.find(x => x.hasAttribute('data-def')) || b[0], true); }); }
function setFoc(e, quiet) { if (foc) foc.classList.remove('foc'); foc = e; if (e) { e.classList.add('foc'); if (!quiet) { sound('hover'); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } } }
export function move(dx, dy) { const b = layer(); if (!b.length) return false; if (!foc || !b.includes(foc) || !document.contains(foc)) { setFoc(b[0]); return true; } if (foc.type === 'range' && dx) { foc.value = +foc.value + dx * (+foc.step || 1) * 2; foc.dispatchEvent(new Event('input', { bubbles: true })); return true; } const r = foc.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let best = null, bs = 1e9; for (const e of b) { if (e === foc) continue; const q = e.getBoundingClientRect(), x = q.left + q.width / 2 - cx, y = q.top + q.height / 2 - cy, a = x * dx + y * dy, c = Math.abs(x * dy) + Math.abs(y * dx); if (a < 4) continue; const s = a + c * 2.4; if (s < bs) { bs = s; best = e; } } if (best) setFoc(best); return true; }
export function press() { const b = layer(); if (!b.length) return false; if (foc && b.includes(foc)) { if (foc.tagName === 'SELECT') { foc.selectedIndex = (foc.selectedIndex + 1) % foc.options.length; foc.dispatchEvent(new Event('change', { bubbles: true })); } else foc.click(); return true; } setFoc(b[0]); return true; }
export function back() { for (const l of ['modal', 'prompt', 'screen']) { const e = $(l).querySelector('[data-back]'); if (e) { e.click(); return true; } if ($(l).childElementCount) return false; } return false; }
uiKeys.push(e => { if (nav.capture) { nav.capture(e.code); nav.capture = null; return true; } if (nav.game && !$('modal').childElementCount && !$('prompt').childElementCount) return false; const k = e.code, t = document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName); if (t) return false; const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] }[k]; if (m) return move(...m); if ((k === 'Enter' || k === 'Space') && !e.repeat) return press(); if (k === 'Backspace') return back(); return false; });
export function padNav(o) { if (nav.game && !$('modal').childElementCount && !$('prompt').childElementCount) return; if (o.u) move(0, -1); if (o.d) move(0, 1); if (o.l) move(-1, 0); if (o.r) move(1, 0); if (o.ap) press(); if (o.bp) back(); }
document.addEventListener('pointerover', e => { const b = e.target.closest && e.target.closest('button'); if (b && layer().includes(b) && b !== foc) setFoc(b, true); });

// ---------- transitions, banners, floating text ----------
export const sleep = ms => new Promise(r => setTimeout(r, ms));
const never = () => new Promise(() => { });
export async function fade(fn) { // a flow that was aborted mid-fade stops here instead of resuming
  const e = G.epoch; $('fade').classList.add('on'); await sleep(300); if (G.epoch !== e) { $('fade').classList.remove('on'); return never(); } await fn(); const e2 = G.epoch; await sleep(60); $('fade').classList.remove('on'); if (G.epoch !== e2) return never();
}
let bt = 0; export function big(t, d = 1, cls = '') { const e = $('big'); e.innerHTML = `<div class="bg ${cls}">${t}</div>`; clearTimeout(bt); bt = setTimeout(() => { e.innerHTML = ''; }, d * 1000); }
export function turnBanner(id, sub = "'s turn") { const e = $('big'); clearTimeout(bt); e.innerHTML = `<div class="ban" style="${cvar(id)}">${face(id)}<span>${CHARS[id].name}${sub}</span></div>`; bt = setTimeout(() => { e.innerHTML = ''; }, 1400); }
let nPop = 0; G.ui = {
  pop(x, y, z, t, c, cam) { if (G.ev && t && G.speed <= 3) G.ev('p', x, y, z, String(t), c); if (!t || nPop > 26 || G.speed > 3) return; const p = project(x, y, z, cam || G.stage.camera); if (!p.ok) return; const e = document.createElement('div'); e.className = 'fl'; e.style.cssText = `left:${p.x}px;top:${p.y}px;color:${c}`; e.textContent = t; $('pops').append(e); nPop++; setTimeout(() => { e.remove(); nPop--; }, 1050); },
  msg(t, d = 1.4) { big(esc(t), d, 'm'); },
  quiz(o) { const H = $('hud'); let q = H.querySelector('.quiz'); if (!o) { q && q.remove(); return; } if (!q || q.dataset.n !== o.n + '' + !!o.rev) { q && q.remove(); q = document.createElement('div'); q.className = 'panel quiz'; q.dataset.n = o.n + '' + !!o.rev; q.innerHTML = `<small>${esc(o.cat)}, question ${o.n} of ${o.of}</small><h3>${esc(o.q)}</h3><div class="qg">${['u', 'l', 'r', 'd'].filter(d => o.opt[d]).map(d => `<button data-nonav data-d="${d}" class="${d} ${o.rev ? (o.opt[d].ok ? 'ok' : 'no') : ''}">${ic({ u: 'up', d: 'down', l: 'left', r: 'right' }[d], 22, '#ffe26a')}<span>${esc(o.opt[d].t)}</span></button>`).join('')}</div><div class="qt"><i></i></div>`; H.append(q); q.querySelectorAll('button').forEach(b => b.addEventListener('pointerdown', () => { G.quizTap = b.dataset.d; })); } q.querySelector('.qt i').style.width = Math.max(0, o.t * 100) + '%'; }
};

// ---------- prompts ----------
export function ask({ who, title, text = '', opts, wide, host }) { // opts: [{v, label, sub, cls, dis}]
  return new Promise(res => { const r = set('prompt', `<div class="panel ask" ${host ? 'data-host' : ''} ${wide ? 'style="width:min(96vw,70em)"' : ''}><h3>${who ? face(who, 'f').replace('class="f"', 'style="width:1.9em;height:1.9em;vertical-align:-.5em"') + ' ' : ''}${title}</h3>${text ? `<p>${text}</p>` : ''}<div class="row c">${opts.map((o, i) => `<button class="btn ${o.cls || (i ? 'n' : 'g')}" data-i="${i}" ${o.dis ? 'disabled' : ''} ${i ? '' : 'data-def'}>${o.label}${o.sub ? `<small>${o.sub}</small>` : ''}</button>`).join('')}</div></div>`); on(r, 'button', e => { clear('prompt'); res(opts[+e.dataset.i].v); }); });
}
export function say(id, title, text, hold) { $('prompt').innerHTML = `<div class="panel say" ${id && CHARS[id] ? `style="${cvar(id)}"` : ''}>${id && CHARS[id] ? face(id) : id ? `<img class="f" src="${iconURL(id)}" alt="">` : ''}<div><h3>${title}</h3><p>${text}</p></div>${hold ? '<button class="btn sm g" data-def style="margin-left:auto">OK</button>' : ''}</div>`; if (hold) return new Promise(r => { autoFocus(); on($('prompt'), 'button', () => { clear('prompt'); r(); }); }); }
export function modal(html, wide) { const m = set('modal', `<div class="ctr"><div class="panel" ${wide ? 'style="width:min(97vw,74em)"' : ''}>${html}</div></div>`); return m; }
export const closeModal = () => { clear('modal'); autoFocus(); };
export const res3 = p => `<span>${ic('star', 22)}${p.stars}</span><span>${ic('present', 22)}${p.presents}</span><span>${ic('cane', 22)}${p.canes}</span>`;
export function touchUI(on) { document.body.classList.toggle('touch', on && isTouch()); }
