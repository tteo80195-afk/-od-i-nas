// Gynybinių dronų salonas: keturi stilizuoti modeliai ant sukamos pakylos.
import * as THREE from 'three';
import { h, pakeisti, pasirinkimas, maziauJudesio } from '../../js/ui.js';
import { sukurtiPerziura, med, kunas, cilindras, grupe, isvalyti } from '../../js/scena.js';
import { VIETOVES, TRUKME } from './vietoves.js';
import { stebejimo, tinklo, medicininis, rysio, suktiSraigtus } from '../../js/modeliai/dronai.js';

const DRONAI = [
  { id: 'stebejimo', vardas: 'Stebėjimo', kurti: stebejimo, kam: 'Pamatyti pavojų anksčiau, nei jis pasieks žmones.', kas: ['Žvalgo teritoriją iš viršaus', 'Padeda rasti pasiklydusį ar sužeistą žmogų', 'Rodo, kur saugu eiti'], veikia: 'Akis apžvelgia vietovę į abi puses.', kur: 'Sienos stebėjimas, paieška ir gelbėjimas, gaisrai.' },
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

  let dab = null, model = null, veikia = false, k = 0, suktis = !maziauJudesio, atvyk = 1, kur = 'pakyla', vt = null, laikas = 0, eina = true, zingsnis = -1;
  const veikMyg = h('button.mygt.pagr', { 'aria-pressed': false, onclick: () => { if (kur === 'pakyla') veikia = !veikia; else eina = !eina; myg(); } }), apie = h('div', { style: { display: 'grid', gap: '14px' }, 'aria-live': 'polite' }), pastaba = h('p.pilka');
  veikMyg.style.alignSelf = 'start';
  const myg = () => { const v = kur === 'pakyla'; veikMyg.textContent = v ? (veikia ? 'Sustabdyti' : 'Parodyti, kaip veikia') : eina ? 'Sustabdyti' : 'Tęsti'; pastaba.textContent = v && veikia ? dab.veikia : ''; sukLab.hidden = !v; };
  const rinktis = pasirinkimas(DRONAI.map(d => [d.id, d.vardas]), DRONAI[0].id, rodyti, 'Pasirink droną');
  const kurMyg = pasirinkimas([['pakyla', 'Ant pakylos'], ['vietove', 'Darbe']], kur, v => { kur = v; eina = !maziauJudesio; rodyti(dab.id); }, 'Kur rodyti droną');
  const sukMyg = h('input', { type: 'checkbox', checked: suktis, onchange: () => { suktis = sukMyg.checked; } }), sukLab = h('label.zyma', sukMyg, 'Pakyla sukasi pati');
  const KAM = { pakyla: [[3.4, 2.5, 4.4], [0, 1.75, 0]], vietove: [[4.9, 5.9, 8.9], [0, 0.9, 0]] }; let kamera = null;
  function rodyti(id) {
    dab = DRONAI.find(d => d.id === id); veikia = false; k = 0; atvyk = maziauJudesio ? 1 : 0; const v = kur === 'vietove';
    if (model) { model.removeFromParent(); isvalyti(model); } if (vt) { P.scene.remove(vt.g); isvalyti(vt.g); vt = null; }
    model = dab.kurti(); gr.visible = pakyla.visible = lizdas.visible = !v; P.scene.fog.near = v ? 40 : 9; P.scene.fog.far = v ? 90 : 20; P.scene.background.set(v ? 0xcfdfe3 : 0xd9e0db); P.seseliuPlotas(v ? 8.5 : 4); P.renderer.shadowMap.needsUpdate = true;
    if (v) { vt = VIETOVES[id](); model.scale.setScalar(0.52); model.userData.ilgis = { stebejimo: 2.8, medicininis: 2.0 }[id] || 1; vt.g.add(model); P.scene.add(vt.g); laikas = maziauJudesio ? 0.5 : 0; } else { model.userData.veikti(0, 0); lizdas.add(model); }
    P.valdymas.maxDistance = v ? 19 : 11; if (kamera !== kur) { kamera = kur; const [a, b] = KAM[kur], m = P.camera.aspect < 1.2 ? (v ? 1.2 : 1.12) : 1; P.camera.position.set(...a.map((x, i) => b[i] + (x - b[i]) * m)); P.valdymas.target.set(...b); }
    zingsnis = -1; myg();
    pakeisti(apie, h('h2', dab.vardas), h('p', { style: { fontSize: '18px' } }, dab.kam), h('div', h('h3', 'Ką daro'), v ? h('div.darbai', dab.kas.map((t, i) => h('button.mygt', { onclick: () => { laikas = vt.zingsniai[i] + 0.005; eina = !maziauJudesio; if (maziauJudesio) laikas = (vt.zingsniai[i] + (vt.zingsniai[i + 1] ?? 0.92)) / 2; myg(); } }, `${i + 1}. ${t}`))) : h('ul', { style: { margin: '6px 0 0', paddingLeft: '20px' } }, dab.kas.map(t => h('li', t)))), h('div', h('h3', 'Kur praverstų'), h('p', dab.kur)));
  }
  skyd.append(rinktis, kurMyg, h('div.eile', veikMyg, pastaba), apie, sukLab, h('p.pilka.maz', 'Tempk vaizdą, kad pasuktum, dviem pirštais arba ratuku priartink. Modeliai stilizuoti: tai idėjos, ne esami gaminiai.'));
  rodyti(DRONAI[0].id); const buvo = new THREE.Vector3(), poslinkis = new THREE.Vector3();
  P.kadras((dt, t) => {
    if (vt) {
      if (eina) laikas = (laikas + dt / TRUKME) % 1; buvo.copy(model.position); vt.kadras(laikas, maziauJudesio ? 0 : t, model); poslinkis.copy(model.position).sub(buvo);
      const gr = Math.min(0.28, Math.hypot(poslinkis.x, poslinkis.z) / Math.max(dt, 0.004) * 0.07); if (eina && gr > 0.01 && poslinkis.length() < 1) { const y = Math.atan2(poslinkis.x, poslinkis.z), d = Math.atan2(Math.sin(y - model.rotation.y), Math.cos(y - model.rotation.y)); model.rotation.y += d * Math.min(1, dt * 2.2); } model.rotation.x += ((eina ? gr : 0) - model.rotation.x) * Math.min(1, dt * 4); model.rotation.order = 'YXZ';
      suktiSraigtus(model, maziauJudesio ? 0 : dt, 24); for (const x of vt.papildomi || []) if (!x.userData.stovi) suktiSraigtus(x, maziauJudesio ? 0 : dt, 20);
      let z = 0; vt.zingsniai.forEach((v, i) => { if (laikas >= v) z = i; }); if (z !== zingsnis) { zingsnis = z; apie.querySelectorAll('.darbai button').forEach((m, i) => i === z ? m.setAttribute('aria-current', 'step') : m.removeAttribute('aria-current')); }
      return;
    }
    k += ((veikia ? 1 : 0) - k) * Math.min(1, dt * 2.6); atvyk = Math.min(1, atvyk + dt * 1.6);
    const e = 1 - (1 - atvyk) ** 3; model.scale.setScalar(0.6 + 0.4 * e); lizdas.position.y = 2 + (1 - e) * 0.8 + (maziauJudesio ? 0 : Math.sin(t * 1.3) * 0.035);
    if (suktis) { lizdas.rotation.y += dt * 0.25; pakyla.rotation.y = lizdas.rotation.y; }
    suktiSraigtus(model, maziauJudesio ? 0 : dt, 14 + 10 * k); model.userData.veikti(k, t);
  });
  vieta.testas = { laikas: v => { laikas = v; eina = false; myg(); }, P };
  return () => P.uzdaryti();
}
