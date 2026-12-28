// IFC pastato logika: išorinės sienos, langai, durys, matmenų keitimas, kiekiai.
// Failą perskaito skaitymas.js (atskiroje gijoje); čia nėra piešimo, tik duomenys (metrais, y – aukštyn).
import * as THREE from 'three';
import { zymetiPagalSudeti } from './sudetis.js';
import { laukoPaieska } from './laukas.js';
import { grinduPlanas, stogoDalis } from './grindys.js';
import { sienuPavirsiai } from './plokstumos.js';

const V2 = (x, y) => new THREE.Vector2(x, y);
export const bendra = { model: null, par: null }; // paskutinis atidarytas pastatas (naudoja ir sąmatos demo)
export const pradiniaiPar = () => ({ ilgis: 0, plotis: 0, aukstis: 0, sluoksnis: 0, angos: new Map() });

export async function gautiPavyzdi(failas = 'pavyzdys.ifc', vardas = 'Pavyzdinis namas', pranesti) {
  const r = await fetch(new URL('../../demo/ifc-skaitytuvas/' + failas, import.meta.url));
  if (!r.ok) throw new Error('Pavyzdinis failas nerastas.');
  return atidaryti(new Uint8Array(await r.arrayBuffer()), vardas, pranesti);
}

let gija = null, eilesNr = 0; const laukia = new Map();
function siustiGijai(baitai, pranesti) {
  if (!gija) {
    gija = new Worker(new URL('./darbininkas.js', import.meta.url), { type: 'module' });
    gija.onmessage = ({ data: d }) => { const l = laukia.get(d.nr); if (!l) return; if (d.eiga) return l.pranesti(d.eiga, d.n); laukia.delete(d.nr); d.klaida ? l.ne(new Error(d.klaida)) : l.taip(d.r); };
    gija.onerror = () => { gija.terminate(); gija = null; for (const l of laukia.values()) l.ne(new Error('Failas per didelis šiam įrenginiui arba sugadintas.')); laukia.clear(); };
  }
  return new Promise((taip, ne) => { const nr = ++eilesNr; laukia.set(nr, { taip, ne, pranesti }); gija.postMessage({ nr, baitai }, [baitai.buffer]); });
}
export const nutraukti = () => { gija?.terminate(); gija = null; laukia.clear(); };

export async function atidaryti(baitai, vardas, pranesti = () => {}) {
  const t0 = performance.now(), r = await siustiGijai(baitai, pranesti);
  pranesti('Ieškoma, kurios sienos išorinės'); await new Promise(t => setTimeout(t));
  const M = analizuoti(r, vardas); M.laikas = performance.now() - t0; return M;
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

const RIBA = 0.3; // kokia sienos dalis turi matyti lauką, kad ji būtų laikoma fasadu
export function analizuoti(duom, vardas, kartoti = false) {
  const el = duom.el, sienos = el.filter(e => e.rusis === 'siena'), stiklai = el.filter(e => e.rusis === 'stiklas'), angos = el.filter(e => e.rusis === 'langas' || e.rusis === 'durys'), pagal = new Map(el.map(e => [e.id, e]));
  // Vyraujanti vertikalių paviršių kryptis
  const normale = e => { const k = new Map(); let viso = 0; trikampiai(e, (n, pl) => { if (Math.abs(n.y) > 0.3) return; viso += pl; let a = Math.atan2(n.z, n.x); if (a < 0) a += Math.PI; const r = Math.round(a / Math.PI * 90) % 90, x = k.get(r) || [0, a]; x[0] += pl; k.set(r, x); }); const g = [...k.values()].sort((a, b) => b[0] - a[0])[0]; return g ? { kampas: g[1], pl: g[0], dalis: g[0] / viso } : null; };
  // Pasukam pastatą išilgai ašių
  const krypt = new Map(); for (const s of [...sienos, ...stiklai]) { s.norm = normale(s); if (s.norm) { const r = Math.round((s.norm.kampas % (Math.PI / 2)) * 180 / Math.PI) % 90, x = krypt.get(r) || [0, s.norm.kampas % (Math.PI / 2)]; x[0] += s.norm.pl; krypt.set(r, x); } }
  const pasuk = [...krypt.values()].sort((a, b) => b[0] - a[0])[0]?.[1] ?? 0, c = Math.cos(pasuk), sn = Math.sin(pasuk);
  const rib = new THREE.Box3(), t = new THREE.Vector3(), yraSienu = sienos.length + stiklai.length > 0, nam = new THREE.Box3();
  for (const e of el) kiekvienaVirsune(e, (p, i) => { const x = p[i] * c + p[i + 2] * sn, z = -p[i] * sn + p[i + 2] * c; p[i] = x; p[i + 2] = z; if (e.rusis === 'sklypas') return; rib.expandByPoint(t.set(x, p[i + 1], z)); if (yraSienu ? e.rusis === 'siena' || e.rusis === 'stiklas' : true) nam.expandByPoint(t); });
  if (rib.isEmpty()) { for (const e of el) kiekvienaVirsune(e, (p, i) => rib.expandByPoint(t.fromArray(p, i))); }
  if (nam.isEmpty()) nam.copy(rib);
  const cx = (nam.min.x + nam.max.x) / 2, cz = (nam.min.z + nam.max.z) / 2, y0 = nam.min.y;
  for (const e of el) { e.rib = new THREE.Box3(); kiekvienaVirsune(e, (p, i) => { p[i] -= cx; p[i + 1] -= y0; p[i + 2] -= cz; e.rib.expandByPoint(t.fromArray(p, i)); }); }
  nam.translate(t.set(-cx, -y0, -cz)); rib.translate(t); (duom.perejimai ??= []).push({ c, sn, cx, y0, cz }); // kaip grįžti į failo koordinates
  // Kiekvienos sienos plokštuma: u – išilgai, v – aukštyn, n – į lauką
  for (const s of [...sienos, ...stiklai]) {
    const nn = normale(s); s.n = nn ? new THREE.Vector3(Math.cos(nn.kampas), 0, Math.sin(nn.kampas)) : new THREE.Vector3(0, 0, 1); for (const as of ['x', 'z']) if (Math.abs(s.n[as]) > 0.9999) s.n.set(0, 0, 0)[as] = 1; plokstuma(s);
    s.plokscia = !!nn && nn.dalis > (s.rusis === 'stiklas' ? 0.35 : 0.5) && s.d1 - s.d0 < 1.5; Object.assign(s, { ux: s.u.x, uz: s.u.z, nx: s.n.x, nz: s.n.z, angos: [] });
  }
  // Užliejimas iš lauko
  const kliutys = el.filter(e => ['langas', 'durys'].includes(e.rusis) || /^IFC(COLUMN|PLATE|MEMBER|BUILDINGELEMENTPROXY)/.test(e.tipas)).map(e => ({ id: e.id, dalys: e.dalys, v0: e.rib.min.y, v1: e.rib.max.y }));
  const lauk = yraSienu ? laukoPaieska({ sienos: [...sienos, ...stiklai], angos: angos.map(o => { o.v0 = o.rib.min.y; o.v1 = o.rib.max.y; return o; }), barjerai: kliutys, langai: new Set(el.filter(e => ['langas', 'durys'].includes(e.rusis)).map(e => e.id)), stogai: el.filter(e => e.rusis === 'stogas').map(e => ({ id: e.id, dalys: e.dalys, v0: e.rib.min.y, v1: e.rib.max.y })), dangos: el.filter(e => e.rusis === 'perdanga' || e.rusis === 'stogas' || (e.rusis === 'kita' && /COVERING|PLATE|PROXY|CHIMNEY/.test(e.tipas)) || e.rusis === 'stiklas'), rib: { x0: nam.min.x, x1: nam.max.x, z0: nam.min.z, z1: nam.max.z } }) : null;
  const uzdaras = !!lauk && lauk.vidus > 8;
  for (const s of [...sienos, ...stiklai]) {
    const L = s.laukas ?? { pl: 0, mi: 0 }, didz = Math.max(L.pl, L.mi), isCentro = Math.sign(taskas(s, (s.u0 + s.u1) / 2, 0, (s.d0 + s.d1) / 2).dot(s.n)) || 1;
    s.lauke = didz; s.padetis = didz >= (s.u1 - s.u0 < 1 ? 0.2 : RIBA) && !(uzdaras && s.savybe === false && s.dalis < 0.6); /* kai lauke tik nedidelė dalis (pertvara kyšo virš žemesnio stogo), sprendžia failo savybė */ s.laisva = Math.min(L.pl, L.mi) > 0.6 || !!s.neriboja;
    // Sprendžia padėtis pastate, nes failo savybė IsExternal dažnai netiksli; jos klausoma, kai pastatas neuždaras
    s.isorine = uzdaras || s.savybe == null ? s.padetis : s.savybe; s.kaip = uzdaras || s.savybe == null ? 'padėtis' : 'savybė'; s.nesutampa = s.savybe != null && s.savybe !== s.isorine; s.fasadine = s.isorine;
    if ((Math.abs(L.pl - L.mi) < 0.1 ? isCentro : L.pl > L.mi ? 1 : -1) < 0) { s.n.negate(); plokstuma(s); Object.assign(s, { ux: s.u.x, uz: s.u.z, nx: s.n.x, nz: s.n.z }); }
    s.fasadas = Math.abs(s.n.z) >= Math.abs(s.n.x) ? (s.n.z > 0 ? 'A' : 'C') : (s.n.x > 0 ? 'B' : 'D');
  }
  // Sklypo sienos (tvoros, atraminės): stovi pačios, patalpų neriboja. Jos atskiriamos, o pastatas skaičiuojamas iš naujo be jų
  const sklypoS = el.filter(e => e.rusis === 'sklypoSiena');
  if (uzdaras && lauk.suStogu && !kartoti) {
    const zeme = Math.min(...sienos.map(s => s.v0)), antKo = s => s.v0 > zeme + 2 && el.some(e => e !== s && e.rusis !== 'sklypas' && Math.abs(e.rib.max.y - s.v0) < 0.35 && e.rib.min.x < s.rib.max.x && e.rib.max.x > s.rib.min.x && e.rib.min.z < s.rib.max.z && e.rib.max.z > s.rib.min.z); // balkono ar stogo sienelė stovi ant pastato
    const atsk = sienos.filter(s => s.laisva && s.stoviPati && !antKo(s) && !angos.some(o => o.rusis === 'langas' && o.seimininkas === s.id));
    if (atsk.length && atsk.length < sienos.length) { for (const s of atsk) s.rusis = 'sklypoSiena'; return analizuoti(duom, vardas, true); }
  }
  for (const s of sklypoS) { plokstuma(s); Object.assign(s, { ux: s.u.x, uz: s.u.z, nx: s.n.x, nz: s.n.z, angos: [], isorine: false, padetis: false, fasadine: false, taisoma: false, nesutampa: false, ismatuotas: 0 }); trikampiai(s, (n, p) => { if (n.dot(s.n) > 0.95) s.ismatuotas += p; }); s.fasadas = Math.abs(s.n.z) >= Math.abs(s.n.x) ? (s.n.z > 0 ? 'A' : 'C') : (s.n.x > 0 ? 'B' : 'D'); }
  // Intarpas kitos sienos angoje (pvz., spalvotas skydas prie lango): išorinis, jei priešais jį tos sienos paviršiaus nėra
  if (uzdaras) for (const s of sienos) {
    const trumpa = s.u1 - s.u0 < 0.7 && s.d1 - s.d0 < 0.7, n0 = s.n.clone(); // trumpo skydo storis gali būti didesnis už plotį, tad jo kryptis imama iš didžiosios sienos
    if (s.isorine || !s.plokscia || (s.lauke > 0.05 && !trumpa) || (s.u1 - s.u0) * (s.v1 - s.v0) > 15) continue;
    for (const E of sienos) {
      if (E === s || !E.isorine || !E.plokscia || !E.rib.intersectsBox(s.rib)) continue;
      if (Math.abs(E.n.dot(s.n)) < 0.99) { if (!trumpa || Math.abs(E.n.dot(s.n)) > 0.05 || E.u1 - E.u0 < 1.2) continue; s.n.copy(E.n); plokstuma(s); }
      const r = ribos(s, E), z = E.n.dot(s.n) > 0 ? [s.d0, s.d1] : [-s.d1, -s.d0]; if (r.u0 < E.u0 - 0.02 || r.u1 > E.u1 + 0.02 || r.v0 < E.v0 - 0.02 || r.v1 > E.v1 + 0.02 || z[1] < E.d0 + 0.02 || z[1] > E.d1 + 0.1) continue;
      let atviri = 0; for (const [a, b] of [[0.5, 0.5], [0.25, 0.3], [0.75, 0.7], [0.25, 0.7], [0.75, 0.3]]) if (!dengia(E, r.u0 + (r.u1 - r.u0) * a, r.v0 + (r.v1 - r.v0) * b, z[1])) atviri++;
      if (atviri < 4) continue;
      if (E.n.dot(s.n) < 0) { s.n.negate(); plokstuma(s); Object.assign(s, { ux: s.u.x, uz: s.u.z, nx: s.n.x, nz: s.n.z }); }
      Object.assign(s, { ux: s.u.x, uz: s.u.z, nx: s.n.x, nz: s.n.z }); s.isorine = s.padetis = s.fasadine = true; s.lauke = atviri / 5; s.fasadas = E.fasadas; s.nesutampa = s.savybe === false; break;
    }
    if (!s.isorine && Math.abs(n0.dot(s.n)) < 0.99) { s.n.copy(n0); plokstuma(s); }
  }
  // Dviguba siena: vidinis sluoksnis, kurį iš lauko beveik visą dengia kitas fasado sluoksnis, antrą kartą į fasadą neskaičiuojamas
  if (uzdaras) for (const s of sienos) {
    if (!s.isorine || !s.plokscia || s.laisva) continue; const pries = [];
    for (const E of [...sienos, ...stiklai]) {
      if (E === s || !E.isorine || E.sluoksnis || !E.plokscia || Math.abs(E.n.dot(s.n)) < 0.99) continue;
      const d0 = E.n.dot(s.n) > 0 ? E.d0 : -E.d1; if (d0 < s.d1 - 0.05 || d0 > s.d1 + 0.45) continue;
      const k = E.u.dot(s.u) > 0, u0 = k ? E.u0 : -E.u1, u1 = k ? E.u1 : -E.u0; if (u1 > s.u0 && u0 < s.u1 && E.v1 > s.v0 && E.v0 < s.v1) pries.push([u0, u1, E.v0, E.v1]);
    }
    if (!pries.length) continue; let n = 0; for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { const u = s.u0 + (s.u1 - s.u0) * (i + 0.5) / 12, v = s.v0 + (s.v1 - s.v0) * (j + 0.5) / 12; if (pries.some(q => u > q[0] && u < q[1] && v > q[2] && v < q[3])) n++; }
    if (n >= 86) { s.isorine = s.padetis = s.fasadine = false; s.sluoksnis = true; s.nesutampa = s.savybe === true; }
  }
  // Kurioje sienoje yra langas ar durys
  for (const o of angos) {
    const h = pagal.get(o.seimininkas), cc = o.rib.getCenter(new THREE.Vector3()); o.stoge = /ROOF|SLAB/.test(o.seimTipas ?? '');
    o.sklypo = h?.rusis === 'sklypoSiena'; if (o.sklypo) { o.isorine = false; o.lauke = 1; continue; } // vartai tvoroje
    if (h && (h.rusis === 'siena' || h.rusis === 'stiklas')) o.siena = h;
    const tinka = (s, D) => { const u = cc.dot(s.u), d = cc.dot(s.n); if (u < s.u0 - 0.05 || u > s.u1 + 0.05 || cc.y < s.v0 - 0.1 || cc.y > s.v1 + 0.1) return null; const [a, b] = gylis(o, s); if (a > b * 0.8 && a > 0.3) return null; // stovi skersai sienos
       const at = d < s.d0 ? s.d0 - d : d > s.d1 ? d - s.d1 : 0; return at < D ? at : null; };
    if (!o.siena && !o.stoge) { let maz = 0.45; for (const s of [...sienos, ...stiklai]) if (s.plokscia) { const d = tinka(s, maz); if (d != null) { maz = d; o.siena = s; o.kaipRasta = 'padėtis'; if (!d) break; } } }
    // Kelių sluoksnių siena: anga priskiriama ir tam sluoksniui, kuris matomas iš lauko
    o.fasSiena = o.siena?.fasadine ? o.siena : null;
    if (!o.fasSiena && !o.stoge) { let maz = 0.7; for (const s of [...sienos, ...stiklai]) if (s.fasadine && s.plokscia && (!o.siena || Math.abs(s.n.dot(o.siena.n)) > 0.95)) { const d = tinka(s, maz); if (d != null) { maz = d; o.fasSiena = s; } } if (o.fasSiena && (o.laukas?.pl ?? 0) < 0.15 && maz > 0.3) o.fasSiena = null; }
    o.lauke = o.laukas?.pl ?? 0; o.isorine = !o.stoge && !!(o.fasSiena || (o.siena ? o.siena.isorine : o.lauke > 0.2 || (!uzdaras && o.savybe)) || (uzdaras && o.lauke > 0.45)); delete o.pj;
    if (o.fasSiena && o.fasSiena !== o.siena) (o.fasSiena.papAngos ??= []).push(o);
    if (o.siena) { o.a = ribos(o, o.siena); o.siena.angos.push(o); }
  }
  // Ta pati anga kartais įrašyta du kartus (pvz., montavimo rėmas ir pats langas) – skaičiuojama viena
  const tur = r => (r.max.x - r.min.x + 0.3) * (r.max.y - r.min.y) * (r.max.z - r.min.z + 0.3), pagalX = [...angos].sort((a, b) => a.rib.min.x - b.rib.min.x);
  const detale = o => Math.min(o.rib.max.y - o.rib.min.y, Math.max(o.rib.max.x - o.rib.min.x, o.rib.max.z - o.rib.min.z)) < 0.2; // rėmo juosta, įrašyta kaip atskiras langas
  const gr = pagalX.map((_, i) => i), sak = i => { while (gr[i] !== i) i = gr[i] = gr[gr[i]]; return i; }, dt = pagalX.map(detale), prie = new Map();
  for (let i = 0; i < pagalX.length; i++) for (let j = i + 1; j < pagalX.length; j++) {
    const p = pagalX[i], q = pagalX[j]; if (q.rib.min.x > p.rib.max.x + 0.3) break;
    const persid = (as, k = 0.3) => Math.min(p.rib.max[as], q.rib.max[as]) - Math.max(p.rib.min[as], q.rib.min[as]) + k, x = persid('x'), y = persid('y', 0), z = persid('z'); if (x <= 0 || z <= 0 || y < -0.06) continue;
    if (x * Math.max(0, y) * z > 0.6 * Math.max(tur(p.rib), tur(q.rib))) gr[sak(j)] = sak(i);
    else if (dt[i] !== dt[j] && p.rusis === q.rusis && x > 0.2 && z > 0.2) { const [m, d] = dt[i] ? [i, j] : [j, i], t = x * z * (y + 0.1), g = prie.get(m); if (!g || g[1] < t) prie.set(m, [d, t]); } // juosta prijungiama prie vienos angos ir niekada nesujungia dviejų
  }
  const liek = new Map(), geresne = (p, q) => detale(p) !== detale(q) ? !detale(p) : p.isorine !== q.isorine ? p.isorine : !p.siena !== !q.siena ? !!p.siena : tur(p.rib) >= tur(q.rib); // iš grupės lieka viena: ne rėmo juosta, išorinė, turinti sieną, didžiausia
  pagalX.forEach((o, i) => { const k = sak(prie.get(i)?.[0] ?? i), g = liek.get(k); if (!g) liek.set(k, o); else if (geresne(g, o)) o.dubliuota = true; else { g.dubliuota = true; liek.set(k, o); } });
  for (const s of sienos) {
    let pl = 0; trikampiai(s, (n, p) => { if (n.dot(s.n) > 0.95) pl += p; }); const br = plotas(s.konturas), an = s.angos.reduce((q, o) => q + (o.a.u1 - o.a.u0) * (o.a.v1 - o.a.v0), 0);
    s.taisoma = s.plokscia && s.konturas.length >= 3 && br > 0 && Math.abs(br - an - pl) / br < 0.1; s.ismatuotas = pl;
    if (!s.plokscia && s.fasadine && lauk) { pl = 0; const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(); for (const d of s.dalys) for (let i = 0; i < d.idx.length; i += 3) { A.fromArray(d.poz, d.idx[i] * 3); B.fromArray(d.poz, d.idx[i + 1] * 3); C.fromArray(d.poz, d.idx[i + 2] * 3); const cn = A.clone().add(B).add(C).divideScalar(3); N.crossVectors(B.sub(A), C.sub(A)); const p = N.length() / 2; if (p < 1e-7) continue; N.normalize(); if (Math.abs(N.y) > 0.3 || !s.pj.length) continue; const pj = s.pj.reduce((x, y) => Math.abs(y.y - cn.y) < Math.abs(x.y - cn.y) ? y : x); if (lauk.arLauke(pj, cn.x, cn.z, N.x, N.z, s.id)) pl += p; } s.ismatuotas = pl; }
    delete s.pj;
  }
  for (const s of stiklai) delete s.pj;
  sienuPavirsiai([...sienos, ...stiklai], lauk); // kurie sienų paviršiai atsukti į lauką – fasadų parametrams
  const spalvos = new Set(); for (const e of el) for (const d of e.dalys) spalvos.add(d.spalva.map(x => Math.round(x * 20)).join());
  // Aukštai, kuriuose yra sienų ar angų, iš apačios į viršų; lygis – žemiausia jų vieta. 0 – elementai, kuriems faile aukštas nenurodytas
  const auksto = [...sienos, ...stiklai, ...angos], aukstai = duom.aukstai.map(a => { const v = auksto.filter(s => s.aukstas === a.id), w = v.some(s => s.rusis === 'siena') ? v.filter(s => s.rusis === 'siena') : v; return { id: a.id, vardas: a.vardas || 'Aukštas be pavadinimo', irasytas: +a.lygis || 0, lygis: Math.min(...w.map(s => s.rib.min.y)), sienu: v.length }; }).filter(a => a.sienu).sort((p, q) => p.irasytas - q.irasytas || p.lygis - q.lygis);
  const yraA = new Set(aukstai.map(a => a.id)); for (const e of el) if (!yraA.has(e.aukstas)) e.aukstas = 0;
  if (aukstai.length && auksto.some(e => !e.aukstas)) aukstai.push({ id: 0, vardas: 'Aukštas nenurodytas', lygis: 0, sienu: auksto.filter(e => !e.aukstas).length });
  zymetiPagalSudeti(sienos); const isor = sienos.filter(s => s.isorine), suSav = sienos.filter(s => s.savybe != null);
  const M = { vardas, schema: duom.schema, programa: duom.programa, el, sienos, sklypoS, stiklai, angos, isor, aukstai, uzdaras, spalvota: spalvos.size > 2, nam, rib, duom, tinklelis: lauk && { c: lauk.c, pjuviai: lauk.pjuviai, vidus: lauk.vidus },
    sutapimas: { n: suSav.length, taip: suSav.filter(s => s.savybe === s.padetis).length } };
  Object.assign(M, pjuviai(el, isor, angos, nam)); M.grindys = grinduPlanas(el, sienos, lauk, uzdaras, nam, angos); M.grindys.augimas = M.grindys.ties?.(M.px.vieta, M.pz.vieta) ?? [0, 0]; delete M.grindys.ties; M.stogoDalis = stogoDalis(el);
  return M;
}
const gylis = (o, s) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; kiekvienaVirsune(o, (p, i) => { const n = p[i] * s.n.x + p[i + 2] * s.n.z, u = p[i] * s.u.x + p[i + 2] * s.u.z; a = Math.min(a, n); b = Math.max(b, n); c = Math.min(c, u); d = Math.max(d, u); }); return [b - a, d - c]; }; // [storis skersai sienos, plotis išilgai]
// Ar sienos E paviršius dengia tašką (u, v), žiūrint iš lauko
function dengia(E, u, v, d) {
  for (const { poz: p, idx } of E.dalys) for (let i = 0; i < idx.length; i += 3) {
    const t = [0, 1, 2].map(k => { const j = idx[i + k] * 3; return [p[j] * E.u.x + p[j + 2] * E.u.z, p[j + 1], p[j] * E.n.x + p[j + 2] * E.n.z]; }), [A, B, C] = t; if (Math.max(A[2], B[2], C[2]) < d + 0.01) continue;
    const det = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]); if (Math.abs(det) < 1e-7) continue;
    const a = ((u - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (v - A[1])) / det, b = ((B[0] - A[0]) * (v - A[1]) - (u - A[0]) * (B[1] - A[1])) / det;
    if (a >= 0 && b >= 0 && a + b <= 1 && A[2] + a * (B[2] - A[2]) + b * (C[2] - A[2]) > d + 0.01) return true;
  }
  return false;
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
  let virs = 0; for (const o of angos) if (!o.stoge) virs = Math.max(virs, o.rib.max.y);
  const viso = isor.reduce((q, s) => Math.max(q, s.v1), 0.1), lubos = Math.max(virs, 0.1) < viso ? tarpas(1, Math.max(virs, 0.1), Math.max(virs + 0.1, Math.min(viso, virs + 0.7))) : { vieta: viso - 0.05, tarpas: 0.1 };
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
    if (k && e.siena && info.has(e.id)) { const { u: U } = e.siena, d = info.get(e.id), q = d.pradzia; for (const r of poz) for (let i = 0; i < r.length; i += 3) { v.fromArray(r, i); const u = v.dot(U), nu = d.u0 + (u - q.u0) / (q.u1 - q.u0) * d.w; v.addScaledVector(U, nu - u); v.y = d.v0 + (v.y - q.v0) / (q.v1 - q.v0) * d.h; v.toArray(r, i); } }
    formos.set(e, poz);
  }
  const kiek = { fasadai: {}, vidSienos: 0, vidSluoksnis: 0, stogas: 0, perdangos: 0, langai: { n: 0, pl: 0 }, durys: { n: 0, pl: 0 }, vidDurys: { n: 0, pl: 0 }, stiklas: { n: 0, pl: 0 }, stogoLangai: 0, sklypoSienos: { n: 0, pl: 0 }, aukstai: new Map(M.aukstai.map(a => [a.id, { neto: 0, langai: 0, durys: 0, stiklas: 0, vidSienos: 0 }])) }, pasalinti = new Map();
  const fasadas = r => (kiek.fasadai[r] ??= { sienu: 0, bruto: 0, langai: 0, durys: 0, stiklas: 0, neto: 0 });
  const auk = (e, r, x) => { const a = kiek.aukstai.get(e.aukstas); if (a) a[r] += x; };
  for (const s of M.sienos) {
    const kont = s.konturas.map(p => { const w = S(taskas(s, p.x, p.y, s.d1)); return V2(w.dot(s.u), w.y); });
    const br = plotas(kont), tikros = s.angos.filter(o => !o.dubliuota), an = tikros.map(o => info.get(o.id)), d1 = S(taskas(s, s.u0, s.v0, s.d1)).dot(s.n), d0 = d1 - (s.d1 - s.d0);
    // Anga, priklausanti kitam tos pačios sienos sluoksniui, čia irgi yra skylė
    const pap = (s.papAngos ?? []).filter(o => !o.dubliuota).map(o => { const r = ribos(o, s), x = Math.max(0, Math.min(r.u1, s.u1) - Math.max(r.u0, s.u0)), y = Math.max(0, Math.min(r.v1, s.v1) - Math.max(r.v0, s.v0)); return x * y; }).reduce((q, x) => q + x, 0);
    const anPl = an.reduce((q, a) => q + a.w * a.h, 0) + pap, pokytis = br - plotas(s.konturas);
    const netoV = s.plokscia && (s.taisoma || s.ismatuotas > br) ? Math.max(0, br - anPl) : Math.max(0, s.ismatuotas + pokytis), brV = s.plokscia ? br : netoV + anPl;
    info.set(s.id, { kont, d0, d1, bruto: brV, neto: netoV, angos: anPl, ilgis: s.plokscia ? Math.max(...kont.map(p => p.x)) - Math.min(...kont.map(p => p.x)) : null, aukstis: Math.max(...kont.map(p => p.y)) - Math.min(...kont.map(p => p.y)), storis: s.plokscia ? s.d1 - s.d0 : null, matoma: s.lauke, fasade: 0 });
    if (s.isorine) { const f = fasadas(s.fasadas), k = !M.uzdaras || s.lauke > 0.8 || par.rankiniu?.has(s.id) ? 1 : s.lauke; f.sienu++; info.get(s.id).fasade = netoV * k; f.neto += netoV * k; f.bruto += netoV * k; auk(s, 'neto', netoV * k); } // iš dalies uždengtos sienos skaičiuojama tik matoma dalis
    else { kiek.vidSienos += netoV; if (s.sluoksnis) kiek.vidSluoksnis += netoV; auk(s, 'vidSienos', netoV); }
    const keista = s.angosKeistos || s.angos.some(o => par.angos.has(o.id));
    const plokste = (nuo, gylis, kont) => {
      const f = new THREE.Shape(kont), ap = Math.min(...kont.map(p => p.y)), kr = Math.min(...kont.map(p => p.x)), de = Math.max(...kont.map(p => p.x)), vi = Math.max(...kont.map(p => p.y)), e = 0.005;
      for (const a of an) { const x0 = Math.max(a.u0, kr + e), x1 = Math.min(a.u1, de - e), y0 = Math.max(a.v0, ap + e), y1 = Math.min(a.v1, vi - e); if (x1 > x0 && y1 > y0) f.holes.push(new THREE.Path([V2(x0, y0), V2(x0, y1), V2(x1, y1), V2(x1, y0)])); }
      const g = new THREE.ExtrudeGeometry(f, { depth: gylis, bevelEnabled: false }); return g.applyMatrix4(new THREE.Matrix4().makeBasis(s.u, new THREE.Vector3(0, 1, 0), s.n).setPosition(s.n.clone().multiplyScalar(nuo)));
    };
    if (keista && s.taisoma) pasalinti.set(s, plokste(d0, d1 - d0, kont));
    if (s.isorine && par.sluoksnis > 0 && s.taisoma && !s.laisva) { // ties pastato kampais sluoksnis pratęsiamas, kad neliktų plyšio
      const g = par.sluoksnis / 100, dy = M.nam.getSize(v), pus = (Math.abs(s.u.x) * (dy.x + par.ilgis) + Math.abs(s.u.z) * (dy.z + par.plotis)) / 2;
      sluoksniai.push(plokste(d1 + 0.002, g, kont.map(p => pus - Math.abs(p.x) < 0.7 && s.konturas.length < 5 && s.konturas.length !== 3 ? V2(Math.sign(p.x) * (pus + g), p.y) : p)));
    }
  }
  for (const s of M.sklypoS) { info.set(s.id, { bruto: s.ismatuotas, neto: s.ismatuotas, angos: 0, ilgis: s.u1 - s.u0, aukstis: s.v1 - s.v0, storis: s.d1 - s.d0, matoma: 1 }); kiek.sklypoSienos.n++; kiek.sklypoSienos.pl += s.ismatuotas; }
  for (const s of M.stiklai) { const pl = plotas(s.konturas.map(p => { const w = S(taskas(s, p.x, p.y, s.d1)); return V2(w.dot(s.u), w.y); })); info.set(s.id, { bruto: pl, neto: pl, angos: 0, ilgis: s.u1 - s.u0, aukstis: s.v1 - s.v0, storis: s.d1 - s.d0, matoma: s.lauke }); if (s.isorine) { const f = fasadas(s.fasadas); f.stiklas += pl; f.bruto += pl; kiek.stiklas.n++; kiek.stiklas.pl += pl; auk(s, 'stiklas', pl); } }
  for (const o of M.angos) {
    if (o.dubliuota || o.sklypo) continue; if (o.stoge) { if (o.rusis === 'langas') kiek.stogoLangai++; continue; }
    let i = info.get(o.id); if (!i) { const d = o.rib.getSize(v); i = { w: Math.max(d.x, d.z), h: d.y }; info.set(o.id, i); }
    const pl = i.w * i.h, L = o.rusis === 'langas';
    if (o.isorine) { const q = kiek[L ? 'langai' : 'durys'], s = o.fasSiena ?? o.siena; q.n++; q.pl += pl; auk(o, L ? 'langai' : 'durys', 1); if (s && s.rusis !== 'stiklas') { const f = fasadas(s.fasadas); f[L ? 'langai' : 'durys'] += pl; f.bruto += pl; } }
    else if (!L) { kiek.vidDurys.n++; kiek.vidDurys.pl += pl; }
  }
  for (const e of M.el) if (e.rusis === 'stogas' || e.rusis === 'perdanga') trikampiai(e, (n, pl) => { if (e.rusis === 'stogas' ? n.y > 0.15 : n.y > 0.95) kiek[e.rusis === 'stogas' ? 'stogas' : 'perdangos'] += pl; }, formos.get(e));
  kiek.stogas *= M.stogoDalis; // sluoksniai vienas po kitu skaičiuojami vieną kartą
  kiek.grindys = Math.max(0, M.grindys.plotas + par.ilgis * M.grindys.augimas[0] + par.plotis * M.grindys.augimas[1]);
  const ma = M.nam.getSize(new THREE.Vector3());
  kiek.matmenys = { ilgis: ma.x + par.ilgis, plotis: ma.z + par.plotis, aukstis: ma.y + par.aukstis };
  kiek.fasadasNeto = Object.values(kiek.fasadai).reduce((s, f) => s + f.neto, 0); kiek.fasadasBruto = Object.values(kiek.fasadai).reduce((s, f) => s + f.bruto, 0);
  return { formos, perdarytos: pasalinti, sluoksniai, info, kiekiai: kiek, pakelta: par.aukstis || 0 };
}

// Žmogaus pataisymas: ši siena (ne) išorinė. Kartu persiskaičiuoja ir jos langai bei durys
export function pataisytiSiena(M, id, isorine, par) {
  const s = [...M.sienos, ...M.stiklai, ...M.sklypoS].find(q => q.id === id); if (!s) return;
  if (s.rusis === 'sklypoSiena') { s.rusis = 'siena'; s.lauke = 1; M.sklypoS = M.sklypoS.filter(q => q !== s); M.sienos.push(s); }
  s.isorine = s.fasadine = isorine; s.kaip = 'ranka'; (par.rankiniu ??= new Map()).set(id, isorine);
  for (const o of M.angos) if (o.siena === s || o.fasSiena === s) { if (!isorine && o.fasSiena === s) o.fasSiena = null; if (isorine && !o.fasSiena) o.fasSiena = s; o.isorine = !!o.fasSiena; }
  M.isor = M.sienos.filter(q => q.isorine);
}
