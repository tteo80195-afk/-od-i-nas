// Treniruoklio ribos ir taisyklės vienoje vietoje: iš čia jas ima scena, ataskaita, instruktoriaus langas ir lapas „Klausimai medikui“.
// Visi skaičiai ir taisyklės sugalvoti demonstracijai, mediko nepatikrinti. Čia nėra nei puslapio, nei saugyklos, todėl viską galima tikrinti atskirai.
export const VEIKSMAI = [
  ['saugu', 'Apsidairyti, ar saugu'], ['pirstines', 'Užsimauti pirštines'], ['turniketas', 'Uždėti turniketą'], ['laikas', 'Užrašyti turniketo laiką'],
  ['kvepavimas', 'Patikrinti kvėpavimą'], ['tvarstis', 'Sutvarstyti žaizdą'], ['perziura', 'Iš naujo patikrinti turniketą'], ['apklotas', 'Užkloti nuo šalčio'], ['evakuacija', 'Kviesti evakuaciją'],
];
// Tik trečioje situacijoje
export const VEIKSMAI_R = [['sonas', 'Paversti ant šono'], ['stebeti', 'Stebėti sužeistąjį']];
export const STEBETI = 10; // tiek s trunka vienas stebėjimas

// Keičiami skaičiai: [pradinis, mažiausias, didžiausias, pavadinimas]. Visur sekundės, tik „sukti“ – pilni svirtelės apsisukimai
export const SKAICIAI = {
  viso: [300, 120, 600, 'Scenos trukmė'], riba: [60, 10, 600, 'Sustabdyti ne vėliau kaip per'], sukti: [3, 1, 12, 'Pilnų svirtelės apsisukimų'],
  atsileidzia: [70, 10, 600, 'Atsileidžia po'], patikraPo: [25, 0, 600, 'Patikra galioja, jei praėjo bent'],
  mieguistas: [85, 10, 600, 'Mieguistas po'], neatsako: [170, 20, 600, 'Nebeatsako po'],
  v_saugu: [4, 1, 60, 'Apsidairyti, ar saugu'], v_pirstines: [5, 1, 60, 'Užsimauti pirštines'], v_laikas: [4, 1, 60, 'Užrašyti turniketo laiką'], v_kvepavimas: [8, 1, 60, 'Patikrinti kvėpavimą'],
  v_tvarstis: [14, 1, 120, 'Sutvarstyti žaizdą'], v_perziura: [5, 1, 60, 'Iš naujo patikrinti turniketą'], v_apklotas: [6, 1, 60, 'Užkloti nuo šalčio'], v_evakuacija: [8, 1, 60, 'Kviesti evakuaciją'],
  pablogeja: [100, 20, 570, 'Pablogėja po'], reakcija: [30, 5, 300, 'Iš naujo patikrinti per'], v_sonas: [6, 1, 60, 'Paversti ant šono'],
};
// Taip / ne sprendimai: [pradinis, pavadinimas]
export const PARINKTYS = {
  pirstPries: [false, 'Pirštines galima užsimauti prieš apsidairant'], kvepPries: [false, 'Kvėpavimą galima patikrinti prieš turniketą'], evakPries: [false, 'Evakuaciją galima kviesti prieš turniketą'],
  apklUzdengia: [true, 'Apklotas uždengia turniketą'], tarp: [true, 'Turniketas tinka ir tarp sąnario ir žaizdos'], tvarstKlaida: [true, 'Tvarstis nesustabdžius kraujo yra klaida'], patsVerzti: [false, 'Atsileidusį turniketą mokinys priveržia pats'],
};
const SK = Object.keys(SKAICIAI), PAR = Object.keys(PARINKTYS);
// Taisyklės pagal numerį: 0–8 galioja nuo pradžių, 9–10 pradžioje išjungtos, 11–12 tik trečiai situacijai
export const TAISYKLIU = 13, NEPRIVALOMOS = [9, 10], TIK_RANKA = [11, 12], LAIKO_TAISYKLE = 3;
export const SITUACIJU_ID = ['diena', 'sutemos', 'ranka'];

// Klausimai medikui: ta pati eilė ir tie patys numeriai lape ir instruktoriaus lange. t – taisyklė, s – skaičiai, p – taip / ne
export const KLAUSIMAI = [
  ['taisykles', [{ id: 't0', t: 0, p: ['pirstPries'] }, { id: 't1', t: 1, p: ['kvepPries', 'evakPries'] }, { id: 't2', t: 2 }, { id: 't3', t: 3, s: ['riba'] }, { id: 't4', t: 4 }, { id: 't5', t: 5 }, { id: 't6', t: 6 }, { id: 't7', t: 7 }, { id: 't8', t: 8 }, { id: 't9', t: 9 }, { id: 't10', t: 10 }]],
  ['apklotas', [{ id: 'apklotas', p: ['apklUzdengia'], svarbu: true }]],
  ['ribos', [{ id: 'viso', s: ['viso'] }, { id: 'sukti', s: ['sukti'] }, { id: 'atsileidzia', s: ['atsileidzia', 'patikraPo'] }, { id: 'bukle', s: ['mieguistas', 'neatsako'] }, { id: 'trukme', s: SK.filter(k => k.startsWith('v_') && k !== 'v_sonas') }]],
  ['seka', [{ id: 'seka' }, { id: 'slaunis' }, { id: 'blauzda', p: ['tarp'] }, { id: 'tvarstis', p: ['tvarstKlaida'] }, { id: 'drabuziai' }, { id: 'patikra', p: ['patsVerzti'] }, { id: 'kvepavimas' }]],
  ['trecia', [{ id: 'r_prasme' }, { id: 'r_vieta' }, { id: 'r_pablogeja', s: ['pablogeja'] }, { id: 't11', t: 11, s: ['reakcija'] }, { id: 't12', t: 12, s: ['v_sonas'] }]],
];
export const VISI_KL = KLAUSIMAI.flatMap(([, k]) => k), KL_NR = new Map(VISI_KL.map((k, i) => [k.id, i + 1]));

export const PRADINIO_VARDAS = 'Pradinis rinkinys', PAKEISTO_VARDAS = 'Pakeistas rinkinys', SENO_VARDAS = 'Ankstesni nustatymai';
export const pradinis = () => ({ vardas: PRADINIO_VARDAS, kas: '', sk: Object.fromEntries(SK.map(k => [k, SKAICIAI[k][0]])), par: Object.fromEntries(PAR.map(k => [k, PARINKTYS[k][0]])), isj: [...NEPRIVALOMOS], past: {}, ats: {} });
export const kopija = R => ({ ...R, sk: { ...R.sk }, par: { ...R.par }, isj: [...R.isj], past: { ...R.past }, ats: { ...R.ats } });

// Laikas visur ištisomis sekundėmis, kerpamas žemyn kaip chronometre
export const sek = s => s == null ? null : Math.floor(s + 1e-6);
export const laikas = s => `${Math.floor(sek(s) / 60)}:${String(sek(s) % 60).padStart(2, '0')}`;

// Skaičiai turi derėti tarpusavyje. Grąžina nederančius laukus ir paaiškinimą
export function nedera(sk) {
  if (sk.riba > sk.viso) return [['riba', 'viso'], 'Kraujavimą sustabdyti reikia anksčiau, nei baigiasi scena.'];
  if (sk.neatsako <= sk.mieguistas) return [['mieguistas', 'neatsako'], 'Nebeatsakyti sužeistasis turi vėliau, nei tampa mieguistas.'];
  if (sk.patikraPo >= sk.atsileidzia) return [['atsileidzia', 'patikraPo'], 'Patikra turi galioti anksčiau, nei turniketas atsileidžia.'];
  if (sk.pablogeja > sk.viso - 20) return [['pablogeja', 'viso'], 'Pablogėti turi likus bent 20 s iki scenos pabaigos.'];
  return null;
}
export const tinkaSkaicius = (k, v) => typeof v === 'number' && Number.isFinite(v) && v >= SKAICIAI[k][1] && v <= SKAICIAI[k][2] && (k === 'sukti' ? Number.isInteger(v * 2) : Number.isInteger(v));
// Iš failo ar saugyklos imama tik tai, kas tinka; kita lieka kaip pradiniame rinkinyje. blogi – kiek reikšmių netiko
export const tekstukas = (s, n) => typeof s === 'string' ? s.replace(/[\p{Cc}\u2028\u2029]+/gu, ' ').slice(0, n) : '';
export function tvarkyti(x) {
  const R = pradinis(); let blogi = 0; if (!x || typeof x !== 'object') return { R, blogi: 1 };
  for (const k of SK) if (x.sk?.[k] !== undefined) tinkaSkaicius(k, x.sk[k]) ? R.sk[k] = x.sk[k] : blogi++;
  for (let n; (n = nedera(R.sk));) { let keista = false; for (const k of n[0]) if (R.sk[k] !== SKAICIAI[k][0]) { R.sk[k] = SKAICIAI[k][0]; blogi++; keista = true; } if (!keista) break; }
  for (const k of PAR) if (x.par?.[k] !== undefined) typeof x.par[k] === 'boolean' ? R.par[k] = x.par[k] : blogi++;
  if (Array.isArray(x.isj)) { const g = [...new Set(x.isj)].filter(i => Number.isInteger(i) && i >= 0 && i < TAISYKLIU); blogi += x.isj.length - g.length; if (bentViena(g)) R.isj = g.sort((a, b) => a - b); else blogi++; }
  for (const { id } of VISI_KL) { const p = tekstukas(x.past?.[id], 300).trim(); if (p) R.past[id] = p; if (['tinka', 'netinka'].includes(x.ats?.[id])) R.ats[id] = x.ats[id]; }
  R.kas = tekstukas(x.kas, 80).trim(); R.vardas = tekstukas(x.vardas, 40).trim() || PAKEISTO_VARDAS; pavadinti(R); return { R, blogi };
}
export const bentViena = isj => { for (let i = 0; i <= 10; i++) if (!isj.includes(i)) return true; return false; };
// Pradinio vardo pakeistas rinkinys turėti negali, kad niekas nesusipainiotų
export function pavadinti(R) { const pr = kodas(R) === PRADINIS_KODAS; if (!pr && [PRADINIO_VARDAS, 'Original set'].includes(R.vardas)) R.vardas = PAKEISTO_VARDAS; else if (pr && R.vardas === PAKEISTO_VARDAS) R.vardas = PRADINIO_VARDAS; return R; }

// Rinkinio kodas suskaičiuojamas iš jo turinio: vienodi kodai reiškia vienodas taisykles ir ribas, kad ir kaip rinkinys pavadintas
const RAIDES = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
function santrauka(v) { let h = 2166136261; for (const c of JSON.stringify(v)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h = (h ^ h >>> 16) >>> 0; let s = ''; for (let i = 0; i < 5; i++) { s += RAIDES[h & 31]; h >>>= 5; } return s; }
export const kodas = R => santrauka([SK.map(k => R.sk[k]), PAR.map(k => R.par[k] ? 1 : 0), [...R.isj].sort((a, b) => a - b)]);
export const PRADINIS_KODAS = kodas(pradinis());
// Ar tokia pati pati scena (ne vertinimas): tik tada bandymą galima teisingai perskaičiuoti pagal kitą rinkinį
export const scenosKodas = (R, sc) => santrauka([SK.filter(k => k !== 'riba' && k !== 'reakcija' && (sc === 'ranka' || k !== 'pablogeja' && k !== 'v_sonas')).map(k => R.sk[k]), ['apklUzdengia', 'tvarstKlaida', 'patsVerzti'].map(k => R.par[k])]);
// Kuo rinkinys skiriasi nuo pradinio: [pavadinimas, dabar, buvo]
export const reiksme = (k, v) => k === 'sukti' ? v : v < 60 ? `${v} s` : laikas(v);
export function skirtumai(R) {
  const P = pradinis(), e = []; for (const k of SK) if (R.sk[k] !== P.sk[k]) e.push([SKAICIAI[k][3], reiksme(k, R.sk[k]), reiksme(k, P.sk[k])]);
  for (const k of PAR) if (R.par[k] !== P.par[k]) e.push([PARINKTYS[k][1], R.par[k] ? 'taip' : 'ne', R.par[k] ? 'ne' : 'taip']);
  const v = taisykliuVardai(R); for (let i = 0; i < TAISYKLIU; i++) if (R.isj.includes(i) !== P.isj.includes(i)) e.push([v[i], R.isj.includes(i) ? 'nevertinama' : 'vertinama', R.isj.includes(i) ? 'vertinama' : 'nevertinama']);
  return e;
}

export const taisykliuVardai = R => ['Prieš artindamasis patikrino, ar saugu', 'Kraujavimo stabdymas – pirmas gydymo veiksmas', 'Turniketas iš karto tinkamoje vietoje',
  R.sk.riba === 60 ? 'Kraujavimas sustabdytas per pirmąją minutę' : `Kraujavimas sustabdytas per ${laikas(R.sk.riba)}`, 'Užrašytas turniketo laikas', 'Patikrintas kvėpavimas', 'Turniketas patikrintas pakartotinai', 'Sužeistasis užklotas nuo šalčio', 'Iškviesta evakuacija',
  'Pirštinės užmautos prieš liečiant sužeistąjį', 'Žaizda sutvarstyta', `Pablogėjus kvėpavimas iš naujo patikrintas per ${reiksme('reakcija', R.sk.reakcija)}`, 'Pablogėjus paverstas ant šono'];
export const galioja = (R, sc) => { const a = []; for (let i = 0; i < TAISYKLIU; i++) if (!R.isj.includes(i) && (sc === 'ranka' || !TIK_RANKA.includes(i))) a.push(i); return a; };
// Vietos ant galūnės. „tarp“ – tarp sąnario ir žaizdos: kraujas sustoja, o ar vieta tinka, sprendžia rinkinys
export const ZONOS = { auksciau: 'virš žaizdos', tarp: 'tarp sąnario ir žaizdos', zaizda: 'ant žaizdos', sanarys: 'ant sąnario', zemiau: 'žemiau žaizdos' };

// Vertinimas iš plikų faktų. f: e – veiksmai iš eilės, a – kada kas atlikta (s), v – kur dėtas turniketas, ats – ar pabaigoje atsileidęs, pab – kada pablogėjo
// Grąžina visas situacijai galimas taisykles: [numeris, ar tinkamai, paaiškinimas]
export function vertink(f, R, sc = 'diena') {
  const { sk, par } = R, a = f.a, v = f.v ?? [], e = (f.e ?? []).filter(x => x !== 'stebeti'), pries = e.slice(0, Math.max(0, e.indexOf('saugu')));
  const kiti = ['kvepavimas', 'tvarstis', 'apklotas', 'evakuacija', 'laikas'].filter(k => a[k] != null && !(par.kvepPries && k === 'kvepavimas') && !(par.evakPries && k === 'evakuacija')), lietimas = ['turniketas', 'kvepavimas', 'tvarstis', 'apklotas', 'sonas'].filter(k => a[k] != null).map(k => a[k]);
  const po = a.kvep2 != null && f.pab != null ? sek(a.kvep2) - sek(f.pab) : null;
  const T = [
    [a.saugu != null && pries.every(x => par.pirstPries && x === 'pirstines'), a.saugu != null ? 'Patikrino, bet ne pirmu veiksmu.' : 'Nepatikrino.'],
    [a.turniketas != null && kiti.every(k => a[k] > a.turniketas), a.turniketas != null ? 'Pirma darė kitus veiksmus.' : 'Turniketas neuždėtas.'],
    [v[0] === 'auksciau' || v[0] === 'tarp' && par.tarp, v.length ? `Pirmą kartą uždėjo ${ZONOS[v[0]]}.` : 'Turniketas neuždėtas.'],
    [a.sustabdyta != null && sek(a.sustabdyta) <= sk.riba, a.sustabdyta != null ? `Sustabdytas ${laikas(a.sustabdyta)}.` : 'Nesustabdytas.'],
    [a.laikas != null, 'Neužrašytas.'], [a.kvepavimas != null, 'Nepatikrintas.'],
    [a.perziura != null && !f.ats, f.ats ? 'Turniketas atsileido ir liko nepastebėtas.' : 'Nepatikrintas.'],
    [a.apklotas != null, 'Neužklotas.'], [a.evakuacija != null, 'Neiškviesta.'],
    [a.pirstines != null && lietimas.every(t => t > a.pirstines), a.pirstines != null ? 'Užsimovė, bet per vėlai.' : 'Neužsimovė.'], [a.tvarstis != null, 'Nesutvarstyta.'],
    [po != null && po <= sk.reakcija, f.pab == null ? 'Būklė dar nebuvo pasikeitusi.' : po == null ? 'Iš naujo nepatikrintas.' : `Patikrintas tik po ${reiksme('reakcija', po)}.`],
    [a.sonas != null, f.pab == null ? 'Būklė dar nebuvo pasikeitusi.' : 'Nepaverstas.'],
  ];
  return T.map(([g, k], i) => [i, g, k]).filter(([i]) => sc === 'ranka' || !TIK_RANKA.includes(i));
}
