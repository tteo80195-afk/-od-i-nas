// Sužeistųjų evakavimo planuotojas: išgalvotas žemėlapis, 10 sužeistųjų, 3 transporto priemonės. Skaičiavimai – planas.js.
import { h, pakeisti, slankiklis, pasirinkimas, maziauJudesio } from '../../js/ui.js';
import { MZ, KEL, SKUBA, ZM, TR, PAIMTI, GRIZTI, TILTAI, viduriai, minutes, veluoja, tinklas, pradzia, busena, grizta, pasiekia, jauPaimtas, galiGrizti, tvarkyti, skaiciuoti, fiksuoti, ivertis, geresnis, siulyti } from './planas.js';

const S = (z, sav, ...v) => { const e = document.createElementNS('http://www.w3.org/2000/svg', z); for (const [k, x] of Object.entries(sav || {})) k.startsWith('on') ? e.addEventListener(k.slice(2), x) : e.setAttribute(k, x); e.append(...v); return e; };

// Transporto priemonės iš viršaus, priekis į dešinę
const masinosPiesinys = t => {
  const d = (x, y, w, a, f, rx = 4, k = {}) => S('rect', { x, y, width: w, height: a, rx, fill: f, ...k }), ratai = (x, y) => [[-x, -y], [x, -y], [-x, y], [x, y]].map(([a, b]) => d(a - 7, b - 4, 14, 8, '#23292b', 2));
  if (t.id === 0) return [...ratai(20, 19), d(-36, -19, 72, 38, '#fbfbf7', 8, { stroke: t.sp, 'stroke-width': 4 }), d(18, -14, 10, 28, '#6d8c99', 3), d(-30, -14, 40, 28, '#eef1ec', 4), S('path', { d: 'M-14 -10h8v6h6v8h-6v6h-8v-6h-6v-8h6z', fill: t.sp }), d(12, -13, 5, 9, '#4a86c9', 2), d(12, 4, 5, 9, '#4a86c9', 2)];
  if (t.id === 1) return [...ratai(21, 20), d(-34, -19, 68, 38, t.sp, 8, { stroke: '#fff', 'stroke-width': 3 }), d(8, -14, 9, 28, '#a9c0cf', 3), d(-27, -14, 30, 28, '#5674b3', 4), d(-22, -9, 8, 18, '#dfe6f3', 2), d(-10, -9, 8, 18, '#dfe6f3', 2)];
  return [...ratai(19, 16), d(-24, -9, 48, 18, t.sp, 6, { stroke: '#fff', 'stroke-width': 3 }), d(4, -17, 6, 34, '#3a2c39', 3), d(-46, -12, 20, 24, '#efe6ee', 3, { stroke: t.sp, 'stroke-width': 3 }), S('circle', { cx: -4, cy: 0, r: 8, fill: '#efe6ee' })];
};

export default function (vieta) {
  // uzd – uždaryti keliai, B – kas kur yra (planuojant visi bazėje), planas – dar nepaimtų eilės, rez – jo laikai
  let uzd = new Set(), B = busena(tinklas(uzd), pradzia()), planas = [[], [], []], rez = skaiciuoti(B, planas), zym = null, laikas = 0, eina = false, kadras = 0, gyvas = true, zinute = null, issaugotas = null;
  // vykd – vykdomas planas ir jo įvykiai, siulo – siūlomas planas palyginimui, grazinti – planas prieš priimant siūlomą, zenklai – užtvaros žemėlapyje
  let vykd = null, siulo = null, grazinti = null, netiketas = false, zenklai = [];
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
  const laikrodis = h('div', { style: { position: 'absolute', left: '10px', bottom: '10px', padding: '6px 12px', background: 'var(--lapas)', borderRadius: '8px', fontWeight: 640, fontVariantNumeric: 'tabular-nums' } });
  scena.append(svg, laikrodis);
  const zmoguci = ZM.map(z => { const zi = S('circle', { r: 27, fill: SKUBA[z.s][2], stroke: '#fff', 'stroke-width': 5 }), g = S('g', { transform: `translate(${z.x} ${z.y})`, tabindex: 0, role: 'button', 'aria-label': `Sužeistasis ${z.i + 1}, ${SKUBA[z.s][0].toLowerCase()}`, style: 'cursor:pointer;outline:none', onclick: () => pazymeti(z.i), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pazymeti(z.i); } } }, S('circle', { r: 48, fill: 'transparent' }), zi, S('text', { 'text-anchor': 'middle', y: 11, fill: '#fff', 'font-size': 31, 'font-weight': 680 }, String(z.i + 1))); zmones.append(g); return { g, zi }; });
  const masin = TR.map(t => { const g = S('g', { 'pointer-events': 'none' }, S('ellipse', { cx: 3, cy: 5, rx: 40, ry: 23, fill: '#1d2b2b', opacity: 0.22 }), ...masinosPiesinys(t)); masinos.append(g); return g; }), kampai = [-90, -90, -90];

  // Žemėlapyje ir juostoje rodomas dabartinis arba siūlomas planas
  const R = () => siulo?.rodo === 'siulomas' ? siulo.rez : rez, veza = (r, i) => r.judesiai.findIndex(j => j.some(q => q.z === i)), sar = l => l.map(z => z + 1).join(', ');
  // Vykdant planą keisti galima nuo rodomos minutės, bet ne anksčiau už paskutinį pakeitimą. F – kas tuo metu jau įvyko
  const dabar = () => vykd ? Math.max(laikas, B.t) : 0, F = () => vykd ? fiksuoti(B, planas, rez, dabar()) : { B, planas };
  const baigta = () => !!vykd && rez.atv.every(a => a != null && a <= dabar() + 1e-6);
  // Siūlomo plano peržiūra laiko nepastumia: ją uždarius grįžtama į tą pačią minutę
  const beSiulomo = () => { if (siulo) laikas = siulo.B.t; siulo = null; };
  function pazymeti(i) { zym = zym === i ? null : i; eina = false; beSiulomo(); piestiSkyd(); skyd.scrollTop = 0; }
  function keisti(f, ivykis) {
    beSiulomo();
    if (vykd) { const T = dabar(); ({ B, planas } = fiksuoti(B, planas, rez, T)); laikas = T; } else laikas = 0;
    f(); planas = tvarkyti(B, planas); rez = skaiciuoti(B, planas); if (ivykis) vykd.ivykis = { t: B.t, be: rez, po: null }; else if (vykd?.ivykis) vykd.ivykis.po = rez;
    eina = false; zym = siulo = grazinti = null; piestiSkyd();
  }
  // Jei priemonė jau grįžta su sužeistuoju, naujas žmogus paimamas tik po to
  const priskirti = (i, t) => keisti(() => { if (jauPaimtas(B, i)) return; planas = planas.map(e => e.filter(x => x !== i)); if (t != null) { if (!planas[t].length && galiGrizti(B, t)) planas[t].push(GRIZTI); planas[t].push(i); } });
  const pranesti = t => { zinute = t; piestiSkyd(); zinute = null; }, min = v => `${minutes(v)}-ą minutę`;
  function uzdarytiKelia(i, netik) {
    if (baigta()) return pranesti('Visi jau atvežti. Grįžk į pradžią ir bandyk kitaip.');
    const pries = rez, atidaro = uzd.has(i), isk = []; let sukasi = [];
    keisti(() => {
      uzd = new Set(uzd); atidaro ? uzd.delete(i) : uzd.add(i); const buvo = B; B = busena(tinklas(uzd), B);
      if (vykd) { vykd.kada.push(B.t); atidaro ? zenklai.filter(q => q.k === i).forEach(q => { q.iki = Math.min(q.iki, B.t); }) : zenklai.push({ k: i, nuo: B.t, iki: Infinity }); } else zenklai = [...uzd].map(k => ({ k, nuo: -1, iki: Infinity }));
      planas = planas.map((e, t) => e.filter(z => z < 0 || pasiekia(B, t, z) || (isk.push(z), false)));
      if (vykd && !atidaro) { const j = skaiciuoti(B, tvarkyti(B, planas)).judesiai; sukasi = TR.filter(({ id: t }) => { const v = buvo.tr[t].v, q = j[t][B.tr[t].ist.length]; return typeof v !== 'number' && v.k === i && q && q.i !== v.i; }); }
    }, !!vykd);
    const strigo = TR.filter(t => !grizta(B, t.id)), nep = ZM.filter(z => !jauPaimtas(B, z.i) && !TR.some(t => pasiekia(B, t.id, z.i))).map(z => z.i), taip = pries.atv.every((a, z) => a == null ? rez.atv[z] == null : Math.abs(a - rez.atv[z]) < 1e-6);
    pranesti([netik && 'Netikėtas įvykis.', vykd ? `${min(B.t)} ${atidaro ? 'atsidarė' : 'užsidarė'} kelias.` : !isk.length && !nep.length && `${atidaro ? 'Kelias vėl atviras.' : 'Kelias uždarytas.'} Maršrutai perskaičiuoti.`,
      sukasi.length > 0 && `Buvo ant jo ir apsisuko: ${sukasi.map(t => t.vardas).join(', ')}.`,
      ...strigo.map(t => `${t.vardas} nebegali grįžti pas medikus.${B.tr[t.id].vez.length ? ` Viduje lieka: ${sar(B.tr[t.id].vez)}.` : ''}`),
      isk.length > 0 && (vykd ? `Iš plano iškrito: ${sar(isk)}. Perplanuok arba priskirk juos pats.` : `Dėl uždaryto kelio iš plano iškrito: ${sar(isk)}. Priskirk juos kitaip arba paprašyk naujo plano.`),
      nep.length > 0 && `Niekas nebeprivažiuoja prie: ${sar(nep)}.`,
      vykd && !isk.length && !strigo.length && (taip ? 'Atvykimo laikai nepasikeitė.' : 'Maršrutai perskaičiuoti.')].filter(Boolean).join(' '));
  }
  // Netikėtas įvykis: užsidaro kelias, kurio dar reikia, ir, jei įmanoma, toks, po kurio dar visus galima nuvežti
  function netiketa() {
    vykd.netik = null; const f = F(), K = [...new Set(skaiciuoti(f.B, f.planas).judesiai.flatMap((j, t) => j.slice(f.B.tr[t].ist.length)).filter(q => q.tipas === 'v').map(q => q.k))].filter(k => !uzd.has(k));
    const geri = K.filter(k => { const b = busena(tinklas(new Set([...uzd, k])), f.B); return TR.every(t => grizta(b, t.id)) && ZM.every(z => jauPaimtas(b, z.i) || TR.some(t => pasiekia(b, t.id, z.i))); }), v = geri.length ? geri : K; if (v.length) uzdarytiKelia(v[Math.floor(Math.random() * v.length)], true);
  }
  function eiti(v) { if (vykd?.netik != null && v >= vykd.netik) { laikas = vykd.netik; netiketa(); return false; } laikas = v; return true; }
  function pasiulyti() {
    const f = F(), p = siulyti(f.B, f.planas); if (!vykd && !planas.flat().length) return keisti(() => { planas = p; });
    eina = false; zym = null; if (!geresnis(ivertis(f.B, p), ivertis(f.B, f.planas))) return pranesti('Geresnio plano nerasta, lieka tavo.');
    siulo = { B: f.B, senas: f.planas, planas: p, rez: skaiciuoti(f.B, p), rodo: 'siulomas' }; laikas = f.B.t; piestiSkyd(); skyd.scrollTop = 0;
  }
  const imti = () => { const { planas: p, senas } = siulo; keisti(() => { planas = p; }); grazinti = senas; piestiSkyd(); skyd.scrollTop = 0; };
  function leisti() {
    if (!vykd) { vykd = { planas, uzd, rez0: rez, kada: [], ivykis: null, netik: netiketas ? rez.galas * (0.12 + Math.random() * 0.4) : null }; laikas = 0; }
    if (!eina && laikas >= rez.galas) laikas = 0; eina = !eina; zym = siulo = grazinti = null; piestiSkyd();
  }
  function iPradzia() { ({ planas, uzd } = vykd); vykd = null; B = busena(tinklas(uzd), pradzia()); zenklai = [...uzd].map(k => ({ k, nuo: -1, iki: Infinity })); keisti(() => {}); skyd.scrollTop = 0; }

  function piesti() {
    const r = R(), pask = dabar() > laikas ? laikas : dabar(); laikrodis.replaceChildren(vykd ? `${mm(laikas)} · atvežta: ${r.atv.filter(a => a != null && a <= pask + 1e-6).length}` : mm(laikas));
    ZM.forEach(z => { const { g, zi } = zmoguci[z.i], v = r.paimta[z.i] != null && laikas >= r.paimta[z.i], t = veza(r, z.i); g.style.opacity = v ? 0.25 : 1; zi.setAttribute('stroke', zym === z.i ? '#1d2b2b' : t >= 0 ? TR[t].sp : '#fff'); zi.setAttribute('stroke-width', zym === z.i ? 9 : 5); });
    TR.forEach((t, k) => { const j = r.judesiai[k], a = j.find(q => laikas >= q.nuo && laikas < q.iki); let [x, y] = a ? a.a : j.filter(q => q.iki <= laikas).at(-1)?.b ?? MZ[0]; if (a) { const f = (laikas - a.nuo) / (a.iki - a.nuo); x += (a.b[0] - x) * f; y += (a.b[1] - y) * f; } const juda = a?.tipas === 'v', bazeje = Math.hypot(x - MZ[0][0], y - MZ[0][1]) < 1; if (bazeje) { x += (k - 1) * 84; y += 66; } const kr = juda ? Math.atan2(a.b[1] - a.a[1], a.b[0] - a.a[0]) * 180 / Math.PI : bazeje ? -90 : kampai[k]; kampai[k] = kr; masin[k].setAttribute('transform', `translate(${x} ${y}) rotate(${kr})`); });
    for (const q of zenklai) q.g?.setAttribute('visibility', laikas >= q.nuo - 1e-6 && laikas < q.iki ? 'visible' : 'hidden');
    if (zymeklis) { const x = juostosX(laikas); zymeklis.setAttribute('x1', x); zymeklis.setAttribute('x2', x); }
  }
  function piestiKliutis() {
    pakeisti(kliutys, zenklai.map(q => (q.g = S('g', { transform: `translate(${viduriai[q.k][0]} ${viduriai[q.k][1]})`, 'pointer-events': 'none' }, S('circle', { r: 21, fill: '#fff', stroke: '#b9372b', 'stroke-width': 7 }), S('rect', { x: -12, y: -4, width: 24, height: 8, fill: '#b9372b' })))));
    [...keliuG.querySelectorAll('[role=button]')].forEach((l, k) => l.setAttribute('aria-pressed', uzd.has(k)));
  }
  // Laiko juosta: kada kuri priemonė važiuoja, paima ir parveža
  let zymeklis = null, juostosX = () => 0; const grafikas = h('div');
  function piestiGrafika() {
    const r = R(), W = Math.max(260, grafikas.clientWidth || (skyd.clientWidth - 34) || 340), viso = Math.max(30, Math.ceil(r.galas / 10) * 10), k = 6; juostosX = t => k + t / viso * (W - 2 * k); const x = juostosX, svg = S('svg', { viewBox: `0 0 ${W} 156`, width: '100%', height: 156, role: 'img', 'aria-label': 'Transporto laiko juosta' });
    const zg = viso > 100 ? 30 : viso > 50 ? 15 : 10; for (let m = 0; m <= viso; m += zg) svg.append(S('line', { x1: x(m), x2: x(m), y1: 0, y2: 134, stroke: '#dfe6e3' }), S('text', { x: Math.max(8, Math.min(W - 14, x(m))), y: 151, 'font-size': 12, fill: '#4c5b58', 'text-anchor': 'middle' }, String(m)));
    for (const T of new Set(vykd?.kada)) svg.append(S('line', { x1: x(T), x2: x(T), y1: 0, y2: 134, stroke: '#b9372b', 'stroke-width': 2, 'stroke-dasharray': '4 3' }));
    TR.forEach((t, n) => { const y = 6 + n * 43, j = r.judesiai[n], juosta = (a, b) => svg.append(S('rect', { x: x(a), y: y + 18, width: Math.max(2, x(b) - x(a) - 1), height: 12, rx: 3, fill: t.sp, opacity: 0.3 })); svg.append(S('text', { x: k, y: y + 10, 'font-size': 12.5, fill: '#1d2b2b', 'font-weight': 600 }, t.vardas)); let s0 = null; j.forEach((q, i) => { s0 ??= q.nuo; if (q.tipas === 'd' || i === j.length - 1) { juosta(s0, q.tipas === 'd' ? q.nuo : q.iki); s0 = null; } });
      j.filter(q => q.tipas === 'p').forEach(({ z: i, nuo }) => { const velu = veluoja(i, r.atv[i]), cx = x(nuo + PAIMTI / 2); svg.append(S('circle', { cx, cy: y + 24, r: 9, fill: SKUBA[ZM[i].s][2], stroke: velu ? '#1d2b2b' : '#fff', 'stroke-width': velu ? 2.5 : 1.5 }, S('title', {}, r.atv[i] == null ? `Sužeistasis ${i + 1}: paimtas ${mm(r.paimta[i])}` : `Sužeistasis ${i + 1}: paimtas ${mm(r.paimta[i])}, pas medikus ${mm(r.atv[i])}`)), S('text', { x: cx, y: y + 28.5, 'font-size': 12, 'font-weight': 680, fill: '#fff', 'text-anchor': 'middle' }, String(i + 1))); }); });
    zymeklis = S('line', { y1: 0, y2: 136, stroke: '#1d2b2b', 'stroke-width': 2 }); svg.append(zymeklis); grafikas.replaceChildren(svg, h('p.maz.pilka', 'Minutės nuo pradžios. Skritulys rodo, kada žmogus paimamas, tamsus apvadas – kad pas medikus pateks per vėlai.' + (vykd?.kada.length ? ' Raudona linija – kada pasikeitė keliai.' : '')));
  }
  function piestiMars() { pakeisti(marsrutai, R().judesiai.flatMap((e, t) => { const m = e.filter(j => j.tipas === 'v'); return m.length ? [S('path', { d: m.map(j => `M${j.a[0] + (t - 1) * 5} ${j.a[1] + (t - 1) * 5}L${j.b[0] + (t - 1) * 5} ${j.b[1] + (t - 1) * 5}`).join(''), stroke: TR[t].sp, 'stroke-width': 5, opacity: 0.75 })] : []; })); }

  let juosta;
  const mm = v => minutes(v) + ' min.', blogai = v => v ? { color: 'var(--blogai)' } : {};
  const M = (kl, veik, t, k) => h('button.mygt' + kl, { type: 'button', onclick: veik, ...k }, t);
  // Lentelė: keli planai greta. Kas blogiau už pirmą stulpelį – raudonai, kas geriau – žaliai
  const lentele = (antr, planai) => { const e = (t, f, rodyti = String) => { const v = planai.map(f); return h('tr', h('td', t), v.map((x, i) => h('td.sk', { style: { fontWeight: i ? 650 : 400, color: i && x > v[0] ? 'var(--blogai)' : i && x < v[0] ? 'var(--gerai)' : '' } }, rodyti(x)))); };
    return h('table', h('tr', h('th', ''), antr.map(a => h('th.sk', { style: { whiteSpace: 'normal' } }, a))), planai.some(r => r.nenuvezti) && e('Nenuvežti', r => r.nenuvezti), e('Vėluoja', r => r.veluoja), e('Paskutinis atvyksta', r => minutes(r.pabaiga), v => v + ' min.')); };
  function kaina() {
    const { t, be, po } = vykd.ivykis; return h('div', h('h3', 'Kiek kainavo įvykis'), h('p.pilka.maz', `Keliai pasikeitė ${min(t)}.`), lentele(['Planuota', po ? 'Jei nebūtum perplanavęs' : 'Dabar', po && 'Dabar'].filter(Boolean), [vykd.rez0, be, po].filter(Boolean)));
  }
  function palyginti() {
    const s = siulo, a = rez, b = s.rez, Z = ZM.filter(z => s.B.atv[z.i] == null), sk = z => a.atv[z] == null || b.atv[z] == null ? null : minutes(b.atv[z]) - minutes(a.atv[z]), kiek = f => Z.filter(z => sk(z.i) != null && f(sk(z.i))).length, nauji = Z.filter(z => a.atv[z.i] == null && b.atv[z.i] != null).length;
    const kas = (r, z) => { const t = veza(r, z); return h('td.sk', t < 0 ? 'neveža' : [h('span', { style: blogai(veluoja(z, r.atv[z])) }, r.atv[z] == null ? '–' : mm(r.atv[z])), h('br'), h('span.pilka.maz', TR[t].vardas)]); };
    const skirt = z => { const d = sk(z), nauj = a.atv[z] == null && b.atv[z] != null; return h('td.sk', { style: { fontWeight: 650, whiteSpace: 'normal', color: nauj || d < 0 ? 'var(--gerai)' : d > 0 ? 'var(--blogai)' : '' } }, nauj ? 'nuveš' : d == null ? '–' : d === 0 ? 'tiek pat' : [d < 0 ? `${-d} min.` : `${d} min.`, h('br'), h('span.maz', { style: { fontWeight: 400 } }, d < 0 ? 'anksčiau' : 'vėliau')]); };
    return h('div', { style: { display: 'grid', gap: '12px' } }, h('h2', 'Mano planas ir siūlomas'), vykd && h('p.pilka', `Perplanuojama ${min(s.B.t)}. Kas jau įvyko, nesikeičia.`), lentele(['Mano', 'Siūlomas'], [a, b]),
      h('p', [`Anksčiau atvyks: ${kiek(d => d < 0)}, vėliau: ${kiek(d => d > 0)}, tiek pat: ${kiek(d => d === 0)}.`, nauji > 0 && ` Papildomai nuvežtų: ${nauji}.`]),
      h('div.eile', M('.pagr', imti, 'Imti siūlomą'), M('', () => { beSiulomo(); piestiSkyd(); }, 'Palikti mano')),
      h('div', h('h3', { style: { marginBottom: '8px' } }, 'Žemėlapyje rodyti'), pasirinkimas([['mano', 'Mano'], ['siulomas', 'Siūlomą']], s.rodo, v => { s.rodo = v; piestiMars(); piestiGrafika(); piesti(); }, 'Žemėlapyje rodyti')), grafikas,
      h('div', h('h3', 'Kas pasikeistų kiekvienam'), h('table', h('tr', h('th', 'Nr.'), h('th.sk', 'Mano'), h('th.sk', 'Siūlomas'), h('th.sk', 'Skirtumas')), Z.map(z => h('tr', h('td', h('b', { style: { display: 'inline-grid', placeItems: 'center', width: '28px', height: '28px', borderRadius: '50%', color: '#fff', background: SKUBA[z.s][2] }, title: SKUBA[z.s][0] }, String(z.i + 1))), kas(a, z.i), kas(b, z.i), skirt(z.i))))));
  }
  // Įsimintas planas: pataisai dabartinį ir matai, ar pagerėjo
  function lyginti() {
    const st = r => ({ pr: r.atv.filter(a => a != null).length, vel: r.veluoja, vid: r.vidurkis, pab: r.pabaiga }), d = st(rez), a = issaugotas, e = (t, x, y, f = String) => h('tr', h('td', t), h('td.sk', x == null ? '–' : f(x)), h('td.sk', h('b', y == null ? '–' : f(y))));
    return h('div', h('h3', 'Planų palyginimas'), a && h('table', { style: { marginTop: '6px' } }, h('tr', h('th', ''), h('th.sk', 'Įsimintas'), h('th.sk', 'Dabar')), e('Priskirta', a.pr, d.pr), e('Vėluoja', a.vel, d.vel), e('Skubūs atvyksta vidutiniškai', a.vid, d.vid, mm), e('Paskutinis atvyksta', a.pab, d.pab, mm)), h('div.eile', { style: { marginTop: '8px' } }, M('', () => { issaugotas = { ...st(rez), planas: planas.map(e => [...e]) }; piestiSkyd(); }, a ? 'Įsiminti dabartinį' : 'Įsiminti šį planą'), a && M('', () => keisti(() => { planas = a.planas.map((e, t) => e.filter(z => pasiekia(B, t, z))); }), 'Grįžti prie įsiminto')));
  }
  function apieZmogu(z, f) {
    const kas = veza(rez, z.i), jau = jauPaimtas(f.B, z.i);
    return h('div', { style: { display: 'grid', gap: '10px', padding: '12px', border: `2px solid ${SKUBA[z.s][2]}`, borderRadius: '10px' } }, h('h2', `Sužeistasis ${z.i + 1}`), h('p', `${SKUBA[z.s][0]}: pas medikus turi patekti per ${SKUBA[z.s][1]} min.`),
      jau ? h('p', f.B.atv[z.i] != null ? `Jau pas medikus: ${mm(f.B.atv[z.i])}` : rez.atv[z.i] == null ? `Jau paimtas. Veža: ${TR[kas].vardas}, bet kelio pas medikus nėra.` : `Jau paimtas. Veža: ${TR[kas].vardas}, atvyks: ${mm(rez.atv[z.i])}`)
        : [h('h3', 'Kas jį veža?'), h('div.eile', TR.map(t => M('', () => priskirti(z.i, t.id), t.vardas + (pasiekia(f.B, t.id, z.i) ? '' : ' (neprivažiuoja)'), { 'aria-pressed': kas === t.id, disabled: !pasiekia(f.B, t.id, z.i) })), kas >= 0 && M('', () => priskirti(z.i, null), 'Nebevežti'))]);
  }
  function apieTransporta(t, k, f) {
    const maz = (t, veik, et) => M('', veik, t, { 'aria-label': et, style: { minHeight: '40px', padding: '4px 11px' } }), jau = f.B.tr[k].buvo, liko = f.planas[k].filter(z => z >= 0), perkelti = (i, d) => keisti(() => { const e = planas[k], n = e.indexOf(i), m = n + d; if (n >= 0 && e[m] >= 0) [e[m], e[n]] = [e[n], e[m]]; });
    const eil = (i, n) => { const paimtas = n < jau.length, v = veluoja(i, rez.atv[i]), sk = SKUBA[ZM[i].s]; return h('tr', h('td', { style: { verticalAlign: 'middle' } }, h('b', `${n + 1}. Sužeistasis ${i + 1}`), h('br'), h('span.maz', { style: { color: v ? 'var(--blogai)' : 'var(--pilka)' } }, `${f.B.atv[i] != null ? 'Pas medikus' : paimtas ? 'Jau paimtas' : sk[0]}, ${rez.atv[i] == null ? 'grįžti negali' : `${f.B.atv[i] != null ? 'atvyko' : 'atvyksta'} ${mm(rez.atv[i])}`}${v ? `, vėluoja ${mm(minutes(rez.atv[i]) - sk[1])}` : ''}`)), h('td.sk', !paimtas && !eina && [maz('↑', () => i !== liko[0] && perkelti(i, -1), 'Vežti anksčiau'), ' ', maz('↓', () => i !== liko.at(-1) && perkelti(i, 1), 'Vežti vėliau')])); };
    return h('div', h('h3', { style: { borderLeft: `8px solid ${t.sp}`, paddingLeft: '8px' } }, t.vardas, h('span.pilka.maz', { style: { fontWeight: 400 } }, '  ' + t.apie)), jau.length + liko.length ? h('table', [...jau, ...liko].map(eil)) : h('p.pilka.maz', vykd && B.t > 0 ? 'Nieko neveža.' : 'Dar nieko neveža.'),
      vykd && !eina && liko.length > 0 && galiGrizti(f.B, k) && h('label.zyma', h('input', { type: 'checkbox', checked: f.planas[k][0] === GRIZTI, onchange: () => keisti(() => { const e = planas[k]; e[0] === GRIZTI ? e.shift() : e.unshift(GRIZTI); }) }), h('span', 'Pirma nuvežti jau paimtus')));
  }
  function piestiSkyd() {
    piestiMars(); piestiGrafika(); piestiKliutis(); const pr = rez.judesiai.flat().filter(q => q.z != null).length, z = zym == null ? null : ZM[zym], f = F(), galas = vykd && laikas >= rez.galas, liko = ZM.filter(q => rez.atv[q.i] == null).map(q => q.i);
    const iki = Math.max(rez.galas, siulo?.rez.galas ?? 0); juosta = slankiklis('Laikas', { min: 0, max: iki, step: 'any', value: laikas, rodyti: mm, onchange: v => { eina = false; v = Math.min(v, iki); if (siulo) laikas = v; else if (!eiti(v)) return; piesti(); } }); juosta.addEventListener('change', () => { if (vykd && !siulo) { piestiSkyd(); juosta.querySelector('input').focus({ preventScroll: true }); } });
    const grotT = () => !vykd ? 'Paleisti planą' : eina ? 'Sustabdyti' : galas ? 'Rodyti iš naujo' : 'Tęsti', perpl = vykd && !baigta(), grot = M(perpl && vykd.ivykis && !vykd.ivykis.po && !eina ? '' : '.pagr', leisti, grotT(), { disabled: !vykd && !pr });
    const bukle = zinute || (eina ? 'Planas vykdomas. Paspausk kelią žemėlapyje, ir jis tuoj pat užsidarys.' : galas ? (liko.length ? `Planas įvykdytas. Pas medikus nepateko: ${sar(liko)}.` : `Planas įvykdytas. Laiku atvyko ${10 - rez.veluoja} iš 10.`) : `Sustabdyta ${min(laikas)}. Gali uždaryti kelią, perplanuoti arba tęsti.`);
    if (siulo) { pakeisti(skyd, palyginti(), juosta); return piesti(); }
    pakeisti(skyd,
      z && apieZmogu(z, f), vykd ? h('p.pran', { role: 'status' }, bukle) : !z && h('p.pran', pr === 0 ? 'Paspausk sužeistąjį žemėlapyje ir parink, kas jį veža. Arba leisk planą pasiūlyti.' : pr < 10 ? `Dar nepriskirti: ${sar(ZM.filter(q => veza(rez, q.i) < 0).map(q => q.i))}.` : 'Visi priskirti. Paleisk planą ir pažiūrėk, kas atvyksta laiku.'),
      grazinti && h('div.eile', h('span', 'Naudojamas siūlomas planas.'), M('', () => { const g = grazinti; laikas = B.t; keisti(() => { planas = g; }); }, 'Grąžinti mano')),
      !vykd?.ivykis && h('div.rodikliai', h('div', h('b', `${pr} iš 10`), h('span', 'priskirta')), h('div', h('b', { style: blogai(rez.veluoja) }, String(rez.veluoja)), h('span', 'vėluoja')), h('div', h('b', pr ? mm(rez.pabaiga) : '–'), h('span', 'paskutinis atvyksta'))),
      !vykd && zinute && h('p.pran', { role: 'status' }, zinute), vykd?.ivykis && kaina(),
      h('div.eile', perpl && !eina && M(vykd.ivykis && !vykd.ivykis.po ? '.pagr' : '', pasiulyti, 'Perplanuoti nuo dabar'), grot, !vykd && M('', pasiulyti, 'Pasiūlyti planą'), !vykd && pr > 0 && M('.tekst', () => keisti(() => { planas = [[], [], []]; }), 'Išvalyti'), vykd && M('.tekst', iPradzia, 'Grįžti į pradžią')), pr > 0 && juosta, pr > 0 && grafikas,
      !baigta() && h('div', { style: { display: 'grid', gap: '8px' } }, h('h3', 'O jei kelias nepravažiuojamas?'), h('p.pilka.maz', vykd ? 'Paspausk kelią žemėlapyje. Transportas tęs iš ten, kur tuo metu yra.' : 'Paspausk bet kurį kelią žemėlapyje, ir maršrutai persiskaičiuos.'), h('div.eile', M('', () => uzdarytiKelia(3), 'Uždarytas vidurinis tiltas', { 'aria-pressed': uzd.has(3) }), uzd.size > 0 && M('', () => { for (const k of uzd) uzdarytiKelia(k); }, 'Atidaryti visus kelius')),
        !vykd && h('label.zyma', h('input', { type: 'checkbox', checked: netiketas, onchange: e => { netiketas = e.target.checked; } }), h('span', 'Netikėtas įvykis: vykdant planą vienas kelias užsidarys'))),
      !vykd && pr > 0 && lyginti(), TR.map((t, k) => apieTransporta(t, k, f)),
      h('p.pilka.maz', 'Vietovė, laikai ir skubumo ribos išgalvoti. Siūlomas planas – paprasta paieška, ne medikų rekomendacija.')); piesti();
  }
  vieta.testas = { B: () => B, planas: () => planas, rez: () => rez, laikas: () => laikas, uzd: () => uzd, vykd: () => vykd, siulo: () => siulo, eiti: v => { eina = false; if (eiti(Math.min(v, rez.galas))) piestiSkyd(); }, uzdarytiKelia, KEL, TR, ZM };
  let pries = performance.now();
  (function ciklas() { if (!gyvas) return; kadras = requestAnimationFrame(ciklas); const t = performance.now(), dt = (t - pries) / 1000; pries = t; if (!eina) return; if (!eiti(Math.min(rez.galas, laikas + Math.min(dt, 0.2) * (maziauJudesio ? 20 : 4)))) return; juosta.nustatyti(laikas); piesti(); if (laikas >= rez.galas) { eina = false; piestiSkyd(); } })();
  piestiSkyd();
  let W0 = skyd.clientWidth; const st = new ResizeObserver(() => { if (Math.abs(skyd.clientWidth - W0) < 3) return; W0 = skyd.clientWidth; piestiGrafika(); piesti(); }); st.observe(skyd);
  return () => { gyvas = false; cancelAnimationFrame(kadras); st.disconnect(); };
}
