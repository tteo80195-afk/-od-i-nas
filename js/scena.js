// Bendra 3D peržiūra demo langams: scena, kamera, šviesos, valdymas ir tvarkingas išvalymas.
import { t as versti } from './kalba.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function isvalyti(objektas) {
  objektas.traverse(o => {
    o.geometry?.dispose();
    for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose(); }
  });
}

// Jei įrenginys nespėja piešti, po truputį mažina vaizdo raišką (bet ne mažiau kaip 0,75)
export function kokybe(renderer) {
  let n = 0, suma = 0;
  return ms => {
    if (ms > 1000) return; // kortelė buvo paslėpta arba kraunama
    suma += ms; if (++n < 10) return;
    const vid = suma / n, dab = renderer.getPixelRatio(); n = suma = 0;
    if (vid > 45 && dab > 0.75) { renderer.setPixelRatio(Math.max(0.75, dab * 0.75)); return true; } // drobė išvalyta, reikia piešti iš naujo
  };
}

// Pastato kadras: kamera pastatoma tiek toli, kad visas d dydžio tūris (x ir z centre, y nuo žemės) tilptų bet kokių proporcijų lange
export function kadruoti(P, d, kryptis = [0.72, 0.55, 0.98], dalis = 0.94) {
  const { camera, valdymas } = P, k = new THREE.Vector3(...kryptis).normalize(), i = new THREE.Vector3(k.z, 0, -k.x).normalize(), v = new THREE.Vector3().crossVectors(k, i), tg = Math.tan(camera.fov * Math.PI / 360) * dalis, c = new THREE.Vector3(0, d.y * 0.42, 0), t = new THREE.Vector3();
  let a = 0; for (let n = 0; n < 8; n++) { t.set((n & 1 ? 0.5 : -0.5) * d.x, n & 2 ? d.y : 0, (n & 4 ? 0.5 : -0.5) * d.z).sub(c); a = Math.max(a, t.dot(k) + Math.max(Math.abs(t.dot(i)) / camera.aspect, Math.abs(t.dot(v))) / tg); }
  valdymas.target.copy(c); camera.position.copy(c).addScaledVector(k, a);
}
export function sukurtiPerziura(vieta, { kamera = [5, 4, 7], taikinys = [0, 0.8, 0], fonas = 0xdfe6e3, seseliai = true, fov = 45, ramus = false, min = 1.5, max = 40, lubos = 1.52 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = seseliai;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  vieta.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(fonas);
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.05, 400);
  camera.position.set(...kamera);
  const valdymas = new OrbitControls(camera, renderer.domElement);
  valdymas.target.set(...taikinys);
  Object.assign(valdymas, { enableDamping: true, minDistance: min, maxDistance: max, maxPolarAngle: lubos });
  valdymas.addEventListener('change', () => { reikia = true; });
  scene.add(new THREE.HemisphereLight(0xf4f8ff, 0xb9b8a8, 2.1));
  const saule = new THREE.DirectionalLight(0xfff4e2, 2.2);
  saule.position.set(6, 12, 7);
  saule.castShadow = seseliai;
  saule.shadow.mapSize.set(1024, 1024);
  saule.shadow.normalBias = 0.03;
  scene.add(saule, saule.target);
  const kadrai = new Set();
  let plotis = 0, reikia = true, praleista = false; // „ramus“ režimas: piešiama tik kai kas nors pasikeičia
  const dydis = () => {
    const w = vieta.clientWidth, a = vieta.clientHeight;
    if (!w || !a) return;
    plotis = w;
    renderer.setSize(w, a, false);
    camera.aspect = w / a;
    camera.updateProjectionMatrix(); reikia = true;
  };
  const stebetojas = new ResizeObserver(dydis);
  stebetojas.observe(vieta); dydis();
  const tikrinti = kokybe(renderer);
  let pries = performance.now();
  renderer.setAnimationLoop(() => {
    const t = performance.now(), dt = Math.min((t - pries) / 1000, 0.1); if (!praleista && tikrinti(t - pries)) reikia = true; pries = t;
    for (const f of kadrai) f(dt, t / 1000);
    const juda = valdymas.update(); praleista = ramus && !juda && !reikia; if (praleista) return; reikia = false;
    if (plotis) renderer.render(scene, camera);
  });
  return {
    THREE, scene, camera, renderer, valdymas, saule,
    atnaujinti() { reikia = true; },
    kadras(f) { kadrai.add(f); return () => kadrai.delete(f); },
    seseliuPlotas(r) { Object.assign(saule.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 0.1, far: r * 6 + 30 }); saule.shadow.camera.updateProjectionMatrix(); },
    uzdaryti() { renderer.setAnimationLoop(null); stebetojas.disconnect(); valdymas.dispose(); isvalyti(scene); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); },
  };
}
// Trumpiniai modeliams
export const med = (spalva, kita) => new THREE.MeshStandardMaterial({ color: spalva, roughness: 0.75, ...kita });
export function kunas(geometrija, medziaga, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0]) {
  const m = new THREE.Mesh(geometrija, typeof medziaga === 'number' ? med(medziaga) : medziaga);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export const deze = (w, a, g, m, p, r) => kunas(new THREE.BoxGeometry(w, a, g), m, p, r);
export const cilindras = (r1, r2, a, m, p, r, n = 20) => kunas(new THREE.CylinderGeometry(r1, r2, a, n), m, p, r);
export const rutulys = (r, m, p) => kunas(new THREE.SphereGeometry(r, 24, 16), m, p);
export const grupe = (...vaikai) => { const g = new THREE.Group(); if (vaikai.length) g.add(...vaikai); return g; };
// Užrašas erdvėje, visada atsuktas į žiūrovą
export function etikete(tekstas, { dydis = 1, spalva = '#1d2b2b', fonas = '#f8faf9' } = {}) {
  tekstas = versti(String(tekstas));
  const c = document.createElement('canvas'), g = c.getContext('2d'), srf = '620 44px Commissioner, sans-serif';
  g.font = srf; c.width = Math.ceil(g.measureText(tekstas).width) + 44; c.height = 72;
  g.font = srf; g.fillStyle = fonas; g.beginPath(); g.roundRect(0, 0, c.width, 72, 16); g.fill();
  g.fillStyle = spalva; g.textBaseline = 'middle'; g.fillText(tekstas, 22, 38);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false }));
  s.scale.set(c.width / 72 * dydis, dydis, 1); s.renderOrder = 9;
  return s;
}
// Dėžė užapvalintais kraštais (geometrija)
export function apvaliDeze(w, a, g, n = 3, r = 0.02) {
  const pus = [w / 2, a / 2, g / 2], R = Math.min(r, ...pus), S = 2 * n + 1, geo = new THREE.BoxGeometry(1, 1, 1, S, S, S), p = geo.getAttribute('position'), nr = geo.getAttribute('normal'), v = new THREE.Vector3(), c = new THREE.Vector3();
  const vieta = (t, h) => { const i = Math.round((t + 0.5) * S); return i <= n ? -h + R * i / n : h - R * (S - i) / n; };
  for (let i = 0; i < p.count; i++) {
    v.set(vieta(p.getX(i), pus[0]), vieta(p.getY(i), pus[1]), vieta(p.getZ(i), pus[2])); c.set(...['x', 'y', 'z'].map((k, j) => Math.max(-pus[j] + R, Math.min(pus[j] - R, v[k])))); v.sub(c);
    if (v.lengthSq() < 1e-12) v.set(nr.getX(i), nr.getY(i), nr.getZ(i)); v.normalize(); nr.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, c.x + v.x * R, c.y + v.y * R, c.z + v.z * R);
  }
  return geo;
}

// Sulieja nejudančias paprastas detales į kelis kūnus (mažiau piešimo iškvietimų). Skaidrios ir raštuotos lieka atskiros.
export function sulieti(saknis) {
  saknis.updateMatrixWorld(true); const atv = saknis.matrixWorld.clone().invert(), krep = new Map(), lieka = grupe(), M = new THREE.Matrix4();
  const visi = []; saknis.traverse(o => { if (o.isMesh) visi.push(o); });
  for (const o of visi) {
    const m = o.material; M.multiplyMatrices(atv, o.matrixWorld);
    if (Array.isArray(m) || m.transparent || m.map || m.userData.palikti || o.morphTargetInfluences || !(m.isMeshStandardMaterial || m.isMeshBasicMaterial)) { const k = o.clone(false); k.matrixAutoUpdate = true; M.decompose(k.position, k.quaternion, k.scale); lieka.add(k); continue; }
    const r = [m.type, m.roughness, m.metalness, m.flatShading, m.side, m.emissive?.getHex(), m.emissiveIntensity, o.castShadow, o.receiveShadow].join(); if (!krep.has(r)) krep.set(r, { m, o, d: [] });
    let g = o.geometry.clone(); if (g.index) { const n = g.toNonIndexed(); g.dispose(); g = n; } g.applyMatrix4(M); if (!g.attributes.normal) g.computeVertexNormals();
    if (M.determinant() < 0) for (const a of [g.attributes.position, g.attributes.normal]) for (let i = 0; i < a.count; i += 3) { const t = [a.getX(i), a.getY(i), a.getZ(i)]; a.setXYZ(i, a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)); a.setXYZ(i + 1, ...t); }
    krep.get(r).d.push([g, m.color, m.vertexColors && g.attributes.color]);
  }
  for (const { m, o, d } of krep.values()) {
    const n = d.reduce((a, [g]) => a + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let v = 0;
    for (const [g, sp, vs] of d) { P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); for (let i = 0, k = g.attributes.position.count; i < k; i++, v++) { C[v * 3] = sp.r * (vs ? vs.getX(i) : 1); C[v * 3 + 1] = sp.g * (vs ? vs.getY(i) : 1); C[v * 3 + 2] = sp.b * (vs ? vs.getZ(i) : 1); } g.dispose(); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setAttribute('color', new THREE.BufferAttribute(C, 3));
    const mm = m.clone(); mm.color.set(0xffffff); mm.vertexColors = true; const k = new THREE.Mesh(G, mm); k.castShadow = o.castShadow; k.receiveShadow = o.receiveShadow; lieka.add(k);
  }
  return lieka;
}
