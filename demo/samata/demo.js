// Sąmata iš pastato modelio: kiekiai iš IFC, kainos pavyzdinės ir keičiamos.
import * as THREE from 'three';
import { h, pakeisti, pasirinkimas, skaicius, eurai } from '../../js/ui.js';
import { sukurtiPerziura, med, kunas } from '../../js/scena.js';
import { atidaryti, nutraukti, gautiPavyzdi, pritaikyti, pradiniaiPar, bendra } from '../../js/ifc/modelis.js';
import { pastatoVaizdas, STILIAI } from '../../js/ifc/vaizdas.js';
import { DARBAI, kiekiai, ziniarastis } from './kiekiai.js';
import { t as versti, kalba } from '../../js/kalba.js';
// CSV: lietuviškai – kabliataškis ir kablelis skaičiuose, angliškai – kablelis ir taškas
const EN = kalba === 'en', SK = EN ? ',' : ';', csvEil = e => e.split(';').map(x => versti(x)).join(SK);

const LYGIAI = { paprastas: ['Paprastas', 0.85], vidutinis: ['Vidutinis', 1], geresnis: ['Geresnis', 1.3] }, RAKTAS = 'zpc-samata-kainos', PRIEDAS = 1.1;
const tiksliai = (n, v) => skaicius(n, v === 'vnt.' ? 0 : 1), sp = d => '#' + d.spalva.toString(16).padStart(6, '0');

export default function (vieta) {
  const scena = h('div.scena'), skyd = h('div.skyd'); vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [12, 8, 16], taikinys: [0, 2.5, 0], fonas: 0xe6e9e4, max: 400, min: 1, ramus: true }); P.camera.far = 1500; P.saule.shadow.mapSize.set(2048, 2048);
  const pagr = kunas(new THREE.CircleGeometry(1, 64), med(0xd2d5c9), [0, -0.03, 0], [-Math.PI / 2, 0, 0]); pagr.castShadow = false; P.scene.add(pagr);
  const vaizdas = pastatoVaizdas(P.scene); let M, rez, K, K0, gyvas = true, bandymas = 0, lygis = 'vidutinis', pvm = true, akt = null, savoNr = 1;
  // Įrašytos kainos lieka šiame įrenginyje, kiekiai – ne, nes jie priklauso konkrečiam pastatui
  let kainos = {}, savos = [], kiek2 = {}; const be = new Set();
  try { const s = JSON.parse(localStorage.getItem(RAKTAS)); if (s) { for (const d of DARBAI) if (Number.isFinite(s.kainos?.[d.id]?.med) && Number.isFinite(s.kainos[d.id].darb)) kainos[d.id] = s.kainos[d.id]; savos = (s.savos || []).filter(x => typeof x.vardas === 'string' && Number.isFinite(x.med) && Number.isFinite(x.darb) && Number.isFinite(x.kiek)).map(x => ({ ...x, id: 'savo' + savoNr++ })); } } catch { /* saugykla neprieinama */ }
  const saugoti = () => { try { Object.keys(kainos).length || savos.length ? localStorage.setItem(RAKTAS, JSON.stringify({ kainos, savos })) : localStorage.removeItem(RAKTAS); } catch { /* privatus langas */ } atst.hidden = !Object.keys(kainos).length; };

  const busena = h('p.pran', { role: 'status', hidden: true }), turinys = h('div', { style: { display: 'contents' } });
  const failas = h('input', { type: 'file', accept: '.ifc,.ifczip', hidden: true, onchange: () => { if (failas.files[0]) ikelti(failas.files[0]); failas.value = ''; } });
  const kainuF = h('input', { type: 'file', accept: '.csv,text/csv', hidden: true, onchange: async () => { const f = kainuF.files[0]; kainuF.value = ''; if (f) ikeltiKainas(await f.text()); } });
  const krMyg = [h('button.mygt', { onclick: () => failas.click() }, 'Įkelti IFC'), h('button.mygt', { onclick: () => krauti(p => gautiPavyzdi(undefined, undefined, p)) }, 'Mūsų pavyzdys'), h('button.mygt', { title: 'Viešas pavyzdys iš bim-whale-ifc-samples, MIT licencija', onclick: () => krauti(p => gautiPavyzdi('viesas-pavyzdys-revit.ifc', 'Viešas Revit pavyzdys', p)) }, 'Revit pavyzdys')], stab = h('button.mygt', { hidden: true, onclick: () => { bandymas++; nutraukti(); baigta(); busena.hidden = true; } }, 'Nutraukti');
  const atst = h('button.mygt', { hidden: !Object.keys(kainos).length, onclick: () => { kainos = {}; saugoti(); lentele(); } }, 'Grąžinti pavyzdines kainas');
  skyd.append(busena, turinys);
  const baigta = () => { krMyg.forEach(m => { m.disabled = false; }); stab.hidden = true; };
  const ikelti = f => { if (f.size > 150e6) { busena.hidden = false; busena.className = 'pran blogai'; busena.textContent = 'Failas didesnis nei 150 MB. Šiai demonstracijai jis per didelis.'; return; } krauti(async p => atidaryti(new Uint8Array(await f.arrayBuffer()), f.name, p)); };

  async function krauti(f) {
    const nr = ++bandymas; busena.hidden = false; busena.className = 'pran'; busena.textContent = 'Skaitomas pastatas…'; krMyg.forEach(m => { m.disabled = true; }); stab.hidden = false;
    try { const n = await f((t, x) => { if (nr === bandymas) busena.textContent = `${t}…${x ? ` ${skaicius(x)} elementų` : ''}`; }); if (!gyvas || nr !== bandymas) return; M = n; if (bendra.model !== M) { bendra.model = M; bendra.par = pradiniaiPar(); } busena.hidden = true; }
    catch (e) { if (nr !== bandymas) return; console.warn(e); if (gyvas) { busena.className = 'pran blogai'; busena.textContent = 'Pastato atidaryti nepavyko. ' + (e.message || ''); if (!M) pakeisti(turinys, h('div.eile', krMyg, stab)); } baigta(); return; }
    baigta(); kiek2 = {}; akt = null; skaitytiKiekius(); for (const x of savos) if (x.pastatas !== M.vardas) { x.kiek = 0; x.pastatas = M.vardas; } // kito pastato kiekiai čia netinka
    const d = M.nam.getSize(new THREE.Vector3()), r = Math.max(d.x, d.y, d.z), k = P.camera.aspect < 1.15 ? 1.7 : 1.25; pagr.scale.setScalar(r * 2.2); P.seseliuPlotas(r * 1.3); P.saule.position.set(r * 0.7, r * 1.6, r * 1.1); P.saule.shadow.normalBias = r * 0.007; P.camera.position.set(r * 0.72 * k, r * 0.6 * k, r * 0.98 * k); P.valdymas.target.set(0, d.y * 0.32, 0); P.valdymas.maxDistance = r * 6;
    piesti(); rodyti();
  }
  const keista = () => { const p = bendra.par; return !!(p.ilgis || p.plotis || p.aukstis || p.angos.size); };
  function skaitytiKiekius() { rez = pritaikyti(M, bendra.par); K = kiekiai(M, rez); K0 = keista() ? kiekiai(M, pritaikyti(M, pradiniaiPar())) : null; }

  // Eilutės: iš modelio ir pridėtos ranka
  const suPriedu = x => Math.round(x * LYGIAI[lygis][1] * PRIEDAS * 10) / 10; // atskiros rezervo eilutės nėra: rinkos kaina iškart +10 %
  const kaina = d => d.savo ?? kainos[d.id] ?? { med: suPriedu(d.med), darb: suPriedu(d.darb) };
  const eilute = (d, k) => { const q = d.savo ? d.savo.kiek : k ? k[d.id].kiek : kiek2[d.id] ?? K[d.id].kiek, p = kaina(d); return { d, kiek: q, med: p.med, darb: p.darb, vieneto: p.med + p.darb, suma: q * (p.med + p.darb) }; };
  const eil = k => [...DARBAI.filter(d => (k ?? K)[d.id].kiek > 0.01 || kiek2[d.id] > 0).map(d => eilute(d, k)), ...savos.map(s => eilute({ ...s, savo: s, gr: 'Papildomi darbai', spalva: 0x6b7f8f }))];
  const suma = e => { const s = e.filter(x => !be.has(x.d.id)).reduce((a, x) => a + x.suma, 0), mok = pvm ? s * 0.21 : 0; return { s, mok, viso: s + mok }; };

  function piesti() { // aktyvus darbas nuspalvinamas pastate
    const d = DARBAI.find(q => q.id === akt), vis = STILIAI.visas(M);
    vaizdas.piesti(M, rez, d ? (e, dl, i) => d.el(e, M) ? [d.spalva, 1] : e.rusis === 'kita' || e.rusis === 'sklypas' ? null : [vis(e, dl, i)[0], 0.12] : vis, null, !d || akt === 'fasadas'); P.atnaujinti();
  }
  const sumos = h('div', { 'aria-live': 'polite' }), lent = h('div');
  function skaiciuoti() {
    const e = eil(), q = suma(e), grindys = K.grindys.kiek, did = Math.max(1, ...e.map(x => x.suma)), pok = K0 && !Object.keys(kiek2).length ? q.viso - suma(eil(K0)).viso : 0;
    pakeisti(sumos, h('div.rodikliai', h('div', h('b', { style: { fontSize: '34px' } }, eurai(q.viso)), h('span', `pavyzdinė suma ${pvm ? 'su PVM' : 'be PVM'}`)), grindys > 5 && h('div', h('b', eurai(q.viso / grindys)), h('span', 'vienam m² grindų'))),
      h('p.pilka.maz', { style: { marginTop: '6px' } }, `${pvm ? `Darbai ${eurai(q.s)}, PVM ${eurai(q.mok)}. ` : ''}Kainos jau su +10 % prie rinkos kainos.`),
      Math.abs(pok) >= 1 && h('p.pran', { style: { marginTop: '10px' } }, `Dėl tavo pakeistų matmenų suma ${pok > 0 ? 'padidėjo' : 'sumažėjo'} ${eurai(Math.abs(pok))}.`));
    for (const x of e) { const el = lent.querySelector(`[data-suma="${x.d.id}"]`); if (!el) continue; const ne = be.has(x.d.id); el.textContent = eurai(ne ? 0 : x.suma); lent.querySelector(`[data-jst="${x.d.id}"]`).style.width = (ne ? 0 : Math.max(2, x.suma / did * 100)) + '%'; lent.querySelector(`[data-kiek="${x.d.id}"]`).textContent = `${tiksliai(x.kiek, x.d.vnt)} ${x.d.vnt} ×`; }
  }
  const skLaukas = (vardas, v, f, vnt, ats = {}) => { const i = h('input', { type: 'number', inputMode: 'decimal', min: 0, step: 'any', value: +v.toFixed(2), 'aria-label': vardas, oninput: () => { const n = parseFloat(i.value); f(Number.isFinite(n) ? Math.min(1e7, Math.max(0, n)) : 0); skaiciuoti(); }, ...ats }); return h('label.skl', h('span', vardas), h('span', i, vnt)); };
  function lentele() {
    const visos = eil(), grupes = [...new Set(visos.map(x => x.d.gr))];
    pakeisti(lent, grupes.map(g => h('section', { style: { marginBottom: '14px' } }, h('h3', g), visos.filter(x => x.d.gr === g).map(x => {
      const { d } = x, id = d.id, atv = akt === id, ch = h('input', { type: 'checkbox', checked: !be.has(id), 'aria-label': 'Įtraukti: ' + d.vardas, onchange: () => { be[ch.checked ? 'delete' : 'add'](id); skaiciuoti(); } });
      const irasyti = p => { if (d.savo) Object.assign(d.savo, p); else kainos[id] = { ...kaina(d), ...p }; saugoti(); };
      const vnt = h('input', { type: 'number', inputMode: 'decimal', min: 0, step: 'any', value: +x.vieneto.toFixed(2), 'aria-label': `${d.vardas}: kaina už ${d.vnt}`, oninput: () => { const n = Math.min(1e7, Math.max(0, parseFloat(vnt.value) || 0)), p = d.savo ?? kaina(d), v = p.med + p.darb, m = v ? p.med / v : 0.5; irasyti({ med: +(n * m).toFixed(4), darb: +(n - +(n * m).toFixed(4)).toFixed(4) }); skaiciuoti(); }, onchange: () => { if (atv) lentele(); } });
      return h('div.sam', ch, h('button.vardas', { 'aria-expanded': atv, onclick: () => { akt = atv ? null : id; piesti(); lentele(); lent.querySelector('.vardas[aria-expanded=true]')?.focus({ preventScroll: true }); } }, d.vardas), h('b.sk', { 'data-suma': id }), h('span'),
        h('span.eile.maz.pilka', { style: { gap: '6px' } }, h('span', { 'data-kiek': id }), vnt, '€'), h('i.jst', h('i', { 'data-jst': id, style: { background: sp(d) } })),
        atv && h('div.det',
          !d.savo && [K[id].is.length > 0 && h('table', K[id].is.map(([a, b]) => h('tr', h('td', a), h('td.sk', b)))), K[id].past && h('p.maz.pilka', K[id].past)],
          h('div.trys', skLaukas('Kiekis', x.kiek, v => { if (d.savo) { d.savo.kiek = v; saugoti(); } else { kiek2[id] = v; lent.querySelector('[data-grk]').hidden = false; } }, d.vnt), skLaukas('Medžiaga', x.med, v => { irasyti({ med: v }); vnt.value = +(eilute(d).vieneto).toFixed(2); }, '€'), skLaukas('Darbas', x.darb, v => { irasyti({ darb: v }); vnt.value = +(eilute(d).vieneto).toFixed(2); }, '€')),
          h('div.eile', !d.savo && h('button.mygt', { hidden: kiek2[id] == null, 'data-grk': id, onclick: () => { delete kiek2[id]; lentele(); } }, 'Grąžinti kiekį iš modelio'), d.savo && h('button.mygt', { onclick: () => { savos = savos.filter(s => s !== d.savo); akt = null; saugoti(); lentele(); } }, 'Pašalinti eilutę'))));
    }))));
    skaiciuoti();
  }
  function prideti() {
    const v = h('input', { type: 'text', maxLength: 80, required: true, 'aria-label': 'Darbo pavadinimas', placeholder: 'Darbo pavadinimas' }), u = h('select', { 'aria-label': 'Vienetas' }, ['m²', 'm', 'vnt.', 'val.'].map(x => h('option', { value: x }, x)));
    const f = h('form.eile', { onsubmit: e => { e.preventDefault(); if (!v.value.trim()) return; const n = { id: 'savo' + savoNr++, vardas: v.value.trim(), vnt: u.value, kiek: 1, med: 0, darb: 0, pastatas: M.vardas }; savos.push(n); akt = n.id; saugoti(); piesti(); lentele(); f.reset(); lent.querySelector('.det input')?.focus(); } }, v, u, h('button.mygt', { type: 'submit' }, 'Pridėti darbą')); v.style.flex = '1 1 170px'; u.style.width = '90px'; return f;
  }
  function rodyti() {
    const pv = h('input', { type: 'checkbox', checked: pvm, onchange: () => { pvm = pv.checked; skaiciuoti(); } });
    pakeisti(turinys, h('div', h('h2', { style: { overflowWrap: 'anywhere' } }, M.vardas), h('p.pilka.maz', keista() ? 'Naudojami tavo IFC skaitytuve pakeisti matmenys.' : 'Kiekiai suskaičiuoti iš pastato failo.')), sumos,
      !M.isor.length && h('p.pran.blogai', 'Išorinių sienų neatpažinta, todėl fasado darbų nėra. Jas galima pažymėti IFC skaitytuve.'),
      h('div', h('h3', { style: { marginBottom: '8px' } }, 'Kainų lygis'), pasirinkimas(Object.entries(LYGIAI).map(([k, v]) => [k, v[0]]), lygis, v => { lygis = v; lentele(); }, 'Kainų lygis')),
      h('p.pilka.maz', 'Paspausk darbą: pastate matysi, kas skaičiuojama, o čia – iš ko kiekis ir kaina.'), lent, prideti(), h('label.zyma', pv, 'Pridėti 21 % PVM'),
      h('div.eile', h('button.mygt.pagr', { onclick: csv }, 'Atsisiųsti sąmatą (CSV)'), h('button.mygt', { onclick: csvKiekiai }, 'Kiekių žiniaraštis (CSV)')),
      h('div.eile', h('button.mygt', { onclick: () => kainuF.click() }, 'Įkelti kainas iš CSV'), atst, kainuF),
      h('p.pilka.maz', 'Visos kainos išgalvotos kaip pavyzdys ir jau su +10 % prie rinkos kainos, todėl atskiros rezervo eilutės nėra. Tavo įrašyta kaina skaičiuojama tokia, kokią įrašei, ir lieka šiame įrenginyje. Atsisiųstą sąmatą gali pataisyti skaičiuoklėje ir įkelti atgal.'),
      h('h3', 'Kitas pastatas'), h('div.eile', krMyg, stab, failas));
    lentele();
  }
  // CSV: kablelis dešimtainėms, kabliataškis tarp stulpelių – taip failą teisingai atidaro lietuviška skaičiuoklė
  const n = (x, d = 2) => x == null ? '' : x.toFixed(d).replace('.', EN ? '.' : ','), tv = t => `"${String(t ?? '').replaceAll('"', '""').replace(/^[=+\-@]/, "'$&")}"`;
  const siusti = (vardas, eilutes) => { const u = URL.createObjectURL(new Blob(['\ufeff' + eilutes.filter(x => x !== false).join('\r\n')], { type: 'text/csv;charset=utf-8' })); h('a', { href: u, download: vardas }).click(); setTimeout(() => URL.revokeObjectURL(u), 2000); };
  function csv() {
    const e = eil().filter(x => !be.has(x.d.id)), q = suma(e);
    siusti('pavyzdine-samata.csv', [versti('PAVYZDINĖ SĄMATA – kainos pavyzdinės, ne pasiūlymas').replaceAll(EN ? ',' : '\0', ''), versti('Pastatas') + SK + tv(versti(M.vardas)), '', csvEil('Kodas;Grupė;Darbo pavadinimas;Vnt.;Kiekis;Medžiaga EUR;Darbas EUR;Vieneto kaina EUR;Suma EUR;Kiekis iš modelio;Iš ko suskaičiuota'),
      ...e.map(x => [x.d.id, versti(x.d.gr), tv(versti(x.d.vardas)), versti(x.d.vnt), n(x.kiek), n(x.med), n(x.darb), n(x.vieneto), n(x.suma), x.d.savo ? '' : n(K[x.d.id].kiek), tv(x.d.savo ? versti('įrašyta ranka') : K[x.d.id].is.map(i => i.map(z => versti(String(z))).join(' ')).join('; '))].join(SK)),
      '', csvEil(`;;Darbai iš viso;;;;;;${n(q.s)}`), pvm && csvEil(`;;PVM 21 %;;;;;;${n(q.mok)}`), csvEil(`;;Iš viso;;;;;;${n(q.viso)}`), csvEil(';;Pavyzdinės kainos jau su +10 % prie rinkos kainos;;;;;;')]);
  }
  const csvKiekiai = () => siusti('kiekiu-ziniarastis.csv', [csvEil('Tipas;Pavadinimas;GlobalId;Fasadas;Ilgis ar plotis m;Aukštis m;Plotas be angų m²'), ...ziniarastis(M, rez).map(([t, v, g, f, a, b, c]) => [versti(t), tv(v), tv(g), f, n(a, 3), n(b, 3), n(c, 3)].join(SK))]);
  function ikeltiKainas(t) {
    const skir = /^(Kodas|Code|"?Kodas"?),/m.test(t) ? ',' : ';'; const eile = t.replace(/^\ufeff/, '').split(/\r?\n/).map(l => { const r = []; let c = '', k = false; for (let i = 0; i < l.length; i++) { const z = l[i]; if (z === '"') { if (k && l[i + 1] === '"') { c += '"'; i++; } else k = !k; } else if (z === skir && !k) { r.push(c); c = ''; } else c += z; } r.push(c); return r; });
    const gi = eile.findIndex(r => r[0] === 'Kodas' || r[0] === 'Code'), g = eile[gi] ?? [], st = v => Math.max(g.indexOf(v), g.indexOf({ 'Medžiaga EUR': 'Material EUR', 'Darbas EUR': 'Labour EUR' }[v])), sk = x => { const q = String(x ?? '').replace(/\s/g, ''); return parseFloat(q.includes('.') ? q.replaceAll(',', '') : q.replace(',', '.')); }; let kiek = 0;
    if (gi >= 0 && st('Medžiaga EUR') > 0 && st('Darbas EUR') > 0) for (const r of eile.slice(gi + 1)) { const m = sk(r[st('Medžiaga EUR')]), d = sk(r[st('Darbas EUR')]), s = savos.find(x => x.id === r[0]); if (!(m >= 0 && d >= 0)) continue; if (s) { s.med = m; s.darb = d; kiek++; } else if (DARBAI.some(x => x.id === r[0])) { kainos[r[0]] = { med: m, darb: d }; kiek++; } }
    busena.hidden = false; busena.className = 'pran' + (kiek ? '' : ' blogai'); busena.textContent = kiek ? `Kainos įkeltos: ${kiek}.` : 'Kainų nerasta. Įkelk iš čia atsisiųstą ir pataisytą sąmatos CSV failą.'; saugoti(); lentele(); busena.scrollIntoView({ block: 'nearest' });
  }
  vieta.addEventListener('dragover', e => e.preventDefault()); vieta.addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) /\.csv$/i.test(f.name) ? f.text().then(ikeltiKainas) : ikelti(f); });
  krauti(p => bendra.model ? Promise.resolve(bendra.model) : gautiPavyzdi(undefined, undefined, p));
  vieta.testas = { M: () => M, K: () => K, eil: () => eil(), suma: () => suma(eil()), P };
  return () => { gyvas = false; bandymas++; nutraukti(); vaizdas.isvalyti(); P.uzdaryti(); };
}
