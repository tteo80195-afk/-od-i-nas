// Savaitės lapas (A4, lietuviškai ir angliškai): pirkiniai pagal skyrius ir valgiaraštis prie šaldytuvo durų
import { RUSYS } from './receptai.js';
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
// Angliški pavadinimai imami iš to paties žodyno kaip ir puslapis; paties įrašyti pavadinimai lieka, kaip parašyti
async function zodynas() {
  const m = new Map(); let sk = ''; for (const e of (await import('../../js/zodynas-en.js')).default.split('\n')) { if (e.startsWith('## ')) { sk = e.slice(3).trim(); continue; } const i = e.indexOf(' => '); if (sk === 'saldytuvas' && i > 0) m.set(e.slice(0, i), e.slice(i + 4)); }
  return s => m.get(s) ?? s;
}
const Z = { pav: ['Pirkiniai ir savaitės valgiaraštis', 'Shopping list and weekly menu'], zm: ['Valgytojų: {}. {} – {}', 'People eating: {}. {} – {}'], pirk: ['Nusipirkti', 'To buy'], nieko: ['Nieko pirkti nereikia.', 'Nothing to buy.'], prek: ['Produktas', 'Product'], kiek: ['Kiekis', 'Amount'], nuo: ['Prireiks', 'Needed'], sp: ['Pasitikrink spintelėje', 'Check the cupboard for'], valg: ['Valgiaraštis', 'Menu'], pietus: ['Pietūs', 'Lunch'], vakar: ['Vakarienė', 'Dinner'], isp: ['Kiekiai apytiksliai. Prieš gamindamas pažiūrėk, ar produktas nesugedo.', 'Amounts are approximate. Check that the food has not spoiled before cooking.'] };
export async function savaitesLapas(d) {
  const en = await zodynas(), L = i => {
    const z = (k, ...v) => { let j = 0; return Z[k][i].replace(/\{\}/g, () => v[j++]); }, v = s => esc(i ? en(s) : s), pat = p => p.su ? `${esc(p.vardas)} ${v(p.su)}` : v(p.pav), vt = i ? 'en-GB' : 'lt-LT', diena = n => { const x = new Date(); x.setDate(x.getDate() + n); return x; }, sav = n => { const s = diena(n).toLocaleDateString(vt, { weekday: 'long' }); return s[0].toUpperCase() + s.slice(1); }, data = n => diena(n).toLocaleDateString(vt, { month: 'long', day: 'numeric' }), kg = g => g >= 1000 ? (g / 1000).toLocaleString(vt, { minimumFractionDigits: 1, maximumFractionDigits: 2 }) + ' kg' : g + ' g', k = '<span class="k"></span>';
    const eil = Object.keys(RUSYS).flatMap(r => { const p = d.prekes.filter(x => x.r === r); return p.length ? [`<tr><th colspan="4">${v(RUSYS[r])}</th></tr>`, ...p.map(x => `<tr><td class="c">${k}</td><td>${x.savas ? esc(x.pav) : v(x.pav)}</td><td>${kg(x.g)}</td><td>${sav(x.nuo)}</td></tr>`)] : []; });
    return { failas: i ? 'shopping-and-menu.html' : 'pirkiniai-ir-valgiarastis.html', pavadinimas: Z.pav[i], kunas: `<style>.lapas td,.lapas th{padding:2.2pt 5pt}</style><h1>${z('pav')}</h1><p class="maz">${z('zm', d.zm, data(0), data(6))}</p><h2>${z('pirk')}</h2>${eil.length ? `<table><colgroup><col style="width:7%"><col><col style="width:18%"><col style="width:27%"></colgroup><tr><th></th><th>${z('prek')}</th><th>${z('kiek')}</th><th>${z('nuo')}</th></tr>${eil.join('')}</table>` : `<p>${z('nieko')}</p>`}
<h2>${z('sp')}</h2><div class="eil" style="margin-top:2pt">${d.spintele.map(s => `<span>${k}&nbsp; ${v(s)}</span>`).join('')}</div>
<h2>${z('valg')}</h2><table><colgroup><col style="width:19%"><col><col></colgroup><tr><th></th><th>${z('pietus')}</th><th>${z('vakar')}</th></tr>${Array.from({ length: 7 }, (_, n) => `<tr><th>${sav(n)}</th><td>${pat(d.planas[n * 2])}</td><td>${pat(d.planas[n * 2 + 1])}</td></tr>`).join('')}</table><p class="maz" style="margin-top:7pt">${z('isp')}</p>` };
  };
  return { lt: L(0), en: L(1) };
}
