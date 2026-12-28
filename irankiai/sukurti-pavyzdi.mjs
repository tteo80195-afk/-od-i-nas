// Sugeneruoja pavyzdinį dviejų aukštų namo IFC4 failą (matmenys milimetrais, namas išgalvotas).
// Paleidimas: node irankiai/sukurti-pavyzdi.mjs > demo/ifc-skaitytuvas/pavyzdys.ifc
const eil = []; let n = 0, gid = 0;
// Lietuviškos raidės IFC faile rašomos \\X2\\…\\X0\\
const kod = t => t.replace(/[^\x20-\x7e]+/g, x => '\\X2\\' + [...x].map(c => c.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')).join('') + '\\X0\\');
const e = t => { eil.push(`#${++n}=${kod(t)};`); return '#' + n; };
const G = () => "'" + ('0ZodziunoPavyzdys' + (++gid).toString(36).toUpperCase().padStart(5, '0')).slice(0, 22) + "'";
const f = x => Number.isInteger(x) ? x + '.' : String(x);
const T = (...p) => e(`IFCCARTESIANPOINT((${p.map(f).join(',')}))`), K = (...p) => e(`IFCDIRECTION((${p.map(f).join(',')}))`);
const ZZ = K(0, 0, 1), XX = K(1, 0, 0), YY = K(0, 1, 0), O2 = e(`IFCAXIS2PLACEMENT2D(${T(0, 0)},$)`);
const A3 = (p, z = ZZ, x = XX) => e(`IFCAXIS2PLACEMENT3D(${T(...p)},${z},${x})`);
const LP = (tevas, p, z, x) => e(`IFCLOCALPLACEMENT(${tevas},${A3(p, z, x)})`);
const org = e("IFCORGANIZATION($,'Pavyzdys',$,$,$)"), zm = e("IFCPERSON($,'Pavyzdys',$,$,$,$,$,$)"), po = e(`IFCPERSONANDORGANIZATION(${zm},${org},$)`), ap = e(`IFCAPPLICATION(${org},'1','Zodziuno prekybos centras','ZPC')`), OH = e(`IFCOWNERHISTORY(${po},${ap},$,.ADDED.,$,$,$,1767225600)`);
const kont = e(`IFCGEOMETRICREPRESENTATIONCONTEXT($,'Model',3,1.E-05,${A3([0, 0, 0])},$)`);
const vnt = e(`IFCUNITASSIGNMENT((${e('IFCSIUNIT(*,.LENGTHUNIT.,.MILLI.,.METRE.)')},${e('IFCSIUNIT(*,.AREAUNIT.,$,.SQUARE_METRE.)')},${e('IFCSIUNIT(*,.VOLUMEUNIT.,$,.CUBIC_METRE.)')},${e('IFCSIUNIT(*,.PLANEANGLEUNIT.,$,.RADIAN.)')}))`);
const proj = e(`IFCPROJECT(${G()},${OH},'Pavyzdinis namas',$,$,$,$,(${kont}),${vnt})`);
const lpS = LP('$', [0, 0, 0]), sklypas = e(`IFCSITE(${G()},${OH},'Sklypas',$,$,${lpS},$,$,.ELEMENT.,$,$,$,$,$)`), lpP = LP(lpS, [0, 0, 0]), past = e(`IFCBUILDING(${G()},${OH},'Pavyzdinis namas',$,$,${lpP},$,$,.ELEMENT.,$,$,$)`);
const jung = (t, v) => e(`IFCRELAGGREGATES(${G()},${OH},$,$,${t},(${v.join(',')}))`);
jung(proj, [sklypas]); jung(sklypas, [past]);
const L = 12000, P = 8000, S = 400, H = 3000;
const aukstai = [0, 1].map(i => { const lp = LP(lpP, [0, 0, i * H]); return { lp, z: i * H, id: e(`IFCBUILDINGSTOREY(${G()},${OH},'${i + 1} aukštas',$,$,${lp},$,$,.ELEMENT.,${f(i * H)})`), el: [] }; });
jung(past, aukstai.map(a => a.id));
const kunai = (...k) => e(`IFCPRODUCTDEFINITIONSHAPE($,$,(${e(`IFCSHAPEREPRESENTATION(${kont},'Body','SweptSolid',(${k.join(',')}))`)}))`);
const dezute = (cx, cy, w, g, h, z = 0) => e(`IFCEXTRUDEDAREASOLID(${e(`IFCRECTANGLEPROFILEDEF(.AREA.,$,${e(`IFCAXIS2PLACEMENT2D(${T(cx, cy)},$)`)},${f(w)},${f(g)})`)},${A3([0, 0, z])},${ZZ},${f(h)})`);
const kontur = (tsk, pl, gylis) => { const p = tsk.map(t => T(...t)); return e(`IFCEXTRUDEDAREASOLID(${e(`IFCARBITRARYCLOSEDPROFILEDEF(.AREA.,$,${e(`IFCPOLYLINE((${[...p, p[0]].join(',')}))`)})`)},${pl},${ZZ},${f(gylis)})`); };
const sienos = { true: [], false: [] };
const savybe = (id, isor) => { sienos[isor].push(id); return e(`IFCRELDEFINESBYPROPERTIES(${G()},${OH},$,$,(${id}),${e(`IFCPROPERTYSET(${G()},${OH},'Pset_WallCommon',$,(${e(`IFCPROPERTYSINGLEVALUE('IsExternal',$,IFCBOOLEAN(.${isor ? 'T' : 'F'}.),$)`)}))`)})`); };
function anga(a, siena, lpSiena, st, [tipas, x, sl, w, h]) {
  const lp = LP(lpSiena, [x, 0, sl]), op = e(`IFCOPENINGELEMENT(${G()},${OH},'Anga',$,$,${lp},${kunai(dezute(w / 2, 0, w, st + 200, h))},$,.OPENING.)`);
  e(`IFCRELVOIDSELEMENT(${G()},${OH},$,$,${siena},${op})`);
  const pl = A3([w / 2, 60, h / 2], YY, XX), remas = e(`IFCEXTRUDEDAREASOLID(${e(`IFCRECTANGLEHOLLOWPROFILEDEF(.AREA.,$,${O2},${f(w)},${f(h)},${tipas === 'durys' ? '110.' : '80.'},$,$)`)},${A3([w / 2, -40, h / 2], YY, XX)},${ZZ},90.)`);
  const vid = e(`IFCEXTRUDEDAREASOLID(${e(`IFCRECTANGLEPROFILEDEF(.AREA.,$,${O2},${f(w - 160)},${f(h - 160)})`)},${A3([w / 2, -10, h / 2], YY, XX)},${ZZ},30.)`);
  const lp2 = LP(lp, [0, 0, 0]), id = tipas === 'langas' ? e(`IFCWINDOW(${G()},${OH},'Langas ${w}x${h}',$,$,${lp2},${kunai(remas, vid)},$,${f(h)},${f(w)},.WINDOW.,.NOTDEFINED.,$)`) : e(`IFCDOOR(${G()},${OH},'Durys ${w}x${h}',$,$,${lp2},${kunai(remas, vid)},$,${f(h)},${f(w)},.DOOR.,.NOTDEFINED.,$)`);
  e(`IFCRELFILLSELEMENT(${G()},${OH},$,$,${op},${id})`); a.el.push(id);
}
function siena(a, vardas, x, y, kryptis, ilgis, st, isor, angos = [], h = H, z = 0) {
  const lp = LP(a.lp, [x, y, z], ZZ, kryptis), id = e(`IFCWALL(${G()},${OH},'${vardas}',$,$,${lp},${kunai(dezute(ilgis / 2, 0, ilgis, st, h))},$,.STANDARD.)`);
  a.el.push(id); savybe(id, isor); angos.forEach(o => anga(a, id, lp, st, o)); return id;
}
const plokste = (a, vardas, tipas, z, st) => a.el.push(e(`IFCSLAB(${G()},${OH},'${vardas}',$,$,${LP(a.lp, [0, 0, z])},${kunai(dezute(L / 2, P / 2, L - 2 * S, P - 2 * S, st))},$,.${tipas}.)`));
const l = (x, w = 1200, h = 1400, sl = 900) => ['langas', x, sl, w, h];
aukstai.forEach((a, i) => {
  plokste(a, i ? 'Perdanga' : 'Pamatine plokste', i ? 'FLOOR' : 'BASESLAB', i ? -250 : 0, i ? 250 : 200);
  siena(a, 'Išorinė siena, priekis', 0, S / 2, XX, L, S, true, i ? [l(1300), l(3900), l(6900), l(9500)] : [l(1300, 1800), ['durys', 5450, 200, 1100, 2200], l(8900, 1800)]);
  siena(a, 'Išorinė siena, galas', 0, P - S / 2, XX, L, S, true, i ? [l(1300), l(5400), l(9500)] : [['durys', 1500, 200, 2600, 2200], l(5400), l(9500)]);
  siena(a, 'Išorinė siena, dešinė', L - S / 2, S, YY, P - 2 * S, S, true, [l(1200), l(4800)]);
  siena(a, 'Išorinė siena, kairė', S / 2, S, YY, P - 2 * S, S, true, i ? [l(3000)] : []);
  const v = i ? 0 : 200;
  siena(a, 'Vidinė siena', S, 4400, XX, L - 2 * S, 150, false, [['durys', 4900, 0, 900, 2100]], H - 250 - v, v);
  siena(a, 'Vidinė siena', 7400, S, YY, 4400 - S - 75, 150, false, [['durys', 1500, 0, 900, 2100]], H - 250 - v, v);
});
const v = aukstai[1];
plokste(v, 'Pastogės perdanga', 'FLOOR', H - 250, 250);
for (const [vardas, x] of [['Išorinė siena, skydas kairėje', 0], ['Išorinė siena, skydas dešinėje', L - S]]) {
  const id = e(`IFCWALL(${G()},${OH},'${vardas}',$,$,${LP(v.lp, [0, 0, H])},${kunai(kontur([[0, 0], [P, 0], [P / 2, 2600]], A3([x, 0, 0], XX, YY), S))},$,.STANDARD.)`); v.el.push(id); savybe(id, true);
}
v.el.push(e(`IFCROOF(${G()},${OH},'Dvislaitis stogas',$,$,${LP(v.lp, [0, 0, H])},${kunai(kontur([[-600, -390], [P / 2, 2600], [P + 600, -390], [P + 600, -110], [P / 2, 2880], [-600, -110]], A3([-500, 0, 0], XX, YY), L + 1000))},$,.GABLE_ROOF.)`));
// Išgalvota sienų sudėtis: medžiaga ir storis milimetrais
for (const [isor, sl] of [[true, [['Tinkas', 15], ['Keraminiai blokeliai', 250], ['Mineralinė vata', 120], ['Fasado tinkas', 15]]], [false, [['Tinkas', 15], ['Keraminiai blokeliai', 120], ['Tinkas', 15]]]]) {
  const md = new Map(sl.map(([v]) => [v, null])); for (const v of md.keys()) md.set(v, e(`IFCMATERIAL('${v}',$,$)`));
  e(`IFCRELASSOCIATESMATERIAL(${G()},${OH},$,$,(${sienos[isor].join(',')}),${e(`IFCMATERIALLAYERSET((${sl.map(([v, s]) => e(`IFCMATERIALLAYER(${md.get(v)},${f(s)},$,$,$,$,$)`)).join(',')}),'${isor ? 'Išorinė siena' : 'Vidinė siena'}',$)`)})`);
}
aukstai.forEach(a => e(`IFCRELCONTAINEDINSPATIALSTRUCTURE(${G()},${OH},$,$,(${a.el.join(',')}),${a.id})`));
console.log(`ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('ViewDefinition [ReferenceView]'),'2;1');\nFILE_NAME('pavyzdys.ifc','2026-12-28T00:00:00',(''),(''),'','Zodziuno prekybos centras','');\nFILE_SCHEMA(('IFC4'));\nENDSEC;\nDATA;\n${eil.join('\n')}\nENDSEC;\nEND-ISO-10303-21;`);
