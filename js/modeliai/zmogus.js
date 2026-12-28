// Žmogaus figūra: glotnus kūnas ir drabužiai, suskaičiuoti iš paprastų formų (be jokių modelių failų).
// Kūno erdvė: y – aukštyn, z – į priekį, +x – žmogaus kairė. Ūgis apie 1,78.
import * as THREE from 'three';

const len = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
// Formos: kūgiška kapsulė nuo a iki b ir elipsoidas
export const kap = (a, b, ra, rb = ra) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], q = dx * dx + dy * dy + dz * dz || 1; return (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], t = Math.min(1, Math.max(0, (px * dx + py * dy + pz * dz) / q)); return len(px - dx * t, py - dy * t, pz - dz * t) - (ra + (rb - ra) * t); }; };
export const elip = (c, r) => (x, y, z) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k0 = len(a, b, d), k1 = len(a / r[0], b / r[1], d / r[2]); return k1 < 1e-9 ? -Math.min(...r) : k0 * (k0 - 1) / k1; };
export const deze = (c, r, ap = 0.01) => (x, y, z) => { const a = Math.abs(x - c[0]) - r[0] + ap, b = Math.abs(y - c[1]) - r[1] + ap, d = Math.abs(z - c[2]) - r[2] + ap; return len(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) + Math.min(Math.max(a, b, d), 0) - ap; };
const minGl = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const jungti = (k, ...f) => (x, y, z) => { let d = f[0](x, y, z); for (let i = 1; i < f.length; i++) d = minGl(d, f[i](x, y, z), k); return d; };
export const atimti = (a, b, k = 0.01) => (x, y, z) => -minGl(-a(x, y, z), b(x, y, z), k);

// Paviršius iš formos („surface nets“): glotnus tinklas be kampų
export function pavirsius(f, min, max, zg, spalva) {
  const n = [0, 1, 2].map(i => Math.ceil((max[i] - min[i]) / zg) + 1), [nx, ny, nz] = n, v = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [];
  for (let k = 0, q = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++, q++) v[q] = f(min[0] + i * zg, min[1] + j * zg, min[2] + k * zg);
  const at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; const g = []; for (let c = 0; c < 8; c++) { const w = v[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; g.push(w); if (w < 0) m |= 1 << c; } if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, s = 0; for (const [a, b] of KR) if ((g[a] < 0) !== (g[b] < 0)) { const t = g[a] / (g[a] - g[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; s++; }
    id[at(i, j, k)] = P.length / 3; P.push(min[0] + (i + x / s) * zg, min[1] + (j + y / s) * zg, min[2] + (k + z / s) * zg);
  }
  const keturk = (a, b, c, d, ap) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; ap ? I.push(a, c, b, a, d, c) : I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = v[at(i, j, k)] < 0;
    if (a !== v[at(i + 1, j, k)] < 0) keturk(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !a);
    if (a !== v[at(i, j + 1, k)] < 0) keturk(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !a);
    if (a !== v[at(i, j, k + 1)] < 0) keturk(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !a);
  }
  const N = new Float32Array(P.length), e = zg * 0.6; for (let i = 0; i < P.length; i += 3) { const [x, y, z] = [P[i], P[i + 1], P[i + 2]], a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = len(a, b, c) || 1; N[i] = a / l; N[i + 1] = b / l; N[i + 2] = c / l; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); geo.setIndex(I);
  if (spalva) { const C = new Float32Array(P.length), c = new THREE.Color(); for (let i = 0; i < P.length; i += 3) { c.set(spalva(P[i], P[i + 1], P[i + 2])); C[i] = c.r; C[i + 1] = c.g; C[i + 2] = c.b; } geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); }
  return geo;
}
const KR = []; for (let a = 0; a < 8; a++) for (const d of [1, 2, 4]) if (!(a & d)) KR.push([a, a | d]);

// Švelnios dėmės audinyje (ne tikras raštas, tik kad paviršius nebūtų plokščias)
const banga = (x, y, z) => Math.sin(x * 21 + Math.sin(y * 13) * 1.7) + Math.sin(y * 17 + Math.sin(z * 19) * 1.5) + Math.sin(z * 23 + Math.sin(x * 11 + y * 7) * 1.6);
const demes = (sp) => (x, y, z) => { const b = banga(x, y, z); return sp[b > 0.9 ? 1 : b < -1 ? 2 : 0]; };

export const POZOS = {
  stovi: { petys: [0.185, 1.43, -0.01], alkune: [0.245, 1.15, -0.03], rieszas: [0.255, 0.9, 0.05], klubas: [0.09, 0.93, 0], kelis: [0.105, 0.5, 0.015], kulksnis: [0.11, 0.1, -0.02] },
  guli: { petys: [0.185, 1.43, -0.01], alkune: [0.36, 1.21, -0.05], rieszas: [0.41, 0.97, -0.02], klubas: [0.09, 0.93, 0], kelis: [0.125, 0.5, 0.0], kulksnis: [0.15, 0.1, -0.01] },
  sonu: { petys: [0.185, 1.43, 0.01], alkune: [0.2, 1.2, 0.17], rieszas: [0.1, 1.3, 0.36], klubas: [0.09, 0.93, 0], kelis: [0.1, 0.62, 0.29], kulksnis: [0.1, 0.31, 0.02] },
  // Žemė: „sedi“ – y 0,81, „tupi“ – y 0,43 (figūrą reikia tiek nuleisti)
  sedi: { petys: [0.185, 1.43, 0.0], alkune: [0.3, 1.2, 0.13], rieszas: [0.2, 1.16, 0.36], klubas: [0.09, 0.93, 0], kelis: [0.15, 1.12, 0.38], kulksnis: [0.16, 0.9, 0.68] },
  tupi: { petys: [0.185, 1.42, 0.03], alkune: [0.25, 1.2, 0.2], rieszas: [0.12, 1.08, 0.44], klubas: [0.09, 0.93, 0], kelis: [0.18, 0.86, 0.4], kulksnis: [0.14, 0.52, 0.12] },
};
// Sulieja figūrą į vieną tinklą (vienas piešimo kvietimas). Lieka spalvos ir kvėpavimas, galva nebejuda.
export function vientisas(z) {
  const P = [], N = [], C = [], F = [], I = [], v = new THREE.Vector3(), w = new THREE.Vector3(), c = new THREE.Color(), nm = new THREE.Matrix3(); z.g.updateMatrixWorld(true); const inv = z.g.matrixWorld.clone().invert(), M = new THREE.Matrix4();
  z.g.traverse(o => {
    if (!o.isMesh || !o.visible) return; const g = o.geometry, p = g.getAttribute('position'), n = g.getAttribute('normal'), s = g.getAttribute('color'), f = g.morphAttributes.position?.[0], b = P.length / 3; M.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(M);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); P.push(v.x, v.y, v.z); w.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N.push(w.x, w.y, w.z); s ? c.fromBufferAttribute(s, i) : c.copy(o.material.color); C.push(c.r, c.g, c.b); f ? F.push(f.getX(i), f.getY(i), f.getZ(i)) : F.push(0, 0, 0); }
    if (g.index) for (const i of g.index.array) I.push(b + i); else for (let i = 0; i < p.count; i++) I.push(b + i); g.dispose(); o.material.dispose();
  });
  const g = new THREE.BufferGeometry(), at = a => new THREE.Float32BufferAttribute(a, 3); g.setAttribute('position', at(P)); g.setAttribute('normal', at(N)); g.setAttribute('color', at(C)); g.setIndex(I); g.morphAttributes.position = [at(F)]; g.morphTargetsRelative = true;
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; return m;
}
// Paprastesnis tinklas telefonui: artimos viršūnės sujungiamos į vieną. l(y) – kaip stambiai jungti tame aukštyje
export function supaprastinti(geo, l) {
  const p = geo.getAttribute('position'), n = geo.getAttribute('normal'), c = geo.getAttribute('color'), f = geo.morphAttributes.position?.[0], gr = new Map(), kur = new Int32Array(p.count), S = [];
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), d = l(y), k = [d, Math.round(p.getX(i) / d), Math.round(y / d), Math.round(p.getZ(i) / d), c.getX(i) - c.getY(i) > 0.08, y > 1.52 && n.getX(i) * p.getX(i) + n.getY(i) * (y - 1.69) + n.getZ(i) * (p.getZ(i) + 0.02) > 0].join(); // oda nuo audinio ir šalmo išorė nuo vidaus nesuliejama
    let g = gr.get(k); if (g == null) { gr.set(k, g = S.length); S.push([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]); } kur[i] = g;
    const q = S[g]; q[0]++; q[1] += p.getX(i); q[2] += y; q[3] += p.getZ(i); q[4] += n.getX(i); q[5] += n.getY(i); q[6] += n.getZ(i); q[7] += c.getX(i); q[8] += c.getY(i); q[9] += c.getZ(i); if (f) q[10] += f.getZ(i);
  }
  const I = [], yra = new Set(), ix = geo.index.array; for (let i = 0; i < ix.length; i += 3) { const a = kur[ix[i]], b = kur[ix[i + 1]], d = kur[ix[i + 2]]; if (a === b || b === d || a === d) continue; const k = [a, b, d].sort((x, y) => x - y).join(); if (yra.has(k)) continue; yra.add(k); I.push(a, b, d); }
  const g = new THREE.BufferGeometry(), at = h => new THREE.Float32BufferAttribute(S.flatMap(h), 3); g.setAttribute('position', at(q => [q[1] / q[0], q[2] / q[0], q[3] / q[0]])); g.setAttribute('normal', at(q => { const m = len(q[4], q[5], q[6]) || 1; return [q[4] / m, q[5] / m, q[6] / m]; })); g.setAttribute('color', at(q => [q[7] / q[0], q[8] / q[0], q[9] / q[0]]));
  g.morphAttributes.position = [at(q => [0, 0, q[10] / q[0]])]; g.morphTargetsRelative = true; g.setIndex(I); return g;
}
// Sukuria figūrą. Kairė ir dešinė pusės gali turėti skirtingas pozas (kaire / desine perrašo bendrą).
export function zmogus({ poza = 'stovi', kaire = {}, desine = {}, oda = 0xd8ae8c, svarkas = [0x66745a, 0x56634b, 0x77846a], kelnes = [0x5f6c54, 0x515d47, 0x6f7c62], batai = 0x3b372f, salmas = 0x59664f, plaukai = 0x4a3728, liemene = 0x4c5944, dirzas = 0x3f3a2e, zg = 0.013, seselis = true } = {}) {
  const K = { ...POZOS[poza], ...kaire }, D = Object.fromEntries(Object.entries({ ...POZOS[poza], ...desine }).map(([k, p]) => [k, [-p[0], p[1], p[2]]])), g = new THREE.Group(), pus = [K, D];
  const mat = (o) => new THREE.MeshStandardMaterial({ roughness: 0.88, ...o }), deti = (geo, m, kur = g) => { const t = new THREE.Mesh(geo, m); t.castShadow = t.receiveShadow = seselis; kur.add(t); return t; };
  const tarp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  const ribos = (...t) => [[0, 1, 2].map(i => Math.min(...t.map(p => p[i])) - 0.17), [0, 1, 2].map(i => Math.max(...t.map(p => p[i])) + 0.17)];
  const rauksles = (x, y, z) => { const k = 0.5 + 0.5 * Math.sin(x * 19 + y * 9 + z * 23); return Math.sin(y * 88 + Math.sin(x * 47 + y * 12) * 2.1 + z * 39) * 0.0017 * k + Math.sin(y * 37 - x * 52 + z * 31) * 0.0011; };

  // Kelnės
  const kel = jungti(0.05, elip([0, 0.97, -0.005], [0.165, 0.125, 0.118]), ...pus.flatMap(p => [kap(p.klubas, p.kelis, 0.092, 0.069), kap(p.kelis, tarp(p.kelis, p.kulksnis, 0.8), 0.067, 0.064)]));
  deti(pavirsius((x, y, z) => kel(x, y, z) + rauksles(x, y, z) * 1.3, ...ribos([0, 1.03, 0], ...pus.flatMap(p => [p.klubas, p.kelis, p.kulksnis])), zg, demes(kelnes)), mat({ vertexColors: true }));
  // Švarkas su rankovėmis ir apykakle
  const lie = jungti(0.06, elip([0, 1.31, 0], [0.178, 0.2, 0.124]), elip([0, 1.09, 0], [0.156, 0.13, 0.115]), elip([0, 0.985, 0], [0.172, 0.075, 0.125]), kap([-0.13, 1.44, -0.015], [0.13, 1.44, -0.015], 0.062), kap([0, 1.47, -0.02], [0, 1.52, -0.012], 0.07, 0.066));
  const ran = pus.map(p => jungti(0.03, kap(p.petys, p.alkune, 0.066, 0.053), kap(p.alkune, tarp(p.alkune, p.rieszas, 0.95), 0.053, 0.042))), sv = jungti(0.045, lie, ...ran);
  const svg = pavirsius((x, y, z) => Math.max(sv(x, y, z) + rauksles(x * 1.2, y, z), y > 1.4 ? y - 1.545 : -1), ...ribos([0, 0.95, 0], [0, 1.5, 0], ...pus.flatMap(p => [p.petys, p.alkune, p.rieszas])), zg, demes(svarkas));
  const sv0 = svg.getAttribute('position'), mor = new Float32Array(sv0.array.length); for (let i = 0; i < sv0.count; i++) { const x = sv0.getX(i), y = sv0.getY(i), z = sv0.getZ(i), w = Math.exp(-(((y - 1.24) / 0.15) ** 2) - (x / 0.15) ** 2) * Math.max(0, Math.min(1, z / 0.06)); mor[i * 3 + 2] = w * 0.016; } // kvėpavimas
  svg.morphAttributes.position = [new THREE.BufferAttribute(mor, 3)]; svg.morphTargetsRelative = true; const kvep = [deti(svg, mat({ vertexColors: true }))];
  // Liemenė su kišenėmis
  if (liemene != null) {
    const l0 = atimti(atimti((x, y, z) => Math.max(lie(x, y, z) - 0.021, 1.07 - y, y - 1.47), kap([0, 1.6, 0.0], [0, 1.485, 0.03], 0.12, 0.085), 0.02), jungti(0.02, kap([0.25, 1.3, 0], [0.245, 1.55, 0], 0.095), kap([-0.25, 1.3, 0], [-0.245, 1.55, 0], 0.095)));
    const l1 = jungti(0.008, l0, ...[-0.085, 0, 0.085].map(x => deze([x, 1.15, 0.143 - Math.abs(x) * 0.12], [0.036, 0.05, 0.022], 0.01)), deze([0.07, 1.33, 0.142], [0.045, 0.03, 0.014], 0.008));
    const lg = pavirsius(l1, [-0.24, 1.02, -0.19], [0.24, 1.5, 0.2], zg * 0.85); const p = lg.getAttribute('position'), m2 = new Float32Array(p.array.length); for (let i = 0; i < p.count; i++) { const w = Math.exp(-(((p.getY(i) - 1.24) / 0.17) ** 2) - (p.getX(i) / 0.16) ** 2) * Math.max(0, Math.min(1, p.getZ(i) / 0.06)); m2[i * 3 + 2] = w * 0.016; }
    lg.morphAttributes.position = [new THREE.BufferAttribute(m2, 3)]; lg.morphTargetsRelative = true; kvep.push(deti(lg, mat({ color: liemene })));
  }
  // Diržas
  deti(pavirsius((x, y, z) => Math.max(lie(x, y, z) - 0.008, Math.abs(y - 1.0) - 0.021), [-0.22, 0.95, -0.18], [0.22, 1.05, 0.18], zg * 0.8), mat({ color: dirzas, roughness: 0.6 }));
  // Batai
  for (const p of pus) { const a = p.kulksnis, k = tarp(a, p.kelis, 0.33), s = Math.sign(a[0]) * 0.02; const b = jungti(0.03, kap(a, k, 0.047, 0.049), kap([a[0], a[1] - 0.02, a[2] + 0.01], [a[0] + s * 0.6, a[1] - 0.048, a[2] + 0.09], 0.046, 0.036), elip([a[0] + s, a[1] - 0.055, a[2] + 0.105], [0.044, 0.036, 0.085]), elip([a[0], a[1] - 0.055, a[2] - 0.02], [0.041, 0.045, 0.055])); deti(pavirsius((x, y, z) => Math.max(b(x, y, z), a[1] - 0.095 - y), [a[0] - 0.13, a[1] - 0.12, a[2] - 0.12], [a[0] + 0.13, k[1] + 0.09, a[2] + 0.26], zg * 0.8, (x, y) => y < a[1] - 0.072 ? 0x24211c : batai), mat({ vertexColors: true, roughness: 0.65 })); }
  // Plaštakos
  const odos = mat({ color: oda, roughness: 0.62 }), rankos = [];
  for (const p of pus) {
    const r = p.rieszas, a = p.alkune, il = len(r[0] - a[0], r[1] - a[1], r[2] - a[2]), d = [0, 1, 2].map(i => (r[i] - a[i]) / il), s = Math.sign(r[0]), T = (u, w, q) => [r[0] + d[0] * u - s * w * 0.18, r[1] + d[1] * u, r[2] + d[2] * u + q];
    const rg = pavirsius(jungti(0.014, kap(T(-0.03, 0, 0), T(0.03, 0, 0), 0.027, 0.026), kap(T(0.05, 0.02, -0.018), T(0.07, 0.03, 0.02), 0.024, 0.024), ...[-0.03, -0.01, 0.01, 0.029].map((q, i) => kap(T(0.08, 0.03, q), T(0.145 - Math.abs(i - 1.6) * 0.012, 0.13, q * 1.05), 0.0105, 0.0085)), kap(T(0.035, 0.03, 0.03), T(0.09, 0.1, 0.058), 0.0125, 0.0095)), [r[0] - 0.12, r[1] - 0.2, r[2] - 0.12], [r[0] + 0.12, r[1] + 0.08, r[2] + 0.14], zg * 0.5);
    rankos.push(deti(rg, odos));
  }
  // Galva – atskira grupė, kad galėtų judėti
  const galva = new THREE.Group(); galva.position.set(0, 1.53, -0.01); g.add(galva);
  const vei = atimti(jungti(0.028, elip([0, 0.145, -0.008], [0.076, 0.092, 0.094]), elip([0, 0.09, 0.03], [0.054, 0.06, 0.056]), kap([0, 0.036, 0.057], [0, 0.044, 0.06], 0.019), kap([0, 0.111, 0.086], [0, 0.154, 0.077], 0.0105, 0.0068), kap([-0.008, 0.108, 0.082], [0.008, 0.108, 0.082], 0.0075), elip([0.036, 0.1, 0.05], [0.026, 0.024, 0.024]), elip([-0.036, 0.1, 0.05], [0.026, 0.024, 0.024]), kap([-0.032, 0.163, 0.077], [0.032, 0.163, 0.077], 0.0105), elip([0.078, 0.128, -0.004], [0.009, 0.028, 0.018]), elip([-0.078, 0.128, -0.004], [0.009, 0.028, 0.018]), kap([0, -0.05, -0.012], [0, 0.07, -0.01], 0.054, 0.052)), jungti(0.01, elip([0.031, 0.141, 0.094], [0.017, 0.011, 0.016]), elip([-0.031, 0.141, 0.094], [0.017, 0.011, 0.016])), 0.016);
  const lupos = new THREE.Color(oda).lerp(new THREE.Color(0xb0584c), 0.45).getHex(), skr = new THREE.Color(oda).lerp(new THREE.Color(0xc4705c), 0.22).getHex();
  const vg = pavirsius(vei, [-0.12, -0.12, -0.13], [0.12, 0.27, 0.14], zg * 0.5, (x, y, z) => z > 0.07 && Math.abs(y - 0.0755) < 0.0048 - Math.abs(x) * 0.09 && Math.abs(x) < 0.024 ? lupos : z > 0.04 && len(Math.abs(x) - 0.042, y - 0.105, 0) < 0.016 ? skr : oda);
  deti(vg, mat({ vertexColors: true, roughness: 0.6 }), galva);
  const akys = [], vokai = []; for (const s of [1, -1]) { const a = deti(new THREE.SphereGeometry(0.0105, 14, 10), mat({ color: 0xf2efe8, roughness: 0.3 }), galva); a.position.set(s * 0.031, 0.141, 0.0735); const v = deti(new THREE.SphereGeometry(0.0052, 10, 8), mat({ color: 0x3d2f26, roughness: 0.2 }), galva); v.position.set(s * 0.0305, 0.141, 0.0805); const k = deti(new THREE.SphereGeometry(0.0117, 14, 10), odos, galva); k.position.copy(a.position); k.visible = false; akys.push(a, v); vokai.push(k); const vo = deti(new THREE.SphereGeometry(0.0119, 16, 8, 0, 7, 0, 1.36), odos, galva); vo.position.copy(a.position); vo.rotation.x = 0.2; const va = deti(new THREE.SphereGeometry(0.0119, 16, 8, 0, 7, 0, 1.2), odos, galva); va.position.copy(a.position); va.rotation.x = Math.PI - 0.12; const an = deti(new THREE.CapsuleGeometry(0.0036, 0.024, 4, 8), mat({ color: plaukai }), galva); an.position.set(s * 0.033, 0.1635, 0.0885); an.rotation.set(0, s * 0.42, Math.PI / 2 - s * 0.1); }
  if (salmas != null) {
    const s1 = elip([0, 0.168, -0.008], [0.101, 0.1, 0.119]), s2 = elip([0, 0.163, -0.008], [0.088, 0.09, 0.106]);
    deti(pavirsius(atimti((x, y, z) => Math.max(s1(x, y, z), 0.158 + (z > 0 ? z * 0.17 : z * 0.5) - y - Math.max(0, Math.abs(x) - 0.06) * 0.6), s2, 0.004), [-0.13, 0.06, -0.15], [0.13, 0.3, 0.14], zg * 0.55, demes([salmas, new THREE.Color(salmas).multiplyScalar(0.86).getHex(), new THREE.Color(salmas).multiplyScalar(1.12).getHex()])), mat({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }), galva);
    deti(pavirsius(jungti(0.006, ...[1, -1].flatMap(s => [kap([s * 0.084, 0.16, 0.02], [s * 0.066, 0.06, 0.04], 0.0052), kap([s * 0.066, 0.06, 0.04], [0, 0.021, 0.062], 0.0055)])), [-0.12, 0, -0.02], [0.12, 0.19, 0.1], 0.0048), mat({ color: 0x2f3329 }), galva);
  } else {
    const pl = elip([0, 0.163, -0.018], [0.087, 0.092, 0.1]); deti(pavirsius((x, y, z) => Math.max(pl(x, y, z) + Math.sin(x * 190 + y * 40) * 0.0012, vei(x, y, z) - 0.02, 0.128 + (z > -0.02 ? (z + 0.02) * 0.72 : (z + 0.02) * 0.9) - y), [-0.12, 0.02, -0.15], [0.12, 0.28, 0.12], zg * 0.5), mat({ color: plaukai, roughness: 0.75 }), galva);
  }
  return { g, galva, rankos, odos, kvepuoti: k => kvep.forEach(m => { m.morphTargetInfluences[0] = k; }), uzmerkti: u => { vokai.forEach(k => { k.visible = u; }); akys.forEach(a => { a.visible = !u; }); }, pusiau: () => vokai.forEach(k => { k.visible = true; k.scale.set(1, 0.72, 1); }) };
}
