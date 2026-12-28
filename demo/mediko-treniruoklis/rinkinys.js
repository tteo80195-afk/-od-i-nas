// Instruktoriaus langas „Vertinimo rinkinys“: mediko atsakymai iš lapo perkeliami čia be programuotojo. Klausimų eilė ir numeriai tokie patys kaip lape.
import { h, pakeisti, pasirinkimas, issaugotiFaila } from '../../js/ui.js';
import { kalba } from '../../js/kalba.js';
import { KLAUSIMAI, VISI_KL, KL_NR, SKAICIAI, PARINKTYS, pradinis, kopija, kodas, nedera, tinkaSkaicius, bentViena, pavadinti, tekstukas, reiksme, skirtumai } from './ribos.js';
import { klausimas, SKYRIAI, vardasKalba } from './lapas.js';
import { rinkinys, nustatyti, isiminti, visiRinkiniai, rinkinioFailas, skaitytiRinkini } from './saugykla.js';
import { zalias, rinkinioZyme } from './ataskaita.js';

// Kuo rinkinys skiriasi nuo pradinio: ta pati lentelė ataskaitoje ir čia
export const skirtumuLentele = R => { const s = skirtumai(R); return s.length ? h('table', h('tr', h('th', 'Kas pakeista'), h('th.sk', 'Dabar'), h('th.sk', 'Buvo')), s.map(([v, d, b]) => h('tr', h('td', v), h('td.sk', h('b', String(d))), h('td.sk', String(b))))) : h('p.pilka.maz', 'Viskas kaip pradiniame rinkinyje.'); };

export function rinkinioLangas({ rodyti, atgal, atgalTekstas, spausdinti }) {
  const P = pradinis(), atidaryti = new Set(['taisykles']); let R = kopija(rinkinys());
  function piesti(zinute = '') {
    R = kopija(rinkinys()); const virsus = h('div', { style: { display: 'grid', gap: '6px' } }), vardas = h('input', { type: 'text', value: vardasKalba(R.vardas, kalba), maxLength: 40, onchange: () => { const v = tekstukas(vardas.value, 40).trim(); if (v && v !== vardasKalba(R.vardas, kalba)) R.vardas = v; saugoti(); vardas.value = vardasKalba(R.vardas, kalba); } });
    const kas = h('input', { type: 'text', value: R.kas, maxLength: 80, placeholder: 'Kursų medikas M1, sausio 5 d.', oninput: () => { R.kas = tekstukas(kas.value, 80); nustatyti(R); } });
    const eil = [], pranesti = h('p.pran', { role: 'status', hidden: !zinute }, zinute);
    const antraste = () => { const ats = Object.keys(R.ats).length, viso = VISI_KL.length, k = skirtumai(R).length; pakeisti(virsus, h('p', h('span', 'Rinkinio kodas:'), ' ', zalias('b', kodas(R), { style: { fontSize: '20px', letterSpacing: '.06em' } })), h('p.pilka.maz', 'Vienodas kodas reiškia vienodas taisykles ir ribas. Palygink jį visose planšetėse.'), h('p.maz', `Atsakyta klausimų: ${ats} iš ${viso}. Pakeista reikšmių: ${k}.`)); };
    const saugoti = () => { pavadinti(R); if (document.activeElement !== vardas) vardas.value = vardasKalba(R.vardas, kalba); nustatyti(R); antraste(); eil.forEach(f => f()); };
    const klausimoEil = q => {
      const nr = KL_NR.get(q.id), pav = h('span', { style: { flex: 1, minWidth: 0 } }), zyme = h('span.zyme'), apras = h('div'), klaida = h('p.maz.klaidele', { role: 'alert', hidden: true });
      const atnaujinti = () => {
        const [a, b] = klausimas(kalba, q.id, R), isj = q.t != null && R.isj.includes(q.t), keista = (q.s ?? []).some(k => R.sk[k] !== P.sk[k]) || (q.p ?? []).some(k => R.par[k] !== P.par[k]) || q.t != null && isj !== P.isj.includes(q.t);
        pakeisti(pav, zalias('span', `${nr}. ${a}`)); pakeisti(apras, zalias('p', b, { className: 'maz' })); const at = R.ats[q.id];
        pakeisti(zyme, [isj && 'nevertinama', keista && 'pakeista', at, !at && R.past[q.id] && 'pastaba'].filter(Boolean).slice(0, 2).map(x => h('i', { className: x === 'netinka' ? 'ne' : x === 'tinka' ? 'taip' : '' }, x)));
      };
      const skaicius = k => {
        const [, a, b, v] = SKAICIAI[k], sek = k !== 'sukti', min = h('span.pilka.maz', { style: { minWidth: '34px' } }), rodytiMin = () => { min.textContent = sek ? R.sk[k] >= 60 ? `s = ${reiksme(k, R.sk[k])}` : 's' : ''; };
        let pask = ''; const blogai = t => { pask = t; klaida.textContent = t; klaida.hidden = !t; iv.setAttribute('aria-invalid', !!t); };
        const iv = h('input', { type: 'number', min: a, max: b, step: sek ? 1 : 0.5, value: R.sk[k], inputMode: sek ? 'numeric' : 'decimal', oninput: () => { const n = iv.value === '' ? NaN : +iv.value; if (!tinkaSkaicius(k, n)) return blogai(sek ? `Tinka sveikas skaičius nuo ${a} iki ${b}.` : `Tinka skaičius nuo ${a} iki ${b}, galima ir pusė.`); const nd = nedera({ ...R.sk, [k]: n }); if (nd) return blogai(nd[1]); blogai(''); R.sk[k] = n; rodytiMin(); saugoti(); }, onchange: () => { if (iv.getAttribute('aria-invalid') === 'true') { iv.value = R.sk[k]; iv.setAttribute('aria-invalid', false); klaida.replaceChildren(h('span', pask), ' ', h('span', 'Palikta ankstesnė reikšmė.')); } } });
        eil.push(rodytiMin); return h('label.skc', h('span', v), h('span', iv, min));
      };
      const varnele = (v, yra, keisti) => { const c = h('input', { type: 'checkbox', onchange: () => { if (keisti(c.checked) === false) { c.checked = !c.checked; klaida.textContent = 'Bent viena taisyklė turi likti.'; klaida.hidden = false; return; } klaida.hidden = true; saugoti(); } }); c.checked = yra; return h('label.vrn', c, h('span', v)); };
      const past = h('textarea', { rows: 2, maxLength: 300, value: R.past[q.id] ?? '', oninput: () => { const v = tekstukas(past.value, 300).trim(); if (v) R.past[q.id] = v; else delete R.past[q.id]; nustatyti(R); atnaujinti(); } });
      eil.push(atnaujinti); const d = h('details.atask.kl', h('summary', pav, zyme)); let yra = false;
      // Laukai sukuriami tik atidarius klausimą
      d.addEventListener('toggle', () => { if (yra || !d.open) return; yra = true; d.append(h('div.klv', apras, q.t != null && varnele('Vertinti šią taisyklę', !R.isj.includes(q.t), v => { const isj = v ? R.isj.filter(i => i !== q.t) : [...R.isj, q.t].sort((x, y) => x - y); if (!bentViena(isj)) return false; R.isj = isj; }), (q.s ?? []).map(skaicius), (q.p ?? []).map(k => varnele(PARINKTYS[k][1], R.par[k], v => { R.par[k] = v; })), klaida,
        pasirinkimas([['', 'Neatsakyta'], ['tinka', 'Tinka'], ['netinka', 'Netinka']], R.ats[q.id] ?? '', v => { if (v) R.ats[q.id] = v; else delete R.ats[q.id]; saugoti(); }, 'Mediko atsakymas'), h('label.laukas', h('span', 'Pastaba'), past))); eil.forEach(f => f()); }); return d;
    };
    const skyriai = KLAUSIMAI.map(([sk, kl]) => { const d = h('details', { open: atidaryti.has(sk), ontoggle: () => { d.open ? atidaryti.add(sk) : atidaryti.delete(sk); } }, h('summary', zalias('span', SKYRIAI[kalba][sk])), h('div', { style: { display: 'grid', gap: '8px' } }, kl.map(klausimoEil))); return d; });
    const pakeistiKitu = (N, z) => { isiminti(rinkinys()); nustatyti(kopija(N)); piesti(z); };
    const failas = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => { const f = failas.files[0]; if (!f) return; const r = f.size < 3e5 ? skaitytiRinkini(await f.text()) : null; if (!r) { pranesti.replaceChildren(h('span', 'Tai ne vertinimo rinkinio failas:'), ' ', zalias('span', f.name)); pranesti.hidden = false; failas.value = ''; return; } pakeistiKitu(r.R, [h('span', 'Rinkinys įkeltas.'), r.blogi > 0 && [' ', h('span', `Netiko reikšmių: ${r.blogi}. Vietoj jų palikti pradiniai skaičiai.`)]]); } });
    const visi = [...visiRinkiniai()], sel = visi.length > 1 && h('select', { onchange: () => { const N = visi.find(q => q[0] === sel.value)?.[1]; if (N) pakeistiKitu(N, h('span', 'Rinkinys pakeistas.')); } }, visi.map(([k, x]) => zalias('option', `${vardasKalba(x.vardas, kalba)} ${k}`, { value: k, selected: k === kodas(R) })));
    rodyti(h('div.eile', h('button.mygt', { type: 'button', onclick: atgal }, atgalTekstas)), h('h2', 'Vertinimo rinkinys'),
      h('p', 'Čia perkelk mediko atsakymus iš lapo „Klausimai medikui“. Numeriai sutampa.'),
      h('p.pran.ispeja', 'Net pakeitus rinkinį programa lieka mediko nepatikrinta, todėl įspėjimas viršuje nedingsta.'), pranesti,
      h('label.laukas', h('span', 'Rinkinio pavadinimas'), vardas), h('label.laukas', h('span', 'Kas ir kada atsakė'), kas), h('p.pilka.maz', { style: { marginTop: '-10px' } }, 'Rašyk pareigas arba kodą, ne vardą.'), virsus,
      h('div.eile', h('button.mygt', { type: 'button', onclick: () => issaugotiFaila(`rinkinys-${kodas(R)}.json`, rinkinioFailas(R), 'application/json') }, 'Išsaugoti rinkinio failą'), h('button.mygt', { type: 'button', onclick: () => failas.click() }, 'Įkelti rinkinį'), h('button.mygt', { type: 'button', onclick: spausdinti }, 'Klausimai medikui (lapas)'), failas),
      sel && h('label.laukas', h('span', 'Naudojamas rinkinys'), sel), ...skyriai,
      h('div.eile', h('button.mygt', { type: 'button', onclick: () => pakeistiKitu(pradinis(), h('span', 'Grąžintas pradinis rinkinys. Ankstesnis liko sąraše „Naudojamas rinkinys“.')) }, 'Grąžinti pradinį rinkinį')),
      h('p.pilka.maz', 'Anksčiau atlikti bandymai lieka įvertinti pagal savo rinkinį. Rinkiniai saugomi tik šiame įrenginyje.'));
    antraste(); eil.forEach(f => f());
  }
  piesti();
}
