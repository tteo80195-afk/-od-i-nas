// Žiedo konfigūratorius. Visi matmenys milimetrais; STL failas taip pat milimetrais.
import { t } from '../../js/kalba.js';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { STLExporter } from 'three/addons/exporters/STLExporter.js';
import { h, pakeisti, pasirinkimas, slankiklis, skaicius, maziauJudesio } from '../../js/ui.js';
import { sukurtiPerziura, kunas, med } from '../../js/scena.js';

const METALAI = { geltonas: ['Geltonas auksas', 0xe2b04a, 13.1], rozinis: ['Rožinis auksas', 0xdc9a7c, 13.1], baltas: ['Baltas auksas', 0xd9dad6, 13.2], sidabras: ['Sidabras', 0xe8ecee, 10.4] };
const PROFILIAI = { pusapvalis: 'Pusapvalis', plokscias: 'Plokščias', apvalus: 'Apvalus', susuktas: 'Susuktas', kaltas: 'Kaltas' };
const FORMOS = { nera: 'Be akmens', apvalus: 'Apvalus', ovalus: 'Ovalus', kvadratinis: 'Kvadratinis' };
const AKMENYS = { skaidrus: ['Skaidrus', 0xe9f6fb], zalias: ['Žalias', 0x0c7a48], melynas: ['Mėlynas', 0x173fa8], raudonas: ['Raudonas', 0xa80f2c], gintaras: ['Gintarinis', 0xc96a08] };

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
// Briaunuotas akmuo: spindulys 1, apatinė smailė žemyn
function akmuo(forma) {
  const kv = forma === 'kvadratinis', n = kv ? 8 : 16, z = (r, y, off) => Array.from({ length: n }, (_, i) => { const a = (i + off) / n * Math.PI * 2 + (kv ? Math.PI / 8 : 0), q = kv ? 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) * 0.86 : 1; return [Math.cos(a) * r * q, y, Math.sin(a) * r * q]; });
  const sl = [z(0.56, 0.34, 0), z(0.82, 0.2, kv ? 0 : 0.5), z(1, 0.03, 0), z(1, -0.03, 0), z(0.55, -0.42, kv ? 0 : 0.5)], t = []; const tr = (...v) => v.forEach(q => t.push(...q));
  for (let i = 0; i < n; i++) { const k = (i + 1) % n; tr([0, 0.34, 0], sl[0][k], sl[0][i]); for (let s = 0; s < sl.length - 1; s++) tr(sl[s][i], sl[s][k], sl[s + 1][i]), tr(sl[s][k], sl[s + 1][k], sl[s + 1][i]); tr(sl[4][i], sl[4][k], [0, -0.82, 0]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(t, 3)); g.computeVertexNormals(); return g;
}

export default function (vieta) {
  const scena = h('div.scena'), skyd = h('div.skyd'); vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [19, 21, 42], taikinys: [0, 1.5, 0], fonas: 0xb9b0c0, fov: 40, min: 18, max: 110, lubos: 2.4 }); P.camera.far = 600; P.camera.near = 1; P.camera.updateProjectionMatrix();
  if (P.camera.aspect < 1.2) P.camera.position.multiplyScalar(1.12);
  P.renderer.toneMapping = THREE.ACESFilmicToneMapping; P.renderer.toneMappingExposure = 1.05;
  const pm = new THREE.PMREMGenerator(P.renderer), aplinka = pm.fromScene(new RoomEnvironment(), 0.03).texture; P.scene.environment = aplinka; pm.dispose();
  P.scene.fog = new THREE.Fog(0xb9b0c0, 90, 210);
  P.saule.position.set(20, 60, 30); P.saule.intensity = 1.2; P.seseliuPlotas(30); P.saule.shadow.radius = 5;
  const gr = kunas(new THREE.CircleGeometry(200, 60), med(0x9a90a4, { roughness: 1, envMapIntensity: 0.45 }), [0, 0, 0], [-Math.PI / 2, 0, 0]); gr.castShadow = false; P.scene.add(gr);
  const ziedas = new THREE.Group(), metGr = new THREE.Group(), akmGr = new THREE.Group(); ziedas.add(metGr, akmGr); P.scene.add(ziedas);
  const metM = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.16 }), akM = new THREE.MeshPhysicalMaterial({ roughness: 0.02, metalness: 0.05, flatShading: true, transparent: true, opacity: 0.94, envMapIntensity: 1.5, clearcoat: 1, side: THREE.DoubleSide });
  const p = { dydis: 54, plotis: 3, storis: 1.8, siaurejimas: 25, profilis: 'pusapvalis', metalas: 'geltonas', forma: 'apvalus', akmDydis: 5.5, akmuo: 'skaidrus', kojeles: 4 };
  const santrauka = h('p.pran', { 'aria-live': 'polite' }), akmensDalis = h('div', { style: { display: 'grid', gap: '14px' } });
  let laukia = false; const keista = () => { if (!laukia) { laukia = true; requestAnimationFrame(() => { laukia = false; kurti(); }); } };

  function kurti() {
    for (const g of [metGr, akmGr]) { g.traverse(o => o.geometry?.dispose()); g.clear(); }
    metM.color.set(METALAI[p.metalas][1]); metM.flatShading = false; akM.color.set(AKMENYS[p.akmuo][1]);
    const det = (gr, g, m) => { const t = new THREE.Mesh(g, m); t.castShadow = true; t.receiveShadow = gr === metGr; gr.add(t); return t; };
    det(metGr, juosta(p), metM); const rv = p.dydis / Math.PI / 2, isor = rv + p.storis;
    if (p.forma !== 'nera') {
      const r = p.akmDydis / 2, sx = p.forma === 'ovalus' ? 0.78 : 1, sz = p.forma === 'ovalus' ? 1.12 : 1, yA = isor + r * 0.82 + 0.35, kst = 0.3 + r * 0.07;
      const a = det(akmGr, akmuo(p.forma), akM); a.scale.set(r * sx, r, r * sz); a.position.y = yA;
      const ziedelis = (k, y, v) => { const g = new THREE.TorusGeometry(r * k, v, 12, 48); g.rotateX(Math.PI / 2); g.scale(sx, 1, sz); g.translate(0, y, 0); det(metGr, g, metM); };
      ziedelis(0.74, yA - r * 0.38, kst * 0.75); ziedelis(0.42, isor + 0.1, kst * 0.95);
      const virs = new THREE.Vector3(), apac = new THREE.Vector3(), kr = new THREE.Vector3();
      for (let i = 0; i < p.kojeles; i++) { // kojelės laiko akmenį ir susisiekia su žiedu
        const an = i / p.kojeles * Math.PI * 2 + Math.PI / p.kojeles, kv = p.forma === 'kvadratinis' ? 1.1 : 1; virs.set(Math.cos(an) * r * sx * kv * 1.03, yA + r * 0.2, Math.sin(an) * r * sz * kv * 1.03); apac.set(Math.cos(an) * r * 0.36, isor - p.storis * 0.45, Math.sin(an) * r * 0.36);
        kr.subVectors(virs, apac); const g = new THREE.CapsuleGeometry(kst, kr.length(), 6, 14); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), kr.clone().normalize())); g.translate((virs.x + apac.x) / 2, (virs.y + apac.y) / 2, (virs.z + apac.z) / 2); det(metGr, g, metM);
      }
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
  function stl(suAkmeniu) { const g = new THREE.Group(); for (const m of [...metGr.children, ...(suAkmeniu ? akmGr.children : [])]) { const c = new THREE.Mesh(m.geometry); c.position.copy(m.position); c.scale.copy(m.scale); g.add(c); } g.rotation.x = Math.PI / 2; g.updateMatrixWorld(true); return new STLExporter().parse(g, { binary: true }); }
  const suAk = h('input', { type: 'checkbox' });
  const aprasas = () => ['ŽIEDO APRAŠYMAS MEISTRUI', '', `Dydis (vidinis apskritimas): ${p.dydis} mm, vidinis skersmuo ${skaicius(p.dydis / Math.PI, 2)} mm`, `Plotis viršuje: ${skaicius(p.plotis, 1)} mm, storis: ${skaicius(p.storis, 1)} mm`, p.profilis !== 'susuktas' && `Siaurėjimas apačioje: ${p.siaurejimas} %`, `Profilis: ${PROFILIAI[p.profilis]}`, `Metalas: ${METALAI[p.metalas][0]}, apie ${skaicius(p.svoris, 1)} g`, p.forma === 'nera' ? 'Be akmens' : `Akmuo: ${FORMOS[p.forma].toLowerCase()}, ${AKMENYS[p.akmuo][0].toLowerCase()}, ${skaicius(p.akmDydis, 1)} mm, ${p.kojeles} kojelės`, '', 'STL matmenys milimetrais. Modelis sudarytas iš persidengiančių dalių, prieš liejimą jas reikia sujungti ir patikrinti.'].filter(Boolean).join('\n');

  const sek = (t, ...v) => h('div', { style: { display: 'grid', gap: '10px' } }, h('h3', t), ...v);
  skyd.append(santrauka,
    sek('Metalas', pasirinkimas(Object.entries(METALAI).map(([k, v]) => [k, v[0]]), p.metalas, v => { p.metalas = v; keista(); }, 'Metalas')),
    sek('Forma', pasirinkimas(Object.entries(PROFILIAI), p.profilis, v => { p.profilis = v; siaur.hidden = v === 'susuktas'; keista(); }, 'Žiedo profilis'),
      slankiklis('Dydis', { min: 44, max: 70, value: p.dydis, onchange: v => { p.dydis = v; keista(); } }),
      slankiklis('Plotis', { min: 1.6, max: 9, step: 0.2, value: p.plotis, rodyti: v => skaicius(v, 1) + ' mm', onchange: v => { p.plotis = v; keista(); } }),
      slankiklis('Storis', { min: 1.2, max: 3, step: 0.1, value: p.storis, rodyti: v => skaicius(v, 1) + ' mm', onchange: v => { p.storis = v; keista(); } })));
  const siaur = slankiklis('Siaurėja link apačios', { min: 0, max: 60, step: 5, value: p.siaurejimas, rodyti: v => v + ' %', onchange: v => { p.siaurejimas = v; keista(); } }); skyd.append(siaur);
  skyd.append(sek('Akmuo', pasirinkimas(Object.entries(FORMOS), p.forma, v => { p.forma = v; akmensValdymas(); keista(); }, 'Akmens forma'), akmensDalis),
    sek('Meistrui', h('div.eile', h('button.mygt.pagr', { onclick: () => siusti(stl(suAk.checked), vard() + '.stl', 'model/stl') }, 'Atsisiųsti STL'), h('button.mygt', { onclick: () => siusti(aprasas().split('\n').map(e => t(e.trim())).join('\r\n'), vard() + '.txt', 'text/plain;charset=utf-8') }, 'Atsisiųsti aprašymą')), h('label.zyma', suAk, 'Įtraukti akmenį į STL'), h('p.pilka.maz', 'Dydis yra vidinis žiedo apskritimas milimetrais. STL tinka peržiūrai ir pavyzdžiui spausdinti; prieš liejimą meistras turi dalis sujungti ir patikrinti.')));
  akmensValdymas(); kurti(); P.camera.lookAt(P.valdymas.target);
  let sukasi = !maziauJudesio; P.renderer.domElement.addEventListener('pointerdown', () => { sukasi = false; });
  P.kadras(dt => { if (sukasi) ziedas.rotation.y += dt * 0.3; });
  return () => { aplinka.dispose(); P.uzdaryti(); };
}
