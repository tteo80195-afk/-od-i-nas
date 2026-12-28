// Spausdinami lapai (A4): parodomi lange, spausdinami arba atsisiunčiami. Turinys – atskiras HTML dokumentas, todėl kalba parenkama pačiame lape.
import { h, pasirinkimas, issaugotiFaila, perziura } from './ui.js';
import { kalba } from './kalba.js';
const STILIUS = `@page{size:A4;margin:12mm 13mm}*{box-sizing:border-box}.lapas{font:10pt/1.36 Commissioner,"Segoe UI",Arial,"Liberation Sans",sans-serif;color:#1d2b2b;background:#fff}body{margin:0}
@media screen{.lapas{padding:18px;min-width:620px;max-width:820px;margin:auto}}h1{font-size:17pt;line-height:1.15;margin:0 0 5pt;font-weight:680}h2{font-size:11.5pt;margin:11pt 0 4pt;font-weight:660;break-after:avoid}p{margin:0 0 5pt}
table{border-collapse:collapse;width:100%;table-layout:fixed}th,td{border:.7pt solid #8fa19b;padding:4pt 5pt;text-align:left;vertical-align:top}th{background:#eef3f1;font-weight:640;font-size:9pt}thead{display:table-header-group}tr{break-inside:avoid}
.sp{border:1pt solid #b7791f;background:#fdf3e2;padding:5pt 7pt;margin:0 0 7pt}.k{width:11pt;height:11pt;border:.9pt solid #1d2b2b;display:inline-block}.c{text-align:center}.maz{font-size:8.6pt;color:#4c5b58}.svarbu td{background:#fdf3e2}.lin{border-bottom:.7pt solid #4c5b58;display:inline-block;min-width:120pt;height:13pt}.eil{display:flex;flex-wrap:wrap;gap:7pt 18pt;margin-top:6pt}
*{-webkit-print-color-adjust:exact;print-color-adjust:exact}`;
export const dokumentas = (k, pavadinimas, kunas) => `<!doctype html><html lang="${k}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${pavadinimas}</title><style>${STILIUS}</style><body><div class="lapas">${kunas}</div></body></html>`;

// lapas: { lt: { failas, pavadinimas, kunas }, en: {…} }
export function rodytiLapa(vieta, pavadinimas, lapas) {
  // Lapas rodomas pačiame puslapyje, bet su atskirais stiliais; rėmelis kuriamas tik spausdinant
  let k = kalba; const lng = h('div', { tabIndex: 0, role: 'document', 'aria-label': pavadinimas, style: { height: 'min(54vh,900px)', overflow: 'auto', border: '1px solid var(--linija)', borderRadius: '10px', background: '#fff' } }), sh = lng.appendChild(h('div')).attachShadow({ mode: 'open' });
  const html = () => dokumentas(k, lapas[k].pavadinimas, lapas[k].kunas), rodyti = () => { sh.innerHTML = `<style>${STILIUS}</style><div class="lapas" lang="${k}">${lapas[k].kunas}</div>`; lng.scrollTo(0, 0); };
  const spausdinti = () => { const fr = h('iframe', { title: pavadinimas, style: { position: 'fixed', right: 0, bottom: 0, width: '1px', height: '1px', border: 0, opacity: 0 }, onload: () => { const w = fr.contentWindow; w.addEventListener('afterprint', () => fr.remove()); w.focus(); w.print(); } }); fr.srcdoc = html(); dl.append(fr); };
  const dl = h('dialog.tiesa.brez', { 'aria-label': pavadinimas, onclose: () => dl.remove(), onclick: e => { if (e.target === dl) dl.close(); }, onkeydown: e => { if (e.key === 'Escape') e.stopPropagation(); } }, h('div', { style: { display: 'grid', gap: '12px' } },
    h('div.eile', { style: { justifyContent: 'space-between' } }, h('h2', pavadinimas), h('button.mygt', { type: 'button', onclick: () => dl.close() }, 'Uždaryti')),
    pasirinkimas([['lt', 'Lietuviškai'], ['en', 'Angliškai']], k, v => { k = v; rodyti(); }, 'Lapo kalba'), lng,
    // Privačioje peržiūroje spausdinti iš puslapio neleidžiama, todėl ten lapas pirma atsisiunčiamas
    perziura && h('p.pilka.maz', 'Atsisiųsk lapą, atidaryk jį naršyklėje ir spausdink iš ten.'),
    h('div.eile', !perziura && h('button.mygt.pagr', { type: 'button', onclick: spausdinti }, 'Spausdinti'), h(perziura ? 'button.mygt.pagr' : 'button.mygt', { type: 'button', onclick: () => issaugotiFaila(lapas[k].failas, html(), 'text/html;charset=utf-8') }, 'Atsisiųsti lapą'))));
  vieta.append(dl); rodyti(); dl.showModal(); return dl;
}
