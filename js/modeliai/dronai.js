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
