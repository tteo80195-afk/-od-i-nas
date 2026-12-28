// Ataskaitos dalys: laiko juosta, bandymų palyginimas ir grupės suvestinė.
import { h, zodis, skaicius, pakeisti } from '../../js/ui.js';
import { kalba } from '../../js/kalba.js';
import { sek, laikas, kodas, taisykliuVardai, pradinis, PRADINIS_KODAS, SITUACIJU_ID, TAISYKLIU } from './ribos.js';
import { vardasKalba } from './lapas.js';

// Situacijos ir režimo pavadinimai, tie patys visur
export const SITUACIJA = { diena: 'Diena, žaizda šlaunyje', sutemos: 'Sutemos, žaizda blauzdoje', ranka: 'Diena, žaizda dilbyje' }, TRUMPAI = { diena: 'Diena', sutemos: 'Sutemos', ranka: 'Dilbis' };
export const REZIMAS = { m: 'Mokymasis su užuominomis', p: 'Patikra be užuominų' }, REZ = { m: 'Mokymasis', p: 'Patikra' };
// Instruktoriaus įrašytas tekstas nėra verčiamas
export const zalias = (zyma, tekstas, kita) => h(zyma, { translate: false, ...kita }, tekstas);
export const rinkinioZyme = (R, k = kodas(R)) => h('span', R ? zalias('b', vardasKalba(R.vardas, kalba)) : h('b', 'Aprašo nėra'), ', ', h('span', 'kodas'), ' ', zalias('b', k));

const S = (z, s = {}, ...v) => { const e = document.createElementNS('http://www.w3.org/2000/svg', z); for (const [k, x] of Object.entries(s)) if (x != null) e.setAttribute(k, x); e.append(...v.filter(x => x != null)); return e; };
const KR = [['#e7ecea', 'sustabdytas'], ['#d98a80', 'silpnesnis'], ['#9c2f28', 'stiprus']];

export function laikoJuosta(vieta, b, viso, riba) {
  // Juosta baigiasi pirma apvalia minute po bandymo pabaigos, kad trumpo bandymo ženklai nesusigrūstų
  viso = Math.min(viso, Math.max(60, Math.ceil(b.t / 60) * 60)); const kas = viso <= 120 ? 30 : viso <= 360 ? 60 : 120;
  const info = h('p.maz.info', { 'aria-live': 'polite', style: { minHeight: '24px' } }, 'Paspausk ženklą, kad pamatytum, kas įvyko.'), lauk = h('div');
  const leg = h('div.legenda', KR.slice().reverse().map(([c, t]) => h('span', h('i', { style: { background: c } }), t)), h('span', h('i.t', { style: { background: '#a1312a' } }), 'klaida'), h('span', h('i.t', { style: { background: '#24584c' } }), 'veiksmas'), h('span', h('i.r', { style: { background: '#b7791f' } }), 'būklės pokytis'), riba != null && riba <= viso && h('span', h('i', { style: { width: 0, height: '14px', borderLeft: '2px dashed #4c5b58', borderRadius: 0 } }), 'laiko riba'));
  vieta.replaceChildren(lauk, leg, info);
  let zyme = null, zymesT = null, vieta2 = null;
  const piesti = () => {
    const W = Math.max(260, lauk.clientWidth || 340), k = 2, d = 14, x = t => k + t / viso * (W - k - d), y0 = 22, zenk = [], eil = [];
    const svg = S('svg', { viewBox: `0 0 ${W} 150`, width: '100%', height: 150, role: 'group', 'aria-label': 'Laiko juosta: kraujavimas ir veiksmai' });
    svg.append(S('text', { x: k, y: 13, 'font-size': 13, fill: '#4c5b58' }, 'Kraujavimas'));
    for (const s of b.srautai) { const a = x(s.nuo), w = Math.max(1.5, x(s.iki) - a - 1.5); svg.append(S('rect', { x: a, y: y0, width: w, height: 18, rx: 3, fill: KR[s.l][0] }, S('title', {}, `${KR[s.l][1]}: ${laikas(s.nuo)}–${laikas(s.iki)}`))); }
    for (const [t] of (b.vel ?? []).slice(0, 1)) { const p = x(t); svg.append(S('path', { d: `M${p} ${y0 - 5}V${y0 + 20}`, stroke: '#a1312a', 'stroke-width': 2 }), S('text', { x: p > W * 0.7 ? p + 2 : p - 2, y: 13, 'font-size': 13, 'font-weight': 650, fill: '#a1312a', 'text-anchor': p > W * 0.7 ? 'end' : 'start' }, `vėl prasidėjo ${laikas(t)}`)); }
    svg.append(S('text', { x: k, y: 60, 'font-size': 13, fill: '#4c5b58' }, 'Veiksmai ir įvykiai'));
    for (let m = 0; m <= viso; m += kas) svg.append(S('line', { x1: x(m), x2: x(m), y1: 66, y2: 128, stroke: '#dfe6e3' }), S('text', { x: x(m), y: 144, 'font-size': 12, fill: '#4c5b58', 'text-anchor': m === 0 ? 'start' : 'middle' }, laikas(m)));
    if (riba != null && riba <= viso) for (const [p, q] of [[y0 - 3, y0 + 21], [66, 128]]) svg.append(S('line', { x1: x(riba), x2: x(riba), y1: p, y2: q, stroke: '#4c5b58', 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }));
    zyme = S('g', { 'pointer-events': 'none', visibility: 'hidden' }, S('path', { d: `M0 ${y0 - 4}V${y0 + 22}M0 66V130`, stroke: '#1d2b2b', 'stroke-width': 2 })); svg.append(zyme);
    b.ivykiai.filter(i => i.tipas !== 'pradzia').forEach((i, n) => {
      let cx = Math.max(11, Math.min(W - 11, x(i.t))), e = 0; while (eil[e] != null && cx - eil[e] < 23 && e < 2) e++; if (eil[e] != null && cx - eil[e] < 23) cx = Math.min(W - 11, eil[e] + 23); eil[e] = cx;
      const cy = 77 + e * 21, sp = i.tipas === 'klaida' ? '#a1312a' : i.tipas === 'ivykis' ? '#b7791f' : '#24584c', g = S('g', { tabindex: 0, role: 'button', 'aria-label': `${laikas(i.t)} ${i.tekstas}`, style: 'cursor:pointer' });
      g.append(S('circle', { cx, cy, r: 15, fill: 'transparent' }), i.tipas === 'ivykis' ? S('path', { d: `M${cx} ${cy - 11}L${cx + 11} ${cy}L${cx} ${cy + 11}L${cx - 11} ${cy}Z`, fill: sp }) : S('circle', { cx, cy, r: 10, fill: sp }), S('text', { x: cx, y: cy + 4, 'font-size': 11, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle', style: 'pointer-events:none' }, i.tipas === 'klaida' ? '!' : String(n + 1)));
      const rodyti = () => { info.replaceChildren(h('b', laikas(i.t) + ' '), document.createTextNode(i.tekstas)); zenk.forEach(z => z.classList.toggle('akt', z === g)); };
      for (const v of ['click', 'focus', 'pointerenter']) g.addEventListener(v, rodyti); zenk.push(g); svg.append(g);
    });
    vieta2 = x; if (zymesT != null) zymeti(zymesT); lauk.replaceChildren(svg);
  };
  const zymeti = t => { zymesT = t; zyme.setAttribute('transform', `translate(${vieta2(t)} 0)`); zyme.setAttribute('visibility', 'visible'); };
  piesti(); let W0 = lauk.clientWidth; new ResizeObserver(() => { if (lauk.clientWidth && Math.abs(lauk.clientWidth - W0) > 3) { W0 = lauk.clientWidth; piesti(); } }).observe(lauk);
  return zymeti;
}

export const velTekstas = v => !v?.length ? '' : v.at(-1)[1] == null ? `vėl prasidėjo ${laikas(v[0][0])}` : `vėl prasidėjo ${laikas(v[0][0])}, sustabdytas ${laikas(v.at(-1)[1])}`;
const data = x => Number.isFinite(x.kada) ? new Date(x.kada).toISOString().slice(0, 10) : '–', rez = x => x.rez ?? 'p', sit = x => x.sc ?? 'diena';
// Lyginti sąžininga tik tai, kas vienoda: tas pats rinkinys, situacija ir režimas
const raktas = x => `${x.rk}|${sit(x)}|${rez(x)}`, tinkamai = x => x.taisykles.length - x.blogai.length;
const mazaRaide = v => v[0].toLowerCase() + v.slice(1);

export function palyginimas(B, istrinti, pavyzdys = false, rodytiRaktas) {
  if (!B.length) return h('p.pilka', 'Išsaugotų bandymų nėra.');
  const gr = new Map(); for (const x of B) { const k = raktas(x); gr.has(k) ? gr.get(k).push(x) : gr.set(k, [x]); }
  const rinkiniu = new Set(B.map(x => x.rk)).size, vieta = h('div'), rodyti = k => pakeisti(vieta, palyginti(gr.get(k), pavyzdys)), pr = rodytiRaktas ?? raktas(B.at(-1)); rodyti(pr);
  const pav = ([k, v]) => { const x = v[0]; return [kalbos(TRUMPAI[sit(x)]), ' · ', kalbos(REZ[rez(x)]), rinkiniu > 1 ? h('span', { translate: false }, ` · ${vardasKalba(x.R?.vardas ?? '?', kalba)} ${x.rk}`) : '', ` (${v.length})`]; };
  const kalbos = s => h('span', s);
  const pasir = gr.size > 1 && h('div', { style: { display: 'grid', gap: '6px' } }, h('p.pilka.maz', 'Lyginami tik vienodi bandymai: ta pati situacija, režimas ir rinkinys.'), h('div.eile', { role: 'group', 'aria-label': 'Kuriuos bandymus lyginti' }, [...gr].map(q => { const m = h('button.mygt.zem', { type: 'button', 'aria-pressed': q[0] === pr, onclick: () => { m.parentNode.querySelectorAll('button').forEach(z => z.setAttribute('aria-pressed', z === m)); rodyti(q[0]); } }, h('span', pav(q))); return m; })));
  return h('div', { style: { display: 'grid', gap: '12px' } }, pasir, vieta,
    B.length > 1 && h('details', h('summary', `Visi bandymai (${B.length})`), h('table.visi', h('tr', h('th', 'Data'), h('th', 'Bandymas'), h('th.sk', 'Tinkamai'), h('th.sk', 'Sustabdė')), B.map(x => h('tr', h('td.sk', { style: { textAlign: 'left' } }, data(x)), h('td', TRUMPAI[sit(x)], h('br'), h('span.pilka.maz', h('span', x.rez ? REZ[x.rez] : 'Senas įrašas, be užuominų'), rinkiniu > 1 && [h('br'), rinkinioZyme(x.R, x.rk)], x.pers && [h('br'), h('span', 'perskaičiuota')])), h('td.sk', `${tinkamai(x)} iš ${x.taisykles.length}`), h('td.sk', x.sust == null ? 'ne' : laikas(x.sust)))))),
    pavyzdys ? h('p.pilka.maz', 'Šis mokinys sugalvotas.') : h('p.pilka.maz', `Bandymų: ${B.length}. Jie saugomi tik šiame įrenginyje. `, h('button.nuor', { type: 'button', onclick: istrinti }, 'Ištrinti šio mokinio bandymus')));
}
function palyginti(B, pavyzdys) {
  if (B.length === 1) return h('p.pran', pavyzdys ? 'Toks bandymas dar tik vienas, todėl nėra su kuo lyginti.' : 'Toks bandymas dar tik vienas. Pakartok sceną ir čia matysi, kas pasikeitė.');
  const vardai = taisykliuVardai(B[0].R ?? pradinis()), a = B[0], z = B.at(-1), n = B.length, sk = (x, y, f, geriau) => { if (x == null || y == null) return y != null && x == null ? ['pavyko', 1] : x != null ? ['nepavyko', -1] : ['–', 0]; const d = y - x; return d === 0 ? ['tiek pat', 0] : [(d > 0 ? '+' : '−') + f(Math.abs(d)), d < 0 === geriau ? 1 : -1]; };
  const eil = (v, x, y, [t, g], f) => h('tr', h('td', v), h('td.sk', x == null ? 'ne' : f(x)), h('td.sk', y == null ? 'ne' : f(y)), h('td.sk', { style: { fontWeight: 650, color: g > 0 ? 'var(--zalia)' : g < 0 ? 'var(--blogai)' : '' } }, t));
  const issp = a.blogai.filter(i => !z.blogai.includes(i)), liko = z.blogai.filter(i => a.blogai.includes(i)), nauj = z.blogai.filter(i => !a.blogai.includes(i)), sar = (v, l) => l.length > 0 && h('p', h('b', v), l.map((i, k) => [k > 0 && '; ', h('span', mazaRaide(vardai[i]))]), '.');
  // Du maži stulpeliniai paveikslai, kad skirtingi matai nesimaišytų vienoje ašyje
  const stulp = (pav, r, f, did) => { const P = B.slice(-8), W = 168, w = Math.min(26, (W - 4) / P.length - 4), svg = S('svg', { viewBox: `0 0 ${W} 104`, width: '100%', role: 'img', 'aria-label': pav + ': ' + P.map(q => r(q) == null ? 'ne' : f(r(q))).join(', ') }); P.forEach((q, i) => { const v = r(q), hh = v == null ? 66 : Math.max(2, v / did * 66), x = 2 + i * ((W - 4) / P.length) + ((W - 4) / P.length - w) / 2, pask = i === P.length - 1; svg.append(v == null ? S('rect', { x, y: 18, width: w, height: 66, rx: 4, fill: 'none', stroke: '#8a9a95', 'stroke-dasharray': '3 3' }) : S('path', { d: `M${x} 84V${84 - hh + Math.min(4, hh)}q0 ${-Math.min(4, hh)} 4 ${-Math.min(4, hh)}h${w - 8}q4 0 4 ${Math.min(4, hh)}V84Z`, fill: pask ? '#24584c' : '#9db8b0' }), S('text', { x: x + w / 2, y: 84 - hh - 5, 'font-size': 11.5, 'text-anchor': 'middle', fill: '#1d2b2b', 'font-weight': pask ? 650 : 400 }, v == null ? 'ne' : f(v)), S('text', { x: x + w / 2, y: 99, 'font-size': 11, 'text-anchor': 'middle', fill: '#4c5b58' }, String(n - P.length + i + 1))); }); svg.append(S('line', { x1: 0, x2: W, y1: 84.5, y2: 84.5, stroke: '#9fb0aa' })); return h('figure', h('figcaption.maz', pav), svg); };
  const P = B.slice(-8), dS = Math.max(60, ...P.map(q => q.sust ?? 0)), dK = Math.max(1, ...P.map(q => q.blogai.length));
  return h('div', { style: { display: 'grid', gap: '12px' } },
    h('table', h('tr', h('th', ''), h('th.sk', 'Pirmas'), h('th.sk', 'Dabar'), h('th.sk', 'Pokytis')),
      eil('Kraujavimas sustabdytas', a.sust, z.sust, sk(a.sust, z.sust, laikas, true), laikas), (a.vel?.length || z.vel?.length) > 0 && eil('Vėl prasidėjo', a.vel?.[0]?.[0], z.vel?.[0]?.[0], !a.vel?.length ? ['nauja klaida', -1] : !z.vel?.length ? ['nebekartojo', 1] : ['–', 0], laikas), eil('Klaidų', a.blogai.length, z.blogai.length, sk(a.blogai.length, z.blogai.length, String, true), String), eil('Trukmė', a.t, z.t, [sk(a.t, z.t, laikas, true)[0], 0], laikas)),
    h('div.dvi', stulp('Klaidos pagal bandymą', q => q.blogai.length, String, dK), stulp('Kada sustabdytas kraujavimas', q => q.sust, laikas, dS)),
    sar('Išmokta: ', issp), sar('Vis dar klysta: ', liko), sar('Nauja klaida: ', nauj));
}

// Sugalvota grupė peržiūrai: niekur nesaugoma
export const PAVYZDINE = [['A1', [[[0, 1, 2, 3, 4, 6, 7], 141, 'm'], [[1, 4, 6, 7], 74], [[4, 6], 52], [[6], 41]]], ['A2', [[[1, 3, 4, 5, 6, 7, 8], 118, 'm'], [[3, 4, 6], 83], [[4], 49]]], ['A3', [[[0, 2, 3, 4, 6, 7], null], [[0, 3, 4, 6], 96]]], ['A4', [[[4, 6], 55], [[], 38]]], ['A5', [[[0, 1, 2, 3, 4, 5, 6, 7], null, 'm'], [[0, 1, 3, 4, 6, 7], 164], [[0, 3, 4, 6, 7], 121]]], ['A6', [[[0, 4, 6, 7], 58]]]]
  .flatMap(([k, v]) => v.map(([blogai, sust, rez = 'p'], i) => ({ kodas: k, blogai, sust, rez, rink: PRADINIS_KODAS, t: 150 + ((k.charCodeAt(1) * 37 + i * 53) % 130), kada: Date.UTC(2026, 0, 5 + i * 7), ...(k === 'A5' && i === 2 ? { vel: [[195, null]] } : {}) })));

// Kurie bandymai rodomi grupėje: vienu metu visada tik vienas rinkinys
export function filtrai(B, f, keisti) {
  const kiek = (r, k) => { const m = new Map(); for (const x of B) m.set(r(x), (m.get(r(x)) ?? 0) + 1); return k ? k.filter(q => m.has(q)).map(q => [q, m.get(q)]) : [...m]; };
  const rk = kiek(x => x.rk), V = B.filter(x => x.rk === f.rk), sc = SITUACIJU_ID.filter(s => V.some(x => sit(x) === s)), rz = ['m', 'p'].filter(r => V.some(x => rez(x) === r));
  const sel = (vardas, v, dabar, o) => { const e = h('select', { onchange: () => keisti({ ...f, [v]: e.value }) }, o); e.value = dabar; return h('label.laukas', h('span', vardas), e); };
  const e = [rk.length > 1 && sel('Rinkinys', 'rk', f.rk, rk.map(([k, n]) => { const R = B.find(x => x.rk === k).R; return zalias('option', `${R ? vardasKalba(R.vardas, kalba) : '?'} ${k} (${n})`, { value: k }); })),
    sc.length > 1 && sel('Situacija', 'sc', f.sc, [h('option', { value: '' }, 'Visos'), sc.map(s => h('option', { value: s }, SITUACIJA[s]))]), rz.length > 1 && sel('Režimas', 'rez', f.rez, [h('option', { value: '' }, 'Visi'), rz.map(r => h('option', { value: r }, REZIMAS[r]))])].filter(Boolean);
  return e.length ? h('div.filtrai', e) : null;
}
export const filtruoti = (B, f) => B.filter(x => x.rk === f.rk && (!f.sc || sit(x) === f.sc) && (!f.rez || rez(x) === f.rez));

// Visų rinkinių bandymai viename faile; kiekvienoje eilutėje parašyta, pagal kurį rinkinį vertinta
export function csvEilutes(B) {
  const gr = new Map(); for (const x of B) gr.has(x.kodas) ? gr.get(x.kodas).push(x) : gr.set(x.kodas, [x]);
  return [['Mokinio kodas', 'Bandymas', 'Data', 'Situacija', 'Režimas', 'Rinkinys', 'Rinkinio kodas', 'Kas ir kada atsakė', 'Perskaičiuota', 'Tinkamai', 'Iš', 'Kraujavimas sustabdytas, s', 'Vėl prasidėjo, s', 'Vėl sustabdytas, s', 'Trukmė, s', 'Klaidos'],
    ...[...gr].sort((p, q) => p[0].localeCompare(q[0], 'lt', { numeric: true })).flatMap(([k, v]) => v.map((x, i) => { const vr = taisykliuVardai(x.R ?? pradinis()); return [k || '–', i + 1, data(x), TRUMPAI[sit(x)], x.rez ? REZ[x.rez] : 'Senas įrašas, be užuominų', x.R ? { zalias: vardasKalba(x.R.vardas, kalba) } : 'Aprašo nėra', { zalias: x.rk }, { zalias: x.R?.kas ?? '' }, x.pers ? 'taip' : 'ne', tinkamai(x), x.taisykles.length, sek(x.sust) ?? '', x.vel?.[0]?.[0] ?? '', x.vel?.at(-1)?.[1] ?? '', sek(x.t), { klaidos: x.blogai.map(q => vr[q]) }]; }))];
}

// Grupės suvestinė instruktoriui: kiekvieno mokinio paskutinis bandymas ir pirmas toks pats, kur klysta visa grupė. B – jau vieno rinkinio
export function suvestine(B, { atidaryti, pavyzdys }) {
  const gr = new Map(); for (const x of B) gr.has(x.kodas) ? gr.get(x.kodas).push(x) : gr.set(x.kodas, [x]);
  const dalis = x => tinkamai(x) / x.taisykles.length, M = [...gr].map(([k, v]) => { const z = v.at(-1), t = v.filter(x => raktas(x) === raktas(z)); return { kodas: k, v, z, a: t[0], n: t.length }; }).sort((p, q) => dalis(p.z) - dalis(q.z) || p.kodas.localeCompare(q.kodas, 'lt', { numeric: true }));
  const vardai = taisykliuVardai(B[0].R ?? pradinis()), T = []; for (let i = 0; i < TAISYKLIU; i++) if (M.some(m => m.z.taisykles.includes(i))) T.push(i);
  const vienodai = M.every(m => m.z.taisykles.length === M[0].z.taisykles.length), vid = f => M.reduce((s, m) => s + f(m.z), 0) / M.length, kart = M.filter(m => m.n > 1), ivairus = new Set(B.map(raktas)).size > 1;
  // Mokinio kelias: tuščias skritulys – pirmas toks bandymas, pilnas – paskutinis
  const kelias = m => { const W = 100, x = q => 9 + dalis(q) * (W - 18), p = x(m.a), q = x(m.z), viso = m.z.taisykles.length, svg = S('svg', { viewBox: `0 0 ${W} 24`, width: W, height: 24, role: 'img', 'aria-label': `Tinkamai: pirmą kartą ${tinkamai(m.a)}, dabar ${tinkamai(m.z)} iš ${viso}` }, S('line', { x1: 9, x2: W - 9, y1: 12, y2: 12, stroke: '#d5dedb', 'stroke-width': 2 })); if (m.n > 1) svg.append(S('line', { x1: p, x2: q, y1: 12, y2: 12, stroke: '#24584c', 'stroke-width': 4 }), S('circle', { cx: p, cy: 12, r: 5.5, fill: '#fff', stroke: '#24584c', 'stroke-width': 2 })); svg.append(S('circle', { cx: q, cy: 12, r: 7, fill: '#24584c', stroke: '#fff', 'stroke-width': 2 })); return svg; };
  const klaidos = T.map(i => { const g = M.filter(m => m.z.taisykles.includes(i)); return [vardai[i], g.filter(m => m.z.blogai.includes(i)).length, g.length]; }).filter(x => x[1]).sort((p, q) => q[1] / q[2] - p[1] / p[2]);
  return h('div', { style: { display: 'grid', gap: '14px' } },
    h('div.rodikliai', h('div', h('b', String(M.length)), h('span', zodis(M.length, 'mokinys', 'mokiniai', 'mokinių'))), h('div', h('b', String(B.length)), h('span', zodis(B.length, 'bandymas', 'bandymai', 'bandymų'))), h('div', h('b', vienodai ? `${skaicius(vid(tinkamai), 1)} iš ${M[0].z.taisykles.length}` : `${skaicius(vid(dalis) * 100)} %`), h('span', 'vidutiniškai tinkamai'))),
    kart.length > 0 && h('p', `Pakartojo: ${kart.length}. Iš jų klaidų sumažėjo: ${kart.filter(m => m.z.blogai.length < m.a.blogai.length).length}.`),
    h('div', h('h3', 'Mokiniai'), h('p.pilka.maz', 'Tuščias skritulys – pirmas toks bandymas, pilnas – paskutinis. Kuo dešiniau, tuo mažiau klaidų.'),
      h('table.grupe', h('tr', h('th', 'Kodas'), h('th', 'Pažanga'), h('th.sk', 'Tinkamai'), h('th.sk', 'Sustabdė')), M.map(m => h('tr', h('td', h('button.nuor', { type: 'button', style: { minHeight: '32px' }, onclick: () => atidaryti(m.kodas) }, h('b', m.kodas || 'Be kodo')), h('br'), h('span.pilka.maz', { style: { whiteSpace: 'nowrap' } }, `Bandymų: ${m.v.length}`)), h('td', kelias(m), ivairus && h('span.pilka.maz', { style: { display: 'block', lineHeight: 1.3 } }, h('span', TRUMPAI[sit(m.z)]), ' · ', h('span', REZ[rez(m.z)]))), h('td.sk', `${tinkamai(m.z)} iš ${m.z.taisykles.length}`), h('td.sk', m.z.sust == null ? 'ne' : laikas(m.z.sust), m.z.vel?.length > 0 && h('span.maz', { style: { display: 'block', maxWidth: '96px', marginLeft: 'auto', whiteSpace: 'normal', lineHeight: 1.25, color: m.z.vel.at(-1)[1] == null ? 'var(--blogai)' : '' } }, velTekstas(m.z.vel))))))),
    h('details', { open: true }, h('summary', 'Kas ką moka'), h('p.pilka.maz', 'Paskutinis kiekvieno bandymas. Skaičiai viršuje – taisyklės iš sąrašo apačioje.'),
      h('table.moka', h('tr', h('th', 'Kodas'), T.map((i, n) => h('th', { title: vardai[i] }, String(n + 1)))), M.map(m => h('tr', h('td', h('b', m.kodas || 'Be kodo')), T.map(i => { const g = !m.z.taisykles.includes(i) ? 0 : m.z.blogai.includes(i) ? 2 : 1; return h('td', { className: ['', 'g', 'b'][g] }, h('span', { role: 'img', 'aria-label': ['negalioja', 'atliko', 'neatliko'][g] }, ['·', '✓', '✕'][g])); })))), h('ol.maz', T.map(i => h('li', vardai[i])))),
    klaidos.length > 0 && h('div', h('h3', 'Ko dažniausiai neatlieka'), h('p.pilka.maz', 'Pagal paskutinį kiekvieno mokinio bandymą.'), h('table', klaidos.slice(0, 5).map(([v, n, is]) => h('tr', h('td', v, h('i.jst', { style: { display: 'block', marginTop: '5px' } }, h('i', { style: { display: 'block', width: n / is * 100 + '%', background: '#a1312a' } }))), h('td.sk', `${n} iš ${is}`))))),
    pavyzdys && h('p.pilka.maz', 'Šie mokiniai sugalvoti, kad matytum, kaip atrodo suvestinė. Jie neišsaugomi.'));
}
