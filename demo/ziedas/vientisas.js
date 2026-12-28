// Vientisas STL: visos metalo dalys aprašomos vienu lauku ir apgaubiamos vienu uždaru paviršiumi.

export function juostosLaukas(p) {
  const rv = p.dydis / Math.PI / 2, sus = p.profilis === 'susuktas', st = sus ? Math.min(p.storis, p.plotis) : p.storis, b = st / 2, A = Math.abs, P = Math.pow;
  return (x, y, z) => {
    const r = Math.sqrt(x * x + y * y); if (r < rv - 0.6) return rv - r; const th = Math.atan2(y, x); let w = r - rv - b;
    if (sus) { w -= st * 0.18; const k = th * 5, c = Math.cos(k), s = Math.sin(k), u = z * c + w * s, v = -z * s + w * c; return (P(P(A(u / b), 4) + P(A(v / b), 4), 0.25) - 1) * b; }
    const a = p.plotis * (1 - p.siaurejimas / 100 * (1 - (1 + Math.sin(th)) / 2)) / 2, apv = p.profilis === 'apvalus', pus = p.profilis === 'pusapvalis';
    if (p.profilis === 'kaltas') { const f = Math.min(1, Math.max(0, (w / b - 0.1) / 0.5)); w += f * st * 0.13 * (Math.sin(th * 17 + z * 1.9) * Math.sin(th * 11 - z * 2.6) + 1) / 2; }
    const e = apv ? 1 : pus ? (w > 0 ? 0.95 : 0.3) : 0.28, ex = pus ? 0.8 : apv ? 1 : 0.28, u = A(z / a), v = A(w / b); if (u > 3 || v > 3) return Math.max(u - 1, v - 1) * Math.min(a, b);
    return (P(P(u, 2 / ex) + P(v, 2 / e), Math.min(ex, e) / 2) - 1) * Math.min(a, b);
  };
}
export const kapsulesLaukas = (a, b, r) => { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = dx * dx + dy * dy + dz * dz; return (x, y, z) => { const t = Math.min(1, Math.max(0, ((x - a.x) * dx + (y - a.y) * dy + (z - a.z) * dz) / L)); return Math.hypot(x - a.x - dx * t, y - a.y - dy * t, z - a.z - dz * t) - r; }; };
// Vamzdelis aplink bet kokį iškilų apvadą (taškai xz plokštumoje)
export function apvadoLaukas(tsk, r, y0) {
  const n = tsk.length; return (x, y, z) => { let g = 1e9; for (let i = 0; i < n; i++) { const [ax, az] = tsk[i], [bx, bz] = tsk[(i + 1) % n], dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), px = x - ax - dx * t, pz = z - az - dz * t, d = px * px + pz * pz; if (d < g) g = d; } return Math.sqrt(g + (y - y0) ** 2) - r; };
}

// Paviršiaus tinklas (surface nets) – kiekviena briauna priklauso lygiai dviem trikampiams.
// laukai: [funkcija, mažiausias kampas, didžiausias kampas] – už savo dėžės laukas neskaičiuojamas
export function apgaubti(laukai, h) {
  const min = [0, 1, 2].map(i => Math.min(...laukai.map(l => l[1][i])) - 2.5 * h), max = [0, 1, 2].map(i => Math.max(...laukai.map(l => l[2][i])) + 2.5 * h);
  const n = min.map((m, i) => Math.ceil((max[i] - m) / h) + 1), [nx, ny, nz] = n, F = new Float32Array(nx * ny * nz).fill(1e3), sy = nx, sz = nx * ny;
  for (const [f, a, b] of laukai) {
    const nuo = min.map((m, i) => Math.max(0, Math.floor((a[i] - m) / h) - 2)), iki = min.map((m, i) => Math.min(n[i] - 1, Math.ceil((b[i] - m) / h) + 2));
    for (let k = nuo[2]; k <= iki[2]; k++) for (let j = nuo[1]; j <= iki[1]; j++) { let q = nuo[0] + j * sy + k * sz; for (let i = nuo[0]; i <= iki[0]; i++, q++) { const d = f(min[0] + i * h, min[1] + j * h, min[2] + k * h); if (d < F[q]) F[q] = d === 0 ? 1e-6 : d; } }
  }
  tvarkyti(F, n);
  const id = new Int32Array(F.length).fill(-1), P = [], I = [], of = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const q = i + j * sy + k * sz; let mk = 0; for (let c = 0; c < 8; c++) if (F[q + of[c]] < 0) mk |= 1 << c; if (mk === 0 || mk === 255) continue;
    let x = 0, y = 0, z = 0, m = 0; for (const [a, b] of BRIAUNOS) { const A = F[q + of[a]], B = F[q + of[b]]; if ((A < 0) === (B < 0)) continue; const t = Math.min(0.98, Math.max(0.02, A / (A - B))), xa = a & 1, ya = a >> 1 & 1, za = a >> 2; x += xa + ((b & 1) - xa) * t; y += ya + ((b >> 1 & 1) - ya) * t; z += za + ((b >> 2) - za) * t; m++; }
    id[q] = P.length / 3; P.push(min[0] + (i + x / m) * h, min[1] + (j + y / m) * h, min[2] + (k + z / m) * h);
  }
  const kv = (a, b, c, d, ap) => { if (ap) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const q = i + j * sy + k * sz, a = F[q] < 0;
    if (a !== F[q + 1] < 0) kv(id[q - sy - sz], id[q - sz], id[q], id[q - sy], !a); if (a !== F[q + sy] < 0) kv(id[q - sz - 1], id[q - 1], id[q], id[q - sz], !a); if (a !== F[q + sz] < 0) kv(id[q - 1 - sy], id[q - sy], id[q], id[q - 1], !a); }
  return { P, I };
}
const BRIAUNOS = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], IZAMBI = [[0, 3, 1, 2], [4, 7, 5, 6], [0, 5, 1, 4], [2, 7, 3, 6], [0, 6, 2, 4], [1, 7, 3, 5]], KAMPAI = [[0, 7], [1, 6], [2, 5], [3, 4]];
// Ten, kur dvi dalys liestųsi tik briauna ar tašku, tarpas užpildomas metalu: kitaip paviršius susikirstų pats su savimi
function tvarkyti(F, [nx, ny, nz]) {
  const sy = nx, sz = nx * ny, of = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1];
  for (let kart = 0, buvo = true; buvo && kart < 30; kart++) { buvo = false;
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0, q = j * sy + k * sz; i < nx - 1; i++, q++) {
      let mk = 0; for (let c = 0; c < 8; c++) if (F[q + of[c]] < 0) mk |= 1 << c; if (mk === 0 || mk === 255) continue;
      const pilti = c => { const g = q + of[c]; if (F[g] >= 0) { F[g] = -1e-3; mk |= 1 << c; buvo = true; } }, yra = c => mk >> c & 1;
      for (const [a, b, c, d] of IZAMBI) if (yra(a) === yra(b) && yra(c) === yra(d) && yra(a) !== yra(c)) { const [e, g] = yra(a) ? [c, d] : [a, b]; pilti(F[q + of[e]] < F[q + of[g]] ? e : g); }
      for (const [a, b] of KAMPAI) { const m = 1 << a | 1 << b; if (mk === m) pilti([1, 2, 4, 6, 5, 3].map(x => a ^ x).filter(c => c !== b).sort((x, y) => F[q + of[x]] - F[q + of[y]])[0]); else if (mk === (255 ^ m)) pilti(F[q + of[a]] < F[q + of[b]] ? a : b); }
    } }
}
// Patikra: kiekviena briauna lygiai du kartus (po vieną į abi puses), kiek atskirų kūnų ir koks tūris mm³
export function patikra({ P, I }) {
  const n = P.length / 3, m = new Set(), t = Int32Array.from({ length: n }, (_, i) => i), sakn = i => { while (t[i] !== i) i = t[i] = t[t[i]]; return i; }; let blogos = 0, turis = 0;
  for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i], I[i + 1], I[i + 2]]; for (const [x, y] of [[a, b], [b, c], [c, a]]) { const r = x * n + y; if (m.has(r)) blogos++; m.add(r); } t[sakn(a)] = sakn(b); t[sakn(b)] = sakn(c);
    const [A, B, C] = [a, b, c].map(q => q * 3); turis += (P[A] * (P[B + 1] * P[C + 2] - P[B + 2] * P[C + 1]) - P[A + 1] * (P[B] * P[C + 2] - P[B + 2] * P[C]) + P[A + 2] * (P[B] * P[C + 1] - P[B + 1] * P[C])) / 6; }
  for (const r of m) if (!m.has(r % n * n + Math.floor(r / n))) blogos++;
  let kunai = 0; for (let i = 0; i < n; i++) if (t[i] === i) kunai++;
  return { blogos, kunai, turis, trikampiai: I.length / 3, gerai: blogos === 0 && kunai === 1 && turis > 0 };
}
