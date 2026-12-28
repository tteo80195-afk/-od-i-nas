// Kovos mediko treniruoklis: viena 5 minučių scena. Mediko nepatikrinta – tik sąsajos ir ataskaitos idėja.
import { kalba, t } from '../../js/kalba.js';
import * as THREE from 'three';
import { h, pakeisti, slankiklis, pasirinkimas, issaugotiFaila } from '../../js/ui.js';
import { sukurtiPerziura, med, kunas, deze, grupe, apvaliDeze } from '../../js/scena.js';
import { zmogus } from '../../js/modeliai/zmogus.js';
import { dangus, zeme, zole, medziai, maisai } from '../../js/modeliai/aplinka.js';
import { sek, laikas, laikoJuosta, palyginimas, bandymai, visiBandymai, issaugotiBandyma, istrintiBandymus, sutvarkytiKoda, paskutinisKodas, bandymuFailas, ikeltiBandymus, nustatymai, numatytieji, pagalNustatymus, suvestine, PAVYZDINE } from './ataskaita.js';
import { VEIKSMAI, IS_VISO, REIKIA_SUKTI, ATSILEIDZIA_PO, PATIKRA_PO, MIEGUISTAS, NEATSAKO } from './ribos.js';
import { klausimaiMedikui } from './lapas.js';
import { rodytiLapa } from '../../js/lapas.js';


// Kur ant kojos yra diržas (v: 0 – klubas, 100 – kulkšnis): vieta, storis ir kryptis
const KOJA = [[0.07, 0.12, 0.09, 0.1], [0.5, 0.12, 0.125, 0.077], [0.9, 0.11, 0.15, 0.07]];
function kojoje(v) { const x = 0.06 + v / 100 * 0.82, i = x < 0.5 ? 0 : 1, [A, B] = [KOJA[i], KOJA[i + 1]], t = (x - A[0]) / (B[0] - A[0]); return { x, y: A[1] + (B[1] - A[1]) * t, z: A[2] + (B[2] - A[2]) * t, r: A[3] + (B[3] - A[3]) * t, k: Math.atan2(B[2] - A[2], B[0] - A[0]) }; }
// Dvi situacijos toje pačioje vietoje: kita žaizda ir kita šviesa. ribos: iki kur „virš žaizdos“ ir kitos zonos (0 – klubas, 100 – kulkšnis)
const SITUACIJOS = {
  diena: { vardas: 'Diena, žaizda šlaunyje', zaizda: 38, pradzia: 62, ribos: [[27, 'auksciau'], [43, 'zaizda'], [60, 'kelis'], [101, 'zemiau']], tekstas: 'Kolega guli už smėlio maišų. Iš dešinės kojos stipriai bėga kraujas. Turi penkias minutes, kol atvyks evakuacija.' },
  sutemos: { vardas: 'Sutemos, žaizda blauzdoje', zaizda: 76, pradzia: 90, ribos: [[43, 'auksciau'], [60, 'kelis'], [66, 'auksciau'], [86, 'zaizda'], [101, 'zemiau']], tekstas: 'Temsta. Kolega guli už smėlio maišų, iš dešinės blauzdos stipriai bėga kraujas. Turi penkias minutes, kol atvyks evakuacija.' },
};
const VAIZDAI = { visa: [0.45, 1.12, 2.02, 0.08, 0.14, -0.05], koja: [0.62, 0.86, 1.02, 0.42, 0.1, 0.1] };

export default function (vieta) {
  const scena = h('div.scena'), skyd = h('div.skyd');
  vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [1.5, 2.1, 3.2], taikinys: [0.1, 0.05, 0], fonas: 0xdfe3da, max: 7, min: 0.55, lubos: 1.47 });
  const { scene, camera, valdymas } = P; P.seseliuPlotas(2.6); P.saule.position.set(3.2, 5.4, 3.4); P.saule.shadow.mapSize.set(2048, 2048); P.saule.shadow.normalBias = 0.012; P.saule.intensity = 2.7; scene.fog = new THREE.Fog(0xdfdfd0, 12, 46);

  // Vieta: laukas prie smėlio maišų, kuprinė, dėžės, medžiai tolumoje
  const nelygu = (x, z) => { const r = Math.hypot(x, z); return r < 2.4 ? 0 : Math.min(1, (r - 2.4) / 5) * (Math.sin(x * 0.42) * 0.22 + Math.cos(z * 0.36 + x * 0.2) * 0.26); };
  const dienosD = dangus(), sutemuD = dangus({ virsus: '#1f2c42', vidurys: '#4b566b', horizontas: '#b98a68', saule: null, debesys: 14, sekla: 8 }), zibintas = new THREE.PointLight(0xffd9a0, 0, 7, 1.6); zibintas.position.set(0.7, 1.25, 0.95); scene.add(zibintas, sutemuD);
  scene.add(dienosD, zeme({ h: nelygu }), zole({ n: 1100, plotas: 10, h: nelygu, tuscia: (x, z) => Math.abs(x) < 1.55 && Math.abs(z - 0.05) < 0.85 || z > 1.2 && z < 3.4 && Math.abs(x - 0.4) < 0.8 }), medziai({ h: nelygu, n: 34, r1: 15, r2: 26 }));
  scene.add(maisai([[-2.5, 0.2], [-2.0, -0.85], [-0.9, -1.3], [0.4, -1.35], [1.5, -1.15]], 4), maisai([[2.5, -1.6], [3.4, -1.0]], 2));
  const paklotas = kunas(apvaliDeze(2.45, 0.016, 1.12, 3, 0.008), med(0x6d7a5b, { roughness: 1 }), [0.02, 0.006, 0.03], [0, 0.04, 0]); scene.add(paklotas);
  const kup = grupe(kunas(apvaliDeze(0.46, 0.34, 0.26, 4, 0.06), 0x55654a, [0, 0.17, 0]), kunas(apvaliDeze(0.34, 0.17, 0.08, 4, 0.03), 0x4a5a41, [0, 0.14, 0.15]), kunas(apvaliDeze(0.47, 0.06, 0.27, 3, 0.025), 0x4a5a41, [0, 0.33, 0]), deze(0.03, 0.34, 0.012, 0x39452f, [-0.13, 0.17, 0.137]), deze(0.03, 0.34, 0.012, 0x39452f, [0.13, 0.17, 0.137]), kunas(new THREE.CylinderGeometry(0.052, 0.052, 0.006, 28), 0x2f7d5b, [0, 0.15, 0.192], [Math.PI / 2, 0, 0]), deze(0.056, 0.016, 0.004, 0xf6f6f0, [0, 0.15, 0.197]), deze(0.016, 0.056, 0.004, 0xf6f6f0, [0, 0.15, 0.197]));
  kup.position.set(-0.95, 0.01, 0.98); kup.rotation.y = 0.5; scene.add(kup);
  const dezute = (x, y, z, r, m = 1) => { const g = grupe(kunas(apvaliDeze(0.62, 0.36, 0.42, 3, 0.015), 0x7a6b4c, [0, 0.18, 0]), deze(0.64, 0.03, 0.44, 0x685a3f, [0, 0.27, 0]), deze(0.64, 0.03, 0.44, 0x685a3f, [0, 0.09, 0])); g.position.set(x, y, z); g.rotation.y = r; g.scale.setScalar(m); return g; };
  scene.add(dezute(1.75, 0, -0.62, 0.2), dezute(1.72, 0.36, -0.66, -0.12, 0.8));

  // Sužeistasis guli ant nugaros
  const X = Math.PI / 2, zm = zmogus({ poza: 'guli', kaire: { kelis: [0.17, 0.52, 0.17], kulksnis: [0.17, 0.17, 0] }, desine: {}, zg: 0.0145 });
  zm.g.matrixAutoUpdate = false; zm.g.matrix.makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0)).setPosition(1.0, 0.135, 0); zm.g.matrixWorldNeedsUpdate = true; scene.add(zm.g);
  scene.add(kunas(apvaliDeze(0.2, 0.05, 0.3, 4, 0.024), 0x8a8468, [-0.72, 0.035, 0]));
  let situacija = 'diena'; const Z = kojoje(38), zaizda = grupe(kunas(new THREE.SphereGeometry(1, 20, 12), med(0x7c211d, { roughness: 0.4 }), [0, 0, 0]), kunas(new THREE.SphereGeometry(1, 16, 10), med(0x4f1512, { roughness: 0.3 }), [0.004, 0.006, 0])); zaizda.children[0].scale.set(0.052, 0.012, 0.04); zaizda.children[1].scale.set(0.022, 0.01, 0.013); zaizda.position.set(Z.x, Z.y + Z.r * 0.86, Z.z + Z.r * 0.42); zaizda.rotation.x = 0.45; scene.add(zaizda);
  const demG = new THREE.CircleGeometry(1, 60), dp = demG.getAttribute('position'); for (let i = 1; i < dp.count; i++) { const k = 1 + Math.sin(i * 0.63) * 0.09 + Math.sin(i * 0.31 + 1) * 0.13; dp.setXY(i, dp.getX(i) * k, dp.getY(i) * k); }
  const bala = kunas(demG, med(0x701d19, { roughness: 0.22, transparent: true, opacity: 0.93 }), [Z.x + 0.03, 0.0165, Z.z + 0.17], [-X, 0, 0.4]); bala.castShadow = false; scene.add(bala);
  const tvarstis = grupe(kunas(new THREE.CylinderGeometry(1, 1, 0.1, 36, 1, true), med(0xf1ede2, { side: THREE.DoubleSide }), [0, 0, 0], [0, 0, X]), kunas(new THREE.TorusGeometry(1, 0.05, 8, 36), 0xe3dece, [0.028, 0, 0], [0, X, 0]), kunas(new THREE.TorusGeometry(1, 0.05, 8, 36), 0xe3dece, [-0.03, 0, 0], [0, X, 0])); tvarstis.children[0].scale.set(Z.r + 0.007, 1, Z.r + 0.007); tvarstis.children[1].scale.set(Z.r + 0.003, Z.r + 0.003, 0.4); tvarstis.children[2].scale.copy(tvarstis.children[1].scale); tvarstis.position.set(Z.x, Z.y, Z.z); tvarstis.rotation.y = -Z.k;
  const dangSv = scene.children.find(x => x.isHemisphereLight);
  function taikytiSituacija(s) {
    situacija = s; const q = kojoje(SITUACIJOS[s].zaizda), tams = s === 'sutemos'; dienosD.visible = !tams; sutemuD.visible = tams; zibintas.intensity = tams ? 5 : 0; dangSv.intensity = tams ? 0.62 : 2.1; P.saule.intensity = tams ? 0.35 : 2.7; P.saule.color.set(tams ? 0x9db4dd : 0xfff4e2); scene.fog.color.set(tams ? 0x6f6a69 : 0xdfdfd0);
    zaizda.position.set(q.x, q.y + q.r * 0.86, q.z + q.r * 0.42); bala.position.set(q.x + 0.03, 0.0165, q.z + 0.17); tvarstis.position.set(q.x, q.y, q.z); tvarstis.rotation.y = -q.k; tvarstis.children[0].scale.set(q.r + 0.007, 1, q.r + 0.007); for (const i of [1, 2]) tvarstis.children[i].scale.set(q.r + 0.003, q.r + 0.003, 0.4); P.atnaujinti?.();
  }
  // Apklotas: lygus audeklas, prigulęs prie kūno
  const apG = new THREE.PlaneGeometry(1.42, 1.16, 90, 70).rotateX(-X), ap = apG.getAttribute('position'), ky = (x, z) => { const kr = x < -0.02 ? 0.32 * Math.exp(-((z / 0.27) ** 4)) : 0; const ko = Math.max((0.25 + 0.05 * Math.exp(-(((x - 0.16) / 0.12) ** 2))) * Math.exp(-(((z - 0.13) / 0.13) ** 4)), (0.25 + 0.2 * Math.exp(-(((x - 0.44) / 0.25) ** 2))) * Math.exp(-(((z + 0.17) / 0.11) ** 4))); return Math.max(kr, x > -0.12 ? ko : 0, x < 0.24 ? 0.21 * Math.exp(-(((Math.abs(z) - 0.38) / 0.13) ** 4)) : 0); };
  // tikras kūno aukštis 2 cm tinklelyje: audeklas niekur negali būti žemiau
  const KZ = 0.02, kunoY = new Map(), kv = new THREE.Vector3(), kr2 = (x, z) => Math.round(x / KZ) * 1000 + Math.round(z / KZ); zm.g.updateMatrixWorld(true);
  zm.g.traverse(m => { if (!m.isMesh) return; const vp = m.geometry.getAttribute('position'); for (let i = 0; i < vp.count; i++) { kv.fromBufferAttribute(vp, i).applyMatrix4(m.matrixWorld); const k = kr2(kv.x, kv.z); if (kv.y > (kunoY.get(k) ?? 0)) kunoY.set(k, kv.y); } });
  const kunoAukstis = (x, z) => { let m = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i * i + j * j < 6) m = Math.max(m, kunoY.get(kr2(x + i * KZ, z + j * KZ)) ?? 0); return m; };
  for (let i = 0; i < ap.count; i++) { const x = ap.getX(i) + 0.22, z = ap.getZ(i); let y = 0, n = 0; for (const dx of [-0.05, 0, 0.05]) for (const dz of [-0.04, 0, 0.04]) { y += ky(x + dx, z + dz); n++; } let q = 0, w = 0; if (x > -0.6) for (let dx = -0.04; dx < 0.05; dx += 0.02) for (let dz = -0.04; dz < 0.05; dz += 0.02) { q += kunoAukstis(x + dx, z + dz); w++; } ap.setXYZ(i, x, Math.max(0.036 + y / n, w ? q / w + 0.012 : 0) + Math.sin(x * 23 + z * 13) * 0.004 + Math.sin(z * 31 - x * 9) * 0.004, z); } apG.computeVertexNormals();
  const apklotas = kunas(apG, med(0xcfa94a, { metalness: 0.45, roughness: 0.42, side: THREE.DoubleSide })); 
  // Turniketas: diržas, plokštelė, svirtelė, fiksatorius
  const dzS = new THREE.LatheGeometry([[1, -0.019], [1.055, -0.019], [1.055, 0.019], [1, 0.019]].map(([a, b]) => new THREE.Vector2(a, b)), 48), juosta = kunas(dzS, med(0x23282b, { roughness: 0.75, side: THREE.DoubleSide }), [0, 0, 0], [0, 0, X]);
  const svirtele = grupe(kunas(new THREE.CapsuleGeometry(0.0062, 0.125, 6, 12), 0xe2a63a, [0, 0, 0], [X, 0, 0])), virsus = grupe(kunas(apvaliDeze(0.044, 0.008, 0.1, 3, 0.003), 0x15191b, [0, 0.004, 0]), kunas(new THREE.TorusGeometry(0.015, 0.0045, 8, 20, 4.4), 0x15191b, [0, 0.018, 0.052], [X, 0, 0.9]), svirtele); svirtele.position.y = 0.019;
  const zyme = grupe(deze(0.046, 0.003, 0.052, 0xfafaf5, [0, 0.009, -0.075]), deze(0.03, 0.0035, 0.004, 0x2b3a5c, [0, 0.0095, -0.066]), deze(0.03, 0.0035, 0.004, 0x2b3a5c, [0, 0.0095, -0.08])); virsus.add(zyme);
  const uodega = kunas(apvaliDeze(0.036, 0.004, 0.17, 2, 0.002), 0x23282b, [0, 0, 0]); const turniketas = grupe(juosta, virsus, uodega); scene.add(tvarstis, apklotas, turniketas);

  let rodomaSamone = null, b, kamTikslas = null, laisvas = 0;
  function nauja() {
    b = { t: 0, eina: false, baigta: false, atlikta: {}, ivykiai: [], srautai: [], vel: [], kadrai: [], kraujas: 0, turn: { yra: false, deda: null, vieta: SITUACIJOS[situacija].pradzia, sukta: 0, fiksuota: false, atsileido: false }, samone: 'atsako' };
  }
  const zona = v => SITUACIJOS[situacija].ribos.find(r => v < r[0])[1];
  const ZONOS = { auksciau: 'virš žaizdos', zaizda: 'ant žaizdos', kelis: 'ant kelio sąnario', zemiau: 'žemiau žaizdos' };
  // Kiek stipriai bėga kraujas (0–1)
  const srautas = () => { const u = b.turn; if (!u.yra || zona(u.vieta) !== 'auksciau') return 1; const s = Math.min(1, u.sukta / REIKIA_SUKTI); return Math.max(0, 1 - s) + (u.atsileido ? 0.45 : 0); };
  const sustabdyta = () => srautas() < 0.02, lygis = s => s < 0.02 ? 0 : s < 0.5 ? 1 : 2;
  const irasyti = (tekstas, tipas = 'veiksmas') => { b.ivykiai.push({ t: b.t, tekstas, tipas }); };
  // Sustabdytas kraujavimas vėl prasidėjo arba vėl liovėsi. Trumpas svirtelės atleidimas veržiant – ta pati pertrauka
  function sektiKrauja() {
    const p = b.vel.at(-1), bega = !sustabdyta(); if (b.atlikta.sustabdyta == null) return;
    if (bega && (!p || p[1] != null)) { if (p && b.turn.deda && b.t - p[1] < 5) p[1] = null; else b.vel.push([b.t, null]); } else if (!bega && p && p[1] == null) p[1] = b.t;
  }
  function praleisti(dt) { // laikas eina, kraujas bėga; juostai įsimenama, kada kaip stipriai
    sektiKrauja(); const s = srautas(), l = lygis(s), p = b.srautai.at(-1), nuo = b.t; b.t = Math.min(IS_VISO, b.t + dt); b.kraujas += s * dt;
    if (p && p.l === l) p.iki = b.t; else b.srautai.push({ nuo, iki: b.t, l });
    kadras();
  }

  // Kas sekundę įsimenama scena, kad ataskaitoje instruktorius galėtų ją peržiūrėti
  const kadras = () => { const q = b.kadrai.at(-1), k = { t: b.t, kraujas: b.kraujas, samone: b.samone, turn: { ...b.turn }, atlikta: { ...b.atlikta } }; if (q && Math.floor(q.t) === Math.floor(b.t)) b.kadrai[b.kadrai.length - 1] = k; else b.kadrai.push(k); };
  const spaudTekstas = () => ['sustabdytas', 'silpnesnis', 'stiprus'][lygis(srautas())];
  function vaizdas() {
    const u = b.turn, k = kojoje(u.vieta), v = Math.min(1, u.sukta / REIKIA_SUKTI), r = k.r + 0.009 - v * 0.009;
    turniketas.visible = u.yra || !!u.deda; turniketas.position.set(k.x, k.y, k.z); turniketas.rotation.y = -k.k;
    juosta.scale.set(r, 1, r); virsus.position.set(0, r * 1.05 * Math.cos(0.42), r * 1.05 * Math.sin(0.42)); virsus.rotation.x = 0.42;
    svirtele.rotation.y = -u.sukta * Math.PI; uodega.position.set(0.004, -k.y + 0.024, r + 0.06); uodega.rotation.set(-0.05, 0.12, 0); zyme.visible = !!b.atlikta.laikas;
    tvarstis.visible = !!b.atlikta.tvarstis; zaizda.visible = !b.atlikta.tvarstis; apklotas.visible = !!b.atlikta.apklotas; zm.rankos.forEach(() => {});
    const d = 0.05 + Math.min(0.36, Math.sqrt(b.kraujas / 260) * 0.36); bala.scale.set(d * 1.25, d, 1);
  }

  // Turniketo valdikliai scenoje: tempiama rankenėlė ir sukamas ratas
  const rankenele = h('button.tempti', { type: 'button', hidden: true, 'aria-label': 'Turniketo diržas. Tempk palei koją arba naudok rodykles' }, h('span', { 'aria-hidden': 'true' }, '‹'), 'tempk', h('span', { 'aria-hidden': 'true' }, '›'));
  const ratas = h('div.ratas', { hidden: true, tabindex: 0, role: 'slider', 'aria-label': 'Svirtelė. Suk ratu arba spausk rodyklę į dešinę', 'aria-valuemin': 0, 'aria-valuemax': REIKIA_SUKTI + 1 });
  ratas.innerHTML = '<svg viewBox="0 0 180 180" aria-hidden="true"><circle cx="90" cy="90" r="74" class="f"/><circle cx="90" cy="90" r="74" class="p" pathLength="100"/><g class="s"><path d="M90 30V150" class="lazda"/><circle cx="90" cy="30" r="19" class="g"/><path d="M83 27a9 9 0 1 1 1 9M83 20v8h8" class="r"/></g></svg>';
  scena.append(rankenele, ratas);
  const lankas = ratas.querySelector('.p'), svyra = ratas.querySelector('.s');
  function rodytiRata() { const v = Math.min(1, b.turn.sukta / REIKIA_SUKTI); lankas.style.strokeDasharray = `${v * 100} 100`; ratas.classList.toggle('gana', sustabdyta()); svyra.setAttribute('transform', `rotate(${b.turn.sukta * 180} 90 90)`); ratas.setAttribute('aria-valuenow', b.turn.sukta.toFixed(1)); ratas.setAttribute('aria-valuetext', spaudTekstas()); }
  const v3 = new THREE.Vector3();
  function rankenelesVieta() { if (rankenele.hidden) return; const k = kojoje(b.turn.vieta); v3.set(k.x, k.y + k.r, k.z + 0.02).project(camera); const w = scena.clientWidth, a = scena.clientHeight; rankenele.style.transform = `translate(${Math.max(50, Math.min(w - 50, (v3.x + 1) / 2 * w))}px,${Math.max(8, (1 - v3.y) / 2 * a - 74)}px) translateX(-50%)`; }
  const spind = new THREE.Raycaster(), plokst = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.2), T = new THREE.Vector3();
  function pagalPirsta(e) { const r = P.renderer.domElement.getBoundingClientRect(); spind.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera); return spind.ray.intersectPlane(plokst, T); }
  const statyti = v => { b.turn.vieta = Math.max(4, Math.min(92, v)); b.turn.sukta = 0; b.turn.yra = false; turnTekstai(); };
  let tempia = null;
  const pradetiTempti = (e, poslinkis) => { tempia = { id: e.pointerId, poslinkis }; valdymas.enabled = false; };
  rankenele.addEventListener('pointerdown', e => { const p = pagalPirsta(e); if (!p) return; rankenele.setPointerCapture(e.pointerId); pradetiTempti(e, kojoje(b.turn.vieta).x - p.x); });
  P.renderer.domElement.addEventListener('pointerdown', e => {
    kamTikslas = null; if (b.turn.deda !== 'vieta') return; const p = pagalPirsta(e); if (!p || Math.abs(p.z - 0.12) > 0.17 || p.x < 0 || p.x > 0.95) return;
    pradetiTempti(e, 0); judinti(e);
  });
  function judinti(e) { if (!tempia || e.pointerId !== tempia.id) return; const p = pagalPirsta(e); if (p) statyti((p.x + tempia.poslinkis - 0.06) / 0.82 * 100); }
  const baigtiTempti = e => { if (tempia && e.pointerId === tempia.id) { tempia = null; valdymas.enabled = true; } };
  window.addEventListener('pointermove', judinti); window.addEventListener('pointerup', baigtiTempti); window.addEventListener('pointercancel', baigtiTempti);
  rankenele.addEventListener('keydown', e => { const d = { ArrowLeft: -2, ArrowRight: 2 }[e.key]; if (d) { e.preventDefault(); statyti(b.turn.vieta + d); } });
  let suka = null; const kampas = e => { const r = ratas.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  function sukti(d) { const u = b.turn; u.yra = true; u.sukta = Math.max(0, Math.min(REIKIA_SUKTI + 1, u.sukta + d)); if (u.sukta >= REIKIA_SUKTI) u.atsileido = false; turnTekstai(); }
  ratas.addEventListener('pointerdown', e => { ratas.setPointerCapture(e.pointerId); suka = kampas(e); e.preventDefault(); });
  ratas.addEventListener('pointermove', e => { if (suka == null) return; const k = kampas(e); let d = k - suka; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; suka = k; sukti(d / Math.PI); });
  for (const t of ['pointerup', 'pointercancel']) ratas.addEventListener(t, () => { suka = null; });
  ratas.addEventListener('keydown', e => { const d = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 }[e.key]; if (d) { e.preventDefault(); sukti(d); } });

  // Skydelis
  const rod = { laikas: h('b'), kraujas: h('b'), zmogus: h('b') }, pranesimas = h('p.pran.lipni', { 'aria-live': 'polite' }), veiksmuVieta = h('div');
  const pranesti = (t, blogai) => { pranesimas.textContent = t; pranesimas.hidden = false; pranesimas.className = 'pran lipni' + (blogai ? ' blogai' : ''); };
  function rodikliai() { rod.laikas.textContent = laikas(IS_VISO - sek(b.t)); rod.kraujas.textContent = spaudTekstas(); rod.zmogus.textContent = b.samone; }

  function veiksmas(id, kaina) {
    if (b.baigta) return;
    if (id === 'turniketas') { turniketoVieta(); return; }
    const pirmas = !b.atlikta[id]; praleisti(kaina);
    if (pirmas) b.atlikta[id] = b.t;
    const u = b.turn;
    const atsakymai = {
      saugu: 'Apsidairei. Šaudymas nutolo, prie sužeistojo eiti galima.',
      pirstines: 'Pirštinės užmautos.',
      laikas: u.yra ? 'Laikas užrašytas ant turniketo, matys ir kitas medikas.' : 'Nėra ką žymėti: turniketas dar neuždėtas.',
      kvepavimas: b.samone === 'neatsako' ? 'Neatsako, bet kvėpuoja. Kvėpavimo takai laisvi.' : 'Kvėpuoja pats, kalba trumpais sakiniais.',
      tvarstis: sustabdyta() ? 'Žaizda sutvarstyta.' : 'Tvarstis greitai permirksta: kraujas vis dar bėga.',
      perziura: !u.yra ? 'Turniketo dar nėra.' : u.atsileido ? 'Turniketas buvo atsileidęs. Priveržei, kraujas nebebėga.' : 'Turniketas laikosi.',
      apklotas: 'Užklotas nuo šalčio.', evakuacija: 'Evakuacija iškviesta.',
    };
    if (id === 'laikas' && !u.yra) delete b.atlikta.laikas;
    if (id === 'perziura') { if (!u.yra) delete b.atlikta.perziura; else { b.atlikta.perziura = b.t; u.atsileido = false; } }
    irasyti(VEIKSMAI.find(v => v[0] === id)[1]);
    if (id === 'tvarstis' && !sustabdyta()) irasyti('Tvarstis dėtas nesustabdžius kraujavimo', 'klaida');
    pranesti(atsakymai[id], (id === 'laikas' || id === 'perziura') && !u.yra || id === 'tvarstis' && !sustabdyta());
    mygtukai(); rodikliai(); vaizdas();
  }
  function mygtukai() {
    rankenele.hidden = ratas.hidden = true; b.turn.deda = null;
    pakeisti(veiksmuVieta, h('h3', 'Ką darai?'), h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(165px,1fr))', gap: '8px', marginTop: '8px' } },
      VEIKSMAI.map(([id, t, k]) => { const jau = b.atlikta[id] && id !== 'perziura' && id !== 'turniketas'; return h('button.mygt', { type: 'button', disabled: !!jau, onclick: () => veiksmas(id, k) }, id === 'turniketas' && b.turn.yra ? 'Pataisyti turniketą' : t); })),
      h('div.eile', { style: { marginTop: '14px' } }, h('button.mygt.pagr', { onclick: () => baigti('Perdavei sužeistąjį.') }, 'Perduoti ir baigti')));
  }
  // Turniketas dedamas trimis žingsniais: vieta, veržimas, fiksavimas
  let turnTekstai = () => {};
  const zingsniai = n => h('ol.zingsniai', ['Vieta', 'Užveržti', 'Užfiksuoti'].map((t, i) => h('li', { 'aria-current': i === n ? 'step' : null, className: i < n ? 'jau' : '' }, t)));
  function turniketoVieta() {
    const u = b.turn; u.deda = 'vieta'; pranesimas.hidden = true; u.fiksuota = false; kamTikslas = VAIZDAI.koja; rankenele.hidden = false; ratas.hidden = true;
    const t = h('p', { 'aria-live': 'polite' }), sl = slankiklis('Arba perstumk čia', { min: 5, max: 90, value: u.vieta, rodyti: () => '', onchange: v => statyti(v) });
    turnTekstai = () => { t.textContent = 'Diržas dabar ' + ZONOS[zona(u.vieta)] + '.'; sl.nustatyti(u.vieta); vaizdas(); rodikliai(); };
    pakeisti(veiksmuVieta, zingsniai(0), h('p.pran', 'Pirštu patempk diržą palei koją ten, kur jis turi būti.'), h('div', { style: { margin: '10px 0' } }, t), sl, h('div.eile', { style: { marginTop: '12px' } }, h('button.mygt.pagr', { onclick: turniketoVerzimas }, 'Čia, veržti'), h('button.mygt', { onclick: () => { kamTikslas = VAIZDAI.visa; mygtukai(); vaizdas(); } }, 'Atšaukti')));
    turnTekstai();
  }
  function turniketoVerzimas() {
    const u = b.turn; u.deda = 'verzti'; u.yra = true; rankenele.hidden = true; ratas.hidden = false; kamTikslas = VAIZDAI.koja;
    const t = h('p', { 'aria-live': 'polite', style: { margin: '10px 0' } }), fiks = h('button.mygt', { onclick: uzfiksuoti }, 'Užfiksuoti svirtelę');
    turnTekstai = () => { const g = zona(u.vieta) === 'auksciau'; t.textContent = u.sukta < 0.3 ? 'Diržas dar laisvas.' : !g ? 'Suki, bet kraujas bėga taip pat. Ar vieta tinkama?' : u.sukta < REIKIA_SUKTI ? 'Kraujas bėga silpniau. Suk toliau.' : 'Kraujas nustojo bėgti. Užfiksuok svirtelę.'; fiks.classList.toggle('pagr', g && u.sukta >= REIKIA_SUKTI); fiks.disabled = u.sukta < 0.3; rodytiRata(); vaizdas(); rodikliai(); };
    pakeisti(veiksmuVieta, zingsniai(1), h('p.pran', 'Suk svirtelę ratu: uždėk pirštą ant geltono rutulio ir vesk aplink.'), t, h('div.eile', fiks, h('button.mygt', { onclick: () => sukti(1) }, 'Pasukti'), h('button.mygt', { onclick: () => { u.sukta = 0; u.yra = false; turniketoVieta(); } }, 'Keisti vietą')));
    turnTekstai();
  }
  function uzfiksuoti() {
    const u = b.turn; praleisti(2); u.deda = null; u.fiksuota = true; kamTikslas = VAIZDAI.visa; rankenele.hidden = ratas.hidden = true;
    const z = zona(u.vieta), gerai = z === 'auksciau' && u.sukta >= REIKIA_SUKTI;
    b.atlikta.turniketas ??= b.t; b.turnVietos = [...(b.turnVietos || []), z]; if (gerai) b.atlikta.sustabdyta ??= b.t;
    irasyti(`Turniketas ${ZONOS[z]}, ${u.sukta >= REIKIA_SUKTI ? 'priveržtas' : 'per laisvas'}`, gerai ? 'gerai' : 'klaida');
    pranesti(gerai ? 'Kraujavimas sustabdytas. Kas toliau?' : 'Turniketas uždėtas, bet kraujas vis dar bėga.', !gerai); mygtukai(); vaizdas(); rodikliai();
  }

  const aktyvios = () => { const { isj } = nustatymai(); return taisykles().filter((_, i) => !isj.includes(i)); }, vertinti = B => pagalNustatymus(B, 9, nustatymai());
  const ribosTaisykle = r => r === 60 ? 'Kraujavimas sustabdytas per pirmąją minutę' : `Kraujavimas sustabdytas per ${laikas(r)}`;
  function taisykles() {
    const { riba } = nustatymai();
    const a = b.atlikta, kiti = ['kvepavimas', 'tvarstis', 'apklotas', 'evakuacija', 'laikas'].filter(k => a[k]).map(k => a[k]), v = b.turnVietos || [];
    const pirmas = b.ivykiai.find(i => i.tipas !== 'pradzia');
    return [
      ['Prieš artindamasis patikrino, ar saugu', !!a.saugu && pirmas?.tekstas === 'Apsidairyti, ar saugu', a.saugu ? 'Patikrino, bet ne pirmu veiksmu.' : 'Nepatikrino.'],
      ['Kraujavimo stabdymas – pirmas gydymo veiksmas', !!a.turniketas && kiti.every(t => t > a.turniketas), a.turniketas ? 'Pirma darė kitus veiksmus.' : 'Turniketas neuždėtas.'],
      ['Turniketas iš karto tinkamoje vietoje', v[0] === 'auksciau', v.length ? `Pirmą kartą uždėjo ${ZONOS[v[0]]}.` : 'Turniketas neuždėtas.'],
      [ribosTaisykle(riba), a.sustabdyta != null && sek(a.sustabdyta) <= riba, a.sustabdyta ? `Sustabdytas ${laikas(a.sustabdyta)}.` : 'Nesustabdytas.'],
      ['Užrašytas turniketo laikas', !!a.laikas, 'Neužrašytas.'],
      ['Patikrintas kvėpavimas', !!a.kvepavimas, 'Nepatikrintas.'],
      ['Turniketas patikrintas pakartotinai', !!a.perziura && !b.turn.atsileido, b.turn.atsileido ? 'Turniketas atsileido ir liko nepastebėtas.' : 'Nepatikrintas.'],
      ['Sužeistasis užklotas nuo šalčio', !!a.apklotas, 'Neužklotas.'],
      ['Iškviesta evakuacija', !!a.evakuacija, 'Neiškviesta.'],
    ];
  }
  // Bandymo peržiūra: scena atkuriama iš įsimintų sekundžių
  let stabdytiPerziura = () => {};
  function perziura(juosta) {
    const tikras = b, viso = Math.max(1, Math.floor(b.t)); let eina = 0, T0 = viso;
    const kasDabar = h('p.maz', { style: { minHeight: '48px', margin: '4px 0' } });
    const rodyti = s => { T0 = s; if (b !== tikras) return; let k = b.kadrai[0]; for (const q of b.kadrai) if (q.t <= s + 0.99) k = q; else break; if (!k) return;
      const dabar = { turn: b.turn, kraujas: b.kraujas, atlikta: b.atlikta, samone: b.samone }; Object.assign(b, { turn: { ...k.turn }, kraujas: k.kraujas, atlikta: k.atlikta, samone: k.samone }); vaizdas(); const spaud = spaudTekstas(), sam = k.samone; Object.assign(b, dabar); rodomaSamone = s >= viso ? null : sam;
      const iv = b.ivykiai.filter(i => i.t <= s + 0.99).at(-1); kasDabar.replaceChildren(h('b', laikas(s) + ' '), document.createTextNode(iv ? iv.tekstas : ''), h('br'), h('span.pilka', 'Kraujavimas: '), h('span', spaud), h('span.pilka', ', sužeistasis: '), h('span', sam)); juosta?.(s); };
    const sl = slankiklis('Laikas', { min: 0, max: viso, step: 1, value: viso, rodyti: laikas, onchange: v => { stoti(); rodyti(v); } });
    const m = h('button.mygt', { type: 'button', onclick: () => { if (eina) return stoti(); if (T0 >= viso) { rodyti(0); sl.nustatyti(0); } m.textContent = 'Stabdyti'; eina = setInterval(() => { if (!m.isConnected) return stoti(); const s = Math.min(viso, T0 + 1); rodyti(s); sl.nustatyti(s); if (s >= viso) stoti(); }, 180); } }, 'Leisti eigą');
    function stoti() { clearInterval(eina); eina = 0; m.textContent = 'Leisti eigą'; }
    stabdytiPerziura = () => { stoti(); rodomaSamone = null; }; rodyti(viso);
    return h('div', sl, kasDabar, h('div.eile', m, h('span.pilka.maz', 'Apie 5 kartus greičiau nei iš tikrųjų.')));
  }
  function baigti(tekstas) {
    if (b.baigta) return; sektiKrauja(); kadras(); b.baigta = true; b.eina = false; b.turn.deda = null; rankenele.hidden = ratas.hidden = true; irasyti(tekstas, 'pabaiga'); vaizdas(); rodikliai(); kamTikslas = VAIZDAI.visa;
    const visos = taisykles(), t = aktyvios(), ger = t.filter(x => x[1]).length;
    issaugotiBandyma({ kodas, kada: Date.now(), t: sek(b.t), sust: sek(b.atlikta.sustabdyta), ...(b.vel.length ? { vel: b.vel.map(q => q.map(sek)) } : {}), blogai: visos.map((x, i) => x[1] ? -1 : i).filter(i => i >= 0), ...(situacija === 'diena' ? {} : { sc: situacija }) });
    const pastaba = h('textarea', { rows: 3, 'aria-label': 'Instruktoriaus pastaba', style: { width: '100%', font: 'inherit', padding: '8px 10px', border: '1px solid #9fb0aa', borderRadius: '8px' } });
    const juostosV = h('div'), perzV = h('div.perziura'), palyg = h('div'), vardai = t.map(x => x[0]);
    const klaidos = ger === t.length ? h('p.pran', 'Klaidų pagal šio demo taisykles nerasta.') : h('table', t.filter(x => !x[1]).map(([n, , k]) => h('tr', h('td', n), h('td', { style: { color: 'var(--blogai)' } }, k))));
    const eiga = h('ol.ivykiai', b.ivykiai.map(i => h('li', { className: i.tipas === 'klaida' ? 'klaida' : '' }, h('span.sk', laikas(i.t)), h('span', i.tekstas))));
    const suv = h('div.rodikliai', h('div', h('b', `${ger} iš ${t.length}`), h('span', 'atlikta tinkamai')), h('div', h('b', b.atlikta.sustabdyta ? laikas(b.atlikta.sustabdyta) : 'ne'), h('span', 'kraujavimas sustabdytas')), b.vel.length > 0 && h('div', { style: b.vel.at(-1)[1] == null ? { color: 'var(--blogai)' } : {} }, h('b', laikas(b.vel[0][0])), h('span', { style: { color: 'inherit' } }, b.vel.at(-1)[1] == null ? 'vėl prasidėjo' : `vėl prasidėjo, sustabdytas ${laikas(b.vel.at(-1)[1])}`)), h('div', h('b', laikas(b.t)), h('span', 'trukmė')));
    const rodytiPal = () => pakeisti(palyg, palyginimas(vertinti(bandymai(kodas)), vardai, laikas, () => { istrintiBandymus(kodas); rodytiPal(); }));
    pakeisti(skyd, h('h2', kodas ? `Ataskaita instruktoriui: ${kodas}` : 'Ataskaita instruktoriui'), h('p.pilka', SITUACIJOS[situacija].vardas), suv, h('h3', 'Laiko juosta'), juostosV, h('h3.perziura', 'Bandymo peržiūra'), perzV, h('h3', 'Klaidos'), klaidos,
      ger > 0 && h('details', h('summary', { style: { cursor: 'pointer', padding: '8px 0', fontWeight: 600 } }, `Atlikta tinkamai (${ger})`), h('table', t.filter(x => x[1]).map(([n]) => h('tr', h('td', n))))),
      h('h3', 'Bandymų palyginimas'), palyg, h('h3', 'Eiga'), eiga, h('label.laukas', h('span', 'Instruktoriaus pastaba'), pastaba),
      h('div.eile', h('button.mygt.pagr', { onclick: ivadas }, 'Bandyti dar kartą'), h('button.mygt', { onclick: () => grupe2() }, 'Grupės suvestinė'), h('button.mygt', { onclick: () => { const x = kalba === 'en', html = `<!doctype html><html lang="${document.documentElement.lang}"><meta charset="utf-8"><title>${skyd.querySelector('h2').textContent}</title><style>body{font:16px/1.5 system-ui,sans-serif;max-width:760px;margin:32px auto;padding:0 16px;color:#1d2b2b}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #d5dedb;padding:6px 8px;text-align:left}.rodikliai{display:flex;gap:28px}.rodikliai div{display:grid}.rodikliai b{font-size:26px}ol.ivykiai{padding:0;list-style:none}ol.ivykiai li{display:flex;gap:12px}.klaida{color:#a1312a}.isp{background:#fbe9d3;padding:10px}button,.info{display:none}</style><p class="isp">${vieta.closest('.demo')?.querySelector('.ispejimas')?.textContent ?? 'Demonstracija, mediko nepatikrinta, nesimokykite iš jos gelbėti.'}</p>${[...skyd.children].filter(e => !e.matches('.eile,label,.perziura')).map(e => { const k = e.cloneNode(true); k.querySelectorAll('details').forEach(d => { d.open = true; }); if (k.matches('details')) k.open = true; return k.outerHTML; }).join('')}<h3>${x ? 'Instructor’s note' : 'Instruktoriaus pastaba'}</h3><p>${(pastaba.value || '–').replace(/[<&]/g, c => ({ '<': '&lt;', '&': '&amp;' })[c])}</p></html>`; issaugotiFaila('mediko-ataskaita.html', html, 'text/html;charset=utf-8'); } }, 'Atsisiųsti ataskaitą')));
    perzV.append(perziura(laikoJuosta(juostosV, b, IS_VISO, laikas, nustatymai().riba))); rodytiPal(); skyd.scrollTop = 0;
  }

  const klausimuMyg = () => h('button.mygt', { type: 'button', onclick: () => rodytiLapa(vieta, 'Klausimai medikui', klausimaiMedikui) }, 'Klausimai medikui (lapas)');
  let kodas = paskutinisKodas();
  function ivadas() {
    stabdytiPerziura(); nauja(); vaizdas(); kamTikslas = VAIZDAI.visa; rankenele.hidden = ratas.hidden = true; const visi = visiBandymai(), kodai = [...new Set(visi.map(x => x.kodas).filter(Boolean))].slice(-8);
    const apr = h('p', SITUACIJOS[situacija].tekstas), sit = pasirinkimas(Object.entries(SITUACIJOS).map(([k, s]) => [k, s.vardas]), situacija, s => { taikytiSituacija(s); nauja(); vaizdas(); apr.textContent = SITUACIJOS[s].tekstas; }, 'Situacija');
    const prad = h('button.mygt.pagr', { type: 'submit' }), rasyti = () => { const n = bandymai(kodas).length; prad.textContent = n ? `Pradėti ${n + 1}-ą bandymą` : 'Pradėti sceną'; };
    const iv = h('input', { type: 'text', value: kodas, autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, placeholder: 'A1', style: { width: '120px' }, oninput: () => { const s = sutvarkytiKoda(iv.value); if (s !== iv.value) iv.value = s; kodas = s; rasyti(); } }); rasyti();
    pakeisti(skyd, h('h2', 'Scena: vienas sužeistasis lauke'),
      apr,
      h('p', 'Rinkis veiksmus, o turniketą uždėk pats: patempk jį į vietą ir užsuk svirtelę. Pabaigoje gausi ataskaitą instruktoriui su laiko juosta.'),
      h('form', { style: { display: 'grid', gap: '10px' }, onsubmit: e => { e.preventDefault(); paskutinisKodas(kodas); pradeti(); } }, h('div', h('span', { style: { display: 'block', marginBottom: '6px' } }, 'Situacija'), sit), h('label.laukas', h('span', 'Mokinio kodas'), iv), h('p.pilka.maz', 'Raidė ir skaičius, pavyzdžiui A1. Vardo nerašyk: kodą išduoda instruktorius. Galima ir be kodo.'),
        kodai.length > 1 && h('div.eile', { role: 'group', 'aria-label': 'Anksčiau naudoti kodai' }, kodai.map(k => h('button.mygt', { type: 'button', style: { minHeight: '40px', padding: '4px 12px' }, onclick: () => { iv.value = kodas = k; rasyti(); } }, k))), h('div.eile', prad, h('button.mygt', { type: 'button', onclick: () => grupe2() }, 'Grupės suvestinė'))),
      h('p.pilka.maz', 'Ribos ir taisyklės čia sugalvotos demonstracijai. Tikram mokymui jas turėtų parengti ir patvirtinti medikai.'),
      h('div.eile', klausimuMyg()));
  }
  // Grupės suvestinė ir vieno mokinio kelias
  function grupe2(pavyzdys = false, zinute = '') {
    stabdytiPerziura(); nauja(); vaizdas(); rankenele.hidden = ratas.hidden = true; const B = vertinti(pavyzdys ? PAVYZDINE : visiBandymai()), vardai = aktyvios().map(x => x[0]); let tikrai = false;
    const siusti = (v, e) => { const sk = kalba === 'en' ? ',' : ';', c = x => x?.klaidos ? `"${x.klaidos.map(k => t(k)).join('; ')}"` : /[",;]/.test(t(String(x))) ? `"${t(String(x))}"` : t(String(x)); issaugotiFaila(v, '\ufeff' + e.map(l => l.map(c).join(sk)).join('\r\n'), 'text/csv;charset=utf-8'); };
    const ikelti = h('input', { type: 'file', accept: '.json,application/json', multiple: true, hidden: true, onchange: async () => {
      let p = 0, bu = 0, ne = 0, sal = 0; const blogi = []; for (const f of ikelti.files) { const r = f.size < 3e6 ? ikeltiBandymus(await f.text(), 9, IS_VISO) : null; if (!r) { blogi.push(f.name); continue; } p += r.prideta; bu += r.buvo; ne += r.netiko; sal += r.pasalinta; }
      grupe2(false, [p + bu + ne > 0 || !blogi.length ? `Pridėta bandymų: ${p}.` : '', bu && `Jau buvo: ${bu}.`, ne && `Netinkamų įrašų praleista: ${ne}.`, sal && `Seniausių bandymų netilpo: ${sal}.`, ...blogi.map(n => `Tai ne treniruoklio bandymų failas: ${n}`)].filter(Boolean));
    } });
    const perkelti = h('div', h('h3', 'Keli įrenginiai'), h('p.pilka.maz', 'Jei mokiniai naudoja kelis telefonus, kiekviename išsaugok bandymų failą ir visus įkelk čia. Tas pats bandymas du kartus neįrašomas.'), h('div.eile', h('button.mygt', { type: 'button', onclick: () => ikelti.click() }, 'Įkelti bandymų failus'), B.length > 0 && h('button.mygt', { type: 'button', onclick: () => issaugotiFaila('treniruoklio-bandymai.json', bandymuFailas(), 'application/json') }, 'Išsaugoti bandymų failą'), ikelti));
    const mokinys = k => { pakeisti(skyd, h('div.eile', h('button.mygt', { onclick: () => grupe2(pavyzdys) }, 'Atgal į grupę')), h('h2', k ? `Mokinys ${k}` : 'Bandymai be kodo'), B.filter(x => (x.kodas ?? '') === k).length === 1 ? h('p.pran', 'Šis mokinys bandė vieną kartą. Pažanga matysis po antro bandymo.') : palyginimas(B.filter(x => (x.kodas ?? '') === k), vardai, laikas, () => { if (pavyzdys) return; istrintiBandymus(k); grupe2(); }, pavyzdys)); skyd.scrollTop = 0; };
    pakeisti(skyd, h('div.eile', h('button.mygt', { onclick: ivadas }, 'Atgal į sceną'), h('button.mygt', { 'aria-pressed': pavyzdys, onclick: () => grupe2(!pavyzdys) }, 'Pavyzdinė grupė'), h('button.mygt', { onclick: () => taisykliuPuslapis(pavyzdys) }, 'Vertinimo taisyklės')), h('h2', pavyzdys ? 'Pavyzdinės grupės suvestinė' : 'Grupės suvestinė'), zinute && h('div.pran', { role: 'status' }, zinute.map(z => h('p', { style: { margin: 0, overflowWrap: 'anywhere' } }, z))),
      suvestine(B, vardai, laikas, { pavyzdys, perkelti, atidaryti: mokinys, siusti, istrinti: e => { if (!tikrai) { tikrai = true; e.target.textContent = 'Tikrai ištrinti visus bandymus?'; return; } istrintiBandymus(); grupe2(); } })); skyd.scrollTop = 0;
  }
  // Instruktorius pats nusprendžia, kas vertinama: šias taisykles turėtų nustatyti medikas, o ne programa
  function taisykliuPuslapis(pavyzdys) {
    const n = { ...nustatymai(), isj: [...nustatymai().isj] }, visos = taisykles(), kiek = h('p.maz', { 'aria-live': 'polite' }), rasyti = () => { nustatymai(n); kiek.textContent = `Vertinama taisyklių: ${9 - n.isj.length} iš 9.`; };
    const eil = visos.map(([v], i) => { const tx = h('span', v), c = h('input', { type: 'checkbox', style: { width: '20px', height: '20px', flex: 'none' }, onchange: () => { if (!c.checked && n.isj.length >= 8) { c.checked = true; kiek.textContent = 'Bent viena taisyklė turi likti.'; return; } n.isj = c.checked ? n.isj.filter(x => x !== i) : [...n.isj, i]; rasyti(); } }); c.checked = !n.isj.includes(i); return { tx, el: h('label', { style: { display: 'flex', gap: '10px', alignItems: 'center', minHeight: '44px' } }, c, tx) }; });
    const sl = slankiklis('Kraujavimas turi būti sustabdytas per', { min: 15, max: 180, step: 5, value: n.riba, rodyti: laikas, onchange: v => { n.riba = v; eil[3].tx.textContent = ribosTaisykle(v); rasyti(); } });
    pakeisti(skyd, h('div.eile', h('button.mygt', { onclick: () => grupe2(pavyzdys) }, 'Atgal į grupę')), h('h2', 'Vertinimo taisyklės'), h('p', 'Pažymėk, kas vertinama. Ankstesni bandymai perskaičiuojami pagal naujas taisykles.'), sl, h('div', eil.map(x => x.el)), kiek, h('div.eile', h('button.mygt', { onclick: () => { nustatymai(numatytieji()); taisykliuPuslapis(pavyzdys); } }, 'Grąžinti pradines'), klausimuMyg()), h('p.pilka.maz', 'Pradinės taisyklės sugalvotos demonstracijai. Nustatymai saugomi tik šiame įrenginyje.')); rasyti(); skyd.scrollTop = 0;
  }
  function pradeti() {
    b.eina = true; irasyti('Scenos pradžia', 'pradzia');
    pakeisti(skyd, h('div.rodikliai', h('div', rod.laikas, h('span', 'liko laiko')), h('div', rod.kraujas, h('span', 'kraujavimas')), h('div', rod.zmogus, h('span', 'sužeistasis'))), pranesimas, veiksmuVieta);
    pranesti('„Mano koja!“ – šaukia kolega.'); mygtukai(); rodikliai();
  }
  function eiga(dt) {
    if (!b.eina) return;
    const buvo = b.t; praleisti(dt);
    if (b.atlikta.sustabdyta && !b.sugedo && !b.turn.deda && b.t - b.atlikta.sustabdyta > ATSILEIDZIA_PO && !(b.atlikta.perziura > b.atlikta.sustabdyta + PATIKRA_PO)) { b.sugedo = true; b.turn.atsileido = true; irasyti('Turniketas šiek tiek atsileido', 'ivykis'); pranesti('Ant klojinio vėl ryškėja šviežias kraujas.', true); }
    const s = b.kraujas > NEATSAKO ? 'neatsako' : b.kraujas > MIEGUISTAS ? 'mieguistas' : 'atsako';
    if (s !== b.samone) { b.samone = s; irasyti(s === 'mieguistas' ? 'Sužeistasis tapo mieguistas' : 'Sužeistasis nebeatsako', 'ivykis'); pranesti(s === 'mieguistas' ? 'Kolega kalba vis lėčiau ir merkia akis.' : 'Kolega nebeatsako.', true); }
    if (Math.floor(buvo) !== Math.floor(b.t)) { rodikliai(); vaizdas(); }
    if (b.t >= IS_VISO) baigti('Laikas baigėsi, atvyko evakuacija.');
  }
  const A = new THREE.Vector3(), B = new THREE.Vector3(); let mirk = 0;
  P.kadras((dt, t) => {
    eiga(dt);
    const sq = rodomaSamone ?? b.samone, g = Math.sin(t * (sq === 'atsako' ? 2.9 : 1.5)); zm.kvepuoti(0.5 + g * 0.5 * (sq === 'atsako' ? 1 : 0.6));
    laisvas += ((sq === 'atsako' ? Math.sin(t * 0.8) * 0.28 : 0.32) - laisvas) * Math.min(1, dt * 2); zm.galva.rotation.y = laisvas; mirk = t % 4.2; zm.uzmerkti(sq === 'neatsako' || mirk < 0.13 || sq === 'mieguistas' && t % 5 < 2.6);
    if (kamTikslas) { const k = camera.aspect < 1.2 && kamTikslas === VAIZDAI.visa ? 1.18 : 1, d = 1 - Math.exp(-dt * 4); A.set(...kamTikslas.slice(0, 3)); B.set(...kamTikslas.slice(3)); A.sub(B).multiplyScalar(k).add(B); camera.position.lerp(A, d); valdymas.target.lerp(B, d); if (camera.position.distanceTo(A) < 0.015) kamTikslas = null; }
    rankenelesVieta();
  });
  ivadas();
  vieta.testas = { pridetiLaiko: s => { for (let i = 0; i < s * 4; i++) eiga(0.25); }, b: () => b, P };
  return () => { stabdytiPerziura(); window.removeEventListener('pointermove', judinti); window.removeEventListener('pointerup', baigtiTempti); window.removeEventListener('pointercancel', baigtiTempti); P.uzdaryti(); };
}
