// Treniruoklio ribos vienoje vietoje: iš čia jas ima ir scena, ir spausdinamas lapas „Klausimai medikui“.
// Visos sugalvotos demonstracijai, mediko nepatikrintos.
export const IS_VISO = 300;        // scenos trukmė, s
export const REIKIA_SUKTI = 6;     // svirtelės pusės apsisukimai, kad kraujas nustotų bėgti
export const ATSILEIDZIA_PO = 70;  // s nuo sustabdymo iki turniketo atsileidimo
export const PATIKRA_PO = 25;      // tiek s turi praeiti nuo sustabdymo, kad patikra užkirstų kelią atsileidimui
export const MIEGUISTAS = 85, NEATSAKO = 170; // tiek s stipraus kraujavimo iki būklės pokyčio
export const VEIKSMAI = [
  ['saugu', 'Apsidairyti, ar saugu', 4], ['pirstines', 'Užsimauti pirštines', 5], ['turniketas', 'Uždėti turniketą', 0], ['laikas', 'Užrašyti turniketo laiką', 4],
  ['kvepavimas', 'Patikrinti kvėpavimą', 8], ['tvarstis', 'Sutvarstyti žaizdą', 14], ['perziura', 'Iš naujo patikrinti turniketą', 5], ['apklotas', 'Užkloti nuo šalčio', 6], ['evakuacija', 'Kviesti evakuaciją', 8],
];
