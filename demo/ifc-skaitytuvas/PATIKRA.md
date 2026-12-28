# IFC skaitytuvo patikra su svetimais failais

Patikrinta 2026-12-28. Failai – vieši pavyzdžiai iš GitHub, ne mūsų sukurti ir ne parinkti pagal rezultatą: lentelėje yra ir tie, kurie nepavyko.

**Trumpai.** Išbandyti 46 failai (44 skirtingi pastatai ar modeliai). Neatidarytas 1, nes jame nėra 3D geometrijos. Iš failuose įrašytų 8507 sienų nuskaitytos 8452, iš 2189 langų – 2189, iš 2081 durų – 2081. Tai reiškia tik „perskaityta ir parodyta“. Ar siena tikrai **išorinė**, nustatoma ne visada teisingai – žr. skyrių „Kiek teisingai atpažįstamas fasadas“.

## Lentelė

„Faile“ suskaičiavo atskira programa, skaitanti IFC tekstą, o ne pats skaitytuvas. Paryškinta ten, kur skaičiai skiriasi. Laikas – skaitymas ir atpažinimas bandymų kompiuteryje, sekundėmis; telefone bus lėčiau (nematuota).

| Failas | Programa | IFC versija | MB | Sienos: faile / atpažinta | Langai: faile / atpažinta | Durys: faile / atpažinta | Fasade: sienos / langai / durys | Savybė „IsExternal“ sutampa su padėtimi | Laikas, s | Kas nepavyko ar pastebėta |
|---|---|---|---|---|---|---|---|---|---|---|
| os_Ettenheim-GIS-05-11-2006.ifc | Autodesk Architectural Desktop | IFC2X_FINAL | 31.1 | 1650 / 1650 | 380 / 380 | 27 / 27 | 1392 / 376 / 26 | nėra | 4.0 | Miesto kvartalas, ne vienas pastatas: tinklelis tik 0,5 m, todėl fasadai apytiksliai. |
| ISSUE_068_ARK_NUS_skolebygg.ifc | Autodesk Revit 2019 (ENG) | IFC2X3 | 57.3 | 1057 / 1057 | 266 / 266 | 310 / 310 | 209 / 135 / 30 | 838 iš 1057 | 9.1 | Dukart įrašytų angų: 1, skaičiuojamos kartą. Neatpažinta dalis spalvotų fasado skydų prie langų. |
| schependomlaan.ifc | ArchiCAD-64 | IFC2X3 | 49.3 | **934 / 883** | 259 / 259 | 205 / 205 | 503 / 134 / 53 | 711 iš 883 | 4.6 | Sienų be formos: 51, jos nerodomos. Dukart įrašytų angų: 156, skaičiuojamos kartą. 58 lauko langai ir durys be sienos, į kurią būtų įrašyti. |
| dental_clinic.ifc | Autodesk Revit Architecture 2011 | IFC2X3 | 13.0 | 1080 / 1080 | 58 / 58 | 254 / 254 | 77 / 58 / 11 | 1067 iš 1080 | 2.2 | Dukart įrašytų angų: 5, skaičiuojamos kartą. |
| os_HITOS_070308.ifc | ArchiCAD 11.0 | IFC2X3 | 64.1 | **849 / 846** | 226 / 226 | 198 / 198 | 380 / 215 / 53 | nėra | 3.9 | Sienų be formos: 3, jos nerodomos. Dukart įrašytų angų: 1, skaičiuojamos kartą. 11 langų liko nepriskirti fasadui. |
| whale_AdvancedProject.ifc | Autodesk Revit 2021 (ENU) | IFC2X3 | 44.3 | 390 / 390 | 263 / 263 | 126 / 126 | 148 / 263 / 13 | 148 iš 390 | 7.5 | – |
| Office_A_20110811.ifc | Autodesk Revit Architecture 2011 | IFC2X3 | 4.1 | 487 / 487 | 69 / 69 | 102 / 102 | 18 / 69 / 6 | 487 iš 487 | 0.8 | – |
| os_AC-20-Smiley-West-10-Bldg_fix.ifc | ARCHICAD-64 | IFC4 | 6.1 | 281 / 281 | 80 / 80 | 170 / 170 | 99 / 80 / 70 | 208 iš 262 | 2.1 | – |
| C20-Institute-Var-2.ifc | ARCHICAD-64 | IFC4 | 10.9 | 121 / 121 | 206 / 206 | 77 / 77 | 46 / 206 / 1 | nėra | 1.1 | – |
| ISSUE_159_kleine_Wohnung_R22.ifc | Autodesk Revit 2022 (DEU) | IFC4 | 10.2 | 211 / 211 | 52 / 52 | 47 / 47 | 44 / 50 / 5 | 75 iš 211 | 1.1 | Faile „IsExternal“ sudėta atvirkščiai: išorine pažymėtas gipskartonis. |
| FM_ARC_DigitalHub.ifc | Autodesk Revit 2019 (DEU) | IFC4 | 14.3 | 178 / 178 | 47 / 47 | 70 / 70 | 13 / 47 / 4 | 91 iš 178 | 1.6 | 6 langų ar durų be savo formos, vietoj jų imta anga. |
| S_Office_Integrated_Design_Archi.ifc | ARCHICAD | IFC2X3 | 31.1 | 226 / 226 | 0 / 0 | 65 / 65 | 10 / 0 / 0 | 226 iš 226 | 7.4 | – |
| os_Allplan-Smiley-West.ifc | Allplan | IFC2X_FINAL | 4.1 | 135 / 135 | 40 / 40 | 85 / 85 | 38 / 31 / 35 | nėra | 0.4 | 40 langų ar durų be savo formos, vietoj jų imta anga. 9 langai liko nepriskirti fasadui. |
| advanced_model.ifc | Autodesk Revit 2021 (ENU) | IFC2X3 | 35.3 | 133 / 133 | 0 / 0 | 124 / 124 | 14 / 0 / 3 | 14 iš 133 | 2.8 | Faile visos 133 sienos pažymėtos kaip išorinės. |
| os_Jesse.1.ifc | Autodesk Revit 2013 | IFC2X3 | 2.7 | 160 / 160 | 0 / 0 | 61 / 61 | 59 / 0 / 17 | 145 iš 160 | 0.6 | Dukart įrašytų angų: 6, skaičiuojamos kartą. Rūsio sienos neatpažintos, 12 vidinių palaikytos išorinėmis. |
| ISSUE_034_HouseZ.ifc | Asuni IFC Rhino Export Plug-In | IFC2X3 | 5.2 | 140 / 140 | 22 / 22 | 15 / 15 | 93 / 21 / 6 | nėra | 0.6 | – |
| duplex.ifc | Autodesk Revit Architecture 2011 | IFC2X3 | 2.4 | 57 / 57 | 24 / 24 | 14 / 14 | 16 / 22 / 4 | 50 iš 57 | 0.2 | Stogo langų: 2. |
| ISSUE_126_model.ifc | ARCHICAD-64 | IFC2X3 | 4.5 | 65 / 65 | 13 / 13 | 16 / 16 | 33 / 13 / 3 | 63 iš 65 | 0.2 | – |
| os_Vogel_Gesamt.ifc | GtsIfc2xUtility for ADT3.3 | IFC2X_FINAL | 0.9 | 63 / 63 | 15 / 15 | 13 / 13 | 28 / 15 / 2 | nėra | 0.1 | – |
| ys_Ifc4_Revit_ARC.ifc | Autodesk Revit 2021 (ENU) | IFC4 | 13.6 | 47 / 47 | 17 / 17 | 16 / 16 | 25 / 16 / 4 | 42 iš 47 | 0.7 | – |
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
| os_06-03-01_windows_in_curved_wall_vw.ifc | VectorWorks 12.5.0 by Nemetschek North America | IFC2X3 | 0.5 | **1 / 0** | 2 / 2 | 0 / 0 | 0 / 0 / 0 | nėra | 0.0 | Sienų be formos: 1, jos nerodomos. |
| bS_wall_window.ifc | Test Application | IFC4 | 0.0 | 1 / 1 | 1 / 1 | 0 / 0 | 1 / 1 / 0 | 1 iš 1 | 0.0 | Kontūras neuždaras, todėl remtasi savybe arba padėtimi. |
| os_Paolo.ifc | manual | IFC2X3 | 0.0 | – | – | – | – | – | – | Neatidaromas: faile nėra 3D geometrijos. |
| os_FJK-Project-Final.ifc | Autodesk Architectural Desktop | IFC2X_FINAL | 0.2 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 / 0 | nėra | 0.1 | Rodomas, bet pastato elementų faile nėra. |
| os_PART02_Wilfer_200302_20070209_IFC.ifc | VDI3805_View_FZK | IFC2X3 | 0.7 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 / 0 | nėra | 0.1 | Rodomas, bet pastato elementų faile nėra (inžinerinė detalė). |
| os_foum.ifc | Autodesk Revit 2013 | IFC2X3 | 0.0 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 / 0 | nėra | 0.1 | Rodomas, bet sienų faile nėra (viena plokštė). |
| ISSUE_021_Mini_Project.ifc | Tekla Structures | IFC2X3 | 3.4 | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 / 0 | nėra | 0.9 | Plieno konstrukcijos, sienų faile nėra. |

## Kiek teisingai atpažįstamas fasadas

Skaitytuvas į pastatą „leidžia lauko orą“: horizontaliuose pjūviuose iš kraštų užlieja lauką, o siena, kurią oras pasiekia, laikoma išorine. Failo savybė „IsExternal“ naudojama tik tada, kai pastato kontūras neuždaras, nes tikruose failuose ji dažnai netiksli (pavyzdžiui, viename faile ja pažymėtos visos 133 sienos).

Tikro atsakymo šie failai neturi, todėl palyginta su **sienų pavadinimais** (Exterior, Interior, buitenblad, YV ir panašiai). Tai irgi ne tiesa, o tik kitas šaltinis:

| Failas | Pavadinta išorine: atpažinta / praleista | Pavadinta vidine: teisingai / klaidingai fasade |
|---|---|---|
| schependomlaan.ifc | 336 / 27 | 82 / 23 |
| FM_ARC_DigitalHub.ifc | 0 / 0 | 28 / 0 |
| dental_clinic.ifc | 72 / 8 | 995 / 5 |
| ISSUE_159_kleine_Wohnung_R22.ifc | 24 / 0 | 130 / 4 |
| Office_A_20110811.ifc | 18 / 0 | 469 / 0 |
| AC20-FZK-Haus.ifc | 8 / 0 | 5 / 0 |
| duplex.ifc | 12 / 0 | 38 / 0 |
| ISSUE_068_ARK_NUS_skolebygg.ifc | 164 / 92 | 547 / 8 |
| os_ADT-FZK-Haus-2005-2006.ifc | 6 / 0 | 5 / 0 |
| os_Jesse.1.ifc | 33 / 3 | 98 / 12 |
| os_4351.ifc | 8 / 0 | 10 / 0 |
| whale_AdvancedProject.ifc | 24 / 0 | 155 / 0 |
| whale_LargeBuilding.ifc | 12 / 2 | 4 / 0 |
| whale_TallBuilding.ifc | 16 / 0 | 8 / 0 |
| ys_Ifc4_Revit_ARC.ifc | 0 / 0 | 17 / 0 |
| **Iš viso** | **733 / 132** | **2591 / 52** |

Taigi pagal pavadinimus rasta 84 % išorinių sienų, o iš vidinių klaidingai fasadui priskirta 2 %. Dalis „praleistų“ – vidinis to paties fasado sluoksnis, parapetas ar stogo šulinėlis, bet dalis yra tikros klaidos.

## Plotai

Kai kurios programos į failą įrašo savo suskaičiuotą sienos plotą be angų. Palyginimas su skaitytuvo skaičiais:

| Failas | Sienų | Failo suma, m² | Skaitytuvo suma, m² | Skirtumas |
|---|---|---|---|---|
| AC20-FZK-Haus.ifc | 13 | 190,5 | 194,7 | +2,2 % |
| C20-Institute-Var-2.ifc | 121 | 2378,6 | 2443,9 | +2,7 % |
| os_AC-20-Smiley-West-10-Bldg_fix.ifc | 270 | 3325,9 | 3448,1 | +3,7 % |
| ISSUE_159_kleine_Wohnung_R22.ifc | 210 | 2192,6 | 2169,8 | −1,0 % |
| ys_Ifc4_Revit_ARC.ifc | 47 | 946,0 | 954,6 | +0,9 % |

Skaitytuvas matuoja išorinę sienos plokštumą, o ArchiCAD – ne visada, todėl kampuose gaunama kiek daugiau. whale_* failuose tuo pačiu vardu įrašytas viso sienos paviršiaus plotas, todėl jie nepalyginti.

## Kas dar silpna

- Tai demonstracija: jokiam realiam užsakymui kiekių naudoti negalima, kol jų nepatikrino žmogus.
- Lietuviškų projektų failų tarp bandytų nėra.
- Lenktos ir L formos sienos rodomos, jų plotas skaičiuojamas, bet angų jose keisti negalima.
- Dvigubos sienos (atskiri plytų ir šilumos sluoksniai): fasadu laikomas tik išorinis sluoksnis, kartais ir vidinis.
- Keičiant pastato matmenis, jis „perpjaunamas“ vietoje be langų. Kai tokios vietos nėra, matmens keisti neleidžiama.
- Pakeistas pastatas išsaugomas IFC4 formatu kaip trikampių tinklas: kitos programos jį atidaro, bet sienos nebeturi savo sluoksnių ir parametrų. Trys tokie failai patikrinti „IfcOpenShell“ taisyklėmis, klaidų nerasta; ArchiCAD ir Revit programose nebandyta.

## Iš kur failai

Į repoziciją įdėtas tik vienas svetimas failas – `viesas-pavyzdys-revit.ifc` (LargeBuilding iš [andrewisen/bim-whale-ifc-samples](https://github.com/andrewisen/bim-whale-ifc-samples), MIT licencija, tekstas `lib/LICENCIJOS.md`). Kiti tik išbandyti ir į repoziciją nekelti.

- [opensourceBIM/TestFiles](https://github.com/opensourceBIM/TestFiles): Ettenheim-GIS-05-11-2006.ifc, HITOS_070308.ifc, AC-20-Smiley-West-10-Bldg_fix.ifc, Allplan-Smiley-West.ifc, Jesse.1.ifc, Vogel_Gesamt.ifc, AC90R1-niedriha-V2-2x3.ifc, 4351.ifc, ADT-FZK-Haus-2005-2006.ifc, export1.ifc, export3.ifc, 06-03-01_windows_in_curved_wall_vw.ifc, Paolo.ifc, FJK-Project-Final.ifc, PART02_Wilfer_200302_20070209_IFC.ifc, foum.ifc
- [ThatOpen/engine_web-ifc](https://github.com/ThatOpen/engine_web-ifc): ISSUE_068_ARK_NUS_skolebygg.ifc, schependomlaan.ifc, dental_clinic.ifc, Office_A_20110811.ifc, C20-Institute-Var-2.ifc, ISSUE_159_kleine_Wohnung_R22.ifc, FM_ARC_DigitalHub.ifc, S_Office_Integrated_Design_Archi.ifc, advanced_model.ifc, ISSUE_034_HouseZ.ifc, duplex.ifc, ISSUE_126_model.ifc, AC20-FZK-Haus.ifc, ISSUE_005_haus.ifc, example.ifc, ISSUE_102_M3D-CON.ifc, tested_sample_project.ifc, IfcOpenHouse_IFC4.ifc, ISSUE_021_Mini_Project.ifc
- [andrewisen/bim-whale-ifc-samples](https://github.com/andrewisen/bim-whale-ifc-samples): AdvancedProject.ifc, LargeBuilding.ifc, TallBuilding.ifc, BasicHouse.ifc
- [youshengCode/IfcSampleFiles](https://github.com/youshengCode/IfcSampleFiles): Ifc4_Revit_ARC.ifc, Ifc4_SampleHouse.ifc
- [xBimTeam/XbimSamples](https://github.com/xBimTeam/XbimSamples): SampleHouse.ifc
- [buildingSMART/Sample-Test-Files](https://github.com/buildingSMART/Sample-Test-Files): Building_2.3.ifc, Building_4.0.ifc, Building_4.3.ifc, wall_window.ifc
