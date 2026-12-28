// Ataskaita instruktoriui: kur dingo laikas, sprendimai iš eilės, bandymų palyginimas ir CSV. Bandymai saugomi tik šiame įrenginyje.
import { h, zodis, issaugotiFaila } from '../../js/ui.js';
import { kalba, t } from '../../js/kalba.js';
import { VARDAI, SPALVOS, PABAIGA } from './taisykles.js';

const RAKTAS = 'zpc-rusiavimo-bandymai', RAKTAS_KODO = 'zpc-rusiavimo-kodas', DAUG = 200; let atmintis = {};
// Kodas – iki dviejų raidžių ir trijų skaitmenų, kad vietoj jo nebūtų rašomas vardas
export const sutvarkytiKoda = s => { const v = String(s ?? '').normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase(); return v.replace(/\d.*/, '').slice(0, 2) + v.replace(/\D/g, '').slice(0, 3); };
export function kodas(k) { try { if (k !== undefined) localStorage.setItem(RAKTAS_KODO, k); return sutvarkytiKoda(localStorage.getItem(RAKTAS_KODO)); } catch { return k ?? ''; } }
// Įrašas: [gyvi, tinkamos spalvos, padėta, { k – kodas, n – medikų, t – kada, g – kiek galėjo išgyventi, pr – prarasta minučių }]. Senuose įrašuose ketvirtos dalies nėra
const visi = () => { try { const x = JSON.parse(localStorage.getItem(RAKTAS)); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; } catch { return atmintis; } };
const rasyti = v => { atmintis = v; try { Object.keys(v).length ? localStorage.setItem(RAKTAS, JSON.stringify(v)) : localStorage.removeItem(RAKTAS); } catch { /* privatus langas */ } };
const sk = v => Number.isFinite(v) ? v : null;
export const bandymai = () => Object.entries(visi()).flatMap(([sit, B]) => (Array.isArray(B) ? B : []).filter(x => Array.isArray(x) && x.slice(0, 3).every(Number.isFinite)).map(([gyvi, tiksl, padeta, d]) => ({ sit: +sit || 0, gyvi, tiksl, padeta, k: sutvarkytiKoda(d?.k), n: d?.n === 2 ? 2 : 1, t: sk(d?.t), g: sk(d?.g), pr: sk(d?.pr) })));
export function issaugoti(sit, x) { const v = visi(); v[sit] = [...(Array.isArray(v[sit]) ? v[sit] : []), [x.gyvi, x.tiksl, x.padeta, { k: x.k, n: x.n, t: x.t, g: x.g, pr: x.pr }]].slice(-DAUG); rasyti(v); }
export function istrinti(k) { if (k === undefined) return rasyti({}); const v = visi(); for (const s of Object.keys(v)) { v[s] = (Array.isArray(v[s]) ? v[s] : []).filter(x => sutvarkytiKoda(x?.[3]?.k) !== k); if (!v[s].length) delete v[s]; } rasyti(v); }

// Kam skirta minutė: pavadinimas ir spalva laiko juostoje
export const KAM = { reikia: ['Skubiems', '#1f5e50'], apziura: ['Apžiūrėti tie, kurie galėjo palaukti', '#dba63c'], lengviems: ['Padėta tiems, kurie galėjo palaukti', '#dba63c'], kartota: ['Apžiūrėta dar kartą', '#dba63c'], velu: ['Prie žmogaus, kuriam padėti nebegalima', '#b5433a'], laukta: ['Laukta', '#b5433a'], baigta: ['Baigta per anksti', '#b5433a'], po: ['Skubių nebebuvo', '#c3cfcb'] };
const LEG = [['#1f5e50', 'reikėjo dabar'], ['#dba63c', 'galėjo palaukti'], ['#b5433a', 'nepadėjo niekam'], ['#c3cfcb', 'skubių nebebuvo']];
export const legenda = LEG;
// Dvi (arba keturios) juostos: ką darė mokinys ir kaip atrodo viena geriausių eigų. Aukštas stulpelis – pagalba, žemas – apžiūra
export function juostos(b, an, W, L = x => x) {
  const k = 2, x = v => k + v / PABAIGA * (W - 2 * k), eil = (v, D, m) => [v, D.filter(d => d.m === m)], M = [...Array(b.n).keys()]; let y = 0, s = '';
  const T = (v, xx, yy, k = '') => `<text x="${xx.toFixed(1)}" y="${yy}" font-size="12.5" fill="#1d2b2b" ${k}>${v}</text>`, juosta = ([v, D]) => { s += T(L(v), k, y + 12, 'font-weight="600"') + `<rect x="${k}" y="${y + 18}" width="${W - 2 * k}" height="20" rx="3" fill="#eef3f1"/>`;
    for (const d of D) { const a = x(d.nuo), w = Math.max(2, x(d.iki) - a - 1.2), p = d.tipas === 'padeti', c = KAM[d.kam][1]; s += `<rect x="${a.toFixed(1)}" y="${y + (p ? 18 : 27)}" width="${w.toFixed(1)}" height="${p ? 20 : 11}" rx="2.5" fill="${c}"/>`; if (p && w > 11) s += T(d.i + 1, a + w / 2, y + 32.5, `text-anchor="middle" font-weight="680" style="fill:${c === '#1f5e50' || c === '#b5433a' ? '#fff' : '#1d2b2b'}"`); } y += 46; };
  M.forEach(m => juosta(eil(b.n > 1 ? `Mokinys, ${m + 1} medikas` : 'Mokinys', an.eil, m)));
  const mire = b.zm.filter(z => z.mireT > 0).sort((p, q) => p.mireT - q.mireT); if (mire.length) { const pask = [-99, -99]; for (const z of mire) { const e = x(z.mireT) - pask[0] < 34 ? 1 : 0, cx = Math.max(16, Math.min(W - 16, x(z.mireT))); pask[e] = cx; s += `<path d="M${x(z.mireT).toFixed(1)} ${y - 28}V${y - 4 + e * 14}" stroke="#b5433a" stroke-width="1.6" stroke-dasharray="3 2"/>` + T(`✕ ${z.i + 1}`, cx, y + 7 + e * 14, 'text-anchor="middle" font-weight="650" style="fill:#a3322b"'); } y += pask[1] > 0 ? 30 : 16; }
  M.forEach(m => juosta(eil(b.n > 1 ? `Geriausia eiga, ${m + 1} medikas` : 'Geriausia eiga', an.gerDarbai, m)));
  for (let m = 0; m <= PABAIGA; m += 10) s += T(m, Math.max(8, Math.min(W - 9, x(m))), y + 9, 'text-anchor="middle" style="fill:#4c5b58"');
  return `<svg viewBox="0 0 ${W} ${y + 14}" width="100%" role="img" aria-label="${L('Kam skirta kiekviena minutė: mokinio ir geriausios eigos juostos')}" style="display:block">${s}</svg>`;
}
export const VEIKSMAS = { apziureti: 'Apžiūrėtas', padeti: 'Suteikta pagalba', laukti: 'Laukta' };
// Eilutės ekranui, lapui ir CSV: sprendimai ir mirtys pagal laiką
export const eilutes = (b, an) => [...b.zm.filter(z => z.mireT > 0).map(z => ({ mire: true, nuo: z.mireT, i: z.i })), ...an.eil].sort((p, q) => p.nuo - q.nuo || !!q.mire - !!p.mire);
export const prarasta = (d, an) => ['reikia', 'po'].includes(d.kam) ? 0 : Math.min(d.iki, an.T) - d.nuo;
export const nuostoliai = an => Object.entries(an.nuostoliai).sort((p, q) => q[1].min - p[1].min);
export const lemtingi = (b, an) => [...an.eil.filter(d => d.pries > d.po), ...(an.baigta > 0 ? [{ tipas: 'baigta', nuo: b.baigtaT, pries: an.gyvi + an.baigta, po: an.gyvi }] : [])];

const lent = (...e) => h('table', { style: { marginTop: '6px' } }, e), min = v => v + ' min.', skl = (v, ...e) => h('details.atask', h('summary', v), h('div', { style: { display: 'grid', gap: '12px' } }, e));
export function laikoDalis(b, an) {
  const lauk = h('div'), piesti = () => { lauk.innerHTML = juostos(b, an, Math.max(260, lauk.clientWidth || 340)); }; requestAnimationFrame(piesti); let W0 = 0; new ResizeObserver(() => { if (Math.abs(lauk.clientWidth - W0) > 3) { W0 = lauk.clientWidth; piesti(); } }).observe(lauk);
  const N = nuostoliai(an), lem = lemtingi(b, an);
  return h('div', { style: { display: 'grid', gap: '12px' } }, h('h3', 'Kur dingo laikas'), lauk, h('div.legenda', LEG.map(([c, v]) => h('span', h('i', { style: { background: c } }), v))), h('p.pilka.maz', 'Aukštas stulpelis – pagalba, žemas – apžiūra. ✕ – kas mirė.'),
    an.prarasta > 0 ? h('div', h('p', h('b', min(an.prarasta)), ' praėjo ne prie skubių, kol jie dar laukė.'), lent(N.map(([k, x]) => h('tr', h('td', KAM[k][0], x.kas.length > 0 && h('span.pilka.maz', { style: { display: 'block' } }, 'Nr. ' + x.kas.map(i => i + 1).join(', '))), h('td.sk', h('b', min(x.min))))))) : h('p', 'Kol buvo skubių, visas laikas skirtas jiems.'),
    lem.length > 0 && h('div', h('h3', 'Sprendimai, po kurių galėjo išgyventi mažiau'), lent(lem.map(d => h('tr', h('td', { style: { width: '66px' } }, min(d.nuo)), h('td', d.tipas === 'baigta' ? 'Baigta per anksti' : [d.i != null && VARDAI[d.i] + ' ', h('span', VEIKSMAS[d.tipas].toLowerCase())]), h('td.sk', { style: { color: 'var(--blogai)', fontWeight: 650 } }, `${d.pries} → ${d.po}`))))),
    h('div', h('h3', 'Kada pradėta pagalba skubiems'), lent(h('tr', h('th', ''), h('th.sk', 'Mokinys'), h('th.sk', { style: { whiteSpace: 'normal' } }, 'Geriausia eiga'), h('th.sk', 'Skirtumas')), an.skubus.map(s => { const d = s.tu == null || s.ger == null ? null : s.tu - s.ger; return h('tr', h('td', { style: { whiteSpace: 'nowrap' } }, h('b', VARDAI[s.i])), h('td.sk', s.tu == null ? 'nespėta' : min(s.tu)), h('td.sk', s.ger == null ? '–' : min(s.ger)), h('td.sk', { style: { fontWeight: 650, color: d == null || d > 0 ? 'var(--blogai)' : 'var(--gerai)' } }, d == null ? `mirė ${s.iki} min.` : d === 0 ? 'tiek pat' : `${d > 0 ? '+' : '−'}${Math.abs(d)} min.`)); }))),
    h('p.pilka.maz', 'Geriausia eiga iš anksto žino, kam skubu. Tu tai sužinai tik apžiūrėjęs, todėl dalis šio laiko neišvengiama.'));
}
export function sprendimuDalis(b, an) {
  const zyma = z => h('div.maz', { style: { display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' } }, h('i', { style: { width: '12px', height: '12px', borderRadius: '3px', background: '#' + SPALVOS[z.s][2].toString(16).padStart(6, '0') } }), h('b', SPALVOS[z.s][0]), z.s !== z.turi && h('span', { style: { color: 'var(--ispeja)' } }, `pagal demo taisykles – ${SPALVOS[z.turi][0].toLowerCase()}`));
  return skl('Sprendimai iš eilės', h('p.pilka.maz', 'Ką pamatė, ką nusprendė ir kiek žmonių po to dar galėjo išgyventi.'), h('table', h('tr', h('th', 'Min.'), h('th', 'Sprendimas'), h('th.sk', { style: { whiteSpace: 'normal' } }, 'Dar galėjo')), eilutes(b, an).map(d => d.mire ? h('tr', h('td', String(d.nuo)), h('td', { style: { color: 'var(--blogai)', fontWeight: 600 } }, `${VARDAI[d.i]} mirė`), h('td'))
    : h('tr', h('td', { style: { width: '44px' } }, String(d.nuo)), h('td', h('div', b.n > 1 && h('span', `${d.m + 1} medikas: `), h('b', d.i != null && VARDAI[d.i] + ' ', h('span', VEIKSMAS[d.tipas].toLowerCase()))), d.pozymiai && h('div.pilka.maz', d.pozymiai.map(([a, v], i) => h('span', i > 0 && ' · ', h('span', a), ': ', h('span', v)))), d.zyma && zyma(d.zyma), prarasta(d, an) > 0 && h('div.maz', { style: { color: 'var(--ispeja)' } }, d.kam === 'velu' ? 'Padėti nebuvo galima.' : d.kam === 'laukta' ? 'Skubūs dar laukė.' : 'Galėjo palaukti, skubūs dar laukė.')), h('td.sk', { style: d.pries > d.po ? { color: 'var(--blogai)', fontWeight: 650 } : {} }, d.pries > d.po ? `${d.pries} → ${d.po}` : String(d.po))))));
}
const kiek = (n, v, k, d) => `${n} ${zodis(n, v, k, d)}`;
export function palyginimas(B) {
  if (B.length < 2) return null; const a = B[0], z = B.at(-1), P = B.slice(-6), nuo = B.length - P.length, d = (f, geriau) => { const v = f(z) - f(a); return h('b', { style: { color: v * geriau > 0 ? 'var(--gerai)' : v ? 'var(--blogai)' : '' } }, v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0'); };
  return h('div', h('h3', 'Bandymų palyginimas'), h('p.pilka.maz', 'Ta pati situacija ir tiek pat medikų.'), lent(h('tr', h('th', 'Bandymas'), h('th.sk', 'Gyvi'), h('th.sk', 'Spalvos'), h('th.sk', { style: { whiteSpace: 'normal' } }, 'Prarasta min.')), P.map((x, i) => h('tr', h('td', i === P.length - 1 ? h('b', 'Dabar') : String(nuo + i + 1)), h('td.sk', String(x.gyvi)), h('td.sk', String(x.tiksl)), h('td.sk', x.pr == null ? '–' : String(x.pr)))), h('tr', h('td', 'Pokytis nuo pirmo'), h('td.sk', d(x => x.gyvi, 1)), h('td.sk', d(x => x.tiksl, 1)), h('td.sk', a.pr == null ? '–' : d(x => x.pr, -1)))));
}

const siusti = (v, e) => { const sk = kalba === 'en' ? ',' : ';', c = x => { const s = t(String(x ?? '')); return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }; return issaugotiFaila(v, '\ufeff' + e.map(l => l.map(c).join(sk)).join('\r\n'), 'text/csv;charset=utf-8'); };
export const csvEilutes = (b, an, { sit, k }) => [['Mokinio kodas', 'Situacija', 'Medikų', 'Minutė', 'Iki', 'Medikas', 'Sužeistasis', 'Veiksmas', 'Kas jam', 'Kvėpavimas', 'Pulsas', 'Atsako', 'Spalva', 'Spalva pagal demo taisykles', 'Kam skirtas laikas', 'Prarasta min.', 'Galėjo išgyventi prieš', 'Galėjo išgyventi po', 'Pastaba'],
  ...eilutes(b, an).map(d => [k || '–', sit + 1, b.n, d.nuo, d.iki ?? '', d.mire ? '' : d.m + 1, d.i == null ? '' : d.i + 1, d.mire ? 'Mirė' : VEIKSMAS[d.tipas], d.i == null ? '' : b.zm[d.i].z, ...[0, 1, 2].map(j => d.pozymiai?.[j][1] ?? ''), d.zyma ? SPALVOS[d.zyma.s][0] : '', d.zyma ? SPALVOS[d.zyma.turi][0] : '', d.mire ? '' : KAM[d.kam][0], d.mire ? '' : prarasta(d, an), d.pries ?? '', d.po ?? '', 'Skaičiai sugalvoti'])];
export const siustiCsv = (b, an, k) => siusti(`rusiavimo-ataskaita${k.k ? '-' + k.k : ''}.csv`, csvEilutes(b, an, k));

// Visi šio įrenginio bandymai pagal mokinio kodą
export function visuDalis(atgal) {
  const vieta = h('div', { style: { display: 'grid', gap: '14px' } }); let tikrai = false;
  const rodyti = () => {
    const B = bandymai(), G = new Map(); for (const x of B) G.set(x.k, [...(G.get(x.k) ?? []), x]); for (const v of G.values()) v.sort((p, q) => (p.t ?? 0) - (q.t ?? 0));
    const csv = () => siusti('rusiavimo-bandymai.csv', [['Mokinio kodas', 'Bandymas', 'Data', 'Situacija', 'Medikų', 'Gyvi', 'Galėjo išgyventi', 'Spalvos', 'Padėta', 'Prarasta min.'], ...[...G].flatMap(([k, v]) => v.map((x, i) => [k || '–', i + 1, x.t ? new Date(x.t).toISOString().slice(0, 10) : '', x.sit + 1, x.n, x.gyvi, x.g ?? '', x.tiksl, x.padeta, x.pr ?? '']))]);
    vieta.replaceChildren(h('h2', 'Visi bandymai'), ...(B.length ? [h('p.pilka', `${kiek(G.size, 'mokinys', 'mokiniai', 'mokinių')}, ${kiek(B.length, 'bandymas', 'bandymai', 'bandymų')}`),
      h('table', h('tr', h('th', 'Kodas'), h('th.sk', 'Bandymų'), h('th.sk', 'Pirmas'), h('th.sk', 'Dabar')), [...G].sort(([p], [q]) => p.localeCompare(q, 'lt', { numeric: true })).map(([k, v]) => { const e = x => [h('b', String(x.gyvi)), x.g != null && ` iš ${x.g}`, x.pr != null && h('span.pilka.maz', { style: { display: 'block' } }, `prarasta ${x.pr} min.`)]; return h('tr', h('td', h('b', k || 'Be kodo')), h('td.sk', String(v.length)), h('td.sk', v.length > 1 ? e(v[0]) : '–'), h('td.sk', e(v.at(-1)))); })),
      h('p.pilka.maz', 'Kiek išgyveno iš tų, kurie galėjo. Situacijos ir medikų skaičius gali skirtis, jie užrašyti CSV faile. Viskas saugoma tik šiame įrenginyje.'),
      h('div.eile', h('button.mygt', { type: 'button', onclick: csv }, 'Atsisiųsti CSV'), h('button.mygt.tekst', { type: 'button', onclick: () => { if (tikrai) istrinti(); tikrai = !tikrai; rodyti(); } }, tikrai ? 'Tikrai ištrinti visus?' : 'Ištrinti visus'))] : [h('p.pran', 'Bandymų dar nėra.')]), h('button.mygt.pagr', { type: 'button', style: { justifySelf: 'start' }, onclick: atgal }, 'Atgal'));
  }; rodyti(); return vieta;
}
