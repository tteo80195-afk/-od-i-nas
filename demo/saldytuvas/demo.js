// Šaldytuvo likučiai: savaitės valgiaraštis iš to, kas jau yra, ir kiek maisto neišmesta.
import * as THREE from 'three';
import { h, pakeisti, slankiklis, skaicius } from '../../js/ui.js';
import { sukurtiPerziura, med, kunas, deze, cilindras, rutulys, grupe } from '../../js/scena.js';

// id: [pavadinimas, kiek gramų, kiek dienų dar tinka, lentyna, vieta, spalva, forma]
const PROD = {
  vistiena: ['Vištiena', 400, 2, 1, -0.55, 0xe7b79c, 'dezute'], farsas: ['Malta mėsa', 400, 3, 1, 0.0, 0xb9584a, 'dezute'], grybai: ['Grybai', 300, 2, 1, 0.55, 0xcdb99b, 'krūva'],
  ryziai: ['Virti ryžiai', 350, 2, 2, -0.6, 0xf1eee2, 'dubuo'], spinatai: ['Špinatai', 120, 3, 2, -0.18, 0x3f7a45, 'krūva'], agurkai: ['Agurkai', 400, 3, 2, 0.24, 0x5b8f45, 'ilgi'], pomidorai: ['Pomidorai', 600, 4, 2, 0.64, 0xc23b2e, 'krūva'],
  varske: ['Varškė', 400, 4, 3, -0.62, 0xf7f3e8, 'dezute'], duona: ['Duona', 450, 4, 3, -0.12, 0x8a5a34, 'kepalas'], paprika: ['Paprikos', 300, 5, 3, 0.35, 0xe0932b, 'krūva'], pienas: ['Pienas', 700, 5, 4, -0.66, 0xf2f6f8, 'pakelis'],
  kefyras: ['Kefyras', 1000, 6, 4, -0.4, 0xbfd8e6, 'pakelis'], grietine: ['Grietinė', 300, 6, 4, -0.1, 0xfafaf5, 'dubuo'], suris: ['Sūris', 250, 12, 4, 0.24, 0xe7c04b, 'dezute'], kiausiniai: ['Kiaušiniai', 600, 12, 4, 0.63, 0xe0c3a0, 'kiausiniai'],
  kopustas: ['Kopūstas', 800, 9, 0, -0.55, 0xa9c98b, 'galva'], morkos: ['Morkos', 600, 10, 0, -0.1, 0xd9772f, 'ilgi'], obuoliai: ['Obuoliai', 700, 12, 0, 0.25, 0xa8b84a, 'krūva'], bulves: ['Bulvės', 1500, 14, 0, 0.6, 0xb79a68, 'krūva'], svogunai: ['Svogūnai', 400, 14, 3, 0.72, 0xc08a4d, 'krūva'],
};
// Kiekiai gramais vienam žmogui
const PATIEKALAI = [
  ['Vištienos ir daržovių troškinys', { vistiena: 150, morkos: 80, bulves: 200, svogunai: 40 }], ['Kepti ryžiai su kiaušiniu', { ryziai: 170, kiausiniai: 60, morkos: 50, paprika: 50 }], ['Varškėčiai su obuoliais', { varske: 150, kiausiniai: 30, obuoliai: 100 }, 'miltai'],
  ['Makaronai su grybais ir grietine', { grybai: 130, grietine: 60, svogunai: 30 }, 'makaronai'], ['Omletas su špinatais ir sūriu', { kiausiniai: 120, spinatai: 60, suris: 35, pienas: 40 }], ['Bulviniai blynai', { bulves: 300, kiausiniai: 30, svogunai: 30, grietine: 50 }],
  ['Kopūstų troškinys su malta mėsa', { kopustas: 250, farsas: 120, morkos: 50, svogunai: 30 }], ['Daržovių sriuba', { bulves: 150, morkos: 70, kopustas: 120, svogunai: 30 }], ['Kotletai su bulvių koše', { farsas: 130, bulves: 250, pienas: 50, duona: 30, kiausiniai: 15 }],
  ['Šakšuka', { pomidorai: 200, paprika: 80, kiausiniai: 110, svogunai: 30 }], ['Karšti sumuštiniai su sūriu', { duona: 120, suris: 50, pomidorai: 80 }], ['Pomidorų ir agurkų salotos su duona', { pomidorai: 130, agurkai: 120, grietine: 40, duona: 60 }],
  ['Kepta duona kiaušinio plakinyje', { duona: 120, pienas: 80, kiausiniai: 50, obuoliai: 80 }], ['Kefyriniai blynai', { kefyras: 220, kiausiniai: 30, obuoliai: 80 }, 'miltai'], ['Vištiena su keptomis daržovėmis', { vistiena: 160, paprika: 80, pomidorai: 80, bulves: 200 }],
  ['Šalta kefyro sriuba su agurkais', { kefyras: 300, agurkai: 100, kiausiniai: 40, bulves: 150 }], ['Špinatų ir varškės apkepas', { varske: 110, spinatai: 50, kiausiniai: 40 }], ['Bulvių ir sūrio apkepas', { bulves: 250, suris: 45, pienas: 90, svogunai: 20 }],
];
const DIENOS = ['Pirmadienis', 'Antradienis', 'Trečiadienis', 'Ketvirtadienis', 'Penktadienis', 'Šeštadienis', 'Sekmadienis'], kg = g => g >= 1000 ? skaicius(g / 1000, 1) + ' kg' : Math.round(g) + ' g';

function eiga(planas, sand, zm) { // ką suvartoja 14 valgymų
  const liko = {}, dien = [], pirkti = {}; let naud = 0, truksta = 0; for (const k in sand) liko[k] = sand[k].g;
  const sun = Object.fromEntries(Object.keys(sand).map(k => [k, 0]));
  planas.forEach((p, m) => { const d = Math.floor(m / 2) + 1; for (const [k, g] of Object.entries(PATIEKALAI[p][1])) { const reik = g * zm, t = sand[k].d >= d ? Math.min(liko[k], reik) : 0; liko[k] -= t; sun[k] += t; naud += t * (sand[k].d < 7 ? 1 : 0.3) * (sand[k].d <= 3 ? 1.3 : 1); const tr = reik - t; if (tr > reik * 0.15) { pirkti[k] = (pirkti[k] || 0) + tr; truksta += tr; } } if (m % 2) dien.push({ ...liko }); });
  return { dien, sun, pirkti, balas: naud - truksta * 1.3 - (planas.length - new Set(planas).size) * 170 - planas.reduce((s, p, i) => s + (i && planas[i - 1] === p ? 900 : 0), 0) };
}
function planuoti(sand, zm, fiks = {}) {
  let sekla = 3; const rnd = () => (sekla = sekla * 16807 % 2147483647) / 2147483647, n = PATIEKALAI.length; let ger = null, gb = -1e9;
  for (let k = 0; k < 6; k++) { let p = Array.from({ length: 14 }, (_, i) => fiks[i] ?? Math.floor(rnd() * n)), b = eiga(p, sand, zm).balas; for (let i = 0; i < 3500; i++) { const q = [...p], a = Math.floor(rnd() * 14), c = Math.floor(rnd() * 14); if (fiks[a] != null) continue; if (rnd() < 0.5) q[a] = Math.floor(rnd() * n); else if (fiks[c] == null) [q[a], q[c]] = [q[c], q[a]]; const t = eiga(q, sand, zm).balas; if (t >= b) { p = q; b = t; } } if (b > gb) { gb = b; ger = p; } }
  return ger;
}

export default function (vieta) {
  const scena = h('div.scena'), skyd = h('div.skyd'); vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [-0.7, 2.2, 5], taikinys: [0.3, 1.38, 0], fonas: 0xe9e2d2, min: 2, max: 9 }); if (P.camera.aspect < 1.3) P.camera.position.set(-0.7, 2.2, 5.6); P.seseliuPlotas(3.4); P.saule.position.set(2.5, 5, 7);
  const gr = kunas(new THREE.CircleGeometry(20, 40), med(0xd3c7ae), [0, 0, 0], [-Math.PI / 2, 0, 0]); P.scene.add(gr, kunas(new THREE.PlaneGeometry(40, 14), med(0xe9e2d2), [0, 6, -0.75]));
  const b = 0xf4f7f6, v = 0xe4ecec; P.scene.add(deze(2.02, 2.7, 0.06, v, [0, 1.42, -0.5]), deze(0.08, 2.7, 1.1, b, [-1, 1.42, 0]), deze(0.08, 2.7, 1.1, b, [1, 1.42, 0]), deze(2.08, 0.08, 1.1, b, [0, 2.78, 0]), deze(2.08, 0.1, 1.1, b, [0, 0.08, 0]));
  const LENT = [0.13, 0.72, 1.22, 1.72, 2.2]; const stiklas = med(0xc4dcdc, { transparent: true, opacity: 0.5 }); LENT.slice(1).forEach(y => P.scene.add(deze(1.92, 0.025, 0.95, stiklas, [0, y - 0.013, 0])));
  const durys = grupe(deze(2.02, 2.72, 0.09, b, [1.01, 1.42, 0]), deze(0.05, 0.6, 0.06, 0x7c8b88, [1.86, 1.55, -0.08])); durys.position.set(1.04, 0, 0.56); durys.rotation.y = -1.02; P.scene.add(durys);
  const lempa = new THREE.PointLight(0xfff6df, 2.4, 4); lempa.position.set(0, 2.6, 0.35); P.scene.add(lempa);
  const formos = { // paprasti produktų modeliukai
    dezute: s => grupe(deze(0.4, 0.13, 0.3, s, [0, 0.07, 0]), deze(0.42, 0.02, 0.32, 0xf7f7f4, [0, 0.01, 0])), dubuo: s => grupe(cilindras(0.17, 0.11, 0.15, 0x6d8f97, [0, 0.08, 0]), cilindras(0.155, 0.155, 0.02, s, [0, 0.155, 0])),
    krūva: s => grupe(...[[0, 0], [0.13, 0.05], [-0.12, 0.06], [0.02, 0.17], [-0.05, -0.12]].map(([x, z]) => rutulys(0.082, s, [x, 0.08, z])), rutulys(0.08, s, [0.01, 0.2, 0.04])), ilgi: s => grupe(...[-0.12, 0, 0.12].map(x => kunas(new THREE.CapsuleGeometry(0.045, 0.32, 6, 12), s, [x, 0.05, 0], [Math.PI / 2, 0, x])), kunas(new THREE.CapsuleGeometry(0.045, 0.32, 6, 12), s, [0.04, 0.13, 0], [Math.PI / 2, 0, 0.15])),
    kepalas: s => { const k = kunas(new THREE.CapsuleGeometry(0.12, 0.2, 8, 18), s, [0, 0.12, 0], [0, 0, Math.PI / 2]); return grupe(k); }, pakelis: s => grupe(deze(0.17, 0.33, 0.17, s, [0, 0.165, 0]), deze(0.175, 0.09, 0.175, 0x3f7fae, [0, 0.2, 0])), galva: s => grupe(kunas(new THREE.IcosahedronGeometry(0.2, 2), med(s, { flatShading: true }), [0, 0.2, 0])),
    kiausiniai: s => grupe(deze(0.44, 0.07, 0.3, 0x9aa39c, [0, 0.035, 0]), ...[-0.15, -0.05, 0.05, 0.15].flatMap(x => [-0.07, 0.07].map(z => rutulys(0.05, s, [x, 0.09, z])))),
  };
  const modeliai = Object.fromEntries(Object.entries(PROD).map(([k, [, , , l, x, sp, f]]) => { const m = formos[f](sp); m.position.set(x * 1.12, LENT[l], 0.08); m.traverse(o => { if (o.material) o.userData.sp = o.material.color.getHex(); }); P.scene.add(m); return [k, m]; }));

  let zm = 2, sand = Object.fromEntries(Object.entries(PROD).map(([k, p]) => [k, { g: p[1], d: p[2] }])), fiks = {}, planas, rez, diena = 0;
  function perskaiciuoti(naujas = true) { if (naujas) planas = planuoti(sand, zm, fiks); rez = eiga(planas, sand, zm); rodyti(); piesti(); }
  function piesti() { for (const k in modeliai) { const l = diena ? rez.dien[diena - 1][k] : sand[k].g, f = sand[k].g ? l / sand[k].g : 0, sug = diena > sand[k].d && f > 0.04; modeliai[k].visible = f > 0.04; modeliai[k].scale.setScalar(Math.cbrt(Math.max(f, 0.05))); modeliai[k].traverse(o => { if (o.material) o.material.color.set(sug ? 0x7b8068 : o.userData.sp); }); } }
  const did = k => PROD[k][0];
  function rodyti() {
    const greit = Object.keys(sand).filter(k => sand[k].d < 7 && sand[k].g > 0), gv = greit.reduce((s, k) => s + sand[k].g, 0), gs = greit.reduce((s, k) => s + rez.sun[k], 0), lieka = greit.filter(k => sand[k].g - rez.sun[k] > sand[k].g * 0.08), pirk = Object.entries(rez.pirkti).sort((a, b) => b[1] - a[1]);
    const juosta = slankiklis('Kaip atrodys šaldytuvas', { min: 0, max: 7, value: diena, rodyti: d => d ? DIENOS[d - 1] + ', vakare' : 'Dabar', onchange: d => { diena = d; piesti(); } });
    pakeisti(skyd, h('div.rodikliai', h('div', h('b', { style: { fontSize: '34px' } }, kg(gs)), h('span', `neišmesta iš ${kg(gv)} greitai gendančio maisto`))),
      juosta,
      h('label.laukas', h('span', 'Kiek žmonių valgo'), (() => { const s = h('select', { onchange: () => { zm = +s.value; fiks = {}; perskaiciuoti(); } }, [1, 2, 3, 4, 5].map(n => h('option', { value: n }, String(n)))); s.value = zm; return s; })()),
      h('h2', 'Savaitės valgiaraštis'), h('table', DIENOS.map((d, i) => h('tr', h('td', { style: { width: '104px', fontWeight: 600 } }, d), h('td', [0, 1].map(k => { const m = i * 2 + k, p = PATIEKALAI[planas[m]]; return h('div', { style: { display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'center' } }, h('span', h('span.pilka.maz', k ? 'Vakarienė ' : 'Pietūs '), h('br'), p[0]), h('button.mygt.tekst', { 'aria-label': `Keisti: ${p[0]}`, style: { color: 'var(--zalia)' }, onclick: () => keisti(m) }, 'Keisti')); }))))),
      lieka.length ? h('div.pran.ispeja', h('b', 'Nespėsi suvalgyti: '), lieka.map(k => `${did(k).toLowerCase()} ${kg(sand[k].g - rez.sun[k])}`).join(', ') + '. Užšaldyk arba atiduok.') : h('p.pran', 'Viskas, kas greitai genda, sunaudojama laiku.'),
      h('h3', 'Reikės nusipirkti'), pirk.length ? h('p', pirk.map(([k, g]) => `${did(k).toLowerCase()} ${kg(Math.ceil(g / 50) * 50)}`).join(', ') + '.') : h('p', 'Nieko, užtenka to, kas yra.'),
      (() => { const s = [...new Set(planas.map(p => PATIEKALAI[p][2]).filter(Boolean))]; return h('p.pilka.maz', `Iš spintelės: aliejus, druska${s.length ? ', ' + s.join(', ') : ''}.`); })(),
      h('details', { open: atverta, ontoggle: e => { atverta = e.target.open; } }, h('summary', { style: { cursor: 'pointer', padding: '10px 0', fontWeight: 640 } }, 'Kas yra šaldytuve'), h('table', h('tr', h('th', 'Produktas'), h('th', 'Gramai'), h('th', 'Tinka dienų')), Object.keys(sand).sort((a, b) => sand[a].d - sand[b].d).map(k => h('tr', h('td', { style: { verticalAlign: 'middle' } }, did(k)), ...[['g', 5000, 50], ['d', 30, 1]].map(([s, mx, st]) => { const i = h('input', { type: 'number', min: 0, max: mx, step: st, value: sand[k][s], 'aria-label': `${did(k)}: ${s === 'g' ? 'gramai' : 'dienos'}`, style: { width: '88px' }, onchange: () => { sand[k][s] = Math.min(mx, Math.max(0, Math.round(+i.value || 0))); fiks = {}; perskaiciuoti(); } }); return h('td', i); }))))),
      h('p.pilka.maz', 'Dienų skaičiai apytiksliai. Prieš gamindamas pažiūrėk ir pauostyk.'));
  }
  let atverta = false;
  function keisti(m) { // kitas geriausias patiekalas toje vietoje
    const t = PATIEKALAI.map((_, i) => { const q = [...planas]; q[m] = i; return [i, eiga(q, sand, zm).balas]; }).sort((a, b) => b[1] - a[1]).map(x => x[0]).filter(i => i !== planas[m]); const bu = bandyta[m] ??= new Set(); bu.add(planas[m]); if (bu.size >= PATIEKALAI.length - 1) bu.clear(); planas = [...planas]; planas[m] = t.find(i => !bu.has(i)) ?? t[0]; const y = skyd.scrollTop; perskaiciuoti(false); skyd.scrollTop = y;
  }
  const bandyta = {};
  perskaiciuoti();
  return () => P.uzdaryti();
}
