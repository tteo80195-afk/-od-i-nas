// Vieno puslapio bandymo lapas statybininkui: penkios užduotys su jo paties failu.
const T = {
  lt: {
    failas: 'bandymo-lapas-statybininkui.html', pavadinimas: 'IFC skaitytuvo bandymas su savo failu',
    ivadas: 'Atidaryk savo pastato IFC failą ir atlik penkias užduotis iš eilės. Failas lieka tavo įrenginyje, niekur nesiunčiamas. Mums svarbiausia, kas <b>nepavyko</b>: taip ir rašyk, negražink.',
    apie: ['Failo programa (ArchiCAD, Revit, kita)', 'Failo dydis, MB', 'Įrenginys ir naršyklė'],
    st: ['Nr.', 'Užduotis', 'Laikas, min.', 'Pavyko', 'Kas nepavyko'], rez: ['taip', 'iš dalies', 'ne'],
    uz: [['Įkelk savo failą', 'Mygtukas „Įkelti savo IFC“. Ar pastatas atsidarė ir atrodo teisingai?'], ['Patikrink išorines sienas', 'Vaizdas „Fasadas“. Klaidingą sieną paspausk ir pataisyk. Kiek sienų teko taisyti?'], ['Suskaičiuok langus ir lauko duris', 'Ar programa rado visus? Ar nepridėjo to, ko pastate nėra?'], ['Pakeisk matmenis', 'Paspausk langą ir pakeisk jo plotį, tada pakeisk pastato ilgį. Ar plotai pasikeitė taip, kaip tikėjaisi?'], ['Atsisiųsk rezultatą', 'Fasado brėžinį (SVG) ir matmenis (CSV). Ar atsidarė tavo programose?']],
    lyg: 'Ar skaičiai sutapo su tavo sąmata?', ls: ['', 'Programa', 'Mano sąmata', 'Sutampa', 'Kodėl skiriasi'], le: ['Fasado plotas be angų, m²', 'Langų skaičius', 'Langų plotas, m²', 'Lauko durų skaičius'],
    pab: 'Ko trūksta, kad naudotum tai darbe?', kas: ['Vardas', 'Įmonė', 'Data'], pastaba: 'Programa yra demonstracija. Jos skaičių nenaudok tikrai sąmatai, kol nepatikrinai pats.',
  },
  en: {
    failas: 'test-sheet-for-the-builder.html', pavadinimas: 'Testing the IFC reader with your own file',
    ivadas: 'Open the IFC file of your own building and do the five tasks in order. The file stays on your device and is not sent anywhere. What matters most to us is what <b>did not work</b>: please write it as it is.',
    apie: ['File made with (ArchiCAD, Revit, other)', 'File size, MB', 'Device and browser'],
    st: ['No.', 'Task', 'Time, min', 'Worked', 'What did not work'], rez: ['yes', 'partly', 'no'],
    uz: [['Upload your file', 'Button “Upload your IFC”. Did the building open and does it look right?'], ['Check the external walls', 'View “Façade”. Tap a wrong wall and correct it. How many walls did you have to correct?'], ['Count the windows and external doors', 'Did the program find them all? Did it add anything that is not there?'], ['Change the dimensions', 'Tap a window and change its width, then change the building length. Did the areas change as you expected?'], ['Download the result', 'The façade drawing (SVG) and the dimensions (CSV). Did they open in your programs?']],
    lyg: 'Did the numbers match your estimate?', ls: ['', 'Program', 'My estimate', 'Match', 'Why they differ'], le: ['Façade area without openings, m²', 'Number of windows', 'Window area, m²', 'Number of external doors'],
    pab: 'What is missing before you would use this at work?', kas: ['Name', 'Company', 'Date'], pastaba: 'The program is a demonstration. Do not use its numbers for a real estimate until you have checked them yourself.',
  },
};
function kunas(L) {
  const D = '<span class="k"></span>';
  return `<h1>${L.pavadinimas}</h1><p>${L.ivadas}</p><div class="eil" style="margin:0 0 8pt">${L.apie.map(k => `<span>${k}: <span class="lin" style="min-width:90pt"></span></span>`).join('')}</div>
  <table><colgroup><col style="width:5.5%"><col style="width:40%"><col style="width:10%"><col style="width:14%"><col></colgroup><thead><tr>${L.st.map(s => `<th>${s}</th>`).join('')}</tr></thead><tbody>${L.uz.map(([a, b], i) => `<tr><td>${i + 1}</td><td style="height:52pt"><b>${a}.</b> ${b}</td><td></td><td>${L.rez.map(r => `${D} ${r}`).join('<br>')}</td><td></td></tr>`).join('')}</tbody></table>
  <h2>${L.lyg}</h2><table><colgroup><col style="width:30%"><col style="width:14%"><col style="width:14%"><col style="width:12%"><col></colgroup><thead><tr>${L.ls.map(s => `<th>${s}</th>`).join('')}</tr></thead><tbody>${L.le.map(a => `<tr><td style="height:27pt">${a}</td><td></td><td></td><td>${D} ${L.rez[0]}<br>${D} ${L.rez[2]}</td><td></td></tr>`).join('')}</tbody></table>
  <h2>${L.pab}</h2><table><tr><td style="height:52pt"></td></tr></table><div class="eil">${L.kas.map(k => `<span>${k}: <span class="lin"></span></span>`).join('')}</div><p class="maz" style="margin-top:8pt">${L.pastaba}</p>`;
}
export const bandymoLapas = { lt: { ...T.lt, kunas: kunas(T.lt) }, en: { ...T.en, kunas: kunas(T.en) } };
