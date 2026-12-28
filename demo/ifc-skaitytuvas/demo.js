// IFC skaitytuvas: įkelti pastatą, pamatyti atpažintą fasadą ir keisti jo matmenis.
import * as THREE from 'three';
import { h, pakeisti, slankiklis, pasirinkimas, skaicius } from '../../js/ui.js';
import { sukurtiPerziura, med, kunas, etikete } from '../../js/scena.js';
import { atidaryti, gautiPavyzdi, pritaikyti, pradiniaiPar, bendra } from '../../js/ifc/modelis.js';
import { pastatoVaizdas } from '../../js/ifc/vaizdas.js';

const m = v => skaicius(v, 2) + ' m', m2 = v => skaicius(v, 1) + ' m²';
const FAS = { A: 'priekis', B: 'dešinė', C: 'galas', D: 'kairė' };

export default function (vieta) {
  const scena = h('div.scena'), skyd = h('div.skyd');
  vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [12, 8, 16], taikinys: [0, 2.5, 0], fonas: 0xe1e8ea, max: 400, min: 1 });
  P.camera.far = 1500; P.saule.shadow.mapSize.set(2048, 2048); P.scene.add(kunas(new THREE.CircleGeometry(1, 64), med(0xcdd5cb), [0, -0.03, 0], [-Math.PI / 2, 0, 0]));
  const pagr = P.scene.children.at(-1); pagr.castShadow = false;
  const vaizdas = pastatoVaizdas(P.scene), uzrasai = new THREE.Group(); P.scene.add(uzrasai);
  let M = null, par = null, rez = null, rezimas = 'atpazinta', paz = null, gyvas = true, laukia = false;

  const failas = h('input', { type: 'file', accept: '.ifc', hidden: true, onchange: () => { if (failas.files[0]) ikelti(failas.files[0]); failas.value = ''; } });
  const busena = h('p.pran', { role: 'status', hidden: true });
  const ikeltiMyg = h('button.mygt.pagr', { onclick: () => failas.click() }, 'Įkelti savo IFC');
  const pavyzdMyg = h('button.mygt', { onclick: () => krauti(gautiPavyzdi()) }, 'Atkurti pavyzdį');
  const turinys = h('div', { style: { display: 'contents' } }), pasirinktas = h('div'), rodikliai = h('div.rodikliai'), lentele = h('div');
  skyd.append(h('div.eile', ikeltiMyg, pavyzdMyg, failas), h('p.pilka.maz', 'Failas skaitomas tik tavo įrenginyje ir niekur nesiunčiamas.'), busena, turinys);
  const rezMyg = pasirinkimas([['atpazinta', 'Atpažinta'], ['visas', 'Visas pastatas'], ['fasadas', 'Tik fasadas']], rezimas, r => { rezimas = r; piesti(); }, 'Vaizdas');
  scena.append(h('div.antscenos', rezMyg));

  async function ikelti(f) {
    if (f.size > 150e6) return klaida('Failas didesnis nei 150 MB. Šiai demonstracijai jis per didelis.');
    krauti(f.arrayBuffer().then(b => atidaryti(new Uint8Array(b), f.name)));
  }
  const klaida = t => { busena.hidden = false; busena.className = 'pran blogai'; busena.textContent = t; };
  async function krauti(pazadas) {
    busena.hidden = false; busena.className = 'pran'; busena.textContent = 'Skaitomas pastatas…'; ikeltiMyg.disabled = pavyzdMyg.disabled = true;
    try {
      const naujas = await pazadas; if (!gyvas) return;
      M = naujas; par = pradiniaiPar(); bendra.model = M; bendra.par = par; paz = null; busena.hidden = true; rodyti();
    } catch (e) { console.warn(e); if (gyvas) klaida('Pastato atidaryti nepavyko. ' + (e.message || '') + (M ? ' Ankstesnis pastatas liko ekrane.' : '')); }
    ikeltiMyg.disabled = pavyzdMyg.disabled = false;
  }
  function rodyti() {
    rez = pritaikyti(M, par);
    const d = M.nam.getSize(new THREE.Vector3()), r = Math.max(d.x, d.z, d.y, 1);
    pagr.scale.setScalar(r * 2.2); P.seseliuPlotas(r * 1.3); P.saule.position.set(r * 0.7, r * 1.6, r * 1.1); P.saule.shadow.normalBias = r * 0.007; 
    const k = P.camera.aspect < 1.15 ? 1.75 : 1.2; P.camera.position.set(r * 0.72 * k, r * 0.55 * k, r * 0.98 * k); P.valdymas.target.set(0, d.y * 0.3, 0); P.valdymas.maxDistance = r * 6;
    const kaip = M.isor.filter(s => s.kaip === 'savybė').length;
    const sl = (vardas, raktas, pj, max) => pj.tarpas < 0.05 ? h('p.pilka.maz', `${vardas}: ${m(kaMatm[raktas])}. Keisti negalima, nes nėra vietos be langų ir durų, kur pastatą būtų galima ištempti.`) : slankiklis(vardas, { min: -Math.max(0, Math.floor(Math.min(pj.tarpas - 0.1, 3) * 10) / 10), max, step: 0.1, value: par[raktas], rodyti: v => m(kaMatm[raktas] + v), onchange: v => { par[raktas] = v; keista(); } });
    const kaMatm = { ilgis: d.x, plotis: d.z, aukstis: d.y };
    pakeisti(turinys, h('h2', M.vardas), rodikliai,
      h('p.pilka.maz', M.isor.length ? (kaip === M.isor.length ? 'Išorinės sienos atpažintos pagal failo savybę „IsExternal“.' : kaip ? `Dalis sienų (${kaip}) atpažinta pagal failo savybę, kitos – pagal padėtį pastate. Verta patikrinti akimis.` : 'Faile sienos nepažymėtos kaip išorinės, todėl jos atpažintos pagal padėtį pastate. Verta patikrinti akimis.') : 'Šiame faile sienų neatpažinta. Matmenų keisti nepavyks, bet pastatą galima apžiūrėti.'),
      pasirinktas,
      M.isor.length > 0 && [h('h3', 'Pastato matmenys'), sl('Ilgis', 'ilgis', M.px, 6), sl('Plotis', 'plotis', M.pz, 6), sl('Aukštis', 'aukstis', M.py, 2),
        slankiklis('Papildomas fasado sluoksnis', { min: 0, max: 30, step: 1, value: 0, rodyti: v => v + ' cm', onchange: v => { par.sluoksnis = v; keista(); } }),
        h('h3', 'Fasadai'), lentele,
        h('div.eile', h('button.mygt', { onclick: csv }, 'Atsisiųsti matmenis (CSV)'), h('button.mygt', { onclick: () => { par = pradiniaiPar(); bendra.par = par; paz = null; rodyti(); } }, 'Atstatyti matmenis'))]);
    keista(); rodytiPasirinkta();
  }
  function keista() { if (laukia) return; laukia = true; requestAnimationFrame(() => { laukia = false; if (!gyvas) return; rez = pritaikyti(M, par); piesti(); skaiciuoti(); }); }
  function piesti() { if (!M) return; vaizdas.piesti(M, rez, rezimas, paz); P.renderer.shadowMap.needsUpdate = true; }
  function skaiciuoti() {
    const k = rez.kiekiai;
    pakeisti(rodikliai, ...[[M.isor.length, 'išorinės sienos'], [k.langai.n, 'langai'], [k.durys.n, 'lauko durys'], [m2(k.fasadasNeto), 'fasado be angų']].map(([a, b]) => h('div', h('b', a), h('span', b))));
    const f = Object.entries(k.fasadai).sort();
    pakeisti(lentele, h('table', h('tr', h('th', 'Fasadas'), h('th.sk', 'Visas'), h('th.sk', 'Langai'), h('th.sk', 'Durys'), h('th.sk', 'Be angų')), f.map(([r, q]) => h('tr', h('td', `${r}, ${FAS[r]}`), ...['bruto', 'langai', 'durys', 'neto'].map(x => h('td.sk', skaicius(q[x], 1))))), h('tr', h('td', h('b', 'Iš viso')), ...['bruto', 'langai', 'durys', 'neto'].map(x => h('td.sk', h('b', skaicius(f.reduce((s, [, q]) => s + q[x], 0), 1)))))), h('p.pilka.maz', 'Plotai kvadratiniais metrais.'));
    uzrasai.traverse(o => { o.material?.map?.dispose(); o.material?.dispose(); }); uzrasai.clear();
    const d = k.matmenys, r = Math.max(d.ilgis, d.plotis), t = r * 0.055;
    for (const [q, x, z] of [['A', 0, d.plotis / 2 + r * 0.14], ['B', d.ilgis / 2 + r * 0.14, 0], ['C', 0, -d.plotis / 2 - r * 0.14], ['D', -d.ilgis / 2 - r * 0.14, 0]]) if (k.fasadai[q]) { const e = etikete(q, { dydis: t }); e.material.depthTest = true; e.position.set(x, t * 0.7, z); uzrasai.add(e); }
  }
  // Pasirinkto elemento skydelis
  function rodytiPasirinkta() {
    if (!paz) { pakeisti(pasirinktas, M?.isor.length ? h('p.pran', 'Paspausk langą, duris ar sieną, kad pamatytum ir pakeistum matmenis.') : null); return; }
    const i = rez.info.get(paz.id), pav = { siena: paz.isorine ? 'Išorinė siena' : 'Vidinė siena', langas: 'Langas', durys: 'Durys', stogas: 'Stogas', perdanga: 'Perdanga' }[paz.rusis];
    const dal = [h('div.eile', { style: { justifyContent: 'space-between' } }, h('h3', pav), h('button.mygt.tekst', { onclick: () => { paz = null; piesti(); rodytiPasirinkta(); } }, 'Atžymėti'))];
    if (paz.vardas) dal.push(h('p.pilka.maz', { style: { overflowWrap: 'anywhere' } }, paz.vardas));
    if (paz.rusis === 'siena' && i) dal.push(h('table', [['Ilgis', m(i.ilgis)], ['Aukštis', m(i.aukstis)], ['Storis', m(i.storis)], ['Plotas be angų', m2(i.neto)]].map(([a, b]) => h('tr', h('td', a), h('td.sk', b)))));
    else if (i && paz.siena?.taisoma) {
      const s = rez.info.get(paz.siena.id), k = () => { let q = par.angos.get(paz.id); if (!q) par.angos.set(paz.id, q = {}); return q; }, ang = i.pradzia, W = ang.u1 - ang.u0, H = ang.v1 - ang.v0, kitos = M.angos.filter(o => o !== paz && o.rusis === paz.rusis && o.isorine === paz.isorine && Math.abs((o.a.u1 - o.a.u0) - (paz.a.u1 - paz.a.u0)) < 0.02 && Math.abs((o.a.v1 - o.a.v0) - (paz.a.v1 - paz.a.v0)) < 0.02);
      dal.push(slankiklis('Plotis', { min: 0.4, max: Math.max(W, Math.min(5, s.ilgis - 0.4)), step: 0.05, value: i.w, rodyti: m, onchange: v => { k().w = v; keista(); } }),
        slankiklis('Aukštis', { min: 0.4, max: Math.max(H, Math.min(3, s.aukstis - 0.1)), step: 0.05, value: i.h, rodyti: m, onchange: v => { k().h = v; keista(); } }),
        slankiklis('Pastumti į šoną', { min: -2, max: 2, step: 0.05, value: par.angos.get(paz.id)?.du || 0, rodyti: m, onchange: v => { k().du = v; keista(); } }),
        paz.rusis === 'langas' && slankiklis('Pakelti ar nuleisti', { min: -0.8, max: 0.8, step: 0.05, value: par.angos.get(paz.id)?.dv || 0, rodyti: m, onchange: v => { k().dv = v; keista(); } }),
        kitos.length > 0 && h('button.mygt', { onclick: () => { const q = k(); for (const o of kitos) par.angos.set(o.id, { ...(par.angos.get(o.id) || {}), w: q.w, h: q.h }); keista(); } }, `Tokį dydį ir kitoms ${paz.rusis === 'langas' ? 'langams' : 'durims'} (${kitos.length})`.replace('kitoms langams', 'kitiems langams')));
    } else if (i) dal.push(h('p.pilka', `Plotis ${m(i.w)}, aukštis ${m(i.h)}. Šios sienos forma sudėtinga, todėl angos čia keisti negalima.`));
    pakeisti(pasirinktas, h('div', { style: { display: 'grid', gap: '8px', padding: '12px', border: '1px solid var(--linija)', borderRadius: '10px' } }, dal));
  }
  function csv() {
    const s = x => String(x.toFixed(3)).replace('.', ','), e = ['Tipas;Pavadinimas;Fasadas;Plotis_ilgis_m;Aukstis_m;Plotas_be_angu_m2'], tv = t => `"${String(t || '').replaceAll('"', '""').replace(/^[=+\-@]/, "'$&")}"`;
    for (const w of M.isor) { const i = rez.info.get(w.id); e.push(['Siena', tv(w.vardas), w.fasadas, s(i.ilgis), s(i.aukstis), s(i.neto)].join(';')); for (const o of w.angos) { const j = rez.info.get(o.id); e.push([o.rusis === 'langas' ? 'Langas' : 'Durys', tv(o.vardas), w.fasadas, s(j.w), s(j.h), s(j.w * j.h)].join(';')); } }
    const u = URL.createObjectURL(new Blob(['\ufeff' + e.join('\r\n')], { type: 'text/csv;charset=utf-8' })); h('a', { href: u, download: 'fasado-matmenys.csv' }).click(); setTimeout(() => URL.revokeObjectURL(u), 2000);
  }
  // Paspaudimas ant elemento
  const drobe = P.renderer.domElement, sp = new THREE.Raycaster(); let pr = null;
  drobe.addEventListener('pointerdown', e => { pr = [e.clientX, e.clientY]; });
  drobe.addEventListener('pointerup', e => {
    if (!M || !pr || Math.hypot(e.clientX - pr[0], e.clientY - pr[1]) > 6) return;
    sp.setFromCamera(new THREE.Vector2(e.offsetX / drobe.clientWidth * 2 - 1, 1 - e.offsetY / drobe.clientHeight * 2), P.camera);
    const t = sp.intersectObjects(vaizdas.g.children, false).find(q => q.object.userData.el && q.object.material.opacity > 0.5)?.object.userData.el;
    pazymeti(t || null);
  });
  function pazymeti(e) { paz = e; piesti(); rodytiPasirinkta(); if (e) pasirinktas.scrollIntoView({ block: 'nearest' }); }
  // Failą galima ir nutempti
  vieta.addEventListener('dragover', e => e.preventDefault());
  vieta.addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) ikelti(f); });
  krauti(gautiPavyzdi());
  vieta.testas = { M: () => M, pazymeti: n => pazymeti(M.angos[n]), rez: () => rez, rezimas: r => { rezimas = r; rezMyg.nustatyti(r); piesti(); } };
  return () => { gyvas = false; vaizdas.isvalyti(); P.uzdaryti(); };
}
