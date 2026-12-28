// Vientisas STL: visos metalo dalys aprašomos vienu lauku ir apgaubiamos vienu uždaru paviršiumi.
import * as THREE from 'three';

export function juostosLaukas(p) {
  const rv = p.dydis / Math.PI / 2, sus = p.profilis === 'susuktas', st = sus ? Math.min(p.storis, p.plotis) : p.storis, b = st / 2, A = Math.abs, P = Math.pow;
  return (x, y, z) => {
    const r = Math.sqrt(x * x + y * y), th = Math.atan2(y, x); let w = r - rv - b;
    if (sus) { w -= st * 0.18; const k = th * 5, c = Math.cos(k), s = Math.sin(k), u = z * c + w * s, v = -z * s + w * c; return (P(P(A(u / b), 4) + P(A(v / b), 4), 0.25) - 1) * b; }
    const a = p.plotis * (1 - p.siaurejimas / 100 * (1 - (1 + Math.sin(th)) / 2)) / 2, apv = p.profilis === 'apvalus', pus = p.profilis === 'pusapvalis';
    if (p.profilis === 'kaltas') { const f = Math.min(1, Math.max(0, (w / b - 0.1) / 0.5)); w += f * st * 0.13 * (Math.sin(th * 17 + z * 1.9) * Math.sin(th * 11 - z * 2.6) + 1) / 2; }
    const e = apv ? 1 : pus ? (w > 0 ? 0.95 : 0.3) : 0.28, ex = pus ? 0.8 : apv ? 1 : 0.28, u = A(z / a), v = A(w / b); if (u > 3 || v > 3) return Math.max(u - 1, v - 1) * Math.min(a, b);
    return (P(P(u, 2 / ex) + P(v, 2 / e), Math.min(ex, e) / 2) - 1) * Math.min(a, b);
  };
}
export const kapsulesLaukas = (a, b, r) => { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = dx * dx + dy * dy + dz * dz; return (x, y, z) => { const t = Math.min(1, Math.max(0, ((x - a.x) * dx + (y - a.y) * dy + (z - a.z) * dz) / L)); return Math.hypot(x - a.x - dx * t, y - a.y - dy * t, z - a.z - dz * t) - r; }; };
export const ziedelioLaukas = (R, r, y0, sx, sz) => (x, y, z) => { const q = Math.hypot(x / sx, z / sz); return Math.hypot(q - R, y - y0) - r; };

// Paviršiaus tinklas (surface nets) – kiekviena briauna priklauso lygiai dviem trikampiams
export function apgaubti(laukai, [min, max], h) {
  const n = [0, 1, 2].map(i => Math.ceil((max[i] - min[i]) / h) + 1), [nx, ny, nz] = n, F = new Float32Array(nx * ny * nz), sy = nx, sz = nx * ny;
  for (let k = 0, q = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++, q++) { const x = min[0] + i * h, y = min[1] + j * h, z = min[2] + k * h; let v = 1e3; for (const f of laukai) { const d = f(x, y, z); if (d < v) v = d; } F[q] = v === 0 ? 1e-6 : v; }
  const id = new Int32Array(F.length).fill(-1), P = [], I = [], K = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], of = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const q = i + j * sy + k * sz; let mk = 0; for (let c = 0; c < 8; c++) if (F[q + of[c]] < 0) mk |= 1 << c; if (mk === 0 || mk === 255) continue;
    let x = 0, y = 0, z = 0, m = 0; for (const [a, b] of K) { const A = F[q + of[a]], B = F[q + of[b]]; if ((A < 0) === (B < 0)) continue; const t = A / (A - B), xa = a & 1, ya = a >> 1 & 1, za = a >> 2; x += xa + ((b & 1) - xa) * t; y += ya + ((b >> 1 & 1) - ya) * t; z += za + ((b >> 2) - za) * t; m++; }
    id[q] = P.length / 3; P.push(min[0] + (i + x / m) * h, min[1] + (j + y / m) * h, min[2] + (k + z / m) * h);
  }
  const kv = (a, b, c, d, ap) => { if (ap) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const q = i + j * sy + k * sz, a = F[q] < 0;
    if (a !== F[q + 1] < 0) kv(id[q - sy - sz], id[q - sz], id[q], id[q - sy], !a); if (a !== F[q + sy] < 0) kv(id[q - sz - 1], id[q - 1], id[q], id[q - sz], !a); if (a !== F[q + sz] < 0) kv(id[q - 1 - sy], id[q - sy], id[q], id[q - 1], !a); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
// Patikra: ar paviršius uždaras (kiekviena kryptinė briauna turi porą)
export function uzdaras(g) { const ix = g.index.array, n = g.attributes.position.count, m = new Map(); for (let i = 0; i < ix.length; i += 3) for (let k = 0; k < 3; k++) { const a = ix[i + k], b = ix[i + (k + 1) % 3], r = a * n + b; m.set(r, (m.get(r) || 0) + 1); } let bl = 0; for (const [r, k] of m) { const a = Math.floor(r / n), b = r % n; if (m.get(b * n + a) !== k) bl++; } return bl === 0; }
