// Žiedo konfigūratorius. Visi matmenys milimetrais; STL failas taip pat milimetrais.
import { t } from '../../js/kalba.js';
import * as THREE from 'three';
import { STLExporter } from 'three/addons/exporters/STLExporter.js';
import { h, pakeisti, pasirinkimas, slankiklis, skaicius, maziauJudesio, issaugotiFaila } from '../../js/ui.js';
import { sukurtiPerziura, kunas, med, isvalyti } from '../../js/scena.js';
import { rodytiLapa } from '../../js/lapas.js';
import { akmensKunas, akmensMedziaga } from './akmuo.js';
import { APVADAI, matmenys, kojeliuVietos, kojeliuKiekis, kontura } from './formos.js';
import { juostosLaukas, kapsulesLaukas, apvadoLaukas, apgaubti, patikra } from './vientisas.js';
import { paruostiSrifta, uzrasoVieta, israizyti, raidziuTekstura } from './graviura.js';
import { meistroLapas } from './lapas.js';

const METALAI = { geltonas: ['Geltonas auksas', 0xe2b04a, 13.1], rozinis: ['Rožinis auksas', 0xdc9a7c, 13.1], baltas: ['Baltas auksas', 0xd9dad6, 13.2], sidabras: ['Sidabras', 0xe8ecee, 10.4] };
const PROFILIAI = { pusapvalis: 'Pusapvalis', plokscias: 'Plokščias', apvalus: 'Apvalus', susuktas: 'Susuktas', kaltas: 'Kaltas' };
const FORMOS = { nera: 'Be akmens', apvalus: 'Apvalus', ovalus: 'Ovalus', princese: 'Princesė', smaragdinis: 'Smaragdinis', kriause: 'Kriaušė', markize: 'Markizė' };
const AKMENYS = { skaidrus: ['Skaidrus', 2.4, [0, 0, 0]], zalias: ['Žalias', 1.6, [1.5, 0.12, 0.85]], melynas: ['Mėlynas', 1.77, [1.3, 0.75, 0.06]], raudonas: ['Raudonas', 1.77, [0.08, 1.5, 1.05]], gintaras: ['Gintarinis', 1.55, [0.05, 0.42, 1.5]] }; // pavadinimas, šviesos lūžis, kiek kurios spalvos sugeria
const PAVYZDZIAI = [['Klasikinis', {}], ['Vestuvinis', { plotis: 5, storis: 1.6, siaurejimas: 0, profilis: 'plokscias', metalas: 'baltas', forma: 'nera' }], ['Senovinis', { plotis: 4, storis: 2, siaurejimas: 40, metalas: 'rozinis', forma: 'ovalus', akmDydis: 7, akmuo: 'melynas', kojeles: 6 }], ['Nukaltas', { plotis: 6, storis: 2.2, siaurejimas: 20, profilis: 'kaltas', metalas: 'sidabras', forma: 'princese', akmDydis: 5, akmuo: 'zalias', pavirsius: 'matinis' }], ['Susuktas', { plotis: 2.4, storis: 2.2, profilis: 'susuktas', forma: 'apvalus', akmDydis: 4, akmuo: 'raudonas' }]];
const PRADZIA = { dydis: 54, plotis: 3, storis: 1.8, siaurejimas: 25, profilis: 'pusapvalis', metalas: 'geltonas', pavirsius: 'blizgus', forma: 'apvalus', akmDydis: 5.5, akmuo: 'skaidrus', kojeles: 4, uzrasas: '', vieta: 'vidus' };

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
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = ((i + 1) % n) * m + j, c = ((i + 1) % n) * m + (j + 1) % m, d = i * m + (j + 1) % m; idx.push(a, d, b, b, d, c); }
  const g = geom(poz, idx); g.computeVertexNormals(); const T = { P: poz, I: idx, N: Array.from(g.attributes.normal.array) }; g.dispose(); return T;
}
const geom = (P, I, N, U) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); if (U) g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g; };
function turis(g) { const p = g.attributes.position, ix = g.index, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(); let t = 0; for (let i = 0; i < (ix ? ix.count : p.count); i += 3) { const [a, b, c] = [0, 1, 2].map(k => ix ? ix.getX(i + k) : i + k); t += A.fromBufferAttribute(p, a).dot(B.fromBufferAttribute(p, b).cross(C.fromBufferAttribute(p, c))) / 6; } return t; }
// Vamzdelis aplink apvadą: kampuose skerspjūvis pasukamas per pusę kampo
function vamzdis(tsk, r, y) {
  const n = tsk.length, m = 10, P = [], I = []; tsk.forEach(([x, z], i) => { const [px, pz] = tsk[(i + n - 1) % n], [sx, sz] = tsk[(i + 1) % n], a = Math.hypot(x - px, z - pz), b = Math.hypot(sx - x, sz - z), n1 = [(z - pz) / a, (px - x) / a], nx = n1[0] + (sz - z) / b, nz = n1[1] + (x - sx) / b, il = nx * n1[0] + nz * n1[1];
    for (let j = 0; j < m; j++) { const f = j / m * Math.PI * 2, c = Math.cos(f) * r / il; P.push(x + nx * c, y + Math.sin(f) * r, z + nz * c); } });
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * m + j, b = (i + 1) % n * m + j, c = (i + 1) % n * m + (j + 1) % m, d = i * m + (j + 1) % m; I.push(a, d, b, b, d, c); }
  const g = geom(P, I); g.computeVertexNormals(); return g;
}
// Laikiklis: kojelės (kapsulės), apatinis žiedelis ir apvadas po akmeniu
function laikiklis(p, r, yA, isor) {
  const v = 0.24 + r * 0.05, [mx, mz] = matmenys(p.forma, 1), V = (x, y, z) => new THREE.Vector3(x, y, z), ri = z => Math.max(-p.plotis * 0.34, Math.min(p.plotis * 0.34, z)), kojos = [], ap = APVADAI[p.forma];
  for (const k of kojeliuVietos(p.forma, p.kojeles)) {
    const x = k.x * r + k.nx * v * 0.55, z = k.z * r + k.nz * v * 0.55, virs = V(x, yA + r * 0.06, z), pag = V(k.x * r * 0.36, isor - p.storis * 0.45, ri(k.z * r * 0.36));
    kojos.push({ a: pag, b: virs, r: v, il: (yA + r * 0.06 - isor + 0.15) / (virs.y - pag.y) }, { a: virs, b: V(x - k.nx * (r * 0.13 + v * 0.7), yA + r * 0.16 + v * 0.35, z - k.nz * (r * 0.13 + v * 0.7)), r: v * 0.8, il: 1 });
    if (k.v) { const i = ap.findIndex(q => Math.hypot(q[0] - k.x, q[1] - k.z) < 1e-6), n = ap.length; for (const s of [1, -1]) { let j = i, liko = 0.34, [cx, cz] = ap[i]; while (liko > 1e-6) { j = (j + s + n) % n; const [tx, tz] = ap[j], l = Math.hypot(tx - cx, tz - cz), d = Math.min(1, liko / l); cx += (tx - cx) * d; cz += (tz - cz) * d; liko -= l * d; } kojos.push({ a: virs, b: V(cx * r + k.nx * v * 0.45, yA - r * 0.02, cz * r + k.nz * v * 0.45), r: v * 0.8, il: 1, v: 1 }); } }
  }
  const lankas = v * 0.75, m = 0.74; return { kojos, apvadas: { tsk: ap.map(([x, z]) => [x * r * m, z * r * m]), r: lankas, y: yA - r * 0.38 }, pagrindas: { R: 1, sx: r * 0.42 * mx, sz: Math.max(Math.min(r * 0.42 * mz, p.plotis * 0.5), 0.3), r: v * 0.95, y: isor + 0.1 } };
}
// Šviesos aplink žiedą: pritemdyta studija su dideliais minkštais šviestuvais, kad metale matytųsi ir ryškūs, ir tamsūs atspindžiai
function studija(renderer) {
  const S = new THREE.Scene(), sviest = [[[0.1, 1, 0.25], 0.55, 0.3, 3.6], [[-0.95, 0.45, 0.35], 0.18, 0.75, 3.4], [[0.9, 0.3, 0.55], 0.11, 0.7, 3.2], [[0.15, 0.12, 1], 0.34, 0.08, 1.5], [[0.25, 0.35, -1], 0.5, 0.14, 2.2], [[-0.55, -0.25, 0.8], 0.16, 0.3, 0.6], [[0.6, -0.5, -0.5], 0.3, 0.2, 0.5]];
  S.add(new THREE.Mesh(new THREE.SphereGeometry(30, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `varying vec3 v;
    float dez(vec3 d, vec3 c, vec2 p){ vec3 x = normalize(cross(vec3(0.0, 1.0, 0.001), c)), y = cross(c, x); if (dot(d, c) < 0.0) return 0.0; vec2 q = abs(vec2(dot(d, x), dot(d, y))) - p; return (1.0 - smoothstep(-0.05, 0.05, q.x)) * (1.0 - smoothstep(-0.05, 0.05, q.y)); }
    void main(){ vec3 d = normalize(v); float a = d.y, g = atan(d.z, d.x); vec3 c = mix(vec3(0.13, 0.11, 0.13), vec3(0.30, 0.31, 0.35), smoothstep(-0.7, 0.9, a)); c *= 0.6 + 0.4 * sin(g * 3.0 + 1.2 + a * 2.0); c *= 1.0 - 0.75 * smoothstep(0.13, 0.0, abs(a + 0.03)); c = mix(c, vec3(0.20, 0.18, 0.22), smoothstep(-0.25, -0.75, a));
      ${sviest.map(([k, w, h, s]) => `c = mix(c, vec3(${s.toFixed(1)}), dez(d, normalize(vec3(${k.map(x => x.toFixed(2)).join()})), vec2(${w.toFixed(2)}, ${h.toFixed(2)})));`).join('\n')} gl_FragColor = vec4(c, 1.0); }` })));
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(S, 0).texture; pm.dispose(); isvalyti(S); return t;
}
export default function (vieta) {
  const scena = h('div.scena'), skyd = h('div.skyd'); vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [15, 33, 33], taikinys: [0, 11, 0], fonas: 0x8b8791, fov: 40, min: 9, max: 110, lubos: 2.4, ramus: true }); P.camera.far = 600; P.camera.near = 1; P.camera.updateProjectionMatrix();
  P.renderer.toneMapping = THREE.ACESFilmicToneMapping; P.renderer.toneMappingExposure = 1.05;
  const aplinka = studija(P.renderer); P.scene.environment = aplinka;
  P.scene.fog = new THREE.Fog(0x8b8791, 90, 210);
  P.saule.position.set(20, 60, 30); P.saule.intensity = 1.2; P.seseliuPlotas(30); P.saule.shadow.radius = 5;
  const gr = kunas(new THREE.CircleGeometry(200, 60), med(0x4f4a55, { roughness: 1, envMapIntensity: 0.45 }), [0, 0, 0], [-Math.PI / 2, 0, 0]); gr.castShadow = false; P.scene.add(gr);
  const ziedas = new THREE.Group(), metGr = new THREE.Group(), akmGr = new THREE.Group(); ziedas.add(metGr, akmGr); P.scene.add(ziedas);
  const metM = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.16 }), juoM = metM.clone(), akM = akmensMedziaga(), uzrU = { value: new THREE.Vector4() };
  juoM.map = new THREE.Texture(); juoM.onBeforeCompile = s => { // raidžių sienelių nuolydis skaičiuojamas iš paveikslėlio kiekviename vaizdo taške
    s.uniforms.uzrU = uzrU; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRat, vAsis;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRat = normalMatrix * vec3(-position.y, position.x, 0.0) / length(position.xy); vAsis = normalMatrix * vec3(0.0, 0.0, 1.0);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRat, vAsis; uniform vec4 uzrU;').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.6, clamp((1.0 - texture2D(map, vMapUv).r) * 3.0, 0.0, 1.0));').replace('#include <normal_fragment_maps>', '{ vec2 a = vec2(uzrU.z, 0.0), b = vec2(0.0, uzrU.w); normal = normalize(normal - uzrU.x * (texture2D(map, vMapUv + a).r - texture2D(map, vMapUv - a).r) * normalize(vRat) - uzrU.y * (texture2D(map, vMapUv + b).r - texture2D(map, vMapUv - b).r) * normalize(vAsis)); }');
  }; 
  const p = { ...PRADZIA };
  const santrauka = h('p.pran', { 'aria-live': 'polite' }), akmensDalis = h('div', { style: { display: 'grid', gap: '14px' } }), uzrPast = h('p.pilka.maz', { 'aria-live': 'polite' });
  let laukia = false, laukai = [], laik = null, uzr = null, tikslas = null, prieUzraso = false, uzdaryta = false, raidesVeliau = 0; // tempiant slankiklį raidės įspaudžiamos tik sustojus
  const keista = (v = 'visas') => { if (!laukia) { laukia = true; requestAnimationFrame(() => { laukia = false; if (uzdaryta) return; clearTimeout(raidesVeliau); const greitai = v === 'visas' && uzrasoVieta(p); kurti(greitai); if (greitai) raidesVeliau = setTimeout(() => { if (!uzdaryta) kurti(); }, 250); if (v === 'uzrasas') ziuretiUzrasa(); else if (prieUzraso) ziuretiVisa(); }); } };

  function kurti(beRaidziu) {
    for (const g of [metGr, akmGr]) { g.traverse(o => o.geometry?.dispose()); g.clear(); }
    for (const m of [metM, juoM]) { m.color.set(METALAI[p.metalas][1]); m.envMapIntensity = ['baltas', 'sidabras'].includes(p.metalas) ? 0.82 : 1.35; m.roughness = p.pavirsius === 'matinis' ? 0.42 : 0.13; }
    const det = (gr, g, m) => { const t = new THREE.Mesh(g, m); t.castShadow = true; t.receiveShadow = gr === metGr; gr.add(t); return t; }, rv = p.dydis / Math.PI / 2, isor = rv + p.storis, Rm = rv + p.storis * (p.profilis === 'susuktas' ? 1.32 : 1.02) + 0.05, zm = p.profilis === 'susuktas' ? p.storis : p.plotis / 2 + 0.05;
    uzr = uzrasoVieta(p); const T = juosta(p); juoM.map?.dispose(); juoM.map = null; const raid = uzr && !beRaidziu; if (raid) { israizyti(T, uzr, Math.max(0.04, uzr.m * 3)); const { a, w, h } = raidziuTekstura(uzr), t = new THREE.DataTexture(a, w, h); Object.assign(t, { magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true }); juoM.map = t; uzrU.value.set(uzr.gylis / 0.6 / uzr.m / 2 * uzr.zen, uzr.gylis / 0.6 / uzr.m / 2 * uzr.zv, 1 / w, 1 / h); } const gj = geom(T.P, T.I, T.N, T.U); if (raid) { gj.addGroup(0, T.riba, 0); gj.addGroup(T.riba, T.I.length - T.riba, 1); } det(metGr, gj, raid ? [juoM, metM] : metM); laukai = [[juostosLaukas(p), [-Rm, -Rm, -zm], [Rm, Rm, zm]]]; laik = null; let mm3 = turis(metGr.children[0].geometry), virsus = isor;
    if (p.forma !== 'nera') {
      const r = p.akmDydis / 2, apv = p.forma === 'apvalus' || p.forma === 'ovalus', [mx, mz] = matmenys(p.forma, 1), g = akmensKunas(p.forma, apv ? [r * 0.981 * mx, r * 0.981, r * 0.981 * mz] : [r, r, r]); g.computeBoundingBox(); const yA = isor + 0.3 - g.boundingBox.min.y, a = det(akmGr, g, akM); virsus = yA + g.boundingBox.max.y;
      a.position.y = yA; akM.paruosti(a, { ior: AKMENYS[p.akmuo][1], sugeria: AKMENYS[p.akmuo][2].map(v => v * 2.2 / p.akmDydis) });
      laik = laikiklis(p, r, yA, isor); const { apvadas: A, pagrindas: B } = laik; mm3 += turis(det(metGr, vamzdis(A.tsk, A.r, A.y), metM).geometry); const b = new THREE.TorusGeometry(1, B.r, 12, 48); b.rotateX(Math.PI / 2); { const q = b.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), d = Math.hypot(x, z), e = d - 1; q.setXYZ(i, x / d * (B.sx + e), y + B.y, z / d * (B.sz + e)); } b.computeVertexNormals(); } det(metGr, b, metM); mm3 += turis(b) * 0.55;
      const Am = A.tsk.reduce((s, [x, z]) => [Math.max(s[0], Math.abs(x)), Math.max(s[1], Math.abs(z))], [0, 0]); laukai.push([apvadoLaukas(A.tsk, A.r, A.y), [-Am[0] - A.r, A.y - A.r, -Am[1] - A.r], [Am[0] + A.r, A.y + A.r, Am[1] + A.r]]);
      { const s = 48, tsk = Array.from({ length: s }, (_, i) => [Math.cos(i / s * 2 * Math.PI) * B.sx, Math.sin(i / s * 2 * Math.PI) * B.sz]); laukai.push([apvadoLaukas(tsk, B.r, B.y), [-B.sx - B.r, B.y - B.r, -B.sz - B.r], [B.sx + B.r, B.y + B.r, B.sz + B.r]]); }
      const kr = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
      for (const k of laik.kojos) { // kojelės laiko akmenį ir susisiekia su žiedu
        kr.subVectors(k.b, k.a); const c = new THREE.CapsuleGeometry(k.r, kr.length(), 5, 12); mm3 += Math.PI * k.r * k.r * kr.length() * k.il; c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, kr.clone().normalize())); c.translate((k.a.x + k.b.x) / 2, (k.a.y + k.b.y) / 2, (k.a.z + k.b.z) / 2); det(metGr, c, metM);
        const s = ['x', 'y', 'z']; laukai.push([kapsulesLaukas(k.a, k.b, k.r), s.map(q => Math.min(k.a[q], k.b[q]) - k.r), s.map(q => Math.max(k.a[q], k.b[q]) + k.r)]);
      }
    }
    ziedas.position.y = Rm - 0.05; const sv = mm3 / 1000 * METALAI[p.metalas][2]; Object.assign(p, { svoris: sv, virsus });
    P.valdymas.target.y = prieUzraso ? P.valdymas.target.y : aukstis(); santrauka.textContent = `Vidinis skersmuo ${skaicius(rv * 2, 1)} mm. Metalo maždaug ${skaicius(sv, 1)} g.`;
    uzrPast.textContent = uzr ? (uzr.aukstis < 0.9 ? `Raidės tik ${skaicius(uzr.aukstis, 1)} mm aukščio. Paplatink žiedą arba sutrumpink užrašą.` : `Raidės ${skaicius(uzr.aukstis, 1)} mm aukščio, įspaustos ${skaicius(uzr.gylis, 1)} mm gyliu.`) : ''; P.atnaujinti();
  }
  // Kamera: visas žiedas arba užrašas iš arti
  const aukstis = () => (p.dydis / Math.PI / 2 + p.storis) * 1.05 + (p.forma === 'nera' ? 0 : p.akmDydis * 0.4), V = (x, y, z) => new THREE.Vector3(x, y, z);
  function eiti(vieta, taikinys, posukis) { sukasi = false; tikslas = { v: vieta, t: taikinys, p: posukis }; if (maziauJudesio) judeti(1); P.atnaujinti(); }
  function judeti(k) { const { v, t, p: q } = tikslas; P.camera.position.lerp(v, k); P.valdymas.target.lerp(t, k); if (q != null) { const d = Math.atan2(Math.sin(q - ziedas.rotation.y), Math.cos(q - ziedas.rotation.y)); ziedas.rotation.y += d * k; } P.atnaujinti(); if (k === 1 || P.camera.position.distanceTo(v) < 0.05) tikslas = null; }
  const pradineVieta = () => P.camera.aspect < 1.2 ? V(16, 24.5 + aukstis(), 35.5) : V(15, 22 + aukstis(), 33);
  function ziuretiVisa() { prieUzraso = false; eiti(pradineVieta(), V(0, aukstis(), 0)); }
  function ziuretiUzrasa() {
    if (!uzr) { if (prieUzraso) ziuretiVisa(); return; } prieUzraso = true; const c = uzr.cent, r = uzr.r, styga = 2 * r * Math.sin(Math.min(Math.PI, uzr.kampas) / 2), sonas = uzr.isor && p.forma !== 'nera', a = P.camera.aspect, d = Math.max(13, (sonas ? styga * 1.7 : styga * 1.75 / Math.min(a, 1.5)) + 4);
    const t = V(Math.cos(c) * r * 0.9, ziedas.position.y + Math.sin(c) * r * 0.9, 0), k = (sonas ? V(1, 0.22, 0.42) : uzr.isor ? V(0, 1, 0.85) : V(0, 1.2, 0.95)).normalize(); eiti(t.clone().addScaledVector(k, d), t, 0);
  }
  function akmensValdymas() {
    akZyma.hidden = p.forma === 'nera'; const kiek = kojeliuKiekis[p.forma], mm = v => matmenys(p.forma, v).map(x => skaicius(x, 1)).join(' × ') + ' mm';
    pakeisti(akmensDalis, p.forma !== 'nera' && [slankiklis('Akmens dydis', { min: 3, max: 9, step: 0.5, value: p.akmDydis, rodyti: v => p.forma === 'apvalus' ? skaicius(v, 1) + ' mm' : mm(v), onchange: v => { p.akmDydis = v; keista(); } }), pasirinkimas(Object.entries(AKMENYS).map(([k, v]) => [k, v[0]]), p.akmuo, v => { p.akmuo = v; keista(); }, 'Akmens spalva'), kiek.length > 1 && pasirinkimas([[4, '4 kojelės'], [6, '6 kojelės']], p.kojeles, v => { p.kojeles = v; keista(); }, 'Kojelių skaičius')]);
  }
  const vard = () => `ziedas-${p.dydis}-${p.profilis}`;
  function vientisas() { // jei tinklelis kur nors nepavyksta, bandomas kitas žingsnis
    for (const z of [0.12, 0.105, 0.135, 0.09]) { const T = apgaubti(laukai, z); if (uzr) israizyti(T, uzr, Math.max(0.028, uzr.m * 2.2)); const b = patikra(T); if (b.gerai) return { T, b }; } return null;
  }
  function stl(suAkmeniu) { const V = vientisas(); if (!V) return null; const g = new THREE.Group(), k = geom(V.T.P, V.T.I); g.add(new THREE.Mesh(k)); if (suAkmeniu) for (const m of akmGr.children) { const c = new THREE.Mesh(m.geometry); c.position.copy(m.position); g.add(c); } g.rotation.x = Math.PI / 2; g.updateMatrixWorld(true); const d = new STLExporter().parse(g, { binary: true }); k.dispose(); return { d, b: V.b }; }
  const stlPast = h('p.pilka.maz', { 'aria-live': 'polite' });
  function atsisiusti(e) { const m = e.currentTarget; m.disabled = true; m.textContent = 'Ruošiu…'; stlPast.textContent = ''; setTimeout(() => { try { const s = stl(suAk.checked); if (s) { issaugotiFaila(vard() + '.stl', s.d, 'model/stl'); stlPast.textContent = `Patikrinta: metalas – vienas uždaras kūnas, ${skaicius(s.b.turis)} mm³.`; } else stlPast.textContent = 'Šio žiedo vientiso kūno padaryti nepavyko. Truputį pakeisk storį arba akmens dydį.'; } finally { m.disabled = false; m.textContent = 'Atsisiųsti STL'; } }, 60); }
  const suAk = h('input', { type: 'checkbox' }), akZyma = h('label.zyma', suAk, 'Įtraukti akmenį į STL');
  const lapas = () => { const m = akmGr.children[0], q = m?.geometry.attributes.position; return meistroLapas(p, { uzr, laik, failas: vard(), akmuo: m && Array.from({ length: q.count }, (_, i) => [q.getX(i), q.getY(i) + m.position.y, q.getZ(i)]), briaunos: m?.geometry }); };

  const sek = (t, ...v) => h('div', { style: { display: 'grid', gap: '10px' } }, h('h3', t), ...v), zenklas = k => k === 'nera' ? null : h('span', { 'aria-hidden': 'true', style: { display: 'flex' }, innerHTML: `<svg width="16" height="20" viewBox="-8 -10 16 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="${kontura(k)}"/></svg>` });
  function valdikliai() {
  const uzrI = h('input', { type: 'text', maxLength: 20, value: p.uzrasas, oninput: () => { p.uzrasas = uzrI.value.trim(); vietaE.hidden = !p.uzrasas; keista('uzrasas'); }, onfocus: () => { if (uzr) ziuretiUzrasa(); } });
  const vietaE = pasirinkimas([['vidus', 'Viduje'], ['isore', 'Išorėje']], p.vieta, v => { p.vieta = v; keista('uzrasas'); }, 'Kur užrašas'); vietaE.hidden = !p.uzrasas;
  pakeisti(skyd, santrauka,
    sek('Pradėk nuo pavyzdžio', h('div.eile', PAVYZDZIAI.map(([v, q]) => h('button.mygt', { onclick: () => { Object.assign(p, PRADZIA, { dydis: p.dydis, uzrasas: p.uzrasas, vieta: p.vieta }, q); const y = skyd.scrollTop; valdikliai(); skyd.scrollTop = y; keista(); } }, v)))),
    sek('Metalas', pasirinkimas(Object.entries(METALAI).map(([k, v]) => [k, v[0]]), p.metalas, v => { p.metalas = v; keista(); }, 'Metalas'), pasirinkimas([['blizgus', 'Blizgus'], ['matinis', 'Matinis']], p.pavirsius, v => { p.pavirsius = v; keista(); }, 'Paviršius')),
    sek('Forma', pasirinkimas(Object.entries(PROFILIAI), p.profilis, v => { p.profilis = v; siaur.hidden = uzrL.hidden = v === 'susuktas'; keista(); }, 'Žiedo profilis'),
      slankiklis('Dydis', { min: 44, max: 70, value: p.dydis, onchange: v => { p.dydis = v; keista(); } }),
      slankiklis('Plotis', { min: 1.6, max: 9, step: 0.2, value: p.plotis, rodyti: v => skaicius(v, 1) + ' mm', onchange: v => { p.plotis = v; keista(); } }),
      slankiklis('Storis', { min: 1.2, max: 3, step: 0.1, value: p.storis, rodyti: v => skaicius(v, 1) + ' mm', onchange: v => { p.storis = v; keista(); } })));
  const uzrL = h('div', { style: { display: 'grid', gap: '10px' } }, h('label.laukas', h('h3', 'Užrašas žiede'), uzrI), vietaE, uzrPast);
  const siaur = slankiklis('Siaurėja link apačios', { min: 0, max: 60, step: 5, value: p.siaurejimas, rodyti: v => v + ' %', onchange: v => { p.siaurejimas = v; keista(); } }); siaur.hidden = uzrL.hidden = p.profilis === 'susuktas'; skyd.append(siaur);
  skyd.append(sek('Akmuo', pasirinkimas(Object.entries(FORMOS).map(([k, v]) => [k, [zenklas(k), v]]), p.forma, v => { p.forma = v; p.kojeles = v === 'nera' || kojeliuKiekis[v].includes(p.kojeles) ? p.kojeles : kojeliuKiekis[v][0]; akmensValdymas(); keista(); }, 'Akmens forma'), akmensDalis),
    uzrL,
    sek('Meistrui', h('div.eile', h('button.mygt.pagr', { onclick: atsisiusti }, 'Atsisiųsti STL'), h('button.mygt', { onclick: () => rodytiLapa(vieta, 'Meistro lapas', lapas()) }, 'Meistro lapas')), akZyma, stlPast, h('p.pilka.maz', 'Dydis yra vidinis žiedo apskritimas milimetrais. Prieš liejimą meistras turi patikrinti STL failą.')));
  akmensValdymas(); }
  let sukasi = !maziauJudesio; valdikliai(); kurti(); P.camera.position.copy(pradineVieta()); P.camera.lookAt(P.valdymas.target);
  paruostiSrifta(); vieta.testas = { P, p, ziedas, vientisas, stl, kurti: q => { Object.assign(p, q); kurti(); }, metGr, akmGr, lapas, uzr: () => uzr, stabdyk() { sukasi = false; tikslas = null; }, tikslas: () => tikslas };
  P.renderer.domElement.addEventListener('pointerdown', () => { sukasi = false; tikslas = null; });
  P.kadras(dt => { if (tikslas) judeti(1 - Math.exp(-6 * dt)); if (sukasi) { ziedas.rotation.y += dt * 0.3; P.atnaujinti(); } });
  return () => { uzdaryta = true; aplinka.dispose(); juoM.map?.dispose(); juoM.dispose(); metM.dispose(); akM.dispose(); P.uzdaryti(); };
}
