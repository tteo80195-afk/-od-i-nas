// Produktai, jų rūšys ir patiekalai. Kiekiai apytiksliai, gramais vienam žmogui.
export const RUSYS = { mesa: 'Mėsa', zuvis: 'Žuvis', pienas: 'Pieno produktai', kiaus: 'Kiaušiniai', darzove: 'Daržovės ir grybai', vaisius: 'Vaisiai ir uogos', kruopos: 'Kruopos ir makaronai', duona: 'Duona', kita: 'Kita' };
// id: [pavadinimas, kiek gramų, kiek dienų dar tinka, lentyna (d – durys, s – stalviršis), vieta, rūšis]
export const PROD = {
  vistiena: ['Vištiena', 400, 2, 1, -0.6, 'mesa'], farsas: ['Malta mėsa', 400, 3, 1, 0, 'mesa'], grybai: ['Grybai', 300, 2, 1, 0.6, 'darzove'], ryziai: ['Virti ryžiai', 350, 2, 2, -0.68, 'kruopos'],
  spinatai: ['Špinatai', 120, 3, 2, -0.2, 'darzove'], agurkai: ['Agurkai', 400, 3, 2, 0.27, 'darzove'], pomidorai: ['Pomidorai', 600, 4, 2, 0.7, 'darzove'], varske: ['Varškė', 400, 4, 3, -0.66, 'pienas'],
  duona: ['Duona', 450, 4, 's', 2, 'duona'], paprika: ['Paprikos', 300, 5, 3, -0.05, 'darzove'], pienas: ['Pienas', 700, 5, 'd', 0.62, 'pienas'], kefyras: ['Kefyras', 1000, 6, 'd', 1.12, 'pienas'],
  grietine: ['Grietinė', 300, 6, 4, -0.66, 'pienas'], suris: ['Sūris', 250, 12, 3, 0.55, 'pienas'], kiausiniai: ['Kiaušiniai', 600, 12, 4, 0.0, 'kiaus'], kopustas: ['Kopūstas', 800, 9, 0, -0.62, 'darzove'],
  morkos: ['Morkos', 600, 10, 0, 0.1, 'darzove'], obuoliai: ['Obuoliai', 700, 12, 4, 0.62, 'vaisius'], bulves: ['Bulvės', 1500, 14, 's', 0, 'darzove'], svogunai: ['Svogūnai', 400, 14, 's', 1, 'darzove'],
};
export const PATIEKALAI = [ // pavadinimas, kiekiai, kas iš spintelės
  ['Vištienos ir daržovių troškinys', { vistiena: 150, morkos: 80, bulves: 200, svogunai: 40 }], ['Kepti ryžiai su kiaušiniu', { ryziai: 170, kiausiniai: 60, morkos: 50, paprika: 50 }], ['Varškėčiai su obuoliais', { varske: 150, kiausiniai: 30, obuoliai: 100 }, 'miltai'],
  ['Makaronai su grybais ir grietine', { grybai: 130, grietine: 60, svogunai: 30 }, 'makaronai'], ['Omletas su špinatais ir sūriu', { kiausiniai: 120, spinatai: 60, suris: 35, pienas: 40 }], ['Bulviniai blynai', { bulves: 300, kiausiniai: 30, svogunai: 30, grietine: 50 }],
  ['Kopūstų troškinys su malta mėsa', { kopustas: 250, farsas: 120, morkos: 50, svogunai: 30 }], ['Daržovių sriuba', { bulves: 150, morkos: 70, kopustas: 120, svogunai: 30 }], ['Kotletai su bulvių koše', { farsas: 130, bulves: 250, pienas: 50, duona: 30, kiausiniai: 15 }],
  ['Šakšuka', { pomidorai: 200, paprika: 80, kiausiniai: 110, svogunai: 30 }], ['Karšti sumuštiniai su sūriu', { duona: 120, suris: 50, pomidorai: 80 }], ['Pomidorų ir agurkų salotos su duona', { pomidorai: 130, agurkai: 120, grietine: 40, duona: 60 }],
  ['Kepta duona kiaušinio plakinyje', { duona: 120, pienas: 80, kiausiniai: 50, obuoliai: 80 }], ['Kefyriniai blynai', { kefyras: 220, kiausiniai: 30, obuoliai: 80 }, 'miltai'], ['Vištiena su keptomis daržovėmis', { vistiena: 160, paprika: 80, pomidorai: 80, bulves: 200 }],
  ['Daržovės iš orkaitės', { bulves: 200, morkos: 80, paprika: 80, pomidorai: 60 }], ['Ryžiai su daržovėmis', { ryziai: 180, paprika: 70, morkos: 50, svogunai: 30 }], ['Bulvių ir grybų troškinys', { bulves: 250, grybai: 100, svogunai: 40 }],
  ['Kopūsto ir obuolio salotos su duona', { kopustas: 150, obuoliai: 60, morkos: 40, duona: 80 }], ['Pomidorų sriuba su duona', { pomidorai: 220, svogunai: 30, duona: 60 }], ['Špinatų ir obuolio salotos su duona', { spinatai: 60, obuoliai: 80, agurkai: 60, duona: 60 }],
  ['Šalta kefyro sriuba su agurkais', { kefyras: 300, agurkai: 100, kiausiniai: 40, bulves: 150 }], ['Špinatų ir varškės apkepas', { varske: 110, spinatai: 50, kiausiniai: 40 }], ['Bulvių ir sūrio apkepas', { bulves: 250, suris: 45, pienas: 90, svogunai: 20 }],
  ['Balandėliai pomidorų padaže', { kopustas: 180, farsas: 100, ryziai: 60, pomidorai: 80, svogunai: 20 }], ['Kugelis su grietine', { bulves: 350, kiausiniai: 40, pienas: 50, svogunai: 25, grietine: 40 }], ['Žemaičių blynai', { bulves: 280, farsas: 90, kiausiniai: 20, grietine: 40 }],
  ['Grybų sriuba', { grybai: 100, bulves: 130, morkos: 40, svogunai: 30, grietine: 30 }], ['Vištienos sriuba su daržovėmis', { vistiena: 100, morkos: 60, bulves: 120, svogunai: 30 }], ['Plovas su vištiena', { vistiena: 110, ryziai: 160, morkos: 70, svogunai: 30 }],
  ['Makaronai su malta mėsa ir pomidorais', { farsas: 110, pomidorai: 130, svogunai: 30 }, 'makaronai'], ['Makaronai su pomidorais ir paprikomis', { pomidorai: 160, paprika: 70, svogunai: 30 }, 'makaronai'], ['Makaronai su varške', { varske: 120, grietine: 40 }, 'makaronai'],
  ['Įdarytos paprikos', { paprika: 160, farsas: 100, ryziai: 70, svogunai: 20 }], ['Lietiniai su varške', { varske: 110, pienas: 140, kiausiniai: 40 }, 'miltai'], ['Obuolių blynai', { obuoliai: 130, kiausiniai: 40, pienas: 90 }, 'miltai'],
  ['Avižinė košė su obuoliais', { obuoliai: 120, pienas: 180 }, 'avižos'], ['Kepti obuoliai su avižomis', { obuoliai: 200 }, 'avižos'], ['Grikiai su grybais ir svogūnais', { grybai: 130, svogunai: 40 }, 'grikiai'],
  ['Grikiai su morkomis ir svogūnais', { morkos: 110, svogunai: 50 }, 'grikiai'], ['Lęšių sriuba su morkomis', { morkos: 70, svogunai: 30, bulves: 80 }, 'lęšiai'], ['Pupelių troškinys su pomidorais', { pomidorai: 140, paprika: 60, svogunai: 30 }, 'pupelės'],
  ['Virtos bulvės su varške', { bulves: 280, varske: 120, grietine: 30 }], ['Virtos bulvės su kefyru', { bulves: 300, kefyras: 250 }], ['Bulvių košė su keptais grybais', { bulves: 260, pienas: 50, grybai: 110, svogunai: 25 }],
  ['Kiaušinienė su pomidorais ir duona', { kiausiniai: 120, pomidorai: 100, duona: 60 }], ['Virti kiaušiniai su bulvėmis ir špinatais', { kiausiniai: 110, bulves: 220, spinatai: 50 }], ['Keptos bulvės su kopūstų salotomis', { bulves: 260, kopustas: 130, morkos: 30 }],
  ['Vištienos salotos su agurkais ir duona', { vistiena: 120, agurkai: 100, pomidorai: 80, duona: 60 }], ['Sumuštiniai su varške ir agurkais', { duona: 110, varske: 90, agurkai: 70 }], ['Ryžių košė su obuoliais', { ryziai: 170, pienas: 120, obuoliai: 90 }],
  ['Kopūstų sriuba su malta mėsa', { kopustas: 150, farsas: 80, bulves: 100, morkos: 40, svogunai: 25 }], ['Morkų ir obuolių salotos su duona', { morkos: 110, obuoliai: 80, duona: 80 }], ['Omletas su paprikomis ir sūriu', { kiausiniai: 120, paprika: 80, suris: 30, pienas: 30 }],
  ['Morkų ir sūrio salotos su duona', { morkos: 90, suris: 45, grietine: 30, duona: 70 }],
];
// Patiekalai iš paties įrašytų produktų: pradžioje rašomas produkto pavadinimas, „*“ – jo kiekis
export const SABLONAI = {
  mesa: [['su bulvėmis ir morkomis', { '*': 140, bulves: 200, morkos: 70 }], ['su ryžiais ir paprikomis', { '*': 130, ryziai: 150, paprika: 70 }], ['su kopūstų salotomis ir duona', { '*': 130, kopustas: 120, morkos: 30, duona: 60 }]],
  zuvis: [['su bulvėmis ir agurkų salotomis', { '*': 150, bulves: 200, agurkai: 100 }], ['su ryžiais ir morkomis', { '*': 140, ryziai: 150, morkos: 70 }], ['su keptomis daržovėmis', { '*': 150, paprika: 80, pomidorai: 80, svogunai: 30 }]],
  pienas: [['su keptomis bulvėmis', { '*': 80, bulves: 250, svogunai: 30 }], ['su duona ir pomidorais', { '*': 80, duona: 90, pomidorai: 80 }], ['su avižomis ir obuoliais', { '*': 150, obuoliai: 100 }, 'avižos']],
  kiaus: [['su duona ir pomidorais', { '*': 110, duona: 80, pomidorai: 80 }], ['su bulvėmis ir špinatais', { '*': 100, bulves: 220, spinatai: 40 }]],
  darzove: [['su bulvėmis iš orkaitės', { '*': 150, bulves: 200, svogunai: 30 }], ['su makaronais', { '*': 160, svogunai: 30 }, 'makaronai'], ['su ryžiais', { '*': 150, ryziai: 160, svogunai: 20 }], ['su kiaušiniais', { '*': 130, kiausiniai: 110 }]],
  vaisius: [['su avižine koše', { '*': 130 }, 'avižos'], ['su varške', { '*': 100, varske: 130 }], ['su blynais', { '*': 100, kiausiniai: 40, pienas: 110 }, 'miltai']],
  kruopos: [['su grybais ir svogūnais', { '*': 90, grybai: 100, svogunai: 40 }], ['su daržovėmis', { '*': 90, morkos: 60, paprika: 60, svogunai: 30 }], ['su malta mėsa', { '*': 90, farsas: 100, svogunai: 30 }]],
  duona: [['su sūriu ir pomidorais', { '*': 120, suris: 40, pomidorai: 80 }], ['su kiaušiniu ir agurkais', { '*': 110, kiausiniai: 60, agurkai: 80 }], ['su daržovių salotomis', { '*': 110, kopustas: 80, morkos: 40 }]],
  kita: [],
};
// Ko nevalgo: patiekalai su šių rūšių produktais į valgiaraštį nepatenka
export const NEVALGO = { mesa: ['Be mėsos ir žuvies', ['mesa', 'zuvis']], pienas: ['Be pieno produktų', ['pienas']], kiaus: ['Be kiaušinių', ['kiaus']] };
