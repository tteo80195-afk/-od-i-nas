// Puslapio valdymas: pradžia, vaikščiojimas, sąrašas ir demo langai (#demo/pavadinimas).
import { kalba, perjungti, t } from './kalba.js';
import { h, pakeisti } from './ui.js';
import { parduotuves, baigti, rastiDemo } from './katalogas.js';
import { TIESA } from './tiesa.js';

window.__paleista = true;
const kalbosMygt = () => { const m = h('button.mygt.kalba', { onclick: perjungti, lang: kalba === 'en' ? 'lt' : 'en', 'aria-label': kalba === 'en' ? 'Rodyti lietuviškai' : 'Switch to English' }, kalba === 'en' ? 'LT' : 'EN'); m.translate = false; return m; };
const programa = document.getElementById('programa'), vieta = document.getElementById('centras');
let centras = null, uzdarytiDemo = null, eile = 0, iejo = false;
const lietimas = matchMedia('(pointer: coarse)').matches;

const pradzia = h('section.pradzia', h('div',
  h('h1', 'Žodžiūno prekybos centras'),
  h('p', 'Pasivaikščiok po parduotuves ir išbandyk, kas stovi ant pakylų. Viskas čia – ankstyvos demonstracijos.'),
  h('div.eile', h('button.mygt.pagr', { onclick: () => ieiti() }, 'Įeiti'), h('button.mygt', { onclick: () => { location.hash = 'sarasas'; } }, 'Rodyti sąrašą'), kalbosMygt())));

const uzuomina = h('p.uzuomina', { hidden: true }, lietimas ? 'Bakstelėk, kur eiti. Braukdamas žvalgaisi.' : 'Spustelėk, kur eiti, arba naudok rodykles. Tempdamas pele žvalgaisi.');
const kvietimas = h('button.mygt.pagr.kvietimas', { hidden: true });
const i = h('i'), svirtis = h('div.svirtis', { 'aria-hidden': 'true' }, i);
const vaiksciojimas = h('div', { hidden: true }, uzuomina, h('div.virsus', kalbosMygt(), h('button.mygt', { onclick: () => { location.hash = 'sarasas'; } }, 'Sąrašas')), svirtis, kvietimas);
const langas = h('div');
programa.append(pradzia, vaiksciojimas, langas);

let svId = null;
const svJudesys = e => { if (svId !== e.pointerId || !centras) return; const r = svirtis.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const n = Math.max(1, Math.hypot(x, y)); x /= n; y /= n; centras.svirtis.x = Math.abs(x) > 0.15 ? x : 0; centras.svirtis.y = Math.abs(y) > 0.15 ? y : 0; i.style.transform = `translate(${x * 32}px,${y * 32}px)`; };
const svPabaiga = () => { svId = null; if (centras) centras.svirtis.x = centras.svirtis.y = 0; i.style.transform = ''; };
svirtis.addEventListener('pointerdown', e => { svId = e.pointerId; svirtis.setPointerCapture(svId); svJudesys(e); });
svirtis.addEventListener('pointermove', svJudesys);
svirtis.addEventListener('pointerup', svPabaiga); svirtis.addEventListener('pointercancel', svPabaiga);

function ieiti() {
  if (!centras) { location.hash = 'sarasas'; return; }
  iejo = true; pradzia.hidden = true; vaiksciojimas.hidden = false; uzuomina.hidden = false;
  centras.pradeti(); setTimeout(() => { uzuomina.hidden = true; }, 9000);
}
function arti(demo) {
  kvietimas.hidden = !demo; if (!demo) return;
  uzuomina.hidden = true;
  const yra = baigti.has(demo.id);
  kvietimas.disabled = !yra; kvietimas.textContent = yra ? `Išbandyti: ${demo.vardas}` : `${demo.vardas} – ruošiama`;
  kvietimas.onclick = () => atidaryti(demo.id);
}
const atidaryti = id => { location.hash = 'demo/' + id; };

function rodytiSarasa() {
  const uzd = h('button.mygt', { onclick: () => { location.hash = ''; } }, 'Uždaryti');
  pakeisti(langas, h('div.sarasas', { role: 'dialog', 'aria-label': 'Visų demo sąrašas' }, h('div',
    h('header', h('h1', 'Parduotuvės'), h('div.eile', kalbosMygt(), uzd)),
    parduotuves.map((p, k) => h('section',
      h('div', h('h2', p.vardas), h('p', p.apie), centras && h('button.mygt.tekst', { style: { marginLeft: '-8px', color: 'var(--zalia)' }, onclick: () => { location.hash = ''; setTimeout(() => { if (!iejo) ieiti(); centras.iParduotuve(k); }, 60); } }, 'Nueiti ten')),
      h('ul', p.demo.map(d => h('li', h('button', { onclick: () => atidaryti(d.id), disabled: !baigti.has(d.id) }, h('img', { src: `vaizdai/${d.id}.webp`, alt: '', loading: 'lazy', width: 96, height: 72 }), h('b', d.vardas), h('span', d.apie + (baigti.has(d.id) ? '' : ' Ruošiama.')))))))))));
  uzd.focus();
}

function rodytiTiesa(d) {
  const T = TIESA[d.id], sar = (v, e, k) => h('section', { className: k }, h('h3', v), h('ul', e.map(x => h('li', x)))), dl = h('dialog.tiesa', { 'aria-label': 'Kas čia tikra, o kas sugalvota', onclose: () => dl.remove(), onclick: e => { if (e.target === dl) dl.close(); } }, h('div', h('h2', 'Kas čia tikra, o kas sugalvota'), sar('Tikra', T.tikra, 'taip'), sar('Sugalvota arba nepatikrinta', T.sugalvota, 'ne'), h('button.mygt.pagr', { type: 'button', onclick: () => dl.close() }, 'Uždaryti')));
  dl.addEventListener('keydown', e => { if (e.key === 'Escape') e.stopPropagation(); }); langas.append(dl); dl.showModal();
}

async function rodytiDemo(d) {
  const mano = ++eile;
  const turinys = h('div.demo-turinys', h('p.kraunama', 'Kraunama…'));
  const atgal = h('button.mygt.tekst', { 'aria-label': 'Atgal į parduotuvę', onclick: () => { location.hash = iejo || !centras ? '' : 'sarasas'; } }, '← Atgal');
  const antr = h('h1', { tabIndex: -1 }, d.vardas);
  pakeisti(langas, h('div.demo', h('header', atgal, antr, kalbosMygt()), h('p', { className: 'ispejimas' + (d.ispejimas ? '' : ' ramus'), role: 'note' }, d.ispejimas && h('span', d.ispejimas), h('button.nuor', { type: 'button', onclick: () => rodytiTiesa(d) }, 'Kas tikra, o kas sugalvota?')), turinys));
  antr.focus({ preventScroll: true });
  try {
    const modulis = await import(`../demo/${d.id}/demo.js`);
    if (mano !== eile) return;
    turinys.replaceChildren();
    uzdarytiDemo = modulis.default(turinys) || null;
  } catch (e) {
    console.error(e);
    if (mano === eile) pakeisti(turinys, h('p.kraunama', yra3d() ? 'Demo nepavyko atidaryti. Patikrink ryšį ir pabandyk dar kartą.' : 'Šiam demo reikia 3D vaizdo, o ši naršyklė jo nerodo. Pabandyk kitą naršyklę ar įrenginį.'), h('p', { style: { padding: '0 20px' } }, h('button.mygt', { onclick: marsrutas }, 'Bandyti dar kartą')));
  }
}

function marsrutas() {
  eile++;
  try { uzdarytiDemo?.(); } catch (e) { console.error(e); }
  uzdarytiDemo = null; langas.replaceChildren();
  const kelias = decodeURIComponent(location.hash.slice(1));
  const d = kelias.startsWith('demo/') && baigti.has(kelias.slice(5)) ? rastiDemo(kelias.slice(5)) : null;
  const uzdengta = !!d || kelias === 'sarasas';
  centras?.veikti(iejo && !uzdengta); centras?.pauze(uzdengta);
  pradzia.hidden = iejo || uzdengta; vaiksciojimas.hidden = !iejo || uzdengta;
  document.title = (d ? t(d.vardas) + ' – ' : '') + t('Žodžiūno prekybos centras');
  if (d) { if (iejo) centras?.prieDemo(d.id); rodytiDemo(d); }
  else if (uzdengta) rodytiSarasa();
}
addEventListener('hashchange', marsrutas);
addEventListener('keydown', e => { if (e.key === 'Escape' && location.hash.length > 1) location.hash = ''; });
marsrutas();

import('./centras.js').then(m => m.sukurtiCentra(vieta, { arti, atidaryti })).then(c => {
  centras = c; window.__centras = c;
  const uzd = langas.childElementCount > 0; c.pauze(uzd); c.veikti(false);
}).catch(e => {
  console.error(e);
  pradzia.querySelector('p').textContent = 'Ši naršyklė nerodo 3D vaizdo, todėl iš sąrašo atsidarys tik tie demo, kuriems 3D nereikia.';
  pradzia.querySelector('.pagr').remove();
});

function yra3d() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } }
