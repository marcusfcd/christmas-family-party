// Persistent state: settings, looks, party setup, lifetime stats, saved board game.
import { IDS } from './data.js';
const KEY = 'christmas-family-party-v1';
const blankStat = () => ({ games: 0, champs: 0, miniPlayed: 0, miniWins: 0, presents: 0, stars: 0, canes: 0, abilities: 0, bought: 0, hits: 0, raceWins: 0, placeSum: 0 });
const DEF = () => ({
  settings: { quality: 'auto', reduced: false, music: .5, sfx: .8, cpuSpeed: 'normal', cpuGames: 'skip', length: 1, touch: 'auto', kbSlots: 2, padSwap: false, split: true, keys: { A: { u: 'KeyW', d: 'KeyS', l: 'KeyA', r: 'KeyD', a: 'Space', b: 'KeyE' }, B: { u: 'ArrowUp', d: 'ArrowDown', l: 'ArrowLeft', r: 'ArrowRight', a: 'Enter', b: 'ShiftRight' }, C: { u: 'KeyI', d: 'KeyK', l: 'KeyJ', r: 'KeyL', a: 'KeyU', b: 'KeyO' } } },
  looks: {}, setup: { who: Object.fromEntries(IDS.map(i => [i, 'cpu'])), diff: 'normal', dev: {} }, stats: Object.fromEntries(IDS.map(i => [i, blankStat()])), family: [], hof: [], board: null
});
function merge(a, b) { for (const k in b) if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') merge(a[k], b[k]); else a[k] = b[k]; return a; }
function load() { let d = DEF(); try { const r = localStorage.getItem(KEY); if (r) d = merge(d, JSON.parse(r)); } catch { } return d; }
export const S = load();
export let storageOK = true;
export const kept = {}; // this device's own looks, while an online player borrows a character
export function save() { try { localStorage.setItem(KEY, JSON.stringify({ ...S, looks: { ...S.looks, ...kept } })); storageOK = true; } catch { storageOK = false; } return storageOK; }
export function resetStats() { S.stats = Object.fromEntries(IDS.map(i => [i, blankStat()])); S.hof = []; save(); }
export const active = () => IDS.filter(i => S.setup.who[i] !== 'off');
export const gone = new Set(); // online players whose connection dropped: the computer covers for them
export const isHuman = id => S.setup.who[id] === 'human' && !gone.has(id);
