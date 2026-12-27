// Christmas Family Party: serves the game and relays live party messages between players.
// The host's browser runs the game. This server only passes messages along and stores nothing.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url'; import { WebSocketServer } from 'ws';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public'), PORT = process.env.PORT || 3000;
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };
const MAX_MSG = 9000, MAX_ROOM = 24, MAX_CONN = 200, MAX_ROOMS = 40;

// ---------- game files, compressed once at start ----------
const files = new Map(); (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (TYPE[path.extname(p)]) { const b = fs.readFileSync(p); files.set('/' + path.relative(ROOT, p).split(path.sep).join('/'), { b, z: zlib.gzipSync(b), t: TYPE[path.extname(p)], e: '"' + crypto.createHash('sha1').update(b).digest('hex').slice(0, 16) + '"' }); } } })(ROOT);
const server = http.createServer((q, r) => {
  let u = q.url.split('?')[0]; if (u === '/') u = '/index.html'; if (u === '/health') { r.end('ok'); return; } const f = files.get(u); if (!f || (q.method !== 'GET' && q.method !== 'HEAD')) { r.writeHead(404, { 'content-type': 'text/plain' }); r.end('Not found'); return; }
  const h = { 'content-type': f.t, etag: f.e, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex', vary: 'accept-encoding' }; if (q.headers['if-none-match'] === f.e) { r.writeHead(304, h); r.end(); return; } const gz = /gzip/.test(q.headers['accept-encoding'] || ''); if (gz) h['content-encoding'] = 'gzip'; r.writeHead(200, h); r.end(q.method === 'HEAD' ? undefined : gz ? f.z : f.b);
});

// ---------- live parties ----------
const wss = new WebSocketServer({ server, path: '/live', maxPayload: MAX_MSG, perMessageDeflate: { threshold: 300, zlibDeflateOptions: { level: 3, memLevel: 7 } }, verifyClient: ({ req }) => { const o = req.headers.origin; try { return wss.clients.size < MAX_CONN && !!o && new URL(o).host === req.headers.host; } catch { return false; } } });
const rooms = new Map(), NAME = /^cfp-[a-z]{4,8}$/; const put = (w, s) => { if (w.readyState === 1) w.send(s); };
const HOLD = 300000; // how long a party waits for a host whose connection dropped
function quit(w, name, gone) { const r = rooms.get(name); if (!r || r.m.get(w.peer) !== w) return; r.m.delete(w.peer); r.d.delete(w.peer); w.rooms.delete(name); const s = JSON.stringify({ k: 'l', r: name, p: w.peer, x: gone ? 0 : 1 }); for (const o of r.m.values()) put(o, s); if (w.peer === r.host) { if (gone) r.until = Date.now() + HOLD; else close(name); } else if (!r.m.size) rooms.delete(name); }
function close(name) { const r = rooms.get(name); if (!r) return; rooms.delete(name); for (const o of r.m.values()) { o.rooms.delete(name); } }
wss.on('connection', w => {
  Object.assign(w, { rooms: new Set(), peer: null, tok: 160, at: Date.now(), alive: true, bad: 0 }); w.on('error', () => { }); w.on('pong', () => { w.alive = true; }); w.on('close', () => { for (const n of [...w.rooms]) quit(w, n, true); });
  w.on('message', (b, bin) => {
    const t = Date.now(); w.alive = true; w.tok = Math.min(160, w.tok + (t - w.at) * .09); w.at = t; if (w.tok < 1) return; w.tok--; if (bin) return; let m; try { m = JSON.parse(b); } catch { return; } if (!m || typeof m !== 'object') return;
    if (m.k === 'hi') { if (w.peer || typeof m.tok !== 'string' || m.tok.length < 16 || m.tok.length > 64) return; w.peer = crypto.createHash('sha256').update(m.tok).digest('hex').slice(0, 16); put(w, JSON.stringify({ k: 'me', peer: w.peer })); return; } if (!w.peer) return;
    const no = code => put(w, JSON.stringify({ k: 'no', id: m.id, code }));
    if (m.k === 'join') { // the host opens a party; everyone else needs its exact code
      if (typeof m.r !== 'string' || !NAME.test(m.r)) return no('invalid_argument'); let r = rooms.get(m.r); if (m.host) { if (r && r.host !== w.peer) return no('taken'); if (!r) { if (rooms.size >= MAX_ROOMS) return no('limit_reached'); rooms.set(m.r, r = { host: w.peer, m: new Map(), d: new Map(), until: 0 }); } r.until = 0; } else if (!r) { if (++w.bad > 25) w.close(); return no('not_found'); } if (r.m.size >= MAX_ROOM && !r.m.has(w.peer)) return no('limit_reached'); const old = r.m.get(w.peer); if (old && old !== w) { old.rooms.delete(m.r); old.close(); }
      r.m.set(w.peer, w); r.d.set(w.peer, m.d && typeof m.d === 'object' ? m.d : {}); w.rooms.add(m.r); put(w, JSON.stringify({ k: 'ok', id: m.id, peers: [...r.d] })); const s = JSON.stringify({ k: 'p', r: m.r, p: w.peer, d: r.d.get(w.peer) }); for (const o of r.m.values()) if (o !== w) put(o, s); return;
    }
    const r = rooms.get(m.r); if (!r || r.m.get(w.peer) !== w) return;
    if (m.k === 'lv') quit(w, m.r); else if (m.k === 'p') { if (!m.d || typeof m.d !== 'object') return; r.d.set(w.peer, m.d); const s = JSON.stringify({ k: 'p', r: m.r, p: w.peer, d: m.d }); if (w.peer === r.host) { for (const o of r.m.values()) if (o !== w && o.bufferedAmount < 60000) put(o, s); } else put(r.m.get(r.host) || w, r.m.get(r.host) ? s : '{}'); } // only the host needs other players' buttons
    else if (m.k === 'e' && w.peer === r.host && typeof m.t === 'string') { const s = JSON.stringify({ k: 'e', r: m.r, t: m.t, d: m.d, p: w.peer }); for (const o of r.m.values()) if (o !== w) put(o, s); }
  });
});
setInterval(() => { const t = Date.now(); for (const [n, r] of rooms) if (r.until && t > r.until) close(n); for (const w of wss.clients) { if (!w.alive) { w.terminate(); continue; } w.alive = false; w.ping(); } }, 30000);
server.listen(PORT, () => console.log(`Christmas Family Party is ready: http://localhost:${PORT}`));
