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
// Atskrendantis dronas: supaprastintas trikampio sparno siluetas
export function shahedas() {
  const f = new THREE.Shape([[0, 1.7], [1.75, -1.15], [1.75, -1.45], [0.35, -1.2], [-0.35, -1.2], [-1.75, -1.45], [-1.75, -1.15]].map(p => new THREE.Vector2(...p)));
  const sp = 0x83898a;
  const sparnas = kunas(new THREE.ExtrudeGeometry(f, { depth: 0.1, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }), sp, [0, 0.05, 0], [Math.PI / 2, 0, 0]);
  const g = grupe(sparnas, kapsule(0.26, 2.3, 0x747b7d, [0, 0.03, 0.1], [Math.PI / 2, 0, 0]), deze(0.05, 0.5, 0.45, sp, [1.72, 0.1, -1.28]), deze(0.05, 0.5, 0.45, sp, [-1.72, 0.1, -1.28]));
  const u = grupe(deze(0.9, 0.1, 0.03, TAMSI)); u.position.set(0, 0.03, -1.5); g.add(u); g.userData.uodega = u;
  return g;
}
// Teo Shahedas: gynybinis dronas, kuris nusileidžia iš viršaus
export function teo() {
  const kun = 0x2f7a6b;
  return grupe(kapsule(0.32, 0.55, kun, [0, 0.38, 0], [Math.PI / 2, 0, 0]), rutulys(0.13, 0xf0b84a, [0, 0.44, 0.52]), keturiSraigtai(0.85, 0.75, 0.55, 0.5), cilindras(0.5, 0.56, 0.12, 0x245a50, [0, 0.1, 0], undefined, 30));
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
  g.userData.veikti = (k, t) => { sp.visible = k > 0.02; spindulys.scale.set(k, k, k); spindulys.position.y = -0.95 * k; akis.rotation.y = Math.sin(t * 0.9) * 0.6 * k; }; return g;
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
  g.userData.veikti = k => { deg.position.y = -0.32 - k * 0.95; virve.position.y = -0.05; virve.scale.y = 0.05 + 0.2 + k * 0.95; }; return g;
}
export function rysio() {
  const bangos = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 64), new THREE.MeshBasicMaterial({ color: 0xc9812f, transparent: true, depthWrite: false })); m.rotation.x = Math.PI / 2; return m; });
  const g = grupe(suapvalinta(0.55, 0.24, 0.55, 0xe8ebe6, [0, 0, 0], 0.24), kunas(new THREE.SphereGeometry(0.27, 30, 16, 0, 7, 0, 1.6), 0xb9713a, [0, 0.12, 0]), keturiSraigtai(0.95, 0.95, 0.1, 0.48), cilindras(0.014, 0.02, 0.72, TAMSI, [0, 0.68, 0], undefined, 10), rutulys(0.045, 0xf0b84a, [0, 1.05, 0]), kojeles(0.7, 0.7, 0.4), ...bangos);
  for (const s of [-1, 1]) g.add(cilindras(0.012, 0.012, 0.5, TAMSI, [s * 0.2, 0.42, -0.14], [0.2, 0, -s * 0.35], 8));
  g.userData.veikti = (k, t) => bangos.forEach((m, i) => { const f = (t * 0.35 + i / 4) % 1; m.visible = k > 0.02; m.position.y = 1.05; m.scale.setScalar(0.1 + f * 1.9); m.material.opacity = k * (1 - f) * 0.8; }); return g;
}
