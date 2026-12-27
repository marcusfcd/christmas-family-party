// Runs mini-games: intro, device assignment, fair pass-and-play heats, fast simulation, results, tournaments.
import { G, setStage, step, STEP, wait, killTimers, rand, clamp, shuffle } from './core.js';
import { S, save, isHuman, active } from './state.js';
import { CHARS, IDS, MINIS, REWARDS } from './data.js';
import { CLS, defOf } from './games.js';
import { devices, devName, btnName, isTouch, endFrame } from './input.js';
import { $, set, clear, on, esc, face, cvar, big, fade, ask, nav, touchUI, autoFocus, sleep } from './ui.js';
import { ic } from './icons.js';
import { sound, music } from './audio.js';
import { podiumStage } from './scenes.js';

export const run = { sim: null, game: null, watch: false };
export function rewardFor(place, n) { if (n <= 1) return 8; const i = Math.round((place - 1) * 7 / (n - 1) * (.5 + .5 * n / 8)); return REWARDS[clamp(i, 0, 7)]; }
export function rank(scores) { // equal scores share a place
  const L = Object.entries(scores).map(([id, r]) => ({ id, ...r })).sort((a, b) => b.score - a.score); L.forEach((r, i) => { r.place = i && Math.abs(L[i - 1].score - r.score) < 1e-6 ? L[i - 1].place : i + 1; }); return L;
}
// who holds which controls in each heat
export function planHeats(def, hs) {
  if (!hs.length) return [{}]; const max = def.max < 8 && !S.settings.split ? 1 : def.max; if (hs.length === 1) return [{ [hs[0]]: S.setup.dev[hs[0]] && devices(3).includes(S.setup.dev[hs[0]]) ? S.setup.dev[hs[0]] : 'any' }];
  const dv = devices(S.settings.kbSlots), k = Math.max(1, Math.min(max, dv.length)), out = []; for (let i = 0; i < hs.length; i += k) { const g = hs.slice(i, i + k), m = {}; if (g.length === 1 && k === 1) { m[g[0]] = 'any'; out.push(m); continue; } const free = [...dv]; for (const id of g) { const w = S.setup.dev[id]; if (w && free.includes(w)) { m[id] = w; free.splice(free.indexOf(w), 1); } } for (const id of g) if (!m[id]) m[id] = free.shift() || 'any'; out.push(m); } return out;
}
export function controls(def, dev) { if (dev.startsWith('net:')) return 'playing online, controls are on their own screen'; const a = btnName(dev, 'a'), b = btnName(dev, 'b'); return `<kbd>${esc(dev === 'any' ? (isTouch() ? 'Drag' : 'WASD or arrows') : dev === 'touch' ? 'Drag' : devName(dev))}</kbd>${def.mv || 'Move'}${def.a !== '-' ? ` &nbsp;<kbd>${a}</kbd>${def.a}` : ''}${def.b !== '-' ? ` &nbsp;<kbd>${b}</kbd>${def.b}` : ''}`; }

function hud(g) {
  const h = $('hud'); h.innerHTML = `<div class="htop"><span>${g.def.n}</span><span id="bn"></span><span class="tm" id="tm"></span></div><div class="chips">${g.P.map(p => `<div class="chip ${p.human ? 'me' : ''}" id="ch${p.i}" style="${cvar(p.id)}">${face(p.id)}<div><b>${p.name}</b><span></span></div></div>`).join('')}</div><div class="splits" id="sp"></div>`;
  const v = g.st.views; if (v && v.length > 1) { const n = v.length, land = innerWidth > innerHeight, cols = n === 2 ? (land ? 2 : 1) : 2, rows = Math.ceil(n / cols); $('sp').innerHTML = v.map((w, i) => `<div style="${cvar(w.p.id)};left:${(i % cols) * 100 / cols}%;top:${Math.floor(i / cols) * 100 / rows}%;width:${n === 3 && i === 2 ? 100 : 100 / cols}%;height:${100 / rows}%"><b>${w.p.name}</b></div>`).join(''); }
}
let hudT = 0; function hudTick(g, dt) { hudT -= dt; if (hudT > 0) return; hudT = .1; const tm = $('tm'); if (!tm) return; const l = Math.max(0, Math.ceil(g.dur - g.T)); tm.textContent = l; tm.className = 'tm' + (l <= 10 ? ' low' : ''); const b = g.banner ? g.banner() : ''; if ($('bn').dataset.v !== b) { $('bn').innerHTML = b; $('bn').dataset.v = b; } for (const p of g.P) { const e = $('ch' + p.i); if (!e) continue; e.lastElementChild.lastElementChild.textContent = g.hud(p); e.classList.toggle('out', !!p.out); } }

function startSim(g) { G.headless = true; G.noRender = true; run.sim = g; $('hud').innerHTML = `<div class="ctr"><div class="panel" style="text-align:center"><h3 style="font-size:1.6em">Fast-forwarding</h3><p>The computer players are finishing this one.</p></div></div>`; }
export function simTick() { const g = run.sim; if (!g) return; const t = performance.now(); let n = 0; while (!g.ended && performance.now() - t < 26 && n++ < 4000) step(STEP); if (g.ended) { run.sim = null; G.headless = false; G.noRender = false; } }

function playHeat(def, ids, dev, o, n, total) {
  return new Promise(async res => {
    let g; await fade(() => { clear('hud', 'screen', 'prompt'); const op = { ...o, len: (o.len || 1) * S.settings.length }; setStage(G.mk('mini', { id: def.id, ids, hu: ids.filter(i => dev[i]), o: op }, () => { g = run.game = new CLS[def.id](def, ids.map(id => ({ id, dev: dev[id], diff: S.setup.diff, team: null })), op); g.st.game = g; return g.st; })); document.body.classList.add('ingame'); }); music(def.race || ['snowball', 'dodgeball', 'defend', 'finale'].includes(def.id) ? ['jingle', 'deck'] : ['deck', 'wish', 'jingle'], def.id === 'finale' ? 1.15 : 1);
    const hs = Object.keys(dev); const teams = g.teams ? `<p>Teams: ${[...Array(g.teams)].map((_, t) => `<b style="color:${g.teamCol[t]}">${g.P.filter(p => p.team === t).map(p => p.name).join(', ')}</b>`).join(' versus ')}</p>` : '';
    const html = `<div class="ctr"><div class="panel intro"><div class="row" style="justify-content:space-between"><h2>${def.n}</h2>${total > 1 ? `<b>Turn ${n + 1} of ${total}</b>` : ''}</div><p class="o">${o.goal || def.o}</p>${teams}<div class="ctl">${hs.map(id => `<div data-ctl="${id}" style="${cvar(id)}"><b>${CHARS[id].name}</b> &nbsp;${controls(def, dev[id])}</div>`).join('') || `<div style="--c:#6677d8"><b>Controls</b> &nbsp;${controls(def, 'any')}</div>`}</div>${total > 1 ? `<p style="font-size:.86em;color:#c5cdf2">Up now: ${hs.map(i => CHARS[i].name).join(' and ')}. Everyone gets an equal timed attempt. Stand-ins steer the others and do not count.</p>` : ''}<p style="font-size:.92em"><b>Scoring:</b> ${o.scoring || def.s}</p><div class="faces">${ids.map(id => `<span style="${cvar(id)}">${face(id)}${CHARS[id].name}</span>`).join('')}</div><div class="row c" id="ib"></div></div></div>`; $('prompt').innerHTML = html; nav.game = true;
    const go = async sim => { clear('prompt'); if (sim) { startSim(g); g.live = true; } else { hud(g); touchUI(hs.length > 0); for (const k of ['3', '2', '1']) { big(k, .8); sound('count'); await wait(.8); } big('GO!', .7); sound('go'); endFrame(); g.live = true; } };
    const ib = $('ib'); if (hs.length) { ib.innerHTML = '<button class="btn g" data-def id="go">Start</button>'; on(ib, '#go', () => go(false)); autoFocus(); } else { ib.innerHTML = '<button class="btn n" id="wa">Watch</button><button class="btn g" data-def id="ff">Fast-forward</button>'; let dn = false; on(ib, '#wa', () => { if (!dn) { dn = true; go(false); } }); on(ib, '#ff', () => { if (!dn) { dn = true; go(true); } }); autoFocus(); wait(S.settings.cpuGames === 'watch' ? 2.5 : 3).then(() => { if (!dn && $('ib')) { dn = true; go(S.settings.cpuGames !== 'watch'); } }); }
    let done = false, off = 0; G.tick = async dt => {
      if (!run.sim) hudTick(g, dt); if (g.live && !g.ended && !run.sim && hs.length && g.P.filter(p => p.human).every(p => p.out || p.done && typeof p.time === 'number')) { off += dt; if (off > 1.2 && !$('ffb')) { const b = document.createElement('div'); b.id = 'ffb'; b.className = 'ff'; b.innerHTML = '<button class="btn sm n">Skip to the end</button>'; b.onclick = () => startSim(g); $('hud').append(b); } } if (g.live && !hs.length && !run.sim && !$('ffb')) { const b = document.createElement('div'); b.id = 'ffb'; b.className = 'ff'; b.innerHTML = '<button class="btn sm n">Fast-forward</button>'; b.onclick = () => startSim(g); $('hud').append(b); }
      if (g.ended && !done) { done = true; run.sim = null; const s = G.headless; G.headless = false; G.noRender = false; G.ui.quiz(null); if (!s) { big('Finish!', 1.4); sound('whistle'); for (const p of g.P) if (!p.out && !p.done) p.ch.play('cheer'); await wait(1.5); } G.tick = null; nav.game = false; touchUI(false); clear('hud', 'big'); res(g.final()); }
    };
  });
}

// full mini-game with fair heats; returns ranked list
export async function playMini(id, ids, o = {}) {
  const def = defOf(id), hs = ids.filter(isHuman), nets = hs.filter(i => G.netOwns && G.netOwns(i)), heats = planHeats(def, hs.filter(i => !nets.includes(i))); if (def.id === 'hockey' || (o.teams && def.team)) o.teamOf = o.teamOf || Object.fromEntries(shuffle(ids).map((i, k) => [i, k % 2])); if (def.team && def.id === 'dodgeball') o.teamMode = o.teamMode ?? (!o.ffa && ids.length >= 4 && ids.length % 2 === 0 && Math.random() < .5); if (o.teamMode && !o.teamOf) o.teamOf = Object.fromEntries(shuffle(ids).map((i, k) => [i, k % 2]));
  for (const i of nets) heats[0][i] = 'net:' + i; // online players all play in the first heat, each on their own screen
  const all = {}; for (let h = 0; h < heats.length; h++) { const r = await playHeat(def, ids, heats[h], o, h, heats.length); for (const i of ids) if (heats[h][i] || (h === 0 && !hs.includes(i))) all[i] = r[i]; }
  const L = rank(all); if (def.race && L[0]) { for (const r of L) r.race = r.place === 1 ? 1 : 0; } else for (const r of L) r.race = 0; const st = S.stats; if (!o.quiet) for (const r of L) { const s = st[r.id]; s.miniPlayed++; s.placeSum += r.place; if (r.place === 1) s.miniWins++; s.hits += r.hits || 0; s.raceWins += r.race; } save(); return L;
}
export async function showResults(title, L, col, btn = 'Continue', hold = true) { // L ranked; col(r) -> reward html
  await fade(() => { clear('hud', 'prompt', 'screen'); setStage(G.mk('pod', { L: L.map(r => ({ id: r.id, place: r.place })) }, () => podiumStage(L))); }); music('wish');
  const any = active().some(isHuman); set('screen', `<div class="ttl">${title}</div><div class="res"><div class="rw">${L.map((r, i) => `<div class="rc" style="${cvar(r.id)};animation-delay:${.5 + (L.length - i) * .16}s"><div class="pl">${r.place}</div><b>${CHARS[r.id].name}</b><small>${r.text || ''}</small><div class="rwd">${col ? col(r) : ''}</div></div>`).join('')}</div><button class="btn g" data-def data-net>${btn}</button></div>`);
  return new Promise(res => { let d = false; const f = () => { if (d) return; d = true; clear('screen'); res(); }; on($('screen'), 'button', f); if (!any) wait(4.5).then(f); });
}
export function abort() { G.epoch++; killTimers(); G.tick = null; run.sim = null; G.headless = false; G.noRender = false; G.speed = 1; G.paused = false; G.actor = null; nav.game = false; touchUI(false); clear('hud', 'screen', 'prompt', 'big', 'modal', 'pops'); document.body.classList.remove('ingame'); }
