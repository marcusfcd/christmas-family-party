// Live-room client for the self-hosted website. Same calls as the in-Claude room, carried over a WebSocket.
const enc = new TextEncoder(), size = v => enc.encode(JSON.stringify(v ?? null)).length;
export function relay() {
  let ws = null, me = '', up = false, seq = 0, tries = 0, wantOpen = true; const rooms = new Map(), waits = new Map(), conn = new Set(); let tok; try { tok = sessionStorage.getItem('cfp-tok'); } catch { } if (!tok) { tok = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); try { sessionStorage.setItem('cfp-tok', tok); } catch { } }
  const raw = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
  const err = code => Object.assign(Error(code), { code });
  const ask = o => new Promise((res, rej) => { const id = ++seq; const t = setTimeout(() => { waits.delete(id); rej(err('upstream_error')); }, 10000); waits.set(id, m => { clearTimeout(t); m.k === 'ok' ? res(m) : rej(err(m.code || 'upstream_error')); }); raw({ ...o, id }); });
  const peer = (p, d) => Object.freeze({ peer: p, by: null, isMe: p === me, sameTab: p === me, kind: 'viewer', guest: false, presence: Object.freeze(d || {}), updatedAt: Date.now() });
  function open() {
    ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/live'); ws.onopen = () => raw({ k: 'hi', tok }); ws.onclose = () => { up = false; conn.forEach(f => f(false)); if (wantOpen) setTimeout(open, Math.min(8000, 500 * 2 ** tries++)); }; ws.onerror = () => { };
    ws.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch { return; } if (m.k === 'me') { me = m.peer; up = true; tries = 0; conn.forEach(f => f(true)); for (const r of rooms.values()) r.again(); return; }
      if (m.id && waits.has(m.id)) { const f = waits.get(m.id); waits.delete(m.id); f(m); return; } const r = rooms.get(m.r); if (r) r.hear(m);
    };
  }
  setInterval(() => raw({ k: 'ping' }), 20000);
  function room(name, host) {
    let mine = {}, dirty = false, snap = [], subs = [], evs = [], alive = true; const P = new Map(), tell = () => { snap = Object.freeze([...P.values()]); for (const f of subs) f({ peers: snap, joined: [], left: [], updated: [] }); };
    const fill = m => { P.clear(); P.set(me, peer(me, mine)); for (const [p, d] of m.peers) if (p !== me) P.set(p, peer(p, d)); tell(); }; const flush = setInterval(() => { if (dirty && up) { dirty = false; raw({ k: 'p', r: name, d: mine }); } }, 33);
    const R = {
      name, start: async () => { const m = await ask({ k: 'join', r: name, host, d: mine }); rooms.set(name, R); fill(m); return R; }, again: (n = 0) => { if (alive && up) ask({ k: 'join', r: name, host, d: mine }).then(fill).catch(() => { if (n < 25) setTimeout(() => R.again(n + 1), 1500); }); }, // after a dropped connection or a server restart
      hear(m) { if (m.k === 'p') { P.set(m.p, peer(m.p, m.d)); tell(); } else if (m.k === 'l') { P.delete(m.p); if (m.x) R.left = m.p; tell(); } else if (m.k === 'e') for (const s of [...evs]) if (s.t === m.t) s.f({ topic: m.t, data: m.d, peer: m.p, by: null, isMe: false, sameTab: false, kind: 'viewer', guest: false }); },
      async emit(t, d) { if (!host) throw err('not_permitted'); if (size(d) > 4096) throw err('invalid_argument'); raw({ k: 'e', r: name, t, d }); },
      async presence(patch) { const n = { ...mine }; for (const k in patch) if (patch[k] === null) delete n[k]; else n[k] = patch[k]; if (size(n) > 4096) throw err('invalid_argument'); mine = n; dirty = true; P.set(me, peer(me, mine)); },
      on(t, f) { const s = { t, f }; evs.push(s); return () => { evs = evs.filter(x => x !== s); }; }, onPeers(f) { subs.push(f); queueMicrotask(() => f({ peers: snap })); return () => { subs = subs.filter(x => x !== f); }; }, peers: () => snap, connected: () => up,
      async leave() { if (!alive) return; alive = false; clearInterval(flush); rooms.delete(name); raw({ k: 'lv', r: name }); }
    }; return R;
  }
  open(); const none = async () => { };
  return { web: true, join: (n, o = {}) => room(n, !!o.host).start(), presence: none, peers: () => [], onPeers: () => () => { }, connected: () => up, onConnection(f) { conn.add(f); return () => conn.delete(f); } };
}
