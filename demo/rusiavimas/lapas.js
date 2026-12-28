// Spausdinamas ataskaitos lapas instruktoriui, lietuviškai ir angliškai. Angliški žodžiai imami iš to paties žodyno.
import { SPALVOS } from './taisykles.js';
import { KAM, VEIKSMAS, juostos, legenda, eilutes, prarasta, nuostoliai, lemtingi } from './ataskaita.js';

function kunas(b, an, { k, sit, kada }, L) {
  const N = (s, ...v) => { let i = 0; return L(s).replace(/\{\}/g, () => v[i++]); }, T = (st, e, pl) => `<table><colgroup>${pl.map(p => `<col style="width:${p}%">`).join('')}</colgroup><thead><tr>${st.map(s => `<th>${L(s)}</th>`).join('')}</tr></thead><tbody>${e.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`, nr = i => N('Nr. {}', i + 1), min = v => N('{} min.', v), lem = lemtingi(b, an);
  return `<h1>${L('Rūšiavimo ataskaita')}</h1><p class="sp"><b>${L('Demonstracija, mediko nepatikrinta, nesimokykite iš jos gelbėti.')}</b> ${L('Būklės, minutės ir spalvų ribos sugalvotos. Tai ne oficiali rūšiavimo tvarka.')}</p>
<p>${L('Mokinio kodas')}: <b>${k || '–'}</b> &nbsp; ${L('Situacija')}: <b>${sit + 1}</b> &nbsp; ${L('Medikų')}: <b>${b.n}</b> &nbsp; ${L('Data')}: <b>${new Date(kada).toLocaleDateString('lt-LT')}</b></p>
<p>${L('Išgyveno')}: <b>${N('{} iš 12', an.gyvi)}</b> &nbsp; ${L('Galėjo išgyventi')}: <b>${an.g.gyvi}</b> &nbsp; ${L('Spalvos pagal demo taisykles')}: <b>${N('{} iš 12', b.zm.filter(z => z.spalvaTinka).length)}</b> &nbsp; ${L('Prarasta')}: <b>${min(an.prarasta)}</b></p>
<h2>${L('Kur dingo laikas')}</h2>${juostos(b, an, 680, L)}<p class="maz">${legenda.map(([c, v]) => `<span style="display:inline-block;width:9pt;height:7pt;background:${c}"></span> ${L(v)}`).join(' &nbsp; ')} &nbsp; ✕ ${L('mirė')}. ${L('Aukštas stulpelis – pagalba, žemas – apžiūra.')}</p>
${an.prarasta ? T(['Kam skirtas laikas', 'Sužeistieji', 'Minutės'], nuostoliai(an).map(([a, x]) => [L(KAM[a][0]), x.kas.map(i => i + 1).join(', ') || '–', x.min]), [50, 34, 16]) : `<p>${L('Kol buvo skubių, visas laikas skirtas jiems.')}</p>`}
<h2>${L('Kada pradėta pagalba skubiems')}</h2>${T(['Sužeistasis', 'Mokinys', 'Geriausia eiga'], an.skubus.map(s => [`<b>${nr(s.i)}</b> ${L(b.zm[s.i].z)}`, s.tu == null ? `${L('nespėta')}, ${N('mirė {} min.', s.iki)}` : min(s.tu), s.ger == null ? '–' : min(s.ger)]), [54, 26, 20])}
<p class="maz" style="margin-top:4pt">${L('Geriausia eiga iš anksto žino, kam skubu. Mokinys tai sužino tik apžiūrėjęs, todėl dalis šio laiko neišvengiama.')}</p>
${lem.length ? `<h2>${L('Sprendimai, po kurių galėjo išgyventi mažiau')}</h2><p>${lem.map(d => `${min(d.nuo)} ${d.tipas === 'baigta' ? L('Baigta per anksti') : `${d.i == null ? '' : nr(d.i) + ' '}${L(VEIKSMAS[d.tipas]).toLowerCase()}`}: <b>${d.pries} → ${d.po}</b>`).join('<br>')}</p>` : ''}
<h2>${L('Sprendimai iš eilės')}</h2>${T(['Min.', ...(b.n > 1 ? ['Medikas'] : []), 'Sprendimas', 'Ką pamatė', 'Spalva', 'Dar galėjo'], eilutes(b, an).map(d => d.mire ? [d.nuo, ...(b.n > 1 ? [''] : []), `<b>${nr(d.i)} ${L('mirė')}</b>`, '', '', ''] : [d.nuo, ...(b.n > 1 ? [d.m + 1] : []), `${d.i == null ? '' : nr(d.i) + ' '}${L(VEIKSMAS[d.tipas]).toLowerCase()}${prarasta(d, an) ? ' *' : ''}`, d.pozymiai ? d.pozymiai.map(([a, v]) => `${L(a)}: ${L(v)}`).join('; ') : '', d.zyma ? L(SPALVOS[d.zyma.s][0]) + (d.zyma.s === d.zyma.turi ? '' : ` (${L(SPALVOS[d.zyma.turi][0]).toLowerCase()})`) : '', d.pries > d.po ? `<b>${d.pries} → ${d.po}</b>` : d.po]), b.n > 1 ? [8, 10, 24, 33, 14, 11] : [8, 26, 39, 16, 11])}
<p class="maz" style="margin-top:4pt">${L('* Skubūs tuo metu dar laukė. Skliaustuose – spalva pagal demo taisykles, jei pažymėta kitaip. „Dar galėjo“ – kiek žmonių po to dar galėjo išgyventi.')}</p>
<h2>${L('Instruktoriaus pastabos')}</h2><table><tr><td style="height:70pt"></td></tr></table>`;
}
export async function ataskaitosLapas(b, an, k) {
  const { default: zodynas } = await import('../../js/zodynas-en.js'), D = new Map(); let sk = '';
  for (const e of zodynas.split('\n')) { if (e.startsWith('## ')) sk = e.slice(3).trim(); else if (sk === 'rusiavimas' || !sk) { const i = e.indexOf(' => '); if (i > 0 && !(D.has(e.slice(0, i)) && !sk)) D.set(e.slice(0, i), e.slice(i + 4)); } }
  // Kas neišversta, lieka lietuviškai – tikrinama su „truksta“
  const truksta = new Set(), L = s => { let v = D.get(s); if (v == null && /\d/.test(s)) { const sk = s.match(/\d+/g); v = D.get(s.replace(/\d+/g, '{}'))?.replace(/\{\}/g, () => sk.shift()); } if (v == null) truksta.add(s); return v ?? s; }, f = k.k ? '-' + k.k : '';
  return { lt: { failas: `rusiavimo-ataskaita${f}.html`, pavadinimas: 'Rūšiavimo ataskaita', kunas: kunas(b, an, k, s => s) }, en: { failas: `triage-report${f}.html`, pavadinimas: L('Rūšiavimo ataskaita'), kunas: kunas(b, an, k, L) }, truksta };
}
