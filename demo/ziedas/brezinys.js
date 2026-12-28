// Brėžinys meistrui: A4 lapas SVG formatu, visi matai milimetrais, apatinis apskritimas – tikro dydžio.
import { t } from '../../js/kalba.js';
import { skaicius } from '../../js/ui.js';

const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])), n = v => v.toFixed(2);
function gaubtas(ts) { ts = [...ts].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const p = L => { const s = []; for (const q of L) { while (s.length > 1 && (s.at(-1)[0] - s.at(-2)[0]) * (q[1] - s.at(-2)[1]) - (s.at(-1)[1] - s.at(-2)[1]) * (q[0] - s.at(-2)[0]) <= 0) s.pop(); s.push(q); } s.pop(); return s; }; return [...p(ts), ...p(ts.reverse())]; }
export function brezinys(p, { akmuo, kojeles, eilutes }) {
  const rv = p.dydis / Math.PI / 2, st = p.profilis === 'susuktas' ? Math.min(p.storis, p.plotis) : p.storis, R = rv + st * (p.profilis === 'susuktas' ? 1.18 : 1), M = 3, el = [], sp = '#1d2b2b', st0 = `fill="none" stroke="${sp}" stroke-width=".35"`, C1 = [62, 96], C2 = [152, 96];
  const dgl = (ts, kita = st0) => el.push(`<polygon points="${ts.map(q => q.map(n).join(',')).join(' ')}" ${kita}/>`), tek = (x, y, s, d = 3.6, k = '') => el.push(`<text x="${n(x)}" y="${n(y)}" font-size="${d}" ${k}>${esc(s)}</text>`), lin = (a, b, c, d, k = 'stroke-width=".2"') => el.push(`<line x1="${n(a)}" y1="${n(b)}" x2="${n(c)}" y2="${n(d)}" stroke="${sp}" ${k}/>`);
  const mat = (x1, y1, x2, y2, s) => { lin(x1, y1, x2, y2); const g = y1 === y2; for (const [x, y] of [[x1, y1], [x2, y2]]) lin(x - (g ? 0.8 : 1.4), y + (g ? 1.4 : 0.8), x + (g ? 0.8 : 1.4), y - (g ? 1.4 : 0.8), 'stroke-width=".35"'); if (g) tek((x1 + x2) / 2, y1 - 1.6, s, 3.6, 'text-anchor="middle"'); else tek(x1 + 1.8, (y1 + y2) / 2 + 1.2, s); };
  tek(20, 24, t('Žiedo brėžinys'), 7, 'font-weight="600"'); tek(20, 31, t('Vaizdai padidinti 3 kartus, matmenys milimetrais'), 3.8);
  // Iš priekio
  tek(C1[0], 45, t('Iš priekio'), 4, 'text-anchor="middle"'); el.push(`<circle cx="${C1[0]}" cy="${C1[1]}" r="${n(rv * M)}" ${st0}/><circle cx="${C1[0]}" cy="${C1[1]}" r="${n(R * M)}" ${st0}/>`);
  mat(C1[0] - rv * M, C1[1], C1[0] + rv * M, C1[1], skaicius(rv * 2, 2)); lin(C1[0] - rv * M, C1[1] + 0, C1[0] - rv * M, C1[1]); mat(C1[0], C1[1] + rv * M, C1[0], C1[1] + R * M, ''); tek(C1[0] + 2, C1[1] + R * M + 5, t('storis') + ' ' + skaicius(st, 1));
  // Iš šono: juostos plotis pagal aukštį
  tek(C2[0], 45, t('Iš šono'), 4, 'text-anchor="middle"'); const pus = th => (p.profilis === 'susuktas' ? st * 0.62 : p.plotis / 2 * (1 - p.siaurejimas / 100 * (1 - (1 + Math.sin(th)) / 2))), kr = Array.from({ length: 41 }, (_, i) => { const th = -Math.PI / 2 + Math.PI * i / 40; return [pus(th), R * Math.sin(th)]; });
  dgl([...kr.map(([w, y]) => [C2[0] + w * M, C2[1] - y * M]), ...kr.reverse().map(([w, y]) => [C2[0] - w * M, C2[1] - y * M])]); const yb = C2[1] + R * M + 8, wb = pus(-Math.PI / 2) * M; mat(C2[0] - wb, yb, C2[0] + wb, yb, ''); tek(C2[0] + wb + 3, yb + 1.2, skaicius(wb * 2 / M, 1)); if (p.profilis !== 'susuktas') { const w = p.plotis / 2 * M; lin(C2[0] - w, C2[1] - R * M * 0.92, C2[0] - w, C2[1] - R * M * 0.5); lin(C2[0] + w, C2[1] - R * M * 0.92, C2[0] + w, C2[1] - R * M * 0.5); mat(C2[0] - w, C2[1] - R * M * 0.55, C2[0] + w, C2[1] - R * M * 0.55, ''); tek(C2[0] + w + 3, C2[1] - R * M * 0.55 + 1.2, skaicius(p.plotis, 1)); }
  if (akmuo) {
    for (const k of kojeles) { const g = `stroke="#8a7a4c" stroke-linecap="round" stroke-width="${n(k.r * 2 * M)}"`; el.push(`<line x1="${n(C1[0] + k.a.x * M)}" y1="${n(C1[1] - k.a.y * M)}" x2="${n(C1[0] + k.b.x * M)}" y2="${n(C1[1] - k.b.y * M)}" ${g}/><line x1="${n(C2[0] - k.a.z * M)}" y1="${n(C2[1] - k.a.y * M)}" x2="${n(C2[0] - k.b.z * M)}" y2="${n(C2[1] - k.b.y * M)}" ${g}/>`); }
    const dz = `fill="#dbeaf0" fill-opacity=".85" stroke="${sp}" stroke-width=".3"`; dgl(gaubtas(akmuo.map(q => [C1[0] + q[0] * M, C1[1] - q[1] * M])), dz); dgl(gaubtas(akmuo.map(q => [C2[0] - q[2] * M, C2[1] - q[1] * M])), dz);
    const vs = Math.max(...akmuo.map(q => q[1])); mat(C1[0] + R * M + 9, C1[1] - vs * M, C1[0] + R * M + 9, C1[1] + R * M, skaicius(vs + R, 1)); const wx = Math.max(...akmuo.map(q => q[0])), wz = Math.max(...akmuo.map(q => q[2])); tek(C1[0] - R * M - 2, C1[1] - vs * M, t('akmuo') + ` ${skaicius(wx * 2, 1)} × ${skaicius(wz * 2, 1)}`);
  }
  // Tikras dydis ir aprašas
  el.push(`<circle cx="50" cy="215" r="${n(rv)}" ${st0}/>`); tek(50, 215 + rv + 7, t('Tikras dydis: uždėk savo žiedą'), 3.4, 'text-anchor="middle"'); lin(25, 246, 75, 246, 'stroke-width=".35"'); lin(25, 244.5, 25, 247.5); lin(75, 244.5, 75, 247.5); tek(50, 251, t('Šis brūkšnys turi būti 50 mm'), 3.4, 'text-anchor="middle"');
  eilutes.forEach((e, i) => tek(95, 180 + i * 7, e, 3.8)); tek(20, 282, t('Demonstracinis brėžinys, prieš gamybą jį turi patikrinti meistras.'), 3.4);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297" font-family="Commissioner, Arial, sans-serif" fill="${sp}"><rect width="210" height="297" fill="#fff"/>${el.join('')}</svg>`;
}
