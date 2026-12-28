// Rankos tikslumas: trys pratimai (linija, siūlės, sekimas), judesio kreivė, balas ir pažanga. Balo formulės – tik pavyzdys.
import { t as versk } from '../../js/kalba.js';
import { padelis, irankis, siule } from './laukas.js';
import { h, pakeisti, pasirinkimas, slankiklis, skaicius, maziauJudesio } from '../../js/ui.js';

const N = 400, FORMOS = {
  pjuvis: ['Tiesi', t => [0.12 + 0.76 * t, 0.5]],
  lankas: ['Lankas', t => [0.5 - 0.37 * Math.cos(Math.PI * t), 0.72 - 0.44 * Math.sin(Math.PI * t)]],
  banga: ['Banga', t => [0.1 + 0.8 * t, 0.5 + 0.25 * Math.sin(t * Math.PI * 3)]],
  spirale: ['Spiralė', t => { const a = t * Math.PI * 4.2, r = 0.09 + 0.3 * t; return [0.5 + r * Math.cos(a) * 0.95, 0.5 + r * Math.sin(a)]; }],
};
const PLOCIAI = { platus: ['Platus', 18], vidutinis: ['Vidutinis', 11], siauras: ['Siauras', 6] };
const PRATIMAI = { linija: ['Linija', 'Prispausk ties A ir neatkeldamas vesk iki B.'], siules: ['Siūlės', 'Prispausk ties tamsiu tašku, tempk per žaizdą iki šviesaus ir atleisk.'], sekimas: ['Sekimas', 'Prispausk ratuką ir 12 sekundžių laikyk žymeklį jo viduje.'] }, SIULIU = 6, SEKTI = 12, RAKTAS = 'zpc-ranka';
const FORMULE = { linija: 'Balas: 60 % tikslumas, 25 % ramumas, 15 % tolygumas.', siules: 'Balas: 70 % tikslumas, 30 % vienodas tempas.', sekimas: 'Balas: 60 % tikslumas, 40 % laikas rato viduje.' }, RANKOS = { d: ['Dešinė', '#00806a'], k: ['Kairė', '#c9671f'] };
const SVG = 'http://www.w3.org/2000/svg', S = (z, s, ...v) => { const e = document.createElementNS(SVG, z); for (const k in s) e.setAttribute(k, s[k]); e.append(...v); return e; };

export default function (vieta) {
  const drobe = h('canvas', { style: { touchAction: 'none', cursor: 'crosshair', width: '100%', height: '100%' }, 'aria-label': 'Piešimo laukas' }), scena = h('div.scena', { style: { background: '#f3efe8' } }, drobe), skyd = h('div.skyd');
  vieta.append(h('div.dalys', scena, skyd));
  const g = drobe.getContext('2d'); let W = 0, H = 0, forma = 'lankas', plotis = 'vidutinis', kelias = [], pedsakas = [], busena = 'laukia', idx = 0, rez = null, zymeklis = null, kartai = [], kadras = 0, pratimas = 'linija', ranka = 'd', mm = 0, siuv = [], pries = 0, fonas = null, sekT = 0;
  try { const q = JSON.parse(localStorage.getItem(RAKTAS)); if (q) { kartai = Array.isArray(q.kartai) ? q.kartai.filter(k => Number.isFinite(k?.balas) && PRATIMAI[k.pratimas] && RANKOS[k.ranka]) : []; mm = +q.mm || 0; ranka = RANKOS[q.ranka] ? q.ranka : 'd'; } } catch { /* tuščia arba sugadinta */ }
  const irasyti = () => { try { localStorage.setItem(RAKTAS, JSON.stringify({ kartai: kartai.slice(0, 200), mm, ranka })); } catch { /* privatus langas */ } };
  const ilgis = (v, d = 1) => mm ? skaicius(v / mm, d) + ' mm' : skaicius(v, d) + ' px', vnt = () => mm ? 'mm' : 'px', m = () => Math.min(W, H * 1.5), vt = ([x, y]) => [(W - m()) / 2 + x * m(), (H - m() / 1.5) / 2 + y * m() / 1.5];
  // Siūlių taškų poros abipus žaizdos ir ramiai judantis ratas
  const pora = i => { const f = (i + 0.7) / (SIULIU + 0.4), x = 0.12 + 0.76 * f, y = 0.5 + 0.1 * Math.sin(f * 5), d = 0.11; return [vt([x - 0.012, y - d]), vt([x + 0.012, y + d])]; }, ratas = t => { const a = 0.35 + t * 0.62; return vt([0.5 + 0.33 * Math.sin(a) * Math.cos(a * 0.37), 0.5 + 0.27 * Math.sin(a * 1.63 + 0.6)]); }, rR = () => ({ platus: 30, vidutinis: 21, siauras: 14 })[plotis], sR = () => ({ platus: 15, vidutinis: 10, siauras: 6 })[plotis];
  const virs = h('input', { type: 'checkbox', checked: matchMedia('(pointer: coarse)').matches }); let poslinkis = 0;
  const tol = () => PLOCIAI[plotis][1];
  function matmenys() { const r = Math.min(devicePixelRatio, 2); W = scena.clientWidth; H = scena.clientHeight; if (!W) return; drobe.width = W * r; drobe.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); kelias = Array.from({ length: N + 1 }, (_, i) => vt(FORMOS[forma][1](i / N))); fonas = padelis(W, H, r, [...vt([0, 0]), m(), m() / 1.5]); if (busena !== 'laukia') { busena = 'laukia'; pedsakas = []; siuv = []; rez = null; rodyti(); } piesti(); }
  const st = new ResizeObserver(matmenys); st.observe(scena);

  function linija(t, sp, pl) { g.strokeStyle = sp; g.lineWidth = pl; g.lineCap = g.lineJoin = 'round'; g.beginPath(); t.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
  const taskas = (p, sp, t, r = 13) => { g.fillStyle = sp; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); if (!t) return; g.fillStyle = '#fff'; g.font = '640 14px Commissioner, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, p[0], p[1] + 1); }, ziedas = (p, r, sp = '#1d2b2b', w = 2) => { g.strokeStyle = sp; g.lineWidth = w; g.beginPath(); g.arc(p[0], p[1], Math.max(1, r), 0, 7); g.stroke(); }, mirga = () => maziauJudesio ? 0 : Math.sin(performance.now() / 350) * 4;
  function piesti(pabrezti) {
    g.clearRect(0, 0, W, H); if (fonas) g.drawImage(fonas, 0, 0, W, H);
    if (pratimas === 'linija') {
      linija(kelias, 'rgba(255,244,234,.62)', tol() * 2); g.setLineDash([2, 9]); linija(kelias, '#7d4f3c', 2); g.setLineDash([]);
      for (let i = 1; i < pedsakas.length; i++) linija([pedsakas[i - 1], pedsakas[i]], pedsakas[i].n > tol() ? '#a3322b' : '#245a50', pedsakas[i].n > tol() ? 5 : 3.5);
      taskas(kelias[N], '#53645f', 'B'); if (busena === 'laukia') ziedas(kelias[0], 20 + mirga(), '#245a50'); taskas(kelias[0], '#245a50', 'A');
    } else if (pratimas === 'siules') {
      const z = Array.from({ length: 41 }, (_, i) => { const f = i / 40; return vt([0.12 + 0.76 * f, 0.5 + 0.1 * Math.sin(f * 5)]); }); linija(z, '#8a3b34', 7); linija(z, '#5c1f1d', 3);
      for (let i = 0; i < SIULIU; i++) { const [a, b] = pora(i), s = siuv[i], dabar = i === siuv.length && busena !== 'baigta'; if (s) { siule(g, s.a, s.b); for (const [q, v, e] of [[a, s.a, s.ea], [b, s.b, s.eb]]) { ziedas(q, sR(), 'rgba(29,43,43,.35)', 1.5); if (e > sR()) ziedas(v, 6, '#a3322b', 3); } } else { g.globalAlpha = dabar ? 1 : 0.45; ziedas(a, sR(), '#1d2b2b', 1.5); taskas(a, '#1d2b2b', '', 4); ziedas(b, sR(), '#1d2b2b', 1.5); taskas(b, '#fff8ef', '', 4); ziedas(b, 4, '#1d2b2b', 1.2); if (dabar && !pedsakas.length) ziedas(a, sR() + 9 + mirga(), '#245a50', 2.5); g.globalAlpha = 1; } }
      if (busena === 'veda' && pedsakas.length) siule(g, pedsakas[0], zymeklis, true);
    } else {
      const c = ratas(busena === 'veda' ? sekT : busena === 'baigta' ? SEKTI : 0), viduj = busena !== 'veda' || (pedsakas.at(-1)?.n ?? 0) <= rR(); if (busena === 'baigta') { for (let i = 1; i < pedsakas.length; i++) linija([pedsakas[i - 1], pedsakas[i]], pedsakas[i].n > rR() ? '#a3322b' : '#245a50', 2.5); } else { g.fillStyle = viduj ? 'rgba(248,250,249,.7)' : 'rgba(255,225,215,.85)'; g.beginPath(); g.arc(...c, rR(), 0, 7); g.fill(); ziedas(c, rR(), viduj ? '#245a50' : '#a3322b', 3); taskas(c, viduj ? '#245a50' : '#a3322b', '', 3); if (busena === 'laukia') ziedas(c, rR() + 9 + mirga(), '#245a50'); else { g.strokeStyle = '#1d2b2b'; g.lineWidth = 4; g.beginPath(); g.arc(...c, rR() + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sekT / SEKTI); g.stroke(); } }
    }
    if (zymeklis && busena === 'veda') irankis(g, zymeklis, pratimas === 'siules' ? 'adatkotis' : 'skalpelis', ranka === 'k');
    if (pabrezti) { g.fillStyle = '#1d2b2b'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(pabrezti[0], pabrezti[1], 8, 0, 7); g.fill(); g.stroke(); }
  }
  (function mirgeti() { kadras = requestAnimationFrame(mirgeti); if (busena === 'veda' && pratimas === 'sekimas') { const d = performance.now(); sekT = (d - pries) / 1000; const c = ratas(Math.min(SEKTI, sekT)); pedsakas.push(Object.assign([...zymeklis], { t: d, n: Math.hypot(zymeklis[0] - c[0], zymeklis[1] - c[1]), z: 0 })); if (sekT >= SEKTI) baigtiSekti(); else piesti(); } else if ((busena === 'laukia' || pratimas === 'siules' && busena !== 'baigta') && !maziauJudesio && W) piesti(); })();

  const vietaE = e => { const r = drobe.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top - poslinkis]; };
  function prideti(p, t) {
    let maz = 1e9, m = idx; for (let i = Math.max(0, idx - 12); i <= Math.min(N, idx + 45); i++) { const d = Math.hypot(kelias[i][0] - p[0], kelias[i][1] - p[1]); if (d < maz) { maz = d; m = i; } }
    idx = Math.max(idx, m); const a = kelias[Math.max(0, m - 1)], b = kelias[Math.min(N, m + 1)], z = Math.sign((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) || 1;
    pedsakas.push(Object.assign([p[0], p[1]], { t, n: maz, z: maz * z })); if (idx >= N - 3 && Math.hypot(p[0] - kelias[N][0], p[1] - kelias[N][1]) < 16) baigti();
  }
  const starto = () => pratimas === 'linija' ? [kelias[0], 34] : pratimas === 'siules' ? [pora(siuv.length)[0], 40] : [ratas(0), rR() + 14];
  drobe.addEventListener('pointerdown', e => {
    if (busena === 'baigta' || busena === 'veda') { if (busena === 'baigta') zinute.textContent = 'Spausk „Vesti dar kartą“.'; return; }
    const [st, rib] = starto(); poslinkis = e.pointerType === 'touch' && virs.checked ? 56 : 0; let p = vietaE(e); const prie = q => Math.hypot(q[0] - st[0], q[1] - st[1]);
    if (poslinkis && prie(p) > rib && prie([p[0], p[1] + poslinkis]) < rib) { poslinkis = 0; p = vietaE(e); }
    if (prie(p) > rib) { zinute.textContent = { linija: 'Pradėk nuo taško A.', siules: 'Pradėk nuo mirgančio taško.', sekimas: 'Pradėk nuo rato.' }[pratimas]; return; }
    drobe.setPointerCapture(e.pointerId); busena = 'veda'; pedsakas = []; idx = 0; rez = null; zymeklis = p; if (pratimas === 'linija') prideti(p, e.timeStamp); else pedsakas.push(Object.assign([...p], { t: performance.now(), n: 0, z: 0 })); if (pratimas === 'sekimas') { pries = performance.now(); sekT = 0; } piesti();
  });
  drobe.addEventListener('pointermove', e => { if (busena !== 'veda') return; if (pratimas === 'linija') { for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) if (busena === 'veda') { zymeklis = vietaE(q); prideti(zymeklis, q.timeStamp); } } else zymeklis = vietaE(e); piesti(); });
  const pakelta = e => {
    if (busena !== 'veda') return; busena = 'laukia';
    if (pratimas === 'siules' && e.type === 'pointerup') { // siūlė: kur įdurta ir kur išdurta
      const [a, b] = pora(siuv.length), p0 = pedsakas[0], p1 = zymeklis, atst = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]); pedsakas = []; if (atst(p1, b) > 60) { zinute.textContent = 'Siūlė nepasiekė šviesaus taško. Pakartok ją.'; piesti(); return; }
      const d = performance.now(); siuv.push({ a: [...p0], b: [...p1], ea: atst(p0, a), eb: atst(p1, b), t: (d - (siuv.length ? siuv.at(-1).kada : p0.t)) / 1000, kada: d, t0: p0.t }); if (siuv.length === SIULIU) baigtiSiuti(); else { zinute.textContent = `Siūlė ${siuv.length} iš ${SIULIU}.`; piesti(); } return;
    }
    pedsakas = []; zinute.textContent = pratimas === 'linija' ? 'Linija nutrūko nepasiekus taško B. Pabandyk dar kartą nuo A.' : pratimas === 'sekimas' ? 'Pakėlei per anksti. Pabandyk dar kartą.' : 'Siūlė nutrūko. Pakartok ją.'; piesti();
  };
  drobe.addEventListener('pointerup', pakelta); drobe.addEventListener('pointercancel', pakelta);
  const rib100 = x => Math.round(Math.max(0, Math.min(100, x)));
  function isaugoti(dalys, svoriai) { rez.dalys = dalys; rez.balas = Math.round(dalys.reduce((s, d, i) => s + d[1] * svoriai[i], 0)); busena = 'baigta'; kartai.unshift({ kada: Date.now(), pratimas, forma: pratimas === 'linija' ? forma : '', plotis, ranka, balas: rez.balas, trukme: rez.trukme, vid: rez.vid, did: rez.did, mm }); irasyti(); piesti(); rodyti(); skyd.scrollTop = 0; }
  function baigtiSiuti() { const kl = siuv.flatMap(s => [s.ea, s.eb]), vid = kl.reduce((a, b) => a + b) / kl.length, tt = siuv.map(s => s.t), vt = tt.reduce((a, b) => a + b) / tt.length, sv = Math.sqrt(tt.reduce((s, t) => s + (t - vt) ** 2, 0) / tt.length) / vt; rez = { vid, did: Math.max(...kl), trukme: (siuv.at(-1).kada - siuv[0].t0) / 1000, siuv: [...siuv], lauke: kl.filter(k => k > sR()).length / kl.length }; isaugoti([['tikslumas', rib100(104 - vid * 6 - rez.lauke * 30)], ['vienodas tempas', rib100(105 - sv * 110)]], [0.7, 0.3]); }
  function baigtiSekti() { const t0 = pedsakas[0].t, q = pedsakas.filter(p => p.t - t0 > 500), n = q.map(p => p.n), vid = n.reduce((a, b) => a + b) / n.length, vid2 = n.filter(v => v <= rR()).length / n.length, zing = Math.max(1, Math.floor(q.length / 120)); rez = { vid, did: Math.max(...n), trukme: SEKTI, lauke: 1 - vid2, e: q.filter((_, i) => i % zing === 0).map(p => ({ t: (p.t - t0) / 1000, x: p[0], y: p[1], n: p.n })) }; isaugoti([['tikslumas', rib100(108 - vid * 4)], ['laikas rate', rib100(vid2 * 100)]], [0.6, 0.4]); }

  function baigti() {
    busena = 'baigta'; const t0 = pedsakas[0].t, trukme = Math.max(0.05, (pedsakas.at(-1).t - t0) / 1000), M = 90;
    // Tolygūs laiko žingsniai: nuokrypis ir greitis
    let j = 0; const e = Array.from({ length: M + 1 }, (_, i) => { const t = t0 + trukme * 1000 * i / M; while (j < pedsakas.length - 2 && pedsakas[j + 1].t < t) j++; const a = pedsakas[j], b = pedsakas[Math.min(j + 1, pedsakas.length - 1)], f = b.t > a.t ? Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))) : 0, L = (x, y) => x + (y - x) * f; return { t: trukme * i / M, x: L(a[0], b[0]), y: L(a[1], b[1]), n: L(a.n, b.n), z: L(a.z, b.z) }; });
    e.forEach((p, i) => { const a = e[Math.max(0, i - 2)], b = e[Math.min(M, i + 2)]; p.v = Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1e-3, b.t - a.t); });
    const vid = e.reduce((s, p) => s + p.n, 0) / e.length, did = e.reduce((a, p) => p.n > a.n ? p : a), lauke = e.filter(p => p.n > tol()).length / e.length;
    const dreb = Math.sqrt(e.slice(2, -2).reduce((s, p, i) => s + (p.z - (e[i].z + e[i + 1].z + e[i + 3].z + e[i + 4].z) / 4) ** 2, 0) / (M - 3));
    const vv = e.reduce((s, p) => s + p.v, 0) / e.length, svyr = Math.sqrt(e.slice(4, -4).reduce((s, p) => s + (p.v - vv) ** 2, 0) / (M - 7)) / vv, r = x => Math.round(Math.max(0, Math.min(100, x)));
    const tiksl = r(100 - vid * 7 - lauke * 40), ramu = r(100 - dreb * 28), tolyg = r(112 - svyr * 90);
    rez = { e, trukme, vid, did: did.n, lauke, ramu, tolyg }; isaugoti([['tikslumas', tiksl], ['ramumas', ramu], ['tolygumas', tolyg]], [0.6, 0.25, 0.15]);
  }

  // Vienos eilutės kreivė su kryžiuku ir reikšme užvedus
  function kreive(pavad, gauti0, vnt, riba, kr = 'tako kraštas') {
    const gauti = p => gauti0(p) / (mm || 1); if (mm && riba) riba /= mm;
    const w = 360, a = 120, k = 42, ap = 20, vi = 10, e = rez.e, mx = Math.max(...e.map(gauti), riba ? riba * 1.25 : 0) * 1.08, X = t => k + (w - k - 8) * t / rez.trukme, Y = v => a - ap - (a - ap - vi) * v / mx;
    const zing = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find(z => mx / z <= 3.5) || mx, el = [];
    for (let v = 0; v <= mx; v += zing) el.push(S('line', { x1: k, x2: w - 8, y1: Y(v), y2: Y(v), stroke: '#dfe5e2' }), S('text', { x: k - 6, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 12, fill: '#53645f' }, skaicius(v, zing < 1 ? 1 : 0)));
    el.push(S('text', { x: k, y: a - 3, 'font-size': 12, fill: '#53645f' }, '0 s'), S('text', { x: w - 8, y: a - 3, 'text-anchor': 'end', 'font-size': 12, fill: '#53645f' }, skaicius(rez.trukme, 1) + ' s'));
    let ribos = []; if (riba) ribos = [S('line', { x1: k, x2: w - 8, y1: Y(riba), y2: Y(riba), stroke: '#8d6f5c', 'stroke-dasharray': '4 4' }), S('text', { x: w - 8, y: Y(riba) - 5, 'text-anchor': 'end', 'font-size': 12, fill: '#6b5242', stroke: '#f8faf9', 'stroke-width': 4, 'paint-order': 'stroke' }, versk(kr))];
    el.push(S('path', { d: e.map((p, i) => (i ? 'L' : 'M') + X(p.t).toFixed(1) + ' ' + Y(gauti(p)).toFixed(1)).join(''), fill: 'none', stroke: '#245a50', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
    const vert = S('line', { y1: vi, y2: a - ap, stroke: '#1d2b2b', 'stroke-width': 1, visibility: 'hidden' }), tsk = S('circle', { r: 5, fill: '#245a50', stroke: '#f8faf9', 'stroke-width': 2, visibility: 'hidden' }), isv = h('output.maz', { style: { fontVariantNumeric: 'tabular-nums', fontWeight: 560 } });
    const svg = S('svg', { viewBox: `0 0 ${w} ${a}`, style: 'width:100%;display:block;touch-action:pan-y', role: 'img', 'aria-label': `${pavad}: didžiausia reikšmė ${skaicius(Math.max(...e.map(gauti)), 1)} ${vnt}` }, ...el, ...ribos, vert, tsk);
    svg.addEventListener('pointermove', ev => { const r = svg.getBoundingClientRect(), t = ((ev.clientX - r.left) / r.width * w - k) / (w - k - 8), p = e[Math.round(Math.max(0, Math.min(1, t)) * (e.length - 1))]; for (const q of [vert, tsk]) q.setAttribute('visibility', 'visible'); vert.setAttribute('x1', X(p.t)); vert.setAttribute('x2', X(p.t)); tsk.setAttribute('cx', X(p.t)); tsk.setAttribute('cy', Y(gauti(p))); isv.textContent = `${skaicius(p.t, 1)} s: ${skaicius(gauti(p), 1)} ${vnt}`; piesti([p.x, p.y]); });
    svg.addEventListener('pointerleave', () => { for (const q of [vert, tsk]) q.setAttribute('visibility', 'hidden'); isv.textContent = ''; if (rez) piesti(); });
    return h('div', h('div', { style: { display: 'flex', justifyContent: 'space-between', gap: '8px' } }, h('h3', pavad), isv), svg);
  }
  const zinute = h('p.pran', { role: 'status' });
  // Kiekvienos siūlės paklaida: įdūris ir išdūris
  function siuliuKreive() {
    const w = 360, a = 130, k = 34, y0 = a - 22, mx = Math.max(sR() * 1.3, ...rez.siuv.flatMap(s => [s.ea, s.eb])) * 1.05, Y = v => y0 - (y0 - 10) * v / mx, zz = (w - k - 8) / SIULIU, el = [S('line', { x1: k, x2: w - 8, y1: y0, y2: y0, stroke: '#9fb0aa' }), S('line', { x1: k, x2: w - 8, y1: Y(sR()), y2: Y(sR()), stroke: '#8d6f5c', 'stroke-dasharray': '4 4' }), S('text', { x: w - 8, y: Y(sR()) - 5, 'text-anchor': 'end', 'font-size': 12, fill: '#6b5242', stroke: '#f8faf9', 'stroke-width': 4, 'paint-order': 'stroke' }, versk('taško kraštas')), S('text', { x: k - 6, y: y0 + 4, 'text-anchor': 'end', 'font-size': 12, fill: '#53645f' }, '0'), S('text', { x: k - 6, y: Y(sR()) + 4, 'text-anchor': 'end', 'font-size': 12, fill: '#53645f' }, skaicius(sR() / (mm || 1), mm ? 1 : 0))];
    rez.siuv.forEach((s, i) => { const x = k + zz * (i + 0.5); [[s.ea, -7, '#00806a'], [s.eb, 7, '#c9671f']].forEach(([v, dx, sp]) => { const c = S('rect', { x: x + dx - 6, width: 12, y: Y(v), height: Math.max(1.5, y0 - Y(v)), rx: 2, fill: sp }); c.append(S('title', {}, ilgis(v))); el.push(c); }); el.push(S('text', { x, y: a - 5, 'text-anchor': 'middle', 'font-size': 12, fill: '#53645f' }, String(i + 1))); });
    return h('div', h('h3', 'Kiekvienos siūlės paklaida'), h('p.legenda', h('span', h('i', { style: { background: '#00806a' } }), 'įdūris'), h('span', h('i', { style: { background: '#c9671f' } }), 'išdūris')), S('svg', { viewBox: `0 0 ${w} ${a}`, style: 'width:100%;display:block', role: 'img', 'aria-label': versk('Kiekvienos siūlės paklaida') }, ...el));
  }
  // Pažanga: to paties pratimo balai, atskirai kiekvienai rankai
  function pazanga() {
    const sav = kartai.filter(k => k.pratimas === pratimas).reverse(), eil = Object.keys(RANKOS).map(r => [r, sav.filter(k => k.ranka === r).slice(-12)]).filter(([, v]) => v.length); if (sav.length < 2) return null;
    const w = 360, a = 140, k = 34, n = Math.max(2, ...eil.map(([, v]) => v.length)), X = i => k + (w - k - 16) * i / (n - 1), Y = v => a - 22 - (a - 34) * v / 100, el = [0, 50, 100].flatMap(v => [S('line', { x1: k, x2: w - 8, y1: Y(v), y2: Y(v), stroke: '#dfe5e2' }), S('text', { x: k - 6, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 12, fill: '#53645f' }, String(v))]);
    for (const [r, v] of eil) { const sp = RANKOS[r][1]; el.push(S('path', { d: v.map((q, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(q.balas).toFixed(1)).join(''), fill: 'none', stroke: sp, 'stroke-width': 2, 'stroke-linejoin': 'round' })); v.forEach((q, i) => { const c = S('circle', { cx: X(i), cy: Y(q.balas), r: 4.5, fill: sp, stroke: '#f8faf9', 'stroke-width': 2 }); c.append(S('title', {}, `${versk(RANKOS[r][0])}, ${i + 1}: ${q.balas}`)); el.push(c); }); }
    el.push(S('text', { x: k, y: a - 4, 'font-size': 12, fill: '#53645f' }, versk('1 bandymas')), S('text', { x: w - 8, y: a - 4, 'text-anchor': 'end', 'font-size': 12, fill: '#53645f' }, String(n)));
    const sk = eil.filter(([, v]) => v.length > 1).map(([r, v]) => { const d = v.at(-1).balas - v[0].balas; return h('p.pilka', h('span', RANKOS[r][0]), ': ', h('span', d === 0 ? 'balas nepakito' : d > 0 ? `balas pakilo ${d}` : `balas nukrito ${-d}`), '.'); });
    return h('div', h('h3', 'Pažanga'), eil.length > 1 && h('p.legenda', eil.map(([r]) => h('span', h('i', { style: { background: RANKOS[r][1] } }), RANKOS[r][0]))), S('svg', { viewBox: `0 0 ${w} ${a}`, style: 'width:100%;display:block', role: 'img', 'aria-label': versk('Pažanga') }, ...el), sk);
  }
  function csv() { const q = v => /[;"\n]/.test(v) ? '"' + String(v).replace(/"/g, '""') + '"' : v, d = (v, n) => v == null ? '' : skaicius(v, n), e = [['Data', 'Pratimas', 'Linija', 'Plotis', 'Ranka', 'Laikas, s', 'Vidutinė paklaida', 'Didžiausia paklaida', 'Matas', 'Balas'].map(x => versk(x)), ...kartai.map(k => [new Date(k.kada).toLocaleString('sv'), versk(PRATIMAI[k.pratimas][0]), k.forma ? versk(FORMOS[k.forma][0]) : '', versk(PLOCIAI[k.plotis][0]), versk(RANKOS[k.ranka][0]), d(k.trukme, 1), d(k.vid / (k.mm || 1), 2), d(k.did / (k.mm || 1), 2), k.mm ? 'mm' : 'px', k.balas])]; const u = URL.createObjectURL(new Blob(['\ufeff' + e.map(x => x.map(q).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' })); h('a', { href: u, download: versk('rankos-bandymai') + '.csv' }).click(); setTimeout(() => URL.revokeObjectURL(u), 3000); }
  let matAtv = false; function matas() { // tikras dydis pagal banko kortelę (trumpasis kraštas 54 mm)
    const j = h('div.kortele-mm', { style: { width: (mm || 3.78) * 54 + 'px' } }), sl = slankiklis('Juostos ilgis', { min: 120, max: 460, value: Math.round((mm || 3.78) * 54), rodyti: () => '', onchange: v => { mm = v / 54; j.style.width = v + 'px'; irasyti(); } });
    return h('details', { open: matAtv, ontoggle: e => { matAtv = e.target.open; } }, h('summary', 'Rodyti milimetrais'), h('p.pilka', 'Pridėk prie juostos banko kortelę trumpuoju kraštu ir sulygink ilgį.'), j, sl, mm ? h('button.mygt', { onclick: () => { mm = 0; irasyti(); rodyti(); } }, 'Vėl rodyti taškais') : null);
  }
  const patarimas = () => pratimas === 'siules' ? (rez.lauke > 0.3 ? 'Dalis dūrių nepataikė į ratelį. Prieš spausdamas sustok ir nusitaikyk.' : 'Dūriai tikslūs. Pabandyk mažesnius taškus arba kitą ranką.') : pratimas === 'sekimas' ? (rez.lauke > 0.2 ? 'Žymeklis dažnai išslydo iš rato. Žiūrėk į ratą, ne į žymeklį.' : 'Judesys lygus. Pabandyk mažesnį ratą arba kitą ranką.') : rez.lauke > 0.15 ? 'Dažnai išvažiuota už tako. Vesk lėčiau, kol linija liks viduje.' : rez.ramu < 60 ? 'Linija virpa. Pabandyk atremti riešą.' : rez.tolyg < 55 ? 'Greitis labai svyruoja. Vesk vienu tempu.' : 'Judesys ramus ir tikslus. Pabandyk siauresnį taką.';
  function rodyti() {
    const pr = busena === 'baigta'; zinute.textContent = pr ? patarimas() : PRATIMAI[pratimas][1];
    const paskut = kartai.filter(k => k.pratimas === pratimas).slice(0, 6), sek = (pav, el) => h('div', h('h3', { style: { marginBottom: '8px' } }, pav), el), eil = o => Object.entries(o).map(([k, v]) => [k, v[0]]);
    pakeisti(skyd, pr ? null : pasirinkimas(eil(PRATIMAI), pratimas, v => { pratimas = v; nauja(); }, 'Pratimas'),
      pr && h('div.rodikliai', h('div', h('b', { style: { fontSize: '40px' } }, String(rez.balas)), h('span', 'balas iš 100')), rez.dalys.map(([pav, v]) => h('div', h('b', String(v)), h('span', pav)))), zinute,
      pr && h('div.eile', h('button.mygt.pagr', { onclick: nauja }, 'Vesti dar kartą'), h('button.mygt', { onclick: () => { ranka = ranka === 'd' ? 'k' : 'd'; irasyti(); nauja(); } }, ranka === 'd' ? 'Tas pats kaire ranka' : 'Tas pats dešine ranka')),
      pr && h('p', `Vidutinė paklaida ${ilgis(rez.vid)}, didžiausia ${ilgis(rez.did)}.`),
      pr && rez.siuv && siuliuKreive(), pr && rez.e && kreive(pratimas === 'linija' ? 'Nuokrypis nuo linijos' : 'Nuokrypis nuo rato centro', p => p.n, vnt(), pratimas === 'linija' ? tol() : rR(), pratimas === 'linija' ? 'tako kraštas' : 'rato kraštas'), pr && pratimas === 'linija' && kreive('Judesio greitis', p => p.v, vnt() + '/s'), pazanga(),
      sek('Ranka', pasirinkimas(eil(RANKOS), ranka, v => { ranka = v; irasyti(); if (pr) nauja(); }, 'Ranka')),
      pratimas === 'linija' && sek('Linija', pasirinkimas(eil(FORMOS), forma, f => { forma = f; nauja(); }, 'Linijos forma')), sek(pratimas === 'linija' ? 'Takas' : pratimas === 'siules' ? 'Taškai' : 'Ratas', pasirinkimas(pratimas === 'linija' ? eil(PLOCIAI) : [['platus', 'Dideli'], ['vidutinis', 'Vidutiniai'], ['siauras', 'Maži']].map(([k, v]) => [k, pratimas === 'sekimas' ? { platus: 'Didelis', vidutinis: 'Vidutinis', siauras: 'Mažas' }[k] : v]), plotis, p => { plotis = p; nauja(); }, 'Sunkumas')),
      h('label.zyma', virs, 'Liečiant rodyti žymeklį virš piršto, kad pirštas neuždengtų linijos'), matas(),
      paskut.length > 0 && h('div', h('h3', 'Paskutiniai bandymai'), h('table', h('tr', h('th', 'Ranka'), h('th', pratimas === 'linija' ? 'Linija' : 'Dydis'), h('th.sk', 'Laikas'), h('th.sk', 'Balas')), paskut.map(k => h('tr', h('td', RANKOS[k.ranka][0]), h('td', pratimas === 'linija' ? h('span', h('span', FORMOS[k.forma]?.[0] || ''), ', ', h('span', PLOCIAI[k.plotis][0].toLowerCase())) : PLOCIAI[k.plotis][0]), h('td.sk', skaicius(k.trukme, 1) + ' s'), h('td.sk', h('b', String(k.balas)))))), h('div.eile', { style: { marginTop: '10px' } }, h('button.mygt', { onclick: csv }, 'Atsisiųsti CSV'), h('button.mygt.tekst', { onclick: () => { kartai = kartai.filter(k => k.pratimas !== pratimas); irasyti(); rodyti(); } }, 'Išvalyti šiuos bandymus'))),
      h('p.pilka.maz', h('span', FORMULE[pratimas]), ' ', h('span', 'Formulė sugalvota demonstracijai, chirurgo įgūdžių ji nevertina. Bandymai saugomi tik šiame įrenginyje.')));
  }
  const nauja = () => { busena = 'laukia'; pedsakas = []; siuv = []; rez = null; matmenys(); rodyti(); };
  rodyti();
  vieta.testas = { kelias: () => { const r = drobe.getBoundingClientRect(); return kelias.map(p => [p[0] + r.left, p[1] + r.top]); }, pora: i => { const r = drobe.getBoundingClientRect(); return pora(i).map(p => [p[0] + r.left, p[1] + r.top]); }, ratas: () => { const r = drobe.getBoundingClientRect(), p = ratas(busena === 'veda' ? sekT : 0); return [p[0] + r.left, p[1] + r.top, sekT]; }, busena: () => busena };
  return () => { cancelAnimationFrame(kadras); st.disconnect(); };
}
