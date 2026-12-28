// Karo chirurgo naktis: trumpa išgalvota istorija su trimis sprendimais ir pasekmėmis.
import * as THREE from 'three';
import { h, pakeisti, maziauJudesio } from '../../js/ui.js';
import { sukurtiPerziura, med, kunas, deze, cilindras, rutulys, grupe } from '../../js/scena.js';
import { kapsule } from '../../js/modeliai/dronai.js';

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

export default function (vieta) {
  const scena = h('div.scena', { style: { background: '#10181c' } }), skyd = h('div.skyd'); vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [0, 2.3, 5.2], taikinys: [0, 0.9, 0], fonas: 0x121c22, min: 1.2, max: 7.5, lubos: 1.5 }), { scene, camera, valdymas } = P;
  const hemi = scene.children.find(o => o.isHemisphereLight); P.saule.castShadow = false; scene.fog = new THREE.Fog(0x121c22, 7, 16);
  // Palapinė
  const br = med(0x59664f, { side: THREE.DoubleSide, roughness: 1 }); const gr = kunas(new THREE.PlaneGeometry(9, 8), med(0x5a5144), [0, 0, 0], [-Math.PI / 2, 0, 0]); scene.add(gr);
  const siena = kunas(new THREE.PlaneGeometry(8, 2.2), br, [0, 1.1, -3]), sk = new THREE.Shape([[-4, 2.2], [4, 2.2], [0, 3.6]].map(t => new THREE.Vector2(...t))); scene.add(siena, kunas(new THREE.ShapeGeometry(sk), br, [0, 0, -3]));
  for (const s of [-1, 1]) scene.add(kunas(new THREE.PlaneGeometry(6.4, 2.2), br, [s * 4, 1.1, 0], [0, -s * Math.PI / 2, 0]), kunas(new THREE.PlaneGeometry(4.25, 6.4), br, [s * 2, 2.9, 0], [-Math.PI / 2, s * 0.336, 0]));
  for (const x of [-4, 0, 4]) scene.add(cilindras(0.035, 0.035, x ? 2.2 : 3.6, 0x8a8f86, [x * 0.985, x ? 1.1 : 1.8, -2.9]));
  const durys = kunas(new THREE.PlaneGeometry(1.3, 1.9), new THREE.MeshBasicMaterial({ color: 0x1c2b38 }), [2.6, 0.95, -2.97]); durys.castShadow = false; scene.add(durys);
  // Stalas, lovos, žmonės
  const zmogus = (sp, x, y, z, ant) => { const X = Math.PI / 2, g = grupe(rutulys(0.12, 0xd3a98a, [-0.72, 0.12, 0]), kapsule(0.16, 0.4, sp, [-0.32, 0.1, 0], [0, 0, X]), kapsule(0.09, 0.62, sp, [0.38, 0.08, 0.1], [0, 0, X]), kapsule(0.09, 0.62, sp, [0.38, 0.08, -0.1], [0, 0, X])); if (ant) g.add((k => { k.scale.z = 1.35; return k; })(kapsule(0.2, 0.75, ant, [0.36, 0.05, 0], [0, 0, X]))); g.position.set(x, y, z); return g; };
  const stovintis = (sp, x, z, r) => { const g = grupe(kapsule(0.18, 0.55, sp, [0, 1.05, 0]), rutulys(0.13, 0xd3a98a, [0, 1.62, 0]), kunas(new THREE.SphereGeometry(0.138, 20, 12, 0, 7, 0, 1.4), sp, [0, 1.64, 0]), kapsule(0.085, 0.55, 0x3a4440, [0.1, 0.36, 0]), kapsule(0.085, 0.55, 0x3a4440, [-0.1, 0.36, 0]), kapsule(0.06, 0.36, sp, [0.2, 1.08, 0.18], [1.1, 0, 0]), kapsule(0.06, 0.36, sp, [-0.2, 1.08, 0.18], [1.1, 0, 0])); g.position.set(x, 0, z); g.rotation.y = r; return g; };
  const lova = (x, z, r) => { const g = grupe(deze(1.9, 0.07, 0.75, 0x7d8579, [0, 0.42, 0]), ...[[-0.85, 0.3], [0.85, 0.3], [-0.85, -0.3], [0.85, -0.3]].map(([a, c]) => cilindras(0.025, 0.025, 0.4, 0x6b7270, [a, 0.2, c]))); g.position.set(x, 0, z); g.rotation.y = r; return g; };
  const stalas = grupe(deze(2, 0.09, 0.8, 0x8fa09f, [0, 0.88, 0]), cilindras(0.12, 0.2, 0.84, 0x7e8a88, [0, 0.42, 0])); scene.add(stalas);
  scene.add(lova(-2.7, -1.6, 0.15), lova(-2.7, 0.2, -0.1), lova(2.5, 0.5, 0.1), deze(0.6, 0.5, 0.5, 0x4e6a55, [1.6, 0.25, -2.4]), deze(0.5, 0.35, 0.45, 0x6a5b45, [1.65, 0.68, -2.42]), deze(0.16, 0.05, 0.51, 0xe8ebe6, [1.6, 0.3, -2.39]), deze(0.05, 0.16, 0.51, 0xe8ebe6, [1.6, 0.3, -2.39]));
  scene.add(grupe(deze(0.7, 0.45, 0.45, 0xa06a2c, [-0.9, 0.24, -2.4]), cilindras(0.09, 0.09, 0.2, 0x39464a, [-0.9, 0.5, -2.4])));
  const Z = { tomas: zmogus(0x6d7a5a, 0, 0, 0, 0x9fb3b4), ona: zmogus(0x8a5f6f, 0, 0, 0, 0xc4b99b), priesas: zmogus(0x6b6257, 0, 0, 0, 0x8d8a83), savas: stovintis(0x5f6f50, 1.5, 0.9, -2.2), kitas: zmogus(0x65705f, -2.7, 0.47, -1.6, 0xa9a48c) }; Object.values(Z).forEach(z => scene.add(z)); Z.kitas.rotation.y = 0.15;
  const tu = stovintis(0x3f8a80, 0, -0.85, 0), ieva = stovintis(0x7fa9a0, 1.05, -0.5, -0.7); scene.add(tu, ieva);
  const lempa = grupe(cilindras(0.3, 0.42, 0.16, 0xdfe4e1, [0, 0, 0]), cilindras(0.36, 0.36, 0.02, new THREE.MeshBasicMaterial({ color: 0xfff3cf }), [0, -0.09, 0]), cilindras(0.012, 0.012, 1, 0x39464a, [0, 0.55, 0])); lempa.position.set(0, 2.5, 0); lempa.traverse(o => { o.castShadow = false; }); scene.add(lempa);
  const sviesa = new THREE.SpotLight(0xffe9bf, 17, 9, 0.85, 0.55, 1.6); sviesa.position.set(0, 2.4, 0.05); sviesa.target.position.set(0, 0, 0); sviesa.castShadow = true; sviesa.shadow.mapSize.set(1024, 1024); sviesa.shadow.normalBias = 0.03; scene.add(sviesa, sviesa.target);
  const zib = new THREE.PointLight(0xffb566, 5, 7); zib.position.set(-2.2, 1.5, 0.9); const silp = new THREE.PointLight(0x9cc3ff, 1.2, 6); silp.position.set(2.7, 1.6, -2.2); scene.add(zib, silp, rutulys(0.05, new THREE.MeshBasicMaterial({ color: 0xffd596 }), [-2.2, 1.5, 0.9]));

  const KAM = { visa: [[0.4, 2.2, 5.1], [0, 1, -0.4]], lovos: [[-0.4, 2, 3.4], [-1.3, 0.6, -0.5]], stalas: [[0.9, 1.95, 2.5], [0, 0.95, -0.1]], lempa: [[-1.5, 1.35, 3], [0.1, 1.6, -0.4]], durys: [[-0.9, 1.7, 3.1], [1.6, 0.85, -1.2]], rytas: [[-1.6, 2, 4.6], [0.7, 1, -1]] };
  let p = {}, dab, tk = new THREE.Vector3(), tt = new THREE.Vector3(), veda = true, rytas = 0;
  const deti = (z, x, y, zz, r = 0) => { z.visible = true; z.position.set(x, y, zz); z.rotation.y = r; };
  function isdestyti(id) { // kas kur guli šioje scenoje
    const ant = (z) => deti(z, 0, 0.93, 0), L1 = z => deti(z, -2.7, 0.47, 0.2, -0.1), L2 = z => deti(z, 2.5, 0.47, 0.5, 0.1), A = p.pirmas === 'ona' ? Z.ona : Z.tomas, B = p.pirmas === 'ona' ? Z.tomas : Z.ona;
    Object.values(Z).forEach(z => { z.visible = false; }); Z.kitas.visible = true;
    if (id === 'pirmas') { L1(Z.tomas); L2(Z.ona); deti(Z.ona, -1.35, 0.03, 1.35, 0.2); }
    else if (id.startsWith('pirmas-')) { ant(A); L1(B); } else if (id !== 'pradzia') { L1(A); L2(B); }
    if (id === 'trecias') { deti(Z.priesas, 1.9, 0.03, -1.4, 0.4); Z.savas.visible = true; } if (id === 'trecias-priesas') { ant(Z.priesas); Z.savas.visible = true; } if (id === 'trecias-savas') deti(Z.priesas, 1.9, 0.03, -1.4, 0.4), Z.savas.visible = true; if (id === 'rytas' && p.trecias === 'priesas') ant(Z.priesas);
    const prieLovu = id === 'antras-sviesa'; ieva.position.set(prieLovu ? -1.75 : id === 'trecias-savas' ? 2.0 : 1.05, 0, prieLovu ? -0.7 : id === 'trecias-savas' ? -2.3 : -0.55); ieva.rotation.y = prieLovu ? -1.6 : id === 'trecias-savas' ? 0.2 : -0.7;
  }
  function rodyti(id) {
    dab = id; const s = SCENOS[id], t = s.tekstas.map(x => typeof x === 'function' ? x(p) : x); isdestyti(id); const [a, b] = KAM[s.vaizdas], k = camera.aspect < 1.2 ? 1.12 : 1; tk.set(a[0] * k, a[1], a[2] * k); tt.set(...b); veda = true; if (maziauJudesio || id === 'pradzia') { camera.position.copy(tk); valdymas.target.copy(tt); }
    const antr = h('h2', { tabIndex: -1, style: { outline: 'none' } }, s.antr);
    pakeisti(skyd, h('p.pilka', { style: { fontVariantNumeric: 'tabular-nums', fontWeight: 600 } }, s.laikas), antr, t.map(x => h('p', { style: { fontSize: '17.5px', lineHeight: 1.6 } }, x)),
      s.pasirinkimai && h('div', { style: { display: 'grid', gap: '10px', marginTop: '4px' } }, h('h3', 'Ką darai?'), s.pasirinkimai.map(([v, tx]) => h('button.mygt', { style: { justifyContent: 'flex-start', textAlign: 'left', minHeight: '52px' }, onclick: () => { p[id] = v; rodyti(`${id}-${v}`); } }, tx))),
      s.toliau && h('button.mygt.pagr', { style: { alignSelf: 'start' }, onclick: () => rodyti(s.toliau) }, 'Toliau'),
      s.pabaiga && [h('div', { style: { borderTop: '1px solid var(--linija)', paddingTop: '14px' } }, h('h3', 'Tavo naktis'), h('ol', { style: { margin: '8px 0', paddingLeft: '22px' } }, Object.entries(PAVAD).map(([k2, v]) => h('li', v[p[k2]] + '.'))), h('p.pilka', 'Teisingo atsakymo čia nėra. Yra tik kita naktis.')), h('button.mygt.pagr', { style: { alignSelf: 'start' }, onclick: () => { p = {}; rodyti('pradzia'); } }, 'Išgyventi naktį iš naujo'), h('p.pilka.maz', 'Istorija ir visi žmonės išgalvoti.')]);
    skyd.scrollTop = 0; if (id !== 'pradzia') antr.focus({ preventScroll: true });
  }
  P.renderer.domElement.addEventListener('pointerdown', () => { veda = false; });
  const naktis = new THREE.Color(0x121c22), ausra = new THREE.Color(0xc9b8a6), dN = new THREE.Color(0x1c2b38), dR = new THREE.Color(0xffd9a8);
  P.kadras((dt, t) => {
    if (veda && !maziauJudesio) { const f = 1 - Math.exp(-dt * 1.8); camera.position.lerp(tk, f); valdymas.target.lerp(tt, f); }
    const s = SCENOS[dab]; rytas += ((dab === 'rytas' ? 1 : dab.startsWith('trecias-') ? 0.35 : 0) - rytas) * Math.min(1, dt * 1.4);
    const mirga = s.lempa === 'mirga' && !maziauJudesio ? (Math.sin(t * 13) + Math.sin(t * 7.3) > 1.1 ? 0.12 : 0.8) : s.lempa === 'mirga' ? 0.5 : s.lempa === 'silpna' || p.antras === 'siluma' ? 0.22 : 1;
    sviesa.intensity += (17 * mirga * (1 - rytas * 0.6) - sviesa.intensity) * Math.min(1, dt * 9); lempa.children[1].material.color.setScalar(0.25 + 0.75 * mirga);
    zib.intensity = (p.antras === 'siluma' ? 11 : 5) * (1 - rytas * 0.5) + Math.sin(t * 5) * 0.25; hemi.intensity = 0.55 + rytas * 1.5; P.saule.intensity = rytas * 0.8; scene.background.copy(naktis).lerp(ausra, rytas); scene.fog.color.copy(scene.background); durys.material.color.copy(dN).lerp(dR, rytas);
    const kv = Math.sin(t * 1.7) * 0.012; tu.scale.y = ieva.scale.y = 1 + kv * 0.6; for (const k in Z) if (k !== 'savas') Z[k].scale.y = dab === 'trecias-savas' && k === 'priesas' ? 1 : 1 + kv * 2;
  });
  rodyti('pradzia');
  return () => P.uzdaryti();
}
