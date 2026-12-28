// Skydelis „Parametrai fasado sistemai“: kas rasta faile, iš kurio elemento, kokiu būdu ir ar tuo galima pasitikėti.
import { h, zodis, pakeisti, skaicius, issaugotiFaila } from '../../js/ui.js';
import { t as versti, kalba } from '../../js/kalba.js';
import { parametrai, jsonas, BUDAI, PRIEZASTYS } from '../../js/ifc/parametrai.js';

const EN = kalba === 'en', m = v => v == null ? '–' : skaicius(v, 3), laip = v => v == null ? '–' : skaicius(v, 1).replace(/[.,]0$/, '') + '°';
const KR = EN ? {} : { N: 'Š', NE: 'ŠR', E: 'R', SE: 'PR', S: 'P', SW: 'PV', W: 'V', NW: 'ŠV' };
const ZENKLAS = { high: ['●', 'Patikima', '#2f6f4f'], medium: ['▲', 'Pasitikrink', '#8a5a10'], low: ['○', 'Abejotina', '#9b2f27'] };
const RUSYS = { minor: 'smulki dalis', open: 'be sienų', curved: 'lenktas' };
const blogesnis = v => ['low', 'medium', 'high'].find(k => v.some(x => x?.confidence === k)) ?? null;

export function parametruSkydelis(M, { rodyti, atrasti }) {
  const R = parametrai(M); let pasirinkta = null;
  const zyma = (k, zodziu = false) => { const z = ZENKLAS[k]; return z ? h('span', { style: { color: z[2], whiteSpace: 'nowrap', fontWeight: 600 }, title: versti(z[1]), 'aria-label': versti(z[1]) }, z[0], zodziu && [' ', h('span', z[1])]) : h('span.pilka', '–'); };
  const nera = t => h('p.pilka.maz', t), kodel = p => R.missing.find(x => x.parameter === p)?.reason;
  // Kortelė po lentele: būdas, priežastys, IFC elementai
  const sk = h('td', { colSpan: 9, style: { paddingTop: '0', borderTop: '0' } }), skE = h('tr', sk);
  // Kuriame aukštyje matuota: iš ko paimta fasado plokštuma, kas už ją labiau išsikiša ir koks ilgis kiekviename aukšte
  const matuota = f => { const p = f.plane, L = f.lengths_by_level ?? [], skiriasi = L.some(q => Math.abs(q.length - f.length.value) > 0.01); if (!p) return null;
    return h('div.maz', h('b', 'Kuriame aukštyje matuota'), h('div', `Fasado plokštuma: z nuo ${m(p.z[0])} iki ${m(p.z[1])} m`), p.outermost && p.outermost.offset >= 0.01 && h('div', `Labiau išsikiša dalis z nuo ${m(p.outermost.z[0])} iki ${m(p.outermost.z[1])} m: ${m(p.outermost.offset)} m`),
      skiriasi && [h('div', 'Ilgis 1,2 m virš kiekvieno aukšto grindų:'), L.map(q => h('div', h('span', { translate: 'no' }, q.storey ?? '–'), `: ${m(q.length)} m`))]); };
  function kortele(pav, eil, budas, pr, src, elementai, papildomai) {
    const viso = src.length, r = src.slice(0, 6);
    pakeisti(sk, h('div.pran', { style: { display: 'grid', gap: '6px' } }, h('b', pav), eil && h('span', eil), budas && h('span.maz', h('b', 'Kaip rasta: '), h('span', BUDAI[budas] ?? budas)), papildomai,
      pr.length > 0 && h('div.maz', h('b', 'Ką patikrinti'), h('ul', { style: { margin: '4px 0 0', paddingLeft: '18px' } }, pr.map(p => h('li', PRIEZASTYS[p] ?? p)))),
      h('div.maz', h('b', 'IFC elementai (GlobalId)'), r.map(s => h('div', { style: { overflowWrap: 'anywhere' } }, h('code', { translate: 'no' }, s.global_id ?? '–'), s.name && h('span.pilka', { translate: 'no' }, ' ' + s.name))), viso > 6 && h('p.pilka', `Dar elementų: ${viso - 6}. Visi yra JSON faile.`)),
      elementai && h('button.mygt', { type: 'button', onclick: () => { pasirinkta = null; skE.remove(); zymeti(); rodyti(null); } }, 'Rodyti visą pastatą')));
    if (elementai) rodyti(...elementai);
  }
  const mygtukai = []; const zymeti = () => mygtukai.forEach(([b, o]) => { b.setAttribute('aria-pressed', o === pasirinkta); b.style.fontWeight = o === pasirinkta ? 700 : 400; });
  const nuoroda = (o, tekstas, f) => { const b = h('button.nuor', { type: 'button', style: { textAlign: 'left', minHeight: '32px' }, onclick: () => { if (pasirinkta === o) { pasirinkta = null; skE.remove(); zymeti(); return rodyti(null); } pasirinkta = o; f(); b.closest('tr').after(skE); zymeti(); skE.scrollIntoView({ block: 'nearest' }); } }, tekstas); mygtukai.push([b, o]); return b; };
  const lent = (galvos, eil) => h('table', h('tr', galvos.map((g, i) => h(i ? 'th.sk' : 'th', g))), eil);
  const grupe = (pav, santrauka, k, rasta, ...turinys) => ({ rasta, el: h('details.atask', h('summary', h('span', { style: { display: 'flex', gap: '8px', alignItems: 'baseline', flexWrap: 'wrap', padding: '6px 8px 6px 0', flex: 1 } }, h('span', pav), h('span.pilka.maz', { style: { fontWeight: 400 } }, rasta ? santrauka : 'faile nėra'), h('span', { style: { marginLeft: 'auto' } }, zyma(rasta ? k : null)))), turinys) });

  // Fasadai
  const F = R.facades, did = F.filter(f => f.kind !== 'minor'), kr = f => f.compass == null ? '–' : `${KR[f.compass] ?? f.compass} ${laip(f.azimuth_true_north.value)}`;
  const eilF = f => h('tr', h('td', nuoroda(f, f.id, () => kortele(versti(`Fasadas ${f.id}`), [m(f.length.value), ' × ', m(f.height.value), ' m', f.compass ? ', ' + kr(f) : '', RUSYS[f.kind] && [', ', h('span', RUSYS[f.kind])], !f.rectangular && f.kind !== 'curved' && [', ', h('span', 'ne stačiakampis')]], f.length.method, [...new Set([...f.length.reasons, ...f.height.reasons, ...f.azimuth_true_north.reasons])], f.sources, [f._nar, f.corners ? f : null], matuota(f)))), h('td.sk', m(f.length.value)), h('td.sk', m(f.height.value)), h('td.sk', kr(f)), h('td.sk', zyma(blogesnis([f.length, f.height]))));
  const G = [grupe('Fasadai', `${did.length} ${versti(zodis(did.length, 'fasadas', 'fasadai', 'fasadų'))}`, blogesnis(did.flatMap(f => [f.length, f.height])), did.length > 0,
    did.length ? [h('p.pilka.maz', 'Paspausk fasadą, kad pamatytum jį modelyje. Kryptis – į kurią pusę fasadas žiūri, nuo šiaurės pagal laikrodžio rodyklę.'), lent(['Fasadas', 'Ilgis, m', 'Aukštis, m', 'Kryptis', ''], did.slice(0, 40).map(eilF)), did.length > 40 && nera(`Kitų ${did.length - 40} fasadų dydžiai yra JSON faile.`), F.length > did.length && nera(`Smulkių dalių (siauresnių nei 1 m): ${F.length - did.length}. Jos įrašytos JSON faile.`)] : nera(kodel('facades')))];
  // Pastatas
  const B = R.building, eilB = (pav, v, p) => h('tr', h('td', v.value == null ? pav : nuoroda(v, pav, () => kortele(versti(pav), m(v.value) + ' m', v.method, v.reasons, v.sources.map(g => ({ global_id: g, name: atrasti(g)?.vardas })), null))), h('td.sk', v.value == null ? h('span.pilka', 'nėra') : m(v.value)), h('td.sk', zyma(v.confidence)));
  G.push(grupe('Pastato matmenys', B.total_height.value == null ? '' : [B.overall_length.value, B.overall_width.value, B.total_height.value].map(m).join(' × ') + ' m', blogesnis([B.overall_length, B.overall_width, B.total_height]), B.total_height.value != null,
    lent(['Dydis', 'Reikšmė, m', ''], [eilB('Bendras ilgis', B.overall_length), eilB('Bendras plotis', B.overall_width), eilB('Visas aukštis', B.total_height), eilB('Aukštis virš ±0,00', B.height_above_zero_level)]), B.height_above_zero_level.value == null && nera(kodel('building.height_above_zero_level')), nera('Visas aukštis matuojamas nuo žemiausio iki aukščiausio elemento, taigi ir su rūsiu. Žemės lygio faile dažniausiai nėra.')));
  G.push(grupe('Aukštai', `${R.storeys.length} ${versti(zodis(R.storeys.length, 'aukšto lygis', 'aukštų lygiai', 'aukštų lygių'))}`, R.storeys.length ? 'high' : null, R.storeys.length > 0, R.storeys.length ? lent(['Aukštas', 'Lygis, m', 'Iki kito, m'], R.storeys.map(a => h('tr', h('td', { translate: 'no', style: { overflowWrap: 'anywhere' } }, a.name ?? '–'), h('td.sk', m(a.elevation)), h('td.sk', m(a.height_to_next))))) : nera(kodel('storeys'))));
  // Perdangos
  const S = R.slabs, RIBA = 30, didS = [...S].sort((a, b) => b.area_m2 - a.area_m2).slice(0, RIBA).sort((a, b) => a.top_level_z.value - b.top_level_z.value);
  G.push(grupe('Perdangos', `${S.length} ${versti(zodis(S.length, 'plokštė', 'plokštės', 'plokščių'))}`, blogesnis(S.flatMap(s => [s.length, s.thickness])), S.length > 0, S.length ? [lent(['Viršus, m', 'Ilgis × plotis, m', 'Storis, m', ''], didS.map(s => h('tr', h('td', nuoroda(s, m(s.top_level_z.value), () => kortele(versti(s.role === 'roof' ? 'Stogo plokštė' : 'Perdanga'), [m(s.length.value), ' × ', m(s.width.value), ' × ', m(s.thickness.value), ' m, ', skaicius(s.area_m2, 1), ' m²'], s.thickness.method, [...new Set([...s.length.reasons, ...s.thickness.reasons])], [s, ...(s.part_of ? [s.part_of] : [])], [[s._e], null]))), h('td.sk', skaicius(s.length.value, 2) + ' × ' + skaicius(s.width.value, 2)), h('td.sk', m(s.thickness.value)), h('td.sk', zyma(blogesnis([s.length, s.thickness])))))), S.length > RIBA && nera(`Rodomos ${RIBA} didžiausios. Kitos yra JSON faile: ${S.length - RIBA}.`)] : nera(kodel('slabs'))));
  // Kolonos
  const C = R.columns, pj = c => { const q = c.cross_section; return q.diameter != null ? 'Ø ' + m(q.diameter) : skaicius(q.width, 2) + ' × ' + skaicius(q.depth, 2); };
  G.push(grupe('Kolonos', `${C.length} ${versti(zodis(C.length, 'kolona', 'kolonos', 'kolonų'))}`, blogesnis(C.flatMap(c => [c.x, c.cross_section])), C.length > 0, C.length ? [nera('x ir y – kolonos apačios vidurys failo koordinatėse.'), lent(['x, m', 'y, m', 'Skerspjūvis, m', ''], C.slice(0, RIBA).map(c => h('tr', h('td', nuoroda(c, m(c.x.value), () => kortele(versti('Kolona'), [`x ${m(c.x.value)}, y ${m(c.y.value)}, z ${m(c.base_level_z)}, `, h('span', 'aukštis'), ` ${m(c.height)} m`], c.cross_section.method, [...new Set([...c.x.reasons, ...c.cross_section.reasons])], [c], [[c._e], null]))), h('td.sk', m(c.y.value)), h('td.sk', pj(c)), h('td.sk', zyma(blogesnis([c.x, c.cross_section])))))), C.length > RIBA && nera(`Rodomos pirmos ${RIBA}. Kitos yra JSON faile: ${C.length - RIBA}.`)] : nera(kodel('columns'))));
  // Šiaurė ir vieta
  const T = R.orientation.true_north, L = R.location, sar = v => v.reasons.length > 0 && h('ul.maz', v.reasons.map(p => h('li', PRIEZASTYS[p])));
  G.push(grupe('Šiaurė', T.value == null ? '' : laip(T.value), T.confidence, T.value != null, T.value == null ? [nera(kodel('true_north')), nera('Todėl fasadų kryptis nerodoma, o kampai JSON faile duodami nuo projekto y ašies.')] : [h('p', 'Tikroji šiaurė nuo projekto y ašies pagal laikrodžio rodyklę: ', h('b', skaicius(T.value, 2) + '°')), nera(BUDAI[T.method]), sar(T)]));
  G.push(grupe('Geografinė vieta', L.latitude.value == null ? '' : `${skaicius(L.latitude.value, 5)}°, ${skaicius(L.longitude.value, 5)}°`, L.latitude.confidence, L.latitude.value != null, L.latitude.value == null ? nera(kodel('site.latitude_longitude')) : [h('table', h('tr', h('td', 'Platuma'), h('td.sk', skaicius(L.latitude.value, 6) + '°')), h('tr', h('td', 'Ilguma'), h('td.sk', skaicius(L.longitude.value, 6) + '°')), L.elevation != null && h('tr', h('td', 'Aukštis virš jūros lygio'), h('td.sk', m(L.elevation) + ' m')), h('tr', h('td', 'IfcSite'), h('td.sk', { translate: 'no', style: { overflowWrap: 'anywhere', whiteSpace: 'normal' } }, L.site_global_id ?? '–'))), sar(L.latitude)]));

  const rasta = G.filter(g => g.rasta).length, siusti = () => issaugotiFaila('parametrai-' + M.vardas.replace(/\.(ifc|ifczip|zip)$/i, '').replace(/[^\p{L}\d_-]+/gu, '-') + '.json', JSON.stringify(jsonas(R, versti), null, 2), 'application/json');
  const el = h('section', { style: { display: 'grid', gap: '10px' } }, h('h3', 'Parametrai fasado sistemai'),
    h('p.maz', h('b', `Rasta ${rasta} iš ${G.length}.`), ' ', h('span.pilka', 'Dydžiai tokie, kokie faile: slankiklių pakeitimai čia neįtraukti. Ko faile nėra, tas nespėjama.')), h('p.maz', Object.keys(ZENKLAS).map((k, i) => [i > 0 && '   ', zyma(k, true)])),
    G.map(g => g.el), h('div.eile', h('button.mygt.pagr', { type: 'button', onclick: siusti }, 'Atsisiųsti parametrus (JSON)')));
  return { el, R, json: () => jsonas(R, versti), siusti, atzymeti: () => { if (!pasirinkta) return; pasirinkta = null; skE.remove(); zymeti(); } };
}
