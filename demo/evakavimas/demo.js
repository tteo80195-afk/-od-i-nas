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
// Trumpiausi keliai kiekvienai priemonei
const ATST = TR.map(t => MZ.map((_, nuo) => {
  const d = MZ.map(() => Infinity), is = [], liko = new Set(MZ.keys()); d[nuo] = 0;
  while (liko.size) { const a = [...liko].reduce((x, y) => d[y] < d[x] ? y : x); liko.delete(a); if (d[a] === Infinity) break; for (const [p, q, r] of KEL) { const b = p === a ? q : q === a ? p : -1; if (b < 0 || !t.gr[r]) continue; const n = d[a] + Math.hypot(MZ[a][0] - MZ[b][0], MZ[a][1] - MZ[b][1]) / t.gr[r]; if (n < d[b]) { d[b] = n; is[b] = a; } } }
  return { d, kelias: k => { const r = [k]; while (r[0] !== nuo) r.unshift(is[r[0]]); return r; } };
}));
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
  return { atv, paimta, judesiai, pabaiga: Math.max(1, ...atv.map(a => a ?? 0)), veluoja: ZM.filter(z => atv[z.i] != null && atv[z.i] > SKUBA[z.s][1]).length };
}
const SV = { r: 6, g: 2, z: 0.6 };
const kaina = p => { const r = skaiciuoti(p); return ZM.reduce((s, z) => s + (r.atv[z.i] == null ? 900 : r.atv[z.i] * SV[z.s] * 0.2 + Math.max(0, r.atv[z.i] - SKUBA[z.s][1]) * SV[z.s] * 4), 0); };
function siulyti() { // paprasta paieška: perkeliam po vieną sužeistąjį ir liekam prie geresnio plano
  let ger = null, gk = Infinity, sekla = 5; const rnd = () => (sekla = sekla * 16807 % 2147483647) / 2147483647;
  for (let k = 0; k < 6; k++) {
    let p = [[], [], []]; for (const z of [...ZM].sort((a, b) => SKUBA[a.s][1] - SKUBA[b.s][1] || rnd() - 0.5)) { const g = TR.filter(t => pasiekia(t.id, z.i)); p[g[Math.floor(rnd() * g.length)].id].push(z.i); }
    let c = kaina(p);
    for (let n = 0; n < 1500; n++) { const q = p.map(e => [...e]), z = Math.floor(rnd() * 10), a = q.findIndex(e => e.includes(z)); q[a].splice(q[a].indexOf(z), 1); const g = TR.filter(t => pasiekia(t.id, z)), t = g[Math.floor(rnd() * g.length)].id; q[t].splice(Math.floor(rnd() * (q[t].length + 1)), 0, z); const d = kaina(q); if (d <= c) { p = q; c = d; } }
    if (c < gk) { gk = c; ger = p; }
  }
  return ger;
}

const S = (z, sav, ...v) => { const e = document.createElementNS('http://www.w3.org/2000/svg', z); for (const [k, x] of Object.entries(sav || {})) k.startsWith('on') ? e.addEventListener(k.slice(2), x) : e.setAttribute(k, x); e.append(...v); return e; };

export default function (vieta) {
  let planas = [[], [], []], rez = skaiciuoti(planas), zym = null, laikas = 0, eina = false, kadras = 0, gyvas = true;
  const scena = h('div.scena', { style: { background: '#c9d3b5' } }), skyd = h('div.skyd'); vieta.append(h('div.dalys', scena, skyd));
  const miskas = [[330, 235, 74], [385, 275, 52], [640, 420, 40], [60, 200, 70], [90, 440, 60], [905, 480, 62], [930, 225, 60], [650, 650, 58], [700, 690, 44], [160, 780, 60], [400, 60, 46], [620, 60, 50]];
  const KS = { k: ['#f6f3e8', 15, ''], l: ['#dcc9a0', 9, ''], t: ['#8b7c5c', 4, '9 9'] };
  const marsrutai = S('g', { fill: 'none', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }), zmones = S('g'), masinos = S('g');
  const upe = 'M-150 505 C 100 430, 250 490, 420 465 S 700 420, 860 450 S 1050 420, 1200 440';
  const svg = S('svg', { viewBox: '0 0 1000 800', preserveAspectRatio: 'xMidYMid meet', style: 'position:absolute;inset:0;width:100%;height:100%;overflow:visible', role: 'group', 'aria-label': 'Žemėlapis su sužeistaisiais' },
    ...miskas.map(([x, y, r]) => S('g', { fill: '#9db387' }, S('circle', { cx: x, cy: y, r }), S('circle', { cx: x + r * 0.7, cy: y + r * 0.3, r: r * 0.7 }), S('circle', { cx: x - r * 0.6, cy: y + r * 0.35, r: r * 0.6, fill: '#a9bd92' }))),
    S('path', { d: upe, fill: 'none', stroke: '#8fb6c4', 'stroke-width': 34 }), S('path', { d: upe, fill: 'none', stroke: '#a7c8d3', 'stroke-width': 20 }),
    ...KEL.filter(k => k[2] === 'k').map(([a, b]) => S('line', { x1: MZ[a][0], y1: MZ[a][1], x2: MZ[b][0], y2: MZ[b][1], stroke: '#b9b397', 'stroke-width': 21, 'stroke-linecap': 'round' })),
    ...KEL.map(([a, b, r]) => S('line', { x1: MZ[a][0], y1: MZ[a][1], x2: MZ[b][0], y2: MZ[b][1], stroke: KS[r][0], 'stroke-width': KS[r][1], 'stroke-dasharray': KS[r][2], 'stroke-linecap': 'round' })),
    marsrutai, S('g', { transform: 'translate(500 735)' }, S('rect', { x: -40, y: -30, width: 80, height: 60, rx: 10, fill: '#f8faf9', stroke: '#245a50', 'stroke-width': 4 }), S('path', { d: 'M-7 -20h14v13h13v14h-13v13h-14v-13h-13v-14h13z', fill: '#245a50' })), zmones, masinos);
  const laikrodis = h('div', { style: { position: 'absolute', left: '10px', top: '10px', padding: '6px 12px', background: 'var(--lapas)', borderRadius: '8px', fontWeight: 640, fontVariantNumeric: 'tabular-nums' } });
  scena.append(svg, laikrodis);
  const zmoguci = ZM.map(z => { const zi = S('circle', { r: 27, fill: SKUBA[z.s][2], stroke: '#fff', 'stroke-width': 5 }), g = S('g', { transform: `translate(${z.x} ${z.y})`, tabindex: 0, role: 'button', 'aria-label': `Sužeistasis ${z.i + 1}, ${SKUBA[z.s][0].toLowerCase()}`, style: 'cursor:pointer;outline:none', onclick: () => pazymeti(z.i), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pazymeti(z.i); } } }, S('circle', { r: 48, fill: 'transparent' }), zi, S('text', { 'text-anchor': 'middle', y: 11, fill: '#fff', 'font-size': 31, 'font-weight': 680 }, String(z.i + 1))); zmones.append(g); return { g, zi }; });
  const masin = TR.map(t => { const g = S('g', {}, S('rect', { x: -30, y: -20, width: 60, height: 40, rx: 9, fill: t.sp, stroke: '#fff', 'stroke-width': 4 }), S('text', { 'text-anchor': 'middle', y: 10, fill: '#fff', 'font-size': 28, 'font-weight': 700 }, t.vardas[0])); masinos.append(g); return g; });

  function pazymeti(i) { zym = zym === i ? null : i; eina = false; piestiSkyd(); piesti(); skyd.scrollTop = 0; }
  const kasVeza = i => planas.findIndex(e => e.includes(i));
  function keisti(f) { f(); rez = skaiciuoti(planas); laikas = 0; eina = false; piestiSkyd(); piesti(); }
  const priskirti = (i, t) => keisti(() => { planas = planas.map(e => e.filter(x => x !== i)); if (t != null) planas[t].push(i); zym = null; });

  function piesti() {
    laikrodis.textContent = `${Math.floor(laikas)} min.`;
    ZM.forEach(z => { const { g, zi } = zmoguci[z.i], v = rez.paimta[z.i] != null && laikas >= rez.paimta[z.i]; g.style.opacity = v ? 0.25 : 1; zi.setAttribute('stroke', zym === z.i ? '#1d2b2b' : kasVeza(z.i) >= 0 ? TR[kasVeza(z.i)].sp : '#fff'); zi.setAttribute('stroke-width', zym === z.i ? 9 : 5); });
    TR.forEach((t, k) => { const j = rez.judesiai[k], a = j.find(q => laikas >= q.nuo && laikas < q.iki); let [x, y] = MZ[0]; if (a) { const f = (laikas - a.nuo) / (a.iki - a.nuo); x = a.a[0] + (a.b[0] - a.a[0]) * f; y = a.a[1] + (a.b[1] - a.a[1]) * f; } if (Math.hypot(x - MZ[0][0], y - MZ[0][1]) < 1) { x += (k - 1) * 74; y += 58; } masin[k].setAttribute('transform', `translate(${x} ${y})`); });
  }
  function piestiMars() { pakeisti(marsrutai, planas.flatMap((e, t) => { const m = rez.judesiai[t].filter(j => j.a !== j.b); return m.length ? [S('path', { d: m.map(j => `M${j.a[0] + (t - 1) * 5} ${j.a[1] + (t - 1) * 5}L${j.b[0] + (t - 1) * 5} ${j.b[1] + (t - 1) * 5}`).join(''), stroke: TR[t].sp, 'stroke-width': 5, opacity: 0.75 })] : []; })); }

  const grot = h('button.mygt.pagr', { onclick: () => { if (laikas >= rez.pabaiga) laikas = 0; eina = !eina; grotMyg(); } });
  const grotMyg = () => { grot.textContent = eina ? 'Sustabdyti' : 'Paleisti planą'; grot.disabled = !planas.some(e => e.length); };
  let juosta;
  const mm = v => Math.round(v) + ' min.';
  function piestiSkyd() {
    piestiMars(); grotMyg(); const pr = planas.flat().length, z = zym == null ? null : ZM[zym];
    juosta = slankiklis('Laikas', { min: 0, max: Math.ceil(rez.pabaiga), value: laikas, rodyti: mm, onchange: v => { laikas = v; eina = false; grotMyg(); piesti(); } });
    const maz = (t, veik, et) => h('button.mygt', { type: 'button', 'aria-label': et, style: { minHeight: '40px', padding: '4px 11px' }, onclick: veik }, t);
    pakeisti(skyd,
      z ? h('div', { style: { display: 'grid', gap: '10px', padding: '12px', border: `2px solid ${SKUBA[z.s][2]}`, borderRadius: '10px' } }, h('h2', `Sužeistasis ${z.i + 1}`), h('p', `${SKUBA[z.s][0]}: pas medikus turi patekti per ${SKUBA[z.s][1]} min.`), h('h3', 'Kas jį veža?'),
        h('div.eile', TR.map(t => h('button.mygt', { 'aria-pressed': kasVeza(z.i) === t.id, disabled: !pasiekia(t.id, z.i), onclick: () => priskirti(z.i, t.id) }, t.vardas + (pasiekia(t.id, z.i) ? '' : ' (neprivažiuoja)'))), kasVeza(z.i) >= 0 && h('button.mygt', { onclick: () => priskirti(z.i, null) }, 'Nebevežti')))
        : h('p.pran', pr === 0 ? 'Paspausk sužeistąjį žemėlapyje ir parink, kas jį veža. Arba leisk planą pasiūlyti.' : pr < 10 ? `Dar nepriskirti: ${ZM.filter(q => kasVeza(q.i) < 0).map(q => q.i + 1).join(', ')}.` : 'Visi priskirti. Paleisk planą ir pažiūrėk, kas atvyksta laiku.'),
      h('div.rodikliai', h('div', h('b', `${pr} iš 10`), h('span', 'priskirta')), h('div', h('b', { style: { color: rez.veluoja ? 'var(--blogai)' : '' } }, String(rez.veluoja)), h('span', 'vėluoja')), h('div', h('b', pr ? mm(rez.pabaiga) : '–'), h('span', 'paskutinis atvyksta'))),
      h('div.eile', grot, h('button.mygt', { onclick: () => keisti(() => { planas = siulyti(); zym = null; }) }, 'Pasiūlyti planą'), pr > 0 && h('button.mygt.tekst', { onclick: () => keisti(() => { planas = [[], [], []]; }) }, 'Išvalyti')), pr > 0 && juosta,
      TR.map((t, k) => h('div', h('h3', { style: { borderLeft: `8px solid ${t.sp}`, paddingLeft: '8px' } }, t.vardas, h('span.pilka.maz', { style: { fontWeight: 400 } }, '  ' + t.apie)),
        planas[k].length ? h('table', planas[k].map((i, n) => h('tr', h('td', { style: { verticalAlign: 'middle' } }, h('b', `${n + 1}. Sužeistasis ${i + 1}`), h('br'), h('span.maz', { style: { color: rez.atv[i] > SKUBA[ZM[i].s][1] ? 'var(--blogai)' : 'var(--pilka)' } }, `${SKUBA[ZM[i].s][0]}, atvyksta ${mm(rez.atv[i])}${rez.atv[i] > SKUBA[ZM[i].s][1] ? `, vėluoja ${mm(Math.max(1, rez.atv[i] - SKUBA[ZM[i].s][1]))}` : ''}`)), h('td.sk', maz('↑', () => n && keisti(() => { const e = planas[k]; [e[n - 1], e[n]] = [e[n], e[n - 1]]; }), 'Vežti anksčiau'), ' ', maz('↓', () => n < planas[k].length - 1 && keisti(() => { const e = planas[k]; [e[n + 1], e[n]] = [e[n], e[n + 1]]; }), 'Vežti vėliau'))))) : h('p.pilka.maz', 'Dar nieko neveža.'))),
      h('p.pilka.maz', 'Vietovė, laikai ir skubumo ribos išgalvoti. Siūlomas planas – paprasta paieška, ne medikų rekomendacija.'));
  }
  let pries = performance.now();
  (function ciklas() { if (!gyvas) return; kadras = requestAnimationFrame(ciklas); const t = performance.now(), dt = (t - pries) / 1000; pries = t; if (!eina) return; laikas = Math.min(rez.pabaiga, laikas + Math.min(dt, 0.2) * (maziauJudesio ? 20 : 4)); juosta.nustatyti(laikas); piesti(); if (laikas >= rez.pabaiga) { eina = false; grotMyg(); } })();
  piestiSkyd(); piesti();
  return () => { gyvas = false; cancelAnimationFrame(kadras); };
}
