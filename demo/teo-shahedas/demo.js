// „Teo Shahedas“: aikido principo animacija. Judėjimas nupieštas ranka, ne apskaičiuotas.
import * as THREE from 'three';
import { h, slankiklis, pasirinkimas, maziauJudesio } from '../../js/ui.js';
import { sukurtiPerziura, med, kunas, deze, cilindras, grupe, etikete } from '../../js/scena.js';
import { shahedas, teo, suktiSraigtus } from '../../js/modeliai/dronai.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TRUKME = 15;
const ZINGSNIAI = [
  { nuo: 0, vardas: 'Priartėja', apie: 'Gynybinis dronas ateina iš viršaus ir susilygina su atskrendančiu Shahedu. Skrenda ta pačia kryptimi, ne prieš jį.' },
  { nuo: 0.32, vardas: 'Prilimpa', apie: 'Švelniai nusileidžia ant viršaus. Nuo šios akimirkos juda abu kartu.' },
  { nuo: 0.47, vardas: 'Nukreipia', apie: 'Kaip aikido: svetimas judesys nestabdomas, o palydimas į šoną, tolyn nuo namų.' },
  { nuo: 0.88, vardas: 'Saugi vieta', apie: 'Abu nusileidžia tuščiame griovyje, kur nieko nėra. Miestelis lieka nuošalyje.' },
];
const GR = { x: 20, z: 15, kx: 0.864, kz: 0.503 }; // griovio vieta ir kryptis
const lygus = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function aukstis(x, z) {
  const dx = x - GR.x, dz = z - GR.z, isilgai = dx * GR.kx + dz * GR.kz, skersai = Math.abs(-dx * GR.kz + dz * GR.kx);
  return -2.7 * (1 - lygus(2.4, 5, skersai)) * (1 - lygus(13, 19, Math.abs(isilgai))) + Math.sin(x * 0.13) * Math.cos(z * 0.11) * 0.25;
}

export default function (vieta) {
  const scena = h('div.scena'), skyd = h('div.skyd');
  vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [-20, 14, 26], taikinys: [-12, 9, 0], fonas: 0xd3dfe2, max: 90, min: 4 });
  const { scene, camera, valdymas } = P;
  scene.fog = new THREE.Fog(0xd3dfe2, 55, 130);
  P.saule.position.set(-14, 40, 22); P.seseliuPlotas(46); P.saule.shadow.mapSize.set(2048, 2048);

  // Laukas su grioviu
  const zg = new THREE.PlaneGeometry(200, 160, 220, 176); zg.rotateX(-Math.PI / 2);
  const poz = zg.attributes.position, spalvos = [], A = new THREE.Color(0xa9b98c), B = new THREE.Color(0x8f7f63), C = new THREE.Color();
  for (let i = 0; i < poz.count; i++) { const y = aukstis(poz.getX(i), poz.getZ(i)); poz.setY(i, y); C.copy(A).lerp(B, lygus(0.4, 2.2, -y)); C.offsetHSL(0, 0, Math.sin(poz.getX(i) * 0.7) * Math.sin(poz.getZ(i) * 0.25) * 0.012); spalvos.push(C.r, C.g, C.b); }
  zg.setAttribute('color', new THREE.Float32BufferAttribute(spalvos, 3)); zg.computeVertexNormals();
  const zeme = kunas(zg, med(0xffffff, { vertexColors: true, roughness: 1 })); zeme.castShadow = false; scene.add(zeme);

  // Miestelis pradinės krypties gale
  const namas = (x, z, w, a, sp, r) => {
    const g = grupe(deze(w, a, w * 0.8, 0xefe7da, [0, a / 2, 0]), kunas(new THREE.ConeGeometry(w * 0.82, a * 0.6, 4), sp, [0, a * 1.3, 0], [0, Math.PI / 4, 0]));
    for (const k of [-0.25, 0.25]) g.add(deze(0.05, a * 0.28, w * 0.16, 0x6f8f9b, [-w / 2, a * 0.55, w * k]));
    g.position.set(x, 0, z); g.rotation.y = r; return g;
  };
  [[34, -6, 4, 3, 0xa65f4b, 0.1], [40, -1, 5, 3.6, 0x8c5546, -0.1], [35, 3, 3.6, 2.8, 0xa65f4b, 0.2], [45, 5, 4.4, 3.2, 0x7b6a5b, 0], [42, -11, 4, 3, 0x8c5546, 0.2], [50, -5, 5, 4, 0xa65f4b, -0.2], [36, -14, 3.6, 2.6, 0x7b6a5b, 0]].forEach(n => scene.add(namas(...n)));
  let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const lapai = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), med(0x6d8c62, { flatShading: true }), 70), kamienai = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.18, 1.4, 6), med(0x77624d), 70), M = new THREE.Matrix4();
  for (let i = 0; i < 70;) { const x = rnd() * 130 - 60, z = rnd() * 90 - 55, g = -(x - GR.x) * GR.kz + (z - GR.z) * GR.kx; if (Math.abs(g) < 8 || (Math.abs(z) < 9 && x > -40) || (z > 14 && x < 14) || (x > 28 && z < 8 && z > -18)) continue; const d = 0.9 + rnd(); kamienai.setMatrixAt(i, M.makeTranslation(x, 0.7, z)); lapai.setMatrixAt(i, M.makeScale(d, d * 1.25, d).setPosition(x, 1.2 + d, z)); i++; }
  lapai.castShadow = true; scene.add(lapai, kamienai);

  // Keliai
  const atvyksta = [V(-40, 12.4, 0), V(-6, 10.6, 0)];
  const posukis = new THREE.CatmullRomCurve3([V(-6, 10.6, 0), V(1, 10.1, 1), V(7.5, 8.1, 4.4), V(13.5, 4.6, 9.4), V(18.6, 0.6, 13.9), V(22.4, -2.1, 16.4)], false, 'centripetal');
  const linija = (tsk, sp, bruk) => { const g = new THREE.BufferGeometry().setFromPoints(tsk); const l = new THREE.Line(g, bruk ? new THREE.LineDashedMaterial({ color: sp, dashSize: 1.1, gapSize: 0.7 }) : new THREE.LineBasicMaterial({ color: sp })); l.computeLineDistances(); return l; };
  const keliai = grupe(linija([V(-40, 12.4, 0), V(-6, 10.6, 0), V(14, 8.4, 0), V(37, 2.6, -1)], 0xa3322b, true),
    new THREE.Mesh(new THREE.TubeGeometry(posukis, 60, 0.07, 6), new THREE.MeshBasicMaterial({ color: 0x1f7a5f })));
  const uzr = [['Miestelis', 41, 8.6, -2, '#7c241e'], ['Tuščias griovys', 15, 2.4, 19, '#1a463e']].map(([t, x, y, z, spalva]) => { const e = etikete(t, { dydis: 1.5, spalva }); e.position.set(x, y, z); return e; });
  keliai.add(...uzr); scene.add(keliai);

  const taikinys = shahedas(), dron = teo(); scene.add(taikinys, dron);
  const dulkes = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshLambertMaterial({ color: 0xc4b493, transparent: true, opacity: 0 })); m.userData = { a: i * 2.4, r: 1 + (i % 4) * 0.55 }; scene.add(m); return m; });

  // Padėtis bet kuriuo animacijos momentu t (0–1)
  const kryptis = V(1, 0, 0), vieta3 = V(0, 0, 0), virsus = V(0, 1, 0), pradzia = V(-9, 11, -9);
  function nustatyti(t) {
    let posvyris = 0;
    if (t < 0.47) { vieta3.lerpVectors(atvyksta[0], atvyksta[1], t / 0.47); kryptis.subVectors(atvyksta[1], atvyksta[0]).normalize(); }
    else {
      const u = Math.min(1, (t - 0.47) / 0.41), e = u < 0.8 ? u * 1.08 : 0.864 + (1 - (1 - (u - 0.8) / 0.2) ** 2) * 0.136;
      posukis.getPointAt(Math.min(1, e), vieta3); posukis.getTangentAt(Math.min(1, e), kryptis);
      posvyris = Math.sin(Math.min(1, u * 1.15) * Math.PI) * 0.55;
      if (u > 0.8) kryptis.y *= 1 - (u - 0.8) / 0.2;
    }
    taikinys.position.copy(vieta3); taikinys.lookAt(V(0, 0, 0).addVectors(vieta3, kryptis)); taikinys.rotateZ(posvyris);
    const artejimas = 1 - lygus(0, 0.32, t), lieka = 1 - lygus(0.32, 0.45, t);
    dron.quaternion.copy(taikinys.quaternion);
    dron.position.copy(vieta3).add(V(0, 0.22 + lieka * 2.4, 0).applyQuaternion(taikinys.quaternion)).addScaledVector(pradzia, artejimas);
    dron.rotateX(artejimas * 0.35);
    const d = lygus(0.855, 1, t);
    for (const m of dulkes) { const { a, r } = m.userData; m.visible = d > 0 && d < 1; m.position.set(22 + Math.cos(a) * r * (1 + d * 2), -1.9 + d * 2.2 * (r / 2.6), 16 + Math.sin(a) * r * (1 + d * 2)); m.scale.setScalar(0.25 + d * 0.9); m.material.opacity = 0.35 * Math.sin(d * Math.PI); }
  }

  // Kameros
  let kamera = 'sonas';
  const siauras = () => camera.aspect < 1 ? 1.3 : 1, tk = V(0, 0, 0), tt = V(0, 0, 0);
  function kameraDabar(dt) {
    if (kamera === 'laisva') return;
    const k = siauras(); tt.copy(taikinys.position);
    if (kamera === 'sonas') { tk.copy(tt).add(V(-4 * k, (4.5 + 6 * lygus(0.65, 0.88, t)) * k, 14 * k)); tt.y += 1.4 * (1 - lygus(0.3, 0.5, t)); }
    if (kamera === 'virsus') tk.copy(tt).add(V(-0.5, 25 * k, 0.3));
    if (kamera === 'paskos') { tk.copy(tt).addScaledVector(V(kryptis.x, 0, kryptis.z).normalize(), -10 * k).add(V(0, 4.4 * k, 0)); }
    if (kamera === 'griovys') tk.set(31 + 4 * k, 5.4 + k, 24 + 3 * k);
    if (kamera === 'visa') { tk.set(-6, 27 * k, 50 * k); tt.set(11, 0, 2); }
    const f = maziauJudesio || dt === 0 ? 1 : 1 - Math.exp(-dt * 3.2);
    camera.position.lerp(tk, f); valdymas.target.lerp(tt, dt === 0 ? 1 : 1 - Math.exp(-dt * 6));
  }
  P.renderer.domElement.addEventListener('pointerdown', () => { kamera = 'laisva'; kamMyg.nustatyti('laisva'); });

  // Valdymas
  let t = 0, eina = !maziauJudesio, greitis = 0.5, aktyvus = -1;
  const grot = h('button.mygt.pagr', { onclick: () => { if (t >= 1) t = 0; eina = !eina; myg(); } });
  const myg = () => { grot.textContent = eina ? 'Sustabdyti' : t >= 1 ? 'Rodyti iš naujo' : 'Rodyti'; };
  const juosta = slankiklis('Animacijos eiga', { min: 0, max: 1000, value: 0, rodyti: v => Math.round(v / 10) + ' %', onchange: v => { t = v / 1000; eina = false; myg(); } });
  const kamMyg = pasirinkimas([['sonas', 'Iš šono'], ['paskos', 'Iš paskos'], ['virsus', 'Iš viršaus'], ['griovys', 'Iš griovio'], ['visa', 'Visas vaizdas'], ['laisva', 'Laisva']], 'sonas', k => { kamera = k; }, 'Kameros kampas');
  const greitMyg = pasirinkimas([[1, 'Įprastas'], [0.5, 'Lėtas'], [0.2, 'Labai lėtas']], 0.5, g => { greitis = g; }, 'Greitis');
  const zingsniai = ZINGSNIAI.map((z, i) => h('button.mygt', { type: 'button', style: { justifyContent: 'flex-start', width: '100%' }, onclick: () => { t = z.nuo + 0.001; eina = true; myg(); } }, `${i + 1}. ${z.vardas}`));
  const aprasas = h('p.pran', { 'aria-live': 'polite', style: { minHeight: '6em' } });
  const rodytiKelius = h('input', { type: 'checkbox', checked: true, onchange: () => { keliai.visible = rodytiKelius.checked; } });
  skyd.append(aprasas, juosta, h('div.eile', grot),
    h('h3', 'Žingsniai'), h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' } }, zingsniai),
    h('h3', 'Kameros kampas'), kamMyg, h('h3', 'Greitis'), greitMyg,
    h('label.zyma', rodytiKelius, 'Rodyti kelius: raudonas – kur skrido, žalias – kur nukreiptas'),
    h('h2', 'Idėja'),
    h('p', 'Aikido meistras nesustabdo puolančiojo jėga – jis prisijungia prie judesio ir pakeičia jo kryptį. „Teo Shahedas“ siūlo tą patį ore: ne susidurti, o prilipti iš viršaus ir palydėti ten, kur niekam negresia pavojus.'),
    h('p.pilka', 'Tai savininko idėjos iliustracija. Judėjimas nupieštas, o ne apskaičiuotas: ar ir kaip tai veiktų iš tikrųjų, turėtų įvertinti specialistai.'));
  myg();

  P.kadras(dt => {
    if (eina) { t = Math.min(1, t + dt * greitis / TRUKME * 2); if (t >= 1) { eina = false; myg(); } juosta.nustatyti(t * 1000); }
    const z = ZINGSNIAI.findLastIndex(z => t >= z.nuo);
    if (z !== aktyvus) { aktyvus = z; aprasas.replaceChildren(h('strong', `${z + 1}. ${ZINGSNIAI[z].vardas}. `), ZINGSNIAI[z].apie); zingsniai.forEach((m, i) => m.setAttribute('aria-pressed', i === z)); }
    nustatyti(t);
    if (t < 0.9) { suktiSraigtus(dron, eina ? dt : 0, 26); if (eina) taikinys.userData.uodega.rotation.z += dt * 20; }
    kameraDabar(dt);
  });
  nustatyti(0); kameraDabar(0);
  vieta.testas = { laikas: v => { t = v; eina = false; juosta.nustatyti(v * 1000); myg(); }, kamera: k => { kamera = k; kamMyg.nustatyti(k); } };
  return () => P.uzdaryti();
}
