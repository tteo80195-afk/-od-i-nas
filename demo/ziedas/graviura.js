// Užrašas metale: raidės nupiešiamos, suskaičiuojamas atstumas iki jų krašto, o žiedo paviršiaus tinklas ties raidėmis susmulkinamas ir įspaudžiamas.
// Trikampis dalijamas tik per bendras briaunas, o taškai stumiami tik spinduliu, todėl uždaras kūnas lieka uždaras ir pats savęs nekerta.
const SRIFTAS = '620 96px Commissioner, Arial, sans-serif', PAR = 14;
export const paruostiSrifta = () => document.fonts.load(SRIFTAS, 'Aąčęėįšųūž').catch(() => {});

// Atstumai iki artimiausio pažymėto taško (Felzenszwalb ir Huttenlocher)
function atstumai(f, w, h) {
  const eil = (nuo, zing, n) => { const v = new Int32Array(n), z = new Float64Array(n + 1), g = new Float64Array(n); let k = 0; for (let i = 0; i < n; i++) g[i] = f[nuo + i * zing]; z[0] = -1e20; z[1] = 1e20;
    for (let q = 1; q < n; q++) { let s; for (;;) { const p = v[k]; s = (g[q] + q * q - g[p] - p * p) / (2 * q - 2 * p); if (s > z[k] || k === 0) break; k--; } if (s <= z[k]) { v[0] = q; k = 0; } else v[++k] = q; if (k) z[k] = s; z[k + 1] = 1e20; }
    for (let q = 0, m = 0; q < n; q++) { while (z[m + 1] < q) m++; f[nuo + q * zing] = (q - v[m]) ** 2 + g[v[m]]; } };
  for (let x = 0; x < w; x++) eil(x, w, h); for (let y = 0; y < h; y++) eil(y * w, 1, w); return f;
}
const atmintis = new Map();
export function raides(tekstas) { // px: teigiama raidės viduje, neigiama – išorėje
  if (atmintis.has(tekstas)) return atmintis.get(tekstas);
  const c = document.createElement('canvas'), q = c.getContext('2d', { willReadFrequently: true }); q.font = SRIFTAS; q.letterSpacing = '5px'; const W = Math.ceil(q.measureText(tekstas).width) + 60, H = 190, didz = q.measureText('H').actualBoundingBoxAscent; c.width = W; c.height = H; q.font = SRIFTAS; q.letterSpacing = '5px'; q.fillText(tekstas, 30, 130);
  const a = q.getImageData(0, 0, W, H).data; let x0 = W, x1 = -1, y0 = H, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (a[(y * W + x) * 4 + 3] > 127) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  let r = null; if (x1 >= 0) {
    const w = x1 - x0 + 1 + PAR * 2, h = y1 - y0 + 1 + PAR * 2, vid = new Float64Array(w * h), isr = new Float64Array(w * h), d = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x + x0 - PAR, Y = y + y0 - PAR, yra = X >= 0 && Y >= 0 && X < W && Y < H && a[(Y * W + X) * 4 + 3] > 127; vid[y * w + x] = yra ? 1e12 : 0; isr[y * w + x] = yra ? 0 : 1e12; }
    atstumai(vid, w, h); atstumai(isr, w, h); for (let i = 0; i < d.length; i++) d[i] = vid[i] > 0 ? Math.sqrt(vid[i]) - 0.5 : 0.5 - Math.sqrt(isr[i]);
    r = { d, w, h, tw: w - PAR * 2, th: h - PAR * 2, didz };
  }
  if (atmintis.size > 40) atmintis.clear(); atmintis.set(tekstas, r); return r;
}

// Kur ir kokio dydžio užrašas ant žiedo; null – jei užrašo nėra arba žiedas susuktas
export function uzrasoVieta(p) {
  if (!p.uzrasas || p.profilis === 'susuktas') return null; const R = raides(p.uzrasas); if (!R) return null;
  const rv = p.dydis / Math.PI / 2, isor = p.vieta === 'isore', r = isor ? rv + p.storis : rv, akm = p.forma !== 'nera', plokscia = p.profilis === 'plokscias' || !isor && p.profilis !== 'apvalus', dalis = plokscia ? 0.78 : isor ? 0.6 : 0.64;
  const pusp = a => p.plotis / 2 * (1 - p.siaurejimas / 100 * (1 - Math.sin(a)) / 2), maks = (isor && akm ? 150 : isor ? 300 : 290) * Math.PI / 180; let m = 0, kampas = 0, cent = 0;
  for (let i = 0; i < 6; i++) { // plotis priklauso nuo vietos, o vieta – nuo ilgio
    cent = !isor ? -Math.PI / 2 : akm ? Math.min(0, 1.05 - kampas / 2) : Math.PI / 2; const siaur = Math.min(pusp(cent - kampas / 2), pusp(cent + kampas / 2), kampas / 2 > Math.abs(-Math.PI / 2 - cent) ? pusp(-Math.PI / 2) : 9);
    m = Math.min(siaur * 2 * dalis / R.th, 2.2 / R.didz, maks * r / R.tw); kampas = R.tw * m / r;
  }
  const virsuje = isor && !akm; return { R, m, r, cent, isor, kampas, zen: virsuje ? -1 : 1, zv: isor && akm ? 1 : -1, aukstis: R.didz * m, gylis: Math.min(0.3, p.storis * 0.18), vid: rv + p.storis / 2 };
}
// Ženklintas atstumas mm iki raidės krašto taške (kampas, z)
function atstumas(v, th, z) {
  const { R, m } = v, x = posukis(v, th) * v.zen * v.r / m + R.w / 2 - 0.5, y = R.h / 2 - 0.5 - z * v.zv / m, cx = Math.min(R.w - 1.001, Math.max(0, x)), cy = Math.min(R.h - 1.001, Math.max(0, y)), i = Math.floor(cx), j = Math.floor(cy), u = cx - i, w = cy - j, q = j * R.w + i, d = R.d;
  return ((d[q] * (1 - u) + d[q + 1] * u) * (1 - w) + (d[q + R.w] * (1 - u) + d[q + R.w + 1] * u) * w - Math.hypot(x - cx, y - cy)) * m;
}
const sienele = v => Math.min(0.045, v.m * 4), svelnus = (d, s) => { const t = Math.min(1, Math.max(0, (d + s) / s / 2)); return t * t * (3 - 2 * t); };
// Ekranui: įspaudo aukštis ir patamsinimas paveikslėlyje, kad raidžių kraštai būtų švarūs ir su stambesniu tinklu
export function raidziuTekstura(v) { const { w, h, d } = v.R, s = sienele(v), a = new Uint8Array(w * h * 4); for (let i = 0; i < d.length; i++) { const y = Math.floor(i / w), q = ((h - 1 - y) * w + i % w) * 4, k = Math.round(255 * (1 - 0.6 * svelnus(d[i] * v.m, s))); a[q] = a[q + 1] = a[q + 2] = k; a[q + 3] = 255; } return { a, w, h }; }
const posukis = (v, th) => { const a = th - v.cent; return a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a; };
// tinklas { P, I, N? } keičiamas vietoje; tikslas – smulkiausio trikampio kraštinė mm
export function israizyti(T, v, tikslas) {
  const { P, N } = T; let I = T.I; const s = sienele(v), K = 67108864, D = [], pus = i => (Math.hypot(P[i * 3], P[i * 3 + 1]) < v.vid) !== v.isor;
  const d = i => D[i] ?? (D[i] = pus(i) ? atstumas(v, Math.atan2(P[i * 3 + 1], P[i * 3]), P[i * 3 + 2]) : -99);
  for (let kart = 0; kart < 9; kart++) {
    const vid = new Map(), J = []; let skelta = false;
    const kr = (a, b) => { const r = a < b ? a * K + b : b * K + a; let x = vid.get(r); if (x !== undefined) return x; x = -1;
      const da = d(a), db = d(b); if (da > -90 && db > -90 && Math.min(-da, -db) < 1) { const A = a * 3, B = b * 3, il = Math.hypot(P[A] - P[B], P[A + 1] - P[B + 1], P[A + 2] - P[B + 2]);
        if (il > tikslas && (Math.min(Math.abs(da), Math.abs(db)) < il * 1.05 + s || (da < 0) !== (db < 0))) {
          const x1 = (P[A] + P[B]) / 2, y1 = (P[A + 1] + P[B + 1]) / 2, k = (Math.hypot(P[A], P[A + 1]) + Math.hypot(P[B], P[B + 1])) / 2 / Math.hypot(x1, y1); x = P.length / 3; P.push(x1 * k, y1 * k, (P[A + 2] + P[B + 2]) / 2); if (N) N.push(N[A] + N[B], N[A + 1] + N[B + 1], N[A + 2] + N[B + 2]); skelta = true; } }
      vid.set(r, x); return x; };
    for (let i = 0; i < I.length; i += 3) { let a = I[i], b = I[i + 1], c = I[i + 2], ab = kr(a, b), bc = kr(b, c), ca = kr(c, a); const n = (ab >= 0) + (bc >= 0) + (ca >= 0);
      if (!n) { J.push(a, b, c); continue; } if (n === 3) { J.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca); continue; }
      while (n === 1 ? ab < 0 : ca >= 0) [a, b, c, ab, bc, ca] = [b, c, a, bc, ca, ab]; // pasukama, kad skeltos būtų ab (ir bc)
      if (n === 1) J.push(a, ab, c, ab, b, c); else J.push(ab, b, bc, a, ab, bc, a, bc, c); }
    I = J; if (!skelta) break;
  }
  if (N) for (let i = 0, n = P.length / 3; i < n; i++) { const q = d(i); if (Math.abs(q) > s + tikslas * 0.3) continue; // ekrane sienelės ištiesinamos: taškai pritraukiami prie raidės krašto
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], r = Math.hypot(x, y), th = Math.atan2(y, x), e = 0.01, a = (atstumas(v, th + e / r, z) - atstumas(v, th - e / r, z)) / e / 2, b = (atstumas(v, th, z + e) - atstumas(v, th, z - e)) / e / 2, il = a * a + b * b; if (il < 0.3) continue;
    const k = ((q < 0 ? -s : s) - q) / il, t = th + a * k / r; P[i * 3] = r * Math.cos(t); P[i * 3 + 1] = r * Math.sin(t); P[i * 3 + 2] = z + b * k; D[i] = q < 0 ? -s : s; }
  const n = P.length / 3, zen = v.isor ? -1 : 1, g = v.gylis, U = N && [], sava = [];
  for (let i = 0; i < n; i++) { const q = d(i), x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], r = Math.hypot(x, y); if (N) { const il = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1; for (let k = 0; k < 3; k++) N[i * 3 + k] /= il; const a = posukis(v, Math.atan2(y, x)); U.push(a * v.zen * v.r / v.m / v.R.w + 0.5, 0.5 + z * v.zv / v.m / v.R.h); sava.push(q > -90 && Math.abs(a) < 2.9); } if (q <= -s) continue; const f = svelnus(q, s);
    const k = (r + zen * g * f) / r; P[i * 3] = x * k; P[i * 3 + 1] = y * k; }
  if (N) { const A = [], B = []; for (let i = 0; i < I.length; i += 3) (sava[I[i]] && sava[I[i + 1]] && sava[I[i + 2]] ? A : B).push(I[i], I[i + 1], I[i + 2]); I = A.concat(B); T.riba = A.length; } // ekrane paveikslėlis dedamas tik užrašo pusei
  T.I = I; T.U = U; return T;
}
