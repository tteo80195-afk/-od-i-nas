// Rankos tikslumas: penki pratimai (linija, siūlės, sekimas, laikymas, taikymas), judesio kreivė, balas ir pažanga. Balo formulės – tik pavyzdys.
import { t as versk } from '../../js/kalba.js';
import { padelis, irankis, siule } from './laukas.js';
import { h, zodis, pakeisti, pasirinkimas, slankiklis, skaicius, maziauJudesio, issaugotiFaila } from '../../js/ui.js';
import { artimiausias, linijosRodikliai, siuliuRodikliai, sekimoRodikliai, laikymoRodikliai, taikymoRodikliai, spaudimasYra, spaudimoRodikliai, balas, tvarkingas, sutvarkytiKoda, rinkinys, retinti } from './skaiciai.js';
import { pazangosLangas, kodoLaukas, kodoZyma, DAUGIAUSIA, KUO } from './pazanga.js';

const N = 400, FORMOS = {
  pjuvis: ['Tiesi', t => [0.12 + 0.76 * t, 0.5]],
  lankas: ['Lankas', t => [0.5 - 0.37 * Math.cos(Math.PI * t), 0.72 - 0.44 * Math.sin(Math.PI * t)]],
  banga: ['Banga', t => [0.1 + 0.8 * t, 0.5 + 0.25 * Math.sin(t * Math.PI * 3)]],
  spirale: ['Spiralė', t => { const a = t * Math.PI * 4.2, r = 0.09 + 0.3 * t; return [0.5 + r * Math.cos(a) * 0.95, 0.5 + r * Math.sin(a)]; }],
};
const PLOCIAI = { platus: ['Platus', 18], vidutinis: ['Vidutinis', 11], siauras: ['Siauras', 6] };
const PRATIMAI = { linija: ['Linija', 'Prispausk ties A ir neatkeldamas vesk iki B.'], siules: ['Siūlės', 'Prispausk ties tamsiu tašku, tempk per žaizdą iki šviesaus ir atleisk.'], sekimas: ['Sekimas', 'Prispausk ratuką ir 12 sekundžių laikyk žymeklį jo viduje.'], laikymas: ['Laikymas', 'Prispausk ratuką ir 10 sekundžių laikyk žymeklį vietoje.'], taikymas: ['Taikymas', 'Prispausk, nusitaikyk į pažymėtą tašką ir atleisk. Taškai eina vienas po kito.'] }, SIULIU = 6, SEKTI = 12, LAIKYTI = 10, TAIKYTI = 9, RAKTAS = 'zpc-ranka';
const FORMULE = { linija: 'Balas: 60 % tikslumas, 25 % ramumas, 15 % tolygumas.', siules: 'Balas: 70 % tikslumas, 30 % vienodas tempas.', sekimas: 'Balas: 60 % tikslumas, 40 % laikas rato viduje.', laikymas: 'Balas: 60 % ramumas, 40 % laikas rato viduje.', taikymas: 'Balas: 65 % tikslumas, 35 % greitis.' }, RANKOS = { d: ['Dešinė', '#00806a'], k: ['Kairė', '#c9671f'] };
// Tos pačios formulės kaip skaiciai.js, parašytos žmogui. Visos dalys – nuo 0 iki 100.
const DALYS = {
  linija: ['Tikslumas = 100 − 7 × vidutinė paklaida − 40 × dalis laiko už tako', 'Ramumas = 100 − 28 × linijos virpėjimas', 'Tolygumas = 112 − 90 × greičio svyravimas'],
  siules: ['Tikslumas = 104 − 6 × vidutinė paklaida − 30 × dalis dūrių už ratelio', 'Tempas = 105 − 110 × siūlių laiko svyravimas'],
  sekimas: ['Tikslumas = 108 − 4 × vidutinis nuokrypis', 'Laikas rate = laiko dalis rato viduje, %'],
  laikymas: ['Ramumas = 105 − 25 × drebėjimas', 'Laikas rate = laiko dalis rato viduje, %'],
  taikymas: ['Tikslumas = 104 − 6 × vidutinė paklaida − 30 × dalis už ratelio', 'Greitis = 125 − 50 × sekundės vienam taškui'],
};
const SVG = 'http://www.w3.org/2000/svg', S = (z, s, ...v) => { const e = document.createElementNS(SVG, z); for (const k in s) e.setAttribute(k, s[k]); e.append(...v); return e; };

const ZINOMI = { pratimai: PRATIMAI, formos: FORMOS, plociai: PLOCIAI }, DYDZIAI = { sekimas: ['Didelis', 'Vidutinis', 'Mažas'], kiti: ['Dideli', 'Vidutiniai', 'Maži'] }, dydis = k => k.pratimas === 'linija' ? PLOCIAI[k.plotis][0] : DYDZIAI[['sekimas', 'laikymas'].includes(k.pratimas) ? 'sekimas' : 'kiti'][Object.keys(PLOCIAI).indexOf(k.plotis)];

export default function (vieta) {
  const drobe = h('canvas', { style: { touchAction: 'none', cursor: 'crosshair', width: '100%', height: '100%' }, 'aria-label': 'Piešimo laukas' }), scena = h('div.scena', { style: { background: '#f3efe8' } }, drobe), skyd = h('div.skyd');
  vieta.append(h('div.dalys', scena, skyd));
  const g = drobe.getContext('2d'); let W = 0, H = 0, forma = 'lankas', plotis = 'vidutinis', kelias = [], pedsakas = [], busena = 'laukia', idx = 0, rez = null, zymeklis = null, kartai = [], kadras = 0, pratimas = 'linija', ranka = 'd', mm = 0, siuv = [], suviai = [], pries = 0, fonas = null, sekT = 0, kodas = '', kuo = 'mouse', spaud = [], tesinys = 0, pilna = false;
  try { const q = JSON.parse(localStorage.getItem(RAKTAS)); if (q) { kartai = Array.isArray(q.kartai) ? q.kartai.map(k => tvarkingas(k, ZINOMI)).filter(Boolean) : []; mm = +q.mm || 0; ranka = RANKOS[q.ranka] ? q.ranka : 'd'; kodas = sutvarkytiKoda(q.kodas); } } catch { /* tuščia arba sugadinta */ }
  const irasyti = () => { try { kartai.length = Math.min(kartai.length, DAUGIAUSIA); localStorage.setItem(RAKTAS, JSON.stringify({ kartai, mm, ranka, kodas })); pilna = false; } catch { pilna = true; /* privatus langas arba nebėra vietos */ } };
  const ilgis = (v, d = 1) => mm ? skaicius(v / mm, d) + ' mm' : skaicius(v, d) + ' px', vnt = () => mm ? 'mm' : 'px', m = () => Math.min(W, H * 1.5), vt = ([x, y]) => [(W - m()) / 2 + x * m(), (H - m() / 1.5) / 2 + y * m() / 1.5];
  // Siūlių taškų poros abipus žaizdos ir ramiai judantis ratas
  const pora = i => { const f = (i + 0.7) / (SIULIU + 0.4), x = 0.12 + 0.76 * f, y = 0.5 + 0.1 * Math.sin(f * 5), d = 0.11; return [vt([x - 0.012, y - d]), vt([x + 0.012, y + d])]; }, ratas = t => { const a = 0.35 + t * 0.62; return vt([0.5 + 0.33 * Math.sin(a) * Math.cos(a * 0.37), 0.5 + 0.27 * Math.sin(a * 1.63 + 0.6)]); }, rR = () => ({ platus: 30, vidutinis: 21, siauras: 14 })[plotis], sR = () => ({ platus: 15, vidutinis: 10, siauras: 6 })[plotis], lR = () => ({ platus: 22, vidutinis: 14, siauras: 8 })[plotis];
  // Taikymo taškai: ratu, kaskart per 160° – visi šuoliai vienodo ilgio, todėl bandymus galima lyginti
  const taik = i => { const a = (i * 4 % TAIKYTI) / TAIKYTI * Math.PI * 2 - Math.PI / 2; return vt([0.5 + 0.38 / 1.5 * Math.cos(a), 0.5 + 0.38 * Math.sin(a)]); }, vidurys = () => vt([0.5, 0.5]), laikoma = () => pratimas === 'sekimas' || pratimas === 'laikymas', rate = () => pratimas === 'laikymas' ? lR() : rR(), trukmeP = () => pratimas === 'laikymas' ? LAIKYTI : SEKTI, centras = t => pratimas === 'laikymas' ? vidurys() : ratas(t);
  const virs = h('input', { type: 'checkbox', checked: matchMedia('(pointer: coarse)').matches }); let poslinkis = 0;
  const tol = () => PLOCIAI[plotis][1];
  function matmenys() { const r = Math.min(devicePixelRatio, 2); W = scena.clientWidth; H = scena.clientHeight; if (!W) return; drobe.width = W * r; drobe.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); kelias = Array.from({ length: N + 1 }, (_, i) => vt(FORMOS[forma][1](i / N))); fonas = padelis(W, H, r, [...vt([0, 0]), m(), m() / 1.5]); if (busena !== 'laukia' || siuv.length || suviai.length) { busena = 'laukia'; pedsakas = []; siuv = []; suviai = []; rez = null; rodyti(); } piesti(); }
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
    } else if (pratimas === 'taikymas') {
      const dabar = suviai.length; for (let i = 0; i < TAIKYTI; i++) { const q = taik(i), s = suviai[i], ak = i === dabar && busena !== 'baigta'; g.globalAlpha = s || ak ? 1 : 0.4; if (ak) { g.fillStyle = 'rgba(248,250,249,.75)'; g.beginPath(); g.arc(...q, lR(), 0, 7); g.fill(); } ziedas(q, lR(), ak ? '#245a50' : 'rgba(29,43,43,.55)', ak ? 3 : 1.5); taskas(q, ak ? '#245a50' : '#1d2b2b', '', ak ? 3.5 : 2); if (ak && !pedsakas.length) ziedas(q, lR() + 9 + mirga(), '#245a50', 2.5); if (s) { linija([q, s.p], s.e > lR() ? '#a3322b' : '#245a50', 2); taskas(s.p, s.e > lR() ? '#a3322b' : '#245a50', '', 4.5); } g.globalAlpha = 1; }
    } else {
      const R = rate(), T = trukmeP(), c = centras(busena === 'veda' ? sekT : busena === 'baigta' ? T : 0), viduj = busena !== 'veda' || (pedsakas.at(-1)?.n ?? 0) <= R; if (busena === 'baigta' && pratimas === 'laikymas') ziedas(c, R, 'rgba(29,43,43,.55)', 1.5); if (busena === 'baigta') { for (let i = 1; i < pedsakas.length; i++) linija([pedsakas[i - 1], pedsakas[i]], pedsakas[i].n > R ? '#a3322b' : '#245a50', pratimas === 'laikymas' ? 1.2 : 2.5); } else { g.fillStyle = viduj ? 'rgba(248,250,249,.7)' : 'rgba(255,225,215,.85)'; g.beginPath(); g.arc(...c, R, 0, 7); g.fill(); ziedas(c, R, viduj ? '#245a50' : '#a3322b', 3); taskas(c, viduj ? '#245a50' : '#a3322b', '', 3); if (busena === 'laukia') ziedas(c, R + 9 + mirga(), '#245a50'); else { g.strokeStyle = '#1d2b2b'; g.lineWidth = 4; g.beginPath(); g.arc(...c, R + 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * sekT / T); g.stroke(); } }
    }
    if (zymeklis && busena === 'veda') irankis(g, zymeklis, pratimas === 'siules' ? 'adatkotis' : 'skalpelis', ranka === 'k');
    if (busena === 'veda' && spYra) { const s = spaud.at(-1)?.s ?? 0, tx = `${versk('Spaudimas')} ${Math.round(s * 100)} %`; g.font = '600 14px Commissioner, sans-serif'; const pl = Math.max(110, g.measureText(tx).width) + 20; g.fillStyle = 'rgba(248,250,249,.92)'; g.beginPath(); g.roundRect(10, 10, pl, 44, 8); g.fill(); g.fillStyle = '#1d2b2b'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(tx, 20, 25); g.fillStyle = '#cbd5d1'; g.beginPath(); g.roundRect(20, 39, pl - 20, 6, 3); g.fill(); g.fillStyle = '#245a50'; g.beginPath(); g.roundRect(20, 39, Math.max(6, (pl - 20) * Math.min(1, s)), 6, 3); g.fill(); }
    if (pabrezti) { g.fillStyle = '#1d2b2b'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(pabrezti[0], pabrezti[1], 8, 0, 7); g.fill(); g.stroke(); }
  }
  (function mirgeti() { kadras = requestAnimationFrame(mirgeti); if (busena === 'veda' && laikoma()) { const d = performance.now(); sekT = (d - pries) / 1000; if (pratimas === 'sekimas') { const c = ratas(Math.min(SEKTI, sekT)); pedsakas.push(Object.assign([...zymeklis], { t: d, n: Math.hypot(zymeklis[0] - c[0], zymeklis[1] - c[1]) })); } if (sekT >= trukmeP()) isaugoti(pratimas === 'sekimas' ? sekimoRodikliai(pedsakas, rR(), SEKTI) : laikymoRodikliai(pedsakas, vidurys(), lR(), LAIKYTI)); else piesti(); } else if ((busena === 'laukia' || (pratimas === 'siules' || pratimas === 'taikymas') && busena !== 'baigta') && !maziauJudesio && W) piesti(); })();

  const vietaE = e => { const r = drobe.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top - poslinkis]; };
  function prideti(p, t) {
    const a = artimiausias(kelias, p, idx - 12, idx + 45); idx = Math.max(idx, a.i);
    pedsakas.push(Object.assign([p[0], p[1]], { t, n: a.d, z: a.d * a.z })); if (idx >= N - 3 && Math.hypot(p[0] - kelias[N][0], p[1] - kelias[N][1]) < 16) isaugoti(linijosRodikliai(pedsakas, tol()));
  }
  const starto = () => pratimas === 'linija' ? [kelias[0], 34] : pratimas === 'siules' ? [pora(siuv.length)[0], 40] : pratimas === 'taikymas' ? [taik(suviai.length), 1e9] : [centras(0), rate() + 14];
  // Spaudimas: kaupiamas iš visų įvykių, rodomas tik jei prietaisas jį tikrai siunčia
  let spYra = false; const spausti = e => { if (e.pointerType === 'mouse') return; spaud.push({ t: e.timeStamp, s: e.pressure, x: zymeklis[0], y: zymeklis[1], nr: tesinys }); if (!spYra && spaud.length % 8 === 0) spYra = spaudimasYra(spaud, kuo); };
  let rodykle = -1; // tik vienas pirštas ar rašiklis
  drobe.addEventListener('pointerdown', e => {
    if (atvira) { atvira = false; nauja(); skyd.scrollTop = 0; }
    if (busena === 'baigta' || busena === 'veda') { if (busena === 'baigta') zinute.textContent = 'Spausk „Vesti dar kartą“.'; return; }
    const [st, rib] = starto(); poslinkis = e.pointerType === 'touch' && virs.checked ? 56 : 0; let p = vietaE(e); const prie = q => Math.hypot(q[0] - st[0], q[1] - st[1]);
    if (poslinkis && prie(p) > rib && prie([p[0], p[1] + poslinkis]) < rib) { poslinkis = 0; p = vietaE(e); }
    if (prie(p) > rib) { zinute.textContent = { linija: 'Pradėk nuo taško A.', siules: 'Pradėk nuo mirgančio taško.', sekimas: 'Pradėk nuo rato.', laikymas: 'Pradėk nuo rato.' }[pratimas]; return; }
    drobe.setPointerCapture(e.pointerId); rodykle = e.pointerId; busena = 'veda'; kuo = ['touch', 'pen'].includes(e.pointerType) ? e.pointerType : 'mouse'; pedsakas = []; idx = 0; rez = null; zymeklis = p; if (!siuv.length && !suviai.length) { spaud = []; spYra = false; } tesinys++; spausti(e);
    if (pratimas === 'linija') prideti(p, e.timeStamp); else pedsakas.push(Object.assign([...p], { t: pratimas === 'laikymas' ? e.timeStamp : performance.now(), n: prie(p) })); if (laikoma()) { pries = pratimas === 'laikymas' ? e.timeStamp : performance.now(); sekT = 0; } piesti();
  });
  drobe.addEventListener('pointermove', e => { if (busena !== 'veda' || e.pointerId !== rodykle) return; const c = pratimas === 'laikymas' && vidurys(); for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) if (busena === 'veda') { zymeklis = vietaE(q); spausti(q); if (pratimas === 'linija') prideti(zymeklis, q.timeStamp); else if (c && q.timeStamp > pedsakas.at(-1).t) pedsakas.push(Object.assign([...zymeklis], { t: q.timeStamp, n: Math.hypot(zymeklis[0] - c[0], zymeklis[1] - c[1]) })); } piesti(); });
  const pakelta = e => {
    if (busena !== 'veda' || e.pointerId !== rodykle) return; busena = 'laukia'; if (e.type === 'pointerup' && (pratimas === 'siules' || pratimas === 'taikymas')) zymeklis = vietaE(e);
    if (pratimas === 'siules' && e.type === 'pointerup') { // siūlė: kur įdurta ir kur išdurta
      const [a, b] = pora(siuv.length), p0 = pedsakas[0], p1 = zymeklis, atst = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]); pedsakas = []; if (atst(p1, b) > 60) { zinute.textContent = 'Siūlė nepasiekė šviesaus taško. Pakartok ją.'; piesti(); return; }
      const d = performance.now(); siuv.push({ a: [...p0], b: [...p1], ea: atst(p0, a), eb: atst(p1, b), t: (d - (siuv.length ? siuv.at(-1).kada : p0.t)) / 1000, kada: d, t0: p0.t }); if (siuv.length === SIULIU) isaugoti(siuliuRodikliai(siuv, sR())); else { zinute.textContent = `Siūlė ${siuv.length} iš ${SIULIU}.`; piesti(); } return;
    }
    if (pratimas === 'taikymas' && e.type === 'pointerup') { // taškas: kur atleista ir po kiek laiko
      const q = taik(suviai.length), at = Math.hypot(zymeklis[0] - q[0], zymeklis[1] - q[1]); pedsakas = []; if (at > 60) { zinute.textContent = 'Per toli nuo taško. Taikyk į jį dar kartą.'; piesti(); return; }
      suviai.push({ p: [...zymeklis], e: at, t: e.timeStamp }); if (suviai.length === TAIKYTI) isaugoti(taikymoRodikliai(suviai, lR())); else { zinute.textContent = `Taškas ${suviai.length} iš ${TAIKYTI}.`; piesti(); } return;
    }
    pedsakas = []; zinute.textContent = pratimas === 'taikymas' ? 'Taikymas nutrūko. Pakartok tą patį tašką.' : pratimas === 'linija' ? 'Linija nutrūko nepasiekus taško B. Pabandyk dar kartą nuo A.' : laikoma() ? 'Pakėlei per anksti. Pabandyk dar kartą.' : 'Siūlė nutrūko. Pakartok ją.'; piesti();
  };
  drobe.addEventListener('pointerup', pakelta); drobe.addEventListener('pointercancel', pakelta);
  function isaugoti(r) {
    rez = r; r.balas = balas(r); r.sp = spaudimoRodikliai(spaud, kuo); busena = 'baigta'; const k = { kada: Date.now(), pratimas, forma: pratimas === 'linija' ? forma : '', plotis, ranka, balas: r.balas, trukme: r.trukme, vid: r.vid, did: r.did, mm, kuo, lauk: Math.round(m()) }; if (kodas) k.kodas = kodas; if (r.treb != null) { k.treb = r.treb; k.slink = r.slink; } if (r.sp) { k.sp = Math.round(r.sp.vid * 100); k.spSv = Math.round(r.sp.svyr * 100); }
    kartai.unshift(k); irasyti(); piesti(); rodyti(); skyd.scrollTop = 0;
  }

  // Vienos eilutės kreivė su kryžiuku ir reikšme užvedus
  function kreive(pavad, e, gauti0, vnt, { riba = 0, kr = 'tako kraštas', dal = mm || 1 } = {}) {
    const gauti = p => gauti0(p) / dal, trukme = e.at(-1).t; riba /= dal;
    const w = 360, a = 120, k = 42, ap = 20, vi = 10, mx = Math.max(...e.map(gauti), riba ? riba * 1.25 : 0) * 1.08, X = t => k + (w - k - 8) * t / trukme, Y = v => a - ap - (a - ap - vi) * v / mx;
    const zing = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find(z => mx / z <= 3.5) || mx, el = [];
    for (let v = 0; v <= mx; v += zing) el.push(S('line', { x1: k, x2: w - 8, y1: Y(v), y2: Y(v), stroke: '#dfe5e2' }), S('text', { x: k - 6, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 12, fill: '#53645f' }, skaicius(v, zing < 1 ? 1 : 0)));
    el.push(S('text', { x: k, y: a - 3, 'font-size': 12, fill: '#53645f' }, '0 s'), S('text', { x: w - 8, y: a - 3, 'text-anchor': 'end', 'font-size': 12, fill: '#53645f' }, skaicius(trukme, 1) + ' s'));
    let ribos = []; if (riba) ribos = [S('line', { x1: k, x2: w - 8, y1: Y(riba), y2: Y(riba), stroke: '#8d6f5c', 'stroke-dasharray': '4 4' }), S('text', { x: w - 8, y: Y(riba) - 5, 'text-anchor': 'end', 'font-size': 12, fill: '#6b5242', stroke: '#f8faf9', 'stroke-width': 4, 'paint-order': 'stroke' }, kr)];
    el.push(S('path', { d: e.map((p, i) => (i ? 'L' : 'M') + X(p.t).toFixed(1) + ' ' + Y(gauti(p)).toFixed(1)).join(''), fill: 'none', stroke: '#245a50', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
    const vert = S('line', { y1: vi, y2: a - ap, stroke: '#1d2b2b', 'stroke-width': 1, visibility: 'hidden' }), tsk = S('circle', { r: 5, fill: '#245a50', stroke: '#f8faf9', 'stroke-width': 2, visibility: 'hidden' }), isv = h('output.maz', { style: { fontVariantNumeric: 'tabular-nums', fontWeight: 560 } });
    const svg = S('svg', { viewBox: `0 0 ${w} ${a}`, style: 'width:100%;display:block;touch-action:pan-y', role: 'img', 'aria-label': `${pavad}: didžiausia reikšmė ${skaicius(Math.max(...e.map(gauti)), 1)} ${vnt}` }, ...el, ...ribos, vert, tsk);
    svg.addEventListener('pointermove', ev => { const r = svg.getBoundingClientRect(), t = ((ev.clientX - r.left) / r.width * w - k) / (w - k - 8) * trukme, p = e.reduce((a, q) => Math.abs(q.t - t) < Math.abs(a.t - t) ? q : a); for (const q of [vert, tsk]) q.setAttribute('visibility', 'visible'); vert.setAttribute('x1', X(p.t)); vert.setAttribute('x2', X(p.t)); tsk.setAttribute('cx', X(p.t)); tsk.setAttribute('cy', Y(gauti(p))); isv.textContent = `${skaicius(p.t, 1)} s: ${skaicius(gauti(p), 1)} ${vnt}`; piesti([p.x, p.y]); });
    svg.addEventListener('pointerleave', () => { for (const q of [vert, tsk]) q.setAttribute('visibility', 'hidden'); isv.textContent = ''; if (rez) piesti(); });
    return h('div', h('div', { style: { display: 'flex', justifyContent: 'space-between', gap: '8px' } }, h('h3', pavad), isv), svg);
  }
  const zinute = h('p.pran', { role: 'status' });
  // Kiekvienos siūlės paklaida: įdūris ir išdūris
  function siuliuKreive() {
    const w = 360, a = 130, k = 34, y0 = a - 22, mx = Math.max(sR() * 1.3, ...rez.siuv.flatMap(s => [s.ea, s.eb])) * 1.05, Y = v => y0 - (y0 - 10) * v / mx, zz = (w - k - 8) / SIULIU, el = [S('line', { x1: k, x2: w - 8, y1: y0, y2: y0, stroke: '#9fb0aa' }), S('line', { x1: k, x2: w - 8, y1: Y(sR()), y2: Y(sR()), stroke: '#8d6f5c', 'stroke-dasharray': '4 4' }), S('text', { x: w - 8, y: Y(sR()) - 5, 'text-anchor': 'end', 'font-size': 12, fill: '#6b5242', stroke: '#f8faf9', 'stroke-width': 4, 'paint-order': 'stroke' }, 'taško kraštas'), S('text', { x: k - 6, y: y0 + 4, 'text-anchor': 'end', 'font-size': 12, fill: '#53645f' }, '0'), S('text', { x: k - 6, y: Y(sR()) + 4, 'text-anchor': 'end', 'font-size': 12, fill: '#53645f' }, skaicius(sR() / (mm || 1), mm ? 1 : 0))];
    rez.siuv.forEach((s, i) => { const x = k + zz * (i + 0.5); [[s.ea, -7, '#00806a'], [s.eb, 7, '#c9671f']].forEach(([v, dx, sp]) => { const c = S('rect', { x: x + dx - 6, width: 12, y: Y(v), height: Math.max(1.5, y0 - Y(v)), rx: 2, fill: sp }); c.append(S('title', {}, ilgis(v))); el.push(c); }); el.push(S('text', { x, y: a - 5, 'text-anchor': 'middle', 'font-size': 12, fill: '#53645f' }, String(i + 1))); });
    return h('div', h('h3', 'Kiekvienos siūlės paklaida'), h('p.legenda', h('span', h('i', { style: { background: '#00806a' } }), 'įdūris'), h('span', h('i', { style: { background: '#c9671f' } }), 'išdūris')), S('svg', { viewBox: `0 0 ${w} ${a}`, style: 'width:100%;display:block', role: 'img', 'aria-label': 'Kiekvienos siūlės paklaida' }, ...el));
  }
  // Laikymo pėdsakas iš arti ir taikymo paklaida kiekviename taške
  function isArti() {
    const w = 360, a = 200, e = retinti(rez.e, 900), c = vidurys(), dx = Math.max(lR() * 0.6, ...e.map(p => Math.max(Math.abs(p.x - c[0]), Math.abs(p.y - c[1]) * 1.1))) * 1.12, K = a / 2 / dx, X = p => w / 2 + (p.x - c[0]) * K, Y = p => a / 2 + (p.y - c[1]) * K, kart = Math.max(1, Math.round(K));
    return h('div', h('h3', `Žymeklio kelias iš arti (×${kart})`), S('svg', { viewBox: `0 0 ${w} ${a}`, style: 'width:100%;display:block;margin-top:8px;background:#f0e2d6;border-radius:8px', role: 'img', 'aria-label': 'Žymeklio kelias iš arti' }, S('circle', { cx: w / 2, cy: a / 2, r: lR() * K, fill: 'none', stroke: '#8d6f5c', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }), S('circle', { cx: w / 2, cy: a / 2, r: 2.5, fill: '#8d6f5c' }), S('path', { d: e.map((p, i) => (i ? 'L' : 'M') + X(p).toFixed(1) + ' ' + Y(p).toFixed(1)).join(''), fill: 'none', stroke: '#245a50', 'stroke-width': 1.6, 'stroke-linejoin': 'round' })));
  }
  function taskuKreive() {
    const w = 360, a = 124, k = 34, y0 = a - 22, r = lR(), mx = Math.max(r * 1.3, ...rez.suviai.map(s => s.e)) * 1.05, Y = v => y0 - (y0 - 10) * v / mx, zz = (w - k - 8) / TAIKYTI, tx = (x, y, t, an) => S('text', { x, y, 'text-anchor': an, 'font-size': 12, fill: '#53645f' }, t), el = [S('line', { x1: k, x2: w - 8, y1: y0, y2: y0, stroke: '#9fb0aa' }), tx(k - 6, y0 + 4, '0', 'end'), tx(k - 6, Y(r) + 4, skaicius(r / (mm || 1), mm ? 1 : 0), 'end')];
    rez.suviai.forEach((s, i) => { const x = k + zz * (i + 0.5), c = S('rect', { x: x - 7, width: 14, y: Y(s.e), height: Math.max(1.5, y0 - Y(s.e)), rx: 3, fill: '#00806a' }); c.append(S('title', {}, ilgis(s.e))); el.push(c, tx(x, a - 5, String(i + 1), 'middle')); });
    el.push(S('line', { x1: k, x2: w - 8, y1: Y(r), y2: Y(r), stroke: '#8d6f5c', 'stroke-dasharray': '4 4' }), S('text', { x: w - 8, y: Y(r) - 5, 'text-anchor': 'end', 'font-size': 12, fill: '#6b5242', stroke: '#f8faf9', 'stroke-width': 4, 'paint-order': 'stroke' }, 'ratelio kraštas'));
    return h('div', h('h3', 'Kiekvieno taško paklaida'), S('svg', { viewBox: `0 0 ${w} ${a}`, style: 'width:100%;display:block', role: 'img', 'aria-label': 'Kiekvieno taško paklaida' }, ...el));
  }
  const vardas = k => [k.forma ? [h('span', FORMOS[k.forma][0]), ', ', h('span', dydis(k).toLowerCase())] : h('span', dydis(k))];
  // Kiek jau bandyta su tais pačiais nustatymais: tik skaičiai, be išvados
  function suvestine() {
    const b = kartai.filter(k => (k.kodas || '') === kodas && k.ranka === ranka && rinkinys(k) === rinkinys(kartai[0])).map(k => k.balas); if (b.length < 2) return null;
    return h('p', `Taip bandyta: ${b.length}. Vidutinis balas ${skaicius(b.reduce((x, y) => x + y) / b.length, 0)}, geriausias ${Math.max(...b)}, mažiausias ${Math.min(...b)}.`);
  }
  function csv(sar, kd) {
    const q = v => /[;"\n]/.test(v) ? '"' + String(v).replace(/"/g, '""') + '"' : v, d = (v, n) => v == null ? '' : skaicius(v, n).replace(/[\s\u00a0]/g, ''), sp = sar.some(k => k.sp != null), dr = sar.some(k => k.treb != null);
    const e = [['Data', 'Mokinio kodas', 'Pratimas', 'Linija', 'Plotis', 'Ranka', 'Prietaisas', 'Laikas, s', 'Vidutinė paklaida', 'Didžiausia paklaida', ...(dr ? ['Drebėjimas', 'Slinkimas'] : []), 'Matas', ...(sp ? ['Spaudimas, %', 'Spaudimo svyravimas, %'] : []), 'Balas'].map(x => versk(x)), ...sar.map(k => [new Date(k.kada).toLocaleString('sv'), k.kodas || '', versk(PRATIMAI[k.pratimas][0]), k.forma ? versk(FORMOS[k.forma][0]) : '', versk(dydis(k)), versk(RANKOS[k.ranka][0]), versk(KUO[k.kuo || '']), d(k.trukme, 1), d(k.vid / (k.mm || 1), 2), d(k.did / (k.mm || 1), 2), ...(dr ? [k.treb == null ? '' : d(k.treb / (k.mm || 1), 2), k.slink == null ? '' : d(k.slink / (k.mm || 1), 2)] : []), k.mm ? 'mm' : 'px', ...(sp ? [k.sp ?? '', k.spSv ?? ''] : []), k.balas])];
    issaugotiFaila(versk('rankos-bandymai') + (kd ? '-' + kd : '') + '.csv', '\ufeff' + e.map(x => x.map(q).join(';')).join('\r\n'), 'text/csv;charset=utf-8');
  }
  let matAtv = false, kodAtv = false; function matas() { // tikras dydis pagal banko kortelę (trumpasis kraštas 54 mm)
    const j = h('div.kortele-mm', { style: { width: (mm || 3.78) * 54 + 'px' } }), sl = slankiklis('Juostos ilgis', { min: 120, max: 460, value: Math.round((mm || 3.78) * 54), rodyti: () => '', onchange: v => { mm = v / 54; j.style.width = v + 'px'; irasyti(); } });
    return h('details', { open: matAtv, ontoggle: e => { matAtv = e.target.open; } }, h('summary', 'Rodyti milimetrais'), h('p.pilka', 'Pridėk prie juostos banko kortelę trumpuoju kraštu ir sulygink ilgį.'), j, sl, mm ? h('button.mygt', { onclick: () => { mm = 0; irasyti(); rodyti(); } }, 'Vėl rodyti taškais') : null);
  }
  const patarimas = () => pratimas === 'laikymas' ? (rez.lauke > 0.2 ? 'Žymeklis dažnai išslydo iš rato. Žiūrėk į patį tašką.' : rez.treb > 1.2 ? 'Ranka virpa. Pabandyk atremti riešą arba iškvėpti.' : 'Ranka rami. Pabandyk mažesnį ratą arba kitą ranką.') : pratimas === 'taikymas' ? (rez.lauke > 0.25 ? 'Dalis taškų nepataikyta. Prieš atleisdamas trumpam sustok.' : 'Taikai tiksliai. Pabandyk mažesnius taškus arba greičiau.') : pratimas === 'siules' ? (rez.lauke > 0.3 ? 'Dalis dūrių nepataikė į ratelį. Prieš spausdamas sustok ir nusitaikyk.' : 'Dūriai tikslūs. Pabandyk mažesnius taškus arba kitą ranką.') : pratimas === 'sekimas' ? (rez.lauke > 0.2 ? 'Žymeklis dažnai išslydo iš rato. Žiūrėk į ratą, ne į žymeklį.' : 'Judesys lygus. Pabandyk mažesnį ratą arba kitą ranką.') : rez.lauke > 0.15 ? 'Dažnai išvažiuota už tako. Vesk lėčiau, kol linija liks viduje.' : rez.ramu < 60 ? 'Linija virpa. Pabandyk atremti riešą.' : rez.tolyg < 55 ? 'Greitis labai svyruoja. Vesk vienu tempu.' : 'Judesys ramus ir tikslus. Pabandyk siauresnį taką.';
  let atvira = false; // atverta pažanga
  function rodytiPazanga() { atvira = true; busena = 'laukia'; pedsakas = []; siuv = []; suviai = []; rez = null; piesti(); pazangosLangas({ S, vardai: { PRATIMAI, FORMOS, RANKOS, dydis }, zinomi: ZINOMI, pratimas, ranka, kartai: () => kartai, rasyti: n => { kartai = n; irasyti(); }, kodas: () => kodas, keistiKoda: k => { kodas = k; irasyti(); }, csv, atgal: () => { atvira = false; nauja(); skyd.scrollTop = 0; } }, skyd); }
  function rodyti() {
    if (atvira) return; const pr = busena === 'baigta'; zinute.textContent = pr ? patarimas() : PRATIMAI[pratimas][1];
    const mano = kartai.filter(k => (k.kodas || '') === kodas), paskut = mano.filter(k => k.pratimas === pratimas).slice(0, 5), sek = (pav, el) => h('div', h('h3', { style: { marginBottom: '8px' } }, pav), el), eil = o => Object.entries(o).map(([k, v]) => [k, v[0]]);
    pakeisti(skyd, pr ? null : pasirinkimas(eil(PRATIMAI), pratimas, v => { pratimas = v; nauja(); }, 'Pratimas'),
      pr && h('div.rodikliai', h('div', h('b', { style: { fontSize: '40px' } }, String(rez.balas)), h('span', zodis(rez.balas, 'balas iš 100', 'balai iš 100', 'balų iš 100'))), rez.dalys.map(([pav, v]) => h('div', h('b', String(v)), h('span', pav)))), zinute,
      pr && h('div.eile', h('button.mygt.pagr', { onclick: nauja }, pratimas === 'linija' ? 'Vesti dar kartą' : 'Dar kartą'), h('button.mygt', { onclick: () => { ranka = ranka === 'd' ? 'k' : 'd'; irasyti(); nauja(); } }, ranka === 'd' ? 'Tas pats kaire ranka' : 'Tas pats dešine ranka')),
      pr && pratimas === 'laikymas' && h('p', `Drebėjimas ${ilgis(rez.treb, 2)}, slinkimas ${ilgis(rez.slink)}.`), pr && pratimas === 'laikymas' && h('p.pilka.maz', 'Drebėjimas – greiti maži judesiai. Slinkimas – kiek žymeklis lėtai nuplaukė.', kuo === 'mouse' && [' ', h('span', 'Pelė remiasi į stalą, todėl drebėjimo ji beveik nerodo.')]),
      pr && pratimas === 'taikymas' && h('p', `Vienam taškui vidutiniškai ${skaicius(rez.tempas, 2)} s.`),
      pr && h('p', `Vidutinė paklaida ${ilgis(rez.vid)}, didžiausia ${ilgis(rez.did)}.`), pr && suvestine(),
      pr && pratimas === 'laikymas' && isArti(), pr && rez.siuv && siuliuKreive(), pr && rez.suviai && taskuKreive(), pr && rez.e && kreive(pratimas === 'linija' ? 'Nuokrypis nuo linijos' : 'Nuokrypis nuo rato centro', retinti(rez.e, 200), p => p.n, vnt(), { riba: pratimas === 'linija' ? tol() : rate(), kr: pratimas === 'linija' ? 'tako kraštas' : 'rato kraštas' }), pr && pratimas === 'linija' && kreive('Judesio greitis', rez.e, p => p.v, vnt() + '/s'),
      pr && rez.sp && h('div', kreive('Spaudimas', rez.sp.e, p => p.s * 100, '%', { dal: 1 }), h('p.pilka.maz', `Vidutinis spaudimas ${skaicius(rez.sp.vid * 100)} %, svyravimas ${skaicius(rez.sp.svyr * 100)} %. Tai prietaiso skalė, ne gramai. Į balą neįeina.`)),
      sek('Ranka', pasirinkimas(eil(RANKOS), ranka, v => { ranka = v; irasyti(); if (pr) nauja(); }, 'Ranka')),
      pratimas === 'linija' && sek('Linija', pasirinkimas(eil(FORMOS), forma, f => { forma = f; nauja(); }, 'Linijos forma')), sek({ linija: 'Takas', sekimas: 'Ratas', laikymas: 'Ratas' }[pratimas] || 'Taškai', pasirinkimas(Object.keys(PLOCIAI).map(k => [k, dydis({ pratimas, plotis: k })]), plotis, p => { plotis = p; nauja(); }, 'Sunkumas')),
      h('label.zyma', virs, 'Liečiant rodyti žymeklį virš piršto, kad pirštas neuždengtų linijos'),
      paskut.length > 0 && h('div', h('h3', 'Paskutiniai bandymai'), h('table', h('tr', h('th', 'Ranka'), h('th', pratimas === 'linija' ? 'Linija' : 'Dydis'), h('th.sk', 'Laikas'), h('th.sk', 'Balas')), paskut.map(k => h('tr', h('td', RANKOS[k.ranka][0]), h('td', vardas(k)), h('td.sk', skaicius(k.trukme, 1) + ' s'), h('td.sk', h('b', String(k.balas))))))),
      pilna && h('p.pran.ispeja', 'Įrenginys bandymų neišsaugojo. Atverk pažangą ir išsaugok atsarginį failą.'),
      h('button.mygt', { style: { alignSelf: 'start' }, onclick: rodytiPazanga }, 'Pažanga ir failai'),
      h('details', { open: kodAtv, ontoggle: e => { kodAtv = e.target.open; } }, h('summary', 'Mokinio kodas', kodas && [': ', kodoZyma(kodas)]), kodoLaukas(kodas, kartai, k => { kodas = k; irasyti(); pr ? nauja() : rodyti(); })), matas(),
      h('details', h('summary', 'Kaip skaičiuojamas balas'), h('p', FORMULE[pratimas]), h('ul', { style: { margin: '8px 0', paddingLeft: '18px', display: 'grid', gap: '4px' } }, DALYS[pratimas].map(x => h('li', x))), h('p.pilka.maz', 'Kiekviena dalis ribojama nuo 0 iki 100. Paklaidos skaičiuojamos ekrano taškais.')),
      h('p.pilka.maz', 'Formulė sugalvota demonstracijai, chirurgo įgūdžių ji nevertina. Bandymai saugomi tik šiame įrenginyje.'));
  }
  const nauja = () => { busena = 'laukia'; pedsakas = []; siuv = []; suviai = []; rez = null; matmenys(); rodyti(); };
  rodyti();
  vieta.testas = { kelias: () => { const r = drobe.getBoundingClientRect(); return kelias.map(p => [p[0] + r.left, p[1] + r.top]); }, pora: i => { const r = drobe.getBoundingClientRect(); return pora(i).map(p => [p[0] + r.left, p[1] + r.top]); }, ratas: () => { const r = drobe.getBoundingClientRect(), p = ratas(busena === 'veda' ? sekT : 0); return [p[0] + r.left, p[1] + r.top, sekT]; }, busena: () => busena, taskas: i => { const r = drobe.getBoundingClientRect(), p = pratimas === 'taikymas' ? taik(i) : vidurys(); return [p[0] + r.left, p[1] + r.top]; }, rez: () => rez, kartai: () => kartai };
  return () => { cancelAnimationFrame(kadras); st.disconnect(); };
}
