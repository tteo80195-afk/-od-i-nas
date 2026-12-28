// Procedūriniai produktų modeliai. Pradžios taškas – lentynos paviršius, plotis apie 0,4.
import * as THREE from 'three';
import { med, kunas, deze, cilindras, grupe, apvaliDeze, sulieti } from '../../js/scena.js';

const X = Math.PI / 2, v2 = p => new THREE.Vector2(...p), M = (sp, k) => med(sp, { roughness: 0.55, side: THREE.DoubleSide, ...k });
const tekinta = (pr, sp, n = 18) => kunas(new THREE.LatheGeometry(new THREE.SplineCurve(pr.map(v2)).getPoints(pr.length * 3), n), M(sp, { side: THREE.DoubleSide }));
const lygi = (pr, sp, n = 22) => kunas(new THREE.LatheGeometry(pr.map(v2), n), M(sp, { side: THREE.DoubleSide }));
const ats = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const gumbas = (r, sp, sekla, amp = 0.09, [sx, sy, sz] = [1, 1, 1], det = 3) => { // nelygus vaisius ar gumbas
  const g = new THREE.IcosahedronGeometry(r, det), p = g.attributes.position, v = new THREE.Vector3(), b = sekla * 1.7;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const k = 1 + amp * (Math.sin(v.x * 3 + b) * Math.cos(v.y * 2.6 + b * 2) + 0.5 * Math.sin(v.z * 5 + b)); p.setXYZ(i, v.x * r * k * sx, v.y * r * k * sy, v.z * r * k * sz); }
  g.computeVertexNormals(); return kunas(g, M(sp));
};
const deti = (o, p, r = [0, 0, 0], m = 1) => { const g = grupe(o); g.position.set(...p); g.rotation.set(...r); g.scale.setScalar(m); return g; };
// Vienodi vienetai: suvartotą dalį paslepia piešimo riba, tad visiems reikia tos pačios sandaros
function vienetai(kurti, vietos, papildomai) {
  const visi = grupe(...vietos.map(([p, r, m], i) => deti(kurti(i), p, r, m))), g = sulieti(visi), mm = g.children[0], viso = mm.geometry.attributes.position.count, vnt = viso / vietos.length, is = grupe(g);
  if (papildomai) is.add(sulieti(papildomai));
  return { g: is, kiek: f => { mm.geometry.setDrawRange(0, Math.ceil(f * vietos.length - 0.08) * vnt); } };
}
// Indas ir jo turinys: turinys sėda žemyn
const inde = (indas, turinys, dugnas) => { const t = sulieti(turinys), g = grupe(sulieti(indas), t); t.position.y = dugnas; return { g, kiek: f => { t.scale.y = Math.max(0.12, f); t.visible = f > 0.04; } }; };

const obuolys = i => grupe(tekinta([[0.002, 0.018], [0.035, 0], [0.072, 0.03], [0.082, 0.082], [0.062, 0.128], [0.025, 0.134], [0.002, 0.112]], [0xa8b84a, 0xb9b04a, 0xb5553c][i % 3], 16), cilindras(0.004, 0.005, 0.045, M(0x5d4632), [0.004, 0.135, 0], [0, 0, 0.25], 6));
const pomidoras = () => grupe(tekinta([[0.002, 0.01], [0.04, 0], [0.08, 0.035], [0.084, 0.075], [0.058, 0.112], [0.02, 0.114], [0.002, 0.1]], 0xc8392b, 16), ...[0, 1, 2, 3, 4].map(k => kunas(new THREE.ConeGeometry(0.011, 0.058, 4), M(0x3f7a45), [Math.cos(k * 1.257) * 0.026, 0.114, Math.sin(k * 1.257) * 0.026], [0, -k * 1.257, -X * 0.86])));
const paprika = i => { const g = new THREE.LatheGeometry(new THREE.SplineCurve([[0.002, 0.006], [0.04, 0], [0.062, 0.05], [0.08, 0.13], [0.062, 0.172], [0.02, 0.166], [0.002, 0.15]].map(v2)).getPoints(18), 28), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), f = 1 - 0.1 * Math.pow(Math.abs(Math.cos(Math.atan2(z, x) * 2)), 6); p.setXYZ(k, x * f, p.getY(k), z * f); } g.computeVertexNormals(); return grupe(kunas(g, M([0xe08a26, 0xd9b22e, 0xc23b2e][i % 3], { roughness: 0.35, side: THREE.DoubleSide })), kunas(new THREE.CylinderGeometry(0.012, 0.018, 0.06, 8), M(0x4d7a3a, { roughness: 0.35, side: THREE.DoubleSide }), [0, 0.182, 0], [0.2, 0, 0.1])); };
const morka = () => grupe(tekinta([[0.002, 0], [0.012, 0.03], [0.024, 0.16], [0.036, 0.3], [0.034, 0.34], [0.002, 0.35]], 0xdb7629, 12), ...[-1, 0, 1].map(k => kunas(new THREE.ConeGeometry(0.01, 0.1, 5), M(0x5c8f45), [k * 0.012, 0.385, 0], [0, 0, -k * 0.35])));
const agurkas = () => grupe(tekinta([[0.002, 0], [0.026, 0.01], [0.038, 0.06], [0.041, 0.19], [0.036, 0.32], [0.022, 0.36], [0.002, 0.368]], 0x4f8443, 14), kunas(new THREE.SphereGeometry(0.012, 8, 6), M(0xb9c477), [0, 0.37, 0]));
const grybas = () => grupe(tekinta([[0.02, 0], [0.024, 0.03], [0.019, 0.07]], 0xefe5d3, 12), tekinta([[0.002, 0.064], [0.05, 0.058], [0.062, 0.076], [0.048, 0.108], [0.002, 0.124]], 0xd3bd9b, 16));
const kiausinis = i => tekinta([[0.002, 0], [0.036, 0.018], [0.046, 0.052], [0.034, 0.096], [0.002, 0.116]], i % 2 ? 0xe0bf9c : 0xe9cfb2, 14);
const svogunas = () => grupe(tekinta([[0.002, 0.008], [0.045, 0.004], [0.08, 0.045], [0.07, 0.092], [0.024, 0.125], [0.01, 0.165], [0.002, 0.17]], 0xc58a45, 16), kunas(new THREE.ConeGeometry(0.012, 0.02, 6), M(0xe8d7b0), [0, 0.0, 0]));
const lapas = (r, sp, k) => { const g = new THREE.SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, 1.0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), q = 1 + 0.1 * Math.sin(a * 5 + k); p.setXYZ(i, p.getX(i) * q, p.getY(i) * 0.6, p.getZ(i) * q * 0.72); } g.computeVertexNormals(); return kunas(g, M(sp, { side: THREE.DoubleSide })); };
const padeklas = (sp, w = 0.42, g = 0.3) => grupe(kunas(apvaliDeze(w, 0.035, g, 2, 0.015), M(sp), [0, 0.018, 0]), ...[-1, 1].flatMap(s => [kunas(apvaliDeze(0.02, 0.06, g, 1, 0.008), M(sp), [s * (w / 2 - 0.01), 0.035, 0]), kunas(apvaliDeze(w, 0.06, 0.02, 1, 0.008), M(sp), [0, 0.035, s * (g / 2 - 0.01)])]));
const pakelis = (sp, juosta, a) => { const st = new THREE.Shape([[-0.095, 0], [0.095, 0], [0, 0.085]].map(v2)); return grupe(deze(0.19, a, 0.19, M(sp), [0, a / 2, 0]), deze(0.194, a * 0.42, 0.194, M(juosta), [0, a * 0.36, 0]), kunas(new THREE.ExtrudeGeometry(st, { depth: 0.186, bevelEnabled: false }), M(sp), [0, a, -0.093]), deze(0.012, 0.055, 0.188, M(sp), [0, a + 0.095, 0]), kunas(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 14), M(juosta), [0.048, a + 0.055, 0.02], [0, 0, -0.73])); };
const butelis = (sp, dangt, a) => grupe(lygi([[0.002, 0], [0.085, 0.002], [0.092, 0.015], [0.092, a * 0.62], [0.07, a * 0.76], [0.038, a * 0.85], [0.036, a * 0.95]], sp), lygi([[0.0935, a * 0.18], [0.0935, a * 0.52]], dangt), kunas(new THREE.CylinderGeometry(0.044, 0.044, 0.05, 18), M(dangt), [0, a * 0.96, 0]));

const KRUVA = [[-0.12, 0, 0.06], [0.05, 0, 0.09], [-0.03, 0, -0.09], [0.15, 0, -0.05], [-0.18, 0, -0.08], [-0.02, 0.125, 0.0]];
export const PRODUKTAI = {
  obuoliai: () => vienetai(obuolys, KRUVA.map((p, i) => [p, [0.1 * (i % 3 - 1), i * 1.9, 0.08]])),
  pomidorai: () => vienetai(pomidoras, KRUVA.map((p, i) => [[p[0], p[1] * 0.88, p[2]], [0, i * 1.3, 0]])),
  paprika: () => vienetai(paprika, [[[-0.12, 0, 0.02], [0, 0.4, 0]], [[0.06, 0, 0.06], [0, 1.4, 0.05]], [[0.02, 0.075, -0.13], [X * 0.95, 0.5, 0.3]]]),
  morkos: () => vienetai(morka, [[[-0.18, 0.036, 0.1], [0, 0.1, -X]], [[-0.17, 0.036, 0.02], [0, -0.05, -X]], [[-0.18, 0.036, -0.06], [0, 0.06, -X]], [[-0.17, 0.095, 0.06], [0, 0.04, -X]], [[-0.16, 0.095, -0.02], [0, -0.09, -X]]]),
  agurkai: () => vienetai(agurkas, [[[-0.18, 0.042, 0.09], [0, 0.08, -X]], [[-0.18, 0.042, -0.01], [0, -0.04, -X]], [[-0.17, 0.112, 0.04], [0, 0.14, -X]]]),
  grybai: () => vienetai(grybas, [[-0.13, 0.03, 0.07], [0, 0.03, 0.08], [0.13, 0.03, 0.06], [-0.13, 0.03, -0.06], [0.01, 0.03, -0.06], [0.13, 0.03, -0.07], [-0.06, 0.11, 0.01], [0.07, 0.11, 0.0]].map((p, i) => [p, [0.25 * Math.sin(i * 2), i, 0.25 * Math.cos(i * 3)]]), padeklas(0x6f8fa0)),
  kiausiniai: () => vienetai(kiausinis, [-0.19, -0.115, -0.04, 0.035, 0.11, 0.185].flatMap(x => [[[x, 0.035, 0.055]], [[x, 0.035, -0.055]]]), grupe(kunas(apvaliDeze(0.48, 0.065, 0.26, 2, 0.02), M(0x8f9a96), [0, 0.033, 0]))),
  bulves: () => { const a = ats(5); return vienetai(i => gumbas(0.095, [0xb99b68, 0xc4a673, 0xad8f5d][i % 3], 3, 0.1, [1.25, 0.82, 0.95]), Array.from({ length: 13 }, (_, i) => { const s = i < 7 ? 0 : i < 11 ? 1 : 2, r = [0.22, 0.13, 0.05][s]; return [[Math.cos(i * 2.4) * r * (0.6 + a() * 0.6), 0.1 + s * 0.12, Math.sin(i * 2.4) * r * 0.75], [a(), a() * 6, a() * 0.5]]; })); },
  svogunai: () => vienetai(svogunas, [[-0.12, 0.02, 0.07], [0.08, 0.02, 0.08], [-0.02, 0.02, -0.08], [0.02, 0.12, 0.01]].map((p, i) => [p, [0.2 * Math.sin(i * 2), i, 0.3 * Math.cos(i)]])),
  vistiena: () => vienetai(i => gumbas(0.1, 0xe8b09c, 4, 0.12, [1.5, 0.46, 0.8]), [[[-0.02, 0.075, 0.055], [0, 0.15, 0]], [[0.03, 0.08, -0.06], [0, -0.2, 0.04]]], padeklas(0xf2f3ef)),
  farsas: () => { const a = ats(9); return inde(padeklas(0xf2f3ef), grupe(...Array.from({ length: 34 }, (_, i) => kunas(new THREE.CapsuleGeometry(0.014, 0.1 + a() * 0.08, 3, 6), M([0xb9574a, 0xc56a5a, 0xa94a40][i % 3]), [(a() - 0.5) * 0.24, 0.012 + Math.floor(i / 12) * 0.024, (a() - 0.5) * 0.16], [X, 0, (a() - 0.5) * 1.3 + X * (i % 2)]))), 0.035); },
  suris: () => { const f = new THREE.Shape([[0, 0], [0.4, 0.02], [0.4, 0.26]].map(v2)), g = new THREE.ExtrudeGeometry(f, { depth: 0.15, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }); g.rotateX(-X); g.translate(-0.2, 0.008, 0.14); const s = sulieti(grupe(kunas(g, M(0xe9c355)), ...[[-0.02, 0.09], [0.07, 0.05], [0.13, 0.11], [0.02, 0.045], [0.17, 0.05]].map(([x, y], i) => kunas(new THREE.SphereGeometry(0.014 + (i % 2) * 0.008, 10, 8), M(0xc79a34), [x, y + 0.008, 0.133 - (x + 0.2) * 0.05], [0, 0, 0])))); return { g: grupe(s), kiek: q => s.scale.setScalar(Math.cbrt(q)) }; },
  varske: () => inde(grupe(lygi([[0.002, 0], [0.13, 0], [0.155, 0.14], [0.163, 0.145]], 0xe9f0f2), lygi([[0.139, 0.03], [0.153, 0.115]], 0x4a86b0)), grupe(...Array.from({ length: 22 }, (_, i) => kunas(new THREE.IcosahedronGeometry(0.03, 1), M(0xfbf8ee), [Math.cos(i * 2.4) * 0.024 * Math.sqrt(i), 0.12 + (i % 3) * 0.008, Math.sin(i * 2.4) * 0.024 * Math.sqrt(i)])), cilindras(0.14, 0.125, 0.11, 0xfbf8ee, [0, 0.055, 0])), 0.008),
  grietine: () => ({ g: sulieti(grupe(lygi([[0.002, 0], [0.09, 0], [0.108, 0.17], [0.118, 0.175]], 0xf7f8f4), lygi([[0.0945, 0.035], [0.1055, 0.135]], 0x9c4a5c), cilindras(0.118, 0.118, 0.012, M(0xdfe4e4), [0, 0.18, 0]))), kiek() {} }),
  ryziai: () => inde(lygi([[0.002, 0.004], [0.08, 0], [0.085, 0.015], [0.15, 0.07], [0.178, 0.13], [0.17, 0.13], [0.14, 0.072], [0.002, 0.03]], 0x5f8891), grupe(...(a => Array.from({ length: 70 }, (_, i) => kunas(new THREE.CapsuleGeometry(0.007, 0.018, 2, 5), M(0xf7f4e8), [Math.cos(i * 2.4) * 0.0185 * Math.sqrt(i), 0.118 - i * 0.0004, Math.sin(i * 2.4) * 0.0185 * Math.sqrt(i)], [a() * 3, a() * 6, a() * 3])))(ats(3)), kunas(new THREE.SphereGeometry(0.155, 18, 8, 0, 7, 0, X), M(0xf3efe0), [0, 0.03, 0]).translateY(0)), 0.015),
  spinatai: () => vienetai(i => lapas(0.1, [0x3f7a45, 0x4d8a4c, 0x356b3f][i % 3], i), (a => Array.from({ length: 14 }, (_, i) => [[(a() - 0.5) * 0.28, 0.02 + Math.floor(i / 5) * 0.045, (a() - 0.5) * 0.2], [(a() - 0.5) * 1.1, a() * 6, (a() - 0.5) * 1.1]]))(ats(7)), padeklas(0xdfe6e2)),
  kopustas: () => { const s = sulieti(grupe(gumbas(0.19, 0xb5d09a, 2, 0.05, [1, 0.94, 1]), ...Array.from({ length: 6 }, (_, i) => { const g = new THREE.SphereGeometry(0.2, 14, 9, 0, 2.1, 0.45, 1.75), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const w = 1 + 0.045 * Math.sin(p.getY(k) * 45 + p.getX(k) * 26 + i); p.setXYZ(k, p.getX(k) * w, p.getY(k) * 0.96, p.getZ(k) * w); } g.computeVertexNormals(); return kunas(g, M(i % 2 ? 0x9dc07f : 0x8bb06f, { side: THREE.DoubleSide }), [0, 0, 0], [0, i * 1.07, 0.06 * (i % 3)]); }))); s.position.y = 0.185; return { g: grupe(s), kiek: q => { const m = Math.cbrt(q); s.scale.setScalar(m); s.position.y = 0.185 * m; } }; },
  duona: () => { // riekės nuo galo
    const f = new THREE.Shape(); f.moveTo(-0.13, 0); f.lineTo(0.13, 0); f.bezierCurveTo(0.17, 0.08, 0.19, 0.2, 0.09, 0.225); f.bezierCurveTo(0.04, 0.25, -0.04, 0.25, -0.09, 0.225); f.bezierCurveTo(-0.19, 0.2, -0.17, 0.08, -0.13, 0);
    const riek = () => { const p = new THREE.ExtrudeGeometry(f, { depth: 0.036, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 8 }), v = new THREE.ExtrudeGeometry(f, { depth: 0.05, bevelEnabled: false, curveSegments: 8 }); v.scale(0.9, 0.9, 1); v.translate(0, 0.012, -0.0075); return grupe(kunas(p, M(0x8f5c33)), kunas(v, M(0xd9b98c))); };
    return vienetai(riek, Array.from({ length: 9 }, (_, i) => [[-0.23 + i * 0.05, 0.008, 0], [0, X, 0]])); },
  pienas: () => ({ g: sulieti(pakelis(0xf5f8f8, 0x3f7fae, 0.36)), kiek() {} }),
  kefyras: () => ({ g: sulieti(butelis(0xf4f6f0, 0x5b9a6a, 0.46)), kiek() {} }),
};
// Spintelės prekės ant lentynos virš stalviršio
export const spintele = () => grupe(...[[-0.62, 0xe9d9a8, 0.34], [-0.32, 0xf4efe2, 0.28], [-0.05, 0xf7f7f4, 0.2]].map(([x, sp, a]) => grupe(cilindras(0.105, 0.105, a, M(sp), [x, a / 2, 0]), cilindras(0.11, 0.11, 0.04, M(0x9a7650), [x, a + 0.02, 0]))), (() => { const b = butelis(0xd2a83c, 0xe7d9a4, 0.5); b.position.set(0.24, 0, 0); return b; })());
// Paties įrašytas produktas: indelis su užrašu, dangtelio spalva pagal rūšį
const DANGTIS = { mesa: 0xa8483e, zuvis: 0x3f7fae, pienas: 0x6fa3c4, kiaus: 0xd9a85c, darzove: 0x5b9a5a, vaisius: 0xc2566b, kruopos: 0xb98a4a, duona: 0x8f5c33, kita: 0x6d7a78 };
export function savasIndas(r, pav) {
  const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = 256; c.height = 128; q.fillStyle = '#fbfaf5'; q.fillRect(0, 0, 256, 128); q.fillStyle = '#1d2b2b'; q.textAlign = 'center'; q.textBaseline = 'middle';
  const zod = pav.split(' '), eil = ['']; for (const z of zod) { const e = eil.at(-1); if (e && (e + ' ' + z).length > 11 && eil.length < 2) eil.push(z); else eil[eil.length - 1] = e ? e + ' ' + z : z; } let d = 52; do q.font = `640 ${d}px Commissioner, sans-serif`; while (Math.max(...eil.map(e => q.measureText(e).width)) > 236 && --d > 16); eil.forEach((e, i) => q.fillText(e, 128, 66 + (i - (eil.length - 1) / 2) * d * 1.05, 240));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const et = kunas(new THREE.PlaneGeometry(0.236, 0.118), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), [0, 0.082, 0.0985]), g = grupe(sulieti(grupe(kunas(apvaliDeze(0.28, 0.21, 0.19, 2, 0.03), M(0xe9eeec), [0, 0.105, 0]), kunas(apvaliDeze(0.295, 0.045, 0.205, 2, 0.015), M(DANGTIS[r] ?? DANGTIS.kita), [0, 0.225, 0]))), et);
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return { g, kiek() {} };
}
