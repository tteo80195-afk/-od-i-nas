// Stilizuoti dronų modeliai – tik vaizdui, be jokio techninio tikslumo. Priekis žiūri į +z.
import * as THREE from 'three';
import { deze, cilindras, rutulys, grupe, kunas, med } from '../scena.js';

const TAMSI = 0x35434a;
export function sraigtas(x, y, z, r = 0.5) {
  const mentes = grupe(deze(r * 1.9, 0.012, r * 0.16, TAMSI), deze(r * 0.16, 0.012, r * 1.9, TAMSI));
  mentes.position.y = 0.09;
  const diskas = cilindras(r, r, 0.01, med(0xc5d3d0, { transparent: true, opacity: 0.35 }), [0, 0.09, 0]); diskas.castShadow = false;
  const g = grupe(cilindras(0.07, 0.08, 0.16, TAMSI), diskas, mentes);
  g.position.set(x, y, z); g.userData.mentes = mentes;
  return g;
}
export function suktiSraigtus(modelis, dt, greitis = 22) { modelis.traverse(o => { if (o.userData.mentes) o.userData.mentes.rotation.y += dt * greitis; }); }

export function kapsule(r, ilgis, m, p, rot) { return kunas(new THREE.CapsuleGeometry(r, ilgis, 8, 20), m, p, rot); }
export function keturiSraigtai(plotis, ilgis, y, r, spalva = TAMSI) {
  const g = grupe();
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const L = Math.hypot(plotis, ilgis);
    g.add(deze(0.09, 0.06, L, spalva, [a * plotis / 2, y - 0.06, b * ilgis / 2], [0, Math.atan2(a * plotis, b * ilgis), 0]), sraigtas(a * plotis, y, b * ilgis, r));
  }
  return g;
}
// Atskrendantis dronas: supaprastintas trikampio sparno siluetas, vientisas glotnus paviršius
export function shahedas() {
  const N = 72, M = 36, P = [], C = [], I = [], c = new THREE.Color(), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  for (let i = 0; i <= N; i++) {
    const u = i / N * 2 - 1, x = Math.sign(u) * Math.abs(u) ** 1.25 * 1.78, a = Math.abs(x) / 1.78, k = Math.exp(-((x / 0.23) ** 2)), pr = 1.72 - a * 2.8 - 0.1 * Math.exp(-((x / 0.09) ** 2)), gal = -1.18 - 0.26 * sm(0.15, 1, a) - 0.12 * k;
    for (let j = 0; j <= M; j++) {
      const v = j / M * 2 * Math.PI, z01 = (1 - Math.cos(v)) / 2, z = pr + (gal - pr) * z01, prof = Math.sin(v) * (1 - 0.35 * z01), st = (0.075 * (1 - a * 0.55) + 0.2 * k * Math.sqrt(Math.max(0, Math.sin(Math.PI * Math.min(1, z01 * 0.93 + 0.07))))) * Math.sign(prof) * Math.abs(prof) ** 0.8;
      P.push(x, st * (st < 0 ? 0.7 : 1) + 0.03, z); const siule = Math.min(Math.abs(Math.abs(x) - 0.62), Math.abs(Math.abs(x) - 1.18)) < 0.018 || Math.abs(z01 - 0.8) < 0.016 && a > 0.16; c.set(siule ? 0x5f676b : 0x9aa2a4).offsetHSL(0, 0, (Math.sin(x * 9 + z * 5) + Math.sin(z * 11)) * 0.008 - (prof < 0 ? 0.05 : 0)); C.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const q = i * (M + 1) + j; I.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setIndex(I); geo.computeVertexNormals();
  const g = grupe(kunas(geo, med(0xffffff, { vertexColors: true, roughness: 0.55, metalness: 0.15, side: THREE.DoubleSide })));
  const pf = new THREE.Shape(); pf.moveTo(-0.3, -0.2); pf.lineTo(0.26, -0.2); pf.quadraticCurveTo(0.12, 0.3, -0.12, 0.34); pf.lineTo(-0.3, 0.34); pf.closePath();
  const pg = new THREE.ExtrudeGeometry(pf, { depth: 0.02, bevelEnabled: true, bevelSize: 0.018, bevelThickness: 0.014, bevelSegments: 2 }); for (const s of [-1, 1]) g.add(kunas(pg, med(0x868f92, { roughness: 0.55 }), [s * 1.77 + 0.01, 0.06, -1.24], [0, -Math.PI / 2, 0]));
  const u = grupe(deze(0.92, 0.09, 0.025, TAMSI), kunas(new THREE.SphereGeometry(0.075, 16, 12), TAMSI)); const diskas = new THREE.Mesh(new THREE.CircleGeometry(0.47, 40), new THREE.MeshBasicMaterial({ color: 0x59656a, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })); diskas.position.z = -0.01; u.add(diskas); u.position.set(0, 0.03, -1.43); g.add(u); g.userData.uodega = u;
  return g;
}
// Teo Shahedas: gynybinis dronas, kuris nusileidžia iš viršaus
export function teo() {
  const kun = med(0x2f8272, { roughness: 0.38, metalness: 0.1 }), tams = med(0x1f4f46, { roughness: 0.5 }), svies = med(0xf2f3ec, { roughness: 0.4 });
  const elips = (m, [x, y, z], [a, b, c]) => { const e = kunas(new THREE.SphereGeometry(1, 40, 26), m, [x, y, z]); e.scale.set(a, b, c); return e; };
  const g = grupe(elips(kun, [0, 0.4, 0], [0.36, 0.2, 0.6]), elips(svies, [0, 0.47, -0.06], [0.24, 0.17, 0.42]), elips(med(0x16262a, { roughness: 0.12, metalness: 0.3 }), [0, 0.42, 0.47], [0.2, 0.105, 0.16]));
  const akys = med(0xffd07a, { emissive: 0xffb23e, emissiveIntensity: 1.6 }); for (const s of [-1, 1]) g.add(elips(akys, [s * 0.075, 0.44, 0.605], [0.032, 0.032, 0.018]));
  // Minkštas apatinis žiedas – tik vaizdinė detalė
  g.add(kunas(new THREE.TorusGeometry(0.44, 0.062, 14, 48), tams, [0, 0.12, 0], [Math.PI / 2, 0, 0]), kunas(new THREE.CylinderGeometry(0.24, 0.4, 0.14, 36), kun, [0, 0.21, 0]));
  const sviesa = med(0x8ff0c8, { emissive: 0x39d39a, emissiveIntensity: 0.5 }); g.add(kunas(new THREE.TorusGeometry(0.44, 0.016, 8, 48), sviesa, [0, 0.182, 0], [Math.PI / 2, 0, 0])); g.userData.sviesa = sviesa;
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const x = a * 0.82, z = b * 0.72, kr = new THREE.CatmullRomCurve3([[a * 0.18, 0.42, b * 0.22], [a * 0.48, 0.5, b * 0.42], [x, 0.5, z]].map(q => new THREE.Vector3(...q)));
    const s = sraigtas(x, 0.55, z, 0.44); s.remove(s.children[1]); s.children[1].children.forEach(m => { m.castShadow = false; });
    g.add(kunas(new THREE.TubeGeometry(kr, 16, 0.045, 12), tams), s, kunas(new THREE.TorusGeometry(0.5, 0.026, 10, 44), svies, [x, 0.62, z], [Math.PI / 2, 0, 0]), new THREE.Mesh(new THREE.CircleGeometry(0.44, 36).rotateX(-Math.PI / 2).translate(x, 0.645, z), new THREE.MeshBasicMaterial({ color: 0xdfe9e6, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide })), elips(b > 0 ? sviesa : akys, [x, 0.46, z + b * 0.05], [0.03, 0.03, 0.03]));
    for (const r of [0.5, 2.6, 4.7]) g.add(kunas(new THREE.CapsuleGeometry(0.011, 0.4, 4, 8), svies, [x + Math.sin(r) * 0.25, 0.605, z + Math.cos(r) * 0.25], [Math.PI / 2, 0, -r]));
  }
  return g;
}
// --- Salono modeliai ---
const suapvalinta = (w, a, g, m, p, r = 0.12) => { // dėžė apvaliais kampais
  const f = new THREE.Shape(), x = w / 2 - r, y = g / 2 - r; f.absarc(x, y, r, 0, Math.PI / 2); f.absarc(-x, y, r, Math.PI / 2, Math.PI); f.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); f.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2);
  const geo = new THREE.ExtrudeGeometry(f, { depth: a - 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 8 }); geo.rotateX(-Math.PI / 2); geo.translate(0, -a / 2 + 0.03, 0);
  return kunas(geo, m, p);
};
const kojeles = (w, g, a) => grupe(...[-1, 1].flatMap(s => [cilindras(0.025, 0.025, g, TAMSI, [s * w / 2, -a, 0], [Math.PI / 2, 0, 0], 8), cilindras(0.02, 0.02, a, TAMSI, [s * w / 2.3, -a / 2, g * 0.28], [0, 0, s * 0.18], 8), cilindras(0.02, 0.02, a, TAMSI, [s * w / 2.3, -a / 2, -g * 0.28], [0, 0, s * 0.18], 8)]));

export function stebejimo() {
  const akis = grupe(rutulys(0.17, 0x26333a), cilindras(0.085, 0.085, 0.05, med(0x6fb0c4, { roughness: 0.15 }), [0, 0, 0.155], [Math.PI / 2, 0, 0])); akis.position.set(0, -0.24, 0.32);
  const spindulys = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.9, 40, 1, true), new THREE.MeshBasicMaterial({ color: 0x7cc3d6, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })); spindulys.position.set(0, -0.95, 0); const sp = grupe(spindulys); sp.rotation.x = -0.75; akis.add(sp);
  const g = grupe(suapvalinta(0.62, 0.26, 0.95, 0xe8ebe6, [0, 0, 0], 0.22), suapvalinta(0.36, 0.1, 0.5, 0x6d8a97, [0, 0.16, -0.08], 0.14), keturiSraigtai(1.05, 0.95, 0.12, 0.52), akis, kojeles(0.7, 0.8, 0.42));
  g.userData.veikti = (k, t) => { sp.visible = k > 0.02; const q = g.userData.ilgis || 1; if (q > 1) sp.rotation.x = 0.12; spindulys.scale.set(k * (1 + (q - 1) * 0.6), k * q, k * (1 + (q - 1) * 0.6)); spindulys.position.y = -0.95 * k * q; akis.rotation.y = Math.sin(t * 0.9) * 0.6 * k; }; return g;
}
export function tinklo() {
  const n = 10, geo = new THREE.BufferGeometry(), tsk = new Float32Array((n + 1) * n * 2 * 2 * 3); geo.setAttribute('position', new THREE.BufferAttribute(tsk, 3));
  const tinklas = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x35434a })); tinklas.frustumCulled = false;
  const g = grupe(suapvalinta(0.8, 0.3, 0.8, 0x6f8268, [0, 0, 0], 0.3), suapvalinta(0.5, 0.14, 0.5, 0x4c5b48, [0, 0.2, 0], 0.2), keturiSraigtai(1.15, 1.15, 0.14, 0.55), cilindras(0.24, 0.3, 0.26, 0xd9a53f, [0, -0.25, 0]), kojeles(0.95, 0.9, 0.5), tinklas);
  g.userData.veikti = (k, t) => {
    tinklas.visible = k > 0.02; let q = 0; const P = (i, j) => { const x = (i / n - 0.5) * 2, z = (j / n - 0.5) * 2, r = Math.hypot(x, z); return [x * (0.15 + 1.15 * k), -0.35 - k * 1.15 + r * r * 0.34 * k + Math.sin(t * 2 + x * 3 + z * 2) * 0.03 * k, z * (0.15 + 1.15 * k)]; };
    for (let i = 0; i <= n; i++) for (let j = 0; j < n; j++) for (const p of [P(i, j), P(i, j + 1), P(j, i), P(j + 1, i)]) { tsk[q++] = p[0]; tsk[q++] = p[1]; tsk[q++] = p[2]; } geo.attributes.position.needsUpdate = true;
  }; return g;
}
export function medicininis() {
  const kryz = (y, p = 0.253) => grupe(deze(0.26, 0.085, 0.01, 0xf7f8f5, [0, y, p]), deze(0.085, 0.26, 0.012, 0xf7f8f5, [0, y, p])), deg = grupe(suapvalinta(0.62, 0.42, 0.44, 0x2f7a6b, [0, 0, 0], 0.09), kryz(0), kryz(0, -0.253), deze(0.64, 0.03, 0.46, 0x245a50, [0, 0.1, 0]));
  const virve = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, -1, 0)]), new THREE.LineBasicMaterial({ color: 0x35434a }));
  const g = grupe(suapvalinta(0.6, 0.24, 1.15, 0xf3f4ef, [0, 0.05, 0], 0.2), suapvalinta(0.4, 0.08, 0.6, 0x2f7a6b, [0, 0.2, 0], 0.16), keturiSraigtai(1.3, 1.2, 0.18, 0.6), kojeles(1.05, 1, 0.62), deg, virve);
  for (const s of [-1, 1]) g.add(sraigtas(s * 1.32, 0.18, 0, 0.6), deze(1.3, 0.06, 0.09, TAMSI, [s * 0.66, 0.12, 0]));
  g.userData.veikti = k => { const q = (g.userData.ilgis || 1) * 0.95; deg.position.y = -0.32 - k * q; virve.position.y = -0.05; virve.scale.y = 0.05 + 0.2 + k * q; }; g.userData.dezute = v => { deg.visible = v; }; return g;
}
export function rysio() {
  const bangos = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 64), new THREE.MeshBasicMaterial({ color: 0xc9812f, transparent: true, depthWrite: false })); m.rotation.x = Math.PI / 2; return m; });
  const g = grupe(suapvalinta(0.55, 0.24, 0.55, 0xe8ebe6, [0, 0, 0], 0.24), kunas(new THREE.SphereGeometry(0.27, 30, 16, 0, 7, 0, 1.6), 0xb9713a, [0, 0.12, 0]), keturiSraigtai(0.95, 0.95, 0.1, 0.48), cilindras(0.014, 0.02, 0.72, TAMSI, [0, 0.68, 0], undefined, 10), rutulys(0.045, 0xf0b84a, [0, 1.05, 0]), kojeles(0.7, 0.7, 0.4), ...bangos);
  for (const s of [-1, 1]) g.add(cilindras(0.012, 0.012, 0.5, TAMSI, [s * 0.2, 0.42, -0.14], [0.2, 0, -s * 0.35], 8));
  g.userData.veikti = (k, t) => bangos.forEach((m, i) => { const f = (t * 0.35 + i / 4) % 1; m.visible = k > 0.02; m.position.y = 1.05; m.scale.setScalar(0.1 + f * 1.9); m.material.opacity = k * (1 - f) * 0.8; }); return g;
}
