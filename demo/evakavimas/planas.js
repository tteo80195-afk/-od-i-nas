// Evakavimo skaičiavimas be vaizdo: keliai, planai, paieška ir perplanavimas įvykiui atsitikus pakeliui.
export const MZ = [[500, 735], [500, 565], [245, 540], [765, 555], [480, 365], [190, 335], [810, 335], [495, 175], [235, 125], [775, 120], [95, 660], [905, 700], [650, 250], [335, 670]];
// k – kelias, l – lauko kelias, t – takas
export const KEL = [[0, 1, 'k'], [1, 2, 'k'], [1, 3, 'k'], [1, 4, 'k'], [3, 6, 'k'], [4, 5, 'k'], [4, 6, 'k'], [4, 7, 'k'], [7, 9, 'k'], [5, 8, 'k'], [7, 8, 'l'], [2, 10, 'l'], [3, 11, 'k'], [0, 11, 'l'], [6, 9, 'l'], [7, 12, 'l'], [12, 6, 't'], [0, 13, 't'], [13, 2, 't']];
export const SKUBA = { r: ['Skubus', 35, '#b9372b'], g: ['Vidutinis', 60, '#c98a14'], z: ['Lengvas', 90, '#2f7d50'] };
export const ZM = [[8, 'r', -34, -8], [6, 'r', 40, 0], [13, 'r', 0, 40], [2, 'g', -10, -40], [5, 'g', -42, 0], [9, 'g', 40, -8], [11, 'g', 6, -42], [10, 'z', -6, 42], [7, 'z', -6, -42], [12, 'z', 34, -26]].map(([m, s, dx, dy], i) => ({ i, m, s, x: MZ[m][0] + dx, y: MZ[m][1] + dy }));
export const TR = [
  { id: 0, vardas: 'Greitoji', vietos: 2, gr: { k: 90 }, sp: '#245a50', apie: '2 vietos, tik keliais' },
  { id: 1, vardas: 'Visureigis', vietos: 3, gr: { k: 62, l: 46 }, sp: '#3f5f9e', apie: '3 vietos, ir lauko keliais' },
  { id: 2, vardas: 'Keturratis', vietos: 1, gr: { k: 70, l: 58, t: 48 }, sp: '#8a4f86', apie: '1 vieta, pravažiuoja takais' },
];
export const PAIMTI = 2, PERDUOTI = 3, GRIZTI = -1; // GRIZTI eilės pradžioje: pirma nuvežti jau paimtus
// Kur kelias kerta upę
export const TILTAI = [[3, 490, 462, -84], [4, 786, 452, -78]];
const E = 1e-6;
// Visur ekrane rodoma pradėta minutė (35,4 yra 36), todėl vėlavimas skaičiuojamas pagal tą patį skaičių, kurį mato žmogus
export const minutes = v => Math.ceil(v - E);
export const veluoja = (z, v) => v != null && minutes(v) > SKUBA[ZM[z].s][1];
// Užtvara stovi kelio viduryje arba ant tilto. BLOKAS – kuri tai kelio dalis nuo pirmo galo
export const viduriai = KEL.map(([a, b], i) => TILTAI.find(t => t[0] === i)?.slice(1, 3) ?? [(MZ[a][0] + MZ[b][0]) / 2, (MZ[a][1] + MZ[b][1]) / 2]);
const BLOKAS = KEL.map(([a, b], i) => { const [p, q, v] = [MZ[a], MZ[b], viduriai[i]], dx = q[0] - p[0], dy = q[1] - p[1]; return ((v[0] - p[0]) * dx + (v[1] - p[1]) * dy) / (dx * dx + dy * dy); });
const ILGIS = KEL.map(([a, b]) => Math.hypot(MZ[a][0] - MZ[b][0], MZ[a][1] - MZ[b][1])), trunka = (t, k) => ILGIS[k] / TR[t].gr[KEL[k][2]];
const tarp = new Map(KEL.flatMap(([a, b], k) => [[a * 20 + b, k], [b * 20 + a, k]]));

// Trumpiausi keliai kiekvienai priemonei; uždaryti keliai praleidžiami
export const tinklas = uzd => ({ uzd, A: TR.map(t => MZ.map((_, nuo) => {
  const d = MZ.map(() => Infinity), is = [], liko = new Set(MZ.keys()); d[nuo] = 0;
  while (liko.size) { const a = [...liko].reduce((x, y) => d[y] < d[x] ? y : x); liko.delete(a); if (d[a] === Infinity) break; for (const [k, [p, q, r]] of KEL.entries()) { const b = p === a ? q : q === a ? p : -1; if (b < 0 || uzd.has(k) || !t.gr[r]) continue; const n = d[a] + trunka(t.id, k); if (n < d[b]) { d[b] = n; is[b] = a; } } }
  return { d, kelias: k => { const r = [k]; while (r[0] !== nuo) r.unshift(is[r[0]]); return r; } };
})) });
// Vieta – sankryžos numeris arba taškas ant kelio { k, f }: f – nuvažiuota dalis nuo pirmo kelio galo.
// Iš užsidariusio kelio galima išvažiuoti tik į tą galą, kuris priemonės pusėje
const galai = (N, t, { k, f }) => { const [p, q] = KEL[k], T = trunka(t, k), g = [[p, f * T, 0], [q, (1 - f) * T, 1]]; return N.uzd.has(k) ? [g[f <= BLOKAS[k] ? 0 : 1]] : g; };
const isVietos = (N, t, v, m) => galai(N, t, v).reduce((x, y) => y[1] + N.A[t][y[0]].d[m] < x[1] + N.A[t][x[0]].d[m] ? y : x);
const atstumai = (N, t, v) => typeof v === 'number' ? N.A[t][v].d : MZ.map((_, m) => { const g = isVietos(N, t, v, m); return g[1] + N.A[t][g[0]].d[m]; });

// Būsena: kas kur yra plano (arba perplanavimo) minutę. t – kada priemonė laisva, v – kur ji, vez – kas viduje, buvo – visi jau paimti, ist – jau nuvažiuotos atkarpos
export const pradzia = () => ({ t: 0, tr: TR.map(() => ({ t: 0, v: 0, vez: [], buvo: [], ist: [] })), atv: Array(10).fill(null), paimta: Array(10).fill(null) });
export const busena = (N, S) => ({ ...S, N, tr: S.tr.map((s, t) => ({ ...s, d: atstumai(N, t, s.v) })) });
export const grizta = (B, t) => B.tr[t].d[0] < Infinity;
export const pasiekia = (B, t, z) => grizta(B, t) && B.tr[t].d[ZM[z].m] < Infinity;
export const jauPaimtas = (B, z) => B.tr.some(s => s.buvo.includes(z));
// Ar priemonė veža ne pilna: tada gali arba paimti dar vieną, arba pirma grįžti
export const galiGrizti = (B, t) => B.tr[t].vez.length > 0 && B.tr[t].vez.length < TR[t].vietos && grizta(B, t);
export const tvarkyti = (B, planas) => planas.map((e, t) => { const z = e.filter(x => x >= 0); return e[0] === GRIZTI && z.length && galiGrizti(B, t) ? [GRIZTI, ...z] : z; });

// Planas – trys eilės. Grąžina laikus ir judėjimo atkarpas: v – važiuoja, p – paima, d – perduoda medikams
export function skaiciuoti(B, planas) {
  const atv = [...B.atv], paimta = [...B.paimta], { N } = B;
  const judesiai = planas.map((e, t) => {
    const s = B.tr[t], jud = [...s.ist]; let l = s.t, v = s.v, vez = s.vez, i = 0; if (!grizta(B, t)) return jud;
    const atkarpa = (k, f0, i) => { const [p, q] = KEL[k], f1 = i === p ? 0 : 1, dt = Math.abs(f1 - f0) * trunka(t, k), tsk = f => [MZ[p][0] + (MZ[q][0] - MZ[p][0]) * f, MZ[p][1] + (MZ[q][1] - MZ[p][1]) * f]; if (dt > 1e-9) jud.push({ tipas: 'v', nuo: l, iki: l + dt, a: tsk(f0), b: tsk(f1), k, f0, f1, i }); l += dt; };
    const vaz = m => { if (typeof v !== 'number') { const g = isVietos(N, t, v, m); atkarpa(v.k, v.f, g[0]); v = g[0]; } const r = N.A[t][v].kelias(m); for (let j = 1; j < r.length; j++) { const k = tarp.get(r[j - 1] * 20 + r[j]); atkarpa(k, KEL[k][0] === r[j - 1] ? 0 : 1, r[j]); } v = m; };
    for (;;) {
      const pirma = e[i] === GRIZTI; if (pirma) i++; const g = pirma && vez.length ? i : Math.min(e.length, i + TR[t].vietos - vez.length); if (g === i && !vez.length) return jud;
      const grupe = [...vez]; for (; i < g; i++) { const z = e[i]; vaz(ZM[z].m); jud.push({ tipas: 'p', nuo: l, iki: l + PAIMTI, a: MZ[v], b: MZ[v], z }); l += PAIMTI; paimta[z] = l; grupe.push(z); }
      vaz(0); for (const z of grupe) atv[z] = l; jud.push({ tipas: 'd', nuo: l, iki: l + PERDUOTI, a: MZ[0], b: MZ[0] }); l += PERDUOTI; vez = [];
    }
  });
  const pab = Math.max(1, ...atv.map(a => a ?? 0)), sk = ZM.filter(z => z.s === 'r' && atv[z.i] != null);
  return { atv, paimta, judesiai, pabaiga: pab, galas: Math.max(pab, B.t), nenuvezti: atv.filter(a => a == null).length, veluoja: ZM.filter(z => veluoja(z.i, atv[z.i])).length, vidurkis: sk.length ? sk.reduce((s, z) => s + atv[z.i], 0) / sk.length : null };
}
// Kas jau įvyko iki T minutės: paimti lieka viduje, pradėtas paėmimas ar perdavimas pabaigiamas, važiuojanti priemonė lieka ten, kur yra
export function fiksuoti(B, planas, rez, T) {
  T = Math.max(T, B.t); const atv = [...B.atv], paimta = [...B.paimta];
  const tr = B.tr.map((s, t) => {
    const n = { t: Math.max(T, s.t), v: s.v, vez: [...s.vez], buvo: [...s.buvo], ist: [...s.ist], grizo: false };
    for (const q of rez.judesiai[t].slice(s.ist.length)) {
      if (q.tipas === 'd' ? q.nuo > T + E : q.nuo >= T - E) break;
      if (q.tipas === 'v' && q.iki > T + E) { const u = (T - q.nuo) / (q.iki - q.nuo), f = q.f0 + (q.f1 - q.f0) * u, b = [0, 1].map(j => q.a[j] + (q.b[j] - q.a[j]) * u); n.ist.push({ ...q, iki: T, b, f1: f }); n.v = { k: q.k, f, i: q.i }; n.t = T; break; }
      n.ist.push(q); n.t = Math.max(T, q.iki);
      if (q.tipas === 'v') n.v = q.i; else if (q.tipas === 'p') { n.vez.push(q.z); n.buvo.push(q.z); paimta[q.z] = q.iki; } else { for (const z of n.vez) atv[z] = q.nuo; n.vez = []; n.grizo = true; }
    }
    return n;
  });
  const S = busena(B.N, { t: T, tr, atv, paimta }); return { B: S, planas: tvarkyti(S, planas.map((e, t) => e.filter(z => z === GRIZTI ? !tr[t].grizo : !tr[t].buvo.includes(z)))) };
}

const SV = ZM.map(z => ({ r: 6, g: 2, z: 0.6 })[z.s]), RIBA = ZM.map(z => SKUBA[z.s][1]);
// Plano įvertis be animacijos duomenų: [neprivežti, vėluojantys, laikų kaina, paskutinis atvykimas]. Mažiau – geriau, svarbiausia pirma
export function ivertis(B, p) {
  let vel = 0, k = 0, pab = 0, n = 0; const viso = (l, z) => { n++; k += l * SV[z] * 0.2; if (minutes(l) > RIBA[z]) { vel++; k += (l - RIBA[z]) * SV[z] * 4; } };
  for (let z = 0; z < 10; z++) if (B.atv[z] != null) { n++; if (minutes(B.atv[z]) > RIBA[z]) vel++; if (B.atv[z] > pab) pab = B.atv[z]; }
  for (let t = 0; t < 3; t++) {
    const s = B.tr[t], e = p[t], A = B.N.A[t], v = TR[t].vietos, baze = A[0].d; let l = s.t, d = s.d, vz = s.vez.length, i = 0; if (d[0] === Infinity) continue;
    while (vz || i < e.length) {
      const pirma = e[i] === GRIZTI; if (pirma) i++; const g = pirma && vz ? i : Math.min(e.length, i + v - vz); if (g === i && !vz) break;
      for (let j = i; j < g; j++) { const m = ZM[e[j]].m; l += d[m] + PAIMTI; d = A[m].d; } l += d[0];
      if (vz) { for (const z of s.vez) viso(l, z); vz = 0; } for (; i < g; i++) viso(l, e[i]); if (l > pab) pab = l; l += PERDUOTI; d = baze;
    }
  }
  return [10 - n, vel, k + pab, minutes(pab)];
}
export const geresnis = (a, b) => (a[0] - b[0] || a[1] - b[1] || a[2] - b[2]) < -1e-9;
// Atkaitinimas: iš pradžių leidžiama ir pabloginti, vėliau vis rečiau. Pradedama ir nuo dabartinio plano, todėl pasiūlymas niekada nebūna už jį blogesnis:
// jei vėluojančių tiek pat, ir paskutinis atvyksta ne vėliau. Jau paimti sužeistieji lieka savo priemonėje
export function siulyti(B, esamas, sekla = 5) {
  const rnd = () => (sekla = sekla * 16807 % 2147483647) / 2147483647, sv = (r, w) => r[0] * 3000 + r[1] * w + r[2], gali = ZM.map(z => TR.filter(t => pasiekia(B, t.id, z.i)).map(t => t.id)), L = ZM.map(z => z.i).filter(z => !jauPaimtas(B, z)), pirma = TR.map(t => t.id).filter(t => galiGrizti(B, t));
  let ger = esamas.map(e => [...e]), gk = ivertis(B, ger); const pr = gk, tinka = c => geresnis(c, gk) && (c[0] < pr[0] || c[1] < pr[1] || c[3] <= pr[3]);
  if (!L.length) return ger; const nuo = performance.now();
  for (let k = 0; k < 28 && performance.now() - nuo < 450; k++) { const w = [60, 700][k >> 1 & 1]; // vienuose bandymuose svarbiau laikas, kituose – vėluojančių skaičius
    let p = k % 7 ? [[], [], []] : esamas.map(e => [...e]); const yra = new Set(p.flat());
    for (const z of L.map(i => ZM[i]).sort((a, b) => SKUBA[a.s][1] - SKUBA[b.s][1])) if (!yra.has(z.i) && gali[z.i].length) p[gali[z.i][Math.floor(rnd() * gali[z.i].length)]].push(z.i);
    if (!p.flat().length) break; let c = ivertis(B, p); if (tinka(c)) { gk = c; ger = p; }
    for (let n = 0, viso = L.length > 4 ? 9000 : 2500, T = k % 2 ? 600 : 80; n < viso; n++, T *= 1 - 8.1 / viso) {
      const q = p.map(e => [...e]);
      if (pirma.length && rnd() < 0.08) { const t = pirma[Math.floor(rnd() * pirma.length)]; q[t][0] === GRIZTI ? q[t].shift() : q[t].unshift(GRIZTI); }
      else {
        const z = L[Math.floor(rnd() * L.length)], a = q.findIndex(e => e.includes(z)); if (a < 0) continue; const i = q[a].indexOf(z);
        if (rnd() < 0.4) { const y = L[Math.floor(rnd() * L.length)], b = q.findIndex(e => e.includes(y)); if (b < 0 || y === z || !gali[z].includes(b) || !gali[y].includes(a)) continue; const j = q[b].indexOf(y); q[a][i] = y; q[b][j] = z; }
        else { q[a].splice(i, 1); const t = gali[z][Math.floor(rnd() * gali[z].length)], o = q[t][0] === GRIZTI ? 1 : 0; q[t].splice(o + Math.floor(rnd() * (q[t].length - o + 1)), 0, z); }
      }
      const d = ivertis(B, q), sk = sv(d, w) - sv(c, w); if (sk <= 0 || rnd() < Math.exp(-sk / T)) { p = q; c = d; if (tinka(c)) { gk = c; ger = p; } }
    }
  }
  return tvarkyti(B, ger);
}
