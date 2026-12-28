// Šaldytuvo likučiai: savaitės valgiaraštis iš to, kas jau yra, ir kiek maisto neišmesta.
import * as THREE from 'three';
import { t } from '../../js/kalba.js';
import { h, pakeisti, slankiklis, skaicius } from '../../js/ui.js';
import { sukurtiPerziura, med, kunas, deze, cilindras, grupe, apvaliDeze, sulieti, etikete, isvalyti } from '../../js/scena.js';
import { PRODUKTAI, spintele } from './produktai.js';

// id: [pavadinimas, kiek gramų, kiek dienų dar tinka, lentyna (d – durys, s – stalviršis), vieta]
const PROD = {
  vistiena: ['Vištiena', 400, 2, 1, -0.6], farsas: ['Malta mėsa', 400, 3, 1, 0], grybai: ['Grybai', 300, 2, 1, 0.6], ryziai: ['Virti ryžiai', 350, 2, 2, -0.68],
  spinatai: ['Špinatai', 120, 3, 2, -0.2], agurkai: ['Agurkai', 400, 3, 2, 0.27], pomidorai: ['Pomidorai', 600, 4, 2, 0.7], varske: ['Varškė', 400, 4, 3, -0.66],
  duona: ['Duona', 450, 4, 's', 2], paprika: ['Paprikos', 300, 5, 3, -0.05], pienas: ['Pienas', 700, 5, 'd', 0.62], kefyras: ['Kefyras', 1000, 6, 'd', 1.12],
  grietine: ['Grietinė', 300, 6, 4, -0.66], suris: ['Sūris', 250, 12, 3, 0.55], kiausiniai: ['Kiaušiniai', 600, 12, 4, 0.0], kopustas: ['Kopūstas', 800, 9, 0, -0.62],
  morkos: ['Morkos', 600, 10, 0, 0.1], obuoliai: ['Obuoliai', 700, 12, 4, 0.62], bulves: ['Bulvės', 1500, 14, 's', 0], svogunai: ['Svogūnai', 400, 14, 's', 1],
};
// Kiekiai gramais vienam žmogui
const PATIEKALAI = [
  ['Vištienos ir daržovių troškinys', { vistiena: 150, morkos: 80, bulves: 200, svogunai: 40 }], ['Kepti ryžiai su kiaušiniu', { ryziai: 170, kiausiniai: 60, morkos: 50, paprika: 50 }], ['Varškėčiai su obuoliais', { varske: 150, kiausiniai: 30, obuoliai: 100 }, 'miltai'],
  ['Makaronai su grybais ir grietine', { grybai: 130, grietine: 60, svogunai: 30 }, 'makaronai'], ['Omletas su špinatais ir sūriu', { kiausiniai: 120, spinatai: 60, suris: 35, pienas: 40 }], ['Bulviniai blynai', { bulves: 300, kiausiniai: 30, svogunai: 30, grietine: 50 }],
  ['Kopūstų troškinys su malta mėsa', { kopustas: 250, farsas: 120, morkos: 50, svogunai: 30 }], ['Daržovių sriuba', { bulves: 150, morkos: 70, kopustas: 120, svogunai: 30 }], ['Kotletai su bulvių koše', { farsas: 130, bulves: 250, pienas: 50, duona: 30, kiausiniai: 15 }],
  ['Šakšuka', { pomidorai: 200, paprika: 80, kiausiniai: 110, svogunai: 30 }], ['Karšti sumuštiniai su sūriu', { duona: 120, suris: 50, pomidorai: 80 }], ['Pomidorų ir agurkų salotos su duona', { pomidorai: 130, agurkai: 120, grietine: 40, duona: 60 }],
  ['Kepta duona kiaušinio plakinyje', { duona: 120, pienas: 80, kiausiniai: 50, obuoliai: 80 }], ['Kefyriniai blynai', { kefyras: 220, kiausiniai: 30, obuoliai: 80 }, 'miltai'], ['Vištiena su keptomis daržovėmis', { vistiena: 160, paprika: 80, pomidorai: 80, bulves: 200 }],
  ['Daržovės iš orkaitės', { bulves: 200, morkos: 80, paprika: 80, pomidorai: 60 }], ['Ryžiai su daržovėmis', { ryziai: 180, paprika: 70, morkos: 50, svogunai: 30 }], ['Bulvių ir grybų troškinys', { bulves: 250, grybai: 100, svogunai: 40 }],
  ['Kopūsto ir obuolio salotos su duona', { kopustas: 150, obuoliai: 60, morkos: 40, duona: 80 }], ['Pomidorų sriuba su duona', { pomidorai: 220, svogunai: 30, duona: 60 }], ['Špinatų ir obuolio salotos su duona', { spinatai: 60, obuoliai: 80, agurkai: 60, duona: 60 }],
  ['Šalta kefyro sriuba su agurkais', { kefyras: 300, agurkai: 100, kiausiniai: 40, bulves: 150 }], ['Špinatų ir varškės apkepas', { varske: 110, spinatai: 50, kiausiniai: 40 }], ['Bulvių ir sūrio apkepas', { bulves: 250, suris: 45, pienas: 90, svogunai: 20 }],
];
// Ko nevalgo: patiekalai su šiais produktais į valgiaraštį nepatenka
const NEVALGO = { mesa: ['Be mėsos', ['vistiena', 'farsas']], pienas: ['Be pieno produktų', ['pienas', 'kefyras', 'grietine', 'varske', 'suris']], kiaus: ['Be kiaušinių', ['kiausiniai']] };
const SAV = ['Pirmadienis', 'Antradienis', 'Trečiadienis', 'Ketvirtadienis', 'Penktadienis', 'Šeštadienis', 'Sekmadienis'], DIENOS = SAV.map((_, i) => SAV[(new Date().getDay() + 6 + i) % 7]), kg = g => g >= 1000 ? skaicius(g / 1000, 1) + ' kg' : Math.round(g) + ' g';

function eiga(planas, sand, zm) { // ką suvartoja 14 valgymų
  const liko = {}, dien = [], pirkti = {}; let naud = 0, truksta = 0; for (const k in sand) liko[k] = sand[k].g;
  const sun = Object.fromEntries(Object.keys(sand).map(k => [k, 0]));
  planas.forEach((p, m) => { const d = Math.floor(m / 2) + 1; for (const [k, g] of Object.entries(PATIEKALAI[p][1])) { const reik = g * zm, t = sand[k].d >= d ? Math.min(liko[k], reik) : 0; liko[k] -= t; sun[k] += t; naud += t * (sand[k].d < 7 ? 1 : 0.3) * (sand[k].d <= 3 ? 1.3 : 1); const tr = reik - t; if (tr > reik * 0.15) { pirkti[k] = (pirkti[k] || 0) + tr; truksta += tr; } } if (m % 2) dien.push({ ...liko }); });
  return { dien, sun, pirkti, balas: naud - truksta * 1.3 - (planas.length - new Set(planas).size) * 170 - planas.reduce((s, p) => s + (planas.filter(x => x === p).length > 2 ? 350 : 0), 0) - planas.reduce((s, p, i) => s + (i && planas[i - 1] === p ? 900 : 0), 0) };
}
function planuoti(sand, zm, galima) {
  let sekla = 3; const rnd = () => (sekla = sekla * 16807 % 2147483647) / 2147483647, n = galima.length; let ger = null, gb = -1e9;
  for (let k = 0; k < 6; k++) { let p = Array.from({ length: 14 }, () => galima[Math.floor(rnd() * n)]), b = eiga(p, sand, zm).balas; for (let i = 0; i < 3500; i++) { const q = [...p], a = Math.floor(rnd() * 14), c = Math.floor(rnd() * 14); if (rnd() < 0.5) q[a] = galima[Math.floor(rnd() * n)]; else [q[a], q[c]] = [q[c], q[a]]; const t = eiga(q, sand, zm).balas; if (t >= b) { p = q; b = t; } } if (b > gb) { gb = b; ger = p; } }
  return ger;
}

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
  const mod = {}, taik = []; for (const [k, [, , , l, x]] of Object.entries(PROD)) {
    const m = PRODUKTAI[k](), g = m.g; g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    if (l === 'd') { g.position.set(x, dLent[0] + 0.015, 0.18); durys.add(g); } else if (l === 's') { g.position.set(...[[-2.5, STAL[1] + 0.035, -0.12], [-1.27, STAL[1] + 0.0, -0.45], [-1.62, STAL[1] + 0.037, 0.02]][x]); P.scene.add(g); } else { g.position.set(x, LENT[l], 0.06); g.scale.setScalar(1.12); P.scene.add(g); }
    g.updateWorldMatrix(true, true); const bx = new THREE.Box3().setFromObject(g), c = bx.getCenter(new THREE.Vector3()), d = bx.getSize(new THREE.Vector3()), t = new THREE.Mesh(new THREE.BoxGeometry(d.x + 0.05, d.y + 0.08, d.z + 0.05)); t.position.copy(c); t.visible = false; t.userData.k = k; t.updateMatrixWorld(); taik.push(t); mod[k] = { ...m, vir: new THREE.Vector3(c.x, bx.max.y + 0.12, c.z) };
  }
  // Būsena; paskutinis šaldytuvas įsimenamas tik šiame įrenginyje
  const pavyzdys = () => Object.fromEntries(Object.entries(PROD).map(([k, p]) => [k, { g: p[1], d: p[2] }]));
  let zm = 2, sand = pavyzdys(), ne = {}, planas, rez, diena = 0, zymi = null, atverta = false; const bandyta = {};
  try { const s = JSON.parse(localStorage.getItem(RAKTAS)); if (s) { zm = Math.min(5, Math.max(1, +s.zm || 2)); ne = s.ne || {}; for (const k in sand) if (s.sand?.[k]) sand[k] = { g: Math.max(0, +s.sand[k].g || 0), d: Math.max(0, +s.sand[k].d || 0) }; } } catch { /* tuščia arba sugadinta */ }
  const irasyti = () => { try { localStorage.setItem(RAKTAS, JSON.stringify({ zm, ne, sand })); } catch { /* privatus langas */ } };
  const tinka = i => !Object.keys(ne).some(n => ne[n] && NEVALGO[n][1].some(k => PATIEKALAI[i][1][k])), galima = () => PATIEKALAI.map((_, i) => i).filter(tinka);
  function perskaiciuoti(naujas = true) { if (naujas) { planas = planuoti(sand, zm, galima()); for (const k in bandyta) delete bandyta[k]; } rez = eiga(planas, sand, zm); irasyti(); rodyti(); piesti(); }
  const did = k => PROD[k][0], kada = k => planas.map((p, m) => [p, m]).filter(([p]) => PATIEKALAI[p][1][k]);
  const zymes = new THREE.Group(); P.scene.add(zymes);
  function piesti() {
    const m = zymi?.valgis, sud = m != null ? PATIEKALAI[planas[m]][1] : zymi?.k ? { [zymi.k]: 0 } : null;
    for (const k in mod) {
      const l = diena ? rez.dien[diena - 1][k] : sand[k].g, f = Math.min(1, l / PROD[k][1]), sug = diena > sand[k].d && l > 5, x = mod[k]; x.g.visible = f > 0.04; x.kiek(f);
      x.g.traverse(o => { if (o.isMesh) o.material.color.set(sud && !(k in sud) ? 0x8d8d88 : sug ? 0x8f8a5c : 0xffffff); });
    }
    isvalyti(zymes); zymes.clear(); if (sud) for (const k in sud) { const e = etikete(m != null ? did(k) + ' ' + kg(sud[k] * zm) : did(k), { dydis: P.camera.aspect < 1.2 ? 0.2 : 0.15 }); e.position.copy(mod[k].vir); e.position.z += 0.2; zymes.add(e); }
    seseliai();
  }
  const zymeti = z => { zymi = z; if (z?.valgis != null) { diena = Math.floor(z.valgis / 2); } piesti(); rodyti(); };
  const pavad = m => `${DIENOS[Math.floor(m / 2)]}, ${m % 2 ? 'vakarienė' : 'pietūs'}`;
  function kortele() { // bakstelėtas produktas
    const k = zymi?.k; if (!k) return null; const kn = kada(k), keis = (s, q, mx) => () => { sand[k][s] = Math.min(mx, Math.max(0, sand[k][s] + q)); perskaiciuoti(); };
    const eil = (pav, reiksme, s, q, mx) => h('div.kiekis', h('span', pav), h('button.mygt', { 'aria-label': 'Mažiau', onclick: keis(s, -q, mx) }, '−'), h('b', reiksme), h('button.mygt', { 'aria-label': 'Daugiau', onclick: keis(s, q, mx) }, '+'));
    return h('section.prekes', h('div.eile', h('h2', did(k)), h('button.mygt.tekst', { onclick: () => zymeti(null) }, 'Uždaryti')), eil('Kiekis', kg(sand[k].g), 'g', PROD[k][1] >= 600 ? 100 : 50, 5000), eil('Dar tinka', sand[k].d + ' d.', 'd', 1, 30), h('p.pilka', kn.length ? 'Prireiks:' : 'Šią savaitę neprireiks.'), kn.length > 0 && h('ul', kn.map(([p, m]) => h('li', h('span', pavad(m)), ' – ', h('span', PATIEKALAI[p][0])))));
  }
  const prekes = () => Object.entries(rez.pirkti).sort((a, b) => b[1] - a[1]).map(([k, g]) => [k, Math.ceil(g / 50) * 50]), isSpint = () => ['aliejus', 'druska', ...new Set(planas.map(p => PATIEKALAI[p][2]).filter(Boolean))];
  const sarasas = () => [t('Pirkinių sąrašas'), '', ...prekes().map(([k, g]) => `- ${t(did(k))}: ${kg(g)}`), '', t('Pasitikrink spintelėje') + ': ' + isSpint().map(x => t(x)).join(', ')].join('\n');
  function siusti() { const u = URL.createObjectURL(new Blob([sarasas().replace(/\n/g, '\r\n')], { type: 'text/plain;charset=utf-8' })); h('a', { href: u, download: t('pirkiniu-sarasas') + '.txt' }).click(); setTimeout(() => URL.revokeObjectURL(u), 3000); }
  function rodyti() {
    const y = skyd.scrollTop, greit = Object.keys(sand).filter(k => sand[k].d < 7 && sand[k].g > 0), gv = greit.reduce((s, k) => s + sand[k].g, 0), gs = greit.reduce((s, k) => s + rez.sun[k], 0), lieka = greit.filter(k => sand[k].g - rez.sun[k] > sand[k].g * 0.08), pirk = prekes();
    const juosta = slankiklis('Kaip atrodys šaldytuvas', { min: 0, max: 7, value: diena, rodyti: d => d ? DIENOS[d - 1] + ', vakare' : 'Dabar', onchange: d => { diena = d; if (zymi?.valgis != null) { zymi = null; skyd.querySelectorAll('.valgis').forEach(e => e.setAttribute('aria-pressed', false)); } piesti(); } });
    const kopMyg = h('button.mygt', { onclick: async () => { try { await navigator.clipboard.writeText(sarasas()); kopMyg.textContent = 'Nukopijuota'; } catch { siusti(); } } }, 'Kopijuoti sąrašą');
    pakeisti(skyd, kortele(), h('div.rodikliai', h('div', h('b', { style: { fontSize: '34px' } }, kg(gs)), h('span', `neišmesta iš ${kg(gv)} greitai gendančio maisto`))),
      juosta, !zymi && h('p.pilka.maz', 'Bakstelėk produktą šaldytuve arba patiekalą valgiaraštyje.'),
      h('label.laukas', h('span', 'Kiek žmonių valgo'), (() => { const s = h('select', { onchange: () => { zm = +s.value; perskaiciuoti(); } }, [1, 2, 3, 4, 5].map(n => h('option', { value: n }, String(n)))); s.value = zm; return s; })()),
      h('div.eile', { role: 'group', 'aria-label': 'Ko nevalgai' }, Object.entries(NEVALGO).map(([n, [pav]]) => h('button.mygt', { 'aria-pressed': !!ne[n], onclick: () => { ne[n] = !ne[n]; if (zymi?.valgis != null) zymi = null; perskaiciuoti(); } }, pav))),
      h('h2', 'Savaitės valgiaraštis'), h('table.valgiarastis', DIENOS.map((d, i) => h('tr', h('td', d), h('td', [0, 1].map(k => { const m = i * 2 + k, p = PATIEKALAI[planas[m]]; return h('div', h('button.valgis', { 'aria-pressed': zymi?.valgis === m, onclick: () => zymeti(zymi?.valgis === m ? null : { valgis: m }) }, h('span.pilka.maz', k ? 'Vakarienė' : 'Pietūs'), h('span', p[0])), h('button.mygt.tekst', { 'aria-label': `Keisti: ${p[0]}`, onclick: () => keisti(m) }, 'Keisti')); }))))),
      lieka.length ? h('div.pran.ispeja', h('b', 'Nespėsi suvalgyti: '), lieka.map(k => `${did(k).toLowerCase()} ${kg(sand[k].g - rez.sun[k])}`).join(', ') + '. Užšaldyk arba atiduok.') : h('p.pran', 'Viskas, kas greitai genda, sunaudojama laiku.'),
      h('h3', 'Reikės nusipirkti'), pirk.length ? h('ul.pirkiniai', pirk.map(([k, g]) => h('li', h('label.zyma', h('input', { type: 'checkbox' }), h('span', h('span', did(k)), ' ', h('b', kg(g))))))) : h('p', 'Nieko, užtenka to, kas yra.'),
      h('p.pilka.maz', `Iš spintelės: ${isSpint().join(', ')}.`), h('div.eile', kopMyg, h('button.mygt', { onclick: siusti }, 'Atsisiųsti sąrašą')),
      h('details', { open: atverta, ontoggle: e => { atverta = e.target.open; } }, h('summary', { style: { cursor: 'pointer', padding: '10px 0', fontWeight: 640 } }, 'Kas yra šaldytuve'), h('table', h('tr', h('th', 'Produktas'), h('th', 'Gramai'), h('th', 'Tinka dienų')), Object.keys(sand).sort((a, b) => sand[a].d - sand[b].d).map(k => h('tr', h('td', { style: { verticalAlign: 'middle' } }, did(k)), ...[['g', 5000, 50], ['d', 30, 1]].map(([s, mx, st]) => { const i = h('input', { type: 'number', min: 0, max: mx, step: st, value: sand[k][s], 'aria-label': `${did(k)}: ${s === 'g' ? 'gramai' : 'dienos'}`, style: { width: '88px' }, onchange: () => { sand[k][s] = Math.min(mx, Math.max(0, Math.round(+i.value || 0))); perskaiciuoti(); } }); return h('td', i); })))),
        h('button.mygt', { style: { marginTop: '12px' }, onclick: () => { sand = pavyzdys(); zymi = null; diena = 0; perskaiciuoti(); } }, 'Grąžinti pavyzdį')),
      h('p.pilka.maz', 'Dienų skaičiai apytiksliai. Prieš gamindamas pažiūrėk ir pauostyk. Tavo šaldytuvas įsimenamas tik šiame įrenginyje.'));
    skyd.scrollTop = y;
  }
  function keisti(m) { // kitas geriausias patiekalas toje vietoje
    const gal = galima(), eile = gal.map(i => { const q = [...planas]; q[m] = i; return [i, eiga(q, sand, zm).balas]; }).sort((a, b) => b[1] - a[1]).map(x => x[0]).filter(i => i !== planas[m]), bu = bandyta[m] ??= new Set(); bu.add(planas[m]); if (bu.size >= gal.length) { bu.clear(); bu.add(planas[m]); } planas = [...planas]; planas[m] = eile.find(i => !bu.has(i)) ?? eile[0]; perskaiciuoti(false);
  }
  // Bakstelėjimas (ne sukimas)
  const sp0 = new THREE.Vector2(), rc = new THREE.Raycaster(), cv = P.renderer.domElement; let nuo = null;
  const rasti = e => { const r = cv.getBoundingClientRect(); sp0.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); rc.setFromCamera(sp0, P.camera); return rc.intersectObjects(taik.filter(t => mod[t.userData.k].g.visible), false)[0]?.object.userData.k; };
  cv.addEventListener('pointerdown', e => { nuo = [e.clientX, e.clientY]; }); cv.addEventListener('pointerup', e => { if (!nuo || Math.hypot(e.clientX - nuo[0], e.clientY - nuo[1]) > 7) return; const k = rasti(e); if (k || zymi) { zymeti(k && zymi?.k !== k ? { k } : null); if (k) skyd.scrollTop = 0; } });
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) cv.style.cursor = rasti(e) ? 'pointer' : ''; });
  vieta.testas = { P, mod, vieta: k => { const v = mod[k].vir.clone(); v.y -= 0.2; v.project(P.camera); const r = cv.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; } };
  perskaiciuoti(); return () => { taik.forEach(t => t.geometry.dispose()); P.uzdaryti(); };
}
