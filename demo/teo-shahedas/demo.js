// „Teo Shahedas“: aikido principo animacija. Judėjimas nupieštas ranka, ne apskaičiuotas.
import * as THREE from 'three';
import { h, slankiklis, pasirinkimas, maziauJudesio } from '../../js/ui.js';
import { sukurtiPerziura, med, kunas, deze, grupe, etikete, apvaliDeze } from '../../js/scena.js';
import { dangus, zeme, medziai, zole, atsit } from '../../js/modeliai/aplinka.js';
import { shahedas, teo, suktiSraigtus } from '../../js/modeliai/dronai.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TRUKME = 15;
const ZINGSNIAI = [
  { nuo: 0, vardas: 'Priartėja', trumpai: 'Ateina iš viršaus ir susilygina su atskrendančiu dronu.', apie: 'Gynybinis dronas ateina iš viršaus ir susilygina su atskrendančiu Shahedu. Skrenda ta pačia kryptimi, ne prieš jį.' },
  { nuo: 0.32, vardas: 'Prilimpa', trumpai: 'Švelniai nusileidžia. Dabar juda abu kartu.', apie: 'Švelniai nusileidžia ant viršaus. Nuo šios akimirkos juda abu kartu.' },
  { nuo: 0.47, vardas: 'Nukreipia', trumpai: 'Judesio nestabdo, o palydi tolyn nuo namų.', apie: 'Kaip aikido: svetimas judesys nestabdomas, o palydimas į šoną, tolyn nuo namų.' },
  { nuo: 0.88, vardas: 'Saugi vieta', trumpai: 'Tuščias griovys, kuriame nieko nėra.', apie: 'Abu nusileidžia tuščiame griovyje, kur nieko nėra. Miestelis lieka nuošalyje.' },
];
const GR = { x: 20, z: 15, kx: 0.864, kz: 0.503 }; // griovio vieta ir kryptis
const lygus = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function aukstis(x, z) {
  const dx = x - GR.x, dz = z - GR.z, isilgai = dx * GR.kx + dz * GR.kz, skersai = Math.abs(-dx * GR.kz + dz * GR.kx);
  return -2.7 * (1 - lygus(2.4, 5, skersai)) * (1 - lygus(13, 19, Math.abs(isilgai))) + Math.sin(x * 0.13) * Math.cos(z * 0.11) * 0.25;
}

const PRISTATYMAS = 20; // sekundės
// Pristatymo laikas (s) → animacijos vieta (0–1)
const EIGA = [[0, 0.02], [5.6, 0.3], [9.2, 0.47], [15.6, 0.86], [18, 1], [PRISTATYMAS, 1]];
const eigoje = s => { const i = Math.max(0, EIGA.findLastIndex(e => s >= e[0])), A = EIGA[i], B = EIGA[Math.min(EIGA.length - 1, i + 1)]; return A === B ? A[1] : A[1] + (B[1] - A[1]) * (s - A[0]) / (B[0] - A[0]); };

export default function (vieta) {
  const scena = h('div.scena'), skyd = h('div.skyd'), dalys = h('div.dalys', scena, skyd);
  vieta.append(dalys);
  const P = sukurtiPerziura(scena, { kamera: [-20, 14, 26], taikinys: [-12, 9, 0], fonas: 0xdfe3da, max: 90, min: 3, fov: 42 });
  const { scene, camera, valdymas } = P;
  scene.fog = new THREE.Fog(0xe4e3d6, 45, 165); P.saule.color.set(0xffe6bf); P.saule.intensity = 3; P.saule.shadow.mapSize.set(2048, 2048); P.saule.shadow.normalBias = 0.05;
  const saulesKr = V(-0.42, 0.62, 0.66).normalize(), dang = dangus({ virsus: '#4f87b8', vidurys: '#a5c6da', horizontas: '#f0e6cf', saule: [0.3, 0.4], debesys: 70, sekla: 8, r: 260 }); scene.add(dang);
  const atspindys = new THREE.DirectionalLight(0xbcd3e6, 0.7); atspindys.position.set(20, 6, -20); scene.add(atspindys);

  // Laukai su grioviu
  const zem = zeme({ dydis: 340, d: 230, h: (x, z) => aukstis(x, z) + Math.max(0, Math.hypot(x, z) - 75) * 0.05 * (1.1 + Math.sin(x * 0.045) * Math.cos(z * 0.05)) });
  { const g = zem.geometry, poz = g.getAttribute('position'), sp = g.getAttribute('color'), C = new THREE.Color(), D = new THREE.Color(0x8b7657), L = [0xa4b377, 0xc9b873, 0x8fa367, 0xb7bd80, 0x9aa870, 0xd2c288].map(c => new THREE.Color(c));
    for (let i = 0; i < poz.count; i++) { const x = poz.getX(i), z = poz.getZ(i), a = x * 0.94 + z * 0.34, b = z * 0.94 - x * 0.34, k = Math.floor(a / 27 + 50) * 7 + Math.floor(b / 21 + 50) * 13; C.copy(L[k % 6]); C.offsetHSL(0, 0, Math.sin(b * 2.1) * 0.008 + Math.sin(x * 0.31) * Math.sin(z * 0.27) * 0.02); C.lerp(D, lygus(0.35, 2, -aukstis(x, z)) * 0.85); C.toArray(sp.array, i * 3); } }
  scene.add(zem);

  // Miestelis pradinės krypties gale
  const langas = med(0x6d8c99, { roughness: 0.2, metalness: 0.2 }), namas = (x, z, w, a, sp, r) => {
    const gyl = w * 0.8, st = a * 0.62, f = new THREE.Shape([[-gyl / 2 - 0.25, 0], [gyl / 2 + 0.25, 0], [0, st]].map(q => new THREE.Vector2(...q)));
    const stogas = kunas(new THREE.ExtrudeGeometry(f, { depth: w + 0.5, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1 }), sp, [-w / 2 - 0.25, a - 0.05, 0], [0, Math.PI / 2, 0]);
    const g = grupe(deze(w, a, gyl, 0xf1e9da, [0, a / 2, 0]), stogas, deze(0.42, 1.1, 0.42, 0x9a5b49, [w * 0.24, a + st * 0.72, 0.35]), deze(0.7, a * 0.52, 0.08, 0x6a4c39, [w * 0.05, a * 0.26, gyl / 2]));
    for (const k of [-0.3, 0.32]) for (const s of [-1, 1]) g.add(deze(w * 0.17, a * 0.3, 0.07, langas, [w * k, a * 0.55, s * gyl / 2]), deze(w * 0.2, 0.08, 0.14, 0xffffff, [w * k, a * 0.38, s * gyl / 2]));
    for (const k of [-0.24, 0.24]) g.add(deze(0.07, a * 0.3, gyl * 0.2, langas, [-w / 2, a * 0.55, gyl * k]));
    g.position.set(x, aukstis(x, z) - 0.05, z); g.rotation.y = r; return g;
  };
  [[34, -6, 4, 2.9, 0xa65f4b, 0.1], [40, -1, 5, 3.4, 0x8c5546, -0.3], [35, 3, 3.6, 2.7, 0xb0705a, 0.4], [46, 5, 4.4, 3, 0x7b6a5b, 0.1], [42, -11, 4.6, 3, 0x9a5c4a, 0.2], [50, -5, 5, 3.6, 0xa65f4b, -0.2], [35, -15, 3.8, 2.7, 0x7b6a5b, 0.6], [52, -14, 4.6, 3, 0xb0705a, 0.1], [55, 2, 4, 3, 0x8c5546, 0.5]].forEach(n => scene.add(namas(...n)));
  const tvora = new THREE.InstancedMesh(apvaliDeze(0.1, 0.9, 0.03, 1, 0.01), med(0xe9e3d3), 96), M = new THREE.Matrix4(); for (let i = 0; i < 96; i++) { const z = -17 + i * 0.25, x = 30.4 + Math.sin(z * 0.2) * 0.8; tvora.setMatrixAt(i, M.makeRotationY(Math.PI / 2).setPosition(x, aukstis(x, z) + 0.4, z)); } tvora.castShadow = true; scene.add(tvora);
  const rnd = atsit(11), vietos = []; while (vietos.length < 95) { const x = rnd() * 190 - 85, z = rnd() * 150 - 85, g = -(x - GR.x) * GR.kz + (z - GR.z) * GR.kx; if (Math.abs(g) < 8 || Math.abs(z) < 10 && x > -60 && x < 60 || z > 8 && z < 60 && x < 44 && x > -45 || x > 28 && x < 60 && z < 10 && z > -20) continue; vietos.push([x, z]); }
  const krumai = zole({ n: 700, plotas: 34, h: (x, z) => aukstis(x + GR.x, z + GR.z), tuscia: (x, z) => aukstis(x + GR.x, z + GR.z) < -2, dydis: 0.55, spalva: '#8a9a55' }); krumai.position.set(GR.x, 0, GR.z); scene.add(krumai);

  // Keliai: raudonas – kur skrido, žalias išsipiešia skrendant
  const atvyksta = [V(-40, 12.4, 0), V(-6, 10.6, 0)];
  const posukis = new THREE.CatmullRomCurve3([V(-6, 10.6, 0), V(1, 10.1, 1), V(7.5, 8.1, 4.4), V(13.5, 4.6, 9.4), V(18.6, 0.6, 13.9), V(22.4, -2.1, 16.4)], false, 'centripetal');
  const tiesus = new THREE.CatmullRomCurve3([V(-40, 12.4, 0), V(-6, 10.6, 0), V(14, 8.4, 0), V(37, 2.6, -1)]), nBr = 58, bruksniai = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.055, 0.7, 4, 8).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xb23a30, transparent: true, opacity: 0.85 }), nBr), L = new THREE.Object3D();
  for (let i = 0; i < nBr; i++) { const u = i / (nBr - 1); tiesus.getPointAt(u, L.position); L.lookAt(tiesus.getTangentAt(u).add(L.position)); L.updateMatrix(); bruksniai.setMatrixAt(i, L.matrix); }
  const zalG = new THREE.TubeGeometry(posukis, 90, 0.06, 8), zalias = new THREE.Mesh(zalG, new THREE.MeshBasicMaterial({ color: 0x1f8a66 })), blankus = new THREE.Mesh(new THREE.TubeGeometry(posukis, 60, 0.03, 6), new THREE.MeshBasicMaterial({ color: 0x1f8a66, transparent: true, opacity: 0.4 }));
  const keliai = grupe(bruksniai, zalias, blankus);
  const uzr = [['Miestelis', 41, 8.8, -2, '#7c241e'], ['Tuščias griovys', 17, 3, 20, '#1a463e']].map(([t, x, y, z, spalva]) => { const e = etikete(t, { dydis: 1.35, spalva }); e.position.set(x, y, z); return e; });
  keliai.add(...uzr); scene.add(keliai);

  const taikinys = shahedas(), dron = teo(); taikinys.scale.setScalar(1.15); dron.scale.setScalar(1.05); scene.add(taikinys, dron);
  const svyt = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), s = g.createRadialGradient(32, 32, 0, 32, 32, 32); s.addColorStop(0, 'rgba(255,255,255,1)'); s.addColorStop(0.5, 'rgba(255,255,255,.4)'); s.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = s; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }, dem = svyt();
  const dulkes = Array.from({ length: 34 }, (_, i) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dem, color: i % 3 ? 0xcdbb96 : 0xb7a37c, transparent: true, opacity: 0, depthWrite: false })); m.userData = { a: i * 2.4, r: 0.8 + (i % 5) * 0.5, k: 0.7 + (i % 4) * 0.25 }; scene.add(m); return m; });
  const banga = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x5fe0b0, transparent: true, side: THREE.DoubleSide, depthWrite: false })); scene.add(banga);

  // Padėtis bet kuriuo animacijos momentu t (0–1)
  const kryptis = V(1, 0, 0), vieta3 = V(0, 0, 0), pradzia = V(-9, 10, -9), q1 = new THREE.Quaternion(), Y = V(0, 1, 0);
  function nustatyti(t, laikas = 0) {
    let posvyris = 0, e = 0;
    if (t < 0.47) { vieta3.lerpVectors(atvyksta[0], atvyksta[1], t / 0.47); kryptis.subVectors(atvyksta[1], atvyksta[0]).normalize(); }
    else {
      const u = Math.min(1, (t - 0.47) / 0.41); e = Math.min(1, u < 0.8 ? u * 1.08 : 0.864 + (1 - (1 - (u - 0.8) / 0.2) ** 2) * 0.136);
      posukis.getPointAt(e, vieta3); posukis.getTangentAt(e, kryptis);
      posvyris = Math.sin(Math.min(1, u * 1.15) * Math.PI) ** 2 * 0.5;
      if (u > 0.8) kryptis.y *= 1 - (u - 0.8) / 0.2;
    }
    const oras = 1 - lygus(0.8, 0.88, t), kart = lygus(0.32, 0.45, t); vieta3.y += Math.sin(laikas * 1.7) * 0.07 * oras;
    taikinys.position.copy(vieta3); L.position.copy(vieta3); L.up.copy(Y); L.lookAt(tk0.addVectors(vieta3, kryptis)); taikinys.quaternion.copy(L.quaternion); taikinys.rotateZ(posvyris + Math.sin(laikas * 1.3) * 0.03 * oras);
    const s = 1 - lygus(0, 0.32, t), artejimas = s * s * (1.6 - 0.6 * s), lieka = 1 - kart;
    dron.quaternion.copy(taikinys.quaternion).slerp(q1.copy(L.quaternion), lieka * 0.7); dron.rotateX(artejimas * 0.3 + Math.sin(laikas * 2.3) * 0.035 * lieka); dron.rotateZ(Math.sin(laikas * 1.9) * 0.05 * lieka - artejimas * 0.25);
    dron.position.copy(vieta3).add(tk0.set(0, 0.24 + lieka * 2.2, 0).applyQuaternion(taikinys.quaternion)).addScaledVector(pradzia, artejimas); dron.position.y += Math.sin(laikas * 2.6) * 0.06 * lieka;
    dron.userData.sviesa.emissiveIntensity = 0.5 + kart * 1.5;
    const b = (t - 0.44) / 0.07; banga.visible = b > 0 && b < 1; if (banga.visible) { banga.position.copy(vieta3).add(tk0.set(0, 0.3, 0).applyQuaternion(taikinys.quaternion)); banga.quaternion.copy(taikinys.quaternion); banga.scale.setScalar(0.6 + b * 2.8); banga.material.opacity = (1 - b) * 0.8; }
    zalG.setDrawRange(0, Math.floor(e * 90) * 48);
    const d = lygus(0.85, 1, t);
    for (const m of dulkes) { const { a, r, k } = m.userData; m.visible = d > 0 && d < 1; if (!m.visible) continue; const R = r * (0.6 + d * 2.6); m.position.set(22 + Math.cos(a) * R, -2 + d * 1.9 * k, 16 + Math.sin(a) * R); m.scale.setScalar((1 + d * 3.4) * k); m.material.opacity = 0.42 * Math.sin(Math.min(1, d * 1.15) * Math.PI); }
  }
  const tk0 = V(0, 0, 0);

  // Kameros: kiekvienas kadras grąžina vietą ir žiūrėjimo tašką, tarp jų pereinama sklandžiai
  let bandomas = null; const siauras = () => bandomas ?? (camera.aspect < 1 ? 1.35 : camera.aspect < 1.3 ? 1.12 : 1), KP = V(1, 0, 0), saul = V(0, 0, 0);
  const salia = (x, y, z, ty = 0) => (p, l) => { const k = siauras(); l.copy(taikinys.position); p.copy(l).add(tk0.set(x * k, y * k, z * k)); l.y += ty; };
  const paskos = (r, y) => (p, l) => { const k = siauras(); l.copy(taikinys.position); p.copy(l).addScaledVector(KP, -r * k); p.y += y * k; l.addScaledVector(KP, 2); };
  const KAM = {
    // Iš šono: žiūrima į tarpą tarp dronų ir atsitraukiama tiek, kad abu tilptų bet kokio pločio kadre
    sonas: (p, l, t) => {
      const k = siauras(), z = lygus(0.6, 0.88, t), a = taikinys.position, b = dron.position, tg = Math.tan(camera.fov * Math.PI / 360);
      const reikia = Math.max((Math.abs(b.y - a.y) / 2 + 2.2) / tg, (Math.hypot(b.x - a.x, b.z - a.z) / 2 + 3.4) / (tg * camera.aspect)), n = (k ** 4 + ((reikia + Math.abs(b.z - a.z) / 2) / 13.5) ** 4) ** 0.25;
      l.copy(a).lerp(b, 0.5 * (1 - lygus(0.26, 0.45, t))); p.copy(l).add(tk0.set((-4 + 3 * z) * n, (3.2 + 5.5 * z) * n, (12.5 + z) * n));
    },
    virsus: (p, l) => { l.copy(taikinys.position); p.copy(l).add(tk0.set(-1.5, 23 * siauras(), 0.4)); }, paskos: paskos(9.5, 3.8),
    griovys: (p, l) => { const k = siauras(); l.copy(taikinys.position); p.set(30 + 4 * k, 4.6 + k, 23 + 3 * k); },
    visa: (p, l) => { const k = siauras(); p.set(-8, 23 * k, 46 * k); l.set(13, 1, 1); },
  };
  // Automatinio pristatymo kadrai: [nuo sekundės, kadras(vieta, taškas, t, sekundės nuo kadro pradžios)]
  const KADRAI = [
    [0, (p, l, t, s) => { const q = lygus(0, 5.5, s), k = siauras(); p.copy(taikinys.position).add(tk0.set((13 - 8 * q) * k, (-2.6 + 4 * q) * k, (7 + 3.4 * q) * k)); l.copy(taikinys.position).lerp(dron.position, 0.4 + 0.06 * q); l.y -= 1; }],
    [5.2, (p, l, t, s) => { const q = lygus(0, 5, s), k = siauras(); l.copy(taikinys.position); l.y += 1.1 * (1 - lygus(0.38, 0.45, t)) - 0.5 * q; p.copy(taikinys.position).add(tk0.set((4.2 - 7 * q) * k, (2.6 - 0.6 * q) * k, (6.4 + 0.3 * q) * k)); }],
    [9.8, (p, l) => { paskos(9, 4.6)(p, l); l.y -= 0.9; }],
    [14, (p, l, t, s) => { const k = siauras(), q = lygus(0, 6, s); l.copy(taikinys.position); l.y -= 0.6 + q * 0.9; p.set(33 - 5 * q + 3 * k, 3.4 + 2.4 * q + k, 22 + 5 * q + 3 * k); }],
  ];
  let medziuLiko;
  // Medžiai, kurie iš bet kurios kameros bent akimirką uždengtų dronus arba stovėtų tiesiai už jų ir su jais susilietų, į sceną nededami
  { const kliudo = new Set(), tikrinti = () => { for (const kas of [taikinys.position, dron.position]) { const dx = kas.x - tk0b.x, dz = kas.z - tk0b.z, L2 = dx * dx + dz * dz || 1; vietos.forEach(([x, z], i) => { const u = ((x - tk0b.x) * dx + (z - tk0b.z) * dz) / L2; const y = tk0b.y + (kas.y - tk0b.y) * u - aukstis(x, z); if (u > -0.05 && u < 1 + 34 / Math.sqrt(L2) && Math.hypot(tk0b.x + dx * u - x, tk0b.z + dz * u - z) < 5.5 + 2 * Math.max(0, u - 1) && y > -3 && y < 11) kliudo.add(i); }); } }, tk0b = V(0, 0, 0), i0 = V(0, 0, 0);
    for (bandomas of [1, 1.12, 1.35]) {
      for (let i = 0; i <= 80; i++) { nustatyti(i / 80); KP.set(kryptis.x, 0, kryptis.z).normalize(); for (const k of ['sonas', 'paskos', 'griovys']) { KAM[k](tk0b, i0, i / 80); tikrinti(); } }
      for (let s = 0; s <= PRISTATYMAS; s += 0.25) { const t = eigoje(s), k = KADRAI.findLast(q => s >= q[0]); nustatyti(t); KP.set(kryptis.x, 0, kryptis.z).normalize(); k[1](tk0b, i0, t, s - k[0]); tikrinti(); }
    }
    bandomas = null; KP.set(1, 0, 0); scene.add(medziai({ vietos: vietos.filter((_, i) => !kliudo.has(i)), m: 1.35, h: aukstis, spalvos: ['#6f8c4e', '#5b7c48', '#87994f', '#4f7049'] })); medziuLiko = vietos.length - kliudo.size; }
  let kamera = 'sonas', judesys = null, prist = null, paskKadras = -1; // judesys: perėjimas iš ankstesnio vaizdo
  const tk = V(0, 0, 0), tt = V(0, 0, 0);
  const keisti = (il = 1.5) => { judesys = maziauJudesio ? null : { s: 0, il, p: camera.position.clone().sub(taikinys.position), l: valdymas.target.clone().sub(taikinys.position) }; };
  const kameron = k => { if (k !== kamera && k !== 'laisva') keisti(); kamera = k; };
  function kameraDabar(dt, t) {
    KP.lerp(tk0.set(kryptis.x, 0, kryptis.z).normalize(), dt ? 1 - Math.exp(-dt * 2.4) : 1).normalize();
    if (prist) { const i = KADRAI.findLastIndex(k => prist.s >= k[0]); if (i !== paskKadras) { if (paskKadras >= 0) keisti(1.9); paskKadras = i; } KADRAI[i][1](tk, tt, t, prist.s - KADRAI[i][0]); }
    else if (kamera === 'laisva') { judesys = null; return; } else KAM[kamera](tk, tt, t);
    if (judesys) { judesys.s += dt; const u = judesys.s / judesys.il; if (u >= 1) judesys = null; else { const f = u * u * u * (u * (6 * u - 15) + 10); tk.lerp(tk0.copy(judesys.p).add(taikinys.position), 1 - f); tt.lerp(tk0.copy(judesys.l).add(taikinys.position), 1 - f); } }
    for (const e of uzr) e.material.opacity = lygus(21, 27, e.position.distanceTo(tk));
    tk.y = Math.max(tk.y, aukstis(tk.x, tk.z) + 0.8); camera.position.copy(tk); valdymas.target.copy(tt);
  }
  // Šešėliai seka paskui dronus; pastumiami šešėlio taškelio tikslumu, kad nemirgėtų
  const sR = V(0, 0, 0), sU = V(0, 0, 0); sR.crossVectors(Y, saulesKr).normalize(); sU.crossVectors(saulesKr, sR); let plotas = 0;
  function seseliai() {
    const r = kamera === 'visa' && !prist || kamera === 'laisva' ? 48 : 26; if (r !== plotas) P.seseliuPlotas(plotas = r);
    const c = r === 48 ? saul.set(12, 0, 0) : saul.copy(taikinys.position).setY(0).addScaledVector(KP, 5), z = r * 2 / 2048, a = Math.round(c.dot(sR) / z) * z, b = Math.round(c.dot(sU) / z) * z, d = c.dot(saulesKr);
    P.saule.target.position.set(0, 0, 0).addScaledVector(sR, a).addScaledVector(sU, b).addScaledVector(saulesKr, d); P.saule.position.copy(P.saule.target.position).addScaledVector(saulesKr, 70); dang.position.copy(camera.position).setY(0);
  }
  P.renderer.domElement.addEventListener('pointerdown', () => { if (prist) return; kamera = 'laisva'; kamMyg.nustatyti('laisva'); });

  // Automatinis pristatymas: visas ekranas scenai, subtitrai, pabaigoje pavadinimas
  const subt = h('p.subtitrai', { 'aria-live': 'polite' }), pabaiga = h('div.pabaiga', { hidden: true }), stabd = h('button.mygt.baigtiPr', { type: 'button', onclick: () => baigtiPr() }, 'Baigti pristatymą'), eigaPr = h('div.eigaPr', h('i')), ekr = h('div.prist', { hidden: true }, eigaPr, subt, pabaiga, stabd); scena.append(ekr);
  function pristatyti() { prist = { s: 0 }; paskKadras = -1; judesys = null; eina = true; valdymas.enabled = false; dalys.classList.add('kinas'); ekr.hidden = false; pabaiga.hidden = true; stabd.focus({ preventScroll: true }); aktyvus = -1; }
  function baigtiPr() { if (!prist) return; prist = null; valdymas.enabled = true; dalys.classList.remove('kinas'); ekr.hidden = true; kamera = 'sonas'; kamMyg.nustatyti('sonas'); keisti(); eina = false; aktyvus = -1; juosta.nustatyti(t * 1000); myg(); pristMyg.focus({ preventScroll: true }); }
  const esc = e => { if (e.key === 'Escape' && prist) { e.stopPropagation(); e.preventDefault(); baigtiPr(); } }; window.addEventListener('keydown', esc, true);
  pabaiga.append(h('h2', 'Teo Shahedas'), h('p', 'Prisijungti prie judesio ir nukreipti jį ten, kur niekam negresia pavojus.'), h('p.maz', 'Idėjos iliustracija. Judėjimas nupieštas, ne apskaičiuotas.'), h('button.mygt.pagr', { type: 'button', onclick: () => pristatyti() }, 'Rodyti dar kartą'));

  // Valdymas
  let t = 0, eina = !maziauJudesio, greitis = 0.5, aktyvus = -1;
  const grot = h('button.mygt', { onclick: () => { if (t >= 1) t = 0; eina = !eina; myg(); } }), pristMyg = h('button.mygt.pagr', { onclick: pristatyti }, 'Pristatymas, 20 s');
  const myg = () => { grot.textContent = eina ? 'Sustabdyti' : t >= 1 ? 'Rodyti iš naujo' : 'Rodyti'; };
  const juosta = slankiklis('Animacijos eiga', { min: 0, max: 1000, value: 0, rodyti: v => Math.round(v / 10) + ' %', onchange: v => { t = v / 1000; eina = false; myg(); } });
  const kamMyg = pasirinkimas([['sonas', 'Iš šono'], ['paskos', 'Iš paskos'], ['virsus', 'Iš viršaus'], ['griovys', 'Iš griovio'], ['visa', 'Visas vaizdas'], ['laisva', 'Laisva']], 'sonas', kameron, 'Kameros kampas');
  const greitMyg = pasirinkimas([[1, 'Įprastas'], [0.5, 'Lėtas'], [0.2, 'Labai lėtas']], 0.5, g => { greitis = g; }, 'Greitis');
  const zingsniai = ZINGSNIAI.map((z, i) => h('button.mygt', { type: 'button', style: { justifyContent: 'flex-start', width: '100%' }, onclick: () => { t = z.nuo + 0.001; eina = true; myg(); } }, `${i + 1}. ${z.vardas}`));
  const aprasas = h('p.pran', { 'aria-live': 'polite', style: { minHeight: '6em' } });
  const rodytiKelius = h('input', { type: 'checkbox', checked: true, onchange: () => { keliai.visible = rodytiKelius.checked; } });
  skyd.append(h('div.eile', pristMyg, grot), aprasas, juosta,
    h('h3', 'Žingsniai'), h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' } }, zingsniai),
    h('h3', 'Kameros kampas'), kamMyg, h('h3', 'Greitis'), greitMyg,
    h('label.zyma', rodytiKelius, 'Rodyti kelius: raudonas – kur skrido, žalias – kur nukreiptas'),
    h('h2', 'Idėja'),
    h('p', 'Aikido meistras nesustabdo puolančiojo jėga – jis prisijungia prie judesio ir pakeičia jo kryptį. „Teo Shahedas“ siūlo tą patį ore: ne susidurti, o prilipti iš viršaus ir palydėti ten, kur niekam negresia pavojus.'),
    h('p.pilka', 'Tai savininko idėjos iliustracija. Judėjimas nupieštas, o ne apskaičiuotas: ar ir kaip tai veiktų iš tikrųjų, turėtų įvertinti specialistai.'));
  myg();

  let lk = 0;
  P.kadras(dt => {
    if (prist) { prist.s = Math.min(PRISTATYMAS, prist.s + dt); t = eigoje(prist.s); eigaPr.firstChild.style.transform = `scaleX(${prist.s / PRISTATYMAS})`; if (prist.s >= 17.6 && pabaiga.hidden) { pabaiga.hidden = false; subt.textContent = ''; } }
    else if (eina) { t = Math.min(1, t + dt * greitis / TRUKME * 2); if (t >= 1) { eina = false; myg(); } juosta.nustatyti(t * 1000); }
    const juda = eina || prist; if (juda) lk += dt;
    const z = ZINGSNIAI.findLastIndex(z => t >= z.nuo);
    if (z !== aktyvus) { aktyvus = z; aprasas.replaceChildren(h('strong', `${z + 1}. ${ZINGSNIAI[z].vardas}. `), ZINGSNIAI[z].apie); if (prist && pabaiga.hidden) subt.replaceChildren(h('strong', ZINGSNIAI[z].vardas), h('span', ZINGSNIAI[z].trumpai)); zingsniai.forEach((m, i) => m.setAttribute('aria-pressed', i === z)); }
    nustatyti(t, lk);
    if (t < 0.9 && juda) { suktiSraigtus(dron, dt, 26); taikinys.userData.uodega.rotation.z += dt * 20; }
    kameraDabar(dt, t); seseliai();
  });
  nustatyti(0); kameraDabar(0, 0); seseliai();
  vieta.testas = { laikas: v => { t = v; eina = false; juosta.nustatyti(v * 1000); myg(); }, kamera: k => { kameron(k); judesys = null; kamMyg.nustatyti(k); }, medziai: () => medziuLiko, kadre: () => [taikinys, dron].map(o => { const v = o.position.clone().project(camera); return [+v.x.toFixed(2), +v.y.toFixed(2)]; }), prist: s => { if (!prist) pristatyti(); if (s != null) prist.s = s; return prist.s; }, P };
  return () => { window.removeEventListener('keydown', esc, true); P.uzdaryti(); };
}
