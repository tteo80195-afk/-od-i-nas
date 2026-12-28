// IFC skaitytuvas: įkelti pastatą, pamatyti atpažintą fasadą ir keisti jo matmenis.
import * as THREE from 'three';
import { h, zodis, pakeisti, slankiklis, pasirinkimas, skaicius, issaugotiFaila } from '../../js/ui.js';
import { sukurtiPerziura, kadruoti, med, kunas, etikete } from '../../js/scena.js';
import { atidaryti, nutraukti, gautiPavyzdi, pritaikyti, pradiniaiPar, pataisytiSiena, bendra } from '../../js/ifc/modelis.js';
import { pastatoVaizdas, STILIAI } from '../../js/ifc/vaizdas.js';
import { pridetiLanga, galimaSalinti, pasalintiAnga, atstatytiAngas, blogosAngos } from '../../js/ifc/keitimas.js';
import { ifcTekstas } from '../../js/ifc/eksportas.js';
import { fasadoBrezinys, ziniarastis } from '../../js/ifc/brezinys.js';
import { sienuSudetis, sudetiesRaktas, bendrasStoris } from '../../js/ifc/sudetis.js';
import { bandymoLapas } from './lapas.js';
import { parametruSkydelis } from './parametrai.js';
import { rodytiLapa } from '../../js/lapas.js';
import { t as versti, kalba } from '../../js/kalba.js';
// CSV: lietuviškai – kabliataškis ir kablelis skaičiuose, angliškai – kablelis ir taškas
const EN = kalba === 'en', SK = EN ? ',' : ';';

const abejotina = s => s.nesutampa || s.kitokia;
const m = v => skaicius(v, 2) + ' m', m2 = v => skaicius(v, 1) + ' m²';
const FAS = { A: 'priekis', B: 'dešinė', C: 'galas', D: 'kairė' };

export default function (vieta) {
  const scena = h('div.scena'), skyd = h('div.skyd');
  vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [12, 8, 16], taikinys: [0, 2.5, 0], fonas: 0xe1e8ea, max: 400, min: 1, ramus: true });
  P.camera.far = 1500; P.saule.shadow.mapSize.set(2048, 2048); P.scene.add(kunas(new THREE.CircleGeometry(1, 64), med(0xcdd5cb), [0, -0.03, 0], [-Math.PI / 2, 0, 0]));
  const pagr = P.scene.children.at(-1); pagr.castShadow = false;
  const vaizdas = pastatoVaizdas(P.scene), uzrasai = new THREE.Group(); P.scene.add(uzrasai);
  let M = null, par = null, rez = null, rezimas = 'atpazinta', paz = null, aukst = null, sud = null, eile = null, rink = null, prm = null, gyvas = true, laukia = false, bandymas = 0;

  const failas = h('input', { type: 'file', accept: '.ifc,.ifczip,.zip', hidden: true, onchange: () => { if (failas.files[0]) ikelti(failas.files[0]); failas.value = ''; } });
  const busena = h('p.pran', { role: 'status', hidden: true });
  const ikeltiMyg = h('button.mygt.pagr', { onclick: () => failas.click() }, 'Įkelti savo IFC');
  const pavyzdMyg = h('button.mygt', { onclick: () => krauti(() => gautiPavyzdi()) }, 'Mūsų pavyzdys'), revitMyg = h('button.mygt', { title: 'Viešas pavyzdys iš bim-whale-ifc-samples, MIT licencija', onclick: () => krauti(p => gautiPavyzdi('viesas-pavyzdys-revit.ifc', 'Viešas Revit pavyzdys', p)) }, 'Revit pavyzdys'), stabdyti = h('button.mygt', { hidden: true, onclick: () => { bandymas++; nutraukti(); baigta(); busena.hidden = true; } }, 'Nutraukti');
  const turinys = h('div', { style: { display: 'contents' } }), pasirinktas = h('div'), rodikliai = h('div.rodikliai'), lentele = h('div'), auksL = h('div'), sudL = h('div'), pakL = h('div'), angosPersp = h('p.pran.blogai', { role: 'status', hidden: true }), paaisk = h('p.pran', { role: 'status', hidden: true });
  skyd.append(h('div.eile', ikeltiMyg, pavyzdMyg, revitMyg, stabdyti, failas), h('p.pilka.maz', 'Failas skaitomas tik tavo įrenginyje ir niekur nesiunčiamas.'), busena, turinys);
  const rezMyg = pasirinkimas([['atpazinta', 'Atpažinta'], ['visas', 'Visas'], ['fasadas', 'Fasadas'], ['patikra', 'Patikrinti']], rezimas, r => { rezimas = r; nuimti(); piesti(); }, 'Vaizdas');
  scena.append(h('div.antscenos', rezMyg)); const patMyg = rezMyg.lastChild;

  async function ikelti(f) {
    if (f.size > 150e6) return klaida('Failas didesnis nei 150 MB. Šiai demonstracijai jis per didelis.');
    krauti(async p => atidaryti(new Uint8Array(await f.arrayBuffer()), f.name, p));
  }
  const klaida = t => { busena.hidden = false; busena.className = 'pran blogai'; busena.textContent = t; };
  const baigta = () => { ikeltiMyg.disabled = pavyzdMyg.disabled = revitMyg.disabled = false; stabdyti.hidden = true; };
  async function krauti(f) {
    const nr = ++bandymas, t0 = performance.now(), eiga = (t, n) => { if (nr === bandymas) busena.textContent = `${t}…${n ? ` elementų: ${skaicius(n)}` : ''}`; };
    busena.hidden = false; busena.className = 'pran'; eiga('Skaitomas pastatas'); ikeltiMyg.disabled = pavyzdMyg.disabled = revitMyg.disabled = true; stabdyti.hidden = false;
    try {
      const naujas = await f(eiga); if (!gyvas || nr !== bandymas) return; naujas.laikas ??= performance.now() - t0;
      M = naujas; par = pradiniaiPar(); bendra.model = M; bendra.par = par; paz = aukst = sud = eile = null; busena.hidden = true; rodyti();
    } catch (e) { if (nr !== bandymas) return; console.warn(e); if (gyvas) klaida('Pastato atidaryti nepavyko. ' + (e.message || '') + (M ? ' Ankstesnis pastatas liko ekrane.' : '')); }
    baigta();
  }
  function rodyti(kamera = true) {
    rez = pritaikyti(M, par); rink = null;
    prm = parametruSkydelis(M, { rodyti: rodytiDali, atrasti: g => M.el.find(e => e.guid === g) });
    const d = M.nam.getSize(new THREE.Vector3()), r = Math.max(d.x, d.z, d.y, 1);
    pagr.scale.setScalar(r * 2.2); P.seseliuPlotas(r * 1.3); P.saule.position.set(r * 0.7, r * 1.6, r * 1.1); P.saule.shadow.normalBias = r * 0.007; 
    if (kamera) kadruoti(P, { x: d.x + r * 0.16, y: d.y, z: d.z + r * 0.16 }); // su vieta fasadų raidėms
    P.valdymas.maxDistance = r * 6;
    patMyg.hidden = !M.sienos.some(abejotina); if (patMyg.hidden && rezimas === 'patikra') { rezimas = 'atpazinta'; rezMyg.nustatyti(rezimas); }
    M.pradzia ??= { k: pritaikyti(M, pradiniaiPar()).kiekiai, isor: M.isor.length, n: M.angos.length }; // kiekiai tokie, kokie buvo faile
    const sl = (vardas, raktas, pj, max) => pj.tarpas < 0.05 ? h('p.pilka.maz', `${vardas}: ${m(kaMatm[raktas])}. Keisti negalima, nes nėra vietos be langų ir durų, kur pastatą būtų galima ištempti.`) : slankiklis(vardas, { min: -Math.max(0, Math.floor(Math.min(pj.tarpas - 0.1, 3) * 10) / 10), max, step: 0.1, value: par[raktas], rodyti: v => m(kaMatm[raktas] + v), onchange: v => { par[raktas] = v; keista(true); } });
    const nes = M.sienos.filter(abejotina).length, perzM = h('div', nes > 0 && !eile && h('button.mygt', { type: 'button', onclick: pradetiEile }, `Peržiūrėti abejotinas sienas (${nes})`));
    const kaMatm = { ilgis: d.x, plotis: d.z, aukstis: d.y };
    pakeisti(turinys, h('h2', { style: { overflowWrap: 'anywhere' } }, M.vardas), rodikliai,
      h('p.pilka.maz', !M.isor.length ? 'Išorinių sienų neatpažinta. Matmenų keisti nepavyks, bet pastatą galima apžiūrėti.' : M.uzdaras ? 'Išorinė siena – ta, kurią pasiekia lauko oras. Jei programa suklydo, paspausk sieną ir pataisyk.' : 'Pastato kontūras neuždaras, todėl remtasi failo savybe „IsExternal“, o kur jos nėra – padėtimi.'),
      angosPersp, paaisk, pasirinktas, perzM, ataskaita(), prm.el,
      M.isor.length > 0 && [h('h3', 'Pastato matmenys'), sl('Ilgis', 'ilgis', M.px, 6), sl('Plotis', 'plotis', M.pz, 6), sl('Aukštis', 'aukstis', M.py, 2),
        slankiklis('Papildomas fasado sluoksnis', { min: 0, max: 30, step: 1, value: 0, rodyti: v => v + ' cm', onchange: v => { par.sluoksnis = v; keista(); } }),
        h('h3', 'Fasadai'), lentele, pakL, auksL, sudL, h('div.eile', h('button.mygt', { onclick: () => brezinys() }, 'Fasadų brėžiniai')),
        h('div.eile', h('button.mygt', { onclick: csv }, 'Atsisiųsti matmenis (CSV)'), h('button.mygt', { onclick: ifc }, 'Atsisiųsti pakeistą IFC'), h('button.mygt', { onclick: () => { atstatytiAngas(M); par = pradiniaiPar(); bendra.par = par; paz = aukst = sud = null; rodyti(); } }, 'Atstatyti matmenis')),
        h('div.eile', h('button.mygt.tekst', { type: 'button', onclick: () => rodytiLapa(vieta, 'Bandymo lapas statybininkui', bandymoLapas) }, 'Bandymo lapas statybininkui'))]);
    keista(); rodytiPasirinkta();
  }
  function keista(ir = false) { if (laukia) return; laukia = true; requestAnimationFrame(() => { laukia = false; if (!gyvas) return; rez = pritaikyti(M, par); piesti(); skaiciuoti(); if (ir) rodytiPasirinkta(); }); }
  // Fasado parametrų skydelyje pasirinkti elementai: jie ryškūs, visa kita – vos matoma
  const nuimti = () => { if (rink) { rink = null; prm?.atzymeti(); } };
  function rodytiDali(elementai, fas) {
    rink = elementai?.length ? new Set(elementai) : null; aukst = sud = paz = null;
    if (fas) { const g = fas._g, c = new THREE.Vector3((g.u0 + g.u1) / 2 * g.nz + g.d * g.nx, (g.v0 + g.v1) / 2, -(g.u0 + g.u1) / 2 * g.nx + g.d * g.nz), d = Math.max(7, g.ilgis * 1.15, g.aukstis * 1.9) * (P.camera.aspect < 1.15 ? 1.35 : 1); P.valdymas.target.copy(c); P.camera.position.copy(c).add(new THREE.Vector3(g.nx, 0, g.nz).multiplyScalar(d)); P.camera.position.y += d * 0.3; P.camera.position.x += g.nz * d * 0.25; P.camera.position.z -= g.nx * d * 0.25; }
    else if (!rink) kadruoti(P, (d => ({ x: d.x + Math.max(d.x, d.z) * 0.16, y: d.y, z: d.z + Math.max(d.x, d.z) * 0.16 }))(M.nam.getSize(new THREE.Vector3())));
    piesti(); skaiciuoti(); rodytiPasirinkta();
  }
  const visi = () => aukst == null && sud == null, tinka = e => aukst != null ? e.aukstas === aukst : !!e.isorine && (e.rusis === 'siena' ? sudetiesRaktas(e.medziagos) === sud : (e.rusis === 'langas' || e.rusis === 'durys') && sudetiesRaktas((e.fasSiena ?? e.siena)?.medziagos) === sud);
  function piesti() { if (!M) return; if (rink) { vaizdas.piesti(M, rez, e => rink.has(e) ? [0xd9a55b, 1] : e.rusis === 'sklypas' || e.rusis === 'kita' ? null : [0xb4bdba, 0.1], null, false); P.atnaujinti(); return; } const st = STILIAI[rezimas](M); vaizdas.piesti(M, rez, visi() ? st : (e, d, i) => tinka(e) ? st(e, d, i) : e.rusis === 'sklypas' || e.rusis === 'kita' ? null : [0xb4bdba, 0.05], paz, rezimas !== 'patikra' && visi()); P.atnaujinti(); }
  // Kas buvo faile ir kiek iš to atpažinta – be pagražinimų
  function ataskaita() {
    const D = M.duom, tk = D.tekste, kiek = (r, f = () => true) => M.angos.filter(o => o.rusis === r && f(o)).length, be = D.beGeometrijos, dal = M.sutapimas, dubl = M.angos.filter(o => o.dubliuota).length, slampos = M.sienos.filter(s => !s.plokscia).length, stogo = M.sienos.filter(s => s.antStogo && !s.isorine).length, vieni = M.angos.filter(o => o.isorine && !o.dubliuota && !o.fasSiena && !o.siena).length, uzd = M.sienos.filter(s => s.isorine && M.uzdaras && s.lauke < 0.8).length;
    const eil = [['Sienos', tk.siena, M.sienos.length + M.sklypoS.length, M.isor.length], ['Stiklo fasadai', tk.stiklas, M.stiklai.length, M.stiklai.filter(s => s.isorine).length], ['Langai', tk.langas, kiek('langas'), kiek('langas', o => o.isorine && !o.dubliuota)], ['Durys', tk.durys, kiek('durys'), kiek('durys', o => o.isorine && !o.dubliuota)]].filter(e => e[1] || e[2]);
    const past = [
      be.siena + be.langas + be.durys + be.stiklas > 0 && `Forma aprašyta, bet iš jos nieko nelieka arba jos nepavyko sukurti: sienų ${be.siena}, langų ${be.langas}, durų ${be.durys}, stiklo fasadų ${be.stiklas}. Jie nerodomi ir neskaičiuojami.`,
      M.sklypoS.length > 0 && `Atskirai stovinčių sklypo sienų (tvorų, atraminių): ${M.sklypoS.length}, ${m2(rez.kiekiai.sklypoSienos.pl)}. Į fasado plotą ir sąmatą jos neįskaičiuotos.`,
      stogo > 0 && `Stogo parapetų ir liukų sienelių: ${stogo}. Į fasado plotą jos neįskaičiuotos.`,
      dal.n > 0 && `Savybė „IsExternal“ nurodyta ${dal.n} ${zodis(dal.n, 'sienai', 'sienoms', 'sienų')}; su tikra padėtimi sutampa ${dal.taip}.${dal.taip < dal.n ? ' Nesutampančios violetinės vaizde „Patikrinti“: dažnai tai vidinis tos pačios sienos sluoksnis arba kaimyno siena.' : ''}`,
      dal.n === 0 && M.sienos.length > 0 && 'Savybės „IsExternal“ faile nėra, sprendžia tik padėtis pastate.',
      dubl > 0 && `Dukart įrašytų angų: ${dubl} (pvz., rėmas ir pats langas). Kiekiuose jos skaičiuojamos vieną kartą.`,
      D.isAngos > 0 && `Langų ir durų be savo formos: ${D.isAngos}. Vietoj jų imta sienos anga.`,
      kiek('langas', o => o.stoge) > 0 && `Stogo langų: ${kiek('langas', o => o.stoge)}. Į fasadą jie neskaičiuojami.`,
      slampos > 0 && `Sudėtingos formos sienų (lenktų, L formos): ${slampos}. Jų plotas matuojamas iš paviršiaus, angų keisti negalima.`,
      uzd > 0 && `Iš dalies uždengtų išorinių sienų: ${uzd}. Skaičiuojama tik matoma jų dalis.`,
      vieni > 0 && `Lauko langų ir durų be sienos: ${vieni}. Jų plotas iš sienų neatimtas.`].filter(Boolean);
    return h('details.atask', h('summary', 'Failo ataskaita'), h('p.pilka.maz', `${D.programa || 'Programa nenurodyta'}, ${D.schema}, ${skaicius(D.dydis / 1e6, 1)} MB, ${skaicius(D.trikampiu)} ${zodis(D.trikampiu, 'trikampis', 'trikampiai', 'trikampių')}, perskaityta per ${skaicius(M.laikas / 1000, 1)} s.`),
      h('table', h('tr', h('th', ''), h('th.sk', 'Faile'), h('th.sk', 'Atpažinta'), h('th.sk', 'Fasade')), eil.map(([a, ...b]) => h('tr', h('td', a), b.map(x => h('td.sk', x))))), h('ul.maz', past.map(x => h('li', x))));
  }
  function skaiciuoti() {
    const k = rez.kiekiai;
    pakeisti(rodikliai, ...[[M.isor.length, zodis(M.isor.length, 'išorinė siena', 'išorinės sienos', 'išorinių sienų')], [k.langai.n, zodis(k.langai.n, 'langas', 'langai', 'langų')], [k.durys.n, EN && k.durys.n === 1 ? 'external door' : zodis(k.durys.n, 'lauko durys', 'lauko durys', 'lauko durų')], [m2(k.fasadasNeto), 'fasado be angų']].map(([a, b]) => h('div', h('b', a), h('span', b))));
    const bl = blogosAngos(M, rez, par); angosPersp.hidden = !bl; angosPersp.textContent = 'Angos užlipa viena ant kitos arba išlenda iš sienos. Sumažink ar pastumk, kad plotai būtų teisingi.';
    const f = Object.entries(k.fasadai).sort();
    pakeisti(lentele, h('table', h('tr', h('th', 'Fasadas'), h('th.sk', 'Visas'), h('th.sk', 'Langai'), h('th.sk', 'Durys'), h('th.sk', 'Be angų')), f.map(([r, q]) => h('tr', h('td', `${r}, ${FAS[r]}`), ...['bruto', 'langai', 'durys', 'neto'].map(x => h('td.sk', skaicius(q[x], 1))))), h('tr', h('td', h('b', 'Iš viso')), ...['bruto', 'langai', 'durys', 'neto'].map(x => h('td.sk', h('b', skaicius(f.reduce((s, [, q]) => s + q[x], 0), 1)))))), h('p.pilka.maz', 'Plotai kvadratiniais metrais.'));
    // Kas pasikeitė, palyginti su atidarytu failu
    const p0 = M.pradzia.k, sk0 = (a, b, f, d) => { const x = b - a; return h('td.sk', Math.abs(x) < d ? '–' : (x > 0 ? '+' : '−') + f(Math.abs(x))); }, vnt = x => skaicius(x), eilP = [['Fasadas be angų', p0.fasadasNeto, k.fasadasNeto, m2, 0.05], ['Išorinės sienos', M.pradzia.isor, M.isor.length, vnt, 0.5], ['Langai', p0.langai.n, k.langai.n, vnt, 0.5], ['Langų plotas', p0.langai.pl, k.langai.pl, m2, 0.05], ['Lauko durys', p0.durys.n, k.durys.n, vnt, 0.5], ['Ilgis', p0.matmenys.ilgis, k.matmenys.ilgis, m, 0.005], ['Plotis', p0.matmenys.plotis, k.matmenys.plotis, m, 0.005], ['Aukštis', p0.matmenys.aukstis, k.matmenys.aukstis, m, 0.005]].filter(([, a, b, , d]) => Math.abs(a - b) >= d);
    pakeisti(pakL, eilP.length > 0 && [h('h3', 'Kas pakeista'), h('table', h('tr', h('th', ''), h('th.sk', 'Faile'), h('th.sk', 'Dabar'), h('th.sk', 'Pokytis')), eilP.map(([v, a, b, f, d]) => h('tr', h('td', v), h('td.sk', f(a)), h('td.sk', h('b', f(b))), sk0(a, b, f, d)))), par.sluoksnis > 0 && h('p.pilka.maz', `Papildomas ${par.sluoksnis} cm sluoksnis į plotus neįskaičiuotas.`)]);
    rodytiSudeti();
    pakeisti(auksL, M.aukstai.length > 1 && [h('h3', 'Aukštai'), h('p.pilka.maz', 'Paspausk aukštą, kad matytum tik jį. Aukštai tokie, kokie įrašyti faile.'), h('div', h('table', h('tr', h('th', 'Aukštas'), h('th.sk', 'Be angų'), h('th.sk', 'Langai'), h('th.sk', 'Durys')), M.aukstai.map(a => { const q = k.aukstai.get(a.id); return h('tr', h('td', h('button.nuor', { type: 'button', 'aria-pressed': aukst === a.id, style: { textAlign: 'left', overflowWrap: 'break-word', fontWeight: aukst === a.id ? 700 : 400 }, onclick: () => rodytiAuksta(aukst === a.id ? null : a.id) }, a.vardas)), h('td.sk', m2(q.neto)), h('td.sk', String(q.langai)), h('td.sk', String(q.durys))); }))), aukst != null && h('button.mygt', { type: 'button', onclick: () => rodytiAuksta(null) }, 'Rodyti visus aukštus')]);
    uzrasai.traverse(o => { o.material?.map?.dispose(); o.material?.dispose(); }); uzrasai.clear();
    const d = k.matmenys, r = Math.max(d.ilgis, d.plotis), t = r * 0.055;
    for (const [q, x, z] of [['A', 0, d.plotis / 2 + r * 0.14], ['B', d.ilgis / 2 + r * 0.14, 0], ['C', 0, -d.plotis / 2 - r * 0.14], ['D', -d.ilgis / 2 - r * 0.14, 0]]) if (k.fasadai[q]) { const e = etikete(q, { dydis: t }); e.material.depthTest = true; e.position.set(x, t * 0.7, z); uzrasai.add(e); }
  }
  function rodytiAuksta(a) { nuimti(); aukst = a; sud = null; paz = null; piesti(); skaiciuoti(); rodytiPasirinkta(); }
  const pranesti2 = t => { paaisk.hidden = !t; paaisk.textContent = t ?? ''; };
  function perziureti(o) { paz = o; rez = pritaikyti(M, par); piesti(); skaiciuoti(); rodytiPasirinkta(); }
  // Abejotinos sienos viena po kitos: pirma tos, kurių sudėtis kaip kitos pusės sienų (čia klaidų daugiausia), tada nesutampančios su failo savybe; abiem atvejais nuo didžiausio ploto
  function pradetiEile() { aukst = sud = null; const pl = s => (s.u1 - s.u0) * (s.v1 - s.v0); eile = { s: M.sienos.filter(abejotina).sort((a, b) => !!b.kitokia - !!a.kitokia || pl(b) - pl(a)), i: 0, matyta: new Set(), pradzia: rez.kiekiai.fasadasNeto }; rezimas = 'patikra'; rezMyg.nustatyti(rezimas); rodyti(false); eiti(0); }
  function eiti(i) {
    const s = eile.s[i]; eile.i = i; eile.matyta.add(s.id); paz = s; const rib = new THREE.Box3(), v = new THREE.Vector3(); for (const p of rez.formos.get(s)) for (let j = 0; j < p.length; j += 3) rib.expandByPoint(v.fromArray(p, j));
    const c = rib.getCenter(new THREE.Vector3()), d = Math.max(7, (s.u1 - s.u0) * 1.25, (s.v1 - s.v0) * 2) * (P.camera.aspect < 1.15 ? 1.35 : 1); P.valdymas.target.copy(c); P.camera.position.copy(c).addScaledVector(s.n, d).addScaledVector(s.u, d * 0.35); P.camera.position.y += d * 0.45; piesti(); rodytiPasirinkta();
  }
  function baigtiEile() { const n = eile.matyta.size, viso = eile.s.length, buvo = eile.pradzia; eile = null; paz = null; rezimas = 'atpazinta'; rezMyg.nustatyti(rezimas); rodyti(); pranesti2(`Peržiūrėta sienų: ${n} iš ${viso}. Fasadas be angų: ${m2(buvo)} → ${m2(rez.kiekiai.fasadasNeto)}.`); }
  const keistiB = () => h('button.mygt', { type: 'button', onclick: () => { pataisytiSiena(M, paz.id, !paz.isorine, par); const p = paz; rodyti(false); paz = p; keista(); rodytiPasirinkta(); } }, paz.isorine ? 'Tai ne išorinė siena' : 'Tai išorinė siena');
  const eilesJuosta = () => eile && h('div', { style: { display: 'grid', gap: '8px', borderBottom: '1px solid var(--linija)', paddingBottom: '10px' } }, h('p', h('b', `Abejotina siena ${eile.i + 1} iš ${eile.s.length}`), h('br'), h('span.pilka.maz', (paz?.kitokia ? (paz.padetis ? 'Tokios pat sudėties sienos beveik visos yra viduje.' : 'Tokios pat sudėties sienos beveik visos yra išorėje.') : 'Faile parašyta viena, o padėtis pastate rodo kita.'), ' ', 'Apžiūrėk ir nuspręsk.')), paz && h('div.eile', keistiB(), h('span.maz', paz.isorine ? 'Dabar: fasade' : 'Dabar: ne fasade')), h('div.eile', h('button.mygt', { type: 'button', disabled: eile.i === 0, onclick: () => eiti(eile.i - 1) }, 'Ankstesnė'), h('button.mygt.pagr', { type: 'button', disabled: eile.i === eile.s.length - 1, onclick: () => eiti(eile.i + 1) }, 'Kita siena'), h('button.mygt.tekst', { type: 'button', onclick: baigtiEile }, 'Baigti peržiūrą')));
  // Pasirinkto elemento skydelis
  function rodytiPasirinkta() {
    pranesti2('');
    if (!paz) { pakeisti(pasirinktas, eilesJuosta(), M?.isor.length ? h('p.pran', 'Paspausk langą, duris ar sieną, kad pamatytum ir pakeistum matmenis.') : null); return; }
    const i = rez.info.get(paz.id), pav = { siena: paz.isorine ? 'Išorinė siena' : 'Vidinė siena', sklypoSiena: 'Sklypo siena', stiklas: 'Stiklo fasadas', kita: 'Kita pastato dalis', sklypas: 'Sklypas', langas: 'Langas', durys: 'Durys', stogas: 'Stogas', perdanga: 'Perdanga' }[paz.rusis];
    const dal = [h('div.eile', { style: { justifyContent: 'space-between' } }, h('h3', pav), h('button.mygt.tekst', { onclick: () => { paz = null; piesti(); rodytiPasirinkta(); } }, 'Atžymėti'))];
    if (paz.vardas) dal.push(h('p.pilka.maz', { style: { overflowWrap: 'anywhere' } }, paz.vardas));
    if ((paz.rusis === 'siena' || paz.rusis === 'sklypoSiena' || paz.rusis === 'stiklas') && i) dal.push(h('table', [i.ilgis != null && ['Ilgis', m(i.ilgis)], ['Aukštis', m(i.aukstis)], i.storis != null && ['Storis', m(i.storis)], ['Plotas be angų', m2(i.neto)], M.uzdaras && ['Matoma iš lauko', skaicius(Math.round(paz.lauke * 100)) + ' %'], paz.savybe != null && ['Failo savybė', paz.savybe ? 'išorinė' : 'vidinė']].filter(Boolean).map(([a, b]) => h('tr', h('td', a), h('td.sk', b)))),
      paz.rusis === 'siena' && paz.medziagos && h('p', h('b', bendrasStoris(paz.medziagos) == null ? 'Medžiagos: ' : 'Sluoksniai: '), sluoksniuTekstas(paz.medziagos)),
      !eile && keistiB(),
      paz.rusis === 'siena' && paz.isorine && paz.taisoma && h('button.mygt', { onclick: () => { const o = pridetiLanga(M, paz, par); if (o) { par.angos.set(o.id, {}); perziureti(o); } else pranesti2('Šioje sienoje vietos naujam langui nėra.'); } }, 'Pridėti langą'));
    else if (i && paz.siena?.taisoma) {
      const s = rez.info.get(paz.siena.id), k = () => { let q = par.angos.get(paz.id); if (!q) par.angos.set(paz.id, q = {}); return q; }, ang = i.pradzia, W = ang.u1 - ang.u0, H = ang.v1 - ang.v0, kitos = M.angos.filter(o => o !== paz && o.rusis === paz.rusis && o.isorine === paz.isorine && o.a && Math.abs((o.a.u1 - o.a.u0) - (paz.a.u1 - paz.a.u0)) < 0.02 && Math.abs((o.a.v1 - o.a.v0) - (paz.a.v1 - paz.a.v0)) < 0.02);
      dal.push(slankiklis('Plotis', { min: 0.4, max: Math.max(W, Math.min(5, s.ilgis - 0.4)), step: 0.05, value: i.w, rodyti: m, onchange: v => { k().w = v; keista(); } }),
        slankiklis('Aukštis', { min: 0.4, max: Math.max(H, Math.min(3, s.aukstis - 0.1)), step: 0.05, value: i.h, rodyti: m, onchange: v => { k().h = v; keista(); } }),
        slankiklis('Pastumti į šoną', { min: -(paz.naujas ? Math.round(s.ilgis / 2) : 2), max: paz.naujas ? Math.round(s.ilgis / 2) : 2, step: 0.05, value: par.angos.get(paz.id)?.du || 0, rodyti: m, onchange: v => { k().du = v; keista(); } }),
        paz.rusis === 'langas' && slankiklis('Pakelti ar nuleisti', { min: -0.8, max: 0.8, step: 0.05, value: par.angos.get(paz.id)?.dv || 0, rodyti: m, onchange: v => { k().dv = v; keista(); } }),
        kitos.length > 0 && h('button.mygt', { onclick: () => { const q = k(); for (const o of kitos) par.angos.set(o.id, { ...(par.angos.get(o.id) || {}), w: q.w, h: q.h }); keista(); } }, `Tokį dydį ir kitoms ${paz.rusis === 'langas' ? 'langams' : 'durims'} (${kitos.length})`.replace('kitoms langams', 'kitiems langams')),
        galimaSalinti(M, paz) && h('button.mygt', { onclick: () => { const L = paz.rusis === 'langas'; pasalintiAnga(M, paz, par); perziureti(null); pranesti2(L ? 'Langas pašalintas, siena užmūryta. Grąžinti galima mygtuku „Atstatyti matmenis“.' : 'Durys pašalintos, siena užmūryta. Grąžinti galima mygtuku „Atstatyti matmenis“.'); } }, paz.rusis === 'langas' ? 'Pašalinti langą' : 'Pašalinti duris'));
    } else if (i?.w) dal.push(h('p.pilka', `Plotis ${m(i.w)}, aukštis ${m(i.h)}. ${paz.siena ? 'Šios sienos forma sudėtinga, todėl angos čia keisti negalima.' : 'Anga nepriskirta sienai, todėl jos keisti negalima.'}`));
    pakeisti(pasirinktas, h('div', { style: { display: 'grid', gap: '8px', padding: '12px', border: '1px solid var(--linija)', borderRadius: '10px' } }, eilesJuosta(), dal));
  }
  // Fasadų brėžiniai su matmenimis ir langų bei durų žiniaraštis
  function brezinys(f = Object.keys(rez.kiekiai.fasadai).sort()[0]) {
    const F = Object.keys(rez.kiekiai.fasadai).sort(), Z = ziniarastis(M, rez), lap = h('div.lapas', { translate: false }), at = M.vardas.replace(/\.ifc(zip)?$/i, '').replace(/[^\p{L}\d_-]+/gu, '-'); let b = null;
    const rodytiF = r => { f = r; b = fasadoBrezinys(M, rez, r, `${versti('Fasadas')} ${r} (${versti(FAS[r])}), ${M.vardas}`); lap.innerHTML = b?.svg ?? ''; lap.scrollLeft = 0; if (!b) lap.append(h('p.pran', 'Šio fasado sienų nupiešti nepavyko.')); svgM.disabled = !b; };
    const svgM = h('button.mygt.pagr', { type: 'button', onclick: () => issaugotiFaila(`${at}-${versti('fasadas')}-${f}.svg`, b.svg, 'image/svg+xml') }, 'Atsisiųsti brėžinį (SVG)');
    const cs = () => { const s = x => String(x.toFixed(2)).replace('.', EN ? '.' : ','), e = [['Ženklas', 'Tipas', 'Plotis, m', 'Aukštis, m', 'Kiekis', ...F.map(q => 'Fasadas ' + q), 'Plotas, m²'].map(x => `"${versti(x)}"`), ...Z.map(z => [z.zenklas, versti(z.rusis === 'langas' ? 'Langas' : 'Durys'), s(z.w), s(z.h), z.n, ...F.map(q => z.fas[q] ?? 0), s(z.w * z.h * z.n)])]; issaugotiFaila(`${at}-${versti('langai-ir-durys')}.csv`, '\ufeff' + e.map(x => x.join(SK)).join('\r\n'), 'text/csv;charset=utf-8'); };
    const dl = h('dialog.tiesa.brez', { 'aria-label': 'Fasadų brėžiniai', onclose: () => dl.remove(), onclick: e => { if (e.target === dl) dl.close(); } }, h('div', h('div.eile', { style: { justifyContent: 'space-between' } }, h('h2', 'Fasadų brėžiniai'), h('button.mygt', { type: 'button', onclick: () => dl.close() }, 'Uždaryti')),
      F.length > 1 && pasirinkimas(F.map(r => [r, `${r}, ${FAS[r]}`]), f, rodytiF, 'Fasadas'), lap, h('p.pilka.maz', 'Matmenys metrais. Kairėje – langų ir durų lygiai, apačioje – apatinio aukšto angos ir visas ilgis, dešinėje – aukštų lygiai.'), h('div.eile', svgM),
      Z.length > 0 && [h('h3', 'Langai ir durys'), h('div.slenka', h('table', h('tr', h('th', 'Ženklas'), h('th.sk', 'Plotis'), h('th.sk', 'Aukštis'), h('th.sk', 'Kiekis'), h('th.sk', 'Fasadai')), Z.slice(0, 60).map(z => h('tr', h('td', h('b', z.zenklas)), h('td.sk', m(z.w)), h('td.sk', m(z.h)), h('td.sk', z.n), h('td.sk', Object.keys(z.fas).sort().join(', ')))))), Z.length > 60 && h('p.pilka.maz', `Rodoma 60 dydžių, o visi (${Z.length}) yra CSV faile.`), h('div.eile', h('button.mygt', { type: 'button', onclick: cs }, 'Atsisiųsti žiniaraštį (CSV)'))]));
    dl.addEventListener('keydown', e => { if (e.key === 'Escape') e.stopPropagation(); }); vieta.append(dl); rodytiF(f); dl.showModal();
  }
  // Išorinių sienų sudėtis: kiek kvadratinių metrų kokios sienos
  const sluoksniuTekstas = q => q.map(([v, s]) => versti(v || 'be pavadinimo') + (s == null ? '' : ` ${skaicius(s * 1000, Number.isInteger(Math.round(s * 1e4) / 10) ? 0 : 1)} mm`)).join(' + ');
  function rodytiSudeti() {
    const S = sienuSudetis(M, rez), yra = S.filter(x => x.sluoksniai), nes = S.reduce((q, x) => q + x.nesutampa, 0), kelti = r => { nuimti(); sud = r; aukst = null; paz = null; piesti(); skaiciuoti(); rodytiPasirinkta(); }; if (sud != null && !S.some(x => x.raktas === sud)) sud = null;
    pakeisti(sudL, yra.length > 0 && [h('h3', 'Išorinių sienų sudėtis'), h('p.pilka.maz', 'Paspausk eilutę, kad matytum tik tas sienas. Sluoksniai surašyti failo tvarka; kuri pusė yra lauke, programa nenustato.'),
      h('div', h('table', h('tr', h('th', { style: { width: '62%' } }, 'Medžiagos'), h('th.sk', 'Storis'), h('th.sk', 'Be angų')), S.slice(0, 12).map(x => h('tr', h('td', h('button.nuor', { type: 'button', 'aria-pressed': sud === x.raktas, style: { textAlign: 'left', overflowWrap: 'anywhere', fontWeight: sud === x.raktas ? 700 : 400 }, onclick: () => kelti(sud === x.raktas ? null : x.raktas) }, x.sluoksniai ? sluoksniuTekstas(x.sluoksniai) : 'Faile neįrašyta')), h('td.sk', x.storis == null ? '–' : skaicius(x.storis * 1000) + ' mm'), h('td.sk', m2(x.plotas)))))),
      S.length > 12 && h('p.pilka.maz', `CSV faile yra ir likusios sudėtys: ${S.length - 12}.`), nes > 0 && h('p.pilka.maz', `Įrašytas storis nesutampa su nupieštu: sienų ${nes} iš ${M.isor.length}.`),
      h('div.eile', sud != null && h('button.mygt', { type: 'button', onclick: () => kelti(null) }, 'Rodyti visas sienas'), h('button.mygt', { type: 'button', onclick: () => sudetiesCsv(S) }, 'Atsisiųsti sudėtį (CSV)'))]);
  }
  function sudetiesCsv(S) {
    const s = (x, d) => String(x.toFixed(d)).replace('.', EN ? '.' : ','), tv = t => `"${String(t || '').replaceAll('"', '""').replace(/^[=+\-@]/, "'$&")}"`, e = [['Siena', 'Sluoksnis', 'Medžiaga', 'Storis, mm', 'Sienų', 'Plotas be angų, m²'].map(x => `"${versti(x)}"`).join(SK)];
    S.forEach((x, i) => (x.sluoksniai ?? [[versti('Faile neįrašyta'), null]]).forEach(([v, st], k) => e.push([`S${i + 1}`, k + 1, tv(versti(v || 'be pavadinimo')), st == null ? '' : s(st * 1000, 1), k ? '' : x.n, k ? '' : s(x.plotas, 2)].join(SK))));
    issaugotiFaila('sienu-sudetis.csv', '\ufeff' + e.join('\r\n'), 'text/csv;charset=utf-8');
  }
  function csv() {
    const s = x => String(x.toFixed(3)).replace('.', EN ? '.' : ','), e = [versti('Tipas;Pavadinimas;Fasadas;Plotis_ilgis_m;Aukstis_m;Plotas_be_angu_m2').replaceAll(';', SK)], tv = t => `"${String(t || '').replaceAll('"', '""').replace(/^[=+\-@]/, "'$&")}"`;
    for (const w of M.isor) { const i = rez.info.get(w.id); e.push([versti('Siena'), tv(w.vardas), w.fasadas, i.ilgis == null ? '' : s(i.ilgis), s(i.aukstis), s(i.neto)].join(SK)); for (const o of w.angos) { if (o.dubliuota) continue; const j = rez.info.get(o.id); e.push([versti(o.rusis === 'langas' ? 'Langas' : 'Durys'), tv(o.vardas), w.fasadas, s(j.w), s(j.h), s(j.w * j.h)].join(SK)); } }
    issaugotiFaila('fasado-matmenys.csv', '\ufeff' + e.join('\r\n'), 'text/csv;charset=utf-8');
  }
  const ifc = () => issaugotiFaila('pakeistas-' + M.vardas.replace(/\.ifc(zip)?$/i, '').replace(/[^\p{L}\d_-]+/gu, '-') + '.ifc', ifcTekstas(M, rez), 'application/x-step');
  // Paspaudimas ant elemento
  const drobe = P.renderer.domElement, sp = new THREE.Raycaster(); let pr = null;
  drobe.addEventListener('pointerdown', e => { pr = [e.clientX, e.clientY]; });
  drobe.addEventListener('pointerup', e => {
    if (!M || !pr || Math.hypot(e.clientX - pr[0], e.clientY - pr[1]) > (e.pointerType === 'mouse' ? 6 : 11)) return;
    sp.setFromCamera(new THREE.Vector2(e.offsetX / drobe.clientWidth * 2 - 1, 1 - e.offsetY / drobe.clientHeight * 2), P.camera);
    let r = vaizdas.rasti(sp) || vaizdas.rasti(sp, true);
    // Pirštu į mažą langą pataikyti sunku: jei pataikyta šalia, imama artimiausia anga aplink
    if (e.pointerType !== 'mouse' && !['langas', 'durys'].includes(r?.rusis)) paieska: for (const R of [6, 11]) for (let i = 0; i < 8; i++) { sp.setFromCamera(new THREE.Vector2((e.offsetX + R * Math.cos(i * Math.PI / 4)) / drobe.clientWidth * 2 - 1, 1 - (e.offsetY + R * Math.sin(i * Math.PI / 4)) / drobe.clientHeight * 2), P.camera); const q = vaizdas.rasti(sp); if (['langas', 'durys'].includes(q?.rusis)) { r = q; break paieska; } }
    pazymeti(!visi() && !(r && tinka(r)) ? null : r);
  });
  function pazymeti(e) { nuimti(); paz = e; piesti(); rodytiPasirinkta(); if (e) pasirinktas.scrollIntoView({ block: 'nearest' }); }
  // Failą galima ir nutempti
  vieta.addEventListener('dragover', e => e.preventDefault());
  vieta.addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) ikelti(f); });
  krauti(() => gautiPavyzdi());
  vieta.testas = { M: () => M, parametrai: () => prm, pazymeti: n => pazymeti(M.angos[n]), P, el: e => pazymeti(e), rez: () => rez, brezinys, rodytiAuksta, rezimas: r => { rezimas = r; rezMyg.nustatyti(r); piesti(); } };
  return () => { gyvas = false; bandymas++; nutraukti(); vaizdas.isvalyti(); P.uzdaryti(); };
}
