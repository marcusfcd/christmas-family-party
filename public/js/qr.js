// Small QR code maker for invite links: byte mode, error level L, versions 1 to 5 (up to 106 characters). Returns an SVG string.
const DATA = [19, 34, 55, 80, 108], ECC = [7, 10, 15, 20, 26];
const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
const mul = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0;
function ecc(d, n) { let g = [1]; for (let i = 0; i < n; i++) { const h = Array(g.length + 1).fill(0); g.forEach((c, j) => { h[j] ^= c; h[j + 1] ^= mul(c, EXP[i]); }); g = h; } const r = [...d, ...Array(n).fill(0)]; for (let i = 0; i < d.length; i++) { const c = r[i]; if (c) g.forEach((q, j) => { r[i + j] ^= mul(q, c); }); } return r.slice(d.length); }
export function qrMatrix(text) {
  const by = [...new TextEncoder().encode(text)], v = DATA.findIndex(n => by.length + 2 <= n); if (v < 0) return null; const N = 21 + v * 4, bits = []; const put = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1); };
  put(4, 4); put(by.length, 8); by.forEach(b => put(b, 8)); put(0, Math.min(4, DATA[v] * 8 - bits.length)); while (bits.length % 8) bits.push(0); const d = []; for (let i = 0; i < bits.length; i += 8) d.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let k = 0; d.length < DATA[v]; k++) d.push(k % 2 ? 17 : 236);
  const all = [...d, ...ecc(d, ECC[v])], M = Array.from({ length: N }, () => Array(N).fill(null)), sq = (r, c, f) => { if (r >= 0 && c >= 0 && r < N && c < N) M[r][c] = f ? 1 : 0; };
  for (const [r, c] of [[0, 0], [0, N - 7], [N - 7, 0]]) for (let y = -1; y < 8; y++) for (let x = -1; x < 8; x++) { const m = Math.max(Math.abs(x - 3), Math.abs(y - 3)); sq(r + y, c + x, m !== 2 && m !== 4); }
  if (v) for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) sq(N - 7 + y, N - 7 + x, Math.max(Math.abs(x), Math.abs(y)) !== 1);
  for (let i = 8; i < N - 8; i++) { sq(6, i, i % 2 === 0); sq(i, 6, i % 2 === 0); }
  let f = 1 << 3, z = f << 10; for (let i = 14; i >= 10; i--) if (z >> i & 1) z ^= 0x537 << (i - 10); f = ((f << 10) | z) ^ 0x5412; const b = i => f >> i & 1; // level L, mask 0
  for (let i = 0; i < 6; i++) sq(i, 8, b(i)); sq(7, 8, b(6)); sq(8, 8, b(7)); sq(8, 7, b(8)); for (let i = 9; i < 15; i++) sq(8, 14 - i, b(i)); for (let i = 0; i < 8; i++) sq(8, N - 1 - i, b(i)); for (let i = 8; i < 15; i++) sq(N - 15 + i, 8, b(i)); sq(N - 8, 8, 1);
  let k = 0; for (let R = N - 1; R > 0; R -= 2) { if (R === 6) R = 5; for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const x = R - j, y = (R + 1 & 2) === 0 ? N - 1 - i : i; if (M[y][x] !== null) continue; const q = k < all.length * 8 ? all[k >> 3] >> (7 - (k & 7)) & 1 : 0; k++; M[y][x] = q ^ ((x + y) % 2 === 0 ? 1 : 0); } }
  return M;
}
export function qrSVG(text) { const M = qrMatrix(text); if (!M) return ''; const n = M.length + 8; let p = ''; M.forEach((r, y) => r.forEach((c, x) => { if (c) p += `M${x + 4} ${y + 4}h1v1h-1z`; })); return `<svg class="qr" viewBox="0 0 ${n} ${n}" role="img" aria-label="QR code for the party link" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#0a1033" d="${p}"/></svg>`; }
