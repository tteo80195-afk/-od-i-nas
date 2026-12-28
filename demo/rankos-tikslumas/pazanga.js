// Pažanga per laiką: vieno mokinio kodo, tų pačių nustatymų ir tos pačios rankos bandymai pagal dienas arba savaites.
import { t as versk } from '../../js/kalba.js';
import { h, zodis, pakeisti, pasirinkimas, skaicius, issaugotiFaila } from '../../js/ui.js';
import { grupuoti, diena, savaite, pokytis, nuokrypis, rinkinys, sutvarkytiKoda, sulietiBandymus } from './skaiciai.js';

const PILKA = '#53645f', TINKL = '#dfe5e2', FON = '#f8faf9';
export const KUO = { mouse: 'pele', touch: 'pirštu', pen: 'rašikliu', '': 'senesni bandymai' };
export const DAUGIAUSIA = 3000;
const band = n => zodis(n, 'bandymas', 'bandymai', 'bandymų');

// Mokinio kodo laukelis ir jau naudoti kodai
export const kodoZyma = k => { const e = h('span', k); e.translate = false; return e; }; // kodas neverčiamas
const kodai = (kodas, kartai, keisti) => { const visi = [...new Set(kartai.map(k => k.kodas || ''))].slice(0, 12); return visi.some(k => k !== kodas) && h('div.eile', { role: 'group', 'aria-label': 'Anksčiau naudoti kodai' }, visi.map(k => h('button.mygt', { type: 'button', 'aria-pressed': k === kodas, style: { minHeight: '40px', padding: '4px 12px' }, onclick: () => keisti(k) }, k ? kodoZyma(k) : 'Be kodo'))); };
export function kodoLaukas(kodas, kartai, keisti, suKodais = true) {
  const iv = h('input', { type: 'text', value: kodas, autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, placeholder: 'A1', style: { width: '120px' }, oninput: () => { const s = sutvarkytiKoda(iv.value); if (s !== iv.value) iv.value = s; }, onchange: () => keisti(sutvarkytiKoda(iv.value)) });
  return h('div', { style: { display: 'grid', gap: '8px' } }, h('label.laukas', h('span', 'Mokinio kodas'), iv), h('p.pilka.maz', 'Raidė ir skaičius, pavyzdžiui A1. Vardo nerašyk. Galima ir be kodo.'), suKodais && kodai(kodas, kartai, keisti));
}

export function pazangosKreive(S, G, spalva, kaip) {
  const w = 360, a = 208, k = 32, y0 = a - 42, mn = G[0].x, mx = G.at(-1).x, X = x => mx === mn ? (k + w - 10) / 2 : k + 12 + (w - k - 32) * (x - mn) / (mx - mn), Y = v => y0 - (y0 - 10) * v / 100, tx = (x, y, s, an = 'middle', sp = PILKA) => S('text', { x, y, 'text-anchor': an, 'font-size': 12, fill: sp }, s);
  const el = [0, 25, 50, 75, 100].flatMap(v => [S('line', { x1: k, x2: w - 8, y1: Y(v), y2: Y(v), stroke: TINKL }), tx(k - 6, Y(v) + 4, String(v), 'end')]);
  G.forEach(g => g.b.forEach(b => el.push(S('circle', { cx: X(g.x), cy: Y(b), r: 3, fill: '#8fa19b', 'fill-opacity': 0.55 }))));
  if (G.length > 1) el.push(S('path', { d: G.map((g, i) => (i ? 'L' : 'M') + X(g.x).toFixed(1) + ' ' + Y(g.vid).toFixed(1)).join(''), fill: 'none', stroke: spalva, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
  G.forEach(g => el.push(S('circle', { cx: X(g.x), cy: Y(g.vid), r: 4.5, fill: spalva, stroke: FON, 'stroke-width': 2 }), S('path', { d: `M${X(g.x) - 5} ${Y(g.ger)}h10`, stroke: '#1d2b2b', 'stroke-width': 2, 'stroke-linecap': 'round' })));
  let pask = -99; for (const g of G) { const x = X(g.x); if (x - pask < 20) continue; pask = x; el.push(tx(x, y0 + 17, String(g.n))); } // kiek bandymų – po kiekvienu tašku, kur telpa
  el.push(tx(k - 6, y0 + 17, 'n', 'end')); if (G.length > 1) el.push(tx(k, a - 4, G[0].r, 'start'), tx(w - 8, a - 4, G.at(-1).r, 'end')); else el.push(tx(X(mn), a - 4, G[0].r));
  const vert = S('line', { y1: 10, y2: y0, stroke: '#1d2b2b', visibility: 'hidden' }), isv = h('output.maz', { style: { minHeight: '21px', fontVariantNumeric: 'tabular-nums' } }); el.unshift(vert); let i = G.length - 1;
  const rod = n => { i = Math.max(0, Math.min(G.length - 1, n)); const g = G[i]; vert.setAttribute('visibility', 'visible'); vert.setAttribute('x1', X(g.x)); vert.setAttribute('x2', X(g.x)); pakeisti(isv, h('b', skaicius(g.vid, 0)), ' ', h('span', 'vidurkis'), ', ', h('b', String(g.ger)), ' ', h('span', 'geriausias'), ', ', h('b', String(g.n)), ' ', h('span', band(g.n)), `, ${g.r}`); }, slepti = () => { vert.setAttribute('visibility', 'hidden'); isv.textContent = ''; };
  const svg = S('svg', { viewBox: `0 0 ${w} ${a}`, style: 'width:100%;display:block;touch-action:pan-y', role: 'img', tabindex: 0, 'aria-label': 'Balas pagal laiką. Rodyklėmis pereik per dienas, visi skaičiai yra lentelėje.' }, ...el);
  svg.addEventListener('pointermove', e => { const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * w; rod(G.reduce((g, q, n) => Math.abs(X(q.x) - x) < Math.abs(X(G[g].x) - x) ? n : g, 0)); }); svg.addEventListener('pointerleave', slepti); svg.addEventListener('focus', () => rod(i)); svg.addEventListener('blur', slepti);
  svg.addEventListener('keydown', e => { const z = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (z) { e.preventDefault(); rod(i + z); } });
  return h('div', h('p.legenda', h('span', h('i.t', { style: { background: spalva } }), kaip === 'd' ? 'dienos vidurkis' : 'savaitės vidurkis'), h('span', h('i', { style: { background: '#1d2b2b', height: '2px' } }), 'geriausias'), h('span', h('i.t', { style: { background: '#8fa19b', width: '7px', height: '7px' } }), 'kiekvienas bandymas'), h('span', 'n – bandymų skaičius')), svg, isv);
}

export function pokycioTekstas(B) {
  const p = pokytis(B); if (p.kryptis === undefined) return [p.n < 10 ? h('p.pran', `Išvadai dar per mažai bandymų: ${p.n} iš 10.`) : h('p.pran', 'Visi bandymai daryti tą pačią dieną. Pokytį parodys tik kelios dienos.')];
  const a = skaicius(p.nuo, 0), b = skaicius(p.iki, 0), r = skaicius(p.riba, 0);
  return [h('p.pran', p.kryptis ? p.kryptis > 0 ? `Vidurkis pakilo nuo ${a} iki ${b}. Tai daugiau už įprastą svyravimą (±${r}).` : `Vidurkis nukrito nuo ${a} iki ${b}. Tai daugiau už įprastą svyravimą (±${r}).` : `Pradžioje vidurkis ${a}, dabar ${b}. Skirtumas telpa į įprastą svyravimą (±${r}), todėl pokyčio dar nematyti.`),
    h('p.pilka.maz', `Palyginta: pirmi ir paskutiniai bandymai, po ${p.k}. Dalis pokyčio gali būti ir tai, kad ranka priprato prie paties pratimo.`)];
}

// D: { S, kartai(), rasyti(naujas), kodas(), keistiKoda(), pratimas, forma, plotis, ranka, vardai: {PRATIMAI, FORMOS, dydis}, zinomi, atgal }
export function pazangosLangas(D, skyd) {
  let kaip = 'd', rinkinioR = null, ranka = D.ranka, zinute = '';
  const { S, vardai } = D, vardas = k => h('span', h('span', vardai.PRATIMAI[k.pratimas][0]), k.forma ? [', ', h('span', vardai.FORMOS[k.forma][0].toLowerCase())] : '', ', ', h('span', vardai.dydis(k).toLowerCase()), ', ', h('span', KUO[k.kuo || '']));
  function rodyti() {
    let tikrai = false; const keisti = k => { D.keistiKoda(k); zinute = ''; rodyti(); };
    const kodas = D.kodas(), mano = D.kartai().filter(k => (k.kodas || '') === kodas), R = new Map(); for (const k of mano) { const r = rinkinys(k); if (!R.has(r)) R.set(r, { k, n: 0 }); R.get(r).n++; }
    if (!R.has(rinkinioR)) { rinkinioR = [...R].find(([, q]) => q.k.pratimas === D.pratimas)?.[0] ?? [...R.keys()][0] ?? null; const pirm = mano.find(k => rinkinys(k) === rinkinioR); if (pirm && !mano.some(k => rinkinys(k) === rinkinioR && k.ranka === ranka)) ranka = pirm.ranka; }
    const rink = mano.filter(k => rinkinys(k) === rinkinioR), B = rink.filter(k => k.ranka === ranka), visosG = B.length ? grupuoti(B, kaip === 'd' ? diena : savaite) : [], G = visosG.slice(-40), b = B.map(k => k.balas), sv = skaicius(nuokrypis(b), 0), laukai = B.map(k => k.lauk).filter(Boolean);
    const tekstas = q => `${versk(vardai.PRATIMAI[q.k.pratimas][0])}${q.k.forma ? ', ' + versk(vardai.FORMOS[q.k.forma][0]).toLowerCase() : ''}, ${versk(vardai.dydis(q.k)).toLowerCase()}, ${versk(KUO[q.k.kuo || ''])} (${q.n})`;
    const sar = h('select', { 'aria-label': 'Pratimas ir nustatymai', onchange: () => { rinkinioR = sar.value; const q = mano.filter(k => rinkinys(k) === rinkinioR); if (!q.some(k => k.ranka === ranka)) ranka = q[0].ranka; rodyti(); } }, [...R].map(([r, q]) => { const o = h('option', { value: r }, tekstas(q)); o.translate = false; return o; })); if (rinkinioR) sar.value = rinkinioR;
    const failas = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => { const f = failas.files[0]; failas.value = ''; if (!f) return; const r = f.size < 5e6 ? sulietiBandymus(D.kartai(), await f.text(), D.zinomi, DAUGIAUSIA) : null; if (r) { D.rasyti(r.kartai); zinute = [`Įkelta naujų bandymų: ${r.prideta}.`, r.buvo && `Jau buvo: ${r.buvo}.`, r.netiko && `Netinkamų įrašų praleista: ${r.netiko}.`, r.netilpo && `Seniausių bandymų netilpo: ${r.netilpo}.`].filter(Boolean); } else zinute = ['Tai ne šio demo atsarginis failas. Nieko nepakeista.']; rodyti(); } });
    pakeisti(skyd, h('button.mygt', { style: { alignSelf: 'start' }, onclick: D.atgal }, 'Atgal į pratimą'), h('h2', 'Pažanga'), zinute && h('div.pran', { role: 'status' }, zinute.map(z => h('p', z))),
      kodai(kodas, D.kartai(), keisti), h('details', h('summary', 'Mokinio kodas', kodas && [': ', kodoZyma(kodas)]), kodoLaukas(kodas, D.kartai(), keisti, false)),
      !mano.length ? h('p.pran', 'Su šiuo kodu bandymų dar nėra.') : [
        h('label.laukas', h('span', 'Pratimas ir nustatymai'), sar),
        h('div.eile', pasirinkimas([['d', 'Dešinė'], ['k', 'Kairė']], ranka, v => { ranka = v; rodyti(); }, 'Ranka'), pasirinkimas([['d', 'Dienos'], ['s', 'Savaitės']], kaip, v => { kaip = v; rodyti(); }, 'Laikotarpis')),
        !B.length ? h('p.pran', 'Šia ranka su šiais nustatymais dar nebandyta.') : [
          h('div.rodikliai', [[skaicius(b.reduce((x, y) => x + y) / b.length, 0), 'vidutinis balas'], [String(Math.max(...b)), 'geriausias'], [String(b.length), band(b.length)], b.length > 1 && ['±' + sv, 'balų sklaida']].filter(Boolean).map(([x, y]) => h('div', h('b', x), h('span', y)))),
          pokycioTekstas(B), pazangosKreive(S, G, vardai.RANKOS[ranka][1], kaip), visosG.length > G.length && h('p.pilka.maz', kaip === 'd' ? 'Rodoma 40 paskutinių dienų, kai bandyta.' : 'Rodoma 40 paskutinių savaičių, kai bandyta.'),
          laukai.length > 1 && Math.max(...laukai) > Math.min(...laukai) * 1.15 && h('p.pilka.maz', 'Dalis bandymų daryta kito dydžio lauke, todėl jie ne visai palyginami.'), !B[0].kuo && h('p.pilka.maz', 'Šie bandymai matuoti ankstesne versija, todėl su naujais nemaišomi.'),
          h('details', h('summary', 'Lentelė'), h('table', h('tr', h('th', kaip === 'd' ? 'Diena' : 'Savaitė nuo'), h('th.sk', 'Vidurkis'), h('th.sk', 'Geriausias'), h('th.sk', 'Sklaida'), h('th.sk', 'n')), [...G].reverse().map(g => h('tr', h('td', g.r), h('td.sk', skaicius(g.vid, 1)), h('td.sk', String(g.ger)), h('td.sk', g.n > 1 ? '±' + skaicius(g.svyr, 1) : '–'), h('td.sk', String(g.n))))))],
      ],
      h('div', h('h3', { style: { marginBottom: '8px' } }, 'Failai'), h('div.eile', mano.length > 0 && h('button.mygt', { onclick: () => D.csv(mano, kodas) }, 'Atsisiųsti CSV'), D.kartai().length > 0 && h('button.mygt', { onclick: () => issaugotiFaila(versk('rankos-bandymai') + '.json', JSON.stringify({ programa: 'rankos-tikslumas', versija: 1, kartai: D.kartai() }), 'application/json') }, 'Išsaugoti atsarginį failą'), h('button.mygt', { onclick: () => failas.click() }, 'Įkelti atsarginį failą'), failas)),
      h('p.pilka.maz', 'CSV faile – šio kodo bandymai, atsarginiame faile – visi. Tas pats bandymas du kartus neįrašomas. Viskas lieka šiame įrenginyje.'),
      mano.length > 0 && h('button.mygt.tekst', { style: { alignSelf: 'start' }, onclick: e => { if (!tikrai) { tikrai = true; e.target.textContent = `Tikrai ištrinti šio kodo bandymus (${mano.length})?`; return; } D.rasyti(D.kartai().filter(k => (k.kodas || '') !== kodas)); zinute = ''; rodyti(); } }, 'Ištrinti šio kodo bandymus'));
  }
  rodyti(); skyd.scrollTop = 0;
}
