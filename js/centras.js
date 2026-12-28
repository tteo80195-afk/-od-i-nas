// 3D prekybos centras: koridorius, parduotuvės, pakylos ir vaikščiojimas.
import * as THREE from 'three';
import { med, kunas, deze, cilindras, rutulys, grupe, kokybe, sulieti, apvaliDeze } from './scena.js';
import { parduotuves, baigti } from './katalogas.js';
import { miniatiuros } from './miniatiuros.js';
import { maziauJudesio } from './ui.js';
import { t as versti } from './kalba.js';

const PUSE = 4, GYLIS = 8, PLOTIS = 10.4, ZINGSNIS = 12, DURYS = 2.1, AUKSTIS = 4.2, AKYS = 1.65, GALAS = -ZINGSNIS * 3 - 3;

function lenta(plotisM, aukstisM, piesti, dvipuse) {
  const c = document.createElement('canvas');
  c.width = Math.round(plotisM * 256); c.height = Math.round(aukstisM * 256);
  piesti(c.getContext('2d'), c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(plotisM, aukstisM), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: dvipuse ? THREE.DoubleSide : THREE.FrontSide }));
}
function rasyti(g, tekstas, x, y, dydis, storis, spalva, plotis, lyg = 'left') {
  tekstas = versti(tekstas); g.fillStyle = spalva; g.textAlign = lyg; g.textBaseline = 'alphabetic';
  do { g.font = `${storis} ${dydis}px Commissioner, sans-serif`; } while (g.measureText(tekstas).width > plotis && --dydis > 10);
  g.fillText(tekstas, x, y);
}
const hex = s => '#' + s.toString(16).padStart(6, '0');

export async function sukurtiCentra(vieta, { arti, atidaryti }) {
  await Promise.race([Promise.all([document.fonts.load('650 40px Commissioner', 'Aąžū'), document.fonts.load('450 40px Commissioner', 'Aąžū')]), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  vieta.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe3eae7);
  scene.fog = new THREE.Fog(0xe3eae7, 24, 62);
  const camera = new THREE.PerspectiveCamera(62, 1, 0.08, 90);
  camera.rotation.order = 'YXZ';

  scene.add(new THREE.HemisphereLight(0xf6faff, 0xc9c5b8, 2.15));
  const saule = new THREE.DirectionalLight(0xfff1dc, 1.5);
  saule.position.set(5, 22, GALAS / 2 + 7); saule.target.position.set(0, 0, GALAS / 2);
  saule.castShadow = true; saule.shadow.mapSize.set(2048, 2048); saule.shadow.normalBias = 0.05;
  Object.assign(saule.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 50 });
  scene.add(saule, saule.target);

  const ant = [];            // į ką galima bakstelėti
  const plotai = [];         // vaikščiojimo stačiakampiai
  const kliutys = [];        // apvalios kliūtys
  const pakylos = [], vartai = [], durys = [];
  const kraut = new THREE.TextureLoader();
  function plakatas(d, p, x, z, sukti, kitas = '') {
    const g = grupe(kunas(apvaliDeze(2.2, 1.95, 0.07, 3, 0.03), med(0x3f504b), [0, 0, 0])), t = kraut.load(`vaizdai/${d.id}${kitas}.webp`); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const v = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.53), new THREE.MeshBasicMaterial({ map: t })); v.position.set(0, 0.14, 0.04);
    const u = lenta(2.04, 0.26, (g, w, a) => rasyti(g, d.vardas, 6, a * 0.72, 46, 600, '#f4f6f3', w * 0.96)); u.position.set(0, -0.79, 0.041);
    const nug = lenta(2.04, 1.79, (g, w, a) => { g.fillStyle = hex(p.spalva); g.fillRect(0, 0, w, a); rasyti(g, d.vardas, w / 2, a * 0.55, 52, 600, '#ffffff', w * 0.88, 'center'); }); nug.rotation.y = Math.PI; nug.position.z = -0.04;
    g.add(v, u, nug); g.position.set(x, 1.62, z); g.rotation.y = sukti; scene.add(g); v.userData = { demo: d.id }; ant.push(v);
  }
  const statika = grupe();
  const deti = (m, duom) => { (m.material.map || m.material.transparent ? scene : statika).add(m); if (duom) { m.userData = duom; } ant.push(m); return m; };

  // Grindys su smulkiu akmens raštu
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); g.fillStyle = '#cdd4d0'; g.fillRect(0, 0, 256, 256);
  let sekla = 7; const rnd = () => (sekla = sekla * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 420; i++) { g.fillStyle = ['#c3cbc7', '#eef1ef', '#b4bfba', '#cfc6b8'][i % 4]; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 1 + rnd() * 2.6, 1 + rnd() * 1.6, rnd() * 3, 0, 7); g.fill(); }
  const rastas = new THREE.CanvasTexture(c); rastas.wrapS = rastas.wrapT = THREE.RepeatWrapping; rastas.repeat.set(8, 26); rastas.colorSpace = THREE.SRGBColorSpace; rastas.anisotropy = 8;
  const ilgis = 4 - GALAS;
  const grindys = kunas(new THREE.PlaneGeometry(PUSE * 2, ilgis), new THREE.MeshStandardMaterial({ map: rastas, roughness: 0.6 }), [0, 0, (4 + GALAS) / 2], [-Math.PI / 2, 0, 0]);
  grindys.castShadow = false; deti(grindys);
  plotai.push({ id: -1, x0: -PUSE, x1: PUSE, z0: GALAS, z1: 4 });

  const siena = med(0xf1f3ef), lubos = new THREE.MeshBasicMaterial({ color: 0xf4f6f3 }), stiklas = med(0xbfd6d3, { transparent: true, opacity: 0.22, roughness: 0.1 }), remas = med(0x53645f);
  const blokas = (w, a, gl, m, p, sesel = true) => { const b = deze(w, a, gl, m, p); b.castShadow = sesel; return deti(b); };
  const sviesiSiena = med(0xf1f3ef, { emissive: 0xf1f3ef, emissiveIntensity: 0.22 });
  // Koridoriaus lubos: dvi juostos ir šviesus stoglangis tarp jų
  for (const s of [-1, 1]) blokas(2.6, 0.2, ilgis, lubos, [s * 2.7, 5.3, (4 + GALAS) / 2], false);
  blokas(3.4, 0.05, ilgis, new THREE.MeshBasicMaterial({ color: 0xffffff }), [0, 5.7, (4 + GALAS) / 2], false);
  for (let z = 2; z > GALAS; z -= 3) blokas(2.8, 0.12, 0.12, siena, [0, 5.4, z], false);
  blokas(PUSE * 2, 5.4, 0.2, siena, [0, 2.7, 4.1], false);
  blokas(PUSE * 2, 5.4, 0.2, med(0x2d5f55), [0, 2.7, GALAS - 0.1], false);
  const pav = lenta(6, 1.7, (g, w, a) => { rasyti(g, 'Žodžiūno', w / 2, a * 0.45, 190, 680, '#f4f6f3', w * 0.94, 'center'); rasyti(g, 'prekybos centras', w / 2, a * 0.86, 130, 450, '#c6dcd4', w * 0.94, 'center'); });
  pav.position.set(0, 3, GALAS + 0.02); scene.add(pav);

  // Augalai ir suolai koridoriaus viduryje
  for (const z of [-ZINGSNIS + 0, -ZINGSNIS * 2, GALAS + 2.2]) {
    const m = grupe(cilindras(0.75, 0.62, 0.55, 0xb9a88d, [0, 0.28, 0], undefined, 28), cilindras(0.68, 0.68, 0.02, 0x5c4a3a, [0, 0.55, 0], undefined, 28), cilindras(0.05, 0.08, 1.5, 0x7b6148, [0, 1.25, 0]));
    for (let i = 0; i < 9; i++) { const k = i * 2.4; const l = kunas(new THREE.IcosahedronGeometry(0.34 + rnd() * 0.2, 1), med([0x5f8a68, 0x6f9a74, 0x527a5e][i % 3], { flatShading: true }), [Math.cos(k) * 0.42, 1.9 + (i % 4) * 0.24, Math.sin(k) * 0.42]); m.add(l); }
    m.position.z = z; statika.add(m); kliutys.push({ x: 0, z, r: 1.1 });
  }

  // Suolai prie sienų, tarp parduotuvių
  for (const z of [-ZINGSNIS, -ZINGSNIS * 2]) for (const s of [-1, 1]) {
    const b = grupe(deze(0.5, 0.09, 1.5, 0xa9805a, [0, 0.46, 0]), deze(0.42, 0.42, 0.1, 0x53645f, [0, 0.21, 0.55]), deze(0.42, 0.42, 0.1, 0x53645f, [0, 0.21, -0.55]));
    b.position.set(s * 3.3, 0, z); statika.add(b); kliutys.push({ x: s * 3.5, z, r: 0.85 });
  }
  // Krypčių lentos skersai koridoriaus: rodo, kuri parduotuvė kairėje ir kuri dešinėje
  for (let e = 0; e * 2 < parduotuves.length; e++) {
    const [a, b] = [parduotuves[e * 2], parduotuves[e * 2 + 1]], z = -6 - ZINGSNIS * e + 0.4;
    const l = lenta(4.6, 0.62, (g, w, A) => { for (const [p, x, l] of [[a, 0, 1], [b, w / 2 + 6, 0]]) { g.fillStyle = hex(p.spalva); g.fillRect(x, 0, w / 2 - 6, A); const y = A / 2, px = l ? 46 : w - 46, k = l ? 1 : -1; g.strokeStyle = '#fff'; g.lineWidth = 11; g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(px + k * 22, y - 26); g.lineTo(px - k * 4, y); g.lineTo(px + k * 22, y + 26); g.stroke(); rasyti(g, p.vardas, l ? 92 : w - 92, A * 0.67, 88, 640, '#ffffff', w / 2 - 130, l ? 'left' : 'right'); } }, true);
    l.position.set(0, 4.05, z); scene.add(l); [e * 2, e * 2 + 1].forEach((i, k) => { const t = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.62), new THREE.MeshBasicMaterial({ visible: false })); t.position.set(k ? 1.15 : -1.15, 4.05, z + 0.01); t.userData = { parduotuve: i }; scene.add(t); ant.push(t); });
    for (const x of [-1.9, 1.9]) statika.add(cilindras(0.015, 0.015, 1.1, remas, [x, 4.9, z], undefined, 6));
  }
  // Parduotuvės
  parduotuves.forEach((p, i) => {
    const s = i % 2 ? 1 : -1, zc = -6 - ZINGSNIS * Math.floor(i / 2), X = d => s * (PUSE + d), sukti = -s * Math.PI / 2;
    const spalva = new THREE.Color(p.spalva), sviesi = spalva.clone().lerp(new THREE.Color(0xffffff), 0.58), viduj = spalva.clone().lerp(new THREE.Color(0xffffff), 0.62), svies = (m, k = 0.3) => { m.emissive = m.color.clone(); m.emissiveIntensity = k; return m; };
    const gr = kunas(new THREE.PlaneGeometry(GYLIS, PLOTIS), svies(med(sviesi), 0.12), [X(GYLIS / 2), 0.003, zc], [-Math.PI / 2, 0, 0]); gr.castShadow = false; deti(gr);
    blokas(0.2, AUKSTIS, PLOTIS, svies(med(viduj)), [X(GYLIS + 0.1), AUKSTIS / 2, zc], false);
    for (const k of [-1, 1]) {
      blokas(GYLIS, AUKSTIS, 0.2, sviesiSiena, [X(GYLIS / 2), AUKSTIS / 2, zc + k * (PLOTIS / 2 + 0.1)], false);
      const w = PLOTIS / 2 - DURYS, vid = zc + k * (DURYS + w / 2);
      blokas(0.05, 2.6, w, stiklas, [X(0.1), 1.45, vid], false);
      blokas(0.14, 0.15, w, remas, [X(0.1), 0.075, vid]);
      blokas(0.14, 2.75, 0.1, remas, [X(0.1), 1.375, zc + k * DURYS]);
      blokas(0.4, 5.4, ZINGSNIS - PLOTIS > 0 ? (ZINGSNIS - PLOTIS) / 2 : 0.1, siena, [X(0.2), 2.7, zc + k * (PLOTIS / 2 + (ZINGSNIS - PLOTIS) / 4)], false);
    }
    blokas(0.3, 5.4 - 2.75, PLOTIS, med(p.spalva), [X(0.15), 2.75 + (5.4 - 2.75) / 2, zc], false);
    blokas(GYLIS, 0.1, PLOTIS, lubos, [X(GYLIS / 2 + 0.3), AUKSTIS + 0.05, zc], false);
    const isk = lenta(5, 1.1, (g, w, a) => { rasyti(g, p.vardas, w / 2, a * 0.72, 210, 660, '#ffffff', w * 0.96, 'center'); });
    isk.position.set(X(-0.01), 3.7, zc); isk.rotation.y = sukti; deti(isk, { parduotuve: i });
    // Vitrinos: šviečiantys plakatai su tikrais demo vaizdais; bakstelėjus nueinama prie pakylos
    p.demo.slice(0, 2).forEach((d, k) => plakatas(d, p, X(0.42), zc + (k ? 1 : -1) * (DURYS + (PLOTIS / 2 - DURYS) / 2), sukti));
    if (p.demo.length === 1) { const t = lenta(2.1, 1.75, (g, w, a) => { g.fillStyle = hex(p.spalva); g.fillRect(0, 0, w, a); const z = p.apie.replace(/\.$/, '').split(' '), pus = Math.ceil(z.length / 2); rasyti(g, z.slice(0, pus).join(' '), w / 2, a * 0.46, 74, 620, '#ffffff', w * 0.84, 'center'); rasyti(g, z.slice(pus).join(' '), w / 2, a * 0.64, 74, 620, '#ffffff', w * 0.84, 'center'); }); t.position.set(X(0.42), 1.62, zc + DURYS + (PLOTIS / 2 - DURYS) / 2); t.rotation.y = sukti; scene.add(t); }
    // Stumdomos stiklinės durys: atsiveria priėjus
    for (const k of [-1, 1]) { const dr = grupe(deze(0.03, 2.55, DURYS - 0.04, stiklas), deze(0.05, 0.07, DURYS - 0.04, remas, [0, -1.24, 0]), deze(0.05, 0.07, DURYS - 0.04, remas, [0, 1.24, 0]), deze(0.05, 0.5, 0.04, 0xf1f3ef, [0, -0.1, -k * (DURYS / 2 - 0.12)])); dr.position.set(X(0.2), 1.35, zc + k * DURYS / 2); scene.add(dr); durys.push({ dr, k, zc, x: X(0.2), a: 0 }); }
    // Vidus: šviestuvai, grindjuostė, lentynos su kampiniu augalu
    for (const a of [2.6, 5.6]) for (const k of [-1, 0, 1]) for (const l of [cilindras(0.2, 0.2, 0.03, new THREE.MeshBasicMaterial({ color: 0xffffff }), [X(a), AUKSTIS - 0.01, zc + k * 3.2], undefined, 24), cilindras(0.24, 0.24, 0.02, remas, [X(a), AUKSTIS - 0.005, zc + k * 3.2], undefined, 24)]) { l.castShadow = false; statika.add(l); }
    statika.add(deze(0.04, 0.12, PLOTIS, remas, [X(GYLIS - 0.02), 0.06, zc]), deze(0.03, 0.05, PLOTIS - 1, new THREE.MeshBasicMaterial({ color: 0xffffff }), [X(GYLIS - 0.03), AUKSTIS - 0.35, zc]));
    for (const k of [-1, 1]) { const f = grupe(cilindras(0.24, 0.19, 0.46, 0xe9ece6, [0, 0.23, 0], undefined, 24), cilindras(0.21, 0.21, 0.02, 0x5c4a3a, [0, 0.45, 0])); for (let j = 0; j < 11; j++) { const a = j * 2.4, l = kunas(new THREE.SphereGeometry(1, 7, 5), med([0x5f8a68, 0x6f9a74, 0x527a5e][j % 3], { flatShading: true }), [Math.cos(a) * 0.17, 0.78 + (j % 4) * 0.13, Math.sin(a) * 0.17], [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]); l.scale.set(0.07, 0.36, 0.025); f.add(l); } f.position.set(X(GYLIS - 0.6), 0, zc + k * (PLOTIS / 2 - 0.6)); statika.add(f); }
    // Ant galinės sienos – demo vaizdai virš pakylų
    if (p.demo.length < 3) p.demo.forEach((d, k) => { const n = p.demo.length, dz = n === 1 ? 2.7 : (k ? 1 : -1) * 3.2; for (const q of n === 1 ? [-1, 1] : [1]) plakatas(d, p, X(GYLIS - 0.06), zc + dz * q * (n === 1 ? 1 : s), sukti, n === 1 && q > 0 ? 'b' : ''); });
    const vid = lenta(4.6, 1, (g, w, a) => { rasyti(g, p.apie, w / 2, a * 0.6, 120, 560, '#1d2b2b', w * 0.95, 'center'); });
    vid.position.set(X(GYLIS - 0.02), 3.1, zc); vid.rotation.y = sukti; scene.add(vid);

    plotai.push({ id: i, x0: Math.min(X(0.6), X(GYLIS)), x1: Math.max(X(0.6), X(GYLIS)), z0: zc - PLOTIS / 2, z1: zc + PLOTIS / 2 });
    plotai.push({ id: i, durys: true, x0: Math.min(X(-0.6), X(1.2)), x1: Math.max(X(-0.6), X(1.2)), z0: zc - DURYS, z1: zc + DURYS });
    vartai[i] = { lauke: [X(-1.6), zc], viduje: [X(1.7), zc], zvilgsnis: sukti, s, zc };

    p.demo.forEach((d, k) => {
      const n = p.demo.length, w = (k - (n - 1) / 2) * (n > 2 ? 2.3 : 2.1) * s, x = X(n > 2 ? (k === 1 ? 4.1 : 6.3) : 5.6), z = zc + w;
      const yra = baigti.has(d.id), pak = new THREE.Group();
      pak.add(cilindras(0.62, 0.68, 0.95, med(0xfafbf9), [0, 0.475, 0], undefined, 40), cilindras(0.66, 0.66, 0.04, med(p.spalva), [0, 0.97, 0], undefined, 40));
      const mini = miniatiuros[d.id](); mini.scale.multiplyScalar(1.25); const laik = grupe(mini); laik.position.y = 1.0; pak.add(laik);
      const kort = lenta(1.36, 0.36, (g, W, A) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, A); g.fillStyle = hex(p.spalva); g.fillRect(0, A - 6, W, 6); rasyti(g, d.vardas, W / 2, A * (yra ? 0.62 : 0.5), 40, 640, '#1d2b2b', W * 0.9, 'center'); if (!yra) rasyti(g, 'ruošiama', W / 2, A * 0.82, 28, 450, '#53645f', W * 0.9, 'center'); });
      kort.position.set(-s * 0.78, 0.62, 0); kort.rotation.set(0, sukti, 0); pak.add(kort);
      pak.position.set(x, 0, z); scene.add(pak);
      const taikinys = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 2.1, 10), new THREE.MeshBasicMaterial({ visible: false }));
      taikinys.position.set(x, 1.05, z); taikinys.userData = { pakyla: pakylos.length }; scene.add(taikinys); ant.push(taikinys);
      kliutys.push({ x, z, r: 1.5 });
      pakylos.push({ demo: d, i, x, z, laik, kort, prie: [x - s * 2.8, z], yaw: sukti });
    });
  });
  statika.updateMatrixWorld(true); scene.add(sulieti(statika)); scene.updateMatrixWorld(true);
  renderer.shadowMap.needsUpdate = true;

  // --- Vaikščiojimas ---
  const poz = new THREE.Vector3(0, AKYS, 3.2);
  const gr = { x: 0, z: 0 }; let yaw = 0, pitch = 0, kelias = [], pabaiga = null, galinisYaw = null, artima = null, veikia = false, tekejimas = 0;
  const klav = new Set(), svirtis = { x: 0, y: 0 };
  const kur = (x, z) => plotai.find(p => !p.durys && x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1)?.id ?? plotai.find(p => p.durys && x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1)?.id;
  const T = 0.35;
  const galima = (x, z) => plotai.some(p => x >= p.x0 + (p.durys ? 0 : T) && x <= p.x1 - (p.durys ? 0 : T) && z >= p.z0 + T && z <= p.z1 - T);
  function judeti(dx, dz) {
    if (galima(poz.x + dx, poz.z)) poz.x += dx;
    if (galima(poz.x, poz.z + dz)) poz.z += dz;
    for (const k of kliutys) {
      const ax = poz.x - k.x, az = poz.z - k.z, a = Math.hypot(ax, az);
      if (a < k.r && a > 0.001) { // slystam aplink kliūtį
        const nx = k.x + ax / a * k.r, nz = k.z + az / a * k.r, sl = 0.02 * (ax * dz - az * dx > 0 ? 1 : -1);
        const tx = nx - az / a * sl, tz = nz + ax / a * sl;
        if (galima(tx, tz)) { poz.x = tx; poz.z = tz; }
      }
    }
  }
  function eiti(x, z, { yaw: y = null, tada = null } = {}) {
    const is = kur(poz.x, poz.z) ?? -1, i = kur(x, z) ?? -1;
    kelias = [];
    if (is !== i) { if (is >= 0) kelias.push(vartai[is].viduje, vartai[is].lauke); if (i >= 0) kelias.push(vartai[i].lauke, vartai[i].viduje); }
    kelias.push([x, z]); galinisYaw = y; pabaiga = tada; tekejimas = 0;
  }
  const stabdyti = () => { kelias = []; pabaiga = null; galinisYaw = null; };
  const sukis = (tikslas, dt, greitis = 4) => { const d = Math.atan2(Math.sin(tikslas - yaw), Math.cos(tikslas - yaw)); yaw += d * Math.min(1, dt * greitis); return Math.abs(d); };

  function eitiPriePakylos(k, atid) { const p = pakylos[k]; eiti(...p.prie, { yaw: p.yaw, tada: atid ? () => atidaryti(p.demo.id) : null }); }

  // Pelė ir lietimas: tempi – žvalgaisi, bakstelėji – eini
  const spind = new THREE.Raycaster(); let vilk = null;
  const drobe = renderer.domElement; drobe.style.touchAction = 'none';
  drobe.addEventListener('pointerdown', e => { if (vilk) return; vilk = { id: e.pointerId, x: e.clientX, y: e.clientY, kel: 0, t: performance.now() }; drobe.setPointerCapture(e.pointerId); });
  drobe.addEventListener('pointermove', e => {
    if (vilk?.id !== e.pointerId) return;
    const dx = e.clientX - vilk.x, dy = e.clientY - vilk.y; vilk.x = e.clientX; vilk.y = e.clientY; vilk.kel += Math.abs(dx) + Math.abs(dy);
    if (vilk.kel > 6) { const k = 2.6 / Math.max(420, Math.min(innerWidth, 1100)); yaw += dx * k; pitch = THREE.MathUtils.clamp(pitch + dy * k, -0.9, 0.7); galinisYaw = null; }
  });
  drobe.addEventListener('pointercancel', () => { vilk = null; });
  drobe.addEventListener('pointerup', e => {
    if (vilk?.id !== e.pointerId) return;
    const buvo = vilk; vilk = null;
    if (!veikia || buvo.kel > 6 || performance.now() - buvo.t > 600) return;
    spind.setFromCamera(new THREE.Vector2(e.offsetX / drobe.clientWidth * 2 - 1, 1 - e.offsetY / drobe.clientHeight * 2), camera);
    const pat = spind.intersectObjects(ant, false).find(h => h.object.material !== stiklas);
    if (!pat) return;
    const d = pat.object.userData;
    if (d.demo) return eitiPriePakylos(pakylos.findIndex(p => p.demo.id === d.demo), baigti.has(d.demo));
    if (d.pakyla != null) return eitiPriePakylos(d.pakyla, baigti.has(pakylos[d.pakyla].demo.id));
    if (d.parduotuve != null) return iParduotuve(d.parduotuve);
    let { x, z } = pat.point; let ats = Math.hypot(x - poz.x, z - poz.z);
    if (pat.point.y > 0.3) { const f = Math.max(0, ats - 1.6) / ats; x = poz.x + (x - poz.x) * f; z = poz.z + (z - poz.z) * f; ats *= f; } // prie sienos neprisiglaudžiam
    for (let k = 0; k <= 20; k++) { const f = 1 - k / 20, tx = poz.x + (x - poz.x) * f, tz = poz.z + (z - poz.z) * f; if (galima(tx, tz) && !kliutys.some(q => Math.hypot(tx - q.x, tz - q.z) < q.r + 0.05)) { if (ats * f > 0.3) eiti(tx, tz); return; } }
  });
  function iParduotuve(i) { const v = vartai[i]; eiti(v.s * (PUSE + (camera.aspect < 1 ? -0.2 : 0.4)), v.zc, { yaw: v.zvilgsnis }); }

  const KL = { KeyW: 'p', ArrowUp: 'p', KeyS: 'a', ArrowDown: 'a', KeyA: 'k', KeyD: 'd', ArrowLeft: 'sk', ArrowRight: 'sd', KeyQ: 'sk' };
  addEventListener('keydown', e => {
    if (!veikia || e.ctrlKey || e.metaKey || e.altKey) return;
    if (KL[e.code]) { klav.add(KL[e.code]); stabdyti(); e.preventDefault(); }
    if ((e.code === 'KeyE' || (e.code === 'Enter' && document.activeElement === document.body)) && artima && baigti.has(artima.demo.id)) atidaryti(artima.demo.id);
  });
  addEventListener('keyup', e => klav.delete(KL[e.code]));
  addEventListener('blur', () => klav.clear());

  const dydis = () => { const w = vieta.clientWidth, a = vieta.clientHeight; if (!w || !a) return; renderer.setSize(w, a, false); camera.aspect = w / a; camera.fov = w < a ? 76 : 60; camera.updateProjectionMatrix(); };
  new ResizeObserver(dydis).observe(vieta); dydis();

  const tikrinti = kokybe(renderer);
  let pries = performance.now(), t0 = 0;
  function kadras() {
    const t = performance.now(), dt = Math.min((t - pries) / 1000, 0.1); tikrinti(t - pries); pries = t; t0 += dt;
    let fx = 0, fz = 0, greitis = 3.4;
    const pr = (klav.has('p') ? 1 : 0) - (klav.has('a') ? 1 : 0) - svirtis.y, sn = (klav.has('d') ? 1 : 0) - (klav.has('k') ? 1 : 0);
    yaw += ((klav.has('sk') ? 1 : 0) - (klav.has('sd') ? 1 : 0) - svirtis.x) * dt * 1.8;
    if (!kelias.length) gr.x = gr.z = 0;
    if (pr || sn) { stabdyti(); const n = Math.max(1, Math.hypot(pr, sn)); fx = (-Math.sin(yaw) * pr + Math.cos(yaw) * sn) / n; fz = (-Math.cos(yaw) * pr - Math.sin(yaw) * sn) / n; judeti(fx * greitis * dt, fz * greitis * dt); }
    else if (kelias.length) {
      const [x, z] = kelias[0], dx = x - poz.x, dz = z - poz.z, a = Math.hypot(dx, dz); tekejimas += dt;
      let liko = a; for (let i = 1; i < kelias.length; i++) liko += Math.hypot(kelias[i][0] - kelias[i - 1][0], kelias[i][1] - kelias[i - 1][1]);
      // Įsibėgėja, posūkius užapvalina, prie tikslo sulėtėja
      greitis = maziauJudesio ? 1e3 : Math.min(5.2, 0.7 + liko * 2.2); const tarp = kelias.length > 1, f = maziauJudesio ? 1 : 1 - Math.exp(-dt * 5); gr.x += (dx / (a || 1) * greitis - gr.x) * f; gr.z += (dz / (a || 1) * greitis - gr.z) * f;
      if (a < (tarp && !maziauJudesio ? 0.7 : 0.12) || tekejimas > 9) { kelias.shift(); tekejimas = 0; if (!kelias.length && galinisYaw == null) { pabaiga?.(); pabaiga = null; } }
      else { const v = Math.hypot(gr.x, gr.z), zi = Math.min(1, a / Math.max(1e-6, v * dt)); judeti(gr.x * dt * zi, gr.z * dt * zi); if (!vilk) sukis(kelias.length === 1 && galinisYaw != null && a < 2.6 ? galinisYaw : Math.atan2(-dx, -dz), dt, 3.2); }
    } else if (galinisYaw != null) { pitch += (-0.12 - pitch) * Math.min(1, dt * 4); if (sukis(galinisYaw, dt, maziauJudesio ? 100 : 6) < 0.05) { galinisYaw = null; const f = pabaiga; pabaiga = null; f?.(); } }
    // Artimiausia pakyla, į kurią žiūrima
    let nauja = null, maz = 3.3;
    if (veikia) for (const p of pakylos) { const dx = p.x - poz.x, dz = p.z - poz.z, a = Math.hypot(dx, dz); if (a < maz && (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / a > 0.6) { maz = a; nauja = p; } }
    if (nauja !== artima) { if (artima) artima.kort.visible = true; if (nauja) nauja.kort.visible = false; artima = nauja; arti(nauja?.demo ?? null); }
    if (!maziauJudesio) for (const p of pakylos) if (Math.abs(p.z - poz.z) < 14) p.laik.rotation.y = t0 * 0.35 + p.z;
    for (const d of durys) { const t = Math.hypot(poz.x - d.x, poz.z - d.zc) < 3.6 ? 1 : 0; if (d.a !== t) { d.a = maziauJudesio ? t : THREE.MathUtils.clamp(d.a + (t ? 1 : -1) * dt * 1.9, 0, 1); const e = d.a * d.a * (3 - 2 * d.a); d.dr.position.z = d.zc + d.k * (DURYS / 2 + e * (DURYS - 0.08)); } }
    camera.position.copy(poz); camera.rotation.set(pitch, yaw, 0);
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(kadras);
  return {
    svirtis, iParduotuve, renderer, scene,
    pradeti() { veikia = true; eiti(0, 1.6); },
    veikti(v) { veikia = v; klav.clear(); if (!v) { stabdyti(); svirtis.x = svirtis.y = 0; } },
    pauze(p) { pries = performance.now(); renderer.setAnimationLoop(p ? null : kadras); },
    prieDemo(id) { const p = pakylos.find(p => p.demo.id === id); if (p) { stabdyti(); poz.set(p.prie[0], AKYS, p.prie[1]); yaw = p.yaw; pitch = -0.12; } },
    busena: () => ({ x: poz.x, z: poz.z, yaw, artima: artima?.demo.id, kelias: kelias.length }),
  };
}
