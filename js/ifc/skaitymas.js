// IFC failo skaitymas be Three.js, todėl veikia ir atskiroje gijoje (darbininkas.js), ir bandymuose su Node.
// Grąžina elementus su geometrija metrais (y – aukštyn), ryšius su siena ir savybę IsExternal.
export const RUSYS = {
  IFCWALL: 'siena', IFCWALLSTANDARDCASE: 'siena', IFCWALLELEMENTEDCASE: 'siena', IFCCURTAINWALL: 'stiklas',
  IFCWINDOW: 'langas', IFCWINDOWSTANDARDCASE: 'langas', IFCDOOR: 'durys', IFCDOORSTANDARDCASE: 'durys',
  IFCROOF: 'stogas', IFCSLAB: 'perdanga', IFCSLABSTANDARDCASE: 'perdanga', IFCSLABELEMENTEDCASE: 'perdanga', IFCSITE: 'sklypas', IFCGEOGRAPHICELEMENT: 'sklypas',
};
const PAGRIND = new Set(['siena', 'stiklas', 'langas', 'durys', 'stogas']);
const tekstas = x => x == null ? null : typeof x === 'object' ? x.value ?? null : x;
const tiesa = v => { const t = tekstas(v); return t === true || t === 1 || t === 'T' || t === '.T.' ? true : t === false || t === 0 || t === 'F' || t === '.F.' ? false : null; };
const nr = x => x?.value ?? null, sar = v => { const r = []; for (let i = 0; i < v.size(); i++) r.push(v.get(i)); return r; };

// Antraštė: kokia programa ir kokia IFC versija
export function antraste(baitai) {
  const t = new TextDecoder('latin1').decode(baitai.subarray(0, 6000));
  if (!/ISO-10303-21/.test(t.slice(0, 400))) throw new Error('Tai ne IFC failas. IFC failas prasideda įrašu „ISO-10303-21“.');
  return { schema: t.match(/FILE_SCHEMA\s*\(\s*\(\s*'([^']+)'/i)?.[1]?.toUpperCase() ?? null };
}

// Nepriklausomas skaičiavimas pačiame failo tekste, kad būtų su kuo palyginti atpažinimą
export function skaiciuotiTekste(baitai) {
  const k = { siena: 0, stiklas: 0, langas: 0, durys: 0, stogas: 0, perdanga: 0 }, ds = new TextDecoder('latin1'), Z = 8e6; let lik = '';
  for (let i = 0; i < baitai.length; i += Z) {
    const s = lik + ds.decode(baitai.subarray(i, i + Z)), g = s.lastIndexOf(';'); lik = s.slice(g + 1);
    for (const m of s.slice(0, g + 1).matchAll(/=\s*(IFC(?:WALL|CURTAINWALL|WINDOW|DOOR|ROOF|SLAB)(?:STANDARDCASE|ELEMENTEDCASE)?)\s*\(/gi)) { const r = RUSYS[m[1].toUpperCase()]; if (r in k) k[r]++; }
  }
  return k;
}

export function skaityti(a, W, baitai, pranesti = () => {}) {
  const { schema } = antraste(baitai);
  if (schema && !/^IFC(2X|4)/.test(schema)) throw new Error(`Failo versija ${schema} neskaitoma. Tinka IFC2X3, IFC4 ir IFC4X3.`);
  pranesti('Skaitoma failo struktūra'); const tekste = skaiciuotiTekste(baitai);
  const m = a.OpenModel(baitai, { COORDINATE_TO_ORIGIN: true });
  if (m < 0) throw new Error('Failo struktūros nepavyko perskaityti.');
  try {
    const eile = t => W[t] == null ? [] : sar(a.GetLineIDsWithType(m, W[t])), L = id => a.GetLine(m, id), tipas = id => (a.GetNameFromTypeCode(a.GetLineType(m, id)) || '').toUpperCase();
    const isp = [], saugiai = (f, ka) => { try { return f(); } catch { ka && isp.push(ka); return null; } };
    // Kiek ko įrašyta faile (nepriklausomai nuo geometrijos)
    const faile = { siena: [], stiklas: [], langas: [], durys: [], stogas: [], perdanga: [] };
    for (const [t, r] of Object.entries(RUSYS)) if (faile[r]) faile[r].push(...eile(t));
    for (const r in faile) faile[r] = [...new Set(faile[r])];
    const programa = saugiai(() => { const l = eile('IFCAPPLICATION').map(L); return tekstas(l.at(-1)?.ApplicationFullName); });

    // Dalys → visuma: sienos sluoksniai, stiklo fasado plokštės, stogo plokštumos
    const tevas = new Map(), vaikai = new Map();
    for (const t of ['IFCRELAGGREGATES', 'IFCRELNESTS']) for (const id of eile(t)) saugiai(() => { const r = L(id), p = nr(r.RelatingObject); for (const o of [r.RelatedObjects].flat()) { tevas.set(nr(o), p); if (!vaikai.has(p)) vaikai.set(p, []); vaikai.get(p).push(nr(o)); } });
    const kolonos = new Set([...eile('IFCCOLUMN'), ...eile('IFCCOLUMNSTANDARDCASE')]), rusisId = new Map(); for (const r in faile) for (const id of faile[r]) rusisId.set(id, r);
    const kam = id => { // kuriam pagrindiniam elementui priklauso ši geometrija
      const sava = rusisId.get(id); if (sava && sava !== 'perdanga') { let p = tevas.get(id); while (p != null) { if (rusisId.get(p) === sava && (sava === 'siena' || sava === 'stogas')) return p; p = tevas.get(p); } return id; }
      let p = tevas.get(id), n = 0; while (p != null && n++ < 12) { if (PAGRIND.has(rusisId.get(p))) return p; p = tevas.get(p); }
      if (!sava) { p = tevas.get(id); n = 0; while (p != null && n++ < 12) { if (rusisId.get(p) === 'perdanga' || kolonos.has(p)) return p; p = tevas.get(p); } } return id; // perdangos ar kolonos, surašytos sluoksniais ar dalimis
    };

    pranesti('Kuriamas 3D vaizdas');
    const el = new Map(); let trik = 0, n = 0;
    const geometrija = (t, dalys) => {
      for (let i = 0; i < t.geometries.size(); i++) {
      const p = t.geometries.get(i), g = a.GetGeometry(m, p.geometryExpressID), vv = a.GetVertexArray(g.GetVertexData(), g.GetVertexDataSize()), idx = new Uint32Array(a.GetIndexArray(g.GetIndexData(), g.GetIndexDataSize())), M = p.flatTransformation;
      const poz = new Float32Array(vv.length / 2); let geras = true;
      for (let k = 0, q = 0; k < vv.length; k += 6, q += 3) { const x = vv[k], y = vv[k + 1], z = vv[k + 2]; poz[q] = M[0] * x + M[4] * y + M[8] * z + M[12]; poz[q + 1] = M[1] * x + M[5] * y + M[9] * z + M[13]; poz[q + 2] = M[2] * x + M[6] * y + M[10] * z + M[14]; if (!(Math.abs(poz[q]) < 1e7 && Math.abs(poz[q + 1]) < 1e7 && Math.abs(poz[q + 2]) < 1e7)) geras = false; }
      if (idx.length && geras) { dalys.push({ poz, idx, spalva: [p.color.x, p.color.y, p.color.z, p.color.w] }); trik += idx.length / 3; }
      g.delete?.();
    }
    };
    a.StreamAllMeshes(m, t => {
      const id = t.expressID, tp = tipas(id); if (tp.startsWith('IFCOPENING') || tp === 'IFCSPACE' || tp === 'IFCGRID' || tp === 'IFCANNOTATION') return;
      if (++n % 400 === 0) pranesti('Kuriamas 3D vaizdas', n);
      const sav = kam(id), dalys = []; geometrija(t, dalys);
      if (!dalys.length) return;
      let e = el.get(sav); if (!e) { const tt = sav === id ? tp : tipas(sav); el.set(sav, e = { id: sav, tipas: tt, rusis: rusisId.get(sav) ?? RUSYS[tt] ?? 'kita', dalys: [], sudetis: 0 }); }
      if (sav !== id) { e.sudetis++; const td = tipas(id); if (/^IFCSLAB/.test(td) && !/^IFCSLAB/.test(e.tipas)) { dalys.forEach(d => { d.is = id; }); (e.plokstes ??= []).push({ id, tipas: td }); } } // stogas iš kelių plokščių: kiekviena turi savo GlobalId
      e.dalys.push(...dalys);
    });
    if (!el.size) throw new Error('Faile nerasta 3D geometrijos.');

    pranesti('Ieškoma sienų, langų ir durų');
    for (const e of el.values()) if (e.rusis !== 'kita' || kolonos.has(e.id)) saugiai(() => { const l = L(e.id); e.vardas = tekstas(l?.Name); e.guid = tekstas(l?.GlobalId); if (e.rusis === 'perdanga') e.paskirtis = tekstas(l?.PredefinedType); if (e.rusis === 'perdanga' && /ROOF/.test(tekstas(l?.PredefinedType) ?? '')) e.rusis = 'stogas'; if (e.rusis === 'langas' || e.rusis === 'durys') { e.plotisIrasytas = tekstas(l?.OverallWidth); e.aukstisIrasytas = tekstas(l?.OverallHeight); } });
    // Aukštai
    const ilgis = saugiai(() => { for (const id of eile('IFCUNITASSIGNMENT')) for (const u of L(id).Units) { const v = L(nr(u)); if (tekstas(v.UnitType) !== 'LENGTHUNIT') continue; if (v.ConversionFactor) return +tekstas(L(nr(v.ConversionFactor)).ValueComponent) || null; return { MILLI: 0.001, CENTI: 0.01, DECI: 0.1, KILO: 1000 }[tekstas(v.Prefix)] ?? 1; } return null; }) ?? 1;
    // Tikrasis aukšto aukštis failo koordinatėse – iš jo vietos įrašų grandinės (Elevation skaičiuojamas nuo pastato nulio)
    const vietosZ = id => { let z = 0, n = 0; const eina = []; while (id != null && n++ < 20) { const p = L(id), r = nr(p.RelativePlacement); if (r == null) break; const a = L(r), o = L(nr(a.Location)), ko = [o.Coordinates].flat().map(x => +tekstas(x)); let as = nr(a.Axis); as = as == null ? null : [L(as).DirectionRatios].flat().map(x => +tekstas(x)); eina.push(ko[2] ?? 0); if (as && Math.hypot(as[0], as[1]) > 1e-6 * Math.abs(as[2])) return null; id = nr(p.PlacementRelTo); } for (const q of eina) z += q; return Number.isFinite(z) ? z * ilgis : null; };
    const aukstai = []; for (const id of eile('IFCBUILDINGSTOREY')) saugiai(() => { const l = L(id); aukstai.push({ id, z: l.ObjectPlacement == null ? null : saugiai(() => vietosZ(nr(l.ObjectPlacement))) ?? null, guid: tekstas(l.GlobalId), vardas: tekstas(l.Name), lygis: tekstas(l.Elevation) }); });
    const idAukstas = new Map(), arAukstas = new Set(aukstai.map(x => x.id)), ikiAuksto = p => { let n = 0; while (p != null && n++ < 12) { if (arAukstas.has(p)) return p; p = tevas.get(p); } return null; };
    for (const id of eile('IFCRELCONTAINEDINSPATIALSTRUCTURE')) saugiai(() => { const r = L(id), s = ikiAuksto(nr(r.RelatingStructure)); if (s != null) for (const o of [r.RelatedElements].flat()) idAukstas.set(nr(o), s); });
    const aukstasIs = p => { let n = 0; while (p != null && n++ < 12) { if (idAukstas.has(p)) return idAukstas.get(p); if (arAukstas.has(p)) return p; p = tevas.get(p); } return null; };
    for (const e of el.values()) e.aukstas = aukstasIs(e.id); // savo įrašas, o jei jo nėra – tos dalies, kuriai priklauso
    // IsExternal: pirma tipo, tada paties elemento savybė (pastaroji svarbesnė)
    const reikia = id => { const r = rusisId.get(id); return r && r !== 'perdanga' && r !== 'stogas'; }, rinkinys = new Map(), savybe = new Map();
    const isRinkinio = id => { if (rinkinys.has(id)) return rinkinys.get(id); let v = null; saugiai(() => { const ps = L(id); for (const p of ps?.HasProperties || []) { const s = L(nr(p)); if (tekstas(s?.Name) === 'IsExternal') { v = tiesa(s.NominalValue); break; } } }); rinkinys.set(id, v); return v; };
    for (const id of eile('IFCRELDEFINESBYTYPE')) saugiai(() => { const r = L(id), k = [r.RelatedObjects].flat().map(nr).filter(reikia); if (!k.length) return; for (const p of L(nr(r.RelatingType))?.HasPropertySets || []) { const v = isRinkinio(nr(p)); if (v != null) k.forEach(o => savybe.set(o, [v, 'tipo'])); } });
    for (const id of eile('IFCRELDEFINESBYPROPERTIES')) saugiai(() => { const r = L(id), k = [r.RelatedObjects].flat().map(nr).filter(reikia); if (!k.length) return; for (const p of [r.RelatingPropertyDefinition].flat()) { const v = isRinkinio(nr(p)); if (v != null) k.forEach(o => savybe.set(o, [v, 'elemento'])); } });
    for (const [id, [v]] of savybe) { const e = el.get(id); if (e) e.savybe = v; }
    // Sienų medžiagos: pirma tipo, tada pačios sienos (pastaroji svarbesnė). Storiai faile – jo ilgio vienetais, čia verčiami metrais
    const medz = new Map(), vard = id => id == null ? null : saugiai(() => tekstas(L(id)?.Name)), medziagos = id => { // [[pavadinimas, storis arba null]…]
      if (id == null) return null; if (medz.has(id)) return medz.get(id); medz.set(id, null); const l = L(id), sar1 = x => [x ?? []].flat().map(nr); let q = null;
      switch (tipas(id)) {
        case 'IFCMATERIALLAYERSETUSAGE': q = medziagos(nr(l.ForLayerSet)); break;
        case 'IFCMATERIALLAYERSET': q = sar1(l.MaterialLayers).map(L).map(s => [vard(nr(s.Material)) ?? tekstas(s.Name), (+tekstas(s.LayerThickness) || 0) * ilgis]).filter(s => s[1] > 0); break;
        case 'IFCMATERIALLAYER': q = [[vard(nr(l.Material)), (+tekstas(l.LayerThickness) || 0) * ilgis]]; break;
        case 'IFCMATERIAL': q = [[tekstas(l.Name), null]]; break;
        case 'IFCMATERIALLIST': q = sar1(l.Materials).map(x => [vard(x), null]); break;
        case 'IFCMATERIALCONSTITUENTSET': q = sar1(l.MaterialConstituents).map(L).map(s => [vard(nr(s.Material)) ?? tekstas(s.Name), null]); break;
      }
      if (!q?.length) q = null; medz.set(id, q); return q;
    };
    const medzTipo = new Map(); for (const id of eile('IFCRELASSOCIATESMATERIAL')) saugiai(() => { const r = L(id), q = nr(r.RelatingMaterial); for (const o of [r.RelatedObjects].flat()) medzTipo.set(nr(o), q); });
    if (medzTipo.size) {
      for (const id of eile('IFCRELDEFINESBYTYPE')) saugiai(() => { const r = L(id), q = medzTipo.get(nr(r.RelatingType)); if (q != null) for (const o of [r.RelatedObjects].flat().map(nr)) if (!medzTipo.has(o)) medzTipo.set(o, q); });
      for (const e of el.values()) if (e.rusis === 'siena') saugiai(() => { const q = medziagos(medzTipo.get(e.id)); if (q) e.medziagos = q; });
    }
    // Perdangų ir kolonų aprašas faile (profilis, ištempimo ilgis, sluoksniai) – juo tikrinami iš geometrijos išmatuoti dydžiai
    const profilis = id => { const q = L(id), r = { tipas: tipas(id), vardas: tekstas(q.ProfileName) || null }; for (const [k, v] of Object.entries({ x: 'XDim', y: 'YDim', r: 'Radius', b: 'OverallWidth', h: 'OverallDepth', gylis: 'Depth', plotis: 'Width' })) { const z = +tekstas(q[v]); if (q[v] != null && z > 0) r[k] = z * ilgis; } return r; };
    const istempimas = (id, g = 0) => { if (id == null || g > 8) return []; const t = tipas(id), q = L(id); if (t === 'IFCEXTRUDEDAREASOLID') return [{ ilgis: +tekstas(q.Depth) * ilgis, profilis: profilis(nr(q.SweptArea)) }]; if (/^IFCBOOLEAN/.test(t)) return istempimas(nr(q.FirstOperand), g + 1); if (t === 'IFCMAPPEDITEM') return istempimas(nr(L(nr(q.MappingSource)).MappedRepresentation), g + 1); if (t === 'IFCSHAPEREPRESENTATION') return [q.Items ?? []].flat().flatMap(x => istempimas(nr(x), g + 1)); return []; };
    for (const e of el.values()) for (const p of e.plokstes ?? []) saugiai(() => { const l = L(p.id); p.guid = tekstas(l.GlobalId); p.vardas = tekstas(l.Name); p.paskirtis = tekstas(l.PredefinedType); });
    for (const e of [...el.values()].flatMap(e => [e, ...(e.plokstes ?? [])])) if (kolonos.has(e.id) || /^IFCSLAB/.test(e.tipas)) {
      if (kolonos.has(e.id)) e.kolona = true;
      const f = saugiai(() => [L(nr(L(e.id).Representation)).Representations].flat().map(nr).filter(x => (tekstas(L(x).RepresentationIdentifier) ?? 'Body') === 'Body').flatMap(x => istempimas(x))); if (f?.length === 1) e.aprasas = f[0];
      const q = saugiai(() => medziagos(medzTipo.get(e.id))); if (q?.length && q.every(x => x[1] != null)) e.sluoksniuStoris = q.reduce((a, x) => a + x[1], 0);
    }
    // Vieta ir šiaurė – tik tai, kas įrašyta faile
    const laipsniai = v => { const q = [v?.value ?? v ?? []].flat().map(x => +tekstas(x)); if (q.length < 3 || q.some(x => !Number.isFinite(x))) return null; const z = q.some(x => x < 0) ? -1 : 1, [a, b, c, d = 0] = q.map(Math.abs); return { irasyta: q, laipsniai: z * (a + b / 60 + (c + d / 1e6) / 3600) }; };
    const vieta = { ilgioVienetas: ilgis, sklypai: [], kontekstai: [], zemelapis: [], pastatai: [] }, kryptis = id => id == null ? null : [L(id).DirectionRatios ?? []].flat().map(x => +tekstas(x));
    for (const id of eile('IFCSITE')) saugiai(() => { const l = L(id); vieta.sklypai.push({ id, guid: tekstas(l.GlobalId), vardas: tekstas(l.Name), platuma: laipsniai(l.RefLatitude), ilguma: laipsniai(l.RefLongitude), aukstis: l.RefElevation == null ? null : +tekstas(l.RefElevation) * ilgis }); }, 'vieta');
    for (const id of eile('IFCGEOMETRICREPRESENTATIONCONTEXT')) saugiai(() => { if (tipas(id) !== 'IFCGEOMETRICREPRESENTATIONCONTEXT') return; const l = L(id), w = nr(l.WorldCoordinateSystem), wl = w == null ? null : L(w), as = wl && nr(wl.RefDirection); vieta.kontekstai.push({ id, tipas: tekstas(l.ContextType), siaure: kryptis(nr(l.TrueNorth)), asis: as == null ? null : kryptis(as) }); }, 'šiaurė');
    for (const id of eile('IFCMAPCONVERSION')) saugiai(() => { const l = L(id), c = nr(l.TargetCRS), k = c == null ? null : L(c), x = v => v == null ? null : +tekstas(v); vieta.zemelapis.push({ id, sistema: tekstas(k?.Name), rytai: x(l.Eastings), siaure: x(l.Northings), aukstis: x(l.OrthogonalHeight), asisX: x(l.XAxisAbscissa), asisY: x(l.XAxisOrdinate), mastelis: x(l.Scale) }); }, 'žemėlapis');
    for (const id of eile('IFCBUILDING')) saugiai(() => { const l = L(id); vieta.pastatai.push({ id, guid: tekstas(l.GlobalId), vardas: tekstas(l.Name) }); });
    const poslinkis = saugiai(() => [...a.GetCoordinationMatrix(m)]) ?? null; // kuo biblioteka pastūmė pastatą arčiau pradžios
    // Anga sienoje ↔ langas ar durys joje
    const anga = new Map(); for (const id of eile('IFCRELVOIDSELEMENT')) saugiai(() => { const r = L(id); anga.set(nr(r.RelatedOpeningElement), nr(r.RelatingBuildingElement)); });
    let suRysiu = 0; for (const id of eile('IFCRELFILLSELEMENT')) saugiai(() => { const r = L(id), e = el.get(nr(r.RelatedBuildingElement)); let h = anga.get(nr(r.RelatingOpeningElement)); if (e && h != null) { e.seimininkas = kam(h); e.seimTipas = tipas(h); suRysiu++; } });
    for (const e of el.values()) if ((e.rusis === 'langas' || e.rusis === 'durys') && e.seimininkas == null) { let p = tevas.get(e.id); while (p != null && !rusisId.has(p)) p = tevas.get(p); if (p != null && rusisId.get(p) !== e.rusis) e.seimininkas = p; }
    // Langas be savo formos (pvz., Allplan): vietoj jos imama sienos angos forma
    let isAngos = 0; for (const id of eile('IFCRELFILLSELEMENT')) saugiai(() => {
      const r = L(id), o = nr(r.RelatedBuildingElement), an = nr(r.RelatingOpeningElement), rusis = rusisId.get(o); if (el.has(o) || (rusis !== 'langas' && rusis !== 'durys')) return;
      const dalys = []; geometrija(a.GetFlatMesh(m, an), dalys); if (!dalys.length) return;
      const l = L(o), h = anga.get(an); el.set(o, { id: o, tipas: tipas(o), rusis, dalys, sudetis: 0, isAngos: true, vardas: tekstas(l?.Name), guid: tekstas(l?.GlobalId), savybe: savybe.get(o)?.[0], seimininkas: h == null ? null : kam(h), seimTipas: h == null ? null : tipas(h) }); isAngos++;
    });
    for (const e of el.values()) if (e.aukstas == null) e.aukstas = aukstasIs(e.seimininkas); // langas be savo aukšto – toks pat kaip sienos
    const kiekFaile = Object.fromEntries(Object.entries(faile).map(([r, s]) => [r, s.length]));
    const beGeometrijos = Object.fromEntries(Object.entries(faile).map(([r, s]) => [r, s.filter(id => !el.has(id) && kam(id) === id).length]));
    return { schema: schema ?? a.GetModelSchema(m), programa, el: [...el.values()], aukstai, tekste, dydis: baitai.length, kiekFaile, beGeometrijos, trikampiu: trik, vieta, poslinkis, faileKolonu: kolonos.size, savybiu: savybe.size, suRysiu, isAngos, isp };
  } finally { a.CloseModel(m); }
}

// IFCZIP (suspaustas IFC): išpakuojama naršyklės priemonėmis
export async function ispakuoti(baitai) {
  if (!(baitai[0] === 0x50 && baitai[1] === 0x4b)) return baitai;
  const d = new DataView(baitai.buffer, baitai.byteOffset, baitai.byteLength); let g = baitai.length - 22;
  while (g >= 0 && d.getUint32(g, true) !== 0x06054b50) g--; if (g < 0) throw new Error('Suspaustas failas sugadintas.');
  let p = d.getUint32(g + 16, true); const n = d.getUint16(g + 10, true);
  for (let i = 0; i < n; i++) {
    const budas = d.getUint16(p + 10, true), dydis = d.getUint32(p + 20, true), vl = d.getUint16(p + 28, true), xl = d.getUint16(p + 30, true), kl = d.getUint16(p + 32, true), viet = d.getUint32(p + 42, true), vardas = new TextDecoder().decode(baitai.subarray(p + 46, p + 46 + vl));
    if (/\.ifc$/i.test(vardas)) {
      const pr = viet + 30 + d.getUint16(viet + 26, true) + d.getUint16(viet + 28, true), sp = baitai.subarray(pr, pr + dydis); if (budas === 0) return sp.slice(); if (budas !== 8) break;
      const riba = 400e6, r = new Blob([sp]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), dal = []; let viso = 0;
      for (;;) { const { done, value } = await r.read(); if (done) break; viso += value.length; if (viso > riba) throw new Error('Išpakuotas failas per didelis.'); dal.push(value); }
      const o = new Uint8Array(viso); let k = 0; for (const x of dal) { o.set(x, k); k += x.length; } return o;
    }
    p += 46 + vl + xl + kl;
  }
  throw new Error('Suspaustame faile IFC nerasta.');
}
