// Kas kiekviename demo tikra, o kas sugalvota. Rodoma demo lange po nuoroda „Kas tikra, o kas sugalvota?“.
export const TIESA = {
  "dronu-salonas": {
    tikra: ["Aprašytos užduotys – stebėjimas, perėmimas tinklu, krovinio pristatymas, ryšio perdavimas – yra bendrai žinomos dronų paskirtys.", "Modelius galima sukioti ir matyti vaizdinėje scenoje."],
    sugalvota: ["Visi keturi dronai nupiešti šiai demonstracijai. Tokių gaminių nėra.", "Darbo scenos – animacija, o ne skrydžio skaičiavimas ar bandymas.", "Techninių duomenų čia nėra sąmoningai."],
  },
  "teo-shahedas": {
    tikra: ["Mintis, kad gynyba gali panaudoti paties atskrendančio objekto judesį, yra savininko idėja, pasiskolinta iš aikido."],
    sugalvota: ["Prilipimas, nukreipimas ir nusileidimas griovyje nupiešti, ne apskaičiuoti.", "Nepatikrinta, ar tai fiziškai įmanoma. Bandymų nedaryta.", "Vietovė, miestelis ir griovys sugalvoti."],
  },
  "evakavimas": {
    tikra: ["Maršrutai ir atvykimo laikai tikrai skaičiuojami: trumpiausias kelias pagal žemėlapį, vietas ir greitį.", "Siūlomą planą randa programa, o uždarius kelią viskas persiskaičiuoja.", "Kelias gali užsidaryti ir pakeliui: tada skaičiuojama nuo tos vietos ir minutės, kur kiekviena priemonė yra."],
    sugalvota: ["Žemėlapis, sužeistieji, greičiai ir skubumo ribos.", "Siūlomas planas nebūtinai geriausias, medikai jo netikrino.", "Visi vairuotojai apie užsidariusį kelią sužino iš karto. Tikrovėje taip nebūna."],
  },
  "mediko-treniruoklis": {
    tikra: ["Laikas, veiksmai ir klaidos užrašomi iš to, ką mokinys tikrai padarė.", "Bandymų palyginimas ir grupės suvestinė skaičiuojami iš šiame įrenginyje išsaugotų ir iš kitų įrenginių įkeltų bandymų.", "Instruktoriaus pakeistos taisyklės ir ribos tikrai naudojamos scenoje, vertinime ir lape „Klausimai medikui“."],
    sugalvota: ["Kraujavimo tempas, laikai, ribos ir visos pradinės vertinimo taisyklės. Medikas jų netikrino.", "Visos trys situacijos sugalvotos demonstracijai. Taip pat sugalvota, kad sužeistajam rankoje vėliau pablogėja.", "Pavyzdinė grupė suvestinėje – sugalvoti mokiniai.", "Nežinoma, ar treniruoklis ko nors išmoko: su tikrais mokiniais nebandyta."],
  },
  "rusiavimas": {
    tikra: ["Kiekvieno žmogaus būklė tikrai priklauso nuo tavo sprendimų ir laiko.", "Geriausia galima eiga randama perrinkus visas skubių žmonių apžiūrų ir pagalbos eiles pagal šio demo taisykles, vienam ir dviem medikams.", "Ataskaita skaičiuojama iš tikrų mokinio sprendimų. Bandymai lieka tik šiame įrenginyje."],
    sugalvota: ["Sužeistieji, būklės skaičiai, minutės ir spalvų ribos. Medikas jų netikrino.", "Tai ne oficiali rūšiavimo tvarka.", "Kelias nuo vieno žmogaus prie kito laiko neužima. Tikrovėje užima."],
  },
  "rankos-tikslumas": {
    tikra: ["Judesys matuojamas iš tikrų piršto, rašiklio ar pelės taškų: nuokrypis, laikas, drebėjimas.", "Spaudimas rodomas tik tada, kai jį perduoda pats prietaisas.", "Pokytis lyginamas su įprastu balų svyravimu. Kol jis telpa į svyravimą, taip ir parašoma.", "Milimetrai rodomi tik sulyginus ekraną su banko kortele."],
    sugalvota: ["Balo formulės ir pratimai. Su chirurgų rezultatais jie nelyginti.", "Skaičiavimai tikrinti su dirbtiniais judesiais, ne su žmonėmis.", "Ryšys tarp šio balo ir tikrų chirurgijos įgūdžių neįrodytas."],
  },
  "ifc-skaitytuvas": {
    tikra: ["Failas tikrai skaitomas naršyklėje ir niekur nesiunčiamas. Matmenys ir plotai skaičiuojami iš jo geometrijos.", "Išbandyta su viešais svetimais failais, rezultatai su klaidomis surašyti faile PATIKRA.md.", "Pakeistą pastatą galima atsisiųsti kaip IFC4 failą, o fasadus – kaip brėžinius su matmenimis.", "Fasado sistemos parametrai imami tik iš failo: prie kiekvieno parodyta, iš kurio IFC elemento ir kaip jis rastas. Ko faile nėra, taip ir parašyta."],
    sugalvota: ["„Pavyzdinis namas“ sugeneruotas mūsų, tokio pastato nėra.", "Išorinės sienos atpažįstamos ne visada teisingai, todėl skaičius turi patikrinti žmogus.", "ArchiCAD ir Revit programose pakeistas failas nebandytas."],
  },
  "samata": {
    tikra: ["Kiekiai skaičiuojami iš atidaryto pastato failo. Prie kiekvieno darbo parodyta, iš ko.", "Sudėtis, PVM ir CSV failas veikia iš tikrųjų."],
    sugalvota: ["Visos kainos sugalvotos. Prie jų jau pridėta +10 %, atskiros rezervo eilutės nėra.", "Darbų sąrašas sutrumpintas: tikroje sąmatoje jų būtų daugiau."],
  },
  "ziedas": {
    tikra: ["Atsisiunčiamas STL – vientisas uždaras kūnas milimetrais su tikrai įspaustomis raidėmis. Tai patikrinta atskira programa daugiau kaip 90 atsitiktinių žiedų.", "Dydis, svoris ir meistro lapo matmenys skaičiuojami iš tavo pasirinkto žiedo."],
    sugalvota: ["Žiedo, akmenų ir laikiklių formos nupieštos demonstracijai. Juvelyras jų nematė, nė vienas žiedas neatspausdintas ir neatlietas.", "Akmens blizgesys – vaizdo efektas, ne tikro akmens įvertinimas."],
  },
  "saldytuvas": {
    tikra: ["Valgiaraštis tikrai sudaromas iš šaldytuvo produktų, ir tavo įrašytų. Pirmiausia sunaudojami greičiausiai gendantys, o po galiojimo dienos nenaudojamas nė vienas.", "Pirkinių sąrašas ir sunaudotas kiekis suskaičiuoti iš receptų."],
    sugalvota: ["Pavyzdžio galiojimo datos, 55 patiekalai ir porcijos sugalvoti apytiksliai, šaltinio jie neturi.", "Šaldytuvo turinys pradžioje sugalvotas."],
  },
  "chirurgo-naktis": {
    tikra: ["Istorijos eiga ir pabaiga tikrai priklauso nuo tavo sprendimų: trijų didelių ir trijų trumpų."],
    sugalvota: ["Žmonės, vieta ir įvykiai. Sutapimai su tikrais žmonėmis atsitiktiniai.", "Medicininiai sprendimai parašyti istorijai, ne mokymui.", "Garsas sukurtas programos, tikrų įrašų nėra."],
  },
};
