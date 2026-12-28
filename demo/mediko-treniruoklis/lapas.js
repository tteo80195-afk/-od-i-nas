// „Klausimai medikui“: viskas, ką treniruoklyje sugalvojome patys, su vieta atsakymui. Skaičiai ir taisyklės imami iš naudojamo rinkinio, todėl sutampa su programa.
// Tuos pačius tekstus ir numerius rodo instruktoriaus langas „Vertinimo rinkinys“, todėl atsakymą lengva perkelti.
import { KLAUSIMAI, KL_NR, VEIKSMAI, STEBETI, PRADINIO_VARDAS, PAKEISTO_VARDAS, SENO_VARDAS, pradinis, kodas, laikas, reiksme } from './ribos.js';
const VARDAI_EN = { [PRADINIO_VARDAS]: 'Original set', [PAKEISTO_VARDAS]: 'Changed set', [SENO_VARDAS]: 'Earlier settings' };
const min = s => s < 60 ? `${s} s` : laikas(s);

// Kiekvienam klausimui: [antraštė, kaip yra dabar] pagal rinkinį R; j – ar taisyklė išjungta
const LT = {
  t0: R => ['Prieš artindamasis patikrino, ar saugu', R.par.pirstPries ? 'Užskaitoma, jei tai pats pirmas veiksmas arba prieš jį tik užsimautos pirštinės.' : 'Užskaitoma tik tada, kai tai pats pirmas veiksmas.'],
  t1: R => { const p = R.par, g = ['Apsidairyti', 'užsimauti pirštines', p.kvepPries && 'patikrinti kvėpavimą', p.evakPries && 'kviesti evakuaciją'].filter(Boolean); return ['Kraujavimo stabdymas – pirmas gydymo veiksmas', `Turniketas turi būti uždėtas anksčiau, nei ${[!p.kvepPries && 'tikrinamas kvėpavimas', 'dedamas tvarstis', 'užklojama', !p.evakPries && 'kviečiama evakuacija'].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' ar $1')}. ${g.join(', ').replace(/, ([^,]*)$/, ' ir $1')} galima prieš tai.`]; },
  t2: R => ['Turniketas iš karto tinkamoje vietoje', `Tinkama vieta – virš žaizdos, bet ne ant sąnario${R.par.tarp ? '' : ' ir ne tarp sąnario ir žaizdos'}. Vertinamas tik pirmas uždėjimas.`],
  t3: R => [R.sk.riba === 60 ? 'Kraujavimas sustabdytas per pirmąją minutę' : `Kraujavimas sustabdytas per ${laikas(R.sk.riba)}`, `Skaičiuojama nuo scenos pradžios iki svirtelės užfiksavimo. Riba ${laikas(R.sk.riba)}.`],
  t4: () => ['Užrašytas turniketo laikas', 'Užskaitoma, jei užrašyta bet kada iki scenos pabaigos.'],
  t5: () => ['Patikrintas kvėpavimas', 'Užskaitoma, jei patikrinta bet kada, vieną kartą.'],
  t6: () => ['Turniketas patikrintas pakartotinai', 'Užskaitoma, jei patikrinta uždėjus ir pabaigoje turniketas nėra atsileidęs.'],
  t7: () => ['Sužeistasis užklotas nuo šalčio', 'Užskaitoma, jei užklota bet kada.'],
  t8: R => ['Iškviesta evakuacija', `Užskaitoma, jei iškviesta bet kada.${R.par.evakPries ? '' : ' Turi būti po turniketo (2 taisyklė).'}`],
  t9: () => ['Pirštinės užmautos prieš liečiant sužeistąjį', 'Užskaitoma, jei pirštinės užmautos anksčiau nei turniketas, kvėpavimo patikra, tvarstis ar apklotas.'],
  t10: () => ['Žaizda sutvarstyta', 'Užskaitoma, jei tvarstis uždėtas bet kada.'],
  apklotas: R => ['Ar apklotas gali uždengti turniketą?', R.par.apklUzdengia ? 'Dabar apklotas uždengia galūnę kartu su turniketu ir užrašytu laiku. Ar taip galima, ar turniketas turi likti matomas?' : 'Dabar sužeista galūnė lieka neuždengta, turniketas ir užrašytas laikas matomi. Ar taip teisinga?'],
  viso: R => ['Kiek trunka scena', `Evakuacija atvyksta po ${min(R.sk.viso)}, tada scena baigiasi.`],
  sukti: R => ['Svirtelės sukimas', `Pilnų svirtelės apsisukimų, kol kraujavimas sustoja: ${String(R.sk.sukti).replace('.', ',')}. Iki tol jis tolygiai silpnėja.`],
  atsileidzia: R => ['Turniketas atsileidžia', `Praėjus ${min(R.sk.atsileidzia)} nuo sustabdymo turniketas šiek tiek atsileidžia ir kraujas vėl bėga silpniau. Taip nenutinka, jei jis patikrintas praėjus bent ${min(R.sk.patikraPo)}.`],
  bukle: R => ['Sužeistojo būklė', `Stipriai kraujuodamas jis tampa mieguistas maždaug po ${min(R.sk.mieguistas)}, o nebeatsako maždaug po ${min(R.sk.neatsako)}.`],
  trukme: R => { const s = R.sk; return ['Kiek trunka veiksmai', `Apsidairyti ${s.v_saugu} s, pirštinės ${s.v_pirstines} s, užrašyti laiką ${s.v_laikas} s, kvėpavimas ${s.v_kvepavimas} s, tvarstis ${s.v_tvarstis} s, pakartotinė patikra ${s.v_perziura} s, apklotas ${s.v_apklotas} s, evakuacijos kvietimas ${s.v_evakuacija} s. Turniketo laikas – tiek, kiek užtrunka mokinys.`]; },
  seka: () => ['Veiksmų seka', 'Vertinama tik tai, kas parašyta 1 ir 2 taisyklėje, visa kita – bet kokia tvarka. Ar seka turi būti griežtesnė? Kada kviesti evakuaciją?'],
  slaunis: () => ['Žaizda šlaunyje', 'Tinka bet kuri vieta tarp kirkšnies ir žaizdos.'],
  blauzda: R => ['Žaizda blauzdoje arba dilbyje', R.par.tarp ? 'Tinka ir virš sąnario, ir tarp sąnario bei žaizdos. Netinka tik ant kelio ar alkūnės sąnario.' : 'Tinka tik virš kelio ar alkūnės. Uždėjus tarp sąnario ir žaizdos kraujas sustoja, bet vieta laikoma netinkama.'],
  tvarstis: R => ['Tvarstis nesustabdžius kraujo', R.par.tvarstKlaida ? 'Eigoje pažymima kaip klaida: tvarstis permirksta, kraujas bėga toliau.' : 'Klaida nelaikoma, bet tvarstis permirksta ir kraujas bėga toliau.'],
  drabuziai: () => ['Turniketas ant drabužių', 'Turniketas uždedamas ant drabužių, žaizda nenurengiama.'],
  patikra: R => ['Pakartotinė patikra', R.par.patsVerzti ? 'Jei turniketas atsileidęs, patikra tai parodo, o priveržti mokinys turi pats.' : 'Jei turniketas buvo atsileidęs, patikra jį iškart priveržia. Mokiniui veržti iš naujo nereikia.'],
  kvepavimas: () => ['Kvėpavimas', 'Sužeistasis visada kvėpuoja pats, kvėpavimo takai laisvi. Mokiniui užtenka patikrinti.'],
  r_prasme: () => ['Ar tokia situacija prasminga?', `Žaizda dilbyje, sužeistasis iš pradžių kalba. Vėliau jam pablogėja, nors kraujas jau gali būti sustabdytas. Mokinys turi likti šalia, tai pastebėti ir veikti. Iki pablogėjimo perduoti sužeistojo negalima, galima jį stebėti po ${STEBETI} s.`],
  r_vieta: () => ['Turniketas ant rankos', 'Tinka bet kuri žasto vieta nuo peties iki alkūnės. Dėl vietos tarp alkūnės ir žaizdos žiūrėk klausimą apie blauzdą ir dilbį.'],
  r_pablogeja: R => ['Kaip ir kada pablogėja', `Praėjus ${min(R.sk.pablogeja)} nuo scenos pradžios sužeistasis nebekalba, tampa mieguistas, kvėpuoja garsiai ir nelygiai. Priežasties programa nesako.`],
  t11: R => ['Pablogėjus kvėpavimas iš naujo patikrintas', `Užskaitoma, jei kvėpavimas dar kartą patikrintas per ${min(R.sk.reakcija)} nuo pablogėjimo.`],
  t12: R => ['Pablogėjus paverstas ant šono', `Užskaitoma, jei po pablogėjimo paversta ant šono, kad ir kada. Veiksmas trunka ${R.sk.v_sonas} s. Paverstas jis kvėpuoja lygiau. Ar čia tai teisingas veiksmas?`],
};
const EN = {
  t0: R => ['Checked the scene was safe before approaching', R.par.pirstPries ? 'Counted if this is the very first action, or if only gloves were put on before it.' : 'Counted only if this is the very first action.'],
  t1: R => { const p = R.par, g = ['checking the scene', 'putting on gloves', p.kvepPries && 'checking breathing', p.evakPries && 'calling evacuation'].filter(Boolean); return ['Stopping the bleeding was the first treatment', `The tourniquet must be applied before ${[!p.kvepPries && 'checking breathing', 'dressing the wound', 'covering the casualty', !p.evakPries && 'calling evacuation'].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' or $1')}. Allowed before it: ${g.join(', ').replace(/, ([^,]*)$/, ' and $1')}.`]; },
  t2: R => ['Tourniquet in the right position at once', `The right position is above the wound but not on a joint${R.par.tarp ? '' : ' and not between the joint and the wound'}. Only the first placement is assessed.`],
  t3: R => [R.sk.riba === 60 ? 'Bleeding stopped within the first minute' : `Bleeding stopped within ${laikas(R.sk.riba)}`, `Counted from the start of the scene until the windlass is locked. The limit is ${laikas(R.sk.riba)}.`],
  t4: () => ['Tourniquet time written down', 'Counted if written down at any time before the scene ends.'],
  t5: () => ['Breathing checked', 'Counted if checked at any time, once.'],
  t6: () => ['Tourniquet rechecked', 'Counted if rechecked after it was applied and it is not loose at the end.'],
  t7: () => ['Casualty covered against the cold', 'Counted if covered at any time.'],
  t8: R => ['Evacuation called', `Counted if called at any time.${R.par.evakPries ? '' : ' It must come after the tourniquet (rule 2).'}`],
  t9: () => ['Gloves on before touching the casualty', 'Counted if gloves were put on before the tourniquet, the breathing check, the dressing and the blanket.'],
  t10: () => ['Wound dressed', 'Counted if the dressing was applied at any time.'],
  apklotas: R => ['May the blanket cover the tourniquet?', R.par.apklUzdengia ? 'At present the blanket covers the limb together with the tourniquet and the time written on it. Is that acceptable, or must the tourniquet stay visible?' : 'At present the injured limb is left uncovered, so the tourniquet and the time written on it stay visible. Is that right?'],
  viso: R => ['Length of the scene', `Evacuation arrives after ${min(R.sk.viso)} and the scene ends.`],
  sukti: R => ['Turning the windlass', `Full turns of the windlass until the bleeding stops: ${R.sk.sukti}. Until then it weakens steadily.`],
  atsileidzia: R => ['The tourniquet loosens', `${min(R.sk.atsileidzia)} after the bleeding was stopped, the tourniquet loosens slightly and weaker bleeding restarts. This does not happen if it was rechecked at least ${min(R.sk.patikraPo)} after the bleeding stopped.`],
  bukle: R => ['Condition of the casualty', `With heavy bleeding the casualty becomes drowsy after about ${min(R.sk.mieguistas)} and stops responding after about ${min(R.sk.neatsako)}.`],
  trukme: R => { const s = R.sk; return ['How long actions take', `Checking the scene ${s.v_saugu} s, gloves ${s.v_pirstines} s, writing the time ${s.v_laikas} s, breathing ${s.v_kvepavimas} s, dressing ${s.v_tvarstis} s, recheck ${s.v_perziura} s, blanket ${s.v_apklotas} s, calling evacuation ${s.v_evakuacija} s. The tourniquet takes as long as the trainee needs.`]; },
  seka: () => ['Order of actions', 'Only what rules 1 and 2 say is assessed; everything else may come in any order. Should the order be stricter? When should evacuation be called?'],
  slaunis: () => ['Thigh wound', 'Any position between the groin and the wound is accepted.'],
  blauzda: R => ['Lower leg or forearm wound', R.par.tarp ? 'Both above the joint and between the joint and the wound are accepted. Only the knee or elbow joint itself is wrong.' : 'Only above the knee or elbow is accepted. Between the joint and the wound the bleeding stops, but the position counts as wrong.'],
  tvarstis: R => ['Dressing before the bleeding is stopped', R.par.tvarstKlaida ? 'Marked as a mistake in the course of events: the dressing soaks through and the bleeding continues.' : 'Not treated as a mistake, but the dressing soaks through and the bleeding continues.'],
  drabuziai: () => ['Tourniquet over clothing', 'The tourniquet is applied over the clothing; the wound is not exposed.'],
  patikra: R => ['Rechecking', R.par.patsVerzti ? 'If the tourniquet is loose, the recheck shows it and the trainee has to tighten it.' : 'If the tourniquet was loose, the recheck tightens it at once. The trainee does not have to turn the windlass again.'],
  kvepavimas: () => ['Breathing', 'The casualty always breathes unaided with a clear airway. The trainee only needs to check.'],
  r_prasme: () => ['Does this situation make sense?', `Forearm wound; the casualty talks at first. Later his condition gets worse, although the bleeding may already be stopped. The trainee has to stay, notice it and act. The casualty cannot be handed over before that; he can be watched for ${STEBETI} s at a time.`],
  r_vieta: () => ['Tourniquet on the arm', 'Any position on the upper arm between the shoulder and the elbow is accepted. For the position between the elbow and the wound, see the question about the lower leg and forearm.'],
  r_pablogeja: R => ['How and when he gets worse', `${min(R.sk.pablogeja)} after the start of the scene the casualty stops talking, becomes drowsy and breathes noisily and unevenly. The program does not say why.`],
  t11: R => ['Breathing rechecked after he got worse', `Counted if breathing is checked again within ${min(R.sk.reakcija)} of the change.`],
  t12: R => ['Turned onto his side after he got worse', `Counted if he is turned onto his side at any time after the change. The action takes ${R.sk.v_sonas} s. On his side he breathes more evenly. Is this the right action here?`],
};
export const klausimas = (k, id, R) => (k === 'en' ? EN : LT)[id](R);
export const SKYRIAI = {
  lt: { taisykles: 'Vertinimo taisyklės', apklotas: 'Apklotas ir turniketas', ribos: 'Ribos ir laikai', seka: 'Seka, vieta ir supaprastinimai', trecia: 'Trečia situacija: ranka ir vėlesnis pablogėjimas (sugalvota)' },
  en: { taisykles: 'Assessment rules', apklotas: 'Blanket and tourniquet', ribos: 'Limits and times', seka: 'Order, position and simplifications', trecia: 'Third situation: arm wound and a later change for the worse (made up)' },
};
const T = {
  lt: {
    failas: 'klausimai-medikui.html', pavadinimas: 'Klausimai medikui: kovos mediko treniruoklis',
    ispejimas: '<b>Šio treniruoklio medikas dar netikrino.</b> Taisykles, ribas ir laikus sugalvojo programos kūrėjai demonstracijai. Prašome pažymėti, kas tinka, kas ne, ir įrašyti, kaip turi būti.',
    scena: R => `Scena: vienas sužeistasis, viena kojos arba rankos žaizda, stiprus kraujavimas, evakuacija po ${min(R.sk.viso)}. Mokinys pats renkasi veiksmus ir uždeda turniketą. Pabaigoje instruktorius gauna ataskaitą.`,
    rinkinys: 'Lape surašytos rinkinio reikšmės', kodas: 'kodas', kas: 'Kas ir kada atsakė', uzrasyta: 'Jau užrašyta', ats: { tinka: 'tinka', netinka: 'netinka' }, isjungta: 'Dabar ši taisyklė nevertinama.',
    stulpeliai: ['Nr.', 'Kaip yra dabar', 'Tinka', 'Netinka', 'Kaip turi būti'],
    truksta: 'Ko scenoje trūksta arba kas mokytų klaidingai?', eil: ['Vardas, pavardė', 'Kvalifikacija', 'Data', 'Parašas'], galima: 'Ar galima paraiškoje parašyti, kad lapą peržiūrėjote?', taip: 'taip', ne: 'ne',
  },
  en: {
    failas: 'questions-for-the-medic.html', pavadinimas: 'Questions for the medic: combat medic trainer',
    ispejimas: '<b>No medic has reviewed this trainer yet.</b> The rules, limits and times were made up by the developers for a demonstration. Please mark what is right, what is wrong, and write how it should be.',
    scena: R => `Scene: one casualty, one leg or arm wound, heavy bleeding, evacuation after ${min(R.sk.viso)}. The trainee chooses the actions and applies the tourniquet. At the end the instructor gets a report.`,
    rinkinys: 'This sheet shows the values of the set', kodas: 'code', kas: 'Who answered and when', uzrasyta: 'Already written down', ats: { tinka: 'right', netinka: 'wrong' }, isjungta: 'This rule is not assessed at present.',
    stulpeliai: ['No.', 'How it works now', 'Right', 'Wrong', 'How it should be'],
    truksta: 'What is missing from the scene, or would teach something wrong?', eil: ['Name', 'Qualification', 'Date', 'Signature'], galima: 'May the application say that you reviewed this sheet?', taip: 'yes', ne: 'no',
  },
};
const s = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const vardasKalba = (vardas, k) => k === 'en' ? VARDAI_EN[vardas] ?? vardas : vardas;
function kunas(k, R) {
  const L = T[k], D = x => `<span class="k"${x ? ' style="background:#1d2b2b"' : ''}></span>`;
  return `<h1>${L.pavadinimas}</h1><p class="sp">${L.ispejimas}</p><p>${L.scena(R)}</p><p class="maz">${L.rinkinys}: <b>${s(vardasKalba(R.vardas, k))}</b>, ${L.kodas} ${kodas(R)}.${R.kas ? ` ${L.kas}: ${s(R.kas)}.` : ''}</p>` + KLAUSIMAI.map(([sk, kl]) => `<h2>${SKYRIAI[k][sk]}</h2><table style="font-size:9.2pt;line-height:1.3"><colgroup><col style="width:5%"><col style="width:48%"><col style="width:7%"><col style="width:8.5%"><col></colgroup><thead><tr>${L.stulpeliai.map((x, i) => `<th${i === 2 || i === 3 ? ' class="c"' : ''}>${x}</th>`).join('')}</tr></thead><tbody>${kl.map(q => {
    const [a, b] = klausimas(k, q.id, R), at = R.ats[q.id], past = R.past[q.id]; return `<tr${q.svarbu ? ' class="svarbu"' : ''}><td style="height:29pt">${KL_NR.get(q.id)}</td><td><b>${a}${a.endsWith('?') ? '' : '.'}</b> ${q.t != null && R.isj.includes(q.t) ? L.isjungta + ' ' : ''}${b}</td><td class="c">${D(at === 'tinka')}</td><td class="c">${D(at === 'netinka')}</td><td>${past ? `<span class="maz">${L.uzrasyta}:</span> ${s(past)}` : ''}</td></tr>`;
  }).join('')}</tbody></table>`).join('')
    + `<h2>${L.truksta}</h2><table><tr><td style="height:120pt"></td></tr></table><div class="eil">${L.eil.map(x => `<span>${x}: <span class="lin"></span></span>`).join('')}</div><p style="margin-top:8pt">${L.galima} ${D()} ${L.taip} &nbsp; ${D()} ${L.ne}</p>`;
}
export const lapasPagal = R => Object.fromEntries(['lt', 'en'].map(k => [k, { failas: T[k].failas, pavadinimas: T[k].pavadinimas, kunas: kunas(k, R) }]));
// PDF įrankiui (irankiai/lapai-pdf.mjs): lapas pagal pradinį rinkinį
export const klausimaiMedikui = lapasPagal(pradinis());
