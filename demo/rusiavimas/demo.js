// Sužeistųjų rūšiavimas: 12 sužeistųjų, vienas medikas, būklė keičiasi nuo sprendimų. Taisyklės sugalvotos.
import * as THREE from 'three';
import { h, pakeisti } from '../../js/ui.js';
import { isvalyti, sukurtiPerziura, med, kunas, deze, cilindras, rutulys, grupe, etikete } from '../../js/scena.js';
import { kapsule } from '../../js/modeliai/dronai.js';

const PABAIGA = 40;
const SPALVOS = { raudona: ['Raudona', 'pirmiausia', 0xc0392f], geltona: ['Geltona', 'gali palaukti', 0xd9a02c], zalia: ['Žalia', 'lengvas', 0x3f8a5b], juoda: ['Juoda', 'padėti nebegalima', 0x2b3133] };
// sv – kiek „jėgų“ liko (0–100), kr – kiek netenka per minutę, reikia – kiek minučių trunka pagalba
const ZMONES = [
  ['Kojos žaizda, kraujas čiurškia', 62, 5.2, 3], ['Eina pats, laiko įbrėžtą ranką', 98, 0, 2], ['Sunkiai kvėpuoja, krūtinės žaizda', 58, 3.6, 4], ['Lūžusi blauzda, kalba aiškiai', 84, 0.5, 4],
  ['Nekvėpuoja, neatsako', 0, 0, 0], ['Pilvo žaizda, išblyškęs', 66, 2.1, 5], ['Apkurtęs, sutrikęs, vaikšto', 95, 0, 2], ['Nudegusios rankos, dejuoja', 78, 0.9, 4],
  ['Rankos žaizda, tvarstis permirko', 74, 2.8, 2], ['Kaktos įbrėžimas, padeda kitiems', 99, 0, 1], ['Galvos trauma, mieguistas', 60, 1.7, 4], ['Išnirusi petis, skauda', 92, 0.1, 3],
].map(([z, sv, kr, r], i) => ({ i, z: z.replace('Išnirusi', 'Išniręs'), sv, kr, reikia: r }));
const VARDAI = Array.from({ length: 12 }, (_, i) => `Nr. ${i + 1}`);

// Daugiausia kiek įmanoma išgelbėti pagal šio demo taisykles (perrenkamos visos pagalbos eilės)
let geriausia = null;
function geriausiaEile() {
  if (geriausia) return geriausia; const kr = ZMONES.filter(z => z.kr > 0 && z.sv > 0 && z.sv - z.kr * PABAIGA <= 0), viso = ZMONES.filter(z => z.sv > 0).length; geriausia = { gyvi: -1, eile: [] };
  (function eiti(t, eile, liko) { const mire = liko.filter(z => z.sv - z.kr * PABAIGA <= 0).length; if (viso - mire > geriausia.gyvi) geriausia = { gyvi: viso - mire, eile }; for (const z of liko) if (z.sv - z.kr * (t + 1) > 0 && t + 1 + z.reikia <= PABAIGA) eiti(t + 1 + z.reikia, [...eile, z.i], liko.filter(q => q !== z)); })(0, [], kr);
  return geriausia;
}

export default function (vieta) {
  const scena = h('div.scena'), skyd = h('div.skyd');
  vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [0, 9, 7.4], taikinys: [0, 0, -0.35], fonas: 0xd2dad3, max: 22, min: 3, lubos: 1.35 });
  P.seseliuPlotas(9); const { scene, camera } = P;
  if (camera.aspect < 1.2) camera.position.multiplyScalar(1.05);
  scene.add(kunas(new THREE.CircleGeometry(26, 50), med(0xa9b396), [0, 0, 0], [-Math.PI / 2, 0, 0]));
  for (const [x, z, r] of [[-5.6, -4.4, 0.7], [5.4, -4.6, 0.9], [6.4, 3.4, 0.6]]) scene.add(kunas(new THREE.IcosahedronGeometry(r, 0), med(0x9a9a8d, { flatShading: true }), [x, r * 0.35, z]));
  scene.add(grupe(kunas(new THREE.ConeGeometry(1.25, 1.2, 4), 0x6f8268, [0, 0.6, -5], [0, Math.PI / 4, 0]), deze(0.4, 0.13, 0.03, 0xf4f5f1, [0, 0.62, -4.42], [-0.6, 0, 0]), deze(0.13, 0.4, 0.03, 0xf4f5f1, [0, 0.62, -4.41], [-0.6, 0, 0])));

  const figura = (gulas, sp) => { const g = grupe(kapsule(0.17, 0.5, sp, [0, 0.55, 0]), rutulys(0.15, 0xd9b592, [0, 1.13, 0]), kapsule(0.08, 0.4, 0x56604f, [0.1, 0.12, 0]), kapsule(0.08, 0.4, 0x56604f, [-0.1, 0.12, 0]), kapsule(0.055, 0.38, sp, [0.25, 0.62, 0], [0, 0, 0.25]), kapsule(0.055, 0.38, sp, [-0.25, 0.62, 0], [0, 0, -0.25])); const l = grupe(g); if (gulas) { g.rotation.x = -Math.PI / 2; g.position.set(0, 0.2, 0.55); } return l; };
  let b, zym = null, zaid = [], medikas = null, medT = new THREE.Vector3(2.8, 0, -3.6);
  const parinktas = kunas(new THREE.TorusGeometry(0.82, 0.045, 8, 48), new THREE.MeshBasicMaterial({ color: 0x245a50 }), [0, 0.03, 0], [Math.PI / 2, 0, 0]); parinktas.castShadow = false; scene.add(parinktas);
  medikas = figura(false, 0x2f7a6b); medikas.add(deze(0.2, 0.06, 0.02, 0xffffff, [0, 0.72, 0.19]), deze(0.06, 0.2, 0.02, 0xffffff, [0, 0.72, 0.19])); scene.add(medikas);
  const vietos = [[-3.3, -2], [-1.1, -2.3], [1.1, -2], [3.3, -2.2], [-3.5, 0.5], [-1.2, 0.3], [1.2, 0.5], [3.4, 0.3], [-3.2, 2.9], [-1.1, 3], [1.2, 2.9], [3.3, 3]];

  function nauja() {
    zaid.forEach(f => { scene.remove(f.g); isvalyti(f.g); }); zym = null;
    b = { t: 0, baigta: false, ivykiai: [], zm: ZMONES.map(z => ({ ...z, spalva: null, apziuretas: false, padeta: false, mire: z.sv <= 0, mireT: z.sv <= 0 ? 0 : null })) };
    zaid = b.zm.map((z, i) => {
      const g = figura(![1, 6, 9].includes(i), [0x7a8470, 0x6d7a80, 0x857a68][i % 3]); g.position.set(vietos[i][0], 0, vietos[i][1]); g.rotation.y = (i * 1.7) % 0.9 - 0.45;
      const zenkl = cilindras(0.24, 0.24, 0.05, 0xf4f5f1, [0.75, 0.05, -0.1], undefined, 24), pagalba = grupe(deze(0.3, 0.05, 0.09, 0xffffff, [-0.72, 0.05, 0]), deze(0.09, 0.05, 0.3, 0xffffff, [-0.72, 0.05, 0])); pagalba.visible = false;
      g.add(zenkl, pagalba); const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.2, 12), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.5; hit.userData.i = i; const nr = etikete(String(i + 1), { dydis: 0.42 }); nr.position.set(0.75, 0.45, -0.1); g.add(hit, nr); scene.add(g); return { g, zenkl, pagalba, hit };
    });
    medT.set(2.8, 0, -3.6); medikas.position.copy(medT);
  }
  const bukle = z => z.mire ? 'neatsako' : z.sv > 80 ? 'stabilus' : z.sv > 50 ? 'pakenčiama' : z.sv > 25 ? 'silpsta' : 'labai sunki';
  const teisinga = z => z.sv <= 0 ? 'juoda' : z.kr >= 1.5 && !z.padeta || z.sv < 45 ? 'raudona' : z.sv < 90 ? 'geltona' : 'zalia';
  const irasyti = (t, blogai) => b.ivykiai.push([b.t, t, blogai]);

  function laikas(min) {
    for (let m = 0; m < min; m++) { b.t++; for (const z of b.zm) if (!z.mire && !z.padeta && z.kr) { z.sv -= z.kr; if (z.sv <= 0) { z.sv = 0; z.mire = true; z.mireT = b.t; irasyti(`${VARDAI[z.i]} mirė nesulaukęs pagalbos`, true); } } }
  }
  function veiksmas(tipas) {
    const z = b.zm[zym], f = zaid[zym].g.position; medT.set(f.x - 0.95, 0, f.z + 0.35);
    if (tipas === 'apziureti') { z.apziuretas = true; irasyti(`${VARDAI[zym]} apžiūrėtas`); laikas(1); }
    else if (tipas === 'padeti') { const pries = z.mire; irasyti(`Pradėta pagalba: ${VARDAI[zym]}`); z.padeta = true; z.apziuretas = true; z.sv = pries ? 0 : Math.min(100, z.sv + 12); laikas(pries ? 3 : z.reikia); if (pries) { z.padeta = false; irasyti(`${VARDAI[zym]}: trys minutės, bet padėti nebuvo galima`, true); } }
    if (b.t >= PABAIGA) return baigti();
    rodyti();
  }
  function spalva(s) { const z = b.zm[zym]; z.spalva = s; z.spalvosT = b.t; z.spalvaTinka = s === teisinga(z); irasyti(`${VARDAI[zym]} pažymėtas: ${SPALVOS[s][0].toLowerCase()}`); rodyti(); }

  function rodyti() {
    b.zm.forEach((z, i) => { zaid[i].zenkl.material.color.set(z.spalva ? SPALVOS[z.spalva][2] : 0xf4f5f1); zaid[i].pagalba.visible = z.padeta; });
    parinktas.visible = zym != null; if (zym != null) parinktas.position.set(vietos[zym][0], 0.03, vietos[zym][1]);
    const z = zym == null ? null : b.zm[zym], blogi = b.zm.filter(q => q.mire).length;
    pakeisti(skyd,
      h('div.rodikliai', h('div', h('b', `${PABAIGA - b.t} min.`), h('span', 'iki pagalbos')), h('div', h('b', `${b.zm.filter(q => q.spalva).length} iš 12`), h('span', 'pažymėta')), h('div', h('b', String(blogi)), h('span', 'neatsako'))),
      b.ivykiai.length > 0 && h('p.pran' + (b.ivykiai.at(-1)[2] ? '.blogai' : ''), { 'aria-live': 'polite' }, b.ivykiai.at(-1)[1] + '.'),
      z ? h('div', { style: { display: 'grid', gap: '12px' } }, h('h2', VARDAI[zym]),
        h('p', z.apziuretas ? [z.z + '. ', h('strong', 'Būklė: ' + bukle(z) + (z.padeta ? ', pagalba suteikta' : '') + '.')] : 'Iš toli matyti tik žmogus. Prieik ir apžiūrėk.'),
        h('div.eile', h('button.mygt' + (z.apziuretas ? '' : '.pagr'), { onclick: () => veiksmas('apziureti') }, z.apziuretas ? 'Apžiūrėti vėl (1 min.)' : 'Apžiūrėti (1 min.)'), h('button.mygt', { disabled: z.padeta || !z.apziuretas, onclick: () => veiksmas('padeti') }, `Padėti (${z.reikia || 3} min.)`)),
        h('div', h('h3', 'Pažymėti spalva'), h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '8px' } }, Object.entries(SPALVOS).map(([id, [t, a, c]]) => h('button.mygt', { 'aria-pressed': z.spalva === id, disabled: !z.apziuretas, style: { justifyContent: 'flex-start', borderLeft: `10px solid #${c.toString(16).padStart(6, '0')}` }, onclick: () => spalva(id) }, h('span', { style: { textAlign: 'left', lineHeight: 1.2 } }, t, h('br'), h('small', { style: { fontWeight: 400 } }, a)))))))
        : h('p.pran', 'Paspausk žmogų lauke arba pasirink numerį.'),
      h('div', h('h3', 'Visi sužeistieji'), h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: '6px', marginTop: '8px' } }, b.zm.map((q, i) => h('button.mygt', { 'aria-pressed': i === zym, 'aria-label': `${VARDAI[i]}${q.spalva ? ', ' + SPALVOS[q.spalva][0].toLowerCase() : ''}${q.padeta ? ', pagalba suteikta' : ''}`, style: { padding: '4px', borderBottom: `6px solid ${q.spalva ? '#' + SPALVOS[q.spalva][2].toString(16).padStart(6, '0') : 'var(--linija)'}` }, onclick: () => { zym = i; rodyti(); skyd.scrollTop = 0; } }, String(i + 1) + (q.padeta ? '+' : ''))))),
      h('button.mygt', { style: { alignSelf: 'start' }, onclick: baigti }, 'Baigti ir pamatyti rezultatą'));
  }
  function baigti() {
    if (b.baigta) return; if (b.t < PABAIGA) laikas(PABAIGA - b.t); b.baigta = true; zym = null; parinktas.visible = false;
    b.zm.forEach((z, i) => { zaid[i].zenkl.material.color.set(z.mire ? SPALVOS.juoda[2] : z.spalva ? SPALVOS[z.spalva][2] : 0xf4f5f1); zaid[i].pagalba.visible = z.padeta; });
    const gyvi = b.zm.filter(z => !z.mire).length, galejo = b.zm.filter(z => z.mireT > 0), tiksl = b.zm.filter(z => z.spalvaTinka).length;
    const kasBuvo = z => { const p = b.ivykiai.filter(e => e[0] < z.mireT && !e[2] && e[1].startsWith('Pradėta pagalba')); return `Mirė ${z.mireT} min. ` + (!z.apziuretas ? 'Liko neapžiūrėtas.' : p.length ? 'Iki tol pagalba teikta: ' + p.map(e => e[1].split(': ')[1]).join(', ') + '.' : 'Iki tol pagalba niekam nepradėta.'); };
    pakeisti(skyd, h('h2', 'Pagalba atvyko'),
      h('div.rodikliai', h('div', h('b', `${gyvi} iš 12`), h('span', 'gyvi')), h('div', h('b', `${tiksl} iš 12`), h('span', 'spalva pagal demo taisykles')), h('div', h('b', String(b.zm.filter(z => z.padeta).length)), h('span', 'suteikta pagalba'))),
      galejo.length ? h('div', h('h3', 'Kam nespėta padėti'), h('table', galejo.map(z => h('tr', h('td', h('b', VARDAI[z.i]), h('br'), z.z), h('td', kasBuvo(z)))))) : h('p.pran', 'Visi, kuriuos dar buvo galima išgelbėti, sulaukė pagalbos.'),
      (() => { const g = geriausiaEile(); return h('p.pran', gyvi >= g.gyvi ? 'Geriau pagal šio demo taisykles nebūtų pavykę.' : `Pagal šio demo taisykles buvo galima išgelbėti ${g.gyvi} iš 12. Viena iš tokių eilių: ${g.eile.map(i => VARDAI[i]).join(', ')}.`); })(),
      h('details', h('summary', { style: { cursor: 'pointer', padding: '8px 0', fontWeight: 600 } }, 'Visa eiga'), h('table', b.ivykiai.map(e => h('tr', h('td', { style: { width: '64px' } }, e[0] + ' min.'), h('td', { style: { color: e[2] ? 'var(--blogai)' : '' } }, e[1]))))),
      h('div.eile', h('button.mygt.pagr', { onclick: ivadas }, 'Bandyti kitaip')));
    skyd.scrollTop = 0;
  }
  function ivadas() {
    nauja(); parinktas.visible = false;
    pakeisti(skyd, h('h2', 'Dvylika žmonių. Tu vienas.'), h('p', `Pagalba atvyks po ${PABAIGA} minučių. Kiekviena apžiūra ir kiekviena pagalba kainuoja laiko, o kol padedi vienam, kitų būklė keičiasi.`), h('p', 'Apžiūrėk, pažymėk spalva ir nuspręsk, kam padėsi pirmam.'),
      h('button.mygt.pagr', { style: { alignSelf: 'start' }, onclick: rodyti }, 'Pradėti'), h('p.pilka.maz', 'Būklės ir skaičiai sugalvoti demonstracijai.'));
  }
  const drobe = P.renderer.domElement, sp = new THREE.Raycaster(); let pr = null;
  drobe.addEventListener('pointerdown', e => { pr = [e.clientX, e.clientY]; });
  drobe.addEventListener('pointerup', e => { if (!pr || b.baigta || Math.hypot(e.clientX - pr[0], e.clientY - pr[1]) > 6) return; sp.setFromCamera(new THREE.Vector2(e.offsetX / drobe.clientWidth * 2 - 1, 1 - e.offsetY / drobe.clientHeight * 2), camera); const t = sp.intersectObjects(zaid.map(f => f.hit))[0]; if (t) { zym = t.object.userData.i; rodyti(); skyd.scrollTop = 0; } });
  P.kadras((dt, t) => {
    const d = medT.distanceTo(medikas.position); if (d > 0.05) { medikas.lookAt(medT.x, medikas.position.y, medT.z); medikas.position.lerp(medT, Math.min(1, dt * 3.5 / Math.max(d, 0.6))); medikas.position.y = Math.abs(Math.sin(t * 9)) * 0.05; }
    b.zm.forEach((z, i) => { const k = zaid[i].g.children[0]; k.scale.setScalar(1 + (z.mire ? 0 : Math.sin(t * (z.sv < 50 ? 4 : 2.2) + i) * 0.012)); });
  });
  ivadas();
  return () => P.uzdaryti();
}
