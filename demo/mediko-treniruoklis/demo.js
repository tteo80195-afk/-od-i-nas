// Kovos mediko treniruoklis: viena trumpa scena, trys situacijos. Mediko nepatikrinta – tik sąsajos ir ataskaitos idėja.
import { kalba, t } from '../../js/kalba.js';
import * as THREE from 'three';
import { h, pakeisti, slankiklis, pasirinkimas, issaugotiFaila } from '../../js/ui.js';
import { sukurtiPerziura, med, kunas, deze, grupe, apvaliDeze } from '../../js/scena.js';
import { dangus, zeme, zole, medziai, maisai } from '../../js/modeliai/aplinka.js';
import { rodytiLapa } from '../../js/lapas.js';
import { VEIKSMAI, VEIKSMAI_R, STEBETI, ZONOS, sek, laikas, kodas as rinkinioKodas, kopija, vertink, galioja, taisykliuVardai, skirtumai } from './ribos.js';
import { rinkinys, isiminti, visiBandymai, bandymai, issaugotiBandyma, istrintiBandymus, vertintas, perskaiciuotas, perskaiciuotiVisus, bandymuFailas, ikeltiBandymus, sutvarkytiKoda, paskutinisKodas, paskutinisRezimas } from './saugykla.js';
import { SITUACIJA, REZIMAS, laikoJuosta, palyginimas, suvestine, filtrai, filtruoti, csvEilutes, rinkinioZyme, PAVYZDINE } from './ataskaita.js';
import { lapasPagal } from './lapas.js';
import { rinkinioLangas, skirtumuLentele } from './rinkinys.js';
import { suzeistasis } from './figura.js';

// Trys situacijos toje pačioje vietoje. ribos: iki kur „virš žaizdos“ ir kitos vietos (0 – klubas ar petys, 100 – kulkšnis ar riešas)
const SITUACIJOS = {
  diena: { galune: 'koja', zaizda: 38, pradzia: 62, ribos: [[27, 'auksciau'], [43, 'zaizda'], [60, 'sanarys'], [101, 'zemiau']], tekstas: 'Kolega guli už smėlio maišų. Iš dešinės kojos stipriai bėga kraujas.' },
  sutemos: { galune: 'koja', zaizda: 76, pradzia: 90, ribos: [[43, 'auksciau'], [60, 'sanarys'], [66, 'tarp'], [86, 'zaizda'], [101, 'zemiau']], tekstas: 'Temsta. Kolega guli už smėlio maišų, iš dešinės blauzdos stipriai bėga kraujas.' },
  ranka: { galune: 'ranka', zaizda: 80, pradzia: 93, ribos: [[45, 'auksciau'], [60, 'sanarys'], [71, 'tarp'], [89, 'zaizda'], [101, 'zemiau']], tekstas: 'Kolega guli už smėlio maišų ir kalba. Iš dešinės rankos stipriai bėga kraujas. Lik šalia, kol atvyks evakuacija.' },
};
const VAIZDAI = { visa: [0.45, 1.12, 2.02, 0.08, 0.14, -0.05], koja: [0.62, 0.86, 1.02, 0.42, 0.1, 0.1], ranka: [-0.02, 0.88, 1.22, -0.16, 0.08, 0.3], sonas: [0.1, 1.45, 1.75, 0.02, 0.16, -0.05], rankaS: [-0.12, 1.25, 1.02, -0.2, 0.38, 0.02] };
const STILIUS = `
.medt .stat{position:sticky;top:-16px;z-index:4;background:var(--lapas);margin:-16px -16px 0;padding:12px 16px 8px;display:grid;gap:8px;box-shadow:0 6px 8px -8px #0006}
.medt .stat .rodikliai{justify-content:space-between;flex-wrap:nowrap;gap:6px 12px}.medt .stat .rodikliai b{font-size:20px}.medt .stat .rodikliai span{font-size:13px}
.medt .stat .pran{padding:8px 12px;line-height:1.35}.medt .uzuo{border-left:4px solid var(--zalia);padding-left:10px;line-height:1.35;font-weight:560}
.medt .veiksmai{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px}.medt .veiksmai .mygt{padding:6px 8px;font-size:15px;line-height:1.2;min-height:50px;text-align:center}.medt [data-v]{scroll-margin:194px 0 24px}
.medt .veiksmai .kitas{border-color:var(--zalia);box-shadow:0 0 0 2px var(--zalia);color:var(--zalia-tamsi)}
.medt .zem{min-height:44px;padding:4px 12px;font-size:15px;text-align:left}
.medt .skyd{overflow-wrap:anywhere}.medt th{overflow-wrap:normal}.medt h2[tabindex]:focus{outline:none}.medt .moka td.b{background:none}.medt .moka td.b span{display:block;color:#fff;background:#a1312a;border-radius:6px}
.medt .filtrai{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.medt select{min-width:0}
.medt details>summary{cursor:pointer;padding:10px 0;font-weight:640}.medt .atask>summary{padding:8px 0;min-height:48px;gap:8px;font-weight:560;line-height:1.3}.medt .atask>summary::after{margin-left:0;flex:none;width:14px;text-align:center}
.medt .zyme{display:flex;flex-wrap:wrap;gap:4px;justify-content:flex-end;flex:none;max-width:104px}.medt .zyme i{font-style:normal;font-size:12px;font-weight:600;line-height:1.5;padding:1px 7px;border-radius:9px;background:#e4eae7;color:var(--pilka)}.medt .zyme i.taip{background:var(--zalsva);color:var(--zalia-tamsi)}.medt .zyme i.ne{background:var(--blogai-fonas);color:#7c241e}
.medt .klv{display:grid;gap:12px;padding:2px 0 4px}.medt .vrn{display:flex;gap:10px;align-items:center;min-height:44px;cursor:pointer}.medt .vrn input{flex:none;width:22px;height:22px;margin:0}
.medt .skc{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 12px;align-items:center;font-size:15px}.medt .skc>span:last-child{display:flex;align-items:center;gap:8px}.medt .skc input{width:84px}.medt .skc input[aria-invalid=true]{border-color:var(--blogai);border-width:2px}.medt .klaidele{color:var(--blogai)}
.medt textarea{width:100%;font:inherit;padding:8px 10px;border:1px solid #9fb0aa;border-radius:8px;background:#fff;color:inherit;resize:vertical}
.medt .instr{display:grid;gap:10px;border-top:1px solid var(--linija);padding-top:14px}.medt .startas{position:sticky;bottom:-32px;background:var(--lapas);padding:8px 0 12px;margin-bottom:-12px;z-index:2}.medt .startas .mygt{width:100%}
.medt .pasir .mygt{flex:1 1 auto}.medt .visi td{padding-block:6px}
@media(max-width:859px){.medt.be3d{grid-template:minmax(0,1fr)/minmax(0,1fr)!important}.medt.be3d .scena{display:none}}
@media(min-width:860px){.medt .stat{top:-22px;margin:-22px -22px 0;padding:16px 22px 10px}.medt .stat .rodikliai b{font-size:24px}.medt .startas{bottom:-40px}}
@media(max-height:520px){.medt .stat{gap:4px;padding-block:8px 6px;margin-inline:-14px}.medt .stat .rodikliai div{display:flex;gap:5px;align-items:baseline}.medt .stat .rodikliai b{font-size:16px}.medt .stat .rodikliai span{display:none}.medt .stat .pran{padding:5px 10px;font-size:15px}}
@media(max-width:350px){.medt .veiksmai .mygt{font-size:14px;padding:6px 4px}.medt .stat .rodikliai b{font-size:18px}.medt .grupe svg{width:70px}.medt .grupe td,.medt .grupe th,.medt .visi td,.medt .visi th{padding-inline:2px}.medt .visi{font-size:13px}}`;

export default function (vieta) {
  const scena = h('div.scena'), skyd = h('div.skyd'), dalys = h('div.dalys.medt', scena, skyd);
  vieta.append(h('style', STILIUS), dalys);
  const P = sukurtiPerziura(scena, { kamera: [1.5, 2.1, 3.2], taikinys: [0.1, 0.05, 0], fonas: 0xdfe3da, max: 7, min: 0.55, lubos: 1.47 });
  const { scene, camera, valdymas } = P; P.seseliuPlotas(2.6); P.saule.position.set(3.2, 5.4, 3.4); P.saule.shadow.mapSize.set(2048, 2048); P.saule.shadow.normalBias = 0.012; P.saule.intensity = 2.7; scene.fog = new THREE.Fog(0xdfdfd0, 12, 46);

  // Vieta: laukas prie smėlio maišų, kuprinė, dėžės, medžiai tolumoje
  const nelygu = (x, z) => { const r = Math.hypot(x, z); return r < 2.4 ? 0 : Math.min(1, (r - 2.4) / 5) * (Math.sin(x * 0.42) * 0.22 + Math.cos(z * 0.36 + x * 0.2) * 0.26); };
  const dienosD = dangus(), sutemuD = dangus({ virsus: '#1f2c42', vidurys: '#4b566b', horizontas: '#b98a68', saule: null, debesys: 14, sekla: 8 }), zibintas = new THREE.PointLight(0xffd9a0, 0, 7, 1.6); zibintas.position.set(0.7, 1.25, 0.95); scene.add(zibintas, sutemuD);
  scene.add(dienosD, zeme({ h: nelygu }), zole({ n: 1100, plotas: 10, h: nelygu, tuscia: (x, z) => Math.abs(x) < 1.55 && Math.abs(z - 0.05) < 0.85 || z > 1.2 && z < 3.4 && Math.abs(x - 0.4) < 0.8 }), medziai({ h: nelygu, n: 34, r1: 15, r2: 26 }));
  scene.add(maisai([[-2.5, 0.2], [-2.0, -0.85], [-0.9, -1.3], [0.4, -1.35], [1.5, -1.15]], 4), maisai([[2.5, -1.6], [3.4, -1.0]], 2));
  const paklotas = kunas(apvaliDeze(2.45, 0.016, 1.12, 3, 0.008), med(0x6d7a5b, { roughness: 1 }), [0.02, 0.006, 0.03], [0, 0.04, 0]); scene.add(paklotas);
  const kup = grupe(kunas(apvaliDeze(0.46, 0.34, 0.26, 4, 0.06), 0x55654a, [0, 0.17, 0]), kunas(apvaliDeze(0.34, 0.17, 0.08, 4, 0.03), 0x4a5a41, [0, 0.14, 0.15]), kunas(apvaliDeze(0.47, 0.06, 0.27, 3, 0.025), 0x4a5a41, [0, 0.33, 0]), deze(0.03, 0.34, 0.012, 0x39452f, [-0.13, 0.17, 0.137]), deze(0.03, 0.34, 0.012, 0x39452f, [0.13, 0.17, 0.137]), kunas(new THREE.CylinderGeometry(0.052, 0.052, 0.006, 28), 0x2f7d5b, [0, 0.15, 0.192], [Math.PI / 2, 0, 0]), deze(0.056, 0.016, 0.004, 0xf6f6f0, [0, 0.15, 0.197]), deze(0.016, 0.056, 0.004, 0xf6f6f0, [0, 0.15, 0.197]));
  kup.position.set(-0.95, 0.01, 0.98); kup.rotation.y = 0.5; scene.add(kup);
  const dezute = (x, y, z, r, m = 1) => { const g = grupe(kunas(apvaliDeze(0.62, 0.36, 0.42, 3, 0.015), 0x7a6b4c, [0, 0.18, 0]), deze(0.64, 0.03, 0.44, 0x685a3f, [0, 0.27, 0]), deze(0.64, 0.03, 0.44, 0x685a3f, [0, 0.09, 0])); g.position.set(x, y, z); g.rotation.y = r; g.scale.setScalar(m); return g; };
  scene.add(dezute(1.75, 0, -0.62, 0.2), dezute(1.72, 0.36, -0.66, -0.12, 0.8));

  // Sužeistasis: ant nugaros, o trečioje situacijoje gali būti ir paverstas ant šono (antra figūra sukuriama tik jos prireikus)
  const X = Math.PI / 2, gul = suzeistasis('guli'), pagalve = kunas(apvaliDeze(0.2, 0.05, 0.3, 4, 0.024), 0x8a8468, [-0.72, 0.035, 0]); let son = null; scene.add(gul.g, pagalve);
  const sonu = () => { if (!son) { son = suzeistasis('sonu'); son.g.visible = son.apklotas.visible = son.apklotasAtviras.visible = false; scene.add(son.g, son.apklotas, son.apklotasAtviras); } return son; };
  scene.add(gul.apklotas, gul.apklotasAtviras);
  let situacija = 'diena', rodomaSamone = null, b, kamTikslas = null, laisvas = 0, uzdaryta = false;
  const guliSonu = () => situacija === 'ranka' && b?.atlikta.sonas != null, fig = () => guliSonu() ? sonu() : gul, galune = () => fig().galunes[SITUACIJOS[situacija].galune], kojoje = v => galune().vieta(v);
  const zaizda = grupe(kunas(new THREE.SphereGeometry(1, 20, 10), med(0x3f0f0c, { roughness: 0.22 })), kunas(new THREE.SphereGeometry(1, 16, 8), med(0x6e1813, { roughness: 0.18 }), [0.003, 0.003, 0.001])); zaizda.children[0].scale.set(0.021, 0.005, 0.0085); zaizda.children[1].scale.set(0.012, 0.0055, 0.004); scene.add(zaizda);
  const demG = new THREE.CircleGeometry(1, 60), dp = demG.getAttribute('position'); for (let i = 1; i < dp.count; i++) { const k = 1 + Math.sin(i * 0.63) * 0.09 + Math.sin(i * 0.31 + 1) * 0.13; dp.setXY(i, dp.getX(i) * k, dp.getY(i) * k); }
  const bala = kunas(demG, med(0x5e1512, { roughness: 0.14, metalness: 0.05, transparent: true, opacity: 0.94 }), [0, 0.0165, 0], [-X, 0, 0.4]); bala.castShadow = false; scene.add(bala);
  const tvarstis = grupe(kunas(new THREE.CylinderGeometry(1, 1, 0.1, 36, 1, true), med(0xf1ede2, { side: THREE.DoubleSide }), [0, 0, 0], [0, 0, X]), kunas(new THREE.TorusGeometry(1, 0.05, 8, 36), 0xe3dece, [0.028, 0, 0], [0, X, 0]), kunas(new THREE.TorusGeometry(1, 0.05, 8, 36), 0xe3dece, [-0.03, 0, 0], [0, X, 0]), kunas(new THREE.CircleGeometry(1, 28), med(0x7c211d, { roughness: 0.5, transparent: true, opacity: 0.85, side: THREE.DoubleSide })));
  const dangSv = scene.children.find(x => x.isHemisphereLight);
  // Turniketas: diržas, plokštelė, svirtelė, fiksatorius
  const dzS = new THREE.LatheGeometry([[1, -0.019], [1.055, -0.019], [1.055, 0.019], [1, 0.019]].map(([a, b]) => new THREE.Vector2(a, b)), 48), juosta = kunas(dzS, med(0x23282b, { roughness: 0.75, side: THREE.DoubleSide }), [0, 0, 0], [0, 0, X]);
  const svirtele = grupe(kunas(new THREE.CapsuleGeometry(0.0062, 0.125, 6, 12), 0xe2a63a, [0, 0, 0], [X, 0, 0])), virsus = grupe(kunas(apvaliDeze(0.044, 0.008, 0.1, 3, 0.003), 0x15191b, [0, 0.004, 0]), kunas(new THREE.TorusGeometry(0.015, 0.0045, 8, 20, 4.4), 0x15191b, [0, 0.018, 0.052], [X, 0, 0.9]), svirtele); svirtele.position.y = 0.019;
  const zyme = grupe(deze(0.046, 0.003, 0.052, 0xfafaf5, [0, 0.009, -0.075]), deze(0.03, 0.0035, 0.004, 0x2b3a5c, [0, 0.0095, -0.066]), deze(0.03, 0.0035, 0.004, 0x2b3a5c, [0, 0.0095, -0.08])); virsus.add(zyme);
  const uodega = kunas(apvaliDeze(0.036, 0.004, 0.17, 2, 0.002), 0x23282b, [0, 0, 0]); const turniketas = grupe(juosta, virsus, uodega); scene.add(tvarstis, turniketas);

  let R = kopija(rinkinys()), rezimas = paskutinisRezimas();
  const suktiReikia = () => R.sk.sukti * 2; // svirtelės pusės apsisukimai, kad kraujas nustotų bėgti
  function nauja() {
    R = kopija(rinkinys());
    b = { t: 0, eina: false, baigta: false, rez: rezimas, atlikta: {}, eile: [], ivykiai: [], srautai: [], vel: [], kadrai: [], kraujas: 0, vietos: [], pab: null, turn: { yra: false, deda: null, vieta: SITUACIJOS[situacija].pradzia, sukta: 0, fiksuota: false, atsileido: false }, samone: 'atsako' };
  }
  // Viskas, kas priklauso nuo situacijos ir nuo to, kaip žmogus guli
  let vieton = '';
  function sustatyti() {
    const sn = guliSonu(), r = situacija + sn; if (r === vieton) return; vieton = r; const f = fig(), v = SITUACIJOS[situacija].zaizda, q = kojoje(v);
    gul.g.visible = !sn; pagalve.position.y = sn ? 0.055 : 0.035; pagalve.scale.y = sn ? 1.9 : 1; if (son) son.g.visible = sn;
    zaizda.position.copy(q.pav); zaizda.quaternion.copy(q.pasuk); tvarstis.position.set(q.x, q.y, q.z); tvarstis.quaternion.copy(q.kryptis);
    tvarstis.children[0].scale.set(q.r + 0.007, 1, q.r + 0.007); for (const i of [1, 2]) tvarstis.children[i].scale.set(q.r + 0.003, q.r + 0.003, 0.4);
    tvarstis.children[3].scale.set(0.026, 0.02, 1); tvarstis.children[3].position.set(0, (q.r + 0.0125) * Math.cos(q.pokrypis), (q.r + 0.0125) * Math.sin(q.pokrypis)); tvarstis.children[3].rotation.x = -X + q.pokrypis;
    bala.position.set(q.x + 0.02, 0.0165, q.z + q.r + 0.05); f.deme(q.pav);
  }
  function taikytiSituacija(s) {
    situacija = s; const tams = s === 'sutemos'; dienosD.visible = !tams; sutemuD.visible = tams; zibintas.intensity = tams ? 5 : 0; dangSv.intensity = tams ? 0.62 : 2.1; P.saule.intensity = tams ? 0.35 : 2.7; P.saule.color.set(tams ? 0x9db4dd : 0xfff4e2); scene.fog.color.set(tams ? 0x6f6a69 : 0xdfdfd0);
    if (s === 'ranka') setTimeout(() => { if (!uzdaryta) sonu(); }, 400);
  }
  const zona = v => SITUACIJOS[situacija].ribos.find(r => v < r[0])[1], sustoja = z => z === 'auksciau' || z === 'tarp', mokosi = () => b.rez === 'm';
  // Kiek stipriai bėga kraujas (0–1)
  const srautas = () => { const u = b.turn; if (!u.yra || !sustoja(zona(u.vieta))) return 1; const s = Math.min(1, u.sukta / suktiReikia()); return Math.max(0, 1 - s) + (u.atsileido && !R.par.patsVerzti ? 0.45 : 0); };
  const sustabdyta = () => srautas() < 0.02, lygis = s => s < 0.02 ? 0 : s < 0.5 ? 1 : 2;
  const irasyti = (tekstas, tipas = 'veiksmas') => { b.ivykiai.push({ t: b.t, tekstas, tipas }); };
  // Sustabdytas kraujavimas vėl prasidėjo arba vėl liovėsi. Trumpas svirtelės atleidimas veržiant – ta pati pertrauka
  function sektiKrauja() {
    const p = b.vel.at(-1), bega = !sustabdyta(); if (b.atlikta.sustabdyta == null) return;
    if (bega && (!p || p[1] != null)) { if (p && b.turn.deda && b.t - p[1] < 5) p[1] = null; else b.vel.push([b.t, null]); } else if (!bega && p && p[1] == null) p[1] = b.t;
  }
  function praleisti(dt) { // laikas eina, kraujas bėga; juostai įsimenama, kada kaip stipriai
    sektiKrauja(); const s = srautas(), l = lygis(s), p = b.srautai.at(-1), nuo = b.t; b.t = Math.min(R.sk.viso, b.t + dt); b.kraujas += s * (b.t - nuo);
    if (p && p.l === l) p.iki = b.t; else b.srautai.push({ nuo, iki: b.t, l });
    kadras();
  }

  // Kas sekundę įsimenama scena, kad ataskaitoje instruktorius galėtų ją peržiūrėti
  const kadras = () => { const q = b.kadrai.at(-1), k = { t: b.t, kraujas: b.kraujas, samone: b.samone, turn: { ...b.turn }, atlikta: { ...b.atlikta } }; if (q && Math.floor(q.t) === Math.floor(b.t)) b.kadrai[b.kadrai.length - 1] = k; else b.kadrai.push(k); };
  const spaudTekstas = () => ['sustabdytas', 'silpnesnis', 'stiprus'][lygis(srautas())];
  function vaizdas() {
    sustatyti(); const u = b.turn, k = kojoje(u.vieta), v = Math.min(1, u.sukta / suktiReikia()), r = k.r + 0.009 - v * 0.009, f = fig(), dengia = R.par.apklUzdengia, apkl = b.atlikta.apklotas != null && !u.deda;
    turniketas.visible = (u.yra || !!u.deda) && !(apkl && dengia); turniketas.position.set(k.x, k.y, k.z); turniketas.quaternion.copy(k.kryptis);
    juosta.scale.set(r, 1, r); virsus.position.set(0, r * 1.05 * Math.cos(k.pokrypis), r * 1.05 * Math.sin(k.pokrypis)); virsus.rotation.x = k.pokrypis;
    svirtele.rotation.y = -u.sukta * Math.PI; if (guliSonu()) { uodega.position.set(0.004, -r * 0.6, r + 0.022); uodega.rotation.set(X - 0.12, 0, 0); } else { const y0 = -r * 0.55, y1 = -k.y + 0.02, z0 = r * 0.8; uodega.position.set(0.004, (y0 + y1) / 2, z0 + 0.08); uodega.rotation.set(Math.atan2(y0 - y1, 0.16), 0.1, 0); } zyme.visible = b.atlikta.laikas != null;
    tvarstis.visible = b.atlikta.tvarstis != null && !(apkl && dengia); zaizda.visible = b.atlikta.tvarstis == null; tvarstis.children[3].visible = !!b.atlikta.permirko;
    for (const q of [gul, son]) if (q) { q.apklotas.visible = q === f && apkl && dengia; q.apklotasAtviras.visible = q === f && apkl && !dengia; }
    if (apkl && !dengia) f.atidengti(SITUACIJOS[situacija].galune);
    const d = 0.05 + Math.min(0.36, Math.sqrt(b.kraujas / 260) * 0.36); bala.scale.set(d * 1.25, d, 1); f.demesDydis(b.kraujas);
  }

  // Turniketo valdikliai scenoje: tempiama rankenėlė ir sukamas ratas
  const rankenele = h('button.tempti', { type: 'button', hidden: true, 'aria-label': 'Turniketo diržas. Tempk palei galūnę arba naudok rodykles' }, h('span', { 'aria-hidden': 'true' }, '‹'), 'tempk', h('span', { 'aria-hidden': 'true' }, '›'));
  const ratas = h('div.ratas', { hidden: true, tabindex: 0, role: 'slider', 'aria-label': 'Svirtelė. Suk ratu arba spausk rodyklę į dešinę', 'aria-valuemin': 0 });
  ratas.innerHTML = '<svg viewBox="0 0 180 180" aria-hidden="true"><circle cx="90" cy="90" r="74" class="f"/><circle cx="90" cy="90" r="74" class="p" pathLength="100"/><g class="s"><path d="M90 30V150" class="lazda"/><circle cx="90" cy="30" r="19" class="g"/><path d="M83 27a9 9 0 1 1 1 9M83 20v8h8" class="r"/></g></svg>';
  scena.append(rankenele, ratas);
  const lankas = ratas.querySelector('.p'), svyra = ratas.querySelector('.s');
  // Patikroje ratas nerodo, kad jau gana: tai matyti tik iš kraujavimo
  function rodytiRata() { const v = Math.min(1, b.turn.sukta / suktiReikia()); lankas.style.strokeDasharray = `${mokosi() ? v * 100 : 0} 100`; ratas.classList.toggle('gana', mokosi() && sustabdyta()); svyra.setAttribute('transform', `rotate(${b.turn.sukta * 180} 90 90)`); ratas.setAttribute('aria-valuemax', suktiReikia() + 1); ratas.setAttribute('aria-valuenow', b.turn.sukta.toFixed(1)); ratas.setAttribute('aria-valuetext', spaudTekstas()); }
  const v3 = new THREE.Vector3();
  function rankenelesVieta() { if (rankenele.hidden) return; const k = kojoje(b.turn.vieta); v3.set(k.x, k.y + k.r, k.z + 0.02).project(camera); const w = scena.clientWidth, a = scena.clientHeight; rankenele.style.transform = `translate(${Math.max(50, Math.min(w - 50, (v3.x + 1) / 2 * w))}px,${Math.max(8, Math.min(a - 52, (1 - v3.y) / 2 * a - 74))}px) translateX(-50%)`; }
  const spind = new THREE.Raycaster(), plokst = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.2), T = new THREE.Vector3();
  function pagalPirsta(e) { const r = P.renderer.domElement.getBoundingClientRect(); plokst.constant = -galune().aukstis; spind.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera); return spind.ray.intersectPlane(plokst, T); }
  const statyti = v => { b.turn.vieta = Math.max(galune().nuo, Math.min(galune().iki, v)); b.turn.sukta = 0; b.turn.yra = false; turnTekstai(); };
  let tempia = null;
  const pradetiTempti = (e, dx, dz) => { tempia = { id: e.pointerId, dx, dz }; valdymas.enabled = false; };
  rankenele.addEventListener('pointerdown', e => { const p = pagalPirsta(e); if (!p) return; rankenele.setPointerCapture(e.pointerId); const k = kojoje(b.turn.vieta); pradetiTempti(e, k.x - p.x, k.z - p.z); });
  P.renderer.domElement.addEventListener('pointerdown', e => {
    kamTikslas = null; if (b.turn.deda !== 'vieta') return; const p = pagalPirsta(e); if (!p || galune().artimiausia(p.x, p.z)[1] > 0.12) return;
    pradetiTempti(e, 0, 0); judinti(e);
  });
  function judinti(e) { if (!tempia || e.pointerId !== tempia.id) return; const p = pagalPirsta(e); if (p) statyti(galune().artimiausia(p.x + tempia.dx, p.z + tempia.dz)[0]); }
  const baigtiTempti = e => { if (tempia && e.pointerId === tempia.id) { tempia = null; valdymas.enabled = true; } };
  window.addEventListener('pointermove', judinti); window.addEventListener('pointerup', baigtiTempti); window.addEventListener('pointercancel', baigtiTempti);
  rankenele.addEventListener('keydown', e => { const d = { ArrowLeft: -2, ArrowDown: -2, ArrowRight: 2, ArrowUp: 2 }[e.key]; if (d) { e.preventDefault(); statyti(b.turn.vieta + d); } });
  let suka = null; const kampas = e => { const r = ratas.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  function sukti(d) { const u = b.turn; if (u.deda !== 'verzti') return; u.yra = true; u.sukta = Math.max(0, Math.min(suktiReikia() + 1, u.sukta + d)); if (u.sukta >= suktiReikia()) u.atsileido = false; turnTekstai(); }
  ratas.addEventListener('pointerdown', e => { ratas.setPointerCapture(e.pointerId); suka = kampas(e); e.preventDefault(); });
  ratas.addEventListener('pointermove', e => { if (suka == null) return; const k = kampas(e); let d = k - suka; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; suka = k; sukti(d / Math.PI); });
  for (const t of ['pointerup', 'pointercancel']) ratas.addEventListener(t, () => { suka = null; });
  ratas.addEventListener('keydown', e => { const d = { ArrowRight: 0.5, ArrowUp: 0.5, ArrowLeft: -0.5, ArrowDown: -0.5 }[e.key]; if (d) { e.preventDefault(); sukti(d); } });

  // Skydelis. Naujam vaizdui klaviatūros ir ekrano skaitytuvo dėmesys perkeliamas į jo antraštę
  let pirmasKartas = true;
  function rodytiSkyde(...v) { dalys.classList.remove('be3d'); pakeisti(skyd, ...v); skyd.scrollTop = 0; const a = skyd.querySelector('h2'); if (a && !pirmasKartas) { a.tabIndex = -1; a.focus({ preventScroll: true }); } pirmasKartas = false; }
  const rod = { laikas: h('b'), kraujas: h('b'), zmogus: h('b') }, pranesimas = h('p.pran', { 'aria-live': 'polite' }), uzuomina = h('p.uzuo', { 'aria-live': 'polite', hidden: true }), veiksmuVieta = h('div');
  // Patikroje pranešimai nespalvinami: spalva pasakytų, ar gerai
  const pranesti = (t, blogai) => { pranesimas.textContent = t; pranesimas.hidden = false; pranesimas.className = 'pran' + (blogai && mokosi() ? ' blogai' : ''); };
  function rodikliai() { rod.laikas.textContent = laikas(R.sk.viso - sek(b.t)); rod.kraujas.textContent = spaudTekstas(); rod.zmogus.textContent = b.samone; rodytiUzuomina(); }
  const veiksmuSar = () => situacija === 'ranka' ? [...VEIKSMAI, ...VEIKSMAI_R] : VEIKSMAI;

  // Mokymosi užuomina: kas toliau pagal naudojamo rinkinio taisykles. Patikroje jos nėra visai
  function kasToliau() {
    const a = b.atlikta, u = b.turn, g = galioja(R, situacija), yra = i => g.includes(i), tarp = R.par.tarp && SITUACIJOS[situacija].ribos.some(r => r[1] === 'tarp');
    if (u.deda === 'vieta') return sustoja(zona(u.vieta)) && (zona(u.vieta) !== 'tarp' || tarp) ? ['Vieta tinkama. Spausk „Čia, veržti“.'] : ['Perstumk diržą virš žaizdos, bet ne ant sąnario.'];
    if (u.deda === 'verzti') return !sustoja(zona(u.vieta)) ? ['Čia kraujas nesustos. Spausk „Keisti vietą“.'] : sustabdyta() ? ['Kraujas nebebėga. Užfiksuok svirtelę.'] : ['Suk svirtelę, kol kraujas nustos bėgti.'];
    if (yra(0) && a.saugu == null) return ['Pirma apsidairyk, ar saugu.', 'saugu']; if (yra(9) && a.pirstines == null) return ['Užsimauk pirštines.', 'pirstines'];
    if (!sustabdyta()) return a.sustabdyta == null || !u.atsileido ? ['Sustabdyk kraujavimą: uždėk turniketą virš žaizdos.', 'turniketas'] : R.par.patsVerzti && a.rado ? ['Turniketas atsileido. Priveržk jį iš naujo.', 'turniketas'] : ['Kraujas vėl bėga. Patikrink turniketą.', 'perziura'];
    if (b.pab != null && yra(11) && a.kvep2 == null) return ['Pablogėjo. Iš naujo patikrink kvėpavimą.', 'kvepavimas']; if (b.pab != null && yra(12) && a.sonas == null) return ['Paversk sužeistąjį ant šono.', 'sonas'];
    if (yra(4) && a.laikas == null) return ['Užrašyk turniketo laiką.', 'laikas']; if (yra(5) && a.kvepavimas == null) return ['Patikrink kvėpavimą.', 'kvepavimas']; if (a.tvarstis == null) return ['Sutvarstyk žaizdą.', 'tvarstis'];
    if (yra(7) && a.apklotas == null) return ['Užklok nuo šalčio.', 'apklotas']; if (yra(8) && a.evakuacija == null) return ['Iškviesk evakuaciją.', 'evakuacija'];
    if (yra(6) && !(a.perziura > a.sustabdyta + R.sk.patikraPo) && b.t > a.sustabdyta + R.sk.patikraPo) return ['Iš naujo patikrink turniketą.', 'perziura'];
    if (yra(6) && a.perziura == null) return [`Dar kartą patikrink turniketą, kai nuo sustabdymo praeis ${laikas(R.sk.patikraPo)}.`];
    if (situacija === 'ranka' && b.pab == null) return ['Lik šalia ir stebėk sužeistąjį.', 'stebeti']; return ['Viską padarei. Gali perduoti sužeistąjį.', 'baigti'];
  }
  let siulyta; // siūlomas mygtukas telefone parodomas, jei buvo paslinktas už krašto
  function rodytiUzuomina() {
    const [t, id] = mokosi() && b.eina ? kasToliau() : ['']; uzuomina.hidden = !t; if (uzuomina.dataset.t !== t) { uzuomina.dataset.t = t; uzuomina.textContent = t ? 'Užuomina: ' + t : ''; }
    for (const m of veiksmuVieta.querySelectorAll('[data-v]')) { const yra = m.dataset.v === id; if (yra && siulyta !== id && m.offsetParent) m.scrollIntoView({ block: 'nearest' }); m.classList.toggle('kitas', yra && !m.classList.contains('pagr')); } siulyta = id;
  }

  function veiksmas(id) {
    if (b.baigta) return;
    if (id === 'turniketas') { turniketoVieta(); return; }
    const u = b.turn, buvo = b.samone; b.eile.push(id); praleisti(id === 'stebeti' ? STEBETI : R.sk['v_' + id]);
    const negali = (id === 'laikas' || id === 'perziura') && !u.yra || id === 'sonas' && b.pab == null, a = b.atlikta, sust = sustabdyta(), ats = u.atsileido;
    if (!negali && id !== 'stebeti') { a[id] ??= b.t; if (id === 'perziura') { a.perziura = b.t; if (ats && R.par.patsVerzti) a.rado = true; else u.atsileido = false; } if (id === 'kvepavimas' && b.pab != null) a.kvep2 ??= b.t; if (id === 'tvarstis' && !sust) a.permirko = true; }
    const blogai = b.pab != null, kvep = b.samone === 'neatsako' ? 'Neatsako, bet kvėpuoja. Kvėpavimo takai laisvi.' : !blogai ? 'Kvėpuoja pats, kalba trumpais sakiniais.' : a.sonas != null ? 'Kvėpuoja pats, lygiai. Į klausimus neatsako.' : 'Kvėpuoja pats, bet garsiai ir nelygiai. Į klausimus neatsako.';
    const atsakymai = {
      saugu: 'Apsidairei. Šaudymas nutolo, prie sužeistojo eiti galima.',
      pirstines: 'Pirštinės užmautos.',
      laikas: u.yra ? 'Laikas užrašytas ant turniketo, matys ir kitas medikas.' : 'Nėra ką žymėti: turniketas dar neuždėtas.',
      kvepavimas: kvep, stebeti: kvep,
      tvarstis: sust ? 'Žaizda sutvarstyta.' : 'Tvarstis greitai permirksta: kraujas vis dar bėga.',
      perziura: !u.yra ? 'Turniketo dar nėra.' : ats ? R.par.patsVerzti ? 'Turniketas atsileidęs, kraujas vėl bėga. Priveržti reikia pačiam.' : 'Turniketas buvo atsileidęs. Priveržei, kraujas nebebėga.' : sust ? 'Turniketas laikosi.' : 'Turniketas uždėtas, bet kraujas vis dar bėga.',
      apklotas: 'Užklotas nuo šalčio.', evakuacija: 'Evakuacija iškviesta.',
      sonas: negali ? 'Jis kalba ir nori gulėti ant nugaros. Dabar neversi.' : 'Paverstas ant šono. Kvėpuoja lygiau.',
    };
    irasyti(veiksmuSar().find(v => v[0] === id)[1]);
    if (id === 'tvarstis' && !sust && R.par.tvarstKlaida) irasyti('Tvarstis dėtas nesustabdžius kraujavimo', 'klaida');
    if (id === 'sonas' && !negali) kamTikslas = VAIZDAI.sonas;
    pranesti(atsakymai[id], negali || id === 'tvarstis' && !sust || id === 'perziura' && ats && R.par.patsVerzti || buvo !== b.samone);
    mygtukai(); rodikliai(); vaizdas();
  }
  function mygtukai(kur) {
    rankenele.hidden = ratas.hidden = true; b.turn.deda = null; const a = b.atlikta, pries = kur ?? veiksmuVieta.querySelector(':focus')?.dataset.v, kart = ['perziura', 'turniketas', 'stebeti'].concat(situacija === 'ranka' ? 'kvepavimas' : []);
    pakeisti(veiksmuVieta, h('h3', 'Ką darai?'), h('div.veiksmai', veiksmuSar().map(([id, t]) => h('button.mygt', { type: 'button', 'data-v': id, disabled: a[id] != null && !kart.includes(id), onclick: () => veiksmas(id) }, id === 'turniketas' && b.turn.yra ? 'Pataisyti turniketą' : t))),
      h('div.eile', { style: { marginTop: '14px' } }, h('button.mygt.pagr', { type: 'button', 'data-v': 'baigti', onclick: perduoti }, 'Perduoti ir baigti')));
    // Paspaustas mygtukas perpiešiamas, todėl dėmesys grąžinamas jam arba kitam dar galimam veiksmui
    if (pries) { const v = [...veiksmuVieta.querySelectorAll('[data-v]')], i = v.findIndex(m => m.dataset.v === pries); (i < 0 ? v[0] : v.slice(i).find(m => !m.disabled) ?? v[0]).focus({ preventScroll: true }); }
  }
  function perduoti() {
    if (situacija === 'ranka' && b.pab == null) { pranesti('Evakuacija dar neatvyko. Lik su sužeistuoju.'); return; }
    baigti('Perdavei sužeistąjį.');
  }
  // Turniketas dedamas trimis žingsniais: vieta, veržimas, fiksavimas
  let turnTekstai = () => {};
  const koksVaizdas = () => situacija !== 'ranka' ? 'koja' : guliSonu() ? 'rankaS' : 'ranka', visas = () => guliSonu() ? VAIZDAI.sonas : VAIZDAI.visa;
  const zingsniai = n => h('ol.zingsniai', ['Vieta', 'Užveržti', 'Užfiksuoti'].map((t, i) => h('li', { 'aria-current': i === n ? 'step' : null, className: i < n ? 'jau' : '' }, t)));
  let priesDedant = null; // kaip turniketas stovėjo prieš jį taisant: atšaukus viskas grįžta
  function atsaukti() { kamTikslas = visas(); Object.assign(b.turn, priesDedant); mygtukai('turniketas'); vaizdas(); rodikliai(); }
  function turniketoVieta() {
    const u = b.turn; if (!u.deda) priesDedant = { vieta: u.vieta, sukta: u.sukta, yra: u.yra, atsileido: u.atsileido, fiksuota: u.fiksuota }; u.deda = 'vieta'; pranesimas.hidden = true; u.fiksuota = false; kamTikslas = VAIZDAI[koksVaizdas()]; rankenele.hidden = false; ratas.hidden = true;
    const t = h('p', { 'aria-live': 'polite' }), g = galune(), sl = slankiklis('Arba perstumk čia', { min: g.nuo, max: g.iki, value: u.vieta, rodyti: () => '', onchange: v => statyti(v) });
    turnTekstai = () => { const z = ZONOS[zona(u.vieta)], s = `Diržas dabar ${z}.`; if (t.textContent !== s) t.textContent = s; sl.querySelector('input').setAttribute('aria-valuetext', z); sl.nustatyti(u.vieta); vaizdas(); rodikliai(); };
    pakeisti(veiksmuVieta, zingsniai(0), h('p.pran', situacija === 'ranka' ? 'Pirštu patempk diržą palei ranką ten, kur jis turi būti.' : 'Pirštu patempk diržą palei koją ten, kur jis turi būti.'), h('div', { style: { margin: '10px 0' } }, t), h('div.eile', { style: { marginBottom: '14px' } }, h('button.mygt.pagr', { type: 'button', onclick: turniketoVerzimas }, 'Čia, veržti'), h('button.mygt', { type: 'button', onclick: atsaukti }, 'Atšaukti')), sl);
    sl.querySelector('input').setAttribute('aria-label', 'Arba perstumk čia'); // etiketė ui.js tenka <output>, ne laukui
    turnTekstai(); skyd.scrollTop = 0; sl.querySelector('input').focus({ preventScroll: true });
  }
  function turniketoVerzimas() {
    const u = b.turn; u.deda = 'verzti'; u.yra = true; rankenele.hidden = true; ratas.hidden = false; kamTikslas = VAIZDAI[koksVaizdas()];
    const t = h('p', { 'aria-live': 'polite', style: { margin: '10px 0' } }), fiks = h('button.mygt', { type: 'button', onclick: uzfiksuoti }, 'Užfiksuoti svirtelę');
    turnTekstai = () => { const g = sustoja(zona(u.vieta)), gana = g && u.sukta >= suktiReikia(), s = u.sukta < 0.3 ? 'Diržas dar laisvas.' : !g ? 'Suki, bet kraujas bėga taip pat.' : !gana ? 'Kraujas bėga silpniau.' : 'Kraujas nustojo bėgti.'; if (t.textContent !== s) t.textContent = s; fiks.classList.toggle('pagr', !mokosi() || gana); fiks.disabled = u.sukta < 0.3; rodytiRata(); vaizdas(); rodikliai(); };
    pakeisti(veiksmuVieta, zingsniai(1), h('p.pran', 'Suk svirtelę ratu: uždėk pirštą ant geltono rutulio ir vesk aplink.'), t, h('div.eile', fiks, h('button.mygt', { type: 'button', onclick: () => sukti(1) }, 'Pasukti'), h('button.mygt', { type: 'button', onclick: () => { u.sukta = 0; u.yra = false; turniketoVieta(); } }, 'Keisti vietą')));
    turnTekstai(); skyd.scrollTop = 0; ratas.focus({ preventScroll: true });
  }
  function uzfiksuoti() {
    const u = b.turn; praleisti(2); if (b.baigta) return; u.deda = null; u.fiksuota = true; kamTikslas = visas(); rankenele.hidden = ratas.hidden = true;
    const z = zona(u.vieta), gana = u.sukta >= suktiReikia(), gerai = sustoja(z) && gana; b.eile.push('turniketas');
    b.atlikta.turniketas ??= b.t; b.vietos.push(z); if (gerai) { b.atlikta.sustabdyta ??= b.t; delete b.atlikta.rado; }
    irasyti(`Turniketas ${ZONOS[z]}, ${gana ? 'priveržtas' : 'per laisvas'}`, gerai && (z !== 'tarp' || R.par.tarp) ? 'gerai' : 'klaida');
    pranesti(gerai ? 'Kraujavimas sustabdytas.' : 'Turniketas uždėtas, bet kraujas vis dar bėga.', !gerai); mygtukai('turniketas'); vaizdas(); rodikliai(); skyd.scrollTop = 0;
  }

  const faktai = () => { const a = {}; for (const [k, v] of Object.entries(b.atlikta)) if (typeof v === 'number') a[k] = sek(v); return { e: b.eile.slice(0, 80), a, v: [...b.vietos], ats: b.turn.atsileido, pab: sek(b.pab) }; };
  // Bandymo peržiūra: scena atkuriama iš įsimintų sekundžių
  let stabdytiPerziura = () => {};
  function perziura(juosta) {
    const tikras = b, viso = Math.max(1, Math.floor(b.t)); let eina = 0, T0 = viso;
    const kasDabar = h('p.maz', { style: { minHeight: '48px', margin: '4px 0' } });
    const rodyti = s => { T0 = s; if (b !== tikras) return; let k = b.kadrai[0]; for (const q of b.kadrai) if (q.t <= s + 0.99) k = q; else break; if (!k) return;
      const dabar = { turn: b.turn, kraujas: b.kraujas, atlikta: b.atlikta, samone: b.samone }; Object.assign(b, { turn: { ...k.turn }, kraujas: k.kraujas, atlikta: k.atlikta, samone: k.samone }); vaizdas(); const spaud = spaudTekstas(), sam = k.samone; Object.assign(b, dabar); rodomaSamone = s >= viso ? null : sam;
      const iv = b.ivykiai.filter(i => i.t <= s + 0.99).at(-1); kasDabar.replaceChildren(h('b', laikas(s) + ' '), document.createTextNode(iv ? iv.tekstas : ''), h('br'), h('span.pilka', 'Kraujavimas: '), h('span', spaud), h('span.pilka', ', sužeistasis: '), h('span', sam)); juosta?.(s); };
    const sl = slankiklis('Laikas', { min: 0, max: viso, step: 1, value: viso, rodyti: laikas, onchange: v => { stoti(); rodyti(v); } }); sl.querySelector('input').setAttribute('aria-label', 'Laikas');
    const m = h('button.mygt', { type: 'button', onclick: () => { if (eina) return stoti(); if (T0 >= viso) { rodyti(0); sl.nustatyti(0); } m.textContent = 'Stabdyti'; eina = setInterval(() => { if (!m.isConnected) return stoti(); const s = Math.min(viso, T0 + 1); rodyti(s); sl.nustatyti(s); if (s >= viso) stoti(); }, 180); } }, 'Leisti eigą');
    function stoti() { clearInterval(eina); eina = 0; m.textContent = 'Leisti eigą'; }
    stabdytiPerziura = () => { stoti(); rodomaSamone = null; }; rodyti(viso);
    return h('div', sl, kasDabar, h('div.eile', m, h('span.pilka.maz', 'Apie 5 kartus greičiau nei iš tikrųjų.')));
  }
  function baigti(tekstas) {
    if (b.baigta) return; sektiKrauja(); kadras(); b.baigta = true; b.eina = false; b.turn.deda = null; rankenele.hidden = ratas.hidden = true; irasyti(tekstas, 'pabaiga'); vaizdas(); kamTikslas = visas();
    const f = faktai(), visos = vertink(f, R, situacija), galimos = galioja(R, situacija), v = taisykliuVardai(R), eil = visos.filter(q => galimos.includes(q[0])).map(([i, g, k]) => [v[i], g, k]), ger = eil.filter(x => x[1]).length, rk = isiminti(R);
    issaugotiBandyma({ kodas, kada: Date.now(), t: sek(b.t), sust: sek(b.atlikta.sustabdyta), ...(b.vel.length ? { vel: b.vel.map(q => q.map(sek)) } : {}), blogai: visos.filter(q => !q[1]).map(q => q[0]), ...(situacija === 'diena' ? {} : { sc: situacija }), rez: b.rez, rink: rk, f });
    const pastaba = h('textarea', { rows: 3, 'aria-label': 'Instruktoriaus pastaba' }), juostosV = h('div'), perzV = h('div.perziura'), palyg = h('div');
    const klaidos = ger === eil.length ? h('p.pran', 'Klaidų pagal šio rinkinio taisykles nerasta.') : h('table', eil.filter(x => !x[1]).map(([n, , k]) => h('tr', h('td', h('b', { style: { fontWeight: 560 } }, n), h('br'), h('span.maz', { style: { color: 'var(--blogai)' } }, k)))));
    const eiga = h('ol.ivykiai', b.ivykiai.map(i => h('li', { className: i.tipas === 'klaida' ? 'klaida' : '' }, h('span.sk', laikas(i.t)), h('span', i.tekstas))));
    const suv = h('div.rodikliai', h('div', h('b', `${ger} iš ${eil.length}`), h('span', 'atlikta tinkamai')), h('div', h('b', b.atlikta.sustabdyta != null ? laikas(b.atlikta.sustabdyta) : 'ne'), h('span', 'kraujavimas sustabdytas')), b.vel.length > 0 && h('div', { style: b.vel.at(-1)[1] == null ? { color: 'var(--blogai)' } : {} }, h('b', laikas(b.vel[0][0])), h('span', { style: { color: 'inherit' } }, b.vel.at(-1)[1] == null ? 'vėl prasidėjo' : `vėl prasidėjo, sustabdytas ${laikas(b.vel.at(-1)[1])}`)), h('div', h('b', laikas(b.t)), h('span', 'trukmė')));
    const kas = h('table.kas', [['Situacija', h('span', SITUACIJA[situacija])], ['Režimas', h('span', REZIMAS[b.rez])], ['Rinkinys', rinkinioZyme(R)], R.kas.trim() && ['Kas ir kada atsakė', h('span', { translate: false }, R.kas)]].filter(Boolean).map(([a, x]) => h('tr', h('td.pilka', a), h('td', x))));
    const mano = b, rodytiPal = () => pakeisti(palyg, palyginimas(bandymai(kodas).map(vertintas), () => { istrintiBandymus(kodas); rodytiPal(); }));
    rodytiSkyde(h('h2', kodas ? `Ataskaita instruktoriui: ${kodas}` : 'Ataskaita instruktoriui'), kas, suv, h('h3', 'Klaidos'), klaidos,
      ger > 0 && h('details', h('summary', `Atlikta tinkamai (${ger})`), h('table', eil.filter(x => x[1]).map(([n]) => h('tr', h('td', n))))),
      h('h3', 'Laiko juosta'), juostosV, h('h3.perziura', 'Bandymo peržiūra'), perzV, h('details', h('summary', 'Visa eiga'), eiga),
      skirtumai(R).length > 0 && h('details', h('summary', 'Kuo rinkinys skiriasi nuo pradinio'), skirtumuLentele(R)),
      h('h3', 'Bandymų palyginimas'), palyg, h('label.laukas', h('span', 'Instruktoriaus pastaba'), pastaba),
      h('div.eile', h('button.mygt.pagr', { type: 'button', onclick: ivadas }, 'Bandyti dar kartą'), h('button.mygt', { type: 'button', onclick: () => grupe2() }, 'Grupės suvestinė'), h('button.mygt', { type: 'button', onclick: () => atsisiusti(pastaba.value) }, 'Atsisiųsti ataskaitą')));
    perzV.append(perziura(laikoJuosta(juostosV, mano, R.sk.viso, galimos.includes(3) ? R.sk.riba : null))); rodytiPal();
  }
  function atsisiusti(pastaba) {
    const saugus = s => s.replace(/[<&]/g, c => ({ '<': '&lt;', '&': '&amp;' })[c]);
    const html = `<!doctype html><html lang="${document.documentElement.lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${skyd.querySelector('h2').textContent}</title><style>body{font:16px/1.5 system-ui,sans-serif;max-width:760px;margin:32px auto;padding:0 16px;color:#1d2b2b}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #d5dedb;padding:6px 8px;text-align:left;vertical-align:top}.kas td:first-child{width:180px;color:#53645f}.sk{text-align:right}.rodikliai{display:flex;flex-wrap:wrap;gap:28px}.rodikliai div{display:grid}.rodikliai b{font-size:26px}ol.ivykiai{padding:0;list-style:none}ol.ivykiai li{display:flex;gap:12px}.klaida{color:#a1312a}.legenda{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:14px}.legenda span{display:inline-flex;align-items:center;gap:6px}.legenda i{width:12px;height:10px}.dvi{display:flex;gap:24px}.dvi figure{margin:0;width:220px}summary{font-weight:650;margin-top:14px}.isp{background:#fbe9d3;padding:10px}button,.info{display:none}@media print{body{margin:0}}</style><p class="isp">${vieta.closest('.demo')?.querySelector('.ispejimas>span')?.textContent ?? t('Demonstracija, mediko nepatikrinta, nesimokykite iš jos gelbėti.')}</p>${[...skyd.children].filter(e => !e.matches('.eile,label,.perziura')).map(e => { const k = e.cloneNode(true); k.querySelectorAll('details').forEach(d => { d.open = true; }); if (k.matches('details')) k.open = true; return k.outerHTML; }).join('')}<h3>${t('Instruktoriaus pastaba')}</h3><p>${saugus(pastaba || '–')}</p></html>`;
    issaugotiFaila('mediko-ataskaita.html', html, 'text/html;charset=utf-8');
  }

  const be3d = () => dalys.classList.add('be3d'); // telefone instruktoriaus langams reikia viso ekrano, scena ten nereikalinga
  const spausdinti = () => rodytiLapa(vieta, 'Klausimai medikui', lapasPagal(rinkinys()));
  let kodas = paskutinisKodas();
  const isValyti = () => { stabdytiPerziura(); nauja(); vaizdas(); kamTikslas = VAIZDAI.visa; rankenele.hidden = ratas.hidden = true; };
  function ivadas() {
    isValyti(); const visi = visiBandymai(), kodai = [...new Set(visi.map(x => x.kodas).filter(Boolean))].slice(-8), apr = h('p'), sugalv = h('p.pran.ispeja', 'Šią situaciją ir jos eigą sugalvojome patys. Medikas jos netikrino.'), rezT = h('p.pilka.maz');
    const rasytiSit = () => { apr.replaceChildren(h('span', SITUACIJOS[situacija].tekstas), ' ', h('span', `Evakuacija atvyks po ${laikas(R.sk.viso)}.`)); sugalv.hidden = situacija !== 'ranka'; }, rasytiRez = () => { rezT.textContent = rezimas === 'm' ? 'Rodoma trumpa užuomina, kas toliau.' : 'Jokių užuominų. Taip tikrinama, ką mokinys moka.'; };
    const sit = pasirinkimas(Object.entries(SITUACIJA), situacija, s => { taikytiSituacija(s); nauja(); vaizdas(); rasytiSit(); }, 'Situacija'), rz = pasirinkimas([['m', 'Mokymasis'], ['p', 'Patikra']], rezimas, r => { rezimas = paskutinisRezimas(r); nauja(); rasytiRez(); }, 'Režimas'); sit.classList.add('pasir'); rz.classList.add('pasir'); rasytiSit(); rasytiRez();
    const prad = h('button.mygt.pagr', { type: 'submit' }), rasyti = () => { const n = bandymai(kodas).length; prad.textContent = n ? `Pradėti ${n + 1}-ą bandymą` : 'Pradėti sceną'; };
    const iv = h('input', { type: 'text', value: kodas, autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, placeholder: 'A1', style: { width: '120px' }, oninput: () => { const s = sutvarkytiKoda(iv.value); if (s !== iv.value) iv.value = s; kodas = s; rasyti(); } }); rasyti();
    rodytiSkyde(h('h2', 'Scena: vienas sužeistasis lauke'),
      h('form', { style: { display: 'grid', gap: '14px' }, onsubmit: e => { e.preventDefault(); paskutinisKodas(kodas); pradeti(); } }, apr,
        h('div', h('span', { style: { display: 'block', marginBottom: '6px' } }, 'Situacija'), sit), sugalv, h('div', { style: { display: 'grid', gap: '6px' } }, h('span', 'Režimas'), rz, rezT),
        h('div', { style: { display: 'grid', gap: '6px' } }, h('label.laukas', h('span', 'Mokinio kodas'), iv), h('p.pilka.maz', 'Raidė ir skaičius, pavyzdžiui A1. Vardo nerašyk: kodą išduoda instruktorius. Galima ir be kodo.'),
          kodai.length > 1 && h('div.eile', { role: 'group', 'aria-label': 'Anksčiau naudoti kodai' }, kodai.map(k => h('button.mygt', { type: 'button', style: { minHeight: '44px', padding: '4px 12px' }, onclick: () => { iv.value = kodas = k; rasyti(); } }, k)))),
        h('div.startas', prad)),
      h('p', 'Rinkis veiksmus, o turniketą uždėk pats: patempk jį į vietą ir užsuk svirtelę. Pabaigoje gausi ataskaitą instruktoriui su laiko juosta.'),
      h('div.instr', h('h3', 'Instruktoriui'), h('p.maz', h('span', 'Vertinama pagal:'), ' ', rinkinioZyme(rinkinys())), h('div.eile', h('button.mygt', { type: 'button', onclick: () => rinkinioPuslapis(ivadas, 'Atgal į sceną') }, 'Vertinimo rinkinys'), h('button.mygt', { type: 'button', onclick: () => grupe2() }, 'Grupės suvestinė'), h('button.mygt', { type: 'button', onclick: spausdinti }, 'Klausimai medikui (lapas)')),
        h('p.pilka.maz', 'Pradinės ribos ir taisyklės sugalvotos demonstracijai. Tikram mokymui jas turėtų parengti ir patvirtinti medikai.')));
  }
  const rinkinioPuslapis = (atgal, atgalTekstas) => { isValyti(); rinkinioLangas({ rodyti: (...v) => { rodytiSkyde(...v); be3d(); }, atgal, atgalTekstas, spausdinti }); };

  // Grupės suvestinė ir vieno mokinio kelias. Vienu metu rodomi tik vieno rinkinio bandymai
  const siusti = (v, e) => { const sk = kalba === 'en' ? ',' : ';', cit = s => /[",;\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s, c = x => x?.klaidos ? cit(x.klaidos.map(k => t(k)).join('; ')) : x?.zalias != null ? cit(x.zalias.replace(/^([=+\-@\t])/, "'$1")) : cit(t(String(x))); issaugotiFaila(v, '\ufeff' + e.map(l => l.map(c).join(sk)).join('\r\n'), 'text/csv;charset=utf-8'); };
  function grupe2(pavyzdys = false, zinute = '', f = null) {
    isValyti(); const visi = (pavyzdys ? PAVYZDINE : visiBandymai()).map(vertintas); let tikrai = false;
    const dabar = rinkinioKodas(R), rk = f && visi.some(x => x.rk === f.rk) ? f.rk : visi.some(x => x.rk === dabar) ? dabar : visi.at(-1)?.rk; f = { sc: '', rez: '', ...f, rk };
    let B = filtruoti(visi, f); if (!B.length && visi.length) { f = { rk, sc: '', rez: '' }; B = filtruoti(visi, f); } const V = visi.filter(x => x.rk === rk), kiti = visi.length - V.length, Rf = V[0]?.R, galima = pavyzdys ? 0 : visiBandymai().filter(x => perskaiciuotas(x, R)).length;
    const ikelti = h('input', { type: 'file', accept: '.json,application/json', multiple: true, hidden: true, onchange: async () => {
      let p = 0, bu = 0, ne = 0, sal = 0; const blogi = []; for (const f of ikelti.files) { const r = f.size < 6e6 ? ikeltiBandymus(await f.text()) : null; if (!r) { blogi.push(f.name); continue; } p += r.prideta; bu += r.buvo; ne += r.netiko; sal += r.pasalinta; }
      if (!uzdaryta) grupe2(false, [p + bu + ne > 0 || !blogi.length ? `Pridėta bandymų: ${p}.` : '', bu && `Jau buvo: ${bu}.`, ne && `Netinkamų įrašų praleista: ${ne}.`, sal && `Seniausių bandymų netilpo: ${sal}.`, ...blogi.map(n => `Tai ne treniruoklio bandymų failas: ${n}`)].filter(Boolean));
    } });
    const mokinys = k => { const m = B.filter(x => x.kodas === k), visiJo = visi.filter(x => x.kodas === k); rodytiSkyde(h('div.eile', h('button.mygt', { type: 'button', onclick: () => grupe2(pavyzdys, '', f) }, 'Atgal į grupę')), h('h2', k ? `Mokinys ${k}` : 'Bandymai be kodo'), palyginimas(visiJo, () => { if (pavyzdys) return; istrintiBandymus(k); grupe2(false, '', f); }, pavyzdys, `${m.at(-1).rk}|${m.at(-1).sc ?? 'diena'}|${m.at(-1).rez ?? 'p'}`)); be3d(); };
    rodytiSkyde(h('div.eile', h('button.mygt', { type: 'button', onclick: ivadas }, 'Atgal į sceną'), h('button.mygt', { type: 'button', 'aria-pressed': pavyzdys, onclick: () => grupe2(!pavyzdys) }, 'Pavyzdinė grupė'), h('button.mygt', { type: 'button', onclick: () => rinkinioPuslapis(() => grupe2(), 'Atgal į grupę') }, 'Vertinimo rinkinys')), h('h2', pavyzdys ? 'Pavyzdinės grupės suvestinė' : 'Grupės suvestinė'), zinute && h('div.pran', { role: 'status' }, zinute.map(z => h('p', { style: { margin: 0, overflowWrap: 'anywhere' } }, z))),
      !visi.length && h('p.pran', 'Bandymų dar nėra. Kai mokiniai pabaigs sceną, čia matysi kiekvieno pažangą.'),
      visi.length > 0 && h('p.maz', h('span', 'Vertinta pagal:'), ' ', rinkinioZyme(Rf, rk)), visi.length > 0 && filtrai(visi, f, n => grupe2(pavyzdys, '', n)),
      kiti > 0 && h('div.pran.ispeja', { style: { display: 'grid', gap: '8px' } }, h('p', `Bandymų pagal kitus rinkinius: ${kiti}. Jie čia neįskaičiuoti, nes taisyklės ar ribos skiriasi.`), galima > 0 && h('div', h('button.mygt', { type: 'button', onclick: () => { const n = perskaiciuotiVisus(R); grupe2(false, [`Perskaičiuota bandymų: ${n}. Jie pažymėti ataskaitoje ir CSV faile.`]); } }, `Perskaičiuoti pagal dabartinį rinkinį (${galima})`), h('p.maz', { style: { marginTop: '6px' } }, 'Perskaičiuojami tik tie, kurių scena buvo tokia pati.'))),
      B.length > 0 && suvestine(B, { pavyzdys, atidaryti: mokinys }),
      !pavyzdys && visi.length > 0 && h('div.eile', h('button.mygt', { type: 'button', onclick: () => siusti('grupes-suvestine.csv', csvEilutes(visi)) }, 'Atsisiųsti visus bandymus (CSV)'), h('button.mygt.tekst', { type: 'button', onclick: e => { if (!tikrai) { tikrai = true; e.target.textContent = 'Tikrai ištrinti visus bandymus?'; return; } istrintiBandymus(); grupe2(); } }, 'Ištrinti visus')),
      !pavyzdys && h('div', h('h3', 'Keli įrenginiai'), h('p.pilka.maz', 'Jei mokiniai naudoja kelis telefonus, kiekviename išsaugok bandymų failą ir visus įkelk čia. Tas pats bandymas du kartus neįrašomas.'), h('div.eile', { style: { marginTop: '8px' } }, h('button.mygt', { type: 'button', onclick: () => ikelti.click() }, 'Įkelti bandymų failus'), visi.length > 0 && h('button.mygt', { type: 'button', onclick: () => issaugotiFaila('treniruoklio-bandymai.json', bandymuFailas(), 'application/json') }, 'Išsaugoti bandymų failą'), ikelti)),
      !pavyzdys && h('p.pilka.maz', 'Duomenys laikomi tik šiame įrenginyje. Į kitą jie patenka tik tada, kai pats perneši failą.')); be3d();
  }
  function pradeti() {
    nauja(); b.eina = true; irasyti('Scenos pradžia', 'pradzia');
    rodytiSkyde(h('div.stat', h('div.rodikliai', h('div', rod.laikas, h('span', 'liko laiko')), h('div', rod.kraujas, h('span', 'kraujavimas')), h('div', rod.zmogus, h('span', 'sužeistasis'))), pranesimas, uzuomina), veiksmuVieta);
    pranesti(situacija === 'ranka' ? '„Mano ranka!“ – šaukia kolega.' : '„Mano koja!“ – šaukia kolega.'); mygtukai('saugu'); rodikliai(); vaizdas();
  }
  function eiga(dt) {
    if (!b.eina) return;
    const buvo = b.t, a = b.atlikta, s = R.sk; praleisti(dt);
    if (a.sustabdyta != null && !b.sugedo && !b.turn.deda && sustabdyta() && b.t - a.sustabdyta > s.atsileidzia && !(a.perziura > a.sustabdyta + s.patikraPo)) { b.sugedo = true; b.turn.atsileido = true; if (R.par.patsVerzti) b.turn.sukta = suktiReikia() * 0.55; irasyti('Turniketas šiek tiek atsileido', 'ivykis'); pranesti(b.atlikta.apklotas != null && R.par.apklUzdengia ? 'Pro apkloto kraštą ryškėja šviežias kraujas.' : 'Vėl ryškėja šviežias kraujas.', true); }
    if (situacija === 'ranka' && b.pab == null && b.t > s.pablogeja) { b.pab = b.t; irasyti('Sužeistajam pablogėjo: nebekalba, kvėpuoja garsiai ir nelygiai', 'ivykis'); pranesti('Kolega nebekalba. Kvėpuoja garsiai ir nelygiai.', true); }
    const sm = b.kraujas > s.neatsako ? 'neatsako' : b.kraujas > s.mieguistas || b.pab != null ? 'mieguistas' : 'atsako';
    if (sm !== b.samone) { const pab = b.pab === b.t && sm === 'mieguistas'; b.samone = sm; if (!pab) { irasyti(sm === 'mieguistas' ? 'Sužeistasis tapo mieguistas' : 'Sužeistasis nebeatsako', 'ivykis'); pranesti(sm === 'mieguistas' ? 'Kolega kalba vis lėčiau ir merkia akis.' : 'Kolega nebeatsako.', true); } rodikliai(); }
    if (Math.floor(buvo) !== Math.floor(b.t)) { rodikliai(); vaizdas(); }
    if (b.t >= s.viso) baigti('Laikas baigėsi, atvyko evakuacija.');
  }
  // Esc dedant turniketą grąžina prie veiksmų, o scenos viduryje netyčia jos neuždaro
  const klavisas = e => { if (e.key !== 'Escape' || !b.eina || document.querySelector('dialog[open]')) return; e.stopImmediatePropagation(); e.preventDefault(); if (b.turn.deda) atsaukti(); };
  document.addEventListener('keydown', klavisas, true);
  const A = new THREE.Vector3(), B = new THREE.Vector3(); let mirk = 0;
  P.kadras((dt, t) => {
    eiga(dt);
    const zm = fig().zm, sq = rodomaSamone ?? b.samone, sunku = b.pab != null && !guliSonu() && sq !== 'atsako', g = sunku ? Math.sin(t * 3.4) * (0.55 + 0.45 * Math.sin(t * 0.9)) : Math.sin(t * (sq === 'atsako' ? 2.9 : 1.5)); zm.kvepuoti(0.5 + g * 0.5 * (sq === 'atsako' || sunku ? 1 : 0.6));
    if (guliSonu()) zm.galva.rotation.set(0, -0.8, -0.32); else { laisvas += ((sq === 'atsako' ? Math.sin(t * 0.8) * 0.28 : 0.32) - laisvas) * Math.min(1, dt * 2); zm.galva.rotation.y = laisvas; } mirk = t % 4.2; zm.uzmerkti(sq === 'neatsako' || mirk < 0.13 || sq === 'mieguistas' && t % 5 < 2.6);
    if (kamTikslas) { const k = camera.aspect < 1.2 && (kamTikslas === VAIZDAI.visa || kamTikslas === VAIZDAI.sonas) ? 1.18 : 1, d = 1 - Math.exp(-dt * 4); A.set(...kamTikslas.slice(0, 3)); B.set(...kamTikslas.slice(3)); A.sub(B).multiplyScalar(k).add(B); camera.position.lerp(A, d); valdymas.target.lerp(B, d); if (camera.position.distanceTo(A) < 0.015) kamTikslas = null; }
    rankenelesVieta();
  });
  ivadas();
  vieta.testas = { pridetiLaiko: s => { for (let i = 0; i < s * 4; i++) eiga(0.25); }, b: () => b, P, R: () => R, faktai };
  return () => { uzdaryta = true; stabdytiPerziura(); document.removeEventListener('keydown', klavisas, true); window.removeEventListener('pointermove', judinti); window.removeEventListener('pointerup', baigtiTempti); window.removeEventListener('pointercancel', baigtiTempti); P.uzdaryti(); };
}
