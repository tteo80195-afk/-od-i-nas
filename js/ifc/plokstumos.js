// Fasado plokštumos: iš kurių sienų paviršių jos sudarytos, kur prasideda ir baigiasi.
// Matuojami tikri paviršiai, o ne tinklelis: tinklelis (laukas.js) tik pasako, ar paviršius atsuktas į lauką.
const RAD = Math.PI / 180;

// Vertikalūs vieno elemento paviršiai: { nx, nz, d (atstumas palei normalę), t: [ax, ay, az, bx, …], pl }
function pavirsiaiIs(dalys) {
  const g = new Map();
  for (const { poz: p, idx } of dalys) for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = Math.hypot(nx, ny, nz); if (L < 1e-7 || Math.abs(ny) > 0.17 * L) continue; // iki 10° pasvirę
    const h = Math.hypot(nx, nz); nx /= h; nz /= h; const d = Math.min(p[a] * nx + p[a + 2] * nz, p[b] * nx + p[b + 2] * nz, p[c] * nx + p[c + 2] * nz) + 0, dm = Math.max(p[a] * nx + p[a + 2] * nz, p[b] * nx + p[b + 2] * nz, p[c] * nx + p[c + 2] * nz);
    const k = Math.round(Math.atan2(nz, nx) / RAD) + '|' + Math.round((d + dm) * 25); let q = g.get(k); if (!q) g.set(k, q = { nx: 0, nz: 0, pl: 0, t: [] });
    q.nx += nx * L; q.nz += nz * L; q.pl += L / 2; for (const j of [a, b, c]) q.t.push(p[j], p[j + 1], p[j + 2]);
  }
  for (const q of g.values()) { const h = Math.hypot(q.nx, q.nz) || 1; q.nx /= h; q.nz /= h; matuoti(q); }
  return [...g.values()];
}
function matuoti(q, nx = q.nx, nz = q.nz) { // ribos plokštumoje: u – išilgai (kaip siena matoma iš lauko – iš kairės į dešinę), y – aukštyn
  q.u0 = q.v0 = q.d0 = 1e9; q.u1 = q.v1 = q.d1 = -1e9; for (let i = 0; i < q.t.length; i += 3) { const x = q.t[i], y = q.t[i + 1], z = q.t[i + 2], u = x * nz - z * nx, d = x * nx + z * nz; q.u0 = Math.min(q.u0, u); q.u1 = Math.max(q.u1, u); q.v0 = Math.min(q.v0, y); q.v1 = Math.max(q.v1, y); q.d0 = Math.min(q.d0, d); q.d1 = Math.max(q.d1, d); }
  q.d = (q.d0 + q.d1) / 2; return q;
}

// Kiekvienos sienos paviršiams pažymima, kiek jų matyti lauke (0–1). null – tinklelio nėra
export function sienuPavirsiai(sienos, lauk) {
  for (const s of sienos) {
    if (s.rusis === 'stiklas') { // stiklo fasadas sudarytas iš šimtų detalių, todėl imamas visas jo kontūras išorinėje plokštumoje
      const t = [], k = s.konturas ?? [], P = p => [s.ux * p.x + s.nx * s.d1, p.y, s.uz * p.x + s.nz * s.d1]; for (let i = 1; i + 1 < k.length; i++) t.push(...P(k[0]), ...P(k[i]), ...P(k[i + 1]));
      s.pav = t.length ? [matuoti({ nx: s.nx, nz: s.nz, t, pl: (s.u1 - s.u0) * (s.v1 - s.v0), lauke: s.lauke ?? null, pagr: true })] : []; continue;
    }
    s.pav = pavirsiaiIs(s.dalys).filter(q => q.pl > 0.01);
    for (const q of s.pav) {
      q.pagr = s.plokscia && q.nx * s.nx + q.nz * s.nz > 0.998 && q.d > s.d1 - 0.12; if (!lauk) { q.lauke = null; continue; }
      let g = 0; const L = q.u1 - q.u0, pr = Math.min(0.15, L * 0.2), k = Math.max(3, Math.min(24, Math.ceil(L / 0.4)));
      for (const p of lauk.pj) { if (p.y < q.v0 || p.y > q.v1) continue; let n = 0; for (let i = 0; i < k; i++) { const u = q.u0 + pr + (L - 2 * pr) * (i + 0.5) / k; if (lauk.arLauke(p, u * q.nz + q.d * q.nx, -u * q.nx + q.d * q.nz, q.nx, q.nz, s.id)) n++; } g = Math.max(g, n / k); }
      q.lauke = g;
    }
  }
}

// Viršutinis (+1) arba apatinis (−1) plokštumos kraštas: laužtė [[u, y], …], kad matytųsi ir nestačiakampis fasadas
function krastas(tr, zenkl, lustai) {
  const r = []; for (const [a, b] of lustai) {
    const e = (b - a) * 1e-3, ties = u => { let m = null; for (const t of tr) { if (u < t[0] || u > t[1]) continue; for (let k = 0; k < 3; k++) { const p = t[2 + k], q = t[2 + (k + 1) % 3]; if ((p[0] < u) === (q[0] < u)) continue; const y = p[1] + (q[1] - p[1]) * (u - p[0]) / (q[0] - p[0]); if (m == null || (y - m) * zenkl > 0) m = y; } } return m; };
    const y0 = ties(a + e), y1 = ties(b - e); if (y0 == null || y1 == null) continue; const n = (y1 - y0) / (b - a - 2 * e) * e; r.push([a, y0 - n], [b, y1 + n]);
  }
  const s = []; for (const p of r) { // nereikalingi taškai toje pačioje tiesėje išmetami
    while (s.length > 1) { const [a, b] = [s.at(-2), s.at(-1)], L = Math.hypot(p[0] - a[0], p[1] - a[1]); if (L < 1e-6 || Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / L < 0.004) s.pop(); else break; }
    if (!s.length || Math.hypot(p[0] - s.at(-1)[0], p[1] - s.at(-1)[1]) > 0.002) s.push(p);
  }
  return s;
}
const plotasPo = k => { let s = 0; for (let i = 1; i < k.length; i++) s += (k[i][0] - k[i - 1][0]) * (k[i][1] + k[i - 1][1]) / 2; return s; };

export const NUO = 0.3, TARPAS = 0.5; // kiek skirtingame gylyje esančios sienos dar laikomos vienu fasadu ir koks tarpas jo neperskiria (m)

// F: [{ e (siena), nx, nz, t, pl, lauke }]. langai: [{ x, z, nx, nz, w }] – tik sujungia sienos dalis abipus lango
export function grupuoti(F, langai = []) {
  const kryptys = [], fas = [];
  for (const f of [...F].sort((a, b) => b.pl - a.pl)) { let k = kryptys.find(q => q.nx * f.nx + q.nz * f.nz > Math.cos(1.5 * RAD)); if (!k) kryptys.push(k = { nx: f.nx, nz: f.nz, f: [] }); k.f.push(f); }
  for (const k of kryptys) {
    // Kryptis – didžiausių paviršių vidurkis, kad smulkios detalės jos neiškreiptų
    let sx = 0, sz = 0; const did = k.f[0].pl; for (const f of k.f) if (f.pl > did * 0.2) { sx += f.nx * f.pl; sz += f.nz * f.pl; } const h = Math.hypot(sx, sz); k.nx = sx / h; k.nz = sz / h; for (const as of ['nx', 'nz']) if (Math.abs(k[as]) > 0.999999) { k.nx = k.nz = 0; k[as] = Math.sign(as === 'nx' ? sx : sz); }
    for (const f of k.f) matuoti(f, k.nx, k.nz);
    const pl = []; for (const f of k.f) { const p = pl.find(q => Math.abs(q.d - f.d) <= NUO); if (p) p.f.push(f); else pl.push({ d: f.d, f: [f] }); }
    for (const p of pl) {
      const it = [...p.f.map(f => [f.u0, f.u1, f]), ...langai.filter(o => o.nx * k.nx + o.nz * k.nz > 0.99 && Math.abs(o.x * k.nx + o.z * k.nz - p.d) < 0.8).map(o => { const u = o.x * k.nz - o.z * k.nx; return [u - o.w / 2, u + o.w / 2, null]; })].sort((a, b) => a[0] - b[0]);
      let g = null; const gr = []; for (const [a, b, f] of it) { if (!g || a > g.iki + TARPAS) gr.push(g = { iki: b, f: [] }); g.iki = Math.max(g.iki, b); if (f) g.f.push(f); }
      for (const q of gr) if (q.f.length) fas.push(fasadas(k, q.f));
    }
  }
  return fas;
}
function fasadas(k, f) {
  // Galai imami iš pagrindinės plokštumos; kiek įtrauktas ar išsikišęs cokolis fasado ilgio ties kampu nekeičia
  const sl = new Map(); for (const q of f) { const n = Math.round(q.d / 0.05); sl.set(n, (sl.get(n) || 0) + q.pl); } const pn = [...sl].reduce((a, b) => b[1] > a[1] ? b : a)[0], pg = f.filter(q => Math.abs(q.d / 0.05 - pn) < 1.2), pu0 = Math.min(...pg.map(q => q.u0)), pu1 = Math.max(...pg.map(q => q.u1)), ff = f.filter(q => pg.includes(q) || q.u0 < pu0 - NUO || q.u1 > pu1 + NUO);
  const nuo = ff.reduce((a, b) => b.u0 < a.u0 ? b : a), iki = ff.reduce((a, b) => b.u1 > a.u1 ? b : a), apac = f.reduce((a, b) => b.v0 < a.v0 ? b : a), virs = f.reduce((a, b) => b.v1 > a.v1 ? b : a), did = f.reduce((a, b) => b.pl > a.pl ? b : a);
  const tr = []; for (const q of f) for (let i = 0; i < q.t.length; i += 9) { const p = [0, 3, 6].map(j => [q.t[i + j] * k.nz - q.t[i + j + 2] * k.nx, q.t[i + j + 1]]); tr.push([Math.min(p[0][0], p[1][0], p[2][0]), Math.max(p[0][0], p[1][0], p[2][0]), ...p]); }
  let lz = [...new Set(tr.flatMap(t => [t[2][0], t[3][0], t[4][0]]).map(u => Math.round(u * 1e4) / 1e4))].sort((a, b) => a - b).filter(u => u > nuo.u0 + 0.0005 && u < iki.u1 - 0.0005).filter((u, i, m) => !i || u - m[i - 1] > 0.0005); lz = [nuo.u0, ...lz, iki.u1]; if (lz.length * tr.length > 2e7) { const z = Math.ceil(lz.length * tr.length / 2e7); lz = lz.filter((_, i) => i % z === 0 || i === lz.length - 1); }
  const lust = lz.slice(1).map((u, i) => [lz[i], u]), virsus = krastas(tr, 1, lust), apacia = krastas(tr, -1, lust);
  const v0 = apac.v0, v1 = virs.v1, d = f.reduce((a, q) => Math.max(a, q.pagr || q === did ? q.d1 : -1e9), -1e9), dm = f.reduce((a, q) => Math.min(a, q.pagr || q === did ? q.d0 : 1e9), 1e9), lygus = (k, y) => { let s = 0; for (let i = 1; i < k.length; i++) if (Math.abs(k[i][1] - y) > 0.01 || Math.abs(k[i - 1][1] - y) > 0.01) s += Math.abs(k[i][0] - k[i - 1][0]); return s < NUO; }, stac = lygus(virsus, v1) && lygus(apacia, v0);
  return { nx: k.nx, nz: k.nz, d, issiskirimas: d - dm, u0: nuo.u0, u1: iki.u1, v0, v1, ilgis: iki.u1 - nuo.u0, aukstis: v1 - v0, virsus, apacia, stac, plotas: plotasPo(virsus) - plotasPo(apacia), nariai: f, krastai: { kaire: nuo.e, desine: iki.e, apacia: apac.e, virsus: virs.e } };
}
export const taskas3 = (f, u, y) => [u * f.nz + f.d * f.nx, y, -u * f.nx + f.d * f.nz];
