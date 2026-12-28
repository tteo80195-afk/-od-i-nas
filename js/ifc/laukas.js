// Kur yra laukas? Pastatas pjaustomas horizontaliais pjūviais, kiekviename pjūvyje iš kraštų „užliejamas“ lauko oras.
// Siena išorinė, jei bent vieną jos pusę pasiekia laukas. Veikia ir ne stačiakampiams pastatams, ir su niekaip nepažymėtomis sienomis.
export function laukoPaieska({ sienos, angos = [], barjerai, stogai = [], dangos, rib }) {
  const kr = 1.5, x0 = rib.x0 - kr, z0 = rib.z0 - kr, plX = rib.x1 - rib.x0 + 2 * kr, plZ = rib.z1 - rib.z0 + 2 * kr;
  // Pjūvių aukščiai: kad kiekvieną sieną kirstų du pjūviai, o jų pačių būtų kuo mažiau
  const interv = []; for (const s of sienos) { const H = s.v1 - s.v0; interv.push([s.v0 + H * 0.12, s.v0 + H * 0.45], [s.v0 + H * 0.55, s.v0 + H * 0.88]); }
  interv.sort((a, b) => a[1] - b[1]); const auksciai = []; for (const [a, b] of interv) if (!auksciai.length || auksciai.at(-1) < a) auksciai.push(b);
  if (!auksciai.length) return null;
  const c = Math.min(0.5, Math.max(0.08, Math.sqrt(plX * plZ * auksciai.length / 14e6))), W = Math.ceil(plX / c), H = Math.ceil(plZ / c), r = Math.max(1, Math.round(0.16 / c));
  if (W * H > 6e6) return null;
  const ix = x => ((x - x0) / c) | 0, iz = z => ((z - z0) / c) | 0;
  // Aukščiausias dengiantis paviršius virš kiekvieno langelio (kad vidinis kiemas nebūtų palaikytas kambariu)
  const danga = new Float32Array(W * H).fill(-1e9);
  for (const d of dangos) for (const { poz, idx } of d.dalys) for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, q = idx[i + 2] * 3, ax = poz[a], az = poz[a + 2], bx = poz[b], bz = poz[b + 2], qx = poz[q], qz = poz[q + 2], det = (bx - ax) * (qz - az) - (qx - ax) * (bz - az); if (Math.abs(det) < 1e-4) continue;
    const y = Math.max(poz[a + 1], poz[b + 1], poz[q + 1]), i0 = Math.max(0, ix(Math.min(ax, bx, qx))), i1 = Math.min(W - 1, ix(Math.max(ax, bx, qx))), j0 = Math.max(0, iz(Math.min(az, bz, qz))), j1 = Math.min(H - 1, iz(Math.max(az, bz, qz)));
    for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) { const px = x0 + (k + 0.5) * c, pz = z0 + (j + 0.5) * c, w1 = ((px - ax) * (qz - az) - (qx - ax) * (pz - az)) / det, w2 = ((bx - ax) * (pz - az) - (px - ax) * (bz - az)) / det; if (w1 >= -0.01 && w2 >= -0.01 && w1 + w2 <= 1.01 && danga[j * W + k] < y) danga[j * W + k] = y; }
  }
  let zemiau = null, didzV = 0; // artimiausias žemesnis sandarus pjūvis
  const pjuviai = auksciai.map(y => {
    const kieno = new Int32Array(W * H), zym = (x, z, id) => { const i = ix(x), j = iz(z); if (i >= 0 && j >= 0 && i < W && j < H) kieno[j * W + i] = id; };
    const atkarpa = (ax, az, bx, bz, id) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / (c * 0.5)) || 1; for (let i = 0; i <= n; i++) zym(ax + (bx - ax) * i / n, az + (bz - az) * i / n, id); };
    for (const e of barjerai) { if (e.v0 > y || e.v1 < y) continue; pjuvis(e.dalys, y, (ax, az, bx, bz) => atkarpa(ax, az, bx, bz, e.id)); }
    for (const s of sienos) {
      if (s.v0 > y || s.v1 < y) continue;
      if (!s.plokscia) { pjuvis(s.dalys, y, (ax, az, bx, bz) => atkarpa(ax, az, bx, bz, s.id)); continue; }
      const [a, b] = plotisTies(s.konturas, y); if (!(b > a)) continue; // ištisa siena, tarsi be angų
      const nd = Math.ceil((s.d1 - s.d0) / (c * 0.5)) || 1; for (let i = 0; i <= nd; i++) { const d = s.d0 + (s.d1 - s.d0) * i / nd; atkarpa(s.ux * a + s.nx * d, s.uz * a + s.nz * d, s.ux * b + s.nx * d, s.uz * b + s.nz * d, s.id); }
    }
    // Išplečiam kliūtis per r langelių – užsidaro smulkūs plyšiai
    const pildyti = kieno => {
    const stora = new Uint8Array(W * H), t = new Uint8Array(W * H);
    for (let j = 0; j < H; j++) { let liko = 0; for (let i = 0; i < W + r; i++) { if (i < W && kieno[j * W + i]) liko = 2 * r + 1; if (liko > 0) { if (i - r >= 0) t[j * W + i - r] = 1; liko--; } } }
    for (let i = 0; i < W; i++) { let liko = 0; for (let j = 0; j < H + r; j++) { if (j < H && t[j * W + i]) liko = 2 * r + 1; if (liko > 0) { if (j - r >= 0) stora[(j - r) * W + i] = 1; liko--; } } }
    const lauke = new Uint8Array(W * H), eil = new Int32Array(W * H); let g = 0;
    const lieti = (p, v) => { let nuo = 0; g = 0; eil[g++] = p; lauke[p] = v; while (nuo < g) { const q = eil[nuo++], i = q % W; if (i > 0 && !stora[q - 1] && !lauke[q - 1]) { lauke[q - 1] = v; eil[g++] = q - 1; } if (i < W - 1 && !stora[q + 1] && !lauke[q + 1]) { lauke[q + 1] = v; eil[g++] = q + 1; } if (q >= W && !stora[q - W] && !lauke[q - W]) { lauke[q - W] = v; eil[g++] = q - W; } if (q < W * (H - 1) && !stora[q + W] && !lauke[q + W]) { lauke[q + W] = v; eil[g++] = q + W; } } return g; };
    for (let i = 0; i < W; i++) for (const q of [i, (H - 1) * W + i]) if (!stora[q] && !lauke[q]) lieti(q, 1);
    for (let j = 0; j < H; j++) for (const q of [j * W, j * W + W - 1]) if (!stora[q] && !lauke[q]) lieti(q, 1);
    let vidus = 0, dengta = 0; const kiemai = [];
    for (let p = 0; p < W * H; p++) if (!stora[p] && !lauke[p]) { const n = lieti(p, 2); let deng = 0; for (let k = 0; k < n; k++) if (danga[eil[k]] > y + 0.3) deng++; vidus += n; dengta += deng; if (deng < n * 0.12 && n * c * c > 9) kiemai.push(eil.slice(0, n)); }
    return { y, kieno, lauke, vidus: vidus * c * c, dengta: dengta * c * c, kiemai }; };
    let P = pildyti(kieno);
    // Mansarda, arkinis ar iki grindų nusileidęs stogas: patalpas čia uždaro pats stogas, todėl pildoma dar kartą su juo.
    // Vieta po stogo iškyša, kuri žemiau yra laukas, lieka laukas.
    const st = stogai.filter(e => e.v0 <= y && e.v1 >= y); if (st.length) {
      const k2 = kieno.slice(), atk = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / (c * 0.5)) || 1; for (let i = 0; i <= n; i++) { const q = ix(ax + (bx - ax) * i / n), j = iz(az + (bz - az) * i / n); if (q >= 0 && j >= 0 && q < W && j < H) k2[j * W + q] ||= -1; } }; for (const e of st) pjuvis(e.dalys, y, atk);
      const S = pildyti(k2); if (S.vidus > P.vidus + 2) { let v = 0; for (let p = 0; p < W * H; p++) { if (P.lauke[p] === 1 && zemiau?.lauke[p] === 1) S.lauke[p] = 1; else if (S.lauke[p] === 2) v++; } S.kieno = kieno; S.vidus = v * c * c; S.dengta = Math.min(S.dengta, S.vidus); if (S.vidus > P.vidus + 2) P = S; }
    }
    didzV = Math.max(didzV, P.vidus); if (P.vidus > didzV * 0.45) zemiau = P; return P;
  });
  // Pjūvis nesandarus, jei gretimuose aukščiuose uždaro ploto gerokai daugiau (pvz., tarp aukštų ar ties parapetu)
  for (const p of pjuviai) { let d = 0; for (const q of pjuviai) if (Math.abs(q.y - p.y) < 3.6) d = Math.max(d, q.vidus); p.sandarus = p.vidus > d * 0.45; }
  // Neuždengtas plotas yra kiemas tik tada, kai pastatas turi stogą (kitaip faile jo tiesiog nėra)
  const didz = Math.max(...pjuviai.map(p => p.vidus)), virsus = pjuviai.filter(p => p.sandarus && p.vidus > didz * 0.4).at(-1), suStogu = !!virsus && virsus.dengta > virsus.vidus * 0.5;
  for (const p of pjuviai) { if (suStogu && p.dengta > p.vidus * 0.5) for (const k of p.kiemai) for (const q of k) p.lauke[q] = 3; delete p.kiemai; }
  const R = (r + 2.6) * c, zeme = Math.min(...sienos.map(s => s.v0));
  // Ar nuo sienos paviršiaus taško pagal normalę patenkama į lauką, nekliudant kitos sienos
  const sien = new Map(sienos.map(s => [s.id, s]));
  // Kita siena dengia tik tada, kai išsikiša prieš tiriamą paviršių (greta toje pačioje plokštumoje esanti – ne)
  const dengia = (k, x, z, nx, nz) => { const o = sien.get(k); if (!o) return false; const u = Math.max(o.u0 * (o.ux * nx + o.uz * nz), o.u1 * (o.ux * nx + o.uz * nz)), d = Math.max(o.d0 * (o.nx * nx + o.nz * nz), o.d1 * (o.nx * nx + o.nz * nz)); return u + d > x * nx + z * nz + 0.03; };
  const arLauke = (p, x, z, nx, nz, id, grieztai) => { for (let d = c * 0.6; d < R; d += c * 0.6) { const i = ix(x + nx * d), j = iz(z + nz * d); if (i < 0 || j < 0 || i >= W || j >= H) return true; const q = j * W + i, k = p.kieno[q], l = p.lauke[q]; if (l === 1 || l === 3) return !grieztai || p.sandarus || danga[q] <= p.y + 0.3; if (k && k !== id && dengia(k, x, z, nx, nz)) return false; } return false; };
  for (const s of [...sienos, ...angos]) {
    let pl = 0, mi = 0; s.pj = pjuviai.filter(p => p.y > s.v0 && p.y < s.v1); const ger = s.pj.filter(p => p.sandarus); if (ger.length && !s.plokscia) s.pj = ger;
    for (const p of s.pj) {
      let a = 0, b = 0, n = 0;
      if (s.plokscia) { const [u0, u1] = plotisTies(s.konturas, p.y), k = Math.max(4, Math.min(60, Math.ceil((u1 - u0) / 0.25))), pr = Math.min(0.15, (u1 - u0) * 0.1); for (let i = 0; i < k; i++) { const u = u0 + pr + (u1 - u0 - 2 * pr) * (i + 0.5) / k; n++; if (arLauke(p, s.ux * u + s.nx * s.d1, s.uz * u + s.nz * s.d1, s.nx, s.nz, s.id, ger.length)) a++; if (arLauke(p, s.ux * u + s.nx * s.d0, s.uz * u + s.nz * s.d0, -s.nx, -s.nz, s.id, ger.length)) b++; } }
      else pjuvis(s.dalys, p.y, (ax, az, bx, bz) => { const il = Math.hypot(bx - ax, bz - az); if (il < 0.02) return; const nx = (bz - az) / il, nz = (ax - bx) / il; n += il / 2; const x = (ax + bx) / 2, z = (az + bz) / 2; if (arLauke(p, x, z, nx, nz, s.id) || arLauke(p, x, z, -nx, -nz, s.id)) a += il; });
      // Nesandariame pjūvyje tikima tik ta siena, kurios viena pusė lauke, o kita – viduje (pvz., antstatas už parapeto)
      if (n && ger.length && !p.sandarus && !(p.y > ger.at(-1).y && p.vidus > 8 && Math.max(a, b) > n * 0.6 && Math.min(a, b) < n * 0.1)) continue;
      if (n) { pl = Math.max(pl, a / n); mi = Math.max(mi, b / n); }
    }
    s.laukas = { pl: Math.min(1, pl), mi: Math.min(1, mi) };
    if (s.konturas && s.plokscia && Math.min(pl, mi) > 0.6) { // abi pusės lauke: ar ją laiko pastatas (virš jos stogas, po ja patalpos arba ji stovi ant perdangos), ar ji stovi pati
      let n = 0, prie = 0; const d = (s.d0 + s.d1) / 2, a = (s.d1 - s.d0) / 2 + 0.35;
      for (let i = 0; i < 24; i++) { const u = s.u0 + (s.u1 - s.u0) * (i + 0.5) / 24; n++;
        if ([0, a, -a].some(k => { const x = ix(s.ux * u + s.nx * (d + k)), z = iz(s.uz * u + s.nz * (d + k)); if (x < 0 || z < 0 || x >= W || z >= H) return false; const q = z * W + x, g = danga[q]; return g > s.v1 - 0.3 || (Math.abs(g - s.v0) < 0.4 && s.v0 > zeme + 2) || pjuviai.some(p => p.sandarus && p.y < s.v0 && p.lauke[q] === 2); })) prie++; }
      s.stoviPati = prie < n * 0.5;
    }
    if (s.konturas && s.v1 - s.v0 < 1.3) { // parapetas, stogo liukas: virš jo dangus, o šalia apačioje – stogas
      const dg = (x, z) => { const i = ix(x), j = iz(z); return i < 0 || j < 0 || i >= W || j >= H ? -1e9 : danga[j * W + i]; }, u = (s.u0 + s.u1) / 2, d = (s.d0 + s.d1) / 2, cx = s.ux * u + s.nx * d, cz = s.uz * u + s.nz * d, a = (s.d1 - s.d0) / 2 + 0.35, sal = [1, -1].map(q => dg(cx + s.nx * a * q, cz + s.nz * a * q));
      s.antStogo = dg(cx, cz) <= s.v1 + 0.25 && sal.every(q => q <= s.v1 + 0.25) && sal.some(q => q > s.v0 - 0.8);
    }
  }
  return { c, pjuviai: pjuviai.length, vidus: didz, suStogu, arLauke, pj: pjuviai, danga, W, H, r, x0, z0 };
}
// Pjūvis plokštuma y = const: atkarpos
export function pjuvis(dalys, y, f) {
  for (const { poz, idx } of dalys) for (let i = 0; i < idx.length; i += 3) {
    const t = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3]; let n = 0, ax, az, bx, bz;
    for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], ya = poz[a + 1] - y, yb = poz[b + 1] - y; if ((ya < 0) === (yb < 0)) continue; const s = ya / (ya - yb), x = poz[a] + (poz[b] - poz[a]) * s, z = poz[a + 2] + (poz[b + 2] - poz[a + 2]) * s; if (n++ === 0) { ax = x; az = z; } else { bx = x; bz = z; } }
    if (n === 2) f(ax, az, bx, bz);
  }
}
export function plotisTies(k, y) { let a = 1e9, b = -1e9; for (let i = 0; i < k.length; i++) { const p = k[i], q = k[(i + 1) % k.length]; if ((p.y < y) !== (q.y < y)) { const x = p.x + (q.x - p.x) * (y - p.y) / (q.y - p.y); a = Math.min(a, x); b = Math.max(b, x); } } return [a, b]; }
