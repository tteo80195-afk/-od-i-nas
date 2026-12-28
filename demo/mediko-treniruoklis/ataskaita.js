// Ataskaitos dalys: laiko juosta ir kelių bandymų palyginimas (bandymai saugomi tik šiame įrenginyje).
import { h } from '../../js/ui.js';
const RAKTAS = 'zpc-mediko-bandymai';
export function bandymai() { try { const b = JSON.parse(localStorage.getItem(RAKTAS)); return Array.isArray(b) ? b.filter(x => Number.isFinite(x?.t) && Array.isArray(x.blogai)) : []; } catch { return atmintis; } }
let atmintis = [];
export function issaugotiBandyma(x) { atmintis = [...bandymai(), x].slice(-20); try { localStorage.setItem(RAKTAS, JSON.stringify(atmintis)); } catch { /* privatus langas: lieka tik atmintyje */ } }
export function istrintiBandymus() { atmintis = []; try { localStorage.removeItem(RAKTAS); } catch { /* nėra ką trinti */ } }

const S = (z, s = {}, ...v) => { const e = document.createElementNS('http://www.w3.org/2000/svg', z); for (const [k, x] of Object.entries(s)) if (x != null) e.setAttribute(k, x); e.append(...v.filter(x => x != null)); return e; };
const KR = [['#e7ecea', 'sustabdytas'], ['#dd9a92', 'silpnesnis'], ['#9c2f28', 'stiprus']];

export function laikoJuosta(vieta, b, viso, laikas) {
  const info = h('p.maz.info', { 'aria-live': 'polite', style: { minHeight: '24px' } }, 'Paspausk ženklą, kad pamatytum, kas įvyko.'), lauk = h('div');
  const leg = h('div.legenda', KR.slice().reverse().map(([c, t]) => h('span', h('i', { style: { background: c } }), t)), h('span', h('i.t', { style: { background: '#a1312a' } }), 'klaida'), h('span', h('i.t', { style: { background: '#24584c' } }), 'veiksmas'), h('span', h('i.r', { style: { background: '#b7791f' } }), 'būklės pokytis'));
  vieta.replaceChildren(lauk, leg, info);
  const piesti = () => {
    const W = Math.max(260, lauk.clientWidth || 340), k = 2, d = 14, x = t => k + t / viso * (W - k - d), y0 = 22, zenk = [], eil = [];
    const svg = S('svg', { viewBox: `0 0 ${W} 150`, width: '100%', height: 150, role: 'group', 'aria-label': 'Laiko juosta: kraujavimas ir veiksmai per penkias minutes' });
    svg.append(S('text', { x: k, y: 13, 'font-size': 13, fill: '#4c5b58' }, 'Kraujavimas'));
    for (const s of b.srautai) { const a = x(s.nuo), w = Math.max(1.5, x(s.iki) - a - 1.5); svg.append(S('rect', { x: a, y: y0, width: w, height: 18, rx: 3, fill: KR[s.l][0] }, S('title', {}, `${KR[s.l][1]}: ${laikas(s.nuo)}–${laikas(s.iki)}`))); }
    svg.append(S('text', { x: k, y: 60, 'font-size': 13, fill: '#4c5b58' }, 'Veiksmai ir įvykiai'));
    for (let m = 0; m <= viso / 60; m++) svg.append(S('line', { x1: x(m * 60), x2: x(m * 60), y1: 64, y2: 128, stroke: '#dfe6e3' }), S('text', { x: x(m * 60), y: 144, 'font-size': 12, fill: '#4c5b58', 'text-anchor': m === 0 ? 'start' : 'middle' }, laikas(m * 60)));
    for (const [p, q] of [[y0 - 3, y0 + 21], [64, 128]]) svg.append(S('line', { x1: x(60), x2: x(60), y1: p, y2: q, stroke: '#4c5b58', 'stroke-dasharray': '3 3' }));
    b.ivykiai.filter(i => i.tipas !== 'pradzia').forEach((i, n) => {
      let cx = Math.max(11, Math.min(W - 11, x(i.t))), e = 0; while (eil[e] != null && cx - eil[e] < 23 && e < 2) e++; if (eil[e] != null && cx - eil[e] < 23) cx = Math.min(W - 11, eil[e] + 23); eil[e] = cx;
      const cy = 76 + e * 22, sp = i.tipas === 'klaida' ? '#a1312a' : i.tipas === 'ivykis' ? '#b7791f' : '#24584c', g = S('g', { tabindex: 0, role: 'button', 'aria-label': `${laikas(i.t)} ${i.tekstas}`, style: 'cursor:pointer' });
      g.append(S('circle', { cx, cy, r: 15, fill: 'transparent' }), i.tipas === 'ivykis' ? S('path', { d: `M${cx} ${cy - 11}L${cx + 11} ${cy}L${cx} ${cy + 11}L${cx - 11} ${cy}Z`, fill: sp }) : S('circle', { cx, cy, r: 10, fill: sp }), S('text', { x: cx, y: cy + 4, 'font-size': 11, 'font-weight': 650, fill: '#fff', 'text-anchor': 'middle', style: 'pointer-events:none' }, i.tipas === 'klaida' ? '!' : String(n + 1)));
      const rodyti = () => { info.replaceChildren(h('b', laikas(i.t) + ' '), document.createTextNode(i.tekstas)); zenk.forEach(z => z.classList.toggle('akt', z === g)); };
      for (const v of ['click', 'focus', 'pointerenter']) g.addEventListener(v, rodyti); zenk.push(g); svg.append(g);
    });
    lauk.replaceChildren(svg);
  };
  piesti(); let W0 = lauk.clientWidth; new ResizeObserver(() => { if (lauk.clientWidth && Math.abs(lauk.clientWidth - W0) > 3) { W0 = lauk.clientWidth; piesti(); } }).observe(lauk);
}

export function palyginimas(B, vardai, laikas, istrinti) {
  if (!B.length) return h('p.pilka', 'Išsaugotų bandymų nėra.');
  if (B.length === 1) return h('p.pran', 'Tai pirmas bandymas šiame įrenginyje. Pakartok sceną ir čia matysi, kas pasikeitė.');
  const a = B[0], z = B.at(-1), n = B.length, sk = (x, y, f, geriau) => { if (x == null || y == null) return y != null && x == null ? ['pavyko', 1] : x != null ? ['nepavyko', -1] : ['–', 0]; const d = y - x; return d === 0 ? ['tiek pat', 0] : [(d > 0 ? '+' : '−') + f(Math.abs(d)), d < 0 === geriau ? 1 : -1]; };
  const eil = (v, x, y, [t, g], f) => h('tr', h('td', v), h('td.sk', x == null ? 'ne' : f(x)), h('td.sk', y == null ? 'ne' : f(y)), h('td.sk', { style: { fontWeight: 650, color: g > 0 ? 'var(--zalia)' : g < 0 ? 'var(--blogai)' : '' } }, t));
  const issp = a.blogai.filter(i => !z.blogai.includes(i)), liko = z.blogai.filter(i => a.blogai.includes(i)), nauj = z.blogai.filter(i => !a.blogai.includes(i));
  // Du maži stulpeliniai paveikslai, kad skirtingi matai nesimaišytų vienoje ašyje
  const stulp = (pav, r, f, did) => { const P = B.slice(-8), W = 168, w = Math.min(26, (W - 4) / P.length - 4), svg = S('svg', { viewBox: `0 0 ${W} 104`, width: '100%', role: 'img', 'aria-label': pav + ': ' + P.map(q => r(q) == null ? 'ne' : f(r(q))).join(', ') }); P.forEach((q, i) => { const v = r(q), hh = v == null ? 66 : Math.max(2, v / did * 66), x = 2 + i * ((W - 4) / P.length) + ((W - 4) / P.length - w) / 2, pask = i === P.length - 1; svg.append(v == null ? S('rect', { x, y: 18, width: w, height: 66, rx: 4, fill: 'none', stroke: '#8a9a95', 'stroke-dasharray': '3 3' }) : S('path', { d: `M${x} 84V${84 - hh + Math.min(4, hh)}q0 ${-Math.min(4, hh)} 4 ${-Math.min(4, hh)}h${w - 8}q4 0 4 ${Math.min(4, hh)}V84Z`, fill: pask ? '#24584c' : '#9db8b0' }), S('text', { x: x + w / 2, y: 84 - hh - 5, 'font-size': 11.5, 'text-anchor': 'middle', fill: '#1d2b2b', 'font-weight': pask ? 650 : 400 }, v == null ? 'ne' : f(v)), S('text', { x: x + w / 2, y: 99, 'font-size': 11, 'text-anchor': 'middle', fill: '#4c5b58' }, String(n - P.length + i + 1))); }); svg.append(S('line', { x1: 0, x2: W, y1: 84.5, y2: 84.5, stroke: '#9fb0aa' })); return h('figure', h('figcaption.maz', pav), svg); };
  const P = B.slice(-8), dS = Math.max(60, ...P.map(q => q.sust ?? 0)), dK = Math.max(1, ...P.map(q => q.blogai.length));
  return h('div', { style: { display: 'grid', gap: '12px' } },
    h('table', h('tr', h('th', ''), h('th.sk', 'Pirmas'), h('th.sk', 'Dabar'), h('th.sk', 'Pokytis')),
      eil('Kraujavimas sustabdytas', a.sust, z.sust, sk(a.sust, z.sust, laikas, true), laikas), eil('Klaidų', a.blogai.length, z.blogai.length, sk(a.blogai.length, z.blogai.length, String, true), String), eil('Trukmė', a.t, z.t, [sk(a.t, z.t, laikas, true)[0], 0], laikas)),
    h('div.dvi', stulp('Klaidos pagal bandymą', q => q.blogai.length, String, dK), stulp('Kada sustabdytas kraujavimas', q => q.sust, laikas, dS)),
    issp.length > 0 && h('p', h('b', 'Išmokta: '), issp.map(i => vardai[i].toLowerCase()).join('; ') + '.'), liko.length > 0 && h('p', h('b', 'Vis dar klysta: '), liko.map(i => vardai[i].toLowerCase()).join('; ') + '.'), nauj.length > 0 && h('p', h('b', 'Nauja klaida: '), nauj.map(i => vardai[i].toLowerCase()).join('; ') + '.'),
    h('p.pilka.maz', `Bandymų: ${n}. Jie saugomi tik šiame įrenginyje. `, h('button.nuor', { type: 'button', onclick: istrinti }, 'Ištrinti bandymus')));
}
