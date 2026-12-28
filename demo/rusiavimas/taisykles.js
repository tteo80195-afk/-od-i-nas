// Rūšiavimo taisyklės be vaizdo: eiga vienam ar dviem medikams, geriausia galima eiga ir kur dingo laikas. Visi skaičiai sugalvoti.
import { atsit } from '../../js/modeliai/aplinka.js';
export const PABAIGA = 40;
export const SPALVOS = { raudona: ['Raudona', 'pirmiausia', 0xc0392f], geltona: ['Geltona', 'gali palaukti', 0xd9a02c], zalia: ['Žalia', 'lengvas', 0x3f8a5b], juoda: ['Juoda', 'padėti nebegalima', 0x2b3133] };
// Kas matyti, kiek „jėgų“ liko (0–100), kiek netenka per minutę, kiek minučių trunka pagalba, poza, kaip atsako
const ATVEJAI = [
  ['Kojos žaizda, kraujas čiurškia', 62, 5.2, 3, 'guli'], ['Eina pats, laiko įbrėžtą ranką', 98, 0, 2, 'laiko'], ['Sunkiai kvėpuoja, krūtinės žaizda', 58, 3.6, 4, 'sedi'], ['Lūžusi blauzda, kalba aiškiai', 84, 0.5, 4, 'sedi'],
  ['Nekvėpuoja, neatsako', 0, 0, 0, 'guli'], ['Pilvo žaizda, išblyškęs', 66, 2.1, 5, 'sonu'], ['Apkurtęs, sutrikęs, vaikšto', 95, 0, 2, 'stovi', 'sutrikęs'], ['Nudegusios rankos, dejuoja', 78, 0.9, 4, 'sedi'],
  ['Rankos žaizda, tvarstis permirko', 74, 2.8, 2, 'laikoSedi'], ['Kaktos įbrėžimas, padeda kitiems', 99, 0, 1, 'stovi'], ['Galvos trauma, mieguistas', 60, 1.7, 4, 'guli', 'mieguistas'], ['Išniręs petys, skauda', 92, 0.1, 3, 'laikoSedi'],
];
export const VARDAI = Array.from({ length: 12 }, (_, i) => `Nr. ${i + 1}`);
// 0 – pradinė situacija, kiti numeriai – tos pačios bėdos kitiems žmonėms ir kiek kitokiu tempu
export function situacija(nr) {
  const a = atsit(nr * 7919 + 3), t = ATVEJAI.map((_, i) => i); if (nr) for (let i = 11; i > 0; i--) { const j = Math.floor(a() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
  return t.map((k, i) => { const [z, sv, kr, reikia, poza, atsako] = ATVEJAI[k], f = nr ? 0.8 + a() * 0.4 : 1; return { i, z, sv, kr: kr * f, reikia, poza, atsako }; });
}

// med – ką kiekvienas medikas daro: d – darbas (null – laisvas), pask – paskutinis baigtas. darbai – visi darbai iš eilės
export const naujaEiga = (zmones, n = 1) => ({ t: 0, n, baigta: false, ivykiai: [], darbai: [], zymos: [], med: Array.from({ length: n }, () => ({ d: null, pask: null })), zm: zmones.map(z => ({ ...z, sv0: z.sv, spalva: null, apziuretas: false, padeta: false, mire: z.sv <= 0, mireT: z.sv <= 0 ? 0 : null, ist: [z.sv], matyta: null })) });
export const irasyti = (b, t, blogai) => b.ivykiai.push([b.t, t, blogai]);
export const laisvas = b => b.med.findIndex(m => !m.d);
function minute(b) { b.t++; for (const z of b.zm) { if (!z.mire && !z.padeta && z.kr) { z.sv -= z.kr; if (z.sv <= 0) { z.sv = 0; z.mire = true; z.mireT = b.t; irasyti(b, `${VARDAI[z.i]} mirė nesulaukęs pagalbos`, true); } } z.ist.push(z.sv); } }
// Ką medikas pamatė, sužinoma tik baigus apžiūrą, bet matyta tokia būklė, kokia buvo priėjus
function baigtiDarbus(b, visus) {
  for (const m of b.med) { const d = m.d; if (!d || !visus && d.iki > b.t) continue; m.d = null; m.pask = d; if (d.tipas === 'laukti') continue; const z = b.zm[d.i];
    if (d.tipas === 'apziureti') { z.pries = z.matyta; z.apziuretas = true; z.matyta = d.mate; continue; }
    if (d.veltui) { z.padeta = false; irasyti(b, `${VARDAI[d.i]}: trys minutės, bet padėti nebuvo galima`, true); } z.matyta = { sv: z.sv, t: b.t }; z.pries = null; }
}
// Laisvas medikas imasi darbo. Laikas slenka tik tada, kai nebėra laisvo mediko, ir sustoja, kai bent vienas atsilaisvina
export function atlikti(b, i, tipas) {
  const m = laisvas(b), z = b.zm[i], kas = b.n > 1 ? `${m + 1} medikas: ` : '', d = { m, i, tipas, nuo: b.t }; let trunka = 1;
  if (tipas === 'apziureti') { d.pirma = !z.apziuretas; d.mate = { sv: z.sv, t: b.t }; irasyti(b, kas ? `${kas}apžiūri ${VARDAI[i]}` : `${VARDAI[i]} apžiūrėtas`); }
  else if (tipas === 'padeti') { d.veltui = z.mire; trunka = z.mire ? 3 : z.reikia; irasyti(b, kas ? `${kas}padeda ${VARDAI[i]}` : `Pradėta pagalba: ${VARDAI[i]}`); z.padeta = true; z.sv = z.mire ? 0 : Math.min(100, z.sv + 12); z.ist[b.t] = z.sv; }
  else irasyti(b, `${kas}laukia`);
  d.iki = Math.min(PABAIGA, b.t + trunka); b.med[m].d = d; b.darbai.push(d);
  while (b.t < PABAIGA && laisvas(b) < 0) { minute(b); baigtiDarbus(b); } return d;
}
export function ikiGalo(b) { b.baigtaT = b.t; while (b.t < PABAIGA) { minute(b); baigtiDarbus(b); } baigtiDarbus(b, true); b.baigta = true; }
export const teisinga = z => z.sv <= 0 ? 'juoda' : z.kr >= 1.5 && !z.padeta || z.sv < 45 ? 'raudona' : z.sv < 90 ? 'geltona' : 'zalia';
export function zymeti(b, i, s) { const z = b.zm[i], turi = teisinga(z); z.spalva = s; z.spalvosT = b.t; z.spalvaTinka = s === turi; b.zymos.push({ t: b.t, i, s, turi }); irasyti(b, `${VARDAI[i]} pažymėtas: ${SPALVOS[s][0].toLowerCase()}`); }
// Ką medikas mato apžiūrėjęs. Žodžiai ir ribos sugalvoti šiam demo.
export const pozymiai = z => z.mire ? [['Kvėpavimas', 'nekvėpuoja', 2], ['Pulsas', 'nejaučiamas', 2], ['Atsako', 'ne', 2]] : [
  ['Kvėpavimas', z.sv < 25 ? 'labai greitas, paviršinis' : z.sv < 55 ? 'greitas' : 'ramus', z.sv < 25 ? 2 : z.sv < 55 ? 1 : 0],
  ['Pulsas', z.sv < 35 ? 'silpnas' : z.sv < 70 ? 'greitas' : 'normalus', z.sv < 35 ? 2 : z.sv < 70 ? 1 : 0],
  ['Atsako', z.sv < 25 ? 'beveik neatsako' : z.sv < 45 ? 'sunkiai' : z.atsako || 'kalba aiškiai', z.sv < 25 ? 2 : z.sv < 45 || z.atsako ? 1 : 0]];

// Vertintojas: kiek daugiausia dar galima išgelbėti iš bet kurios būsenos. Svarbūs tik „skubūs“ – tie, kurie be pagalbos mirtų (jų iki penkių),
// todėl perrenkamos visos jų apžiūrų ir pagalbos eilės. Vieną gali apžiūrėti vienas medikas, o padėti kitas. Laukti verta tik kito mediko
export function vertintojas(zmones) {
  const be = naujaEiga(zmones); ikiGalo(be); const K = be.zm.filter(z => z.mireT > 0).map(z => ({ i: z.i, iki: z.mireT, reikia: z.reikia })), kiti = be.zm.filter(z => !z.mire).length, atm = new Map(), NIEKADA = 49;
  // t – laisvas medikas dabar, u – kada atsilaisvins kitas ir ką (px) tuo metu bus apžiūrėjęs, ap – jau apžiūrėti, pd – jau padėta. Vertė: 1000 už žmogų minus pagalbos pradžios minutė
  function V(t, u, ap, pd, px) {
    if (t >= PABAIGA) return [0]; const rak = (((t * 50 + u) * 32 + ap) * 32 + pd) * 6 + px + 1; let g = atm.get(rak); if (g) return g; g = [0];
    const po = (a, pa, pd2) => { const s = Math.min(a, u); if (s >= PABAIGA) return 0; let ap2 = ap; if (a === s && pa >= 0) ap2 |= 1 << pa; if (u === s && px >= 0) ap2 |= 1 << px; return V(s, a === s ? u : a, ap2, pd2, a === s ? (u === s ? -1 : px) : pa)[0]; };
    const bandyti = (v, ...k) => { if (v > g[0]) g = [v, ...k]; };
    K.forEach((k, c) => { if (pd >> c & 1 || t >= k.iki) return; if (ap >> c & 1) bandyti(1000 - t + po(t + k.reikia, -1, pd | 1 << c), 'padeti', k.i); else if (c !== px && t + 1 < k.iki) bandyti(po(t + 1, c, pd), 'apziureti', k.i); });
    if (u > t && u < PABAIGA) bandyti(V(u, u, px >= 0 ? ap | 1 << px : ap, pd, -1)[0], 'laukti');
    atm.set(rak, g); return g;
  }
  const kauke = f => K.reduce((s, k, c) => f(k) ? s | 1 << c : s, 0);
  const verte = b => { const m = laisvas(b), kt = b.med.find((_, j) => j !== m), d = kt?.d, pd = kauke(k => b.zm[k.i].padeta && !b.zm[k.i].mire); return { pd, r: V(b.t, !kt ? NIEKADA : d ? d.iki : b.t, kauke(k => b.zm[k.i].apziuretas), pd, d?.tipas === 'apziureti' ? K.findIndex(k => k.i === d.i) : -1) }; };
  return {
    skubus: K,
    // Kiek iš dvylikos dar gali išgyventi, jei nuo dabar viskas būtų daroma geriausiai
    galima(b) { const { pd, r } = b.t >= PABAIGA ? { pd: kauke(k => b.zm[k.i].padeta && !b.zm[k.i].mire), r: [0] } : verte(b); return kiti + Math.ceil(r[0] / 1000) + K.filter((_, c) => pd >> c & 1).length; },
    geriausia(n) { const b = naujaEiga(zmones, n); while (b.t < PABAIGA) { const [v, tipas, i] = verte(b).r; if (!v) break; atlikti(b, i, tipas); } ikiGalo(b); return { gyvi: b.zm.filter(z => !z.mire).length, b }; },
  };
}

// Kur dingo laikas. Skaičiuojama iki tol, kol dar buvo kam skubėti: po to minutės nieko nebekeičia
export function analize(b, zmones) {
  const v = vertintojas(zmones), g = v.geriausia(b.n), sk = new Map(v.skubus.map(k => [k.i, k])), pagalba = (e, i) => e.darbai.find(d => d.i === i && d.tipas === 'padeti' && !d.veltui)?.nuo ?? null;
  const riba = e => Math.max(0, ...v.skubus.map(k => pagalba(e, k.i) ?? k.iki)), T = riba(b);
  const kam = (d, iki) => { if (d.nuo >= iki) return 'po'; if (d.tipas === 'laukti') return 'laukta'; const z = b.zm[d.i], mires = z.mireT != null && z.mireT <= d.nuo; if (mires) return 'velu'; if (d.tipas === 'apziureti' && !d.pirma) return 'kartota'; return sk.has(d.i) ? 'reikia' : d.tipas === 'padeti' ? 'lengviems' : 'apziura'; };
  // Sprendimai suvaidinami iš naujo ir prieš kiekvieną paklausiama, kiek dar galima išgelbėti
  const n = naujaEiga(zmones, b.n), dar = []; for (const d of b.darbai) { dar.push(v.galima(n)); atlikti(n, d.i, d.tipas); } const gyvi = b.zm.filter(z => !z.mire).length; dar.push(n.t < PABAIGA ? v.galima(n) : gyvi);
  const eil = b.darbai.map((d, j) => { const kitas = b.darbai.slice(j + 1).find(q => q.i === d.i && q.tipas === 'apziureti'), z = d.tipas === 'apziureti' ? b.zymos.filter(q => q.i === d.i && q.t > d.nuo && (!kitas || q.t <= kitas.nuo)).at(-1) : null; return { ...d, kam: kam(d, T), zyma: z ?? null, pries: dar[j], po: dar[j + 1], pozymiai: d.tipas === 'apziureti' ? pozymiai({ ...b.zm[d.i], sv: d.mate.sv, mire: d.mate.sv <= 0 }) : null }; });
  const nuostoliai = {}; const prideti = (k, min, i) => { if (min <= 0) return; const x = nuostoliai[k] ??= { min: 0, kas: [] }; x.min += min; if (i != null && !x.kas.includes(i)) x.kas.push(i); };
  for (const d of eil) if (!['reikia', 'po'].includes(d.kam)) prideti(d.kam, Math.min(d.iki, T) - d.nuo, d.i);
  for (let m = 0; m < b.n; m++) prideti('baigta', T - (b.darbai.filter(d => d.m === m).at(-1)?.iki ?? 0));
  return { v, g, T, eil, nuostoliai, prarasta: Object.values(nuostoliai).reduce((s, x) => s + x.min, 0), gyvi, baigta: dar.at(-1) - gyvi,
    skubus: v.skubus.map(k => ({ i: k.i, iki: k.iki, tu: pagalba(b, k.i), ger: pagalba(g.b, k.i) })).sort((p, q) => (p.ger ?? 99) - (q.ger ?? 99)), gerDarbai: g.b.darbai.map(d => ({ ...d, kam: d.tipas === 'laukti' ? 'laukta' : 'reikia' })) };
}
