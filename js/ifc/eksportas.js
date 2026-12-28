// Pakeisto pastato įrašymas į IFC4. Paprastos sienos įrašomos kaip tikri kūnai su angomis (IfcExtrudedAreaSolid, IfcOpeningElement), sudėtingos – kaip trikampių tinklas. GlobalId paliekami tie patys, kad elementus būtų galima susieti su pradiniu failu.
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
  const skl = nauja(`IFCSITE(${g()},${ow},'Sklypas',$,$,${vt},$,$,.ELEMENT.,$,$,$,$,$)`), pas = nauja(`IFCBUILDING(${g()},${ow},${t(M.vardas)},$,$,${vt},$,$,.ELEMENT.,$,$,$)`);
  const tikri = M.aukstai.filter(a => a.id), auk = (tikri.length ? tikri : [{ id: null, vardas: 'Visas pastatas', lygis: 0 }]).map(a => ({ id: a.id, lygis: a.lygis, nr: nauja(`IFCBUILDINGSTOREY(${g()},${ow},${t(a.vardas)},$,$,${vt},$,$,.ELEMENT.,${n(a.lygis)})`), el: [] }));
  const iAuksta = (x, id) => { const v = x?.rib?.min.y ?? 0; (auk.find(a => x?.aukstas && a.id === x.aukstas) ?? auk.filter(a => a.lygis <= v + 0.5).at(-1) ?? auk[0]).el.push(id); }; // be aukšto – artimiausias iš apačios
  nauja(`IFCRELAGGREGATES(${g()},${ow},$,$,${proj},(${skl}))`); nauja(`IFCRELAGGREGATES(${g()},${ow},$,$,${skl},(${pas}))`); nauja(`IFCRELAGGREGATES(${g()},${ow},$,$,${pas},(${auk.map(a => a.nr).join()}))`);
  const savybes = { true: [], false: [] };
  const forma = (poz, idx) => {
    const tsk = []; for (let i = 0; i < poz.length; i += 3) tsk.push(`(${n(poz[i])},${n(-poz[i + 2])},${n(poz[i + 1])})`);
    const tr = []; const m = idx ? idx.length : poz.length / 3; for (let i = 0; i < m; i += 3) tr.push(idx ? `(${idx[i] + 1},${idx[i + 1] + 1},${idx[i + 2] + 1})` : `(${i + 1},${i + 2},${i + 3})`);
    return nauja(`IFCTRIANGULATEDFACESET(${nauja(`IFCCARTESIANPOINTLIST3D((${tsk.join()}))`)},$,.F.,(${tr.join()}),$)`);
  };
  const idPagal = new Map(), kiekis = (id, i) => { const q = nauja(`IFCELEMENTQUANTITY(${g()},${ow},'Qto_WallBaseQuantities',$,$,(${nauja(`IFCQUANTITYAREA('GrossSideArea',$,$,${n(i.bruto)},$)`)},${nauja(`IFCQUANTITYAREA('NetSideArea',$,$,${n(i.neto)},$)`)}))`); nauja(`IFCRELDEFINESBYPROPERTIES(${g()},${ow},$,$,(${id}),${q})`); };
  const irasyti = (rusis, vardas, gid, formos, dydis, budas = 'Tessellation') => {
    const f = nauja(`IFCSHAPEREPRESENTATION(${kun},'Body','${budas}',(${formos.join()}))`), pf = nauja(`IFCPRODUCTDEFINITIONSHAPE($,$,(${f}))`), b = `${g(gid)},${ow},${t(vardas)},$,$,${vt},${pf},$`;
    const id = nauja(rusis === 'langas' || rusis === 'durys' ? `${TIPAI[rusis]}(${b},${dydis ? n(dydis.h) : '$'},${dydis ? n(dydis.w) : '$'},$,$,$)` : `${TIPAI[rusis]}(${b},$)`); return id;
  };
  // Siena kaip ištemptas kontūras: tik jei toks kūnas tiksliai atitinka jos formą faile
  const tsk2 = (u, v) => nauja(`IFCCARTESIANPOINT((${n(u)},${n(v)}))`), taskas = (s, u, y, d) => `(${n(u * s.u.x + d * s.n.x)},${n(-(u * s.u.z + d * s.n.z))},${n(y)})`;
  const kunas = (s, kont, d0, d1) => { // vietinė x ašis – sienos kryptis u, y – aukštyn, z – į lauką
    const a = nauja(`IFCAXIS2PLACEMENT3D(${nauja(`IFCCARTESIANPOINT(${taskas(s, 0, 0, d0)})`)},${nauja(`IFCDIRECTION((${n(s.n.x)},${n(-s.n.z)},0.))`)},${nauja(`IFCDIRECTION((${n(s.u.x)},${n(-s.u.z)},0.))`)})`), p = kont.map(q => tsk2(...q));
    return nauja(`IFCEXTRUDEDAREASOLID(${nauja(`IFCARBITRARYCLOSEDPROFILEDEF(.AREA.,$,${nauja(`IFCPOLYLINE((${[...p, p[0]].join()}))`)})`)},${a},${zv},${n(d1 - d0)})`);
  };
  const zv = nauja('IFCDIRECTION((0.,0.,1.))'), uzpildai = [], sienosTuris = x => { let v = 0; x.dalys.forEach((d, k) => { const p = rez.formos.get(x)[k]; for (let i = 0; i < d.idx.length; i += 3) { const [a, b, c] = [0, 1, 2].map(j => d.idx[i + j] * 3); v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]); } }); return Math.abs(v) / 6; };
  const kaipKunas = (x, i) => {
    if (x.rusis !== 'siena' || !x.taisoma || !i?.kont) return null; const st = i.d1 - i.d0, ap = Math.min(...i.kont.map(p => p.y)), vi = Math.max(...i.kont.map(p => p.y)), kr = Math.min(...i.kont.map(p => p.x)), de = Math.max(...i.kont.map(p => p.x));
    const an = x.angos.filter(o => !o.dubliuota).map(o => { const a = rez.info.get(o.id); return { o, u0: Math.max(a.u0, kr), u1: Math.min(a.u1, de), v0: Math.max(a.v0, ap), v1: Math.min(a.v1, vi) }; }).filter(a => a.u1 - a.u0 > 0.01 && a.v1 - a.v0 > 0.01);
    const turis = (Math.abs(i.kont.reduce((q, p, k) => { const r = i.kont[(k + 1) % i.kont.length]; return q + p.x * r.y - r.x * p.y; }, 0)) / 2 - an.reduce((q, a) => q + (a.u1 - a.u0) * (a.v1 - a.v0), 0)) * st;
    return rez.perdarytos.has(x) || Math.abs(turis - sienosTuris(x)) < 0.02 * turis ? an : null;
  };
  let kunu = 0;
  for (const x of M.el) {
    const kk = kaipKunas(x, rez.info.get(x.id)); if (kk) {
      const i = rez.info.get(x.id), id = irasyti('siena', x.vardas || x.tipas, x.guid, [kunas(x, i.kont.map(p => [p.x, p.y]), i.d0, i.d1)], i, 'SweptSolid'); kunu++;
      for (const a of kk) { const f = nauja(`IFCSHAPEREPRESENTATION(${kun},'Body','SweptSolid',(${kunas(x, [[a.u0, a.v0], [a.u1, a.v0], [a.u1, a.v1], [a.u0, a.v1]], i.d0 - 0.05, i.d1 + 0.05)}))`), op = nauja(`IFCOPENINGELEMENT(${g()},${ow},${t('Anga: ' + (a.o.vardas || a.o.tipas))},$,$,${vt},${nauja(`IFCPRODUCTDEFINITIONSHAPE($,$,(${f}))`)},$,.OPENING.)`); nauja(`IFCRELVOIDSELEMENT(${g()},${ow},$,$,${id},${op})`); uzpildai.push([op, a.o]); }
      if (x.isorine != null) savybes[!!x.isorine].push(id); kiekis(id, i); idPagal.set(x, id); iAuksta(x, id); continue;
    }
    const pd = rez.perdarytos.get(x), fr = rez.formos.get(x), i = rez.info.get(x.id);
    const id = irasyti(x.rusis, x.vardas || x.tipas, x.guid, pd ? [forma(pd.getAttribute('position').array, pd.index?.array)] : x.dalys.map((d, k) => forma(fr[k], d.idx)), i);
    if (x.isorine != null) savybes[!!x.isorine].push(id);
    idPagal.set(x, id); iAuksta(x, id); if ((x.rusis === 'siena' || x.rusis === 'sklypoSiena') && i) kiekis(id, i);
  }
  for (const [op, o] of uzpildai) if (idPagal.has(o)) nauja(`IFCRELFILLSELEMENT(${g()},${ow},$,$,${op},${idPagal.get(o)})`);
  for (const s of rez.sluoksniai) iAuksta(null, irasyti('siena', 'Papildomas fasado sluoksnis', null, [forma(s.getAttribute('position').array, s.index?.array)]));
  for (const v of ['true', 'false']) if (savybes[v].length) nauja(`IFCRELDEFINESBYPROPERTIES(${g()},${ow},$,$,(${savybes[v].join()}),${nauja(`IFCPROPERTYSET(${g()},${ow},'Pset_WallCommon',$,(${nauja(`IFCPROPERTYSINGLEVALUE('IsExternal',$,IFCBOOLEAN(${v === 'true' ? '.T.' : '.F.'}),$)`)}))`)})`);
  // Sienų medžiagos perrašomos tokios, kokios buvo faile
  const mdz = new Map(), rink = new Map(), mm = x => Math.round(x * 1e6) / 1e6, medziaga = v => { const k = v || 'Nenurodyta'; if (!mdz.has(k)) mdz.set(k, nauja(`IFCMATERIAL(${t(k)},$,$)`)); return mdz.get(k); };
  for (const [x, id] of idPagal) if (x.medziagos) { const k = JSON.stringify(x.medziagos); if (!rink.has(k)) rink.set(k, { q: x.medziagos, id: [] }); rink.get(k).id.push(id); }
  for (const { q, id } of rink.values()) {
    const d = q.every(s => s[1] != null) ? nauja(`IFCMATERIALLAYERSET((${q.map(s => nauja(`IFCMATERIALLAYER(${medziaga(s[0])},${n(mm(s[1]))},$,$,$,$,$)`)).join()}),$,$)`) : q.length === 1 ? medziaga(q[0][0]) : nauja(`IFCMATERIALCONSTITUENTSET($,$,(${q.map((s, i) => nauja(`IFCMATERIALCONSTITUENT(${t(`${i + 1}. ${s[0] || 'Nenurodyta'}`)},$,${medziaga(s[0])},$,$)`)).join()}))`);
    nauja(`IFCRELASSOCIATESMATERIAL(${g()},${ow},$,$,(${id.join()}),${d})`);
  }
  for (const a of auk) if (a.el.length) nauja(`IFCRELCONTAINEDINSPATIALSTRUCTURE(${g()},${ow},$,$,(${a.el.join()}),${a.nr})`);
  return `ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('ViewDefinition [DesignTransferView_V1.0]'),'2;1');\nFILE_NAME(${t(M.vardas + '.ifc')},'${new Date().toISOString().slice(0, 19)}',('Naudotojas'),('Demonstracija'),'web-ifc','IFC skaitytuvas (demonstracija)','');\nFILE_SCHEMA(('IFC4'));\nENDSEC;\nDATA;\n${e.join('\n')}\nENDSEC;\nEND-ISO-10303-21;\n`;
}
