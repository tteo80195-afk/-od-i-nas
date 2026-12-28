// Lauko aplinka: dangus, žemė, žolė, medžiai, smėlio maišai. Viskas nupiešta kodu.
import * as THREE from 'three';
export const atsit = (s = 1) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const maisyti = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();

// Dangus su debesimis: vienas paveikslas ant didelės sferos
export function dangus({ virsus = '#5f93bd', vidurys = '#a9c7d8', horizontas = '#e9e6d6', saule = [0.62, 0.36], debesys = 26, sekla = 5, r = 180 } = {}) {
  const c = document.createElement('canvas'), W = c.width = 1536, H = c.height = 768, g = c.getContext('2d'), a = atsit(sekla * 977);
  const gr = g.createLinearGradient(0, 0, 0, H * 0.52); gr.addColorStop(0, virsus); gr.addColorStop(0.62, vidurys); gr.addColorStop(1, horizontas); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = horizontas; g.fillRect(0, H * 0.519, W, H);
  if (saule) { const [x, y] = [saule[0] * W, saule[1] * H], s = g.createRadialGradient(x, y, 0, x, y, H * 0.5); s.addColorStop(0, 'rgba(255,250,232,.95)'); s.addColorStop(0.05, 'rgba(255,246,220,.6)'); s.addColorStop(0.3, 'rgba(255,240,205,.2)'); s.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = s; g.fillRect(0, 0, W, H); }
  for (let i = 0; i < debesys; i++) {
    const y0 = H * (0.2 + a() * 0.27), art = (y0 / H - 0.2) / 0.27, x0 = a() * W, pl = (150 - art * 70) * (0.6 + a()), n = 26;
    for (let j = 0; j < n; j++) { const t = (a() + a() + a()) / 3, x = x0 + (t - 0.5) * pl * 2.6, aukst = Math.max(0.12, 1 - Math.abs(t - 0.5) * 3.2), rr = (10 + a() * 22) * (1 - art * 0.55) * (0.6 + aukst * 0.7), y = y0 - a() * rr * aukst * 1.3; for (const dx of [-W, 0, W]) { const s = g.createRadialGradient(x + dx, y - rr * 0.2, 0, x + dx, y, rr); s.addColorStop(0, 'rgba(255,253,248,.42)'); s.addColorStop(0.6, 'rgba(246,245,242,.22)'); s.addColorStop(1, 'rgba(236,238,240,0)'); g.fillStyle = s; g.fillRect(x + dx - rr, y - rr, rr * 2, rr * 2); } }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 20), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false })); m.renderOrder = -1; m.frustumCulled = false; return m;
}
// Žemė: švelnus reljefas (h) ir margas paviršius
export function zeme({ dydis = 60, d = 90, spalvos = ['#8f9a6c', '#7c8a5c', '#a59f78'], h = () => 0, sekla = 3 } = {}) {
  const g = new THREE.PlaneGeometry(dydis, dydis, d, d).rotateX(-Math.PI / 2), p = g.getAttribute('position'), C = new Float32Array(p.count * 3), c = new THREE.Color(), s = spalvos.map(x => new THREE.Color(x));
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), n = Math.sin(x * 0.9 + sekla + Math.sin(z * 0.7) * 1.6) * 0.5 + Math.sin(z * 1.7 + Math.sin(x * 1.3) * 1.2) * 0.3; p.setY(i, h(x, z)); c.copy(s[0]).lerp(n > 0 ? s[1] : s[2], Math.min(1, Math.abs(n))); c.toArray(C, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.computeVertexNormals();
  const k = document.createElement('canvas'); k.width = k.height = 256; const q = k.getContext('2d'), a = atsit(77); q.fillStyle = '#e9e9e9'; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const v = 190 + a() * 65 | 0; q.strokeStyle = `rgba(${v},${v},${v},.55)`; const x = a() * 256, y = a() * 256; q.beginPath(); q.moveTo(x, y); q.lineTo(x + a() * 7 - 3.5, y - 2 - a() * 6); q.stroke(); }
  const t = new THREE.CanvasTexture(k); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(dydis / 1.6); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, map: t, roughness: 0.97 })); m.receiveShadow = true; return m;
}
export function zole({ n = 900, plotas = 9, tuscia = () => false, h = () => 0, spalva = '#6f8a4c', dydis = 0.13, sekla = 11 } = {}) {
  const P = [], a = atsit(sekla); for (let i = 0; i < 5; i++) { const k = i * 1.26 + 0.3, x = Math.cos(k) * 0.25, z = Math.sin(k) * 0.25, w = 0.07; P.push(x * 0.3 - z * w * 3, 0, z * 0.3 + x * w * 3, x * 0.3 + z * w * 3, 0, z * 0.3 - x * w * 3, x * (1.4 + i * 0.12), 0.8 + (i % 3) * 0.22, z * 1.4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const N = new Float32Array(P.length); for (let i = 1; i < N.length; i += 3) N[i] = 1; g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide }), n), o = new THREE.Object3D(), c = new THREE.Color(); let k = 0;
  for (let i = 0; i < n * 3 && k < n; i++) { const r = Math.sqrt(a()) * plotas, u = a() * 6.283, x = Math.cos(u) * r, z = Math.sin(u) * r; if (tuscia(x, z)) continue; o.position.set(x, h(x, z), z); o.rotation.y = a() * 6; o.scale.setScalar(dydis * (0.6 + a() * 0.9)); o.updateMatrix(); m.setMatrixAt(k, o.matrix); m.setColorAt(k, c.set(maisyti(spalva, a() > 0.5 ? '#a8a665' : '#4f6b3c', a() * 0.6))); k++; }
  m.count = k; m.receiveShadow = true; m.computeBoundingSphere(); return m;
}
// Lapuočių ir eglių juosta tolumoje
export function medziai({ n = 40, r1 = 16, r2 = 28, nuo = 0, iki = Math.PI * 2, h = () => 0, sekla = 21, spalvos = ['#5d7a4a', '#6d8650', '#4c6b47'], m: did = 1, vietos = null, det = 2 } = {}) {
  if (vietos) n = vietos.length;
  const a = atsit(sekla), g = new THREE.Group(), l = new THREE.IcosahedronGeometry(1, det), p = l.getAttribute('position'), v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + Math.sin(v.x * 7 + v.y * 5) * 0.07 + Math.sin(v.z * 9 - v.y * 6) * 0.07); p.setXYZ(i, v.x, v.y, v.z); } l.computeVertexNormals();
  const lap = new THREE.InstancedMesh(l, new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }), n * 3), kam = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.15, 1, 7), new THREE.MeshStandardMaterial({ color: 0x5b4a3a, roughness: 1 }), n), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const u = nuo + (iki - nuo) * (i + a() * 0.8) / n, r = r1 + (r2 - r1) * a(), x = vietos ? vietos[i][0] : Math.cos(u) * r, z = vietos ? vietos[i][1] : Math.sin(u) * r, s = did * (0.8 + a() * 0.7), y = h(x, z); o.rotation.set(0, a() * 6, 0); o.position.set(x, y + s * 0.9, z); o.scale.set(s, s * 1.9, s); o.updateMatrix(); kam.setMatrixAt(i, o.matrix); for (let k = 0; k < 3; k++) { o.position.set(x + (a() - 0.5) * s * 1.3, y + s * (2.1 + k * 0.75), z + (a() - 0.5) * s * 1.3); o.scale.set(s * (1.25 - k * 0.24), s * (1.05 - k * 0.12), s * (1.25 - k * 0.24)); o.rotation.set(a(), a() * 6, a()); o.updateMatrix(); lap.setMatrixAt(i * 3 + k, o.matrix); lap.setColorAt(i * 3 + k, c.set(spalvos[Math.floor(a() * spalvos.length)])); } }
  lap.castShadow = kam.castShadow = true; g.add(lap, kam); for (const x of [lap, kam]) x.computeBoundingSphere(); return g;
}
// Smėlio maišų sienelė: lenkta linija taškais [x, z]
export function maisai(taskai, eiles = 3, { spalvos = [0xb8a985, 0xab9b78, 0xc3b591], dydis = 1, h = () => 0, sekla = 9 } = {}) {
  const g = new THREE.SphereGeometry(1, 18, 12), p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const f = (v, k) => Math.sign(v) * Math.abs(v) ** k; p.setXYZ(i, f(p.getX(i), 0.62), f(p.getY(i), 0.8) * (1 - 0.18 * p.getX(i) ** 2), f(p.getZ(i), 0.75)); } g.computeVertexNormals();
  const a = atsit(sekla), kr = new THREE.CatmullRomCurve3(taskai.map(([x, z]) => new THREE.Vector3(x, 0, z))), il = kr.getLength(), w = 0.44 * dydis, viet = []; for (let e = 0; e < eiles; e++) { const n = Math.floor(il / w) - e; for (let i = 0; i < n; i++) viet.push([(i + 0.5 + e * 0.5) * w / il, e]); }
  const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 1 }), viet.length), o = new THREE.Object3D(), c = new THREE.Color();
  viet.forEach(([t, e], i) => { const q = kr.getPointAt(Math.min(1, t)), k = kr.getTangentAt(Math.min(1, t)); o.position.set(q.x + (a() - 0.5) * 0.03, h(q.x, q.z) + (0.085 + e * 0.155) * dydis, q.z + (a() - 0.5) * 0.04); o.rotation.set((a() - 0.5) * 0.12, -Math.atan2(k.z, k.x) + (a() - 0.5) * 0.16, (a() - 0.5) * 0.12); o.scale.set(0.235 * dydis, 0.092 * dydis, 0.15 * dydis); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(spalvos[Math.floor(a() * 3)])); });
  m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); return m;
}
