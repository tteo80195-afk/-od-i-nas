// Sąmata iš pastato modelio: kiekiai iš IFC, kainos pavyzdinės ir keičiamos.
import * as THREE from 'three';
import { h, pakeisti, pasirinkimas, slankiklis, skaicius, eurai } from '../../js/ui.js';
import { sukurtiPerziura, med, kunas } from '../../js/scena.js';
import { atidaryti, gautiPavyzdi, pritaikyti, pradiniaiPar, bendra } from '../../js/ifc/modelis.js';
import { pastatoVaizdas } from '../../js/ifc/vaizdas.js';

// Pavyzdinės kainos be PVM: medžiaga ir darbas už vienetą
const LYGIAI = { paprastas: ['Paprastas', 0.85], vidutinis: ['Vidutinis', 1], geresnis: ['Geresnis', 1.3] };
const DARBAI = [
  { id: 'fasadas', gr: 'Fasadas', vardas: 'Fasado apšiltinimas ir apdaila', vnt: 'm²', med: 48, darb: 42, k: q => q.fasadasNeto, spalva: 0xe0a54a, el: e => e.rusis === 'siena' && e.isorine },
  { id: 'langai', gr: 'Fasadas', vardas: 'Langai su montavimu', vnt: 'm²', med: 210, darb: 55, k: q => q.langai.pl, spalva: 0x3f87a6, el: e => e.rusis === 'langas' },
  { id: 'durys', gr: 'Fasadas', vardas: 'Lauko durys', vnt: 'vnt.', med: 780, darb: 160, k: q => q.durys.n, spalva: 0x7d4f35, el: e => e.rusis === 'durys' && e.isorine },
  { id: 'stogas', gr: 'Stogas', vardas: 'Stogo danga', vnt: 'm²', med: 39, darb: 31, k: q => q.stogas, spalva: 0x9b5a45, el: e => e.rusis === 'stogas' },
  { id: 'vidaus', gr: 'Vidus', vardas: 'Vidinių sienų dažymas iš abiejų pusių', vnt: 'm²', med: 4, darb: 9, k: q => q.vidSienos * 2, spalva: 0x7f9b88, el: e => e.rusis === 'siena' && !e.isorine },
  { id: 'vidurys', gr: 'Vidus', vardas: 'Vidaus durys', vnt: 'vnt.', med: 190, darb: 70, k: q => q.vidDurys.n, spalva: 0x9c7a5b, el: e => e.rusis === 'durys' && !e.isorine },
  { id: 'grindys', gr: 'Vidus', vardas: 'Grindų danga', vnt: 'm²', med: 26, darb: 16, k: q => q.grindys, spalva: 0xb58b5c, el: e => e.rusis === 'perdanga' },
];

export default function (vieta) {
  const scena = h('div.scena'), skyd = h('div.skyd'); vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [12, 8, 16], taikinys: [0, 2.5, 0], fonas: 0xe6e9e4, max: 400, min: 1 }); P.camera.far = 1500; P.saule.shadow.mapSize.set(2048, 2048);
  const pagr = kunas(new THREE.CircleGeometry(1, 64), med(0xd2d5c9), [0, -0.03, 0], [-Math.PI / 2, 0, 0]); pagr.castShadow = false; P.scene.add(pagr);
  const vaizdas = pastatoVaizdas(P.scene); let M, rez, gyvas = true, lygis = 'vidutinis', rezervas = 10, pvm = true, akt = null;
  const imti = new Set(DARBAI.map(d => d.id)), kainos = Object.fromEntries(DARBAI.map(d => [d.id, null])), turinys = h('div', { style: { display: 'contents' } });
  const busena = h('p.pran', { role: 'status' }, 'Skaitomas pastatas…'); skyd.append(busena, turinys);
  const kaina = d => kainos[d.id] ?? Math.round((d.med + d.darb) * LYGIAI[lygis][1]);
  const eil = () => DARBAI.map(d => { const k = d.k(rez.kiekiai); return { d, kiek: k, kaina: kaina(d), suma: k * kaina(d) }; }).filter(e => e.kiek > 0.01);

  async function krauti(paz) {
    busena.hidden = false; busena.className = 'pran'; busena.textContent = 'Skaitomas pastatas…';
    try { const naujas = await paz; if (!gyvas) return; M = naujas; if (bendra.model !== M) { bendra.model = M; bendra.par = pradiniaiPar(); } busena.hidden = true; }
    catch (e) { console.warn(e); if (gyvas) { busena.className = 'pran blogai'; busena.textContent = 'Pastato atidaryti nepavyko. ' + e.message; } return; }
    rez = pritaikyti(M, bendra.par);
    // Grindys: viršutinis perdangų plotas be pastogės (virš jos kambarių nėra)
    const perd = M.el.filter(e => e.rusis === 'perdanga'), virs = Math.max(...M.sienos.filter(s => !s.isorine).map(s => s.v0), ...M.isor.filter(s => s.angos.length).map(s => s.v0), 0);
    const visos = perd.map(e => ({ e, y: e.rib.max.y })), kamb = visos.filter(p => p.y <= virs + 0.6); rez.kiekiai.grindys = visos.length ? rez.kiekiai.perdangos * kamb.length / visos.length : 0; M.grindys = new Set(kamb.map(p => p.e));
    const d = M.nam.getSize(new THREE.Vector3()), r = Math.max(d.x, d.y, d.z), k = P.camera.aspect < 1.15 ? 1.7 : 1.25; pagr.scale.setScalar(r * 2.2); P.seseliuPlotas(r * 1.3); P.saule.position.set(r * 0.7, r * 1.6, r * 1.1); P.saule.shadow.normalBias = r * 0.007; P.camera.position.set(r * 0.72 * k, r * 0.6 * k, r * 0.98 * k); P.valdymas.target.set(0, d.y * 0.32, 0); P.valdymas.maxDistance = r * 6;
    piesti(); rodyti();
  }
  function piesti() { // aktyvus darbas nuspalvinamas pastate
    vaizdas.piesti(M, rez, 'visas'); const d = DARBAI.find(q => q.id === akt); if (!d) return;
    for (const [e, tin] of vaizdas.tinklai) for (const t of tin) { if (d.el(e) && (akt !== 'grindys' || M.grindys.has(e))) t.material.color.set(d.spalva); else Object.assign(t.material, { transparent: true, opacity: 0.12, depthWrite: false }), t.castShadow = false; }
    vaizdas.g.children.forEach(t => { if (t.userData.sluoksnis) t.visible = akt === 'fasadas'; });
  }
  const sumos = h('div'), lent = h('div');
  function skaiciuoti() {
    const e = eil(), s = e.filter(x => imti.has(x.d.id)).reduce((a, x) => a + x.suma, 0), rz = s * rezervas / 100, mok = pvm ? (s + rz) * 0.21 : 0;
    pakeisti(sumos, h('div.rodikliai', h('div', h('b', { style: { fontSize: '34px' } }, eurai(s + rz + mok)), h('span', `pavyzdinė suma ${pvm ? 'su PVM' : 'be PVM'}`))),
      h('p.pilka.maz', { style: { marginTop: '6px' } }, `Darbai ${eurai(s)}, rezervas ${eurai(rz)}${pvm ? `, PVM ${eurai(mok)}` : ''}.`));
    e.forEach(x => { const el = lent.querySelector(`[data-suma="${x.d.id}"]`); if (el) el.textContent = eurai(imti.has(x.d.id) ? x.suma : 0); });
  }
  function lentele() {
    const did = Math.max(...eil().map(x => x.suma));
    pakeisti(lent, ['Fasadas', 'Stogas', 'Vidus'].map(g => { const e = eil().filter(x => x.d.gr === g); return e.length ? h('section', { style: { marginBottom: '14px' } }, h('h3', g), e.map(x => {
      const inp = h('input', { type: 'number', min: 0, max: 99999, step: 1, value: x.kaina, 'aria-label': `${x.d.vardas}: kaina už ${x.d.vnt}`, style: { width: '92px', minHeight: '40px' }, oninput: () => { kainos[x.d.id] = Math.max(0, +inp.value || 0); skaiciuoti(); } });
      const ch = h('input', { type: 'checkbox', checked: imti.has(x.d.id), 'aria-label': 'Įtraukti: ' + x.d.vardas, onchange: () => { imti[ch.checked ? 'add' : 'delete'](x.d.id); skaiciuoti(); } });
      return h('div', { style: { display: 'grid', gridTemplateColumns: '24px 1fr auto', gap: '4px 10px', padding: '10px 0', borderBottom: '1px solid var(--linija)', alignItems: 'center' } }, ch,
        h('button', { 'aria-pressed': akt === x.d.id, title: 'Parodyti pastate', style: { background: akt === x.d.id ? 'var(--zalsva)' : 'none', border: 0, borderRadius: '6px', textAlign: 'left', padding: '6px', margin: '0 -6px', cursor: 'pointer', fontWeight: 560 }, onclick: () => { akt = akt === x.d.id ? null : x.d.id; piesti(); lentele(); } }, x.d.vardas), h('b.sk', { 'data-suma': x.d.id }, eurai(x.suma)),
        h('span'), h('span.eile.maz.pilka', { style: { gap: '6px' } }, `${skaicius(x.kiek, x.d.vnt === 'vnt.' ? 0 : 1)} ${x.d.vnt} ×`, inp, '€'), h('i', { style: { display: 'block', width: '64px', height: '8px', background: 'var(--linija)', borderRadius: '4px', overflow: 'hidden' } }, h('i', { style: { display: 'block', height: '100%', width: Math.max(3, x.suma / did * 100) + '%', background: '#' + x.d.spalva.toString(16).padStart(6, '0') } })));
    })) : null; }));
    skaiciuoti();
  }
  function rodyti() {
    const failas = h('input', { type: 'file', accept: '.ifc', hidden: true, onchange: () => { const f = failas.files[0]; if (f) krauti(f.arrayBuffer().then(b => atidaryti(new Uint8Array(b), f.name))); failas.value = ''; } });
    const pv = h('input', { type: 'checkbox', checked: pvm, onchange: () => { pvm = pv.checked; skaiciuoti(); } }), pak = bendra.par.ilgis || bendra.par.plotis || bendra.par.aukstis || bendra.par.sluoksnis || bendra.par.angos.size;
    pakeisti(turinys, h('div', h('h2', M.vardas), h('p.pilka.maz', pak ? 'Naudojami tavo IFC skaitytuve pakeisti matmenys.' : 'Kiekiai suskaičiuoti iš pastato failo.')), sumos,
      h('div', h('h3', { style: { marginBottom: '8px' } }, 'Kainų lygis'), pasirinkimas(Object.entries(LYGIAI).map(([k, v]) => [k, v[0]]), lygis, v => { lygis = v; for (const k in kainos) kainos[k] = null; lentele(); }, 'Kainų lygis')),
      lent, slankiklis('Rezervas netikėtumams', { min: 0, max: 25, value: rezervas, rodyti: v => v + ' %', onchange: v => { rezervas = v; skaiciuoti(); } }), h('label.zyma', pv, 'Pridėti 21 % PVM'),
      h('div.eile', h('button.mygt.pagr', { onclick: csv }, 'Atsisiųsti sąmatą (CSV)'), h('button.mygt', { onclick: () => failas.click() }, 'Įkelti kitą IFC'), failas),
      h('p.pilka.maz', 'Visos kainos išgalvotos kaip pavyzdys. Įrašyk savo – suma persiskaičiuos.'));
    lentele();
  }
  function csv() {
    const n = x => String(x.toFixed(2)).replace('.', ','), e = eil().filter(x => imti.has(x.d.id)), s = e.reduce((a, x) => a + x.suma, 0), rz = s * rezervas / 100, mok = pvm ? (s + rz) * 0.21 : 0;
    const t = ['PAVYZDINĖ SĄMATA – kainos pavyzdinės, ne pasiūlymas', '', 'Darbas;Vnt.;Kiekis;Kaina EUR;Suma EUR', ...e.map(x => [x.d.vardas, x.d.vnt, n(x.kiek), n(x.kaina), n(x.suma)].join(';')), `Rezervas ${rezervas} %;;;;${n(rz)}`, pvm && `PVM 21 %;;;;${n(mok)}`, `Iš viso;;;;${n(s + rz + mok)}`].filter(x => x !== false).join('\r\n');
    const u = URL.createObjectURL(new Blob(['\ufeff' + t], { type: 'text/csv;charset=utf-8' })); h('a', { href: u, download: 'pavyzdine-samata.csv' }).click(); setTimeout(() => URL.revokeObjectURL(u), 2000);
  }
  krauti(bendra.model ? Promise.resolve(bendra.model) : gautiPavyzdi());
  return () => { gyvas = false; vaizdas.isvalyti(); P.uzdaryti(); };
}
