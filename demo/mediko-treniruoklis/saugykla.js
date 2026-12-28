// Kas laikoma įrenginyje: bandymai ir vertinimo rinkiniai. Tinklu niekas nesiunčiama, tarp įrenginių pernešama failais.
import { TAISYKLIU, LAIKO_TAISYKLE, NEPRIVALOMOS, SITUACIJU_ID, ZONOS, SENO_VARDAS, SKAICIAI, sek, pradinis, kopija, kodas, tvarkyti, vertink, scenosKodas, PRADINIS_KODAS } from './ribos.js';
const skaityti = (r, kitaip) => { try { const v = localStorage.getItem(r); return v == null ? kitaip : JSON.parse(v); } catch { return kitaip; } };
const rasyti = (r, v) => { try { v == null ? localStorage.removeItem(r) : localStorage.setItem(r, JSON.stringify(v)); return true; } catch { return false; /* privatus langas arba pilna saugykla: lieka tik atmintyje */ } };

// --- Rinkiniai ---
const R_DABAR = 'zpc-mediko-rinkinys', R_VISI = 'zpc-mediko-rinkiniai', R_SENAS = 'zpc-mediko-taisykles';
let dabar = null, zinomi = null, senas;
// Ankstesnė programos versija saugojo tik laiko ribą ir išjungtas taisykles
function senasis() {
  if (senas) return senas; const x = skaityti(R_SENAS, null); senas = pradinis();
  if (x && typeof x === 'object') { senas.sk.riba = Math.max(15, Math.min(180, Math.round(+x.riba) || 60)); senas.isj = [...new Set([...(Array.isArray(x.isj) ? x.isj.filter(i => Number.isInteger(i) && i >= 0 && i < 9) : []), ...NEPRIVALOMOS])].sort((a, b) => a - b); if (kodas(senas) !== PRADINIS_KODAS) senas.vardas = SENO_VARDAS; }
  return senas;
}
export const rinkinys = () => dabar ??= (x => x ? tvarkyti(x).R : kopija(senasis()))(skaityti(R_DABAR, null));
export const nustatyti = R => { dabar = R; rasyti(R_DABAR, R); return R; };
function visiZinomi() {
  if (!zinomi) { zinomi = new Map(); for (const [k, x] of Object.entries(skaityti(R_VISI, null) ?? {})) { const { R } = tvarkyti(x); if (kodas(R) === k) zinomi.set(k, R); } }
  return zinomi;
}
export function isiminti(R) {
  const Z = visiZinomi(), k = kodas(R); Z.delete(k); Z.set(k, kopija(R));
  if (Z.size > 40) { const reikia = new Set(visiBandymai().map(x => x.rink)); for (const q of [...Z.keys()]) if (Z.size > 40 && q !== k && !reikia.has(q)) Z.delete(q); }
  rasyti(R_VISI, Object.fromEntries(Z)); return k;
}
export const aprasas = k => k === kodas(rinkinys()) ? rinkinys() : visiZinomi().get(k) ?? (k === PRADINIS_KODAS ? pradinis() : k === kodas(senasis()) ? senasis() : null);
export const visiRinkiniai = () => { const m = new Map([[PRADINIS_KODAS, pradinis()], ...(kodas(senasis()) === PRADINIS_KODAS ? [] : [[kodas(senasis()), senasis()]]), ...visiZinomi()]); m.set(kodas(rinkinys()), rinkinys()); return m; };
const TIPAS_R = 'zpc-mediko-rinkinys', TIPAS_B = 'zpc-mediko-bandymai';
export const rinkinioFailas = R => JSON.stringify({ tipas: TIPAS_R, versija: 1, kodas: kodas(R), rinkinys: R }, null, 1);
export function skaitytiRinkini(tekstas) { let f; try { f = JSON.parse(tekstas); } catch { return null; } return f?.tipas === TIPAS_R && f.rinkinys && typeof f.rinkinys === 'object' ? tvarkyti(f.rinkinys) : null; }

// --- Bandymai ---
const RAKTAS = 'zpc-mediko-bandymai', RAKTAS_KODO = 'zpc-mediko-kodas', RAKTAS_REZ = 'zpc-mediko-rezimas', DAUG = 600; // tiek bandymų telpa: grupė ir keli mėnesiai
let atmintis = [], atmintyje = false;
// Kodas – iki dviejų raidžių ir trijų skaitmenų, kad vietoj jo nebūtų rašomas vardas
export const sutvarkytiKoda = s => { const v = String(s ?? '').normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toUpperCase(); return v.replace(/\d.*/, '').slice(0, 2) + v.replace(/\D/g, '').slice(0, 3); };
// vel: kada kraujavimas vėl prasidėjo ir kada vėl sustabdytas (null – taip ir liko) – [[94, null]]
const tvarkytiVel = v => Array.isArray(v) ? v.filter(q => Array.isArray(q) && Number.isFinite(q[0])).slice(0, 20).map(([a, b]) => [sek(a), Number.isFinite(b) ? sek(b) : null]) : [];
// Pliki faktai, iš kurių bandymą galima įvertinti iš naujo
const LAIKAI = ['saugu', 'pirstines', 'turniketas', 'sustabdyta', 'laikas', 'kvepavimas', 'kvep2', 'tvarstis', 'perziura', 'apklotas', 'evakuacija', 'sonas'], VEIKSMU = new Set([...LAIKAI, 'stebeti']);
function tvarkytiFaktus(f) {
  if (!f || typeof f !== 'object' || !f.a || typeof f.a !== 'object' || !Array.isArray(f.e) || !Array.isArray(f.v)) return null;
  return { e: f.e.filter(x => VEIKSMU.has(x)).slice(0, 80), a: Object.fromEntries(LAIKAI.filter(k => Number.isFinite(f.a[k]) && f.a[k] >= 0).map(k => [k, sek(f.a[k])])), v: f.v.filter(z => Object.hasOwn(ZONOS, z)).slice(0, 40), ats: f.ats === true, pab: Number.isFinite(f.pab) ? sek(f.pab) : null };
}
// Seni įrašai neturi nei rinkinio, nei režimo, nei faktų. Jie vykdyti be užuominų ir pagal pradinę sceną
function tvarkytiBandyma(x) {
  const f = tvarkytiFaktus(x.f), vel = tvarkytiVel(x.vel), n = { kodas: sutvarkytiKoda(x.kodas), kada: x.kada, t: sek(x.t), sust: Number.isFinite(x.sust) ? sek(x.sust) : null, blogai: [...new Set(x.blogai)].filter(i => Number.isInteger(i) && i >= 0 && i < TAISYKLIU).sort((a, b) => a - b) };
  if (vel.length) n.vel = vel; if (x.sc !== 'diena' && SITUACIJU_ID.includes(x.sc)) n.sc = x.sc; if (x.rez === 'm' || x.rez === 'p') n.rez = x.rez;
  if (/^[2-9A-HJ-NP-Z]{5}$/.test(x.rink)) n.rink = x.rink; if (/^[2-9A-HJ-NP-Z]{5}$/.test(x.pers)) n.pers = x.pers; if (f) n.f = f; return n;
}
export function visiBandymai() { const b = atmintyje ? atmintis : skaityti(RAKTAS, atmintis); return Array.isArray(b) ? b.filter(x => Number.isFinite(x?.t) && Array.isArray(x.blogai)).map(tvarkytiBandyma) : []; }
export const bandymai = k => visiBandymai().filter(x => x.kodas === k);
const irasyti = v => { atmintis = v; atmintyje = !rasyti(RAKTAS, v.length ? v : null); };
export const issaugotiBandyma = x => irasyti([...visiBandymai(), x].slice(-DAUG));
export const istrintiBandymus = k => irasyti(k === undefined ? [] : visiBandymai().filter(x => x.kodas !== k));

// Bandymas lieka įvertintas pagal tą rinkinį, pagal kurį atliktas. taisykles – kurios jam galioja, blogai – kurios iš jų neatliktos
export const bandymoKodas = x => x.rink ?? kodas(senasis());
export function vertintas(x) {
  const k = bandymoKodas(x), R = aprasas(k), galimos = []; for (let i = 0; i < TAISYKLIU; i++) if (!(R ?? pradinis()).isj.includes(i) && (x.sc === 'ranka' || i < 11)) galimos.push(i);
  // Senuose įrašuose laiko riba tikrinama iš naujo, nes tada ji keitėsi atskirai
  const b = x.rink ? x.blogai : [...x.blogai.filter(i => i !== LAIKO_TAISYKLE), ...(x.sust != null && x.sust <= senasis().sk.riba ? [] : [LAIKO_TAISYKLE])];
  return { ...x, rk: k, R, taisykles: galimos, blogai: b.filter(i => galimos.includes(i)).sort((p, q) => p - q) };
}
// Perskaičiuoti galima tik tada, kai pati scena buvo tokia pati ir užtenka duomenų. Kitaip – null
export function perskaiciuotas(x, R) {
  const k = bandymoKodas(x), Rx = aprasas(k), sc = x.sc ?? 'diena'; if (!Rx || k === kodas(R) || scenosKodas(Rx, sc) !== scenosKodas(R, sc)) return null; let blogai;
  if (x.f) blogai = vertink(x.f, R, sc).filter(q => !q[1]).map(q => q[0]);
  else { if (sc === 'ranka' || NEPRIVALOMOS.some(i => !R.isj.includes(i)) || ['pirstPries', 'kvepPries', 'evakPries', 'tarp'].some(p => R.par[p] !== Rx.par[p])) return null; blogai = [...x.blogai.filter(i => i !== LAIKO_TAISYKLE), ...(x.sust != null && x.sust <= R.sk.riba ? [] : [LAIKO_TAISYKLE])].sort((p, q) => p - q); }
  return { ...x, blogai, rink: kodas(R), pers: x.pers ?? k };
}
export function perskaiciuotiVisus(R) { let n = 0; isiminti(R); const B = visiBandymai().map(x => { const y = perskaiciuotas(x, R); if (y) n++; return y ?? x; }); if (n) irasyti(B); return n; }

// Perkėlimas tarp įrenginių: bandymai išsaugomi į failą kartu su savo rinkiniais. Iš failo imama tik tai, kas tikrai panašu į bandymą
export function bandymuFailas() { const B = visiBandymai().map(x => ({ ...x, rink: bandymoKodas(x), ...(x.rink ? {} : { blogai: vertintas(x).blogai.concat(x.blogai.filter(i => i !== LAIKO_TAISYKLE)).filter((v, i, a) => a.indexOf(v) === i) }) })), reikia = new Set(B.map(x => x.rink)); return JSON.stringify({ tipas: TIPAS_B, versija: 2, rinkiniai: Object.fromEntries([...reikia].map(k => [k, aprasas(k)]).filter(q => q[1])), bandymai: B }); }
export function ikeltiBandymus(tekstas) {
  let f; try { f = JSON.parse(tekstas); } catch { f = null; } if (f?.tipas !== TIPAS_B || !Array.isArray(f.bandymai)) return null;
  const sk = (v, d) => typeof v === 'number' && v >= 0 && v <= d, did = SKAICIAI.viso[2], raktas = x => `${x.kodas}|${x.kada}`, B = visiBandymai(), yra = new Set(B.map(raktas)); let prideta = 0, buvo = 0, netiko = 0;
  for (const x of f.bandymai.slice(0, 5000)) {
    if (!x || !sk(x.t, did) || !sk(x.kada, 4e12) || !(x.sust == null || sk(x.sust, did)) || !Array.isArray(x.blogai) || !x.blogai.every(i => Number.isInteger(i) && i >= 0 && i < TAISYKLIU)) { netiko++; continue; }
    const n = tvarkytiBandyma(x); if (yra.has(raktas(n))) { buvo++; continue; } yra.add(raktas(n)); B.push(n); prideta++;
  }
  B.sort((a, b) => a.kada - b.kada); if (prideta) irasyti(B.slice(-DAUG));
  if (prideta) { const Z = visiZinomi(); for (const [k, x] of Object.entries(f.rinkiniai && typeof f.rinkiniai === 'object' ? f.rinkiniai : {}).slice(0, 60)) { const { R } = tvarkyti(x); if (kodas(R) === k && !Z.has(k) && k !== PRADINIS_KODAS) isiminti(R); } }
  return { prideta, buvo, netiko, pasalinta: Math.max(0, B.length - DAUG) };
}
export function paskutinisKodas(k) { if (k !== undefined) { try { localStorage.setItem(RAKTAS_KODO, k); } catch { /* */ } return k; } try { return sutvarkytiKoda(localStorage.getItem(RAKTAS_KODO)); } catch { return ''; } }
export function paskutinisRezimas(r) { if (r) rasyti(RAKTAS_REZ, r); return r ?? (skaityti(RAKTAS_REZ, 'm') === 'p' ? 'p' : 'm'); }
