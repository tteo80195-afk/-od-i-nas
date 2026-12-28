// Karo chirurgo naktis: trumpa išgalvota istorija su trimis sprendimais ir pasekmėmis.
import * as THREE from 'three';
import { h, pakeisti, maziauJudesio } from '../../js/ui.js';
import { sukurtiPerziura } from '../../js/scena.js';
import { palapine, lietausGarsas } from './palapine.js';

// Kiekviena scena: laikas, vaizdas, tekstas (gali priklausyti nuo ankstesnių sprendimų) ir pasirinkimai
const SCENOS = {
  pradzia: { laikas: '02.10', vaizdas: 'visa', antr: 'Palapinė prie miško', tekstas: ['Lietus barbena į brezentą. Tu ant kojų nuo vakar ryto. Slaugytoja Ieva atneša arbatos, bet išgerti nespėji.', 'Lauke sustoja mašina. Įneša du žmones iš karto. Operacinis stalas – vienas.'], toliau: 'pirmas' },
  pirmas: { laikas: '02.14', vaizdas: 'lovos', antr: 'Vienas stalas', tekstas: ['Tomas, dvidešimties, sužeistas į pilvą. Rėkia, kad skauda, ir griebia tave už rankovės.', 'Ona, šešiasdešimt aštuonerių, kojos žaizda. Ji nerėkia. Ji sako: „Pirma vaiką, aš palauksiu“, ir jos lūpos visai baltos.'], pasirinkimai: [['tomas', 'Ant stalo – Tomas'], ['ona', 'Ant stalo – Ona']] },
  'pirmas-tomas': { laikas: '03.25', vaizdas: 'stalas', antr: 'Tomas miega', tekstas: ['Operacija pavyksta. Tomas miega, jo ranka pagaliau atsileidžia.', 'Ona vis dar sako, kad palauks, tik jau labai tyliai. Ieva visą valandą spaudė jos žaizdą rankomis. Ona gyva, bet per silpna atsistoti.'], toliau: 'antras' },
  'pirmas-ona': { laikas: '03.05', vaizdas: 'stalas', antr: 'Ona šypsosi', tekstas: ['Dar kelios minutės, ir būtum pavėlavęs. Tyla buvo blogesnis ženklas už riksmą.', 'Tomas laukė ilgiau, nei jam atrodė įmanoma ištverti. Kai pagaliau paguldai jį ant stalo, jis tavęs nebekaltina, tik klausia, ar gyvens. Gyvens, bet gis ilgai.'], toliau: 'antras' },
  antras: { laikas: '03.50', vaizdas: 'lempa', lempa: 'mirga', antr: 'Generatorius kosti', tekstas: ['Šviesa mirkteli kartą, antrą. Kuro liko vienas kanistras.', 'Jo užteks arba operacinės lempoms iki ryto, arba šildytuvams, prie kurių guli šeši jau operuoti žmonės. Lauke trys laipsniai.'], pasirinkimai: [['sviesa', 'Kurą – lempoms'], ['siluma', 'Kurą – šildytuvams']] },
  'antras-sviesa': { laikas: '04.20', vaizdas: 'lovos', antr: 'Šviesu ir šalta', tekstas: ['Lempos dega lygiai. Ieva surenka visas antklodes, paltus ir net brezentą nuo dėžių, ir užkloja gulinčius.', 'Du iš jų pradeda drebėti. Ieva atsigula tarp jų, kad sušildytų. Tu apsimeti, kad nematei, jog ji verkia iš nuovargio.'], toliau: 'trecias' },
  'antras-siluma': { laikas: '04.20', vaizdas: 'lovos', lempa: 'silpna', antr: 'Šilta ir tamsu', tekstas: ['Šildytuvai ūžia. Gulintys nurimsta. Vienas pro miegus paprašo dar košės.', 'Dirbi su dviem žibintuvėliais: vieną laiko Ieva, kitą – vairuotojas, kuris bijo kraujo. Rankos juda lėčiau, bet juda.'], toliau: 'trecias' },
  trecias: { laikas: '05.05', vaizdas: 'durys', antr: 'Ne mūsų uniforma', tekstas: ['Vairuotojas įneša dar vieną. Uniforma – priešo. Jam gal devyniolika, krūtinė kilnojasi trūkčiodama.', p => `Prie stalo jau laukia savas kareivis su lūžusia ranka. ${p.pirmas === 'tomas' ? 'Tomas pabudo ir viską mato.' : 'Tomas nemiega ir viską mato.'} „Jis palauks, ar ne?“ – klausia kažkas iš tamsos.`], pasirinkimai: [['priesas', 'Operuoti sunkiausią – priešo kareivį'], ['savas', 'Pirma sutvarkyti savo kareivį']] },
  'trecias-priesas': { laikas: '06.10', vaizdas: 'stalas', antr: 'Tyla palapinėje', tekstas: [p => p.antras === 'siluma' ? 'Šviesos mažai, bet vairuotojas žibintuvėlį laiko tvirtai. Dabar jis kraujo nebebijo.' : 'Po ryškia lempa uniformos spalvos nebesimato. Matosi tik žaizda.', 'Vaikinas išgyvena. Kareivis su lūžusia ranka tyli visą valandą, o paskui pats paduoda tau tvarstį.'], toliau: 'rytas' },
  'trecias-savas': { laikas: '06.10', vaizdas: 'durys', antr: 'Laikas užrašuose', tekstas: ['Ranką įtveri per dvidešimt minučių. Kareivis dėkoja.', 'Kai atsisuki, Ieva jau stovi prie durų ir žiūri į laikrodį. Vaikinui prie įėjimo padėti nebegalima. Užrašai laiką. Vardo nežinai, todėl palieki tuščią eilutę.'], toliau: 'rytas' },
  rytas: { laikas: '07.00', vaizdas: 'rytas', antr: 'Rytas', tekstas: ['Lietus baigiasi. Atvažiuoja pamaina.', p => p.pirmas === 'tomas' ? 'Ona išvežama pirma. Jai dar reikės kelių operacijų. Išnešama ji pamojuoja Tomui, o jis nežino, kad ji davė jam savo eilę.' : 'Ona išvažiuoja sėdėdama ir liepia vairuotojui lėčiau. Tomas gis ilgiau, bet jis jau skaičiuoja, kada galės pats grįžti namo.', p => p.antras === 'sviesa' ? 'Visi šeši iš šaltojo kampo gyvi, vienas serga plaučių uždegimu. Ieva miega ant dėžių, užklota tavo paltu.' : 'Visi šeši iš šiltojo kampo išmiegojo naktį. Tau skauda akis, ir viena siūlė, padaryta tamsoje, dieną bus persiūta.', p => p.trecias === 'priesas' ? 'Vaikinas svetima uniforma atsimerkia ir pasako vieną žodį. Nesupranti kalbos, bet supranti žodį: „mama“.' : 'Užrašuose lieka tuščia eilutė. Prieš eidamas miegoti prie jos parašai: „Apie devyniolikos.“'], pabaiga: true },
};
const PAVAD = { pirmas: { tomas: 'Pirmas ant stalo gulėjo Tomas', ona: 'Pirma ant stalo gulėjo Ona' }, antras: { sviesa: 'Kuras atiteko lempoms', siluma: 'Kuras atiteko šildytuvams' }, trecias: { priesas: 'Operavai priešo kareivį', savas: 'Pirma sutvarkei savo kareivį' } };

const BAIGTYS = 'zpc-chirurgo-naktys', skaityti = () => { try { return new Set(JSON.parse(localStorage.getItem(BAIGTYS)) || []); } catch { return new Set(); } };

export default function (vieta) {
  const scena = h('div.scena', { style: { background: '#10181c' } }), skyd = h('div.skyd'); vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [0, 2.3, 5.2], taikinys: [0, 0.9, 0], fonas: 0x121c22, min: 1.2, max: 5.6, lubos: 1.5 }), { scene, camera, valdymas } = P;
  const hemi = scene.children.find(o => o.isHemisphereLight); P.saule.castShadow = false; P.saule.position.set(2.6, 2.4, -6); scene.fog = new THREE.Fog(0x121c22, 7, 16); P.renderer.shadowMap.autoUpdate = false;
  const L = palapine(P), { Z } = L;

  // Kiekvienos scenos kamera: iš kur ir į ką
  const KAM = { visa: [[0.2, 1.95, 3.1], [0.35, 1.0, -0.9]], pirmas: [[-0.35, 1.95, 3.1], [-1.75, 0.3, 0.7]], 'pirmas-tomas': [[1.15, 1.85, 2.0], [-0.5, 0.8, 0.1]], 'pirmas-ona': [[1.15, 1.85, 2.0], [-0.5, 0.8, 0.1]], antras: [[-0.95, 1.45, 2.5], [0.15, 1.45, -0.5]], 'antras-sviesa': [[0.3, 1.7, 2.7], [-2.4, 0.5, 0.2]], 'antras-siluma': [[0.35, 1.75, 2.8], [-1.0, 0.75, 0.1]], trecias: [[0.85, 1.95, 1.5], [1.95, 0.5, -1.5]], 'trecias-priesas': [[1.35, 1.8, 1.9], [-0.05, 1.0, -0.2]], 'trecias-savas': [[1.0, 1.95, 1.5], [1.6, 0.6, -1.6]], rytas: [[-1.5, 1.85, 2.7], [1.0, 0.95, -1.4]] };
  let p = {}, dab, tk = new THREE.Vector3(), tt = new THREE.Vector3(), veda = true, rytas = 0, garsas = null, garsu = false, nuo = 0;
  const deti = (z, x, y, zz, r = 0) => { z.visible = true; z.position.set(x, y, zz); z.rotation.y = r; };
  const LOVOS = [[-2.75, 0.46, 0.2, -0.06], [2.65, 0.46, 0.5, 0.06]], STALAS = [0, 0.925, 0, 0], GRINDYS = [-1.2, 0.145, 1.45, 0.12], DURYS = [2.05, 0.145, -1.35, 0.25];
  function isdestyti(id) { // kas kur guli ir stovi šioje scenoje
    const A = p.pirmas === 'ona' ? Z.ona : Z.tomas, B = p.pirmas === 'ona' ? Z.tomas : Z.ona, trecia = id.startsWith('trecias');
    Object.values(Z).forEach(z => { z.visible = false; }); L.N.grindu.visible = L.N.durys.visible = false; deti(Z.kitas, -2.75, 0.46, -1.75, 0.1); deti(Z.kitas2, -2.75, 0.46, 2.0, 0.04);
    if (id === 'pirmas') { deti(Z.tomas, ...LOVOS[0]); deti(Z.ona, ...GRINDYS); L.N.grindu.visible = true; } else if (id.startsWith('pirmas-')) { deti(A, ...STALAS); deti(B, ...LOVOS[0]); } else if (id === 'rytas' && p.pirmas === 'ona') { deti(Z.onaSedi, 2.6, 0.46, 0.42, -Math.PI / 2); deti(Z.tomas, ...LOVOS[0]); } else if (id !== 'pradzia') { deti(A, ...LOVOS[0]); deti(B, ...LOVOS[1]); }
    if (id === 'trecias' || id === 'trecias-savas') { deti(Z.priesas, ...DURYS); L.N.durys.visible = true; } if (id === 'trecias-priesas' || id === 'rytas' && p.trecias === 'priesas') deti(Z.priesas, ...STALAS);
    if (id === 'trecias') deti(Z.savas, 3.25, 0, -0.75, -1.9); if (id === 'trecias-priesas') deti(Z.savas, -1.0, 0, 0.62, 1.35); if (id === 'trecias-savas') deti(Z.savas, 1.15, 0, -1.2, -1.1);
    const tu = { pradzia: [0.1, -0.78, 0.15], pirmas: [-0.35, 0.35, -1.1], 'antras-sviesa': [-0.2, -0.75, -0.6], trecias: [0.95, -1.35, 1.25], 'trecias-savas': [0.5, -1.0, 1.75], rytas: [0.5, -1.5, 0.75] }[id] || [0.05, -0.72, 0]; deti(Z.tu, tu[0], 0, tu[1], tu[2]);
    if (id === 'pirmas-tomas') deti(Z.ievaTupi, -1.95, 0, 0.3, -Math.PI / 2); else { const v = { pradzia: [1.15, -1.7, -0.5], pirmas: [-1.6, -0.35, -0.7], 'pirmas-ona': [0.75, -0.72, -0.35], antras: [1.0, -0.65, -0.9], 'antras-sviesa': [-1.75, 0.05, -1.5], trecias: [1.75, -2.2, 0.35], 'trecias-savas': [2.55, -2.35, -0.25], rytas: [1.75, 0.35, 1.45] }[id] || [0.8, -0.72, -0.3]; deti(Z.ieva, v[0], 0, v[1], v[2]); }
    const sviecia = id === 'antras-siluma' || id === 'trecias-priesas' && p.antras === 'siluma'; if (sviecia) deti(Z.vairuotojas, -0.95, 0, -0.75, 0.95); else if (id === 'trecias') deti(Z.vairuotojas, 2.75, 0, -2.4, -0.35);
    L.zsv.intensity = sviecia ? 26 : 0; L.zsv.position.set(-0.6, 1.42, -0.42); L.zsv.target.position.set(0.15, 0.95, 0.05); Z.priesas.userData.tyli = id === 'trecias-savas';
    if (id === 'rytas' || trecia) L.uzl.forEach((u, i) => { u.rotation.y = (i ? -1 : 1) * 1.1; }); else L.uzl.forEach((u, i) => { u.rotation.y = (i ? -1 : 1) * 0.5; });
    P.renderer.shadowMap.needsUpdate = true;
  }
  function rodyti(id) {
    dab = id; nuo = performance.now(); const s = SCENOS[id], t = s.tekstas.map(x => typeof x === 'function' ? x(p) : x); isdestyti(id); L.laikas(s.laikas); const [a, b] = KAM[id] || KAM.visa; const siaura = camera.aspect < 1.2; tk.set(a[0], a[1], a[2]); tt.set(...b); camera.fov = siaura ? 52 : 45; camera.updateProjectionMatrix(); veda = true; if (maziauJudesio || id === 'pradzia') { camera.position.copy(tk); valdymas.target.copy(tt); }
    const antr = h('h2', { tabIndex: -1, style: { outline: 'none' } }, s.antr); let naktys = null; if (s.pabaiga) { naktys = skaityti(); naktys.add([p.pirmas, p.antras, p.trecias].join('-')); try { localStorage.setItem(BAIGTYS, JSON.stringify([...naktys])); } catch { /* privatus langas */ } }
    pakeisti(skyd, h('p.pilka', { style: { fontVariantNumeric: 'tabular-nums', fontWeight: 600 } }, s.laikas), antr, t.map(x => h('p', { style: { fontSize: '17.5px', lineHeight: 1.6 } }, x)),
      s.pasirinkimai && h('div', { style: { display: 'grid', gap: '10px', marginTop: '4px' } }, h('h3', 'Ką darai?'), s.pasirinkimai.map(([v, tx]) => h('button.mygt', { style: { justifyContent: 'flex-start', textAlign: 'left', minHeight: '52px' }, onclick: () => { p[id] = v; rodyti(`${id}-${v}`); } }, tx))),
      s.toliau && h('button.mygt.pagr', { style: { alignSelf: 'start' }, onclick: () => rodyti(s.toliau) }, 'Toliau'),
      s.pabaiga && [h('div', { style: { borderTop: '1px solid var(--linija)', paddingTop: '14px', display: 'grid', gap: '10px' } }, h('h3', 'Tavo naktis'), Object.entries(PAVAD).map(([k2, v]) => h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' } }, h('span', v[p[k2]] + '.'), h('button.mygt', { style: { flex: 'none' }, onclick: () => { const e = Object.keys(PAVAD); for (const q of e.slice(e.indexOf(k2))) delete p[q]; rodyti(k2); } }, 'Grįžti čia'))), h('p.pilka', 'Teisingo atsakymo čia nėra. Yra tik kita naktis.')), h('p.pilka.maz', `Matei ${naktys.size} iš 8 galimų naktų.`), h('button.mygt.pagr', { style: { alignSelf: 'start' }, onclick: () => { p = {}; rodyti('pradzia'); } }, 'Išgyventi naktį iš naujo'), h('p.pilka.maz', 'Istorija ir visi žmonės išgalvoti.')]);
    skyd.scrollTop = 0; if (id !== 'pradzia') antr.focus({ preventScroll: true }); garsas?.stipris(garsu ? (dab === 'rytas' ? 0.12 : 1) : 0);
  }
  const garsoMyg = h('button.mygt', { 'aria-pressed': false, style: { position: 'absolute', right: '10px', top: '10px', minHeight: '40px' }, onclick: () => { try { garsas ??= lietausGarsas(); } catch { garsoMyg.hidden = true; return; } garsu = !garsu; garsas.stipris(garsu ? (dab === 'rytas' ? 0.12 : 1) : 0); garsoMyg.setAttribute('aria-pressed', garsu); } }, 'Lietaus garsas'); scena.append(garsoMyg);
  P.renderer.domElement.addEventListener('pointerdown', () => { veda = false; });
  const naktis = new THREE.Color(0x121c22), ausra = new THREE.Color(0xc9b8a6);
  P.kadras((dt, t) => {
    if (veda && !maziauJudesio) { const f = 1 - Math.exp(-dt * 1.8); camera.position.lerp(tk, f); valdymas.target.lerp(tt, f); }
    const s = SCENOS[dab], silta = p.antras === 'siluma', tn = (performance.now() - nuo) / 1000; rytas += ((dab === 'rytas' ? 1 : dab.startsWith('trecias-') ? 0.3 : 0) - rytas) * Math.min(1, dt * 1.4);
    const mirga = s.lempa === 'mirga' && !maziauJudesio ? (Math.sin(t * 13) + Math.sin(t * 7.3) > 1.1 ? 0.12 : 0.8) : s.lempa === 'mirga' ? 0.5 : s.lempa === 'silpna' || silta ? 0.16 : 1;
    L.sv.intensity += (15 * mirga * (1 - rytas * 0.6) - L.sv.intensity) * Math.min(1, dt * 9); L.stikl.material.color.setRGB(1, 0.95, 0.81).multiplyScalar(0.25 + 0.75 * mirga); L.lempa.rotation.z = Math.sin(t * 0.9) * 0.012;
    const kait = p.antras === 'sviesa' ? 0.04 : silta ? 1 : 0.5; L.kait.color.setRGB(1, 0.36, 0.12).multiplyScalar(0.12 + kait * 1.1); L.kais.intensity = kait * (9 + Math.sin(t * 5) * 0.5) * (1 - rytas * 0.6);
    L.zib.intensity = 5.5 * (1 - rytas * 0.6) + Math.sin(t * 6.1) * 0.2; hemi.intensity = 0.75 + rytas * 1.7; P.saule.intensity = rytas * 1.4; scene.background.copy(naktis).lerp(ausra, rytas); scene.fog.color.copy(scene.background);
    const zib = dab === 'pradzia' || dab === 'trecias' ? Math.exp(-(((tn - 1.6) / 0.7) ** 2)) : 0; L.lauk.intensity = 1.8 + zib * 22 + rytas * 7; L.lauk.color.setRGB(0.6 + 0.4 * Math.max(zib, rytas), 0.76 + 0.12 * Math.max(zib, rytas), 1 - 0.3 * Math.max(zib, rytas)); // pravažiuojančios mašinos žibintai, vėliau aušra
    L.rytas(rytas); L.lietus(maziauJudesio ? 0 : dt, dab === 'rytas' ? Math.max(0, 1 - tn / 3) : 1);
    let i = 0; for (const k in Z) { const m = Z[k].userData.kunas; i++; if (Z[k].visible) m.morphTargetInfluences[0] = Z[k].userData.tyli ? 0 : 0.5 + 0.5 * Math.sin(t * (k === 'priesas' ? 3.4 : 1.7) + i * 1.3); }
  });
  rodyti('pradzia');
  vieta.testas = { rodyti: (id, q) => { p = q; rodyti(id); camera.position.copy(tk); valdymas.target.copy(tt); }, P };
  return () => { garsas?.uzdaryti(); P.uzdaryti(); };
}
