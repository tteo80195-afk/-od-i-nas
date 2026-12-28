// Karo chirurgo naktis: išgalvota istorija su trimis dideliais ir trimis trumpais sprendimais. Tekstas – istorija.js, vaizdas – palapine.js, garsas – garsas.js
import * as THREE from 'three';
import { h, pakeisti, maziauJudesio } from '../../js/ui.js';
import { sukurtiPerziura } from '../../js/scena.js';
import { palapine } from './palapine.js';
import { garsas as sukurtiGarsa } from './garsas.js';
import { SCENOS, SPRENDIMAI, scena as gautiScena, popasirinkimo, kitas, skirtumai } from './istorija.js';

const BAIGTYS = 'zpc-chirurgo-naktys', skaityti = () => { try { return new Set(JSON.parse(localStorage.getItem(BAIGTYS)) || []); } catch { return new Set(); } };
const RYTAS = ['rytas', 'isejimas', 'uzrasai'], PO_TYLOS = ['tylu', 'tylu-ieva', 'tylu-vairuotojas', 'trecias', 'trecias-priesas', 'trecias-savas', 'daiktas', ...RYTAS];

export default function (vieta) {
  const uzdanga = h('div', { 'aria-hidden': 'true', style: { position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', background: '#0b1215', color: '#c9d3d1', font: '600 34px/1 Commissioner,sans-serif', fontVariantNumeric: 'tabular-nums', opacity: 0, pointerEvents: 'none' } }), krastai = h('div', { style: { position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 46%, #0000 52%, #05090bb0 120%)' } });
  const scena = h('div.scena', { style: { background: '#10181c' } }, krastai, uzdanga), skyd = h('div.skyd'); vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [0, 2.3, 5.2], taikinys: [0, 0.9, 0], fonas: 0x121c22, min: 0.6, max: 5.6, lubos: 1.5 }), { scene, camera, valdymas } = P;
  const hemi = scene.children.find(o => o.isHemisphereLight); P.saule.castShadow = false; P.saule.position.set(2.6, 2.4, -6); scene.fog = new THREE.Fog(0x121c22, 7, 16); P.renderer.shadowMap.autoUpdate = false;
  const L = palapine(P), { Z, z, N, D } = L;

  // Kiekvienos scenos kamera: iš kur ir į ką
  const KAM = { pradzia: [[0.2, 1.95, 3.1], [0.35, 1.0, -0.9]], pirmas: [[1.15, 1.95, 3.15], [-0.95, 0.62, 0.5]], zodis: [[-2.0, 1.45, 1.75], [-2.85, 0.85, -0.1]], 'pirmas-tomas': [[0.6, 1.95, 2.0], [-0.55, 0.9, 0]], 'pirmas-ona': [[0.6, 1.95, 2.0], [-0.55, 0.9, 0]], antras: [[-0.95, 1.55, 2.6], [0.15, 1.45, -0.5]], 'antras-sviesa': [[0.3, 1.7, 2.7], [-2.4, 0.5, 0.2]], 'antras-siluma': [[0.75, 1.75, 2.5], [-0.35, 0.95, -0.1]],
    tylu: [[0.35, 1.75, 1.9], [1.45, 1.0, -2.2]], 'tylu-ieva': [[1.35, 1.5, -0.3], [0.3, 0.85, -2.1]], 'tylu-vairuotojas': [[0.75, 1.6, -0.55], [2.15, 1.25, -2.4]], trecias: [[0.85, 1.95, 1.5], [1.95, 0.5, -1.5]], 'trecias-priesas': [[1.35, 1.8, 1.9], [-0.05, 1.0, -0.2]], 'trecias-savas': [[1.1, 1.95, 1.4], [1.7, 0.6, -1.7]], daiktas: [[-0.35, 1.2, -1.62], [-0.58, 0.72, -2.55]],
    rytas: p => p.pirmas === 'ona' ? [[-1.5, 1.85, 2.7], [1.0, 0.95, -1.4]] : [[1.0, 2.1, 2.1], [1.85, 0.72, -1.1]], isejimas: p => p.antras === 'sviesa' ? [[0.3, 1.5, -0.62], [-0.85, 0.5, -2.2]] : p.tylu === 'ieva' ? [[-0.9, 1.65, 0.9], [1.3, 1.05, -2.0]] : [[0.75, 1.75, 1.7], [0.0, 1.0, -1.6]], uzrasai: p => p.trecias === 'priesas' ? [[0.4, 1.8, 1.75], [-0.4, 1.08, 0]] : [[-0.5, 1.45, -1.75], [-0.6, 0.6, -2.55]] };
  let p = {}, praeita = {}, dab, tk = new THREE.Vector3(), tp = new THREE.Vector3(), tt = new THREE.Vector3(), veda = true, rytas = 0, garsas = null, garsu = false, nuo = 0, eile = 0;
  const deti = (o, x, y, zz, r = 0) => { o.visible = true; o.position.set(x, y, zz); o.rotation.y = r; };
  const LOVOS = [[-2.75, 0.46, 0.2, -0.06], [2.65, 0.46, 0.5, 0.06]], STALAS = [0, 0.925, 0, 0], GRINDYS = [-0.4, 0.145, 1.5, Math.PI + 0.12], DURYS = [2.05, 0.145, -1.35, 0.25];
  function isdestyti(id) { // kas kur guli ir stovi šioje scenoje
    const zm = (k, ...v) => deti(z(k), ...v), onaPirma = p.pirmas === 'ona', A = onaPirma ? 'ona' : 'tomas', B = onaPirma ? 'tomas' : 'ona', diena = RYTAS.includes(id), po = PO_TYLOS.includes(id), siluma = p.antras === 'siluma', gyvas = p.trecias === 'priesas';
    for (const o of [...Object.values(Z), ...Object.values(D), N.grindu, N.durys]) o.visible = false;
    zm('kitas', -2.75, 0.46, -1.75, 0.1); zm('kitas2', -2.75, 0.46, 2.0, 0.04); if (id !== 'pradzia' && !(p.tylu === 'ieva' && po && id !== 'tylu')) deti(D.arbata, 0, 0, 0);
    // Tomas ir Ona
    if (id === 'pirmas') { zm('tomasBudi', ...LOVOS[0]); zm('onaBudi', ...GRINDYS); deti(N.grindu, -0.4, 0, 1.5, 0.12); }
    else if (id === 'zodis') { zm(A, ...STALAS); zm(B + 'Budi', ...LOVOS[0]); } else if (id.startsWith('pirmas-')) { zm(A, ...STALAS); zm(B, ...LOVOS[0]); } else if (id.startsWith('antras')) { zm(A, ...LOVOS[0]); zm(B, ...STALAS); }
    else if (po && !diena) { const budi = id.startsWith('trecias') ? 'Budi' : ''; zm(A === 'tomas' ? A + budi : A, ...LOVOS[0]); zm(B === 'tomas' ? B + budi : B, ...LOVOS[1]); }
    else if (id === 'rytas') { if (onaPirma) { zm('onaSedi', 2.4, 0.04, 0.42, -Math.PI / 2); zm('tomasBudi', ...LOVOS[0]); } else { zm('onaBudi', 2.35, 0.145, -1.35, 0.25); deti(N.durys, 2.35, 0, -1.35, 0.25); zm('tomasBudi', ...LOVOS[1]); } } else if (diena) zm('tomasBudi', ...LOVOS[onaPirma ? 0 : 1]);
    // Vaikinas svetima uniforma ir savas kareivis
    if (id === 'trecias' || id === 'trecias-savas') { zm('priesas', ...DURYS); deti(N.durys, DURYS[0], 0, DURYS[2], DURYS[3]); } if (gyvas && (id === 'trecias-priesas' || id === 'daiktas' || id === 'rytas' || id === 'isejimas')) zm('priesas', ...STALAS); if (gyvas && id === 'uzrasai') zm('priesasBudi', ...STALAS);
    if (id === 'trecias') { zm('savasSedi', 3.2, 0, -0.55, -2.1); deti(D.deze, 3.2, 0, -0.55, -2.1); } if (id === 'trecias-savas') { zm('savasSedi', 0.35, 0, -1.95, 0.65); deti(D.deze, 0.35, 0, -1.95, 0.65); } if (id === 'trecias-priesas') zm('savas', -1.0, 0, 0.62, 1.35);
    // Tu
    const T = { zodis: [-2.25, -0.55, -1.0], tylu: [-0.35, 0.85, 2.5], 'tylu-ieva': [-0.45, -1.75, 1.75], 'tylu-vairuotojas': [1.42, -2.0, 1.95], rytas: [0.5, -1.5, 0.75], isejimas: siluma ? [0.35, -1.75, 1.15] : [0.32, -2.3, -1.75], uzrasai: gyvas ? [-0.6, -0.72, 0] : null }[id], t = { pradzia: [0.0, -0.78, 0.35], pirmas: [-0.35, 0.35, -1.1], 'antras-sviesa': [-0.2, -0.75, 0], trecias: [0.95, -1.35, 1.25], 'trecias-savas': [1.0, -1.98, -1.35] }[id] || [0.05, -0.72, 0]; if (T) zm('tuRamus', T[0], 0, T[1], T[2]); else if (id !== 'uzrasai' && id !== 'daiktas') zm('tu', t[0], 0, t[1], t[2]);
    // Ieva
    if (id === 'pirmas-tomas') zm('ievaTupi', -1.95, 0, 0.3, -Math.PI / 2); else if (id === 'pradzia') zm('ievaDuoda', 0.85, 0, -0.95, -1.35); else if (id === 'tylu' || id === 'tylu-vairuotojas') zm('ievaStovi', 0.85, 0, -1.95, 2.5); else if (id === 'tylu-ieva') { zm('ievaSedi', 0.35, 0, -2.2, 0.25); deti(D.deze, 0.35, 0, -2.2, 0.25); } else if (id === 'antras-siluma') zm('ievaSviecia', 0.95, 0, -0.75, -0.7);
    else if (id === 'isejimas' && !siluma) { zm('ievaMiega', -1.2, 0.41, -2.1, Math.PI); D.guolis.visible = true; if (p.tylu === 'ieva') deti(D.arbata, -1.84, -0.203, -0.04); } else if (id === 'isejimas') zm(...p.tylu === 'ieva' ? ['ievaDuoda', 1.05, 0, -1.45, -1.95] : ['ievaStovi', -0.95, 0, -1.08, -0.45]); else if (id === 'daiktas') zm('ievaStovi', 0.05, 0, -2.3, -1.9);
    else if (id !== 'uzrasai') { const v = { pirmas: [-1.6, -0.35, -0.7], zodis: [-0.35, -0.75, 0.2], 'pirmas-ona': [0.75, -0.72, -0.35], antras: [1.0, -0.65, -0.9], 'antras-sviesa': [-1.75, 0.05, -1.5], trecias: [1.75, -2.2, 0.35], 'trecias-savas': [2.75, -2.3, -1.85], rytas: onaPirma ? [1.75, 0.35, 1.45] : [3.15, -1.75, -1.0] }[id] || [0.8, -0.72, -0.3]; zm('ieva', v[0], 0, v[1], v[2]); }
    // Vairuotojas
    const sviecia = id === 'antras-siluma' || id === 'trecias-priesas' && siluma; if (sviecia) zm('vairuotojas', -0.95, 0, -0.75, 0.95); const v = { tylu: [2.4, -2.35, 2.7], 'tylu-vairuotojas': [2.4, -2.35, -0.95], trecias: [2.75, -2.4, -0.35], isejimas: p.tylu === 'ieva' ? [2.4, -2.3, -0.9] : [1.95, -2.05, -0.9] }[id] || (p.tylu === 'vairuotojas' && (id === 'trecias-savas' ? [3.05, -1.75, -1.15] : id === 'trecias-priesas' && !siluma && [2.3, -2.2, -0.75])); if (v && !sviecia) zm('vairuotojasRamus', v[0], 0, v[1], v[2]);
    // Daiktai
    if (id === 'daiktas') { deti(D.striuke, -0.64, 0.6, -2.6, 0.12); deti(D.svilpukas, -0.57, 0.708, -2.52, 0.5); D.svilpukas.scale.setScalar(1.35); } D.uzrasai.rotation.x = 0; if (id === 'uzrasai' && (!gyvas || p.daiktas === 'uzrasai')) { L.rasyti({ tuscia: !gyvas, svilpukas: p.daiktas === 'uzrasai' }); deti(D.uzrasai, ...gyvas ? [0.12, 1.27, 0.06, 0.1] : [-0.62, 0.6, -2.55, 0.12]); if (gyvas) D.uzrasai.rotation.x = 0.3; }
    const daiktu = id === 'daiktas' || id === 'uzrasai' && !gyvas || id === 'tylu-ieva' || id === 'isejimas' && !siluma; L.zsv.intensity = sviecia ? 13 : daiktu ? id === 'tylu-ieva' ? 3.2 : 5 : 0; L.zsv.color.set(sviecia ? 0xf4f6ff : 0xffe2b8); L.zsv.angle = sviecia ? 0.5 : 0.7; L.zsv.penumbra = 0.85; if (daiktu) { L.zsv.position.set(0.1, 2.0, -1.5); L.zsv.target.position.set(id === 'tylu-ieva' ? 0.3 : -0.6, 0.6, id === 'tylu-ieva' ? -2.1 : -2.55); } else { L.zsv.position.set(-0.6, 1.62, -0.42); L.zsv.target.position.set(0.15, 0.95, 0.05); }
    if (Z.priesas) Z.priesas.userData.tyli = p.trecias === 'savas'; L.uzl.forEach((u, i) => { u.rotation.y = (i ? -1 : 1) * (id.startsWith('trecias') || diena ? 1.1 : 0.5); });
    P.renderer.shadowMap.needsUpdate = true;
  }
  function statyti(id, is) { // vaizdas: žmonės vietose, kamera lėtai artėja
    dab = id; nuo = performance.now(); isdestyti(id); L.laikas(gautiScena(id, p).laikas); const k = KAM[id], [a, b] = typeof k === 'function' ? k(p) : k; tk.set(...a); tt.set(...b); camera.fov = camera.aspect < 1.2 ? 52 : 45; camera.updateProjectionMatrix();
    tp.copy(tk).sub(tt).multiplyScalar(1.13).add(tt); tp.x += 0.14; tp.y = Math.min(tp.y, 2.15); veda = !is && !maziauJudesio; camera.position.copy(veda ? tp : tk); valdymas.target.copy(tt); garsoLygiai(); if ((id === 'trecias' || id === 'antras') && !is) garsas?.dundesys();
  }
  const garsoLygiai = () => garsas?.nustatyti({ lietus: RYTAS.includes(dab) ? 0.1 : 1, lempa: SCENOS[dab].lempa === 'mirga' ? 0.5 : p.antras === 'siluma' || RYTAS.includes(dab) ? 0 : 1, silta: p.antras === 'sviesa' ? 0 : p.antras === 'siluma' ? 1 : 0.4 });
  // Tarp epizodų vaizdas trumpam užtemsta ir parodo laiką; tekstas pasikeičia iš karto
  function pereiti(id) {
    const m = ++eile; if (maziauJudesio || !dab) { statyti(id); return; } uzdanga.textContent = gautiScena(id, p).laikas; uzdanga.style.transition = 'opacity .28s ease-in'; uzdanga.style.opacity = 1;
    setTimeout(() => { if (m !== eile || !scena.isConnected) return; statyti(id); requestAnimationFrame(() => setTimeout(() => { if (m !== eile) return; uzdanga.style.transition = 'opacity .9s ease-out'; uzdanga.style.opacity = 0; }, 240)); }, 300);
  }
  // Pabaiga: visas kelias; atvėrus sprendimą matyti, kas būtų buvę kitaip, ir galima grįžti į tą vietą
  function kelias() {
    return h('div', { style: { borderTop: '1px solid var(--linija)', paddingTop: '16px', display: 'grid', gap: '10px' } }, h('h3', 'Kas būtų buvę kitaip'), h('p.pilka', 'Čia tavo kelias. Atverk sprendimą, kurį nori pabandyti kitaip.'),
      h('div', SPRENDIMAI.map(({ id, didelis, buvo }) => { const k = kitas(id, p[id]), sk = skirtumai(p, { ...p, [id]: k }), tekstas = SCENOS[id].pasirinkimai.find(q => q[0] === k)[1];
        return h('details', { style: { borderBottom: '1px solid var(--linija)' } }, h('summary', { style: { fontWeight: didelis ? 640 : 460 } }, h('span', { style: { color: 'var(--pilka)', fontWeight: 460, fontVariantNumeric: 'tabular-nums', marginRight: '8px' } }, gautiScena(id, p).laikas), h('span', buvo[p[id]])),
          h('div', { style: { display: 'grid', gap: '10px', padding: '2px 0 16px' } }, h('p', h('span.pilka', 'Kitas kelias'), ': ', h('b', { style: { fontWeight: 600 } }, tekstas)), h('ul', { style: { margin: 0, paddingLeft: '18px', display: 'grid', gap: '4px' } }, sk.map(([kas, x]) => h('li', h('b', { style: { fontWeight: 600 } }, kas), ': ', h('span', x)))),
            h('button.mygt', { style: { justifySelf: 'start' }, onclick: () => { praeita = { ...p }; const e = SPRENDIMAI.map(s => s.id); for (const q of e.slice(e.indexOf(id))) delete p[q]; rodyti(id); } }, 'Pabandyti nuo čia'))); })));
  }
  function rodyti(id) {
    const s = gautiScena(id, p); pereiti(id);
    const antr = h('h2', { tabIndex: -1, style: { outline: 'none' } }, s.antr); let naktys = null; if (s.pabaiga) { naktys = skaityti(); naktys.add([p.pirmas, p.antras, p.trecias].join('-')); try { localStorage.setItem(BAIGTYS, JSON.stringify([...naktys])); } catch { /* privatus langas */ } }
    pakeisti(skyd, h('p.pilka', { style: { fontVariantNumeric: 'tabular-nums', fontWeight: 600 } }, s.laikas), antr, s.tekstas.map(x => h('p', { style: { fontSize: '17.5px', lineHeight: 1.6 } }, x)),
      s.pasirinkimai && h('div', { style: { display: 'grid', gap: '10px', marginTop: '4px' } }, h('h3', s.klausimas || 'Ką darai?'), s.pasirinkimai.map(([v, tx]) => h('button.mygt', { style: { justifyContent: 'space-between', textAlign: 'left', minHeight: '52px' }, onclick: () => { p[id] = v; rodyti(popasirinkimo(id, p)); } }, h('span', tx), praeita[id] === v && h('span.pilka.maz', { style: { fontWeight: 460 } }, 'praeitą kartą')))),
      s.toliau && h('button.mygt.pagr', { style: { alignSelf: 'start' }, onclick: () => rodyti(s.toliau) }, 'Toliau'),
      s.pabaiga && [kelias(), h('p.pilka', 'Teisingo atsakymo čia nėra. Yra tik kita naktis.'), h('p.pilka.maz', `Matei ${naktys.size} iš 8 galimų naktų.`, ' ', h('span', 'Trumpi pasirinkimai kiekvieną jų dar pakeičia.')), h('button.mygt.pagr', { style: { alignSelf: 'start' }, onclick: () => { praeita = { ...p }; p = {}; rodyti('pradzia'); } }, 'Išgyventi naktį iš naujo'), h('p.pilka.maz', 'Istorija ir visi žmonės išgalvoti.')]);
    skyd.scrollTop = 0; if (id !== 'pradzia') antr.focus({ preventScroll: true });
  }
  const garsoMyg = h('button.mygt', { 'aria-pressed': false, style: { position: 'absolute', left: '10px', bottom: '10px', minHeight: '40px', padding: '4px 14px' }, onclick: () => { try { garsas ??= sukurtiGarsa(); } catch { garsoMyg.hidden = true; return; } garsu = !garsu; garsoLygiai(); garsas.ijungti(garsu); garsoMyg.setAttribute('aria-pressed', garsu); } }, 'Garsas'); scena.append(garsoMyg);
  P.renderer.domElement.addEventListener('pointerdown', () => { veda = false; });
  const naktis = new THREE.Color(0x121c22), ausra = new THREE.Color(0xc9b8a6);
  P.kadras((dt, t) => {
    const tn = (performance.now() - nuo) / 1000; if (veda) { const f = 1 - (1 - Math.min(1, tn / 8)) ** 3; camera.position.lerpVectors(tp, tk, f); if (tn > 8) veda = false; }
    const lempa = SCENOS[dab].lempa, silta = p.antras === 'siluma', diena = RYTAS.includes(dab); rytas += ((diena ? 1 : dab === 'daiktas' || dab === 'trecias-priesas' ? 0.3 : dab === 'trecias-savas' ? 0.15 : 0) - rytas) * Math.min(1, dt * 1.4);
    const mirga = lempa === 'mirga' ? maziauJudesio ? 0.5 : Math.sin(t * 13) + Math.sin(t * 7.3) > 1.1 ? 0.12 : 0.8 : silta ? 0.14 : 1;
    L.sv.intensity += (15 * mirga * (1 - rytas * 0.6) - L.sv.intensity) * Math.min(1, dt * 9); L.kugis.material.uniforms.kiek.value = 0.16 * L.sv.intensity / 15 * (1 - rytas * 0.7); L.stikl.material.color.setRGB(1, 0.95, 0.81).multiplyScalar(0.25 + 0.75 * mirga); L.lempa.rotation.z = maziauJudesio ? 0 : Math.sin(t * 0.9) * 0.012;
    const kait = p.antras === 'sviesa' ? 0.04 : silta ? 1 : 0.5; L.kait.color.setRGB(1, 0.36, 0.12).multiplyScalar(0.12 + kait * 1.1); L.kais.intensity = kait * (9 + Math.sin(t * 5) * 0.5) * (1 - rytas * 0.6);
    L.zib.intensity = 5.5 * (1 - rytas * 0.6) + Math.sin(t * 6.1) * 0.2; hemi.intensity = 0.8 + rytas * 1.65; P.saule.intensity = rytas * 1.4; scene.background.copy(naktis).lerp(ausra, rytas); scene.fog.color.copy(scene.background);
    const zib = ['pradzia', 'trecias', 'tylu-ieva'].includes(dab) ? Math.exp(-(((tn - 2.1) / 0.8) ** 2)) : 0; L.lauk.intensity = 1.8 + zib * 20 + rytas * 7; L.lauk.color.setRGB(0.6 + 0.4 * Math.max(zib, rytas), 0.76 + 0.12 * Math.max(zib, rytas), 1 - 0.3 * Math.max(zib, rytas)); // pravažiuojančios mašinos žibintai, vėliau aušra
    L.rytas(rytas); L.lietus(maziauJudesio ? 0 : dt, diena ? dab === 'rytas' ? Math.max(0, 1 - tn / 3) : 0 : 1);
    let i = 0; for (const k in Z) { const m = Z[k].userData.kunas; i++; if (Z[k].visible) m.morphTargetInfluences[0] = Z[k].userData.tyli ? 0 : 0.5 + 0.5 * Math.sin(t * (k.startsWith('priesas') && !diena ? 3.4 : 1.7) + i * 1.3); }
  });
  rodyti('pradzia');
  vieta.testas = { rodyti: (id, q) => { p = q; eile++; rodyti(id); eile++; uzdanga.style.transition = 'none'; uzdanga.style.opacity = 0; rytas = RYTAS.includes(id) ? 1 : 0.2; statyti(id, true); }, P, dabar: () => ({ id: dab, p: { ...p }, matomi: Object.keys(Z).filter(k => Z[k].visible), daiktai: Object.keys(D).filter(k => D[k].visible) }) };
  return () => { eile++; garsas?.uzdaryti(); P.uzdaryti(); };
}
