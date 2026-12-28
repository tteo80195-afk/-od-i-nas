// Žiedo konfigūratorius. Visi matmenys milimetrais; STL failas taip pat milimetrais.
import { t } from '../../js/kalba.js';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { STLExporter } from 'three/addons/exporters/STLExporter.js';
import { h, pakeisti, pasirinkimas, slankiklis, skaicius, maziauJudesio } from '../../js/ui.js';
import { sukurtiPerziura, kunas, med, isvalyti } from '../../js/scena.js';
import { akmensKunas, akmensMedziaga } from './akmuo.js';
import { juostosLaukas, kapsulesLaukas, ziedelioLaukas, apgaubti, uzdaras } from './vientisas.js';
import { brezinys } from './brezinys.js';

const METALAI = { geltonas: ['Geltonas auksas', 0xe2b04a, 13.1], rozinis: ['Rožinis auksas', 0xdc9a7c, 13.1], baltas: ['Baltas auksas', 0xd9dad6, 13.2], sidabras: ['Sidabras', 0xe8ecee, 10.4] };
const PROFILIAI = { pusapvalis: 'Pusapvalis', plokscias: 'Plokščias', apvalus: 'Apvalus', susuktas: 'Susuktas', kaltas: 'Kaltas' };
const FORMOS = { nera: 'Be akmens', apvalus: 'Apvalus', ovalus: 'Ovalus', kvadratinis: 'Kvadratinis' };
const AKMENYS = { skaidrus: ['Skaidrus', 2.4, [0, 0, 0]], zalias: ['Žalias', 1.6, [1.5, 0.12, 0.85]], melynas: ['Mėlynas', 1.77, [1.3, 0.75, 0.06]], raudonas: ['Raudonas', 1.77, [0.08, 1.5, 1.05]], gintaras: ['Gintarinis', 1.55, [0.05, 0.42, 1.5]] }; // pavadinimas, šviesos lūžis, kiek kurios spalvos sugeria
const PAVYZDZIAI = [['Klasikinis', {}], ['Vestuvinis', { plotis: 5, storis: 1.6, siaurejimas: 0, profilis: 'plokscias', metalas: 'baltas', forma: 'nera' }], ['Senovinis', { plotis: 4, storis: 2, siaurejimas: 40, metalas: 'rozinis', forma: 'ovalus', akmDydis: 7, akmuo: 'melynas', kojeles: 6 }], ['Nukaltas', { plotis: 6, storis: 2.2, siaurejimas: 20, profilis: 'kaltas', metalas: 'sidabras', forma: 'kvadratinis', akmDydis: 5, akmuo: 'zalias', pavirsius: 'matinis' }], ['Susuktas', { plotis: 2.4, storis: 2.2, profilis: 'susuktas', forma: 'apvalus', akmDydis: 4, akmuo: 'raudonas' }]];
const PRADZIA = { dydis: 54, plotis: 3, storis: 1.8, siaurejimas: 25, profilis: 'pusapvalis', metalas: 'geltonas', pavirsius: 'blizgus', forma: 'apvalus', akmDydis: 5.5, akmuo: 'skaidrus', kojeles: 4, uzrasas: '' };

// Uždaras žiedas: skerspjūvis vedamas ratu
function juosta(p) {
  const n = 180, m = 32, rv = p.dydis / Math.PI / 2, poz = [], idx = [], sg = (v, e) => Math.sign(v) * Math.abs(v) ** e, sus = p.profilis === 'susuktas', st = sus ? Math.min(p.storis, p.plotis) : p.storis;
  for (let i = 0; i < n; i++) {
    const th = i / n * Math.PI * 2, vir = (1 + Math.sin(th)) / 2, siaur = 1 - p.siaurejimas / 100 * (1 - vir);
    for (let j = 0; j < m; j++) {
      const f = j / m * Math.PI * 2, c = Math.cos(f), s = Math.sin(f); let x, y;
      if (sus) { const a = sg(c, 0.5) * st / 2, b = sg(s, 0.5) * st / 2, k = th * 5; x = a * Math.cos(k) - b * Math.sin(k); y = a * Math.sin(k) + b * Math.cos(k) + st * 0.18; }
      else { const e = p.profilis === 'apvalus' ? 1 : p.profilis === 'pusapvalis' ? (s > 0 ? 0.95 : 0.3) : 0.28, ex = p.profilis === 'pusapvalis' ? 0.8 : e; x = sg(c, ex) * p.plotis * siaur / 2; y = sg(s, e) * st / 2; if (p.profilis === 'kaltas' && s > 0.2) y -= st * 0.13 * (Math.sin(th * 17 + x * 1.9) * Math.sin(th * 11 - x * 2.6) + 1) / 2; }
      const r = rv + st / 2 + y; poz.push(r * Math.cos(th), r * Math.sin(th), x);
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = ((i + 1) % n) * m + j, c = ((i + 1) % n) * m + (j + 1) % m, d = i * m + (j + 1) % m; idx.push(a, b, d, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3)); g.setIndex(idx); if (turis(g) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; g.setIndex(idx); } g.computeVertexNormals(); return g;
}
function turis(g) { const p = g.attributes.position, ix = g.index, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(); let t = 0; for (let i = 0; i < (ix ? ix.count : p.count); i += 3) { const [a, b, c] = [0, 1, 2].map(k => ix ? ix.getX(i + k) : i + k); t += A.fromBufferAttribute(p, a).dot(B.fromBufferAttribute(p, b).cross(C.fromBufferAttribute(p, c))) / 6; } return t; }
export default function (vieta) {
  const scena = h('div.scena'), skyd = h('div.skyd'); vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [15, 33, 33], taikinys: [0, 11, 0], fonas: 0xb9b0c0, fov: 40, min: 18, max: 110, lubos: 2.4 }); P.camera.far = 600; P.camera.near = 1; P.camera.updateProjectionMatrix();
  if (P.camera.aspect < 1.2) P.camera.position.set(16, 35, 35.5);
  P.renderer.toneMapping = THREE.ACESFilmicToneMapping; P.renderer.toneMappingExposure = 1.05;
  const pm = new THREE.PMREMGenerator(P.renderer), aplinka = pm.fromScene(new RoomEnvironment(), 0.03).texture; P.scene.environment = aplinka; pm.dispose();
  P.scene.fog = new THREE.Fog(0xb9b0c0, 90, 210);
  P.saule.position.set(20, 60, 30); P.saule.intensity = 1.2; P.seseliuPlotas(30); P.saule.shadow.radius = 5;
  const gr = kunas(new THREE.CircleGeometry(200, 60), med(0x83798e, { roughness: 1, envMapIntensity: 0.45 }), [0, 0, 0], [-Math.PI / 2, 0, 0]); gr.castShadow = false; P.scene.add(gr);
  const ziedas = new THREE.Group(), metGr = new THREE.Group(), akmGr = new THREE.Group(), uzrGr = new THREE.Group(); ziedas.add(metGr, akmGr, uzrGr); P.scene.add(ziedas);
  const metM = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.16 }), akM = akmensMedziaga(), uzrM = new THREE.MeshStandardMaterial({ transparent: true, color: 0x3a2f22, roughness: 0.8, side: THREE.DoubleSide });
  const p = { ...PRADZIA };
  const santrauka = h('p.pran', { 'aria-live': 'polite' }), akmensDalis = h('div', { style: { display: 'grid', gap: '14px' } });
  let laukia = false, laukai = [], kojos = []; const keista = () => { if (!laukia) { laukia = true; requestAnimationFrame(() => { laukia = false; kurti(); }); } };

  function kurti() {
    laukai = [juostosLaukas(p)]; kojos = []; for (const g of [metGr, akmGr]) { g.traverse(o => o.geometry?.dispose()); g.clear(); }
    metM.color.set(METALAI[p.metalas][1]); metM.envMapIntensity = ['baltas', 'sidabras'].includes(p.metalas) ? 0.78 : 0.95; metM.roughness = p.pavirsius === 'matinis' ? 0.42 : 0.16;
    const det = (gr, g, m) => { const t = new THREE.Mesh(g, m); t.castShadow = true; t.receiveShadow = gr === metGr; gr.add(t); return t; };
    det(metGr, juosta(p), metM); const rv = p.dydis / Math.PI / 2, isor = rv + p.storis;
    if (p.forma !== 'nera') {
      const r = p.akmDydis / 2, sx = p.forma === 'ovalus' ? 0.78 : 1, sz = p.forma === 'ovalus' ? 1.12 : 1, yA = isor + r * 0.82 + 0.35, kst = 0.3 + r * 0.07;
      const km = p.forma === 'kvadratinis' ? 1 / 0.88 : 0.981; const a = det(akmGr, akmensKunas(p.forma, [r * sx * km, r * km, r * sz * km]), akM); a.position.y = yA; akM.paruosti(a, { ior: AKMENYS[p.akmuo][1], sugeria: AKMENYS[p.akmuo][2].map(v => v * 2.2 / p.akmDydis) });
      const ziedelis = (k, y, v) => { const g = new THREE.TorusGeometry(r * k, v, 12, 48); g.rotateX(Math.PI / 2); g.scale(sx, 1, sz); g.translate(0, y, 0); det(metGr, g, metM); laukai.push(ziedelioLaukas(r * k, v, y, sx, sz)); };
      ziedelis(0.74, yA - r * 0.38, kst * 0.75); ziedelis(0.42, isor + 0.1, kst * 0.95);
      const virs = new THREE.Vector3(), apac = new THREE.Vector3(), kr = new THREE.Vector3();
      for (let i = 0; i < p.kojeles; i++) { // kojelės laiko akmenį ir susisiekia su žiedu
        const an = i / p.kojeles * Math.PI * 2 + Math.PI / p.kojeles, kv = p.forma === 'kvadratinis' ? 1.24 : 1; virs.set(Math.cos(an) * r * sx * kv * 1.03, yA + r * 0.2, Math.sin(an) * r * sz * kv * 1.03); apac.set(Math.cos(an) * r * 0.36, isor - p.storis * 0.45, Math.sin(an) * r * 0.36);
        kojos.push({ a: apac.clone(), b: virs.clone(), r: kst }); laukai.push(kapsulesLaukas(apac, virs, kst)); kr.subVectors(virs, apac); const g = new THREE.CapsuleGeometry(kst, kr.length(), 6, 14); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), kr.clone().normalize())); g.translate((virs.x + apac.x) / 2, (virs.y + apac.y) / 2, (virs.z + apac.z) / 2); det(metGr, g, metM);
      }
    }
    isvalyti(uzrGr); uzrGr.clear(); if (p.uzrasas && p.profilis !== 'susuktas') { // graviūra vidinėje pusėje, tik vaizdui
      const c = document.createElement('canvas'), q = c.getContext('2d'), sr = 'italic 500 96px Georgia, serif'; q.font = sr; c.width = Math.ceil(q.measureText(p.uzrasas).width) + 40; c.height = 128; q.font = sr; q.fillStyle = '#fff'; q.textBaseline = 'middle'; q.textAlign = 'center'; q.fillText(p.uzrasas, c.width / 2, 68);
      const tx = new THREE.CanvasTexture(c); tx.anisotropy = 8; tx.wrapT = THREE.RepeatWrapping; tx.repeat.y = -1; const au = Math.min(1.9, p.plotis * (1 - p.siaurejimas / 100) * 0.72), kamp = Math.min(5, au * c.width / 128 / (rv - 0.03)), m = uzrM.clone(); m.map = tx; const g = new THREE.CylinderGeometry(rv - 0.03, rv - 0.03, au, 64, 1, true, -kamp / 2, kamp); g.rotateX(Math.PI / 2); uzrGr.add(new THREE.Mesh(g, m));
    }
    ziedas.position.y = isor + (p.profilis === 'susuktas' ? p.storis * 0.4 : 0); P.valdymas.target.y = isor * 1.05 + (p.forma === 'nera' ? 0 : p.akmDydis * 0.4);
    const mm3 = metGr.children.reduce((s, m) => s + Math.abs(turis(m.geometry)), 0), sv = mm3 / 1000 * METALAI[p.metalas][2];
    santrauka.textContent = `Vidinis skersmuo ${skaicius(rv * 2, 1)} mm. Metalo maždaug ${skaicius(sv, 1)} g.`; p.svoris = sv;
  }
  function akmensValdymas() {
    pakeisti(akmensDalis, p.forma !== 'nera' && [slankiklis('Akmens dydis', { min: 3, max: 9, step: 0.5, value: p.akmDydis, rodyti: v => skaicius(v, 1) + ' mm', onchange: v => { p.akmDydis = v; keista(); } }), pasirinkimas(Object.entries(AKMENYS).map(([k, v]) => [k, v[0]]), p.akmuo, v => { p.akmuo = v; keista(); }, 'Akmens spalva'), pasirinkimas([[4, '4 kojelės'], [6, '6 kojelės']], p.kojeles, v => { p.kojeles = v; keista(); }, 'Kojelių skaičius')]);
  }
  const siusti = (d, v, t) => { const u = URL.createObjectURL(new Blob([d], { type: t })); h('a', { href: u, download: v }).click(); setTimeout(() => URL.revokeObjectURL(u), 3000); };
  const vard = () => `ziedas-${p.dydis}-${p.profilis}`;
  function vientisas() { const rv = p.dydis / Math.PI / 2, R = rv + p.storis * 1.5 + 0.5, y1 = p.forma === 'nera' ? R : rv + p.storis + p.akmDydis * 1.1 + 1.6, z1 = Math.max(p.plotis / 2, p.storis, p.forma === 'nera' ? 0 : p.akmDydis * 0.75) + 1.1; return apgaubti(laukai, [[-R, -R, -z1], [R, y1, z1]], 0.13); }
  function stl(suAkmeniu) { const g = new THREE.Group(); g.add(new THREE.Mesh(vientisas())); if (suAkmeniu) for (const m of akmGr.children) { const c = new THREE.Mesh(m.geometry); c.position.copy(m.position); g.add(c); } g.rotation.x = Math.PI / 2; g.updateMatrixWorld(true); const d = new STLExporter().parse(g, { binary: true }); g.children[0].geometry.dispose(); return d; }
  const suAk = h('input', { type: 'checkbox' });
  const duomenys = () => [[`Dydis (vidinis apskritimas): ${p.dydis} mm, vidinis skersmuo ${skaicius(p.dydis / Math.PI, 2)} mm`], [`Plotis viršuje: ${skaicius(p.plotis, 1)} mm, storis: ${skaicius(p.storis, 1)} mm`], p.profilis !== 'susuktas' && [`Siaurėjimas apačioje: ${p.siaurejimas} %`], [`Profilis: ${PROFILIAI[p.profilis]}`], [`Metalas: ${METALAI[p.metalas][0]}, apie ${skaicius(p.svoris, 1)} g`], [`Paviršius: ${p.pavirsius}`], p.forma === 'nera' ? ['Be akmens'] : [`Akmuo: ${FORMOS[p.forma].toLowerCase()}, ${AKMENYS[p.akmuo][0].toLowerCase()}, ${skaicius(p.akmDydis, 1)} mm, ${p.kojeles} kojelės`], p.uzrasas && p.profilis !== 'susuktas' && ['Užrašas viduje:', p.uzrasas]].filter(Boolean).map(([e, u]) => t(e) + (u ? ' ' + u : ''));
  const aprasas = () => [t('ŽIEDO APRAŠYMAS MEISTRUI'), '', ...duomenys(), '', t('STL matmenys milimetrais. Metalas yra vienas uždaras kūnas, prieš liejimą jį patikrink.')].join('\r\n');
  const lapas = () => { const m = akmGr.children[0], q = m?.geometry.attributes.position; return brezinys(p, { akmuo: m && Array.from({ length: q.count }, (_, i) => [q.getX(i), q.getY(i) + m.position.y, q.getZ(i)]), kojeles: kojos, eilutes: duomenys() }); };

  const sek = (t, ...v) => h('div', { style: { display: 'grid', gap: '10px' } }, h('h3', t), ...v);
  function valdikliai() {
  const uzr = h('input', { type: 'text', maxLength: 24, value: p.uzrasas, oninput: () => { p.uzrasas = uzr.value.trim(); keista(); } });
  pakeisti(skyd, santrauka,
    sek('Pradėk nuo pavyzdžio', h('div.eile', PAVYZDZIAI.map(([v, q]) => h('button.mygt', { onclick: () => { Object.assign(p, PRADZIA, { dydis: p.dydis, uzrasas: p.uzrasas }, q); const y = skyd.scrollTop; valdikliai(); skyd.scrollTop = y; keista(); } }, v)))),
    sek('Metalas', pasirinkimas(Object.entries(METALAI).map(([k, v]) => [k, v[0]]), p.metalas, v => { p.metalas = v; keista(); }, 'Metalas'), pasirinkimas([['blizgus', 'Blizgus'], ['matinis', 'Matinis']], p.pavirsius, v => { p.pavirsius = v; keista(); }, 'Paviršius')),
    sek('Forma', pasirinkimas(Object.entries(PROFILIAI), p.profilis, v => { p.profilis = v; siaur.hidden = uzrL.hidden = v === 'susuktas'; keista(); }, 'Žiedo profilis'),
      slankiklis('Dydis', { min: 44, max: 70, value: p.dydis, onchange: v => { p.dydis = v; keista(); } }),
      slankiklis('Plotis', { min: 1.6, max: 9, step: 0.2, value: p.plotis, rodyti: v => skaicius(v, 1) + ' mm', onchange: v => { p.plotis = v; keista(); } }),
      slankiklis('Storis', { min: 1.2, max: 3, step: 0.1, value: p.storis, rodyti: v => skaicius(v, 1) + ' mm', onchange: v => { p.storis = v; keista(); } })));
  const uzrL = h('label.laukas', h('span', 'Užrašas žiedo viduje'), uzr);
  const siaur = slankiklis('Siaurėja link apačios', { min: 0, max: 60, step: 5, value: p.siaurejimas, rodyti: v => v + ' %', onchange: v => { p.siaurejimas = v; keista(); } }); siaur.hidden = uzrL.hidden = p.profilis === 'susuktas'; skyd.append(siaur);
  skyd.append(sek('Akmuo', pasirinkimas(Object.entries(FORMOS), p.forma, v => { p.forma = v; akmensValdymas(); keista(); }, 'Akmens forma'), akmensDalis),
    uzrL,
    sek('Meistrui', h('div.eile', h('button.mygt.pagr', { onclick: e => { const m = e.currentTarget; m.disabled = true; m.textContent = 'Ruošiu…'; setTimeout(() => { try { siusti(stl(suAk.checked), vard() + '.stl', 'model/stl'); } finally { m.disabled = false; m.textContent = 'Atsisiųsti STL'; } }, 60); } }, 'Atsisiųsti STL'), h('button.mygt', { onclick: () => siusti(lapas(), vard() + '.svg', 'image/svg+xml') }, 'Atsisiųsti brėžinį'), h('button.mygt', { onclick: () => siusti(aprasas(), vard() + '.txt', 'text/plain;charset=utf-8') }, 'Atsisiųsti aprašymą')), h('label.zyma', suAk, 'Įtraukti akmenį į STL'), h('p.pilka.maz', 'Dydis yra vidinis žiedo apskritimas milimetrais. STL metalas yra vienas uždaras kūnas. Prieš liejimą meistras turi jį patikrinti. Užrašas į STL neįeina.')));
  akmensValdymas(); }
  valdikliai(); kurti(); P.camera.lookAt(P.valdymas.target);
  vieta.testas = { P, p, ziedas, vientisas, uzdaras, turis, kurti: q => { Object.assign(p, q); kurti(); }, metGr, stabdyk() { sukasi = false; } };
  let sukasi = !maziauJudesio; P.renderer.domElement.addEventListener('pointerdown', () => { sukasi = false; });
  P.kadras(dt => { if (sukasi) ziedas.rotation.y += dt * 0.3; });
  return () => { aplinka.dispose(); P.uzdaryti(); };
}
