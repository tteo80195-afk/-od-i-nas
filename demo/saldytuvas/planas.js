// Savaitės planas: 14 valgymų (pietūs ir vakarienė), pirmiausia sunaudojama tai, kas greičiausiai genda. Failas nesiremia puslapiu, todėl tikrinamas atskirai.
import { PROD, PATIEKALAI, SABLONAI, NEVALGO } from './receptai.js';
export const VALGYMU = 14;

// Visi galimi patiekalai: pastovūs ir iš paties įrašytų produktų
export function meniu(savi, sand) {
  const m = PATIEKALAI.map(([pav, kiek, sp]) => ({ pav, kiek, sp }));
  for (const [id, { pav, r }] of Object.entries(savi)) if (sand[id]?.g > 0) for (const [s, kiek, sp] of SABLONAI[r] || []) m.push({ pav: `${pav} ${s}`, vardas: pav, su: s, kiek: Object.fromEntries(Object.entries(kiek).map(([k, g]) => [k === '*' ? id : k, g])), sp });
  return m;
}
const rusis = (k, savi) => PROD[k]?.[5] ?? savi[k]?.r;
export const tinka = (p, ne, savi) => { const draud = Object.keys(NEVALGO).filter(n => ne[n]).flatMap(n => NEVALGO[n][1]); return !Object.keys(p.kiek).some(k => draud.includes(rusis(k, savi))); };

// Ką suvartoja planas. Produktas naudojamas tik iki paskutinės tinkamos dienos (d = 1 – tik šiandien) ir ne daugiau, nei jo yra; ko trūksta – į pirkinius
export function eiga(planas, sand, zm) {
  const liko = {}, dien = [], pirkti = {}, kada = {}, sun = {}, valg = []; for (const k in sand) { liko[k] = sand[k].g; sun[k] = 0; }
  planas.forEach((p, m) => { const d = Math.floor(m / 2) + 1, v = {}; for (const [k, g] of Object.entries(p.kiek)) { const reik = g * zm, t = sand[k] && sand[k].d >= d ? Math.min(liko[k], reik) : 0; if (t) { liko[k] -= t; sun[k] += t; v[k] = t; } if (reik - t > reik * 0.15) { pirkti[k] = (pirkti[k] || 0) + reik - t; kada[k] ??= d - 1; } } valg.push(v); if (m % 2) dien.push({ ...liko }); });
  return { dien, sun, pirkti, kada, valg };
}
// Greitas to paties plano įvertinimas paieškai: kiek gendančio maisto sunaudota, kiek reikės pirkti, ar patiekalai nesikartoja
export function vertintojas(menu, sand, zm) {
  const id = Object.keys(sand), nr = Object.fromEntries(id.map((k, i) => [k, i])), G = Float64Array.from(id, k => sand[k].g), D = id.map(k => sand[k].d), W = D.map(d => (d < 7 ? 1 : 0.3) * (d <= 3 ? 1.3 : 1)), R = menu.map(p => Object.entries(p.kiek).filter(([k]) => k in nr).flatMap(([k, g]) => [nr[k], g * zm])), L = new Float64Array(id.length), kiek = new Int16Array(menu.length), kart = Math.max(1, zm / 2);
  return p => {
    L.set(G); kiek.fill(0); let b = 0;
    for (let m = 0; m < p.length; m++) { const r = R[p[m]], d = (m >> 1) + 1; for (let i = 0; i < r.length; i += 2) { const k = r[i], reik = r[i + 1], t = D[k] >= d ? Math.min(L[k], reik) : 0; L[k] -= t; b += t * W[k]; if (reik - t > reik * 0.15) b -= (reik - t) * 1.3; } const n = ++kiek[p[m]]; if (n > 1) b -= 170 * kart; if (n === 3) b -= 1050 * kart; else if (n > 3) b -= 350 * kart; if (m && p[m - 1] === p[m]) b -= 900 * kart; }
    return b;
  };
}
export function planuoti(menu, sand, zm, { kartai = 8, zingsniai = 7000, sekla = 3 } = {}) { // atkaitinimas: iš pradžių leidžiami ir blogesni keitimai
  const n = menu.length, V = vertintojas(menu, sand, zm), rnd = () => (sekla = sekla * 16807 % 2147483647) / 2147483647, sv = k => Math.floor(rnd() * k); let ger = null, gb = -Infinity;
  for (let k = 0; k < kartai; k++) {
    const p = Array.from({ length: VALGYMU }, () => sv(n)); let b = V(p); if (b > gb) { gb = b; ger = [...p]; }
    for (let i = 0; i < zingsniai; i++) { const T = 90 * zm * (1 - i / zingsniai) ** 2 + 0.5, a = sv(VALGYMU), c = sv(VALGYMU), pa = p[a], pc = p[c]; if (rnd() < 0.55) p[a] = sv(n); else { p[a] = pc; p[c] = pa; } const t = V(p); if (t >= b || rnd() < Math.exp((t - b) / T)) { b = t; if (b > gb) { gb = b; ger = [...p]; } } else { p[c] = pc; p[a] = pa; } }
  }
  return ger.map(i => menu[i]);
}
