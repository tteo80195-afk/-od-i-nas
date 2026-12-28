// Grindų plotas kaip planas iš viršaus: 10 cm taškų tinklelis kiekvienam aukštui.
// Viena virš kitos gulinčios plokštės (konstrukcija ir apdaila) skaičiuojamos vieną kartą, tik pastato viduje, be ploto po sienomis.
const AUKSTIS = 1.8; // mažesnis tarpas tarp plokščių nėra patalpa
export function grinduPlanas(el, sienos, lauk, uzdaras, nam, angos = []) {
  const pl = el.filter(e => e.rusis === 'perdanga'), R = { plotas: 0, aukstai: [], plokstes: new Set(), viso: pl.length, abejones: [] }; if (!pl.length) { R.abejones.push('nera'); return R; }
  const kr = uzdaras ? 0.6 : 30, x0 = nam.min.x - kr, z0 = nam.min.z - kr, X = nam.max.x - nam.min.x + 2 * kr, Z = nam.max.z - nam.min.z + 2 * kr, c = Math.max(0.1, Math.sqrt(X * Z / 4e6)), W = Math.ceil(X / c), H = Math.ceil(Z / c);
  // Kiekvieno langelio plokščių viršūs
  const galva = new Int32Array(W * H).fill(-1), kitas = [], Y = [], kas = [];
  pl.forEach((e, nr) => { for (const { poz, idx } of e.dalys) for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, q = idx[i + 2] * 3, ax = poz[a], az = poz[a + 2], bx = poz[b], bz = poz[b + 2], qx = poz[q], qz = poz[q + 2], det = (bx - ax) * (qz - az) - (qx - ax) * (bz - az), dy1 = poz[b + 1] - poz[a + 1], dy2 = poz[q + 1] - poz[a + 1];
    if (Math.abs(det) < 1e-6) continue; const nx = dy1 * (qz - az) - dy2 * (bz - az), nz = dy2 * (bx - ax) - dy1 * (qx - ax); if (Math.hypot(nx, nz) > 0.33 * Math.abs(det)) continue; // tik beveik gulsti paviršiai
    const i0 = Math.max(0, Math.ceil((Math.min(ax, bx, qx) - x0) / c - 0.5)), i1 = Math.min(W - 1, Math.floor((Math.max(ax, bx, qx) - x0) / c - 0.5)), j0 = Math.max(0, Math.ceil((Math.min(az, bz, qz) - z0) / c - 0.5)), j1 = Math.min(H - 1, Math.floor((Math.max(az, bz, qz) - z0) / c - 0.5));
    for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) { const px = x0 + (k + 0.5) * c, pz = z0 + (j + 0.5) * c, w1 = ((px - ax) * (qz - az) - (qx - ax) * (pz - az)) / det, w2 = ((bx - ax) * (pz - az) - (px - ax) * (bz - az)) / det; if (w1 < -1e-6 || w2 < -1e-6 || w1 + w2 > 1 + 1e-6) continue; const p = j * W + k; kitas.push(galva[p]); galva[p] = Y.length; Y.push(poz[a + 1] + w1 * dy1 + w2 * dy2); kas.push(nr); }
  } });
  // Kur pjūvyje yra vidus: patalpos plotas, išplėstas iki pat sienų (užliejimas prie jų nepriartėja)
  const vidus = p => { if (p.vid) return p.vid; const { W: w, H: h, r } = lauk, v = new Uint8Array(w * h); let eil = []; for (let q = 0; q < w * h; q++) if (p.lauke[q] === 2) { v[q] = 1; eil.push(q); }
    for (let z = 0; z <= r + 1; z++) { const n = []; for (const q of eil) { const i = q % w; for (const [t, ok] of [[q - 1, i > 0], [q + 1, i < w - 1], [q - w, q >= w], [q + w, q < w * (h - 1)]]) if (ok && !v[t] && !p.lauke[t]) { v[t] = 1; if (!p.kieno[t]) n.push(t); } } eil = n; }
    return p.vid = v; };
  // Sienų medžiaga tam tikrame aukštyje
  const kaukes = new Map(), medziaga = y => { const k = Math.round(y * 5); if (kaukes.has(k)) return kaukes.get(k); const m = new Uint8Array(W * H);
    for (const s of sienos) { if (!s.plokscia || s.v0 > y + 1 || s.v1 < y + 0.3) continue; for (let j = Math.max(0, Math.floor((s.rib.min.z - z0) / c)); j <= Math.min(H - 1, (s.rib.max.z - z0) / c); j++) for (let i = Math.max(0, Math.floor((s.rib.min.x - x0) / c)); i <= Math.min(W - 1, (s.rib.max.x - x0) / c); i++) { const x = x0 + (i + 0.5) * c, z = z0 + (j + 0.5) * c, u = x * s.ux + z * s.uz, d = x * s.nx + z * s.nz; if (u >= s.u0 && u <= s.u1 && d >= s.d0 && d <= s.d1) m[j * W + i] = 1; } }
    kaukes.set(k, m); return m; };
  const pasir = new Map(), ties = y => { const k = Math.round(y * 5); if (pasir.has(k)) return pasir.get(k); const v = lauk.pj.filter(p => p.y > y + 0.1 && p.y < y + 2.3), g = v.filter(p => p.sandarus); let r = { p: g.length ? g : v, abejoja: false };
    if (v.length && !g.length) { const s = lauk.pj.filter(p => p.sandarus).sort((a, b) => Math.abs(a.y - y - 1) - Math.abs(b.y - y - 1))[0]; r = { p: s ? [...v, s] : v, abejoja: true }; }
    pasir.set(k, r); return r; };
  // Virš šio lygio nėra nei vidinių sienų, nei langų: ten pastogė ar stogas, ne kambariai. Pastogės plotas parodomas atskirai
  const virsB = Math.max(0, ...sienos.filter(s => !s.isorine || s.angos.length).map(s => s.v0), ...angos.filter(o => o.stoge && o.rusis === 'langas').map(o => o.rib.min.y - 1.5)) + 0.6; let pastoge = 0;
  const pagalNr = new Float64Array(pl.length), Yk = new Map(); let abej = 0;
  const eilX = new Map(), eilZ = new Map();
  for (let p = 0; p < W * H; p++) {
    if (galva[p] < 0) continue; const s = []; for (let g = galva[p]; g >= 0; g = kitas[g]) s.push(g); s.sort((a, b) => Y[b] - Y[a]);
    let virsus = 1e9; const i = p % W, j = (p / W) | 0, x = x0 + (i + 0.5) * c, z = z0 + (j + 0.5) * c;
    for (const g of s) {
      const y = Y[g]; if (virsus - y < AUKSTIS) continue; virsus = y; let ab = false;
      if (uzdaras) {
        const li = ((x - lauk.x0) / lauk.c) | 0, lj = ((z - lauk.z0) / lauk.c) | 0, q = lj * lauk.W + li, t = ties(y); if (li < 0 || lj < 0 || li >= lauk.W || lj >= lauk.H) continue;
        if (!t.p.some(pj => vidus(pj)[q]) || (lauk.suStogu && lauk.danga[q] < y + 1.5) || medziaga(y)[p]) continue; ab = t.abejoja; if (y > virsB) { pastoge++; continue; }
      }
      const k = Math.round(y * 20) / 20; Yk.set(k, (Yk.get(k) || 0) + 1); if (ab) abej++; for (const o of s) if (Math.abs(Y[o] - y) < 0.35) pagalNr[kas[o]]++;
      eilX.set(i, (eilX.get(i) || 0) + 1); eilZ.set(j, (eilZ.get(j) || 0) + 1);
    }
  }
  // Aukštai: artimi lygiai (pakilimas per laiptelį, skirtingos dangos) – tas pats aukštas
  for (const [y, n] of [...Yk].sort((a, b) => a[0] - b[0])) { const a = R.aukstai.at(-1), pt = n * c * c; if (a && y - a.iki < 0.9) { a.iki = y; a.plotas += pt; if (pt > a.did) { a.did = pt; a.lygis = y; } } else R.aukstai.push({ lygis: y, iki: y, plotas: pt, did: pt }); }
  R.aukstai = R.aukstai.filter(a => a.plotas > 1); R.plotas = R.aukstai.reduce((s, a) => s + a.plotas, 0);
  R.pastoge = pastoge * c * c;
  pl.forEach((e, nr) => { if (pagalNr[nr] * c * c > 0.5) R.plokstes.add(e); });
  if (!uzdaras) R.abejones.push('konturas'); else if (abej * c * c > 0.1 * R.plotas) R.abejones.push('nesandaru');
  // Aukšto patalpos, po kuriomis faile nėra plokštės
  if (uzdaras) for (const a of R.aukstai) { const v = Math.max(0, ...ties(a.lygis).p.map(p => { let n = 0; const m = vidus(p); for (let q = 0; q < m.length; q++) if (m[q]) n++; return n * lauk.c * lauk.c; })); if (a.plotas < 0.6 * v) R.abejones.push('truksta'); }
  if (R.plotas < 1) R.abejones = ['nera'];
  R.abejones = [...new Set(R.abejones)];
  // Kiek ploto prisideda pailginus pastatą per vieną metrą pjūvio vietoje
  R.ties = (px, pz) => [(eilX.get(Math.floor((px - x0) / c)) || 0) * c, (eilZ.get(Math.floor((pz - z0) / c)) || 0) * c];
  if (lauk) for (const p of lauk.pj) delete p.vid;
  return R;
}

// Stogo danga: kiekviena vieta, žiūrint iš viršaus, skaičiuojama vieną kartą (tik viršutinis sluoksnis), su tikru nuolydžiu.
// Grąžina, kokia visų stogo elementų paviršių sumos dalis yra viršuje
export function stogoDalis(el) {
  const st = el.filter(e => e.rusis === 'stogas'), T = []; let viso = 0, x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  for (const e of st) for (const { poz, idx } of e.dalys) for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, q = idx[i + 2] * 3, ux = poz[b] - poz[a], uy = poz[b + 1] - poz[a + 1], uz = poz[b + 2] - poz[a + 2], vx = poz[q] - poz[a], vy = poz[q + 1] - poz[a + 1], vz = poz[q + 2] - poz[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, L = Math.hypot(nx, ny, nz);
    if (L < 1e-9 || ny / L <= 0.15) continue; viso += L / 2; T.push([poz[a], poz[a + 1], poz[a + 2], ux, uy, uz, vx, vy, vz, L / ny]);
    for (const p of [a, b, q]) { x0 = Math.min(x0, poz[p]); x1 = Math.max(x1, poz[p]); z0 = Math.min(z0, poz[p + 2]); z1 = Math.max(z1, poz[p + 2]); }
  }
  if (!T.length) return 1; const c = Math.max(0.1, Math.sqrt((x1 - x0) * (z1 - z0) / 4e6)), W = Math.ceil((x1 - x0) / c) + 1, H = Math.ceil((z1 - z0) / c) + 1, Y = new Float32Array(W * H).fill(-1e9), N = new Float32Array(W * H);
  for (const [ax, ay, az, ux, uy, uz, vx, vy, vz, nuol] of T) {
    const det = ux * vz - vx * uz, xs = [ax, ax + ux, ax + vx], zs = [az, az + uz, az + vz]; if (Math.abs(det) < 1e-9) continue;
    for (let j = Math.max(0, Math.ceil((Math.min(...zs) - z0) / c - 0.5)); j <= Math.min(H - 1, (Math.max(...zs) - z0) / c - 0.5); j++) for (let i = Math.max(0, Math.ceil((Math.min(...xs) - x0) / c - 0.5)); i <= Math.min(W - 1, (Math.max(...xs) - x0) / c - 0.5); i++) {
      const px = x0 + (i + 0.5) * c - ax, pz = z0 + (j + 0.5) * c - az, w1 = (px * vz - vx * pz) / det, w2 = (ux * pz - px * uz) / det; if (w1 < -1e-6 || w2 < -1e-6 || w1 + w2 > 1 + 1e-6) continue;
      const y = ay + w1 * uy + w2 * vy, p = j * W + i; if (y > Y[p]) { Y[p] = y; N[p] = nuol; }
    }
  }
  let virs = 0; for (const n of N) virs += n; const d = virs * c * c / viso; return d > 0.97 ? 1 : d; // iki 3 % – tinklelio paklaida
}
