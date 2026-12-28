// Rankos tikslumas: žmogus veda liniją, demo parodo judesio kreivę ir balą. Balo formulė – tik pavyzdys.
import { h, pakeisti, pasirinkimas, skaicius, maziauJudesio } from '../../js/ui.js';

const N = 400, FORMOS = {
  pjuvis: ['Tiesi', t => [0.12 + 0.76 * t, 0.5]],
  lankas: ['Lankas', t => [0.5 - 0.37 * Math.cos(Math.PI * t), 0.72 - 0.44 * Math.sin(Math.PI * t)]],
  banga: ['Banga', t => [0.1 + 0.8 * t, 0.5 + 0.25 * Math.sin(t * Math.PI * 3)]],
  spirale: ['Spiralė', t => { const a = t * Math.PI * 4.2, r = 0.09 + 0.3 * t; return [0.5 + r * Math.cos(a) * 0.95, 0.5 + r * Math.sin(a)]; }],
};
const PLOCIAI = { platus: ['Platus', 18], vidutinis: ['Vidutinis', 11], siauras: ['Siauras', 6] };
const SVG = 'http://www.w3.org/2000/svg', S = (z, s, ...v) => { const e = document.createElementNS(SVG, z); for (const k in s) e.setAttribute(k, s[k]); e.append(...v); return e; };

export default function (vieta) {
  const drobe = h('canvas', { style: { touchAction: 'none', cursor: 'crosshair', width: '100%', height: '100%' }, 'aria-label': 'Piešimo laukas' }), scena = h('div.scena', { style: { background: '#f3efe8' } }, drobe), skyd = h('div.skyd');
  vieta.append(h('div.dalys', scena, skyd));
  const g = drobe.getContext('2d'); let W = 0, H = 0, forma = 'lankas', plotis = 'vidutinis', kelias = [], pedsakas = [], busena = 'laukia', idx = 0, rez = null, zymeklis = null, kartai = [], kadras = 0;
  const virs = h('input', { type: 'checkbox', checked: matchMedia('(pointer: coarse)').matches }); let poslinkis = 0;
  const tol = () => PLOCIAI[plotis][1];
  function matmenys() { const r = Math.min(devicePixelRatio, 2); W = scena.clientWidth; H = scena.clientHeight; if (!W) return; drobe.width = W * r; drobe.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); const m = Math.min(W, H * 1.5), ax = (W - m) / 2, ay = (H - m / 1.5) / 2; kelias = Array.from({ length: N + 1 }, (_, i) => { const [x, y] = FORMOS[forma][1](i / N); return [ax + x * m, ay + y * m / 1.5]; }); if (busena !== 'laukia') { busena = 'laukia'; pedsakas = []; rez = null; rodyti(); } piesti(); }
  const st = new ResizeObserver(matmenys); st.observe(scena);

  function linija(t, sp, pl) { g.strokeStyle = sp; g.lineWidth = pl; g.lineCap = g.lineJoin = 'round'; g.beginPath(); t.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
  function piesti(pabrezti) {
    g.clearRect(0, 0, W, H); linija(kelias, '#e6d3c4', tol() * 2); g.setLineDash([2, 9]); linija(kelias, '#8d6f5c', 2); g.setLineDash([]);
    for (let i = 1; i < pedsakas.length; i++) linija([pedsakas[i - 1], pedsakas[i]], pedsakas[i].n > tol() ? '#a3322b' : '#245a50', pedsakas[i].n > tol() ? 5 : 3.5);
    const taskas = (p, sp, t) => { g.fillStyle = sp; g.beginPath(); g.arc(p[0], p[1], 13, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '640 14px Commissioner, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, p[0], p[1] + 1); };
    taskas(kelias[N], '#53645f', 'B'); if (busena === 'laukia') { g.strokeStyle = '#245a50'; g.lineWidth = 2; g.beginPath(); g.arc(...kelias[0], 20 + (maziauJudesio ? 0 : Math.sin(performance.now() / 350) * 4), 0, 7); g.stroke(); } taskas(kelias[0], '#245a50', 'A');
    if (zymeklis && busena === 'veda') { g.strokeStyle = '#1d2b2b'; g.lineWidth = 2; g.beginPath(); g.arc(...zymeklis, 7, 0, 7); g.stroke(); }
    if (pabrezti) { g.fillStyle = '#1d2b2b'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(pabrezti[0], pabrezti[1], 8, 0, 7); g.fill(); g.stroke(); }
  }
  (function mirgeti() { kadras = requestAnimationFrame(mirgeti); if (busena === 'laukia' && !maziauJudesio && W) piesti(); })();

  const vietaE = e => { const r = drobe.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top - poslinkis]; };
  function prideti(p, t) {
    let maz = 1e9, m = idx; for (let i = Math.max(0, idx - 12); i <= Math.min(N, idx + 45); i++) { const d = Math.hypot(kelias[i][0] - p[0], kelias[i][1] - p[1]); if (d < maz) { maz = d; m = i; } }
    idx = Math.max(idx, m); const a = kelias[Math.max(0, m - 1)], b = kelias[Math.min(N, m + 1)], z = Math.sign((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) || 1;
    pedsakas.push(Object.assign([p[0], p[1]], { t, n: maz, z: maz * z })); if (idx >= N - 3 && Math.hypot(p[0] - kelias[N][0], p[1] - kelias[N][1]) < 16) baigti();
  }
  drobe.addEventListener('pointerdown', e => {
    poslinkis = e.pointerType === 'touch' && virs.checked ? 56 : 0; let p = vietaE(e); const prie = q => Math.hypot(q[0] - kelias[0][0], q[1] - kelias[0][1]);
    if (poslinkis && prie(p) > 34 && prie([p[0], p[1] + poslinkis]) < 34) { poslinkis = 0; p = vietaE(e); }
    if (prie(p) > 34) { zinute.textContent = 'Pradėk nuo taško A.'; return; }
    drobe.setPointerCapture(e.pointerId); busena = 'veda'; pedsakas = []; idx = 0; rez = null; zymeklis = p; prideti(p, e.timeStamp); piesti();
  });
  drobe.addEventListener('pointermove', e => { if (busena !== 'veda') return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) if (busena === 'veda') { zymeklis = vietaE(q); prideti(zymeklis, q.timeStamp); } piesti(); });
  const pakelta = () => { if (busena !== 'veda') return; busena = 'laukia'; pedsakas = []; rodyti(); zinute.textContent = 'Linija nutrūko nepasiekus taško B. Pabandyk dar kartą nuo A.'; };
  drobe.addEventListener('pointerup', pakelta); drobe.addEventListener('pointercancel', pakelta);

  function baigti() {
    busena = 'baigta'; const t0 = pedsakas[0].t, trukme = Math.max(0.05, (pedsakas.at(-1).t - t0) / 1000), M = 90;
    // Tolygūs laiko žingsniai: nuokrypis ir greitis
    let j = 0; const e = Array.from({ length: M + 1 }, (_, i) => { const t = t0 + trukme * 1000 * i / M; while (j < pedsakas.length - 2 && pedsakas[j + 1].t < t) j++; const a = pedsakas[j], b = pedsakas[Math.min(j + 1, pedsakas.length - 1)], f = b.t > a.t ? Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))) : 0, L = (x, y) => x + (y - x) * f; return { t: trukme * i / M, x: L(a[0], b[0]), y: L(a[1], b[1]), n: L(a.n, b.n), z: L(a.z, b.z) }; });
    e.forEach((p, i) => { const a = e[Math.max(0, i - 2)], b = e[Math.min(M, i + 2)]; p.v = Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1e-3, b.t - a.t); });
    const vid = e.reduce((s, p) => s + p.n, 0) / e.length, did = e.reduce((a, p) => p.n > a.n ? p : a), lauke = e.filter(p => p.n > tol()).length / e.length;
    const dreb = Math.sqrt(e.slice(2, -2).reduce((s, p, i) => s + (p.z - (e[i].z + e[i + 1].z + e[i + 3].z + e[i + 4].z) / 4) ** 2, 0) / (M - 3));
    const vv = e.reduce((s, p) => s + p.v, 0) / e.length, svyr = Math.sqrt(e.slice(4, -4).reduce((s, p) => s + (p.v - vv) ** 2, 0) / (M - 7)) / vv, r = x => Math.round(Math.max(0, Math.min(100, x)));
    const tiksl = r(100 - vid * 7 - lauke * 40), ramu = r(100 - dreb * 28), tolyg = r(112 - svyr * 90);
    rez = { e, trukme, vid, did, lauke, tiksl, ramu, tolyg, balas: Math.round(tiksl * 0.6 + ramu * 0.25 + tolyg * 0.15) }; kartai.unshift({ balas: rez.balas, forma: FORMOS[forma][0], plotis: PLOCIAI[plotis][0], trukme, vid }); kartai = kartai.slice(0, 6); piesti(); rodyti(); skyd.scrollTop = 0;
  }

  // Vienos eilutės kreivė su kryžiuku ir reikšme užvedus
  function kreive(pavad, gauti, vnt, riba) {
    const w = 360, a = 120, k = 34, ap = 20, vi = 10, e = rez.e, mx = Math.max(...e.map(gauti), riba ? riba * 1.25 : 0) * 1.08, X = t => k + (w - k - 8) * t / rez.trukme, Y = v => a - ap - (a - ap - vi) * v / mx;
    const zing = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find(z => mx / z <= 3.5) || mx, el = [];
    for (let v = 0; v <= mx; v += zing) el.push(S('line', { x1: k, x2: w - 8, y1: Y(v), y2: Y(v), stroke: '#dfe5e2' }), S('text', { x: k - 6, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 12, fill: '#53645f' }, String(v)));
    el.push(S('text', { x: k, y: a - 3, 'font-size': 12, fill: '#53645f' }, '0 s'), S('text', { x: w - 8, y: a - 3, 'text-anchor': 'end', 'font-size': 12, fill: '#53645f' }, skaicius(rez.trukme, 1) + ' s'));
    if (riba) el.push(S('line', { x1: k, x2: w - 8, y1: Y(riba), y2: Y(riba), stroke: '#8d6f5c', 'stroke-dasharray': '4 4' }), S('text', { x: w - 8, y: Y(riba) - 5, 'text-anchor': 'end', 'font-size': 12, fill: '#6b5242' }, 'tako kraštas'));
    el.push(S('path', { d: e.map((p, i) => (i ? 'L' : 'M') + X(p.t).toFixed(1) + ' ' + Y(gauti(p)).toFixed(1)).join(''), fill: 'none', stroke: '#245a50', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
    const vert = S('line', { y1: vi, y2: a - ap, stroke: '#1d2b2b', 'stroke-width': 1, visibility: 'hidden' }), tsk = S('circle', { r: 5, fill: '#245a50', stroke: '#f8faf9', 'stroke-width': 2, visibility: 'hidden' }), isv = h('output.maz', { style: { fontVariantNumeric: 'tabular-nums', fontWeight: 560 } });
    const svg = S('svg', { viewBox: `0 0 ${w} ${a}`, style: 'width:100%;display:block;touch-action:pan-y', role: 'img', 'aria-label': `${pavad}: didžiausia reikšmė ${skaicius(Math.max(...e.map(gauti)), 1)} ${vnt}` }, ...el, vert, tsk);
    svg.addEventListener('pointermove', ev => { const r = svg.getBoundingClientRect(), t = ((ev.clientX - r.left) / r.width * w - k) / (w - k - 8), p = e[Math.round(Math.max(0, Math.min(1, t)) * (e.length - 1))]; for (const q of [vert, tsk]) q.setAttribute('visibility', 'visible'); vert.setAttribute('x1', X(p.t)); vert.setAttribute('x2', X(p.t)); tsk.setAttribute('cx', X(p.t)); tsk.setAttribute('cy', Y(gauti(p))); isv.textContent = `${skaicius(p.t, 1)} s: ${skaicius(gauti(p), 1)} ${vnt}`; piesti([p.x, p.y]); });
    svg.addEventListener('pointerleave', () => { for (const q of [vert, tsk]) q.setAttribute('visibility', 'hidden'); isv.textContent = ''; if (rez) piesti(); });
    return h('div', h('div', { style: { display: 'flex', justifyContent: 'space-between', gap: '8px' } }, h('h3', pavad), isv), svg);
  }
  const zinute = h('p.pran', { role: 'status' });
  const patarimas = () => rez.lauke > 0.15 ? 'Dažnai išvažiuota už tako. Vesk lėčiau, kol linija liks viduje.' : rez.ramu < 60 ? 'Linija virpa. Pabandyk atremti riešą.' : rez.tolyg < 55 ? 'Greitis labai svyruoja. Vesk vienu tempu.' : 'Judesys ramus ir tikslus. Pabandyk siauresnį taką.';
  function rodyti() {
    const pr = busena === 'baigta'; zinute.textContent = pr ? patarimas() : 'Prispausk ties A ir neatkeldamas vesk iki B.';
    pakeisti(skyd, pr && h('div.rodikliai', h('div', h('b', { style: { fontSize: '40px' } }, String(rez.balas)), h('span', 'balas iš 100')), h('div', h('b', String(rez.tiksl)), h('span', 'tikslumas')), h('div', h('b', String(rez.ramu)), h('span', 'ramumas')), h('div', h('b', String(rez.tolyg)), h('span', 'tolygumas'))), zinute,
      pr && h('button.mygt.pagr', { style: { alignSelf: 'start' }, onclick: () => { busena = 'laukia'; pedsakas = []; rez = null; rodyti(); piesti(); } }, 'Vesti dar kartą'),
      pr && kreive('Nuokrypis nuo linijos', p => p.n, 'px', tol()), pr && kreive('Judesio greitis', p => p.v, 'px/s'),
      h('div', h('h3', { style: { marginBottom: '8px' } }, 'Linija'), pasirinkimas(Object.entries(FORMOS).map(([k, v]) => [k, v[0]]), forma, f => { forma = f; nauja(); }, 'Linijos forma')), h('div', h('h3', { style: { marginBottom: '8px' } }, 'Takas'), pasirinkimas(Object.entries(PLOCIAI).map(([k, v]) => [k, v[0]]), plotis, p => { plotis = p; nauja(); }, 'Tako plotis')),
      h('label.zyma', virs, 'Liečiant rodyti žymeklį virš piršto, kad pirštas neuždengtų linijos'),
      kartai.length > 1 && h('div', h('h3', 'Paskutiniai bandymai'), h('table', h('tr', h('th', 'Linija'), h('th', 'Takas'), h('th.sk', 'Laikas'), h('th.sk', 'Balas')), kartai.map(k => h('tr', h('td', k.forma), h('td', k.plotis), h('td.sk', skaicius(k.trukme, 1) + ' s'), h('td.sk', h('b', String(k.balas))))))),
      h('p.pilka.maz', 'Balas: 60 % tikslumas, 25 % ramumas, 15 % tolygumas. Formulė sugalvota demonstracijai, chirurgo įgūdžių ji nevertina.'));
  }
  const nauja = () => { busena = 'laukia'; pedsakas = []; rez = null; matmenys(); rodyti(); };
  rodyti();
  vieta.testas = { kelias: () => { const r = drobe.getBoundingClientRect(); return kelias.map(p => [p[0] + r.left, p[1] + r.top]); } };
  return () => { cancelAnimationFrame(kadras); st.disconnect(); };
}
