import { VIETA, kalba } from './kalba.js';
// Daiktavardžio galūnė pagal skaičių: 1 siena, 2 sienos, 10 sienų, 21 siena. Angliškai skiriamas tik vienetas, todėl ten imama pirma arba antra forma
export function zodis(n, vienas, keli, daug) {
  const a = Math.abs(Math.trunc(n)); if (kalba === 'en') return a === 1 ? vienas : keli;
  return a % 10 === 0 || a % 100 > 10 && a % 100 < 20 ? daug : a % 10 === 1 ? vienas : keli;
}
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
  const ivestis = h('input', { type: 'range', 'aria-label': pavadinimas, min, max, step, oninput: () => { isv.textContent = rodyti(+ivestis.value); onchange(+ivestis.value); } });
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

// Failo išsaugojimas. Privačioje claude.ai peržiūroje įprastas atsisiuntimas uždraustas, ten naudojamas jos langas;
// jis nepriima .ifc plėtinio, todėl toks failas supakuojamas į .zip.
export const perziura = window.claude?.use?.('downloads').catch(() => null);
export async function issaugotiFaila(vardas, turinys, type) {
  vardas = vardas.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); // failo varde be nosinių ir kitų ženklų: dalis naršyklių tokį vardą pakeičia į „download“
  let data = new Blob([turinys], { type }); const d = perziura && await Promise.race([perziura, new Promise(r => setTimeout(r, 3000, null))]);
  if (d) {
    if (/\.ifc$/i.test(vardas)) { data = await zip(vardas, data); vardas = vardas.replace(/\.ifc$/i, '.zip'); }
    try { await d.save({ filename: vardas, data }); } catch (e) { console.warn('Failas neišsaugotas:', e?.code ?? e); } return;
  }
  const u = URL.createObjectURL(data); h('a', { href: u, download: vardas }).click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
}
export async function zip(vardas, blob) {
  const zali = new Uint8Array(await blob.arrayBuffer()), sp = new Uint8Array(await new Response(blob.stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()), v = new TextEncoder().encode(vardas);
  const L = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n; }); let crc = -1; for (const b of zali) crc = L[(crc ^ b) & 255] ^ crc >>> 8;
  const dalis = n => new DataView(new ArrayBuffer(n)), bendra = (b, p) => { [[0, 20], [2, 0x800], [4, 8], [6, 0], [8, 33]].forEach(([o, x]) => b.setUint16(p + o, x, true)); b.setUint32(p + 10, crc ^ -1, true); b.setUint32(p + 14, sp.length, true); b.setUint32(p + 18, zali.length, true); b.setUint16(p + 22, v.length, true); };
  const a = dalis(30), c = dalis(46), e = dalis(22); a.setUint32(0, 0x04034b50, true); bendra(a, 4); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); bendra(c, 6);
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, 1, true); e.setUint16(10, 1, true); e.setUint32(12, 46 + v.length, true); e.setUint32(16, 30 + v.length + sp.length, true);
  return new Blob([a, v, sp, c, v, e], { type: 'application/zip' });
}
