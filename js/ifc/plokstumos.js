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
      for (const p of lauk.pj) { if (p.y < q.v0 || p.y > q.v1) continue; let n = 0; for (let i = 0; i < k; i++) { const u = q.u0 + pr + (L - 2 * pr) * (i + 0.5) / k; if (lauk.arLauke(p, u * q.nz + q.d * q.nx, -u * q.nx + q.d * q.nz, q.nx, q.nz, s.id, false, s.beStogo)) n++; } g = Math.max(g, n / k); }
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
// Paviršius su „riba“ (du plano taškai arba null) fasadui duoda tik ilgį iki jos; „tesinys“ tik paaukština jau esantį fasadą, bet jo neilgina
export function grupuoti(F, langai = []) {
  const kryptys = [], fas = [];
  for (const f of [...F].sort((a, b) => b.pl - a.pl)) { let k = kryptys.find(q => q.nx * f.nx + q.nz * f.nz > Math.cos(1.5 * RAD)); if (!k) kryptys.push(k = { nx: f.nx, nz: f.nz, f: [] }); k.f.push(f); }
  for (const k of kryptys) {
    // Kryptis – didžiausių paviršių vidurkis, kad smulkios detalės jos neiškreiptų
    let sx = 0, sz = 0; const did = k.f[0].pl; for (const f of k.f) if (f.pl > did * 0.2) { sx += f.nx * f.pl; sz += f.nz * f.pl; } const h = Math.hypot(sx, sz); k.nx = sx / h; k.nz = sz / h; for (const as of ['nx', 'nz']) if (Math.abs(k[as]) > 0.999999999) { k.nx = k.nz = 0; k[as] = Math.sign(as === 'nx' ? sx : sz); }
    for (const f of k.f) { matuoti(f, k.nx, k.nz); if (f.riba) { const w0 = f.u0, w1 = f.u1, [a, b] = f.riba.map(p => p && p[0] * k.nz - p[1] * k.nx); if (a != null) f.u0 = Math.max(f.u0, a); if (b != null) f.u1 = Math.min(f.u1, b); f.buvo = [w0 - f.u0, f.u1 - w1].map(x => Math.max(0, -x)); } }
    const tes = k.f.filter(f => f.tesinys); k.f = k.f.filter(f => !f.tesinys && f.u1 - f.u0 > 0.005);
    const pl = []; for (const f of k.f) { const p = pl.find(q => Math.abs(q.d - f.d) <= NUO); if (p) p.f.push(f); else pl.push({ d: f.d, f: [f] }); }
    for (const p of pl) {
      const it = [...p.f.map(f => [f.u0, f.u1, f]), ...langai.filter(o => o.nx * k.nx + o.nz * k.nz > 0.99 && Math.abs(o.x * k.nx + o.z * k.nz - p.d) < 0.8).map(o => { const u = o.x * k.nz - o.z * k.nx; return [u - o.w / 2, u + o.w / 2, null]; })].sort((a, b) => a[0] - b[0]);
      let g = null; const gr = []; for (const [a, b, f] of it) { if (!g || a > g.iki + TARPAS) gr.push(g = { iki: b, f: [] }); g.iki = Math.max(g.iki, b); if (f) g.f.push(f); }
      for (const q of gr) if (q.f.length) { const a = Math.min(...q.f.map(f => f.u0)), b = Math.max(...q.f.map(f => f.u1)); fas.push(fasadas(k, q.f, tes.filter(f => Math.abs(f.d - p.d) <= NUO && Math.min(f.u1, b) - Math.max(f.u0, a) > 0.5))); }
    }
  }
  return fas;
}
// Fasado plokštuma – didžiausio ploto paviršius (±1 cm). Siauros juostos (cokolis, sienelė virš stiklo) jos nepastumia, jų išsikišimas nurodomas atskirai
function vyraujanti(f) {
  // Skaičiuojamas tik iš lauko matomas plotas: vidinis sluoksnis, prieš kurį yra kitas paviršius, plokštumos nenustato
  const mat = new Map(f.map(q => { const pilnas = (q.u1 - q.u0) * (q.v1 - q.v0); let sl = 0; for (const o of f) if (o.d > q.d + 0.01) sl += Math.max(0, Math.min(o.u1, q.u1) - Math.max(o.u0, q.u0)) * Math.max(0, Math.min(o.v1, q.v1) - Math.max(o.v0, q.v0)); return [q, q.pl * Math.max(0.001, 1 - sl / Math.max(pilnas, 1e-6))]; }));
  let ger = null; for (const q of f) { const t = f.filter(o => Math.abs(o.d - q.d) <= 0.01), pl = t.reduce((a, o) => a + mat.get(o), 0); if (!ger || pl > ger.pl * 1.0001 || (pl > ger.pl * 0.9999 && q.d > ger.q.d)) ger = { q, t, pl }; }
  const e = ger.t.reduce((a, o) => mat.get(o) > mat.get(a) ? o : a).e; return { d: Math.max(...ger.t.map(o => o.d1)), e, v0: Math.min(...ger.t.map(o => o.v0)), v1: Math.max(...ger.t.map(o => o.v1)) };
}
function fasadas(k, f, tes = []) {
  // Galai imami iš pagrindinės plokštumos; kiek įtrauktas ar išsikišęs cokolis fasado ilgio ties kampu nekeičia
  const sl = new Map(); for (const q of f) { const n = Math.round(q.d / 0.05); sl.set(n, (sl.get(n) || 0) + q.pl); } const pn = [...sl].reduce((a, b) => b[1] > a[1] ? b : a)[0], pg = f.filter(q => Math.abs(q.d / 0.05 - pn) < 1.2), pu0 = Math.min(...pg.map(q => q.u0)), pu1 = Math.max(...pg.map(q => q.u1)), ff = f.filter(q => pg.includes(q) || q.u0 < pu0 - NUO || q.u1 > pu1 + NUO);
  const nuo = ff.reduce((a, b) => b.u0 < a.u0 ? b : a), iki = ff.reduce((a, b) => b.u1 > a.u1 ? b : a), did = f.reduce((a, b) => b.pl > a.pl ? b : a);
  if (tes.length) f = [...f, ...tes]; const apac = f.reduce((a, b) => b.v0 < a.v0 ? b : a), virs = f.reduce((a, b) => b.v1 > a.v1 ? b : a);
  const tr = []; for (const q of f) for (let i = 0; i < q.t.length; i += 9) { const p = [0, 3, 6].map(j => [q.t[i + j] * k.nz - q.t[i + j + 2] * k.nx, q.t[i + j + 1]]); tr.push([Math.min(p[0][0], p[1][0], p[2][0]), Math.max(p[0][0], p[1][0], p[2][0]), ...p]); }
  let lz = [...new Set(tr.flatMap(t => [t[2][0], t[3][0], t[4][0]]).map(u => Math.round(u * 1e4) / 1e4))].sort((a, b) => a - b).filter(u => u > nuo.u0 + 0.0005 && u < iki.u1 - 0.0005).filter((u, i, m) => !i || u - m[i - 1] > 0.0005); lz = [nuo.u0, ...lz, iki.u1]; if (lz.length * tr.length > 2e7) { const z = Math.ceil(lz.length * tr.length / 2e7); lz = lz.filter((_, i) => i % z === 0 || i === lz.length - 1); }
  const lust = lz.slice(1).map((u, i) => [lz[i], u]), virsus = krastas(tr, 1, lust), apacia = krastas(tr, -1, lust);
  const v0 = apac.v0, v1 = virs.v1, pag = f.filter(q => q.pagr || q === did), V = vyraujanti(pag), d = V.d, dm = Math.min(...pag.map(q => q.d0)), isk = pag.reduce((a, q) => q.d1 > a.d1 ? q : a), lygus = (k, y) => { let s = 0; for (let i = 1; i < k.length; i++) if (Math.abs(k[i][1] - y) > 0.01 || Math.abs(k[i - 1][1] - y) > 0.01) s += Math.abs(k[i][0] - k[i - 1][0]); return s < NUO; }, stac = lygus(virsus, v1) && lygus(apacia, v0);
  return { nx: k.nx, nz: k.nz, d, vyrauja: V, isorine: isk.d1 > d + 0.005 ? isk : null, galuZ: [[nuo.v0, nuo.v1], [iki.v0, iki.v1]], issiskirimas: isk.d1 - dm, u0: nuo.u0, u1: iki.u1, v0, v1, ilgis: iki.u1 - nuo.u0, aukstis: v1 - v0, virsus, apacia, stac, plotas: plotasPo(virsus) - plotasPo(apacia), sujungta: [nuo, iki].some(q => !q.pagr && Math.abs(q.d - did.d) > 0.004), apribota: [f.some(q => q.riba?.[0] && Math.abs(q.u0 - nuo.u0) < 0.05), f.some(q => q.riba?.[1] && Math.abs(q.u1 - iki.u1) < 0.05)], nupjauta: [nuo.buvo?.[0] ?? 0, iki.buvo?.[1] ?? 0], nariai: f, krastai: { kaire: nuo.e, desine: iki.e, apacia: apac.e, virsus: virs.e } };
}
// Fasado plokštuma ties vieta u (metro pločio juosta, aukščiai v0–v1): laiptuotas fasadas prie kampo gali būti kitame gylyje nei per vidurį
export function plokstumaTies(f, u, v0 = -1e9, v1 = 1e9) {
  const a = Math.max(f.u0, Math.min(u, f.u1) - 0.5), b = Math.min(f.u1, Math.max(u, f.u0) + 0.5), t = f.nariai.filter(m => m.pagr && !m.tesinys && m.d1 != null).map(m => { const o = { d: m.d, d1: m.d1, e: m.e, u0: Math.max(m.u0, a), u1: Math.min(m.u1, b), v0: Math.max(m.v0, v0), v1: Math.min(m.v1, v1) }; o.pl = (o.u1 - o.u0) * (o.v1 - o.v0); return o; }).filter(o => o.u1 - o.u0 > 0.02 && o.v1 - o.v0 > 0.05);
  return t.length ? vyraujanti(t).d : f.d;
}
const galoTaskas = (g, u, f) => { const d = plokstumaTies(g, u, f?.v0, f?.v1); return [u * g.nz + d * g.nx, 0, -u * g.nx + d * g.nz]; };
export const taskas3 = (f, u, y) => [u * f.nz + f.d * f.nx, y, -u * f.nx + f.d * f.nz];

const apkirpti = (l, a, b) => { const r = []; for (let i = 1; i < l.length; i++) { const p = l[i - 1], q = l[i]; if (q[0] < a || p[0] > b) continue; const y = u => q[0] - p[0] < 1e-9 ? p[1] : p[1] + (q[1] - p[1]) * (u - p[0]) / (q[0] - p[0]), p2 = p[0] < a ? [a, y(a)] : p, q2 = q[0] > b ? [b, y(b)] : q; if (!r.length || r.at(-1) !== p2) r.push(p2); r.push(q2); } return r; };
export const KAMPAS = 0.6; // jei iki bendro kampo dviem nelygiagretiems fasadams trūksta ne daugiau (m), kampas laikomas vienu
// Kampas, kuriame sienos nesusiekia: abu fasadai pratęsiami iki savo plokštumų susikirtimo.
// Pirma pagal pradinius galus randamos poros, tik tada keičiama, kad vieno kampo pataisa neveiktų kito.
export function suvestiKampus(G) {
  // Fasadas, pratęstas už kampo: kito fasado galas remiasi į šią plokštumą iš vidaus, o jo lauko pusė atsukta į tęsinį, vadinasi, už kampo patalpų nėra
  for (const f of G) for (const k of [0, 1]) {
    const z = k ? 1 : -1, ux = f.nz * z, uz = -f.nx * z, U = k ? f.u1 : -f.u0; // U – atstumas palei plokštumą to galo kryptimi
    let naujas = null, remiasi = false;
    for (const g of G) { if (g === f || Math.abs(f.nx * g.nz - f.nz * g.nx) < 0.17) continue; for (const [u, kitas] of [[g.u0, g.u1], [g.u1, g.u0]]) {
      const p = galoTaskas(g, u, f), q = galoTaskas(g, kitas, f), t = p[0] * ux + p[2] * uz, fd = plokstumaTies(f, k ? t : -t, g.v0, g.v1), nuo = p[0] * f.nx + p[2] * f.nz - fd, gylis = q[0] * f.nx + q[2] * f.nz - fd; if (Math.abs(nuo) > 0.05 || t < U - 6 || t < -(k ? -f.u0 : f.u1) + 0.5) continue;
      if (t > U - 0.002) { remiasi = true; continue; } if (gylis > -0.3 || g.nx * ux + g.nz * uz < 0.1) { if (t > U - 6) remiasi ||= gylis <= -0.3; continue; }
      const uz2 = f.nariai.filter(m => (k ? m.u1 : -m.u0) > t + 0.05 && m.lauke !== 0), v0 = Math.min(...uz2.map(m => m.v0)), v1 = Math.max(...uz2.map(m => m.v1)); if (!uz2.length || g.v0 > v0 + 0.5 || g.v1 < v1 - 0.5) continue; if (naujas == null || t < naujas) naujas = t;
    } }
    if (naujas == null || remiasi) continue; if (k) f.u1 = naujas; else f.u0 = -naujas;
    { const lik = f.nariai.filter(m => m.u1 > f.u0 + 0.05 && m.u0 < f.u1 - 0.05), pg = lik.filter(m => m.pagr); if (pg.length) { f.nariai = lik; f.vyrauja = vyraujanti(pg); f.d = f.vyrauja.d; } } // už kampo likusi siena plokštumos padėties nebekeičia
    f.virsus = apkirpti(f.virsus, f.u0, f.u1); f.apacia = apkirpti(f.apacia, f.u0, f.u1); f.ilgis = f.u1 - f.u0; f.plotas = plotasPo(f.virsus) - plotasPo(f.apacia); f.apribota[k] = true;
  }
  // Įgaubtas kampas: vieno fasado siena įlenda į kito sienos storį. Abiejų galas – jų plokštumų susikirtimas
  const nupjauti = (f, k, u) => { if (k) f.u1 = u; else f.u0 = u; f.virsus = apkirpti(f.virsus, f.u0, f.u1); f.apacia = apkirpti(f.apacia, f.u0, f.u1); f.ilgis = f.u1 - f.u0; f.plotas = plotasPo(f.virsus) - plotasPo(f.apacia); };
  for (const g of G) for (const k of [0, 1]) for (const f of G) { const v = f.nx * g.nz - f.nz * g.nx; if (g === f || Math.abs(v) < 0.5) continue;
    const u = k ? g.u1 : g.u0, p = galoTaskas(g, u, f), q = galoTaskas(g, k ? g.u0 : g.u1, f), fd = plokstumaTies(f, p[0] * f.nz - p[2] * f.nx, g.v0, g.v1), gd = plokstumaTies(g, u, f.v0, f.v1), nuo = p[0] * f.nx + p[2] * f.nz - fd; if (nuo > 0.05 || nuo < -0.6 || q[0] * f.nx + q[2] * f.nz - fd < 0.3) continue; // g eina į priekį nuo f
    const x = (fd * g.nz - gd * f.nz) / v, z = (gd * f.nx - fd * g.nx) / v, uf = x * f.nz - z * f.nx, ug = x * g.nz - z * g.nx, dengia = (a, b) => a.v0 < b.v0 + 0.5 && a.v1 > b.v1 - 0.5; if (uf < f.u0 - 0.05 || uf > f.u1 + 0.05) continue;
    // Tolyn už g plokštumos (priešinga jos normalei kryptimi) f jau yra pastato viduje
    const kf = f.nz * g.nx - f.nx * g.nz < 0 ? 1 : 0, lik = kf ? f.u1 - uf : uf - f.u0; if (lik > 0.002 && lik < 1.2 && f.ilgis - lik > 0.3 && dengia(g, f)) nupjauti(f, kf, uf);
    const lg = k ? g.u1 - ug : ug - g.u0; if (lg > 0.002 && lg < 0.7 && g.ilgis - lg > 0.3 && dengia(f, g)) nupjauti(g, k, ug); }
  const galai = G.flatMap(f => [0, 1].map(k => { const u = k ? f.u1 : f.u0, p = galoTaskas(f, u); return { f, k, u, x: p[0], z: p[2], kiti: [] }; })), darbai = [];
  for (let i = 0; i < galai.length; i++) for (let j = i + 1; j < galai.length; j++) {
    const a = galai[i], b = galai[j], v = a.f.nx * b.f.nz - a.f.nz * b.f.nx; if (a.f === b.f || Math.abs(v) < 0.17) continue; // lygiagrečios arba beveik
    if (Math.min(a.f.v1, b.f.v1) - Math.max(a.f.v0, b.f.v0) < 0.3 * Math.min(a.f.aukstis, b.f.aukstis)) continue;
    const d = Math.hypot(a.x - b.x, a.z - b.z); if (d > KAMPAS * 2) continue;
    const da = plokstumaTies(a.f, a.u, b.f.v0, b.f.v1), db = plokstumaTies(b.f, b.u, a.f.v0, a.f.v1), x = (da * b.f.nz - db * a.f.nz) / v, z = (db * a.f.nx - da * b.f.nx) / v, il = q => { const u = x * q.f.nz - z * q.f.nx; return q.k ? u - q.u : q.u - u; }, pa = il(a), pb = il(b);
    const kam = { a, b, d, pa, pb }; a.kiti.push(kam); b.kiti.push(kam);
  }
  for (const g of galai) {
    const c = g.kiti.sort((p, q) => p.d - q.d)[0]; if (!c || c.d < 0.0015) continue; // jau susieina
    const mano = c.a === g ? c.pa : c.pb, kito = c.a === g ? c.pb : c.pa; if (Math.abs(mano) < 0.0005 || mano < (g.f.apribota[g.k] ? -KAMPAS : 0) || mano > KAMPAS + g.f.nupjauta[g.k] || kito > KAMPAS + (c.a === g ? c.b : c.a).f.nupjauta[(c.a === g ? c.b : c.a).k] || kito < ((c.a === g ? c.b : c.a).f.apribota[(c.a === g ? c.b : c.a).k] ? -KAMPAS : -0.35)) continue; darbai.push([g, mano]);
  }
  for (const [{ f, k }, il] of darbai) {
    for (const e of [f.virsus, f.apacia]) { const p = k ? e.at(-1) : e[0]; if (p && Math.abs(p[0] - (k ? f.u1 : f.u0)) < 1e-6) p[0] += k ? il : -il; }
    if (k) f.u1 += il; else f.u0 -= il; f.ilgis = f.u1 - f.u0; f.plotas = plotasPo(f.virsus) - plotasPo(f.apacia); f.pratesta = Math.max(f.pratesta ?? 0, il);
  }
  return G;
}
