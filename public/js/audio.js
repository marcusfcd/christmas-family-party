// Synthesised sound effects and traditional, public-domain carols.
import { G } from './core.js';
import { S } from './state.js';
let ac, master, mus, sfx, noise;
export function initAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => { }); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  master = ac.createDynamicsCompressor(); master.connect(ac.destination); mus = ac.createGain(); sfx = ac.createGain(); mus.connect(master); sfx.connect(master); setVol();
  const b = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noise = b;
  // small bell reverb
  const cv = ac.createConvolver(), ir = ac.createBuffer(2, ac.sampleRate * 1.4, ac.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / q.length, 3); } cv.buffer = ir; const wet = ac.createGain(); wet.gain.value = .22; mus.connect(cv); cv.connect(wet); wet.connect(master);
  setInterval(sched, 120);
}
export function setVol() { if (!ac) return; mus.gain.value = S.settings.music * .5; sfx.gain.value = S.settings.sfx * .8; }
function tone(f, t, d, type = 'sine', v = .2, dst = sfx, f2) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dst); o.start(t); o.stop(t + d + .03); }
function nz(t, d, f, v = .3, type = 'lowpass', f2) { const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; q.type = type; q.frequency.setValueAtTime(f, t); if (f2) q.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q); q.connect(g); g.connect(sfx); s.start(t, Math.random() * .5, d + .02); }
const lastAt = {};
const FX = {
  click: t => { tone(880, t, .07, 'triangle', .16); }, hover: t => tone(660, t, .04, 'triangle', .06),
  good: t => { tone(784, t, .12, 'triangle', .2); tone(1175, t + .07, .2, 'triangle', .2); }, coin: t => { tone(1319, t, .07, 'square', .06); tone(1760, t + .06, .22, 'square', .06); },
  bad: t => { tone(240, t, .3, 'sawtooth', .12, sfx, 110); }, throw: t => nz(t, .18, 900, .22, 'bandpass', 2400), splat: t => { nz(t, .16, 1600, .45, 'lowpass', 300); }, jump: t => tone(320, t, .18, 'sine', .2, sfx, 720), land: t => nz(t, .1, 400, .25),
  star: t => [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, t + i * .08, .5, 'triangle', .16)), dice: t => { for (let i = 0; i < 4; i++) nz(t + i * .05, .04, 2500, .18, 'bandpass'); }, tick: t => tone(1200, t, .04, 'square', .05), count: t => tone(523, t, .22, 'triangle', .28), go: t => { tone(1047, t, .5, 'triangle', .3); tone(1319, t, .5, 'triangle', .2); },
  crack: t => { nz(t, .12, 3500, .3, 'highpass'); tone(180, t, .15, 'square', .06, sfx, 70); }, splash: t => nz(t, .5, 900, .5, 'lowpass', 200), boost: t => { nz(t, .5, 500, .3, 'bandpass', 3000); tone(220, t, .4, 'sawtooth', .08, sfx, 880); }, bump: t => { tone(130, t, .16, 'sine', .4, sfx, 60); nz(t, .06, 900, .2); }, goal: t => { [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * .1, .35, 'sawtooth', .09)); nz(t, 1.2, 1200, .16, 'bandpass'); }, whistle: t => { tone(2300, t, .25, 'square', .05); tone(2380, t, .25, 'square', .05); },
  win: t => [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, t + [0, .12, .24, .36, .52, .7, .82, .98][i], i === 7 ? .9 : .18, 'triangle', .22)), firework: t => { nz(t, .9, 700, .35, 'lowpass', 90); }, magic: t => { for (let i = 0; i < 9; i++) tone(900 + i * 190, t + i * .045, .35, 'sine', .08); }, pin: t => { nz(t, .08, 1800, .3, 'bandpass'); tone(500, t, .08, 'triangle', .12); }, cheer: t => { nz(t, 1.6, 1500, .14, 'bandpass'); }
};
export function sound(k) { if (G.ev && !G.headless) G.ev('s', k); if (!ac || G.headless || ac.state !== 'running') return; const t = ac.currentTime; if (lastAt[k] && t - lastAt[k] < .05) return; lastAt[k] = t; FX[k] && FX[k](t); }

// melodies: [note, beats]; all traditional or 19th century
const N = {}; 'C C# D D# E F F# G G# A A# B'.split(' ').forEach((n, i) => { for (let o = 2; o < 8; o++) N[n + o] = 440 * Math.pow(2, (i - 9) / 12 + o - 4); });
const P = s => s.trim().split(/\s+/).map(x => { const [n, d] = x.split(':'); return [n, +d || 1]; });
const SONGS = {
  jingle: { bpm: 190, ch: 'C C C C F C D7 G7 C C C C F C G7 C', m: P('E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4') },
  deck: { bpm: 170, ch: 'F F C7 F F F C7 F C7 F G C F F Bb F', m: P('C6:1.5 A#5:.5 A5 G5 F5 G5 A5 F5 G5:.5 A5:.5 A#5:.5 G5:.5 A5:1.5 G5:.5 F5 E5 F5:2 C6:1.5 A#5:.5 A5 G5 F5 G5 A5 F5 G5:.5 A5:.5 A#5:.5 G5:.5 A5:1.5 G5:.5 F5 E5 F5:2 G5:1.5 A5:.5 A#5 G5 A5:1.5 A#5:.5 C6 G5 A5:.5 B5:.5 C6 D6:.5 E6:.5 F6 E6 D6 C6:2 C6:1.5 A#5:.5 A5 G5 F5 G5 A5 F5 D6:.5 D6:.5 D6:.5 D6:.5 C6:1.5 A#5:.5 A5 G5 F5:2') },
  wish: { bpm: 180, beat: 3, ch: 'G C A7 D B7 Em C D G', m: P('D5 G5 G5:.5 A5:.5 G5:.5 F#5:.5 E5 E5 E5 A5 A5:.5 B5:.5 A5:.5 G5:.5 F#5 D5 D5 B5 B5:.5 C6:.5 B5:.5 A5:.5 G5 E5 D5:.5 D5:.5 E5 A5 F#5 G5:2') },
  joy: { bpm: 150, ch: 'D D A7 D G A D D D D D D A A D D', m: P('D6:2 C#6:1.5 B5:.5 A5:3 G5 F#5:2 E5:2 D5:3 A5 B5:3 B5 C#6:3 C#6 D6:3 D6 D6 C#6 B5 A5 A5:1.5 G5:.5 F#5 D6 D6 C#6 B5 A5 A5:1.5 G5:.5 F#5 F#5 F#5 F#5 F#5 F#5:.5 G5:.5 A5:3 G5:.5 F#5:.5 E5 E5 E5 E5:.5 F#5:.5 G5:3 F#5:.5 E5:.5 D5 D6:2 B5 A5:1.5 G5:.5 F#5 G5 F#5:2 E5:2 D5:4') },
  silent: { bpm: 92, beat: 3, ch: 'C C C C G G C C F F C C F F C C G G C C C G C C', m: P('G5:1.5 A5:.5 G5 E5:3 G5:1.5 A5:.5 G5 E5:3 D6:2 D6 B5:3 C6:2 C6 G5:3 A5:2 A5 C6:1.5 B5:.5 A5 G5:1.5 A5:.5 G5 E5:3 A5:2 A5 C6:1.5 B5:.5 A5 G5:1.5 A5:.5 G5 E5:3 D6:2 D6 F6:1.5 D6:.5 B5 C6:3 E6:3 C6 G5 E5 G5:1.5 F5:.5 D5 C5:3') }
};
const CH = { C: ['C3', 'E4', 'G4'], F: ['F3', 'A4', 'C5'], G: ['G3', 'B4', 'D5'], G7: ['G3', 'F4', 'B4'], D7: ['D3', 'F#4', 'C5'], C7: ['C3', 'E4', 'A#4'], Bb: ['A#2', 'D4', 'F4'], A7: ['A2', 'C#4', 'G4'], D: ['D3', 'F#4', 'A4'], B7: ['B2', 'D#4', 'A4'], Em: ['E3', 'G4', 'B4'], A: ['A2', 'C#4', 'E4'] };
let song = null, mi = 0, mt = 0, bt = 0, bi = 0, rate = 1, list = null, li = 0;
export function music(names, r = 1) { names = Array.isArray(names) ? names : [names]; if (list && list.join() === names.join() && rate === r) return; list = names; li = 0; rate = r; if (G.netMusic) G.netMusic(names, r); next(); }
function next() { song = SONGS[list[li++ % list.length]]; mi = 0; bi = 0; if (ac) mt = bt = Math.max(ac.currentTime + .15, song ? mt : 0); }
function bell(f, t, d, v) { tone(f, t, Math.max(.5, d * 1.6), 'sine', v, mus); tone(f * 2, t, .4, 'sine', v * .35, mus); tone(f * 3.01, t, .16, 'sine', v * .18, mus); }
function sched() {
  if (!song || ac.state !== 'running' || S.settings.music <= 0) return; const now = ac.currentTime; if (mt < now) mt = now + .05, bt = Math.max(bt, now + .05); const b = 60 / song.bpm / rate;
  while (mt < now + .4) { if (mi >= song.m.length) { mt += b * 2; next(); return; } const [n, d] = song.m[mi++]; bell(N[n], mt, d * b, .19); mt += d * b; }
  const ch = song.ch.split(' '), bar = song.beat || 4; while (bt < now + .4) { const c = CH[ch[Math.floor(bi / bar) % ch.length]], k = bi % bar; if (k === 0) tone(N[c[0]], bt, b * 1.4, 'triangle', .2, mus); else { tone(N[c[1]], bt, b * .5, 'triangle', .055, mus); tone(N[c[2]], bt, b * .5, 'triangle', .055, mus); } if (rate >= 1) { const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; q.type = 'highpass'; q.frequency.value = 7500; g.gain.setValueAtTime(.05, bt); g.gain.exponentialRampToValueAtTime(.001, bt + .07); s.connect(q); q.connect(g); g.connect(mus); s.start(bt, 0, .08); } bt += b; bi++; }
}
