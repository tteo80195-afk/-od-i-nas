// Gynybinių dronų salonas: keturi stilizuoti modeliai ant sukamos pakylos.
import * as THREE from 'three';
import { h, pakeisti, pasirinkimas, maziauJudesio } from '../../js/ui.js';
import { sukurtiPerziura, med, kunas, cilindras, grupe, isvalyti } from '../../js/scena.js';
import { stebejimo, tinklo, medicininis, rysio, suktiSraigtus } from '../../js/modeliai/dronai.js';

const DRONAI = [
  { id: 'stebejimo', vardas: 'Stebėjimo', kurti: stebejimo, kam: 'Pamatyti pavojų anksčiau, nei jis pasieks žmones.', kas: ['Žvalgo teritoriją iš viršaus', 'Rodo, kur saugu eiti', 'Padeda rasti pasiklydusį ar sužeistą žmogų'], veikia: 'Akis apžvelgia vietovę į abi puses.', kur: 'Sienos stebėjimas, paieška ir gelbėjimas, gaisrai.' },
  { id: 'tinklo', vardas: 'Perėmimo tinklu', kurti: tinklo, kam: 'Sustabdyti svetimą droną jo nesprogdinant.', kas: ['Pakimba virš įsibrovėlio', 'Išskleidžia tinklą', 'Pagautą droną nuneša į šalį'], veikia: 'Apačioje išsiskleidžia tinklas.', kur: 'Oro uostai, elektrinės, renginiai, miestai.' },
  { id: 'medicininis', vardas: 'Medicininio krovinio', kurti: medicininis, kam: 'Atgabenti pagalbą ten, kur mašina neprivažiuoja.', kas: ['Atskraidina tvarsčius ir vaistus', 'Nuleidžia dėžę nenusileisdamas', 'Grįžta kito krovinio'], veikia: 'Dėžė nusileidžia ant virvės.', kur: 'Frontas, potvyniai, atokios sodybos.' },
  { id: 'rysio', vardas: 'Ryšio retransliavimo', kurti: rysio, kam: 'Grąžinti ryšį, kai bokštai neveikia.', kas: ['Pakyla ir kabo vienoje vietoje', 'Perduoda signalą toliau', 'Sujungia grupes, kurios viena kitos negirdi'], veikia: 'Signalas sklinda ratilais.', kur: 'Nelaimės, kalnai, miškai, frontas.' },
];

export default function (vieta) {
  const scena = h('div.scena'), skyd = h('div.skyd');
  vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [3.4, 2.5, 4.4], taikinys: [0, 1.75, 0], fonas: 0xd9e0db, min: 2.5, max: 11 });
  P.seseliuPlotas(4); P.scene.fog = new THREE.Fog(0xd9e0db, 9, 20);
  const gr = kunas(new THREE.CircleGeometry(16, 60), med(0xc6cfc8), [0, 0, 0], [-Math.PI / 2, 0, 0]); gr.castShadow = false;
  const pakyla = grupe(cilindras(2, 2.1, 0.22, 0xf5f7f4, [0, 0.11, 0], undefined, 80), cilindras(1.86, 1.86, 0.02, 0x7f9278, [0, 0.23, 0], undefined, 80));
  P.scene.add(gr, pakyla);
  const lizdas = new THREE.Group(); lizdas.position.y = 2; P.scene.add(lizdas);

  let dab = null, model = null, veikia = false, k = 0, suktis = !maziauJudesio, atvyk = 1;
  const veikMyg = h('button.mygt.pagr', { 'aria-pressed': false, onclick: () => { veikia = !veikia; myg(); } }), apie = h('div', { style: { display: 'grid', gap: '14px' }, 'aria-live': 'polite' }), pastaba = h('p.pilka');
  veikMyg.style.alignSelf = 'start';
  const myg = () => { veikMyg.textContent = veikia ? 'Sustabdyti' : 'Parodyti, kaip veikia'; pastaba.textContent = veikia ? dab.veikia : ''; };
  const rinktis = pasirinkimas(DRONAI.map(d => [d.id, d.vardas]), DRONAI[0].id, rodyti, 'Pasirink droną');
  const sukMyg = h('input', { type: 'checkbox', checked: suktis, onchange: () => { suktis = sukMyg.checked; } });
  function rodyti(id) {
    dab = DRONAI.find(d => d.id === id); veikia = false; k = 0; atvyk = maziauJudesio ? 1 : 0;
    if (model) { lizdas.remove(model); isvalyti(model); }
    model = dab.kurti(); model.userData.veikti(0, 0); lizdas.add(model); myg();
    pakeisti(apie, h('h2', dab.vardas), h('p', { style: { fontSize: '18px' } }, dab.kam), h('div', h('h3', 'Ką daro'), h('ul', { style: { margin: '6px 0 0', paddingLeft: '20px' } }, dab.kas.map(t => h('li', t)))), h('div', h('h3', 'Kur praverstų'), h('p', dab.kur)));
  }
  skyd.append(rinktis, h('div.eile', veikMyg, pastaba), apie, h('label.zyma', sukMyg, 'Pakyla sukasi pati'), h('p.pilka.maz', 'Tempk vaizdą, kad pasuktum, dviem pirštais arba ratuku priartink. Modeliai stilizuoti: tai idėjos, ne esami gaminiai.'));
  rodyti(DRONAI[0].id);
  P.kadras((dt, t) => {
    k += ((veikia ? 1 : 0) - k) * Math.min(1, dt * 2.6); atvyk = Math.min(1, atvyk + dt * 1.6);
    const e = 1 - (1 - atvyk) ** 3; model.scale.setScalar(0.6 + 0.4 * e); lizdas.position.y = 2 + (1 - e) * 0.8 + (maziauJudesio ? 0 : Math.sin(t * 1.3) * 0.035);
    if (suktis) { lizdas.rotation.y += dt * 0.25; pakyla.rotation.y = lizdas.rotation.y; }
    suktiSraigtus(model, maziauJudesio ? 0 : dt, 14 + 10 * k); model.userData.veikti(k, t);
  });
  P.camera.position.multiplyScalar(P.camera.aspect < 1.2 ? 1.12 : 1);
  return () => P.uzdaryti();
}
