// Sužeistųjų rūšiavimas: 12 sužeistųjų, vienas arba du medikai, būklė keičiasi nuo sprendimų. Taisyklės sugalvotos ir yra taisykles.js.
import * as THREE from 'three';
import { h, zodis, pakeisti, pasirinkimas } from '../../js/ui.js';
import { rodytiLapa } from '../../js/lapas.js';
import { sukurtiPerziura, med, kunas, deze, grupe, etikete } from '../../js/scena.js';
import { zmogus, vientisas, supaprastinti } from '../../js/modeliai/zmogus.js';
import { dangus, zeme, zole, medziai, maisai, atsit } from '../../js/modeliai/aplinka.js';
import { eigosDiagrama } from './eiga.js';
import { PABAIGA, SPALVOS, VARDAI, situacija, naujaEiga, laisvas, atlikti, ikiGalo, zymeti, pozymiai, analize } from './taisykles.js';
import { sutvarkytiKoda, kodas as saugomasKodas, bandymai, issaugoti, laikoDalis, sprendimuDalis, palyginimas, siustiCsv, visuDalis } from './ataskaita.js';
import { ataskaitosLapas } from './lapas.js';

// Figūros: viena geometrija kiekvienai pozai, žmonės skiriasi atspalviu
const LAIKO = { rieszas: [0.13, 1.19, 0.2], alkune: [0.27, 1.2, 0.06] }, GEO = {};
const FIG = { stovi: [{}, 0], laiko: [{ desine: LAIKO, kaire: { rieszas: [0.02, 1.16, 0.22], alkune: [0.26, 1.18, 0.05] } }, 0], guli: [{ poza: 'guli', kaire: { kelis: [0.15, 0.52, 0.12], kulksnis: [0.16, 0.16, 0] } }, 0.125], sonu: [{ poza: 'sonu', salmas: null }, 0.17], sedi: [{ poza: 'sedi' }, -0.81], laikoSedi: [{ poza: 'sedi', desine: { rieszas: [-0.15, 1.2, 0.24], alkune: [0.27, 1.2, 0.12] } }, -0.81], tupi: [{ poza: 'tupi' }, -0.43], eina: [{ kaire: { kelis: [0.1, 0.52, 0.13], kulksnis: [0.11, 0.12, 0.08], rieszas: [0.25, 0.94, -0.12] }, desine: { kelis: [0.1, 0.51, 0.02], kulksnis: [0.11, 0.14, -0.2], rieszas: [0.25, 0.95, 0.18] } }, 0] };
// Telefone figūros paprastesnės, o šešėlį meta dar paprastesnis jų pakaitalas
const TELEFONAS = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600, SES = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
function figura(poza, medikas) {
  let rak = poza + (medikas ? 'M' : ''); GEO[rak] ??= vientisas(zmogus({ zg: 0.031, liemene: null, ...(medikas ? { svarkas: [0x2f7a6b, 0x2a6e60, 0x378575], salmas: 0xf0f0ea } : {}), ...FIG[poza][0] })).geometry;
  if (TELEFONAS && !GEO[rak].seselis) { const g = GEO[rak]; GEO[rak] = supaprastinti(g, y => y > 1.52 ? 0.016 : 0.036); GEO[rak].seselis = supaprastinti(g, () => 0.07); g.dispose(); }
  // Antrojo mediko švarkas mėlynas: ta pati figūra, tik žalsvi taškai perdažyti
  if (medikas === 2 && !GEO[rak + 2]) { const g = GEO[rak + 2] = new THREE.BufferGeometry(); for (const [k, v] of Object.entries(GEO[rak].attributes)) g.setAttribute(k, v); g.index = GEO[rak].index; g.morphAttributes = GEO[rak].morphAttributes; g.morphTargetsRelative = GEO[rak].morphTargetsRelative; g.seselis = GEO[rak].seselis; const c = g.attributes.color.clone(); for (let i = 0; i < c.count; i++) { const [q, w, e] = [c.getX(i), c.getY(i), c.getZ(i)]; if (w > q * 2.2 && e > q * 1.8) c.setXYZ(i, q * 1.3, w * 0.62, e * 1.75); } g.setAttribute('color', c); }
  if (medikas === 2) rak += 2;
  const m = new THREE.Mesh(GEO[rak], new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide })), y = FIG[poza][1]; m.castShadow = m.receiveShadow = true; m.morphTargetInfluences = [0]; m.position.y = y;
  if (GEO[rak].seselis) { m.castShadow = false; const s = new THREE.Mesh(GEO[rak].seselis, SES); s.castShadow = true; m.add(s); }
  if (poza === 'guli') { m.rotation.x = -Math.PI / 2; m.position.z = 0.9; } if (poza === 'sonu') { m.rotation.set(-Math.PI / 2, Math.PI / 2 * 0.94, 0); m.position.z = 0.9; } return m;
}

export default function (vieta) {
  const scena = h('div.scena'), skyd = h('div.skyd');
  vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [0, 7.6, 9.4], taikinys: [0, 0, 0.1], fonas: 0xdfe3da, max: 22, min: 3, lubos: 1.42, fov: 40 });
  P.seseliuPlotas(7.5); P.saule.position.set(6, 11, 5); P.saule.shadow.mapSize.set(2048, 2048); P.saule.intensity = 2.6; const { scene, camera } = P; P.renderer.shadowMap.autoUpdate = false; scene.fog = new THREE.Fog(0xe2e2d2, 16, 60);
  if (camera.aspect < 1.2) camera.position.multiplyScalar(1.2);
  const nelygu = (x, z) => { const r = Math.hypot(x, z); return r < 6.5 ? 0 : Math.min(1, (r - 6.5) / 6) * (Math.sin(x * 0.35) * 0.3 + Math.cos(z * 0.3 + x * 0.17) * 0.35); };
  const vietos = [[-3.3, -2], [-1.1, -2.3], [1.1, -2], [3.3, -2.2], [-3.5, 0.5], [-1.2, 0.3], [1.2, 0.5], [3.4, 0.3], [-3.2, 2.9], [-1.1, 3], [1.2, 2.9], [3.3, 3]];
  scene.add(dangus({ r: 120 }), zeme({ dydis: 90, d: TELEFONAS ? 56 : 110, h: nelygu, spalvos: ['#b3b184', '#a5a878', '#c2b48a'] }), zole({ n: 700, plotas: 13, h: nelygu, tuscia: (x, z) => vietos.some(v => Math.hypot(v[0] - x, v[1] - z) < 1.15), dydis: 0.16 }), medziai({ n: 30, r1: 15, r2: 30, h: nelygu, det: 1 }), maisai([[-6.4, -1.5], [-5.9, -3.6], [-4.2, -4.9]], 4), maisai([[5.6, -4.4], [6.6, -2.8], [6.8, -1]], 3));
  // Medikų palapinė
  const pf = new THREE.Shape([[-1.5, 0], [1.5, 0], [1.35, 1], [0, 1.75], [-1.35, 1]].map(q => new THREE.Vector2(...q))), palap = grupe(kunas(new THREE.ExtrudeGeometry(pf, { depth: 2.4, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), med(0x76855f, { roughness: 1 }), [0, 0, -2.4]), kunas(new THREE.ShapeGeometry(new THREE.Shape([[-0.55, 0], [0.55, 0], [0, 1.35]].map(q => new THREE.Vector2(...q)))), med(0x2f3a2c), [0, 0.01, 0.04]), kunas(new THREE.CircleGeometry(0.24, 30), med(0x2f7d5b), [0, 1.42, 0.045]), deze(0.28, 0.08, 0.01, 0xf6f6f0, [0, 1.42, 0.05]), deze(0.08, 0.28, 0.01, 0xf6f6f0, [0, 1.42, 0.05])); palap.position.set(0, 0, -4.7); scene.add(palap);

  let b, sit = 0, zym = null, zaid = [], n = 1, kodas = saugomasKodas();
  const parinktas = kunas(new THREE.RingGeometry(1.0, 1.08, 56).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1d2b2b }), [0, 0.03, 0]); parinktas.castShadow = false; scene.add(parinktas);
  // Antrasis medikas sukuriamas tik tada, kai pasirenkami du
  const PRAD = [[2.4, 0, -3.7], [-2.4, 0, -3.7]], medikai = [], naujasMedikas = m => { const g = grupe(), poz = Object.fromEntries(['stovi', 'eina', 'tupi'].map(p => [p, figura(p, m + 1)])); g.add(...Object.values(poz)); scene.add(g); return { g, poz, T: new THREE.Vector3(), tikras: new THREE.Vector3(), pas: null }; };
  const zenklG = new THREE.CircleGeometry(0.97, 48).rotateX(-Math.PI / 2), hitG = new THREE.CylinderGeometry(1, 1, 1.3, 12);

  function nauja() {
    zaid.forEach(f => { scene.remove(f.g); f.g.traverse(o => { if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); }); zym = null; b = naujaEiga(situacija(sit), n);
    zaid = b.zm.map((z, i) => {
      const g = grupe(), f = figura(z.poza), a = atsit(i * 31 + 7 + sit); f.material.color.setHSL(0.1 + a() * 0.12, 0.12 * a(), 0.82 + a() * 0.16); if (i % 3 === 1) f.scale.setScalar(0.97); g.position.set(vietos[i][0], 0, vietos[i][1]); g.rotation.y = (i * 1.7) % 0.9 - 0.45;
      const zenkl = new THREE.Mesh(zenklG, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); zenkl.position.y = 0.022;
      const pagalba = grupe(deze(0.34, 0.03, 0.1, 0xffffff), deze(0.1, 0.032, 0.34, 0xffffff), kunas(new THREE.CylinderGeometry(0.27, 0.27, 0.02, 30), 0x2f7d5b)); pagalba.position.set(-0.78, 0.05, 0.1); pagalba.visible = false;
      const hit = new THREE.Mesh(hitG, new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.6; hit.userData.i = i; const maza = camera.aspect < 1.2, nr = etikete(String(i + 1), { dydis: maza ? 0.68 : 0.46 }); nr.position.set(maza ? 0.86 : 0.82, maza ? 0.42 : 0.3, 0.1);
      g.add(f, zenkl, pagalba, hit, nr); scene.add(g); return { g, f, zenkl, pagalba, hit };
    });
    for (let m = 0; m < 2; m++) { if (m < n) medikai[m] ??= naujasMedikas(m); const q = medikai[m]; if (!q) continue; q.g.visible = m < n; q.T.set(...PRAD[m]); q.g.position.copy(q.T); q.pas = null; }
  }
  const zenklai = () => b.zm.forEach((z, i) => { const s = b.baigta && z.mire ? 'juoda' : z.spalva, m = zaid[i].zenkl.material; m.opacity = s ? 0.62 : 0; if (s) m.color.set(SPALVOS[s][2]); zaid[i].pagalba.visible = z.padeta; });

  function veiksmas(tipas) {
    const m = laisvas(b), q = medikai[m]; if (tipas !== 'laukti') { const f = zaid[zym].g.position; q.T.set(f.x - 0.92, 0, f.z + 0.3); q.tikras.set(f.x, 0, f.z - 0.1); q.pas = zym; }
    atlikti(b, tipas === 'laukti' ? null : zym, tipas); if (b.t >= PABAIGA) return baigti();
    // Kai medikai du, rodomas tas, prie kurio darbą ką tik baigė dabar laisvas medikas
    if (n > 1) { const p = b.med[laisvas(b)].pask; zym = p?.iki === b.t && p.i != null ? p.i : null; skyd.scrollTop = 0; } rodyti();
  }
  function spalva(s) { zymeti(b, zym, s); rodyti(); }
  const kryptis = z => { if (!z.pries || !z.matyta || z.mire) return null; const d = z.matyta.sv - z.pries.sv, t = z.matyta.t - z.pries.t; return t < 1 ? null : `Per ${t} min. nuo praeitos apžiūros: ${d < -8 ? 'gerokai silpnesnis' : d < -1 ? 'silpnesnis' : 'nepakito'}.`; };

  function rodyti() {
    zenklai(); parinktas.visible = zym != null; if (zym != null) parinktas.position.set(vietos[zym][0], 0.03, vietos[zym][1]);
    const z = zym == null ? null : b.zm[zym], zinomi = b.zm.filter(q => q.mire && q.apziuretas).length, m = laisvas(b), kitas = z && b.med.findIndex(q => q.d?.i === zym), uzimtas = kitas >= 0, pas = n > 1 ? b.ivykiai.filter(e => e[2]).at(-1) : b.ivykiai.at(-1), naujiena = pas && (n === 1 || pas[0] === b.t) && !(pas[2] && pas[1].includes('mirė') && !b.zm.find(q => pas[1].startsWith(VARDAI[q.i] + ' ')).apziuretas);
    pakeisti(skyd,
      h('div.rodikliai', h('div', h('b', `${PABAIGA - b.t} min.`), h('span', 'iki pagalbos')), h('div', h('b', `${b.zm.filter(q => q.spalva).length} iš 12`), h('span', 'pažymėta')), h('div', h('b', String(b.zm.filter(q => q.padeta).length)), h('span', 'padėta')), zinomi > 0 && h('div', h('b', String(zinomi)), h('span', 'neatsako'))),
      n > 1 && medikuEile(m),
      naujiena && h('p.pran' + (pas[2] ? '.blogai' : ''), { 'aria-live': 'polite' }, pas[1] + '.'),
      z ? h('div', { style: { display: 'grid', gap: '12px' } }, h('h2', VARDAI[zym]),
        z.apziuretas ? h('div', h('p', z.z + (z.padeta ? '. Pagalba suteikta.' : '.')), h('table', pozymiai(z.mire ? z : { ...z, sv: z.matyta.sv }).map(([a, v, l]) => h('tr', h('td', a), h('td', { style: { fontWeight: 600, color: l === 2 ? 'var(--blogai)' : l === 1 ? 'var(--ispeja)' : '' } }, v)))), h('p.maz.pilka', kryptis(z) || (b.t - z.matyta.t > 3 && !z.padeta ? `Apžiūrėtas prieš ${b.t - z.matyta.t} min., būklė galėjo pasikeisti.` : ''))) : h('p', uzimtas ? 'Kas matyti, sužinosi, kai medikas baigs apžiūrą.' : 'Iš toli matyti tik žmogus. Prieik ir apžiūrėk.'), uzimtas && h('p.pran', `Prie jo dabar dirba ${kitas + 1} medikas.`),
        h('div.eile', h('button.mygt' + (z.apziuretas ? '' : '.pagr'), { disabled: uzimtas, onclick: () => veiksmas('apziureti') }, z.apziuretas ? 'Apžiūrėti vėl (1 min.)' : 'Apžiūrėti (1 min.)'), h('button.mygt', { disabled: uzimtas || z.padeta || !z.apziuretas, onclick: () => veiksmas('padeti') }, `Padėti (${z.reikia || 3} min.)`)),
        h('div', h('h3', 'Pažymėti spalva'), h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '8px' } }, Object.entries(SPALVOS).map(([id, [t, a, c]]) => h('button.mygt', { 'aria-pressed': z.spalva === id, disabled: !z.apziuretas, style: { justifyContent: 'flex-start', borderLeft: `10px solid #${c.toString(16).padStart(6, '0')}` }, onclick: () => spalva(id) }, h('span', { style: { textAlign: 'left', lineHeight: 1.2 } }, t, h('br'), h('small', { style: { fontWeight: 400 } }, a)))))))
        : h('p.pran', n > 1 ? `Prie ko eina ${m + 1} medikas? Paspausk žmogų lauke arba pasirink numerį.` : 'Paspausk žmogų lauke arba pasirink numerį.'),
      h('div', h('h3', 'Visi sužeistieji'), h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: '6px', marginTop: '8px' } }, b.zm.map((q, i) => h('button.mygt', { 'aria-pressed': i === zym, 'aria-label': `${VARDAI[i]}${q.spalva ? ', ' + SPALVOS[q.spalva][0].toLowerCase() : ''}${q.padeta ? ', pagalba suteikta' : ''}`, style: { padding: '4px', borderBottom: `6px solid ${q.spalva ? '#' + SPALVOS[q.spalva][2].toString(16).padStart(6, '0') : 'var(--linija)'}` }, onclick: () => { zym = i; rodyti(); skyd.scrollTop = 0; } }, String(i + 1) + (q.padeta ? '+' : ''))))),
      h('div.eile', n > 1 && h('button.mygt', { onclick: () => veiksmas('laukti') }, `${m + 1} medikas laukia (1 min.)`), h('button.mygt', { onclick: baigti }, 'Baigti ir pamatyti rezultatą')));
  }
  // Kuris medikas ką daro ir iki kada
  const medikuEile = m => h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' } }, b.med.map((q, i) => h('div.maz', { style: { padding: '6px 10px', borderRadius: '8px', border: `2px solid ${i === m ? 'var(--zalia)' : 'var(--linija)'}`, lineHeight: 1.3 } }, h('i', { style: { display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', marginRight: '6px', background: ['#2f7a6b', '#3565a8'][i] } }), h('b', `${i + 1} medikas`), h('br'), h('span', q.d ? (q.d.tipas === 'laukti' ? 'laukia' : `${q.d.tipas === 'padeti' ? 'padeda' : 'apžiūri'} ${VARDAI[q.d.i]}`) + (q.d.iki - b.t > 0 ? `, dar ${q.d.iki - b.t} min.` : '') : i === m ? 'renkasi dabar' : 'laisvas, rinksis kitas'))));
  function baigti() {
    if (b.baigta) return; ikiGalo(b); zym = null; for (const q of medikai) q.pas = null; parinktas.visible = false; zenklai();
    const an = analize(b, situacija(sit)), { gyvi, g } = an, galejo = b.zm.filter(z => z.mireT > 0), tiksl = b.zm.filter(z => z.spalvaTinka).length, padeta = b.zm.filter(z => z.padeta).length, k = { k: kodas, sit, kada: Date.now() };
    issaugoti(sit, { gyvi, tiksl, padeta, k: kodas, n, t: k.kada, g: g.gyvi, pr: an.prarasta });
    const kasBuvo = z => { const p = b.darbai.filter(d => d.tipas === 'padeti' && d.nuo < z.mireT); return `Mirė ${z.mireT} min. ` + (!z.apziuretas ? 'Liko neapžiūrėtas.' : p.length ? 'Iki tol pagalba teikta: ' + p.map(d => VARDAI[d.i]).join(', ') + '.' : 'Iki tol pagalba niekam nepradėta.'); };
    pakeisti(skyd, h('h2', 'Pagalba atvyko'), h('p.pilka.maz', [kodas && h('span', `Mokinys ${kodas}, `), h('span', n > 1 ? 'du medikai' : 'vienas medikas')]),
      h('div.rodikliai', h('div', h('b', `${gyvi} iš 12`), h('span', zodis(gyvi, 'gyvas', 'gyvi', 'gyvų'))), h('div', h('b', `${tiksl} iš 12`), h('span', 'spalva pagal demo taisykles')), h('div', h('b', String(padeta)), h('span', 'padėta'))),
      h('p.pran', gyvi >= g.gyvi ? 'Geriau pagal šio demo taisykles nebūtų pavykę.' : `Pagal šio demo taisykles buvo galima išgelbėti ${g.gyvi} iš 12.`),
      h('div.eile', h('button.mygt.pagr', { onclick: ivadas }, 'Bandyti kitaip'), h('button.mygt', { onclick: () => { sit++; ivadas(); } }, 'Kita situacija')),
      h('h3', 'Kas vyko per 40 minučių'), eigosDiagrama(b, gyvi < g.gyvi ? g.b : null, VARDAI, PABAIGA),
      galejo.length ? h('div', h('h3', 'Kam nespėta padėti'), h('table', galejo.map(z => h('tr', h('td', h('b', VARDAI[z.i]), h('br'), z.z), h('td', kasBuvo(z)))))) : h('p', 'Visi, kuriuos dar buvo galima išgelbėti, sulaukė pagalbos.'),
      h('h2', { style: { borderTop: '1px solid var(--linija)', paddingTop: '18px' } }, 'Ataskaita instruktoriui'),
      h('div.eile', h('button.mygt', { onclick: async () => { const l = await ataskaitosLapas(b, an, k); if (vieta.isConnected) rodytiLapa(vieta, 'Rūšiavimo ataskaita', l).addEventListener('keydown', e => { if (e.key === 'Escape') e.stopPropagation(); }); } }, 'Lapas spausdinti'), h('button.mygt', { onclick: () => siustiCsv(b, an, k) }, 'Atsisiųsti CSV')),
      laikoDalis(b, an), sprendimuDalis(b, an), palyginimas(bandymai().filter(x => x.sit === sit && x.n === n && x.k === kodas)),
      h('p.pilka.maz', 'Būklės ir skaičiai sugalvoti demonstracijai.'));
    skyd.scrollTop = 0;
  }
  function ivadas() {
    nauja(); parinktas.visible = false; zenklai();
    const iv = h('input', { type: 'text', value: kodas, autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, placeholder: 'A1', 'aria-label': 'Mokinio kodas', style: { width: '96px' }, oninput: () => { const s = sutvarkytiKoda(iv.value); if (s !== iv.value) iv.value = s; kodas = s; } });
    pakeisti(skyd, h('h2', n > 1 ? 'Dvylika žmonių. Medikai du.' : 'Dvylika žmonių. Tu vienas.'), h('p', `Pagalba atvyks po ${PABAIGA} minučių. Kiekviena apžiūra ir kiekviena pagalba kainuoja laiko, o kol padedi vienam, kitų būklė keičiasi.`), h('p', n > 1 ? 'Sprendi už abu: jie dirba vienu metu, o laikas slenka, kai abu užimti.' : 'Apžiūrėk, pažymėk spalva ir nuspręsk, kam padėsi pirmam.'),
      pasirinkimas([[1, 'Vienas medikas'], [2, 'Du medikai']], n, v => { n = v; ivadas(); }, 'Kiek medikų'),
      h('form', { style: { display: 'grid', gap: '12px' }, onsubmit: e => { e.preventDefault(); saugomasKodas(kodas); rodyti(); } }, h('label', { style: { display: 'flex', gap: '12px', alignItems: 'center' } }, h('span', { style: { whiteSpace: 'nowrap' } }, 'Mokinio kodas'), iv, h('span.pilka.maz', 'Ne vardas. Galima ir be jo.')), h('div.eile', h('button.mygt.pagr', { type: 'submit' }, 'Pradėti'), h('button.mygt', { type: 'button', onclick: () => { sit = sit ? 0 : 1; ivadas(); } }, sit ? 'Grįžti į pirmą situaciją' : 'Kita situacija'), bandymai().length > 0 && h('button.mygt.tekst', { type: 'button', onclick: () => { pakeisti(skyd, visuDalis(ivadas)); skyd.scrollTop = 0; } }, 'Visi bandymai'))),
      sit > 0 && h('p.maz', `Situacija ${sit + 1}: tos pačios bėdos, bet kiti žmonės ir kitoks tempas.`), h('p.pilka.maz', 'Būklės ir skaičiai sugalvoti demonstracijai.'));
  }
  const drobe = P.renderer.domElement, sp = new THREE.Raycaster(); let pr = null;
  drobe.addEventListener('pointerdown', e => { pr = [e.clientX, e.clientY]; });
  drobe.addEventListener('pointerup', e => { if (!pr || b.baigta || Math.hypot(e.clientX - pr[0], e.clientY - pr[1]) > 6 || !skyd.querySelector('.rodikliai')) return; sp.setFromCamera(new THREE.Vector2(e.offsetX / drobe.clientWidth * 2 - 1, 1 - e.offsetY / drobe.clientHeight * 2), camera); const t = sp.intersectObjects(zaid.map(f => f.hit))[0]; if (t) { zym = t.object.userData.i; rodyti(); skyd.scrollTop = 0; } });
  const L = new THREE.Object3D(); let sesT = 1; // šešėliai perpiešiami tik judant medikui ir retkarčiais – taip scena dvigubai lengvesnė
  P.kadras((dt, t) => {
    sesT += dt; let juda = false;
    medikai.forEach((q, m) => {
      if (!q.g.visible) return; const g = q.g, d = q.T.distanceTo(g.position), eina = d > 0.06, poza = q.pas == null ? null : b.zm[q.pas].poza; juda ||= eina;
      q.poz.eina.visible = eina; q.poz.tupi.visible = !eina && poza != null && poza !== 'stovi' && poza !== 'laiko'; q.poz.stovi.visible = !eina && !q.poz.tupi.visible;
      if (eina) { g.position.lerp(q.T, Math.min(1, dt * 3.4 / Math.max(d, 0.5))); g.position.y = Math.abs(Math.sin(t * 8 + m)) * 0.05; q.poz.eina.scale.x = Math.sin(t * 8 + m) > 0 ? 1 : -1; } else g.position.y = 0;
      L.position.copy(g.position).setY(0); if (eina) L.lookAt(q.T.x, 0, q.T.z); else if (q.pas != null) L.lookAt(q.tikras); g.quaternion.slerp(L.quaternion, Math.min(1, dt * 9));
    });
    if (juda || sesT > 0.5) { P.renderer.shadowMap.needsUpdate = true; sesT = 0; }
    b.zm.forEach((z, i) => { zaid[i].f.morphTargetInfluences[0] = z.mire ? 0 : 1 + Math.sin(t * (z.sv < 25 ? 6 : z.sv < 55 ? 4.4 : 2.1) + i) * 1.3; });
  });
  ivadas();
  vieta.testas = { P, b: () => b, zym: () => zym };
  return () => P.uzdaryti();
}
