// IFC failo skaitymas ir pastato logika: išorinės sienos, langai, durys, matmenų keitimas, kiekiai.
// Naudoja web-ifc geometrijai; čia nėra piešimo, tik duomenys (metrais, y – aukštyn).
import * as THREE from 'three';

let api = null, W = null;
async function paruostiApi() {
  if (api) return api;
  W = await import('../../lib/web-ifc/web-ifc-api.js');
  const a = new W.IfcAPI();
  a.SetWasmPath(new URL('../../lib/web-ifc/', import.meta.url).href, true);
  await a.Init(undefined, true); a.SetLogLevel(4);
  return (api = a);
}
const RUSYS = { IFCWALL: 'siena', IFCWALLSTANDARDCASE: 'siena', IFCWALLELEMENTEDCASE: 'siena', IFCWINDOW: 'langas', IFCWINDOWSTANDARDCASE: 'langas', IFCDOOR: 'durys', IFCDOORSTANDARDCASE: 'durys', IFCROOF: 'stogas', IFCSLAB: 'perdanga', IFCSLABSTANDARDCASE: 'perdanga' };
const V2 = (x, y) => new THREE.Vector2(x, y);
const sarasas = v => { const r = []; for (let i = 0; i < v.size(); i++) r.push(v.get(i)); return r; };

export const bendra = { model: null, par: null }; // paskutinis atidarytas pastatas (naudoja ir sąmatos demo)
export const pradiniaiPar = () => ({ ilgis: 0, plotis: 0, aukstis: 0, sluoksnis: 0, angos: new Map() });

export async function gautiPavyzdi() {
  const r = await fetch(new URL('../../demo/ifc-skaitytuvas/pavyzdys.ifc', import.meta.url));
  if (!r.ok) throw new Error('Pavyzdinis failas nerastas');
  return atidaryti(new Uint8Array(await r.arrayBuffer()), 'Pavyzdinis namas');
}

export async function atidaryti(baitai, vardas) {
  if (!/ISO-10303-21/.test(new TextDecoder().decode(baitai.subarray(0, 400)))) throw new Error('Tai ne IFC failas. IFC failas prasideda įrašu „ISO-10303-21“.');
  const a = await paruostiApi(), m = a.OpenModel(baitai, { COORDINATE_TO_ORIGIN: true });
  if (m < 0) throw new Error('Failo struktūros nepavyko perskaityti.');
  try {
    const elementai = new Map(), v = new THREE.Vector3();
    const tekstas = x => x == null ? null : typeof x === 'object' ? x.value : x;
    a.StreamAllMeshes(m, tinklelis => {
      const id = tinklelis.expressID, tipas = (a.GetNameFromTypeCode(a.GetLineType(m, id)) || '').toUpperCase();
      if (tipas === 'IFCOPENINGELEMENT' || tipas === 'IFCSPACE') return;
      const dalys = [], M = new THREE.Matrix4();
      for (let i = 0; i < tinklelis.geometries.size(); i++) {
        const p = tinklelis.geometries.get(i), g = a.GetGeometry(m, p.geometryExpressID);
        const vv = a.GetVertexArray(g.GetVertexData(), g.GetVertexDataSize()), idx = new Uint32Array(a.GetIndexArray(g.GetIndexData(), g.GetIndexDataSize()));
        const poz = new Float32Array(vv.length / 2); M.fromArray(p.flatTransformation);
        for (let k = 0, q = 0; k < vv.length; k += 6, q += 3) { v.set(vv[k], vv[k + 1], vv[k + 2]).applyMatrix4(M); poz[q] = v.x; poz[q + 1] = v.y; poz[q + 2] = v.z; }
        if (idx.length) dalys.push({ poz, idx, spalva: [p.color.x, p.color.y, p.color.z, p.color.w] });
        g.delete?.();
      }
      if (dalys.length) elementai.set(id, { id, tipas, rusis: RUSYS[tipas] || 'kita', dalys });
    });
    const sar = [...elementai.values()];
    if (!sar.length) throw new Error('Faile nerasta 3D geometrijos.');
    for (const e of sar) if (e.rusis !== 'kita') { try { const l = a.GetLine(m, e.id); e.vardas = tekstas(l?.Name); if (e.rusis === 'perdanga' && tekstas(l?.PredefinedType) === 'ROOF') e.rusis = 'stogas'; } catch { /* pavadinimas nebūtinas */ } }
    // Savybė „IsExternal“ ir angų ryšiai
    for (const id of sarasas(a.GetLineIDsWithType(m, W.IFCRELDEFINESBYPROPERTIES))) {
      try {
        const r = a.GetLine(m, id), kam = [r.RelatedObjects].flat().map(o => elementai.get(o?.value)).filter(e => e?.rusis === 'siena'); if (!kam.length) continue;
        const ps = a.GetLine(m, [r.RelatingPropertyDefinition].flat()[0].value);
        for (const h of ps.HasProperties || []) { const s = a.GetLine(m, h.value); if (tekstas(s.Name) === 'IsExternal') { const t = tekstas(s.NominalValue); kam.forEach(e => { e.savybe = t === true || t === 'T' || t === 1 || t === '.T.'; }); } }
      } catch { /* praleidžiam netvarkingą įrašą */ }
    }
    const angosSiena = new Map();
    for (const id of sarasas(a.GetLineIDsWithType(m, W.IFCRELVOIDSELEMENT))) { const r = a.GetLine(m, id); angosSiena.set(r.RelatedOpeningElement?.value, r.RelatingBuildingElement?.value); }
    for (const id of sarasas(a.GetLineIDsWithType(m, W.IFCRELFILLSELEMENT))) { const r = a.GetLine(m, id), e = elementai.get(r.RelatedBuildingElement?.value), s = elementai.get(angosSiena.get(r.RelatingOpeningElement?.value)); if (e && s) e.siena = s; }
    return analizuoti(sar, vardas, a.GetModelSchema(m));
  } finally { a.CloseModel(m); }
}

const kiekvienaVirsune = (e, f) => { for (const d of e.dalys) for (let i = 0; i < d.poz.length; i += 3) f(d.poz, i); };
function trikampiai(e, f, poz) {
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3();
  e.dalys.forEach((d, k) => { const p = poz ? poz[k] : d.poz; for (let i = 0; i < d.idx.length; i += 3) { A.fromArray(p, d.idx[i] * 3); B.fromArray(p, d.idx[i + 1] * 3); C.fromArray(p, d.idx[i + 2] * 3); N.crossVectors(B.sub(A), C.sub(A)); const pl = N.length() / 2; if (pl > 1e-8) f(N.normalize(), pl); } });
}
function apvalkalas(t) { // iškilasis kontūras
  t = t.sort((a, b) => a.x - b.x || a.y - b.y); const kr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x), pus = s => { const r = []; for (const p of s) { while (r.length > 1 && kr(r[r.length - 2], r[r.length - 1], p) <= 1e-6) r.pop(); r.push(p); } r.pop(); return r; };
  return [...pus(t), ...pus([...t].reverse())];
}
export const plotas = t => Math.abs(t.reduce((s, p, i) => { const q = t[(i + 1) % t.length]; return s + p.x * q.y - q.x * p.y; }, 0)) / 2;

function analizuoti(el, vardas, schema) {
  const sienos = el.filter(e => e.rusis === 'siena'), angos = el.filter(e => e.rusis === 'langas' || e.rusis === 'durys');
  // Sienos kryptis pagal didžiausius vertikalius paviršius
  const normale = e => { const k = new Map(); trikampiai(e, (n, pl) => { if (Math.abs(n.y) > 0.3) return; let a = Math.atan2(n.z, n.x); if (a < 0) a += Math.PI; const r = Math.round(a / Math.PI * 90) % 90, x = k.get(r) || [0, a]; x[0] += pl; k.set(r, x); }); const g = [...k.values()].sort((a, b) => b[0] - a[0])[0]; return g ? { kampas: g[1], pl: g[0] } : null; };
  // Pasukam pastatą išilgai ašių
  const krypt = new Map(); for (const s of sienos) { s.norm = normale(s); if (s.norm) { const r = Math.round((s.norm.kampas % (Math.PI / 2)) * 180 / Math.PI) % 90, x = krypt.get(r) || [0, s.norm.kampas % (Math.PI / 2)]; x[0] += s.norm.pl; krypt.set(r, x); } }
  const pasuk = [...krypt.values()].sort((a, b) => b[0] - a[0])[0]?.[1] ?? 0, c = Math.cos(pasuk), sn = Math.sin(pasuk);
  const rib = new THREE.Box3(), t = new THREE.Vector3(), nam = sienos.length ? new THREE.Box3() : rib;
  for (const e of el) kiekvienaVirsune(e, (p, i) => { const x = p[i] * c + p[i + 2] * sn, z = -p[i] * sn + p[i + 2] * c; p[i] = x; p[i + 2] = z; rib.expandByPoint(t.set(x, p[i + 1], z)); if (e.rusis === 'siena') nam.expandByPoint(t); });
  const cx = (nam.min.x + nam.max.x) / 2, cz = (nam.min.z + nam.max.z) / 2, y0 = nam.min.y;
  for (const e of el) { e.rib = new THREE.Box3(); kiekvienaVirsune(e, (p, i) => { p[i] -= cx; p[i + 1] -= y0; p[i + 2] -= cz; e.rib.expandByPoint(t.fromArray(p, i)); }); }
  nam.translate(t.set(-cx, -y0, -cz));
  // Kiekvienos sienos plokštuma: u – išilgai, v – aukštyn, n – į lauką
  for (const s of sienos) { const nn = normale(s); s.n = nn ? new THREE.Vector3(Math.cos(nn.kampas), 0, Math.sin(nn.kampas)) : new THREE.Vector3(0, 0, 1); for (const as of ['x', 'z']) if (Math.abs(s.n[as]) > 0.9999) { s.n.set(0, 0, 0)[as] = 1; } plokstuma(s); }
  const kerta = (s, k) => { // ar spindulys nuo sienos į pusę k kliudo kitą sieną
    let kl = 0; const vid = (s.v0 + s.v1) / 2;
    for (const f of [0.12, 0.5, 0.88]) { const o = taskas(s, s.u0 + (s.u1 - s.u0) * f, vid, (s.d0 + s.d1) / 2);
      if (sienos.some(q => { if (q === s || q.v0 > vid || q.v1 < vid) return false; const ar = s.n.dot(q.n) * k; if (Math.abs(ar) < 0.05) { return false; } const d = (q.n.dot(q.n) * (q.d0 + q.d1) / 2 - q.n.dot(o)) / ar; if (d < 0.05) return false; const h = o.clone().addScaledVector(s.n, k * d), u = h.dot(q.u); return u > q.u0 - 0.05 && u < q.u1 + 0.05; })) kl++; }
    return kl >= 2;
  };
  for (const s of sienos) {
    const pl = kerta(s, 1), mi = kerta(s, -1), isCentro = Math.sign(taskas(s, (s.u0 + s.u1) / 2, 0, (s.d0 + s.d1) / 2).dot(s.n)) || 1;
    s.isorine = s.savybe ?? (!pl || !mi); s.kaip = s.savybe == null ? 'padėtis' : 'savybė';
    const lauk = pl === mi ? isCentro : pl ? -1 : 1;
    if (lauk < 0) { s.n.negate(); plokstuma(s); }
    s.fasadas = Math.abs(s.n.z) >= Math.abs(s.n.x) ? (s.n.z > 0 ? 'A' : 'C') : (s.n.x > 0 ? 'B' : 'D');
  }
  for (const o of angos) {
    if (!o.siena) { const cc = o.rib.getCenter(new THREE.Vector3()); let maz = 0.6; for (const s of sienos) { const u = cc.dot(s.u), d = Math.abs(cc.dot(s.n) - (s.d0 + s.d1) / 2); if (u > s.u0 && u < s.u1 && cc.y > s.v0 - 0.1 && cc.y < s.v1 + 0.1 && d < maz) { maz = d; o.siena = s; } } }
    if (o.siena) { o.a = ribos(o, o.siena); (o.siena.angos ??= []).push(o); o.isorine = o.siena.isorine; }
  }
  for (const s of sienos) { let pl = 0; trikampiai(s, (n, p) => { if (n.dot(s.n) > 0.95) pl += p; }); s.angos ??= []; const br = plotas(s.konturas), an = s.angos.reduce((q, o) => q + (o.a.u1 - o.a.u0) * (o.a.v1 - o.a.v0), 0); s.taisoma = br > 0 && Math.abs(br - an - pl) / br < 0.1; }
  const isor = sienos.filter(s => s.isorine);
  return { vardas, schema, el, sienos, angos, isor, nam, rib, ...pjuviai(el, isor, angos, nam) };
}
const taskas = (s, u, v, d) => new THREE.Vector3().addScaledVector(s.u, u).addScaledVector(s.n, d).setY(v);
function plokstuma(s) {
  s.u = new THREE.Vector3(s.n.z, 0, -s.n.x); Object.assign(s, { u0: 1e9, u1: -1e9, v0: 1e9, v1: -1e9, d0: 1e9, d1: -1e9 }); const t = [];
  kiekvienaVirsune(s, (p, i) => { const u = p[i] * s.u.x + p[i + 2] * s.u.z, d = p[i] * s.n.x + p[i + 2] * s.n.z, y = p[i + 1]; s.u0 = Math.min(s.u0, u); s.u1 = Math.max(s.u1, u); s.v0 = Math.min(s.v0, y); s.v1 = Math.max(s.v1, y); s.d0 = Math.min(s.d0, d); s.d1 = Math.max(s.d1, d); t.push(V2(u, y)); });
  s.konturas = apvalkalas(t);
}
function ribos(o, s) { const a = { u0: 1e9, u1: -1e9, v0: 1e9, v1: -1e9 }; kiekvienaVirsune(o, (p, i) => { const u = p[i] * s.u.x + p[i + 2] * s.u.z; a.u0 = Math.min(a.u0, u); a.u1 = Math.max(a.u1, u); a.v0 = Math.min(a.v0, p[i + 1]); a.v1 = Math.max(a.v1, p[i + 1]); }); return a; }

// Kur pastatą galima „perpjauti“ ir ištempti nekliudant langų, durų ar sienų galų
function pjuviai(el, isor, angos, nam) {
  const tarpas = (as, min, max) => {
    const r = [min, max]; for (const e of el) if (e.rusis === 'siena' || e.rusis === 'langas' || e.rusis === 'durys') kiekvienaVirsune(e, (p, i) => { if (p[i + as] > min && p[i + as] < max) r.push(p[i + as]); });
    r.sort((a, b) => a - b); let g = [0, (min + max) / 2]; const angoje = v => angos.some(o => o.rib.min.getComponent(as) < v && o.rib.max.getComponent(as) > v);
    for (let i = 1; i < r.length; i++) if (r[i] - r[i - 1] > g[0] && !angoje((r[i] + r[i - 1]) / 2)) g = [r[i] - r[i - 1], (r[i] + r[i - 1]) / 2]; return { vieta: g[1], tarpas: g[0] };
  };
  const p = (a, b, f) => a + (b - a) * f;
  let virs = 0; for (const o of angos) virs = Math.max(virs, o.rib.max.y);
  const viso = Math.max(...isor.map(s => s.v1), 0.1), lubos = Math.max(virs, 0.1) < viso ? tarpas(1, Math.max(virs, 0.1), Math.max(virs + 0.1, Math.min(viso, virs + 0.7))) : { vieta: viso - 0.05, tarpas: 0.1 };
  return { px: tarpas(0, p(nam.min.x, nam.max.x, 0.1), p(nam.min.x, nam.max.x, 0.9)), pz: tarpas(2, p(nam.min.z, nam.max.z, 0.1), p(nam.min.z, nam.max.z, 0.9)), py: lubos };
}

// Pritaiko pasirinktus matmenis: grąžina naują kiekvieno elemento geometriją ir kiekius
export function pritaikyti(M, par) {
  const { px, pz, py } = M, S = p => { if (p.x > px.vieta) p.x += par.ilgis; if (p.z > pz.vieta) p.z += par.plotis; if (p.y > py.vieta) p.y += par.aukstis; p.x -= par.ilgis / 2; p.z -= par.plotis / 2; return p; };
  const v = new THREE.Vector3(), formos = new Map(), info = new Map(), sluoksniai = [];
  const angosDydis = o => { // angos ribos sienos plokštumoje po visų pakeitimų
    const s = o.siena, a = S(taskas(s, o.a.u0, o.a.v0, s.d0)), b = S(taskas(s, o.a.u1, o.a.v1, s.d0)), k = par.angos.get(o.id) || {};
    let u0 = a.dot(s.u), u1 = b.dot(s.u); if (u0 > u1) [u0, u1] = [u1, u0];
    const vid = (u0 + u1) / 2 + (k.du || 0), w = k.w ?? u1 - u0, h = k.h ?? b.y - a.y, v0 = a.y + (k.dv || 0);
    return { u0: vid - w / 2, u1: vid + w / 2, v0, v1: v0 + h, w, h, pradzia: { u0, u1, v0: a.y, v1: b.y } };
  };
  for (const o of M.angos) if (o.siena) info.set(o.id, angosDydis(o));
  for (const e of M.el) {
    const poz = e.dalys.map(d => { const r = new Float32Array(d.poz.length); for (let i = 0; i < r.length; i += 3) S(v.fromArray(d.poz, i)).toArray(r, i); return r; });
    const k = par.angos.get(e.id);
    if (k && e.siena) { const { u: U } = e.siena, d = info.get(e.id), q = d.pradzia; for (const r of poz) for (let i = 0; i < r.length; i += 3) { v.fromArray(r, i); const u = v.dot(U), nu = d.u0 + (u - q.u0) / (q.u1 - q.u0) * d.w; v.addScaledVector(U, nu - u); v.y = d.v0 + (v.y - q.v0) / (q.v1 - q.v0) * d.h; v.toArray(r, i); } }
    formos.set(e, poz);
  }
  const kiek = { fasadai: {}, vidSienos: 0, stogas: 0, perdangos: 0, langai: { n: 0, pl: 0 }, durys: { n: 0, pl: 0 }, vidDurys: { n: 0, pl: 0 } }, pasalinti = new Map();
  for (const s of M.sienos) {
    const kont = s.konturas.map(p => { const w = S(taskas(s, p.x, p.y, s.d1)); return V2(w.dot(s.u), w.y); });
    const br = plotas(kont), an = s.angos.map(o => info.get(o.id)), anPl = an.reduce((q, a) => q + a.w * a.h, 0), d1 = S(taskas(s, s.u0, s.v0, s.d1)).dot(s.n), d0 = d1 - (s.d1 - s.d0);
    info.set(s.id, { bruto: br, neto: br - anPl, angos: anPl, ilgis: Math.max(...kont.map(p => p.x)) - Math.min(...kont.map(p => p.x)), aukstis: Math.max(...kont.map(p => p.y)) - Math.min(...kont.map(p => p.y)), storis: s.d1 - s.d0 });
    if (s.isorine) { const f = (kiek.fasadai[s.fasadas] ??= { sienu: 0, bruto: 0, langai: 0, durys: 0, neto: 0 }); f.sienu++; f.bruto += br; f.neto += br - anPl; s.angos.forEach((o, i) => { f[o.rusis === 'langas' ? 'langai' : 'durys'] += an[i].w * an[i].h; const q = kiek[o.rusis === 'langas' ? 'langai' : 'durys']; q.n++; q.pl += an[i].w * an[i].h; }); }
    else { kiek.vidSienos += br - anPl; s.angos.forEach((o, i) => { if (o.rusis === 'durys') { kiek.vidDurys.n++; kiek.vidDurys.pl += an[i].w * an[i].h; } }); }
    const keista = s.angos.some(o => par.angos.has(o.id));
    const plokste = (nuo, gylis, kont) => {
      const f = new THREE.Shape(kont), ap = Math.min(...kont.map(p => p.y)), kr = Math.min(...kont.map(p => p.x)), de = Math.max(...kont.map(p => p.x)), vi = Math.max(...kont.map(p => p.y)), e = 0.005;
      for (const a of an) { const x0 = Math.max(a.u0, kr + e), x1 = Math.min(a.u1, de - e), y0 = Math.max(a.v0, ap + e), y1 = Math.min(a.v1, vi - e); if (x1 > x0 && y1 > y0) f.holes.push(new THREE.Path([V2(x0, y0), V2(x0, y1), V2(x1, y1), V2(x1, y0)])); }
      const g = new THREE.ExtrudeGeometry(f, { depth: gylis, bevelEnabled: false }); return g.applyMatrix4(new THREE.Matrix4().makeBasis(s.u, new THREE.Vector3(0, 1, 0), s.n).setPosition(s.n.clone().multiplyScalar(nuo)));
    };
    if (keista && s.taisoma) pasalinti.set(s, plokste(d0, d1 - d0, kont));
    if (s.isorine && par.sluoksnis > 0 && s.taisoma) { // ties pastato kampais sluoksnis pratęsiamas, kad neliktų plyšio
      const g = par.sluoksnis / 100, dy = M.nam.getSize(v), pus = (Math.abs(s.u.x) * (dy.x + par.ilgis) + Math.abs(s.u.z) * (dy.z + par.plotis)) / 2;
      sluoksniai.push(plokste(d1 + 0.002, g, kont.map(p => pus - Math.abs(p.x) < 0.7 && s.konturas.length < 5 && s.konturas.length !== 3 ? V2(Math.sign(p.x) * (pus + g), p.y) : p)));
    }
  }
  for (const e of M.el) if (e.rusis === 'stogas' || e.rusis === 'perdanga') trikampiai(e, (n, pl) => { if (e.rusis === 'stogas' ? n.y > 0.15 : n.y > 0.95) kiek[e.rusis === 'stogas' ? 'stogas' : 'perdangos'] += pl; }, formos.get(e));
  const ma = M.nam.getSize(new THREE.Vector3());
  kiek.matmenys = { ilgis: ma.x + par.ilgis, plotis: ma.z + par.plotis, aukstis: ma.y + par.aukstis };
  kiek.fasadasNeto = Object.values(kiek.fasadai).reduce((s, f) => s + f.neto, 0); kiek.fasadasBruto = Object.values(kiek.fasadai).reduce((s, f) => s + f.bruto, 0);
  return { formos, perdarytos: pasalinti, sluoksniai, info, kiekiai: kiek };
}
