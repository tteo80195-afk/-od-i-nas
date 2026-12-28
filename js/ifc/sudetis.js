// Iš ko sudarytos išorinės sienos: medžiagos ir storiai, kaip įrašyta IFC faile. Programa jų nespėja.
const mm = x => Math.round(x * 1e4) / 10;
export const sudetiesRaktas = q => q ? q.map(s => `${s[0] ?? ''}|${s[1] == null ? '' : mm(s[1])}`).join('§') : '';
export const bendrasStoris = q => q?.length && q.every(s => s[1] != null) ? q.reduce((v, s) => v + s[1], 0) : null;

// Siena įtartina, jei beveik visos tokios pat sudėties sienos yra kitoje pusėje (pvz., gipso pertvara, patekusi į fasadą)
export function zymetiPagalSudeti(sienos) {
  const K = new Map(), pl = s => (s.u1 - s.u0) * (s.v1 - s.v0), su = sienos.filter(s => s.medziagos);
  for (const s of su) { const k = sudetiesRaktas(s.medziagos), x = K.get(k) ?? { true: [0, 0], false: [0, 0] }, q = x[!!s.isorine]; q[0] += pl(s); q[1]++; K.set(k, x); }
  for (const s of su) { const x = K.get(sudetiesRaktas(s.medziagos)), sava = x[!!s.isorine], kita = x[!s.isorine]; s.kitokia = kita[0] > 3 * sava[0] && kita[1] >= 3 * sava[1]; }
}

// Vienodos sudėties išorinės sienos sudedamos į vieną eilutę. Eilutės be sluoksnių lieka gale – „faile neįrašyta“.
export function sienuSudetis(M, rez) {
  const g = new Map(); for (const s of M.isor) {
    const q = s.medziagos ?? null, k = sudetiesRaktas(q), x = g.get(k) ?? { raktas: k, sluoksniai: q, storis: bendrasStoris(q), n: 0, plotas: 0, nesutampa: 0 }, i = rez.info.get(s.id); x.n++; x.plotas += i.fasade; g.set(k, x);
    if (x.storis != null && i.storis != null && Math.abs(i.storis - x.storis) > Math.max(0.006, 0.02 * x.storis)) x.nesutampa++; // įrašyti sluoksniai storesni ar plonesni už nupieštą sieną
  }
  return [...g.values()].sort((a, b) => !a.sluoksniai - !b.sluoksniai || b.plotas - a.plotas);
}
