// Spausdinamus lapus išsaugo kaip PDF aplanke dokumentai/. Paleidimas (reikia Playwright): node irankiai/lapai-pdf.mjs
import { createRequire } from 'node:module'; import { mkdirSync, readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), A = new URL('..', import.meta.url).pathname;
const { klausimaiMedikui: K } = await import('../demo/mediko-treniruoklis/lapas.js'), { bandymoLapas: L } = await import('../demo/ifc-skaitytuvas/lapas.js');
const sriftas = ['latin-ext', 'latin'].map((x, i) => `@font-face{font-family:Commissioner;font-weight:100 900;src:url(data:font/woff2;base64,${readFileSync(`${A}lib/sriftai/commissioner-${x}-wght-normal.woff2`).toString('base64')});unicode-range:${i ? 'U+0000-00FF,U+2000-206F,U+20AC' : 'U+0100-02BA'}}`).join('');
globalThis.document ??= { documentElement: {} }; const stilius = readFileSync(A + 'js/lapas.js', 'utf8').match(/const STILIUS = `([^`]+)`/)[1];
mkdirSync(A + 'dokumentai', { recursive: true }); const b = await chromium.launch();
for (const lapas of [K, L]) for (const k of ['lt', 'en']) {
  const { failas, pavadinimas, kunas } = lapas[k], p = await b.newPage(); await p.setContent(`<!doctype html><html lang="${k}"><meta charset="utf-8"><title>${pavadinimas}</title><style>${sriftas}${stilius}</style><body><div class="lapas">${kunas}</div></body></html>`); await p.evaluate(() => document.fonts.ready);
  const f = `${A}dokumentai/${failas.replace('.html', '.pdf')}`; await p.pdf({ path: f, preferCSSPageSize: true, printBackground: true, displayHeaderFooter: lapas === K, headerTemplate: '<span></span>', footerTemplate: '<div style="font:7pt Arial;width:100%;text-align:center;color:#4c5b58"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' }); console.log(f.slice(A.length));
}
await b.close();
