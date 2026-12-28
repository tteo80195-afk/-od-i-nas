// Kovos mediko treniruoklis: viena 5 minučių scena. Mediko nepatikrinta – tik sąsajos ir ataskaitos idėja.
import * as THREE from 'three';
import { h, pakeisti, slankiklis } from '../../js/ui.js';
import { sukurtiPerziura, med, kunas, deze, cilindras, rutulys, grupe } from '../../js/scena.js';
import { kapsule } from '../../js/modeliai/dronai.js';

const IS_VISO = 300, REIKIA_SUKTI = 6;
const laikas = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const VEIKSMAI = [
  ['saugu', 'Apsidairyti, ar saugu', 4], ['pirstines', 'Užsimauti pirštines', 5], ['turniketas', 'Uždėti turniketą', 0], ['laikas', 'Užrašyti turniketo laiką', 4],
  ['kvepavimas', 'Patikrinti kvėpavimą', 8], ['tvarstis', 'Sutvarstyti žaizdą', 14], ['perziura', 'Iš naujo patikrinti turniketą', 5], ['apklotas', 'Užkloti nuo šalčio', 6], ['evakuacija', 'Kviesti evakuaciją', 8],
];

export default function (vieta) {
  const scena = h('div.scena'), skyd = h('div.skyd');
  vieta.append(h('div.dalys', scena, skyd));
  const P = sukurtiPerziura(scena, { kamera: [0.6, 2.3, 2.6], taikinys: [0.08, 0, -0.22], fonas: 0xcfd8d4, max: 7, min: 0.7, lubos: 1.45 });
  const { scene, camera, valdymas } = P; P.seseliuPlotas(4); scene.fog = new THREE.Fog(0xcfd8d4, 7, 20);

  // Vieta: laukas, smėlio maišai, kuprinė
  const zeme = kunas(new THREE.CircleGeometry(20, 48), med(0x9aa583), [0, 0, 0], [-Math.PI / 2, 0, 0]); scene.add(zeme);
  scene.add(kunas(new THREE.PlaneGeometry(2.5, 1.1), med(0x7d8a6a), [0, 0.006, 0], [-Math.PI / 2, 0, 0.05]));
  for (let e = 0; e < 3; e++) for (let i = 0; i < 7 - e; i++) scene.add(kapsule(0.13, 0.3, [0xb9a988, 0xad9d7c, 0xc4b595][(i + e) % 3], [-1.5 + i * 0.52 + e * 0.26, 0.12 + e * 0.21, -1.35 + (i % 2) * 0.03], [0, 0, Math.PI / 2]));
  scene.add(grupe(deze(0.42, 0.34, 0.26, 0x4e6a55, [-1.05, 0.17, 0.8], [0, 0.5, 0]), deze(0.14, 0.05, 0.265, 0xf3f5f2, [-1.05, 0.2, 0.8], [0, 0.5, 0]), deze(0.05, 0.14, 0.265, 0xf3f5f2, [-1.05, 0.2, 0.8], [0, 0.5, 0])));

  // Sužeistasis – manekenas, guli ant nugaros
  const dr = 0x6b7a60, od = 0xd9b592, X = Math.PI / 2;
  const krutine = grupe(kapsule(0.17, 0.34, dr, [0, 0, 0], [0, 0, X])); krutine.position.set(-0.36, 0.17, 0); krutine.children[0].scale.z = 1.25;
  const galva = grupe(rutulys(0.125, od, [0, 0, 0]), kunas(new THREE.SphereGeometry(0.142, 24, 14, 0, 7, 0, 1.5), 0x55634c, [-0.02, 0.0, 0], [0, 0, 1.25]));
  galva.position.set(-0.83, 0.15, 0);
  const batas = z => kapsule(0.06, 0.13, 0x3a3a36, [1.0, 0.13, z], [0, 0, 0.1]);
  scene.add(krutine, galva, kapsule(0.13, 0.16, 0x5d6b53, [-0.01, 0.14, 0], [X, 0, 0]),
    kapsule(0.06, 0.5, dr, [-0.32, 0.09, 0.33], [0, 0.18, X]), kapsule(0.06, 0.5, dr, [-0.32, 0.09, -0.33], [0, -0.18, X]), rutulys(0.055, od, [0.02, 0.09, 0.39]), rutulys(0.055, od, [0.02, 0.09, -0.39]),
    kapsule(0.088, 0.36, dr, [0.28, 0.12, 0.13], [0, -0.04, X]), kapsule(0.075, 0.36, dr, [0.72, 0.11, 0.15], [0, -0.04, X]), batas(0.16),
    kapsule(0.088, 0.36, dr, [0.28, 0.12, -0.13], [0, 0.08, X]), kapsule(0.075, 0.36, dr, [0.72, 0.11, -0.17], [0, 0.08, X]), batas(-0.19));
  const zaizda = grupe(kunas(new THREE.SphereGeometry(0.045, 16, 10), 0x8e2b26, [0.38, 0.185, 0.155])); zaizda.children[0].scale.set(1.3, 0.45, 1); scene.add(zaizda);
  const bala = kunas(new THREE.CircleGeometry(0.4, 40), med(0x7d2a25, { roughness: 0.35 }), [0.42, 0.012, 0.32], [-X, 0, 0]); bala.castShadow = false; scene.add(bala);
  const tvarstis = kunas(new THREE.TorusGeometry(0.083, 0.022, 10, 30), 0xf3f0e6, [0.38, 0.12, 0.135], [0, X, 0]); tvarstis.scale.z = 3.2;
  const apklotas = kapsule(0.3, 0.95, med(0xd9b24c, { metalness: 0.3, roughness: 0.5 }), [0.12, 0.06, 0], [0, 0, X]); apklotas.scale.set(1, 1, 1.3); apklotas.position.y = 0.02;
  const juosta = kunas(new THREE.TorusGeometry(0.094, 0.013, 10, 36), 0x23302c, [0, 0, 0], [0, X, 0]); juosta.scale.z = 2.6;
  const svirtele = grupe(cilindras(0.008, 0.008, 0.16, 0xf0b84a, [0, 0, 0], [X, 0, 0])); svirtele.position.y = 0.115;
  const turniketas = grupe(juosta, svirtele); turniketas.position.y = 0.12;
  const zyme = grupe(deze(0.07, 0.045, 0.004, 0xffffff, [0, 0.03, 0.115], [-0.5, 0, 0])); turniketas.add(zyme);
  scene.add(tvarstis, apklotas, turniketas);

  let b, laikmatis = 0, kamTikslas = null;
  function nauja() {
    b = { t: 0, eina: false, baigta: false, atlikta: {}, ivykiai: [], kraujas: 0, turn: { yra: false, deda: false, vieta: 60, sukta: 0, fiksuota: false, atsileido: false }, samone: 'atsako', busenaTekstas: '' };
  }
  const zona = v => v < 27 ? 'auksciau' : v < 43 ? 'zaizda' : v < 60 ? 'kelis' : 'zemiau';
  const ZONOS = { auksciau: 'virš žaizdos', zaizda: 'ant žaizdos', kelis: 'ant kelio sąnario', zemiau: 'žemiau žaizdos' };
  // Kiek stipriai bėga kraujas (0–1)
  const srautas = () => { const u = b.turn; if (!u.yra || zona(u.vieta) !== 'auksciau') return 1; const s = Math.min(1, u.sukta / REIKIA_SUKTI); return Math.max(0, 1 - s) + (u.atsileido ? 0.45 : 0); };
  const sustabdyta = () => srautas() < 0.02;
  const irasyti = (tekstas, tipas = '') => { b.ivykiai.push({ t: b.t, tekstas, tipas }); };

  const spaudTekstas = () => { const s = srautas(); return s < 0.02 ? 'sustabdytas' : s < 0.5 ? 'silpnesnis' : 'stiprus'; };
  function vaizdas() {
    const u = b.turn, rodyti = u.yra || u.deda;
    turniketas.visible = rodyti; turniketas.position.x = 0.06 + u.vieta / 100 * 0.82; turniketas.position.z = 0.125 + u.vieta / 100 * 0.035;
    turniketas.scale.setScalar((u.vieta > 55 ? 0.9 : 1) * (1.07 - 0.07 * Math.min(1, u.sukta / REIKIA_SUKTI)));
    svirtele.rotation.y = u.sukta * 2.3; zyme.visible = !!b.atlikta.laikas;
    tvarstis.visible = !!b.atlikta.tvarstis; apklotas.visible = !!b.atlikta.apklotas;
    bala.scale.setScalar(0.12 + Math.min(0.75, b.kraujas / 130));
  }

  // Skydelis
  const rod = { laikas: h('b'), kraujas: h('b'), zmogus: h('b') }, pranesimas = h('p.pran', { 'aria-live': 'polite' }), veiksmuVieta = h('div');
  const pranesti = (t, blogai) => { pranesimas.textContent = t; pranesimas.className = 'pran' + (blogai ? ' blogai' : ''); };
  function rodikliai() { rod.laikas.textContent = laikas(Math.max(0, IS_VISO - b.t)); rod.kraujas.textContent = spaudTekstas(); rod.zmogus.textContent = b.samone; }

  function veiksmas(id, kaina) {
    if (b.baigta) return;
    if (id === 'turniketas') { dedamTurniketa(); return; }
    const pirmas = !b.atlikta[id]; b.t += kaina;
    b.kraujas += srautas() * kaina;
    if (pirmas) b.atlikta[id] = b.t;
    const u = b.turn;
    const atsakymai = {
      saugu: 'Apsidairei. Šaudymas nutolo, prie sužeistojo eiti galima.',
      pirstines: 'Pirštinės užmautos.',
      laikas: u.yra ? 'Laikas užrašytas ant turniketo, matys ir kitas medikas.' : 'Nėra ką žymėti: turniketas dar neuždėtas.',
      kvepavimas: b.samone === 'neatsako' ? 'Neatsako, bet kvėpuoja. Kvėpavimo takai laisvi.' : 'Kvėpuoja pats, kalba trumpais sakiniais.',
      tvarstis: sustabdyta() ? 'Žaizda sutvarstyta.' : 'Tvarstis greitai permirksta: kraujas vis dar bėga.',
      perziura: !u.yra ? 'Turniketo dar nėra.' : u.atsileido ? 'Turniketas buvo atsileidęs. Priveržei, kraujas nebebėga.' : 'Turniketas laikosi.',
      apklotas: 'Užklotas nuo šalčio.', evakuacija: 'Evakuacija iškviesta.',
    };
    if (id === 'laikas' && !u.yra) delete b.atlikta.laikas;
    if (id === 'perziura') { if (!u.yra) delete b.atlikta.perziura; else { b.atlikta.perziura = b.t; u.atsileido = false; } }
    irasyti(VEIKSMAI.find(v => v[0] === id)[1], '');
    if (id === 'tvarstis' && !sustabdyta()) irasyti('Tvarstis dėtas nesustabdžius kraujavimo', 'klaida');
    pranesti(atsakymai[id], (id === 'laikas' || id === 'perziura') && !u.yra || id === 'tvarstis' && !sustabdyta());
    mygtukai(); rodikliai(); vaizdas();
  }
  function mygtukai() {
    pakeisti(veiksmuVieta, h('h3', 'Ką darai?'), h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(165px,1fr))', gap: '8px', marginTop: '8px' } },
      VEIKSMAI.map(([id, t, k]) => { const jau = b.atlikta[id] && id !== 'perziura' && id !== 'turniketas'; return h('button.mygt', { type: 'button', disabled: !!jau, onclick: () => veiksmas(id, k) }, id === 'turniketas' && b.turn.yra ? 'Pataisyti turniketą' : t); })),
      h('div.eile', { style: { marginTop: '14px' } }, h('button.mygt.pagr', { onclick: () => baigti('Perdavei sužeistąjį.') }, 'Perduoti ir baigti')));
  }
  function dedamTurniketa() {
    const u = b.turn; u.deda = true; u.fiksuota = false;
    kamTikslas = [0.45, 0.95, 1.25, 0.42, 0.08, 0.12];
    const vietosT = h('p.maz.pilka'), sukT = h('p', { 'aria-live': 'polite' }), sukti = h('button.mygt', 'Sukti svirtelę'), fiks = h('button.mygt.pagr', 'Užfiksuoti');
    const atnaujinti = () => { vietosT.textContent = 'Dabar: ' + ZONOS[zona(u.vieta)]; sukT.textContent = u.sukta === 0 ? 'Turniketas dar laisvas.' : zona(u.vieta) !== 'auksciau' ? 'Suki, bet kraujas bėga taip pat. Ar vieta tinkama?' : u.sukta < REIKIA_SUKTI ? 'Kraujas bėga silpniau. Suk toliau.' : 'Kraujas nustojo bėgti.'; vaizdas(); rodikliai(); };
    const sl = slankiklis('Vieta ant kojos', { min: 5, max: 90, value: u.vieta, rodyti: () => '', onchange: v => { u.vieta = v; if (u.sukta) { u.sukta = 0; } atnaujinti(); } });
    sukti.onclick = () => { u.yra = true; u.sukta = Math.min(REIKIA_SUKTI + 1, u.sukta + 1); if (u.sukta >= REIKIA_SUKTI) u.atsileido = false; b.t += 1.5; atnaujinti(); };
    fiks.onclick = () => {
      if (!u.sukta) { sukT.textContent = 'Pirma pasuk svirtelę.'; return; }
      u.deda = false; u.yra = true; kamTikslas = [0.55, 2.1, 2.3, 0.08, 0, -0.22];
      const z = zona(u.vieta), gerai = z === 'auksciau' && u.sukta >= REIKIA_SUKTI;
      b.atlikta.turniketas ??= b.t; b.turnVietos = [...(b.turnVietos || []), z];
      if (gerai) b.atlikta.sustabdyta ??= b.t;
      irasyti(`Turniketas užfiksuotas ${ZONOS[z]}, ${u.sukta >= REIKIA_SUKTI ? 'priveržtas' : 'per laisvas'}`, gerai ? 'gerai' : 'klaida');
      pranesti(gerai ? 'Kraujavimas sustabdytas. Kas toliau?' : 'Turniketas uždėtas, bet kraujas vis dar bėga.', !gerai); mygtukai(); vaizdas(); rodikliai();
    };
    pakeisti(veiksmuVieta, h('h3', 'Turniketas'), sl, vietosT, h('div.eile', { style: { margin: '10px 0' } }, sukti, fiks), sukT);
    atnaujinti();
  }

  function taisykles() {
    const a = b.atlikta, kiti = ['kvepavimas', 'tvarstis', 'apklotas', 'evakuacija', 'laikas'].filter(k => a[k]).map(k => a[k]), v = b.turnVietos || [];
    const pirmas = b.ivykiai.find(i => i.tipas !== 'pradzia');
    return [
      ['Prieš artindamasis patikrino, ar saugu', !!a.saugu && pirmas?.tekstas === 'Apsidairyti, ar saugu', a.saugu ? 'Patikrino, bet ne pirmu veiksmu.' : 'Nepatikrino.'],
      ['Kraujavimo stabdymas – pirmas gydymo veiksmas', !!a.turniketas && kiti.every(t => t > a.turniketas), a.turniketas ? 'Pirma darė kitus veiksmus.' : 'Turniketas neuždėtas.'],
      ['Turniketas iš karto tinkamoje vietoje', v[0] === 'auksciau', v.length ? `Pirmą kartą uždėjo ${ZONOS[v[0]]}.` : 'Turniketas neuždėtas.'],
      ['Kraujavimas sustabdytas per pirmąsias 60 s (demo riba)', a.sustabdyta <= 60, a.sustabdyta ? `Sustabdytas ${laikas(a.sustabdyta)}.` : 'Nesustabdytas.'],
      ['Užrašytas turniketo laikas', !!a.laikas, 'Neužrašytas.'],
      ['Patikrintas kvėpavimas', !!a.kvepavimas, 'Nepatikrintas.'],
      ['Turniketas patikrintas pakartotinai', !!a.perziura && !b.turn.atsileido, b.turn.atsileido ? 'Turniketas atsileido ir liko nepastebėtas.' : 'Nepatikrintas.'],
      ['Sužeistasis užklotas nuo šalčio', !!a.apklotas, 'Neužklotas.'],
      ['Iškviesta evakuacija', !!a.evakuacija, 'Neiškviesta.'],
    ];
  }
  function baigti(tekstas) {
    if (b.baigta) return; b.baigta = true; b.eina = false; b.turn.deda = false; irasyti(tekstas); vaizdas(); rodikliai();
    kamTikslas = [0.55, 2.1, 2.3, 0.08, 0, -0.22];
    const t = taisykles(), ger = t.filter(x => x[1]).length;
    const pastaba = h('textarea', { rows: 3, 'aria-label': 'Instruktoriaus pastaba', style: { width: '100%', font: 'inherit', padding: '8px 10px', border: '1px solid #9fb0aa', borderRadius: '8px' } });
    const failas = () => ['KOVOS MEDIKO TRENIRUOKLIS – ATASKAITA INSTRUKTORIUI', 'Demonstracija, mediko nepatikrinta, nesimokykite iš jos gelbėti.', '', `Trukmė: ${laikas(b.t)}. Atlikta tinkamai: ${ger} iš ${t.length}.`, '', ...t.map(([n, g, k]) => `${g ? '[+]' : '[–]'} ${n}${g ? '' : ' – ' + k}`), '', 'Eiga:', ...b.ivykiai.map(i => `${laikas(i.t)}  ${i.tekstas}`), '', 'Instruktoriaus pastaba: ' + (pastaba.value || '–')].join('\n');
    pakeisti(skyd, h('h2', 'Ataskaita instruktoriui'),
      h('div.rodikliai', h('div', h('b', `${ger} iš ${t.length}`), h('span', 'atlikta tinkamai')), h('div', h('b', laikas(b.t)), h('span', 'trukmė')), h('div', h('b', b.atlikta.sustabdyta ? laikas(b.atlikta.sustabdyta) : 'ne'), h('span', 'kraujavimas sustabdytas'))),
      h('h3', 'Klaidos'), ger === t.length ? h('p.pran', 'Klaidų pagal šio demo taisykles nerasta.') : h('table', t.filter(x => !x[1]).map(([n, , k]) => h('tr', h('td', n), h('td', { style: { color: 'var(--blogai)' } }, k)))),
      ger > 0 && h('details', h('summary', { style: { cursor: 'pointer', padding: '8px 0', fontWeight: 600 } }, `Atlikta tinkamai (${ger})`), h('table', t.filter(x => x[1]).map(([n]) => h('tr', h('td', n))))),
      h('details', { open: true }, h('summary', { style: { cursor: 'pointer', padding: '8px 0', fontWeight: 600 } }, 'Eiga'), h('table', b.ivykiai.map(i => h('tr', h('td.sk', { style: { textAlign: 'left', width: '56px' } }, laikas(i.t)), h('td', { style: { color: i.tipas === 'klaida' ? 'var(--blogai)' : '' } }, i.tekstas))))),
      h('label.laukas', h('span', 'Instruktoriaus pastaba'), pastaba),
      h('div.eile', h('button.mygt.pagr', { onclick: () => { const u = URL.createObjectURL(new Blob([failas()], { type: 'text/plain;charset=utf-8' })); h('a', { href: u, download: 'mediko-ataskaita.txt' }).click(); setTimeout(() => URL.revokeObjectURL(u), 2000); } }, 'Atsisiųsti ataskaitą'), h('button.mygt', { onclick: ivadas }, 'Kartoti sceną')));
    skyd.scrollTop = 0;
  }

  function ivadas() {
    nauja(); vaizdas(); kamTikslas = [0.55, 2.1, 2.3, 0.08, 0, -0.22];
    pakeisti(skyd, h('h2', 'Scena: vienas sužeistasis lauke'),
      h('p', 'Kolega guli už smėlio maišų. Iš dešinės kojos stipriai bėga kraujas. Turi penkias minutes, kol atvyks evakuacija.'),
      h('p', 'Rinkis veiksmus, o turniketą uždėk pats: parink vietą ir suk svirtelę. Pabaigoje gausi ataskaitą, kurią gali perduoti instruktoriui.'),
      h('button.mygt.pagr', { style: { alignSelf: 'start' }, onclick: pradeti }, 'Pradėti sceną'),
      h('p.pilka.maz', 'Ribos ir taisyklės čia sugalvotos demonstracijai. Tikram mokymui jas turėtų parengti ir patvirtinti medikai.'));
  }
  function pradeti() {
    b.eina = true; b.ivykiai.push({ t: 0, tekstas: 'Scenos pradžia', tipas: 'pradzia' });
    pakeisti(skyd, h('div.rodikliai', h('div', rod.laikas, h('span', 'liko laiko')), h('div', rod.kraujas, h('span', 'kraujavimas')), h('div', rod.zmogus, h('span', 'sužeistasis'))), pranesimas, veiksmuVieta);
    pranesti('„Mano koja!“ – šaukia kolega.'); mygtukai(); rodikliai();
  }
  function eiga(dt) {
    if (!b.eina) return;
    const buvo = b.t; b.t += dt; b.kraujas += srautas() * dt;
    if (b.atlikta.sustabdyta && !b.sugedo && b.t - b.atlikta.sustabdyta > 70 && !(b.atlikta.perziura > b.atlikta.sustabdyta + 25)) { b.sugedo = true; b.turn.atsileido = true; irasyti('Turniketas šiek tiek atsileido', 'ivykis'); pranesti('Ant klojinio vėl ryškėja šviežias kraujas.', true); }
    const s = b.kraujas > 170 ? 'neatsako' : b.kraujas > 85 ? 'mieguistas' : 'atsako';
    if (s !== b.samone) { b.samone = s; irasyti(s === 'mieguistas' ? 'Sužeistasis tapo mieguistas' : 'Sužeistasis nebeatsako', 'ivykis'); pranesti(s === 'mieguistas' ? 'Kolega kalba vis lėčiau ir merkia akis.' : 'Kolega nebeatsako.', true); }
    if (Math.floor(buvo) !== Math.floor(b.t)) { rodikliai(); vaizdas(); }
    if (b.t >= IS_VISO) { b.t = IS_VISO; baigti('Laikas baigėsi, atvyko evakuacija.'); }
  }
  P.renderer.domElement.addEventListener('pointerdown', () => { kamTikslas = null; });
  const A = new THREE.Vector3(), B = new THREE.Vector3();
  P.kadras((dt, t) => {
    eiga(dt);
    krutine.scale.y = 1 + Math.sin(t * (b.samone === 'atsako' ? 2.6 : 1.7)) * 0.025; galva.rotation.x = b.samone === 'atsako' ? Math.sin(t * 0.9) * 0.16 : 0.3;
    if (kamTikslas) { const k = camera.aspect < 1.2 ? 1.1 : 1; A.set(...kamTikslas.slice(0, 3)).multiplyScalar(k); B.set(...kamTikslas.slice(3)); camera.position.lerp(A, 0.08); valdymas.target.lerp(B, 0.08); if (camera.position.distanceTo(A) < 0.02) kamTikslas = null; }
  });
  ivadas();
  vieta.testas = { pridetiLaiko: s => { for (let i = 0; i < s * 4; i++) eiga(0.25); } };
  return () => { clearInterval(laikmatis); P.uzdaryti(); };
}
