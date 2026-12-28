// Karo chirurgo nakties vaizdas: palapinė, daiktai, žmonės ir šviesos. Istorijos tekstas – demo.js
import * as THREE from 'three';
import { med, kunas, deze, cilindras, rutulys, grupe, sulieti, apvaliDeze } from '../../js/scena.js';
import { zmogus, vientisas } from '../../js/modeliai/zmogus.js';
import { atsit } from '../../js/modeliai/aplinka.js';

const X = Math.PI / 2, tris = (a, k = 0.88, d = 1.1) => [a, new THREE.Color(a).multiplyScalar(k).getHex(), new THREE.Color(a).multiplyScalar(d).getHex()];
// Brezentas su raukšlėmis: plokštuma, kurios taškai šiek tiek išlenkti
function brezentas(w, a, m, kiek = 0.05, sekla = 1) {
  const g = new THREE.PlaneGeometry(w, a, Math.ceil(w * 7), Math.ceil(a * 6)), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, (Math.sin(x * 5.1 + sekla + Math.sin(y * 2.3 + sekla) * 0.8) * 0.55 + Math.sin(x * 11.3 + y * 1.9 + sekla * 3) * 0.25 + Math.sin(y * 3.1 + sekla) * 0.3) * kiek); }
  g.computeVertexNormals(); const k = new THREE.Mesh(g, m); k.receiveShadow = true; return k;
}
// Antklodė ant gulinčio (galva ties −x)
function antklode(spalva, nuo = -0.36, sekla = 2) {
  const g = new THREE.PlaneGeometry(1.4, 1.24, 48, 42), p = g.attributes.position, s = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + 0.7 + nuo, w = p.getY(i), aw = Math.abs(w), pedos = Math.exp(-(((x - 0.84) / 0.1) ** 4)), kunasH = 0.27 - 0.06 * s(-0.2, 0.5, x) + 0.14 * pedos, pl = 0.12 * pedos, kojos = 1 - 0.16 * s(0.1, 0.4, x) * Math.exp(-((w / 0.055) ** 2));
    let y = kunasH * kojos * (1 - s(0.12 + pl, 0.33 + pl, aw)) + 0.19 * (1 - s(0.47, 0.56, aw)) * s(0.12 + pl, 0.33 + pl, aw) - 0.17 * s(0.49, 0.62, aw); y *= 1 - 0.8 * s(0.95, 1.05, x);
    y += (Math.sin(w * 31 + x * 13 + sekla) * 0.5 + Math.sin(x * 27 - w * 11 + sekla) * 0.5) * 0.008; p.setXYZ(i, x, y + 0.012, w);
  }
  g.computeVertexNormals(); const k = new THREE.Mesh(g, med(spalva, { side: THREE.DoubleSide, roughness: 1 })); k.castShadow = k.receiveShadow = true; return k;
}

const DARBO = { rieszas: [0.13, 1.1, 0.36], alkune: [0.27, 1.17, 0.1] }, LAIKO = { rieszas: [-0.02, 1.2, 0.2], alkune: [0.27, 1.16, 0.08] };
// Sėdi ant dėžės: klubai virš kulnų, kūnas nuleidžiamas per SEDI_Y
const SEDI = { klubas: [0.09, 0.93, 0], kelis: [0.115, 0.93, 0.42], kulksnis: [0.125, 0.51, 0.41] }, SEDI_Y = -0.43, spr = p => ({ ...SEDI, ...p });
function figura(k, kauke) { // k.galva – galvos pokrypis: žemyn, į šoną, į petį
  const z = zmogus({ zg: 0.0235, salmas: null, liemene: null, ...k }); if (k.galva) z.galva.rotation.set(...k.galva); if (k.poza === 'guli') z.uzmerkti(k.akys !== 1);
  if (kauke) { const m = kunas(new THREE.SphereGeometry(1, 18, 12), med(0xbfd9de), [0, 0.078, 0.046]); m.scale.set(0.066, 0.05, 0.062); z.galva.add(m); }
  const m = vientisas(z), g = grupe(m); m.morphTargetInfluences = [0]; g.userData.kunas = m; return g;
}
function gulintis(k, sp, nuo) { // galva ties −x, y=0 – paviršius po žmogumi
  const f = figura({ poza: 'guli', ...k }), m = f.userData.kunas; m.rotation.x = -X; m.position.set(0, 0.125, 0.9); const v = grupe(f); f.rotation.y = X; const pag = kunas(apvaliDeze(0.34, 0.09, 0.44, 4, 0.04), 0xd9d8cc, [-0.76, 0.0, 0]); v.add(pag, antklode(sp, nuo)); v.userData.kunas = m; return v;
}

export function palapine(P) {
  const { scene } = P, rnd = atsit(5), stat = grupe(), S = (...o) => stat.add(...o);
  const br = med(0x616b54, { side: THREE.DoubleSide, roughness: 1 });
  // Grindys: drėgna žemė ir lentos
  const zem = kunas(new THREE.PlaneGeometry(24, 20), med(0x3d3a30, { roughness: 0.8 }), [0, -0.05, 0], [-X, 0, 0]); zem.castShadow = false; scene.add(zem);
  for (let i = 0; i < 17; i++) { const z = -2.85 + i * 0.36; let x = -4; while (x < 3.95) { const w = Math.min(1.5 + rnd() * 1.3, 4 - x), v = 0.8 + rnd() * 0.32; S(deze(w - 0.012, 0.05, 0.345, new THREE.Color(0x71604a).multiplyScalar(v).getHex(), [x + w / 2, -0.026 + rnd() * 0.004, z])); x += w; } }
  // Sienos, stogas ir durų anga
  const deti = (m, p, r) => { m.position.set(...p); if (r) m.rotation.set(...r); scene.add(m); return m; };
  deti(brezentas(5.95, 2.2, br, 0.05, 1), [-1.03, 1.1, -3]); deti(brezentas(0.75, 2.2, br, 0.04, 4), [3.65, 1.1, -3]); deti(brezentas(1.4, 0.3, br, 0.02, 7), [2.62, 2.05, -3]);
  const sk = new THREE.Shape([[-4, 2.2], [4, 2.2], [0, 3.6]].map(t => new THREE.Vector2(...t))); deti(new THREE.Mesh(new THREE.ShapeGeometry(sk), br), [0, 0, -3]);
  for (const s of [-1, 1]) { deti(brezentas(6.6, 2.2, br, 0.06, s + 3), [s * 4, 1.1, 0.1], [0, -s * X, 0]); const st = deti(brezentas(4.3, 6.6, br, 0.05, s + 9), [s * 2, 2.9, 0.1], [-X, s * 0.336, 0]); st.rotation.order = 'XYZ'; }
  for (const x of [-3.9, 0, 3.9]) S(cilindras(0.035, 0.035, x ? 2.2 : 3.6, 0x8d8268, [x, x ? 1.1 : 1.8, -2.88])); S(cilindras(0.03, 0.03, 6.2, 0x8d8268, [0, 3.52, 0], [X, 0, 0]));
  const uzl = [brezentas(0.34, 2, br, 0.07, 2), brezentas(0.3, 2, br, 0.07, 5)]; deti(uzl[0], [2.08, 1, -2.95], [0, 0.5, 0.03]); deti(uzl[1], [3.17, 1, -2.95], [0, -0.5, -0.03]);
  // Už durų: dangus, miškas, lietus
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g2 = c.getContext('2d'), tl = new THREE.CanvasTexture(c); tl.colorSpace = THREE.SRGBColorSpace;
  const piestiLauka = r => { const G = g2.createLinearGradient(0, 0, 0, 128), m = (a, b) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), r).getHexString(); G.addColorStop(0, m(0x16222e, 0xf0c79a)); G.addColorStop(0.62, m(0x24333f, 0xf6e3c4)); G.addColorStop(0.63, m(0x141c1c, 0x7d8166)); G.addColorStop(1, m(0x10160f, 0x6d6a52)); g2.fillStyle = G; g2.fillRect(0, 0, 64, 128); g2.fillStyle = m(0x0d1413, 0x59624f); for (let i = 0; i < 9; i++) { const x = i * 8 + (i % 3) * 2, a = 26 + (i * 37 % 19); g2.beginPath(); g2.moveTo(x - 7, 84); g2.lineTo(x, 84 - a); g2.lineTo(x + 7, 84); g2.fill(); } tl.needsUpdate = true; };
  piestiLauka(0); const laukas = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3), new THREE.MeshBasicMaterial({ map: tl, fog: false })); laukas.position.set(2.7, 1.2, -4.4); scene.add(laukas);
  const LN = 120, lp = new Float32Array(LN * 6), lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(lp, 3)); const las = Array.from({ length: LN }, () => [1.5 + rnd() * 2.3, rnd() * 2.4, -3.2 - rnd() * 1.1, 0.8 + rnd() * 0.5]);
  const lietus = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xb9cbd6, transparent: true, opacity: 0.5, fog: false })); lietus.frustumCulled = false; scene.add(lietus);

  // Operacinis stalas, instrumentai, dėžės
  S(kunas(apvaliDeze(2.04, 0.07, 0.8, 4, 0.03), 0x86999a, [0, 0.89, 0]), kunas(apvaliDeze(1.5, 0.012, 0.84, 2, 0.006), 0x5f8d88, [0.2, 0.925, 0]), deze(1.9, 0.05, 0.05, 0x7e8a88, [0, 0.83, 0.3]), deze(1.9, 0.05, 0.05, 0x7e8a88, [0, 0.83, -0.3]), cilindras(0.07, 0.07, 0.72, 0x7e8a88, [0, 0.47, 0]), cilindras(0.3, 0.36, 0.08, 0x66716f, [0, 0.05, 0], undefined, 28));
  const lova = (x, z, r) => { const g = grupe(kunas(apvaliDeze(1.98, 0.07, 0.72, 3, 0.03), 0x7d8570, [0, 0.42, 0]), ...[-1, 1].flatMap(s => [cilindras(0.022, 0.022, 2.1, 0x8a8f86, [0, 0.42, s * 0.36], [0, 0, X], 10), ...[-0.72, 0.72].flatMap(a => [cilindras(0.018, 0.018, 0.55, 0x6b7270, [a, 0.21, 0], [s * 0.85, 0, 0], 8)])])); g.position.set(x, 0, z); g.rotation.y = r; S(g); };
  lova(-2.75, -1.75, 0.1); lova(-2.75, 0.2, -0.06); lova(2.65, 0.5, 0.06); lova(-2.75, 2.0, 0.04);
  const dez = (x, y, z, w, a, d, sp, r = 0, kr) => { const g = grupe(kunas(apvaliDeze(w, a, d, 3, 0.015), sp, [0, a / 2, 0]), deze(w + 0.012, 0.022, d + 0.012, new THREE.Color(sp).multiplyScalar(0.8).getHex(), [0, a * 0.78, 0]), deze(0.07, 0.05, 0.02, 0x4a4f45, [0, a * 0.74, d / 2 + 0.008])); if (kr) g.add(deze(0.05, 0.16, 0.006, 0xf0f0ea, [w * 0.28, a * 0.42, d / 2 + 0.004]), deze(0.16, 0.05, 0.007, 0xf0f0ea, [w * 0.28, a * 0.42, d / 2 + 0.004])); g.position.set(x, y, z); g.rotation.y = r; S(g); };
  dez(1.45, 0, -2.5, 0.72, 0.46, 0.5, 0x55704f, 0.06, 1); dez(1.42, 0.46, -2.52, 0.55, 0.34, 0.42, 0x7d6c4c, -0.1); dez(-1.45, 0, -2.6, 0.8, 0.42, 0.46, 0x7d6c4c, 0.04); dez(-0.62, 0, -2.62, 0.6, 0.6, 0.44, 0x55704f, -0.05, 1); dez(3.35, 0, 1.75, 0.7, 0.44, 0.5, 0x7d6c4c, 0.3); dez(3.4, 0.44, 1.78, 0.5, 0.3, 0.4, 0x6d7a5c, 0.1, 1);
  for (let i = 0; i < 4; i++) S(kunas(apvaliDeze(0.62 - i * 0.015, 0.075, 0.4, 4, 0.03), [0x8c7c62, 0x6f7f74, 0x9a8f7a, 0x7b6d73][i], [-1.45, 0.46 + i * 0.075, -2.6], [0, rnd() * 0.16 - 0.08, 0]));
  // Instrumentų staliukas
  const tr = grupe(kunas(apvaliDeze(0.62, 0.025, 0.42, 3, 0.012), med(0xb9c4c4, { metalness: 0.5, roughness: 0.35 }), [0, 0.86, 0]), ...[[-0.27, -0.17], [0.27, -0.17], [-0.27, 0.17], [0.27, 0.17]].map(([a, b]) => cilindras(0.012, 0.012, 0.86, 0x8c9796, [a, 0.43, b], undefined, 8)), deze(0.54, 0.008, 0.34, 0xcfe0dc, [0, 0.877, 0]));
  for (let i = 0; i < 6; i++) { const m = med(0xdfe6e6, { metalness: 0.7, roughness: 0.25 }), a = 0.12 + rnd() * 0.05; tr.add(cilindras(0.005, 0.004, a, m, [-0.2 + i * 0.075, 0.886, -0.02 + rnd() * 0.03], [X, 0, 0.1 * (rnd() - 0.5)], 6), ...(i % 2 ? [kunas(new THREE.TorusGeometry(0.014, 0.0035, 6, 14), m, [-0.2 + i * 0.075, 0.886, 0.08], [X, 0, 0])] : [])); }
  tr.add(cilindras(0.075, 0.055, 0.045, med(0xc9d2d2, { metalness: 0.5, roughness: 0.3 }), [0.17, 0.9, -0.08], undefined, 24)); tr.position.set(-1.25, 0, -0.62); tr.rotation.y = 0.35; S(tr);
  // Lašelinė, laikrodis, arbata, malkos, degalų bakas
  S(cilindras(0.012, 0.012, 1.9, 0x9aa5a4, [-1.2, 0.95, 0.42], undefined, 8), cilindras(0.16, 0.2, 0.03, 0x6b7674, [-1.2, 0.015, 0.42]), deze(0.2, 0.012, 0.012, 0x9aa5a4, [-1.13, 1.88, 0.42]));
  const mais = kunas(apvaliDeze(0.1, 0.17, 0.035, 4, 0.016), new THREE.MeshStandardMaterial({ color: 0xe8efe6, transparent: true, opacity: 0.75, roughness: 0.2 }), [-1.05, 1.77, 0.42]); scene.add(mais, kunas(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-1.05, 1.68, 0.42], [-1.04, 1.4, 0.43], [-0.86, 1.16, 0.46], [-0.42, 1.03, 0.42]].map(a => new THREE.Vector3(...a))), 24, 0.004, 6), 0xe3e8e0));
  const laikr = grupe(cilindras(0.17, 0.17, 0.04, 0x3c423c, [0, 0, 0], [X, 0, 0], 36), cilindras(0.15, 0.15, 0.042, 0xf1efe6, [0, 0, 0.002], [X, 0, 0], 36)); for (let i = 0; i < 12; i++) laikr.add(deze(0.008, i % 3 ? 0.014 : 0.026, 0.004, 0x2a2f2c, [Math.sin(i * 0.5236) * 0.128, Math.cos(i * 0.5236) * 0.128, 0.025], [0, 0, -i * 0.5236])); laikr.position.set(0.75, 1.95, -2.86); S(laikr);
  const rod = [[0.075, 0.011], [0.115, 0.007]].map(([a, w]) => { const g = grupe(deze(w, a, 0.004, 0x1f2523, [0, a / 2 - 0.01, 0])); g.position.set(0.75, 1.95, -2.828); scene.add(g); return g; });
  const bakas = grupe(kunas(apvaliDeze(0.34, 0.42, 0.17, 4, 0.03), 0x8f3b2c, [0, 0.21, 0]), deze(0.2, 0.025, 0.03, 0x742e22, [0, 0.46, 0]), cilindras(0.025, 0.025, 0.05, 0x2a2f2c, [0.12, 0.44, 0])); bakas.position.set(0.35, 0, -2.55); S(bakas);
  // Šildytuvas
  S(cilindras(0.17, 0.2, 0.1, 0x3b423e, [-1.75, 0.05, 1.1], undefined, 24), cilindras(0.19, 0.17, 0.05, 0x3b423e, [-1.75, 0.6, 1.1], undefined, 24), ...Array.from({ length: 10 }, (_, i) => cilindras(0.006, 0.006, 0.48, 0x59625d, [-1.75 + Math.cos(i * 0.628) * 0.175, 0.34, 1.1 + Math.sin(i * 0.628) * 0.175], undefined, 6)));
  const kait = new THREE.MeshBasicMaterial({ color: 0xff7a2e }), kaitra = cilindras(0.11, 0.11, 0.42, kait, [-1.75, 0.33, 1.1], undefined, 20); kaitra.castShadow = false; scene.add(kaitra);
  // Žibintas ant dėžės
  S(cilindras(0.06, 0.07, 0.04, 0x3c423c, [3.4, 0.76, 1.7]), cilindras(0.03, 0.06, 0.04, 0x3c423c, [3.4, 0.93, 1.7])); const zibas = cilindras(0.045, 0.045, 0.13, new THREE.MeshBasicMaterial({ color: 0xffd596 }), [3.4, 0.845, 1.7]); zibas.castShadow = false; scene.add(zibas);
  // Neštuvai ant grindų
  const nest = (x, z, r) => { const g = grupe(kunas(apvaliDeze(1.95, 0.03, 0.6, 3, 0.012), 0x73795f, [0, 0.13, 0]), ...[-1, 1].flatMap(s => [cilindras(0.02, 0.02, 2.4, 0x8d7450, [0, 0.13, s * 0.3], [0, 0, X], 10), ...[-0.7, 0.7].map(a => deze(0.05, 0.12, 0.03, 0x59625d, [a, 0.06, s * 0.3]))])); g.position.set(x, 0, z); g.rotation.y = r; const m = sulieti(g); m.position.copy(g.position); m.rotation.copy(g.rotation); m.visible = false; scene.add(m); return m; };
  const N = { grindu: nest(-1.2, 1.45, 0.12), durys: nest(2.05, -1.35, 0.25) };
  scene.add(sulieti(stat));

  // Žmonės
  const gyd = sp => ({ svarkas: tris(sp, 0.94, 1.05), kelnes: tris(sp, 0.9, 1), plaukai: sp, batai: 0x2f3432, dirzas: new THREE.Color(sp).multiplyScalar(0.8).getHex() });
  const seda = (k, kauke) => { const v = figura(k, kauke); v.userData.kunas.position.y = SEDI_Y; return v; }, prideti = (v, ...o) => { v.add(...o); return v; }, tvarstis = () => kunas(apvaliDeze(0.24, 0.13, 0.03, 3, 0.012), 0xe6e2d4, [-0.12, 1.17, 0.17], [0, 0.15, 0.12]);
  const zibin = () => { const g = grupe(cilindras(0.018, 0.018, 0.15, 0x2a2f2c, [0, 0, 0], [X, 0, 0]), cilindras(0.026, 0.02, 0.04, 0x2a2f2c, [0, 0, 0.09], [X, 0, 0]), cilindras(0.022, 0.022, 0.004, new THREE.MeshBasicMaterial({ color: 0xffffff }), [0, 0, 0.112], [X, 0, 0])); g.position.set(-0.12, 1.36, 0.47); g.rotation.x = 0.4; return g; };
  const puodelis = (x, y, z) => grupe(cilindras(0.045, 0.036, 0.075, 0xd8d3c4, [x, y, z], undefined, 20), cilindras(0.04, 0.04, 0.004, 0x7a4a22, [x, y + 0.032, z], undefined, 20), kunas(new THREE.TorusGeometry(0.022, 0.006, 8, 16), 0xd8d3c4, [x + 0.055, y, z]));
  const TOMAS = { svarkas: tris(0xb9b9a6, 0.93, 1.05), plaukai: 0x5a3f28 }, ONA = { svarkas: tris(0x7e5567, 0.9, 1.1), plaukai: 0xc9c7c0, oda: 0xe0bfa4 }, PRIESAS = { svarkas: tris(0x5a5348, 0.8, 1.25), kelnes: tris(0x4f4a42), plaukai: 0x2b2420, oda: 0xdcb596 }, IEVA = gyd(0x8fb8b0), TU = gyd(0x3f8a80), VAIR = { svarkas: tris(0x5d5a4a), kelnes: tris(0x4a4a44), plaukai: 0x353a30 }, SAVAS = { desine: LAIKO, kaire: { rieszas: [0.02, 1.17, 0.23], alkune: [0.28, 1.15, 0.06] }, plaukai: 0x6b4a2c };
  const KURTI = {
    tomas: () => gulintis(TOMAS, 0x8a9c9c), tomasBudi: () => gulintis({ ...TOMAS, akys: 1, galva: [0.12, -0.75, 0] }, 0x8a9c9c), ona: () => gulintis(ONA, 0xb7a988), onaBudi: () => gulintis({ ...ONA, akys: 1, galva: [0.1, -0.7, 0] }, 0xb7a988),
    priesas: () => gulintis(PRIESAS, 0x7d7b72, -0.2), priesasBudi: () => gulintis({ ...PRIESAS, akys: 1, galva: [0.18, -0.7, 0] }, 0x7d7b72, -0.2), kitas: () => gulintis({ svarkas: tris(0xa9a48c), plaukai: 0x3a2f28 }, 0x6f7f74), kitas2: () => gulintis({ svarkas: tris(0xa9a48c), plaukai: 0x8a6a42 }, 0x7b6d73, -0.3),
    savas: () => prideti(figura({ ...SAVAS, galva: [0.2, 0.2, 0] }), tvarstis()), savasSedi: () => { const t = tvarstis(); t.position.y += SEDI_Y; return prideti(seda({ ...SAVAS, desine: spr(LAIKO), kaire: spr(SAVAS.kaire), galva: [0.16, -0.35, 0] }), t); },
    onaSedi: () => seda({ poza: 'stovi', ...ONA, kelnes: tris(0x4d4a55), kaire: spr({ rieszas: [0.09, 1.02, 0.3], alkune: [0.26, 1.16, 0.05] }), desine: spr({ rieszas: [0.09, 1.0, 0.33], alkune: [0.26, 1.16, 0.05] }), galva: [0.05, 0.5, 0] }),
    tu: () => figura({ ...TU, kaire: DARBO, desine: DARBO, galva: [0.38, 0, 0] }, true), tuRamus: () => figura({ ...TU, kaire: { rieszas: [0.22, 0.92, 0.12] }, galva: [0.12, 0.2, 0] }), ieva: () => figura({ ...IEVA, kaire: DARBO, desine: { rieszas: [0.1, 1.02, 0.34] }, galva: [0.34, 0.1, 0] }, true), ievaTupi: () => figura({ poza: 'tupi', ...IEVA, galva: [0.3, 0, 0] }, true),
    ievaStovi: () => figura({ ...IEVA, kaire: { rieszas: [0.05, 1.05, 0.2], alkune: [0.26, 1.13, 0.02] }, desine: { rieszas: [0.05, 1.02, 0.22], alkune: [0.26, 1.12, 0.02] }, galva: [0.42, 0, 0] }),
    ievaSedi: () => prideti(seda({ ...IEVA, kaire: spr({ rieszas: [0.05, 1.12, 0.27], alkune: [0.25, 1.14, 0.06] }), desine: spr({ rieszas: [0.05, 1.12, 0.27], alkune: [0.25, 1.14, 0.06] }), galva: [0.3, 0.12, 0] }), puodelis(0, 0.72, 0.33)), ievaDuoda: () => prideti(figura({ ...IEVA, desine: { rieszas: [0.06, 1.12, 0.4], alkune: [0.25, 1.14, 0.12] }, galva: [0.12, 0, 0] }), puodelis(-0.05, 1.18, 0.46)),
    ievaSviecia: () => prideti(figura({ ...IEVA, desine: { rieszas: [0.1, 1.33, 0.4], alkune: [0.27, 1.17, 0.12] }, galva: [0.3, 0, 0] }, true), zibin()),
    ievaMiega: () => gulintis({ ...IEVA, galva: [0, 0.5, 0] }, 0x4f4a3e, -0.3), vairuotojas: () => prideti(figura({ ...VAIR, desine: { rieszas: [0.1, 1.33, 0.4], alkune: [0.27, 1.17, 0.12] }, galva: [0.25, 0, 0] }), zibin()), vairuotojasRamus: () => figura({ ...VAIR, desine: { rieszas: [0.17, 1.06, 0.2], alkune: [0.27, 1.14, -0.02] }, galva: [0.3, 0.15, 0] }),
  };
  // Figūra sukuriama tik tada, kai jos pirmą kartą prireikia: demo atsidaro greičiau
  const Z = {}, z = v => { if (!Z[v]) { Z[v] = KURTI[v](); Z[v].visible = false; scene.add(Z[v]); } return Z[v]; };
  // Smulkmenos: dėžė sėdėti, guolis iš dėžių, puodelis, striukė su švilpuku, užrašai
  const dk = (x, y, zz, w, a, d, sp, r = 0) => { const m = kunas(apvaliDeze(w, a, d, 3, 0.015), sp, [x, y + a / 2, zz], [0, r, 0]); return m; }, svilp = () => grupe(cilindras(0.011, 0.012, 0.075, 0xb98a52, [0, 0, 0], [0, 0, X], 14), cilindras(0.0045, 0.0045, 0.004, 0x3a2614, [0.008, 0.0105, 0], undefined, 10), deze(0.012, 0.004, 0.012, 0x3a2614, [-0.022, 0.0095, 0]), cilindras(0.0125, 0.0125, 0.005, 0x8e6535, [0.03, 0, 0], [0, 0, X], 14));
  const uzr = document.createElement('canvas'); uzr.width = 512; uzr.height = 360; const uzT = new THREE.CanvasTexture(uzr); uzT.colorSpace = THREE.SRGBColorSpace; uzT.anisotropy = 4;
  const uzrasai = grupe(deze(0.44, 0.02, 0.32, 0x3d4a45, [0, 0.01, 0]), kunas(new THREE.PlaneGeometry(0.41, 0.29), new THREE.MeshStandardMaterial({ map: uzT, roughness: 0.9 }), [0, 0.0215, 0], [-X, 0, 0]), cilindras(0.005, 0.005, 0.15, 0x243b52, [0.12, 0.028, 0.1], [0, 0.5, X], 10)); uzrasai.children[1].castShadow = false;
  // Užrašai be žodžių: brūkšneliai ir laikai; tuščia eilutė ir švilpuko piešinys – tik jei jie yra istorijoje
  const rasyti = ({ tuscia, svilpukas }) => { const c = uzr.getContext('2d'), a = atsit(9); c.fillStyle = '#f3eee0'; c.fillRect(0, 0, 512, 360); c.lineCap = c.lineJoin = 'round'; ['02.14', '03.05', '04.20', '05.05', tuscia ? '05.40' : '06.10'].forEach((t, i) => { const y = 48 + i * 52; c.strokeStyle = '#c9c1ab'; c.lineWidth = 2; c.beginPath(); c.moveTo(24, y + 12); c.lineTo(488, y + 12); c.stroke(); c.fillStyle = '#2b3d55'; c.font = 'italic 600 28px Commissioner, sans-serif'; c.fillText(t, 28, y); if (tuscia && i === 4) return; c.strokeStyle = '#2b3d55'; c.lineWidth = 3; let x = 128; while (x < 430) { const w = 26 + a() * 60; c.beginPath(); c.moveTo(x, y - 4); for (let q = 1; q <= w / 8; q++) c.lineTo(x + q * 8, y - 4 - (q % 2 ? 6 + a() * 8 : a() * 2)); c.stroke(); x += w + 18; } });
    if (svilpukas) { c.strokeStyle = '#2b3d55'; c.lineWidth = 4; c.beginPath(); c.roundRect(150, 292, 120, 32, 14); c.moveTo(176, 292); c.lineTo(186, 304); c.lineTo(200, 292); c.stroke(); c.beginPath(); c.arc(232, 306, 4, 0, 7); c.stroke(); } uzT.needsUpdate = true; };
  const D = { deze: dk(0, 0, 0, 0.5, 0.42, 0.42, 0x6d7a5c), guolis: grupe(dk(-1.95, 0, -2.1, 0.7, 0.4, 0.6, 0x7d6c4c), dk(-1.2, 0, -2.1, 0.72, 0.4, 0.6, 0x55704f), dk(-0.48, 0, -2.1, 0.66, 0.4, 0.6, 0x6d7a5c)), arbata: puodelis(1.32, 0.84, -2.42), striuke: grupe(dk(0, 0, 0, 0.36, 0.05, 0.27, 0x5a5348, 0.1), dk(0.01, 0.05, 0, 0.33, 0.04, 0.24, 0x4d473d, 0.04), deze(0.004, 0.003, 0.22, 0x3a352d, [0.0, 0.0915, 0], [0, 0.04, 0])), svilpukas: svilp(), uzrasai };
  Object.values(D).forEach(o => { o.visible = false; scene.add(o); });

  // Lempa virš stalo ir šviesos
  const lempa = grupe(sulieti(grupe(cilindras(0.2, 0.44, 0.15, 0xc9d1cd, [0, 0, 0], undefined, 36), cilindras(0.07, 0.2, 0.08, 0x8c9796, [0, 0.11, 0], undefined, 28), cilindras(0.012, 0.012, 0.9, 0x39464a, [0, 0.55, 0])))), stikl = cilindras(0.4, 0.4, 0.012, new THREE.MeshBasicMaterial({ color: 0xfff3cf }), [0, -0.075, 0], undefined, 36); lempa.add(stikl); lempa.position.set(0, 2.45, 0); lempa.traverse(o => { o.castShadow = false; }); scene.add(lempa);
  const sv = new THREE.SpotLight(0xffe9bf, 22, 10, 0.88, 0.6, 1.5); sv.position.set(0, 2.36, 0.03); sv.castShadow = true; sv.shadow.mapSize.set(1024, 1024); sv.shadow.normalBias = 0.03; sv.shadow.camera.near = 0.3; scene.add(sv, sv.target);
  const zib = new THREE.PointLight(0xffb566, 5, 7, 1.7); zib.position.set(3.2, 1.05, 1.6); const kais = new THREE.PointLight(0xff8a3c, 0, 6, 1.7); kais.position.set(-1.6, 0.75, 1.25); const lauk = new THREE.PointLight(0x9cc3ff, 1.6, 7, 1.6); lauk.position.set(2.4, 2.35, -2.15);
  const zsv = new THREE.SpotLight(0xf4f6ff, 0, 6, 0.42, 0.5, 1.4); scene.add(zib, kais, lauk, zsv, zsv.target);

  // Šviesos stulpas po lempa: labai blyškus, kad palapinės ore matytųsi drėgmė
  const kugis = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 1.0, 1.4, 48, 1, true), new THREE.ShaderMaterial({ uniforms: { kiek: { value: 0 } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: 'varying float a; varying vec3 n, v; void main() { a = uv.y; vec4 p = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; v = -p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform float kiek; varying float a; varying vec3 n, v; void main() { float s = max(0., dot(normalize(n), normalize(v))); gl_FragColor = vec4(vec3(1., .9, .72) * kiek * s * s * s * a * a, 1.); }' })); kugis.position.set(0, 1.67, 0); scene.add(kugis);
  let rl = -1;
  return { Z, z, N, D, rasyti, kugis, sv, zib, kais, lauk, zsv, stikl, kait, uzl, lempa,
    laikas(t) { const [v, m] = t.split('.').map(Number); rod[0].rotation.z = -(v % 12 + m / 60) * 0.5236; rod[1].rotation.z = -m * 0.10472; },
    rytas(r) { if (Math.abs(r - rl) > 0.02) { rl = r; piestiLauka(r); } },
    lietus(dt, stipris) { lietus.visible = stipris > 0.03; lietus.material.opacity = 0.5 * stipris; if (!lietus.visible) return; las.forEach((l, i) => { l[1] -= dt * 6.5 * l[3]; if (l[1] < -0.1) { l[1] = 2.3; } lp.set([l[0], l[1], l[2], l[0] - 0.012, l[1] + 0.13, l[2]], i * 6); }); lg.attributes.position.needsUpdate = true; } };
}
