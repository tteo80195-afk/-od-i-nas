// Šaldytuvo likučiai: savaitės valgiaraštis iš to, kas jau yra, ir kiek maisto neišmesta.
import * as THREE from 'three';
import { t } from '../../js/kalba.js';
import { h, pakeisti, slankiklis, skaicius, issaugotiFaila } from '../../js/ui.js';
import { sukurtiPerziura, med, kunas, deze, cilindras, grupe, apvaliDeze, sulieti, etikete, isvalyti } from '../../js/scena.js';
import { rodytiLapa } from '../../js/lapas.js';
import { PRODUKTAI, spintele, savasIndas } from './produktai.js';
import { PROD, RUSYS, NEVALGO } from './receptai.js';
import { VALGYMU, meniu, tinka, eiga, vertintojas, planuoti } from './planas.js';
import { savaitesLapas } from './lapas.js';

const SAV = ['Pirmadienis', 'Antradienis', 'Trečiadienis', 'Ketvirtadienis', 'Penktadienis', 'Šeštadienis', 'Sekmadienis'], DIENOS = SAV.map((_, i) => SAV[(new Date().getDay() + 6 + i) % 7]), kg = g => g >= 1000 ? skaicius(g / 1000, 1) + ' kg' : Math.round(g) + ' g';

// Datos: „iki“ – paskutinė diena, kai produktas dar tinka; d – kiek dienų liko su šiandiena
const data = n => { const x = new Date(); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() + n); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
const dienos = iki => { const [m, n, d] = iki.split('-').map(Number), x = new Date(); x.setHours(12, 0, 0, 0); return Math.max(0, Math.round((new Date(m, n - 1, d, 12) - x) / 864e5) + 1); };
const gera = iki => /^20\d\d-\d\d-\d\d$/.test(iki) && !isNaN(new Date(iki)), LAUKAS = { minHeight: '44px', border: '1px solid #9fb0aa', borderRadius: '8px', background: '#fff', padding: '6px 8px', width: '100%', minWidth: 0, font: 'inherit', color: 'inherit' };

const RAKTAS = 'zpc-saldytuvas';
export default function (vieta) {
  const scena = h('div.scena'), skyd = h('div.skyd'); vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [-0.75, 2.35, 6.1], taikinys: [0.12, 1.42, 0], fonas: 0xe9e2d2, min: 2, max: 9, ramus: true }); P.seseliuPlotas(3.8); P.saule.position.set(2.2, 5, 7); P.renderer.shadowMap.autoUpdate = false;
  const seseliai = () => { P.renderer.shadowMap.needsUpdate = true; P.atnaujinti(); };
  // Virtuvė
  const LENT = [0.16, 0.72, 1.22, 1.72, 2.2], b = 0xf4f7f6, v = 0xe4ecec, apv = (w, a, g, m, p, r) => kunas(apvaliDeze(w, a, g, 2, 0.03), m, p, r), fas = 0x7f9a8c, STAL = [-1.98, 1.36];
  const gr = kunas(new THREE.CircleGeometry(20, 40), med(0xcbbd9f), [0, 0, 0], [-Math.PI / 2, 0, 0]), siena = kunas(new THREE.PlaneGeometry(40, 14), med(0xe9e2d2), [0, 6, -0.75]); gr.castShadow = siena.castShadow = false;
  const plyteles = grupe(...Array.from({ length: 5 }, (_, i) => Array.from({ length: 7 }, (_, j) => { const d = deze(0.27, 0.17, 0.02, [0xf3f1ea, 0xece9e0, 0xf7f5ef][(i * 3 + j) % 3], [-1.24 - j * 0.285, 1.49 + i * 0.185, -0.73]); d.castShadow = false; return d; })).flat());
  const spint = grupe(deze(1.96, 1.24, 1.0, fas, [-2.06, 0.7, -0.2]), deze(1.96, 0.1, 0.9, 0x53645f, [-2.06, 0.05, -0.22]), apv(2.02, 0.07, 1.1, 0xb98a58, [-2.06, STAL[1] - 0.035, -0.17]), ...[-1, 0].flatMap(i => [apv(0.92, 1.08, 0.04, 0x8aa697, [-1.58 + i * 0.96, 0.74, 0.32]), apv(0.3, 0.03, 0.03, 0x4c5a55, [-1.58 + i * 0.96, 1.17, 0.36])]), apv(1.5, 0.05, 0.34, 0xb98a58, [-2.0, 2.62, -0.56]), deze(0.04, 0.16, 0.24, 0x4c5a55, [-2.6, 2.52, -0.6]), deze(0.04, 0.16, 0.24, 0x4c5a55, [-1.4, 2.52, -0.6]));
  const sp = spintele(); sp.position.set(-1.9, 2.645, -0.56); spint.add(sp);
  const krep = grupe(deze(0.76, 0.03, 0.5, 0xa97c4c), ...[-1, 1].flatMap(s => [0.09, 0.19].flatMap(y => [deze(0.78, 0.075, 0.02, 0xc29661, [0, y, s * 0.25]), deze(0.02, 0.075, 0.5, 0xc29661, [s * 0.38, y, 0])]))); krep.position.set(-2.5, STAL[1] + 0.015, -0.12);
  const lentele = apv(0.72, 0.035, 0.44, 0xd2ab78, [-1.62, STAL[1] + 0.018, 0.02]);
  const korp = grupe(deze(2.02, 2.7, 0.06, v, [0, 1.42, -0.5]), apv(0.08, 2.76, 1.1, b, [-1, 1.44, 0]), apv(0.08, 2.76, 1.1, b, [1, 1.44, 0]), apv(2.08, 0.08, 1.1, b, [0, 2.8, 0]), apv(2.08, 0.12, 1.1, b, [0, 0.09, 0]), deze(1.6, 0.03, 0.2, new THREE.MeshBasicMaterial({ color: 0xfffaf0 }), [0, 2.75, 0.1]));
  P.scene.add(gr, siena, sulieti(grupe(spint, plyteles, krep, lentele, korp))); const stiklas = med(0xc4dcdc, { transparent: true, opacity: 0.5, roughness: 0.2 }); LENT.slice(1).forEach(y => { const s = deze(1.92, 0.025, 0.95, stiklas, [0, y - 0.013, 0]); s.castShadow = false; P.scene.add(s, deze(1.92, 0.03, 0.02, 0xf7fbfa, [0, y - 0.013, 0.48])); });
  const stalc = deze(1.88, 0.4, 0.03, med(0xcfe3e4, { transparent: true, opacity: 0.32, roughness: 0.15 }), [0, 0.38, 0.48]); stalc.castShadow = false; P.scene.add(stalc);
  const dLent = [0.62, 1.45, 2.15], durys = grupe(sulieti(grupe(apv(2.02, 2.76, 0.09, b, [1.01, 1.44, 0]), apv(1.78, 2.5, 0.03, v, [1.01, 1.44, 0.05]), ...dLent.flatMap(y => [apv(1.7, 0.03, 0.26, b, [1.01, y, 0.18]), apv(1.7, 0.035, 0.02, 0xc9d8d8, [1.01, y + 0.16, 0.31])]),
    ...[[1.3, 0xb8452f, 0xe9e2d2], [1.52, 0xd9a93a, 0xf4efe2]].map(([x, s, d]) => grupe(cilindras(0.075, 0.075, 0.24, s, [x, dLent[2] + 0.135, 0.18]), cilindras(0.08, 0.08, 0.05, d, [x, dLent[2] + 0.28, 0.18])))))); durys.position.set(1.04, 0, 0.56); durys.rotation.y = -0.62; P.scene.add(durys);
  const lempa = new THREE.PointLight(0xfff6df, 1.6, 4); lempa.position.set(0, 2.55, 0.4); P.scene.add(lempa);
  // Produktai ir nematomos dėžutės, kad būtų lengva pataikyti pirštu
  const mod = {}, taik = []; function registruoti(k, m) { const g = m.g; g.updateWorldMatrix(true, true); const bx = new THREE.Box3().setFromObject(g), c = bx.getCenter(new THREE.Vector3()), d = bx.getSize(new THREE.Vector3()), t = new THREE.Mesh(new THREE.BoxGeometry(d.x + 0.05, d.y + 0.08, d.z + 0.05)); t.position.copy(c); t.visible = false; t.userData.k = k; t.updateMatrixWorld(); taik.push(t); mod[k] = { ...m, vir: new THREE.Vector3(c.x, bx.max.y + 0.12, c.z) }; }
  for (const [k, [, , , l, x]] of Object.entries(PROD)) {
    const m = PRODUKTAI[k](), g = m.g; g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    if (l === 'd') { g.position.set(x, dLent[0] + 0.015, 0.18); durys.add(g); } else if (l === 's') { g.position.set(...[[-2.5, STAL[1] + 0.035, -0.12], [-1.27, STAL[1] + 0.0, -0.45], [-1.62, STAL[1] + 0.037, 0.02]][x]); P.scene.add(g); } else { g.position.set(x, LENT[l], 0.06); g.scale.setScalar(1.12); P.scene.add(g); }
    registruoti(k, m);
  }
  // Paties įrašyti produktai – indeliai su užrašu ant durų lentynų (daugiau netelpa – lieka tik sąraše)
  const VIETOS = [...[0.34, 0.67, 1.0, 1.33, 1.66].map(x => [x, 1]), ...[0.3, 0.62, 0.94].map(x => [x, 2]), [0.27, 0], [1.6, 0]];
  function rodytiSavus() {
    for (const k in mod) if (!PROD[k] && (!savi[k] || mod[k].pav !== savi[k].pav + savi[k].r)) { durys.remove(mod[k].g); isvalyti(mod[k].g); const i = taik.findIndex(t => t.userData.k === k); taik.splice(i, 1)[0].geometry.dispose(); delete mod[k]; }
    for (const k in savi) if (!mod[k]) { const v = VIETOS.findIndex((_, i) => !Object.values(mod).some(m => m.vt === i)); if (v < 0) break; const m = savasIndas(savi[k].r, savi[k].pav); m.g.position.set(VIETOS[v][0], dLent[VIETOS[v][1]] + 0.015, 0.18); durys.add(m.g); registruoti(k, { ...m, vt: v, pav: savi[k].pav + savi[k].r }); }
  }
  // Būsena; paskutinis šaldytuvas įsimenamas tik šiame įrenginyje
  const pavyzdys = () => Object.fromEntries(Object.entries(PROD).map(([k, p]) => [k, { g: p[1], d: p[2] }]));
  let zm = 2, sand = pavyzdys(), savi = {}, savas = false, pirkta = {}, ne = {}, planas, rez, diena = 0, zymi = null, atverta = false, nauj = null, isPlano = null; const bandyta = {};
  const skc = (x, mx) => Math.min(mx, Math.max(0, Math.round(+x || 0)));
  try {
    const s = JSON.parse(localStorage.getItem(RAKTAS)); if (s) {
      zm = Math.min(5, Math.max(1, Math.round(+s.zm) || 2)); ne = Object.fromEntries(Object.keys(NEVALGO).map(n => [n, !!s.ne?.[n]])); pirkta = s.pirkta && typeof s.pirkta === 'object' ? s.pirkta : {}; isPlano = s.planas;
      savas = s.savas ?? Object.keys(PROD).some(k => s.sand?.[k] && (s.sand[k].g !== PROD[k][1] || s.sand[k].d !== PROD[k][2])); // senuose įrašuose datos nebuvo: likusios dienos skaičiuojamos nuo šiandien
      if (savas) { for (const [k, v] of Object.entries(s.savi || {})) if (/^s\d+$/.test(k) && v?.pav && RUSYS[v.r]) savi[k] = { pav: String(v.pav).slice(0, 30), r: v.r }; for (const k of [...Object.keys(sand), ...Object.keys(savi)]) { const x = s.sand?.[k]; if (x) sand[k] = { g: skc(x.g, 5000), d: gera(x.iki) ? dienos(x.iki) : skc(x.d, 30) }; else if (savi[k]) delete savi[k]; } }
    }
  } catch { /* tuščia arba sugadinta */ }
  const irasyti = () => { try { localStorage.setItem(RAKTAS, JSON.stringify({ zm, ne, savas, savi, pirkta, planas: { nuo: data(0), p: planas.map(x => x.pav) }, sand: Object.fromEntries(Object.entries(sand).map(([k, x]) => [k, { ...x, iki: data(x.d - 1) }])) })); } catch { /* privatus langas */ } };
  const galima = () => meniu(savi, sand).filter(p => tinka(p, ne, savi));
  function perskaiciuoti(naujas = true) {
    if (naujas) { const g = galima(), seni = isPlano?.nuo === data(0) && Array.isArray(isPlano.p) && isPlano.p.length === VALGYMU ? isPlano.p.map(x => g.find(p => p.pav === x)) : []; isPlano = null; planas = seni.length && seni.every(Boolean) ? seni : planuoti(g, sand, zm); for (const k in bandyta) delete bandyta[k]; }
    rez = eiga(planas, sand, zm); rodytiSavus(); irasyti(); rodyti(); piesti();
  }
  const keistas = () => { savas = true; perskaiciuoti(); };
  // Paties įrašyti pavadinimai neverčiami
  const patV = (p, kl = '') => p.su ? h('span' + kl, { translate: false }, `${p.vardas} ${t(p.su)}`) : h('span' + kl, p.pav), didV = k => savi[k] ? h('span', { translate: false }, savi[k].pav) : did(k), didT = k => savi[k] ? savi[k].pav : t(did(k));
  const did = k => PROD[k]?.[0] ?? savi[k].pav, kada = k => planas.map((p, m) => [p, m]).filter(([p]) => p.kiek[k]);
  const zymes = new THREE.Group(); P.scene.add(zymes);
  function piesti() {
    const m = zymi?.valgis, sud = m != null ? planas[m].kiek : zymi?.k ? { [zymi.k]: 0 } : null;
    for (const k in mod) {
      const l = diena ? rez.dien[diena - 1][k] : sand[k].g, f = Math.min(1, l / (PROD[k]?.[1] || sand[k].g || 1)), sug = diena > sand[k].d && l > 5, x = mod[k]; x.g.visible = f > 0.04; x.kiek(f);
      x.g.traverse(o => { if (o.isMesh) o.material.color.set(sud && !(k in sud) ? 0x8d8d88 : sug ? 0x8f8a5c : 0xffffff); });
    }
    isvalyti(zymes); zymes.clear(); if (sud) for (const k in sud) if (mod[k]) { const e = etikete(m != null ? did(k) + ' ' + kg(sud[k] * zm) : did(k), { dydis: P.camera.aspect < 1.2 ? 0.2 : 0.15 }); e.position.copy(mod[k].vir); e.position.z += 0.2; zymes.add(e); }
    seseliai();
  }
  const zymeti = z => { zymi = z; if (z?.valgis != null) { diena = Math.floor(z.valgis / 2); } piesti(); rodyti(); };
  const pavad = m => `${DIENOS[Math.floor(m / 2)]}, ${m % 2 ? 'vakarienė' : 'pietūs'}`;
  function kortele() { // bakstelėtas produktas
    const k = zymi?.k; if (!k) return null; const kn = kada(k), keis = (s, q, mx) => () => { sand[k][s] = Math.min(mx, Math.max(0, sand[k][s] + q)); keistas(); };
    const eil = (pav, reiksme, s, q, mx) => h('div.kiekis', h('span', pav), h('button.mygt', { 'aria-label': 'Mažiau', 'data-f': s + '-', onclick: keis(s, -q, mx) }, '−'), h('b', reiksme), h('button.mygt', { 'aria-label': 'Daugiau', 'data-f': s + '+', onclick: keis(s, q, mx) }, '+'));
    return h('section.prekes', h('div.eile', h('h2', didV(k)), h('button.mygt.tekst', { onclick: () => zymeti(null) }, 'Uždaryti')), eil('Kiekis', kg(sand[k].g), 'g', (PROD[k]?.[1] ?? sand[k].g) >= 600 ? 100 : 50, 5000), eil('Dar tinka', sand[k].d + ' d.', 'd', 1, 30), h('label.laukas', h('span', 'Galioja iki'), dataL(k, 'kortele')), savi[k] && savi[k].r === 'kita' && h('p.pilka', 'Šios rūšies produktų į valgiaraštį nededame.'), h('p.pilka', kn.length ? 'Prireiks:' : 'Šią savaitę neprireiks.'), kn.length > 0 && h('ul', kn.map(([p, m]) => h('li', h('span', pavad(m)), ' – ', patV(p)))), savi[k] && h('div.eile', h('button.mygt', { onclick: () => { salinti(k); } }, 'Pašalinti produktą')));
  }
  const salinti = k => { delete savi[k]; delete sand[k]; if (zymi?.k === k) zymi = null; keistas(); };
  // Datos laukas: rašant metus naršyklė siunčia ir nebaigtas datas, todėl jos praleidžiamos
  const dataL = (k, f, st) => h('input', { type: 'date', value: data(sand[k].d - 1), min: data(-1), max: data(364), translate: false, 'aria-label': `${didT(k)}: ${t('galioja iki')}`, 'data-f': f + k, style: { ...LAUKAS, ...st }, onchange: e => { if (!gera(e.target.value)) return; sand[k].d = Math.min(365, dienos(e.target.value)); keistas(); } });
  const vienodi = s => s.trim().toLocaleLowerCase('lt').replace(/\s+/g, ' ');
  function forma() { // naujas produktas
    if (!nauj) return null; const klaida = h('p.pran.ispeja', { hidden: true, role: 'alert' }), L = (pav, el) => h('label.laukas', h('span', pav), el), kl = t => { klaida.textContent = t; klaida.hidden = false; };
    const pav = h('input', { type: 'text', maxLength: 30, value: nauj.pav, 'data-f': 'npav', autocomplete: 'off', oninput: e => { nauj.pav = e.target.value; } }), rus = h('select', { 'data-f': 'nr', onchange: e => { nauj.r = e.target.value; past.hidden = nauj.r !== 'kita'; } }, Object.entries(RUSYS).map(([k, v]) => h('option', { value: k }, v))), past = h('p.pilka.maz', { hidden: nauj.r !== 'kita' }, 'Šios rūšies produktų į valgiaraštį nededame.'); rus.value = nauj.r;
    const g = h('input', { type: 'number', min: 10, max: 5000, step: 10, value: nauj.g, 'data-f': 'ng', oninput: e => { nauj.g = e.target.value; } }), iki = h('input', { type: 'date', value: nauj.iki, min: data(0), max: data(364), 'data-f': 'niki', style: LAUKAS, onchange: e => { nauj.iki = e.target.value; } });
    return h('form.prekes', { noValidate: true, onsubmit: e => { e.preventDefault(); const p = nauj.pav.trim().replace(/\s+/g, ' '), gr = Math.round(+nauj.g); if (!p) return kl('Įrašyk pavadinimą.'), pav.focus(); if (!(gr >= 10 && gr <= 5000)) return kl('Kiekis turi būti nuo 10 iki 5000 gramų.'), g.focus(); if (!gera(nauj.iki) || dienos(nauj.iki) < 1) return kl('Pasirink datą, iki kurios produktas dar tinka.'), iki.focus();
      const d = Math.min(365, dienos(nauj.iki)); let k = Object.keys(sand).find(x => [did(x), t(did(x))].some(v => vienodi(v) === vienodi(p))); // toks jau yra – pridedamas kiekis, paliekama ankstesnė data
      if (k) sand[k] = sand[k].g > 0 && sand[k].d > 0 ? { g: Math.min(5000, sand[k].g + gr), d: Math.min(sand[k].d, d) } : { g: gr, d }; else { if (Object.keys(savi).length >= 40) return kl('Daugiau savų produktų nebetelpa.'); k = 's' + (Math.max(0, ...Object.keys(savi).map(x => +x.slice(1))) + 1); savi[k] = { pav: p[0].toLocaleUpperCase('lt') + p.slice(1), r: nauj.r }; sand[k] = { g: gr, d }; }
      nauj = null; diena = 0; zymi = { k }; keistas(); skyd.scrollTop = 0; } }, h('h2', 'Naujas produktas'), L('Pavadinimas', pav), L('Rūšis', rus), past, h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' } }, L('Kiekis gramais', g), L('Galioja iki', iki)), klaida, h('div.eile', h('button.mygt.pagr', { type: 'submit' }, 'Pridėti'), h('button.mygt', { type: 'button', onclick: () => { nauj = null; rodyti(); } }, 'Atšaukti')));
  }
  const pridetiMyg = () => h('button.mygt', { onclick: () => { nauj = { pav: '', r: 'darzove', g: 300, iki: data(4) }; zymi = null; piesti(); rodyti(); skyd.scrollTop = 0; skyd.querySelector('[data-f=npav]').focus(); } }, 'Pridėti produktą');
  const prekes = () => Object.entries(rez.pirkti).sort((a, b) => b[1] - a[1]).map(([k, g]) => [k, Math.ceil(g / 50) * 50]), isSpint = () => ['aliejus', 'druska', ...new Set(planas.map(p => p.sp).filter(Boolean))], nupirkta = (k, g) => pirkta[k] >= g, neNupirkta = () => prekes().filter(([k, g]) => !nupirkta(k, g));
  const sarasas = () => [t('Pirkinių sąrašas'), '', ...neNupirkta().map(([k, g]) => `- ${didT(k)}: ${kg(g)}`), '', t('Pasitikrink spintelėje') + ': ' + isSpint().map(x => t(x)).join(', ')].join('\n');
  function siusti() { issaugotiFaila(t('pirkiniu-sarasas') + '.txt', sarasas().replace(/\n/g, '\r\n'), 'text/plain;charset=utf-8'); }
  const lapas = async () => rodytiLapa(vieta, 'Savaitės lapas', await savaitesLapas({ planas, zm, spintele: isSpint(), prekes: neNupirkta().map(([k, g]) => ({ pav: did(k), savas: !!savi[k], r: PROD[k]?.[5] ?? savi[k].r, g, nuo: rez.kada[k] })) }));
  function rodyti() {
    const y = skyd.scrollTop, fokusas = skyd.contains(document.activeElement) && document.activeElement.dataset.f, baigesi = Object.keys(sand).filter(k => sand[k].d < 1 && sand[k].g > 0), greit = Object.keys(sand).filter(k => sand[k].d < 7 && sand[k].d > 0 && sand[k].g > 0), gv = greit.reduce((s, k) => s + sand[k].g, 0), gs = greit.reduce((s, k) => s + rez.sun[k], 0), lieka = greit.filter(k => sand[k].g - rez.sun[k] > Math.max(40, sand[k].g * 0.08)), pirk = prekes();
    const juosta = slankiklis('Kaip atrodys šaldytuvas', { min: 0, max: 7, value: diena, rodyti: d => d ? DIENOS[d - 1] + ', vakare' : 'Dabar', onchange: d => { diena = d; if (zymi?.valgis != null) { zymi = null; skyd.querySelectorAll('.valgis').forEach(e => e.setAttribute('aria-pressed', false)); } piesti(); } });
    const kopMyg = h('button.mygt', { onclick: async () => { try { await navigator.clipboard.writeText(sarasas()); kopMyg.textContent = 'Nukopijuota'; } catch { siusti(); } } }, 'Kopijuoti sąrašą');
    pakeisti(skyd, nauj ? forma() : kortele(), baigesi.length > 0 && h('div.pran.ispeja', { style: { display: 'grid', gap: '8px', justifyItems: 'start' } }, h('p', h('b', 'Baigėsi galiojimas: '), h('span', { translate: false }, baigesi.map(k => didT(k).toLowerCase()).join(', ') + '.')), h('button.mygt', { onclick: () => { for (const k of baigesi) { if (savi[k]) { delete savi[k]; delete sand[k]; } else sand[k].g = 0; } zymi = null; keistas(); } }, 'Išimti iš šaldytuvo')), h('div.rodikliai', h('div', h('b', { style: { fontSize: '34px' } }, kg(gs)), h('span', `neišmesta iš ${kg(gv)} greitai gendančio maisto`))),
      juosta, !zymi && !nauj && h('p.pilka.maz', 'Bakstelėk produktą šaldytuve arba patiekalą valgiaraštyje.'), !nauj && h('div.eile', pridetiMyg()),
      h('label.laukas', h('span', 'Kiek žmonių valgo'), (() => { const s = h('select', { 'data-f': 'zm', onchange: () => { zm = +s.value; perskaiciuoti(); } }, [1, 2, 3, 4, 5].map(n => h('option', { value: n }, String(n)))); s.value = zm; return s; })()),
      h('div.eile', { role: 'group', 'aria-label': 'Ko nevalgai' }, Object.entries(NEVALGO).map(([n, [pav]]) => h('button.mygt', { 'aria-pressed': !!ne[n], 'data-f': n, onclick: () => { ne[n] = !ne[n]; if (zymi?.valgis != null) zymi = null; perskaiciuoti(); } }, pav))),
      h('h2', 'Savaitės valgiaraštis'), h('table.valgiarastis', DIENOS.map((d, i) => h('tr', h('td', d), h('td', [0, 1].map(k => { const m = i * 2 + k, p = planas[m]; return h('div', h('button.valgis', { 'data-f': 'v' + m, 'aria-pressed': zymi?.valgis === m, onclick: () => zymeti(zymi?.valgis === m ? null : { valgis: m }) }, h('span.pilka.maz', k ? 'Vakarienė' : 'Pietūs'), patV(p)), h('button.mygt.tekst', { 'data-f': 'k' + m, translate: false, 'aria-label': `${t('Keisti')}: ${p.su ? `${p.vardas} ${t(p.su)}` : t(p.pav)}`, onclick: () => keisti(m) }, t('Keisti'))); }))))),
      lieka.length ? h('div.pran.ispeja', h('b', 'Nespėsi suvalgyti: '), h('span', { translate: false }, lieka.map(k => `${didT(k).toLowerCase()} ${kg(sand[k].g - rez.sun[k])}`).join(', ') + '. '), 'Užšaldyk arba atiduok.') : h('p.pran', 'Viskas, kas greitai genda, sunaudojama laiku.'),
      h('h3', 'Reikės nusipirkti'), pirk.length ? h('ul.pirkiniai', pirk.map(([k, g]) => h('li', h('label.zyma', h('input', { type: 'checkbox', checked: nupirkta(k, g), onchange: e => { if (e.target.checked) pirkta[k] = g; else delete pirkta[k]; irasyti(); } }), h('span', h('span', didV(k)), ' ', h('b', kg(g))))))) : h('p', 'Nieko, užtenka to, kas yra.'),
      h('p.pilka.maz', `Iš spintelės: ${isSpint().join(', ')}.`), h('div.eile', kopMyg, h('button.mygt', { onclick: lapas }, 'Spausdinti sąrašą')),
      h('details', { open: atverta, ontoggle: e => { atverta = e.target.open; } }, h('summary', { style: { cursor: 'pointer', padding: '10px 0', fontWeight: 640 } }, 'Kas yra šaldytuve'), h('table', { style: { tableLayout: 'fixed' } }, h('tr', h('th', 'Produktas'), h('th', { style: { width: '70px' } }, 'Gramai'), h('th', { style: { width: '126px', paddingRight: 0 } }, 'Galioja iki')), Object.keys(sand).sort((a, b) => sand[a].d - sand[b].d).map(k => h('tr', h('td', { style: { verticalAlign: 'middle', overflowWrap: 'anywhere', paddingRight: '2px' } }, savi[k] ? h('button.nuor', { onclick: () => { nauj = null; zymeti({ k }); skyd.scrollTop = 0; } }, didV(k)) : did(k)), h('td', h('input', { type: 'number', min: 0, max: 5000, step: 50, value: sand[k].g, 'data-f': 'g' + k, translate: false, 'aria-label': `${didT(k)}: ${t('gramai')}`, onchange: e => { sand[k].g = skc(e.target.value, 5000); keistas(); } })), h('td', { style: { paddingRight: 0 } }, dataL(k, 'l', { padding: '6px 4px' }))))),
        h('button.mygt', { style: { marginTop: '12px' }, onclick: () => { sand = pavyzdys(); savi = {}; pirkta = {}; savas = false; zymi = nauj = null; diena = 0; perskaiciuoti(); } }, 'Grąžinti pavyzdį')),
      h('p.pilka.maz', 'Datos apytikslės. Prieš gamindamas pažiūrėk ir pauostyk, o duonos ir makaronų sudėtį pasitikrink ant pakuotės. Tavo šaldytuvas įsimenamas tik šiame įrenginyje.'));
    skyd.scrollTop = y; if (fokusas) skyd.querySelector(`[data-f="${fokusas}"]`)?.focus({ preventScroll: true });
  }
  function keisti(m) { // kitas geriausias patiekalas toje vietoje
    const gal = galima(), V = vertintojas(gal, sand, zm), nr = planas.map(x => gal.findIndex(p => p.pav === x.pav)), eile = gal.map((_, i) => { const q = [...nr]; q[m] = i; return [i, V(q)]; }).sort((a, b) => b[1] - a[1]).map(x => x[0]).filter(i => i !== nr[m]), bu = bandyta[m] ??= new Set(); bu.add(planas[m].pav); if (bu.size >= gal.length) { bu.clear(); bu.add(planas[m].pav); } planas = [...planas]; planas[m] = gal[eile.find(i => !bu.has(gal[i].pav)) ?? eile[0]]; perskaiciuoti(false);
  }
  // Bakstelėjimas (ne sukimas)
  const sp0 = new THREE.Vector2(), rc = new THREE.Raycaster(), cv = P.renderer.domElement; let nuo = null;
  const rasti = e => { const r = cv.getBoundingClientRect(); sp0.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); rc.setFromCamera(sp0, P.camera); return rc.intersectObjects(taik.filter(t => mod[t.userData.k].g.visible), false)[0]?.object.userData.k; };
  cv.addEventListener('pointerdown', e => { nuo = [e.clientX, e.clientY]; }); cv.addEventListener('pointerup', e => { if (!nuo || Math.hypot(e.clientX - nuo[0], e.clientY - nuo[1]) > 7) return; const k = rasti(e); if (k || zymi) { nauj = null; zymeti(k && zymi?.k !== k ? { k } : null); if (k) skyd.scrollTop = 0; } });
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) cv.style.cursor = rasti(e) ? 'pointer' : ''; });
  vieta.testas = { P, mod, busena: () => ({ zm, sand, savi, ne, planas, rez, prekes: prekes(), pirkta }), vieta: k => { const v = mod[k].vir.clone(); v.y -= 0.2; v.project(P.camera); const r = cv.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; } };
  perskaiciuoti(); return () => { taik.forEach(t => t.geometry.dispose()); P.uzdaryti(); };
}
