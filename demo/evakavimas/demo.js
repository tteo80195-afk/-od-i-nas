// Sužeistųjų evakavimo planuotojas: išgalvotas žemėlapis, 10 sužeistųjų, 3 transporto priemonės.
import { h, pakeisti, slankiklis, maziauJudesio } from '../../js/ui.js';

const MZ = [[500, 735], [500, 565], [245, 540], [765, 555], [480, 365], [190, 335], [810, 335], [495, 175], [235, 125], [775, 120], [95, 660], [905, 700], [650, 250], [335, 670]];
// k – kelias, l – lauko kelias, t – takas
const KEL = [[0, 1, 'k'], [1, 2, 'k'], [1, 3, 'k'], [1, 4, 'k'], [3, 6, 'k'], [4, 5, 'k'], [4, 6, 'k'], [4, 7, 'k'], [7, 9, 'k'], [5, 8, 'k'], [7, 8, 'l'], [2, 10, 'l'], [3, 11, 'k'], [0, 11, 'l'], [6, 9, 'l'], [7, 12, 'l'], [12, 6, 't'], [0, 13, 't'], [13, 2, 't']];
const SKUBA = { r: ['Skubus', 35, '#b9372b'], g: ['Vidutinis', 60, '#c98a14'], z: ['Lengvas', 90, '#2f7d50'] };
const ZM = [[8, 'r', -34, -8], [6, 'r', 40, 0], [13, 'r', 0, 40], [2, 'g', -10, -40], [5, 'g', -42, 0], [9, 'g', 40, -8], [11, 'g', 6, -42], [10, 'z', -6, 42], [7, 'z', -6, -42], [12, 'z', 34, -26]].map(([m, s, dx, dy], i) => ({ i, m, s, x: MZ[m][0] + dx, y: MZ[m][1] + dy }));
const TR = [
  { id: 0, vardas: 'Greitoji', kam: 'Greitoji', vietos: 2, gr: { k: 90 }, sp: '#245a50', apie: '2 vietos, tik keliais' },
  { id: 1, vardas: 'Visureigis', kam: 'Visureigis', vietos: 3, gr: { k: 62, l: 46 }, sp: '#3f5f9e', apie: '3 vietos, ir lauko keliais' },
  { id: 2, vardas: 'Keturratis', kam: 'Keturratis', vietos: 1, gr: { k: 70, l: 58, t: 48 }, sp: '#8a4f86', apie: '1 vieta, pravažiuoja takais' },
];
const PAIMTI = 2, PERDUOTI = 3;
// Visur ekrane rodoma pradėta minutė (35,4 yra 36), todėl vėlavimas skaičiuojamas pagal tą patį skaičių, kurį mato žmogus
const minutes = v => Math.ceil(v - 1e-6);
// Trumpiausi keliai kiekvienai priemonei; uždaryti keliai praleidžiami
let ATST; const uzdaryti = new Set();
const perskaiciuotiKelius = () => { ATST = TR.map(t => MZ.map((_, nuo) => {
  const d = MZ.map(() => Infinity), is = [], liko = new Set(MZ.keys()); d[nuo] = 0;
  while (liko.size) { const a = [...liko].reduce((x, y) => d[y] < d[x] ? y : x); liko.delete(a); if (d[a] === Infinity) break; for (const [nr, [p, q, r]] of KEL.entries()) { if (uzdaryti.has(nr)) continue; const b = p === a ? q : q === a ? p : -1; if (b < 0 || !t.gr[r]) continue; const n = d[a] + Math.hypot(MZ[a][0] - MZ[b][0], MZ[a][1] - MZ[b][1]) / t.gr[r]; if (n < d[b]) { d[b] = n; is[b] = a; } } }
  return { d, kelias: k => { const r = [k]; while (r[0] !== nuo) r.unshift(is[r[0]]); return r; } };
})); };
perskaiciuotiKelius();
const pasiekia = (t, z) => ATST[t][0].d[ZM[z].m] < Infinity;

// Planas – trys eilės. Grąžina laikus ir judėjimo atkarpas.
function skaiciuoti(planas) {
  const atv = Array(10).fill(null), paimta = Array(10).fill(null), judesiai = [];
  planas.forEach((eile, t) => {
    let l = 0, vt = 0; const jud = [], vaz = (a, b) => { const k = ATST[t][a].kelias(b); for (let i = 1; i < k.length; i++) { const dt = ATST[t][k[i - 1]].d[k[i]]; jud.push({ nuo: l, iki: l + dt, a: MZ[k[i - 1]], b: MZ[k[i]] }); l += dt; } };
    for (let i = 0; i < eile.length; i += TR[t].vietos) {
      const grupe = eile.slice(i, i + TR[t].vietos); vt = 0;
      for (const z of grupe) { vaz(vt, ZM[z].m); vt = ZM[z].m; jud.push({ nuo: l, iki: l + PAIMTI, a: MZ[vt], b: MZ[vt] }); l += PAIMTI; paimta[z] = l; }
      vaz(vt, 0); for (const z of grupe) atv[z] = l; jud.push({ nuo: l, iki: l + PERDUOTI, a: MZ[0], b: MZ[0] }); l += PERDUOTI;
    }
    judesiai.push(jud);
  });
  return { atv, paimta, judesiai, pabaiga: Math.max(1, ...atv.map(a => a ?? 0)), veluoja: ZM.filter(z => atv[z.i] != null && minutes(atv[z.i]) > SKUBA[z.s][1]).length, vidurkis: (a => a.length ? a.reduce((s, z) => s + atv[z.i], 0) / a.length : null)(ZM.filter(z => z.s === 'r' && atv[z.i] != null)) };
}
const SV = { r: 6, g: 2, z: 0.6 };
// Plano įvertis be animacijos duomenų: [neprivežti, vėluojantys, laikų kaina]. Mažiau – geriau, svarbiausia pirma
function ivertis(p) {
  let vel = 0, k = 0, pab = 0, n = 0;
  for (let t = 0; t < 3; t++) { let l = 0; const e = p[t], v = TR[t].vietos; for (let i = 0; i < e.length; i += v) {
    let vt = 0; const g = Math.min(e.length, i + v); for (let j = i; j < g; j++) { const m = ZM[e[j]].m; l += ATST[t][vt].d[m] + PAIMTI; vt = m; } l += ATST[t][vt].d[0];
    for (let j = i; j < g; j++) { const s = ZM[e[j]].s, r = SKUBA[s][1]; n++; k += l * SV[s] * 0.2; if (minutes(l) > r) { vel++; k += (l - r) * SV[s] * 4; } } pab = Math.max(pab, l); l += PERDUOTI;
  } }
  return [10 - n, vel, k + pab, minutes(pab)];
}
const geresnis = (a, b) => (a[0] - b[0] || a[1] - b[1] || a[2] - b[2]) < -1e-9;
// Atkaitinimas: iš pradžių leidžiama ir pabloginti, vėliau vis rečiau. Pradedama ir nuo dabartinio plano, todėl pasiūlymas niekada nebūna už jį blogesnis:
// jei vėluojančių tiek pat, ir paskutinis atvyksta ne vėliau
function siulyti(esamas, sekla = 5) {
  const rnd = () => (sekla = sekla * 16807 % 2147483647) / 2147483647, sv = (r, w) => r[0] * 3000 + r[1] * w + r[2], gali = ZM.map(z => TR.filter(t => pasiekia(t.id, z.i)).map(t => t.id));
  let ger = esamas.map(e => [...e]), gk = ivertis(ger); const pr = gk, tinka = c => geresnis(c, gk) && (c[0] < pr[0] || c[1] < pr[1] || c[3] <= pr[3]);
  for (let k = 0; k < 28; k++) { const w = [60, 700][k >> 1 & 1]; // vienuose bandymuose svarbiau laikas, kituose – vėluojančių skaičius
    let p = k % 7 ? [[], [], []] : esamas.map(e => [...e]); const yra = new Set(p.flat());
    for (const z of [...ZM].sort((a, b) => SKUBA[a.s][1] - SKUBA[b.s][1])) if (!yra.has(z.i) && gali[z.i].length) p[gali[z.i][Math.floor(rnd() * gali[z.i].length)]].push(z.i);
    if (!p.flat().length) break; let c = ivertis(p); if (tinka(c)) { gk = c; ger = p; }
    for (let n = 0, T = k % 2 ? 600 : 80; n < 9000; n++, T *= 0.9991) {
      const q = p.map(e => [...e]), z = Math.floor(rnd() * 10), a = q.findIndex(e => e.includes(z)); if (a < 0) continue; const i = q[a].indexOf(z);
      if (rnd() < 0.4) { const y = Math.floor(rnd() * 10), b = q.findIndex(e => e.includes(y)); if (b < 0 || y === z || !gali[z].includes(b) || !gali[y].includes(a)) continue; const j = q[b].indexOf(y); q[a][i] = y; q[b][j] = z; }
      else { q[a].splice(i, 1); const t = gali[z][Math.floor(rnd() * gali[z].length)]; q[t].splice(Math.floor(rnd() * (q[t].length + 1)), 0, z); }
      const d = ivertis(q), sk = sv(d, w) - sv(c, w); if (sk <= 0 || rnd() < Math.exp(-sk / T)) { p = q; c = d; if (tinka(c)) { gk = c; ger = p; } }
    }
  }
  return ger;
}

const S = (z, sav, ...v) => { const e = document.createElementNS('http://www.w3.org/2000/svg', z); for (const [k, x] of Object.entries(sav || {})) k.startsWith('on') ? e.addEventListener(k.slice(2), x) : e.setAttribute(k, x); e.append(...v); return e; };

// Transporto priemonės iš viršaus, priekis į dešinę
const masinosPiesinys = t => {
  const d = (x, y, w, a, f, rx = 4, k = {}) => S('rect', { x, y, width: w, height: a, rx, fill: f, ...k }), ratai = (x, y) => [[-x, -y], [x, -y], [-x, y], [x, y]].map(([a, b]) => d(a - 7, b - 4, 14, 8, '#23292b', 2));
  if (t.id === 0) return [...ratai(20, 19), d(-36, -19, 72, 38, '#fbfbf7', 8, { stroke: t.sp, 'stroke-width': 4 }), d(18, -14, 10, 28, '#6d8c99', 3), d(-30, -14, 40, 28, '#eef1ec', 4), S('path', { d: 'M-14 -10h8v6h6v8h-6v6h-8v-6h-6v-8h6z', fill: t.sp }), d(12, -13, 5, 9, '#4a86c9', 2), d(12, 4, 5, 9, '#4a86c9', 2)];
  if (t.id === 1) return [...ratai(21, 20), d(-34, -19, 68, 38, t.sp, 8, { stroke: '#fff', 'stroke-width': 3 }), d(8, -14, 9, 28, '#a9c0cf', 3), d(-27, -14, 30, 28, '#5674b3', 4), d(-22, -9, 8, 18, '#dfe6f3', 2), d(-10, -9, 8, 18, '#dfe6f3', 2)];
  return [...ratai(19, 16), d(-24, -9, 48, 18, t.sp, 6, { stroke: '#fff', 'stroke-width': 3 }), d(4, -17, 6, 34, '#3a2c39', 3), d(-46, -12, 20, 24, '#efe6ee', 3, { stroke: t.sp, 'stroke-width': 3 }), S('circle', { cx: -4, cy: 0, r: 8, fill: '#efe6ee' })];
};
// Kur kelias kerta upę
const TILTAI = [[3, 490, 462, -84], [4, 786, 452, -78]];

export default function (vieta) {
  uzdaryti.clear(); perskaiciuotiKelius();
  let planas = [[], [], []], rez = skaiciuoti(planas), zym = null, laikas = 0, eina = false, kadras = 0, gyvas = true, zinute = null, issaugotas = null;
  const scena = h('div.scena', { style: { background: '#d3dbbf' } }), skyd = h('div.skyd'); vieta.append(h('div.dalys', scena, skyd));
  const miskas = [[330, 235, 74], [385, 275, 52], [640, 420, 40], [60, 200, 70], [90, 440, 60], [905, 480, 62], [930, 225, 60], [650, 650, 58], [700, 690, 44], [160, 780, 60], [400, 60, 46], [620, 60, 50], [-60, 330, 90], [1070, 380, 90], [-70, 640, 80], [1080, 620, 90], [300, -40, 80], [760, -50, 90], [420, 880, 80], [840, 880, 100], [80, -30, 90]];
  const KS = { k: ['#fbf8ee', 14], l: ['#dcc79a', 9], t: ['#8b7c5c', 4] };
  const marsrutai = S('g', { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }), zmones = S('g'), masinos = S('g'), kliutys = S('g'), keliuG = S('g');
  const upe = 'M-150 505 C 100 430, 250 490, 420 465 S 700 420, 860 450 S 1050 420, 1200 440';
  let sekla = 9; const rnd = () => (sekla = sekla * 16807 % 2147483647) / 2147483647;
  const medziai = miskas.flatMap(([x, y, R]) => Array.from({ length: Math.round(R * 0.42) }, () => { const a = rnd() * 6.283, q = Math.sqrt(rnd()) * R * 1.25; return [x + Math.cos(a) * q * 1.15, y + Math.sin(a) * q * 0.9, 11 + rnd() * 9]; })).filter(([x, y]) => KEL.every(([a, b, t]) => { const [p, q] = [MZ[a], MZ[b]], dx = q[0] - p[0], dy = q[1] - p[1], u = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - p[0] - dx * u, y - p[1] - dy * u) > (t === 't' ? 17 : 26); })).sort((a, b) => a[1] - b[1]);
  const laukai = [[560, 480, 180, 62, -7, '#c3cd96'], [570, 580, 160, 90, 4, '#d8cf98'], [270, 340, 150, 86, 3, '#cdd59f'], [600, 210, 140, 110, -8, '#d9d09b'], [60, 500, 130, 100, 6, '#cbd39c'], [830, 580, 170, 80, 5, '#d5cd96'], [330, 600, 130, 50, -6, '#c6d09a'], [260, 170, 150, 60, 8, '#d6ce99'], [820, 170, 130, 100, -5, '#c8d19b']];
  const namai = [[540, 140, 12], [450, 128, -8], [548, 208, 5], [440, 205, 20], [205, 80, 10], [272, 78, -12], [185, 160, 30], [860, 320, 0], [868, 372, 14], [800, 268, -10], [230, 588, 12], [290, 570, -20], [168, 548, 6]];
  const uzr = (t, x, y, k = {}) => S('text', { x, y, 'font-size': 23, fill: '#4b5643', 'font-weight': 560, 'text-anchor': 'middle', 'paint-order': 'stroke', stroke: '#e6ebd8', 'stroke-width': 5, ...k }, t);
  const kelias = (i, extra) => { const [a, b] = KEL[i]; return S('line', { x1: MZ[a][0], y1: MZ[a][1], x2: MZ[b][0], y2: MZ[b][1], 'stroke-linecap': 'round', ...extra }); };
  const svg = S('svg', { viewBox: '0 6 1000 874', preserveAspectRatio: 'xMidYMid meet', style: 'position:absolute;inset:0;width:100%;height:100%;overflow:visible', role: 'group', 'aria-label': 'Žemėlapis su sužeistaisiais' },
    ...laukai.map(([x, y, w, a, k, f]) => S('g', { transform: `rotate(${k} ${x + w / 2} ${y + a / 2})` }, S('rect', { x, y, width: w, height: a, rx: 6, fill: f }), ...Array.from({ length: Math.floor(a / 13) }, (_, i) => S('line', { x1: x + 5, x2: x + w - 5, y1: y + 8 + i * 13, y2: y + 8 + i * 13, stroke: '#6d7a45', opacity: 0.16, 'stroke-width': 2 })))),
    S('path', { d: upe, fill: 'none', stroke: '#b9b48b', 'stroke-width': 42, opacity: 0.6 }), S('path', { d: upe, fill: 'none', stroke: '#7fadbe', 'stroke-width': 34 }), S('path', { d: upe, fill: 'none', stroke: '#9cc3d0', 'stroke-width': 20 }), uzr('upė', 610, 446, { fill: '#33616f', stroke: 'none', 'font-style': 'italic', transform: 'rotate(-6 610 446)' }),
    keliuG, ...TILTAI.map(([, x, y, k]) => S('g', { transform: `translate(${x} ${y}) rotate(${k})` }, S('rect', { x: -27, y: -15, width: 54, height: 30, fill: '#c9b48c', stroke: '#75634a', 'stroke-width': 4 }), S('rect', { x: -29, y: -8, width: 58, height: 16, fill: '#fbf8ee' }))),
    ...medziai.flatMap(([x, y, q], i) => [S('ellipse', { cx: x + 4, cy: y + 5, rx: q, ry: q * 0.86, fill: '#45563a', opacity: 0.22 }), S('circle', { cx: x, cy: y, r: q, fill: ['#7f9c66', '#8eaa73', '#6f8e5c'][i % 3] }), S('circle', { cx: x - q * 0.25, cy: y - q * 0.28, r: q * 0.5, fill: '#fff', opacity: 0.13 })]),
    ...namai.map(([x, y, k], i) => S('g', { transform: `translate(${x} ${y}) rotate(${k})` }, S('rect', { x: -14, y: -9, width: 34, height: 25, fill: '#3d4a36', opacity: 0.25 }), S('rect', { x: -17, y: -12, width: 34, height: 12, fill: i % 3 ? '#b87561' : '#8f7c6a' }), S('rect', { x: -17, y: 0, width: 34, height: 12, fill: i % 3 ? '#9d5f4e' : '#75654f' }))),
    uzr('Kaimas', 590, 172), uzr('Malūnas', 305, 52), uzr('Ferma', 895, 300), uzr('Gyvenvietė', 215, 625),
    marsrutai, kliutys, S('g', { transform: 'translate(500 735)' }, S('rect', { x: -40, y: -30, width: 80, height: 60, rx: 10, fill: '#f8faf9', stroke: '#245a50', 'stroke-width': 4 }), S('path', { d: 'M-7 -20h14v13h13v14h-13v13h-14v-13h-13v-14h13z', fill: '#245a50' })), zmones, masinos);
  KEL.forEach((k, i) => k[2] === 'k' && keliuG.append(kelias(i, { stroke: '#a39c7d', 'stroke-width': 20 }))); KEL.forEach((k, i) => keliuG.append(kelias(i, { stroke: KS[k[2]][0], 'stroke-width': KS[k[2]][1], ...(k[2] === 't' ? { 'stroke-dasharray': '9 9' } : {}) })));
  // Kelią galima uždaryti jį paspaudus
  const KV = { k: 'kelias', l: 'lauko kelias', t: 'takas' };
  KEL.forEach((k, i) => { const l = kelias(i, { stroke: 'transparent', 'stroke-width': 36, style: 'cursor:pointer;outline-offset:2px', tabindex: 0, role: 'button', 'aria-pressed': false, 'aria-label': `Uždaryti kelią ${i + 1} (${KV[k[2]]})` }); const f = () => uzdarytiKelia(i); l.addEventListener('click', f); l.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); keliuG.append(l); });
  const viduriai = KEL.map(([a, b], i) => TILTAI.find(t => t[0] === i)?.slice(1, 3) ?? [(MZ[a][0] + MZ[b][0]) / 2, (MZ[a][1] + MZ[b][1]) / 2]);
  function uzdarytiKelia(i) {
    uzdaryti.has(i) ? uzdaryti.delete(i) : uzdaryti.add(i); perskaiciuotiKelius(); const isk = [];
    keisti(() => { planas = planas.map((e, t) => e.filter(z => pasiekia(t, z) || (isk.push(z + 1), false))); });
    const nep = ZM.filter(z => !TR.some(t => pasiekia(t.id, z.i))).map(z => z.i + 1);
    zinute = [isk.length > 0 && `Dėl uždaryto kelio iš plano iškrito: ${isk.join(', ')}. Priskirk juos kitaip arba paprašyk naujo plano.`, nep.length > 0 && `Niekas nebeprivažiuoja prie: ${nep.join(', ')}.`, !isk.length && !nep.length && (uzdaryti.has(i) ? 'Kelias uždarytas. Maršrutai perskaičiuoti.' : 'Kelias vėl atviras. Maršrutai perskaičiuoti.')].filter(Boolean).join(' '); piestiSkyd(); zinute = null;
    pakeisti(kliutys, [...uzdaryti].map(k => S('g', { transform: `translate(${viduriai[k][0]} ${viduriai[k][1]})`, 'pointer-events': 'none' }, S('circle', { r: 21, fill: '#fff', stroke: '#b9372b', 'stroke-width': 7 }), S('rect', { x: -12, y: -4, width: 24, height: 8, fill: '#b9372b' }))));
    [...keliuG.querySelectorAll('[role=button]')].forEach((l, k) => l.setAttribute('aria-pressed', uzdaryti.has(k)));
  }
  const laikrodis = h('div', { style: { position: 'absolute', left: '10px', bottom: '10px', padding: '6px 12px', background: 'var(--lapas)', borderRadius: '8px', fontWeight: 640, fontVariantNumeric: 'tabular-nums' } });
  scena.append(svg, laikrodis);
  const zmoguci = ZM.map(z => { const zi = S('circle', { r: 27, fill: SKUBA[z.s][2], stroke: '#fff', 'stroke-width': 5 }), g = S('g', { transform: `translate(${z.x} ${z.y})`, tabindex: 0, role: 'button', 'aria-label': `Sužeistasis ${z.i + 1}, ${SKUBA[z.s][0].toLowerCase()}`, style: 'cursor:pointer;outline:none', onclick: () => pazymeti(z.i), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pazymeti(z.i); } } }, S('circle', { r: 48, fill: 'transparent' }), zi, S('text', { 'text-anchor': 'middle', y: 11, fill: '#fff', 'font-size': 31, 'font-weight': 680 }, String(z.i + 1))); zmones.append(g); return { g, zi }; });
  const masin = TR.map(t => { const g = S('g', { 'pointer-events': 'none' }, S('ellipse', { cx: 3, cy: 5, rx: 40, ry: 23, fill: '#1d2b2b', opacity: 0.22 }), ...masinosPiesinys(t)); masinos.append(g); return g; }), kampai = [-90, -90, -90];

  function pazymeti(i) { zym = zym === i ? null : i; eina = false; piestiSkyd(); piesti(); skyd.scrollTop = 0; }
  const kasVeza = i => planas.findIndex(e => e.includes(i));
  function keisti(f) { f(); rez = skaiciuoti(planas); laikas = 0; eina = false; piestiSkyd(); piesti(); }
  const priskirti = (i, t) => keisti(() => { planas = planas.map(e => e.filter(x => x !== i)); if (t != null) planas[t].push(i); zym = null; });

  function piesti() {
    laikrodis.textContent = mm(laikas);
    ZM.forEach(z => { const { g, zi } = zmoguci[z.i], v = rez.paimta[z.i] != null && laikas >= rez.paimta[z.i]; g.style.opacity = v ? 0.25 : 1; zi.setAttribute('stroke', zym === z.i ? '#1d2b2b' : kasVeza(z.i) >= 0 ? TR[kasVeza(z.i)].sp : '#fff'); zi.setAttribute('stroke-width', zym === z.i ? 9 : 5); });
    TR.forEach((t, k) => { const j = rez.judesiai[k], a = j.find(q => laikas >= q.nuo && laikas < q.iki); let [x, y] = MZ[0]; if (a) { const f = (laikas - a.nuo) / (a.iki - a.nuo); x = a.a[0] + (a.b[0] - a.a[0]) * f; y = a.a[1] + (a.b[1] - a.a[1]) * f; } const juda = a && a.a !== a.b, bazeje = Math.hypot(x - MZ[0][0], y - MZ[0][1]) < 1; if (bazeje) { x += (k - 1) * 84; y += 66; } const kr = juda ? Math.atan2(a.b[1] - a.a[1], a.b[0] - a.a[0]) * 180 / Math.PI : bazeje ? -90 : kampai[k]; kampai[k] = kr; masin[k].setAttribute('transform', `translate(${x} ${y}) rotate(${kr})`); });
    if (zymeklis) { const x = juostosX(laikas); zymeklis.setAttribute('x1', x); zymeklis.setAttribute('x2', x); }
  }
  // Laiko juosta: kada kuri priemonė važiuoja, paima ir parveža
  let zymeklis = null, juostosX = () => 0; const grafikas = h('div');
  function piestiGrafika() {
    const W = Math.max(260, grafikas.clientWidth || (skyd.clientWidth - 34) || 340), viso = Math.max(30, Math.ceil(rez.pabaiga / 10) * 10), k = 6; juostosX = t => k + t / viso * (W - 2 * k); const x = juostosX, svg = S('svg', { viewBox: `0 0 ${W} 156`, width: '100%', height: 156, role: 'img', 'aria-label': 'Transporto laiko juosta' });
    const zg = viso > 100 ? 30 : viso > 50 ? 15 : 10; for (let m = 0; m <= viso; m += zg) svg.append(S('line', { x1: x(m), x2: x(m), y1: 0, y2: 134, stroke: '#dfe6e3' }), S('text', { x: Math.max(8, Math.min(W - 14, x(m))), y: 151, 'font-size': 12, fill: '#4c5b58', 'text-anchor': 'middle' }, String(m)));
    TR.forEach((t, n) => { const y = 6 + n * 43; svg.append(S('text', { x: k, y: y + 10, 'font-size': 12.5, fill: '#1d2b2b', 'font-weight': 600 }, t.vardas)); const j = rez.judesiai[n]; let s0 = 0; j.forEach((q, i) => { if (q.a === q.b && q.a === MZ[0]) { svg.append(S('rect', { x: x(s0), y: y + 18, width: Math.max(2, x(q.nuo) - x(s0) - 1), height: 12, rx: 3, fill: t.sp, opacity: 0.3 })); s0 = q.iki; } });
      planas[n].forEach(i => { const velu = minutes(rez.atv[i]) > SKUBA[ZM[i].s][1], cx = x(rez.paimta[i] - PAIMTI / 2); svg.append(S('circle', { cx, cy: y + 24, r: 9, fill: SKUBA[ZM[i].s][2], stroke: velu ? '#1d2b2b' : '#fff', 'stroke-width': velu ? 2.5 : 1.5 }, S('title', {}, `Sužeistasis ${i + 1}: paimtas ${mm(rez.paimta[i])}, pas medikus ${mm(rez.atv[i])}`)), S('text', { x: cx, y: y + 28.5, 'font-size': 12, 'font-weight': 680, fill: '#fff', 'text-anchor': 'middle' }, String(i + 1))); }); });
    zymeklis = S('line', { y1: 0, y2: 136, stroke: '#1d2b2b', 'stroke-width': 2 }); svg.append(zymeklis); grafikas.replaceChildren(svg, h('p.maz.pilka', 'Minutės nuo pradžios. Skritulys rodo, kada žmogus paimamas, tamsus apvadas – kad pas medikus pateks per vėlai.'));
  }
  function piestiMars() { pakeisti(marsrutai, planas.flatMap((e, t) => { const m = rez.judesiai[t].filter(j => j.a !== j.b); return m.length ? [S('path', { d: m.map(j => `M${j.a[0] + (t - 1) * 5} ${j.a[1] + (t - 1) * 5}L${j.b[0] + (t - 1) * 5} ${j.b[1] + (t - 1) * 5}`).join(''), stroke: TR[t].sp, 'stroke-width': 5, opacity: 0.75 })] : []; })); }

  const grot = h('button.mygt.pagr', { onclick: () => { if (laikas >= rez.pabaiga) laikas = 0; eina = !eina; grotMyg(); } });
  const grotMyg = () => { grot.textContent = eina ? 'Sustabdyti' : 'Paleisti planą'; grot.disabled = !planas.some(e => e.length); };
  let juosta;
  const mm = v => minutes(v) + ' min.';
  // Dviejų planų palyginimas: įsimeni vieną, pataisai ir matai, ar pagerėjo
  function lyginti() {
    const st = r => ({ pr: r.atv.filter(a => a != null).length, vel: r.veluoja, vid: r.vidurkis, pab: r.pabaiga }), d = st(rez), a = issaugotas, e = (t, x, y, f = String) => h('tr', h('td', t), h('td.sk', x == null ? '–' : f(x)), h('td.sk', h('b', y == null ? '–' : f(y))));
    return h('div', h('h3', 'Planų palyginimas'), a && h('table', { style: { marginTop: '6px' } }, h('tr', h('th', ''), h('th.sk', 'Įsimintas'), h('th.sk', 'Dabar')), e('Priskirta', a.pr, d.pr), e('Vėluoja', a.vel, d.vel), e('Skubūs atvyksta vidutiniškai', a.vid, d.vid, mm), e('Paskutinis atvyksta', a.pab, d.pab, mm)), h('div.eile', { style: { marginTop: '8px' } }, h('button.mygt', { onclick: () => { issaugotas = { ...st(rez), planas: planas.map(e => [...e]) }; piestiSkyd(); } }, a ? 'Įsiminti dabartinį' : 'Įsiminti šį planą'), a && h('button.mygt', { onclick: () => keisti(() => { planas = a.planas.map((e, t) => e.filter(z => pasiekia(t, z))); }) }, 'Grįžti prie įsiminto')));
  }
  function piestiSkyd() {
    piestiMars(); grotMyg(); piestiGrafika(); const pr = planas.flat().length, z = zym == null ? null : ZM[zym];
    juosta = slankiklis('Laikas', { min: 0, max: Math.ceil(rez.pabaiga), value: laikas, rodyti: mm, onchange: v => { laikas = v; eina = false; grotMyg(); piesti(); } });
    const maz = (t, veik, et) => h('button.mygt', { type: 'button', 'aria-label': et, style: { minHeight: '40px', padding: '4px 11px' }, onclick: veik }, t);
    pakeisti(skyd,
      z ? h('div', { style: { display: 'grid', gap: '10px', padding: '12px', border: `2px solid ${SKUBA[z.s][2]}`, borderRadius: '10px' } }, h('h2', `Sužeistasis ${z.i + 1}`), h('p', `${SKUBA[z.s][0]}: pas medikus turi patekti per ${SKUBA[z.s][1]} min.`), h('h3', 'Kas jį veža?'),
        h('div.eile', TR.map(t => h('button.mygt', { 'aria-pressed': kasVeza(z.i) === t.id, disabled: !pasiekia(t.id, z.i), onclick: () => priskirti(z.i, t.id) }, t.vardas + (pasiekia(t.id, z.i) ? '' : ' (neprivažiuoja)'))), kasVeza(z.i) >= 0 && h('button.mygt', { onclick: () => priskirti(z.i, null) }, 'Nebevežti')))
        : h('p.pran', pr === 0 ? 'Paspausk sužeistąjį žemėlapyje ir parink, kas jį veža. Arba leisk planą pasiūlyti.' : pr < 10 ? `Dar nepriskirti: ${ZM.filter(q => kasVeza(q.i) < 0).map(q => q.i + 1).join(', ')}.` : 'Visi priskirti. Paleisk planą ir pažiūrėk, kas atvyksta laiku.'),
      h('div.rodikliai', h('div', h('b', `${pr} iš 10`), h('span', 'priskirta')), h('div', h('b', { style: { color: rez.veluoja ? 'var(--blogai)' : '' } }, String(rez.veluoja)), h('span', 'vėluoja')), h('div', h('b', pr ? mm(rez.pabaiga) : '–'), h('span', 'paskutinis atvyksta'))),
      zinute && h('p.pran', { role: 'status' }, zinute),
      h('div.eile', grot, h('button.mygt', { onclick: () => keisti(() => { planas = siulyti(planas); zym = null; }) }, 'Pasiūlyti planą'), pr > 0 && h('button.mygt.tekst', { onclick: () => keisti(() => { planas = [[], [], []]; }) }, 'Išvalyti')), pr > 0 && juosta, pr > 0 && grafikas,
      h('div', h('h3', 'O jei kelias nepravažiuojamas?'), h('p.pilka.maz', 'Paspausk bet kurį kelią žemėlapyje, ir maršrutai persiskaičiuos.'), h('div.eile', { style: { marginTop: '8px' } }, h('button.mygt', { 'aria-pressed': uzdaryti.has(3), onclick: () => uzdarytiKelia(3) }, 'Uždarytas vidurinis tiltas'), uzdaryti.size > 0 && h('button.mygt', { onclick: () => { [...uzdaryti].forEach(uzdarytiKelia); } }, 'Atidaryti visus kelius'))),
      pr > 0 && lyginti(),
      TR.map((t, k) => h('div', h('h3', { style: { borderLeft: `8px solid ${t.sp}`, paddingLeft: '8px' } }, t.vardas, h('span.pilka.maz', { style: { fontWeight: 400 } }, '  ' + t.apie)),
        planas[k].length ? h('table', planas[k].map((i, n) => h('tr', h('td', { style: { verticalAlign: 'middle' } }, h('b', `${n + 1}. Sužeistasis ${i + 1}`), h('br'), h('span.maz', { style: { color: minutes(rez.atv[i]) > SKUBA[ZM[i].s][1] ? 'var(--blogai)' : 'var(--pilka)' } }, `${SKUBA[ZM[i].s][0]}, atvyksta ${mm(rez.atv[i])}${minutes(rez.atv[i]) > SKUBA[ZM[i].s][1] ? `, vėluoja ${mm(minutes(rez.atv[i]) - SKUBA[ZM[i].s][1])}` : ''}`)), h('td.sk', maz('↑', () => n && keisti(() => { const e = planas[k]; [e[n - 1], e[n]] = [e[n], e[n - 1]]; }), 'Vežti anksčiau'), ' ', maz('↓', () => n < planas[k].length - 1 && keisti(() => { const e = planas[k]; [e[n + 1], e[n]] = [e[n], e[n + 1]]; }), 'Vežti vėliau'))))) : h('p.pilka.maz', 'Dar nieko neveža.'))),
      h('p.pilka.maz', 'Vietovė, laikai ir skubumo ribos išgalvoti. Siūlomas planas – paprasta paieška, ne medikų rekomendacija.'));
  }
  vieta.testas = { planas: () => planas, ivertis, siulyti, KEL, TR, ZM, uzdarytiKelia, skaiciuoti, geresnis };
  let pries = performance.now();
  (function ciklas() { if (!gyvas) return; kadras = requestAnimationFrame(ciklas); const t = performance.now(), dt = (t - pries) / 1000; pries = t; if (!eina) return; laikas = Math.min(rez.pabaiga, laikas + Math.min(dt, 0.2) * (maziauJudesio ? 20 : 4)); juosta.nustatyti(laikas); piesti(); if (laikas >= rez.pabaiga) { eina = false; grotMyg(); } })();
  piestiSkyd(); piesti();
  const st = new ResizeObserver(() => { if (planas.flat().length) { piestiGrafika(); piesti(); } }); st.observe(skyd);
  return () => { gyvas = false; cancelAnimationFrame(kadras); st.disconnect(); };
}
