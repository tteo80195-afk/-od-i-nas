// „Klausimai medikui“: viskas, ką treniruoklyje sugalvojome patys, su vieta atsakymui. Skaičiai imami iš ribos.js, todėl sutampa su programa.
import { VEIKSMAI, IS_VISO, REIKIA_SUKTI, ATSILEIDZIA_PO, PATIKRA_PO, MIEGUISTAS, NEATSAKO } from './ribos.js';
const min = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, tr = id => VEIKSMAI.find(v => v[0] === id)[2], suk = REIKIA_SUKTI / 2;

const T = {
  lt: {
    failas: 'klausimai-medikui.html', pavadinimas: 'Klausimai medikui: kovos mediko treniruoklis',
    ispejimas: '<b>Šio treniruoklio medikas dar netikrino.</b> Taisykles, ribas ir laikus sugalvojo programos kūrėjai demonstracijai. Prašome pažymėti, kas tinka, kas ne, ir įrašyti, kaip turi būti.',
    scena: `Scena: vienas sužeistasis, viena kojos žaizda, stiprus kraujavimas, ${IS_VISO / 60} minutės iki evakuacijos. Mokinys pats renkasi veiksmus ir uždeda turniketą. Pabaigoje instruktorius gauna ataskaitą.`,
    stulpeliai: ['Nr.', 'Kaip yra dabar', 'Tinka', 'Netinka', 'Kaip turi būti'], vieta: 'Atsakymas',
    skyriai: [
      ['Devynios vertinimo taisyklės', [
        ['Prieš artindamasis patikrino, ar saugu', 'Užskaitoma tik tada, kai tai pats pirmas veiksmas.'],
        ['Kraujavimo stabdymas – pirmas gydymo veiksmas', 'Turniketas turi būti uždėtas anksčiau, nei tikrinamas kvėpavimas, dedamas tvarstis, užklojama ar kviečiama evakuacija. Apsidairyti ir užsimauti pirštines galima prieš tai.'],
        ['Turniketas iš karto tinkamoje vietoje', 'Tinkama vieta – virš žaizdos, bet ne ant sąnario. Vertinamas tik pirmas uždėjimas.'],
        ['Kraujavimas sustabdytas per pirmąją minutę', 'Skaičiuojama nuo scenos pradžios iki svirtelės užfiksavimo. Riba 1:00, instruktorius ją gali pakeisti.'],
        ['Užrašytas turniketo laikas', 'Užskaitoma, jei užrašyta bet kada iki scenos pabaigos.'],
        ['Patikrintas kvėpavimas', 'Užskaitoma, jei patikrinta bet kada, vieną kartą.'],
        ['Turniketas patikrintas pakartotinai', 'Užskaitoma, jei patikrinta uždėjus ir pabaigoje turniketas nėra atsileidęs.'],
        ['Sužeistasis užklotas nuo šalčio', 'Užskaitoma, jei užklota bet kada.'],
        ['Iškviesta evakuacija', 'Užskaitoma, jei iškviesta bet kada. Turi būti po turniketo (2 taisyklė).'],
      ]],
      ['Apklotas ir turniketas', [['Ar apklotas gali uždengti turniketą?', 'Dabar apklotas uždengia koją kartu su turniketu ir užrašytu laiku. Ar taip galima, ar turniketas turi likti matomas?', 1]]],
      ['Ribos ir laikai', [
        ['Svirtelės sukimas', `Kraujavimas sustoja po ${suk} pilnų svirtelės apsisukimų. Iki tol jis tolygiai silpnėja.`],
        ['Turniketas atsileidžia', `Praėjus ${min(ATSILEIDZIA_PO)} nuo sustabdymo turniketas šiek tiek atsileidžia ir kraujas vėl bėga silpniau. Taip nenutinka, jei jis patikrintas praėjus bent ${PATIKRA_PO} s.`],
        ['Sužeistojo būklė', `Stipriai kraujuodamas jis tampa mieguistas maždaug po ${min(MIEGUISTAS)}, o nebeatsako maždaug po ${min(NEATSAKO)}.`],
        ['Kiek trunka veiksmai', `Apsidairyti ${tr('saugu')} s, pirštinės ${tr('pirstines')} s, užrašyti laiką ${tr('laikas')} s, kvėpavimas ${tr('kvepavimas')} s, tvarstis ${tr('tvarstis')} s, pakartotinė patikra ${tr('perziura')} s, apklotas ${tr('apklotas')} s, evakuacijos kvietimas ${tr('evakuacija')} s. Turniketo laikas – tiek, kiek užtrunka mokinys.`],
      ]],
      ['Seka, vieta ir supaprastinimai', [
        ['Veiksmų seka', 'Vertinama tik tiek: pirma apsidairyti, tada turniketas, o visa kita po jo bet kokia tvarka. Ar seka turi būti griežtesnė? Kada kviesti evakuaciją?'],
        ['Žaizda šlaunyje', 'Tinka bet kuri vieta tarp kirkšnies ir žaizdos.'],
        ['Žaizda blauzdoje', 'Tinka ir virš kelio, ir tarp kelio bei žaizdos. Netinka tik ant kelio sąnario.'],
        ['Tvarstis nesustabdžius kraujo', 'Laikoma klaida: tvarstis permirksta, kraujas bėga toliau.'],
        ['Pirštinės', `Galima užsimauti (${tr('pirstines')} s), bet nei jų buvimas, nei nebuvimas nevertinamas.`],
        ['Turniketas ant drabužių', 'Turniketas uždedamas ant kelnių, žaizda nenurengiama.'],
        ['Pakartotinė patikra', 'Jei turniketas buvo atsileidęs, patikra jį iškart priveržia. Mokiniui veržti iš naujo nereikia.'],
        ['Kvėpavimas', 'Sužeistasis visada kvėpuoja pats, kvėpavimo takai laisvi. Mokiniui užtenka patikrinti.'],
      ]],
    ],
    truksta: 'Ko scenoje trūksta arba kas mokytų klaidingai?', kas: ['Vardas, pavardė', 'Kvalifikacija', 'Data', 'Parašas'], galima: 'Ar galima paraiškoje parašyti, kad lapą peržiūrėjote?', taip: 'taip', ne: 'ne',
  },
  en: {
    failas: 'questions-for-the-medic.html', pavadinimas: 'Questions for the medic: combat medic trainer',
    ispejimas: '<b>No medic has reviewed this trainer yet.</b> The rules, limits and times were made up by the developers for a demonstration. Please mark what is right, what is wrong, and write how it should be.',
    scena: `Scene: one casualty, one leg wound, heavy bleeding, ${IS_VISO / 60} minutes until evacuation. The trainee chooses the actions and applies the tourniquet. At the end the instructor gets a report.`,
    stulpeliai: ['No.', 'How it works now', 'Right', 'Wrong', 'How it should be'], vieta: 'Answer',
    skyriai: [
      ['The nine assessment rules', [
        ['Checked the scene was safe before approaching', 'Counted only if this is the very first action.'],
        ['Stopping the bleeding was the first treatment', 'The tourniquet must be applied before checking breathing, dressing the wound, covering the casualty or calling evacuation. Checking the scene and putting on gloves may come first.'],
        ['Tourniquet in the right position at once', 'The right position is above the wound but not on a joint. Only the first placement is assessed.'],
        ['Bleeding stopped within the first minute', 'Counted from the start of the scene until the windlass is locked. The limit is 1:00; the instructor can change it.'],
        ['Tourniquet time written down', 'Counted if written down at any time before the scene ends.'],
        ['Breathing checked', 'Counted if checked at any time, once.'],
        ['Tourniquet rechecked', 'Counted if rechecked after it was applied and it is not loose at the end.'],
        ['Casualty covered against the cold', 'Counted if covered at any time.'],
        ['Evacuation called', 'Counted if called at any time. It must come after the tourniquet (rule 2).'],
      ]],
      ['Blanket and tourniquet', [['May the blanket cover the tourniquet?', 'At present the blanket covers the leg together with the tourniquet and the time written on it. Is that acceptable, or must the tourniquet stay visible?', 1]]],
      ['Limits and times', [
        ['Turning the windlass', `Bleeding stops after ${suk} full turns of the windlass. Until then it weakens steadily.`],
        ['The tourniquet loosens', `${min(ATSILEIDZIA_PO)} after the bleeding was stopped, the tourniquet loosens slightly and weaker bleeding restarts. This does not happen if it was rechecked at least ${PATIKRA_PO} s after the bleeding stopped.`],
        ['Condition of the casualty', `With heavy bleeding the casualty becomes drowsy after about ${min(MIEGUISTAS)} and stops responding after about ${min(NEATSAKO)}.`],
        ['How long actions take', `Checking the scene ${tr('saugu')} s, gloves ${tr('pirstines')} s, writing the time ${tr('laikas')} s, breathing ${tr('kvepavimas')} s, dressing ${tr('tvarstis')} s, recheck ${tr('perziura')} s, blanket ${tr('apklotas')} s, calling evacuation ${tr('evakuacija')} s. The tourniquet takes as long as the trainee needs.`],
      ]],
      ['Order, position and simplifications', [
        ['Order of actions', 'Only this is assessed: check the scene first, then the tourniquet, then everything else in any order. Should the order be stricter? When should evacuation be called?'],
        ['Thigh wound', 'Any position between the groin and the wound is accepted.'],
        ['Lower leg wound', 'Both above the knee and between the knee and the wound are accepted. Only the knee joint itself is wrong.'],
        ['Dressing before the bleeding is stopped', 'Treated as a mistake: the dressing soaks through and the bleeding continues.'],
        ['Gloves', `They can be put on (${tr('pirstines')} s), but wearing or not wearing them is not assessed.`],
        ['Tourniquet over clothing', 'The tourniquet is applied over the trousers; the wound is not exposed.'],
        ['Rechecking', 'If the tourniquet was loose, the recheck tightens it at once. The trainee does not have to turn the windlass again.'],
        ['Breathing', 'The casualty always breathes unaided with a clear airway. The trainee only needs to check.'],
      ]],
    ],
    truksta: 'What is missing from the scene, or would teach something wrong?', kas: ['Name', 'Qualification', 'Date', 'Signature'], galima: 'May the application say that you reviewed this sheet?', taip: 'yes', ne: 'no',
  },
};
function kunas(L) {
  let nr = 0; const D = '<span class="k"></span>';
  return `<h1>${L.pavadinimas}</h1><p class="sp">${L.ispejimas}</p><p>${L.scena}</p>` + L.skyriai.map(([v, e]) => `<h2>${v}</h2><table><colgroup><col style="width:6%"><col style="width:42%"><col style="width:7.5%"><col style="width:8.5%"><col></colgroup><thead><tr>${L.stulpeliai.map((s, i) => `<th${i === 2 || i === 3 ? ' class="c"' : ''}>${s}</th>`).join('')}</tr></thead><tbody>${e.map(([k, t, sv]) => `<tr${sv ? ' class="svarbu"' : ''}><td style="height:38pt">${++nr}</td><td><b>${k}.</b> ${t}</td><td class="c">${D}</td><td class="c">${D}</td><td></td></tr>`).join('').replaceAll('?.</b>', '?</b>')}</tbody></table>`).join('')
    + `<h2>${L.truksta}</h2><table><tr><td style="height:210pt"></td></tr></table><div class="eil">${L.kas.map(k => `<span>${k}: <span class="lin"></span></span>`).join('')}</div><p style="margin-top:8pt">${L.galima} ${D} ${L.taip} &nbsp; ${D} ${L.ne}</p>`;
}
export const klausimaiMedikui = { lt: { ...T.lt, kunas: kunas(T.lt) }, en: { ...T.en, kunas: kunas(T.en) } };
