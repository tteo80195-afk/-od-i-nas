# Žodžiūno prekybos centras – planas

**Tikslas.** Naršyklėje veikiantis 3D prekybos centras: žmogus įeina į koridorių, mato parduotuves pagal sritis,
užeina į vidų ir ant pakylų apžiūri bei išbando produktų demo. Tai demonstracijos būsimoms paramų paraiškoms.

## Santrauka savininkui

Kuris demo kuriai paraiškai tinka – darbinis pasiūlymas. Kvietimų sąlygos čia nenagrinėtos, jas reikia pasitikrinti atskirai.

| Kam | Ką rodyti | Ko trūksta | Kas nepatikrinta |
|---|---|---|---|
| DEFINE (sausio 10 d.) | **Kovos mediko treniruoklis**: trys situacijos, keičiamas vertinimo rinkinys, ataskaita, grupės suvestinė. Šalia – sužeistųjų rūšiavimas ir evakavimo planuotojas | Mediko atsakymų į lapą „Klausimai medikui“ (`dokumentai/`), bandymo su tikrais mokiniais | Visos devynios taisyklės, laikai ir ribos sugalvoti. Ar treniruoklis ko nors išmoko – nežinoma |
| AMALTEA (sausio 27 d.) | **IFC skaitytuvas**, jame skydelis **„Parametrai fasado sistemai“** su JSON žurnalu, ir **sąmata iš modelio** | Tikro lietuviško projekto failo ir statybininko, užpildžiusio bandymo lapą (`dokumentai/`); fasado sistemos kūrėjo atsakymo, ar jam tinka JSON sandara; tikrų kainų | Sudėtinguose pastatuose fasadai skaidomi smulkiai, dvigubose sienose dar pasitaiko klaidų (`demo/ifc-skaitytuvas/PATIKRA.md`). Pakeisto failo įkėlimas į ArchiCAD ir Revit nebandytas |
| EUDIS | **„Teo Shahedas“** kaip idėja (20 s pristatymas), šalia – dronų salonas ir evakavimo planuotojas | Specialisto vertinimo, ar mintis įmanoma, ir partnerio su bandymų patirtimi | Viskas nupiešta, ne apskaičiuota. Jokių bandymų nedaryta |

Kiti demo (rankos tikslumas, žiedas, šaldytuvas, karo chirurgo naktis) veikia, bet šioms trims paraiškoms nėra pagrindiniai.

Bendra visiems: tikruose telefonuose nebandyta, anglų kalbos profesionalus vertėjas neskaitė, `main` nepaliestas.

## Taisyklės

- Kiekvienam projektui ne daugiau kaip 15 min. (apie 10 kurti, apie 5 tobulinti), karkasui irgi 15. Matuojama komanda `date`.
- HTML, CSS, JS ir Three.js be kūrimo žingsnio; biblioteka guli `lib/`. Kiekvienas demo – `demo/<pavadinimas>/`, įkeliamas tik atidarius.
- Telefonas ir kompiuteris: pelė, klaviatūra, lietimas, plius paprastas sąrašas. Tikrinama 390 px plotyje.
- Gynybos demo – tik vaizdinė koncepcija, be jokių techninių ar gamybos duomenų.
- Medicinos demo pažymėti: „Demonstracija, mediko nepatikrinta, nesimokykite iš jos gelbėti“.
- Jokių tikrų institucijų ženklų, išgalvotų partnerių, atsiliepimų ar rezultatų. Kainos – tik pavyzdinės.
- Po kiekvieno demo: patikra naršyklėje, commit, push.

## Demo sąrašas (darbo eilės tvarka)

| Eilė | Nr. | Parduotuvė | Demo | Aplankas | Būsena | Laikas (UTC) | Truko |
|---|---|---|---|---|---|---|---|
| 0 | – | – | Centro karkasas | `js/`, `css/` | veikia | 07:32–07:37 | 5 min |
| 1 | 2 | Gynyba | „Teo Shahedas“ | `demo/teo-shahedas` | veikia | 07:37–07:39 | 2 min |
| 2 | 4 | Medicina | Kovos mediko treniruoklis | `demo/mediko-treniruoklis` | veikia | 07:39–07:42 | 3 min |
| 3 | 7 | Statyba | IFC failo skaitytuvas | `demo/ifc-skaitytuvas` | veikia | 07:42–07:47 | 5 min |
| 4 | 1 | Gynyba | Gynybinių dronų salonas | `demo/dronu-salonas` | veikia | 07:48–07:50 | 2 min |
| 5 | 5 | Medicina | Sužeistųjų rūšiavimas | `demo/rusiavimas` | veikia | 07:50–07:51 | 1 min |
| 6 | 3 | Gynyba | Evakavimo planuotojas | `demo/evakavimas` | veikia | 07:51–07:53 | 2 min |
| 7 | 8 | Statyba | Sąmata iš modelio | `demo/samata` | veikia | 07:53–07:53 | 1 min |
| 8 | 6 | Medicina | Rankos tikslumas | `demo/rankos-tikslumas` | veikia | 07:54–07:55 | 1 min |
| 9 | 9 | Juvelyrika | Žiedo konfigūratorius | `demo/ziedas` | veikia | 07:55–07:57 | 2 min |
| 10 | 10 | Maistas | Šaldytuvo likučiai | `demo/saldytuvas` | veikia | 07:57–07:59 | 2 min |
| 11 | 11 | Žaidimai | Karo chirurgo naktis | `demo/chirurgo-naktis` | veikia | 07:59–08:02 | 3 min |

Svarbiausias iš statybos – IFC skaitytuvas (savininko nurodytas AMALTEA paramos terminas – sausio 27 d.).

## Priimti sprendimai

- Darbas keliamas į šaką `claude/zodziuno-prekybos-centras`, `main` nepaliestas, kol savininkas nepatvirtins.
- Teo Shahedas: judėjimas nupieštas ranka, be fizikos skaičiavimų; prilipimas parodytas tik kaip susilietimas.
- Kameros: iš šono, paskos, viršaus, griovio, visas vaizdas; patempus pele kamera tampa laisva.
- Mediko treniruoklis: visos ribos ir taisyklės sugalvotos demonstracijai; tikrą turinį turi parengti medikai.
- IFC skaitymui naudojama web-ifc biblioteka (repozicijoje, apie 5 MB, kraunama tik atidarius šį demo), nes savo rašytas skaitytuvas tikrų failų nesuprastų.
- Išorinės sienos atpažįstamos pagal padėtį: ar sieną pasiekia lauko oras. Savybė IsExternal naudojama tik neuždaruose modeliuose, nes tikruose failuose ji dažnai netiksli.
- Pastato ilgis, plotis ir aukštis keičiami „ištempiant“ per vietą, kur nėra langų ir durų; langai keičiami po vieną. Pakeistas pastatas išsaugomas į IFC4 ir CSV.
- Dronų salonas: keturi modeliai, kiekvienas turi vieną veikimo animaciją; jokių matmenų ar įrangos aprašymų.
- Rūšiavimas: laikas slenka tik nuo sprendimų (apžiūra 1 min., pagalba 2–5 min.), kad būtų galima ramiai galvoti; būklės sugalvotos.
- Evakavimas: žemėlapis 2D (SVG), nes taip telefone aiškiau nei 3D; planą siūlo atsitiktinė paieška (atkaitinimas), vietovė ir laikai išgalvoti.
- Sąmata: ima tą patį pastatą, kuris paskutinis atidarytas IFC skaitytuve, su pakeistais matmenimis; kainos išgalvotos, pažymėtos ir keičiamos.
- Rankos tikslumas: matuojama ekrano taškais (px), nes tikri milimetrai priklauso nuo įrenginio; liečiant žymeklis rodomas virš piršto.
- Žiedas: STL milimetrais, metalas – vienas uždaras kūnas (patikrinta kompiuteriu penkiems žiedams); metalo svoris apytikslis.
- Šaldytuvas: 18 paprastų patiekalų, planas parenkamas paieška, kad pirmiausia būtų suvartota tai, kas greičiausiai genda; skaičiai apytiksliai.
- Karo chirurgo naktis: visi žmonės išgalvoti, teisingo atsakymo nėra; kiekvienas iš trijų pasirinkimų keičia rytą.
- IFC: stogu laikoma ir ta perdanga, kurią failas pažymi kaip ROOF; jei pastato nėra kur saugiai ištempti, slankiklio vietoje parodoma, kodėl.
- Laikas treniruoklyje visur apvalinamas žemyn iki sekundės, kaip chronometre; taisyklė tikrinama pagal tą patį rodomą skaičių.
- Ar apklotas gali uždengti turniketą, nesprendžiame patys: tai klausimas medikui.
- Privati peržiūra atnaujinama vieną kartą darbo gale, nes kiekvienas atnaujinimas perkrauna atidarytą puslapį. Joje spausdinti iš puslapio neleidžiama, todėl lapai ten atsisiunčiami.
- Jei įrenginys nespėja piešti (mažiau nei apie 22 kadrai per sekundę), raiška mažinama automatiškai.

## Tobulinimas (08:02–08:12, visiems kartu)

- Centras: pakylos perstatytos, kad telefone matytųsi, pridėti suolai, automatinė raiška, aiškesni pranešimai, kai nėra 3D.
- IFC: išbandyta su trimis viešais svetimais failais (vienbutis, dvibutis, klinika; į repoziciją nedėti). Vienbutyje sienos, pažymėtos vien pagal padėtį, sutapo su failo pavadinimais (8 išorinės, 5 vidinės).
- Rūšiavimas: pabaigoje parodo, kiek daugiausia buvo galima išgelbėti ir kokia eile.
- Telefonas horizontaliai: vaizdas ir valdymas šalia vienas kito.

## Antras etapas (nuo 08:13 iki 12:45 UTC)

Laiko ribos po 15 min. nebegalioja. Eilė pagal naudą paramoms; po kiekvieno punkto – visas demo pereinamas telefono ir kompiuterio dydžiu, našumas, commit ir push.

| Nr. | Punktas | Būsena | Laikas (UTC) |
|---|---|---|---|
| 1 | IFC skaitytuvas | padaryta | 08:13–08:37 |
| 2 | Kovos mediko treniruoklis | padaryta | 08:38–08:47 |
| 3 | Teo Shahedas | padaryta | 08:47–08:51 |
| 4 | Sąmata iš IFC modelio | padaryta | 08:52–08:54 |
| 5 | Rūšiavimas ir evakavimas | padaryta | 08:55–09:04 |
| 6 | Prekybos centras | padaryta | 09:05–09:10 |
| 7 | LT/EN perjungiklis visur | padaryta | 09:11–09:18 |
| 8 | Kiti demo likusiu laiku | padaryta | 09:20–09:38 |
| 9 | Peržiūros pastabos A–K | padaryta | 09:38–10:13 |
| 10 | Privati peržiūra savininkui (L) | padaryta, atnaujinama | 10:12–10:21 |
| 11 | IFC ir treniruoklio gilinimas | padaryta | 10:21–10:58 |
| 12 | Trečio patikrinimo pastabos M–T | padaryta | 10:58–11:27 |
| 13 | Tik taisymai ir pilna patikra | padaryta | 11:27–11:52 |
| 14 | Ketvirto patikrinimo pastabos U–Y | padaryta | 11:52–12:15 |

### 1. IFC skaitytuvas

- **Padaryta.** Skaito svetimus IFC2X, IFC2X3, IFC4 ir IFC4X3 failus (ir `.ifczip`) atskiroje gijoje, todėl puslapis nestringa, skaitymą galima nutraukti. Fasadas randamas „leidžiant lauko orą“ į pastatą, o ne vien pagal failo savybę. Atpažįstami stiklo fasadai, stogo langai, dvigubai įrašytos angos. Yra failo ataskaita (kiek faile, kiek atpažinta, kas nepavyko), vaizdas „Patikrinti“, mygtukas pataisyti klaidingai atpažintą sieną, pakeisto pastato atsisiuntimas IFC4 formatu.
- **Patikra.** 46 vieši failai iš daugiau kaip 10 programų: lentelė `demo/ifc-skaitytuvas/PATIKRA.md`. Perskaityta 8452 iš 8507 sienų, visi langai ir durys. Fasadas atpažįstamas ne be klaidų: pagal sienų pavadinimus rasta 90 % išorinių sienų, 1,9 % vidinių priskirta fasadui klaidingai (po pastabų A ir H).
- **Našumas.** Visas pastatas piešiamas keliais kvietimais. 57 MB mokykla (1,28 mln. trikampių) bandymų kompiuteryje atsidaro per 6,5 s, perpiešiama per 55 ms; kai niekas nejuda, nepiešiama visai.
- **Silpna.** Lietuviškų projektų failų nebandyta. Dvigubų sienų ir spalvotų intarpų fasade dalis praleidžiama. Eksportuotame IFC paprastos sienos yra kūnai su angomis, sudėtingos – trikampių tinklas.
- **Toliau.** Išbandyti su savininko pastato failu; matmenis leisti keisti po vieną sieną.

### 2. Kovos mediko treniruoklis

**Padaryta.** Nauja žmogaus figūra (`js/modeliai/zmogus.js`): vientisas kūnas su drabužiais, veidu ir rankomis, kvėpuoja, mirksi, praradęs sąmonę užmerkia akis. Aplinka (`js/modeliai/aplinka.js`): dangus, reljefas, žolė, medžiai, smėlio maišai, kuprinė, dėžės. Turniketas dedamas trimis žingsniais: diržas tempiamas pirštu palei koją, svirtelė sukama dideliu ratu, tada fiksuojama; tą patį galima padaryti slankikliu, mygtuku ar klaviatūra. Ataskaitoje yra laiko juosta (kraujavimo stiprumas, veiksmai, klaidos, būklės pokyčiai), klaidų lentelė, pirmo ir dabartinio bandymo palyginimas ir atsisiunčiamas HTML failas su instruktoriaus pastaba.

**Patikrinta.** Du pilni bandymai lietimu (390 px) ir pele (1280 px), dar 844×390 px gulsčiai: klaidų naršyklės konsolėje nėra, puslapis į šoną neslenka. Vaizde apie 243 tūkst. trikampių ir 92–100 piešimo kvietimų. Kadrų laikas tikrame telefone nematuotas.

**Silpna.** Medikas scenos ir taisyklių netikrino. Bandymai saugomi tik tame pačiame įrenginyje. Apkloto klostėse prie kelio lieka plyšys. Veidas iš arti dar supaprastintas.

**Toliau.** Mediko atsakymai lape „Klausimai medikui“ ir jų perkėlimas į taisykles.

### 3. Teo Shahedas

**Padaryta.** Abu dronai perpiešti glotniais paviršiais, laukai, miestelis, medžiai ir griovys gavo šiltą šoninę šviesą, dangų su debesimis ir dulkes. Kameros tarp kampų pereina sklandžiai, šešėliai seka paskui dronus. Mygtukas „Pristatymas, 20 s“ rodo visą istoriją per visą langą su subtitrais ir pavadinimu pabaigoje; tinka filmuoti paraiškai. Jį nutraukia „Baigti pristatymą“ arba Esc.

**Patikrinta.** 390 px ir 1280 px: visi šeši kampai, pristatymas nuo pradžios iki galo, išėjimas Esc. Konsolėje klaidų nėra. Apie 318 tūkst. trikampių, 232–239 piešimo kvietimai (sunkiausia centro scena).

**Silpna.** Piešimo kvietimų daug, silpname telefone gali sumažėti raiška. Garso ir vaizdo įrašo eksporto nėra. Idėjos veikimas nevertintas: tai tik nupieštas judesys.

**Toliau.** Pristatymo įrašas į vaizdo failą, ramus garsas, vakaro šviesos variantas.

### 4. Sąmata iš IFC modelio

**Padaryta.** Kiekiai iš modelio dabar parodo, iš ko jie suskaičiuoti (pvz., fasado plotas minus langai ir durys, langų dydžiai). Paspaudus darbą, pastate nuspalvinami jo elementai. Pridėti penki iš modelio išvedami darbai: pastoliai, angokraščiai, lauko palangės, stogo langai ir stiklo fasadai. Todėl pavyzdinio namo suma pakito nuo 64 474 € iki 70 124 €. Kiekis, medžiaga ir darbas keičiami atskirai, galima pridėti savo eilučių, kainos lieka įrenginyje. CSV: išsami sąmata, kiekių žiniaraštis su GlobalId ir pataisytų kainų įkėlimas atgal. Jei skaitytuve pakeisti matmenys, matyti, kiek dėl to pasikeitė suma. Svetimas failas įkeliamas su eiga ir nutraukimu.

**Patikrinta.** 390 px ir 1280 px: kainų ir kiekių keitimas, sava eilutė, CSV ten ir atgal, du svetimi failai (duplex, AC20-FZK-Haus). Klaidų nėra.

**Silpna.** Visos kainos išgalvotos. Apvalių ir netaisyklingų langų plotas imamas kaip stačiakampio. Grindų plotas skaičiuojamas kartu su vieta po sienomis. Medžiagos iš IFC sluoksnių rodomos skaitytuve, bet į sąmatą dar neįtrauktos, o CSV nebandytas tikroje „Excel“ programoje.

**Toliau.** Tikros įmonės įkainiai, medžiagos iš IFC sluoksnių, XLSX ir spausdinama sąmata su įmonės duomenimis.

### 5. Sužeistųjų rūšiavimas ir evakavimas

**Padaryta: rūšiavimas.** Tikros žmonių figūros šešiomis pozomis (guli, sėdi, laiko ranką, stovi), medikas eina ir pritupia, laukas su palapine. Vietoj vieno žodžio „būklė“ matomi trys požymiai ir pokytis nuo praeitos apžiūros. Pabaigoje – 12 eilučių diagrama per 40 minučių: kam ir kada prastėjo, kur buvo medikas; ją galima palyginti su viena geriausių eigų. Yra „Kita situacija“ ir bandymų lentelė.

**Padaryta: evakavimas.** Naujas žemėlapis su laukais, mišku, namais ir tiltais, transportas matomas iš viršaus. Paspaudus kelią jis uždaromas, maršrutai persiskaičiuoja, o nebepasiekiami žmonės iškrenta iš plano. Pridėta transporto laiko juosta ir įsiminto plano palyginimas su dabartiniu.

**Patikrinta.** 390 px ir 1280 px, abu demo nuo pradžios iki rezultato, klaidų nėra. Rūšiavimo scena sumažinta nuo 875 iki 255 tūkst. trikampių (šešėliai perpiešiami tik medikui judant).

**Silpna.** Požymių žodžiai, ribos ir laikai sugalvoti, medikas jų netikrino. Rūšiavimo ir evakavimo demo tarpusavyje nesujungti. Evakavimo siūlymas – paprasta paieška, ne įrodytas geriausias planas.

**Toliau.** Perduoti rūšiavimo rezultatą į evakavimą, tikras žemėlapis, mediko patvirtintos taisyklės.

### 6. Prekybos centras

**Padaryta.** Iškabos nebesidubliuoja: vardas ant parduotuvės, o skersai koridoriaus kabo krypčių lentos („‹ Gynyba | Medicina ›“), jas galima ir bakstelėti. Vitrinose ir ant sienų – plakatai su tikrais demo vaizdais; paspaudus nueinama prie to demo. Ant pakylų – tie patys dronai ir žmonės kaip demo viduje. Stiklinės durys prasistumia priėjus, einama su įsibėgėjimu ir užapvalintais posūkiais, demo langas atsiranda švelniai. Įėjimo kortelė mažesnė ir nebedengia gynybos parduotuvės. Sąraše atsirado paveikslėliai. Viduje – šviestuvai, augalai, šviesesnės sienos.

**Patikrinta.** 390, 844×390 ir 1280 px: bakstelėjimas į krypčių lentą, plakatą, sąrašo „Nueiti ten“, rodyklės, grįžimas iš demo – klaidų nėra. Nejudančios detalės sulietos: koridoriuje iki ~150 tūkst. trikampių ir ~240 piešimo kvietimų, parduotuvės viduje 25–60 kvietimų.

**Silpna.** Koridoriuje matosi visos parduotuvės kartu, todėl ten kvietimų daugiausia; tikrame telefone greitis nematuotas. Plakatai yra nuotraukos: demo pasikeitus, jas reikia perdaryti.

**Toliau.** Tolimos parduotuvės be smulkmenų, garsas, žmonių figūros koridoriuje.

### 7. LT/EN perjungiklis

**Padaryta.** Mygtukas „EN“ / „LT“ yra įėjimo kortelėje, centre, sąraše ir kiekviename demo. Verčiama viskas: sąsaja, iškabos ir užrašai 3D vaizde, medicinos ir gynybos įspėjimai, instruktoriaus ataskaita, CSV ir žiedo aprašymas. Pasirinkimas įsimenamas; nuoroda su `?lang=en` iš karto atidaro anglišką puslapį – tinka dėti į paraišką.

Kodas rašomas lietuviškai, o vertimai laikomi viename faile `js/zodynas-en.js`. Angliškas CSV naudoja kablelį ir dešimtainį tašką, kad atsidarytų angliškoje skaičiuoklėje; atgal įkeliami abu.

**Patikrinta.** Bandymas pereina visus 11 demo ir centrą, surašydamas kiekvieną neišverstą tekstą. Neliko nė vieno, išskyrus failų duomenis (pvz., „Autodesk Revit 2021“). Lūžių 390 ir 1280 px nėra.

**Silpna.** Perjungus kalbą puslapis įkeliamas iš naujo, todėl pradėtas demo prasideda nuo pradžios. IFC faile esantys elementų vardai neverčiami. Anglų kalbos redaktorius neskaitė. Teisės ar medicinos terminų vertimas nepatikrintas.

**Toliau.** Vertėjo peržiūra prieš paraišką; pridėjus naują tekstą – papildyti žodyną.

### 8. Kiti demo

**Padaryta.**
- Karo chirurgo naktis: 11 scenų su tikromis žmonių figūromis, palapinė, lietus ir aušra už durų, žibintuvėlis, laikrodis, lietaus garsas (įjungiamas). Pabaigoje galima grįžti prie bet kurio sprendimo.
- Dronų salonas: kiekvienas dronas rodomas ir darbe, mažoje vietovėje (miškas, miestelis, upė, kalnas), su trimis paspaudžiamais žingsniais. Tik vaizdas, jokių techninių duomenų.
- Šaldytuvas: atpažįstami produktai, virtuvė, bakstelėjus produktą – kiekis, terminas ir kada jo prireiks; bakstelėjus patiekalą – jo produktai šaldytuve. „Be mėsos / pieno / kiaušinių“, pirkinių sąrašas (kopijuoti, atsisiųsti), šaldytuvas įsimenamas įrenginyje. 24 patiekalai.
- Žiedas: akmens šviesos lūžis skaičiuojamas briaunoms, 5 pavyzdžiai, blizgus ir matinis paviršius, užrašas viduje, brėžinys meistrui (A4 SVG su tikro dydžio apskritimu), STL metalas – vienas uždaras kūnas.
- Rankos tikslumas: trys pratimai (linija, siūlės, sekimas), dešinė ir kairė ranka, pažangos kreivė, milimetrai pagal banko kortelę, CSV.
- Karkasas: pataisyta klaida, dėl kurios lėtame įrenginyje IFC ir sąmatos 3D langas galėjo likti tuščias, kol jo nepaliesi.

**Patikrinta.** Visi penki pereiti 390 px ir kompiuterio dydžiu, lietuviškai ir (šaldytuvas, žiedas, ranka) angliškai, klaidų nėra. Žiedo STL: penkiuose pavyzdžiuose kiekviena briauna turi porą, tūris nuo dalių sumos skiriasi iki 3 % (dalys persidengia). Trikampiai: naktis iki 166 tūkst., salonas iki 91 tūkst., šaldytuvas 62 tūkst., žiedas 32 tūkst.

**Silpna.** Žiedo užrašas į STL neįeina. STL paruošimas šiame kompiuteryje trunka 0,4–2,6 s, telefone gali trukti ilgiau. Šaldytuvo gramai ir terminai pavyzdiniai. Rankos balai sugalvoti, su chirurgais nelyginti.

**Toliau.** Žiedą parodyti juvelyrui, pratimus – chirurgijos dėstytojui.

### 9. Peržiūros pastabos A–K

| Pastaba | Kas padaryta | Sprendimas |
|---|---|---|
| A. Sklypo sienos | IFC skaitytuvas laisvai stovinčias tvoras ir atramines sienas deda į atskirą grupę. Ifc4_Revit_ARC fasadas: 25 → 12 sienų, 693 → 311 m². | Siena laikoma sklypo, jei iš abiejų pusių laukas, virš jos nėra stogo ir joje nėra langų. Vienu mygtuku grąžinama į fasadą. |
| B. Konfigūratoriaus namai | Trys namai iš „Nakties siutas“: visos sienos, langai ir durys rasti, fasado plotas skiriasi iki 1,7 % nuo atskiros programos. | Repozicija tik skaityta. Mansardos namo antro aukšto plotas konfigūratoriuje ir jo IFC faile nesutampa (10,8 ir 35,7 m²), tai parašyta PATIKRA.md. |
| C. Sąmata | Rezervo eilutės ir slankiklio nebėra, kainos jau su +10 %. | Suma lieka ta pati, 70 124 €: priedas perkeltas į vieneto kainas. |
| D. Evakavimas | Laiko langelis telefone nebedengia sužeistojo, transportas matomas visas. | – |
| E. Rūšiavimas | Naujos supaprastintos figūros, telefone numeriai pusantro karto didesni. | 12 žmonių dalijasi ta pačia geometrija. |
| F. Karo chirurgo naktis | Naujos figūros. | – |
| G. schependomlaan | Pataisyta formuluotė ir paaiškinta, kodėl 51, o ne 55. | 4 sienas skaitytuvas surenka iš jų dalių. |
| H. Fasado tikslumas | Lentelėje abu skaičiai: rasta išorinių 754 → 810 iš 900, vidinių klaidingai 57 → 53 iš 2791. | Stogo parapetai ir liukai (33) rodomi atskirai. |
| I. Teo Shahedas | Medžiai, kurie iš bet kurios kameros uždengtų dronus, į sceną nededami. | Programa pati patikrina visų kamerų kelius trims ekrano formoms, 5 medžiai iš 95 iškrito. |
| J. Mediko treniruoklis | Mokinio kodas, grupės suvestinė su kiekvieno pažanga, dažniausiai neatliekami veiksmai, CSV, pavyzdinė grupė. | Kodas – iki dviejų raidžių ir trijų skaitmenų, kad netilptų vardas. Duomenys tik įrenginyje. |
| K. Kas tikra, o kas sugalvota | Nuoroda kiekviename demo, abiem kalbomis (`js/tiesa.js`). | Rodoma kaip atskiras langas, kad demo ekranas neapsunktų. |

**Patikrinta.** 390 px, 1100 ir 1280 px, lietuviškai ir angliškai: konsolėje klaidų nėra, neišversto teksto nėra.

**Silpna.** Sklypo sienos atpažįstamos tik ten, kur faile yra stogas ar perdanga. Vis dar praleidžiamos 57 išorinės sienos. Išvalius naršyklės duomenis, dingsta ir mokinių bandymai.

**Toliau.** Privati peržiūra savininkui, kelių įrenginių suvestinių sujungimas per CSV, lenktos tvoros.

### 10. Privati peržiūra savininkui

**Padaryta.** Iš šios šakos failų sukurta privati claude.ai peržiūra, matoma tik savininkui. Kopiją paruošia `irankiai/perziura.sh`. GitHub Pages neįjungta.

**Patikrinta** vietiniame claude.ai peržiūros lango atitikmenyje: centras, vaikščiojimas, pavyzdinis ir savas IFC failas, LT/EN, atsisiuntimai. Pačios nuorodos iš savininko telefono ar kompiuterio atidaryti negalėjau.

**Skiriasi nuo paprasto puslapio.** Peržiūra neatiduoda `.ifc` failų, todėl kopijoje pavyzdžiai vadinasi `.ifc.txt`, o pakeistas pastatas atsisiunčiamas kaip ZIP. Prieš kiekvieną didesnį atsisiuntimą klausiama leidimo. Mokinių bandymai ir kainos ten saugomi atskirai nuo paprasto puslapio.

### 11. IFC gilinimas: brėžiniai ir tikros sienos

**Padaryta.**
- Mygtukas „Fasadų brėžiniai“: kiekvieno fasado vaizdas su angų ir ilgio matmenimis, atsisiunčiamas SVG. Brėžinys atnaujinamas pagal pakeistus matmenis.
- Langų ir durų žiniaraštis su ženklais (L1, D1), dydžiais ir kiekiais pagal fasadą, atsisiunčiamas CSV.
- Atsisiunčiamame IFC paprastos sienos yra tikri kūnai su angomis, o ne trikampių tinklas. Keturi failai patikrinti „IfcOpenShell“: taisyklių klaidų 0, plotai sutampa (lentelė faile PATIKRA.md).
- Lentelė „Aukštai“: kiekvieno aukšto fasado plotas, langai ir durys. Paspaudus aukštą rodomas tik jis. Atsisiunčiamame IFC aukštai išlieka.
- Į pasirinktą išorinę sieną galima pridėti langą, o esamą langą ar duris pašalinti. Kiekiai, sąmata, brėžinys ir IFC failas persiskaičiuoja patys. Jei angos persidengia ar išlenda iš sienos, parodomas įspėjimas. „Atstatyti matmenis“ grąžina pradinius skaičius.
- Fasadų brėžiniuose dešinėje pažymėti aukštų lygiai. Imami faile įrašyti lygiai; jei jie nesutampa su pastatu, rodoma sienų apačia.
- „Išorinių sienų sudėtis“: medžiagos ir storiai iš failo, kiek kvadratinių metrų kokios sienos, CSV, paspaudus matyti tik tos sienos. Su „IfcOpenShell“ palygintos 3336 sienos, skirtumų nėra. Eksportuotame IFC sudėtis išlieka.
- Lentelė „Kas pakeista“: fasado plotas, langai, durys ir matmenys faile ir dabar. Rodoma tik tada, kai kas nors pakeista.
- „Peržiūrėti abejotinas sienas“: programa po vieną parodo sienas, dėl kurių pati abejoja, o žmogus nusprendžia. Pirmos eina sienos, kurių sudėtis kaip kitos pusės sienų: pusė jų (58 iš 111) tikrai klaidos. Matavimas – PATIKRA.md.
- Pastatas kadruojamas pagal savo dydį ir lango proporcijas, todėl telefone jis nebe mažas. Bakstelėjus šalia mažo lango pasirenkamas artimiausias langas ar durys.
- Ištaisyta klaida: „Revit“ faile pasirinkus dalį angų programa mesdavo klaidą ir nerodydavo jų matmenų. Dabar bandymas pasirenka elementus visuose bandomuose failuose.
- Failų varduose nebeliko raidžių su ženklais, nes dalis naršyklių tokį vardą pakeičia į „download“.

**Silpna.** Brėžinyje nėra kolonų, balkonų ir laiptų. ArchiCAD ir Revit programose failas nebandytas.

### 12. Mediko treniruoklio gilinimas

**Padaryta.**
- Antra situacija toje pačioje scenoje: sutemos, žaizda blauzdoje. Tinkama turniketo vieta joje kita, todėl matyti, ar mokinys suprato, ar tik įsiminė.
- Lentelė „Kas ką moka“: kiekvienas mokinys ir devynios taisyklės pagal paskutinį bandymą.
- Kelių įrenginių bandymai sujungiami failu: kiekviename telefone išsaugomas bandymų failas, instruktorius visus įkelia pas save. Dublikatai ir netinkami įrašai atmetami, vardas vietoj kodo sutrumpinamas iki kodo. Tinklu niekas nesiunčiama.
- Ataskaitoje ir CSV užrašyta situacija.
- Pažanga lyginama tik tarp tos pačios situacijos bandymų (diena su diena, sutemos su sutemomis), o visus kartu galima pasirinkti.
- Vertinimo taisyklės keičiamos: instruktorius pažymi, kas vertinama, ir nustato, per kiek laiko turi būti sustabdytas kraujavimas (0:15–3:00). Seni bandymai perskaičiuojami. Taip mediko pataisymams nereikės programuotojo.
- Bandymo peržiūra ataskaitoje: instruktorius slankikliu ar mygtuku „Leisti eigą“ mato, kaip scena atrodė kiekvieną sekundę. Peržiūra galima tik iškart po bandymo, ji neišsaugoma.

- Turniketui atsileidus ataskaitos viršuje, laiko juostoje, grupės lentelėje ir CSV matyti, kada kraujas vėl pradėjo bėgti ir ar vėl sustabdytas. Senuose įrašuose šio laiko nėra, nes jis nebuvo saugomas.
- Laikas visur skaičiuojamas sveikomis sekundėmis, apvalinant žemyn: ekrane, taisyklėje, CSV ir saugykloje.
- Spausdinamas lapas „Klausimai medikui“ (LT ir EN): devynios taisyklės, ribos, seka ir klausimas, ar apklotas gali uždengti turniketą. Atsakymui „tinka / netinka / kaip turi būti“. Skaičiai imami iš to paties failo kaip ir programoje. PDF – aplanke `dokumentai/`.

**Silpna.** Abi situacijos ir taisyklės sugalvotos, medikas jų netikrino. Klausimas dėl apkloto atviras.

### 13. Trečio patikrinimo pastabos (M–T)

| Pastaba | Būsena |
|---|---|
| M. „Vėl prasidėjo“ ataskaitoje, juostoje, grupėje ir CSV | padaryta |
| N. Vienodas laiko apvalinimas | padaryta: visur žemyn |
| O. Pasenęs pranešimas ir po scena palindęs pranešimas telefone | padaryta |
| P. Skaičių galūnės abiem kalbomis | padaryta: `zodis()` faile `js/ui.js` |
| Q. „Klausimai medikui“ | padaryta: LT ir EN, spausdinama iš treniruoklio, PDF aplanke `dokumentai/` |
| R. Teo Shahedas „Iš šono“ pradžioje | padaryta: abu dronai telpa 390, 1280 ir 1920 px pločiuose |
| S. Bandymo lapas statybininkui | padaryta: vienas puslapis, LT ir EN. Naujų IFC funkcijų nebededama |
| T. Peržiūra atnaujinama vieną kartą darbo gale | laikomasi |

<!-- etapas2 -->

### 14. Galutinė patikra (nuo 11:27)

- Visi 11 demo atidaryti lietuviškai ir angliškai 390 ir 1280 px plotyje, gulsčiame telefone ir 320 px plotyje: klaidų nėra, niekas neišlenda.
- 49 IFC failai perskaityti iš naujo: skaičiai nepasikeitė. Visuose pasirinkti langai, durys ir sienos (dideliuose failuose – atranka): klaidų nėra.
- Atsitiktiniai paspaudimai visuose demo (keli tūkstančiai veiksmų): klaidų nerasta.
- Sugadinti, tušti ir ne IFC failai: aiškus pranešimas abiem kalbomis, ankstesnis pastatas lieka.
- Visi 11 demo atidaryti po du kartus tame pačiame puslapyje: atmintis neauga.
- Perskaityti visi angliški tekstai; profesionalus vertėjas jų neskaitė.

### 15. Ketvirto patikrinimo pastabos (U–Y)

| Pastaba | Būsena |
|---|---|
| U. Grindų plotas sąmatoje | padaryta: kiekvienas aukštas matuojamas kaip planas iš viršaus (`js/ifc/grindys.js`). duplex 540,9 → 240,7 m², Revit 1019 → 274,5 m². Palyginta su IfcOpenShell 10 failų: aštuoniuose skirtumas iki 3 %, Revit antras aukštas 5 %, HouseZ 6 ir 10 % |
| V. Evakavimo paieška | padaryta: atkaitinimas, pradedama ir nuo dabartinio plano. Uždarius bet kurį iš 19 kelių, pasiūlymas ne blogesnis už esamą planą ir ne blogesnis už geriausią iš dar 20 bandymų |
| W. Minutės | padaryta: rodoma pradėta minutė (35,4 yra 36), pagal ją skaičiuojamas ir vėlavimas |
| X. Rūšiavimas telefone | padaryta: 480 → 189 tūkst. trikampių kartu su šešėliais, kompiuteryje figūros liko tos pačios |
| Y. Santrauka ir peržiūra | santrauka viršuje, privati peržiūra atnaujinta vieną kartą, 12:14 UTC |

Taip pat pataisyta: treniruoklyje pro apklotą kyšojo sulenkta koja.

Po peržiūros atnaujinimo rasta ir pataisyta ta pati dvigubo skaičiavimo klaida stoge: schependomlaan 752 → 289 m², HouseZ 189 → 136 m² (IfcOpenShell 288 ir 135 m²). Privačioje peržiūroje ši pataisa jau yra: savininko prašymu peržiūra atnaujinta antrą kartą, 12:52 UTC.

**Silpna.** Grindys: jei faile po patalpomis nėra plokštės arba pastato kontūras neuždaras, plotas netikslus, tada prie eilutės rašoma „Pasitikrink“. Evakavimas: paieška atsitiktinė, todėl geriausias planas neįrodytas, tik nerastas geresnis.

### 16. AMALTEA: parametrai fasado sistemai

Pastaba S („naujų IFC funkcijų nebepridėk“) prižiūrėtojo panaikinta tik šiam darbui.

| Kas prašyta | Būsena |
|---|---|
| Kiekvieno fasado ilgis, aukštis, kryptis pagal šiaurę | padaryta, su keturių kampų koordinatėmis ir nestačiakampio fasado forma |
| Perdangų ilgis, plotis, storis, lygis | padaryta, su tikru kontūru |
| Kolonų x, y, skerspjūvis | padaryta |
| TrueNorth, IfcSite platuma ir ilguma | padaryta; jei nėra, taip ir parašoma |
| Kiekvieno dydžio radimo būdas, pasitikėjimas ir GlobalId | padaryta, paspaudus eilutę elementas parodomas modelyje |
| JSON failas | padaryta, aprašas `demo/ifc-skaitytuvas/PARAMETRAI.md` |

12 žinomų matmenų pastatų: visi 206 dydžių rinkiniai rasti, didžiausias nuokrypis 0,05 mm. Tikri failai palyginti su IfcOpenShell, o 14 iš jų parsisiųsta tik po to, kai programa buvo parašyta. Visi skaičiai ir silpnos vietos – `demo/ifc-skaitytuvas/PATIKRA.md`, bandymų programos – `irankiai/fasado-parametrai/`.

Tikrinant rasta ir pataisyta: stogas, nusileidęs iki grindų, neuždarydavo patalpų ir vidinės pertvaros patekdavo į fasadą; kai kurių kolonų centras pasislinkdavo arba kolona klaidingai rodyta kaip pasvirusi; dvigubos sienos vidinis sluoksnis sąmatoje buvo dažomas iš abiejų pusių.

Prižiūrėtojas pats parašė nepriklausomą variantą ir 500 atsitiktinių pastatų. Šis kodas prie jo nederintas.

**Kryžminis egzaminas (versija 4bdd70a).** Keturios pastabos:

| Pastaba | Būsena |
|---|---|
| Sienos kampe nesusiekia, fasadas per trumpas | padaryta: abu fasadai pratęsiami iki bendro kampo, jei trūksta ne daugiau kaip 0,6 m, pasitikėjimas ne aukštesnis kaip vidutinis |
| Vieno aukšto karkasas be sienų – 0 fasadų | padaryta: fasadas pagal perdangos kraštą, aukštis nuo kolonų apačios arba apatinės perdangos |
| Ifc4_Revit_ARC: atraminės sienos ilgina B ir D | padaryta: 24,69 → 19,904 m |
| HouseZ: linijos per kiemo sieneles | padaryta: aštuonios laisvos sienelės į fasadus nebeįeina |

Savas bandymas su naujomis sėklomis: 200 iš 200 pastatų teisingi, su pridėtomis sklypo sienomis – 118 iš 120. Schependomlaan pakito tik du fasadai, sulyginti su kampu (16,06 → 16,5 m ir 3,328 → 3,33 m).

**Antras ratas (po b99c182).** Prižiūrėtojo egzamine 498 iš 500. Likusios pastabos:

| Pastaba | Būsena |
|---|---|
| T formos karkasas kartais duoda 0 fasadų | padaryta: perdanga iš kelių kūnų ar trikampių sujungiama į vieną kontūrą |
| Žema kiemo siena prie nestačiakampio plano | padaryta: siena, virš kurios nieko nepastatyta, patalpų neriboja; abi prižiūrėtojo sėklos 300 iš 300 |
| Vidinė siena palaikoma fasadu | padaryta: iki 0,75 m tarpai kampuose uždaromi, jei už jų yra dengtas plotas |
| Revit pastato 23 cm | paaiškinta: 15,2 cm davė viršutinė siena 655533, 7,8 cm – pamato siena; dabar 19,904 × 18,252 m, o prie fasado rašoma, kuriame aukštyje matuota |
| schependomlaan, dental_clinic, HouseZ | planai nubraižyti, linijos peržiūrėtos, pataisytos vidinės pertvaros, lifto sąramos ir terasų sienelės |

Nauji bandymai po kodo užšaldymo: 1000 iš 1000 (prieš tai 999 iš 1000, ta klaida pataisyta). Smulkiau – `demo/ifc-skaitytuvas/PATIKRA.md`.

**Silpna.** Ilgių sutapimas su prižiūrėtojo programa trijuose tikruose failuose iš naujo nesuskaičiuotas. Kitos programos ilgį reikia lyginti tame pačiame aukštyje, tam JSON faile yra `lengths_by_level`.

### 17. Demo gilinimas (gruodžio 28 d.)

Dirbo pagalbinės sesijos, kiekviena tik savo demo. Skaičiavimai tikrinti atskira programa, ne tuo pačiu kodu.

- **Evakavimas.** Kelias gali užsidaryti jau vykdant planą, tada perplanuojama nuo tos minutės ir vietos. Savo planas rodomas greta siūlomo. 14 147 planų laikai perskaičiuoti Python programa, neatitikimų nėra. Pataisyta: laikrodis ir slankiklis kartais rodė skirtingą minutę.
- **Rūšiavimas.** Vienas arba du medikai, ataskaita instruktoriui su laiko juosta, CSV ir lapas spausdinti, kartoti bandymai lyginami. Geriausia eiga randama perrinkus visas eiles ir patikrinta 60 situacijų. Silpna: vaikščiojimas tarp sužeistųjų laiko neužima, o antras medikas šiose situacijose sutaupo tik laiką, ne gyvybes.
- **Rankos tikslumas.** Penki pratimai (nauji „Laikymas“ ir „Taikymas“), pažangos kreivė per dienas ir savaites, CSV ir atsarginis failas. „Pakilo“ rašoma tik tada, kai skirtumas viršija įprastą svyravimą: modeliuojant klaidingai taip parašyta mažiau nei 1 % atvejų. Pataisyta: tobulai linijai buvo priskiriama iki 4,2 px paklaida. Silpna: su žmonėmis ir tikru rašikliu nebandyta, senų bandymų su naujais lyginti negalima.
- **Karo chirurgo naktis.** Trys dideli ir trys trumpi sprendimai, pabaigoje „Kas būtų buvę kitaip“, garsas tik įjungus. Visos 64 naktys pereitos programa lietuviškai ir angliškai. Silpna: garso per kolonėles neklausyta.
- **Kovos mediko treniruoklis.** Instruktorius gali pakeisti vertinimo skaičius ir išjungti taisykles pagal mediko atsakymus, rinkinį perkelti failu į kitą planšetę. Du režimai („Mokymasis“ ir „Patikra“), trečia situacija – žaizda dilbyje. 60 000 atsitiktinių bandymų sulyginta su atskira skaičiuokle, neatitikimų nėra. Silpna: visi skaičiai ir situacijos sugalvoti, medikas jų netikrino.
- **Žiedas.** Užrašas lietuviškomis raidėmis tikrai įspaudžiamas STL faile, šešios akmens formos, meistro lapas lietuviškai ir angliškai. Patikrinti 132 atsitiktiniai žiedai: visi – vienas uždaras kūnas. Silpna: juvelyras nematė, nieko neatspausdinta, ilgo užrašo raidės ant siauro žiedo per mažos (rodomas įspėjimas).
- **Šaldytuvas.** Galima įrašyti savo produktus su kiekiu ir data, 55 patiekalai vietoj 18, pirkinių lapas. 600 atsitiktinių šaldytuvų patikrinta Python programa: niekas nesunaudojama daugiau, nei yra, ir ne po galiojimo dienos. Silpna: receptai ir porcijos apytiksliai.

## Kas nepatikrinta

- Tikri telefonai ir planšetės (bandyta tik naršyklės emuliacija 360, 390 ir 844 px pločiu).
- Medicinos turinys – mediko nepatikrintas. Kainos, patiekalų kiekiai ir laikai – pavyzdiniai.
- Žiedo STL – patikrinta tik kompiuteriu, juvelyras jo dar nematė.

## Kas toliau

1. Savininkas peržiūri ir sprendžia, ar kelti į `main`.
2. Prieš AMALTEA terminą (sausio 27 d.) – IFC skaitytuvą išbandyti su savo pastato failu, o jo JSON parodyti fasado sistemos kūrėjui.
3. Medikui duoti lapą „Klausimai medikui“ (iki DEFINE sausio 10 d.), o žiedo STL parodyti juvelyrui.
4. Statybininkui duoti bandymo lapą ir jo paties failą.
