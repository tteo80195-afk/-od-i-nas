// Paprasti procedūriniai modeliukai ant pakylų (telpa maždaug į 0,8 m kubą).
import * as THREE from 'three';
import { deze, cilindras, rutulys, grupe, kunas, med, sulieti } from './scena.js';
import { shahedas, teo, stebejimo } from './modeliai/dronai.js';
import { zmogus as figura, vientisas } from './modeliai/zmogus.js';
// Tie patys žmonės ir dronai kaip demo viduje, tik sumažinti
const FIG = {}; const zm = (rakt, k, x, z, { m = 0.3, y = 0, rot = 0 } = {}) => { FIG[rakt] ??= vientisas(figura({ zg: 0.045, liemene: null, ...k })); const f = new THREE.Mesh(FIG[rakt].geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 })); f.castShadow = true; f.scale.setScalar(m); const p = k.poza; f.position.y = p === 'sedi' ? -0.81 * m : p === 'tupi' ? -0.43 * m : p === 'guli' ? 0.125 * m : 0; if (p === 'guli') { f.rotation.x = -Math.PI / 2; f.position.z = 0.9 * m; } const g = grupe(f); g.position.set(x, y, z); g.rotation.y = rot; return g; };
const mazas = (g, m, p, r = [0, 0, 0]) => { g.scale.setScalar(m); g.position.set(...p); g.rotation.set(...r); return g; };
const GYD = { svarkas: [0x2f7a6b, 0x2a6e60, 0x378575], kelnes: [0x2f7a6b, 0x2a6e60, 0x378575], salmas: null };
const ziedas = (r, v, m, p, rot, lankas = Math.PI * 2) => kunas(new THREE.TorusGeometry(r, v, 10, 40, lankas), m, p, rot);
const sraigtas = (x, z, y = 0.06) => grupe(cilindras(0.012, 0.012, 0.08, 0x39464a, [x, y - 0.03, z]), cilindras(0.13, 0.13, 0.008, med(0xaebdb9, { transparent: true, opacity: 0.55 }), [x, y + 0.01, z]));
const zmogus = (sp, x, z, m = 1) => { const g = grupe(cilindras(0.045, 0.06, 0.2, sp, [0, 0.1, 0]), rutulys(0.045, 0xd9b79a, [0, 0.25, 0])); g.position.set(x, 0, z); g.scale.setScalar(m); return g; };

export const miniatiuros = {
  'dronu-salonas': () => grupe(mazas(stebejimo(), 0.27, [0, 0.3, 0])),
  'teo-shahedas': () => { const g = grupe(mazas(shahedas(), 0.25, [0, 0.2, 0]), mazas(teo(), 0.2, [0, 0.34, 0])); g.rotation.z = 0.22; return grupe(g); },
  evakavimas: () => {
    const t = new THREE.TextureLoader().load('vaizdai/evakavimas.webp'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const zem = kunas(new THREE.PlaneGeometry(0.88, 0.66), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), [0, 0.031, 0], [-Math.PI / 2, 0, 0]); zem.castShadow = false;
    const masina = (sp, st, x, z, k) => mazas(grupe(deze(0.2, 0.09, 0.1, sp, [0, 0.075, 0]), deze(0.07, 0.07, 0.095, sp, [0.12, 0.06, 0]), deze(0.02, 0.04, 0.08, 0x3a5560, [0.15, 0.08, 0]), deze(0.05, 0.055, 0.102, st, [-0.03, 0.08, 0]), ...[-0.06, 0.1].flatMap(x => [-0.05, 0.05].map(z => cilindras(0.024, 0.024, 0.02, 0x23292b, [x, 0.024, z], [Math.PI / 2, 0, 0], 12)))), 1.15, [x, 0.03, z], [0, k, 0]);
    const g = grupe(deze(0.94, 0.03, 0.72, 0x7b6148, [0, 0.015, 0]), zem, masina(0xf6f7f3, 0x2f7a6b, 0.08, 0.06, 0.05), masina(0x5f77b8, 0xdfe6f3, -0.24, -0.16, 1.3), zm('stovi', { poza: 'stovi', salmas: 0x59664f }, 0.3, -0.18, { m: 0.14, y: 0.03 }), zm('sedi', { poza: 'sedi', salmas: 0x59664f }, -0.32, 0.18, { m: 0.15, y: 0.03 })); return g;
  },
  'mediko-treniruoklis': () => grupe(deze(0.5, 0.02, 0.86, 0x7f8c68, [0, 0.01, 0]), zm('guli', { poza: 'guli', salmas: 0x59664f }, 0, 0, { m: 0.44, y: 0.02 }), zm('tupi', { poza: 'tupi', ...GYD }, 0.36, -0.12, { m: 0.44, rot: -Math.PI / 2 })),
  rusiavimas: () => grupe(...[['guli', 0xb9372b, -0.2, -0.05], ['sedi', 0xc98a12, 0.24, -0.16], ['stovi', 0x2f7a4c, 0.12, 0.24]].flatMap(([poza, sp, x, z]) => [cilindras(0.2, 0.2, 0.012, sp, [x, 0.008, z], undefined, 32), zm(poza, { poza, salmas: 0x59664f }, x, z, { m: poza === 'guli' ? 0.26 : 0.3, y: poza === 'sedi' ? 0.015 : 0.015 })])),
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
  'chirurgo-naktis': () => grupe(deze(0.62, 0.03, 0.24, 0xdfe6da, [0, 0.27, 0]), cilindras(0.03, 0.06, 0.26, 0x6b7672, [0, 0.13, 0]), cilindras(0.05, 0.13, 0.05, 0x53645f, [0, 0.66, 0]), cilindras(0.115, 0.115, 0.006, med(0xfff3cf, { emissive: 0xffe9a8, emissiveIntensity: 0.9 }), [0, 0.632, 0]), cilindras(0.008, 0.008, 0.2, 0x53645f, [0, 0.78, 0]),
    zm('gyd', { poza: 'stovi', ...GYD }, 0.05, -0.24, { m: 0.32 }), zm('stovi', { poza: 'stovi', salmas: 0x59664f }, 0.38, 0.05, { m: 0.32, rot: -1.6 })),
};
for (const k in miniatiuros) { const f = miniatiuros[k]; miniatiuros[k] = () => sulieti(f()); }
