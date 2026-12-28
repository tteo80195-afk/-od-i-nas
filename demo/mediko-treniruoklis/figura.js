// Sužeistasis scenoje: figūra (ant nugaros arba ant šono), galūnės turniketui, dėmė ant audinio ir prie kūno prigludęs apklotas.
import * as THREE from 'three';
import { med, kunas } from '../../js/scena.js';
import { zmogus, POZOS } from '../../js/modeliai/zmogus.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const POZA = {
  guli: { poza: 'guli', kaire: { kelis: [0.17, 0.52, 0.17], kulksnis: [0.17, 0.17, 0] }, desine: {}, asys: [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], vieta: [1, 0.135, 0], apklotas: [0.22, 0], pokrypis: 0.42 },
  // Dešinė pusė viršuje, veidu nuo mūsų: sužeista ranka lieka matoma
  sonu: { poza: 'sonu', kaire: { petys: [0.18, 1.42, 0.05], alkune: [0.19, 1.34, 0.3], rieszas: [0.17, 1.56, 0.4], klubas: [0.09, 0.93, 0], kelis: [0.12, 0.51, 0.07], kulksnis: [0.16, 0.11, -0.03] }, desine: { petys: [0.185, 1.43, 0], alkune: [0.232, 1.17, -0.01], rieszas: [0.212, 0.93, 0.03], klubas: [0.09, 0.93, 0], kelis: [-0.08, 0.6, 0.34], kulksnis: [-0.14, 0.31, 0.12] }, asys: [[0, -1, 0], [-1, 0, 0], [0, 0, -1]], vieta: [1, 0.238, -0.02], apklotas: [0.22, -0.1], pokrypis: 0.6 },
};
// Galūnė – laužtė su storiu; vieta matuojama nuo 0 (klubas ar petys) iki 100 (kulkšnis ar riešas)
function galune(taskai, pagalX, pokrypis, nuo, iki) {
  const il = []; let viso = 0; for (let i = 1; i < taskai.length; i++) { const d = Math.hypot(...[0, 1, 2].map(k => taskai[i][k] - taskai[i - 1][k])); il.push(d); viso += d; }
  function vieta(v) {
    let i = 0, u; if (pagalX) { const x = pagalX(v); while (i < il.length - 1 && x >= taskai[i + 1][0]) i++; u = (x - taskai[i][0]) / (taskai[i + 1][0] - taskai[i][0]); } else { let s = v / 100 * viso; while (i < il.length - 1 && s > il[i]) s -= il[i++]; u = s / il[i]; }
    const A = taskai[i], B = taskai[i + 1], q = A.map((a, k) => a + (B[k] - a) * u), X = V(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize(), Z = V(0, 1, 0).cross(X).negate().normalize(), Y = V(0, 0, 0).crossVectors(Z, X), kryptis = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
    const r = q[3] * 0.985, pav = V(q[0], q[1], q[2]).addScaledVector(Y, r * Math.cos(pokrypis)).addScaledVector(Z, r * Math.sin(pokrypis));
    return { x: q[0], y: q[1], z: q[2], r: q[3], kryptis, pokrypis, pav, pasuk: kryptis.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), pokrypis)) };
  }
  return { vieta, nuo, iki, aukstis: taskai.reduce((s, p) => s + p[1] + p[3], 0) / taskai.length, artimiausia(x, z) { let g = [nuo, 1e9]; for (let v = nuo; v <= iki; v += 0.5) { const q = vieta(v), d = Math.hypot(q.x - x, q.z - z); if (d < g[1]) g = [v, d]; } return g; } };
}
const KOJA = [[0.07, 0.12, 0.09, 0.1], [0.5, 0.12, 0.125, 0.077], [0.9, 0.11, 0.15, 0.07]];

// Audeklas: užmestas ant kūno aukščių ir įtemptas, todėl niekur nelenda po kūnu ir nekyšo klostėmis
function audeklas(aukstis, [cx, cz], be) {
  const W = 1.42, G = 1.16, nx = 90, nz = 70, g = new THREE.PlaneGeometry(W, G, nx, nz).rotateX(-Math.PI / 2), p = g.getAttribute('position'), n = nx + 1, H = new Float32Array(p.count), Y = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, z = p.getZ(i) + cz; Y[i] = H[i] = Math.max(0.034, x < -0.5 ? 0 : aukstis(x, z, be) + 0.012); }
  const temti = (kart, riba) => { for (let k = 0; k < kart; k++) for (let i = n; i < p.count - n; i++) { if (i % n === 0 || i % n === nx) continue; const v = (Y[i - 1] + Y[i + 1] + Y[i - n] + Y[i + n]) / 4 - 0.0011; Y[i] = riba ? Math.max(H[i], v) : (Y[i] + v) / 2; } };
  temti(70, true); temti(3, false); temti(6, true);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + cx, z = p.getZ(i) + cz, laisva = Math.min(1, (Y[i] - H[i]) * 30 + 0.25); p.setXYZ(i, x, Y[i] + laisva * (Math.sin(x * 23 + z * 13) * 0.004 + Math.sin(z * 31 - x * 9) * 0.004 + Math.sin(x * 57 + Math.sin(z * 17) * 2) * 0.0022), z); }
  if (be) { const a = g.index.array, I = []; for (let i = 0; i < a.length; i += 6) { let x = 0, z = 0; for (let k = 0; k < 6; k++) { x += p.getX(a[i + k]) / 6; z += p.getZ(a[i + k]) / 6; } if (!be(x, z)) I.push(...a.subarray(i, i + 6)); } g.setIndex(I); }
  g.computeVertexNormals(); const m = kunas(g, med(0xcfa94a, { metalness: 0.45, roughness: 0.42, side: THREE.DoubleSide })); m.visible = false; return m;
}

export function suzeistasis(poza) {
  const N = POZA[poza], zm = zmogus({ poza: N.poza, kaire: N.kaire, desine: N.desine, zg: 0.0145 }), M = new THREE.Matrix4().makeBasis(...N.asys.map(a => V(...a))).setPosition(...N.vieta), D = { ...POZOS[N.poza], ...N.desine };
  zm.g.matrixAutoUpdate = false; zm.g.matrix.copy(M); zm.g.matrixWorldNeedsUpdate = true; zm.g.updateMatrixWorld(true);
  const T = (p, r) => { const q = V(-p[0], p[1], p[2]).applyMatrix4(M); return [q.x, q.y, q.z, r]; };
  const galunes = { koja: galune(KOJA, v => 0.06 + v / 100 * 0.82, N.pokrypis, 5, 90), ranka: galune([T(D.petys, 0.068), T(D.alkune, 0.056), T(D.rieszas, 0.044)], null, N.pokrypis, 24, 94) };
  // Kūno aukštis 2 cm tinklelyje
  const K = 0.02, aukst = new Map(), v = V(0, 0, 0), r = (x, z) => Math.round(x / K) * 1000 + Math.round(z / K), taskai = [];
  zm.g.traverse(m => { if (!m.isMesh) return; const p = m.geometry.getAttribute('position'); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); const k = r(v.x, v.z); if (v.y > (aukst.get(k)?.[0] ?? 0)) aukst.set(k, [v.y, v.x, v.z]); } });
  const aukstis = (x, z, be) => { let h = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i * i + j * j < 6) { const q = aukst.get(r(x + i * K, z + j * K)); if (q && q[0] > h && !be?.(q[1], q[2])) h = q[0]; } return h; };
  // Kurią dalį palikti neuždengtą, jei turniketas turi likti matomas
  const BE = poza === 'sonu' ? { ranka: x => x < 0.1 } : { koja: (x, z) => x > -0.05 && z > -0.03, ranka: (x, z) => x < 0.22 && z > 0.17 };
  const apklotas = audeklas(aukstis, N.apklotas), atviras = new THREE.Group(); let kuri = null;
  const atidengti = k => { if (kuri === k) return; kuri = k; for (const c of atviras.children) { c.geometry.dispose(); c.material.dispose(); } atviras.clear(); const a = audeklas(aukstis, N.apklotas, BE[k] ?? BE.ranka); a.visible = true; atviras.add(a); };
  atviras.visible = false;
  // Dėmė: drabužio taškai aplink žaizdą patamsinami tiek, kiek išbėgo kraujo
  let D0 = [], dydis = -1; const krauj = new THREE.Color(0x4a100d);
  function deme(c) {
    for (const [g, i, , rr, gg, bb] of D0) g.getAttribute('color').setXYZ(i, rr, gg, bb); for (const g of new Set(D0.map(q => q[0]))) g.getAttribute('color').needsUpdate = true; D0 = []; dydis = -1;
    zm.g.traverse(m => { const s = m.isMesh && m.geometry.getAttribute('color'); if (!s || m.parent !== zm.g) return; const p = m.geometry.getAttribute('position'); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); const d = Math.hypot((v.x - c.x) * 0.8, (v.y - c.y) * 0.85 + (v.y < c.y ? 0 : 0.02), v.z - c.z); if (d < 0.17) D0.push([m.geometry, i, d + Math.sin(v.x * 61 + v.z * 37) * 0.006 + Math.sin(v.x * 23 - v.y * 71) * 0.006, s.getX(i), s.getY(i), s.getZ(i)]); } });
  }
  function demesDydis(kraujas) {
    const k = Math.round((0.032 + Math.min(0.1, Math.sqrt(kraujas / 260) * 0.1)) * 500) / 500; if (k === dydis) return; dydis = k; const vis = new Set();
    for (const [g, i, d, rr, gg, bb] of D0) { const w = Math.max(0, Math.min(1, (k - d) / 0.012 + 0.5)) * 0.9; g.getAttribute('color').setXYZ(i, rr + (krauj.r - rr) * w, gg + (krauj.g - gg) * w, bb + (krauj.b - bb) * w); vis.add(g); }
    for (const g of vis) g.getAttribute('color').needsUpdate = true;
  }
  return { zm, g: zm.g, galunes, apklotas, apklotasAtviras: atviras, atidengti, deme, demesDydis };
}
