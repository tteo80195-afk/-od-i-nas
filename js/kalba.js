// Kalba: visas kodas rašomas lietuviškai, o anglų kalba uždedama ant viršaus pagal žodyną (js/zodynas-en.js).
// Puslapio tekstus verčia stebėtojas, drobės ir atsisiunčiamų failų tekstus – t().
const PARAM = new URLSearchParams(location.search).get('lang');
const skaityti = () => { try { return localStorage.getItem('zpc-kalba'); } catch { return null; } };
export const kalba = ['lt', 'en'].includes(PARAM) ? PARAM : skaityti() === 'en' ? 'en' : 'lt';
if (['lt', 'en'].includes(PARAM)) { try { localStorage.setItem('zpc-kalba', kalba); } catch { /* neišsaugoma – ne bėda */ } }
export const VIETA = kalba === 'en' ? 'en-GB' : 'lt-LT';
export const truksta = new Set(); // neišversti tekstai (naudojama tikrinant)

const bendri = new Map(), skyriai = new Map(), sablonai = new Map();
const saugus = s => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
function ideti(eilutes) {
  let sk = '';
  for (const e of eilutes.split('\n')) {
    if (e.startsWith('## ')) { sk = e.slice(3).trim(); continue; }
    const i = e.indexOf(' => '); if (i < 0) continue; const lt = e.slice(0, i), en = e.slice(i + 4);
    if (!skyriai.has(sk)) { skyriai.set(sk, new Map()); sablonai.set(sk, []); }
    if (lt.includes('{}')) sablonai.get(sk).push([new RegExp('^' + saugus(lt).split('{}').join('(.*?)') + '$', 's'), en, lt.replace(/\{\}/g, '').length]); else skyriai.get(sk).set(lt.trim(), en.trim());
  }
  for (const s of sablonai.values()) s.sort((a, b) => b[2] - a[2]);
}
const dabar = () => location.hash.startsWith('#demo/') ? location.hash.slice(6) : '';
const RAIDES = /\p{L}{2}/u, atmintis = new Map();
const didz = s => s[0].toUpperCase() + s.slice(1), maz = s => s[0].toLowerCase() + s.slice(1);
const DYDIS = /^[-–+]?[\d\s., ]*\s?(mm|cm|m|m²|m³|kg|g|km|px|px\/s|s|MB|%|€|EUR|AM|PM)$/u, SU_DYDZIU = /^(.*\D)\s+([-–+]?[\d., ]*\d\s?(?:mm|cm|m|m²|m³|kg|g|px|s|€|%)?)$/u;
function rasti(s, sk) {
  for (const k of sk ? [sk, ''] : ['']) { const z = skyriai.get(k), v = z?.get(s); if (v != null) return v; const d = z?.get(didz(s)); if (d != null) return maz(d); const m = z?.get(maz(s)); if (m != null) return didz(m); }
}
function pagalSablona(s, sk, gylis) {
  for (const k of sk ? [sk, ''] : ['']) for (const [re, en] of sablonai.get(k) || []) { const m = re.exec(s); if (!m) continue; let i = 0; return en.replace(/\{(\d?)\}/g, (_, n) => versti(m[n ? +n : ++i], sk, gylis + 1)); }
}
// Bando iš eilės: visą tekstą, šabloną, be galinio ženklo, be laiko pradžioje, be dydžio gale, sakiniais ir išvardijimais
function bandyti(v, sk, gylis) {
  if (!RAIDES.test(v) || DYDIS.test(v)) return v;
  let r = rasti(v, sk) ?? (gylis < 5 ? pagalSablona(v, sk, gylis) : undefined); if (r != null || gylis > 6) return r;
  const g = v.match(/[.!?:;,·…]$/)?.[0]; if (g && (r = bandyti(v.slice(0, -1), sk, gylis + 1)) != null && !/[.!?…]$/.test(r)) return r + g; else if (g && r != null) return r;
  let m = v.match(/^([\d:]+\s+)(.+)$/s); if (m && (r = bandyti(m[2], sk, gylis + 1)) != null) return m[1] + r;
  for (const skl of [/(?<=[.!?:])\s+/, /(?<=[;,·])\s+/]) { const d = v.split(skl); if (d.length < 2) continue; const vv = d.map(x => bandyti(x, sk, gylis + 1)); if (vv.every(x => x != null)) return vv.join(' '); }
  m = v.match(SU_DYDZIU); if (m && (r = bandyti(m[1], sk, gylis + 1)) != null) return r + ' ' + m[2];
}
function versti(s, sk, gylis = 0) {
  if (!s || !RAIDES.test(s)) return s;
  const pr = s.match(/^\s*/)[0], ga = s.match(/\s*$/)[0], v = s.trim(), r = bandyti(v, sk, gylis);
  if (r == null) { truksta.add((sk ? sk + ' | ' : '') + v); return s; }
  return pr + r + ga;
}
export function t(s) {
  if (kalba === 'lt' || typeof s !== 'string') return s;
  const sk = dabar(), r = sk + '|' + s; let v = atmintis.get(r);
  if (v === undefined) { if (atmintis.size > 6000) atmintis.clear(); atmintis.set(r, v = versti(s, sk)); }
  return v;
}

const ATR = ['aria-label', 'title', 'placeholder', 'alt', 'aria-valuetext'], jau = new WeakMap();
function tekstas(n) { if (n.parentNode?.parentNode === document.head) return; if (jau.get(n) === n.data) return; const v = t(n.data); if (v !== n.data) n.data = v; jau.set(n, v); }
function atributas(e, a) { const v = e.getAttribute(a); if (v == null) return; let m = jau.get(e); if (!m) jau.set(e, m = {}); if (m[a] === v) return; const n = t(v); m[a] = n; if (n !== v) e.setAttribute(a, n); }
function visas(n) {
  if (n.nodeType === 3) return tekstas(n); if (n.nodeType !== 1 || n.localName === 'script' || n.localName === 'style' || n.localName === 'noscript' || n.localName === 'title' && n.parentNode === document.head || n.translate === false) return;
  for (const a of ATR) if (n.hasAttribute(a)) atributas(n, a);
  for (const v of n.childNodes) visas(v);
}
export function perjungti() { try { localStorage.setItem('zpc-kalba', kalba === 'en' ? 'lt' : 'en'); } catch { /* */ } const u = new URL(location.href); if (u.searchParams.has('lang') || !skaityti()) u.searchParams.set('lang', kalba === 'en' ? 'lt' : 'en'); u.href === location.href ? location.reload() : (history.replaceState(null, '', u), location.reload()); }

if (kalba === 'en') {
  document.documentElement.lang = 'en'; ideti((await import('./zodynas-en.js')).default);
  visas(document.body);
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'childList') m.addedNodes.forEach(visas); else if (m.type === 'characterData') tekstas(m.target); else atributas(m.target, m.attributeName); } }).observe(document.documentElement, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ATR });
}
