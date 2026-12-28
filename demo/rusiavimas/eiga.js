// Diagrama: dvylika eilučių, 40 minučių. Matyti, kam prastėjo ir kur tuo metu buvo medikas.
import { h } from '../../js/ui.js';
const S = (z, s = {}, ...v) => { const e = document.createElementNS('http://www.w3.org/2000/svg', z); for (const [k, x] of Object.entries(s)) e.setAttribute(k, x); e.append(...v); return e; };
const LYG = [['#2b3133', 'mirė'], ['#b5433a', 'labai silpnas'], ['#e2a45c', 'silpsta'], ['#cddbd5', 'laikosi']], lygis = v => v <= 0 ? 0 : v < 35 ? 1 : v < 70 ? 2 : 3;
export function eigosDiagrama(mano, geriausia, vardai, viso) {
  const lauk = h('div'), info = h('p.maz', { 'aria-live': 'polite', style: { minHeight: '48px' } }, 'Paspausk eilutę, kad pamatytum, kas vyko.'); let b = mano;
  const piesti = () => {
    const W = Math.max(270, lauk.clientWidth || 340), k = 26, e = 21, x = t => k + t / viso * (W - k - 10), H = 12 * e + 26, svg = S('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', height: H, role: 'group', 'aria-label': 'Sužeistųjų būklė ir mediko darbai per 40 minučių' });
    for (let m = 0; m <= viso; m += 10) svg.append(S('line', { x1: x(m), x2: x(m), y1: 0, y2: H - 22, stroke: '#dfe6e3' }), S('text', { x: x(m), y: H - 6, 'font-size': 12, fill: '#4c5b58', 'text-anchor': m === viso ? 'end' : 'middle' }, m === viso ? m + ' min.' : String(m)));
    b.zm.forEach((z, i) => {
      const y = i * e + 3, g = S('g', { tabindex: 0, role: 'button', style: 'cursor:pointer', 'aria-label': vardai[i] }); g.append(S('rect', { x: 0, y: y - 2, width: W, height: e, fill: 'transparent' }), S('text', { x: 20, y: y + 13, 'font-size': 13, 'text-anchor': 'end', fill: '#1d2b2b', 'font-weight': 600 }, String(i + 1)));
      let nuo = 0; for (let t = 1; t <= viso; t++) if (t === viso || lygis(z.ist[t]) !== lygis(z.ist[nuo])) { g.append(S('rect', { x: x(nuo), y: y + 1, width: Math.max(1, x(t) - x(nuo) - 1.5), height: 15, rx: 2.5, fill: LYG[lygis(z.ist[nuo])][0] })); nuo = t; }
      for (const d of b.darbai.filter(q => q.i === i)) d.tipas === 'padeti' ? g.append(S('rect', { x: x(d.nuo) + 0.5, y: y + 3.5, width: Math.max(5, x(d.iki) - x(d.nuo) - 2.5), height: 10, rx: 5, fill: '#1f5e50', stroke: '#fff', 'stroke-width': 1.5 })) : g.append(S('circle', { cx: x(d.nuo + 0.5), cy: y + 8.5, r: 4, fill: '#fff', stroke: '#1d2b2b', 'stroke-width': 1.6 }));
      const rodyti = () => { const D = b.darbai.filter(q => q.i === i).map(d => `${d.nuo} min. ${d.tipas === 'padeti' ? 'suteikta pagalba' : 'apžiūrėtas'}`); info.replaceChildren(h('b', vardai[i] + ' '), `${z.z}. ${D.length ? D.join(', ') : 'Medikas prie jo nebuvo priėjęs'}${z.mireT > 0 ? `. Mirė ${z.mireT} min.` : z.mireT === 0 ? '. Padėti nebuvo galima nuo pradžių.' : '. Išgyveno.'}`); };
      for (const v of ['click', 'focus', 'pointerenter']) g.addEventListener(v, rodyti); svg.append(g);
    });
    lauk.replaceChildren(svg);
  };
  const mygt = geriausia ? h('div.eile', { role: 'group', 'aria-label': 'Kurią eigą rodyti' }, ...[['Tavo eiga', mano], ['Viena geriausių eigų', geriausia]].map(([t, q], i) => h('button.mygt', { type: 'button', 'aria-pressed': i === 0, onclick: e => { b = q; for (const m of mygt.children) m.setAttribute('aria-pressed', m === e.currentTarget); piesti(); info.textContent = 'Paspausk eilutę, kad pamatytum, kas vyko.'; } }, t))) : null;
  const leg = h('div.legenda', LYG.slice().reverse().map(([c, t]) => h('span', h('i', { style: { background: c } }), t)), h('span', h('i.t', { style: { background: '#fff', border: '1.6px solid #1d2b2b' } }), 'apžiūra'), h('span', h('i', { style: { background: '#1f5e50', borderRadius: '5px' } }), 'pagalba'));
  requestAnimationFrame(piesti); let W0 = 0; new ResizeObserver(() => { if (Math.abs(lauk.clientWidth - W0) > 3) { W0 = lauk.clientWidth; piesti(); } }).observe(lauk);
  return h('div', { style: { display: 'grid', gap: '8px' } }, mygt, lauk, leg, info);
}
