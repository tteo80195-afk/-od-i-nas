// Rankos tikslumo skaičiavimai: atskirti nuo piešimo, kad juos būtų galima patikrinti su dirbtiniais judesiais. Balų formulės sugalvotos.
export const rib100 = x => Math.round(Math.max(0, Math.min(100, x)));
const vidurkis = a => a.reduce((s, x) => s + x, 0) / a.length;
export const nuokrypis = a => { if (a.length < 2) return 0; const v = vidurkis(a); return Math.sqrt(a.reduce((s, x) => s + (x - v) ** 2, 0) / (a.length - 1)); }; // imties standartinis nuokrypis

// Arčiausias laužtės taškas: atstumas iki atkarpos, ne iki viršūnės. z – pusė, kurioje yra taškas
export function artimiausias(kelias, p, nuo, iki) {
  let r = { d: 1e9, i: nuo, z: 1 };
  for (let i = Math.max(0, nuo); i < Math.min(kelias.length - 1, iki); i++) {
    const [ax, ay] = kelias[i], bx = kelias[i + 1][0] - ax, by = kelias[i + 1][1] - ay, px = p[0] - ax, py = p[1] - ay, f = Math.max(0, Math.min(1, (px * bx + py * by) / (bx * bx + by * by || 1))), d = Math.hypot(px - f * bx, py - f * by);
    if (d < r.d) r = { d, i: i + Math.round(f), z: Math.sign(bx * py - by * px) || 1 };
  }
  return r;
}

// Linija: pedsakas – taškai [x, y] su t (ms), n (atstumas iki linijos) ir z (tas pats su ženklu)
export function linijosRodikliai(pedsakas, tol, M = 90) {
  const t0 = pedsakas[0].t, trukme = Math.max(0.05, (pedsakas.at(-1).t - t0) / 1000);
  // Tolygūs laiko žingsniai: nuokrypis ir greitis
  let j = 0; const e = Array.from({ length: M + 1 }, (_, i) => { const t = t0 + trukme * 1000 * i / M; while (j < pedsakas.length - 2 && pedsakas[j + 1].t < t) j++; const a = pedsakas[j], b = pedsakas[Math.min(j + 1, pedsakas.length - 1)], f = b.t > a.t ? Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))) : 0, L = (x, y) => x + (y - x) * f; return { t: trukme * i / M, x: L(a[0], b[0]), y: L(a[1], b[1]), n: L(a.n, b.n), z: L(a.z, b.z) }; });
  e.forEach((p, i) => { const a = e[Math.max(0, i - 2)], b = e[Math.min(M, i + 2)]; p.v = Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1e-3, b.t - a.t); });
  const vid = vidurkis(e.map(p => p.n)), did = Math.max(...e.map(p => p.n)), lauke = e.filter(p => p.n > tol).length / e.length;
  const dreb = Math.sqrt(e.slice(2, -2).reduce((s, p, i) => s + (p.z - (e[i].z + e[i + 1].z + e[i + 3].z + e[i + 4].z) / 4) ** 2, 0) / (M - 3));
  const vv = vidurkis(e.map(p => p.v)), svyr = Math.sqrt(e.slice(4, -4).reduce((s, p) => s + (p.v - vv) ** 2, 0) / (M - 7)) / vv;
  return { e, trukme, vid, did, lauke, dreb, svyr, dalys: [['tikslumas', rib100(100 - vid * 7 - lauke * 40)], ['ramumas', rib100(100 - dreb * 28)], ['tolygumas', rib100(112 - svyr * 90)]], svoriai: [0.6, 0.25, 0.15] };
}
export function siuliuRodikliai(siuv, r) {
  const kl = siuv.flatMap(s => [s.ea, s.eb]), vid = vidurkis(kl), tt = siuv.map(s => s.t), vt = vidurkis(tt), sv = Math.sqrt(vidurkis(tt.map(t => (t - vt) ** 2))) / vt, lauke = kl.filter(k => k > r).length / kl.length;
  return { vid, did: Math.max(...kl), trukme: (siuv.at(-1).kada - siuv[0].t0) / 1000, siuv: [...siuv], lauke, dalys: [['tikslumas', rib100(104 - vid * 6 - lauke * 30)], ['vienodas tempas', rib100(105 - sv * 110)]], svoriai: [0.7, 0.3] };
}
export const retinti = (q, kiek) => { const z = Math.max(1, Math.floor(q.length / kiek)); return q.filter((_, i) => i % z === 0); };
export function sekimoRodikliai(pedsakas, r, trukme) {
  const t0 = pedsakas[0].t, q = pedsakas.filter(p => p.t - t0 > 500), n = q.map(p => p.n), vid = vidurkis(n), viduj = n.filter(v => v <= r).length / n.length;
  return { vid, did: Math.max(...n), trukme, lauke: 1 - viduj, e: retinti(q, 120).map(p => ({ t: (p.t - t0) / 1000, x: p[0], y: p[1], n: p.n })), dalys: [['tikslumas', rib100(108 - vid * 4)], ['laikas rate', rib100(viduj * 100)]], svoriai: [0.6, 0.4] };
}

// Laikymas vietoje. Drebėjimas – greita judesio dalis: taškas minus jo paties 0,25 s vidurkis. Lėtas slinkimas į drebėjimą neįeina.
export const LANGAS = 0.25;
export function laikymoRodikliai(taskai, c, r, trukme) {
  // Kai ranka nejuda, naršyklė įvykių nesiunčia: tarpe žymeklis stovi vietoje iki pat kito įvykio
  const t0 = taskai[0].t, p = []; for (const q of [...taskai, Object.assign([...taskai.at(-1)], { t: t0 + trukme * 1000 })]) { const a = p.at(-1), t = (q.t - t0) / 1000; if (a && t <= a.t || t > trukme) continue; if (a && t - a.t > 0.05) for (let u = a.t + 0.01; u < t - 0.004; u += 0.01) p.push({ t: u, x: a.x, y: a.y }); p.push({ t, x: q[0], y: q[1] }); }
  const I = [[0, 0]]; for (let i = 1; i < p.length; i++) { const d = p[i].t - p[i - 1].t; I.push([I[i - 1][0] + d * (p[i].x + p[i - 1].x) / 2, I[i - 1][1] + d * (p[i].y + p[i - 1].y) / 2]); }
  const integ = t => { let a = 0, b = p.length - 1; while (b - a > 1) { const m = a + b >> 1; if (p[m].t <= t) a = m; else b = m; } const d = t - p[a].t, f = d / (p[b].t - p[a].t || 1); return ['x', 'y'].map((k, j) => I[a][j] + d * (p[a][k] + (p[a][k] + (p[b][k] - p[a][k]) * f)) / 2); };
  let sv = 0, treb = 0, viduj = 0, atst = 0, did = 0, mn = [1e9, 1e9], mx = [-1e9, -1e9]; const e = [];
  for (let i = 1; i < p.length - 1; i++) {
    const q = p[i]; if (q.t < 0.5 || q.t > trukme - LANGAS / 2) continue; // pirmą pusę sekundės ranka dar įsitaiso
    const w = (p[i + 1].t - p[i - 1].t) / 2, a = integ(q.t - LANGAS / 2), b = integ(q.t + LANGAS / 2), x = (b[0] - a[0]) / LANGAS, y = (b[1] - a[1]) / LANGAS, n = Math.hypot(q.x - c[0], q.y - c[1]);
    sv += w; treb += w * ((q.x - x) ** 2 + (q.y - y) ** 2); if (n <= r) viduj += w; atst += w * n; did = Math.max(did, n); mn = [Math.min(mn[0], x), Math.min(mn[1], y)]; mx = [Math.max(mx[0], x), Math.max(mx[1], y)]; e.push({ t: q.t, x: q.x, y: q.y, n });
  }
  treb = Math.sqrt(treb / sv); viduj /= sv;
  return { trukme, vid: atst / sv, did, treb, slink: Math.hypot(mx[0] - mn[0], mx[1] - mn[1]), lauke: 1 - viduj, e, dalys: [['ramumas', rib100(105 - treb * 25)], ['laikas rate', rib100(viduj * 100)]], svoriai: [0.6, 0.4] };
}
// Taikymas iš eilės: paklaida kiekviename taške ir laikas tarp atleidimų (pirmas taškas tik paleidžia laikrodį)
export function taikymoRodikliai(suviai, r) {
  const kl = suviai.map(s => s.e), vid = vidurkis(kl), lauke = kl.filter(k => k > r).length / kl.length, tempas = (suviai.at(-1).t - suviai[0].t) / 1000 / (suviai.length - 1);
  return { vid, did: Math.max(...kl), trukme: tempas * (suviai.length - 1), tempas, lauke, suviai: [...suviai], dalys: [['tikslumas', rib100(104 - vid * 6 - lauke * 30)], ['greitis', rib100(125 - tempas * 50)]], svoriai: [0.65, 0.35] };
}
export const balas = r => Math.round(r.dalys.reduce((s, d, i) => s + d[1] * r.svoriai[i], 0));

// Spaudimas: tikras tik tada, kai prietaisas siunčia kintančias reikšmes. Pelė visada siunčia 0,5, dalis ekranų – 0 arba 1.
export const spaudimasYra = (sp, kuo) => kuo !== 'mouse' && new Set(sp.map(p => p.s).filter(s => s > 0 && s < 1 && s !== 0.5)).size >= 4;
export function spaudimoRodikliai(sp, kuo) {
  if (!spaudimasYra(sp, kuo)) return null; const q = sp.filter(p => p.s > 0), t0 = q[0].t; let sv = 0, v = 0, k = 0;
  for (let i = 1; i < q.length; i++) { const d = q[i].t - q[i - 1].t; if (d <= 0 || q[i].nr !== q[i - 1].nr) continue; const m = (q[i].s + q[i - 1].s) / 2; sv += d; v += d * m; k += d * m * m; } if (!sv) return null;
  v /= sv; return { vid: v, svyr: Math.sqrt(Math.max(0, k / sv - v * v)) / v, e: retinti(q, 160).map(p => ({ t: (p.t - t0) / 1000, x: p.x, y: p.y, s: p.s })) };
}

// ---- Pažanga ----
const du = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${du(d.getMonth() + 1)}-${du(d.getDate())}`;
export const diena = ms => iso(new Date(ms));
export const savaite = ms => { const d = new Date(ms); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return iso(d); }; // savaitės pirmadienis
export function grupuoti(B, kaip) {
  const g = new Map(); for (const k of [...B].sort((a, b) => a.kada - b.kada)) { const r = kaip(k.kada); if (!g.has(r)) g.set(r, []); g.get(r).push(k.balas); }
  return [...g].map(([r, b]) => ({ r, x: Date.parse(r + 'T12:00:00Z') / 864e5, b, n: b.length, vid: vidurkis(b), ger: Math.max(...b), svyr: nuokrypis(b) }));
}
// Ar pokytis didesnis už įprastą svyravimą: pirmi ir paskutiniai bandymai, Velčo t kriterijus, 99 % riba (griežtesnė, nes į rezultatą žiūrima daug kartų)
export function pokytis(B) {
  const s = [...B].sort((a, b) => a.kada - b.kada), n = s.length, dienu = new Set(s.map(k => diena(k.kada))).size; if (n < 10 || dienu < 2) return { n, dienu };
  const k = Math.min(10, Math.floor(n / 2)), a = s.slice(0, k).map(q => q.balas), b = s.slice(-k).map(q => q.balas), [va, vb] = [a, b].map(q => Math.max(1, nuokrypis(q) ** 2) / k), lv = (va + vb) ** 2 / ((va ** 2 + vb ** 2) / (k - 1)), t = 2.576 + 4.9 / lv + 10 / lv ** 2, nuo = vidurkis(a), iki = vidurkis(b), riba = t * Math.sqrt(va + vb);
  return { n, dienu, k, nuo, iki, riba, kryptis: Math.abs(iki - nuo) <= riba ? 0 : Math.sign(iki - nuo) };
}

// ---- Bandymo įrašas ----
export const sutvarkytiKoda = s => { const v = String(s ?? '').normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase(); return v.replace(/\d.*/, '').slice(0, 2) + v.replace(/\D/g, '').slice(0, 3); };
const sk = (x, d = 1e7) => Number.isFinite(x) && x >= 0 && x < d;
export function tvarkingas(k, { pratimai, formos, plociai }) { // įrašas iš atminties arba failo: paliekami tik žinomi laukai
  if (!k || typeof k !== 'object' || !sk(k.kada, 1e14) || !Object.hasOwn(pratimai, k.pratimas) || !Object.hasOwn(plociai, k.plotis) || !['d', 'k'].includes(k.ranka) || !sk(k.balas, 100.001) || ![k.trukme, k.vid, k.did].every(x => sk(x)) || k.pratimas === 'linija' && !Object.hasOwn(formos, k.forma)) return null;
  const r = { kada: k.kada, pratimas: k.pratimas, forma: k.pratimas === 'linija' ? k.forma : '', plotis: k.plotis, ranka: k.ranka, balas: Math.round(k.balas), trukme: k.trukme, vid: k.vid, did: k.did, mm: sk(k.mm, 100) ? k.mm : 0 }, kodas = sutvarkytiKoda(k.kodas); if (kodas) r.kodas = kodas;
  if (['mouse', 'touch', 'pen'].includes(k.kuo)) r.kuo = k.kuo; for (const [v, d] of [['lauk', 1e4], ['treb', 1e4], ['slink', 1e4], ['sp', 101], ['spSv', 1000]]) if (sk(k[v], d)) r[v] = k[v]; return r;
}
export const raktas = k => [k.kada, k.pratimas, k.ranka, k.balas, k.kodas || ''].join('|');
export const rinkinys = k => [k.pratimas, k.forma, k.plotis, k.kuo || ''].join('|'); // palyginami tik bandymai su tais pačiais nustatymais ir tuo pačiu prietaisu
export function sulietiBandymus(esami, failas, zinomi, daugiausia) {
  let q; try { q = JSON.parse(failas); } catch { return null; } if (q?.programa !== 'rankos-tikslumas' || !Array.isArray(q.kartai)) return null;
  const yra = new Set(esami.map(raktas)), visi = [...esami]; let prideta = 0, buvo = 0, netiko = 0;
  for (const x of q.kartai) { const k = tvarkingas(x, zinomi); if (!k) { netiko++; continue; } if (yra.has(raktas(k))) { buvo++; continue; } yra.add(raktas(k)); visi.push(k); prideta++; }
  visi.sort((a, b) => b.kada - a.kada); return { kartai: visi.slice(0, daugiausia), prideta, buvo, netiko, netilpo: Math.max(0, visi.length - daugiausia) };
}
