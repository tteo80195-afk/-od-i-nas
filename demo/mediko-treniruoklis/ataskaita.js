// Ataskaitos dalys: laiko juosta ir kelių bandymų palyginimas (bandymai saugomi tik šiame įrenginyje).
import { h, zodis, skaicius, pakeisti, pasirinkimas } from '../../js/ui.js';
// Laikas visur skaičiuojamas ištisomis sekundėmis ir kerpamas žemyn kaip chronometre: ekrane, taisyklėje, CSV ir palyginime
export const sek = s => s == null ? null : Math.floor(s + 1e-6);
export const laikas = s => `${Math.floor(sek(s) / 60)}:${String(sek(s) % 60).padStart(2, '0')}`;
const RAKTAS = 'zpc-mediko-bandymai';
const RAKTAS_T = 'zpc-mediko-taisykles', PRAD = { riba: 60, isj: [] };
// Vertinimo nustatymai: per kiek sekundžių turi būti sustabdytas kraujavimas ir kurios taisyklės neskaičiuojamos
let nustAtm = PRAD;
export function nustatymai(n) {
  if (n) { nustAtm = n; try { localStorage.setItem(RAKTAS_T, JSON.stringify(n)); } catch { /* lieka atmintyje */ } return n; }
  try { const x = JSON.parse(localStorage.getItem(RAKTAS_T)); if (x) nustAtm = { riba: Math.max(15, Math.min(180, Math.round(+x.riba) || 60)), isj: Array.isArray(x.isj) ? x.isj.filter(i => Number.isInteger(i) && i >= 0 && i < 9) : [] }; } catch { /* numatytieji */ } return nustAtm;
}
export const numatytieji = () => ({ riba: PRAD.riba, isj: [] });
// Išsaugotuose bandymuose klaidos užrašytos pagal visas taisykles; čia paliekamos tik įjungtos, o laiko riba patikrinama iš naujo
export const LAIKO_TAISYKLE = 3;
export function pagalNustatymus(B, viso, { riba, isj }) {
  const nr = new Map(); for (let i = 0; i < viso; i++) if (!isj.includes(i)) nr.set(i, nr.size);
  return B.map(x => ({ ...x, blogai: [...x.blogai.filter(i => i !== LAIKO_TAISYKLE), ...(x.sust != null && sek(x.sust) <= riba ? [] : [LAIKO_TAISYKLE])].filter(i => nr.has(i)).map(i => nr.get(i)).sort((a, b) => a - b) }));
}
const RAKTAS_KODO = 'zpc-mediko-kodas', DAUG = 600; // tiek bandymų telpa: grupė ir keli mėnesiai
let atmintis = [];
// Kodas – iki dviejų raidžių ir trijų skaitmenų, kad vietoj jo nebūtų rašomas vardas
export const sutvarkytiKoda = s => { const v = String(s ?? '').normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase(); return v.replace(/\d.*/, '').slice(0, 2) + v.replace(/\D/g, '').slice(0, 3); };
// vel: kada kraujavimas vėl prasidėjo ir kada vėl sustabdytas (null – taip ir liko) – [[94, null]]
const tvarkytiVel = v => Array.isArray(v) ? v.filter(q => Array.isArray(q) && Number.isFinite(q[0])).slice(0, 20).map(([a, b]) => [sek(a), Number.isFinite(b) ? sek(b) : null]) : [];
export const velTekstas = v => !v?.length ? '' : v.at(-1)[1] == null ? `vėl prasidėjo ${laikas(v[0][0])}` : `vėl prasidėjo ${laikas(v[0][0])}, sustabdytas ${laikas(v.at(-1)[1])}`;
export function visiBandymai() { try { const b = JSON.parse(localStorage.getItem(RAKTAS) ?? '[]'); return Array.isArray(b) ? b.filter(x => Number.isFinite(x?.t) && Array.isArray(x.blogai)).map(x => ({ ...x, t: sek(x.t), sust: sek(x.sust), vel: tvarkytiVel(x.vel) })) : []; } catch { return atmintis; } }
export const bandymai = kodas => visiBandymai().filter(x => (x.kodas ?? '') === kodas);
const irasyti = v => { atmintis = v; try { v.length ? localStorage.setItem(RAKTAS, JSON.stringify(v)) : localStorage.removeItem(RAKTAS); } catch { /* privatus langas: lieka tik atmintyje */ } };
export const issaugotiBandyma = x => irasyti([...visiBandymai(), x].slice(-DAUG));
export const istrintiBandymus = kodas => irasyti(kodas === undefined ? [] : visiBandymai().filter(x => (x.kodas ?? '') !== kodas));
// Perkėlimas tarp įrenginių: bandymai išsaugomi į failą ir įkeliami kitur. Iš failo imama tik tai, kas tikrai panašu į bandymą
const FAILO_TIPAS = 'zpc-mediko-bandymai';
export const bandymuFailas = () => JSON.stringify({ tipas: FAILO_TIPAS, versija: 1, bandymai: visiBandymai() });
export function ikeltiBandymus(tekstas, viso, sekundes) {
  let f; try { f = JSON.parse(tekstas); } catch { f = null; } if (f?.tipas !== FAILO_TIPAS || !Array.isArray(f.bandymai)) return null;
  const sk = (v, d) => typeof v === 'number' && v >= 0 && v <= d, raktas = x => `${x.kodas ?? ''}|${x.kada}`, B = visiBandymai(), yra = new Set(B.map(raktas)); let prideta = 0, buvo = 0, netiko = 0;
  for (const x of f.bandymai.slice(0, 5000)) {
    if (!x || !sk(x.t, sekundes) || !sk(x.kada, 4e12) || !(x.sust == null || sk(x.sust, sekundes)) || !Array.isArray(x.blogai) || !x.blogai.every(i => Number.isInteger(i) && i >= 0 && i < viso)) { netiko++; continue; }
    const n = { kodas: sutvarkytiKoda(x.kodas), kada: x.kada, t: x.t, sust: x.sust ?? null, blogai: [...new Set(x.blogai)], ...(tvarkytiVel(x.vel).length ? { vel: tvarkytiVel(x.vel) } : {}), ...(x.sc === 'sutemos' ? { sc: 'sutemos' } : {}) }; if (yra.has(raktas(n))) { buvo++; continue; } yra.add(raktas(n)); B.push(n); prideta++;
  }
  B.sort((a, b) => a.kada - b.kada); if (prideta) irasyti(B.slice(-DAUG)); return { prideta, buvo, netiko, pasalinta: Math.max(0, B.length - DAUG) };
}
export function paskutinisKodas(k) { try { if (k !== undefined) localStorage.setItem(RAKTAS_KODO, k); return sutvarkytiKoda(localStorage.getItem(RAKTAS_KODO)); } catch { return k ?? ''; } }

const S = (z, s = {}, ...v) => { const e = document.createElementNS('http://www.w3.org/2000/svg', z); for (const [k, x] of Object.entries(s)) if (x != null) e.setAttribute(k, x); e.append(...v.filter(x => x != null)); return e; };
const KR = [['#e7ecea', 'sustabdytas'], ['#d98a80', 'silpnesnis'], ['#9c2f28', 'stiprus']];

export function laikoJuosta(vieta, b, viso, laikas, riba = 60) {
  const info = h('p.maz.info', { 'aria-live': 'polite', style: { minHeight: '24px' } }, 'Paspausk ženklą, kad pamatytum, kas įvyko.'), lauk = h('div');
  const leg = h('div.legenda', KR.slice().reverse().map(([c, t]) => h('span', h('i', { style: { background: c } }), t)), h('span', h('i.t', { style: { background: '#a1312a' } }), 'klaida'), h('span', h('i.t', { style: { background: '#24584c' } }), 'veiksmas'), h('span', h('i.r', { style: { background: '#b7791f' } }), 'būklės pokytis'));
  vieta.replaceChildren(lauk, leg, info);
  let zyme = null, zymesT = null, vieta2 = null;
  const piesti = () => {
    const W = Math.max(260, lauk.clientWidth || 340), k = 2, d = 14, x = t => k + t / viso * (W - k - d), y0 = 22, zenk = [], eil = [];
    const svg = S('svg', { viewBox: `0 0 ${W} 150`, width: '100%', height: 150, role: 'group', 'aria-label': 'Laiko juosta: kraujavimas ir veiksmai per penkias minutes' });
    svg.append(S('text', { x: k, y: 13, 'font-size': 13, fill: '#4c5b58' }, 'Kraujavimas'));
    for (const s of b.srautai) { const a = x(s.nuo), w = Math.max(1.5, x(s.iki) - a - 1.5); svg.append(S('rect', { x: a, y: y0, width: w, height: 18, rx: 3, fill: KR[s.l][0] }, S('title', {}, `${KR[s.l][1]}: ${laikas(s.nuo)}–${laikas(s.iki)}`))); }
    for (const [t] of (b.vel ?? []).slice(0, 1)) { const p = x(t); svg.append(S('path', { d: `M${p} ${y0 - 5}V${y0 + 20}`, stroke: '#a1312a', 'stroke-width': 2 }), S('text', { x: p > W * 0.7 ? p + 2 : p - 2, y: 13, 'font-size': 13, 'font-weight': 650, fill: '#a1312a', 'text-anchor': p > W * 0.7 ? 'end' : 'start' }, `vėl prasidėjo ${laikas(t)}`)); }
    svg.append(S('text', { x: k, y: 60, 'font-size': 13, fill: '#4c5b58' }, 'Veiksmai ir įvykiai'));
    for (let m = 0; m <= viso / 60; m++) svg.append(S('line', { x1: x(m * 60), x2: x(m * 60), y1: 64, y2: 128, stroke: '#dfe6e3' }), S('text', { x: x(m * 60), y: 144, 'font-size': 12, fill: '#4c5b58', 'text-anchor': m === 0 ? 'start' : 'middle' }, laikas(m * 60)));
    for (const [p, q] of [[y0 - 3, y0 + 21], [64, 128]]) svg.append(S('line', { x1: x(riba), x2: x(riba), y1: p, y2: q, stroke: '#4c5b58', 'stroke-dasharray': '3 3' }));
    b.ivykiai.filter(i => i.tipas !== 'pradzia').forEach((i, n) => {
      let cx = Math.max(11, Math.min(W - 11, x(i.t))), e = 0; while (eil[e] != null && cx - eil[e] < 23 && e < 2) e++; if (eil[e] != null && cx - eil[e] < 23) cx = Math.min(W - 11, eil[e] + 23); eil[e] = cx;
      const cy = 76 + e * 22, sp = i.tipas === 'klaida' ? '#a1312a' : i.tipas === 'ivykis' ? '#b7791f' : '#24584c', g = S('g', { tabindex: 0, role: 'button', 'aria-label': `${laikas(i.t)} ${i.tekstas}`, style: 'cursor:pointer' });
      g.append(S('circle', { cx, cy, r: 15, fill: 'transparent' }), i.tipas === 'ivykis' ? S('path', { d: `M${cx} ${cy - 11}L${cx + 11} ${cy}L${cx} ${cy + 11}L${cx - 11} ${cy}Z`, fill: sp }) : S('circle', { cx, cy, r: 10, fill: sp }), S('text', { x: cx, y: cy + 4, 'font-size': 11, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle', style: 'pointer-events:none' }, i.tipas === 'klaida' ? '!' : String(n + 1)));
      const rodyti = () => { info.replaceChildren(h('b', laikas(i.t) + ' '), document.createTextNode(i.tekstas)); zenk.forEach(z => z.classList.toggle('akt', z === g)); };
      for (const v of ['click', 'focus', 'pointerenter']) g.addEventListener(v, rodyti); zenk.push(g); svg.append(g);
    });
    zyme = S('line', { y1: y0 - 4, y2: 130, stroke: '#1d2b2b', 'stroke-width': 2, 'pointer-events': 'none', visibility: 'hidden' }); svg.append(zyme); vieta2 = x; if (zymesT != null) zymeti(zymesT);
    lauk.replaceChildren(svg);
  };
  const zymeti = t => { zymesT = t; zyme.setAttribute('x1', vieta2(t)); zyme.setAttribute('x2', vieta2(t)); zyme.setAttribute('visibility', 'visible'); };
  piesti(); let W0 = lauk.clientWidth; new ResizeObserver(() => { if (lauk.clientWidth && Math.abs(lauk.clientWidth - W0) > 3) { W0 = lauk.clientWidth; piesti(); } }).observe(lauk);
  return zymeti;
}

// Diena ir sutemos lyginamos atskirai: kita situacija sunkesnė, todėl bendras pokytis klaidintų
export function palyginimas(B, vardai, laikas, istrinti, pavyzdys = false) {
  const sk = B.filter(x => x.sc).length; if (!sk || sk === B.length) return palyginti(B, vardai, laikas, istrinti, pavyzdys, B.length);
  const vieta = h('div'), rodyti = v => pakeisti(vieta, palyginti(B.filter(x => v === 'visi' || (x.sc ?? 'diena') === v), vardai, laikas, istrinti, pavyzdys, B.length)), pr = B.at(-1).sc ?? 'diena'; rodyti(pr);
  return h('div', { style: { display: 'grid', gap: '12px' } }, pasirinkimas([['diena', `Diena (${B.length - sk})`], ['sutemos', `Sutemos (${sk})`], ['visi', `Visi (${B.length})`]], pr, rodyti, 'Kuriuos bandymus lyginti'), vieta);
}
function palyginti(B, vardai, laikas, istrinti, pavyzdys, viso) {
  if (!B.length) return h('p.pilka', 'Išsaugotų bandymų nėra.');
  if (B.length === 1 && viso > 1) return h('p.pran', 'Šioje situacijoje dar tik vienas bandymas, todėl nėra su kuo lyginti.');
  if (B.length === 1) return h('p.pran', 'Tai pirmas šio mokinio bandymas šiame įrenginyje. Pakartok sceną ir čia matysi, kas pasikeitė.');
  const a = B[0], z = B.at(-1), n = B.length, sk = (x, y, f, geriau) => { if (x == null || y == null) return y != null && x == null ? ['pavyko', 1] : x != null ? ['nepavyko', -1] : ['–', 0]; const d = y - x; return d === 0 ? ['tiek pat', 0] : [(d > 0 ? '+' : '−') + f(Math.abs(d)), d < 0 === geriau ? 1 : -1]; };
  const eil = (v, x, y, [t, g], f) => h('tr', h('td', v), h('td.sk', x == null ? 'ne' : f(x)), h('td.sk', y == null ? 'ne' : f(y)), h('td.sk', { style: { fontWeight: 650, color: g > 0 ? 'var(--zalia)' : g < 0 ? 'var(--blogai)' : '' } }, t));
  const issp = a.blogai.filter(i => !z.blogai.includes(i)), liko = z.blogai.filter(i => a.blogai.includes(i)), nauj = z.blogai.filter(i => !a.blogai.includes(i));
  // Du maži stulpeliniai paveikslai, kad skirtingi matai nesimaišytų vienoje ašyje
  const stulp = (pav, r, f, did) => { const P = B.slice(-8), W = 168, w = Math.min(26, (W - 4) / P.length - 4), svg = S('svg', { viewBox: `0 0 ${W} 104`, width: '100%', role: 'img', 'aria-label': pav + ': ' + P.map(q => r(q) == null ? 'ne' : f(r(q))).join(', ') }); P.forEach((q, i) => { const v = r(q), hh = v == null ? 66 : Math.max(2, v / did * 66), x = 2 + i * ((W - 4) / P.length) + ((W - 4) / P.length - w) / 2, pask = i === P.length - 1; svg.append(v == null ? S('rect', { x, y: 18, width: w, height: 66, rx: 4, fill: 'none', stroke: '#8a9a95', 'stroke-dasharray': '3 3' }) : S('path', { d: `M${x} 84V${84 - hh + Math.min(4, hh)}q0 ${-Math.min(4, hh)} 4 ${-Math.min(4, hh)}h${w - 8}q4 0 4 ${Math.min(4, hh)}V84Z`, fill: pask ? '#24584c' : '#9db8b0' }), S('text', { x: x + w / 2, y: 84 - hh - 5, 'font-size': 11.5, 'text-anchor': 'middle', fill: '#1d2b2b', 'font-weight': pask ? 650 : 400 }, v == null ? 'ne' : f(v)), S('text', { x: x + w / 2, y: 99, 'font-size': 11, 'text-anchor': 'middle', fill: '#4c5b58' }, String(n - P.length + i + 1))); }); svg.append(S('line', { x1: 0, x2: W, y1: 84.5, y2: 84.5, stroke: '#9fb0aa' })); return h('figure', h('figcaption.maz', pav), svg); };
  const P = B.slice(-8), dS = Math.max(60, ...P.map(q => q.sust ?? 0)), dK = Math.max(1, ...P.map(q => q.blogai.length));
  return h('div', { style: { display: 'grid', gap: '12px' } },
    h('table', h('tr', h('th', ''), h('th.sk', 'Pirmas'), h('th.sk', 'Dabar'), h('th.sk', 'Pokytis')),
      eil('Kraujavimas sustabdytas', a.sust, z.sust, sk(a.sust, z.sust, laikas, true), laikas), (a.vel?.length || z.vel?.length) > 0 && eil('Vėl prasidėjo', a.vel?.[0]?.[0], z.vel?.[0]?.[0], !a.vel?.length ? ['nauja klaida', -1] : !z.vel?.length ? ['nebekartojo', 1] : ['–', 0], laikas), eil('Klaidų', a.blogai.length, z.blogai.length, sk(a.blogai.length, z.blogai.length, String, true), String), eil('Trukmė', a.t, z.t, [sk(a.t, z.t, laikas, true)[0], 0], laikas)),
    h('div.dvi', stulp('Klaidos pagal bandymą', q => q.blogai.length, String, dK), stulp('Kada sustabdytas kraujavimas', q => q.sust, laikas, dS)),
    issp.length > 0 && h('p', h('b', 'Išmokta: '), issp.map(i => vardai[i].toLowerCase()).join('; ') + '.'), liko.length > 0 && h('p', h('b', 'Vis dar klysta: '), liko.map(i => vardai[i].toLowerCase()).join('; ') + '.'), nauj.length > 0 && h('p', h('b', 'Nauja klaida: '), nauj.map(i => vardai[i].toLowerCase()).join('; ') + '.'),
    B.some(x => x.sc) && B.some(x => !x.sc) && h('p.pilka.maz', `Sutemose vykę bandymai: ${B.map((x, i) => x.sc ? `${i + 1}` : '').filter(Boolean).join(', ')}. Kiti – dieną.`),
    pavyzdys ? h('p.pilka.maz', 'Šis mokinys sugalvotas.') : h('p.pilka.maz', `Bandymų: ${viso}. Jie saugomi tik šiame įrenginyje. `, h('button.nuor', { type: 'button', onclick: istrinti }, 'Ištrinti šio mokinio bandymus')));
}

// Sugalvota grupė peržiūrai: niekur nesaugoma
export const PAVYZDINE = [['A1', [[[0, 1, 2, 3, 4, 6, 7], 141], [[1, 4, 6, 7], 74], [[4, 6], 52], [[6], 41]]], ['A2', [[[1, 3, 4, 5, 6, 7, 8], 118], [[3, 4, 6], 83], [[4], 49]]], ['A3', [[[0, 2, 3, 4, 6, 7], null], [[0, 3, 4, 6], 96]]], ['A4', [[[4, 6], 55], [[], 38]]], ['A5', [[[0, 1, 2, 3, 4, 5, 6, 7], null], [[0, 1, 3, 4, 6, 7], 164], [[0, 3, 4, 6, 7], 121]]], ['A6', [[[0, 4, 6, 7], 58]]]]
  .flatMap(([kodas, v]) => v.map(([blogai, sust], i) => ({ kodas, blogai, sust, t: 150 + ((kodas.charCodeAt(1) * 37 + i * 53) % 130), kada: Date.UTC(2026, 0, 5 + i * 7), ...(kodas === 'A5' && i === 2 ? { vel: [[195, null]] } : {}) })));

// Grupės suvestinė instruktoriui: kiekvieno mokinio pirmas ir paskutinis bandymas, kur klysta visa grupė
export function suvestine(B, vardai, laikas, { atidaryti, istrinti, siusti, pavyzdys, perkelti }) {
  const viso = vardai.length, gr = new Map(); for (const x of B) { const k = x.kodas ?? ''; gr.has(k) ? gr.get(k).push(x) : gr.set(k, [x]); }
  const M = [...gr].map(([kodas, v]) => ({ kodas, v, a: v[0], z: v.at(-1) })).sort((p, q) => q.z.blogai.length - p.z.blogai.length || p.kodas.localeCompare(q.kodas, 'lt', { numeric: true }));
  if (!M.length) return h('div', { style: { display: 'grid', gap: '14px' } }, h('p.pran', 'Bandymų dar nėra. Kai mokiniai pabaigs sceną, čia matysi kiekvieno pažangą.'), perkelti);
  const geri = M.reduce((s, m) => s + viso - m.z.blogai.length, 0) / M.length, pagerejo = M.filter(m => m.v.length > 1 && m.z.blogai.length < m.a.blogai.length).length, kart = M.filter(m => m.v.length > 1).length;
  // Mokinio kelias: tuščias skritulys – pirmas bandymas, pilnas – paskutinis
  const kelias = m => { const W = 132, x = n => 9 + (viso - n) / viso * (W - 18), p = x(m.a.blogai.length), q = x(m.z.blogai.length), svg = S('svg', { viewBox: `0 0 ${W} 24`, width: W, height: 24, role: 'img', 'aria-label': `Tinkamai: pirmą kartą ${viso - m.a.blogai.length}, dabar ${viso - m.z.blogai.length} iš ${viso}` }, S('line', { x1: 9, x2: W - 9, y1: 12, y2: 12, stroke: '#d5dedb', 'stroke-width': 2 })); if (m.v.length > 1) svg.append(S('line', { x1: p, x2: q, y1: 12, y2: 12, stroke: '#24584c', 'stroke-width': 4 }), S('circle', { cx: p, cy: 12, r: 5.5, fill: '#fff', stroke: '#24584c', 'stroke-width': 2 })); svg.append(S('circle', { cx: q, cy: 12, r: 7, fill: '#24584c', stroke: '#fff', 'stroke-width': 2 })); return svg; };
  const klaidos = vardai.map((v, i) => [v, M.filter(m => m.z.blogai.includes(i)).length]).filter(x => x[1]).sort((p, q) => q[1] - p[1]);
  const csv = () => siusti('grupes-suvestine.csv', [['Mokinio kodas', 'Bandymas', 'Data', 'Situacija', 'Tinkamai', 'Iš', 'Kraujavimas sustabdytas, s', 'Vėl prasidėjo, s', 'Vėl sustabdytas, s', 'Trukmė, s', 'Klaidos'], ...M.flatMap(m => m.v.map((x, i) => [m.kodas || '–', i + 1, new Date(x.kada).toISOString().slice(0, 10), x.sc ? 'Sutemos' : 'Diena', viso - x.blogai.length, viso, sek(x.sust) ?? '', x.vel?.[0]?.[0] ?? '', x.vel?.at(-1)?.[1] ?? '', sek(x.t), { klaidos: x.blogai.map(k => vardai[k]) }]))]);
  return h('div', { style: { display: 'grid', gap: '14px' } },
    h('div.rodikliai', h('div', h('b', String(M.length)), h('span', zodis(M.length, 'mokinys', 'mokiniai', 'mokinių'))), h('div', h('b', String(B.length)), h('span', zodis(B.length, 'bandymas', 'bandymai', 'bandymų'))), h('div', h('b', `${skaicius(geri, 1)} iš ${viso}`), h('span', 'vidutiniškai tinkamai'))),
    kart > 0 && h('p', `Pakartojo: ${kart}. Iš jų klaidų sumažėjo: ${pagerejo}.`),
    h('div', h('h3', 'Mokiniai'), h('p.pilka.maz', 'Tuščias skritulys – pirmas bandymas, pilnas – paskutinis. Kuo dešiniau, tuo mažiau klaidų.'),
      h('table.grupe', h('tr', h('th', 'Kodas'), h('th', 'Pažanga'), h('th.sk', 'Tinkamai'), h('th.sk', 'Sustabdė')), M.map(m => h('tr', h('td', h('button.nuor', { type: 'button', onclick: () => atidaryti(m.kodas) }, h('b', m.kodas || 'Be kodo')), h('br'), h('span.pilka.maz', { style: { whiteSpace: 'nowrap' } }, `Bandymų: ${m.v.length}`)), h('td', kelias(m)), h('td.sk', `${viso - m.z.blogai.length} iš ${viso}`), h('td.sk', m.z.sust == null ? 'ne' : laikas(m.z.sust), m.z.vel?.length > 0 && h('span.maz', { style: { display: 'block', maxWidth: '96px', marginLeft: 'auto', whiteSpace: 'normal', lineHeight: 1.25, color: m.z.vel.at(-1)[1] == null ? 'var(--blogai)' : '' } }, velTekstas(m.z.vel))))))),
    h('details', { open: true }, h('summary', { style: { cursor: 'pointer', padding: '6px 0', fontWeight: 650 } }, 'Kas ką moka'), h('p.pilka.maz', 'Paskutinis kiekvieno bandymas. Skaičiai viršuje – taisyklės iš sąrašo apačioje.'),
      h('table.moka', h('tr', h('th', 'Kodas'), vardai.map((v, i) => h('th', { title: v }, String(i + 1)))), M.map(m => h('tr', h('td', h('b', m.kodas || 'Be kodo')), vardai.map((v, i) => { const g = !m.z.blogai.includes(i); return h('td', { className: g ? 'g' : 'b', role: 'img', 'aria-label': g ? 'atliko' : 'neatliko' }, g ? '✓' : '✕'); })))), h('ol.maz', vardai.map(v => h('li', v)))),
    klaidos.length > 0 && h('div', h('h3', 'Ko dažniausiai neatlieka'), h('p.pilka.maz', 'Pagal paskutinį kiekvieno mokinio bandymą.'), h('table', klaidos.slice(0, 5).map(([v, n]) => h('tr', h('td', v, h('i.jst', { style: { display: 'block', marginTop: '5px' } }, h('i', { style: { display: 'block', width: n / M.length * 100 + '%', background: '#a1312a' } }))), h('td.sk', `${n} iš ${M.length}`))))),
    !pavyzdys && h('div.eile', h('button.mygt', { type: 'button', onclick: csv }, 'Atsisiųsti suvestinę (CSV)'), h('button.mygt.tekst', { type: 'button', onclick: istrinti }, 'Ištrinti visus')),
    !pavyzdys && perkelti,
    h('p.pilka.maz', pavyzdys ? 'Šie mokiniai sugalvoti, kad matytum, kaip atrodo suvestinė. Jie neišsaugomi.' : 'Duomenys laikomi tik šiame įrenginyje. Į kitą jie patenka tik tada, kai pats perneši failą.'));
}
