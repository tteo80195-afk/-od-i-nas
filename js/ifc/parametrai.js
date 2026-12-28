// Parametrai fasado sistemai: dydžiai, kurių reikia fasado skydų programai, su atsekamumu iki IFC elemento (GlobalId).
// Taisyklė: ko faile nėra, tas lieka null ir patenka į „missing“. Nieko nespėjama. Visi dydžiai metrais ir laipsniais,
// koordinatės – failo pasaulio koordinatės (x, y – planas, z – aukštyn).
import { plokstumaTies, KAMPAS, grupuoti, suvestiKampus, taskas3 } from './plokstumos.js';
import { pjuvis } from './laukas.js';

export const VERSIJA = '1.0';
const ap = (x, d = 4) => x == null || !Number.isFinite(x) ? null : +(+x).toFixed(d) + 0, LAIP = 180 / Math.PI;
const N8 = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
// Radimo būdai: kodas → paaiškinimas (rodomas ir žmogui)
export const BUDAI = {
  sienu_pavirsiai: 'Iš išorinių sienų paviršių, atsuktų į lauką',
  sienos_lankas: 'Lenktos sienos paviršiaus ilgis pjūvyje',
  perdangu_krastai: 'Iš perdangų kraštų, nes išorinių sienų faile nėra',
  geometrija: 'Išmatuota iš elemento geometrijos',
  geometrija_ir_aprasas: 'Išmatuota iš geometrijos ir sutampa su aprašu faile',
  elementu_virsus_apacia: 'Nuo žemiausio iki aukščiausio pastato elemento',
  nuo_nulinio_lygio: 'Nuo ±0,00 aukšto lygio iki aukščiausio elemento',
  aukstu_lygiai: 'Iš aukštų įrašų faile',
  true_north: 'Iš failo įrašo TrueNorth',
  map_conversion: 'Iš failo įrašo IfcMapConversion',
  ifc_site: 'Iš failo įrašo IfcSite',
};
// Kodėl pasitikima ne visiškai: kodas → paaiškinimas
export const PRIEZASTYS = {
  konturas_neuzdaras: 'Pastato kontūras neuždaras, todėl išorinės sienos parinktos pagal failo savybę',
  kampai_nesueina: 'Fasado galas nesueina su gretimo fasado kampu',
  sparnas: 'Siena tęsiasi už pastato, fasadas matuotas tik iki patalpų krašto',
  kampas_pratestas: 'Sienos kampe nesusiekia, todėl fasadas pratęstas iki kampo',
  skirtingas_gylis: 'Fasado dalys yra skirtingame gylyje',
  uzdengta: 'Dalį fasado dengia kitas elementas',
  lenktas: 'Fasadas lenktas, ilgis matuotas palei lanką',
  ranka: 'Dalį sienų fasadui priskyrė arba atmetė žmogus',
  tik_geometrija: 'Faile nėra aprašo, su kuriuo būtų galima palyginti',
  aprasas_nesutampa: 'Aprašas faile rodo kitą dydį',
  nestaciakampe: 'Forma ne stačiakampė, ilgis ir plotis – mažiausio ją apimančio stačiakampio',
  nuozulni: 'Elementas nuožulnus',
  pasvirusi: 'Kolona pasvirusi, vieta matuota apačioje',
  sudetinga_forma: 'Forma sudėtinga, skerspjūvis – mažiausias jį apimantis stačiakampis',
  numatyta_siaure: 'Šiaurė sutampa su y ašimi. Taip programos įrašo ir tada, kai šiaurė nenustatyta',
  siaures_skiriasi: 'TrueNorth ir IfcMapConversion rodo skirtingas kryptis',
  tinklelio_siaure: 'Tai žemėlapio tinklelio šiaurė, nuo tikrosios ji gali skirtis iki kelių laipsnių',
  keli_irasai: 'Faile keli skirtingi įrašai, paimtas pirmas',
  numatyta_vieta: 'Koordinatės sutampa su dažna programos numatytąja vieta (Bostonas arba Londonas)',
  nuline_vieta: 'Koordinatės lygios nuliui, greičiausiai neįrašytos',
  tik_vidiniai: 'Sudaryta iš perdangų kraštų, balkonai gali būti palaikyti fasadu',
};

// Mažiausias stačiakampis aplink taškus plane
function staciakampis(t) {
  const k = apvalkalas(t); if (k.length < 3) return null; let g = null;
  const maz = Math.min(2e-3, 0.5 * Math.max(...k.map((a, i) => { const b = k[(i + 1) % k.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }))); // trumpos kraštinės kryptis netiksli
  for (let i = 0; i < k.length; i++) { const a = k[i], b = k[(i + 1) % k.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < maz) continue; const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const p of k) { const u = p[0] * ux + p[1] * uy, v = -p[0] * uy + p[1] * ux; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } const pl = (u1 - u0) * (v1 - v0); if (!g || pl < g.pl - 1e-6) { const u = (u0 + u1) / 2, v = (v0 + v1) / 2; g = { pl, a: u1 - u0, b: v1 - v0, kampas: Math.atan2(uy, ux), x: u * ux - v * uy, y: u * uy + v * ux }; } }
  if (g && g.b > g.a + 1e-4) { [g.a, g.b] = [g.b, g.a]; g.kampas += Math.PI / 2; } if (g) { g.kampas = ((g.kampas * LAIP) % 180 + 180) % 180; if (g.kampas > 179.99) g.kampas = 0; g.konturas = k; } return g;
}
function apvalkalas(t) { // suapvalinta iki 0,01 mm: kitaip vienos linijos taškai susimaišo ir gali dingti kampas
  t = t.map(p => p.map(x => Math.round(x * 1e5) / 1e5)).sort((a, b) => a[0] - b[0] || a[1] - b[1]); const kr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), p = s => { const r = []; for (const q of s) { while (r.length > 1 && kr(r.at(-2), r.at(-1), q) <= 1e-10) r.pop(); r.push(q); } r.pop(); return r; }; return [...p(t), ...p([...t].reverse())]; }
const svoris = k => { let x = 0, y = 0, s = 0; for (let i = 0; i < k.length; i++) { const a = k[i], b = k[(i + 1) % k.length], w = a[0] * b[1] - b[0] * a[1]; s += w; x += (a[0] + b[0]) * w; y += (a[1] + b[1]) * w; } return [x / s / 3, y / s / 3]; };
const daugPl = k => { let s = 0; for (let i = 0; i < k.length; i++) { const a = k[i], b = k[(i + 1) % k.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };

// Iš peržiūros koordinačių atgal į failo pasaulio koordinates (x, y, z – aukštyn)
export function iFaila(M) {
  const D = M.duom, m = D.poslinkis; return p => {
    let [x, y, z] = p; for (const q of [...D.perejimai].reverse()) { x += q.cx; y += q.y0; z += q.cz; [x, z] = [x * q.c - z * q.sn, x * q.sn + z * q.c]; }
    if (m) { x -= m[12]; y -= m[13]; z -= m[14]; } return [x, -z, y];
  };
}

function siaure(V) {
  const K = V.kontekstai.filter(k => k.siaure?.length >= 2 && Math.hypot(k.siaure[0], k.siaure[1]) > 1e-9), mod = K.filter(k => /model/i.test(k.tipas ?? '')), T = mod.length ? mod : K, kampas = q => Math.atan2(q[0], q[1]) * LAIP; // nuo y ašies pagal laikrodžio rodyklę
  const zm = V.zemelapis.find(q => q.asisX != null && q.asisY != null && Math.hypot(q.asisX, q.asisY) > 1e-9), zk = zm ? Math.atan2(zm.asisY, zm.asisX) * LAIP : null;
  const skirt = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
  if (T.length) { const a = kampas(T[0].siaure), pr = []; if (T.some(k => skirt(kampas(k.siaure), a) > 0.05)) pr.push('keli_irasai'); if (zk != null && skirt(zk, a) > 0.5) pr.push('siaures_skiriasi'); if (Math.abs(a) < 1e-6) pr.push('numatyta_siaure'); return { kampas: a, kryptis: T[0].siaure, budas: 'true_north', kodas: '#' + T[0].id, pr, zk }; }
  if (zk != null) return { kampas: zk, kryptis: null, budas: 'map_conversion', kodas: '#' + zm.id, pr: ['tinklelio_siaure', ...(Math.abs(zk) < 1e-6 ? ['numatyta_siaure'] : [])], zk };
  return null;
}

const elementas = e => ({ global_id: e.guid ?? null, ifc_class: e.tipas ?? null, name: e.vardas ?? null, step_id: e.id });
const lygisP = pr => !pr.length ? 'high' : pr.some(p => ['konturas_neuzdaras', 'aprasas_nesutampa', 'siaures_skiriasi', 'numatyta_vieta', 'nuline_vieta', 'tik_vidiniai', 'sudetinga_forma'].includes(p)) || pr.length > 2 ? 'low' : 'medium';
const vert = (value, unit, budas, pr, sources, k = {}) => ({ value, unit, method: budas, confidence: value == null ? null : lygisP(pr), reasons: pr, sources, ...k });

export function parametrai(M) {
  const t0 = performance.now(), D = M.duom, V = D.vieta ?? { sklypai: [], kontekstai: [], zemelapis: [], pastatai: [], ilgioVienetas: 1 }, iF = iFaila(M), log = [], missing = [], truksta = (p, k) => missing.push({ parameter: p, reason: k });
  const zurnalas = (step, d) => log.push({ step, ms: ap(performance.now() - t0, 1), ...d }), sar = v => [...new Set(v)].filter(Boolean);
  const S = siaure(V); // kampas: tikroji šiaurė nuo projekto y ašies, pagal laikrodžio rodyklę
  const krypt = (nx, nz) => { const o = iF([0, 0, 0]), a = iF([nx, 0, nz]), q = (Math.atan2(a[0] - o[0], a[1] - o[1]) * LAIP + 360) % 360; return { proj: q > 359.995 ? 0 : q, az: S ? ((q - S.kampas) % 360 + 360) % 360 : null }; };

  // ── Fasadai ──
  const isor = M.sienos.filter(s => s.isorine), sienos = [...isor, ...M.stiklai.filter(s => s.isorine)], ranka = s => s.kaip === 'ranka'; let F = [], lankai = [], pavirsiu = 0;
  // Kiemo ir atraminė siena: lauke iš abiejų pusių, tad patalpos neriboja. Lieka tik ta, kuri toje pačioje vietoje tęsia pastato sieną aukštyn (parapetas) arba žemyn
  const gulscia = s => s.rusis === 'siena' && s.v1 - s.v0 < 0.6 && s.d1 - s.d0 > s.v1 - s.v0, // plokštė, faile įrašyta kaip siena (terasos ar stogelio kraštas)
    ribojanti = sienos.filter(s => (!s.laisva || s.poLubomis) && !gulscia(s)), tesia = s => { let n = 0; const d = (s.d0 + s.d1) / 2; for (const k of [0.1, 0.3, 0.5, 0.7, 0.9]) { const u = s.u0 + (s.u1 - s.u0) * k, x = s.ux * u + s.nx * d, z = s.uz * u + s.nz * d; if (ribojanti.some(q => { if (Math.abs(q.nx * s.nx + q.nz * s.nz) < 0.98) return false; const a = x * q.ux + z * q.uz, b = x * q.nx + z * q.nz; return a > q.u0 - 0.1 && a < q.u1 + 0.1 && b > q.d0 - 0.3 && b < q.d1 + 0.3 && [s.v0 - q.v1, q.v0 - s.v1].some(t => t > -0.3 && t < 0.6); })) n++; } return n >= 3; };
  const laisvos = M.uzdaras ? sienos.filter(s => s.laisva && !s.poLubomis && !ranka(s)) : [], tesiniai = laisvos.filter(tesia), kiemo = laisvos.filter(s => !tesiniai.includes(s) && !s.antStogo);
  const riba = (s, q) => { if (!M.uzdaras || !s.sparnas || ranka(s) || Math.abs(q.nx * s.nx + q.nz * s.nz) < 0.98) return null; const v = q.nz * s.ux - q.nx * s.uz, uv = p => p[0] * s.ux + p[1] * s.uz, vid = (s.u0 + s.u1) / 2, r = [null, null]; for (const p of s.sparnas) if (p) r[(uv(p) - vid) * v < 0 ? 0 : 1] = p; return r; };
  for (const s of sienos) {
    if (kiemo.includes(s)) continue;
    // Sluoksniais nubraižytos sienos vidinis paviršius, kurį dengia tos pačios sienos išorinis sluoksnis, iš lauko nematomas
    const uz = q => (s.pav ?? []).some(o => o !== q && o.d > q.d + 0.01 && o.d < q.d + 0.6 && o.nx * q.nx + o.nz * q.nz > 0.998 && Math.max(0, Math.min(o.u1, q.u1) - Math.max(o.u0, q.u0)) * Math.max(0, Math.min(o.v1, q.v1) - Math.max(o.v0, q.v0)) > 0.8 * (q.u1 - q.u0) * (q.v1 - q.v0));
    const P = (s.pav ?? []).filter(q => !uz(q)), kita = q => s.plokscia && q.nx * s.nx + q.nz * s.nz < -0.5, lauke = P.filter(q => kita(q) ? false : q.lauke == null || ranka(s) || !M.uzdaras ? q.pagr : q.lauke >= 0.3 || (q.pagr && s.lauke >= 0.05)); pavirsiu += lauke.length;
    // Lenkta siena: daug siaurų paviršių, kurių kryptis po truputį sukasi
    if (s.rusis === 'siena' && !s.plokscia) { const V0 = P.filter(q => (q.lauke ?? 1) >= 0.3 && q.v1 - q.v0 > 0.3 * (s.v1 - s.v0)), kr = V0.map(q => Math.atan2(q.nz, q.nx) * LAIP).sort((a, b) => a - b), zing = kr.slice(1).map((a, i) => a - kr[i]).filter(a => a > 0.3 && a < 25); if (V0.length >= 5 && zing.length >= 4) { lankai.push({ s, P: V0 }); continue; } }
    for (const q of lauke) F.push({ ...q, e: s, riba: riba(s, q), tesinys: tesiniai.includes(s) || (M.uzdaras && !ranka(s) && ((!!s.antStogo && (s.laisva || s.beStogo || Math.min(s.laukas?.pl ?? 0, s.laukas?.mi ?? 0) > 0.3)) || gulscia(s))) }); // parapetas ir terasos sienelė fasadą tik paaukština, bet nepailgina
  }
  const langai = M.angos.filter(o => o.isorine && !o.dubliuota && !o.sklypo).map(o => { const s = o.fasSiena ?? o.siena, r = o.rib, c = [(r.min.x + r.max.x) / 2, (r.min.z + r.max.z) / 2], plX = r.max.x - r.min.x, plZ = r.max.z - r.min.z; return { x: c[0], z: c[1], nx: s ? s.nx : plX > plZ ? 0 : Math.sign(c[0]) || 1, nz: s ? s.nz : plX > plZ ? Math.sign(c[1]) || 1 : 0, w: s ? Math.abs(plX * s.nz) + Math.abs(plZ * s.nx) : Math.max(plX, plZ) }; });
  let G = grupuoti(F, langai), budas = 'sienu_pavirsiai';
  // Fasadu laikoma tik plokštuma, kurioje yra bent vienos sienos pagrindinis paviršius arba bent 1 m pločio dalis
  G = suvestiKampus(G.filter(g => g.nariai.some(q => q.pagr) || g.ilgis >= 1));
  const perd = M.el.filter(e => /^IFCSLAB/.test(e.tipas ?? '') || e.plokstes), plokstes = perd.flatMap(e => /^IFCSLAB/.test(e.tipas ?? '') ? [e] : (e.plokstes ?? []).map(p => { const dalys = e.dalys.filter(d => d.is === p.id), rib = { min: { y: 1e9 }, max: { y: -1e9 } }; for (const { poz } of dalys) for (let i = 1; i < poz.length; i += 3) { rib.min.y = Math.min(rib.min.y, poz[i]); rib.max.y = Math.max(rib.max.y, poz[i]); } return { ...p, dalys, rib, aukstas: e.aukstas, rusis: e.rusis, seimininkas: e }; })).map(e => plokste(e)).filter(Boolean);
  if (!G.length) { G = isKrastu(plokstes, M.el.filter(e => e.kolona)); if (G.length) budas = 'perdangu_krastai'; }
  const lankoT = lankai.flatMap(l => l.P.flatMap(q => { const r = []; for (let i = 0; i < q.t.length; i += 3) r.push([q.t[i], q.t[i + 2]]); return r; }));
  const smulkus = g => g.ilgis < 1 || g.plotas < 1.5, raide = g => Math.abs(g.nz) >= Math.abs(g.nx) ? (g.nz > 0 ? 'A' : 'C') : (g.nx > 0 ? 'B' : 'D');
  const galas = (f, u) => { const d = plokstumaTies(f, u); return [u * f.nz + d * f.nx, 0, -u * f.nx + d * f.nz]; }, prie = (f, u) => { const p = galas(f, u); return G.some(o => o !== f && [o.u0, o.u1].some(w => { const q = galas(o, w); return Math.hypot(q[0] - p[0], q[2] - p[2]) < 0.05; })) || lankoT.some(q => Math.hypot(q[0] - p[0], q[1] - p[2]) < 0.05); };
  G.sort((a, b) => smulkus(a) - smulkus(b) || raide(a).localeCompare(raide(b)) || b.plotas - a.plotas); const nr = {};
  // Ilgis kiekviename aukšte: 1,2 m virš jo lygio. Vienoje plokštumoje esantis fasadas viename aukšte gali būti trumpesnis nei kitame
  const nulY = iF([0, 0, 0])[2], ilgiaiAukstuose = g => (D.aukstai ?? []).filter(a => a.z != null).sort((a, b) => a.z - b.z).flatMap(a => { const y = a.z - nulY + 1.2; if (y < g.v0 || y > g.v1) return []; const n = g.nariai.filter(q => q.v0 <= y && q.v1 >= y && q.u1 > g.u0 && q.u0 < g.u1); if (!n.length) return [];
    let a0 = Math.max(g.u0, Math.min(...n.map(q => q.u0))), a1 = Math.min(g.u1, Math.max(...n.map(q => q.u1))); if (a0 - g.u0 < KAMPAS) a0 = g.u0; if (g.u1 - a1 < KAMPAS) a1 = g.u1; return [{ storey: a.vardas, storey_global_id: a.guid ?? null, z: ap(y + nulY), length: ap(a1 - a0), from: ap(a0 - g.u0), to: ap(a1 - g.u0) }]; });
  const facades = G.map(g => {
    const r = raide(g), K = krypt(g.nx, g.nz), nar = sar(g.nariai.map(q => q.e)), pr = [];
    if (budas === 'perdangu_krastai') pr.push('tik_vidiniai'); else {
      if (!M.uzdaras) pr.push('konturas_neuzdaras'); if (nar.some(ranka)) pr.push('ranka'); if (M.uzdaras && nar.some(s => s.rusis === 'siena' && s.lauke < 0.8 && g.nariai.some(q => q.e === s && q.pagr))) pr.push('uzdengta');
      if (g.apribota.some(Boolean)) pr.push('sparnas'); if (g.pratesta || g.sujungta) pr.push('kampas_pratestas'); if (!prie(g, g.u0) || !prie(g, g.u1)) pr.push('kampai_nesueina'); }
    if (g.issiskirimas > 0.05) pr.push('skirtingas_gylis');
    const zz = r => r.map(y => ap(iF([0, y, 0])[2])), kam = (u, y) => iF(taskas3(g, u, y)).map(x => ap(x)), src = nar.map(e => ({ ...elementas(e), area_share: ap(g.nariai.filter(q => q.e === e).reduce((a, q) => a + q.pl, 0) / g.nariai.reduce((a, q) => a + q.pl, 0), 3) })).sort((a, b) => b.area_share - a.area_share), id = r + (nr[r] = (nr[r] || 0) + 1);
    return { id, kind: smulkus(g) ? 'minor' : budas === 'perdangu_krastai' ? 'open' : 'enclosed', _nar: nar, _g: g,
      length: vert(ap(g.ilgis), 'm', budas, pr, [g.krastai.kaire, g.krastai.desine].map(e => e.guid), g.galuZ ? { ends_z: g.galuZ.map(zz) } : {}), height: vert(ap(g.aukstis), 'm', budas, pr.filter(p => !['kampai_nesueina', 'kampas_pratestas', 'sparnas'].includes(p)), [g.krastai.apacia, g.krastai.virsus].map(e => e.guid)),
      azimuth_true_north: vert(K.az == null ? null : ap(K.az, 3), 'deg', S?.budas ?? null, S ? S.pr : [], S ? [S.kodas] : []), compass: K.az == null ? null : N8[Math.round(K.az / 45) % 8], angle_from_project_y: ap(K.proj, 3),
      rectangular: g.stac, gross_area_m2: ap(g.plotas, 3), depth_spread: ap(g.issiskirimas), ...(g.vyrauja ? { plane: { global_id: g.vyrauja.e.guid, z: zz([g.vyrauja.v0, g.vyrauja.v1]), outermost: g.isorine ? { offset: ap(g.isorine.d1 - g.d), global_id: g.isorine.e.guid, z: zz([g.isorine.v0, g.isorine.v1]) } : null } } : {}), base_level_z: ap(iF([0, g.v0, 0])[2]), top_level_z: ap(iF([0, g.v1, 0])[2]),
      ...(budas === 'perdangu_krastai' ? {} : { lengths_by_level: ilgiaiAukstuose(g) }),
      // Kampai, žiūrint iš lauko: apačia kairėje, apačia dešinėje, viršus dešinėje, viršus kairėje
      corners: [kam(g.u0, g.v0), kam(g.u1, g.v0), kam(g.u1, g.v1), kam(g.u0, g.v1)],
      // Kontūras fasado plokštumoje: x – nuo kairiojo krašto, y – nuo apačios
      top_edge: g.virsus.map(p => [ap(p[0] - g.u0), ap(p[1] - g.v0)]), bottom_edge: g.apacia.map(p => [ap(p[0] - g.u0), ap(p[1] - g.v0)]), ...(g.aukstai ? { storeys_between_slabs: g.aukstai.map(a => ({ from_z: ap(iF([0, a.nuo, 0])[2]), to_z: ap(iF([0, a.iki, 0])[2]), clear_height: ap(a.iki - a.nuo), sources: a.is })) } : {}),
      sources: src };
  });
  for (const { s, P } of lankai) { // lenktos sienos – atskiri fasadai
    const pu = [...P].sort((a, b) => Math.atan2(a.nz, a.nx) - Math.atan2(b.nz, b.nx)), ilgis = P.reduce((a, q) => a + (q.u1 - q.u0), 0), v0 = Math.min(...P.map(q => q.v0)), v1 = Math.max(...P.map(q => q.v1)), pr = ['lenktas', ...(M.uzdaras ? [] : ['konturas_neuzdaras'])], K = [pu[0], pu.at(-1)].map(q => krypt(q.nx, q.nz));
    const vid = P.reduce((a, q) => [a[0] + q.nx * q.pl, a[1] + q.nz * q.pl], [0, 0]), kv = krypt(vid[0], vid[1]), r = raide({ nx: vid[0], nz: vid[1] });
    facades.push({ id: r + (nr[r] = (nr[r] || 0) + 1), kind: 'curved', _nar: [s], length: vert(ap(ilgis), 'm', 'sienos_lankas', pr, [s.guid]), height: vert(ap(v1 - v0), 'm', 'sienos_lankas', pr, [s.guid]), azimuth_true_north: vert(kv.az == null ? null : ap(kv.az, 3), 'deg', S?.budas ?? null, S ? ['lenktas', ...S.pr] : [], S ? [S.kodas] : []), compass: kv.az == null ? null : N8[Math.round(kv.az / 45) % 8], angle_from_project_y: ap(kv.proj, 3), angle_range_from_project_y: K.map(q => ap(q.proj, 3)), rectangular: false, gross_area_m2: ap(P.reduce((a, q) => a + (q.u1 - q.u0) * (q.v1 - q.v0), 0), 3), base_level_z: ap(iF([0, v0, 0])[2]), top_level_z: ap(iF([0, v1, 0])[2]), sources: [{ ...elementas(s), area_share: 1 }] });
  }
  if (!facades.length) truksta('facades', M.sienos.length ? 'Sienų faile yra, bet jos neuždaro pastato ir nepažymėtos kaip išorinės, todėl fasadas nenustatytas' : 'Faile nerasta nei išorinių sienų, nei perdangų, iš kurių būtų galima nustatyti fasadą');
  zurnalas('facades', { external_walls: isor.length, curtain_walls: sienos.length - isor.length, faces: pavirsiu, facades: facades.filter(f => f.kind !== 'minor').length, minor: facades.filter(f => f.kind === 'minor').length, method: budas, free_standing_walls_excluded: kiemo.map(s => s.guid) });

  // ── Perdangos ──
  const aukstas = new Map((D.aukstai ?? []).map(a => [a.id, a]));
  const slabs = plokstes.map(q => { const e = q.e, pr = [], a = aukstas.get(e.aukstas);
    const T = [], kiti = [[e.aprasas?.ilgis, 'extrusion_depth'], [e.sluoksniuStoris, 'material_layers']].filter(x => x[0] > 0); let bud = 'geometrija';
    if (kiti.length) { if (kiti.some(x => Math.abs(x[0] - q.storis) < 0.002)) bud = 'geometrija_ir_aprasas'; else T.push('aprasas_nesutampa'); } else T.push('tik_geometrija');
    if (q.nuolydis > 0.5) pr.push('nuozulni'); const f = q.plotas < q.r.a * q.r.b * 0.985 ? ['nestaciakampe'] : [], c = iF([q.r.x, q.lygis, q.r.y]), ax = krypt(Math.cos(q.r.kampas / LAIP), Math.sin(q.r.kampas / LAIP));
    return { ...elementas(e), _e: e.seimininkas ?? e, ...(e.seimininkas ? { part_of: elementas(e.seimininkas) } : {}), predefined_type: e.paskirtis ?? null, role: e.rusis === 'stogas' ? 'roof' : 'floor', storey: a ? { name: a.vardas, global_id: a.guid ?? null, elevation: ap(+a.lygis * V.ilgioVienetas) } : null,
      length: vert(ap(q.r.a), 'm', 'geometrija', [...f, ...pr], [e.guid]), width: vert(ap(q.r.b), 'm', 'geometrija', [...f, ...pr], [e.guid]), thickness: vert(ap(q.storis), 'm', bud, [...T, ...pr], [e.guid], kiti.length ? { file_values: Object.fromEntries(kiti.map(([v, k]) => [k, ap(v)])) } : {}), top_level_z: vert(ap(iF([0, q.lygis, 0])[2]), 'm', 'geometrija', pr, [e.guid]),
      area_m2: ap(q.plotas, 3), slope_deg: ap(q.nuolydis, 2), center: [ap(c[0]), ap(c[1])], long_side_angle_from_project_y: ap(ax.proj % 180, 3), outline: q.krastas?.map(p => iF([p[0], 0, p[1]]).slice(0, 2).map(x => ap(x))) ?? null, holes: q.skyles ?? 0 }; }).sort((a, b) => a.top_level_z.value - b.top_level_z.value || b.area_m2 - a.area_m2);
  if (!slabs.length) truksta('slabs', 'Faile nėra IfcSlab elementų su forma');
  zurnalas('slabs', { in_file: D.tekste.perdanga, with_geometry: slabs.length });

  // ── Kolonos ──
  const columns = M.el.filter(e => e.kolona).map(e => kolona(e, iF, krypt, V, aukstas)).filter(Boolean).sort((a, b) => a.base_level_z - b.base_level_z || a.x.value - b.x.value || a.y.value - b.y.value);
  if (!columns.length) truksta('columns', D.faileKolonu ? 'Kolonos faile įrašytos, bet jų formos sukurti nepavyko' : 'Faile nėra IfcColumn elementų');
  zurnalas('columns', { in_file: D.faileKolonu ?? 0, with_geometry: columns.length });

  // ── Aukštis ir aukštai ──
  const past = M.el.filter(e => ['siena', 'stiklas', 'stogas', 'perdanga'].includes(e.rusis) || e.kolona); let zem = null, auk = null; for (const e of past) { if (!zem || e.rib.min.y < zem.rib.min.y) zem = e; if (!auk || e.rib.max.y > auk.rib.max.y) auk = e; }
  const z = y => iF([0, y, 0])[2], storeys = (D.aukstai ?? []).map(a => ({ ...elementas({ ...a, tipas: 'IFCBUILDINGSTOREY' }), elevation: a.lygis == null ? null : ap(+a.lygis * V.ilgioVienetas), level_z: ap(a.z) })).sort((a, b) => (a.elevation ?? a.level_z ?? 0) - (b.elevation ?? b.level_z ?? 0)), nul = storeys.find(a => a.elevation != null && Math.abs(a.elevation) < 0.005);
  storeys.forEach((a, i) => { a.height_to_next = i + 1 < storeys.length && a.elevation != null && storeys[i + 1].elevation != null ? ap(storeys[i + 1].elevation - a.elevation) : null; });
  const total_height = vert(zem ? ap(auk.rib.max.y - zem.rib.min.y) : null, 'm', 'elementu_virsus_apacia', [], zem ? [zem.guid, auk.guid] : []);
  // ±0,00 – tik jei toks aukštas įrašytas faile; jo tikroji padėtis imama iš vietos įrašo, ne iš prielaidos, kad z = 0
  const nz = nul ? (D.aukstai.find(a => a.guid === nul.global_id)?.z ?? null) : null;
  const height_above_zero = nz != null && auk ? vert(ap(z(auk.rib.max.y) - nz), 'm', 'nuo_nulinio_lygio', [], [nul.global_id, auk.guid]) : vert(null, 'm', null, [], []);
  if (!zem) truksta('building.total_height', 'Nėra pastato elementų su forma'); if (height_above_zero.value == null) truksta('building.height_above_zero_level', nul ? 'Nulinio aukšto padėtis faile neįrašyta' : 'Faile nėra aukšto, kurio lygis ±0,00');
  if (!storeys.length) truksta('storeys', 'Faile nėra IfcBuildingStorey įrašų');
  const did = facades.filter(f => f.kind !== 'minor'), rb = past.length ? staciakampis((G.length ? G.flatMap(g => [taskas3(g, g.u0, 0), taskas3(g, g.u1, 0)]) : []).map(p => [p[0], p[2]]).concat(lankoT)) : null, rp = rb?.a > 0 ? rb : null;
  const kPr = sar(did.flatMap(f => f.length.reasons)).filter(x => ['konturas_neuzdaras', 'tik_vidiniai', 'ranka', 'kampas_pratestas', 'sparnas'].includes(x)), kraS = sar(did.flatMap(f => f.length.sources));
  zurnalas('height', { lowest: zem?.guid ?? null, highest: auk?.guid ?? null, storeys: storeys.length });

  // ── Šiaurė ir vieta ──
  const north = S ? vert(ap(S.kampas, 4), 'deg', S.budas, S.pr, [S.kodas], { direction_xy: S.kryptis?.slice(0, 2).map(x => ap(x, 9)) ?? null, map_conversion_angle: ap(S.zk, 4) }) : vert(null, 'deg', null, [], []);
  if (!S) truksta('true_north', 'Faile nėra nei TrueNorth, nei IfcMapConversion. Pagal IFC taisyklę tada galioja y ašis, bet tai ne matavimas');
  const sk = V.sklypai.filter(s => s.platuma && s.ilguma), s0 = sk[0], sPr = []; if (s0) { const a = s0.platuma.laipsniai, b = s0.ilguma.laipsniai; if (sk.some(q => Math.abs(q.platuma.laipsniai - a) > 1e-6 || Math.abs(q.ilguma.laipsniai - b) > 1e-6)) sPr.push('keli_irasai'); if (a === 0 && b === 0) sPr.push('nuline_vieta'); if ((Math.abs(a - 42.3587) < 0.002 && Math.abs(b + 71.0567) < 0.003) || (Math.abs(a - 51.5064) < 0.002 && Math.abs(b + 0.1272) < 0.003)) sPr.push('numatyta_vieta'); }
  const vietP = q => s0 ? vert(ap(q.laipsniai, 8), 'deg', 'ifc_site', sPr, [s0.guid], { file_value: q.irasyta }) : vert(null, 'deg', null, [], []);
  if (!s0) truksta('site.latitude_longitude', V.sklypai.length ? 'IfcSite platuma ir ilguma neįrašytos' : 'Faile nėra IfcSite');
  zurnalas('location', { true_north: !!S, site: !!s0, map_conversion: V.zemelapis.length });

  const R = { M, facades, slabs, columns, storeys, missing, log, 
    building: { global_id: V.pastatai[0]?.guid ?? null, name: V.pastatai[0]?.vardas ?? null, overall_length: vert(rp ? ap(rp.a) : null, 'm', budas, kPr, kraS), overall_width: vert(rp ? ap(rp.b) : null, 'm', budas, kPr, kraS), total_height, height_above_zero_level: height_above_zero, closed_outline: M.uzdaras },
    orientation: { true_north: north }, location: { site_global_id: s0?.guid ?? null, latitude: vietP(s0?.platuma), longitude: vietP(s0?.ilguma), elevation: s0?.aukstis == null ? null : ap(s0.aukstis), map_conversion: V.zemelapis.map(q => ({ target_crs: q.sistema, eastings: q.rytai, northings: q.siaure, orthogonal_height: q.aukstis, x_axis_abscissa: q.asisX, x_axis_ordinate: q.asisY, scale: q.mastelis })) } };
  R.trukme = performance.now() - t0; R.aukstis = [zem, auk]; return R;
}

// Perdangos matmenys iš jos viršutinės plokštumos
function plokste(e) {
  let g = null; const gr = new Map(); // didžiausia į viršų atsukta plokštuma
  for (const { poz: p, idx } of e.dalys) for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3], u = [p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]], v = [p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...n); if (L < 1e-9 || Math.abs(n[1]) < 0.3 * L) continue;
    const m = n.map(x => x / L), d = m[0] * p[a] + m[1] * p[a + 1] + m[2] * p[a + 2], z = Math.sign(m[1]), k = m.map(x => Math.round(x * 100 * z)).join() + '|' + z + '|' + Math.round(d * 200 * z); let q = gr.get(k); if (!q) gr.set(k, q = { n: m, d, pl: 0, t: [] }); q.pl += L / 2; q.t.push([p[a], p[a + 1], p[a + 2]], [p[b], p[b + 1], p[b + 2]], [p[c], p[c + 1], p[c + 2]]); }
  const V = [...gr.values()].filter(q => q.n[1] > 0), A = [...gr.values()].filter(q => q.n[1] < 0); if (!V.length) return null;
  g = V.reduce((a, b) => b.pl > a.pl ? b : a); const lyg = V.filter(q => Math.abs(q.n[0] * g.n[0] + q.n[1] * g.n[1] + q.n[2] * g.n[2] - 1) < 1e-4 && Math.abs(q.d - g.d) < 0.011), t = lyg.flatMap(q => q.t), ap = A.filter(q => q.n[0] * g.n[0] + q.n[1] * g.n[1] + q.n[2] * g.n[2] < -0.999), didA = Math.max(0, ...ap.map(q => q.pl)), pr = ap.filter(q => q.pl > didA * 0.6).sort((a, b) => b.d - a.d)[0]; // sluoksniais nubraižytos plokštės apačia – žemiausio didelio sluoksnio
  const r = staciakampis(t.map(p => [p[0], p[2]])); if (!r) return null; const cosA = g.n[1];
  if (cosA < 0.9999) { const w = [g.n[0], g.n[2]], h = Math.hypot(...w), x = [w[1] / h, -w[0] / h], q = staciakampis(t.map(p => [p[0] * x[0] + p[2] * x[1], (p[0] * w[0] + p[2] * w[1]) / h / cosA])); r.a = q.a; r.b = q.b; } // nuožulnios plokštės tikri matmenys jos plokštumoje
  const K = konturai(t), pl = lyg.reduce((a, q) => a + q.pl, 0), isor0 = K?.sort((a, b) => Math.abs(daugPl(b)) - Math.abs(daugPl(a))), kp0 = K?.length > 0 && Math.abs(Math.abs(daugPl(isor0[0])) - isor0.slice(1).reduce((a, k) => a + Math.abs(daugPl(k)), 0) - pl * cosA) < Math.max(0.01, 0.005 * pl);
  // Keli kūnai arba trikampiai su viršūnėmis ant kito trikampio briaunos: kraštas ieškomas iš naujo kaip sąjunga
  const sj = kp0 ? null : sajunga(Array.from({ length: t.length / 3 }, (_, i) => ({ p: [0, 1, 2].map(j => [t[i * 3 + j][0], t[i * 3 + j][2]]) })), 0.004), did = sj?.filter(q => q.uzd && Math.abs(q.plotas) > 1e-3).sort((a, b) => Math.abs(b.plotas) - Math.abs(a.plotas)), kp = kp0 || (did?.length > 0 && sj.every(q => q.uzd || q.atk.length < 2) && did.slice(1).every(q => q.plotas * did[0].plotas < 0)), isor = kp0 ? isor0 : kp ? did.map(q => paprastinti(q.taskai)) : null, plS = !kp0 && kp ? Math.abs(did.reduce((a, q) => a + q.plotas, 0)) / cosA : pl;
  return { e, r, plotas: plS, tr: t, storis: e.sudetis > 1 && cosA > 0.9999 ? Math.max(...t.map(p => p[1])) - e.rib.min.y : pr ? Math.abs(g.d + pr.d) : e.rib.max.y - e.rib.min.y, lygis: Math.max(...t.map(p => p[1])), apacia: e.rib.min.y, nuolydis: Math.acos(Math.min(1, cosA)) * LAIP, krastas: kp ? isor[0] : null, skyles: kp ? isor.length - 1 : null };
}
// Kelių plokščių (arba kelių tos pačios plokštės kūnų) bendras kraštas. T: [{ p: [[x, z] × 3], q (kieno) }]; tarpas iki eps kraštu nelaikomas.
// Kiekviena briauna padalijama ten, kur ją kerta ar liečia kitos, ir lieka tik tos dalys, už kurių plokštės nebėra. Grąžina kilpas; plotas < 0 – skylė
function sajunga(T, eps) {
  if (T.length > 20000) return null; const id = new Map(), v = p => { const k = Math.round(p[0] * 500) + ',' + Math.round(p[1] * 500); let i = id.get(k); if (i == null) id.set(k, i = id.size); return i; }, B = new Map(), C = 2, tin = new Map();
  for (const t of T) { const [a, b, c] = t.p, pl = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(pl) < 1e-7) continue; const k = pl > 0 ? [a, b, c] : [a, c, b]; t.k = k;
    for (let i = Math.floor(Math.min(a[0], b[0], c[0]) / C); i <= Math.floor(Math.max(a[0], b[0], c[0]) / C); i++) for (let j = Math.floor(Math.min(a[1], b[1], c[1]) / C); j <= Math.floor(Math.max(a[1], b[1], c[1]) / C); j++) { const r = i + ',' + j; if (tin.has(r)) tin.get(r).push(k); else tin.set(r, [k]); }
    for (let i = 0; i < 3; i++) { const p = k[i], q = k[(i + 1) % 3], x = v(p), y = v(q); if (x === y) continue; if (B.has(y + '>' + x)) B.delete(y + '>' + x); else B.set(x + '>' + y, { a: p, b: q, q: t.q }); } }
  const yra = (x, z) => (tin.get(Math.floor(x / C) + ',' + Math.floor(z / C)) ?? []).some(k => { for (let i = 0; i < 3; i++) { const p = k[i], q = k[(i + 1) % 3]; if ((q[0] - p[0]) * (z - p[1]) - (q[1] - p[1]) * (x - p[0]) < 0) return false; } return true; });
  const E = [...B.values()], S = [], buvo = new Set(); if (E.length > 3000) return null; for (const e of E) { e.L = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]); e.ux = (e.b[0] - e.a[0]) / e.L; e.uz = (e.b[1] - e.a[1]) / e.L; }
  for (const e of E) {
    const U = [0, e.L]; for (const o of E) { if (o === e) continue; const s = p => [(p[0] - e.a[0]) * e.ux + (p[1] - e.a[1]) * e.uz, (p[1] - e.a[1]) * e.ux - (p[0] - e.a[0]) * e.uz], [t1, d1] = s(o.a), [t2, d2] = s(o.b); if (Math.max(t1, t2) < 0 || Math.min(t1, t2) > e.L) continue; for (const [t, d] of [[t1, d1], [t2, d2]]) if (Math.abs(d) < eps + 0.05 && t > 0 && t < e.L) U.push(t); if (d1 * d2 < 0) { const t = t1 + (t2 - t1) * d1 / (d1 - d2); if (t > 0 && t < e.L) U.push(t); } }
    U.sort((a, b) => a - b); let nuo = null; const deti = (a, b) => { const p = [e.a[0] + e.ux * a, e.a[1] + e.uz * a], q = [e.a[0] + e.ux * b, e.a[1] + e.uz * b], k = [p[0] + q[0], p[1] + q[1], e.ux * 10, e.uz * 10].map(x => Math.round(x * 100)).join(); if (!buvo.has(k)) { buvo.add(k); S.push({ a: p, b: q, q: e.q }); } };
    for (let i = 1; i < U.length; i++) { const a = U[i - 1], b = U[i], m = (a + b) / 2; if (b - a < 1e-4) continue; const lauke = !yra(e.a[0] + e.ux * m + e.uz * eps, e.a[1] + e.uz * m - e.ux * eps); if (lauke) nuo ??= a; if (!lauke && nuo != null) { deti(nuo, a); nuo = null; } } if (nuo != null) deti(nuo, e.L);
  }
  const liko = new Set(S), K = [], tol = eps * 1.6 + 0.004;
  while (liko.size) { const [s0] = liko; liko.delete(s0); const k = [s0]; let uzd = false; for (;;) { const g = k.at(-1).b; let ger = null, d0 = tol; if (Math.hypot(g[0] - s0.a[0], g[1] - s0.a[1]) < tol && k.length > 2) { uzd = true; break; } for (const q of liko) { const d = Math.hypot(q.a[0] - g[0], q.a[1] - g[1]); if (d < d0) { d0 = d; ger = q; } } if (!ger) break; liko.delete(ger); k.push(ger); }
    const P = k.map(q => q.a); K.push({ uzd, atk: k, taskai: P, plotas: uzd ? daugPl(P) : 0 }); }
  return K;
}
// Trikampių krašto linijos (briauna, kuri yra tik viename trikampyje), sujungtos į uždaras laužtes plane
function konturai(t) {
  const id = new Map(), P = [], v = p => { const k = Math.round(p[0] * 500) + ',' + Math.round(p[2] * 500); let i = id.get(k); if (i == null) { id.set(k, i = P.length); P.push([p[0], p[2]]); } return i; }, B = new Map(); if (t.length > 60000) return null;
  for (let i = 0; i < t.length; i += 3) { const q = [v(t[i]), v(t[i + 1]), v(t[i + 2])]; for (let j = 0; j < 3; j++) { const a = q[j], b = q[(j + 1) % 3]; if (a === b) continue; const k = b + '>' + a; if (B.has(k)) B.delete(k); else B.set(a + '>' + b, [a, b]); } }
  const is = new Map(); for (const [a, b] of B.values()) { if (is.has(a)) is.get(a).push(b); else is.set(a, [b]); } const R = [];
  for (const [a] of is) while (is.get(a)?.length) { const k = [a]; let c = is.get(a).pop(); let n = 0; while (c !== a && n++ < 1e5) { k.push(c); const s = is.get(c); if (!s?.length) return null; c = s.pop(); } if (k.length > 2) R.push(paprastinti(k.map(i => P[i]))); }
  return R.length ? R.filter(k => k.length > 2) : null;
}
function paprastinti(k) { return k.filter((b, i) => { const a = k[(i + k.length - 1) % k.length], c = k[(i + 1) % k.length], L = Math.hypot(c[0] - a[0], c[1] - a[1]); return L < 1e-6 || Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / L > 0.002; }); }

function kolona(e, iF, krypt, V, aukstas) {
  const v0 = e.rib.min.y, v1 = e.rib.max.y, H = v1 - v0; if (!(H > 0)) return null;
  const pj = y => { const t = []; pjuvis(e.dalys, y, (a, b, c, d) => t.push([a, b], [c, d])); return t.length > 2 ? staciakampis(t) : null; }, vid = pj(v0 + H * 0.5 + 0.0007) ?? pj(v0 + H * 0.37), ap0 = pj(v0 + H * 0.25) ?? vid, vi0 = pj(v1 - H * 0.25) ?? vid; if (!vid) return null; // ne prie galų: ten būna plokštelių ir nupjovimų
  const h0 = H * 0.25, sv = vid.konturas.length >= 8, cA = sv ? svoris(ap0.konturas) : [ap0.x, ap0.y], cV = sv ? svoris(vi0.konturas) : [vi0.x, vi0.y], cM = sv ? svoris(vid.konturas) : [vid.x, vid.y],
    tiesi = Math.abs(ap0.a - vi0.a) < 3e-3 && Math.abs(ap0.b - vi0.b) < 3e-3 && Math.hypot((cA[0] + cV[0]) / 2 - cM[0], (cA[1] + cV[1]) / 2 - cM[1]) < 3e-3, // pasvirusi tik tada, kai pjūvis nesikeičia ir vidurys yra tiesėje, kitaip tai išpjova
    nx = tiesi ? (cV[0] - cA[0]) / (H - 2 * h0) : 0, nz = tiesi ? (cV[1] - cA[1]) / (H - 2 * h0) : 0, pasv = Math.atan(Math.hypot(nx, nz)) * LAIP, k = vid.konturas, spin = k.map(p => Math.hypot(p[0] - vid.x, p[1] - vid.y)), vidS = spin.reduce((a, b) => a + b, 0) / spin.length, P = e.aprasas?.profilis, apvali = /CIRCLE/.test(P?.tipas ?? '') || (k.length >= 8 && spin.every(s => Math.abs(s - vidS) < 0.02 * vidS)), maxS = Math.max(...spin), pr = [], prS = [];
  let sk, bud = 'geometrija';
  if (apvali) { sk = { shape: 'circle', diameter: ap(2 * maxS) }; if (P?.r) Math.abs(P.r - maxS) < 0.004 + 0.02 * P.r ? bud = 'geometrija_ir_aprasas' : prS.push('aprasas_nesutampa'); else prS.push('tik_geometrija'); if (P?.r && bud === 'geometrija_ir_aprasas') sk.diameter = ap(2 * P.r); }
  else {
    let pilna = 0; pjuvis(e.dalys, v0 + H * 0.5 + 0.0007, () => pilna++); // tuščiavidurė kolona turi daugiau pjūvio atkarpų
    const a = [P?.x ?? P?.b, P?.y ?? P?.h].filter(Boolean).sort((x, y) => y - x); sk = { shape: P && /RECTANGLE/.test(P.tipas) ? 'rectangle' : P && /(ISHAPE|LSHAPE|USHAPE|TSHAPE|CSHAPE|ZSHAPE)/.test(P.tipas) ? P.tipas.match(/[ILUTCZ]SHAPE/)[0][0] + '_profile' : Math.abs(daugPl(k)) > 0.995 * vid.a * vid.b && pilna <= 8 ? 'rectangle' : 'other', width: ap(vid.a), depth: ap(vid.b) };
    if (a.length === 2) { if (Math.abs(a[0] - vid.a) < 0.003 && Math.abs(a[1] - vid.b) < 0.003) bud = 'geometrija_ir_aprasas'; else prS.push('aprasas_nesutampa'); } else prS.push(sk.shape === 'other' ? 'sudetinga_forma' : 'tik_geometrija');
  }
  if (pasv > 0.5) pr.push('pasvirusi'); const cen = pasv > 0.5 ? [cA[0] - nx * h0, cA[1] - nz * h0] : apvali ? svoris(k) : [vid.x, vid.y], c = iF([cen[0], v0, cen[1]]), a = aukstas.get(e.aukstas), kr = krypt(Math.cos(vid.kampas / LAIP), Math.sin(vid.kampas / LAIP)), geo = pr;
  return { ...elementas(e), _e: e, storey: a ? { name: a.vardas, global_id: a.guid ?? null } : null, x: vert(ap(c[0]), 'm', 'geometrija', geo, [e.guid]), y: vert(ap(c[1]), 'm', 'geometrija', geo, [e.guid]), base_level_z: ap(c[2]), top_level_z: ap(iF([0, v1, 0])[2]), height: ap(H), tilt_deg: ap(pasv, 2),
    cross_section: { ...sk, profile_name: P?.vardas ?? null, long_side_angle_from_project_y: apvali ? null : ap(kr.proj % 180, 3), method: bud, confidence: lygisP(prS), reasons: prS, sources: [e.guid] } };
}

// Atviras karkasas be sienų: fasadas – perdangų kraštai, į kuriuos iš šono nesiglaudžia kita to paties lygio perdanga
function isKrastu(pl, kolonos) {
  const P = pl.filter(q => q.nuolydis < 3 && q.plotas > 2).sort((a, b) => a.lygis - b.lygis), F = [], viduje = (q, x, z) => { for (let i = 0; i < q.tr.length; i += 3) { const [a, b, c] = [q.tr[i], q.tr[i + 1], q.tr[i + 2]], k = (p, r) => (r[0] - p[0]) * (z - p[2]) - (r[2] - p[2]) * (x - p[0]), k1 = k(a, b), k2 = k(b, c), k3 = k(c, a); if ((k1 >= 0 && k2 >= 0 && k3 >= 0) || (k1 <= 0 && k2 <= 0 && k3 <= 0)) return true; } return false; };
  // To paties lygio plokštės (iki 0,3 m skirtumo) sujungiamos ir imamas jų bendras išorinis kraštas
  const lygiai = []; for (const q of P) { const l = lygiai.at(-1); if (l && q.lygis - l[0].lygis < 0.3) l.push(q); else lygiai.push([q]); }
  for (const l of lygiai) for (const K of sajunga(l.flatMap(q => Array.from({ length: q.tr.length / 3 }, (_, i) => ({ q, p: [0, 1, 2].map(j => [q.tr[i * 3 + j][0], q.tr[i * 3 + j][2]]) }))), 0.1) ?? []) {
    if (K.uzd && K.plotas < 0) continue; // anga perdangoje
    for (const { a, b, q } of K.atk) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.02) continue; const nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L, y0 = q.lygis - q.storis, y1 = q.lygis; F.push({ e: q.e, nx, nz, pl: L * q.storis, lauke: 1, pagr: true, q, t: [a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y0, a[1], b[0], y1, b[1], a[0], y1, a[1]] }); }
  }
  const G = grupuoti(F);
  for (const g of G) { // aukštis – nuo apatinės perdangos viršaus iki viršutinės viršaus. Jei apatinę perdangą laiko kolonos, o po ja perdangos nėra – nuo kolonų apačios
    const L = [...new Map(g.nariai.map(f => [Math.round(f.q.lygis * 20), f.q])).values()].sort((a, b) => a.lygis - b.lygis), p0 = L[0], po = kolonos.filter(k => k.rib.min.y < p0.lygis - 1.5 && k.rib.max.y > p0.lygis - p0.storis - 0.3 && viduje(p0, (k.rib.min.x + k.rib.max.x) / 2, (k.rib.min.z + k.rib.max.z) / 2)), kol = po.reduce((a, k) => !a || k.rib.min.y < a.rib.min.y ? k : a, null);
    if (kol && P.some(q => q.lygis < p0.lygis - 1.5 && q.lygis > kol.rib.min.y - 0.5 && viduje(q, (kol.rib.min.x + kol.rib.max.x) / 2, (kol.rib.min.z + kol.rib.max.z) / 2))) g.nuoKolonu = null; else g.nuoKolonu = kol;
    const nuo = g.nuoKolonu ? g.nuoKolonu.rib.min.y : p0.lygis, eil = g.nuoKolonu ? [{ lygis: nuo, e: g.nuoKolonu }, ...L] : L;
    g.aukstai = eil.slice(1).map((q, i) => ({ nuo: eil[i].lygis, iki: q.lygis - q.storis, is: [eil[i].e.guid, q.e.guid] })).filter(a => a.iki - a.nuo > 1.5);
    g.v0 = nuo; g.v1 = L.at(-1).lygis; g.aukstis = g.v1 - g.v0; g.krastai.apacia = eil[0].e; g.krastai.virsus = L.at(-1).e; g.stac = true; g.virsus = [[g.u0, g.v1], [g.u1, g.v1]]; g.apacia = [[g.u0, g.v0], [g.u1, g.v0]]; g.plotas = g.ilgis * g.aukstis;
  }
  return G.filter(g => g.aukstis > 1.5 && g.ilgis > 0.3);
}

// Failas fasado sistemai ir žurnalas viename. Raktai angliški, kad juos skaitytų kita programa; paaiškinimai – pasirinkta kalba
export function jsonas(R, t = x => x) {
  const { M } = R, D = M.duom, be = o => Array.isArray(o) ? o.map(be) : o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).filter(([k]) => k[0] !== '_').map(([k, v]) => [k, be(v)])) : o;
  const naud = new Set(), rink = o => { if (Array.isArray(o)) o.forEach(rink); else if (o && typeof o === 'object') { if (typeof o.method === 'string') naud.add(o.method); (o.reasons ?? []).forEach(x => naud.add(x)); Object.values(o).forEach(rink); } }, kunas = be({ building: R.building, storeys: R.storeys, facades: R.facades, slabs: R.slabs, columns: R.columns, orientation: R.orientation, location: R.location }); rink(kunas);
  return { format: 'zodziunas-facade-parameters', version: VERSIJA, created: new Date().toISOString(),
    source_file: { name: M.vardas, size_bytes: D.dydis, sha256: D.sha256 ?? null, schema: D.schema, application: D.programa ?? null, length_unit_in_metres: D.vieta?.ilgioVienetas ?? null },
    conventions: { units: 'm, deg, m2', coordinates: 'IFC world coordinates of the file (x, y plan; z up), converted to metres', azimuth: 'outward facade normal, clockwise from true north', angle_from_project_y: 'clockwise from the project +y axis', facade_corners: 'seen from outside: bottom left, bottom right, top right, top left', confidence: 'high = no doubt found, medium = one source or a minor doubt, low = check by hand, null = not in file' },
    ...kunas, missing: R.missing.map(m => ({ ...m, reason: t(m.reason) })),
    legend: Object.fromEntries([...naud].sort().map(k => [k, t(BUDAI[k] ?? PRIEZASTYS[k] ?? k)])),
    log: { timing_ms: { read_and_geometry: ap(D.skaitymoLaikas, 0), total_until_model: ap(M.laikas, 0), parameters: ap(R.trukme, 1) }, elements_in_file: { walls: D.tekste.siena, curtain_walls: D.tekste.stiklas, slabs: D.tekste.perdanga, columns: D.faileKolonu ?? 0 }, without_geometry: D.beGeometrijos, user_corrections: [...M.sienos, ...M.stiklai].filter(s => s.kaip === 'ranka').map(s => ({ global_id: s.guid, external: s.isorine })), steps: R.log } };
}
