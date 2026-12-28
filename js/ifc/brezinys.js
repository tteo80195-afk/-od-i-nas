// Fasado brėžinys (SVG) ir langų bei durų žiniaraštis iš atidaryto pastato. Vienetai brėžinyje – centimetrai, 1 m = 100.
import { skaicius } from '../ui.js';
import { kalba } from '../kalba.js';

const KRYPTYS = { A: [0, 1], B: [1, 0], C: [0, -1], D: [-1, 0] }; // fasado kryptis į lauką: x, z
const sm = x => Math.round(x * 100), R = x => Math.round(x * 100 * 10) / 10;

// Vienodi langai ir durys gauna tą patį ženklą: L1, L2, D1…
export function ziniarastis(M, rez) {
  const g = new Map();
  for (const o of M.angos) {
    const i = rez.info.get(o.id); if (!i || !o.isorine || o.dubliuota || o.stoge || o.sklypo) continue;
    const k = `${o.rusis}|${sm(i.w)}|${sm(i.h)}`, x = g.get(k) ?? { rusis: o.rusis, w: i.w, h: i.h, n: 0, fas: {}, id: [] }, f = (o.fasSiena ?? o.siena)?.fasadas; x.n++; if (f) x.fas[f] = (x.fas[f] ?? 0) + 1; x.id.push(o.id); g.set(k, x);
  }
  const nr = { langas: 0, durys: 0 }, s = [...g.values()].sort((a, b) => (a.rusis === 'durys') - (b.rusis === 'durys') || b.n - a.n || b.w * b.h - a.w * a.h);
  for (const x of s) x.zenklas = (x.rusis === 'durys' ? 'D' : kalba === 'en' ? 'W' : 'L') + ++nr[x.rusis]; return s;
}

// Aukštų lygiai. Imami faile įrašyti lygiai, jei jie su bent puse aukštų sutampa su sienų apačia; kitaip – pati sienų apačia.
const VNT = [1, 0.001, 0.01, 0.3048, 0.0254];
export function aukstuLygiai(M, rez) {
  const r = []; for (const a of M.aukstai) { // sienų apačia, nuo kurios prasideda daugiausia sienų ilgio
    if (!a.id) continue; const sv = new Map(); for (const s of M.sienos) if (s.aukstas === a.id) { const v = s.rib.min.y, k = Math.round(v * 20), x = sv.get(k) ?? { g: 0, v: 0 }, g = s.u1 - s.u0; x.g += g; x.v += v * g; sv.set(k, x); }
    const did = [...sv.values()].sort((p, q) => q.g - p.g)[0]; if (did?.g > 0) r.push({ id: a.id, vardas: a.vardas, irasytas: a.irasytas, y: did.v / did.g });
  }
  if (!r.length) return r; let ger = null;
  for (const m of VNT) for (const b of r) { const p = b.y - b.irasytas * m, n = r.filter(a => Math.abs(a.y - a.irasytas * m - p) < 0.06).length; if (n > (ger?.n ?? 0)) ger = { n, m, p }; }
  const isFailo = ger.n * 2 >= r.length && new Set(r.map(a => a.irasytas)).size === r.length, nul = r.reduce((p, q) => Math.abs(q.irasytas) < Math.abs(p.irasytas) ? q : p);
  if (isFailo) for (const a of r) a.y = ger.p + a.irasytas * ger.m; const y0 = nul.y; // pakėlus pastatą, aukščiau pjūvio esantys lygiai pakyla kartu
  for (const a of r) { const k = y => y > M.py.vieta ? y + rez.pakelta : y; a.lygis = k(a.y) - k(y0); a.y = k(a.y); a.isFailo = isFailo; } return r.sort((p, q) => p.y - q.y);
}
export const lygioTekstas = v => (Math.abs(v) < 0.005 ? '±' : v > 0 ? '+' : '−') + skaicius(Math.abs(v), 2);

export function fasadoBrezinys(M, rez, f, pavadinimas) {
  const [nx, nz] = KRYPTYS[f], ux = nz, uz = -nx, sar = [], zenklai = new Map(); for (const z of ziniarastis(M, rez)) for (const id of z.id) zenklai.set(id, z.zenklas);
  const pro = (s, u, d) => u * (s.u.x * ux + s.u.z * uz) + d * (s.n.x * ux + s.n.z * uz), gyl = (s, u, d) => u * (s.u.x * nx + s.u.z * nz) + d * (s.n.x * nx + s.n.z * nz);
  const kel = p => 'M' + p.map(([x, y]) => `${R(x)} ${R(-y)}`).join('L') + 'Z', dydis = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 }, sienu = {}, imti = p => { for (const [x, y] of p) { dydis.x0 = Math.min(dydis.x0, x); dydis.x1 = Math.max(dydis.x1, x); dydis.y0 = Math.min(dydis.y0, y); dydis.y1 = Math.max(dydis.y1, y); } };
  const trik = (e, riba, dal, kl) => e.dalys.forEach((d, k) => { const p = rez.formos.get(e)[k]; for (let i = 0; i < d.idx.length; i += 3) { const [a, b, c] = [0, 1, 2].map(j => { const q = d.idx[i + j] * 3; return [p[q] * ux + p[q + 2] * uz, p[q + 1], p[q] * nx + p[q + 2] * nz]; }), pl = ((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2; if (pl > riba) dal.push({ gylis: kl === 'stogas' ? Math.max(a[2], b[2], c[2]) : (a[2] + b[2] + c[2]) / 3, pl, kl, d: kel([a, b, c]), t: [a, b, c] }); } });
  const ang = [];
  for (const s of M.sienos) { // tik šio fasado sienos
    if (!s.isorine || s.fasadas !== f) continue; const i = rez.info.get(s.id);
    if (!s.plokscia) { const d = []; trik(s, 1e-5, d, 'siena'); for (const x of d) imti(x.t); sar.push(...d); continue; }
    const p = i.kont.map(q => [pro(s, q.x, i.d1), q.y]); imti(p); sar.push({ gylis: gyl(s, (i.kont[0].x + i.kont.at(-1).x) / 2, i.d1), kl: 'siena linija', d: kel(p), pl: 1e9 });
  }
  if (!sar.length) return null;
  for (const s of M.stiklai) if (s.isorine && s.fasadas === f) { const d = []; trik(s, 1e-5, d, 'stiklas'); for (const x of d) imti(x.t); sar.push(...d); }
  for (const o of M.angos) {
    const s = o.fasSiena ?? o.siena, i = rez.info.get(o.id); if (!s || !i || !o.isorine || o.dubliuota || o.stoge || s.fasadas !== f) continue; let u0, u1, v0, v1; const d1 = rez.info.get(s.id).d1 ?? s.d1;
    if (o.siena === s && i.u0 != null) ({ u0, u1, v0, v1 } = i); else { u0 = v0 = 1e9; u1 = v1 = -1e9; for (const p of rez.formos.get(o)) for (let j = 0; j < p.length; j += 3) { const u = p[j] * s.u.x + p[j + 2] * s.u.z; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, p[j + 1]); v1 = Math.max(v1, p[j + 1]); } }
    const x = [pro(s, u0, d1), pro(s, u1, d1)].sort((a, b) => a - b), b = { x0: x[0], x1: x[1], y0: v0, y1: v1, rusis: o.rusis, zenklas: zenklai.get(o.id) }; ang.push(b); imti([[b.x0, b.y0], [b.x1, b.y1]]);
    sar.push({ gylis: gyl(s, (u0 + u1) / 2, d1) + 0.01, kl: o.rusis, d: kel([[b.x0, v0], [b.x1, v0], [b.x1, v1], [b.x0, v1]]), pl: 1e9, ang: b });
  }
  Object.assign(sienu, dydis); // ilgis matuojamas pagal sienas, o ne pagal stogo kraštą
  const st = []; for (const e of M.el) if (e.rusis === 'stogas') trik(e, 0.0005, st, 'stogas'); st.sort((a, b) => b.pl - a.pl); for (const x of st.slice(0, 6000)) { imti(x.t); sar.push(x); }
  sar.sort((a, b) => a.gylis - b.gylis);
  // Gretimi vienodi trikampiai sujungiami į vieną kelią, kad failas būtų mažesnis
  const keliai = []; for (const x of sar) { const g = keliai.at(-1); if (g && g.kl === x.kl && !x.kl.includes('linija') && !x.ang) g.d += x.d; else keliai.push({ kl: x.kl, d: x.d, ang: x.ang }); }
  const { x0, x1, y0, y1 } = dydis, W = x1 - x0, H = y1 - y0, S = Math.max(W, H * 1.4), tx = Math.max(16, S * 100 / 58), kr = tx * 2.6, m = v => skaicius(v, 2);
  const L = (a, b, c, d, kl = 'mat') => `<path class="${kl}" d="M${R(a)} ${R(b)}L${R(c)} ${R(d)}"/>`, br = tx * 0.28 / 100, tt = tx / 100;
  const hor = (xs, y) => { let r = L(xs[0], y, xs.at(-1), y); for (const x of xs) r += L(x - br, y + br, x + br, y - br, 'bruk') + L(x, y - tt * 0.5, x, y + tt * 0.3); for (let i = 1; i < xs.length; i++) { const p = xs[i] - xs[i - 1], s = m(p); if (p * 100 > s.length * tx * 0.5) r += `<text x="${R((xs[i] + xs[i - 1]) / 2)}" y="${R(y - tt * 0.35)}" text-anchor="middle">${s}</text>`; } return r; };
  const ver = (ys, x) => { let r = L(x, -ys[0], x, -ys.at(-1)); for (const y of ys) r += L(x - br, -y + br, x + br, -y - br, 'bruk'); for (let i = 1; i < ys.length; i++) { const p = ys[i] - ys[i - 1]; if (p * 100 > tx * 2.4) r += `<text transform="translate(${R(x - tt * 0.35)} ${R(-(ys[i] + ys[i - 1]) / 2)}) rotate(-90)" text-anchor="middle">${m(p)}</text>`; } return r; };
  // Matmenų grandinės: apatinio aukšto angos ir visas ilgis; angų lygiai ir visas aukštis
  const zem = ang.filter(a => a.y0 < y0 + 2.2).sort((a, b) => a.x0 - b.x0), xs = [sienu.x0]; for (const a of zem) for (const v of [a.x0, a.x1]) if (v > xs.at(-1) + 0.03) xs.push(v); if (sienu.x1 > xs.at(-1) + 0.03) xs.push(sienu.x1);
  const ys = [y0]; for (const v of [...new Set(ang.flatMap(a => [a.y0, a.y1]).map(v => Math.round(v * 20) / 20))].sort((a, b) => a - b)) if (v > ys.at(-1) + 0.1 && v < y1 - 0.1) ys.push(v); ys.push(y1);
  const apa = -y0, su = zem.length > 0 && xs.length <= 30, suY = ang.length > 0 && ys.length <= 12;
  const mat = (su ? hor(xs, apa + tt * 1.9) : '') + hor([sienu.x0, sienu.x1], apa + tt * (su ? 3.7 : 1.9)) + (suY ? ver(ys, x0 - tt * 0.9) : '') + ver([y0, y1], x0 - tt * (suY ? 2.6 : 0.9));
  const zn = a => { // ženklas piešiamas kartu su anga, todėl priekinė siena uždengia ir jį
    if (!a) return ''; const d = Math.min(tx, (a.x1 - a.x0) * 100 / 1.7, (a.y1 - a.y0) * 100 * 0.8); return a.zenklas ? `<text class="zn" font-size="${R(d / 100)}" x="${R((a.x0 + a.x1) / 2)}" y="${R(-(a.y0 + a.y1) / 2 + d / 280)}" text-anchor="middle">${a.zenklas}</text>` : ''; };
  // Aukštų lygiai dešinėje; per arti vienas kito esantys praleidžiami, bet ±0,00 lieka visada
  const lyg = []; for (const a of aukstuLygiai(M, rez).sort((p, q) => (q.lygis === 0) - (p.lygis === 0))) if (a.y > y0 - 0.3 && a.y < y1 - 0.3 && lyg.every(b => Math.abs(a.y - b.y) * 100 > tx * 2.3)) lyg.push({ ...a, pav: a.vardas.length > 20 ? a.vardas.slice(0, 19) + '…' : a.vardas, v: lygioTekstas(a.lygis) });
  const sv = t => String(t).replace(/[<&]/g, c => c === '<' ? '&lt;' : '&amp;'), desP = lyg.length ? tx * (1.6 + 0.56 * Math.max(...lyg.map(a => Math.max(a.pav.length * 0.85, a.v.length)))) : tx;
  const lygS = lyg.map(a => { const x = x1 + tt * 0.9, y = -a.y, d = tt * 0.32; return L(x - d * 1.6, y, x + tt * 3.6, y) + `<path class="lyg" d="M${R(x)} ${R(y)}l${R(-d)} ${R(-d * 1.4)}h${R(2 * d)}Z"/><text x="${R(x + d * 1.9)}" y="${R(y - tt * 0.25)}">${a.v}</text><text x="${R(x + d * 1.9)}" y="${R(y + tt * 0.85)}" font-size="${R(tx * 0.85 / 100)}">${sv(a.pav)}</text>`; }).join('');
  const vb = [R(x0) - kr * 1.45, R(-y1) - tx * 2.6, W * 100 + kr * 1.45 + desP, H * 100 + tx * (su ? 7.2 : 5.4)].map(v => Math.round(v)), pav = String(pavadinimas).replace(/[<&]/g, c => c === '<' ? '&lt;' : '&amp;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" role="img" aria-label="${pav.replaceAll('"', '&quot;')}" font-family="Commissioner,Arial,sans-serif" font-size="${R(tx / 100)}"><style>text{fill:#1d2b2b}.siena,.stogas,.stiklas,.langas,.durys{stroke-linejoin:round}.siena{fill:#efe6d6;stroke:#efe6d6;stroke-width:.6}.linija{stroke:#4c5b58;stroke-width:${R(tx / 1000)}}.stogas{fill:#b98a72;stroke:#b98a72;stroke-width:.8}.stiklas{fill:#9cc3cf;stroke:#9cc3cf;stroke-width:.6}.langas{fill:#cfe3ea;stroke:#1d2b2b;stroke-width:${R(tx / 900)}}.durys{fill:#c9a184;stroke:#1d2b2b;stroke-width:${R(tx / 900)}}.mat{stroke:#7a8986;stroke-width:${R(tx / 1300)};fill:none}.bruk{stroke:#1d2b2b;stroke-width:${R(tx / 650)}}.lyg{fill:#1d2b2b}.zn{font-weight:650}.pav{font-weight:650}</style><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="#fff"/><text class="pav" x="${R(x0)}" y="${vb[1] + tx * 1.3}">${pav}</text>${keliai.map(k => `<path class="${k.kl}" d="${k.d}"/>${zn(k.ang)}`).join('')}${L(x0 - tt, apa, x1 + tt * 0.8, apa, 'bruk')}${mat}${lygS}</svg>`;
  return { svg, ilgis: sienu.x1 - sienu.x0, aukstis: H, angu: ang.length };
}
