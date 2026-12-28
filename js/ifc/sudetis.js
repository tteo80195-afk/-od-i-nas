// Iš ko sudarytos išorinės sienos: medžiagos ir storiai, kaip įrašyta IFC faile. Programa jų nespėja.
const mm = x => Math.round(x * 1e4) / 10;
export const sudetiesRaktas = q => q ? q.map(s => `${s[0] ?? ''}|${s[1] == null ? '' : mm(s[1])}`).join('§') : '';
export const bendrasStoris = q => q?.length && q.every(s => s[1] != null) ? q.reduce((v, s) => v + s[1], 0) : null;

// Vienodos sudėties išorinės sienos sudedamos į vieną eilutę. Eilutės be sluoksnių lieka gale – „faile neįrašyta“.
export function sienuSudetis(M, rez) {
  const g = new Map(); for (const s of M.isor) {
    const q = s.medziagos ?? null, k = sudetiesRaktas(q), x = g.get(k) ?? { raktas: k, sluoksniai: q, storis: bendrasStoris(q), n: 0, plotas: 0, nesutampa: 0 }, i = rez.info.get(s.id); x.n++; x.plotas += i.fasade; g.set(k, x);
    if (x.storis != null && i.storis != null && Math.abs(i.storis - x.storis) > Math.max(0.006, 0.02 * x.storis)) x.nesutampa++; // įrašyti sluoksniai storesni ar plonesni už nupieštą sieną
  }
  return [...g.values()].sort((a, b) => !a.sluoksniai - !b.sluoksniai || b.plotas - a.plotas);
}
