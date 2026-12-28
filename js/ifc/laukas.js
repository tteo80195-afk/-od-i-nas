// Kur yra laukas? Pastatas pjaustomas horizontaliais pjūviais, kiekviename pjūvyje iš kraštų „užliejamas“ lauko oras.
// Siena išorinė, jei bent vieną jos pusę pasiekia laukas. Veikia ir ne stačiakampiams pastatams, ir su niekaip nepažymėtomis sienomis.
export function laukoPaieska({ sienos, angos = [], langai = new Set(), barjerai, stogai = [], dangos, rib }) {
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
  const tilteliai = y => {
    const T = []; for (const s of sienos) { if (!s.plokscia || s.v0 > y || s.v1 < y) continue; const [a, b] = plotisTies(s.konturas, y); if (b - a > 0.3) T.push({ s, a, b }); }
    const R = []; for (const { s, a, b } of T) for (const u of [a, b]) {
      let ger = null, d0 = 0.75; const mx = s.ux * u + s.nx * (s.d0 + s.d1) / 2, mz = s.uz * u + s.nz * (s.d0 + s.d1) / 2, st = (s.d1 - s.d0) / 2;
      for (const o of T) { if (o.s === s) continue; const uo = mx * o.s.ux + mz * o.s.uz, no = mx * o.s.nx + mz * o.s.nz; if (uo < o.a - 1 - st || uo > o.b + 1 + st || no < o.s.d0 - 1 - st || no > o.s.d1 + 1 + st) continue;
        for (const d of [s.d0, s.d1]) { const x = s.ux * u + s.nx * d, z = s.uz * u + s.nz * d, p = Math.min(o.b, Math.max(o.a, x * o.s.ux + z * o.s.uz)), q = Math.min(o.s.d1, Math.max(o.s.d0, x * o.s.nx + z * o.s.nz)), X = o.s.ux * p + o.s.nx * q, Z = o.s.uz * p + o.s.nz * q, l = Math.hypot(X - x, Z - z); if (l < d0) { d0 = l; ger = [x, z, X, Z]; } } }
      if (ger && d0 > 0.25) R.push(ger);
    }
    return R; };
  let zemiau = null, didzV = 0; // artimiausias žemesnis sandarus pjūvis
  const pjuvisTies = y => {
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
    for (let p = 0; p < W * H; p++) if (!stora[p] && !lauke[p]) { const n = lieti(p, 2); let deng = 0; for (let k = 0; k < n; k++) if (danga[eil[k]] > y + 0.3) deng++; vidus += n; dengta += deng; if (deng < n * 0.12 && n * c * c > 0.1) kiemai.push(eil.slice(0, n)); }
    return { y, kieno, lauke, vidus: vidus * c * c, dengta: dengta * c * c, kiemai }; };
    let P = pildyti(kieno);
    // Sienų galai, tarp kurių iki 0,75 m: per tokį kampo tarpą oras patektų į patalpas. Tilteliai pripažįstami tik tada, kai uždaro dengtą plotą
    const til = tilteliai(y); if (til.length) {
      const k3 = kieno.slice(); for (const [ax, az, bx, bz] of til) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / (c * 0.5)) || 1; for (let i = 0; i <= n; i++) { const q = ix(ax + (bx - ax) * i / n), j = iz(az + (bz - az) * i / n); if (q >= 0 && j >= 0 && q < W && j < H) k3[j * W + q] ||= -1; } }
      const S = pildyti(k3), atv = new Set(); for (const k of S.kiemai) if (P.lauke[k[0]] === 1) { atv.add(k); for (const q of k) S.lauke[q] = 1; S.vidus -= k.length * c * c; } S.kiemai = S.kiemai.filter(k => !atv.has(k));
      if (S.vidus > P.vidus + 1.5) { S.kieno = kieno; P = S; }
    }
    // Mansarda, arkinis ar iki grindų nusileidęs stogas: patalpas čia uždaro pats stogas, todėl pildoma dar kartą su juo.
    // Vieta po stogo iškyša, kuri žemiau yra laukas, lieka laukas.
    const st = stogai.filter(e => e.v0 <= y && e.v1 >= y); if (st.length) {
      const k2 = kieno.slice(), atk = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / (c * 0.5)) || 1; for (let i = 0; i <= n; i++) { const q = ix(ax + (bx - ax) * i / n), j = iz(az + (bz - az) * i / n); if (q >= 0 && j >= 0 && q < W && j < H) k2[j * W + q] ||= -1; } }; for (const e of st) pjuvis(e.dalys, y, atk);
      const S = pildyti(k2); if (S.vidus > P.vidus + 2) { let v = 0; for (let p = 0; p < W * H; p++) { if (P.lauke[p] === 1 && zemiau?.lauke[p] === 1) S.lauke[p] = 1; else if (S.lauke[p] === 2) v++; } S.kieno = kieno; S.vidus = v * c * c; S.dengta = Math.min(S.dengta, S.vidus); if (S.vidus > P.vidus + 2) P = S; }
    }
    // Stogo pjūvis: siena, prie kurios iš lauko priglunda stogo šlaitas, iš lauko nematoma
    if (st.length) { const m = new Uint8Array(W * H), atk = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / (c * 0.5)) || 1; for (let i = 0; i <= n; i++) { const q = ix(ax + (bx - ax) * i / n), j = iz(az + (bz - az) * i / n); if (q >= 0 && j >= 0 && q < W && j < H) m[j * W + q] = 1; } }; for (const e of st) pjuvis(e.dalys, y, atk); P.stg = m; }
    didzV = Math.max(didzV, P.vidus); if (P.vidus > didzV * 0.45) zemiau = P; return P;
  };
  const pjuviai = auksciai.map(pjuvisTies);
  // Pjūvis nesandarus, jei gretimuose aukščiuose uždaro ploto gerokai daugiau (pvz., tarp aukštų ar ties parapetu)
  for (const p of pjuviai) { let d = 0; for (const q of pjuviai) if (Math.abs(q.y - p.y) < 3.6) d = Math.max(d, q.vidus); p.sandarus = p.vidus > d * 0.45; }
  // Neuždengtas plotas yra kiemas tik tada, kai pastatas turi stogą (kitaip faile jo tiesiog nėra)
  const didz = Math.max(...pjuviai.map(p => p.vidus)), virsus = pjuviai.filter(p => p.sandarus && p.vidus > didz * 0.4).at(-1), suStogu = !!virsus && virsus.dengta > virsus.vidus * 0.5;
  // Papildomi pjūviai tik kiemeliams tikrinti: tuoj virš žemų sienų, kertančių aukštį y
  const papild = new Map(), virsZemu = y => [...new Set(sienos.filter(s => s.v0 < y && s.v1 > y && s.v1 - s.v0 < 2.2).map(s => Math.round((s.v1 + 0.15) * 20) / 20))].slice(0, 6).map(v => { let q = papild.get(v); if (!q) { const a = [zemiau, didzV]; q = pjuvisTies(v); [zemiau, didzV] = a; q.sandarus = q.vidus > didz * 0.45; papild.set(v, q); } return q; });
  for (const p of pjuviai) { if (suStogu && p.dengta > p.vidus * 0.5) for (const k of p.kiemai) {
    // Mažas neuždengtas plotas gali būti ir šachta. Kiemelis jis tik tada, kai aukščiau, virš jo sienelių, ten jau laukas
    if (k.length * c * c <= 9 && ![...pjuviai, ...virsZemu(p.y)].some(q => q.y > p.y && q.sandarus && q.vidus > 8 && k.reduce((a, i) => a + (q.lauke[i] === 1), 0) > k.length * 0.7)) continue;
    for (const q of k) p.lauke[q] = 3; } }
  for (const p of pjuviai) delete p.kiemai;
  const R = (r + 2.6) * c, zeme = Math.min(...sienos.map(s => s.v0));
  // Ar nuo sienos paviršiaus taško pagal normalę patenkama į lauką, nekliudant kitos sienos
  const sien = new Map(sienos.map(s => [s.id, s]));
  // Kita siena dengia tik tada, kai išsikiša prieš tiriamą paviršių (greta toje pačioje plokštumoje esanti – ne)
  const dengia = (k, x, z, nx, nz) => { const o = sien.get(k); if (!o) return false; const u = Math.max(o.u0 * (o.ux * nx + o.uz * nz), o.u1 * (o.ux * nx + o.uz * nz)), d = Math.max(o.d0 * (o.nx * nx + o.nz * nz), o.d1 * (o.nx * nx + o.nz * nz)); return u + d > x * nx + z * nz + 0.03; };
  const arLauke = (p, x, z, nx, nz, id, grieztai, beStogo) => { for (let d = c * 0.6; d < R; d += c * 0.6) { const i = ix(x + nx * d), j = iz(z + nz * d); if (i < 0 || j < 0 || i >= W || j >= H) return true; const q = j * W + i, k = p.kieno[q], l = p.lauke[q]; if (!beStogo && p.stg?.[q] && k !== id) return false; if (k && k !== id && langai.has(k)) return null; if (l === 1 || l === 3) return !grieztai || p.sandarus || danga[q] <= p.y + 0.3; if (k && k !== id && dengia(k, x, z, nx, nz)) return false; } return false; };
  // Ar virš sienos atkarpos (iš bet kurios pusės) yra perdanga arba stogas: tada tai patalpos siena, net jei aukštas tinkleliui nesandarus
  // Žemesnė nei 2 m siena patalpos aukščio neturi: tai cokolis, atraminė ar kiemo siena, nors virš jos ir būtų terasa
  const virsSienos = s => s.dangosVirs ??= dangos.filter(e => e.rib && e.rib.min.y < s.v1 + 0.6 && e.rib.max.y > s.v1 - 0.4 && e.id !== s.id);
  const virsTasko = (e, x, z, y) => { for (const { poz: p, idx } of e.dalys) for (let i = 0; i < idx.length; i += 3) { const [q, w, r] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3]; if (Math.max(p[q + 1], p[w + 1], p[r + 1]) < y - 0.1 || Math.min(p[q + 1], p[w + 1], p[r + 1]) > y + 0.6) continue; const k = (i, j) => (p[j] - p[i]) * (z - p[i + 2]) - (p[j + 2] - p[i + 2]) * (x - p[i]), k1 = k(q, w), k2 = k(w, r), k3 = k(r, q); if ((k1 > 0 && k2 > 0 && k3 > 0) || (k1 < 0 && k2 < 0 && k3 < 0)) return true; } return false; };
  const uzdengta = (s, u, t) => { const E = virsSienos(s); return E.length > 0 && [s.d1 + t, s.d0 - t].some(d => { const x = s.ux * u + s.nx * d, z = s.uz * u + s.nz * d; return E.some(e => x > e.rib.min.x && x < e.rib.max.x && z > e.rib.min.z && z < e.rib.max.z && e.dalys.some(({ poz: p, idx }) => { for (let i = 0; i < idx.length; i += 3) { const [q, w, r] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3], y = Math.max(p[q + 1], p[w + 1], p[r + 1]); if (y < s.v1 - 0.4 || Math.min(p[q + 1], p[w + 1], p[r + 1]) > s.v1 + 0.6) continue; const k = (i, j) => (p[j] - p[i]) * (z - p[i + 2]) - (p[j + 2] - p[i + 2]) * (x - p[i]), k1 = k(q, w), k2 = k(w, r), k3 = k(r, q); if ((k1 > 0 && k2 > 0 && k3 > 0) || (k1 < 0 && k2 < 0 && k3 < 0)) return true; } return false; })); }); };
  const poLubomis = (s, a, b) => { if (s.v1 - s.v0 < 2) return false; let n = 0; for (let i = 0; i < 8; i++) if (uzdengta(s, a + (b - a) * (i + 0.5) / 8, 0.4)) n++; return n >= 4; };
  // Žema siena, virš kurios nieko nepastatyta (nei perdangos, nei kitos sienos ar lango), patalpos neriboja
  const statiniai = [...dangos, ...sienos, ...barjerai].map(e => ({ e, id: e.id, v0: e.rib?.min.y ?? e.v0, v1: e.rib?.max.y ?? e.v1 }));
  const virsTuscia = s => { if (!suStogu || !s.plokscia || !s.konturas || s.v1 - s.v0 > 2.2) return false; const y = s.v1, E = statiniai.filter(q => q.id !== s.id && q.v0 < y + 0.6 && q.v1 > y + 0.1); let n = 0;
    for (let i = 0; i < 10; i++) { const u = s.u0 + (s.u1 - s.u0) * (i + 0.5) / 10; if ([0, 1, 2].some(k => { const d = s.d0 - 0.15 + (s.d1 - s.d0 + 0.3) * k / 2; const x = s.ux * u + s.nx * d, z = s.uz * u + s.nz * d; return E.some(({ e }) => virsTasko(e, x, z, y)); })) n++; } return n < 4; };
  // Prie buko ar smailaus kampo pristatyta siena: viena pusė lauke, kita remiasi į įstrižą gretimą sieną, patalpos tarp jų nėra ir virš sienos nieko nepastatyta
  const iIstriza = (p, x, z, nx, nz, s) => { for (let d = c * 0.6; d < R; d += c * 0.6) { const i = ix(x + nx * d), j = iz(z + nz * d); if (i < 0 || j < 0 || i >= W || j >= H) return false; const q = j * W + i, k = p.kieno[q]; if (p.lauke[q]) return false; if (k && k !== s.id) { const o = sien.get(k); return !!o?.plokscia && Math.abs(o.nx * nx + o.nz * nz) < 0.985; } } return false; };
  // Sąrama tarp aukštų, kur tinklelis nesandarus: jei ir po ja, ir virš jos abi pusės yra patalpose, ji vidinė
  const tarpPatalpu = s => { const g = z => pjuviai.filter(p => p.sandarus && (z > 0 ? p.y >= s.v1 && p.y < s.v1 + 2.5 : p.y <= s.v0 && p.y > s.v0 - 2.5)).sort((a, b) => (a.y - b.y) * z)[0], P = [g(1), g(-1)]; if (P.some(p => !p)) return false; let n = 0;
    for (const p of P) for (const k of [0.1, 0.3, 0.5, 0.7, 0.9]) for (const d of [s.d1 + 0.35, s.d0 - 0.35]) { const u = s.u0 + (s.u1 - s.u0) * k, i = ix(s.ux * u + s.nx * d), j = iz(s.uz * u + s.nz * d); if (i >= 0 && j >= 0 && i < W && j < H && p.lauke[j * W + i] === 2) n++; } return n >= 16; };
  // Paviršiaus dalis, esanti kitos lygiagrečios sienos kūne (sienos nubraižytos viena ant kitos), iš lauko nematoma
  const kitosKune = (s, d, g) => { const R = []; for (const o of sienos) { if (o === s || !o.plokscia || !o.dalys || o.v0 > s.v1 || o.v1 < s.v0) continue; const k = o.nx * s.nx + o.nz * s.nz; if (Math.abs(k) < 0.99999) continue; const a = Math.min(o.d0 * k, o.d1 * k), b = Math.max(o.d0 * k, o.d1 * k); if (d < a + 0.03 || d > b - 0.03) continue;
    for (const { poz: q, idx } of o.dalys) for (let i = 0; i < idx.length; i += 3) { const t = [0, 1, 2].map(m => { const e = idx[i + m] * 3; return [q[e] * s.ux + q[e + 2] * s.uz, q[e + 1], q[e] * s.nx + q[e + 2] * s.nz]; }); if (t.every(e => (e[2] - d) * g > 0.02)) R.push(t); } } return R; }; // tik tikri paviršiai priešais tašką, todėl per angą matoma siena lieka matoma
  const trikampyje = (t, u, y) => { const k = (a, b) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (u - a[0]), a = k(t[0], t[1]), b = k(t[1], t[2]), c = k(t[2], t[0]); return (a > 0 && b > 0 && c > 0) || (a < 0 && b < 0 && c < 0); };
  for (const s of [...sienos, ...angos]) {
    const kune = s.plokscia ? { 1: kitosKune(s, s.d1, 1), '-1': kitosKune(s, s.d0, -1) } : null;
    let pl = 0, mi = 0; const R1 = []; s.pj = pjuviai.filter(p => p.y > s.v0 && p.y < s.v1); const ger = s.pj.filter(p => p.sandarus); if (ger.length && !s.plokscia) s.pj = ger;
    if (!ger.length && s.plokscia && s.konturas && s.v1 - s.v0 < 0.6 && tarpPatalpu(s)) { s.laukas = { pl: 0, mi: 0 }; s.poLubomis = false; continue; }
    let ner = 2; // kuri sienos dalis patalpų neriboja (mažiausia iš visų sandarių pjūvių)
    let sp = null; // sparnas: sienos galas, už kurio patalpų nėra (lauke abi pusės) nė viename sandariame pjūvyje
    for (const p of s.pj) {
      let a = 0, b = 0, n = 0; const abi = [];
      if (s.plokscia) { const [u0, u1] = plotisTies(s.konturas, p.y), k = Math.max(4, Math.min(60, Math.ceil((u1 - u0) / 0.25))), pr = Math.min(0.15, (u1 - u0) * 0.1); const dalimi = {}; for (const g of [1, -1]) { let m = 0; if (kune[g].length) for (let i = 0; i < k; i++) if (kune[g].some(q => trikampyje(q, u0 + pr + (u1 - u0 - 2 * pr) * (i + 0.5) / k, p.y))) m++; dalimi[g] = m > 0 && m < k * 0.9; } // visa įleista danga (cokolio tinkas) lieka fasado dalimi
        for (let i = 0; i < k; i++) { const u = u0 + pr + (u1 - u0 - 2 * pr) * (i + 0.5) / k; const t = (g, be) => !(dalimi[g] && kune[g].some(q => trikampyje(q, u, p.y))) && arLauke(p, s.ux * u + s.nx * (g > 0 ? s.d1 : s.d0), s.uz * u + s.nz * (g > 0 ? s.d1 : s.d0), g * s.nx, g * s.nz, s.id, ger.length, be); let A = t(1), B = t(-1);
        if (p.stg && !A !== !B && (A ? t(-1, true) : t(1, true))) { A = B = s.beStogo = true; } // parapetas: viena pusė į stogą, kita į lauką
        if (A) a++; if (B) b++; if (A !== null && B !== null) n++; abi.push((A === true && B === true) || (suStogu && p.sandarus && (A === true) !== (B === true) && A !== null && B !== null && !uzdengta(s, u, 0.15) && iIstriza(p, s.ux * u + s.nx * (A ? s.d0 : s.d1), s.uz * u + s.nz * (A ? s.d0 : s.d1), s.nx * (A ? -1 : 1), s.nz * (A ? -1 : 1), s))); } if (n < k * 0.15) n = 0;
        if (p.sandarus && abi.length) ner = Math.min(ner, abi.filter(Boolean).length / abi.length);
        if (p.sandarus && !s.beStogo) { const i0 = abi.indexOf(false), i1 = abi.lastIndexOf(false), zg = (u1 - u0 - 2 * pr) / k,
          riba = (g, b) => { for (let j = 0; j < 5; j++) { const v = (g + b) / 2; const t = q => arLauke(p, s.ux * v + s.nx * (q > 0 ? s.d1 : s.d0), s.uz * v + s.nz * (q > 0 ? s.d1 : s.d0), q * s.nx, q * s.nz, s.id, ger.length) === true, A = t(1), B = t(-1); if ((A && B) || (A !== B && suStogu && !uzdengta(s, v, 0.15) && iIstriza(p, s.ux * v + s.nx * (A ? s.d0 : s.d1), s.uz * v + s.nz * (A ? s.d0 : s.d1), s.nx * (A ? -1 : 1), s.nz * (A ? -1 : 1), s))) g = v; else b = v; } return b; }, uz = i => u0 + pr + zg * (i + 0.5); if (i0 >= 0) { const r = [i0 ? riba(uz(i0 - 1), uz(i0)) : u0, i1 < k - 1 ? riba(uz(i1 + 1), uz(i1)) : u1]; sp = sp ? [Math.min(sp[0], r[0]), Math.max(sp[1], r[1])] : r; } } }
      else pjuvis(s.dalys, p.y, (ax, az, bx, bz) => { const il = Math.hypot(bx - ax, bz - az); if (il < 0.02) return; const nx = (bz - az) / il, nz = (ax - bx) / il; n += il / 2; const x = (ax + bx) / 2, z = (az + bz) / 2; if (arLauke(p, x, z, nx, nz, s.id) || arLauke(p, x, z, -nx, -nz, s.id)) a += il; });
      // Nesandariame pjūvyje tikima tik ta siena, kurios viena pusė lauke, o kita – viduje (pvz., antstatas už parapeto)
      if (n && ger.length && !p.sandarus && !(p.y > ger.at(-1).y && p.vidus > 8 && Math.max(a, b) > n * 0.6 && Math.min(a, b) < n * 0.1)) continue;
      if (n) R1.push([p.y, a / n, b / n]);
    }
    // Siauras plyšys viename pjūvyje (pvz., tarp palangės ir lango) sienos išorine nepadaro: matoma dalis turi būti bent dešimtadalis aukščio
    const auk = R1.map(([y], i) => Math.min(s.v1, i + 1 < R1.length ? (y + R1[i + 1][0]) / 2 : s.v1) - Math.max(s.v0, i ? (y + R1[i - 1][0]) / 2 : s.v0)), viso = auk.reduce((q, h) => q + h, 0), did = k => { const r = R1.map((q, i) => [q[k], auk[i]]).sort((q, w) => w[0] - q[0]); let h = 0; for (const [v, d] of r) if ((h += d) >= viso * 0.1) return v; return 0; };
    if (R1.length) { pl = did(1); mi = did(2); }
    s.dalis = R1.reduce((q, r, i) => q + (Math.max(r[1], r[2]) > 0.3 ? auk[i] : 0), 0) / (viso || 1); // kuri sienos aukščio dalis matoma iš lauko
    s.sparnas = sp && !s.beStogo && (sp[0] > s.u0 + 0.5 || sp[1] < s.u1 - 0.5) ? [sp[0] > s.u0 + 0.5 && !poLubomis(s, s.u0, sp[0]) ? sp[0] : null, sp[1] < s.u1 - 0.5 && !poLubomis(s, sp[1], s.u1) ? sp[1] : null] : null; if (s.sparnas) s.sparnas = s.sparnas.map(u => u == null ? null : [s.ux * u + s.nx * s.d1, s.uz * u + s.nz * s.d1]); // plano taškai, nes sienos ašis vėliau gali būti apversta
    s.neriboja = !s.beStogo && Math.max(pl, mi) > 0 && ((ner <= 1 && ner > 0.6) || virsTuscia(s));
    s.laukas = { pl: Math.min(1, pl), mi: Math.min(1, mi) }; s.poLubomis = Math.min(pl, mi) > 0.6 && !!s.konturas && poLubomis(s, s.u0, s.u1);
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
