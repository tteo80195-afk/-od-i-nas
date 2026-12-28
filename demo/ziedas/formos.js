// Akmens formos: apvadas iš viršaus, briaunos ir kojelių vietos. Vienetas – pusė akmens dydžio; x eina skersai piršto, z – išilgai.
const L = Math.PI / 180, lankas = (cx, cz, r, nuo, iki, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (nuo + (iki - nuo) * i / n) * L; return [cx + r * Math.cos(a), cz + r * Math.sin(a)]; });
const elipse = (sx, sz) => lankas(0, 0, 1, 0, 352.5, 47).map(([x, z]) => [x * sx, z * sz]), kampuotas = (x, z, k) => [[x, -z + k], [x, z - k], [x - k, z], [-x + k, z], [-x, z - k], [-x, -z + k], [-x + k, -z], [x - k, -z]];
// Smaili forma: du lankai, susieinantys taške. w – pusė pločio, g – atstumas iki smaigalio
const smailus = (w, g) => { const r = (g * g + w * w) / 2 / w; return [r, Math.asin(g / r) / L]; };
const [MR, MA] = smailus(0.64, 1.3), KW = 0.76, KZ = 1.14 - KW, [KR, KA] = smailus(KW, 1.14 + KZ);
export const APVADAI = {
  apvalus: elipse(1, 1), ovalus: elipse(0.78, 1.12),
  princese: [[0.88, -0.88], [0.88, 0.88], [-0.88, 0.88], [-0.88, -0.88]], smaragdinis: kampuotas(0.76, 1.06, 0.24),
  kriause: [...lankas(KW - KR, KZ, KR, -KA, 0, 12), ...lankas(0, KZ, KW, 0, 180, 24).slice(1, -1), ...lankas(KR - KW, KZ, KR, 180, 180 + KA, 12).slice(0, -1)],
  markize: [...lankas(0.64 - MR, 0, MR, -MA, MA, 22), ...lankas(MR - 0.64, 0, MR, 180 - MA, 180 + MA, 22).slice(1, -1)],
};
export const atrama = (forma, a) => Math.max(...APVADAI[forma].map(([x, z]) => x * Math.cos(a * L) + z * Math.sin(a * L)));
export const matmenys = (forma, d) => [0, 90].map(a => atrama(forma, a) * d);

// Briaunos: [azimutas°, nuolydis°, atstumas nuo ašies, aukštis, ar apačia]; plokštuma eina per tą tašką
const tan = v => Math.atan(v) / L;
function smailiosBriaunos(forma, pagr, smaigaliai) { // pagr – pagrindinių briaunų kampai iš eilės ratu, smaigalyje briauna eina tik per tašką
  const s = [['stalas', 0.32]], g = 0.025, st = 0.56, n = pagr.length, H = a => atrama(forma, a), virs = 0.32 - g;
  pagr.forEach((a, i) => {
    const b = pagr[(i + 1) % n] + (i === n - 1 ? 360 : 0), m = (a + b) / 2, sm = smaigaliai.includes(a), h = H(a), hb = H(b), d = (b - a) * L; if (!sm) s.push([a, 90, h, 0]);
    s.push([a, tan(virs / h / (1 - st)), h, g], [a, tan((0.86 - g) / h), h, -g, 1]);
    const k = (Math.cos((m - a) * L) * h * st * 1 + Math.sin((m - a) * L) * (hb * st - h * st * Math.cos(d)) / Math.sin(d)); s.push([m, 19, k, 0.32]); // žvaigždės briauna prie stalo kampo
    const c = sm ? b - 0.32 * (b - a) : smaigaliai.includes(pagr[(i + 1) % n]) ? a + 0.32 * (b - a) : m, hc = H(c); s.push([c, 90, hc, 0], [c, tan(virs / hc / (1 - st) * 1.24), hc, g], [c, tan((0.86 - g) / hc * 1.07), hc, -g, 1]);
  }); return s;
}
export function briaunos(forma) {
  const s = [];
  if (forma === 'apvalus' || forma === 'ovalus') {
    s.push(['stalas', 0.335]); for (let i = 0; i < 16; i++) { const a = (i + 0.5) * 22.5; s.push([a, 90, 1, 0], [a, 41, 1, 0.025], [a, 42.3, 1, -0.025, 1]); }
    for (let i = 0; i < 8; i++) s.push([i * 45, 34.5, 1.0, 0.03], [i * 45 + 22.5, 21, 0.6, 0.335], [i * 45, 40.8, 1.0, -0.03, 1]);
  } else if (forma === 'princese') {
    const r = 0.88, g = 0.03; s.push(['stalas', 0.25]);
    for (let i = 0; i < 4; i++) { const a = i * 90; s.push([a, 90, r, 0], [a, 41, r, g], [a, 25, 0.72, 0.185]); for (const z of [-1, 1]) { s.push([a + z * 24, 33, r * (Math.cos(24 * L) + Math.sin(24 * L)), g]); for (const [k, gylis] of [[0.01, 1.28], [11, 1.13], [22, 1.0], [33, 0.9]]) if (k > 1 || z > 0) { const R = r * (Math.cos(k * L) + Math.sin(k * L)); s.push([a + z * k, tan((gylis - g) / R), R, -g, 1]); } } }
  } else if (forma === 'smaragdinis') {
    s.push(['stalas', 0.3]); const virsus = [[0, 0.03, 52], [0.09, 0.145, 40], [0.2, 0.237, 25]], apacia = [[0, -0.03, 58], [0.16, -0.286, 47], [0.36, -0.5, 36]];
    for (const a of [0, 90, 180, 270, 45, 135, 225, 315]) { const h = atrama(forma, a); s.push([a, 90, h, 0]); for (const [i, y, n] of virsus) s.push([a, n, h - i, y]); for (const [i, y, n] of apacia) s.push([a, n, h - i, y, 1]); }
  } else if (forma === 'kriause') s.push(...smailiosBriaunos(forma, [-90, -KA + 14, 6, 48, 90, 132, 174, 180 + KA - 14], [-90]));
  else s.push(...smailiosBriaunos(forma, [-90, -36, -12, 12, 36, 90, 144, 168, 192, 216], [-90, 90]));
  return s;
}

// Kojelės: vieta ant apvado, kryptis į išorę ir ar tai kampinis (V formos) laikiklis smailiam kampui apsaugoti
const taskas = (forma, a) => { const c = Math.cos(a * L), z = Math.sin(a * L); return APVADAI[forma].reduce((g, p) => p[0] * c + p[1] * z > g[0] * c + g[1] * z + 1e-9 ? p : g); };
export function kojeliuVietos(forma, kiek) {
  if (forma === 'apvalus' || forma === 'ovalus') return Array.from({ length: kiek }, (_, i) => { const a = (i + 0.5) / kiek * Math.PI * 2, [sx, sz] = matmenys(forma, 1), x = Math.cos(a) * sx, z = Math.sin(a) * sz, d = Math.hypot(x / sx / sx, z / sz / sz); return { x, z, nx: x / sx / sx / d, nz: z / sz / sz / d }; });
  const k = { princese: [[45, 1], [135, 1], [225, 1], [315, 1]], smaragdinis: [[45], [135], [225], [315]], kriause: [[-90, 1], [-8], [188], [52], [128]], markize: [[90, 1], [-90, 1], [24], [-24], [156], [204]] }[forma];
  return k.map(([a, v]) => { const c = Math.cos(a * L), s = Math.sin(a * L); if (forma === 'smaragdinis') { const h = atrama(forma, a), m = [Math.sign(c) * (0.76 - 0.12), Math.sign(s) * (1.06 - 0.12)]; return { x: m[0], z: m[1], nx: c, nz: s, h }; } const [x, z] = taskas(forma, a); return { x, z, nx: c, nz: s, v: !!v }; });
}
export const kojeliuKiekis = { apvalus: [4, 6], ovalus: [4, 6], princese: [4], smaragdinis: [4], kriause: [5], markize: [6] };
// Mažas formos piešinėlis mygtukui
export const kontura = forma => { const p = APVADAI[forma]; return `M${p.map(([x, z]) => (x * 7).toFixed(1) + ' ' + (z * 7).toFixed(1)).join('L')}Z`; };
