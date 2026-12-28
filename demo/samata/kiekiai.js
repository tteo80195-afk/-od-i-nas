// Darbų kiekiai iš pastato modelio. Prie kiekvieno kiekio – iš ko jis suskaičiuotas.
import { skaicius } from '../../js/ui.js';
const s1 = n => skaicius(n, 1), FAS = { A: 'priekis', B: 'dešinė', C: 'galas', D: 'kairė' };
const lauko = r => e => e.rusis === r && e.isorine && !e.dubliuota && !e.stoge;

// Pavyzdinės kainos be PVM: medžiaga ir darbas už vienetą
export const DARBAI = [
  { id: 'pastoliai', gr: 'Fasadas', vardas: 'Pastoliai fasadui', vnt: 'm²', med: 3, darb: 5, spalva: 0x8a8f94, el: e => e.rusis === 'siena' && e.isorine },
  { id: 'fasadas', gr: 'Fasadas', vardas: 'Fasado apšiltinimas ir apdaila', vnt: 'm²', med: 48, darb: 42, spalva: 0xe0a54a, el: e => e.rusis === 'siena' && e.isorine },
  { id: 'angokrasciai', gr: 'Fasadas', vardas: 'Angokraščių apdaila', vnt: 'm', med: 9, darb: 14, spalva: 0xc77f3b, el: e => lauko('langas')(e) || lauko('durys')(e) },
  { id: 'langai', gr: 'Fasadas', vardas: 'Langai su montavimu', vnt: 'm²', med: 210, darb: 55, spalva: 0x3f87a6, el: lauko('langas') },
  { id: 'palanges', gr: 'Fasadas', vardas: 'Lauko palangės', vnt: 'm', med: 14, darb: 8, spalva: 0x5d9bb5, el: lauko('langas') },
  { id: 'stiklas', gr: 'Fasadas', vardas: 'Stiklo fasadai', vnt: 'm²', med: 330, darb: 110, spalva: 0x4a9fae, el: e => e.rusis === 'stiklas' && e.isorine },
  { id: 'durys', gr: 'Fasadas', vardas: 'Lauko durys', vnt: 'vnt.', med: 780, darb: 160, spalva: 0x7d4f35, el: lauko('durys') },
  { id: 'stogas', gr: 'Stogas', vardas: 'Stogo danga', vnt: 'm²', med: 39, darb: 31, spalva: 0x9b5a45, el: e => e.rusis === 'stogas' },
  { id: 'stoglangiai', gr: 'Stogas', vardas: 'Stogo langai', vnt: 'vnt.', med: 420, darb: 150, spalva: 0x3f87a6, el: e => e.rusis === 'langas' && e.stoge },
  { id: 'vidaus', gr: 'Vidus', vardas: 'Vidinių sienų dažymas iš abiejų pusių', vnt: 'm²', med: 4, darb: 9, spalva: 0x7f9b88, el: e => e.rusis === 'siena' && !e.isorine },
  { id: 'vidurys', gr: 'Vidus', vardas: 'Vidaus durys', vnt: 'vnt.', med: 190, darb: 70, spalva: 0x9c7a5b, el: e => e.rusis === 'durys' && !e.isorine && !e.dubliuota && !e.stoge },
  { id: 'grindys', gr: 'Vidus', vardas: 'Grindų danga', vnt: 'm²', med: 26, darb: 16, spalva: 0xb58b5c, el: (e, M) => M.grindys.plokstes.has(e) },
];

const ABEJONES = {
  nera: 'Pasitikrink: faile nerasta plokščių, virš kurių būtų patalpos, todėl grindų plotą įrašyk ranka.',
  konturas: 'Pasitikrink: pastato kontūras neuždaras, todėl gali būti įskaičiuotos terasos ir plotas po sienomis.',
  nesandaru: 'Pasitikrink: dalies aukštų sienos neuždaro patalpų, todėl jų ribos paimtos iš gretimo pjūvio.',
  truksta: 'Pasitikrink: po dalimi patalpų faile nėra plokštės, todėl plotas gali būti per mažas.',
};

// Grąžina { id: { kiek, is: [[eilutė, reikšmė], …], past } }
export function kiekiai(M, rez) {
  const q = rez.kiekiai, L = M.angos.filter(lauko('langas')), D = M.angos.filter(lauko('durys')), i = o => rez.info.get(o.id) ?? { w: 0, h: 0 }, R = {};
  const G = M.grindys, fas = Object.entries(q.fasadai).sort();
  const langai = fas.reduce((s, [, f]) => s + f.langai, 0), durys = fas.reduce((s, [, f]) => s + f.durys, 0), stikl = fas.reduce((s, [, f]) => s + f.stiklas, 0);
  R.pastoliai = { kiek: q.fasadasBruto, is: fas.map(([r, f]) => [`Fasadas ${r}, ${FAS[r]}`, s1(f.bruto) + ' m²']), past: 'Visas fasado plotas su angomis.' };
  R.fasadas = { kiek: q.fasadasNeto, is: [['Visas fasado plotas', s1(q.fasadasBruto) + ' m²'], ['Atimti langai', '−' + s1(langai) + ' m²'], ['Atimtos durys', '−' + s1(durys) + ' m²'], stikl > 0 && ['Atimti stiklo fasadai', '−' + s1(stikl) + ' m²']].filter(Boolean) };
  const lp = L.reduce((s, o) => s + 2 * i(o).h + i(o).w, 0), dp = D.reduce((s, o) => s + 2 * i(o).h + i(o).w, 0);
  R.angokrasciai = { kiek: lp + dp, is: [['Langų šonai ir viršus', s1(lp) + ' m'], ['Durų šonai ir viršus', s1(dp) + ' m']] };
  const dyd = new Map(); for (const o of L) { const { w, h } = i(o), k = `${skaicius(w, 2)} × ${skaicius(h, 2)} m`; dyd.set(k, (dyd.get(k) || 0) + 1); }
  const did = [...dyd].sort((a, b) => b[1] - a[1]); R.langai = { kiek: q.langai.pl, is: did.slice(0, 6).map(([k, n]) => [k, n + ' vnt.']).concat(did.length > 6 ? [['Kitų dydžių', did.slice(6).reduce((s, x) => s + x[1], 0) + ' vnt.']] : []) };
  R.palanges = { kiek: L.reduce((s, o) => s + i(o).w, 0), is: [['Langų pločių suma', L.length + ' vnt.']] };
  R.stiklas = { kiek: q.stiklas.pl, is: [['Stiklo fasadų', q.stiklas.n + ' vnt.']] };
  R.durys = { kiek: q.durys.n, is: [['Bendras plotas', s1(q.durys.pl) + ' m²']] };
  R.stogas = { kiek: q.stogas, is: [['Stogo elementų', M.el.filter(e => e.rusis === 'stogas').length + ' vnt.']], past: 'Tikras nuožulnus paviršius, ne projekcija. Vienas po kitu esantys sluoksniai skaičiuojami vieną kartą.' };
  R.stoglangiai = { kiek: q.stogoLangai, is: [] };
  // Dvigubos išorinės sienos vidinis sluoksnis dažomas tik iš kambario pusės, kita jo pusė yra sienos viduje
  const sl = Math.min(q.vidSluoksnis, q.vidSienos); R.vidaus = { kiek: q.vidSienos * 2 - sl, is: [['Vidinių sienų be angų', s1(q.vidSienos - sl) + ' m²'], ['Pusių', '× 2'], ...(sl > 0.5 ? [['Išorinių sienų vidinis sluoksnis, viena pusė', s1(sl) + ' m²']] : [])] };
  R.vidurys = { kiek: q.vidDurys.n, is: [['Bendras plotas', s1(q.vidDurys.pl) + ' m²']] };
  R.grindys = { kiek: q.grindys, is: [...G.aukstai.map(a => [`Aukštas ${skaicius(a.lygis, 1)} m lygyje`, s1(a.plotas) + ' m²']), Math.abs(q.grindys - G.plotas) > 0.05 && ['Dėl pakeistų matmenų', (q.grindys > G.plotas ? '+' : '−') + s1(Math.abs(q.grindys - G.plotas)) + ' m²'], G.pastoge > 1 && ['Pastogė be langų ir vidinių sienų, neįskaičiuota', s1(G.pastoge) + ' m²'], G.viso > 0 && ['Panaudota plokščių iš faile esančių', `${G.plokstes.size} iš ${G.viso}`]].filter(Boolean),
    past: 'Plotas be vietos po sienomis. Viena ant kitos gulinčios plokštės skaičiuojamos vieną kartą. Terasos, pamatai ir stogas neįskaičiuoti.', abejones: G.abejones.map(a => ABEJONES[a]) };
  return R;
}

// Kiekių žiniaraštis: kiekvienas fasado elementas su failo GlobalId, kad būtų galima patikrinti projekte
export function ziniarastis(M, rez) {
  const E = [];
  for (const s of [...M.isor, ...M.stiklai.filter(x => x.isorine)]) { const i = rez.info.get(s.id); if (i) E.push([s.rusis === 'stiklas' ? 'Stiklo fasadas' : 'Išorinė siena', s.vardas, s.guid, s.fasadas, i.ilgis, i.aukstis, i.neto]); }
  for (const o of M.angos) { const i = rez.info.get(o.id); if (!i || o.dubliuota || o.stoge) continue; E.push([o.rusis === 'langas' ? 'Langas' : o.isorine ? 'Lauko durys' : 'Vidaus durys', o.vardas, o.guid, (o.fasSiena ?? o.siena)?.fasadas ?? '', i.w, i.h, i.w * i.h]); }
  return E;
}
