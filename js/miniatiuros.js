// Paprasti procedūriniai modeliukai ant pakylų (telpa maždaug į 0,8 m kubą).
import * as THREE from 'three';
import { deze, cilindras, rutulys, grupe, kunas, med } from './scena.js';
const ziedas = (r, v, m, p, rot, lankas = Math.PI * 2) => kunas(new THREE.TorusGeometry(r, v, 10, 40, lankas), m, p, rot);
const sraigtas = (x, z, y = 0.06) => grupe(cilindras(0.012, 0.012, 0.08, 0x39464a, [x, y - 0.03, z]), cilindras(0.13, 0.13, 0.008, med(0xaebdb9, { transparent: true, opacity: 0.55 }), [x, y + 0.01, z]));
const zmogus = (sp, x, z, m = 1) => { const g = grupe(cilindras(0.045, 0.06, 0.2, sp, [0, 0.1, 0]), rutulys(0.045, 0xd9b79a, [0, 0.25, 0])); g.position.set(x, 0, z); g.scale.setScalar(m); return g; };

export const miniatiuros = {
  'dronu-salonas': () => grupe(deze(0.2, 0.09, 0.28, 0x5d6f5a, [0, 0.3, 0]), rutulys(0.05, 0x26333a, [0, 0.26, 0.15]),
    deze(0.62, 0.02, 0.04, 0x39464a, [0, 0.31, 0], [0, 0.78, 0]), deze(0.62, 0.02, 0.04, 0x39464a, [0, 0.31, 0], [0, -0.78, 0]),
    ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => sraigtas(a * 0.22, b * 0.22, 0.37))),
  'teo-shahedas': () => {
    const trik = new THREE.Shape([[0, 0.34], [0.32, -0.22], [-0.32, -0.22]].map(t => new THREE.Vector2(...t)));
    const g = grupe(kunas(new THREE.ExtrudeGeometry(trik, { depth: 0.04, bevelEnabled: false }), 0x8b8f8c, [0, 0.2, 0], [Math.PI / 2, 0, 0]),
      deze(0.16, 0.06, 0.18, 0x2f7a6b, [0, 0.27, 0]), ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => sraigtas(a * 0.17, b * 0.15, 0.32)));
    g.rotation.z = 0.25; g.position.y = 0.05; return g;
  },
  evakavimas: () => grupe(deze(0.8, 0.03, 0.56, 0xb9c4a6, [0, 0.02, 0]), deze(0.8, 0.032, 0.07, 0xe9e6d8, [0, 0.021, 0.05], [0, 0.3, 0]),
    deze(0.2, 0.13, 0.12, 0xf3f5f2, [0.12, 0.13, 0.03], [0, 0.3, 0]), deze(0.08, 0.09, 0.115, 0x3a6b66, [0.25, 0.11, -0.01], [0, 0.3, 0]),
    zmogus(0xb1534a, -0.25, -0.14, 0.7), zmogus(0xc99a3c, -0.1, -0.18, 0.7), zmogus(0x4d8260, -0.27, 0.2, 0.7)),
  'mediko-treniruoklis': () => grupe(deze(0.5, 0.3, 0.2, 0x4e6a55, [0, 0.17, 0]), deze(0.52, 0.04, 0.22, 0x3b5241, [0, 0.33, 0]), ziedas(0.09, 0.018, 0x2c3a31, [0, 0.36, 0], [0, 0, 0], Math.PI),
    deze(0.15, 0.045, 0.01, 0xf3f5f2, [0, 0.17, 0.105]), deze(0.045, 0.15, 0.01, 0xf3f5f2, [0, 0.17, 0.106])),
  rusiavimas: () => grupe(...[0xb1534a, 0xc99a3c, 0x4d8260, 0x4a5357].map((s, i) => grupe(deze(0.15, 0.25, 0.015, 0xf3f5f2, [i * 0.19 - 0.285, 0.2, 0]), deze(0.15, 0.08, 0.017, s, [i * 0.19 - 0.285, 0.115, 0]), zmogus(s, i * 0.19 - 0.285, 0.14, 0.7)))),
  'rankos-tikslumas': () => {
    const t = new THREE.CatmullRomCurve3([[-0.32, 0.1, 0], [-0.15, 0.32, 0.05], [0.02, 0.12, 0], [0.18, 0.34, -0.05], [0.33, 0.16, 0]].map(p => new THREE.Vector3(...p)));
    return grupe(kunas(new THREE.TubeGeometry(t, 50, 0.014, 8), 0x2f7a6b), cilindras(0.012, 0.012, 0.28, 0xb7c1c3, [0.4, 0.29, 0], [0, 0, -0.5]), cilindras(0.02, 0.02, 0.12, 0x39464a, [0.49, 0.45, 0], [0, 0, -0.5]));
  },
  'ifc-skaitytuvas': () => grupe(deze(0.6, 0.34, 0.4, 0xeee6da, [0, 0.18, 0]), deze(0.66, 0.03, 0.46, 0x6d5847, [0, 0.365, 0]), deze(0.1, 0.2, 0.01, 0x7a5336, [0, 0.11, 0.203]),
    ...[-0.2, 0.2].flatMap(x => [deze(0.12, 0.11, 0.01, 0x7fa7b5, [x, 0.22, 0.203])]), deze(0.01, 0.12, 0.2, 0x7fa7b5, [0.303, 0.21, 0])),
  samata: () => grupe(...[0.12, 0.2, 0.3, 0.4].map((a, i) => deze(0.12, a, 0.12, [0xd6c3a8, 0xc3a27b, 0xa9805a, 0x7e5c3c][i], [i * 0.16 - 0.24, a / 2, 0]))),
  ziedas: () => grupe(ziedas(0.2, 0.026, med(0xd8b25c, { metalness: 0.6, roughness: 0.3 }), [0, 0.24, 0]), kunas(new THREE.OctahedronGeometry(0.075), med(0xbfe3ea, { roughness: 0.1, flatShading: true }), [0, 0.51, 0])),
  saldytuvas: () => grupe(deze(0.34, 0.6, 0.3, 0xf1f4f2, [0, 0.31, 0]), deze(0.35, 0.012, 0.31, 0xaebbb7, [0, 0.4, 0]), deze(0.02, 0.12, 0.03, 0x53645f, [0.12, 0.5, 0.16]), deze(0.02, 0.16, 0.03, 0x53645f, [0.12, 0.27, 0.16]),
    rutulys(0.065, 0xb1534a, [-0.3, 0.07, 0.1]), rutulys(0.055, 0xc99a3c, [-0.27, 0.06, -0.06]), cilindras(0.01, 0.045, 0.2, 0xd07b3a, [0.3, 0.05, 0.08], [0, 0, 1.4])),
  'chirurgo-naktis': () => grupe(kunas(new THREE.ConeGeometry(0.36, 0.34, 4), 0x5b6a55, [0, 0.18, 0], [0, 0.785, 0]), deze(0.1, 0.17, 0.02, 0xf5cf7a, [0, 0.09, 0.2], [-0.5, 0, 0]), rutulys(0.06, med(0xf5efd8, { emissive: 0xf5e6b0, emissiveIntensity: 0.5 }), [0.3, 0.48, -0.1])),
};
