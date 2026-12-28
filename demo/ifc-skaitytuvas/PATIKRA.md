# IFC skaitytuvo patikra su svetimais failais

Patikrinta 2026-12-28. Failai – vieši pavyzdžiai iš GitHub, ne mūsų sukurti ir ne parinkti pagal rezultatą: lentelėje yra ir tie, kurie nepavyko.

**Trumpai.** Išbandyti 46 failai (44 skirtingi pastatai ar modeliai). Neatidarytas 1, nes jame nėra 3D geometrijos. Iš failuose įrašytų 8507 sienų nuskaitytos 8452, iš 2189 langų – 2189, iš 2081 durų – 2081. Tai reiškia tik „perskaityta ir parodyta“. Ar siena tikrai **išorinė**, nustatoma ne visada teisingai – žr. skyrių „Kiek teisingai atpažįstamas fasadas“.

## Lentelė

„Faile“ suskaičiavo atskira programa, skaitanti IFC tekstą, o ne pats skaitytuvas. Paryškinta ten, kur skaičiai skiriasi. Laikas – skaitymas ir atpažinimas bandymų kompiuteryje, sekundėmis, matuotas prieš paskutines pataisas; dabar kiek ilgiau, o telefone bus dar lėčiau (nematuota).

| Failas | Programa | IFC versija | MB | Sienos: faile / atpažinta | Langai: faile / atpažinta | Durys: faile / atpažinta | Fasade: sienos / langai / durys | Savybė „IsExternal“ sutampa su padėtimi | Laikas, s | Kas nepavyko ar pastebėta |
|---|---|---|---|---|---|---|---|---|---|---|
| os_Ettenheim-GIS-05-11-2006.ifc | Autodesk Architectural Desktop | IFC2X_FINAL | 31.1 | 1650 / 1650 | 380 / 380 | 27 / 27 | 1365 / 376 / 26 | nėra | 4.0 | Miesto kvartalas, ne vienas pastatas: tinklelis tik 0,5 m, todėl fasadai apytiksliai. Atskirtos sklypo sienos: 6 (422 m²). |
| ISSUE_068_ARK_NUS_skolebygg.ifc | Autodesk Revit 2019 (ENG) | IFC2X3 | 57.3 | 1057 / 1057 | 266 / 266 | 310 / 310 | 260 / 135 / 30 | 889 iš 1057 | 9.1 | Neatpažinta dalis spalvotų fasado skydų prie langų. Dukart įrašytų angų: 1, skaičiuojamos kartą. |
| schependomlaan.ifc | ArchiCAD-64 | IFC2X3 | 49.3 | **934 / 883** | 259 / 259 | 205 / 205 | 498 / 77 / 28 | 692 iš 883 | 4.6 | Sienos, kurių forma aprašyta, bet iš jos nieko nelieka arba jos nepavyko sukurti: 51. Dukart įrašytų angų: 255, skaičiuojamos kartą. 45 lauko langai ir durys be sienos, į kurią būtų įrašyti. |
| dental_clinic.ifc | Autodesk Revit Architecture 2011 | IFC2X3 | 13.0 | 1080 / 1080 | 58 / 58 | 254 / 254 | 81 / 58 / 11 | 1071 iš 1080 | 2.2 | Dukart įrašytų angų: 5, skaičiuojamos kartą. |
| os_HITOS_070308.ifc | ArchiCAD 11.0 | IFC2X3 | 64.1 | **849 / 846** | 226 / 226 | 198 / 198 | 383 / 215 / 53 | nėra | 3.9 | Sienos, kurių forma aprašyta, bet iš jos nieko nelieka arba jos nepavyko sukurti: 3. 11 langų liko nepriskirti fasadui. Dukart įrašytų angų: 1, skaičiuojamos kartą. |
| whale_AdvancedProject.ifc | Autodesk Revit 2021 (ENU) | IFC2X3 | 44.3 | 390 / 390 | 263 / 263 | 126 / 126 | 149 / 263 / 13 | 149 iš 390 | 7.5 | – |
| Office_A_20110811.ifc | Autodesk Revit Architecture 2011 | IFC2X3 | 4.1 | 487 / 487 | 69 / 69 | 102 / 102 | 18 / 69 / 6 | 487 iš 487 | 0.8 | – |
| os_AC-20-Smiley-West-10-Bldg_fix.ifc | ARCHICAD-64 | IFC4 | 6.1 | 281 / 281 | 80 / 80 | 170 / 170 | 99 / 80 / 70 | 208 iš 262 | 2.1 | – |
| C20-Institute-Var-2.ifc | ARCHICAD-64 | IFC4 | 10.9 | 121 / 121 | 206 / 206 | 77 / 77 | 46 / 206 / 1 | nėra | 1.1 | – |
| ISSUE_159_kleine_Wohnung_R22.ifc | Autodesk Revit 2022 (DEU) | IFC4 | 10.2 | 211 / 211 | 52 / 52 | 47 / 47 | 44 / 50 / 5 | 75 iš 211 | 1.1 | Faile „IsExternal“ sudėta atvirkščiai: išorine pažymėtas gipskartonis. |
| FM_ARC_DigitalHub.ifc | Autodesk Revit 2019 (DEU) | IFC4 | 14.3 | 178 / 178 | 47 / 47 | 70 / 70 | 13 / 47 / 4 | 91 iš 178 | 1.6 | 6 langų ar durų be savo formos, vietoj jų imta anga. |
| S_Office_Integrated_Design_Archi.ifc | ARCHICAD | IFC2X3 | 31.1 | 226 / 226 | 0 / 0 | 65 / 65 | 10 / 0 / 0 | 226 iš 226 | 7.4 | – |
| os_Allplan-Smiley-West.ifc | Allplan | IFC2X_FINAL | 4.1 | 135 / 135 | 40 / 40 | 85 / 85 | 38 / 31 / 35 | nėra | 0.4 | 40 langų ar durų be savo formos, vietoj jų imta anga. 9 langai liko nepriskirti fasadui. |
| advanced_model.ifc | Autodesk Revit 2021 (ENU) | IFC2X3 | 35.3 | 133 / 133 | 0 / 0 | 124 / 124 | 14 / 0 / 3 | 14 iš 133 | 2.8 | Faile visos 133 sienos pažymėtos kaip išorinės. |
| os_Jesse.1.ifc | Autodesk Revit 2013 | IFC2X3 | 2.7 | 160 / 160 | 0 / 0 | 61 / 61 | 59 / 0 / 17 | 145 iš 160 | 0.6 | Rūsio sienos neatpažintos, 12 vidinių palaikytos išorinėmis. Dukart įrašytų angų: 6, skaičiuojamos kartą. |
| ISSUE_034_HouseZ.ifc | Asuni IFC Rhino Export Plug-In | IFC2X3 | 5.2 | 140 / 140 | 22 / 22 | 15 / 15 | 91 / 21 / 6 | nėra | 0.6 | Atskirtos sklypo sienos: 5 (57 m²). |
| duplex.ifc | Autodesk Revit Architecture 2011 | IFC2X3 | 2.4 | 57 / 57 | 24 / 24 | 14 / 14 | 16 / 22 / 4 | 50 iš 57 | 0.2 | Stogo langų: 2. |
| ISSUE_126_model.ifc | ARCHICAD-64 | IFC2X3 | 4.5 | 65 / 65 | 13 / 13 | 16 / 16 | 33 / 13 / 3 | 63 iš 65 | 0.2 | – |
| os_Vogel_Gesamt.ifc | GtsIfc2xUtility for ADT3.3 | IFC2X_FINAL | 0.9 | 63 / 63 | 15 / 15 | 13 / 13 | 28 / 15 / 2 | nėra | 0.1 | – |
| ys_Ifc4_Revit_ARC.ifc | Autodesk Revit 2021 (ENU) | IFC4 | 13.6 | 47 / 47 | 17 / 17 | 16 / 16 | 12 / 16 / 4 | 27 iš 33 | 0.7 | Atskirtos sklypo sienos: 14 (382 m²). |
| whale_LargeBuilding.ifc | Autodesk Revit 2021 (ENU) | IFC2X3 | 1.3 | 18 / 18 | 42 / 42 | 18 / 18 | 12 / 42 / 10 | 12 iš 18 | 0.2 | – |
| os_AC90R1-niedriha-V2-2x3.ifc | ArchiCAD 9.0 | IFC2X3 | 2.4 | 45 / 45 | 16 / 16 | 16 / 16 | 23 / 16 / 4 | nėra | 0.4 | – |
| os_4351.ifc | Autodesk Revit Architecture 2011 | IFC2X3 | 7.3 | 43 / 43 | 3 / 3 | 17 / 17 | 12 / 3 / 8 | 22 iš 43 | 0.5 | – |
| whale_TallBuilding.ifc | Autodesk Revit 2021 (ENU) | IFC2X3 | 0.6 | 24 / 24 | 21 / 21 | 5 / 5 | 16 / 21 / 3 | 16 iš 24 | 0.1 | – |
| whale_BasicHouse.ifc | Autodesk Revit 2021 (ENU) | IFC2X3 | 52.7 | 13 / 13 | 19 / 19 | 8 / 8 | 4 / 19 / 2 | 13 iš 13 | 2.2 | – |
| os_ADT-FZK-Haus-2005-2006.ifc | Autodesk Architectural Desktop | IFC2X_FINAL | 2.9 | 13 / 13 | 11 / 11 | 5 / 5 | 8 / 11 / 2 | 11 iš 11 | 0.2 | – |
| AC20-FZK-Haus.ifc | ARCHICAD-64 | IFC4 | 2.6 | 13 / 13 | 11 / 11 | 5 / 5 | 8 / 11 / 2 | nėra | 0.3 | – |
| ISSUE_005_haus.ifc | ARCHICAD-64 | IFC4 | 2.5 | 13 / 13 | 11 / 11 | 5 / 5 | 8 / 11 / 2 | nėra | 0.3 | (tas pats namas kaip AC20-FZK-Haus.ifc) |
| example.ifc | Autodesk Revit 2021 (ENU) | IFC2X3 | 0.4 | 17 / 17 | 0 / 0 | 0 / 0 | 17 / 0 / 0 | 17 iš 17 | 0.0 | Kontūras neuždaras, todėl remtasi savybe arba padėtimi. |
| ISSUE_102_M3D-CON.ifc | Tekla Structures | IFC2X3 | 6.4 | 16 / 16 | 0 / 0 | 0 / 0 | 16 / 0 / 0 | nėra | 0.5 | Kontūras neuždaras, todėl remtasi savybe arba padėtimi. |
| tested_sample_project.ifc | Autodesk Revit 2021 (ESP) | IFC2X3 | 0.7 | 3 / 3 | 9 / 9 | 1 / 1 | 3 / 9 / 1 | 0 iš 3 | 0.1 | – |
| ys_Ifc4_SampleHouse.ifc | Autodesk Revit 2015 (ENU) | IFC4 | 2.3 | 5 / 5 | 4 / 4 | 3 / 3 | 3 / 4 / 1 | 5 iš 5 | 0.5 | – |
| xbim_SampleHouse.ifc | Autodesk Revit 2015 (ENU) | IFC4 | 2.3 | 5 / 5 | 4 / 4 | 3 / 3 | 3 / 4 / 1 | 5 iš 5 | 0.1 | – |
| IfcOpenHouse_IFC4.ifc | IfcOpenShell | IFC4 | 0.1 | 4 / 4 | 5 / 5 | 1 / 1 | 4 / 5 / 1 | nėra | 0.0 | – |
| os_export1.ifc | ArchiCAD 14.0 | IFC2X3 | 0.3 | 5 / 5 | 2 / 2 | 2 / 2 | 4 / 2 / 1 | nėra | 0.0 | – |
| os_export3.ifc | ArchiCAD 14.0 | IFC2X3 | 0.3 | 5 / 5 | 2 / 2 | 2 / 2 | 4 / 2 / 1 | nėra | 0.0 | – |
| bS_Building_2.3.ifc | IFC manager for sketchup | IFC2X3 | 0.1 | 4 / 4 | 0 / 0 | 0 / 0 | 3 / 0 / 0 | nėra | 0.0 | Viena iš 4 sienų klaidingai laikoma vidine. |
| bS_Building_4.0.ifc | IFC manager for sketchup | IFC4 | 0.1 | 4 / 4 | 0 / 0 | 0 / 0 | 4 / 0 / 0 | nėra | 0.0 | Kontūras neuždaras, todėl remtasi savybe arba padėtimi. |
| bS_Building_4.3.ifc | IFC manager for sketchup | IFC4X3_ADD2 | 0.1 | 4 / 4 | 0 / 0 | 0 / 0 | 4 / 0 / 0 | nėra | 0.0 | Kontūras neuždaras, todėl remtasi savybe arba padėtimi. |
| os_06-03-01_windows_in_curved_wall_vw.ifc | VectorWorks 12.5.0 by Nemetschek North America | IFC2X3 | 0.5 | **1 / 0** | 2 / 2 | 0 / 0 | 0 / 0 / 0 | nėra | 0.0 | Sienos, kurių forma aprašyta, bet iš jos nieko nelieka arba jos nepavyko sukurti: 1. |
| bS_wall_window.ifc | Test Application | IFC4 | 0.0 | 1 / 1 | 1 / 1 | 0 / 0 | 1 / 1 / 0 | 1 iš 1 | 0.0 | Kontūras neuždaras, todėl remtasi savybe arba padėtimi. |
| os_Paolo.ifc | manual | IFC2X3 | 0.0 | – | – | – | – | – | – | Neatidaromas: faile nėra 3D geometrijos. |
| os_FJK-Project-Final.ifc | Autodesk Architectural Desktop | IFC2X_FINAL | 0.2 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 / 0 | nėra | 0.1 | Rodomas, bet pastato elementų faile nėra. |
| os_PART02_Wilfer_200302_20070209_IFC.ifc | VDI3805_View_FZK | IFC2X3 | 0.7 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 / 0 | nėra | 0.1 | Rodomas, bet pastato elementų faile nėra (inžinerinė detalė). |
| os_foum.ifc | Autodesk Revit 2013 | IFC2X3 | 0.0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 / 0 | nėra | 0.1 | Rodomas, bet sienų faile nėra (viena plokštė). |
| ISSUE_021_Mini_Project.ifc | Tekla Structures | IFC2X3 | 3.4 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 / 0 | nėra | 0.9 | Plieno konstrukcijos, sienų faile nėra. |

## Kiek teisingai atpažįstamas fasadas

Skaitytuvas į pastatą „leidžia lauko orą“: horizontaliuose pjūviuose iš kraštų užlieja lauką, o siena, kurią oras pasiekia, laikoma išorine. Failo savybė „IsExternal“ naudojama tik tada, kai pastato kontūras neuždaras, nes tikruose failuose ji dažnai netiksli (pavyzdžiui, viename faile ja pažymėtos visos 133 sienos).

Tikro atsakymo šie failai neturi, todėl palyginta su **sienų pavadinimais** (Exterior, Interior, buitenblad, YV ir panašiai). Tai irgi ne tiesa, o tik kitas šaltinis:

Lentelėje abu skaičiai rodomi kartu, kad gerinant vieną nepablogėtų kitas. Rodyklė reiškia „prieš pataisą → po jos“ (tie patys failai, ta pati pavadinimų taisyklė).

| Failas | Pavadinta išorine, iš viso | Iš jų rasta fasade | Praleista | Atpažinta kaip stogo parapetas ar liukas | Pavadinta vidine, iš viso | Iš jų klaidingai fasade |
|---|---|---|---|---|---|---|
| dental_clinic.ifc | 80 | 72 → 76 | 8 → 4 | 0 | 1000 | 5 → 5 |
| ISSUE_068_ARK_NUS_skolebygg.ifc | 276 | 174 → 225 | 102 → 22 | 29 | 648 | 13 → 13 |
| Office_A_20110811.ifc | 18 | 18 → 18 | 0 → 0 | 0 | 469 | 0 → 0 |
| schependomlaan.ifc | 367 | 336 → 337 | 31 → 26 | 4 | 105 | 23 → 18 |
| whale_AdvancedProject.ifc | 24 | 24 → 24 | 0 → 0 | 0 | 155 | 0 → 0 |
| ISSUE_159_kleine_Wohnung_R22.ifc | 24 | 24 → 24 | 0 → 0 | 0 | 134 | 4 → 4 |
| os_Jesse.1.ifc | 36 | 33 → 33 | 3 → 3 | 0 | 110 | 12 → 12 |
| FM_ARC_DigitalHub.ifc | 4 | 4 → 4 | 0 → 0 | 0 | 78 | 0 → 0 |
| duplex.ifc | 12 | 12 → 12 | 0 → 0 | 0 | 34 | 0 → 0 |
| whale_TallBuilding.ifc | 16 | 16 → 16 | 0 → 0 | 0 | 8 | 0 → 0 |
| os_4351.ifc | 8 | 8 → 8 | 0 → 0 | 0 | 10 | 0 → 0 |
| whale_LargeBuilding.ifc | 14 | 12 → 12 | 2 → 2 | 0 | 4 | 0 → 0 |
| ys_Ifc4_Revit_ARC.ifc | 0 | 0 → 0 | 0 → 0 | 0 | 17 | 0 → 1 |
| AC20-FZK-Haus.ifc | 8 | 8 → 8 | 0 → 0 | 0 | 5 | 0 → 0 |
| whale_BasicHouse.ifc | 4 | 4 → 4 | 0 → 0 | 0 | 9 | 0 → 0 |
| os_ADT-FZK-Haus-2005-2006.ifc | 6 | 6 → 6 | 0 → 0 | 0 | 5 | 0 → 0 |
| xbim_SampleHouse.ifc | 3 | 3 → 3 | 0 → 0 | 0 | 0 | 0 → 0 |
| **Iš viso** | **900** | **754 → 810** | **146 → 57** | **33** | **2791** | **57 → 53** |

Pagal pavadinimus fasade dabar randama 90 % išorinių sienų (buvo 84 %), o klaidingai fasadui priskirtos 1,9 % vidinių (57 → 53). Pagal plotą tai 959 → 846 m² vidinių sienų, kurių fasade neturėtų būti. Praleistų išorinių liko 319 m².

Stulpelis „parapetas ar liukas“ – žemos sienelės ant stogo. Jos pavadintos išorinėmis, bet fasado plokštumai nepriklauso, todėl rodomos atskirai ir į fasado plotą neskaičiuojamos. Kieno nors nuomone jos galėtų būti fasadas, tada praleistų būtų 90, o ne 57.

Viename faile (ys_Ifc4_Revit_ARC.ifc) po pataisos atsirado viena nauja klaida: 2 m² vidinė siena laikoma išorine.

### Ar padeda žmogaus peržiūra

Skaitytuvas gali po vieną parodyti abejotinas sienas. Išmatuota, kuris požymis iš tikrųjų padeda rasti klaidas (14 failų, 104 klaidos pagal pavadinimus, 1030 m²):

| Požymis | Pažymėta sienų | Iš jų klaidos | Kokia dalis pažymėtų – klaidos |
|---|---|---|---|
| Tokios pat sudėties sienos beveik visos yra kitoje pusėje | 111 | 58 (576 m²) | 52 % |
| Padėtis nesutampa su failo savybe „IsExternal“ | 895 | 82 (874 m²) | 9 % |
| Siena iš lauko matoma tik iš dalies | – | 4 | atmesta |

Todėl peržiūra pirma rodo sienas su kitokia sudėtimi, o tada – nesutampančias su savybe, abiem atvejais nuo didžiausių. Faile dental_clinic pirmos 9 sienos yra visos 9 klaidos, os_Jesse.1 – 12 iš 15. ISSUE_068_ARK_NUS_skolebygg ir schependomlaan failuose taip pagaunama tik dalis: 7 iš 35 ir 29 iš 44.

Skaičius reikia vertinti atsargiai: tiesa čia laikomi sienų pavadinimai, o pavadinimas ir sudėtis dažnai kyla iš to paties sienos tipo. Failuose be sudėties ir be „IsExternal“ peržiūros nėra.

## Sklypo sienos

Tvoros ir atraminės sienos, prie kurių iš abiejų pusių yra laukas ir virš kurių nėra stogo, dabar sudedamos į atskirą grupę „sklypo sienos“. Į fasado plotą ir sąmatą jos nepatenka. Atpažinus klaidingai, sieną galima vienu mygtuku grąžinti į fasadą.

| Failas | Fasado sienos: prieš → po | Fasado plotas be angų, m²: prieš → po („–“: prieš neužrašytas) | Atskirtos sklypo sienos |
|---|---|---|---|
| ys_Ifc4_Revit_ARC.ifc | 25 → 12 | 693 → 311 | 14 (382 m²) |
| ISSUE_034_HouseZ.ifc | 93 → 91 | – → 512 | 5 (57 m²), terasos sienelės |
| os_Ettenheim-GIS-05-11-2006.ifc | 1392 → 1365 | – → 77623 | 6 (422 m²) |

Kituose failuose sklypo sienų nerasta. Taisyklė veikia tik tada, kai faile yra stogas ar perdanga, o sienoje nėra langų. Lenktų tvorų ji neieško.

## Iš ko sudarytos išorinės sienos

Skaitytuvas parodo sienų medžiagas ir storius, jei jie įrašyti faile. Palyginta su „IfcOpenShell“ (visos sienos, medžiagų pavadinimai ir storiai 0,1 mm tikslumu):

| Failas | Sienų palyginta | Skiriasi | Kas įrašyta faile |
|---|---|---|---|
| ISSUE_068_ARK_NUS_skolebygg.ifc | 1057 | 0 | sluoksniai ir storiai |
| dental_clinic.ifc | 1080 | 0 | sluoksniai ir storiai |
| schependomlaan.ifc | 883 | 0 | daugiausia tik medžiaga, storio nėra; 4 sienos be medžiagos |
| FM_ARC_DigitalHub.ifc | 178 | 0 | sluoksniai ir storiai |
| duplex.ifc | 57 | 0 | sluoksniai ir storiai |
| os_4351.ifc | 43 | 0 | sluoksniai ir storiai (pėdomis) |
| ys_Ifc4_Revit_ARC.ifc | 33 | 0 | sluoksniai ir storiai |
| ys_Ifc4_SampleHouse.ifc | 5 | 0 | tik medžiagos |

ISSUE_034_HouseZ faile medžiagų nėra, todėl lentelė nerodoma. „Nakties siutas“ faile l-150 medžiagos vietoje įrašyta tik „Išorinė siena“, taigi iš jo sudėties nesužinosi.

Lentelė padeda pamatyti ir atpažinimo klaidas. dental_clinic faile atskira eilutė „gipsas + karkasas + gipsas“ (80 m²) – tai kaip tik tos 5 vidinės pertvaros, kurios klaidingai pateko į fasadą.

## Kodėl schependomlaan faile 51 siena nerodoma

Tai ne sienos „be formos“. Failas turi 934 sienas, ir tik 4 iš jų neturi savo formos aprašo (Body): jų forma sudėta į atskiras dalis. Kitų 51 forma aprašyta, bet iš jos nieko nelieka arba jos nepavyko sukurti: anga, įrašyta tokioje sienoje, didesnė už pačią sieną ir ją visą išpjauna. Dažniausiai tai langų rėmai, faile įrašyti kaip sienos.

- „IfcOpenShell“ geometrijos negauna 55 sienoms: šioms 51 ir 4 sudėtinėms.
- Šis skaitytuvas jos negauna 51 sienai, nes 4 sudėtines surenka iš jų dalių.

## Plotai

Kai kurios programos į failą įrašo savo suskaičiuotą sienos plotą be angų. Palyginimas su skaitytuvo skaičiais:

| Failas | Sienų | Failo suma, m² | Skaitytuvo suma, m² | Skirtumas |
|---|---|---|---|---|
| AC20-FZK-Haus.ifc | 13 | 190,5 | 194,7 | +2,2 % |
| C20-Institute-Var-2.ifc | 121 | 2378,6 | 2443,9 | +2,7 % |
| os_AC-20-Smiley-West-10-Bldg_fix.ifc | 270 | 3325,9 | 3448,1 | +3,7 % |
| ISSUE_159_kleine_Wohnung_R22.ifc | 210 | 2192,6 | 2169,8 | −1,0 % |
| ys_Ifc4_Revit_ARC.ifc | 47 | 946,0 | 951,8 | +0,6 % |

Skaitytuvas matuoja išorinę sienos plokštumą, o ArchiCAD – ne visada, todėl kampuose gaunama kiek daugiau. whale_* failuose tuo pačiu vardu įrašytas viso sienos paviršiaus plotas, todėl jie nepalyginti.

## Atsisiunčiamas pakeistas IFC

Paprasta siena įrašoma kaip tikras kūnas su angomis: jos kontūras ištemptas per storį, kiekvienas langas ir durys turi savo angą. Sudėtingesnės sienos (lenktos, su išpjovomis, kelių sluoksnių) lieka trikampių tinklu. Failai patikrinti „IfcOpenShell“ programa:

| Failas | Sienų kaip kūnų | Sienų kaip tinklo | Angų | Taisyklių klaidų | Kūnų, kurių plotas nesutampa |
|---|---|---|---|---|---|
| Pavyzdinis namas (vienas langas paplatintas) | 14 | 0 | 22 | 0 | 0 |
| L formos namas (l-150) | 16 | 0 | 24 | 0 | 0 |
| duplex.ifc | 39 | 18 | 4 | 0 | 0 |
| AC20-FZK-Haus.ifc | 5 | 8 | 4 | 0 | 0 |

Taip pat patikrinti du redaguoti pastatai: pavyzdinis namas ir duplex.ifc, į kiekvieną pridėti 6 langai, po to vienas langas ir vienos durys pašalintos. Taisyklių klaidų 0, visų kūnų plotai sutampa su skaitytuvo skaičiais.

Aukštai faile išlieka tokie, kokie buvo: patikrinti pavyzdinis namas (2) ir duplex.ifc (4). Aukštų fasado plotai, langai ir durys sudėti kartu duoda tą patį, ką visas pastatas (tikrinta visuose lentelės failuose, kuriuose aukštai įrašyti; Ettenheim faile jų nėra). Elementai, kuriems aukštas nenurodytas, lentelėje rodomi atskira eilute.

Trys paskutiniai atsisiųsti failai dar kartą atidaryti šiame skaitytuve: sienų, langų, durų skaičius ir fasado plotas liko tokie patys kaip pradinio failo.

## Savininko namų konfigūratoriaus failai

Iš „Nakties siutas“ konfigūratoriaus (repozicija `Nakties-siutas`, šaka `naktis-cedreo`, eksportas `app/js/ifc.js`, įkėlimas b5cba5b) vietoje eksportuoti 3 skirtingi namai. Toje repozicijoje niekas nekeista. Fasado plotą be angų nepriklausomai suskaičiavo atskira programa („IfcOpenShell“ ir „shapely“) iš to paties failo.

| Namas | Sienos: faile / atpažinta | Langai: faile / atpažinta | Durys: faile / atpažinta | Fasade: sienos / langai / durys | „IsExternal“ sutampa | Fasadas be angų, m²: skaitytuvas / atskira programa | Skirtumas |
|---|---|---|---|---|---|---|---|
| L formos namas (l-150) | 16 / 16 | 13 / 13 | 11 / 11 | 6 / 13 / 1 | 16 iš 16 | 159,1 / 156,5 | +1,7 % |
| Namas su mansarda (mansarda-130) | 19 / 19 | 8 / 8 | 12 / 12 | 8 / 8 / 1 | 19 iš 19 | 160,4 / 160,4 | 0,0 % |
| Dviaukštis klasikinis (dviaukstis-180) | 25 / 25 | 17 / 17 | 17 / 17 | 10 / 17 / 2 | 25 iš 25 | 290,9 / 291,0 | 0,0 % |

L formos namo skirtumas atsiranda vidiniame kampe, kur sienų galai persidengia.

Paties konfigūratoriaus rodomas fasado plotas kitoks: 210,3, 135,5 ir 343,5 m². Jis skaičiuojamas kitaip, su perdangos kraštu ir frontonais. Mansardos name verta pasitikrinti: konfigūratorius antram aukštui rodo 10,8 m² fasado, o jo paties IFC faile to aukšto lauko sienų yra 35,7 m². Kuris skaičius teisingas, čia nenustatyta.

## Grindų plotas sąmatoje

Anksčiau grindys buvo skaičiuojamos kaip visų perdangų viršaus plotų suma, todėl konstrukcinė plokštė ir ant jos gulinti danga buvo suskaičiuojamos du kartus, o į grindis patekdavo terasos, poliai ir stogas. Dabar kiekvienas aukštas matuojamas kaip planas iš viršaus 10 cm tinkleliu: viena ant kitos gulinčios plokštės – vieną kartą, tik pastato viduje, be ploto po sienomis.

Palyginta su IfcOpenShell 0.9. Ten skaičiuota kitu būdu: plokščių ir sienų daugiakampiai, be tinklelio. Kai faile yra patalpos (`IfcSpace`), parodytas ir jų grindų plotas. Visi skaičiai m², aukštai iš apačios į viršų.

| Failas | Buvo | Dabar iš viso | Dabar pagal aukštus | IfcOpenShell pagal aukštus | Patalpos faile |
|---|---|---|---|---|---|
| duplex.ifc | 540,9 | 240,7 | 126,3 / 114,5 | 126,2 / 114,2 | 126,6 / 114,1 |
| Ifc4_Revit_ARC.ifc | 1019 | 274,5 | 174,6 / 99,9 | 175,7 / 95,0 | nėra |
| AC20-FZK-Haus.ifc | – | 192,1 | 100,9 / 91,2 | 101,4 / 91,4 | 101,4 / 107,2 (su laiptų anga) |
| SampleHouse (xBIM) | – | 76,3 | 76,3 | 75,7 | 76,1 |
| C20-Institute-Var-2.ifc | – | 1741,1 | 451,1 / 439,4 / 425,3 / 425,3 | 451,7 / 440,7 / 426,0 / 426,0 | 451,5 / 455,7 / 441,3 / 441,3 |
| AC90R1-niedriha-V2-2x3.ifc | – | 194,4 | 62,8 / 74,3 / 57,4 | 63,7 / 75,5 / 59,2 | 63,9 / 80,9 / 64,2 |
| kleine_Wohnung_R22.ifc | – | 787,4 | 269,5 / 257,8 / 257,3 (ir 2,8 laiptų aikštelė) | 268,7 / 257,4 / 257,8 (ir 4,1) | tik vienas aukštas |
| HouseZ.ifc | – | 245,7 | 123,9 / 121,8 | 131,6 / 135,3 | tik dalis |
| konfigūratoriaus mansarda-130 | – | 211,0 | 106,3 / 104,7 | 107,9 / 107,7 | 121,0 / 120,9 (su sienomis) |
| konfigūratoriaus l-150 | – | 182,8 | 182,8 | 186,2 | 208,5 (su sienomis) |

Kas neaišku:

- HouseZ skiriasi 6 ir 10 %, Revit antras aukštas – 5 %. Ten sienos neuždaro viso kontūro, todėl abu būdai ribą prie terasos veda skirtingai. Kuris teisingas, nenustatyta.
- Pastogė be langų ir vidinių sienų į grindis neįskaičiuojama, bet jos plotas parodomas atskirai (C20-Institute 392 m², AC90R1 68 m²).
- Kai pastato kontūras neuždaras, dalis aukštų nesandarūs, po patalpomis nėra plokštės arba plokščių faile visai nėra, sąmatoje prie eilutės rašoma „Pasitikrink“, o kaina vienam m² nerodoma. Taip yra, pavyzdžiui, dental_clinic.ifc (8,6 m², nes faile tėra 3 plokštės) ir ISSUE_102 failuose.
- Plotas po durų slenksčiais neįskaičiuojamas, todėl skaičius maždaug 1 % mažesnis už patalpų sumą.

## Stogo plotas sąmatoje

Ta pati klaida buvo ir stoge: jei faile vienas po kitu nubraižyti keli stogo sluoksniai, jų viršaus plotai susidėdavo. Dabar kiekviena vieta, žiūrint iš viršaus, skaičiuojama vieną kartą, su tikru nuolydžiu. Palyginta su IfcOpenShell, kur skaičiuota daugiakampiais, be tinklelio. Visi skaičiai m².

| Failas | Buvo | Dabar | IfcOpenShell |
|---|---|---|---|
| schependomlaan.ifc | 752,1 | 289,1 | 288,0 |
| HouseZ.ifc | 188,9 | 136,4 | 135,2 |
| konfigūratoriaus mansarda-130 | 238,4 | 215,5 | 215,8 |
| konfigūratoriaus l-150 | 319,0 | 287,4 | 287,4 |
| C20-Institute-Var-2.ifc | 758,9 | 659,7 | 659,4 |
| HITOS_070308.ifc | 1759,2 | 640,1 | 636,8 |
| skolebygg.ifc | 6359,7 | 3369,8 | 3373,1 |
| duplex.ifc | 132,9 | 132,9 | 132,9 |
| Ifc4_Revit_ARC.ifc | 244,3 | 244,3 | 244,3 |

## Parametrai fasado sistemai

Skydelis iš failo ištraukia fasadų ilgį, aukštį ir kryptį, perdangas, kolonas, pastato aukštį, šiaurę ir vietą. JSON failo aprašas – `PARAMETRAI.md`. Bandymus galima pakartoti pagal `irankiai/fasado-parametrai/README.md`.

### Žinomų matmenų pastatai

Sukurta 12 pastatų. Tikrieji dydžiai paimti iš braižymo skaičių, ne išmatuoti. Pastatai: vieno aukšto stačiakampis, L ir U formos planai, planas nestačiais kampais su atitrauktu ketvirtu aukštu, frontonai, atviras karkasas be sienų, stiklo fasadas, lenkta siena, dvigubos sienos, rūsys su įtrauktu cokoliu, plane pasuktas pastatas LKS-94 koordinatėse. Sienos nubraižytos skirtingai: ištempimu, trikampiais, BRep, su įvairiai suvestais kampais. Vienetai: milimetrai, metrai, pėdos. Formatai: IFC2X3 ir IFC4.

| Kas | Rasta teisingai | Didžiausias nuokrypis |
|---|---|---|
| Fasadai (ilgis, aukštis, kryptis) | 59 iš 59 | 0,04 mm; 0,0005° |
| Perdangos (ilgis, plotis, storis, lygis) | 37 iš 37 | 0,04 mm |
| Kolonos (vieta, aukštis, skerspjūvis) | 50 iš 50 | 0,05 mm |
| Bendras aukštis, aukštis virš ±0,00, šiaurė, platuma, ilguma (arba teisingai parašyta, kad nėra) | 60 iš 60 | 0,02 mm |

Šie pastatai švarūs ir sukurti mūsų, todėl rezultatas geresnis nei tikruose failuose. Pagal juos programa ir taisyta.

### Atsitiktiniai pastatai

Prižiūrėtojas programą patikrino 500 atsitiktinių pastatų ir rado klaidą: kai sienos kampe nesusiekia, fasadas buvo per trumpas (su tarpais teisingi tik 21 iš 74). Po pataisos parašytas savas generatorius `atsitiktiniai.py`: devynios plano formos, 1–4 aukštai, 1–35 cm tarpai kampuose, įstrižai ir stačiai nupjauti galai, trys vienetai, pasukti pastatai, karkasai be sienų. Pastatas laikomas teisingu, jei visų fasadų ilgis ir aukštis skiriasi mažiau nei 1 cm ir nėra nė vieno pertekliaus.

| Bandymas | Teisingi pastatai |
|---|---|
| Sėkla 908172, sukurta tik užbaigus kodą | 200 iš 200 (su tarpais 67 iš 67, karkasai 55 iš 55) |
| Sėkla 443355, taip pat nauja; dalyje pastatų pridėtos atraminės, kiemo ir už kampo išsikišusios sienos | 118 iš 120 |
| Sėklos 7101, 20261228 ir 55221, pagal kurias taisyta | 390 iš 390 |

Du neteisingi pastatai: prie buko kampo pristatyta trumpa siena palaikyta fasado tęsiniu. Kur fasadas pratęstas iki kampo, pasitikėjimas ne aukštesnis kaip „Vidutinis“.

**Antras ratas.** Prižiūrėtojas rado dar tris klaidų rūšis: T formos karkasas be fasadų, žema kiemo siena prie nestačiakampio plano ir vidinė pertvara, palaikyta fasadu. Generatorius papildytas karkasais (L ir T planai, 6–24 kolonos, šeši perdangų braižymo būdai) ir vidinėmis pertvaromis. Rezultatas prieš pataisas ir po jų, tie patys pastatai:

| Bandymas | Prieš | Po |
|---|---|---|
| Prižiūrėtojo sėklos 645093 ir 118264, su sklypo sienomis | 592 iš 600 | 600 iš 600 |
| Karkasai, sėkla 31337 | 71 iš 150 | 150 iš 150 |
| Ankstesnės sėklos: 7101, 20261228, 55221, 908172, 443355 | 708 iš 710 | 710 iš 710 |

Tada kodas užšaldytas ir paleistos naujos, kompiuterio atsitiktinai parinktos sėklos, po 200 pastatų. Pirmą kartą – 999 iš 1000: viena pertvara buvo nubraižyta per visą pastatą, dalis jos gulėjo išorinės sienos viduje, ir fasadas gavosi 15,57 m vietoj 6,29 m. Klaida pataisyta ir paleistos dar kitos sėklos:

| Kas pastatuose | Sėkla | Teisingi |
|---|---|---|
| Be priedų | 454300 | 200 iš 200 |
| Sklypo sienos | 988313 | 200 iš 200 |
| Pertvaros | 867911 | 200 iš 200 |
| Pertvaros ir sklypo sienos | 232265 | 200 iš 200 |
| Karkasai | 138334 | 200 iš 200 |

Didžiausias nuokrypis – 0,05 mm. Pastatus kuria mūsų pačių generatorius, todėl tai rodo tik tiek, kad šių rūšių klaidų nebėra. Tikri failai sudėtingesni.

### Tikri failai, palyginti su IfcOpenShell

Tuos pačius dydžius iš 56 viešų failų išmatavo kita programa kitu varikliu. Sutampa, jei visi elemento matmenys skiriasi mažiau nei 5 mm.

| Kas | Sutampa |
|---|---|
| Perdangos | 1571 iš 1618 (97 %), dar 3 mūsų sąraše nėra |
| Kolonos | 1068 iš 1078 (99 %) |
| Pastato aukštis | 54 iš 56 failų |
| Šiaurė | 54 iš 56 failų |
| Platuma ir ilguma | 56 iš 56 failų |

Kodėl nesutampa:

- Perdangos, nubraižytos keliais sluoksniais (schependomlaan, Nordic Housing): mes matuojame visą storį iki žemiausio didelio sluoksnio, patikros programa – iki didžiausio. Kitur skiriasi pavienės nestačiakampės plokštės.
- Šiaurė `bS_Building_4.0` ir `4.3` failuose: TrueNorth nėra, bet yra IfcMapConversion. Mes imame jį ir pažymime, kad tai žemėlapio tinklelio šiaurė.
- Aukštis: `bS_wall_window` neturi projekto įrašo ir patikros programa nesupranta milimetrų; `06-03-01_windows_in_curved_wall` lenktos sienos mūsų variklis nesukuria.
- Kolonos: 7 iš 10 nesutapimų – vieno failo kolonos su nupjautu galu. Mes imame kolonos vidurio pjūvį, patikros programa – apačią, todėl skiriasi iki 9 cm. Kitos 3 – apvali kolona, kurią patikros programa sudaro iš mažiau kampų.
- 5 failai yra senos IFC2X versijos, 1 faile yra sintaksės klaida, todėl IfcOpenShell jų neatidarė.

Visi rasti fasadai, perdangos ir kolonos turi GlobalId (62 failai, be išimčių). Laikas nuo failo iki rezultato, įskaitant patį skaitymą: mediana apie 2–3 s, ilgiausiai 27 s (74 MB failas). Matuota bandymų kompiuteryje, kai jame dirbo ir kitos programos. Telefone nematuota.

### Fasadai nematytuose failuose

Pirma programa parašyta, o tik tada parsisiųsta 14 naujų viešų failų. Kas yra išorinė siena, nustatė atskira programa: iš kiekvienos sienos pusės ji leido spindulius ir žiūrėjo, ar matyti dangus. Laisvai stovinčios atraminės sienos ir tvoros čia neskaičiuojamos.

| Failas | Rasta išorinių sienų | Pagal plotą | Vidinių per klaidą |
|---|---|---|---|
| Esplanades | 103 iš 113 | 97 % | 0 iš 627 |
| Gymzaal | 18 iš 18 | 100 % | 0 iš 59 |
| Nordic Housing | 59 iš 65 | 99 % | 0 iš 242 |
| Predio | 120 iš 120 | 100 % | 0 iš 690 |
| racadvanced | 14 iš 14 | 100 % | 0 iš 116 |
| jBasic | 20 iš 21 | 98 % | 0 iš 14 |
| racbasic | 10 iš 13 | 81 % | 15 iš 38 → 1 iš 38 |

Rodyklė – prieš pataisas ir po jų. racbasic faile nerastos trys pamato ir atraminės sienos, jBasic – viena laisvai stovinti viršutinio aukšto siena: jos fasadu nelaikomos tyčia. racbasic faile viršutinį aukštą iš šonų uždaro pats stogas, o programa to nesuprato. Po pataisos šis failas nebėra „nematytas“. Esplanades ir Nordic Housing nerastos daugiausia žemos sienos šalia pastato: jos lauke iš abiejų pusių, todėl į fasadą nebeįtraukiamos.

Neįvertinti: Molio (74 MB, spinduliai neskaičiuoti), Floor1 (vienas aukštas be stogo, dangus matomas iš visur), seed, RE1 ir Nordic Office (pastato kontūras neuždaras arba sienų nėra), racbasic4 (beveik tas pats kaip racbasic). BIMcollab faile formų nėra, todėl jis neatidaromas ir taip parašoma.

Anksčiau matytame schependomlaan faile rezultatas silpnesnis: rasta 391 iš 439 išorinių sienų (94 % ploto), per klaidą įtraukta 12 vidinių iš 361 (anksčiau 44). Tai vidiniai dvigubų sienų sluoksniai už langų ir kelios žemos sienelės.

Po stogo pataisos kai kurių failų lentelėje „Kiek teisingai atpažįstamas fasadas“ išorinių sienų randama mažiau, nes vidinės pertvaros nebelaikomos išorinėmis: Ettenheim 1365 → 1049, schependomlaan 498 → 482, ISSUE_159 44 → 38, Jesse 59 → 54, C20 46 → 44, ISSUE_126 33 → 31. Pavadinimų lentelę perskaičiavus 18 failų: iš 865 pagal pavadinimą išorinių sienų rasta 769, dar 57 yra parapetai, o iš 2643 vidinių per klaidą įtrauktos 27.

### Kuriame aukštyje matuota

Du teisingi matavimai gali skirtis, jei daryti skirtinguose aukščiuose. Todėl prie kiekvieno fasado dabar parašyta, iš kurio elemento ir kokiame aukštyje paimta jo plokštuma, kas už ją kyšo labiau ir koks ilgis 1,2 m virš kiekvieno aukšto grindų.

**`Ifc4_Revit_ARC`: iš kur 23 cm.** Anksčiau plokštuma buvo labiausiai išsikišęs sienos paviršius bet kuriame aukštyje:

| Pusė | Plokštuma buvo | Pagrindinė siena | Skirtumas |
|---|---|---|---|
| Dešinė | siena 655533, z 2,15–2,70 m | stiklo siena 704275, z −0,55–2,15 m | 15,2 cm |
| Kairė | pamato siena 627064, z −1,50–0,00 m | sienos 418079 ir 428588, virš z 0,00 m | 7,8 cm |

Iš viso 23,0 cm. Taigi plotis tikrai buvo imamas ir nuo viršutinės sienos, bet trečdalį skirtumo davė pamatas. Dabar plokštuma yra didžiausias matomas paviršius, o iškyšos rašomos atskirai. Pastatas: 19,904 × 18,252 m. Ilgis 19,904 m yra antro aukšto; pirmame aukšte, 1,2 m virš grindų, ta pati pusė (D1) yra 18,202 m.

### Trys tikri failai: kuri plokštuma išorinė

Kiekvienam nubraižytas planas keliuose aukščiuose su fasadų linijomis ir ranka peržiūrėta, ar linija eina išoriniu sienos paviršiumi. Prie kitos programos skaičių nederinta.

| Failas | Kas buvo blogai | Kas dabar |
|---|---|---|
| HouseZ | fasadu buvo laikomas paslėptas vidinis sienos sluoksnis, fasadą ilgino terasos plokštė, turėklai ir sodo siena | linijos eina išoriniu sluoksniu ir baigiasi tikruose kampuose, fasadų 29 → 21 |
| dental_clinic | dvi vidinės pertvaros (288035, 379260), kyšančios virš žemesnio stogo, buvo fasadai po 6,3 m | pertvarų nebėra; trys fasadai prie įgaubtų kampų sutrumpėjo per sienos storį (8,877 → 8,61 m ir du po 6,317 → 6,05 m), kiti ilgi fasadai nepakito |
| schependomlaan | lifto šachtos sąramos tarp aukštų buvo fasado dalis | sąramų nebėra; C2 16,5 → 16,06 m, nes ankstesnė pataisa jį be reikalo pratęsė už sienos galo; kiti išoriniai ilgiai nepakito |

Kodėl pilni ilgiai su kita programa sutampa retai: viena plokštuma skirtinguose aukštuose būna skirtingo ilgio. Pavyzdžiai:

| Fasadas | Pirmame aukšte | Aukščiau | Visas |
|---|---|---|---|
| dental_clinic A1 | 20,327 m | 47,760 m | 47,760 m |
| dental_clinic C1 | 26,440 m | 35,510 m | 35,510 m |
| schependomlaan C2 | 5,380 m | 16,060 m | 16,060 m |
| schependomlaan D1 | 9,910 m | 15,000 m | 15,000 m |
| HouseZ D1 | 3,000 m | 8,400 m | 8,400 m |

Kiek ilgių sutampa su prižiūrėtojo programa po šių pataisų, čia neskaičiuota: jo rezultatų neturime.

### Ko dar nemoka

- Vieną sudėtingą pastatą gali suskaidyti į daug fasadų (HouseZ – 21, schependomlaan – 30). Taip yra, kai sienos tikrai stovi skirtingose plokštumose.
- Atviro karkaso fasadas imamas iš perdangų kraštų, todėl balkonas gali tapti fasado dalimi. Pasitikėjimas ten visada „Abejotina“.
- Atraminė, kiemo ir už pastato išsikišusi siena į fasado ilgį neįskaitoma. Taip `Ifc4_Revit_ARC` faile fasadai B ir D sutrumpėjo nuo 24,69 iki 19,904 m, o pastatas dabar 19,904 × 18,252 m. Prie buko kampo pristatyta trumpa siena dar gali būti palaikyta fasado tęsiniu.
- Fasadas be sienų, perdangų ir stiklo (tik kolonos ir sijos, `ISSUE_021_Mini_Project`) nenustatomas ir taip parašoma.
- Kolonos, kurios yra ne IfcColumn, o, pavyzdžiui, IfcMember, į kolonų sąrašą nepatenka.

## Kas dar silpna

- Dvigubos išorinės sienos vidinis sluoksnis sąmatoje dažomas iš vienos pusės (pataisyta). Tai veikia tik ten, kur programa sluoksnį atpažįsta.
- Tai demonstracija: jokiam realiam užsakymui kiekių naudoti negalima, kol jų nepatikrino žmogus.
- Lietuviškų projektų failų tarp bandytų nėra.
- Lenktos ir L formos sienos rodomos, jų plotas skaičiuojamas, bet angų jose keisti negalima.
- Dvigubos sienos (atskiri plytų ir šilumos sluoksniai): fasadu laikomas tik išorinis sluoksnis. Vidinis kartais vis dar patenka į fasadą.
- Pridėti ar pašalinti angą galima tik paprastoje sienoje. Dviejų sluoksnių sienose tai neleidžiama.
- Siena, einanti per kelis aukštus, priskiriama tam aukštui, kuris įrašytas faile.
- Perdangos kraštas (juosta tarp aukštų) į fasado plotą neįskaičiuojamas.
- Sklypo sienos atpažįstamos tik ten, kur faile yra stogas ar perdanga. Lenktos tvoros nepatikrintos.
- Keičiant pastato matmenis, jis „perpjaunamas“ vietoje be langų. Kai tokios vietos nėra, matmens keisti neleidžiama.
- Sienų medžiagos perskaitomos ir perrašomos, bet programa nenustato, kuri sluoksnių pusė yra lauke. Eksporte dingsta sluoksnių rinkinio pavadinimas. ArchiCAD ir Revit programose failas nebandytas.
- Fasado brėžinyje rodomos tik sienos, langai, durys, stiklo fasadai ir stogas. Kolonų, balkonų, laiptų ir lenktų sienų angų matmenų jame nėra.

## Iš kur failai

Į repoziciją įdėtas tik vienas svetimas failas – `viesas-pavyzdys-revit.ifc` (LargeBuilding iš [andrewisen/bim-whale-ifc-samples](https://github.com/andrewisen/bim-whale-ifc-samples), MIT licencija, tekstas `lib/LICENCIJOS.md`). Kiti tik išbandyti ir į repoziciją nekelti.

- [opensourceBIM/TestFiles](https://github.com/opensourceBIM/TestFiles): Ettenheim-GIS-05-11-2006.ifc, HITOS_070308.ifc, AC-20-Smiley-West-10-Bldg_fix.ifc, Allplan-Smiley-West.ifc, Jesse.1.ifc, Vogel_Gesamt.ifc, AC90R1-niedriha-V2-2x3.ifc, 4351.ifc, ADT-FZK-Haus-2005-2006.ifc, export1.ifc, export3.ifc, 06-03-01_windows_in_curved_wall_vw.ifc, Paolo.ifc, FJK-Project-Final.ifc, PART02_Wilfer_200302_20070209_IFC.ifc, foum.ifc
- [ThatOpen/engine_web-ifc](https://github.com/ThatOpen/engine_web-ifc): ISSUE_068_ARK_NUS_skolebygg.ifc, schependomlaan.ifc, dental_clinic.ifc, Office_A_20110811.ifc, C20-Institute-Var-2.ifc, ISSUE_159_kleine_Wohnung_R22.ifc, FM_ARC_DigitalHub.ifc, S_Office_Integrated_Design_Archi.ifc, advanced_model.ifc, ISSUE_034_HouseZ.ifc, duplex.ifc, ISSUE_126_model.ifc, AC20-FZK-Haus.ifc, ISSUE_005_haus.ifc, example.ifc, ISSUE_102_M3D-CON.ifc, tested_sample_project.ifc, IfcOpenHouse_IFC4.ifc, ISSUE_021_Mini_Project.ifc
- [andrewisen/bim-whale-ifc-samples](https://github.com/andrewisen/bim-whale-ifc-samples): AdvancedProject.ifc, LargeBuilding.ifc, TallBuilding.ifc, BasicHouse.ifc
- [youshengCode/IfcSampleFiles](https://github.com/youshengCode/IfcSampleFiles): Ifc4_Revit_ARC.ifc, Ifc4_SampleHouse.ifc
- [xBimTeam/XbimSamples](https://github.com/xBimTeam/XbimSamples): SampleHouse.ifc
- [buildingSMART/Sample-Test-Files](https://github.com/buildingSMART/Sample-Test-Files): Building_2.3.ifc, Building_4.0.ifc, Building_4.3.ifc, wall_window.ifc
- Parametrų patikrai papildomai: [buildingsmart-community/Community-Sample-Test-Files](https://github.com/buildingsmart-community/Community-Sample-Test-Files), [kazmi-y/Sample-IFC-Files](https://github.com/kazmi-y/Sample-IFC-Files), [backblaze-b2-samples/ifcopenshell-bim-archive](https://github.com/backblaze-b2-samples/ifcopenshell-bim-archive), [flinker-app/ifc-sample-files](https://github.com/flinker-app/ifc-sample-files), [jul-ls/sample-ifc-files](https://github.com/jul-ls/sample-ifc-files), [marwiss/IFC-Examples](https://github.com/marwiss/IFC-Examples)
