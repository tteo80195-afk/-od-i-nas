// Sužeistųjų rūšiavimas: 12 sužeistųjų, vienas medikas, būklė keičiasi nuo sprendimų. Taisyklės sugalvotos.
import * as THREE from 'three';
import { h, zodis, pakeisti } from '../../js/ui.js';
import { sukurtiPerziura, med, kunas, deze, grupe, etikete } from '../../js/scena.js';
import { zmogus, vientisas, supaprastinti } from '../../js/modeliai/zmogus.js';
import { dangus, zeme, zole, medziai, maisai, atsit } from '../../js/modeliai/aplinka.js';
import { eigosDiagrama } from './eiga.js';

const PABAIGA = 40, RAKTAS = 'zpc-rusiavimo-bandymai';
export const SPALVOS = { raudona: ['Raudona', 'pirmiausia', 0xc0392f], geltona: ['Geltona', 'gali palaukti', 0xd9a02c], zalia: ['Žalia', 'lengvas', 0x3f8a5b], juoda: ['Juoda', 'padėti nebegalima', 0x2b3133] };
// Kas matyti, kiek „jėgų“ liko (0–100), kiek netenka per minutę, kiek minučių trunka pagalba, poza, kaip atsako
const ATVEJAI = [
  ['Kojos žaizda, kraujas čiurškia', 62, 5.2, 3, 'guli'], ['Eina pats, laiko įbrėžtą ranką', 98, 0, 2, 'laiko'], ['Sunkiai kvėpuoja, krūtinės žaizda', 58, 3.6, 4, 'sedi'], ['Lūžusi blauzda, kalba aiškiai', 84, 0.5, 4, 'sedi'],
  ['Nekvėpuoja, neatsako', 0, 0, 0, 'guli'], ['Pilvo žaizda, išblyškęs', 66, 2.1, 5, 'sonu'], ['Apkurtęs, sutrikęs, vaikšto', 95, 0, 2, 'stovi', 'sutrikęs'], ['Nudegusios rankos, dejuoja', 78, 0.9, 4, 'sedi'],
  ['Rankos žaizda, tvarstis permirko', 74, 2.8, 2, 'laikoSedi'], ['Kaktos įbrėžimas, padeda kitiems', 99, 0, 1, 'stovi'], ['Galvos trauma, mieguistas', 60, 1.7, 4, 'guli', 'mieguistas'], ['Išniręs petys, skauda', 92, 0.1, 3, 'laikoSedi'],
];
const VARDAI = Array.from({ length: 12 }, (_, i) => `Nr. ${i + 1}`);
// 0 – pradinė situacija, kiti numeriai – tos pačios bėdos kitiems žmonėms ir kiek kitokiu tempu
function situacija(nr) {
  const a = atsit(nr * 7919 + 3), t = ATVEJAI.map((_, i) => i); if (nr) for (let i = 11; i > 0; i--) { const j = Math.floor(a() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
  return t.map((k, i) => { const [z, sv, kr, reikia, poza, atsako] = ATVEJAI[k], f = nr ? 0.8 + a() * 0.4 : 1; return { i, z, sv, kr: kr * f, reikia, poza, atsako }; });
}

// Taisyklės – atskirai nuo vaizdo, kad tą pačią eigą būtų galima ir žaisti, ir parodyti geriausią
const naujaEiga = zmones => ({ t: 0, baigta: false, ivykiai: [], darbai: [], zm: zmones.map(z => ({ ...z, sv0: z.sv, spalva: null, apziuretas: false, padeta: false, mire: z.sv <= 0, mireT: z.sv <= 0 ? 0 : null, ist: [z.sv], matyta: null })) });
const irasyti = (b, t, blogai) => b.ivykiai.push([b.t, t, blogai]);
function minutes(b, n) { for (let m = 0; m < n && b.t < PABAIGA; m++) { b.t++; for (const z of b.zm) { if (!z.mire && !z.padeta && z.kr) { z.sv -= z.kr; if (z.sv <= 0) { z.sv = 0; z.mire = true; z.mireT = b.t; irasyti(b, `${VARDAI[z.i]} mirė nesulaukęs pagalbos`, true); } } z.ist.push(z.sv); } } }
function atlikti(b, i, tipas) {
  const z = b.zm[i], nuo = b.t;
  if (tipas === 'apziureti') { z.pries = z.matyta; z.apziuretas = true; irasyti(b, `${VARDAI[i]} apžiūrėtas`); z.matyta = { sv: z.sv, t: b.t }; minutes(b, 1); }
  else { const pries = z.mire; irasyti(b, `Pradėta pagalba: ${VARDAI[i]}`); z.padeta = true; z.apziuretas = true; z.sv = pries ? 0 : Math.min(100, z.sv + 12); z.ist[b.t] = z.sv; minutes(b, pries ? 3 : z.reikia); if (pries) { z.padeta = false; irasyti(b, `${VARDAI[i]}: trys minutės, bet padėti nebuvo galima`, true); } z.matyta = { sv: z.sv, t: b.t }; z.pries = null; }
  b.darbai.push({ i, tipas, nuo, iki: b.t });
}
// Daugiausia kiek įmanoma išgelbėti pagal šio demo taisykles (perrenkamos visos pagalbos eilės)
function geriausiaEiga(zmones) {
  const kr = zmones.filter(z => z.kr > 0 && z.sv > 0 && z.sv - z.kr * PABAIGA <= 0), viso = zmones.filter(z => z.sv > 0).length; let g = { gyvi: -1, eile: [] };
  (function eiti(t, eile, liko) { const mire = liko.filter(z => z.sv - z.kr * PABAIGA <= 0).length; if (viso - mire > g.gyvi) g = { gyvi: viso - mire, eile }; for (const z of liko) if (z.sv - z.kr * (t + 1) > 0 && t + 1 + z.reikia <= PABAIGA) eiti(t + 1 + z.reikia, [...eile, z.i], liko.filter(q => q !== z)); })(0, [], kr);
  const b = naujaEiga(zmones); for (const i of g.eile) { atlikti(b, i, 'apziureti'); atlikti(b, i, 'padeti'); } minutes(b, PABAIGA - b.t); return { ...g, b };
}
const teisinga = z => z.sv <= 0 ? 'juoda' : z.kr >= 1.5 && !z.padeta || z.sv < 45 ? 'raudona' : z.sv < 90 ? 'geltona' : 'zalia';
// Ką medikas mato apžiūrėjęs. Žodžiai ir ribos sugalvoti šiam demo.
const pozymiai = z => z.mire ? [['Kvėpavimas', 'nekvėpuoja', 2], ['Pulsas', 'nejaučiamas', 2], ['Atsako', 'ne', 2]] : [
  ['Kvėpavimas', z.sv < 25 ? 'labai greitas, paviršinis' : z.sv < 55 ? 'greitas' : 'ramus', z.sv < 25 ? 2 : z.sv < 55 ? 1 : 0],
  ['Pulsas', z.sv < 35 ? 'silpnas' : z.sv < 70 ? 'greitas' : 'normalus', z.sv < 35 ? 2 : z.sv < 70 ? 1 : 0],
  ['Atsako', z.sv < 25 ? 'beveik neatsako' : z.sv < 45 ? 'sunkiai' : z.atsako || 'kalba aiškiai', z.sv < 25 ? 2 : z.sv < 45 || z.atsako ? 1 : 0]];

// Figūros: viena geometrija kiekvienai pozai, žmonės skiriasi atspalviu
const LAIKO = { rieszas: [0.13, 1.19, 0.2], alkune: [0.27, 1.2, 0.06] }, GEO = {};
const FIG = { stovi: [{}, 0], laiko: [{ desine: LAIKO, kaire: { rieszas: [0.02, 1.16, 0.22], alkune: [0.26, 1.18, 0.05] } }, 0], guli: [{ poza: 'guli', kaire: { kelis: [0.15, 0.52, 0.12], kulksnis: [0.16, 0.16, 0] } }, 0.125], sonu: [{ poza: 'sonu', salmas: null }, 0.17], sedi: [{ poza: 'sedi' }, -0.81], laikoSedi: [{ poza: 'sedi', desine: { rieszas: [-0.15, 1.2, 0.24], alkune: [0.27, 1.2, 0.12] } }, -0.81], tupi: [{ poza: 'tupi' }, -0.43], eina: [{ kaire: { kelis: [0.1, 0.52, 0.13], kulksnis: [0.11, 0.12, 0.08], rieszas: [0.25, 0.94, -0.12] }, desine: { kelis: [0.1, 0.51, 0.02], kulksnis: [0.11, 0.14, -0.2], rieszas: [0.25, 0.95, 0.18] } }, 0] };
// Telefone figūros paprastesnės, o šešėlį meta dar paprastesnis jų pakaitalas
const TELEFONAS = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600, SES = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
function figura(poza, medikas) {
  const rak = poza + (medikas ? 'M' : ''); GEO[rak] ??= vientisas(zmogus({ zg: 0.031, liemene: null, ...(medikas ? { svarkas: [0x2f7a6b, 0x2a6e60, 0x378575], salmas: 0xf0f0ea } : {}), ...FIG[poza][0] })).geometry;
  if (TELEFONAS && !GEO[rak].seselis) { const g = GEO[rak]; GEO[rak] = supaprastinti(g, y => y > 1.52 ? 0.016 : 0.036); GEO[rak].seselis = supaprastinti(g, () => 0.07); g.dispose(); }
  const m = new THREE.Mesh(GEO[rak], new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide })), y = FIG[poza][1]; m.castShadow = m.receiveShadow = true; m.morphTargetInfluences = [0]; m.position.y = y;
  if (GEO[rak].seselis) { m.castShadow = false; const s = new THREE.Mesh(GEO[rak].seselis, SES); s.castShadow = true; m.add(s); }
  if (poza === 'guli') { m.rotation.x = -Math.PI / 2; m.position.z = 0.9; } if (poza === 'sonu') { m.rotation.set(-Math.PI / 2, Math.PI / 2 * 0.94, 0); m.position.z = 0.9; } return m;
}

export default function (vieta) {
  const scena = h('div.scena'), skyd = h('div.skyd');
  vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [0, 7.6, 9.4], taikinys: [0, 0, 0.1], fonas: 0xdfe3da, max: 22, min: 3, lubos: 1.42, fov: 40 });
  P.seseliuPlotas(7.5); P.saule.position.set(6, 11, 5); P.saule.shadow.mapSize.set(2048, 2048); P.saule.intensity = 2.6; const { scene, camera } = P; P.renderer.shadowMap.autoUpdate = false; scene.fog = new THREE.Fog(0xe2e2d2, 16, 60);
  if (camera.aspect < 1.2) camera.position.multiplyScalar(1.2);
  const nelygu = (x, z) => { const r = Math.hypot(x, z); return r < 6.5 ? 0 : Math.min(1, (r - 6.5) / 6) * (Math.sin(x * 0.35) * 0.3 + Math.cos(z * 0.3 + x * 0.17) * 0.35); };
  const vietos = [[-3.3, -2], [-1.1, -2.3], [1.1, -2], [3.3, -2.2], [-3.5, 0.5], [-1.2, 0.3], [1.2, 0.5], [3.4, 0.3], [-3.2, 2.9], [-1.1, 3], [1.2, 2.9], [3.3, 3]];
  scene.add(dangus({ r: 120 }), zeme({ dydis: 90, d: TELEFONAS ? 64 : 110, h: nelygu, spalvos: ['#b3b184', '#a5a878', '#c2b48a'] }), zole({ n: 700, plotas: 13, h: nelygu, tuscia: (x, z) => vietos.some(v => Math.hypot(v[0] - x, v[1] - z) < 1.15), dydis: 0.16 }), medziai({ n: 30, r1: 15, r2: 30, h: nelygu, det: 1 }), maisai([[-6.4, -1.5], [-5.9, -3.6], [-4.2, -4.9]], 4), maisai([[5.6, -4.4], [6.6, -2.8], [6.8, -1]], 3));
  // Medikų palapinė
  const pf = new THREE.Shape([[-1.5, 0], [1.5, 0], [1.35, 1], [0, 1.75], [-1.35, 1]].map(q => new THREE.Vector2(...q))), palap = grupe(kunas(new THREE.ExtrudeGeometry(pf, { depth: 2.4, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), med(0x76855f, { roughness: 1 }), [0, 0, -2.4]), kunas(new THREE.ShapeGeometry(new THREE.Shape([[-0.55, 0], [0.55, 0], [0, 1.35]].map(q => new THREE.Vector2(...q)))), med(0x2f3a2c), [0, 0.01, 0.04]), kunas(new THREE.CircleGeometry(0.24, 30), med(0x2f7d5b), [0, 1.42, 0.045]), deze(0.28, 0.08, 0.01, 0xf6f6f0, [0, 1.42, 0.05]), deze(0.08, 0.28, 0.01, 0xf6f6f0, [0, 1.42, 0.05])); palap.position.set(0, 0, -4.7); scene.add(palap);

  let b, sit = 0, zym = null, zaid = [], medT = new THREE.Vector3(2.8, 0, -3.6), tikras = new THREE.Vector3(), dirba = false;
  const parinktas = kunas(new THREE.RingGeometry(1.0, 1.08, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1d2b2b }), [0, 0.03, 0]); parinktas.castShadow = false; scene.add(parinktas);
  const medikas = grupe(), medPoz = Object.fromEntries(['stovi', 'eina', 'tupi'].map(p => [p, figura(p, true)])); medikas.add(...Object.values(medPoz)); scene.add(medikas);
  const zenklG = new THREE.CircleGeometry(0.97, 48).rotateX(-Math.PI / 2), hitG = new THREE.CylinderGeometry(1, 1, 1.3, 12);

  function nauja() {
    zaid.forEach(f => { scene.remove(f.g); f.g.traverse(o => { if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); }); zym = null; b = naujaEiga(situacija(sit));
    zaid = b.zm.map((z, i) => {
      const g = grupe(), f = figura(z.poza), a = atsit(i * 31 + 7 + sit); f.material.color.setHSL(0.1 + a() * 0.12, 0.12 * a(), 0.82 + a() * 0.16); if (i % 3 === 1) f.scale.setScalar(0.97); g.position.set(vietos[i][0], 0, vietos[i][1]); g.rotation.y = (i * 1.7) % 0.9 - 0.45;
      const zenkl = new THREE.Mesh(zenklG, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); zenkl.position.y = 0.022;
      const pagalba = grupe(deze(0.34, 0.03, 0.1, 0xffffff), deze(0.1, 0.032, 0.34, 0xffffff), kunas(new THREE.CylinderGeometry(0.27, 0.27, 0.02, 30), 0x2f7d5b)); pagalba.position.set(-0.78, 0.05, 0.1); pagalba.visible = false;
      const hit = new THREE.Mesh(hitG, new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.6; hit.userData.i = i; const maza = camera.aspect < 1.2, nr = etikete(String(i + 1), { dydis: maza ? 0.68 : 0.46 }); nr.position.set(maza ? 0.86 : 0.82, maza ? 0.42 : 0.3, 0.1);
      g.add(f, zenkl, pagalba, hit, nr); scene.add(g); return { g, f, zenkl, pagalba, hit };
    });
    medT.set(2.4, 0, -3.7); medikas.position.copy(medT); dirba = false;
  }
  const zenklai = () => b.zm.forEach((z, i) => { const s = b.baigta && z.mire ? 'juoda' : z.spalva, m = zaid[i].zenkl.material; m.opacity = s ? 0.62 : 0; if (s) m.color.set(SPALVOS[s][2]); zaid[i].pagalba.visible = z.padeta; });

  function veiksmas(tipas) {
    const f = zaid[zym].g.position; medT.set(f.x - 0.92, 0, f.z + 0.3); tikras.set(f.x, 0, f.z - 0.1); dirba = true; atlikti(b, zym, tipas);
    if (b.t >= PABAIGA) return baigti(); rodyti();
  }
  function spalva(s) { const z = b.zm[zym]; z.spalva = s; z.spalvosT = b.t; z.spalvaTinka = s === teisinga(z); irasyti(b, `${VARDAI[zym]} pažymėtas: ${SPALVOS[s][0].toLowerCase()}`); rodyti(); }
  const kryptis = z => { if (!z.pries || !z.matyta || z.mire) return null; const d = z.matyta.sv - z.pries.sv, t = z.matyta.t - z.pries.t; return t < 1 ? null : `Per ${t} min. nuo praeitos apžiūros: ${d < -8 ? 'gerokai silpnesnis' : d < -1 ? 'silpnesnis' : 'nepakito'}.`; };

  function rodyti() {
    zenklai(); parinktas.visible = zym != null; if (zym != null) parinktas.position.set(vietos[zym][0], 0.03, vietos[zym][1]);
    const z = zym == null ? null : b.zm[zym], zinomi = b.zm.filter(q => q.mire && q.apziuretas).length, pas = b.ivykiai.at(-1), naujiena = pas && !(pas[2] && pas[1].includes('mirė') && !b.zm.find(q => pas[1].startsWith(VARDAI[q.i] + ' ')).apziuretas);
    pakeisti(skyd,
      h('div.rodikliai', h('div', h('b', `${PABAIGA - b.t} min.`), h('span', 'iki pagalbos')), h('div', h('b', `${b.zm.filter(q => q.spalva).length} iš 12`), h('span', 'pažymėta')), h('div', h('b', String(b.zm.filter(q => q.padeta).length)), h('span', 'padėta')), zinomi > 0 && h('div', h('b', String(zinomi)), h('span', 'neatsako'))),
      naujiena && h('p.pran' + (pas[2] ? '.blogai' : ''), { 'aria-live': 'polite' }, pas[1] + '.'),
      z ? h('div', { style: { display: 'grid', gap: '12px' } }, h('h2', VARDAI[zym]),
        z.apziuretas ? h('div', h('p', z.z + (z.padeta ? '. Pagalba suteikta.' : '.')), h('table', pozymiai(z.mire ? z : { ...z, sv: z.matyta.sv }).map(([a, v, l]) => h('tr', h('td', a), h('td', { style: { fontWeight: 600, color: l === 2 ? 'var(--blogai)' : l === 1 ? 'var(--ispeja)' : '' } }, v)))), h('p.maz.pilka', kryptis(z) || (b.t - z.matyta.t > 3 && !z.padeta ? `Apžiūrėtas prieš ${b.t - z.matyta.t} min., būklė galėjo pasikeisti.` : ''))) : h('p', 'Iš toli matyti tik žmogus. Prieik ir apžiūrėk.'),
        h('div.eile', h('button.mygt' + (z.apziuretas ? '' : '.pagr'), { onclick: () => veiksmas('apziureti') }, z.apziuretas ? 'Apžiūrėti vėl (1 min.)' : 'Apžiūrėti (1 min.)'), h('button.mygt', { disabled: z.padeta || !z.apziuretas, onclick: () => veiksmas('padeti') }, `Padėti (${z.reikia || 3} min.)`)),
        h('div', h('h3', 'Pažymėti spalva'), h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '8px' } }, Object.entries(SPALVOS).map(([id, [t, a, c]]) => h('button.mygt', { 'aria-pressed': z.spalva === id, disabled: !z.apziuretas, style: { justifyContent: 'flex-start', borderLeft: `10px solid #${c.toString(16).padStart(6, '0')}` }, onclick: () => spalva(id) }, h('span', { style: { textAlign: 'left', lineHeight: 1.2 } }, t, h('br'), h('small', { style: { fontWeight: 400 } }, a)))))))
        : h('p.pran', 'Paspausk žmogų lauke arba pasirink numerį.'),
      h('div', h('h3', 'Visi sužeistieji'), h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: '6px', marginTop: '8px' } }, b.zm.map((q, i) => h('button.mygt', { 'aria-pressed': i === zym, 'aria-label': `${VARDAI[i]}${q.spalva ? ', ' + SPALVOS[q.spalva][0].toLowerCase() : ''}${q.padeta ? ', pagalba suteikta' : ''}`, style: { padding: '4px', borderBottom: `6px solid ${q.spalva ? '#' + SPALVOS[q.spalva][2].toString(16).padStart(6, '0') : 'var(--linija)'}` }, onclick: () => { zym = i; rodyti(); skyd.scrollTop = 0; } }, String(i + 1) + (q.padeta ? '+' : ''))))),
      h('button.mygt', { style: { alignSelf: 'start' }, onclick: baigti }, 'Baigti ir pamatyti rezultatą'));
  }
  let atmintis = {}; const bandymai = () => { try { const x = JSON.parse(localStorage.getItem(RAKTAS)); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; } catch { return atmintis; } };
  function baigti() {
    if (b.baigta) return; minutes(b, PABAIGA - b.t); b.baigta = true; zym = null; dirba = false; parinktas.visible = false; zenklai();
    const gyvi = b.zm.filter(z => !z.mire).length, galejo = b.zm.filter(z => z.mireT > 0), tiksl = b.zm.filter(z => z.spalvaTinka).length, g = geriausiaEiga(situacija(sit));
    const visi = bandymai(); visi[sit] = [...(Array.isArray(visi[sit]) ? visi[sit] : []), [gyvi, tiksl, b.zm.filter(z => z.padeta).length]].slice(-6); atmintis = visi; try { localStorage.setItem(RAKTAS, JSON.stringify(visi)); } catch { /* privatus langas */ } const mano = visi[sit];
    const kasBuvo = z => { const p = b.darbai.filter(d => d.tipas === 'padeti' && d.nuo < z.mireT); return `Mirė ${z.mireT} min. ` + (!z.apziuretas ? 'Liko neapžiūrėtas.' : p.length ? 'Iki tol pagalba teikta: ' + p.map(d => VARDAI[d.i]).join(', ') + '.' : 'Iki tol pagalba niekam nepradėta.'); };
    pakeisti(skyd, h('h2', 'Pagalba atvyko'),
      h('div.rodikliai', h('div', h('b', `${gyvi} iš 12`), h('span', zodis(gyvi, 'gyvas', 'gyvi', 'gyvų'))), h('div', h('b', `${tiksl} iš 12`), h('span', 'spalva pagal demo taisykles')), h('div', h('b', String(b.zm.filter(z => z.padeta).length)), h('span', 'padėta'))),
      h('p.pran', gyvi >= g.gyvi ? 'Geriau pagal šio demo taisykles nebūtų pavykę.' : `Pagal šio demo taisykles buvo galima išgelbėti ${g.gyvi} iš 12.`),
      h('h3', 'Kas vyko per 40 minučių'), eigosDiagrama(b, gyvi < g.gyvi ? g.b : null, VARDAI, PABAIGA),
      galejo.length ? h('div', h('h3', 'Kam nespėta padėti'), h('table', galejo.map(z => h('tr', h('td', h('b', VARDAI[z.i]), h('br'), z.z), h('td', kasBuvo(z)))))) : h('p', 'Visi, kuriuos dar buvo galima išgelbėti, sulaukė pagalbos.'),
      mano.length > 1 && h('div', h('h3', 'Tavo bandymai šioje situacijoje'), h('table', h('tr', h('th', 'Bandymas'), h('th.sk', 'Gyvi'), h('th.sk', 'Spalvos'), h('th.sk', 'Padėta')), mano.map((x, i) => h('tr', h('td', i === mano.length - 1 ? h('b', 'Dabar') : String(i + 1)), x.map(v => h('td.sk', String(v))))))),
      h('details', h('summary', { style: { cursor: 'pointer', padding: '8px 0', fontWeight: 600 } }, 'Visa eiga žodžiais'), h('table', b.ivykiai.map(e => h('tr', h('td', { style: { width: '64px' } }, e[0] + ' min.'), h('td', { style: { color: e[2] ? 'var(--blogai)' : '' } }, e[1]))))),
      h('div.eile', h('button.mygt.pagr', { onclick: ivadas }, 'Bandyti kitaip'), h('button.mygt', { onclick: () => { sit++; ivadas(); } }, 'Kita situacija')));
    skyd.scrollTop = 0;
  }
  function ivadas() {
    nauja(); parinktas.visible = false; zenklai();
    pakeisti(skyd, h('h2', 'Dvylika žmonių. Tu vienas.'), h('p', `Pagalba atvyks po ${PABAIGA} minučių. Kiekviena apžiūra ir kiekviena pagalba kainuoja laiko, o kol padedi vienam, kitų būklė keičiasi.`), h('p', 'Apžiūrėk, pažymėk spalva ir nuspręsk, kam padėsi pirmam.'),
      h('div.eile', h('button.mygt.pagr', { onclick: rodyti }, 'Pradėti'), h('button.mygt', { onclick: () => { sit = sit ? 0 : 1; ivadas(); } }, sit ? 'Grįžti į pirmą situaciją' : 'Kita situacija')), sit > 0 && h('p.maz', `Situacija ${sit + 1}: tos pačios bėdos, bet kiti žmonės ir kitoks tempas.`), h('p.pilka.maz', 'Būklės ir skaičiai sugalvoti demonstracijai.'));
  }
  const drobe = P.renderer.domElement, sp = new THREE.Raycaster(); let pr = null;
  drobe.addEventListener('pointerdown', e => { pr = [e.clientX, e.clientY]; });
  drobe.addEventListener('pointerup', e => { if (!pr || b.baigta || Math.hypot(e.clientX - pr[0], e.clientY - pr[1]) > 6 || !skyd.querySelector('.rodikliai')) return; sp.setFromCamera(new THREE.Vector2(e.offsetX / drobe.clientWidth * 2 - 1, 1 - e.offsetY / drobe.clientHeight * 2), camera); const t = sp.intersectObjects(zaid.map(f => f.hit))[0]; if (t) { zym = t.object.userData.i; rodyti(); skyd.scrollTop = 0; } });
  const L = new THREE.Object3D(); let sesT = 1; // šešėliai perpiešiami tik judant medikui ir retkarčiais – taip scena dvigubai lengvesnė
  P.kadras((dt, t) => {
    const d = medT.distanceTo(medikas.position), eina = d > 0.06; medPoz.eina.visible = eina; medPoz.tupi.visible = !eina && dirba && zym != null && b.zm[zym].poza !== 'stovi' && b.zm[zym].poza !== 'laiko'; medPoz.stovi.visible = !eina && !medPoz.tupi.visible; sesT += dt; if (eina || sesT > 0.5) { P.renderer.shadowMap.needsUpdate = true; sesT = 0; }
    if (eina) { medikas.position.lerp(medT, Math.min(1, dt * 3.4 / Math.max(d, 0.5))); medikas.position.y = Math.abs(Math.sin(t * 8)) * 0.05; medPoz.eina.scale.x = Math.sin(t * 8) > 0 ? 1 : -1; } else medikas.position.y = 0;
    L.position.copy(medikas.position).setY(0); if (eina) L.lookAt(medT.x, 0, medT.z); else if (dirba) L.lookAt(tikras); medikas.quaternion.slerp(L.quaternion, Math.min(1, dt * 9));
    b.zm.forEach((z, i) => { zaid[i].f.morphTargetInfluences[0] = z.mire ? 0 : 1 + Math.sin(t * (z.sv < 25 ? 6 : z.sv < 55 ? 4.4 : 2.1) + i) * 1.3; });
  });
  ivadas();
  vieta.testas = { P, b: () => b };
  return () => P.uzdaryti();
}
