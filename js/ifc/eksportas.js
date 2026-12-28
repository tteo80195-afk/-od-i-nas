// Pakeisto pastato įrašymas į IFC4 (IfcTriangulatedFaceSet). GlobalId paliekami tie patys, kad elementus būtų galima susieti su pradiniu failu.
const TIPAI = { siena: 'IFCWALL', sklypoSiena: 'IFCWALL', stiklas: 'IFCCURTAINWALL', langas: 'IFCWINDOW', durys: 'IFCDOOR', stogas: 'IFCROOF', perdanga: 'IFCSLAB', kita: 'IFCBUILDINGELEMENTPROXY', sklypas: 'IFCGEOGRAPHICELEMENT' };
const t = s => s == null || s === '' ? '$' : "'" + String(s).replaceAll('\\', '\\\\').replaceAll("'", "''").replace(/[\r\n\t]+/g, ' ').replace(/[^\x20-\x7e]+/g, x => '\\X2\\' + [...Array(x.length).keys()].map(i => x.charCodeAt(i).toString(16).toUpperCase().padStart(4, '0')).join('') + '\\X0\\') + "'";
const n = x => { const s = String(Math.round(x * 1e5) / 1e5); return s.includes('.') || s.includes('e') ? s : s + '.'; };
const ABC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_$';
const guid = () => { const b = crypto.getRandomValues(new Uint8Array(22)); return ABC[b[0] & 3] + [...b.subarray(1)].map(x => ABC[x & 63]).join(''); };

export function ifcTekstas(M, rez) {
  const e = [], nauja = s => { e.push(`#${e.length + 1}=${s};`); return '#' + e.length; }, naudoti = new Set();
  const g = x => { const v = x && x.length === 22 && !naudoti.has(x) ? x : guid(); naudoti.add(v); return `'${v}'`; };
  const org = nauja(`IFCORGANIZATION($,'Demonstracija',$,$,$)`), asm = nauja(`IFCPERSON($,'Naudotojas',$,$,$,$,$,$)`), po = nauja(`IFCPERSONANDORGANIZATION(${asm},${org},$)`), pr = nauja(`IFCAPPLICATION(${org},'0.2',${t('IFC skaitytuvas (demonstracija)')},'IFC-DEMO')`), ow = nauja(`IFCOWNERHISTORY(${po},${pr},$,.NOTDEFINED.,$,$,$,${Math.floor(Date.now() / 1000)})`);
  const o = nauja('IFCCARTESIANPOINT((0.,0.,0.))'), as = nauja(`IFCAXIS2PLACEMENT3D(${o},$,$)`), kon = nauja(`IFCGEOMETRICREPRESENTATIONCONTEXT($,'Model',3,1.E-05,${as},$)`), kun = nauja(`IFCGEOMETRICREPRESENTATIONSUBCONTEXT('Body','Model',*,*,*,*,${kon},$,.MODEL_VIEW.,$)`);
  const vnt = nauja(`IFCUNITASSIGNMENT((${[nauja('IFCSIUNIT(*,.LENGTHUNIT.,$,.METRE.)'), nauja('IFCSIUNIT(*,.AREAUNIT.,$,.SQUARE_METRE.)'), nauja('IFCSIUNIT(*,.VOLUMEUNIT.,$,.CUBIC_METRE.)'), nauja('IFCSIUNIT(*,.PLANEANGLEUNIT.,$,.RADIAN.)')].join()}))`);
  const proj = nauja(`IFCPROJECT(${g()},${ow},${t(M.vardas)},$,$,$,$,(${kon}),${vnt})`), vt = nauja(`IFCLOCALPLACEMENT($,${as})`);
  const skl = nauja(`IFCSITE(${g()},${ow},'Sklypas',$,$,${vt},$,$,.ELEMENT.,$,$,$,$,$)`), pas = nauja(`IFCBUILDING(${g()},${ow},${t(M.vardas)},$,$,${vt},$,$,.ELEMENT.,$,$,$)`), auk = nauja(`IFCBUILDINGSTOREY(${g()},${ow},'Visas pastatas',$,$,${vt},$,$,.ELEMENT.,0.)`);
  nauja(`IFCRELAGGREGATES(${g()},${ow},$,$,${proj},(${skl}))`); nauja(`IFCRELAGGREGATES(${g()},${ow},$,$,${skl},(${pas}))`); nauja(`IFCRELAGGREGATES(${g()},${ow},$,$,${pas},(${auk}))`);
  const visi = [], savybes = { true: [], false: [] };
  const forma = (poz, idx) => {
    const tsk = []; for (let i = 0; i < poz.length; i += 3) tsk.push(`(${n(poz[i])},${n(-poz[i + 2])},${n(poz[i + 1])})`);
    const tr = []; const m = idx ? idx.length : poz.length / 3; for (let i = 0; i < m; i += 3) tr.push(idx ? `(${idx[i] + 1},${idx[i + 1] + 1},${idx[i + 2] + 1})` : `(${i + 1},${i + 2},${i + 3})`);
    return nauja(`IFCTRIANGULATEDFACESET(${nauja(`IFCCARTESIANPOINTLIST3D((${tsk.join()}))`)},$,.F.,(${tr.join()}),$)`);
  };
  const irasyti = (rusis, vardas, gid, formos, dydis) => {
    const f = nauja(`IFCSHAPEREPRESENTATION(${kun},'Body','Tessellation',(${formos.join()}))`), pf = nauja(`IFCPRODUCTDEFINITIONSHAPE($,$,(${f}))`), b = `${g(gid)},${ow},${t(vardas)},$,$,${vt},${pf},$`;
    const id = nauja(rusis === 'langas' || rusis === 'durys' ? `${TIPAI[rusis]}(${b},${dydis ? n(dydis.h) : '$'},${dydis ? n(dydis.w) : '$'},$,$,$)` : `${TIPAI[rusis]}(${b},$)`); visi.push(id); return id;
  };
  for (const x of M.el) {
    const pd = rez.perdarytos.get(x), fr = rez.formos.get(x), i = rez.info.get(x.id);
    const id = irasyti(x.rusis, x.vardas || x.tipas, x.guid, pd ? [forma(pd.getAttribute('position').array, pd.index?.array)] : x.dalys.map((d, k) => forma(fr[k], d.idx)), i);
    if (x.isorine != null) savybes[!!x.isorine].push(id);
    if ((x.rusis === 'siena' || x.rusis === 'sklypoSiena') && i) { const q = nauja(`IFCELEMENTQUANTITY(${g()},${ow},'Qto_WallBaseQuantities',$,$,(${nauja(`IFCQUANTITYAREA('GrossSideArea',$,$,${n(i.bruto)},$)`)},${nauja(`IFCQUANTITYAREA('NetSideArea',$,$,${n(i.neto)},$)`)}))`); nauja(`IFCRELDEFINESBYPROPERTIES(${g()},${ow},$,$,(${id}),${q})`); }
  }
  for (const s of rez.sluoksniai) irasyti('siena', 'Papildomas fasado sluoksnis', null, [forma(s.getAttribute('position').array, s.index?.array)]);
  for (const v of ['true', 'false']) if (savybes[v].length) nauja(`IFCRELDEFINESBYPROPERTIES(${g()},${ow},$,$,(${savybes[v].join()}),${nauja(`IFCPROPERTYSET(${g()},${ow},'Pset_WallCommon',$,(${nauja(`IFCPROPERTYSINGLEVALUE('IsExternal',$,IFCBOOLEAN(${v === 'true' ? '.T.' : '.F.'}),$)`)}))`)})`);
  nauja(`IFCRELCONTAINEDINSPATIALSTRUCTURE(${g()},${ow},$,$,(${visi.join()}),${auk})`);
  return `ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('ViewDefinition [ReferenceView_V1.2]'),'2;1');\nFILE_NAME(${t(M.vardas + '.ifc')},'${new Date().toISOString().slice(0, 19)}',('Naudotojas'),('Demonstracija'),'web-ifc','IFC skaitytuvas (demonstracija)','');\nFILE_SCHEMA(('IFC4'));\nENDSEC;\nDATA;\n${e.join('\n')}\nENDSEC;\nEND-ISO-10303-21;\n`;
}
