import { VIETA } from './kalba.js';
// Mažas pagalbininkas DOM elementams kurti: h('button.mygt', {onclick}, 'Tekstas')
export function h(zyma, savybes, ...vaikai) {
  const [vardas, ...klases] = zyma.split('.');
  const el = document.createElement(vardas || 'div');
  if (klases.length) el.className = klases.join(' ');
  if (savybes && (savybes instanceof Node || typeof savybes !== 'object' || Array.isArray(savybes))) { vaikai.unshift(savybes); savybes = null; }
  for (const [k, v] of Object.entries(savybes || {})) {
    if (v == null) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k in el && !k.startsWith('aria')) el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...vaikai.flat(9).filter(v => v != null && v !== false));
  return el;
}
export const pakeisti = (el, ...vaikai) => el.replaceChildren(...vaikai.flat(9).filter(v => v != null && v !== false));

// Slankiklis su pavadinimu ir reikšme
export function slankiklis(pavadinimas, { min, max, step = 1, value, rodyti = v => v, onchange }) {
  const isv = h('output', rodyti(value));
  const ivestis = h('input', { type: 'range', min, max, step, oninput: () => { isv.textContent = rodyti(+ivestis.value); onchange(+ivestis.value); } });
  ivestis.value = value;
  const el = h('label.laukas', h('span', pavadinimas, isv), ivestis);
  el.nustatyti = v => { ivestis.value = v; isv.textContent = rodyti(+ivestis.value); };
  return el;
}
// Vieno pasirinkimo mygtukų grupė
export function pasirinkimas(variantai, pradinis, onchange, etikete) {
  const mygt = variantai.map(([id, tekstas]) => h('button.mygt', { type: 'button', 'aria-pressed': id === pradinis, onclick: () => { el.nustatyti(id); onchange(id); } }, tekstas));
  const el = h('div.eile', { role: 'group', 'aria-label': etikete }, mygt);
  el.nustatyti = id => variantai.forEach(([v], i) => mygt[i].setAttribute('aria-pressed', v === id));
  return el;
}
export const skaicius = (n, d = 0) => n.toLocaleString(VIETA, { minimumFractionDigits: d, maximumFractionDigits: d });
export const eurai = n => skaicius(n, 0) + ' €';
export const maziauJudesio = matchMedia('(prefers-reduced-motion: reduce)').matches;
